import { Volume2 } from 'lucide-react'
import { useState } from 'react'
import { RoomHead } from './RoomHead'

const LANGS = [['en', 'English', 'en-IN'], ['hi', 'हिन्दी', 'hi-IN'], ['pa', 'ਪੰਜਾਬੀ', 'pa-IN']] as const
type Lang = (typeof LANGS)[number][0]

const LINES: { paper: string; plain: Record<Lang, string> }[] = [
  { paper: 'Within normal limits.', plain: { en: 'Nothing here looks unusual.', hi: 'इसमें कुछ भी असामान्य नहीं दिख रहा।', pa: 'ਇਸ ਵਿੱਚ ਕੁਝ ਵੀ ਅਸਧਾਰਨ ਨਹੀਂ ਦਿਖ ਰਿਹਾ।' } },
  { paper: 'Cannot be ruled out.', plain: { en: 'They are not sure. It might be there, it might not.', hi: 'वे पक्के तौर पर नहीं कह सकते। हो भी सकता है, नहीं भी।', pa: 'ਉਹ ਪੱਕਾ ਨਹੀਂ ਕਹਿ ਸਕਦੇ। ਹੋ ਵੀ ਸਕਦਾ ਹੈ, ਨਹੀਂ ਵੀ।' } },
  { paper: 'Follow-up advised.', plain: { en: 'They would like to look again later. Ask your doctor when.', hi: 'वे बाद में दोबारा देखना चाहते हैं। डॉक्टर से पूछें कब।', pa: 'ਉਹ ਬਾਅਦ ਵਿੱਚ ਦੁਬਾਰਾ ਵੇਖਣਾ ਚਾਹੁੰਦੇ ਹਨ। ਡਾਕਟਰ ਨੂੰ ਪੁੱਛੋ ਕਦੋਂ।' } },
]

export function Words() {
  const [on, setOn] = useState(1)
  const [lang, setLang] = useState<Lang>('en')
  const speak = () => {
    if (!('speechSynthesis' in window)) return
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(LINES[on].plain[lang])
    u.lang = LANGS.find((l) => l[0] === lang)![2]
    speechSynthesis.speak(u)
  }
  return (
    <section id="words" className="bg-lavender py-24 lg:py-32">
      <div className="wrap">
        <RoomHead no="2" title={<>Said <em>like a person.</em></>}>
          Pick a phrase from the page. See what it means, without losing the doubt when there is some.
        </RoomHead>
        <div className="mt-12 flex flex-wrap justify-center gap-3">
          {LINES.map((l, i) => (
            <button key={l.paper} type="button" aria-pressed={on === i} onClick={() => setOn(i)} className={`min-h-12 rounded-full border border-plum px-6 font-serif text-xl ${on === i ? 'bg-plum text-porcelain' : 'hover:bg-porcelain'}`}>“{l.paper}”</button>
          ))}
        </div>
        <div className="mx-auto mt-10 max-w-3xl rounded-[2.5rem] bg-card p-8 text-center shadow-lift sm:p-12">
          <p className="eyebrow">In your words</p>
          <p aria-live="polite" lang={lang} className="mt-4 min-h-32 font-serif text-4xl leading-snug sm:text-5xl">{LINES[on].plain[lang]}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Language">
            {LANGS.map(([id, label]) => (
              <button key={id} type="button" aria-pressed={lang === id} onClick={() => setLang(id)} className={`min-h-11 rounded-full px-5 text-sm font-semibold ${lang === id ? 'bg-coral' : 'bg-oat hover:bg-blush'}`}>{label}</button>
            ))}
            <button type="button" onClick={speak} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-plum px-5 text-sm font-semibold hover:bg-oat"><Volume2 size={17} /> Hear it</button>
          </div>
          <p className="mt-4 text-xs text-muted">Asking out loud is planned too.</p>
        </div>
      </div>
    </section>
  )
}
