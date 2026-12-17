/* Pieces shared by the glossary, medicine and research screens. */
import { Bookmark, BookmarkCheck, ExternalLink, Sparkles } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { api, LANGS, type AiStatus, type Explanation, type Lang, type Saved, type SourceRef, type Translation } from '../../api'
import { Listen } from './Listen'
import { Skeleton } from './parts'

export function useLoad<T>(path: string | null) {
  const [state, setState] = useState<{ path: string | null; data?: T; error?: string }>({ path: null })
  const [again, setAgain] = useState(0)
  useEffect(() => {
    if (!path) return
    let live = true
    setState({ path })
    api<T>(path).then(
      (data) => live && setState({ path, data }),
      (e: Error) => live && setState({ path, error: e.message }),
    )
    return () => void (live = false)
  }, [path, again])
  const current = state.path === path ? state : undefined
  return { data: path ? current?.data : undefined, error: path ? current?.error : undefined, loading: !!path && !current?.data && !current?.error, retry: () => setAgain((n) => n + 1) }
}

export const useAi = () => useLoad<AiStatus>('/status').data

export function Loading({ state }: { state: { loading: boolean; error?: string; retry: () => void } }) {
  if (state.loading) return (
    <div role="status" className="space-y-3">
      <Skeleton className="h-16 w-full" /><Skeleton className="h-16 w-4/5" />
      <p className="text-sm text-soft">Fetching from the source… the first time can take a few seconds.</p>
    </div>
  )
  if (!state.error) return null
  return (
    <div role="alert" className="rounded-3xl bg-blush p-7">
      <p className="font-semibold">{state.error}</p>
      <button type="button" onClick={state.retry} className="mt-3 min-h-11 rounded-full border border-plum px-5 text-sm font-semibold">Try again</button>
    </div>
  )
}

export const note = (kind: 'viewed' | 'search', ref: string, title: string, about = '') => void api(`/library/${kind}`, 'POST', { ref: ref.slice(0, 200), title: title.slice(0, 300), note: about }).catch(() => {})

