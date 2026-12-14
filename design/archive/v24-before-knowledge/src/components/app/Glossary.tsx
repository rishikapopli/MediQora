import { Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api, LANGS, type Lang, type Term } from '../../api'
import type { ViewProps } from './Dashboard'
import { Listen } from './Listen'
import { Title } from './parts'

export function Glossary({ person }: ViewProps) {
  const [terms, setTerms] = useState<Term[]>()
  const [error, setError] = useState('')
  const [lang, setLang] = useState<Lang>(person.lang)
  useEffect(() => void api<{ terms: Term[] }>('/glossary').then((d) => setTerms(d.terms), (e: Error) => setError(e.message)), [])
  const [query, setQuery] = useState('')
  const [letter, setLetter] = useState('')
  const q = query.trim().toLowerCase()
  const letters = [...new Set((terms ?? []).map((t) => t.term[0]))]
  const found = (terms ?? []).filter((t) => (q ? [t.term, t.hi, t.pa, ...Object.values(t.meaning)].join(' ').toLowerCase().includes(q) : !letter || t.term[0] === letter))

  return (
    <>
      <Title note="The words on your reports, in English, Hindi and Punjabi.">Medical glossary</Title>
      <label className="relative mb-4 block max-w-xl">
        <span className="sr-only">Search words</span>
        <Search size={18} aria-hidden className="absolute top-1/2 left-5 -translate-y-1/2 text-muted" />
        <input type="search" value={query} onChange={(e) => (setQuery(e.target.value), setLetter(''))} placeholder="Type a word from your report" className="min-h-14 w-full rounded-full border border-rule bg-card pr-5 pl-13 text-lg" />
      </label>
      <div className="mb-6 flex flex-wrap gap-1.5" role="group" aria-label="Filter by first letter">
        {['', ...letters].map((l) => (
          <button key={l || 'all'} type="button" aria-pressed={!q && letter === l} onClick={() => (setLetter(l), setQuery(''))} className={`h-11 min-w-11 rounded-full px-3 text-sm font-semibold ${!q && letter === l ? 'bg-plum text-porcelain' : 'bg-card hover:bg-blush'}`}>{l || 'All'}</button>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Language of meanings">
        {LANGS.map((l) => (
          <button key={l.id} type="button" aria-pressed={lang === l.id} onClick={() => setLang(l.id)} className={`min-h-11 rounded-full border px-5 text-sm font-semibold ${lang === l.id ? 'border-plum bg-blush' : 'border-rule bg-card'}`}>{l.label}</button>
        ))}
      </div>
      {!terms && <p role="status" className="rounded-3xl bg-card p-7">{error || 'Loading…'}</p>}
      <p role="status" className="sr-only">{found.length} words shown</p>
      {found.length ? (
        <dl className="gap-4 md:columns-2 xl:columns-3">
          {found.map((t) => (
            <div key={t.term} className="mb-4 break-inside-avoid rounded-2xl bg-card p-5">
              <dt className="font-serif text-3xl leading-tight">
                {t.term}
                <span className="block text-xl text-soft"><span lang="hi">{t.hi}</span> · <span lang="pa">{t.pa}</span></span>
              </dt>
              <dd lang={lang} className="mt-2 leading-snug text-soft">{t.meaning[lang]}</dd>
              <dd className="mt-3"><Listen text={`${lang === 'en' ? t.term : t[lang]}. ${t.meaning[lang]}`} lang={lang} /></dd>
            </div>
          ))}
        </dl>
      ) : (
        terms && <p className="rounded-3xl bg-card p-7">“{query}” is not in the glossary yet. Your doctor can tell you what it means.</p>
      )}
    </>
  )
}
