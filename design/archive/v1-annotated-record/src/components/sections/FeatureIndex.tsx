import { ArrowUpRight } from 'lucide-react'
import { SectionHeading } from '../ui/SectionHeading'

const GROUPS: { title: string; items: [string, string, string][] }[] = [
  {
    title: 'Bring it in',
    items: [
      ['Report upload', 'PDF, JPG and PNG, including scans.', '#how'],
      ['Smart OCR', 'Reads text and tables from photographed pages, for you to check.', '#how'],
      ['Medical Vault', 'Your report history, searchable and in one place.', '#record'],
    ],
  },
  {
    title: 'Make sense of it',
    items: [
      ['Report explained', '“What your report says”, beside the original.', '#understand'],
      ['Uncertainty kept', 'A “may” in the report stays a “may”.', '#understand'],
      ['Personal glossary', 'Terms you have met, saved for next time.', '#understand'],
      ['Languages and voice', 'English, Hindi and Punjabi, read aloud.', '#languages'],
    ],
  },
  {
    title: 'Follow it over time',
    items: [
      ['Report comparison', 'What changed, what stayed, what is new.', '#compare'],
      ['Missing context', 'Points out earlier tests you have not added.', '#compare'],
      ['Health timeline', 'Findings, visits and notes, connected.', '#timeline'],
    ],
  },
  {
    title: 'Act on it',
    items: [
      ['Medicine research', 'Uses, class, side effects, precautions and sources.', '#research'],
      ['Doctor questions', 'Suggested from your report, edited by you.', '#prepare'],
      ['Appointment mode', 'Your questions, large, one screen, in the room.', '#prepare'],
      ['Privacy and security', 'Personal details held back from AI.', '#trust'],
    ],
  },
]

export function FeatureIndex() {
  return (
    <section id="features" className="py-24 lg:py-32">
      <div className="wrap">
        <SectionHeading label="The index" title={<>Everything MediQora is <em>being built</em> to do.</>} />
        <div className="mt-14 grid gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-4">
          {GROUPS.map((g) => (
            <div key={g.title}>
              <h3 className="border-b border-ink pb-3 text-2xl italic">{g.title}</h3>
              <ul>
                {g.items.map(([name, text, href]) => (
                  <li key={name} className="border-b border-rule">
                    <a href={href} className="group block py-4">
                      <span className="flex items-center justify-between gap-2 font-medium">
                        {name}
                        <ArrowUpRight size={16} className="shrink-0 text-teal transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                      <span className="mt-1 block text-sm text-ink-soft">{text}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
