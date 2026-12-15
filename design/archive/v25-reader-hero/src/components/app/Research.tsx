/* Publications and trials as listed, and answers built only from sources that are shown. */
import { useState, type FormEvent } from 'react'
import { api, type Answer, type Papers, type Trials } from '../../api'
import type { ViewProps } from './Dashboard'
import { Chips, Explain, Loading, note, Out, Save, useAi, useLoad } from './lib'
import { Listen } from './Listen'
import { Title } from './parts'

const INDIA = [
  ['ICMR guidelines', 'https://www.icmr.gov.in/'],
  ['National Health Mission', 'https://nhm.gov.in/'],
  ['CDSCO drug regulator', 'https://cdsco.gov.in/'],
  ['Jan Aushadhi generics', 'https://janaushadhi.gov.in/'],
  ['Clinical Trials Registry India', 'https://ctri.nic.in/'],
]

export function Research({ person }: ViewProps) {
  const start = decodeURIComponent(location.hash.split('/')[4] ?? '')
  const [mode, setMode] = useState('papers')
  return (
    <>
      <Title note="Real publications and registered studies, with links to the originals.">Research explorer</Title>
      <div className="mb-4">
        <Chips label="What to look for" value={mode} options={[['papers', 'Publications'], ['trials', 'Clinical trials'], ['ask', 'Answer with sources']]} onPick={setMode} />
      </div>
      <p className="mb-4 flex flex-wrap items-center gap-x-5 text-sm">
        <span className="font-semibold">Indian official sources:</span>
        {INDIA.map(([label, url]) => <Out key={url} href={url}>{label}</Out>)}
      </p>
      {mode === 'papers' ? <Publications start={start} lang={person.lang} /> : mode === 'trials' ? <Studies start={start} lang={person.lang} /> : <Ask lang={person.lang} />}
    </>
  )
}

function SearchBar({ value, onChange, onSearch, children }: { value: string; onChange: (v: string) => void; onSearch: () => void; children?: React.ReactNode }) {
  return (
    <form className="mb-5 flex max-w-3xl flex-wrap items-center gap-2" onSubmit={(e: FormEvent) => (e.preventDefault(), onSearch())}>
      <input aria-label="Medicine or medical topic" type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Medicine or medical topic, in English" className="min-h-14 min-w-52 flex-1 rounded-full border border-rule bg-card px-5 text-lg" />
      {children}
      <button type="submit" className="min-h-14 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain">Search</button>
    </form>
  )
}

