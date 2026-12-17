/* The signed-in person's own documents, all from the backend. */
import { ExternalLink, Trash2, Upload } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { api, LANGS, type AiStatus, type Analysis, type Context, type DocType, type Interpretation, type Report, type ReportAnswer, type Term, type TrendPoint, type Trends, type Lang } from '../../api'
import type { ViewProps } from './Dashboard'
import { Listen } from './Listen'
import { Skeleton, Title } from './parts'
import { ReportAI } from './ReportAI'
import { ResultCard } from './ResultCard'
import { statusLabel, words } from './i18n'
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
  const ACCEPT = ['application/pdf', 'image/png', 'image/jpeg']
  const [over, setOver] = useState(false)
  const choose = (file?: File) => {
    if (!file) return
    if (!ACCEPT.includes(file.type)) return setError('Add a PDF, or a PNG or JPEG photo.')
    void send(file)
  }
  return (
    <section aria-label="Upload area" className="w-full">
      <label
        onDragOver={(e) => (e.preventDefault(), setOver(true))}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => (e.preventDefault(), setOver(false), choose(e.dataTransfer.files[0]))}
        className={`flex cursor-pointer flex-col items-center gap-2 rounded-3xl border-2 border-dashed px-6 py-8 text-center focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent ${over ? 'border-plum bg-blush' : 'border-plum/40 bg-card hover:bg-blush'} ${busy ? 'opacity-60' : ''}`}
      >
        <Upload size={28} aria-hidden className="text-plum" />
        <span className="text-lg font-semibold">{busy ? 'Reading…' : 'Add a document'}</span>
        <span className="text-sm text-soft">Drop a photo or PDF here, or choose one. Blood reports, prescriptions and doctor’s notes.</span>
        <input type="file" disabled={busy} accept="application/pdf,image/png,image/jpeg" className="sr-only" onChange={(e) => (choose(e.target.files?.[0]), (e.target.value = ''))} />
      </label>
      <label className="mt-3 flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" checked={auto} onChange={(e) => (setAuto(e.target.checked), localStorage.setItem('mq-auto-ai', e.target.checked ? 'yes' : 'no'))} className="h-5 w-5 accent-plum" />
        Analyse it with AI straight away (sends its values or text to the AI service)
      </label>
      <details className="text-sm">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold underline underline-offset-4">More details (optional)</summary>
        <div className="mb-1 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl bg-card p-4">
          <label className="flex items-center gap-2">Type
            <select aria-label="Type of document" value={kind} onChange={(e) => setKind(e.target.value)} className={select}>
              <option value="auto">Find out</option>
              {Object.entries(KINDS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2">Pregnant
            <select aria-label="Pregnant?" value={pregnant} onChange={(e) => setPregnant(e.target.value)} className={select}>
              <option value="">Not said</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </label>
          <p className="basis-full text-soft">Pregnancy is only used to pick the right reference ranges for this document. It is kept only with this document, not in your profile.</p>
        </div>
      </details>
      <p role="status" className="mt-2 text-sm text-soft">{busy ? 'A photo can take up to half a minute.' : error}</p>
    </section>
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
        <div tabIndex={0} aria-label="Document preview" className="mt-3 max-h-[28rem] overflow-auto rounded-2xl border lg:max-h-[36vh] border-rule bg-white">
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
  const [showAll, setShowAll] = useState(false)
  const [moreQuestions, setMoreQuestions] = useState(false)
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
  const analyse = useCallback((id: string) => run(async () => setAnalysis(await api<Analysis>(`/reports/${id}/analysis?lang=${lang}`))), [run, lang])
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
      <Title note={reports && !reports.length ? 'Add your first document to begin.' : greet ? 'Your newest document is below.' : 'Choose a document.'}>{greet ? `Hello, ${person.name}.` : 'My reports'}</Title>
      <div className="mb-6"><AddOwn onAdded={(r, analyseToo) => (setAuto(analyseToo ? r.id : ''), void load(r.id))} /></div>

      {!reports && !message && <div role="status" className="space-y-3"><span className="sr-only">Loading your documents…</span><Skeleton className="h-12 w-2/3" /><Skeleton className="h-40 w-full" /></div>}
      {reports && !report && (
        <section aria-label="How it works" className="mb-4 rounded-3xl bg-card p-6 sm:p-8">
          <h2 className="text-3xl">No documents yet</h2>
          <ol className="mt-4 grid gap-4 md:grid-cols-3">
            {[['Add a report', 'A photo or PDF of a blood report, prescription or doctor’s note.'], ['Read it in plain words', 'Each result is explained in English, हिन्दी or ਪੰਜਾਬੀ, and you can listen to it.'], ['Ask your doctor', 'You get questions worth asking at your next visit. MediQora explains. It does not diagnose.']].map(([title, text], i) => (
              <li key={title} className="flex gap-3">
                <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-lavender font-serif text-xl">{i + 1}</span>
                <span><strong className="block">{title}</strong><span className="text-soft">{text}</span></span>
              </li>
            ))}
          </ol>
        </section>
      )}
      {ai && !ai.text.length && <p className="mb-4 rounded-2xl bg-blush px-5 py-3 text-sm"><strong>AI explanations and translation are off.</strong> They are not available right now. Your reports, trends, glossary and medicines still work.</p>}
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

          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]">
            {/* The page and the questions stay in view while the results scroll beside them. */}
            <div className="space-y-5 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto lg:pr-1">
              <Preview key={report.id} report={report} />
              {questions.length > 0 && (
                <section className="rounded-3xl bg-lavender p-5">
                  <h2 className="text-2xl">{words(lang).askDoctor}</h2>
                  <ul className="mt-3 space-y-2">
                    {(moreQuestions ? questions : questions.slice(0, 5)).map((q) => (
                      <li key={q} lang={lang} className="rounded-2xl bg-card p-3">
                        <p className="font-serif text-lg leading-snug">{q}</p>
                        <button type="button" disabled={person.own.includes(q)} onClick={() => setPerson((p) => ({ ...p, own: [...p.own, q] }))} className="mt-1 min-h-11 text-sm font-semibold underline underline-offset-4 disabled:no-underline disabled:opacity-60">{person.own.includes(q) ? words(lang).addedQ : words(lang).addQ}</button>
                      </li>
                    ))}
                  </ul>
                  {questions.length > 5 && <button type="button" onClick={() => setMoreQuestions(!moreQuestions)} className="mt-2 min-h-11 text-sm font-semibold underline underline-offset-4">{moreQuestions ? words(lang).showFewer : words(lang).showMore.replace('{n}', String(questions.length - 5))}</button>}
                </section>
              )}
            </div>

            <div className="space-y-4">
              <ReportAI key={report.id + lang} report={report} lang={lang} ai={ai} auto={auto === report.id} onAutoDone={() => setAuto('')} onSaved={() => load()} />
              {report.results.length > 0 && !analysis && <p role="status" className="rounded-3xl bg-card p-6">{words(lang).loading}</p>}
              {report.results.length > 0 && analysis && (
                <>
                  <section className="rounded-3xl bg-card p-5 shadow-lift">
                    <h2 className="text-2xl">
                      {words(lang).summary(analysis.counts.low + analysis.counts.high, analysis.counts.in_range, analysis.counts.check + analysis.counts.no_range)}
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
                    <section key={i} className="rounded-3xl bg-lavender p-5">
                      <h2 className="text-xl">{words(lang).readTogether}</h2>
                      <p className="mt-2 flex flex-wrap gap-2">
                        {group.map((x) => (
                          <a key={x.test} href={x.term ? `#/app/glossary/${x.term.id}` : '#/app/glossary'} className="inline-flex min-h-11 items-center rounded-full bg-card px-4 text-sm font-semibold">{x.test}: {statusLabel(lang, x.status).toLowerCase()}</a>
                        ))}
                      </p>
                      <p className="mt-2 text-sm">{context.note}</p>
                    </section>
                  ))}
                  {(() => {
                    const attention = analysis.results.filter((r) => r.status !== 'in_range')
                    const shown = showAll || attention.length === 0 ? analysis.results : attention
                    return (
                      <>
                        {attention.length > 0 && attention.length < analysis.results.length && (
                          <div role="group" aria-label={words(lang).allResults} className="flex flex-wrap gap-2">
                            <button type="button" aria-pressed={!showAll} onClick={() => setShowAll(false)} className={`min-h-11 rounded-full border px-5 text-sm font-semibold ${!showAll ? 'border-plum bg-plum text-porcelain' : 'border-rule bg-card'}`}>{words(lang).needsLook} ({attention.length})</button>
                            <button type="button" aria-pressed={showAll} onClick={() => setShowAll(true)} className={`min-h-11 rounded-full border px-5 text-sm font-semibold ${showAll ? 'border-plum bg-plum text-porcelain' : 'border-rule bg-card'}`}>{words(lang).allResults} ({analysis.results.length})</button>
                          </div>
                        )}
                        {shown.map((r) => <ResultCard key={r.test} r={r} card={answer?.cards[r.test]} lang={lang} ai={ai} onConfirm={confirm} term={context?.links[r.test]} />)}
                      </>
                    )
                  })()}
                  <p className="px-2 text-xs text-muted">{analysis.note} Compare every line with your paper report: some rows may not have been read.</p>
                </>
              )}
              {report.results.length === 0 && <Translate key={report.id + lang} report={report} lang={lang} ai={ai} onSaved={() => void load()} />}
              {report.results.length > 0 && (
                <details className="rounded-3xl bg-card p-5">
                  <summary className="cursor-pointer font-semibold">{words(lang).translate}</summary>
                  <div className="mt-3"><Translate key={report.id + lang} report={report} lang={lang} ai={ai} onSaved={() => void load()} /></div>
                </details>
              )}
              <details className="rounded-3xl bg-card p-5">
                <summary className="cursor-pointer font-semibold">{words(lang).words}</summary>
                <div className="mt-3"><Words text={report.text} lang={lang} /></div>
              </details>
              {report.text && (
                <details className="rounded-3xl bg-card p-5">
                  <summary className="cursor-pointer font-semibold">{words(lang).textRead}</summary>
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

/* One test across dates: a small line, with the lab's printed range as a band behind it when every report printed the same one. */
function TrendLine({ points }: { points: TrendPoint[] }) {
  const W = 320, H = 96, PAD = 10
  const values = points.map((p) => p.value)
  const last = points[points.length - 1]
  const low = last.low ?? null, high = last.high ?? null
  const sameRange = points.every((p) => (p.low ?? null) === low && (p.high ?? null) === high)
  const band = sameRange && (low !== null || high !== null)
  const all = [...values, ...(band ? [low ?? values[0], high ?? values[0]] : [])]
  const min = Math.min(...all), max = Math.max(...all)
  const span = max - min || 1
  const y = (v: number) => H - PAD - ((v - min) / span) * (H - PAD * 2)
  const x = (i: number) => PAD + (i / (points.length - 1)) * (W - PAD * 2)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${points.map((p) => p.value).join(', ')}`} className="mt-3 w-full">
      {band && <rect x={0} width={W} y={y(high ?? max)} height={Math.max(y(low ?? min) - y(high ?? max), 2)} className="fill-lavender" opacity={0.7} />}
      <polyline fill="none" strokeWidth={2} className="stroke-plum" points={points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')} />
      {points.map((p, i) => <circle key={i} cx={x(i)} cy={y(p.value)} r={4.5} strokeWidth={2} className={p.status === 'low' || p.status === 'high' ? 'fill-coral-deep stroke-card' : 'fill-plum stroke-card'} />)}
    </svg>
  )
}

export function MyTrends({ lang = 'en' }: { lang?: Lang }) {
  const [trends, setTrends] = useState<Trends>()
  const [error, setError] = useState('')
  const [onlyOut, setOnlyOut] = useState(false)
  useEffect(() => void api<Trends>('/trends').then(setTrends, (e: Error) => setError(e.message)), [])
  const t = words(lang).tr
  const all = Object.entries(trends?.tests ?? {})
  const out = all.filter(([, p]) => p[p.length - 1].status === 'low' || p[p.length - 1].status === 'high')
  const tests = onlyOut ? out : all
  const sum = trends?.summary
  return (
    <>
      <Title note={t.note}>{t.title}</Title>
      {sum && (
        <dl className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {([[t.tracked, sum.tracked], [t.reports, sum.reports], [t.dated, sum.dated], [t.outside, sum.outside]] as [string, number][]).map(([label, n]) => (
            <div key={label} className="rounded-2xl bg-card p-4"><dd className="tnum font-serif text-4xl">{n}</dd><dt className="text-sm text-muted">{label}</dt></div>
          ))}
        </dl>
      )}
      {!all.length && <p className="rounded-3xl bg-card p-8">{error || (trends ? t.why : words(lang).loading)}{sum && sum.undated > 0 && ` (${sum.undated} without a date)`}</p>}
      {out.length > 0 && out.length < all.length && (
        <div role="group" aria-label={t.filterAll} className="mb-4 flex flex-wrap gap-2">
          <button type="button" aria-pressed={onlyOut} onClick={() => setOnlyOut(true)} className={`min-h-11 rounded-full border px-5 text-sm font-semibold ${onlyOut ? 'border-plum bg-plum text-porcelain' : 'border-rule bg-card'}`}>{t.filterOut} ({out.length})</button>
          <button type="button" aria-pressed={!onlyOut} onClick={() => setOnlyOut(false)} className={`min-h-11 rounded-full border px-5 text-sm font-semibold ${!onlyOut ? 'border-plum bg-plum text-porcelain' : 'border-rule bg-card'}`}>{t.filterAll} ({all.length})</button>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {tests.map(([test, points]) => {
          const first = points[0], last = points[points.length - 1]
          const change = Math.round((last.value - first.value) * 100) / 100
          return (
            <section key={test} className={`rounded-3xl p-5 ${last.status === 'low' || last.status === 'high' ? 'bg-blush' : 'bg-card'}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-2xl">{test}</h2>
                <span className="rounded-full border border-rule px-3 py-0.5 text-sm font-bold">{statusLabel(lang, last.status)}</span>
              </div>
              <p className="mt-1 text-sm text-muted">{t.latest}: <span className="tnum font-semibold text-plum">{last.value} {last.unit}</span> · {change > 0 ? '+' : ''}{change} {t.from} · {points.length} {t.points}</p>
              <TrendLine points={points} />
              <details className="mt-2">
                <summary className="cursor-pointer py-2 text-sm font-semibold">{t.points}</summary>
                <ol>
                  {points.map((p, i) => (
                    <li key={`${p.date}-${i}`} className="flex justify-between gap-3 border-t border-rule px-1 py-2 text-sm">
                      <span>{new Date(p.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      <span className="tnum ml-auto">{p.value} <span className="text-xs text-muted">{p.unit}</span></span>
                      <span className="w-24 text-right">{statusLabel(lang, p.status)}</span>
                    </li>
                  ))}
                </ol>
              </details>
            </section>
          )
        })}
      </div>
    </>
  )
}
