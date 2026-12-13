import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

export function Dialog({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-label={title}>
      <div className="w-[34rem] max-w-full rounded-2xl bg-sheet p-7 text-ink sm:p-9">
        <div className="flex items-start justify-between gap-6">
          <h2 className="text-3xl leading-tight">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="-m-2 grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-bone">
            <X size={20} />
          </button>
        </div>
        <div className="mt-5 space-y-4 leading-relaxed text-ink-soft">{children}</div>
      </div>
    </dialog>
  )
}
