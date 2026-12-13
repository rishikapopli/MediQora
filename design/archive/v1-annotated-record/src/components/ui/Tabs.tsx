import { motion } from 'framer-motion'
import { useId, type KeyboardEvent } from 'react'

interface TabsProps<T extends string> {
  label: string
  options: readonly { id: T; label: string }[]
  value: T
  onChange: (id: T) => void
  className?: string
}

/** Keyboard-friendly segmented control. */
export function Tabs<T extends string>({ label, options, value, onChange, className = '' }: TabsProps<T>) {
  const group = useId()
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const at = options.findIndex((o) => o.id === value)
    const next = (at + step + options.length) % options.length
    onChange(options[next].id)
    ;(e.currentTarget.children[next] as HTMLElement).focus()
  }
  return (
    <div role="tablist" aria-label={label} onKeyDown={onKey} className={`inline-flex max-w-full flex-wrap gap-1 rounded-3xl border border-rule bg-sheet/70 p-1 ${className}`}>
      {options.map((o) => {
        const active = o.id === value
        return (
          <button
            key={o.id}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(o.id)}
            className={`relative min-h-10 rounded-full px-3.5 text-sm font-medium sm:px-4 ${active ? 'text-sheet' : 'text-ink-soft hover:text-ink'}`}
          >
            {active && <motion.span layoutId={group} className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
            <span className="relative">{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}
