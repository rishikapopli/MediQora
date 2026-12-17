import { Bookmark, BookOpen, ChartLine, FileText, House, LogOut, MessageCircleQuestion, Pill, X } from 'lucide-react'
import { useState, type Dispatch, type SetStateAction } from 'react'
import { api, type Lang, type Me } from '../../api'
import type { Route } from '../../useRoute'
import { Logo } from '../brand/Logo'
import { Glossary } from './Glossary'
import { Medicines } from './Medicines'
import { Home } from './Home'
import { MyReports, MyTrends } from './Mine'
import { Avatar, Profile } from './Profile'
import { Questions } from './Questions'
import { Saved } from './Saved'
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
] as const
/* A phone bar fits five; the others sit in the top corner there. */
const TOP = ['trends', 'saved']

/* A message that sits above the page and can be closed, instead of red text pushed into the layout. */
function Toast({ message }: { message: string }) {
  const [closed, setClosed] = useState('')
  if (!message || closed === message) return null
  return (
    <div role="alert" className="fixed inset-x-4 bottom-20 z-40 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-plum px-5 py-3 text-sm font-semibold text-porcelain shadow-lift lg:bottom-6">
      <span className="min-w-0 flex-1">{message.replace(/^Not saved: /, 'Could not save: ')}</span>
      <button type="button" onClick={() => setClosed(message)} aria-label="Close message" className="grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-porcelain/15"><X size={16} aria-hidden /></button>
    </div>
  )
}

export function Dashboard({ view, me, onSignOut, onUpdate, notice, ...props }: ViewProps & { view: Route; me: Me; onSignOut: () => void; onUpdate: (me: Me) => void; notice: string }) {
  const screen =
    view === 'trends' ? <MyTrends lang={props.person.lang} /> :
    view === 'medicines' ? <Medicines {...props} /> :
    view === 'glossary' ? <Glossary {...props} /> :
    view === 'saved' ? <Saved /> :
    view === 'questions' ? <Questions {...props} /> :
    view === 'profile' ? <Profile {...props} me={me} onUpdate={onUpdate} onSignOut={onSignOut} /> :
    view === 'today' ? <Home {...props} /> :
    <MyReports key={view} {...props} />
  const logOut = () => void api('/auth/logout', 'POST').then(onSignOut, (e: Error) => window.alert(`Could not log out: ${e.message}`))
  return (
    <div className="min-h-dvh bg-porcelain lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="on-dark sticky top-0 hidden h-dvh flex-col bg-plum p-4 text-porcelain lg:flex">
        <a href="#/app" aria-label="MediQora home" className="flex justify-center rounded-2xl bg-porcelain px-2 py-3 text-plum [--petal-dark:#30243b] [--petal-light:#6b4e72] [&>*]:origin-center [&>*]:scale-[0.86]"><Logo /></a>
        <nav aria-label="Dashboard" className="mt-6 min-h-0 flex-1 space-y-1 overflow-y-auto">
          {NAV.map(({ view: v, href, label, Icon }) => (
            <a key={v} href={href} aria-current={view === v ? 'page' : undefined} className={`flex min-h-12 items-center gap-3 rounded-full px-5 font-semibold ${view === v ? 'bg-porcelain text-plum' : 'text-lavender hover:bg-porcelain/10'}`}>
              <Icon size={18} aria-hidden /> {label}
            </a>
          ))}
        </nav>
        <ThemeToggle label className="shrink-0 !justify-start text-sm text-lavender hover:bg-porcelain/10" />
        <button type="button" onClick={logOut} className="flex min-h-12 shrink-0 items-center gap-3 rounded-full px-5 text-sm text-lavender hover:bg-porcelain/10"><LogOut size={17} aria-hidden /> Log out</button>
        <a href="#/app/profile" aria-current={view === 'profile' ? 'page' : undefined} className={`mt-2 flex min-h-14 shrink-0 items-center gap-3 rounded-2xl px-3 ${view === 'profile' ? 'bg-porcelain text-plum' : 'bg-porcelain/10 hover:bg-porcelain/20'}`}>
          <Avatar name={props.person.name} />
          <span className="min-w-0"><span className="block truncate font-semibold">{props.person.name}</span><span className="block text-xs">Profile and settings</span></span>
        </a>
      </aside>

      <div className="min-w-0 pb-24 lg:pb-0">
        <header className="flex h-16 items-center justify-between gap-1 px-3 min-[400px]:px-5 lg:hidden">
          <a href="#/app" aria-label="MediQora home" className="max-[399px]:[&_svg[role=img]]:hidden"><Logo /></a>
          <span className="flex shrink-0 items-center">
            {NAV.filter((n) => TOP.includes(n.view)).map(({ view: v, href, label, Icon }) => (
              <a key={v} href={href} aria-label={label} aria-current={view === v ? 'page' : undefined} className={`grid h-10 w-10 place-items-center rounded-full min-[400px]:h-11 min-[400px]:w-11 ${view === v ? 'bg-blush' : ''}`}><Icon size={20} aria-hidden /></a>
            ))}
            <ThemeToggle />
            <a href="#/app/profile" aria-label="Profile and settings" aria-current={view === 'profile' ? 'page' : undefined} className="grid h-10 w-10 place-items-center rounded-full min-[400px]:h-11 min-[400px]:w-11"><Avatar name={props.person.name} className="h-8 w-8 text-lg" /></a>
          </span>
        </header>
        <p className="bg-blush px-5 py-2 text-center text-xs font-semibold lg:px-8">Early version on this computer. Always check numbers against your paper report.</p>
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl px-5 py-7 outline-none lg:px-10 lg:py-9">
          {screen}
        </main>
      </div>

      <Toast message={notice} />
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
