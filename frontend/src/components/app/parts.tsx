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

/* The file stays on this device: reading reports is not built yet, and the button says so once you choose one. */
export function AddReport() {
  const [file, setFile] = useState('')
  return (
    <div>
      <label className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent hover:bg-plum-soft">
        <Upload size={17} aria-hidden /> Add a report
        <input type="file" accept="image/*,application/pdf" className="sr-only" onChange={(e) => (setFile(e.target.files?.[0]?.name ?? ''), (e.target.value = ''))} />
      </label>
      <p aria-live="polite" className="mt-2 max-w-sm text-sm text-soft">{file && `You chose ${file}. Reading reports is not built yet, so it has not been uploaded.`}</p>
    </div>
  )
}
