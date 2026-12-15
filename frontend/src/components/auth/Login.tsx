import { useState, type FormEvent } from 'react'
import { api, type Me } from '../../api'
import { Code } from './Code'
import { Field, Heading, isEmail, Submit } from './fields'
import { Shell } from './Shell'

const SAYS = ['Welcome back.', 'One code, no password to forget.']

/* Logging in uses the email address. The mobile number given at sign-up is only a record. */
export function Login({ onSignedIn }: { onSignedIn: (me: Me) => void }) {
  const [step, setStep] = useState(0)
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const address = email.trim()
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!isEmail(address)) return setError('Enter a valid email address.')
    try {
      await api('/auth/code', 'POST', { email: address })
      setStep(1)
    } catch (problem) {
      setError((problem as Error).message)
    }
  }
  const check = async (code: string) => onSignedIn(await api<Me>('/auth/verify', 'POST', { email: address, code }))
  return (
    <Shell says={SAYS[step]} pose={(['listen', 'note'] as const)[step]}>
      {step === 0 && (
        <form noValidate onSubmit={submit} className="space-y-5">
          <Heading title="Log in">Use your email address. We send a code, so there is no password.</Heading>
          <Field label="Email address" type="email" inputMode="email" autoComplete="email" value={email} error={error} onChange={(e) => (setEmail(e.target.value), setError(''))} />
          <Submit>Send code</Submit>
          <p className="text-center text-sm text-soft">New here? <a href="#/start" className="font-semibold underline underline-offset-4">Get started</a></p>
        </form>
      )}
      {step === 1 && <Code email={address} way="email" onBack={() => setStep(0)} onDone={check} />}
    </Shell>
  )
}