function Publications({ start, lang }: { start: string; lang: ViewProps['person']['lang'] }) {
  const [draft, setDraft] = useState(start)
  const [type, setType] = useState('')
  const [india, setIndia] = useState(true)
  const [asked, setAsked] = useState({ q: start, type: '', india: true, page: 1 })
  const found = useLoad<Papers>(asked.q.length > 1 ? `/research/papers?q=${encodeURIComponent(asked.q)}&type=${asked.type}&india=${asked.india ? 1 : 0}&page=${asked.page}` : null)
  const search = () => {
    setAsked({ q: draft.trim(), type, india, page: 1 })
    note('search', `research:${draft.trim().toLowerCase()}`, draft.trim(), 'research')
  }
  return (
    <>
      <SearchBar value={draft} onChange={setDraft} onSearch={search}>
        <select aria-label="Study type" value={type} onChange={(e) => setType(e.target.value)} className="min-h-14 rounded-full border border-rule bg-card px-4 text-sm">
          <option value="">All types</option>
          <option value="guideline">Clinical guidelines</option>
          <option value="review">Systematic reviews</option>
          <option value="trial">Clinical trials</option>
          <option value="observational">Observational studies</option>
        </select>
        <label className="flex min-h-14 items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={india} onChange={(e) => setIndia(e.target.checked)} className="h-5 w-5 accent-plum" /> From or about India</label>
      </SearchBar>
      <Loading state={found} />
      {found.data && (
        <>
          <p className="mb-3 text-sm text-muted">{found.data.total.toLocaleString('en-IN')} results {asked.india ? 'from or about India ' : ''}from {found.data.source}. A single study is not medical consensus.</p>
          <ul className="space-y-4">
            {found.data.results.map((p) => (
              <li key={p.id} className="rounded-3xl bg-card p-6">
                {p.retracted && <p className="mb-2 rounded-xl bg-blush px-3 py-2 font-semibold">This publication has been retracted. Do not rely on it.</p>}
                <p className="eyebrow">{p.kind.label} · {p.date || 'date not listed'}</p>
                <h2 className="text-2xl leading-snug">{p.title}</h2>
                <p className="text-sm text-muted">{p.journal} · PubMed {p.id}{p.doi && ` · doi ${p.doi}`}</p>
                <p className="mt-3"><span className="text-xs font-semibold text-muted">{p.summary_is}</span><br />{p.summary}</p>
                <p className="mt-2 rounded-2xl bg-oat px-4 py-3 text-sm"><strong>What it can show:</strong> {p.kind.shows} <strong>What it cannot:</strong> {p.kind.limits}</p>
                {p.abstract && <details className="mt-2"><summary className="cursor-pointer py-2 text-sm font-semibold">Full abstract</summary><p lang="en" className="leading-relaxed">{p.abstract}</p></details>}
                {p.abstract && <Explain kind="paper" target={p.id} start={lang} />}
                <div className="mt-2 flex flex-wrap items-center gap-4">
                  <Out href={p.url}>Original publication</Out>
                  <Save kind="paper" item={{ ref: p.url, title: p.title, note: `${p.kind.label}, ${p.date}`.slice(0, 300) }} />
                </div>
              </li>
            ))}
          </ul>
          {!found.data.results.length && (
            <p className="rounded-3xl bg-card p-7">
              No publications matched.{' '}
              {asked.india && <button type="button" onClick={() => (setIndia(false), setAsked((a) => ({ ...a, india: false, page: 1 })))} className="font-semibold underline underline-offset-4">Search studies from everywhere</button>}
            </p>
          )}
          <div className="mt-4 flex gap-3">
            {asked.page > 1 && <button type="button" onClick={() => setAsked((a) => ({ ...a, page: a.page - 1 }))} className="min-h-11 rounded-full border border-plum px-5 text-sm font-semibold">Previous</button>}
            {found.data.more && <button type="button" onClick={() => setAsked((a) => ({ ...a, page: a.page + 1 }))} className="min-h-11 rounded-full border border-plum px-5 text-sm font-semibold">Next</button>}
          </div>
        </>
      )}
    </>
  )
}

function Studies({ start, lang }: { start: string; lang: ViewProps['person']['lang'] }) {
  const [draft, setDraft] = useState(start)
  const [india, setIndia] = useState(true)
  const [asked, setAsked] = useState({ q: start, india: true, token: '' })
  const found = useLoad<Trials>(asked.q.length > 1 ? `/research/trials?q=${encodeURIComponent(asked.q)}&india=${asked.india ? 1 : 0}&token=${encodeURIComponent(asked.token)}` : null)
  return (
    <>
      <SearchBar value={draft} onChange={setDraft} onSearch={() => setAsked({ q: draft.trim(), india, token: '' })}>
        <label className="flex min-h-14 items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={india} onChange={(e) => setIndia(e.target.checked)} className="h-5 w-5 accent-plum" /> Sites in India</label>
      </SearchBar>
      <Loading state={found} />
      {found.data && (
        <>
          <p className="mb-3 text-sm text-muted">{found.data.total?.toLocaleString('en-IN')} studies {asked.india ? 'with sites in India ' : ''}on {found.data.source}. Being registered does not mean a treatment works or is approved.</p>
          <ul className="space-y-4">
            {found.data.results.map((t) => (
              <li key={t.id} className="rounded-3xl bg-card p-6">
                <p className="eyebrow">{t.type}{t.phases.length > 0 && ` · ${t.phases.join(', ')}`} · {t.status}</p>
                <h2 className="text-2xl leading-snug">{t.title}</h2>
                <p className="text-sm text-muted">{t.id} · started {t.start ?? 'not stated'} · updated {t.updated ?? 'not stated'}</p>
                <p className="mt-2 text-sm">{t.conditions.join(', ')}</p>
                <details><summary className="cursor-pointer py-2 text-sm font-semibold">The sponsor’s summary</summary><p>{t.summary}</p></details>
                <p className="rounded-2xl bg-oat px-4 py-3 text-sm">{t.limits}</p>
                <Explain kind="trial" target={t.id} start={lang} />
                <Out href={t.url}>Registry entry</Out>
              </li>
            ))}
          </ul>
          {!found.data.results.length && <p className="rounded-3xl bg-card p-7">No studies matched.</p>}
          {found.data.next && <button type="button" onClick={() => setAsked((a) => ({ ...a, token: found.data!.next! }))} className="mt-4 min-h-11 rounded-full border border-plum px-5 text-sm font-semibold">Next</button>}
        </>
      )}
    </>
  )
}

