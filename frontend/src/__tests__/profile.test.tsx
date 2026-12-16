import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Profile } from '../components/app/Profile'
import { mockApi } from '../test/mockApi'

const person = { name: 'Asha', lang: 'en' as const, own: [] }
const me = { name: 'Asha', lang: 'en' as const, phone: '', via: 'email' as const, contact: 'a•••@example.com', mobile: '+91 ••••• ••210' }

describe('profile', () => {
  it('shows who is signed in and saves a new name and mobile number', async () => {
    const saved = { ...me, name: 'Asha K', mobile: '+91 ••••• ••999' }
    const calls = mockApi({ 'PATCH /me': saved })
    const onUpdate = vi.fn()
    render(<Profile person={person} setPerson={vi.fn()} me={me} onUpdate={onUpdate} onSignOut={vi.fn()} />)
    for (const text of ['a•••@example.com', '+91 ••••• ••210']) expect(screen.getByText(text)).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Your first name'), ' K')
    await userEvent.type(screen.getByLabelText(/New mobile number/), '9999999999')
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText('Saved.')).toBeInTheDocument()
    expect(calls[0].body).toEqual({ name: 'Asha K', mobile: '9999999999' })
    expect(onUpdate).toHaveBeenCalledWith(saved)
  })

  it('does not send a mobile number that is not valid', async () => {
    const calls = mockApi({})
    render(<Profile person={person} setPerson={vi.fn()} me={me} onUpdate={vi.fn()} onSignOut={vi.fn()} />)
    await userEvent.type(screen.getByLabelText(/New mobile number/), '123')
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(screen.getByRole('alert')).toHaveTextContent('ten-digit')
    expect(calls).toHaveLength(0)
  })

  it('keeps the preferences and logs out', async () => {
    const calls = mockApi({ 'POST /auth/logout': { ok: true } })
    const onSignOut = vi.fn()
    const setPerson = vi.fn()
    render(<Profile person={person} setPerson={setPerson} me={me} onUpdate={vi.fn()} onSignOut={onSignOut} />)
    await userEvent.click(screen.getByRole('radio', { name: 'हिन्दी' }))
    expect(setPerson).toHaveBeenCalled()
    await userEvent.click(screen.getByRole('radio', { name: 'Dark' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    await userEvent.click(screen.getByRole('checkbox', { name: /Analyse new documents/ }))
    expect(localStorage.getItem('mq-auto-ai')).toBe('yes')
    await userEvent.click(screen.getByRole('button', { name: 'Log out' }))
    await vi.waitFor(() => expect(onSignOut).toHaveBeenCalled())
    expect(calls[0].path).toBe('/auth/logout')
  })
})
