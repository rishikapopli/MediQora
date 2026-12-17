import type { ReactNode } from 'react'

/* A soft grey block that stands in for something still loading. */
export const Skeleton = ({ className = '' }: { className?: string }) => <div aria-hidden className={`animate-pulse rounded-2xl bg-rule/70 ${className}`} />

export function Title({ children, note }: { children: ReactNode; note: ReactNode }) {
  return (
    <header className="mb-7">
      <h1 className="text-[clamp(2.4rem,4vw,3.4rem)] leading-none">{children}</h1>
      <p className="mt-2 text-soft">{note}</p>
    </header>
  )
}
