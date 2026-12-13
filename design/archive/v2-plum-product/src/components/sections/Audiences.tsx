import { ArrowRight } from 'lucide-react'
import { Bloom, Sprig } from '../ui/Art'
import { ButtonLink } from '../ui/Button'
import { Reveal } from '../ui/Reveal'

export function Audiences() {
  return (
    <div className="grid lg:grid-cols-[1.15fr_1fr]">
      <section id="patients" className="relative overflow-hidden bg-clay px-[clamp(1.25rem,6vw,6rem)] py-24 text-espresso lg:py-32">
        <Sprig className="absolute -right-8 -bottom-10 h-96 w-60 rotate-12 text-espresso opacity-50" leaf="var(--color-oat)" />
        <Reveal className="relative max-w-xl">
          <p className="eyebrow !text-espresso">For patients</p>
          <h2 className="mt-5 text-5xl leading-[1.02] sm:text-6xl">Walk in knowing <em>what to ask.</em></h2>
          <ul className="mt-9 border-t border-espresso">
            {['Read your report without a dictionary', 'Keep every result in one place', 'Arrive with your questions written down', 'Show them large on your phone, one tick at a time'].map((t) => (
              <li key={t} className="border-b border-espresso/30 py-4 font-serif text-2xl">{t}</li>
            ))}
          </ul>
          <ButtonLink className="mt-8" href="#product">Try the questions view <ArrowRight size={16} /></ButtonLink>
        </Reveal>
      </section>
      <section id="doctors" className="on-dark relative overflow-hidden bg-espresso px-[clamp(1.25rem,6vw,5rem)] py-24 text-oat lg:py-32">
        <Bloom className="drift-slow absolute -top-12 -right-12 h-56 w-56 text-coral opacity-25" />
        <Reveal className="relative max-w-md">
          <p className="eyebrow !text-clay">For doctors</p>
          <h2 className="mt-5 text-5xl leading-[1.02]">A clearer start to the <em className="text-coral">conversation.</em></h2>
          <p className="mt-6 text-lg leading-relaxed text-clay">What a patient can hand you: dated results, the lab’s own ranges, what changed, and their questions. Each value traces to the original report.</p>
          <dl className="mt-8 space-y-4 text-sm">
            {[['What it is', 'A summary the patient chooses to share.'], ['What it is not', 'Clinical decision support, a diagnosis or a medical record system.'], ['Today', 'There is no clinician login.']].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3 border-t border-oat/20 pt-4">
                <dt className="font-semibold">{k}</dt>
                <dd className="text-clay">{v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>
    </div>
  )
}
