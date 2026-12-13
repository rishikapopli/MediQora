import { FullLogo } from '../brand/Logo'
import { NAV_LINKS } from './Nav'
import type { PanelId } from './Panels'

const PRODUCT = [['Product preview', '#product'], ['Features', '#features'], ['Health timeline', '#timeline'], ['How it works', '#how']]
const LEGAL: [string, PanelId][] = [['Privacy', 'privacy'], ['Terms', 'terms'], ['Medical disclaimer', 'medical']]

export function Footer({ onOpen }: { onOpen: (p: PanelId) => void }) {
  const link = 'inline-flex min-h-9 items-center text-left underline-offset-4 hover:underline'
  const head = 'eyebrow mb-3 !text-lavender'
  return (
    <footer className="on-dark bg-plum-deep pt-20 pb-10 text-porcelain">
      <div className="wrap">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-1">
            <FullLogo />
            <p className="mt-4 max-w-xs font-serif text-3xl leading-tight italic">Medical information, made human.</p>
          </div>
          <nav aria-label="Footer navigation">
            <p className={head}>Explore</p>
            <ul className="text-sm">{NAV_LINKS.filter(([h]) => ['#patients', '#doctors', '#about'].includes(h)).map(([h, l]) => <li key={h}><a href={h} className={link}>{l}</a></li>)}</ul>
          </nav>
          <nav aria-label="Product">
            <p className={head}>Product</p>
            <ul className="text-sm">{PRODUCT.map(([l, h]) => <li key={h}><a href={h} className={link}>{l}</a></li>)}</ul>
          </nav>
          <nav aria-label="Legal">
            <p className={head}>Legal</p>
            <ul className="text-sm">{LEGAL.map(([l, id]) => <li key={id}><button type="button" onClick={() => onOpen(id)} className={link}>{l}</button></li>)}</ul>
          </nav>
        </div>
        <p className="mt-14 border-t border-porcelain/15 pt-6 text-xs leading-relaxed text-lavender">
          © 2026 MediQora. Early preview with fictional data. MediQora provides information, not medical advice, diagnosis or treatment.
        </p>
      </div>
    </footer>
  )
}
