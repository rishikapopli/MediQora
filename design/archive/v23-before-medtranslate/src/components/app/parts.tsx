import { Upload } from 'lucide-react'
import { useState, type ReactNode } from 'react'

export function Title({ children, note }: { children: ReactNode; note: ReactNode }) {
  return (
    <header className="mb-7">
      <h1 className="text-[clamp(2.4rem,4vw,3.4rem)] leading-none">{children}</h1>
      <p className="mt-2 text-soft">{note}</p>
    </header>
  )
}

/* The sample screens never take a file: your own reports need your own account. */
export function AddReport() {
  const [asked, setAsked] = useState(false)
  return (
    <div>
      <button type="button" onClick={() => setAsked(true)} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain hover:bg-plum-soft">
        <Upload size={17} aria-hidden /> Add a report
      </button>
      <p aria-live="polite" className="mt-2 max-w-sm text-sm">
        {asked && <>You are looking at a sample. To add your own report, <a href="#/start" className="font-semibold underline">get started</a> or <a href="#/login" className="font-semibold underline">log in</a>.</>}
      </p>
    </div>
  )
}
