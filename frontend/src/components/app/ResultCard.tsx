/* One blood test: the measured facts come from the report, the explanation from AI. */
import { TriangleAlert } from 'lucide-react'
import type { AiStatus, Card, Lang, Result, Status } from '../../api'
import { Listen } from './Listen'

import { statusLabel, words } from './i18n'

/* Kept for the places that still want the English word. */
export const LABELS: Record<Status, string> = { low: 'Low', high: 'High', in_range: 'Normal', no_range: 'Unable to determine', check: 'Unable to determine' }
/* The reasons come from the reader in technical words; these are what a person sees (index into words().reasons). */
const REASONS: [RegExp, number][] = [
  [/second reader did not confirm|found by the second reader only|read by one reader only/, 0],
  [/second reader disagrees/, 1],
  [/more than one number/, 2],
  [/unit missing|unexpected unit/, 3],
  [/no reference range/, 4],
  [/range looks wrong/, 5],
  [/far (above|below)/, 6],
  [/not believable/, 7],
  [/appears twice/, 8],
]
export const reasons = (review: string[], lang: Lang = 'en') => {
  const w = words(lang)
  return [...new Set(review.map((x) => { const hit = REASONS.find(([p]) => p.test(x)); return hit ? w.reasons[hit[1]] : w.unclear }))]
}
export const range = (low: number | null, high: number | null, lang: Lang = 'en') => {
  const w = words(lang)
  return low !== null && high !== null ? `${low}–${high}` : high !== null ? w.upTo(high) : low !== null ? w.orMore(low) : w.notPrinted
}

const HEADS: Record<Lang, Record<keyof Card, string>> = {
  en: { measures: 'What this test measures', meaning: 'What your result indicates', why_low: 'Why it might be low', why_high: 'Why it might be high', implications: 'Possible health implications', symptoms: 'Symptoms that can go with it', related_tests: 'Related tests a doctor might consider', next_steps: 'Next steps' },
  hi: { measures: 'यह जाँच क्या मापती है', meaning: 'आपका नतीजा क्या बताता है', why_low: 'यह कम क्यों हो सकता है', why_high: 'यह ज़्यादा क्यों हो सकता है', implications: 'सेहत पर संभावित असर', symptoms: 'इससे जुड़े लक्षण', related_tests: 'डॉक्टर कौन-सी और जाँच सोच सकते हैं', next_steps: 'आगे क्या करें' },
  pa: { measures: 'ਇਹ ਜਾਂਚ ਕੀ ਮਾਪਦੀ ਹੈ', meaning: 'ਤੁਹਾਡਾ ਨਤੀਜਾ ਕੀ ਦੱਸਦਾ ਹੈ', why_low: 'ਇਹ ਘੱਟ ਕਿਉਂ ਹੋ ਸਕਦਾ ਹੈ', why_high: 'ਇਹ ਵੱਧ ਕਿਉਂ ਹੋ ਸਕਦਾ ਹੈ', implications: 'ਸਿਹਤ ਉੱਤੇ ਸੰਭਾਵੀ ਅਸਰ', symptoms: 'ਇਸ ਨਾਲ ਜੁੜੇ ਲੱਛਣ', related_tests: 'ਡਾਕਟਰ ਹੋਰ ਕਿਹੜੀਆਂ ਜਾਂਚਾਂ ਸੋਚ ਸਕਦੇ ਹਨ', next_steps: 'ਅੱਗੇ ਕੀ ਕਰੀਏ' },
}

