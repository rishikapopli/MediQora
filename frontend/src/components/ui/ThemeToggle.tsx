import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../theme'

/** Switches between the light and dark look. `label` adds the words beside the icon. */
export function ThemeToggle({ label, className = '' }: { label?: boolean; className?: string }) {
  const [theme, toggle] = useTheme()
  const next = theme === 'dark' ? 'light' : 'dark'
  const Icon = next === 'dark' ? Moon : Sun
  return (
    <button type="button" onClick={toggle} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`} className={`inline-flex min-h-11 items-center justify-center gap-3 rounded-full ${label ? 'px-5' : 'w-10 min-[400px]:w-11'} ${className}`}>
      <Icon size={label ? 17 : 20} aria-hidden />
      {label && <span>{next === 'dark' ? 'Dark mode' : 'Light mode'}</span>}
    </button>
  )
}
