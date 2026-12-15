/* The signed-in person's own documents, all from the backend. */
import { ExternalLink, Trash2, Upload } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { api, LANGS, type AiStatus, type Analysis, type Context, type DocType, type Interpretation, type Report, type ReportAnswer, type Term, type Trends } from '../../api'
import type { ViewProps } from './Dashboard'
import { Listen } from './Listen'
import { Title } from './parts'
import { ReportAI } from './ReportAI'
import { LABELS, ResultCard } from './ResultCard'
import { Translate } from './Translate'

const KINDS: Record<DocType, string> = { blood: 'Blood report', prescription: 'Prescription', note: 'Doctor’s note', other: 'Medical document' }
const day = (r: Report) => new Date(r.report_date ?? r.added * 1000).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
const select = 'min-h-11 rounded-full border border-rule bg-card px-4 text-sm'

function AddOwn({ onAdded }: { onAdded: (report: Report, analyse: boolean) => void }) {
  // Off until the person turns it on, and remembered on this device.
  const [auto, setAuto] = useState(() => localStorage.getItem('mq-auto-ai') === 'yes')
  const [kind, setKind] = useState('auto')
  const [pregnant, setPregnant] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const send = async (file: File) => {
    setBusy(true)
    setError('')
    try {
      onAdded(await api<Report>(`/reports?type=${kind}&pregnant=${pregnant}`, 'POST', file), auto)
    } catch (problem) {
      setError((problem as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="max-w-md">
      <div className="flex flex-wrap gap-2">
        <select aria-label="Type of document" value={kind} onChange={(e) => setKind(e.target.value)} className={select}>
          <option value="auto">Type: find out</option>
          {Object.entries(KINDS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
        <select aria-label="Pregnant?" value={pregnant} onChange={(e) => setPregnant(e.target.value)} className={select}>
          <option value="">Pregnant: not said</option>
          <option value="yes">Pregnant: yes</option>
          <option value="no">Pregnant: no</option>
        </select>
        <label className={`inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent hover:bg-plum-soft ${busy ? 'opacity-60' : ''}`}>
          <Upload size={17} aria-hidden /> {busy ? 'Reading…' : 'Add a document'}
          <input type="file" disabled={busy} accept="application/pdf,image/png,image/jpeg" className="sr-only" onChange={(e) => (e.target.files?.[0] && send(e.target.files[0]), (e.target.value = ''))} />
        </label>
      </div>
      <label className="mt-2 flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" checked={auto} onChange={(e) => (setAuto(e.target.checked), localStorage.setItem('mq-auto-ai', e.target.checked ? 'yes' : 'no'))} className="h-5 w-5 accent-plum" />
        Analyse it with AI straight away (sends its values or text to the AI service)
      </label>
      <p role="status" className="mt-2 text-sm text-soft">{busy ? 'A photo can take up to half a minute.' : error}</p>
    </div>
  )
}

function Preview({ report }: { report: Report }) {
  const [page, setPage] = useState(1)
  const [shown, setShown] = useState<{ url: string; pages: number }>()
  const [error, setError] = useState('')
  useEffect(() => {
    let url = ''
    let gone = false
    setError('')
    fetch(`/api/reports/${report.id}/preview?page=${page}`)
      .then(async (r) => {
        if (!r.ok) throw new Error()
        const blob = await r.blob()
        if (gone) return
        url = URL.createObjectURL(blob)
        setShown({ url, pages: Number(r.headers.get('X-Pages')) || 1 })
      })
      .catch(() => !gone && setError('The preview could not be shown. Use “Original file” instead.'))
    return () => {
      gone = true
      URL.revokeObjectURL(url)
    }
  }, [report.id, page])
  const step = 'min-h-11 rounded-full border border-rule px-4 text-sm font-semibold disabled:opacity-50'
  return (
    <section className="rounded-3xl bg-card p-5 shadow-lift">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-2xl">Your document</h2>
        <span className="rounded-full bg-lavender px-3 py-1 text-sm font-semibold">{KINDS[report.doc_type]}</span>
      </div>
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-emph">{error}</p>}
      {!shown && !error && <p role="status" className="mt-3 text-sm">Loading the preview…</p>}
      {shown && (
        <div tabIndex={0} aria-label="Document preview" className="mt-3 max-h-[28rem] overflow-auto rounded-2xl border border-rule bg-white">
          <img src={shown.url} alt={`Page ${page} of your ${KINDS[report.doc_type].toLowerCase()}`} className="w-full" />
        </div>
      )}
      {shown && shown.pages > 1 && (
        <div className="mt-3 flex items-center gap-3">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className={step}>Previous page</button>
          <span className="text-sm">Page {page} of {shown.pages}</span>
          <button type="button" disabled={page >= shown.pages} onClick={() => setPage(page + 1)} className={step}>Next page</button>
        </div>
      )}
    </section>
  )
}

function Words({ text, lang }: { text: string; lang: ViewProps['person']['lang'] }) {
  const [terms, setTerms] = useState<Term[]>([])
  useEffect(() => void api<{ terms: Term[] }>('/glossary').then((d) => setTerms(d.terms), () => {}), [])
  // Short forms of one or two letters (K, Na) would match ordinary words.
  const found = terms.filter((t) => [t.term, ...(t.aka ?? []).filter((a) => a.length > 2)].some((n) => new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text)))
  if (!found.length) return null
  return (
    <section className="rounded-3xl bg-card p-6">
      <h2 className="text-3xl">Words on this document</h2>
      {found.map((t) => (
        <details key={t.term} className="border-t border-rule">
          <summary className="cursor-pointer py-3 font-semibold">{t.term}{lang !== 'en' && <span lang={lang}> · {t[lang]}</span>}</summary>
          <p lang={lang} className="leading-relaxed">{t.meaning[lang]}</p>
          <a href={`#/app/glossary/${t.id}`} className="inline-flex min-h-11 items-center text-sm font-semibold underline">Full profile</a>
        </details>
      ))}
    </section>
  )
}

export function MyReports({ person, setPerson, greet }: ViewProps & { greet: boolean }) {
  const [reports, setReports] = useState<Report[]>()
  const [chosen, setChosen] = useState('')
  const [analysis, setAnalysis] = useState<Analysis>()
  const [ai, setAi] = useState<AiStatus>()
  const [context, setContext] = useState<Context>()
  const [auto, setAuto] = useState('')
  const [message, setMessage] = useState('')
  const report = reports?.find((r) => r.id === chosen) ?? reports?.[0]
  const reportId = report?.id
  const lang = person.lang
  const answer = report?.ai[`interpret:${lang}`] as Interpretation | undefined

  const run = useCallback(async (work: () => Promise<unknown>) => {
    setMessage('')
    try {
      await work()
    } catch (problem) {
      setMessage((problem as Error).message)
    }
  }, [])
  const load = useCallback((select?: string) => run(async () => {
    setReports((await api<{ reports: Report[] }>('/reports')).reports)
    if (select) setChosen(select)
  }), [run])
  useEffect(() => void load(), [load])
  useEffect(() => void api<AiStatus>('/status').then(setAi, () => {}), [])
  const analyse = useCallback((id: string) => run(async () => setAnalysis(await api<Analysis>(`/reports/${id}/analysis`))), [run])
  useEffect(() => {
    setAnalysis(undefined)
    setContext(undefined)
    if (reportId) {
      void analyse(reportId)
      api<Context>(`/reports/${reportId}/context`).then(setContext, () => {})
    }
  }, [reportId, analyse])

  const confirm = (test: string, value: string) =>
    run(async () => {
      if (value.trim() === '' || !Number.isFinite(Number(value))) throw new Error('Type the number as it is printed.')
      await api(`/reports/${reportId}`, 'PATCH', { results: [{ test, value: Number(value) }] })
      await load()
      await analyse(reportId!)
    })
  const overall = report?.ai[`rag:${lang}`] as ReportAnswer | undefined
  const questions = [...new Set([...(analysis?.questions ?? []), ...(answer?.questions ?? []), ...(overall?.ask_doctor ?? [])])]

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <Title note={greet ? 'Your newest document is below.' : 'Choose a document.'}>{greet ? `Hello, ${person.name}.` : 'My reports'}</Title>
        <AddOwn onAdded={(r, analyseToo) => (setAuto(analyseToo ? r.id : ''), void load(r.id))} />
      </div>

      {!reports && !message && <p role="status" className="rounded-3xl bg-card p-8">Loading your documents…</p>}
      {reports && !report && <p className="rounded-3xl bg-card p-8 text-lg">No documents yet. Add a photo or PDF of a blood report, prescription or doctor’s note.</p>}
      {ai && !ai.text.length && <p className="mb-4 rounded-2xl bg-blush px-5 py-3 text-sm"><strong>AI explanations and translation are off.</strong> Add GEMINI_API_KEY to <code>backend/.env</code> and restart the backend.</p>}
      <p role="alert" className="mb-3 text-sm font-semibold text-emph">{message}</p>

      {report && (
        <>
          {reports!.length > 1 && (
            <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Document">
              {reports!.map((r) => (
                <button key={r.id} type="button" aria-pressed={r === report} onClick={() => setChosen(r.id)} className={`min-h-11 rounded-full border px-5 text-sm font-semibold ${r === report ? 'border-plum bg-plum text-porcelain' : 'border-rule bg-card'}`}>{KINDS[r.doc_type]} · {day(r)}</button>
              ))}
            </div>
          )}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <label className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-semibold">Date on the {KINDS[report.doc_type].toLowerCase()}</span>
              <input key={report.id} type="date" defaultValue={report.report_date ?? ''} max={new Date().toISOString().slice(0, 10)} onChange={(e) => e.target.value.startsWith('2') && run(async () => (await api(`/reports/${report.id}`, 'PATCH', { report_date: e.target.value }), await load(), await analyse(report.id)))} className={select} />
            </label>
            <label className="flex items-center gap-2 text-sm">
              <span className="font-semibold">Explain in</span>
              <select value={lang} onChange={(e) => setPerson((p) => ({ ...p, lang: e.target.value as typeof lang }))} className={select}>
                {LANGS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
              </select>
            </label>
            <span className="flex flex-wrap items-center gap-4">
              <a href={`/api/reports/${report.id}/file`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4"><ExternalLink size={15} aria-hidden /> Original file</a>
              <button type="button" onClick={() => window.confirm('Delete this document for good?') && run(async () => (await api(`/reports/${report.id}`, 'DELETE'), setChosen(''), await load()))} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4"><Trash2 size={15} aria-hidden /> Delete</button>
            </span>
          </div>

          <div className="grid items-start gap-5 lg:grid-cols-[1.3fr_1fr]">
            <div className="space-y-4">
              <Preview key={report.id} report={report} />
              <ReportAI key={report.id + lang} report={report} lang={lang} ai={ai} auto={auto === report.id} onAutoDone={() => setAuto('')} onSaved={() => load()} />
              {report.results.length > 0 && !analysis && <p role="status" className="rounded-3xl bg-card p-6">Loading results…</p>}
              {report.results.length > 0 && analysis && (
                <>
                  <section className="rounded-3xl bg-card p-6 shadow-lift">
                    <h2 className="text-2xl">
                      {analysis.counts.low + analysis.counts.high} outside your lab’s range, {analysis.counts.in_range} inside
                      {analysis.counts.check + analysis.counts.no_range ? `, ${analysis.counts.check + analysis.counts.no_range} ${LABELS.check.toLowerCase()}` : ''}
                    </h2>
                    {answer && (
                      <div lang={lang} className="mt-3 space-y-3">
                        <p className="leading-relaxed">{answer.summary}</p>
                        <Listen text={answer.summary} lang={lang} ai={ai} />
                        <p className="text-xs text-muted">{answer.note}</p>
                      </div>
                    )}
                  </section>
                  {context?.patterns.map((group, i) => (
                    <section key={i} className="rounded-3xl bg-lavender p-6">
                      <h2 className="text-2xl">Read these together</h2>
                      <p className="mt-2 flex flex-wrap gap-2">
                        {group.map((x) => (
                          <a key={x.test} href={x.term ? `#/app/glossary/${x.term.id}` : '#/app/glossary'} className="inline-flex min-h-11 items-center rounded-full bg-card px-4 text-sm font-semibold">{x.test}: {LABELS[x.status].toLowerCase()}</a>
                        ))}
                      </p>
                      <p className="mt-2 text-sm">{context.note}</p>
                    </section>
                  ))}
                  {analysis.results.map((r) => <ResultCard key={r.test} r={r} card={answer?.cards[r.test]} lang={lang} ai={ai} onConfirm={confirm} term={context?.links[r.test]} />)}
                  <p className="px-2 text-xs text-muted">{analysis.note} Compare every line with your paper report: some rows may not have been read.</p>
                </>
              )}
              {report.results.length === 0 && <Translate key={report.id + lang} report={report} lang={lang} ai={ai} onSaved={() => void load()} />}
            </div>

            <div className="space-y-5">
              {questions.length > 0 && (
                <section className="rounded-3xl bg-lavender p-6">
                  <h2 className="text-3xl">Ask your doctor</h2>
                  <ul className="mt-3 space-y-2">
                    {questions.map((q) => (
                      <li key={q} className="rounded-2xl bg-card p-4">
                        <p className="font-serif text-xl leading-snug">{q}</p>
                        <button type="button" disabled={person.own.includes(q)} onClick={() => setPerson((p) => ({ ...p, own: [...p.own, q] }))} className="mt-2 min-h-11 text-sm font-semibold underline underline-offset-4 disabled:no-underline disabled:opacity-60">{person.own.includes(q) ? 'In your questions' : 'Add to my questions'}</button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {report.results.length > 0 && <Translate key={report.id + lang} report={report} lang={lang} ai={ai} onSaved={() => void load()} />}
              <Words text={report.text} lang={lang} />
              {report.text && (
                <details className="rounded-3xl bg-card p-6">
                  <summary className="cursor-pointer font-semibold">Text read from your file</summary>
                  <pre className="mt-3 text-sm whitespace-pre-wrap">{report.text}</pre>
                </details>
              )}
            </div>
          </div>
        </>
      )}
    </>
  )
}

export function MyTrends() {
  const [trends, setTrends] = useState<Trends>()
  const [error, setError] = useState('')
  useEffect(() => void api<Trends>('/trends').then(setTrends, (e: Error) => setError(e.message)), [])
  const tests = Object.entries(trends?.tests ?? {})
  return (
    <>
      <Title note="Each test across your dated reports.">Trends</Title>
      {!tests.length && <p className="rounded-3xl bg-card p-8">{error || (trends ? 'Trends appear once two reports with dates share a test.' : 'Loading…')}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {tests.map(([test, points]) => (
          <section key={test} className="rounded-3xl bg-card p-6">
            <h2 className="text-2xl">{test}</h2>
            <ol className="mt-3">
              {points.map((p, i) => (
                <li key={`${p.date}-${i}`} className={`flex justify-between gap-3 border-t border-rule px-2 py-2 ${p.status === 'low' || p.status === 'high' ? 'bg-blush font-semibold' : ''}`}>
                  <span>{new Date(p.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  <span className="tnum ml-auto">{p.value} <span className="text-xs text-muted">{p.unit}</span></span>
                  <span className="w-24 text-right text-sm">{LABELS[p.status]}</span>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </>
  )
}
