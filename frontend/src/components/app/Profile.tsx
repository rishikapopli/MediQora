/* One page for who is signed in and how they like things: details, preferences, password and account. */
import { useState, type FormEvent } from 'react'
import { api, LANGS, type Me } from '../../api'
import { setTheme, useTheme } from '../../theme'
import { digits, Field, isMobile, PasswordField } from '../auth/fields'
import type { ViewProps } from './Dashboard'

const card = 'rounded-3xl bg-card p-6 sm:p-7'
const choice = 'flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-rule px-3 has-checked:border-plum has-checked:bg-blush'

export function Avatar({ name, className = 'h-11 w-11 text-xl' }: { name: string; className?: string }) {
  return <span aria-hidden className={`grid shrink-0 place-items-center rounded-full bg-coral font-serif text-plum-deep ${className}`}>{name.trim().charAt(0).toUpperCase()}</span>
}

function ChangePassword() {
  const [current, setCurrent] = useState('')
  const [fresh, setFresh] = useState('')
  const [message, setMessage] = useState<{ text: string; ok: boolean }>()
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    try {
      await api('/me/password', 'POST', { current, new: fresh })
      setCurrent('')
      setFresh('')
      setMessage({ text: 'Password changed. Other devices are logged out.', ok: true })
    } catch (problem) {
      setMessage({ text: (problem as Error).message, ok: false })
    }
  }
  return (
    <section className={card}>
      <h2 className="text-3xl">Change password</h2>
      <form onSubmit={submit} className="mt-3 space-y-4">
        <PasswordField label="Current password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
        <PasswordField label="New password (at least 8 characters)" autoComplete="new-password" value={fresh} onChange={(e) => setFresh(e.target.value)} />
        <button type="submit" disabled={!current || fresh.length < 8} className="min-h-11 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain disabled:opacity-50">Change password</button>
        {message && <p role={message.ok ? 'status' : 'alert'} className={`text-sm font-semibold ${message.ok ? 'text-soft' : 'text-emph'}`}>{message.text}</p>}
      </form>
    </section>
  )
}

export function Profile({ person, setPerson, me, onUpdate, onSignOut }: ViewProps & { me: Me; onUpdate: (me: Me) => void; onSignOut: () => void }) {
  const [name, setName] = useState(person.name)
  const [mobile, setMobile] = useState('')
  const [message, setMessage] = useState<{ text: string; ok: boolean }>()
  const [error, setError] = useState('')
  const [theme] = useTheme()
  const [auto, setAuto] = useState(() => localStorage.getItem('mq-auto-ai') === 'yes')
  const byEmail = me.via === 'email'
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return setMessage({ text: 'Tell us what to call you.', ok: false })
    if (mobile && !isMobile(mobile)) return setMessage({ text: 'Enter a ten-digit Indian mobile number.', ok: false })
    try {
      const account = await api<Me>('/me', 'PATCH', { name: name.trim(), ...(mobile ? { mobile } : {}) })
      onUpdate(account)
      setPerson((p) => ({ ...p, name: account.name }))
      setName(account.name)
      setMobile('')
      setMessage({ text: 'Saved.', ok: true })
    } catch (problem) {
      setMessage({ text: (problem as Error).message, ok: false })
    }
  }
  const leave = async (path: string, method: string, body?: object) => {
    try {
      await api(path, method, body)
      onSignOut()
    } catch (problem) {
      setError((problem as Error).message)
    }
  }
  const rows = [[byEmail ? 'Email' : 'Mobile', me.contact ?? me.phone], ...(byEmail && me.mobile ? [['Mobile', me.mobile]] : [])]
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header className="flex flex-wrap items-center gap-4 rounded-3xl bg-lavender p-6 sm:p-7">
        <Avatar name={person.name} className="h-16 w-16 text-3xl" />
        <div className="min-w-0 flex-1 basis-48">
          <h1 className="text-[clamp(2rem,3.4vw,2.8rem)] leading-none break-words">{person.name}</h1>
          <p className="mt-1 break-words">Profile and settings</p>
        </div>
        <button type="button" onClick={() => leave('/auth/logout', 'POST')} className="min-h-11 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain">Log out</button>
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        <section className={card}>
          <h2 className="text-3xl">Your details</h2>
          <dl className="mt-2">
            {rows.map(([k, v]) => (
              <div key={k} className="flex flex-wrap justify-between gap-x-4 border-b border-rule py-3">
                <dt className="text-muted">{k}</dt>
                <dd className="tnum font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <form noValidate onSubmit={submit} className="mt-4 space-y-4">
            <Field label="Your first name" autoComplete="given-name" value={name} onChange={(e) => (setName(e.target.value), setMessage(undefined))} />
            {byEmail && <Field label="New mobile number" prefix="+91" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="Leave empty to keep it" value={mobile} onChange={(e) => (setMobile(digits(e.target.value, 10)), setMessage(undefined))} />}
            <button type="submit" className="min-h-11 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain">Save changes</button>
            {message && <p role={message.ok ? 'status' : 'alert'} className={`text-sm font-semibold ${message.ok ? 'text-soft' : 'text-emph'}`}>{message.text}</p>}
          </form>
        </section>

        <section className={card}>
          <h2 className="text-3xl">Preferences</h2>
          <fieldset className="mt-3">
            <legend className="mb-2 text-sm font-semibold">Explain in</legend>
            <div className="grid grid-cols-3 gap-2">
              {LANGS.map((l) => (
                <label key={l.id} className={choice}>
                  <input type="radio" name="lang" checked={person.lang === l.id} onChange={() => setPerson((p) => ({ ...p, lang: l.id }))} className="sr-only" />
                  <span lang={l.id} className="font-serif text-xl">{l.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-5">
            <legend className="mb-2 text-sm font-semibold">Appearance</legend>
            <div className="grid grid-cols-2 gap-2">
              {(['light', 'dark'] as const).map((t) => (
                <label key={t} className={choice}>
                  <input type="radio" name="theme" checked={theme === t} onChange={() => setTheme(t)} className="sr-only" />
                  <span>{t === 'light' ? 'Light' : 'Dark'}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-rule p-4 has-checked:border-plum">
            <input type="checkbox" checked={auto} onChange={(e) => (setAuto(e.target.checked), localStorage.setItem('mq-auto-ai', e.target.checked ? 'yes' : 'no'))} className="mt-1 h-5 w-5 shrink-0 accent-plum" />
            <span>Analyse new documents with AI straight away<span className="block text-sm text-muted">Sends their values or text to the AI service.</span></span>
          </label>
          <p className="mt-3 text-sm text-muted">Appearance and AI analysis are remembered on this device only.</p>
        </section>

        {byEmail && <ChangePassword />}
        <section className={`${card} ${byEmail ? '' : 'md:col-span-2'}`}>
          <h2 className="text-3xl">Privacy and account</h2>
          <p className="mt-2 leading-relaxed">Your name, number, questions, documents and explanations are stored encrypted on this computer. Text goes to an AI service only when you press a button or switch on a setting that says so.</p>
          <p className="mt-3 text-sm text-muted">Deleting your account removes your details and documents.</p>
          <button type="button" onClick={() => window.confirm('Delete your account and every document? This cannot be undone.') && leave('/me', 'DELETE', { confirm: 'delete my account' })} className="min-h-11 text-sm font-semibold text-emph underline underline-offset-4">Delete my account</button>
          {error && <p role="alert" className="text-sm font-semibold text-emph">{error}</p>}
        </section>
      </div>
    </div>
  )
}
