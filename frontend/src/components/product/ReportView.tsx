import { Check, Plus, Square, Volume2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PERSON, REPORTS, latest, position, rangeText } from '../../data/sample'
import { records } from '../../services/records'
import { Tabs } from '../ui/Tabs'

const RESULTS = records.listResults()
type Lang = 'en' | 'hi' | 'pa'

const TERMS: Record<string, [string, string]> = {
  tsh: ['CLIA', 'Chemiluminescence immunoassay: the method the lab used.'],
  hba1c: ['HPLC', 'High performance liquid chromatography: a way of measuring.'],
  ldl: ['LDL', 'Low-density lipoprotein, a carrier of cholesterol.'],
  vitd: ['25-OH', '25-hydroxy, the form of vitamin D measured in blood.'],
  hb: ['g/dL', 'Grams per decilitre of blood.'],
}

/** Sample translations of one explanation, to be checked by native speakers and a clinician. */
const TRANSLATED: Record<Exclude<Lang, 'en'>, string> = {
  hi: 'TSH एक संकेत है जो थायरॉइड को बताता है कि उसे कितना काम करना है। आपका परिणाम 6.8, इस लैब की 0.4 से 4.5 की सीमा से ऊपर है। सिर्फ़ एक परिणाम से इसका कारण पता नहीं चलता। अपने डॉक्टर से पूछें।',
  pa: 'TSH ਇੱਕ ਸੰਕੇਤ ਹੈ ਜੋ ਥਾਇਰਾਇਡ ਨੂੰ ਦੱਸਦਾ ਹੈ ਕਿ ਉਸਨੇ ਕਿੰਨਾ ਕੰਮ ਕਰਨਾ ਹੈ। ਤੁਹਾਡਾ ਨਤੀਜਾ 6.8, ਇਸ ਲੈਬ ਦੀ 0.4 ਤੋਂ 4.5 ਦੀ ਸੀਮਾ ਤੋਂ ਉੱਪਰ ਹੈ। ਸਿਰਫ਼ ਇੱਕ ਨਤੀਜੇ ਤੋਂ ਕਾਰਨ ਪਤਾ ਨਹੀਂ ਲੱਗਦਾ। ਆਪਣੇ ਡਾਕਟਰ ਨੂੰ ਪੁੱਛੋ।',
}

const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null

