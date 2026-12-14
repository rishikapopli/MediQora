import { Volume2 } from 'lucide-react'
import { useState } from 'react'
import { Guide } from '../character/Guide'

const LANGS = [['en', 'English', 'en-IN'], ['hi', 'हिन्दी', 'hi-IN'], ['pa', 'ਪੰਜਾਬੀ', 'pa-IN']] as const
type Lang = (typeof LANGS)[number][0]

/* Phrases that turn up in doctors' notes. Hand-written; Hindi and Punjabi need a fluent reader before release. */
const PHRASES: { phrase: string; text: Record<Lang, string> }[] = [
  { phrase: 'Cannot be ruled out', text: {
    en: 'They are not sure. It might be there, it might not.',
    hi: 'वे पक्के तौर पर नहीं कह सकते। हो भी सकता है, नहीं भी।',
    pa: 'ਉਹ ਪੱਕਾ ਨਹੀਂ ਕਹਿ ਸਕਦੇ। ਹੋ ਵੀ ਸਕਦਾ ਹੈ, ਨਹੀਂ ਵੀ।' } },
  { phrase: 'Follow-up advised', text: {
    en: 'They would like to look again later. Ask your doctor when.',
    hi: 'वे बाद में दोबारा देखना चाहते हैं। डॉक्टर से पूछें कब।',
    pa: 'ਉਹ ਬਾਅਦ ਵਿੱਚ ਦੁਬਾਰਾ ਵੇਖਣਾ ਚਾਹੁੰਦੇ ਹਨ। ਡਾਕਟਰ ਨੂੰ ਪੁੱਛੋ ਕਦੋਂ।' } },
  { phrase: 'Clinical correlation advised', text: {
    en: 'The result should be read along with how you actually feel.',
    hi: 'इस नतीजे को आपकी तबीयत के साथ मिलाकर समझना चाहिए।',
    pa: 'ਇਸ ਨਤੀਜੇ ਨੂੰ ਤੁਹਾਡੀ ਤਬੀਅਤ ਨਾਲ ਮਿਲਾ ਕੇ ਸਮਝਣਾ ਚਾਹੀਦਾ ਹੈ।' } },
]

export function Explain() {
  const [on, setOn] = useState(0)
  const [speaking, setSpeaking] = useState<Lang | null>(null)
  const speak = (lang: Lang, voice: string) => {
    if (!('speechSynthesis' in window)) return
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(PHRASES[on].text[lang])
    u.lang = voice
    u.onend = u.onerror = () => setSpeaking((now) => (now === lang ? null : now))
    setSpeaking(lang)
    speechSynthesis.speak(u)
  }
  const choose = (i: number) => {
    window.speechSynthesis?.cancel()
    setSpeaking(null)
    setOn(i)
  }

  return (
    <section id="product" className="on-dark overflow-hidden bg-plum pt-16 text-porcelain lg:pt-24">
      <div className="wrap text-center">
        <h2 className="text-[clamp(2.8rem,6vw,5.2rem)] leading-[0.96] tracking-[-0.02em]">Hear it <em className="text-coral">in your language.</em></h2>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-lavender">Doctors’ notes are full of phrases like these. Pick one, then listen.</p>

        <div className="mt-8 flex flex-wrap justify-center gap-2" role="group" aria-label="Phrase from a doctor’s note">
          {PHRASES.map((p, i) => (
            <button key={p.phrase} type="button" aria-pressed={on === i} onClick={() => choose(i)} className={`min-h-12 rounded-full border px-6 font-serif text-xl ${on === i ? 'border-coral bg-coral text-plum-deep' : 'border-porcelain/30 hover:border-porcelain'}`}>“{p.phrase}”</button>
          ))}
        </div>

        <ul className="mt-10 grid gap-7 text-left md:grid-cols-3" aria-live="polite">
          {LANGS.map(([id, label, voice]) => (
            <li key={id} className="relative flex flex-col rounded-[2rem] bg-card p-7 text-plum after:absolute after:-bottom-3 after:left-1/2 after:h-6 after:w-6 after:-translate-x-1/2 after:rotate-45 after:rounded-sm after:bg-card max-md:after:hidden">
              <span className="eyebrow !text-accent" lang={id}>{label}</span>
              <p lang={id} className="mt-3 mb-6 font-serif text-[clamp(1.6rem,2.3vw,2.1rem)] leading-snug">{PHRASES[on].text[id]}</p>
              <div className="mt-auto flex items-center gap-4">
                <button type="button" onClick={() => speak(id, voice)} aria-label={`Hear it in ${label}`} className="grid h-14 w-14 place-items-center rounded-full bg-plum text-porcelain hover:bg-plum-soft"><Volume2 size={22} aria-hidden /></button>
                <span aria-hidden className="flex h-8 items-center gap-1">
                  {[10, 22, 30, 16, 26, 12, 20].map((h, i) => (
                    <span key={i} className={`w-1 rounded-full bg-coral ${speaking === id ? 'animate-pulse' : 'opacity-30'}`} style={{ height: h, animationDelay: `${i * 120}ms` }} />
                  ))}
                </span>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-9 text-xs text-lavender">Hand-written samples. Your device’s own voices are used. Asking questions out loud is planned.</p>
        <div className="relative mx-auto mt-4 h-56 w-72 sm:h-64 sm:w-80">
          <span aria-hidden className="absolute inset-0 rounded-t-full bg-lavender" />
          <Guide pose="explain" viewBox="40 30 300 390" preserveAspectRatio="xMidYMin slice" className="relative h-full w-full" aria-hidden />
        </div>
      </div>
    </section>
  )
}
