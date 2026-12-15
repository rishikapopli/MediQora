import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Login } from '../components/auth/Login'
import { Start } from '../components/auth/Start'
import { mockApi } from '../test/mockApi'

const me = { name: 'Asha', lang: 'en', phone: '+91 ••••• ••001' }

describe('log in', () => {
  it('asks for a valid email address and a password before calling the backend', async () => {
    const calls = mockApi({})
    render(<Login onSignedIn={vi.fn()} />)
    await userEvent.type(screen.getByLabelText('Email address'), 'not-an-email')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument()
    expect(screen.getByText('Enter your password.')).toBeInTheDocument()
    expect(calls).toHaveLength(0)
  })

  it('logs in with the email and password, trimming the address', async () => {
    const onSignedIn = vi.fn()
    const calls = mockApi({ 'POST /auth/login': me })
    render(<Login onSignedIn={onSignedIn} />)
    await userEvent.type(screen.getByLabelText('Email address'), ' Asha@Example.com ')
    await userEvent.type(screen.getByLabelText('Password'), 'correct horse 9')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
    await vi.waitFor(() => expect(onSignedIn).toHaveBeenCalledWith(me))
    expect(calls.find((c) => c.path === '/auth/login')?.body).toEqual({ email: 'Asha@Example.com', password: 'correct horse 9' })
  })

  it('shows the reason when the password is wrong and keeps the person on the page', async () => {
    mockApi({ 'POST /auth/login': { status: 401, body: { error: 'The email or password is wrong.' } } })
    const onSignedIn = vi.fn()
    render(<Login onSignedIn={onSignedIn} />)
    await userEvent.type(screen.getByLabelText('Email address'), 'asha@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'nope nope')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
    expect(await screen.findByText('The email or password is wrong.')).toBeInTheDocument()
    expect(onSignedIn).not.toHaveBeenCalled()
  })

  it('can show and hide the password', async () => {
    mockApi({})
    render(<Login onSignedIn={vi.fn()} />)
    const field = screen.getByLabelText('Password')
    expect(field).toHaveAttribute('type', 'password')
    await userEvent.click(screen.getByRole('button', { name: 'Show' }))
    expect(field).toHaveAttribute('type', 'text')
  })
})

describe('get started', () => {
  it('asks for name, email, password and mobile, then language, then agreement, and creates the account once', async () => {
    const calls = mockApi({ 'POST /auth/signup': me })
    render(<Start onOpen={vi.fn()} onSignedIn={vi.fn()} />)
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    for (const text of ['Tell us what to call you.', 'Enter a valid email address.', 'Choose a password of at least 8 characters.', 'Enter a ten-digit Indian mobile number.']) expect(await screen.findByText(text)).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Your first name'), 'Asha')
    await userEvent.type(screen.getByLabelText('Email address'), 'asha@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'correct horse 9')
    await userEvent.type(screen.getByLabelText('Mobile number'), '9876543210')
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(calls).toHaveLength(0)  // nothing is sent until the very end
    await userEvent.click(await screen.findByRole('radio', { name: /हिन्दी/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    await userEvent.click(await screen.findByLabelText(/I am 18 or older/))
    await userEvent.click(screen.getByLabelText(/I understand MediQora explains reports/))
    await userEvent.click(screen.getByRole('button', { name: 'Finish' }))
    expect(await screen.findByText('Your account is ready. Add a report to see what it says.')).toBeInTheDocument()
    expect(calls.filter((c) => c.path === '/auth/signup')).toHaveLength(1)
    expect(calls[0].body).toEqual({ email: 'asha@example.com', password: 'correct horse 9', mobile: '9876543210', name: 'Asha', lang: 'hi', consent: true })
  })

  it('goes back to the email step when that email already has an account', async () => {
    mockApi({ 'POST /auth/signup': { status: 409, body: { error: 'There is already an account with this email. Please log in instead.' } } })
    render(<Start onOpen={vi.fn()} onSignedIn={vi.fn()} />)
    await userEvent.type(screen.getByLabelText('Your first name'), 'Asha')
    await userEvent.type(screen.getByLabelText('Email address'), 'asha@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'correct horse 9')
    await userEvent.type(screen.getByLabelText('Mobile number'), '9876543210')
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Continue' }))
    await userEvent.click(await screen.findByLabelText(/I am 18 or older/))
    await userEvent.click(screen.getByLabelText(/I understand MediQora explains reports/))
    await userEvent.click(screen.getByRole('button', { name: 'Finish' }))
    expect(await screen.findByText('There is already an account with this email. Please log in instead.')).toBeInTheDocument()
    expect(screen.getByLabelText('Email address')).toBeInTheDocument()
  })
})
