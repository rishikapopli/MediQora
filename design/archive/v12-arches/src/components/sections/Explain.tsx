import { Volume2 } from 'lucide-react'
import { useState } from 'react'

const LANGS = [['en', 'English', 'en-IN'], ['hi', 'हिन्दी', 'hi-IN'], ['pa', 'ਪੰਜਾਬੀ', 'pa-IN']] as const
type Lang = (typeof LANGS)[number][0]

/* Hand-written samples. The Hindi and Punjabi need a fluent reader before release. */
const LINES: { from: string; name: string; value: string; note?: string; text: Record<Lang, string> }[] = [
  { from: 'Blood test', name: 'Vitamin D', value: '18', note: 'lab range 30–100', text: {
    en: 'Vitamin D helps your body use calcium. Yours is below the range your lab printed. Ask your doctor what that means for you.',
    hi: 'विटामिन डी शरीर को कैल्शियम इस्तेमाल करने में मदद करता है। आपका स्तर लैब की लिखी सीमा से कम है। डॉक्टर से पूछें कि आपके लिए इसका क्या मतलब है।',
    pa: 'ਵਿਟਾਮਿਨ ਡੀ ਸਰੀਰ ਨੂੰ ਕੈਲਸ਼ੀਅਮ ਵਰਤਣ ਵਿੱਚ ਮਦਦ ਕਰਦਾ ਹੈ। ਤੁਹਾਡਾ ਪੱਧਰ ਲੈਬ ਦੀ ਲਿਖੀ ਹੱਦ ਤੋਂ ਘੱਟ ਹੈ। ਡਾਕਟਰ ਨੂੰ ਪੁੱਛੋ ਕਿ ਤੁਹਾਡੇ ਲਈ ਇਸ ਦਾ ਕੀ ਮਤਲਬ ਹੈ।' } },
  { from: 'Blood test', name: 'Haemoglobin', value: '12.6', note: 'lab range 12.0–15.5', text: {
    en: 'Haemoglobin carries oxygen in your blood. Yours is inside the range your lab printed.',
    hi: 'हीमोग्लोबिन खून में ऑक्सीजन ले जाता है। आपका स्तर लैब की लिखी सीमा के अंदर है।',
    pa: 'ਹੀਮੋਗਲੋਬਿਨ ਖੂਨ ਵਿੱਚ ਆਕਸੀਜਨ ਲੈ ਕੇ ਜਾਂਦਾ ਹੈ। ਤੁਹਾਡਾ ਪੱਧਰ ਲੈਬ ਦੀ ਲਿਖੀ ਹੱਦ ਦੇ ਅੰਦਰ ਹੈ।' } },
  { from: 'Blood test', name: 'TSH', value: '2.1', note: 'lab range 0.4–4.0', text: {
    en: 'TSH is a signal your body sends to the thyroid. Yours is inside the range your lab printed.',
    hi: 'TSH शरीर से थायरॉइड को जाने वाला संकेत है। आपका स्तर लैब की लिखी सीमा के अंदर है।',
    pa: 'TSH ਸਰੀਰ ਵੱਲੋਂ ਥਾਇਰਾਇਡ ਨੂੰ ਭੇਜਿਆ ਜਾਣ ਵਾਲਾ ਸੰਕੇਤ ਹੈ। ਤੁਹਾਡਾ ਪੱਧਰ ਲੈਬ ਦੀ ਲਿਖੀ ਹੱਦ ਦੇ ਅੰਦਰ ਹੈ।' } },
  { from: 'Blood test', name: 'Ferritin', value: '22', note: 'lab range 15–150', text: {
    en: 'Ferritin shows how much iron your body has stored. Yours is inside the range, and lower than in March.',
    hi: 'फेरिटिन बताता है कि शरीर में कितना आयरन जमा है। आपका स्तर सीमा के अंदर है, पर मार्च से कम है।',
    pa: 'ਫੈਰੀਟਿਨ ਦੱਸਦਾ ਹੈ ਕਿ ਸਰੀਰ ਵਿੱਚ ਕਿੰਨਾ ਆਇਰਨ ਜਮ੍ਹਾਂ ਹੈ। ਤੁਹਾਡਾ ਪੱਧਰ ਹੱਦ ਦੇ ਅੰਦਰ ਹੈ, ਪਰ ਮਾਰਚ ਨਾਲੋਂ ਘੱਟ ਹੈ।' } },
  { from: 'Doctor’s note', name: '“Follow-up advised.”', value: '', text: {
    en: 'They would like to look again later. Ask your doctor when.',
    hi: 'वे बाद में दोबारा देखना चाहते हैं। डॉक्टर से पूछें कब।',
    pa: 'ਉਹ ਬਾਅਦ ਵਿੱਚ ਦੁਬਾਰਾ ਵੇਖਣਾ ਚਾਹੁੰਦੇ ਹਨ। ਡਾਕਟਰ ਨੂੰ ਪੁੱਛੋ ਕਦੋਂ।' } },
  { from: 'Doctor’s note', name: '“Cannot be ruled out.”', value: '', text: {
    en: 'They are not sure. It might be there, it might not.',
    hi: 'वे पक्के तौर पर नहीं कह सकते। हो भी सकता है, नहीं भी।',
    pa: 'ਉਹ ਪੱਕਾ ਨਹੀਂ ਕਹਿ ਸਕਦੇ। ਹੋ ਵੀ ਸਕਦਾ ਹੈ, ਨਹੀਂ ਵੀ।' } },
]

