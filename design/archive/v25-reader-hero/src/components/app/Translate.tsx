/* Translate and explain a document. The person sees and can edit the text before it is sent. */
import { useState } from 'react'
import { api, type AiStatus, type Lang, type Report, type Translation } from '../../api'
import { Listen } from './Listen'

export function Translate({ report, lang, ai, onSaved }: { report: Report; lang: Lang; ai?: AiStatus; onSaved: () => void }) {
  const [draft, setDraft] = useState<string>()
  const [result, setResult] = useState(report.ai[`translate:${lang}`] as Translation | undefined)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const off = !ai?.text.length

  const work = async (job: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await job()
    } catch (problem) {
      setError((problem as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const preview = () => work(async () => setDraft((await api<{ text: string }>(`/reports/${report.id}/translation-preview`)).text))
  const translate = () =>
    work(async () => {
      setResult(await api<Translation>(`/reports/${report.id}/translate`, 'POST', { lang, text: draft, allow_ai: true }))
      setDraft(undefined)
      onSaved()
    })

  return (
    <section className="rounded-3xl bg-card p-6">
      <h2 className="text-3xl">MedTranslate</h2>
      {draft === undefined ? (
        <>
          <p className="mt-2 text-sm">Translate this document and explain it line by line. Numbers, units and medical names are kept as written.</p>
          <button type="button" disabled={busy || off} onClick={preview} className="mt-3 min-h-12 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain disabled:opacity-50">{result ? 'Translate again' : 'Review the text first'}</button>
        </>
      ) : (
        <>
          <label className="mt-2 block text-sm">
            <span className="font-semibold">This is what will be sent to the AI service.</span> Names and numbers we recognised are removed. Delete anything else you do not want to share.
            <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={12} className="mt-2 w-full rounded-2xl border border-rule bg-porcelain p-4 text-base" />
          </label>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" disabled={busy || !draft.trim()} onClick={translate} className="min-h-12 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain disabled:opacity-50">{busy ? 'Translating…' : 'Send and translate'}</button>
            <button type="button" onClick={() => setDraft(undefined)} className="min-h-12 text-sm font-semibold underline underline-offset-4">Cancel</button>
          </div>
        </>
      )}
      <p role="alert" className="mt-2 text-sm font-semibold text-emph">{error}</p>

      {result && draft === undefined && (
        <div className="mt-4">
          <p lang={lang} className="rounded-2xl bg-lavender p-4 leading-relaxed">{result.summary}</p>
          <div className="mt-3"><Listen text={[result.summary, ...result.lines.map((l) => l.plain)].filter(Boolean).join(' ')} lang={lang} ai={ai} /></div>
          <ol className="mt-3">
            {result.lines.map((l, i) => (
              <li key={i} className="border-t border-rule py-3">
                <p className="text-sm text-muted">{l.original}</p>
                <p lang={lang} className="font-serif text-2xl leading-snug">{l.translation}</p>
                {l.plain && <p lang={lang} className="mt-1 leading-relaxed">{l.plain}</p>}
              </li>
            ))}
          </ol>
          <p className="text-xs text-muted">{result.note}</p>
        </div>
      )}
    </section>
  )
}
