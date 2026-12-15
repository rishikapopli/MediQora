import { useEffect, useState, type FormEvent } from 'react'
import { api, type AiStatus } from '../../api'
import { digits, Field, Heading, Submit, type Way } from './fields'

/* The one-time code step, shared by both pages. The screen says whether a text message is really sent. */
export function Code({ mobile, email = '', way = 'phone', onBack, onDone }: { mobile?: string; email?: string; way?: Way; onBack: () => void; onDone: (code: string) => Promise<void> }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [live, setLive] = useState(false)
  useEffect(() => void api<AiStatus>('/status').then((s) => setLive((way === 'email' ? s.email : s.sms) === 'live'), () => {}), [way])
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (code.length !== 6) return setError('The code has six digits.')
    setBusy(true)
    try {
      await onDone(code)
    } catch (problem) {
      setError((problem as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      <Heading title="Enter your code">For {way === 'email' ? email : `+91 ${mobile}`}. <button type="button" onClick={onBack} className="font-semibold underline underline-offset-4">{way === 'email' ? 'Change email' : 'Change number'}</button></Heading>
      <p className="rounded-2xl bg-blush px-4 py-3 text-sm">
        {live ? (way === 'email' ? 'We emailed you a six-digit code. It works for five minutes. If it is not in your inbox, look in spam.' : 'We sent a text message with a six-digit code. It works for five minutes.') : `No ${way === 'email' ? 'email' : 'text message'} is sent in this version. The code is printed in the terminal where the backend is running.`}
      </p>
      <Field label="Six-digit code" inputMode="numeric" autoComplete="one-time-code" value={code} error={error} onChange={(e) => (setCode(digits(e.target.value, 6)), setError(''))} style={{ letterSpacing: '0.5em' }} />
      <Submit>{busy ? 'Checking…' : 'Continue'}</Submit>
    </form>
  )
}