export function Save({ kind, item }: { kind: 'term' | 'medicine' | 'paper'; item: Saved }) {
  const list = useLoad<{ items: Saved[] }>(`/library/${kind}`)
  const [changed, setChanged] = useState<boolean>()
  const [error, setError] = useState('')
  const saved = changed ?? !!list.data?.items.some((i) => i.ref === item.ref)
  const toggle = async () => {
    setError('')
    try {
      if (saved) await api(`/library/${kind}?ref=${encodeURIComponent(item.ref)}`, 'DELETE')
      else await api(`/library/${kind}`, 'POST', { ...item, title: item.title.slice(0, 300) })
      setChanged(!saved)
    } catch (problem) {
      setError((problem as Error).message)
    }
  }
  return (
    <span>
      <button type="button" aria-pressed={saved} onClick={toggle} className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-plum px-4 text-sm font-semibold ${saved ? 'bg-plum text-porcelain' : 'hover:bg-oat'}`}>
        {saved ? <BookmarkCheck size={16} aria-hidden /> : <Bookmark size={16} aria-hidden />} {saved ? 'Saved' : 'Save'}
      </button>
      <span role="alert" className="ml-2 text-xs text-emph">{error}</span>
    </span>
  )
}

export const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4">{children} <ExternalLink size={14} aria-hidden /></a>
)

/* Sources give dates in several shapes; full ones are shown the way they are written in India. */
export const indianDate = (value: string) => {
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value)
  return /\d{4}-\d{2}-\d{2}|[A-Z][a-z]+ \d{1,2}, \d{4}/.test(value) && !Number.isNaN(date.getTime()) ? date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : value
}

/* An AI explanation the server builds from the source it fetched itself. */
export function Explain({ kind, target, start }: { kind: 'term' | 'medicine' | 'paper' | 'trial'; target: string; start: Lang }) {
  const ai = useAi()
  const [lang, setLang] = useState(start)
  const [result, setResult] = useState<Explanation>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const explain = async () => {
    setBusy(true)
    setError('')
    try {
      setResult(await api<Explanation>('/explain', 'POST', { kind, ref: target, lang, allow_ai: true }))
    } catch (problem) {
      setError((problem as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="my-3 rounded-2xl bg-lavender p-4">
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Explanation language" value={lang} onChange={(e) => (setLang(e.target.value as Lang), setResult(undefined))} className="min-h-11 rounded-full border border-rule bg-card px-4 text-sm">
          {LANGS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
        </select>
        <button type="button" disabled={busy || !ai?.text.length} onClick={explain} title="Sends the public source text to the AI service" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-plum px-5 text-sm font-semibold text-porcelain disabled:opacity-50">
          <Sparkles size={15} aria-hidden /> {busy ? 'Explaining…' : 'Explain with AI'}
        </button>
        {ai && !ai.text.length && <span className="text-xs">AI is off on this server.</span>}
      </div>
      <p role="alert" className="text-sm font-semibold text-emph">{error}</p>
      {result && (
        <div lang={result.lang} aria-live="polite" className="mt-3 space-y-3">
          <p className="text-lg leading-relaxed">{result.summary}</p>
          {result.points.map((p, i) => <div key={i} className="rounded-xl bg-card p-3"><h3 className="font-serif text-xl">{p.heading}</h3><p className="leading-relaxed">{p.text}</p></div>)}
          {result.ask_doctor.length > 0 && <div><h3 className="font-serif text-xl">Ask your doctor</h3><ul className="list-disc pl-5">{result.ask_doctor.map((q) => <li key={q}>{q}</li>)}</ul></div>}
          {result.not_covered.length > 0 && <div><h3 className="font-serif text-xl">Not covered by this source</h3><ul className="list-disc pl-5 text-sm">{result.not_covered.map((q) => <li key={q}>{q}</li>)}</ul></div>}
          <Listen text={[result.summary, ...result.points.map((p) => `${p.heading}. ${p.text}`)].join(' ')} lang={result.lang} ai={ai} />
          <p className="text-xs">{result.note} <Out href={result.url}>Read the source</Out></p>
        </div>
      )}
    </div>
  )
}

export function Source({ source }: { source: SourceRef }) {
  return (
    <p className="text-sm text-muted">
      Source: {source.publisher}. {source.date ? `Last updated ${indianDate(source.date)}. ` : 'The source gives no update date. '}
      <Out href={source.url}>{source.title}</Out>
    </p>
  )
}

/* Plain words and translation for text taken from a public source. */
export function PlainWords({ text, names = [], start }: { text: string; names?: string[]; start: Lang }) {
  const ai = useAi()
  const [lang, setLang] = useState(start)
  const [result, setResult] = useState<Translation & { cut: boolean }>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const explain = async () => {
    setBusy(true)
    setError('')
    try {
      setResult(await api('/translate', 'POST', { text: text.slice(0, 8000), lang, names, allow_ai: true }))
    } catch (problem) {
      setError((problem as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="mt-3 border-t border-rule pt-3">
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Language" value={lang} onChange={(e) => (setLang(e.target.value as Lang), setResult(undefined))} className="min-h-11 rounded-full border border-rule bg-card px-4 text-sm">
          {LANGS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
        </select>
        <button type="button" disabled={busy || !ai?.text.length} onClick={explain} title="Sends this public text to the AI service" className="min-h-11 rounded-full bg-plum px-5 text-sm font-semibold text-porcelain disabled:opacity-50">{busy ? 'Writing…' : 'Explain in plain words'}</button>
        {ai && !ai.text.length && <span className="text-xs text-muted">AI is off on this server.</span>}
      </div>
      <p role="alert" className="text-sm font-semibold text-emph">{error}</p>
      {result && (
        <div lang={result.lang} className="mt-3 rounded-2xl bg-lavender p-4">
          <p className="leading-relaxed">{result.summary}</p>
          <div className="mt-2"><Listen text={[result.summary, ...result.lines.map((l) => l.plain)].filter(Boolean).join(' ')} lang={result.lang} ai={ai} /></div>
          <details className="mt-2">
            <summary className="cursor-pointer py-2 text-sm font-semibold">Line by line, with the original</summary>
            {result.lines.map((l, i) => (
              <div key={i} className="border-t border-plum/15 py-2">
                <p lang="en" className="text-sm text-muted">{l.original}</p>
                {result.lang !== 'en' && <p>{l.translation}</p>}
                {l.plain && <p className="text-sm">{l.plain}</p>}
              </div>
            ))}
          </details>
          <p className="mt-2 text-xs">{result.note}{result.cut && ' Only the first part of this long text was explained.'}</p>
        </div>
      )}
    </div>
  )
}

export const Chips = ({ value, options, onPick, label }: { value: string; options: [string, string][]; onPick: (v: string) => void; label: string }) => (
  <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
    {options.map(([id, text]) => (
      <button key={id} type="button" aria-pressed={value === id} onClick={() => onPick(id)} className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${value === id ? 'border-plum bg-plum text-porcelain' : 'border-rule bg-card hover:bg-blush'}`}>{text}</button>
    ))}
  </div>
)