export function ResultCard({ r, card, lang, ai, onConfirm, term }: { r: Result; card?: Card; lang: Lang; ai?: AiStatus; onConfirm: (test: string, value: string) => void; term?: { id: string; term: string } }) {
  const flagged = r.status === 'low' || r.status === 'high' || r.status === 'check'
  const w = words(lang)
  const spoken = card ? [r.test, card.measures, card.meaning, card.implications].join('. ') : ''
  return (
    <article className={`rounded-3xl p-4 sm:p-5 ${flagged ? 'bg-blush' : 'bg-card'}`}>
      {r.urgent && (
        <p className="mb-3 flex items-start gap-2 rounded-2xl bg-plum px-4 py-3 text-sm font-semibold text-porcelain">
          <TriangleAlert size={18} aria-hidden className="shrink-0" /> {w.urgent}
        </p>
      )}
      <details open={flagged}>
      <summary className="flex cursor-pointer flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-2xl sm:text-3xl">{r.test}</h3>
        <span className="flex items-baseline gap-3"><span className="tnum font-serif text-2xl">{r.value} <span className="font-sans text-xs text-muted">{r.unit}</span></span>
        <span className={`rounded-full border px-3 py-1 text-sm font-bold ${flagged ? 'border-coral-deep text-emph' : 'border-rule text-soft'}`}>{statusLabel(lang, r.status)}</span></span>
      </summary>
      <p className="mt-3 text-sm text-muted">{w.labRange}: {range(r.low, r.high, lang)}. {r.status === 'no_range' ? w.whyNoRange : r.status === 'check' ? w.whyCheck : ''}</p>
      {r.change && <p className="mt-1 text-sm">{w.previous(r.change.previous, r.value, `${r.change.difference > 0 ? '+' : ''}${r.change.difference}`, w.trends[r.change.trend])}</p>}
      {r.related.length > 0 && <p className="mt-1 text-sm">{w.readTogether}: {r.related.map((x) => `${x.test} ${x.value}${x.unit ? ` ${x.unit}` : ''} (${statusLabel(lang, x.status).toLowerCase()})`).join(', ')}.</p>}
      <p className="flex flex-wrap gap-x-5">
        {term && <a href={`#/app/glossary/${term.id}`} className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">{w.readAbout(term.term)}</a>}
        {/^(Vitamin|Calcium|Serum Iron|Ferritin)/.test(r.test) && r.status === 'low' && (
          <a href={`#/app/medicines/find/${encodeURIComponent(/Iron|Ferritin/.test(r.test) ? 'iron' : r.test)}`} className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">{w.medInfo}</a>
        )}
      </p>
      {r.confirmed && <p className="mt-1 text-sm font-semibold text-soft">{w.checkedByYou}</p>}
      {r.status === 'check' && r.review.length > 0 && (
        <ul className="mt-2 list-disc pl-5 text-sm">{reasons(r.review, lang).map((x) => <li key={x}>{x}</li>)}</ul>
      )}
      {r.status === 'check' && (
        <form className="mt-2 flex flex-wrap items-center gap-2 text-sm" onSubmit={(e) => (e.preventDefault(), onConfirm(r.test, new FormData(e.currentTarget).get('value') as string))}>
          <label>{w.readFromPaper} <input name="value" inputMode="decimal" defaultValue={r.value} className="ml-1 min-h-11 w-28 rounded-full border border-rule bg-card px-4" /></label>
          <button type="submit" className="min-h-11 rounded-full border border-plum px-4 font-semibold">{w.thisIsRight}</button>
        </form>
      )}

      {card ? (
        <div lang={lang} className="mt-4">
          {(Object.keys(HEADS.en) as (keyof Card)[]).map((key) => {
            const value = card[key]
            return (
              <details key={key} open={key === 'meaning'} className="border-t border-plum/15">
                <summary className="cursor-pointer py-3 font-semibold">{HEADS[lang][key]}</summary>
                {Array.isArray(value) ? <ul className="list-disc space-y-1 pb-3 pl-5">{value.map((v) => <li key={v}>{v}</li>)}</ul> : <p className="pb-3 leading-relaxed">{value}</p>}
              </details>
            )
          })}
          <Listen text={spoken} lang={lang} ai={ai} />
        </div>
      ) : (
        r.not_on_report.length > 0 && (
          <details className="mt-3 border-t border-plum/15">
            <summary className="cursor-pointer py-3 font-semibold">Related tests not on this report</summary>
            <p className="pb-2 text-sm">{r.not_on_report.join(', ')}. Ask your doctor whether any of these matter for you.</p>
          </details>
        )
      )}
      </details>
    </article>
  )
}
