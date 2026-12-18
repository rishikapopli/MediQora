/* The AI-written medicine report. Written only from one official label; every section says where it came from. */
import { Activity, AlertTriangle, Baby, ChevronDown, Clock, Droplets, Factory, FlaskConical, HeartPulse, Lightbulb, MessageCircleQuestion, Pill, PhoneCall, Send, ShieldAlert, Siren, Sparkles, Stethoscope, Tag, Users, X, type LucideIcon } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { api, LANGS, type Lang, type MedAnswer, type MedReport } from '../../api'
import { Out, useAi } from './lib'
import { Listen } from './Listen'

const NONE = 'The label we retrieved does not say. Nothing is shown here rather than guessing.'
const indian = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

function Emergency({ text }: { text: string }) {
  return (
    <p role="note" className="flex items-start gap-3 rounded-2xl bg-plum px-5 py-4 text-porcelain">
      <PhoneCall size={20} aria-hidden className="mt-0.5 shrink-0" />
      <span><strong>{text}</strong> Do not wait for a medicine report to decide this.</span>
    </p>
  )
}

function List({ items, empty = NONE }: { items: string[]; empty?: string }) {
  if (!items.length) return <p className="text-sm text-soft">{empty}</p>
  return <ul className="list-disc space-y-1.5 pl-5 leading-relaxed">{items.map((i) => <li key={i}>{i}</li>)}</ul>
}

const TONES = {
  calm: { box: 'bg-oat', bar: 'bg-lavender', chip: 'bg-lavender' },
  watch: { box: 'bg-oat', bar: 'bg-coral', chip: 'bg-blush' },
  serious: { box: 'bg-blush', bar: 'bg-emph', chip: 'bg-card text-emph' },
  urgent: { box: 'bg-plum text-porcelain', bar: 'bg-coral', chip: 'bg-coral text-plum-deep' },
  info: { box: 'bg-lavender', bar: 'bg-plum', chip: 'bg-card' },
} as const

/* One card of a grid: a coloured bar and icon say what kind of information it is; an empty card shrinks and says so. */
function Tile({ title, icon: Icon, tone = 'calm', items, empty = NONE, children }: { title: string; icon: LucideIcon; tone?: keyof typeof TONES; items?: string[]; empty?: string; children?: ReactNode }) {
  const t = TONES[tone]
  const none = items !== undefined && !items.length
  return (
    <div className={`relative overflow-hidden rounded-3xl p-5 pt-6 ${t.box} ${none ? 'opacity-80' : ''}`}>
      <span aria-hidden className={`absolute inset-x-0 top-0 h-1.5 ${t.bar}`} />
      <div className="flex items-center gap-3">
        <span aria-hidden className={`grid size-10 shrink-0 place-items-center rounded-full ${t.chip}`}><Icon size={19} /></span>
        <h4 className="flex-1 font-serif text-xl leading-tight">{title}</h4>
        {items && items.length > 0 && <span className="rounded-full bg-card/70 px-2.5 py-0.5 text-xs font-semibold text-plum">{items.length}</span>}
      </div>
      <div className="mt-3">
        {items && (items.length ? <ul className="list-disc space-y-1.5 pl-5 leading-relaxed">{items.map((i) => <li key={i}>{i}</li>)}</ul> : <p className="text-sm">{empty}</p>)}
        {(!items || items.length > 0) && children}
      </div>
    </div>
  )
}

const GRID = 'grid gap-3 sm:grid-cols-2'

function Section({ id, n, title, from, open = false, children }: { id: string; n: number; title: string; from?: { key: string; heading: string }[]; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} id={id} className="group rounded-3xl bg-card shadow-lift">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-6 py-4 [&::-webkit-details-marker]:hidden">
        <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-lavender text-sm font-semibold">{n}</span>
        <h3 className="flex-1 font-serif text-2xl">{title}</h3>
        <ChevronDown aria-hidden className="transition-transform group-open:rotate-180" size={20} />
      </summary>
      <div className="space-y-3 px-6 pb-6">
        {children}
        {from && (
          <p className="border-t border-rule pt-3 text-xs text-muted">
            {from.length ? <>From the label’s: {from.map((f) => f.heading).join('; ')}.</> : 'No matching part of the label was found.'}
          </p>
        )}
      </div>
    </details>
  )
}

