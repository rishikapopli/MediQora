import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Logo } from '../brand/Logo'
import { Guide, type Pose } from '../character/Guide'
import { ThemeToggle } from '../ui/ThemeToggle'

/* Form on the left; on the right the same window and desk as the first screen, with the guide talking you through. */
export function Shell({ says, pose, children }: { says: string; pose: Pose; children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <div className="flex flex-col px-5 pb-8 sm:px-10 lg:px-16">
        <header className="flex h-20 items-center justify-between">
          <a href="#top" aria-label="MediQora home"><Logo /></a>
          <span className="flex items-center gap-2">
            <ThemeToggle className="hover:bg-plum/10" />
            <a href="#top" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline"><ArrowLeft size={16} /> Home</a>
          </span>
        </header>
        <main id="main" tabIndex={-1} className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-6">
          <p className="mb-6 flex items-center gap-3 lg:hidden">
            <span className="block h-16 w-16 shrink-0 overflow-hidden rounded-full bg-lavender">
              <Guide pose={pose} viewBox="102 34 180 180" overflow="hidden" className="h-full w-full" aria-hidden />
            </span>
            <span className="rounded-2xl rounded-bl-none bg-card px-4 py-2 text-sm font-semibold shadow-lift">{says}</span>
          </p>
          {children}
        </main>
        <p className="text-center text-xs text-muted">Early preview running on this computer. Please do not rely on it for medical decisions.</p>
      </div>

      <aside aria-hidden className="hero-wall sticky top-0 hidden h-dvh flex-col justify-end overflow-hidden lg:flex">
        <div className="absolute inset-x-[10%] top-[12%] bottom-28 rounded-t-full bg-lavender" />
        <p key={says} className="fade-in absolute top-[9%] left-1/2 w-max max-w-[80%] -translate-x-1/2 rounded-3xl rounded-bl-none bg-card px-6 py-4 text-center font-serif text-2xl shadow-lift">{says}</p>
        <Guide pose={pose} viewBox="20 20 380 400" overflow="hidden" className="relative mx-auto block max-h-[68%] w-[78%] max-w-lg" preserveAspectRatio="xMidYMax meet" />
        <div className="on-dark relative h-28 shrink-0 border-t-[10px] border-plum-soft bg-plum" />
      </aside>
    </div>
  )
}
