/* Pieces every concept shares: the made-up data, the honest copy and the way back to the gallery. */
import { useEffect, useState, type ReactNode } from 'react'
import { HISTORY, OTHERS, RANGE, ROWS } from '../components/sections/sample'

export { HISTORY, OTHERS, RANGE, ROWS }

export const CONCEPTS = [
  { id: 'observatory', n: '01', name: 'Medical Intelligence Observatory', short: 'Observatory', blurb: 'Reports, biomarkers and history as an explorable orbit of glass.', accent: '#e8836b', bg: '#1d1226', ink: '#f6efe4' },
  { id: 'journal', n: '02', name: 'The Living Medical Journal', short: 'Journal', blurb: 'An open book: the report on the left, its plain-language reading on the right.', accent: '#6d4a8c', bg: '#efe3d0', ink: '#2a1b33' },
  { id: 'museum', n: '03', name: 'The Museum of Your Health', short: 'Museum', blurb: 'Four exhibits, spotlights and a lot of quiet whitespace.', accent: '#b4573f', bg: '#f4f0ea', ink: '#2d1b2e' },
  { id: 'atlas', n: '04', name: 'The Health Atlas', short: 'Atlas', blurb: 'Biomarkers as regions on a contour map, results as paths over time.', accent: '#c3611f', bg: '#e9e4cf', ink: '#2f3a2c' },
  { id: 'atelier', n: '05', name: 'The Digital Health Atelier', short: 'Atelier', blurb: 'A scattered report assembles itself into a summary you can use.', accent: '#c9a96a', bg: '#fbf3e8', ink: '#2a1736' },
  { id: 'cinematic', n: '06', name: 'The Cinematic Science Journal', short: 'Cinematic', blurb: 'Five full-width scenes, from the confusion to the prepared visit.', accent: '#b87a86', bg: '#f3ead9', ink: '#33202f' },
] as const
export type ConceptId = (typeof CONCEPTS)[number]['id']

/** Only what the product really does. */
export const STEPS = [
  ['Add', 'Take a photo or choose a PDF of a printed blood report. It is read on the server, and the original is kept encrypted.'],
  ['Check', 'Any value the two readers did not agree on is marked “Unable to determine”. You type the number from the paper.'],
  ['Understand', 'Each result is set against the range that your lab printed. Explanations come in English, Hindi or Punjabi, and the AI is used only if you allow it.'],
  ['Prepare', 'Results from different dates line up as a trend, and you keep a list of questions for your doctor.'],
] as const

export const PATIENT = ['Plain words beside every result, in English, Hindi or Punjabi', 'The lab’s own range, never a range we made up', 'MediGlossary for the words on the page, MediDrug for medicines and their labels', 'Your questions saved for the visit']
export const DOCTOR = [['The trend', 'Four results in date order, not one in isolation.'], ['The source', 'Each value with the range that lab printed.'], ['The questions', 'What the patient wants to ask, chosen beforehand.']] as const
export const TRUST = [
  ['Encrypted at rest', 'Your reports, explanations and questions are stored encrypted (AES-256-GCM).'],
  ['AI only when you allow it', 'Nothing goes to an AI service until you say so, and you can preview the text first.'],
  ['Keys stay on the server', 'The website never holds an AI key.'],
  ['Yours to delete', 'Deleting your account removes your reports, files and saved items.'],
] as const
export const LIMITS = 'Removing personal details can miss something, so check the preview. MediQora explains information. It does not diagnose or advise treatment, and there is no clinician account yet.'
export const SAMPLE = 'Illustrative sample data for an invented person. Not medical advice.'

export const REPORT_DATE = '14 November'
export const D = { value: HISTORY[3].value, low: RANGE.low, high: RANGE.high, unit: RANGE.unit }

export const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })

export function open(id: ConceptId | '') {
  location.hash = id ? `#/design-lab/${id}` : '#/design-lab'
  window.scrollTo({ top: 0, behavior: 'instant' })
}

