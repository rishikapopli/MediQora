import type { ReactNode } from 'react'

export function Title({ children, note }: { children: ReactNode; note: ReactNode }) {
  return (
    <header className="mb-7">
      <h1 className="text-[clamp(2.4rem,4vw,3.4rem)] leading-none">{children}</h1>
      <p className="mt-2 text-soft">{note}</p>
    </header>
  )
}
