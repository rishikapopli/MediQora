/** A lens with a leader line: the Q in MediQora, and the act of pointing at evidence. */
export function Mark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="13.5" cy="13.5" r="10" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <path d="M20.5 20.5 29 29" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="13.5" cy="13.5" r="3.6" fill="var(--color-mark)" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Mark className="h-7 w-7" />
      <span className="font-serif text-[1.45rem] leading-none tracking-tight">
        Medi<em className="italic">Qora</em>
      </span>
    </span>
  )
}