/** The way back, always on screen: gallery, the other five, and the real site. */
export function LabBar({ current }: { current: ConceptId }) {
  const [more, setMore] = useState(false)
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setMore(false)
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])
  return (
    <div className="fixed bottom-4 left-1/2 z-[100] -translate-x-1/2 font-sans" style={{ fontFamily: 'system-ui, sans-serif' }}>
      {more && (
        <ul role="menu" className="mb-2 w-72 rounded-2xl bg-white/95 p-2 text-sm text-[#2a1b33] shadow-2xl ring-1 ring-black/10 backdrop-blur">
          {CONCEPTS.map((c) => (
            <li key={c.id} role="none">
              <button role="menuitem" onClick={() => (setMore(false), open(c.id))} aria-current={c.id === current} className={`flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-left hover:bg-black/5 ${c.id === current ? 'font-semibold' : ''}`}>
                <span className="h-3 w-3 rounded-full" style={{ background: c.accent }} />{c.n} {c.short}
              </button>
            </li>
          ))}
          <li role="none"><a role="menuitem" href="#top" className="flex min-h-10 items-center rounded-xl px-3 hover:bg-black/5">Original MediQora site</a></li>
        </ul>
      )}
      <div className="flex items-center gap-1 rounded-full bg-[#1d1226]/92 p-1 text-xs text-white shadow-2xl ring-1 ring-white/15 backdrop-blur">
        <button onClick={() => open('')} className="min-h-10 rounded-full px-4 font-semibold whitespace-nowrap hover:bg-white/15">← Design lab</button>
        <button aria-expanded={more} onClick={() => setMore(!more)} className="min-h-10 rounded-full px-4 whitespace-nowrap hover:bg-white/15">Concept {CONCEPTS.find((c) => c.id === current)!.n} ▾</button>
      </div>
    </div>
  )
}

export const Note = ({ className = '' }: { className?: string }) => <p className={`text-xs opacity-70 ${className}`}>{SAMPLE}</p>

/** Reveal on scroll, once. Honours reduced motion through the browser (no JS animation needed). */
export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const [shown, setShown] = useState(false)
  const [node, setNode] = useState<HTMLDivElement | null>(null)
  useEffect(() => {
    if (!node) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setShown(true), io.disconnect()), { threshold: 0.15 })
    io.observe(node)
    return () => io.disconnect()
  }, [node])
  return <div ref={setNode} className={`${className} transition-all duration-700 motion-reduce:transition-none ${shown ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100'}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>
}

/** Line through the four Vitamin D dates, scaled into a box. */
export function trendPoints(w: number, h: number, pad = 20) {
  const max = 110
  return HISTORY.map((p, i) => ({ ...p, x: pad + (i * (w - pad * 2)) / (HISTORY.length - 1), y: h - pad - (p.value / max) * (h - pad * 2) }))
}
export const yFor = (v: number, h: number, pad = 20) => h - pad - (v / 110) * (h - pad * 2)

export const LANG = [['en', 'English'], ['hi', 'हिन्दी'], ['pa', 'ਪੰਜਾਬੀ']] as const
export type Lang = (typeof LANG)[number][0]
/** One explanation in three languages. Not yet read by a fluent reader. */
export const EXPLAIN: Record<Lang, string> = {
  en: 'Vitamin D is 18 ng/mL. The range printed on your report is 30–100, so this is below it. Over four reports it has gone 34, 28, 23, 18. This is something to ask your doctor about.',
  hi: 'विटामिन डी 18 ng/mL है। आपकी रिपोर्ट पर छपी सीमा 30–100 है, इसलिए यह उससे कम है। चार रिपोर्टों में यह 34, 28, 23, 18 रहा है। यह डॉक्टर से पूछने की बात है।',
  pa: 'ਵਿਟਾਮਿਨ ਡੀ 18 ng/mL ਹੈ। ਤੁਹਾਡੀ ਰਿਪੋਰਟ ਉੱਤੇ ਛਪੀ ਹੱਦ 30–100 ਹੈ, ਇਸ ਲਈ ਇਹ ਉਸ ਤੋਂ ਘੱਟ ਹੈ। ਚਾਰ ਰਿਪੋਰਟਾਂ ਵਿੱਚ ਇਹ 34, 28, 23, 18 ਰਿਹਾ ਹੈ। ਇਹ ਡਾਕਟਰ ਤੋਂ ਪੁੱਛਣ ਵਾਲੀ ਗੱਲ ਹੈ।',
}
export const QUESTIONS = ['Should we check my vitamin D again, and when?', 'Could anything in my routine explain the drop?', 'Is there anything on this report I should not ignore?']
export const START = '#/start'
