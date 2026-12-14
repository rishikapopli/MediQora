/* Screens for a signed-in person: only their own reports, never the sample ones. */
import { Trash2, Upload } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { api, type Analysis, type Explanation, type Report, type Status, type Trends } from '../../api'
import type { ViewProps } from './Dashboard'
import { Title } from './parts'

const WORDS: Record<Status, string> = { low: 'below range', high: 'above range', in_range: 'in range', no_range: 'no range printed', check: 'check this' }
const day = (r: Report) => new Date(r.report_date ?? r.added * 1000).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
const range = (low: number | null, high: number | null) =>
  low !== null && high !== null ? `lab range ${low}–${high}` : high !== null ? `lab range up to ${high}` : low !== null ? `lab range ${low} or more` : 'no range printed'

function AddOwn({ onAdded }: { onAdded: (report: Report) => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const send = async (file: File) => {
    setBusy(true)
    setError('')
    try {
      onAdded(await api<Report>('/reports', 'POST', file))
    } catch (problem) {
      setError((problem as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div>
      <label className={`inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent hover:bg-plum-soft ${busy ? 'opacity-60' : ''}`}>
        <Upload size={17} aria-hidden /> {busy ? 'Reading your report…' : 'Add a report'}
        <input type="file" disabled={busy} accept="application/pdf,image/png,image/jpeg" className="sr-only" onChange={(e) => (e.target.files?.[0] && send(e.target.files[0]), (e.target.value = ''))} />
      </label>
      <p role="status" className="mt-2 max-w-sm text-sm text-soft">{busy ? 'A photo can take up to half a minute.' : error}</p>
    </div>
  )
}

export function MyReports({ person, setPerson, greet }: ViewProps & { greet: boolean }) {
  const [reports, setReports] = useState<Report[]>()
  const [chosen, setChosen] = useState('')
  const [analysis, setAnalysis] = useState<Analysis>()
  const [answer, setAnswer] = useState<Explanation>()
  const [message, setMessage] = useState('')
  const report = reports?.find((r) => r.id === chosen) ?? reports?.[0]

  const load = useCallback(async (select?: string) => {
    try {
      setReports((await api<{ reports: Report[] }>('/reports')).reports)
      if (select) setChosen(select)
    } catch (problem) {
      setMessage((problem as Error).message)
    }
  }, [])
  useEffect(() => void load(), [load])
  useEffect(() => {
    setAnalysis(undefined)
    setAnswer(undefined)
    setMessage('')
    if (report) api<Analysis>(`/reports/${report.id}/analysis`).then(setAnalysis, (e: Error) => setMessage(e.message))
  }, [report])

  const run = async (work: () => Promise<unknown>) => {
    setMessage('')
    try {
      await work()
    } catch (problem) {
      setMessage((problem as Error).message)
    }
  }
  const confirm = (test: string, value: string) =>
    run(async () => {
      if (value.trim() === '' || !Number.isFinite(Number(value))) throw new Error('Type the number as it is printed.')
      await api(`/reports/${report!.id}`, 'PATCH', { results: [{ test, value: Number(value) }] })
      await load()
    })

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <Title note={greet ? 'Your newest report is below.' : 'Choose a report.'}>{greet ? `Hello, ${person.name}.` : 'My reports'}</Title>
        <AddOwn onAdded={(r) => void load(r.id)} />
      </div>

      {reports && !report && <p className="rounded-3xl bg-card p-8 text-lg">No reports yet. Add a photo or PDF of a blood test to see what it says.</p>}
      <p role="alert" className="mb-3 text-sm font-semibold text-emph">{message}</p>

      {report && (
        <>
          {reports!.length > 1 && (
            <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Report">
              {reports!.map((r) => (
                <button key={r.id} type="button" aria-pressed={r === report} onClick={() => setChosen(r.id)} className={`min-h-11 rounded-full border px-5 text-sm font-semibold ${r === report ? 'border-plum bg-plum text-porcelain' : 'border-rule bg-card'}`}>{day(r)}</button>
              ))}
            </div>
          )}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <label className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-semibold">Date on the report</span>
              <input key={report.id} type="date" defaultValue={report.report_date ?? ''} max={new Date().toISOString().slice(0, 10)} onChange={(e) => e.target.value.startsWith('2') && run(async () => (await api(`/reports/${report.id}`, 'PATCH', { report_date: e.target.value }), await load()))} className="min-h-11 rounded-full border border-rule bg-card px-4" />
              {!report.report_date && <span className="text-muted">Add it so reports can be compared.</span>}
            </label>
            <button type="button" onClick={() => window.confirm('Delete this report for good?') && run(async () => (await api(`/reports/${report.id}`, 'DELETE'), setChosen(''), await load()))} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4"><Trash2 size={15} aria-hidden /> Delete report</button>
          </div>

          {analysis && (
            <div className="grid items-start gap-5 lg:grid-cols-[1.2fr_1fr]">
              <section className="rounded-3xl bg-card p-4 shadow-lift sm:p-6">
                <h2 className="px-2 text-2xl">
                  {analysis.counts.low + analysis.counts.high} outside your lab’s range, {analysis.counts.in_range} inside
                  {analysis.counts.check ? `, ${analysis.counts.check} to check` : ''}
                </h2>
                <ul className="mt-3">
                  {analysis.results.map((r) => {
                    const flagged = r.status === 'low' || r.status === 'high' || r.status === 'check'
                    return (
                      <li key={r.test} className={`border-t border-rule px-2 py-3 ${flagged ? 'bg-blush' : ''}`}>
                        <div className="flex items-baseline gap-3">
                          <span className="font-semibold">{r.test}<span className="block text-xs font-normal text-muted">{range(r.low, r.high)}{r.change && ` · was ${r.change.previous}`}</span></span>
                          <span className="tnum ml-auto font-serif text-3xl whitespace-nowrap">{r.value} <span className="font-sans text-xs text-muted">{r.unit}</span></span>
                          <span className={`w-20 text-right text-xs ${flagged ? 'font-bold text-emph' : 'text-muted'}`}>{WORDS[r.status]}</span>
                        </div>
                        {r.status === 'check' && (
                          <form className="mt-2 flex flex-wrap items-center gap-2 text-sm" onSubmit={(e) => (e.preventDefault(), confirm(r.test, new FormData(e.currentTarget).get('value') as string))}>
                            <label>Read from your paper: <input name="value" inputMode="decimal" defaultValue={r.value} className="ml-1 min-h-11 w-28 rounded-full border border-rule bg-card px-4" /></label>
                            <button type="submit" className="min-h-11 rounded-full border border-plum px-4 font-semibold">This is right</button>
                          </form>
                        )}
                      </li>
                    )
                  })}
                </ul>
                <p className="mt-3 px-2 text-xs text-muted">{analysis.note} Only blood tests we know are listed, so compare with your paper.</p>
              </section>

              <div className="space-y-5">
                <section className="rounded-3xl bg-lavender p-6">
                  <h2 className="text-3xl">Ask your doctor</h2>
                  {!analysis.questions.length && <p className="mt-3">Nothing stands out against the printed ranges. Your doctor can still tell you what it means for you.</p>}
                  <ul className="mt-3 space-y-2">
                    {analysis.questions.map((q) => (
                      <li key={q} className="rounded-2xl bg-card p-4">
                        <p className="font-serif text-xl leading-snug">{q}</p>
                        <button type="button" disabled={person.own.includes(q)} onClick={() => setPerson((p) => ({ ...p, own: [...p.own, q] }))} className="mt-2 min-h-11 text-sm font-semibold underline underline-offset-4 disabled:no-underline disabled:opacity-60">{person.own.includes(q) ? 'In your questions' : 'Add to my questions'}</button>
                      </li>
                    ))}
                  </ul>
                </section>
                <section className="rounded-3xl bg-card p-6">
                  <h2 className="text-3xl">In plain words</h2>
                  {answer ? (
                    <div lang={person.lang} className="mt-3 space-y-3">
                      <p>{answer.summary}</p>
                      {answer.results.map((r) => <p key={r.test}><strong>{r.test}.</strong> {r.explanation}</p>)}
                      <p className="text-xs text-muted">{answer.note}</p>
                    </div>
                  ) : (
                    <>
                      <p className="mt-2 text-sm">This uses an AI service. It receives your test names, numbers, ranges, age and sex, not your name or the file.</p>
                      <button type="button" onClick={() => run(async () => setAnswer(await api<Explanation>(`/reports/${report.id}/explain`, 'POST', { lang: person.lang, allow_ai: true })))} className="mt-3 min-h-12 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain">Send my values and explain</button>
                    </>
                  )}
                </section>
              </div>
            </div>
          )}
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
              {points.map((p) => (
                <li key={p.date} className={`flex justify-between gap-3 border-t border-rule px-2 py-2 ${p.status === 'low' || p.status === 'high' ? 'bg-blush font-semibold' : ''}`}>
                  <span>{new Date(p.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  <span className="tnum ml-auto">{p.value} <span className="text-xs text-muted">{p.unit}</span></span>
                  <span className="w-24 text-right text-sm">{WORDS[p.status]}</span>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </>
  )
}
