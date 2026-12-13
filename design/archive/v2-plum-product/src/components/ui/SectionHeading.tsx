import type { ReactNode } from 'react'
import { Reveal } from './Reveal'

export function SectionHeading({ label, title, children, center }: { label: string; title: ReactNode; children?: ReactNode; center?: boolean }) {
  return (
    <Reveal className={center ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      <p className="eyebrow mb-5">{label}</p>
      <h2 className="text-[clamp(2.25rem,5vw,3.9rem)] leading-[1.04]">{title}</h2>
      {children && <p className={`mt-6 max-w-xl text-lg leading-relaxed opacity-80 ${center ? 'mx-auto' : ''}`}>{children}</p>}
    </Reveal>
  )
}