export function Explain() {
  const [on, setOn] = useState(0)
  const [lang, setLang] = useState<Lang>('en')
  const line = LINES[on]
  const speak = () => {
    if (!('speechSynthesis' in window)) return
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(line.text[lang])
    u.lang = LANGS.find((l) => l[0] === lang)![2]
    speechSynthesis.speak(u)
  }
  return (
    <section id="product" className="on-dark bg-plum py-16 text-porcelain lg:py-24">
      <div className="wrap">
        <div className="max-w-2xl">
          <h2 className="text-[clamp(2.8rem,6vw,5.2rem)] leading-[0.96] tracking-[-0.02em]">Every answer points <em className="text-coral">to its line.</em></h2>
          <p className="mt-5 text-lg leading-relaxed text-lavender">Choose a line from the sample report or the note. See what it says, in the language you think in.</p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
          <div className="self-start rounded-md bg-card p-3 text-plum shadow-lift sm:p-4" role="group" aria-label="Lines from the sample report">
            {LINES.map((l, i) => (
              <div key={l.name}>
                {(i === 0 || LINES[i - 1].from !== l.from) && <p className="px-3 pt-3 pb-1 text-[0.65rem] tracking-[0.18em] text-muted uppercase">{l.from}</p>}
                <button type="button" aria-pressed={on === i} onClick={() => setOn(i)} className={`relative flex min-h-14 w-full items-center justify-between gap-4 border-b border-rule px-3 text-left transition-colors ${on === i ? 'bg-blush' : 'hover:bg-oat'}`}>
                  <span className={l.value ? 'font-semibold' : 'font-serif text-2xl'}>{l.name}{l.note && <span className="block text-xs font-normal text-muted">{l.note}</span>}</span>
                  <span className="font-serif text-3xl">{l.value}</span>
                  {/* the thread from the line to its explanation */}
                  {on === i && <span aria-hidden className="pointer-events-none absolute top-1/2 left-full z-10 hidden h-[3px] w-20 -translate-y-1/2 bg-coral after:absolute after:-top-[5px] after:right-0 after:h-[13px] after:w-[13px] after:rounded-full after:bg-coral lg:block" />}
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-col rounded-[2rem] bg-card p-7 text-plum shadow-lift sm:p-10">
            <p className="eyebrow !text-accent">In plain words</p>
            <p aria-live="polite" lang={lang} className="fade-in mt-5 min-h-44 font-serif text-[clamp(1.9rem,3vw,2.6rem)] leading-snug" key={`${on}${lang}`}>{line.text[lang]}</p>
            <div className="mt-auto border-t border-rule pt-5">
              <p className="eyebrow">Taken from</p>
              <p className="mt-2 flex items-baseline justify-between gap-4 rounded-lg bg-blush px-4 py-3">
                <span>{line.from} · 14 November</span>
                <span className="font-serif text-2xl">{line.name} {line.value}</span>
              </p>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2" role="group" aria-label="Language">
              {LANGS.map(([id, label]) => (
                <button key={id} type="button" aria-pressed={lang === id} onClick={() => setLang(id)} className={`min-h-11 rounded-full px-5 text-sm font-semibold ${lang === id ? 'bg-coral' : 'bg-oat hover:bg-blush'}`}>{label}</button>
              ))}
              <button type="button" onClick={speak} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-plum px-5 text-sm font-semibold hover:bg-oat"><Volume2 size={17} /> Hear it</button>
            </div>
            <p className="mt-4 text-xs text-muted">Hand-written samples. Asking questions out loud is planned.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
