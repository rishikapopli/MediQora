import { Volume2 } from 'lucide-react'
import { useState } from 'react'
import { HISTORY } from '../sections/sample'
import type { ViewProps } from './Dashboard'
import { explain, isLow, LANGS, NOTE, TESTS } from './data'
import { AddReport, Title } from './parts'

export function Reports({ person, setPerson }: ViewProps) {
  const [report, setReport] = useState(3)
  const [line, setLine] = useState(0)
  const note = line === TESTS.length
  const test = TESTS[line]
  const text = note ? NOTE.plain[person.lang] : explain(test, report, person.lang)

  const speak = () => {
    if (!('speechSynthesis' in window)) return
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = LANGS.find((l) => l.id === person.lang)!.voice
    speechSynthesis.speak(u)
  }
  const row = (i: number) => `flex min-h-16 w-full items-center gap-3 border-t border-rule px-3 text-left ${line === i ? 'bg-blush' : 'hover:bg-oat'}`

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <Title note="Choose a report, then a line.">My reports</Title>
        <AddReport />
      </div>
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Report">
        {HISTORY.map((h, i) => (
          <button key={h.date} type="button" aria-pressed={report === i} onClick={() => (setReport(i), i !== 3 && line === TESTS.length && setLine(0))} className={`min-h-11 rounded-full border px-5 text-sm font-semibold ${report === i ? 'border-plum bg-plum text-porcelain' : 'border-rule bg-card hover:border-plum'}`}>{h.date}</button>
        ))}
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_1.1fr]">
        <section className="rounded-2xl bg-card p-3 shadow-lift">
          <h2 className="px-3 pt-2 pb-3 text-2xl">Blood test</h2>
          {TESTS.map((t, i) => (
            <button key={t.name} type="button" aria-pressed={line === i} onClick={() => setLine(i)} className={row(i)}>
              <span className="font-semibold">{t.name}<span className="block text-xs font-normal text-muted">lab range {t.low}–{t.high}</span></span>
              <span className="ml-auto font-serif text-3xl">{t.values[report]}</span>
              <span className={`w-14 text-right text-xs ${isLow(t, report) ? 'font-bold text-emph' : 'text-muted'}`}>{isLow(t, report) ? 'below' : 'in range'}</span>
            </button>
          ))}
          {report === 3 && (
            <button type="button" aria-pressed={note} onClick={() => setLine(TESTS.length)} className={row(TESTS.length)}>
              <span className="text-xs tracking-[0.14em] text-muted uppercase">Doctor’s note</span>
              <span className="ml-auto font-serif text-xl">{NOTE.line}</span>
            </button>
          )}
        </section>

        <section className="rounded-3xl bg-lavender p-6 sm:p-8 lg:sticky lg:top-6">
          <p className="eyebrow !text-plum">In plain words</p>
          <p aria-live="polite" lang={person.lang} className="mt-4 min-h-40 rounded-3xl bg-card p-6 font-serif text-3xl leading-snug">{text}</p>
          <p className="mt-4 text-sm">From: {note ? `doctor’s note, ${HISTORY[3].date}` : `${test.name} ${test.values[report]} ${test.unit}, ${HISTORY[report].date}`}</p>
          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Language">
            {LANGS.map((l) => (
              <button key={l.id} type="button" aria-pressed={person.lang === l.id} onClick={() => setPerson((p) => ({ ...p, lang: l.id }))} className={`min-h-11 rounded-full px-5 text-sm font-semibold ${person.lang === l.id ? 'bg-plum text-porcelain' : 'bg-card'}`}>{l.label}</button>
            ))}
            <button type="button" onClick={speak} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-plum px-5 text-sm font-semibold hover:bg-card"><Volume2 size={17} aria-hidden /> Hear it</button>
          </div>
          <p className="mt-4 text-xs">Hand-written samples. MediQora explains; it does not diagnose.</p>
        </section>
      </div>
    </>
  )
}
