/* MediGlossary: search in three languages, then open a profile read from MedlinePlus. */
import { Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { LANGS, type Glossary as Found, type Lang, type Saved, type TermDetail } from '../../api'
import type { Person, ViewProps } from './Dashboard'
import { Chips, Explain, Loading, note, Out, Save, Source, useAi, useLoad } from './lib'
import { Listen } from './Listen'
import { Title } from './parts'

export const termLink = (id: string) => `#/app/glossary/${encodeURIComponent(id)}`

/* The one language the page is shown in: the person's own language setting, changed here with the selector. */
function LanguagePick({ person, setPerson }: ViewProps) {
  return <Chips label="Language" value={person.lang} options={LANGS.map((l) => [l.id, l.label])} onPick={(v) => setPerson((p: Person) => ({ ...p, lang: v as Lang }))} />
}

const inLanguage = (t: { term: string; hi: string; pa: string }, lang: Lang) => (lang === 'en' ? t.term : t[lang])

export function Glossary(props: ViewProps) {
  const id = location.hash.split('/')[3]
  return id ? <Profile key={id} id={decodeURIComponent(id)} {...props} /> : <Browse {...props} />
}

function Browse({ person, setPerson }: ViewProps) {
  const ai = useAi()
  const lang = person.lang
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [type, setType] = useState('')
  const found = useLoad<Found>(`/glossary?q=${encodeURIComponent(query)}&category=${category}&type=${type}`)
  const topics = useLoad<{ topics: { id: string; title: string }[] }>(query.length > 2 ? `/glossary/topics?q=${encodeURIComponent(query)}` : null)
  const history = useLoad<{ items: Saved[] }>('/library/search')
  const viewed = useLoad<{ items: Saved[] }>('/library/viewed')
  const search = (q: string) => {
    setDraft(q)
    setQuery(q.trim())
    if (q.trim().length > 1) note('search', `glossary:${q.trim().toLowerCase()}`, q.trim(), 'glossary')
  }
  const past = history.data?.items.filter((i) => i.note === 'glossary').slice(0, 6) ?? []
  const recent = viewed.data?.items.filter((i) => i.note === 'term').slice(0, 6) ?? []
  const data = found.data

  return (
    <>
      <Title note="Medical words in English, Hindi and Punjabi. Search by a word, short form, condition, symptom or the everyday name.">MediGlossary</Title>
      <form className="mb-4 flex max-w-2xl gap-2" onSubmit={(e: FormEvent) => (e.preventDefault(), search(draft))}>
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search words, conditions or symptoms</span>
          <Search size={18} aria-hidden className="absolute top-1/2 left-5 -translate-y-1/2 text-muted" />
          <input type="search" value={draft} onChange={(e) => (setDraft(e.target.value), !e.target.value && setQuery(''))} placeholder="Hb, sugar, BP, khoon ki kami, पीलिया" className="min-h-14 w-full rounded-full border border-rule bg-card pr-4 pl-13 text-lg" />
        </label>
        <button type="submit" className="min-h-14 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain">Search</button>
      </form>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)} className="min-h-11 rounded-full border border-rule bg-card px-4 text-sm">
          <option value="">All categories</option>
          {Object.entries(data?.categories ?? {}).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select aria-label="Type" value={type} onChange={(e) => setType(e.target.value)} className="min-h-11 rounded-full border border-rule bg-card px-4 text-sm">
          <option value="">All types</option>
          {Object.entries(data?.types ?? {}).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <LanguagePick person={person} setPerson={setPerson} />
      </div>
      {!query && (past.length > 0 || recent.length > 0) && (
        <div className="mb-5 space-y-1 text-sm">
          {past.length > 0 && <p><span className="font-semibold">Searched before: </span>{past.map((i) => <button key={i.ref} type="button" onClick={() => search(i.title)} className="mr-3 min-h-9 underline underline-offset-4">{i.title}</button>)}</p>}
          {recent.length > 0 && <p><span className="font-semibold">Recently viewed: </span>{recent.map((i) => <a key={i.ref} href={i.ref} className="mr-3 underline underline-offset-4">{i.title}</a>)}</p>}
        </div>
      )}
      <Loading state={found} />
      {data && !data.terms.length && (
        <p className="rounded-3xl bg-card p-7">
          “{query}” is not in our word list.
          {data.suggestions.length > 0 && <> Did you mean {data.suggestions.map((s) => <button key={s} type="button" onClick={() => search(s)} className="mx-1 font-semibold underline underline-offset-4">{s}</button>)}?</>}
        </p>
      )}
      {query.length > 2 && data && (!data.terms.length || data.terms.some((t) => t.type === 'medicine')) && (
        <p className="mb-4 rounded-2xl bg-oat px-5 py-3 text-sm">
          Is it a medicine? <a href={`#/app/medicines/find/${encodeURIComponent(query)}`} className="font-semibold underline underline-offset-4">Read about “{query}” in MediDrug</a>
        </p>
      )}
      <p role="status" className="sr-only">{data?.terms.length ?? 0} words shown</p>
      <ul className="gap-4 md:columns-2 xl:columns-3">
        {data?.terms.map((t) => (
          <li key={t.id} className="mb-4 break-inside-avoid rounded-2xl bg-card p-5">
            <a href={termLink(t.id)} lang={lang} className="font-serif text-3xl leading-tight underline-offset-4 hover:underline">{inLanguage(t, lang)}</a>
            <p lang={lang} className="mt-2 leading-snug text-soft">{t.meaning[lang]}</p>
            <div className="mt-2"><Listen text={`${inLanguage(t, lang)}. ${t.meaning[lang]}`} lang={lang} ai={ai} /></div>
          </li>
        ))}
      </ul>
      {query.length > 2 && (
        <section className="mt-4 rounded-3xl bg-lavender p-6">
          <h2 className="text-3xl">Health topics mentioning “{query}”</h2>
          <p className="text-sm">From MedlinePlus. A topic that mentions a symptom is not a diagnosis of it.</p>
          {topics.loading && <p role="status" className="mt-2">Searching…</p>}
          {topics.error && <p role="alert" className="mt-2 font-semibold">{topics.error}</p>}
          <ul className="mt-3 grid gap-2 md:grid-cols-2">
            {topics.data?.topics.map((t) => <li key={t.id}><a href={termLink(t.id)} className="block min-h-11 rounded-2xl bg-card px-4 py-3 font-semibold hover:bg-oat">{t.title}</a></li>)}
          </ul>
          {topics.data && !topics.data.topics.length && <p className="mt-2">No topic found.</p>}
        </section>
      )}
    </>
  )
}

function Profile({ id, person, setPerson }: ViewProps & { id: string }) {
  const ai = useAi()
  const lang = person.lang
  const state = useLoad<TermDetail>(`/glossary/entry?id=${encodeURIComponent(id)}`)
  const [seen, setSeen] = useState(false)
  const d = state.data
  if (d && !seen) {
    setSeen(true)
    note('viewed', termLink(id), d.title, 'term')
  }
  const t = d?.term
  return (
    <>
      <p className="mb-3"><a href="#/app/glossary" className="text-sm font-semibold underline underline-offset-4">← All words</a></p>
      <Loading state={state} />
      {d && (
        <>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <Title note={t ? [t.full, t.aka.length ? `also: ${t.aka.join(', ')}` : ''].filter(Boolean).join(' · ') : 'MedlinePlus health topic'}>{t ? inLanguage(t, lang) : d.title}</Title>
            <Save kind="term" item={{ ref: id, title: d.title, note: '' }} />
          </div>
          <div className="mb-4"><LanguagePick person={person} setPerson={setPerson} /></div>
          <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
            <div className="space-y-4">
              {d.problem && <p role="alert" className="rounded-3xl bg-blush p-6"><strong>The detailed profile could not be fetched.</strong> {d.problem}</p>}
              {d.profile ? (
                <article className="rounded-3xl bg-card p-6 shadow-lift">
                  <Explain key={lang} kind="term" target={id} start={lang} />
                  {d.profile.sections.map((s, i) => (
                    <details key={s.heading + i} open={i < 2} className="border-b border-rule">
                      <summary className="cursor-pointer py-3 font-serif text-2xl">{s.heading}</summary>
                      <div lang="en" className="space-y-2 pb-4 leading-relaxed">{s.paragraphs.map((p, n) => <p key={n}>{p}</p>)}</div>
                    </details>
                  ))}
                  <div className="mt-4"><Source source={d.profile.source} /></div>
                  {d.profile.references.length > 0 && (
                    <details className="mt-2 text-sm">
                      <summary className="cursor-pointer py-2 font-semibold">References the source lists</summary>
                      <ol className="list-decimal space-y-1 pl-5 break-words">{d.profile.references.map((r) => <li key={r}>{r}</li>)}</ol>
                    </details>
                  )}
                </article>
              ) : (
                !d.problem && (t?.type === 'medicine' ? (
                  <section className="rounded-3xl bg-card p-6 shadow-lift">
                    <h2 className="text-3xl">What the official label says</h2>
                    <p className="mt-1">Uses, warnings and side effects, quoted from a US label.</p>
                    <a href={`#/app/medicines/find/${encodeURIComponent(t.term)}`} className="mt-3 inline-flex min-h-12 items-center rounded-full bg-plum px-6 text-sm font-semibold text-porcelain">Open {t.term} in MediDrug</a>
                  </section>
                ) : <p className="rounded-3xl bg-card p-6">This is a short glossary word; there is no detailed source profile for it.</p>)
              )}
            </div>
            <div className="space-y-4">
              {t && (
                <section className="rounded-3xl bg-card p-6">
                  <h2 className="text-3xl">In simple words</h2>
                  {t.say && <p className="text-sm text-muted">Say it: {t.say}</p>}
                  <div lang={lang} className="mt-3 border-t border-rule pt-3">
                    <p className="font-serif text-2xl">{inLanguage(t, lang)}</p>
                    <p className="mb-2 leading-snug">{t.meaning[lang]}</p>
                    <Listen text={`${inLanguage(t, lang)}. ${t.meaning[lang]}`} lang={lang} ai={ai} />
                  </div>
                  <p className="mt-3 text-xs text-muted">Written by MediQora and not yet reviewed by a clinician or fluent translator.</p>
                </section>
              )}
              {d.range_note && <section className="rounded-3xl bg-oat p-6"><h2 className="text-2xl">Reference range</h2><p className="mt-1">{d.range_note}</p></section>}
              <section className="rounded-3xl bg-blush p-6"><h2 className="text-2xl">When to get help</h2><p className="mt-1">{d.attention}</p></section>
              {d.related.length > 0 && (
                <section className="rounded-3xl bg-lavender p-6">
                  <h2 className="text-2xl">Related</h2>
                  <ul className="mt-2 flex flex-wrap gap-2">{d.related.map((r) => <li key={r.id}><a href={termLink(r.id)} className="inline-flex min-h-11 items-center rounded-full bg-card px-4 text-sm font-semibold">{r.term}</a></li>)}</ul>
                </section>
              )}
              <p className="text-sm">
                <Out href={`https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(d.title)}`}>Search PubMed for research</Out>
              </p>
            </div>
          </div>
        </>
      )}
    </>
  )
}
