import { useState } from 'react'
import { api, type Me } from '../../api'
import type { ViewProps } from './Dashboard'
import { LANGS } from './data'
import { Title } from './parts'

export function Settings({ person, setPerson, me, onSignOut }: ViewProps & { me: Me | null; onSignOut: () => void }) {
  const [error, setError] = useState('')
  const leave = async (path: string, method: string, body?: object) => {
    try {
      await api(path, method, body)
      onSignOut()
    } catch (problem) {
      setError((problem as Error).message)
    }
  }
  const [shown, setShown] = useState(false)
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
              {[['Name', person.name], ['Mobile', me ? me.phone : shown ? '+91 98XXX XX210' : '+91 ••••• ••210']].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-rule py-3">
                  <dt className="text-muted">{k}</dt>
                  <dd className="tnum font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            {!me && <button type="button" aria-pressed={shown} onClick={() => setShown(!shown)} className="mt-4 min-h-11 rounded-full border border-plum px-5 text-sm font-semibold hover:bg-oat">{shown ? 'Hide my number' : 'Show my number'}</button>}
            {me && (
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <button type="button" onClick={() => leave('/auth/logout', 'POST')} className="min-h-11 rounded-full border border-plum px-5 text-sm font-semibold hover:bg-oat">Log out</button>
                <button type="button" onClick={() => window.confirm('Delete your account and every report? This cannot be undone.') && leave('/me', 'DELETE', { confirm: 'delete my account' })} className="min-h-11 text-sm font-semibold text-emph underline underline-offset-4">Delete my account</button>
              </div>
            )}
            <p role="alert" className="mt-2 text-sm font-semibold text-emph">{error}</p>
          </section>
          <section className="rounded-3xl bg-lavender p-6 sm:p-7">
            <h2 className="text-3xl">Privacy, today</h2>
            <p className="mt-2 leading-relaxed">{me ? 'Your name, number, questions and reports are stored encrypted on this computer. Deleting your account removes them.' : 'The sample saves nothing. Reload the page and your choices are gone.'}</p>
          </section>
        </div>
      </div>
    </>
  )
}
