import { Logo } from '../brand/Logo'
import type { PanelId } from './Panels'

const PRODUCT = [['Understand', '#understand'], ['Compare', '#compare'], ['Research', '#research'], ['Prepare', '#prepare'], ['Health timeline', '#timeline'], ['Languages', '#languages'], ['All features', '#features']]
const COMPANY: [string, PanelId | string][] = [['About', 'about'], ['How it works', '#how'], ['Principles', '#trust']]
const LEGAL: [string, PanelId][] = [['Privacy', 'privacy'], ['Terms', 'terms'], ['Medical disclaimer', 'medical']]

export function Footer({ onOpen }: { onOpen: (p: PanelId) => void }) {
  const link = 'inline-flex min-h-9 items-center text-left hover:underline underline-offset-4'
  return (
    <footer className="bg-ink py-16 text-sheet">
      <div className="wrap">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-1">
            <Logo />
            <p className="mt-4 max-w-xs text-sm opacity-75">A clearer way to navigate your health information.</p>
          </div>
          <nav aria-label="Product">
            <p className="eyebrow mb-3 !text-sage">Product</p>
            <ul className="text-sm">{PRODUCT.map(([l, h]) => <li key={l}><a href={h} className={link}>{l}</a></li>)}</ul>
          </nav>
          <nav aria-label="Company">
            <p className="eyebrow mb-3 !text-sage">Company</p>
            <ul className="text-sm">
              {COMPANY.map(([l, t]) => (
                <li key={l}>{t.startsWith('#') ? <a href={t} className={link}>{l}</a> : <button type="button" onClick={() => onOpen(t as PanelId)} className={link}>{l}</button>}</li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Legal">
            <p className="eyebrow mb-3 !text-sage">Legal</p>
            <ul className="text-sm">{LEGAL.map(([l, id]) => <li key={l}><button type="button" onClick={() => onOpen(id)} className={link}>{l}</button></li>)}</ul>
          </nav>
        </div>
        <p className="mt-14 border-t border-sheet/20 pt-6 text-xs leading-relaxed opacity-70">
          © 2026 MediQora. Early preview with fictional data. MediQora provides information, not medical advice, diagnosis or treatment.
        </p>
      </div>
    </footer>
  )
}
