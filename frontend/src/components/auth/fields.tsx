import { ArrowRight } from 'lucide-react'
import { useEffect, useId, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { api, type AiStatus } from '../../api'

export const isMobile = (v: string) => /^[6-9]\d{9}$/.test(v)
export const isEmail = (v: string) => v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
export const digits = (v: string, max: number) => v.replace(/\D/g, '').slice(0, max)

export function Heading({ title, children }: { title: string; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => ref.current?.focus({ preventScroll: true }), [])
  return (
    <div className="mb-8">
      <h1 ref={ref} tabIndex={-1} className="text-[clamp(2.6rem,4.4vw,3.8rem)] leading-[0.98] outline-none">{title}</h1>
      <p className="mt-3 text-lg leading-snug text-soft">{children}</p>
    </div>
  )
}

export function Field({ label, error, prefix, ...input }: { label: string; error?: string; prefix?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">{label}</label>
      <div className={`mt-2 flex items-center rounded-2xl border bg-card focus-within:border-plum focus-within:ring-2 focus-within:ring-accent ${error ? 'border-emph' : 'border-rule'}`}>
        {prefix && <span className="pl-4 text-lg text-muted">{prefix}</span>}
        <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} className="min-h-14 w-full min-w-0 bg-transparent px-4 text-lg outline-none" {...input} />
      </div>
      {error && <p id={`${id}-error`} role="alert" className="mt-2 text-sm font-semibold text-emph">{error}</p>}
    </div>
  )
}

export function Submit({ children }: { children: ReactNode }) {
  return (
    <button type="submit" className="group flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-plum font-semibold text-porcelain hover:bg-plum-soft">
      {children} <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
    </button>
  )
}

export type Way = 'phone' | 'email'

/* Which ways in this server offers. Until it answers, only the mobile number is shown (the original way). */
export function useWays(): Way[] {
  const [ways, setWays] = useState<Way[]>(['phone'])
  useEffect(() => void api<AiStatus>('/status').then((s) => {
    const on: Way[] = []
    if (s.sms !== 'off') on.push('phone')
    if (s.email && s.email !== 'off') on.push('email')
    setWays(on.length ? on : ['phone'])
  }, () => {}), [])
  return ways
}
