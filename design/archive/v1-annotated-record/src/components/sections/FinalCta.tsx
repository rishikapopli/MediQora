import { ArrowUpRight } from 'lucide-react'
import { Mark } from '../brand/Logo'
import { Button, ButtonLink } from '../ui/Button'
import { Reveal } from '../ui/Reveal'
import type { PanelId } from './Panels'

export function FinalCta({ onOpen }: { onOpen: (p: PanelId) => void }) {
  return (
    <section className="relative overflow-hidden py-28 text-center lg:py-40">
      <div aria-hidden className="grain absolute inset-0 [mask-image:radial-gradient(closest-side,black,transparent)]" />
      <Reveal className="wrap relative">
        <Mark className="mx-auto h-14 w-14" />
        <h2 className="mt-8 text-[clamp(2.75rem,8vw,6.5rem)] leading-[1.02]">
          Understand. Compare.<br />
          <em>Research.</em> <span className="marker">Prepare.</span>
        </h2>
        <p className="mx-auto mt-7 max-w-md text-lg text-ink-soft">A clearer way to navigate your health information, starting with the report you already have.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Button onClick={() => onOpen('start')}>Get started <ArrowUpRight size={17} /></Button>
          <ButtonLink tone="line" href="#how">Try the walkthrough</ButtonLink>
        </div>
      </Reveal>
    </section>
  )
}
