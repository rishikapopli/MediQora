import { useState, type FormEvent } from 'react'
import { api, type Me } from '../../api'
import { Code } from './Code'
import { digits, Field, Heading, isMobile, Submit } from './fields'
import { Shell } from './Shell'

const SAYS = ['Welcome back.', 'One code, no password to forget.']

export function Login({ onSignedIn }: { onSignedIn: (me: Me) => void }) {
  const [step, setStep] = useState(0)
  const [mobile, setMobile] = useState('')
  const [error, setError] = useState('')
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!isMobile(mobile)) return setError('Enter a ten-digit Indian mobile number.')
    try {
      await api('/auth/code', 'POST', { phone: mobile })
      setStep(1)
    } catch (problem) {
      setError((problem as Error).message)
    }
  }
  const check = async (code: string) => onSignedIn(await api<Me>('/auth/verify', 'POST', { phone: mobile, code }))
  return (
    <Shell says={SAYS[step]} pose={(['listen', 'note'] as const)[step]}>
      {step === 0 && (
        <form noValidate onSubmit={submit} className="space-y-5">
          <Heading title="Log in">Use your mobile number. There is no password.</Heading>
          <Field label="Mobile number" prefix="+91" type="tel" inputMode="numeric" autoComplete="tel-national" value={mobile} error={error} onChange={(e) => (setMobile(digits(e.target.value, 10)), setError(''))} />
          <Submit>Send code</Submit>
          <p className="text-center text-sm text-soft">New here? <a href="#/start" className="font-semibold underline underline-offset-4">Get started</a></p>
        </form>
      )}
      {step === 1 && <Code mobile={mobile} onBack={() => setStep(0)} onDone={check} />}
    </Shell>
  )
}
