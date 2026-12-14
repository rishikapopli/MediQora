import { BookOpen, ChartLine, FileText, House, LogOut, MessageCircleQuestion, Pill, Settings as Cog } from 'lucide-react'
import type { Dispatch, SetStateAction } from 'react'
import type { Me } from '../../api'
import type { Route } from '../../useRoute'
import { Logo } from '../brand/Logo'
import type { Lang } from './data'
import { Glossary } from './Glossary'
import { Medicines } from './Medicines'
import { MyReports, MyTrends } from './Mine'
import { Questions } from './Questions'
import { Reports } from './Reports'
import { Settings } from './Settings'
import { Today } from './Today'
import { Trends } from './Trends'

export type Person = { name: string; lang: Lang; picked: number[]; own: string[] }
export type ViewProps = { person: Person; setPerson: Dispatch<SetStateAction<Person>> }

const NAV = [
  { view: 'today', href: '#/app', label: 'Home', Icon: House },
  { view: 'reports', href: '#/app/reports', label: 'Reports', Icon: FileText },
  { view: 'trends', href: '#/app/trends', label: 'Trends', Icon: ChartLine },
  { view: 'medicines', href: '#/app/medicines', label: 'Medicines', Icon: Pill },
  { view: 'glossary', href: '#/app/glossary', label: 'Glossary', Icon: BookOpen },
  { view: 'questions', href: '#/app/questions', label: 'Questions', Icon: MessageCircleQuestion },
  { view: 'settings', href: '#/app/settings', label: 'Settings', Icon: Cog },
] as const
/* A phone bar fits five; the other two sit in the top corner there. */
const TOP = ['trends', 'settings']

export function Dashboard({ view, me, onSignOut, ...props }: ViewProps & { view: Route; me: Me | null; onSignOut: () => void }) {
  const Screen = { today: Today, reports: Reports, trends: Trends, medicines: Medicines, glossary: Glossary, questions: Questions, settings: Settings }[view as 'today']
  const own = me && (view === 'today' || view === 'reports' ? <MyReports key={view} {...props} greet={view === 'today'} /> : view === 'trends' ? <MyTrends /> : null)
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
        <a href="#top" className="mt-auto flex min-h-12 items-center gap-3 rounded-full px-5 text-sm text-lavender hover:bg-porcelain/10"><LogOut size={17} aria-hidden /> {me ? 'Back to website' : 'Leave preview'}</a>
      </aside>

      <div className="min-w-0 pb-24 lg:pb-0">
        <header className="flex h-16 items-center justify-between px-5 lg:hidden">
          <a href="#top" aria-label="MediQora home"><Logo /></a>
          <span className="flex items-center gap-1">
            {NAV.filter((n) => TOP.includes(n.view)).map(({ view: v, href, label, Icon }) => (
              <a key={v} href={href} aria-label={label} aria-current={view === v ? 'page' : undefined} className={`grid h-11 w-11 place-items-center rounded-full ${view === v ? 'bg-blush' : ''}`}><Icon size={20} aria-hidden /></a>
            ))}
            <a href="#top" className="ml-2 text-sm font-semibold underline underline-offset-4">Leave</a>
          </span>
        </header>
        <p className="bg-blush px-5 py-2 text-center text-xs font-semibold lg:px-8">{me ? 'Early version on this computer. Always check numbers against your paper report.' : 'Sample with made-up reports. Log in to add your own.'}</p>
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl px-5 py-7 outline-none lg:px-10 lg:py-9">
          {own || (view === 'settings' ? <Settings {...props} me={me} onSignOut={onSignOut} /> : view === 'questions' ? <Questions {...props} signedIn={!!me} /> : <Screen {...props} />)}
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
