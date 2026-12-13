import { useState, type FormEvent } from 'react'
import { digits, Field, Heading, Submit } from './fields'

/* The one-time code step, shared by both pages. No message is sent yet, and the screen says so. */
export function Code({ mobile, onBack, onDone }: { mobile: string; onBack: () => void; onDone: () => void }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (code.length === 6) onDone()
    else setError('The code has six digits.')
  }
  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      <Heading title="Enter your code">For +91 {mobile}. <button type="button" onClick={onBack} className="font-semibold underline underline-offset-4">Change number</button></Heading>
      <p className="rounded-2xl bg-blush px-4 py-3 text-sm">Preview: no message is sent. Type any six digits to see what comes next.</p>
      <Field label="Six-digit code" inputMode="numeric" autoComplete="one-time-code" value={code} error={error} onChange={(e) => (setCode(digits(e.target.value, 6)), setError(''))} style={{ letterSpacing: '0.5em' }} />
      <Submit>Continue</Submit>
    </form>
  )
}
