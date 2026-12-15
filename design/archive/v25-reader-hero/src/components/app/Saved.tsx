/* What the person saved or looked at. Held encrypted in their account. */
import { useState } from 'react'
import { api, type Saved as Item } from '../../api'
import { drugLink } from './Medicines'
import { termLink } from './Glossary'
import { Loading, useLoad } from './lib'
import { Title } from './parts'

const NOTES: Record<string, string> = { term: 'Medical word', medicine: 'Medicine', glossary: 'Glossary search', research: 'Research search' }

const LISTS = [
  { kind: 'term', title: 'Medical words', link: (i: Item) => termLink(i.ref) },
  { kind: 'medicine', title: 'Medicines', link: (i: Item) => drugLink(i.ref) },
  { kind: 'paper', title: 'Research', link: (i: Item) => i.ref },
  { kind: 'viewed', title: 'Recently viewed', link: (i: Item) => i.ref },
  { kind: 'search', title: 'Search history', link: (i: Item) => (i.note === 'medicine' ? `#/app/medicines/find/${encodeURIComponent(i.title)}` : i.note === 'research' ? `#/app/medicines/research/${encodeURIComponent(i.title)}` : '#/app/glossary') },
]

function List({ kind, title, link }: (typeof LISTS)[number]) {
  const state = useLoad<{ items: Item[] }>(`/library/${kind}`)
  const [error, setError] = useState('')
  const remove = async (ref?: string) => {
    try {
      await api(`/library/${kind}${ref ? `?ref=${encodeURIComponent(ref)}` : ''}`, 'DELETE')
      state.retry()
    } catch (problem) {
      setError((problem as Error).message)
    }
  }
  const items = state.data?.items
  return (
    <section className="rounded-3xl bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-3xl">{title}</h2>
        {!!items?.length && <button type="button" onClick={() => remove()} className="min-h-11 text-sm font-semibold underline underline-offset-4">Clear all</button>}
      </div>
      <Loading state={state} />
      {items && !items.length && <p className="mt-2 text-muted">Nothing here yet.</p>}
      <p role="alert" className="text-sm text-emph">{error}</p>
      <ul>
        {items?.map((i) => (
          <li key={i.ref} className="flex items-center justify-between gap-3 border-t border-rule py-2">
            <a href={link(i)} target={link(i).startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="font-semibold underline-offset-4 hover:underline">{i.title}<span className="block text-xs font-normal text-muted">{NOTES[i.note] ?? i.note}</span></a>
            <button type="button" aria-label={`Remove ${i.title}`} onClick={() => remove(i.ref)} className="min-h-11 px-2 text-sm underline">Remove</button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Saved() {
  return (
    <>
      <Title note="Kept in your account, encrypted. Remove anything at any time.">Saved</Title>
      <div className="grid items-start gap-5 lg:grid-cols-2">{LISTS.map((l) => <List key={l.kind} {...l} />)}</div>
    </>
  )
}
