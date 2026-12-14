import { useState, type FormEvent } from 'react'
import { digits, Field, Heading, Submit } from './fields'

/* The one-time code step, shared by both pages. No text message is sent yet, and the screen says so. */
export function Code({ mobile, onBack, onDone }: { mobile: string; onBack: () => void; onDone: (code: string) => Promise<void> }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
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
      <Heading title="Enter your code">For +91 {mobile}. <button type="button" onClick={onBack} className="font-semibold underline underline-offset-4">Change number</button></Heading>
      <p className="rounded-2xl bg-blush px-4 py-3 text-sm">No text message is sent yet. The code is printed in the terminal where the backend is running.</p>
      <Field label="Six-digit code" inputMode="numeric" autoComplete="one-time-code" value={code} error={error} onChange={(e) => (setCode(digits(e.target.value, 6)), setError(''))} style={{ letterSpacing: '0.5em' }} />
      <Submit>{busy ? 'Checking…' : 'Continue'}</Submit>
    </form>
  )
}
