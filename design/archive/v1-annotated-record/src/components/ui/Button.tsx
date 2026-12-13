import type { ButtonHTMLAttributes, AnchorHTMLAttributes } from 'react'

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-colors duration-200'
const tones = {
  solid: 'bg-ink text-sheet hover:bg-teal',
  line: 'border border-ink/25 text-ink hover:border-ink hover:bg-ink/5',
  light: 'bg-mark text-ink hover:bg-sheet',
}
type Tone = keyof typeof tones

export function Button({ tone = 'solid', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone }) {
  return <button type="button" className={`${base} ${tones[tone]} disabled:cursor-default disabled:opacity-45 ${className}`} {...props} />
}

export function ButtonLink({ tone = 'solid', className = '', ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { tone?: Tone }) {
  return <a className={`${base} ${tones[tone]} ${className}`} {...props} />
}
