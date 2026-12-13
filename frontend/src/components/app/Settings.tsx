import { useState } from 'react'
import type { ViewProps } from './Dashboard'
import { LANGS } from './data'
import { Title } from './parts'

export function Settings({ person, setPerson }: ViewProps) {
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
              {[['Name', person.name], ['Mobile', shown ? '+91 98XXX XX210' : '+91 ••••• ••210']].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-rule py-3">
                  <dt className="text-muted">{k}</dt>
                  <dd className="tnum font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <button type="button" aria-pressed={shown} onClick={() => setShown(!shown)} className="mt-4 min-h-11 rounded-full border border-plum px-5 text-sm font-semibold hover:bg-oat">{shown ? 'Hide my number' : 'Show my number'}</button>
          </section>
          <section className="rounded-3xl bg-lavender p-6 sm:p-7">
            <h2 className="text-3xl">Privacy, today</h2>
            <p className="mt-2 leading-relaxed">This preview saves nothing and uploads nothing. Reload the page and your choices are gone. Account, export and delete controls will arrive with real accounts.</p>
          </section>
        </div>
      </div>
    </>
  )
}
