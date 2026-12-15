import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { api, ApiError } from '../api'
import { Listen } from '../components/app/Listen'
import { mockApi } from '../test/mockApi'

describe('listen', () => {
  it('says plainly when this computer has no voice for the language', async () => {
    vi.stubGlobal('speechSynthesis', { getVoices: () => [{ lang: 'en-IN' }], cancel: vi.fn(), speak: vi.fn() })
    render(<Listen text="ਤੁਹਾਡਾ ਨਤੀਜਾ" lang="pa" ai={{ text: [], voice: false }} />)
    await userEvent.click(screen.getByRole('button', { name: /Listen/ }))
    expect(await screen.findByRole('status')).toHaveTextContent(/no ਪੰਜਾਬੀ voice/)
  })

  it('uses a device voice in the right language when there is one', async () => {
    const speak = vi.fn()
    vi.stubGlobal('speechSynthesis', { getVoices: () => [{ lang: 'hi_IN' }], cancel: vi.fn(), speak })
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(public text: string) {} })
    render(<Listen text="नमस्ते" lang="hi" ai={{ text: [], voice: false }} />)
    await userEvent.click(screen.getByRole('button', { name: /Listen/ }))
    expect(speak).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: /Stop/ })).toBeInTheDocument()
  })

  it('shows the server message when AI audio fails, and goes back to idle', async () => {
    mockApi({ 'POST /speech': { status: 503, body: { error: 'The AI service refused this server’s key.' } } })
    render(<Listen text="Hello" lang="en" ai={{ text: ['gemini'], voice: true }} />)
    await userEvent.click(screen.getByRole('button', { name: /Listen/ }))
    expect(await screen.findByText(/refused this server/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Listen/ })).toBeEnabled()
  })
})

describe('api helper', () => {
  it('turns a stopped backend into a clear message', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch') }))
    await expect(api('/me')).rejects.toMatchObject({ status: 0, message: expect.stringContaining('not running') })
  })

  it('keeps the status code of an error response', async () => {
    mockApi({ 'GET /me': { status: 401, body: { error: 'Please log in.' } } })
    const error = await api('/me').catch((e) => e as ApiError)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 401, message: 'Please log in.' })
  })
})
