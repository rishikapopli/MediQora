import { useState, type FormEvent } from 'react'
import { Code } from './Code'
import { digits, Field, Heading, isMobile, Submit } from './fields'
import { Shell } from './Shell'

const SAYS = ['Welcome back.', 'One code, no password to forget.', 'That is the whole log in.']

export function Login() {
  const [step, setStep] = useState(0)
  const [mobile, setMobile] = useState('')
  const [error, setError] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (isMobile(mobile)) setStep(1)
    else setError('Enter a ten-digit Indian mobile number.')
  }
  return (
    <Shell says={SAYS[step]} pose={(['listen', 'note', 'explain'] as const)[step]}>
      {step === 0 && (
        <form noValidate onSubmit={submit} className="space-y-5">
          <Heading title="Log in">Use your mobile number. There is no password.</Heading>
          <Field label="Mobile number" prefix="+91" type="tel" inputMode="numeric" autoComplete="tel-national" value={mobile} error={error} onChange={(e) => (setMobile(digits(e.target.value, 10)), setError(''))} />
          <Submit>Send code</Submit>
          <p className="text-center text-sm text-soft">New here? <a href="#/start" className="font-semibold underline underline-offset-4">Get started</a></p>
        </form>
      )}
      {step === 1 && <Code mobile={mobile} onBack={() => setStep(0)} onDone={() => setStep(2)} />}
      {step === 2 && (
        <div>
          <Heading title="That is the end of the preview">Accounts are not built yet, so you have not been logged in. You can look around the dashboard with made-up reports.</Heading>
          <a href="#/app" className="inline-flex min-h-14 items-center rounded-full bg-plum px-8 font-semibold text-porcelain hover:bg-plum-soft">Open the dashboard</a>
        </div>
      )}
    </Shell>
  )
}
