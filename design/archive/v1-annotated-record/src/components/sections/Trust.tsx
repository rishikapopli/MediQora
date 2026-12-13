import { EyeOff, FileCheck2, KeyRound, Stethoscope, Trash2, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'
import { Tabs } from '../ui/Tabs'

const PAGE: [string, string][] = [
  ['Patient', 'Ananya Verma'],
  ['Phone', '+91 55555 01234'],
  ['Address', '14 Gulmohar Lane'],
  ['Lab ID', 'LAB548363'],
  ['Ref. by', 'Dr. K. Rao'],
]
const KEPT: [string, string][] = [
  ['Age · Sex', '41 · female'],
  ['TSH', '6.8 µIU/mL (0.4–4.5)'],
  ['HbA1c', '5.6 % (4.0–5.6)'],
]

const PROMISES: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: EyeOff, title: 'Personal details stay behind', text: 'An outside AI is sent only recognised results, age and sex, not your document.' },
  { icon: KeyRound, title: 'Locked in transit and at rest', text: 'Encrypted storage, two-step sign-in, and each record walled off from every other account.' },
  { icon: Trash2, title: 'Leaving means leaving', text: 'Export everything, or delete it for good. No health data in analytics.' },
  { icon: FileCheck2, title: 'Sources or silence', text: 'Explanations point to your document or a named source. Without one, there is no answer.' },
  { icon: Stethoscope, title: 'Not a doctor', text: 'MediQora explains and organises. It does not diagnose, prescribe or replace medical care.' },
]

export function Trust() {
  const [view, setView] = useState<'you' | 'ai'>('you')
  const ai = view === 'ai'
  return (
    <section id="trust" className="bg-mist py-24 lg:py-32">
      <div className="wrap">
        <div className="grid gap-14 lg:grid-cols-2">
          <div>
            <SectionHeading label="Privacy and responsible AI" title={<>Your name has no business in a <em>prompt</em>.</>}>
              This is how we are designing MediQora. Switch views to see what stays with us and what an AI model would receive.
            </SectionHeading>
            <Tabs className="mt-8" label="Whose view" value={view} onChange={setView} options={[{ id: 'you', label: 'What you upload' }, { id: 'ai', label: 'What the AI is sent' }]} />
          </div>
          <Reveal>
            <div className="rounded-xl border border-rule bg-sheet p-6 font-mono text-sm shadow-sheet" aria-live="polite">
              <p className="eyebrow mb-4">{ai ? 'Outgoing · results only' : 'Your report · private to you'}</p>
              <dl>
                {PAGE.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-rule/60 py-2">
                    <dt className="text-moss">{k}</dt>
                    <dd className="relative text-right">
                      <span className={ai ? 'opacity-0' : ''} aria-hidden={ai}>{v}</span>
                      <span aria-hidden={!ai} className={`absolute inset-y-0 right-0 flex items-center rounded-sm bg-ink px-2 text-[0.65rem] tracking-wider text-sheet uppercase transition-[clip-path] duration-500 ${ai ? '[clip-path:inset(0_0_0_0)]' : '[clip-path:inset(0_0_0_100%)]'}`}>not sent</span>
                    </dd>
                  </div>
                ))}
                {KEPT.map(([k, v]) => (
                  <div key={k} className={`flex justify-between gap-4 border-b border-rule/60 py-2 ${ai ? 'bg-mark/70' : ''}`}>
                    <dt className="pl-1">{k}</dt>
                    <dd className="pr-1 text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>
        <ul className="mt-20 border-t border-ink">
          {PROMISES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="grid gap-2 border-b border-ink/20 py-5 md:grid-cols-[3rem_1fr_1.4fr] md:items-center">
              <Icon size={22} className="text-teal" />
              <h3 className="text-2xl">{title}</h3>
              <p className="text-ink-soft">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
