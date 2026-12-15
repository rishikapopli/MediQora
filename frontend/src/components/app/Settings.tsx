import { useState, type FormEvent } from 'react'
import { api, LANGS, type Me } from '../../api'
import type { ViewProps } from './Dashboard'
import { PasswordField } from '../auth/fields'
import { Title } from './parts'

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
    <section className="rounded-3xl bg-card p-6 sm:p-7">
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

export function Settings({ person, setPerson, me, onSignOut }: ViewProps & { me: Me; onSignOut: () => void }) {
  const [error, setError] = useState('')
  const leave = async (path: string, method: string, body?: object) => {
    try {
      await api(path, method, body)
      onSignOut()
    } catch (problem) {
      setError((problem as Error).message)
    }
  }
  return (
    <>
      <Title note="Your language and your details.">Settings</Title>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <fieldset className="rounded-3xl bg-card p-6 sm:p-7">
          <legend className="sr-only">Explanation language</legend>
          <h2 className="mb-4 text-3xl">Explain in</h2>
          {LANGS.map((l) => (
            <label key={l.id} className="mb-3 flex min-h-14 cursor-pointer items-center gap-4 rounded-2xl border border-rule px-5 has-checked:border-plum has-checked:bg-blush">
              <input type="radio" name="lang" checked={person.lang === l.id} onChange={() => setPerson((p) => ({ ...p, lang: l.id }))} className="h-5 w-5 accent-plum" />
              <span className="font-serif text-2xl">{l.label}</span>
            </label>
          ))}
        </fieldset>
        <div className="space-y-5">
          <section className="rounded-3xl bg-card p-6 sm:p-7">
            <h2 className="text-3xl">Your details</h2>
            <dl className="mt-3">
              {[['Name', person.name], [me.via === 'email' ? 'Email' : 'Mobile', me.contact ?? me.phone], ...(me.via === 'email' && me.mobile ? [['Mobile', me.mobile]] : [])].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-rule py-3">
                  <dt className="text-muted">{k}</dt>
                  <dd className="tnum font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <button type="button" onClick={() => leave('/auth/logout', 'POST')} className="min-h-11 rounded-full border border-plum px-5 text-sm font-semibold hover:bg-oat">Log out</button>
              <button type="button" onClick={() => window.confirm('Delete your account and every document? This cannot be undone.') && leave('/me', 'DELETE', { confirm: 'delete my account' })} className="min-h-11 text-sm font-semibold text-emph underline underline-offset-4">Delete my account</button>
            </div>
            <p role="alert" className="mt-2 text-sm font-semibold text-emph">{error}</p>
          </section>
          {me.via === 'email' && <ChangePassword />}
          <section className="rounded-3xl bg-lavender p-6 sm:p-7">
            <h2 className="text-3xl">Privacy, today</h2>
            <p className="mt-2 leading-relaxed">Your name, number, questions, documents and explanations are stored encrypted on this computer. Deleting your account removes them. Text goes to an AI service only when you press a button that says so.</p>
          </section>
        </div>
      </div>
    </>
  )
}
