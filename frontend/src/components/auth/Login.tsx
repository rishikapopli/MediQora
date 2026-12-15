import { useState, type FormEvent } from 'react'
import { api, type Me } from '../../api'
import { Field, Heading, isEmail, PasswordField, Submit } from './fields'
import { Shell } from './Shell'

/* Logging in uses the email address and password. The mobile number given at sign-up is only a record. */
export function Login({ onSignedIn }: { onSignedIn: (me: Me) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const next = { email: isEmail(email) ? undefined : 'Enter a valid email address.', password: password ? undefined : 'Enter your password.' }
    setErrors(next)
    if (next.email || next.password) return
    try {
      onSignedIn(await api<Me>('/auth/login', 'POST', { email: email.trim(), password }))
    } catch (problem) {
      setErrors({ password: (problem as Error).message })
    }
  }
  return (
    <Shell says="Welcome back." pose="listen">
      <form noValidate onSubmit={submit} className="space-y-5">
        <Heading title="Log in">Use your email address and password.</Heading>
        <Field label="Email address" type="email" inputMode="email" autoComplete="email" value={email} error={errors.email} onChange={(e) => (setEmail(e.target.value), setErrors({ ...errors, email: undefined }))} />
        <PasswordField label="Password" autoComplete="current-password" value={password} error={errors.password} onChange={(e) => (setPassword(e.target.value), setErrors({ ...errors, password: undefined }))} />
        <Submit>Log in</Submit>
        <p className="text-center text-sm text-soft">New here? <a href="#/start" className="font-semibold underline underline-offset-4">Get started</a></p>
      </form>
    </Shell>
  )
}