export function MedicineReport({ rxcui, lang, setLang, title }: { rxcui: string; lang: Lang; setLang: (l: Lang) => void; title: string }) {
  const ai = useAi()
  const [data, setData] = useState<MedReport>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const make = async () => {
    setBusy(true)
    setError('')
    try {
      setData(await api<MedReport>(`/medicines/${rxcui}/report`, 'POST', { lang, allow_ai: true }))
    } catch (problem) {
      setError((problem as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const off = !!ai && !ai.text.length

  return (
    <section aria-label="Medicine report" className="mb-6 rounded-3xl bg-lavender p-6">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto flex items-center gap-2 font-serif text-3xl"><Sparkles size={22} aria-hidden /> Medicine report</h2>
        <select aria-label="Report language" value={lang} onChange={(e) => (setLang(e.target.value as Lang), setData(undefined))} className="min-h-11 rounded-full border border-rule bg-card px-4 text-sm">
          {LANGS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
        </select>
        <button type="button" disabled={busy || off} onClick={make} title="Sends this medicine’s public label text to the AI service. Nothing about you is sent." className="inline-flex min-h-11 items-center gap-2 rounded-full bg-plum px-5 text-sm font-semibold text-porcelain disabled:opacity-50">
          {busy ? 'Writing the report…' : data ? 'Write again' : 'Write the report with AI'}
        </button>
      </div>
      <p className="mt-2 text-sm">
        A plain-language report written only from this medicine’s official label, with the source of every section shown. It is general information, not advice for you.
        {off && ' AI is off on this server, so the report cannot be written. The label text below still works.'}
      </p>
      {busy && <p role="status" className="mt-3 text-sm font-semibold">Reading the label and writing the report. This can take up to half a minute.</p>}
      {error && <p role="alert" className="mt-3 rounded-2xl bg-blush px-4 py-3 text-sm font-semibold">{error}</p>}
      {data && <Report data={data} rxcui={rxcui} title={title} />}
      <Ask rxcui={rxcui} lang={lang} title={title} disabled={off} />
    </section>
  )
}

function Report({ data, rxcui, title }: { data: MedReport; rxcui: string; title: string }) {
  const ai = useAi()
  const { report: r, facts: f, references: ref } = data
  const source = 'url' in f.source ? f.source : null
  const alert = [...r.side_effects.urgent, ...r.side_effects.serious]
  const spoken = [r.summary, r.how.simple, ...r.uses.conditions].join(' ')
  return (
    <div lang={data.lang} className="mt-5 space-y-4">
      <div className="rounded-3xl bg-card p-6">
        <p className="text-sm font-semibold tracking-wide text-muted uppercase">Medicine identity</p>
        <h3 className="font-serif text-4xl">{title}</h3>
        <p className="mt-2 text-lg leading-relaxed">{r.summary}</p>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          {f.classes.map((c) => <span key={c} className="rounded-full bg-oat px-3 py-1 font-semibold">{c}</span>)}
          {f.jurisdiction && <span className="rounded-full bg-blush px-3 py-1 font-semibold">{f.jurisdiction}</span>}
          {source?.date && <span className="rounded-full bg-oat px-3 py-1">Label dated {indian(source.date)}</span>}
        </div>
        <div className="mt-3"><Listen text={spoken} lang={data.lang} ai={ai} /></div>
      </div>

      <Emergency text={data.emergency} />

      <Section id="overview" n={1} title="Medicine overview" open>
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {([
            [Pill, 'Generic name', f.indian_name ? `${f.indian_name} (${f.name} in US sources)` : f.name],
            [Tag, 'Brand names (US, from RxNorm)', f.brands.slice(0, 6).join(', ') || 'None listed'],
            [Factory, 'Label maker', f.manufacturer ?? 'Not stated'],
            [FlaskConical, 'Drug category', f.classes.join(', ') || 'Not listed by the source'],
          ] as const).map(([Icon, k, v]) => (
            <div key={k} className="rounded-2xl bg-oat p-4"><Icon size={18} aria-hidden className="mb-2 text-muted" /><dt className="text-xs font-semibold tracking-wide text-muted uppercase">{k}</dt><dd className="mt-0.5 font-semibold">{v}</dd></div>
          ))}
        </dl>
        <h4 className="pt-2 font-serif text-xl">Active ingredients</h4>
        <ul className="grid gap-2 sm:grid-cols-2">{f.ingredients.map((i) => <li key={i} className="flex items-center gap-3 rounded-2xl border border-rule p-3"><span aria-hidden className="grid size-9 place-items-center rounded-full bg-lavender"><Pill size={17} /></span><span><span className="font-serif text-xl">{i}</span><span className="block text-xs text-muted">active ingredient</span></span></li>)}</ul>
        {f.forms.length > 0 && <details><summary className="cursor-pointer py-2 font-semibold">Forms and strengths in RxNorm ({f.forms.length})</summary><ul className="list-disc pl-5 text-sm">{f.forms.map((p) => <li key={p}>{p}</li>)}</ul></details>}
        <p className="rounded-2xl bg-blush px-4 py-3 text-sm">{f.india.status}</p>
      </Section>

      <Section id="uses" n={2} title="What is it used for?" from={ref.uses} open>
        <div className={GRID}>
          <Tile title="Conditions it is approved to treat" icon={Stethoscope} tone="info" items={r.uses.conditions} />
          <Tile title="Symptoms it may relieve" icon={Activity} tone="info" items={r.uses.symptoms} empty="The label does not name symptoms separately." />
        </div>
      </Section>

      <Section id="how" n={3} title="How does it work?" from={ref.how}>
        <div className={GRID}>
          <Tile title="In simple words" icon={Lightbulb} tone="info"><p className="leading-relaxed">{r.how.simple || NONE}</p></Tile>
          <Tile title="What happens inside the body" icon={Activity} tone="calm">
            {r.how.inside_body.length ? <ol className="space-y-2">{r.how.inside_body.map((s, n) => <li key={s} className="flex gap-3"><span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-lavender text-xs font-semibold">{n + 1}</span><span className="leading-relaxed">{s}</span></li>)}</ol> : <p className="text-sm">{NONE}</p>}
          </Tile>
        </div>
      </Section>

      <Section id="side-effects" n={4} title="Side effects" from={ref.side_effects} open={alert.length > 0}>
        <div role={r.side_effects.urgent.length ? 'alert' : undefined} className={GRID}>
          <Tile title="Common side effects" icon={Clock} tone="calm" items={r.side_effects.common} />
          <Tile title="Less common side effects" icon={Clock} tone="watch" items={r.side_effects.less_common} />
          <Tile title="Serious adverse reactions" icon={AlertTriangle} tone="serious" items={r.side_effects.serious} />
          <Tile title="Get urgent medical help if you notice" icon={Siren} tone="urgent" items={r.side_effects.urgent} empty="The label we retrieved lists no urgent signs. If you feel very unwell, get medical help.">
            <p className="mt-3 flex items-center gap-2 text-sm font-semibold"><PhoneCall size={15} aria-hidden /> {data.emergency}</p>
          </Tile>
        </div>
      </Section>

      <Section id="precautions" n={5} title="Precautions and warnings" from={ref.precautions}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Tile title="Existing medical conditions" icon={HeartPulse} tone="watch" items={r.precautions.conditions} />
          <Tile title="Allergies" icon={ShieldAlert} tone="serious" items={r.precautions.allergies} />
          <Tile title="Pregnancy and breastfeeding" icon={Baby} tone="serious" items={r.precautions.pregnancy_breastfeeding} />
          <Tile title="Age: children and older adults" icon={Users} tone="watch" items={r.precautions.age} />
          <Tile title="Liver and kidney" icon={Droplets} tone="watch" items={r.precautions.liver_kidney} />
        </div>
      </Section>

      <Section id="interactions" n={6} title="Drug interactions" from={ref.interactions}>
        {r.interactions.medicines.length === 0 && r.interactions.warnings.length === 0 && <p className="text-sm text-soft">{NONE}</p>}
        {r.interactions.medicines.length > 0 && (
          <div className={GRID}>
            {r.interactions.medicines.map((m) => <Tile key={m.with + m.why} title={`May interact with ${m.with}`} icon={AlertTriangle} tone="serious"><p className="leading-relaxed">{m.why}</p></Tile>)}
          </div>
        )}
        {r.interactions.warnings.length > 0 && <Tile title="Other interaction warnings" icon={ShieldAlert} tone="watch" items={r.interactions.warnings} />}
        <p><a href="#/app/medicines/check" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Check it with your other medicines</a></p>
      </Section>

      <Section id="dosage" n={7} title="Dosage information">
        <p className="rounded-2xl bg-blush px-4 py-3 text-sm font-semibold">This is general information from a US label. It is not your dose. Take only what your doctor prescribed or your pharmacist advised, and never change or stop a prescribed medicine because of this page.</p>
        {f.dosing ? (
          <details open><summary className="cursor-pointer py-2 font-semibold">Label text, shown exactly as published (not written by AI)</summary><p lang="en" className="leading-relaxed whitespace-pre-wrap">{f.dosing.text}{f.dosing.cut && '… (continued on the label)'}</p></details>
        ) : <p className="text-sm text-soft">The label we retrieved has no dosage section. Nothing is shown rather than guessing.</p>}
      </Section>

      <Section id="storage" n={8} title="Storage and handling" from={ref.storage}>
        <List items={r.storage} empty="The label we retrieved gives no storage or handling information. Check the pack and ask your pharmacist." />
        <p className="text-sm text-muted">Expiry: always follow the date printed on your own pack.</p>
      </Section>

      <Section id="faq" n={9} title="Frequently asked questions">
        {r.faqs.length === 0 && <p className="text-sm text-soft">{NONE}</p>}
        {r.faqs.map((q) => <details key={q.question} className="rounded-2xl bg-oat px-4"><summary className="cursor-pointer py-3 font-semibold">{q.question}</summary><p className="pb-3 leading-relaxed">{q.answer}</p></details>)}
        <p className="text-sm">Have another question? Use the <strong>Ask AI</strong> button at the bottom of the screen: it answers from this same label.</p>
      </Section>

      <section aria-label="Sources and references" className="rounded-3xl bg-card p-6">
        <h3 className="font-serif text-2xl">Sources and references</h3>
        <ul className="mt-2 space-y-1 text-sm">
          {source && <li><strong>{source.publisher}</strong>, {f.jurisdiction}. Label dated {source.date ? indian(source.date) : 'unknown'}. <Out href={source.url}>{source.title}</Out></li>}
          <li>Names and ingredients: RxNorm, US National Library of Medicine.</li>
          {f.links.map((l) => <li key={l.url}>Patient information: <Out href={l.url}>MedlinePlus: {l.title}</Out></li>)}
          {f.india.links.map((l) => <li key={l.url}>For India: <Out href={l.url}>{l.title}</Out></li>)}
        </ul>
        {data.cut.length > 0 && <p className="mt-2 text-xs text-muted">Long label sections were shortened before the AI read them, so very long lists may be incomplete. The full text is below.</p>}
        <p className="mt-3 text-xs">{data.note}</p>
        <p className="mt-1 text-xs text-muted">Report id: medicine {rxcui}.</p>
      </section>
    </div>
  )
}

/* A button fixed to the corner that opens a small chat. Each answer comes from this one label only. */
function Ask({ rxcui, lang, title, disabled }: { rxcui: string; lang: Lang; title: string; disabled: boolean }) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [turns, setTurns] = useState<{ q: string; a: MedAnswer }[]>([])
  const send = async (e: FormEvent) => {
    e.preventDefault()
    const q = draft.trim()
    if (q.length < 3) return setError('Type a question of at least three letters.')
    setBusy(true)
    setError('')
    try {
      const a = await api<MedAnswer>(`/medicines/${rxcui}/ask`, 'POST', { question: q, lang, allow_ai: true })
      setTurns((t) => [...t, { q, a }])
      setDraft('')
    } catch (problem) {
      setError((problem as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="fixed right-5 bottom-5 z-40 inline-flex min-h-14 items-center gap-2 rounded-full bg-plum px-6 font-semibold text-porcelain shadow-lift max-lg:bottom-20">
        <MessageCircleQuestion size={20} aria-hidden /> Ask AI about {title.split(' ')[0]}
      </button>
      {open && (
        <div role="dialog" aria-label={`Ask AI about ${title}`} className="fixed right-5 bottom-24 z-40 flex max-h-[70dvh] w-[min(26rem,calc(100vw-2.5rem))] flex-col rounded-3xl bg-card shadow-lift max-lg:bottom-36">
          <div className="flex items-center justify-between border-b border-rule px-5 py-3">
            <h2 className="font-serif text-xl">Ask about {title}</h2>
            <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="grid size-11 place-items-center rounded-full hover:bg-oat"><X size={18} aria-hidden /></button>
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4" aria-live="polite">
            {turns.length === 0 && <p className="text-sm text-soft">Ask about side effects, what it is for, or what not to mix it with. Answers come only from this medicine’s official label. For anything about your own health or dose, ask your doctor or pharmacist.</p>}
            {turns.map(({ q, a }, i) => (
              <div key={i} lang={a.lang} className="space-y-2">
                <p className="ml-8 rounded-2xl bg-lavender px-4 py-2">{q}</p>
                {a.points.map((p) => <p key={p.text} className="leading-relaxed">{p.text}</p>)}
                {a.enough !== 'yes' && <p className="rounded-xl bg-blush px-3 py-2 text-sm">{a.enough === 'no' && !a.points.length ? 'The label does not answer this.' : 'The label only partly answers this.'} {a.not_covered.join(' ')}</p>}
                {a.used.length > 0 && <p className="text-xs text-muted">From the label’s: {a.used.map((u) => u.heading).join('; ')}.</p>}
                <p className="text-xs">{a.emergency}</p>
              </div>
            ))}
            {busy && <p role="status" className="text-sm font-semibold">Reading the label…</p>}
          </div>
          <form onSubmit={send} className="border-t border-rule p-3">
            <div className="flex gap-2">
              <input value={draft} maxLength={400} disabled={disabled} onChange={(e) => (setDraft(e.target.value), setError(''))} placeholder="Type your question" aria-label="Your question" className="min-h-12 min-w-0 flex-1 rounded-full border border-rule bg-porcelain px-4" />
              <button type="submit" disabled={busy || disabled} aria-label="Send question" className="grid size-12 place-items-center rounded-full bg-plum text-porcelain disabled:opacity-50"><Send size={18} aria-hidden /></button>
            </div>
            {disabled && <p className="mt-2 text-xs">AI is off on this server.</p>}
            {error && <p role="alert" className="mt-2 text-sm font-semibold text-emph">{error}</p>}
            <p className="mt-2 text-[0.7rem] text-muted">Only your question is sent, with personal details hidden. It is educational information, not medical advice.</p>
          </form>
        </div>
      )}
    </>
  )
}
