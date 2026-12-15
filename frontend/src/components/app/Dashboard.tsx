import { Bookmark, BookOpen, ChartLine, FileText, House, LogOut, MessageCircleQuestion, Pill, Settings as Cog } from 'lucide-react'
import type { Dispatch, SetStateAction } from 'react'
import type { Lang, Me } from '../../api'
import type { Route } from '../../useRoute'
import { Logo } from '../brand/Logo'
import { Glossary } from './Glossary'
import { Medicines } from './Medicines'
import { MyReports, MyTrends } from './Mine'
import { Questions } from './Questions'
import { Saved } from './Saved'
import { Settings } from './Settings'
import { ThemeToggle } from '../ui/ThemeToggle'

export type Person = { name: string; lang: Lang; own: string[] }
export type ViewProps = { person: Person; setPerson: Dispatch<SetStateAction<Person>> }

const NAV = [
  { view: 'today', href: '#/app', label: 'Home', Icon: House },
  { view: 'reports', href: '#/app/reports', label: 'Reports', Icon: FileText },
  { view: 'trends', href: '#/app/trends', label: 'Trends', Icon: ChartLine },
  { view: 'medicines', href: '#/app/medicines', label: 'Medicines', Icon: Pill },
  { view: 'glossary', href: '#/app/glossary', label: 'Glossary', Icon: BookOpen },
  { view: 'questions', href: '#/app/questions', label: 'Questions', Icon: MessageCircleQuestion },
  { view: 'saved', href: '#/app/saved', label: 'Saved', Icon: Bookmark },
  { view: 'settings', href: '#/app/settings', label: 'Settings', Icon: Cog },
] as const
/* A phone bar fits five; the others sit in the top corner there. */
const TOP = ['trends', 'saved', 'settings']

export function Dashboard({ view, me, onSignOut, notice, ...props }: ViewProps & { view: Route; me: Me; onSignOut: () => void; notice: string }) {
  const screen =
    view === 'trends' ? <MyTrends lang={props.person.lang} /> :
    view === 'medicines' ? <Medicines {...props} /> :
    view === 'glossary' ? <Glossary {...props} /> :
    view === 'saved' ? <Saved /> :
    view === 'questions' ? <Questions {...props} /> :
    view === 'settings' ? <Settings {...props} me={me} onSignOut={onSignOut} /> :
    <MyReports key={view} {...props} greet={view === 'today'} />
  return (
    <div className="min-h-dvh bg-porcelain lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="on-dark sticky top-0 hidden h-dvh flex-col bg-plum p-4 text-porcelain lg:flex">
        <a href="#top" aria-label="MediQora home" className="flex justify-center rounded-2xl bg-porcelain px-2 py-3 text-plum [--petal-dark:#30243b] [--petal-light:#6b4e72] [&>*]:origin-center [&>*]:scale-[0.86]"><Logo /></a>
        <nav aria-label="Dashboard" className="mt-8 space-y-1">
          {NAV.map(({ view: v, href, label, Icon }) => (
            <a key={v} href={href} aria-current={view === v ? 'page' : undefined} className={`flex min-h-12 items-center gap-3 rounded-full px-5 font-semibold ${view === v ? 'bg-porcelain text-plum' : 'text-lavender hover:bg-porcelain/10'}`}>
              <Icon size={18} aria-hidden /> {label}
            </a>
          ))}
        </nav>
        <ThemeToggle label className="mt-auto !justify-start text-sm text-lavender hover:bg-porcelain/10" />
        <a href="#top" className="flex min-h-12 items-center gap-3 rounded-full px-5 text-sm text-lavender hover:bg-porcelain/10"><LogOut size={17} aria-hidden /> Back to website</a>
      </aside>

      <div className="min-w-0 pb-24 lg:pb-0">
        <header className="flex h-16 items-center justify-between gap-1 px-3 min-[400px]:px-5 lg:hidden">
          <a href="#top" aria-label="MediQora home" className="max-[399px]:[&_svg[role=img]]:hidden"><Logo /></a>
          <span className="flex shrink-0 items-center">
            {NAV.filter((n) => TOP.includes(n.view)).map(({ view: v, href, label, Icon }) => (
              <a key={v} href={href} aria-label={label} aria-current={view === v ? 'page' : undefined} className={`grid h-10 w-10 place-items-center rounded-full min-[400px]:h-11 min-[400px]:w-11 ${view === v ? 'bg-blush' : ''}`}><Icon size={20} aria-hidden /></a>
            ))}
            <ThemeToggle />
            <a href="#top" className="ml-0.5 px-1 text-sm font-semibold underline underline-offset-4 min-[400px]:ml-1">Leave</a>
          </span>
        </header>
        <p className="bg-blush px-5 py-2 text-center text-xs font-semibold lg:px-8">Early version on this computer. Always check numbers against your paper report.</p>
        <p role="alert" className="px-5 text-center text-sm font-semibold text-emph">{notice}</p>
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl px-5 py-7 outline-none lg:px-10 lg:py-9">
          {screen}
        </main>
      </div>

      <nav aria-label="Dashboard" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-rule bg-card lg:hidden">
        {NAV.filter((n) => !TOP.includes(n.view)).map(({ view: v, href, label, Icon }) => (
          <a key={v} href={href} aria-current={view === v ? 'page' : undefined} className={`flex min-h-16 flex-col items-center justify-center gap-1 text-[0.7rem] font-semibold ${view === v ? 'bg-blush' : 'text-muted'}`}>
            <Icon size={20} aria-hidden /> {label}
          </a>
        ))}
      </nav>
    </div>
  )
}
