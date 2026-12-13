import type { ButtonHTMLAttributes, AnchorHTMLAttributes } from 'react'

const base =
  'group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-6 text-sm font-semibold transition-[background-color,color,translate] duration-300 hover:-translate-y-0.5'
const tones = {
  solid: 'bg-plum text-card hover:bg-plum-soft',
  line: 'border border-plum/30 text-plum hover:border-plum hover:bg-plum/5',
  coral: 'bg-coral text-plum-deep hover:bg-blush',
  ghost: 'border border-porcelain/35 text-porcelain hover:border-porcelain hover:bg-porcelain/10',
}
type Tone = keyof typeof tones

export function Button({ tone = 'solid', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone }) {
  return <button type="button" className={`${base} ${tones[tone]} disabled:cursor-default disabled:opacity-45 disabled:hover:translate-y-0 ${className}`} {...props} />
}

export function ButtonLink({ tone = 'solid', className = '', ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { tone?: Tone }) {
  return <a className={`${base} ${tones[tone]} ${className}`} {...props} />
}
