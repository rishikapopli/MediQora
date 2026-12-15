import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Login } from '../components/auth/Login'
import { Start } from '../components/auth/Start'
import { mockApi } from '../test/mockApi'

const me = { name: 'Asha', lang: 'en', phone: '+91 ••••• ••001' }

describe('log in', () => {
  it('asks for a valid email address before calling the backend', async () => {
    const calls = mockApi({})
    render(<Login onSignedIn={vi.fn()} />)
    await userEvent.type(screen.getByLabelText('Email address'), 'not-an-email')
    await userEvent.click(screen.getByRole('button', { name: 'Send code' }))
    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument()
    expect(calls).toHaveLength(0)
  })

  it('does not ask for a mobile number at all', () => {
    mockApi({})
    render(<Login onSignedIn={vi.fn()} />)
    expect(screen.queryByLabelText('Mobile number')).not.toBeInTheDocument()
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument()
  })

  it('sends a code to the address, then signs in with it', async () => {
    const onSignedIn = vi.fn()
    const calls = mockApi({ 'POST /auth/code': { sent: true }, 'POST /auth/verify': me, 'GET /status': { text: [], voice: false, sms: 'console', email: 'live' } })
    render(<Login onSignedIn={onSignedIn} />)
    await userEvent.type(screen.getByLabelText('Email address'), ' Asha@Example.com ')
    await userEvent.click(screen.getByRole('button', { name: 'Send code' }))
    expect(await screen.findByText(/We emailed you a six-digit code/)).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Six-digit code'), '123456')
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(onSignedIn).toHaveBeenCalledWith(me)
    expect(calls.find((c) => c.path === '/auth/code')?.body).toEqual({ email: 'Asha@Example.com' })
    expect(calls.find((c) => c.path === '/auth/verify')?.body).toEqual({ email: 'Asha@Example.com', code: '123456' })
  })

  it('shows the reason when the code is wrong and keeps the person on the page', async () => {
    mockApi({ 'POST /auth/code': { sent: true }, 'POST /auth/verify': { status: 401, body: { error: 'That code is wrong or has expired.' } }, 'GET /status': { text: [], voice: false, sms: 'console', email: 'console' } })
    const onSignedIn = vi.fn()
    render(<Login onSignedIn={onSignedIn} />)
    await userEvent.type(screen.getByLabelText('Email address'), 'asha@example.com')
    await userEvent.click(screen.getByRole('button', { name: 'Send code' }))
    await userEvent.type(await screen.findByLabelText('Six-digit code'), '000000')
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(await screen.findByText('That code is wrong or has expired.')).toBeInTheDocument()
    expect(onSignedIn).not.toHaveBeenCalled()
  })
})

describe('get started', () => {
  it('asks for an email and a mobile number, verifies the email, and keeps the number as a record', async () => {
    const calls = mockApi({ 'POST /auth/code': { sent: true }, 'GET /status': { text: [], voice: false, sms: 'console', email: 'live' }, 'POST /auth/verify': { status: 409, body: { error: 'No account yet.' } } })
    render(<Start onOpen={vi.fn()} onSignedIn={vi.fn()} />)
    await userEvent.type(screen.getByLabelText('Your first name'), 'Asha')
    expect(await screen.findByLabelText('Email address')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Mobile number'), '9876543210')
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Email address'), 'asha@example.com')
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(await screen.findByText(/We emailed you a six-digit code/)).toBeInTheDocument()
    // the code goes to the email only; the number is not sent anything
    expect(calls.find((c) => c.path === '/auth/code')?.body).toEqual({ email: 'asha@example.com' })
  })
})
