import { CalendarClock, ChartLine, FileText, GitCompareArrows, MessagesSquare, Search, type LucideIcon } from 'lucide-react'

const ITEMS: { icon: LucideIcon; label: string; href: string }[] = [
  { icon: FileText, label: 'Understand reports', href: '#product' },
  { icon: ChartLine, label: 'Visualise insights', href: '#how' },
  { icon: GitCompareArrows, label: 'Compare results', href: '#product' },
  { icon: CalendarClock, label: 'Track your health', href: '#timeline' },
  { icon: Search, label: 'Research conditions', href: '#features' },
  { icon: MessagesSquare, label: 'Prepare for doctor visits', href: '#patients' },
]

export function Strip() {
  return (
    <nav aria-label="What MediQora does" className="wrap pt-6 pb-4">
      <ul className="grid grid-cols-2 border-y border-plum/80 sm:grid-cols-3 lg:grid-cols-6">
        {ITEMS.map(({ icon: Icon, label, href }) => (
          <li key={label} className="border-rule not-last:border-r max-lg:border-b max-sm:even:border-r-0">
            <a href={href} className="group relative flex h-full flex-col gap-4 overflow-hidden px-3 py-6 sm:px-5">
              <span aria-hidden className="absolute inset-0 translate-y-full bg-blush transition-transform duration-500 ease-out group-hover:translate-y-0 group-focus-visible:translate-y-0" />
              <Icon size={24} strokeWidth={1.3} className="relative transition-transform duration-500 group-hover:-rotate-6" />
              <span className="relative font-serif text-xl leading-tight">{label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