function Ask({ lang }: { lang: ViewProps['person']['lang'] }) {
  const ai = useAi()
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState<Answer>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const ask = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    setAnswer(undefined)
    try {
      setAnswer(await api<Answer>('/ask', 'POST', { question, lang, allow_ai: true }))
    } catch (problem) {
      setError((problem as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <form onSubmit={ask} className="mb-5 max-w-3xl rounded-3xl bg-card p-6">
        <label className="block">
          <span className="font-semibold">Your question</span>
          <textarea value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={500} rows={3} placeholder="What can cause low ferritin?" className="mt-2 w-full rounded-2xl border border-rule bg-porcelain p-4" />
        </label>
        <p className="text-sm text-muted">Your question is sent to the AI service, and search words from it to MedlinePlus, PubMed and drug databases. Leave out names and numbers about you.</p>
        <button type="submit" disabled={busy || question.trim().length < 3 || !ai?.text.length} className="mt-3 min-h-12 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain disabled:opacity-50">{busy ? 'Reading sources…' : 'Send and answer'}</button>
        {ai && !ai.text.length && <p className="mt-2 text-sm">AI is off on this server.</p>}
        <p role="alert" className="mt-2 text-sm font-semibold text-emph">{error}</p>
      </form>
      {answer && (
        <article lang={lang} className="rounded-3xl bg-card p-6 shadow-lift">
          {answer.enough !== 'yes' && <p className="mb-3 rounded-2xl bg-blush px-4 py-3 font-semibold">{answer.enough === 'partly' ? 'The sources answer only part of this.' : 'The sources found do not answer this.'}</p>}
          {answer.points.map((p, i) => <p key={i} className="mb-3 text-lg leading-relaxed">{p.text} <span className="text-sm font-semibold">[{p.sources.join(', ')}]</span></p>)}
          {answer.points.length > 0 && <Listen text={answer.points.map((p) => p.text).join(' ')} lang={lang} ai={ai} />}
          {answer.not_covered.length > 0 && <div className="mt-4 rounded-2xl bg-oat p-4"><h2 className="text-xl">Not covered or uncertain</h2><ul className="list-disc pl-5">{answer.not_covered.map((n) => <li key={n}>{n}</li>)}</ul></div>}
          <h2 className="mt-5 text-2xl">Sources</h2>
          <ul>
            {answer.sources.map((s) => (
              <li key={s.id} lang="en" className={`border-t border-rule py-3 ${s.used ? '' : 'opacity-60'}`}>
                <p className="text-xs font-semibold text-muted">{s.id} · {s.kind}{s.date && ` · ${s.date}`}{!s.used && ' · not used'}</p>
                <Out href={s.url}>{s.title}</Out>
                <p className="text-sm text-muted">{s.quote}…</p>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">{answer.note}</p>
        </article>
      )}
    </>
  )
}