export function ReportView() {
  const [id, setId] = useState('tsh')
  const [lang, setLang] = useState<Lang>('en')
  const [glossary, setGlossary] = useState<string[]>([])
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [speaking, setSpeaking] = useState(false)

  const r = RESULTS.find((x) => x.id === id)!
  const where = position(r, latest(r))
  const english = `${r.plain} Your result, ${latest(r)} ${r.unit}, is ${where === 'within' ? 'inside' : where} this lab’s range of ${rangeText(r)}.`
  const text = lang === 'en' ? english : TRANSLATED[lang]
  const [term, meaning] = TERMS[id]
  const saved = glossary.includes(term)
  const inside = RESULTS.filter((x) => position(x, latest(x)) === 'within').length
  // Only voices installed on the device, so no text is sent to a speech service.
  const voice = voices.find((v) => v.localService && v.lang.toLowerCase().startsWith(lang))

  useEffect(() => {
    if (!synth) return
    const load = () => setVoices(synth.getVoices())
    load()
    synth.addEventListener('voiceschanged', load)
    return () => {
      synth.removeEventListener('voiceschanged', load)
      synth.cancel()
    }
  }, [])

  function stop() {
    synth?.cancel()
    setSpeaking(false)
  }
  function listen() {
    if (!synth || !voice) return
    synth.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.voice = voice
    u.lang = voice.lang
    u.rate = 0.95
    u.onend = u.onerror = () => setSpeaking(false)
    setSpeaking(true)
    synth.speak(u)
  }
  function changeLanguage(next: Lang) {
    stop()
    setLang(next)
    if (next !== 'en') setId('tsh') // the sample translation covers this result
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_1.1fr]">
      <div className="bg-oat p-4 sm:p-5">
        <div className="bg-card p-4 shadow-lift sm:p-5">
          <div className="border-b-2 border-plum pb-2">
            <p className="font-serif text-xl">{REPORTS[3].lab}</p>
            <p className="text-xs text-muted">{PERSON.name} · {REPORTS[3].date} · page 2 · sample</p>
          </div>
          <ul>
            {RESULTS.map((x) => (
              <li key={x.id}>
                <button type="button" aria-pressed={x.id === id} onClick={() => { stop(); setId(x.id); setLang('en') }} className={`tnum grid w-full grid-cols-[1fr_auto_auto] gap-3 border-b border-rule px-1.5 py-2.5 text-left font-mono text-xs ${x.id === id ? 'bg-blush outline-2 outline-coral' : 'hover:bg-oat'}`}>
                  <span className="uppercase">{x.name}</span>
                  <span className={position(x, latest(x)) === 'within' ? '' : 'font-bold text-emph'}>{latest(x)}</span>
                  <span className="w-20 text-right text-muted">{rangeText(x)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-4">
          <p className="eyebrow">Visual summary</p>
          <div className="mt-2 flex h-3 gap-1" role="img" aria-label={`${inside} results inside the printed range, ${RESULTS.length - inside} outside`}>
            {RESULTS.map((x) => <span key={x.id} className={`flex-1 ${position(x, latest(x)) === 'within' ? 'bg-moss' : 'bg-coral'}`} />)}
          </div>
          <p className="mt-2 text-sm text-soft">{inside} inside the printed range, {RESULTS.length - inside} outside.</p>
        </div>
      </div>

      <div className="min-w-0">
        <Tabs label="Explanation language" value={lang} onChange={changeLanguage} options={[{ id: 'en', label: 'English' }, { id: 'hi', label: 'हिन्दी' }, { id: 'pa', label: 'ਪੰਜਾਬੀ' }]} />
        <div className="mt-4 rounded-tl-[2rem] bg-lilac p-5 sm:p-6" aria-live="polite">
          <p className="eyebrow !text-accent">AI explanation · example</p>
          <p className="mt-2 font-serif text-3xl leading-tight">{r.long}</p>
          <p lang={lang} className="mt-3 leading-relaxed text-soft">{text}</p>
          {lang !== 'en' && <p className="mt-2 text-xs text-muted">Sample translation, not yet checked by a native speaker or clinician.</p>}
          <button type="button" onClick={speaking ? stop : listen} disabled={!voice} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-full border border-plum/30 px-4 text-sm font-semibold hover:border-plum disabled:cursor-default disabled:opacity-45">
            {speaking ? <><Square size={14} /> Stop</> : <><Volume2 size={16} /> Listen</>}
          </button>
          {!voice && <p className="mt-2 text-xs text-muted">No on-device voice for this language in this browser.</p>}
        </div>

        <div className="mt-4 flex items-start gap-3 border border-rule p-4">
          <p className="flex-1 text-sm"><strong className="font-semibold text-accent">{term}</strong> · {meaning}</p>
          <button type="button" disabled={saved} onClick={() => setGlossary([...glossary, term])} aria-label={saved ? `${term} is in your glossary` : `Save ${term} to your glossary`} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-rule hover:border-plum disabled:cursor-default disabled:bg-moss">
            {saved ? <Check size={15} /> : <Plus size={15} />}
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">Your glossary: {glossary.length ? glossary.join(', ') : 'press + to keep a term'}</p>

        <div className="mt-4 border-l-4 border-coral pl-4">
          <p className="eyebrow">A question to ask</p>
          <p className="mt-1 font-serif text-xl leading-snug">“What does my {r.name} result mean alongside how I have been feeling?”</p>
        </div>
      </div>
    </div>
  )
}
