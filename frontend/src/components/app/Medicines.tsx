/* MediDrug: search and profiles. Every line of medicine information is quoted from a source. */
import { Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { api, LANGS, type Found, type Lang, type Medicine, type Resolved, type Saved } from '../../api'
import type { ViewProps } from './Dashboard'
import { Interactions } from './Interactions'
import { Chips, Explain, Loading, note, Out, PlainWords, Save, Source, useAi, useLoad } from './lib'
import { Listen } from './Listen'
import { MedicineReport } from './MedicineReport'
import { Title } from './parts'
import { Research } from './Research'

export const drugLink = (rxcui: string) => `#/app/medicines/drug/${rxcui}`
const TABS = [['', 'Search'], ['check', 'Check medicines together'], ['research', 'Research explorer']]

export function Medicines(props: ViewProps) {
  const [, , , page = '', value = ''] = location.hash.split('/')
  return (
    <>
      <nav aria-label="Medicine tools" className="mb-6 flex flex-wrap gap-2">
        {TABS.map(([id, label]) => (
          <a key={id} href={`#/app/medicines${id ? `/${id}` : ''}`} aria-current={page === id ? 'page' : undefined} className={`inline-flex min-h-11 items-center rounded-full border px-5 text-sm font-semibold ${page === id ? 'border-plum bg-plum text-porcelain' : 'border-rule bg-card'}`}>{label}</a>
        ))}
      </nav>
      {page === 'drug' ? <Profile key={value} rxcui={value} {...props} /> : page === 'check' ? <Interactions /> : page === 'research' ? <Research {...props} /> : <Find key={value} start={page === 'find' ? decodeURIComponent(value) : ''} />}
    </>
  )
}

function Find({ start }: { start: string }) {
  const [draft, setDraft] = useState(start)
  const [by, setBy] = useState('name')
  const [asked, setAsked] = useState({ q: start, by: 'name', page: 1 })
  const found = useLoad<Found>(asked.q.length > 1 ? `/medicines?q=${encodeURIComponent(asked.q)}&by=${asked.by}&page=${asked.page}` : null)
  const history = useLoad<{ items: Saved[] }>('/library/search')
  const viewed = useLoad<{ items: Saved[] }>('/library/viewed')
  const search = (q: string, mode = by) => {
    setDraft(q)
    setBy(mode)
    setAsked({ q: q.trim(), by: mode, page: 1 })
    if (q.trim().length > 1) note('search', `medicine:${q.trim().toLowerCase()}`, q.trim(), 'medicine')
  }
  const past = history.data?.items.filter((i) => i.note === 'medicine').slice(0, 6) ?? []
  const recent = viewed.data?.items.filter((i) => i.note === 'medicine').slice(0, 6) ?? []
  const data = found.data

  return (
    <>
      <Title note="Find a medicine, then read what its official label says.">MediDrug</Title>
      <p className="mb-5 rounded-2xl bg-blush px-5 py-3 text-sm"><strong>Indian brand name? Type the composition printed on the strip</strong> (the “IP” line). A short list of very common Indian brands (such as Dolo or Crocin) is recognised and shown as “usually contains”; other brand names are not. Information comes from US sources and is not advice about your medicine or dose. In an emergency, dial 112.</p>
      <form className="mb-5 flex max-w-3xl flex-wrap gap-2" onSubmit={(e: FormEvent) => (e.preventDefault(), search(draft))}>
        <select aria-label="Search by" value={by} onChange={(e) => setBy(e.target.value)} className="min-h-14 rounded-full border border-rule bg-card px-4 text-sm">
          <option value="name">Name or composition</option>
          <option value="class">Drug class</option>
          <option value="condition">Condition or use</option>
        </select>
        <label className="relative min-w-52 flex-1">
          <span className="sr-only">Search medicines</span>
          <Search size={18} aria-hidden className="absolute top-1/2 left-5 -translate-y-1/2 text-muted" />
          <input type="search" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={by === 'name' ? 'paracetamol, or Telmisartan IP 40 mg + Amlodipine IP 5 mg' : by === 'class' ? 'proton pump inhibitor' : 'hypertension'} className="min-h-14 w-full rounded-full border border-rule bg-card pr-4 pl-13 text-lg" />
        </label>
        <button type="submit" className="min-h-14 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain">Search</button>
      </form>
      {!asked.q && (
        <div className="space-y-2 text-sm">
          {past.length > 0 && <p><span className="font-semibold">Searched before: </span>{past.map((i) => <button key={i.ref} type="button" onClick={() => search(i.title, 'name')} className="mr-3 min-h-9 underline underline-offset-4">{i.title}</button>)}</p>}
          {recent.length > 0 && <p><span className="font-semibold">Recently viewed: </span>{recent.map((i) => <a key={i.ref} href={i.ref} className="mr-3 underline underline-offset-4">{i.title}</a>)}</p>}
          <p className="rounded-3xl bg-card p-7 text-base">Type a medicine name to begin.</p>
        </div>
      )}
      <Loading state={found} />
      {!!data?.missed?.length && <p role="alert" className="mb-3 rounded-2xl bg-blush px-5 py-3">Not recognised from your composition: <strong>{data.missed.join(', ')}</strong>. It may be sold in India but not listed in these US sources.</p>}
      {data && !data.results.length && !data.missed?.length && (
        <p className="rounded-3xl bg-card p-7">
          Nothing matched “{asked.q}” exactly.{asked.by === 'name' && ' This brand is not on our short list of common Indian brands: type the ingredient from the “IP” line.'}
          {data.suggestions.length > 0 && <> Did you mean {data.suggestions.map((s) => <button key={s} type="button" onClick={() => search(s)} className="mx-1 font-semibold underline underline-offset-4">{s}</button>)}? Check the spelling on the pack before choosing: similar names can be very different medicines.</>}
        </p>
      )}
      {data && !data.results.length && !data.missed?.length && asked.by === 'name' && <Unlisted key={asked.q} name={asked.q} />}
      {data && data.results.length > 0 && (
        <>
          <p className="mb-2 text-sm text-muted">From {data.source}. Check that the name matches the active ingredient on your pack: some brand names are shared by different substances.</p>
          <ul className="grid gap-3 md:grid-cols-2">
            {data.results.map((r) => (
              <li key={r.name}>
                {r.rxcui ? (
                  <a href={drugLink(r.rxcui)} className="block rounded-2xl bg-card p-5 hover:bg-oat"><span className="font-serif text-3xl">{r.name}</span><span className="block text-sm text-muted">{r.note}</span></a>
                ) : (
                  <button type="button" onClick={() => search(r.name, 'name')} className="block w-full rounded-2xl bg-card p-5 text-left hover:bg-oat"><span className="font-serif text-3xl">{r.name}</span><span className="block text-sm text-muted">{r.note}</span></button>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex gap-3">
            {asked.page > 1 && <button type="button" onClick={() => setAsked((a) => ({ ...a, page: a.page - 1 }))} className="min-h-11 rounded-full border border-plum px-5 text-sm font-semibold">Previous</button>}
            {data.more && <button type="button" onClick={() => setAsked((a) => ({ ...a, page: a.page + 1 }))} className="min-h-11 rounded-full border border-plum px-5 text-sm font-semibold">More</button>}
          </div>
        </>
      )}
    </>
  )
}

/* A brand no list here knows: the AI may suggest what it usually contains, but only ingredients RxNorm confirms are kept. */
function Unlisted({ name }: { name: string }) {
  const ai = useAi()
  const [found, setFound] = useState<Resolved>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const ask = async () => {
    setBusy(true)
    setError('')
    try {
      setFound(await api<Resolved>('/medicines/resolve', 'POST', { name, allow_ai: true }))
    } catch (problem) {
      setError((problem as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="mt-3 rounded-3xl bg-lavender p-6">
      <h2 className="font-serif text-2xl">Not found? Ask AI what “{name}” usually contains</h2>
      <p className="mt-1 text-sm">No official source here lists this brand. The AI can suggest its usual ingredients. Only the brand name is sent, and each suggested ingredient is checked against RxNorm. This is a guess: compare it with the composition on your strip.</p>
      <button type="button" disabled={busy || !ai?.text.length} onClick={ask} className="mt-3 min-h-11 rounded-full bg-plum px-5 text-sm font-semibold text-porcelain disabled:opacity-50">{busy ? 'Asking…' : 'Ask AI for a suggestion'}</button>
      {ai && !ai.text.length && <span className="ml-2 text-xs">AI is off on this server.</span>}
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-emph">{error}</p>}
      {found && (
        <div aria-live="polite" className="mt-3">
          {found.ingredients.length > 0 ? (
            <ul className="grid gap-3 md:grid-cols-2">
              {found.ingredients.map((i) => <li key={i.rxcui}><a href={drugLink(i.rxcui)} className="block rounded-2xl bg-card p-5 hover:bg-oat"><span className="font-serif text-3xl">{i.name}</span><span className="block text-sm text-muted">AI suggestion, confirmed as a real ingredient in RxNorm</span></a></li>)}
            </ul>
          ) : <p className="rounded-2xl bg-card p-4">The AI could not name this brand’s ingredients with confidence. Type the ingredient from the “IP” line on the pack instead.</p>}
          {found.unconfirmed.length > 0 && <p className="mt-2 text-sm">Not found in RxNorm, so left out: {found.unconfirmed.join(', ')}.</p>}
          <p className="mt-2 text-xs">{found.note}{!found.sure && ' The AI was not fully sure.'}</p>
        </div>
      )}
    </div>
  )
}

function Profile({ rxcui, person, setPerson }: ViewProps & { rxcui: string }) {
  const state = useLoad<Medicine>(`/medicines/${rxcui}`)
  const [seen, setSeen] = useState(false)
  const m = state.data
  if (m && !seen) {
    setSeen(true)
    note('viewed', drugLink(rxcui), m.name, 'medicine')
  }
  const ai = useAi()
  const lang: Lang = person.lang
  const title = m && (m.indian_name ?? m.name)
  const question = m && `Can you tell me about ${title}, and whether it matters for me?`
  return (
    <>
      <Loading state={state} />
      {m && (
        <>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <Title note={[m.indian_name ? `Called ${m.name} in US sources.` : '', m.classes.join(', ') || 'No drug class is listed by the source.'].filter(Boolean).join(' ')}>{title!}</Title>
            <span className="flex flex-wrap gap-2">
              <Save kind="medicine" item={{ ref: rxcui, title: title!, note: '' }} />
              <button type="button" disabled={person.own.includes(question!)} onClick={() => setPerson((p) => ({ ...p, own: [...p.own, question!] }))} className="min-h-11 rounded-full bg-plum px-5 text-sm font-semibold text-porcelain disabled:opacity-60">{person.own.includes(question!) ? 'In your questions' : 'Ask my doctor about this'}</button>
            </span>
          </div>
          <MedicineReport rxcui={rxcui} lang={lang} setLang={(l) => setPerson((p) => ({ ...p, lang: l }))} title={title!} />
          <h2 className="mb-3 font-serif text-3xl">The full label, word for word</h2>
          <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
            <article className="rounded-3xl bg-card p-6 shadow-lift">
              {!m.sections.length && <p>No US label was found for this name, so no medicine information is shown. If this is an Indian brand, search the active ingredient printed on the pack.</p>}
              {m.sections.length > 0 && (
                <div className="mb-3"><Chips label="Language" value={lang} options={LANGS.map((l) => [l.id, l.label])} onPick={(v) => setPerson((p) => ({ ...p, lang: v as Lang }))} /></div>
              )}
              {m.sections.length > 0 && <Explain key={lang} kind="medicine" target={rxcui} start={lang} />}
              {m.sections.map((s) => (
                <details key={s.key} open={s.key === 'uses' || s.key === 'boxed'} className={`border-b border-rule ${s.key === 'boxed' ? 'rounded-2xl bg-blush px-4' : ''}`}>
                  <summary className="cursor-pointer py-3 font-serif text-2xl">{s.heading}</summary>
                  <div className="pb-4">
                    <p lang="en" className="leading-relaxed whitespace-pre-wrap">{s.text}{s.cut && '… (continued on the label)'}</p>
                    <div className="mt-2"><Listen text={`${s.heading}. ${s.text}`} lang="en" ai={ai} /></div>
                    <PlainWords key={lang} start={lang} names={[...m.ingredients, m.name]} text={s.text} />
                  </div>
                </details>
              ))}
              {m.source && <div className="mt-4"><Source source={m.source} /><p className="text-xs text-muted">This is one manufacturer’s US label. Labels differ between makers and countries. Dosing instructions are left out on purpose: follow your own prescription.</p></div>}
            </article>
            <div className="space-y-4">
              <section className="rounded-3xl bg-card p-6">
                <h2 className="text-3xl">Basics</h2>
                <dl className="mt-2">
                  {([['Active ingredients', m.ingredients.join(', ')], ['US brands containing it', m.brands.slice(0, 8).join(', ') || 'None listed'], ['Label maker', m.manufacturer ?? 'Not stated']] as const).map(([k, v]) => (
                    <div key={k} className="border-b border-rule py-2"><dt className="text-sm text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>
                  ))}
                </dl>
                {m.brands.length > 8 && <details className="mt-2"><summary className="cursor-pointer py-2 font-semibold">All {m.brands.length} brand names listed, including mixtures</summary><p className="text-sm">{m.brands.join(', ')}</p></details>}
                <details className="mt-2"><summary className="cursor-pointer py-2 font-semibold">Forms and strengths (RxNorm, {m.products.length})</summary><ul className="list-disc pl-5 text-sm">{m.products.map((p) => <li key={p}>{p}</li>)}</ul></details>
              </section>
              <section className="rounded-3xl bg-oat p-6">
                <h2 className="text-2xl">India</h2>
                <p className="mt-1">{m.india.status}</p>
                {m.india.links.map((l) => <p key={l.url}><Out href={l.url}>{l.title}</Out></p>)}
              </section>
              <section className="rounded-3xl bg-lavender p-6">
                <h2 className="text-2xl">More</h2>
                {m.links.map((l) => <p key={l.url}><Out href={l.url}>MedlinePlus: {l.title}</Out></p>)}
                <p><a href="#/app/medicines/check" className="inline-flex min-h-11 items-center font-semibold underline">Check it with your other medicines</a></p>
                <p><a href={`#/app/medicines/research/${encodeURIComponent(m.ingredients.join(' '))}`} className="inline-flex min-h-11 items-center font-semibold underline">Research on this medicine</a></p>
              </section>
            </div>
          </div>
        </>
      )}
    </>
  )
}
