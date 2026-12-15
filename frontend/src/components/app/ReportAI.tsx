/* AI analysis of one report, built from the report and public sources, and questions about it. */
import { Sparkles } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { api, LANGS, type AiStatus, type Lang, type Report, type ReportAnswer } from '../../api'
import { indianDate, Out } from './lib'
import { Listen } from './Listen'

function Answered({ answer, ai }: { answer: ReportAnswer; ai?: AiStatus }) {
  return (
    <div lang={answer.lang} className="space-y-3">
      {answer.urgent.length > 0 && <p role="alert" className="rounded-2xl bg-blush px-4 py-3 font-semibold" lang="en">Please contact a doctor promptly about: {answer.urgent.join(', ')}. In an emergency dial 112.</p>}
      {answer.enough !== 'yes' && <p className="rounded-2xl bg-oat px-4 py-2 text-sm font-semibold" lang="en">{answer.enough === 'partly' ? 'The sources answer only part of this.' : 'The sources found do not answer this.'}</p>}
      {answer.points.map((p, i) => (
        <details key={i} open={i === 0} className="border-t border-rule first:border-0">
          <summary className="cursor-pointer py-2 font-serif text-2xl">{p.heading}</summary>
          <p className="pb-2 leading-relaxed">{p.text} <span className="text-xs font-semibold text-muted">[{p.sources.map((s) => (s === 'R' ? 'your report' : s)).join(', ')}]</span></p>
        </details>
      ))}
      {answer.points.length > 0 && <Listen text={answer.points.map((p) => `${p.heading}. ${p.text}`).join(' ')} lang={answer.lang} ai={ai} />}
      {answer.not_covered.length > 0 && <div className="rounded-2xl bg-oat p-4 text-sm"><p className="font-semibold">Not covered or uncertain</p><ul className="list-disc pl-5">{answer.not_covered.map((n) => <li key={n}>{n}</li>)}</ul></div>}
      <details className="text-sm" lang="en">
        <summary className="cursor-pointer py-2 font-semibold">Sources used</summary>
        <ul>
          {answer.sources.filter((s) => s.used && s.url).map((s) => (
            <li key={s.id} className="border-t border-rule py-1">{s.id} · {s.kind}{s.date && ` · ${indianDate(s.date)}`}<br /><Out href={s.url}>{s.title}</Out></li>
          ))}
        </ul>
      </details>
      <p className="text-xs text-muted">{answer.note}</p>
    </div>
  )
}

export function ReportAI({ report, lang, ai, auto, onAutoDone, onSaved }: { report: Report; lang: Lang; ai?: AiStatus; auto: boolean; onAutoDone: () => void; onSaved: () => void | Promise<unknown> }) {
  const saved = report.ai[`rag:${lang}`] as ReportAnswer | undefined
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [question, setQuestion] = useState('')
  const [asked, setAsked] = useState<ReportAnswer[]>([])
  const blood = report.results.length > 0
  const started = useRef(false)

  const analyse = async () => {
    setBusy('analyse')
    setError('')
    // The overall analysis, and for blood reports the explanation on each result.
    const work = [api(`/reports/${report.id}/ask`, 'POST', { lang, allow_ai: true })]
    if (blood) work.push(api(`/reports/${report.id}/interpret`, 'POST', { lang, allow_ai: true }))
    const failed = (await Promise.allSettled(work)).find((r) => r.status === 'rejected')
    if (failed) setError((failed.reason as Error).message)
    await onSaved()
    setBusy('')
  }
  // Right after an upload, if the person ticked the box for it.
  useEffect(() => {
    if (!auto || started.current || !ai?.text.length) return
    started.current = true
    onAutoDone()
    if (!saved) void analyse()
  }, [auto, ai])

  const ask = async (e: FormEvent) => {
    e.preventDefault()
    setBusy('ask')
    setError('')
    try {
      const answer = await api<ReportAnswer>(`/reports/${report.id}/ask`, 'POST', { lang, question, allow_ai: true })
      setAsked((a) => [answer, ...a])
      setQuestion('')
    } catch (problem) {
      setError((problem as Error).message)
    } finally {
      setBusy('')
    }
  }
  const sends = blood ? 'your test names, numbers, ranges, age, sex and pregnancy answer (not your name or file)' : 'the text of this document with the personal details we recognise removed (recognition can miss some)'

  return (
    <section className="rounded-3xl bg-card p-6 shadow-lift" aria-live="polite">
      <h2 className="flex items-center gap-2 text-3xl"><Sparkles size={22} aria-hidden /> AI analysis</h2>
      <p className="mt-1 text-sm">Sends {sends} to the AI service, and search words to MedlinePlus, PubMed and drug databases.</p>
      {saved ? (
        <div className="mt-4"><Answered answer={saved} ai={ai} /></div>
      ) : (
        <button type="button" disabled={!!busy || !ai?.text.length} onClick={analyse} className="mt-3 min-h-12 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain disabled:opacity-50">
          {busy === 'analyse' ? 'Reading sources and writing…' : `Analyse my report in ${LANGS.find((l) => l.id === lang)!.label}`}
        </button>
      )}
      {busy === 'analyse' && <p role="status" className="mt-2 text-sm text-soft">This can take up to a minute the first time.</p>}
      <form onSubmit={ask} className="mt-5 border-t border-rule pt-4">
        <label className="block text-sm font-semibold" htmlFor={`ask-${report.id}`}>Ask about this report</label>
        <div className="mt-2 flex flex-wrap gap-2">
          <input id={`ask-${report.id}`} value={question} maxLength={500} onChange={(e) => setQuestion(e.target.value)} placeholder={blood ? 'What should I ask my doctor about these results?' : 'What does this document say I should do next?'} className="min-h-12 min-w-52 flex-1 rounded-full border border-rule bg-porcelain px-5" />
          <button type="submit" disabled={!!busy || question.trim().length < 3 || !ai?.text.length} className="min-h-12 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain disabled:opacity-50">{busy === 'ask' ? 'Reading sources…' : 'Ask'}</button>
        </div>
      </form>
      <p role="alert" className="mt-2 text-sm font-semibold text-emph">{error}</p>
      {asked.map((a, i) => (
        <article key={asked.length - i} className="mt-4 rounded-2xl bg-lavender p-4">
          <p className="mb-2 font-semibold">{a.question}</p>
          <Answered answer={a} ai={ai} />
        </article>
      ))}
    </section>
  )
}
