import { Search } from 'lucide-react'
import { useState } from 'react'
import { Title } from './parts'
import { TERMS } from './terms'

const LETTERS = [...new Set(TERMS.map(([t]) => t[0]))]

export function Glossary() {
  const [query, setQuery] = useState('')
  const [letter, setLetter] = useState('')
  const q = query.trim().toLowerCase()
  const found = TERMS.filter(([t, m]) => (q ? `${t} ${m}`.toLowerCase().includes(q) : !letter || t[0] === letter))

  return (
    <>
      <Title note="The words on your reports, in plain English. Hindi and Punjabi are still to come.">Medical glossary</Title>
      <label className="relative mb-4 block max-w-xl">
        <span className="sr-only">Search words</span>
        <Search size={18} aria-hidden className="absolute top-1/2 left-5 -translate-y-1/2 text-muted" />
        <input type="search" value={query} onChange={(e) => (setQuery(e.target.value), setLetter(''))} placeholder="Type a word from your report" className="min-h-14 w-full rounded-full border border-rule bg-card pr-5 pl-13 text-lg" />
      </label>
      <div className="mb-6 flex flex-wrap gap-1.5" role="group" aria-label="Filter by first letter">
        {['', ...LETTERS].map((l) => (
          <button key={l || 'all'} type="button" aria-pressed={!q && letter === l} onClick={() => (setLetter(l), setQuery(''))} className={`h-11 min-w-11 rounded-full px-3 text-sm font-semibold ${!q && letter === l ? 'bg-plum text-porcelain' : 'bg-card hover:bg-blush'}`}>{l || 'All'}</button>
        ))}
      </div>
      <p role="status" className="sr-only">{found.length} words shown</p>
      {found.length ? (
        <dl className="gap-4 md:columns-2 xl:columns-3">
          {found.map(([term, meaning]) => (
            <div key={term} className="mb-4 break-inside-avoid rounded-2xl bg-card p-5">
              <dt className="font-serif text-3xl leading-tight">{term}</dt>
              <dd className="mt-2 leading-snug text-soft">{meaning}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="rounded-3xl bg-card p-7">“{query}” is not in the glossary yet. Your doctor can tell you what it means.</p>
      )}
    </>
  )
}
