/* Home: an overview of everything, with a way into each part. Documents themselves live under Reports. */
import { ArrowRight, BookOpen, ChartLine, MessageCircleQuestion, Pill } from 'lucide-react'
import type { Analysis, DocType, Report, Saved, Trends } from '../../api'
import type { ViewProps } from './Dashboard'
import { statusLabel, words } from './i18n'
import { useLoad } from './lib'
import { AddOwn } from './Mine'
import { Skeleton, Title } from './parts'

const KINDS: Record<DocType, string> = { blood: 'Blood report', prescription: 'Prescription', note: 'Doctor’s note', other: 'Medical document' }
const day = (r: Report) => new Date(r.report_date ?? r.added * 1000).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

const GO = [
  { href: '#/app/trends', label: 'Trends', text: 'See how your results change between reports.', Icon: ChartLine },
  { href: '#/app/medicines', label: 'Medicines', text: 'Read an official label and check medicines together.', Icon: Pill },
  { href: '#/app/glossary', label: 'Glossary', text: 'Medical words in English, हिन्दी and ਪੰਜਾਬੀ.', Icon: BookOpen },
  { href: '#/app/questions', label: 'Questions', text: 'Keep questions ready for your next visit.', Icon: MessageCircleQuestion },
]

const cta = 'inline-flex min-h-12 items-center gap-2 rounded-full bg-plum px-6 text-sm font-semibold text-porcelain hover:bg-plum-soft'

export function Home({ person }: ViewProps) {
  const lang = person.lang
  const reports = useLoad<{ reports: Report[] }>('/reports')
  const list = reports.data?.reports
  const latest = list?.[0]
  const analysis = useLoad<Analysis>(latest?.results.length ? `/reports/${latest.id}/analysis?lang=${lang}` : null)
  const trends = useLoad<Trends>('/trends')
  const viewed = useLoad<{ items: Saved[] }>('/library/viewed')
  const outside = analysis.data ? analysis.data.counts.low + analysis.data.counts.high : undefined
  const flagged = analysis.data?.results.filter((r) => r.status === 'low' || r.status === 'high').slice(0, 5) ?? []
  const recent = viewed.data?.items.slice(0, 5) ?? []

  const tiles = [
    ['Documents', list ? String(list.length) : '…'],
    ['Latest document', latest ? day(latest) : list ? 'None yet' : '…'],
    ['Outside range in it', outside === undefined ? (list && !latest?.results.length ? '—' : '…') : String(outside)],
    ['Your questions', String(person.own.length)],
  ]

  return (
    <>
      <Title note={list && !list.length ? 'Add your first document to begin.' : 'Add a document, or see where things stand.'}>{`Hello, ${person.name}.`}</Title>

      <div className="mb-6">
        <AddOwn onAdded={(r, analyse) => {
          sessionStorage.setItem('mq-open-id', r.id)
          if (analyse) sessionStorage.setItem('mq-auto-id', r.id)
          location.hash = '#/app/reports'
        }} />
      </div>

      {reports.error && <p role="alert" className="mb-4 rounded-2xl bg-blush px-5 py-3 text-sm font-semibold">{reports.error}</p>}
      {!list && !reports.error && <div role="status" className="space-y-3"><span className="sr-only">Loading your overview…</span><Skeleton className="h-24 w-full" /><Skeleton className="h-40 w-full" /></div>}

      {list && (
        <>
          <dl className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {tiles.map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-card p-4">
                <dt className="text-sm text-muted">{k}</dt>
                <dd className="tnum mt-1 font-serif text-3xl leading-tight break-words">{v}</dd>
              </div>
            ))}
          </dl>

          {!latest ? (
            <section aria-label="How it works" className="mb-5 rounded-3xl bg-card p-6 sm:p-8">
              <h2 className="text-3xl">No documents yet</h2>
              <ol className="mt-4 grid gap-4 md:grid-cols-3">
                {[['Add a report', 'A photo or PDF of a blood report, prescription or doctor’s note.'], ['Read it in plain words', 'Each result is explained in English, हिन्दी or ਪੰਜਾਬੀ, and you can listen to it.'], ['Ask your doctor', 'You get questions worth asking at your next visit. MediQora explains. It does not diagnose.']].map(([title, text], i) => (
                  <li key={title} className="flex gap-3">
                    <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-lavender font-serif text-xl">{i + 1}</span>
                    <span><strong className="block">{title}</strong><span className="text-soft">{text}</span></span>
                  </li>
                ))}
              </ol>
            </section>
          ) : (
            <section aria-label="Latest document" className="mb-5 rounded-3xl bg-card p-6 shadow-lift sm:p-7">
              <p className="text-sm text-muted">Your latest document</p>
              <h2 className="text-3xl">{KINDS[latest.doc_type]} · {day(latest)}</h2>
              {latest.results.length === 0 && <p className="mt-2 text-soft">No test values were found on this document. You can still open it and read the text.</p>}
              {analysis.loading && <Skeleton className="mt-3 h-10 w-full" />}
              {analysis.data && (
                <>
                  <p className="mt-2">{words(lang).summary(analysis.data.counts.low + analysis.data.counts.high, analysis.data.counts.in_range, analysis.data.counts.check + analysis.data.counts.no_range)}</p>
                  {flagged.length > 0 && (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {flagged.map((r) => <li key={r.test} className="rounded-full bg-blush px-4 py-2 text-sm font-semibold">{r.test}: {statusLabel(lang, r.status)}</li>)}
                    </ul>
                  )}
                </>
              )}
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <a href="#/app/reports" className={cta}>Open this document <ArrowRight size={16} aria-hidden /></a>
              </div>
              <p className="mt-3 text-xs text-muted">MediQora explains reports. It does not diagnose. Check numbers against your paper report.</p>
            </section>
          )}
        </>
      )}

      <section aria-label="Go to" className="mb-5">
        <h2 className="mb-3 text-2xl">Explore</h2>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {GO.map(({ href, label, text, Icon }) => (
            <li key={href}>
              <a href={href} className="flex h-full flex-col gap-1 rounded-2xl bg-card p-5 hover:bg-oat">
                <Icon size={22} aria-hidden className="text-plum" />
                <span className="font-semibold">{label}</span>
                <span className="text-sm text-soft">{text}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {trends.data?.summary && trends.data.summary.tracked > 0 && (
        <p className="mb-5 rounded-2xl bg-lavender px-5 py-3 text-sm">
          {trends.data.summary.tracked} tests are tracked across your documents. <a href="#/app/trends" className="font-semibold underline underline-offset-4">See trends</a>
        </p>
      )}

      {recent.length > 0 && (
        <section aria-label="Recently viewed">
          <h2 className="mb-2 text-2xl">Pick up where you left off</h2>
          <ul className="flex flex-wrap gap-2">
            {recent.map((i) => <li key={i.ref}><a href={i.ref} className="inline-flex min-h-11 items-center rounded-full bg-card px-4 text-sm font-semibold hover:bg-oat">{i.title}</a></li>)}
          </ul>
        </section>
      )}
    </>
  )
}
