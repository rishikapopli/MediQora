import { Mic, Square, Volume2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SectionHeading } from '../ui/SectionHeading'
import { Tabs } from '../ui/Tabs'

const LANGUAGES = [
  { id: 'en', label: 'English', speech: 'en', text: 'TSH is a signal that tells the thyroid how hard to work. Your result, 6.8, is above this lab’s range of 0.4 to 4.5. One result does not show why. Ask your doctor.' },
  { id: 'hi', label: 'हिन्दी', speech: 'hi', text: 'TSH एक संकेत है जो थायरॉइड को बताता है कि उसे कितना काम करना है। आपका परिणाम 6.8, इस लैब की 0.4 से 4.5 की सीमा से ऊपर है। सिर्फ़ एक परिणाम से इसका कारण पता नहीं चलता। अपने डॉक्टर से पूछें।' },
  { id: 'pa', label: 'ਪੰਜਾਬੀ', speech: 'pa', text: 'TSH ਇੱਕ ਸੰਕੇਤ ਹੈ ਜੋ ਥਾਇਰਾਇਡ ਨੂੰ ਦੱਸਦਾ ਹੈ ਕਿ ਉਸਨੇ ਕਿੰਨਾ ਕੰਮ ਕਰਨਾ ਹੈ। ਤੁਹਾਡਾ ਨਤੀਜਾ 6.8, ਇਸ ਲੈਬ ਦੀ 0.4 ਤੋਂ 4.5 ਦੀ ਸੀਮਾ ਤੋਂ ਉੱਪਰ ਹੈ। ਸਿਰਫ਼ ਇੱਕ ਨਤੀਜੇ ਤੋਂ ਕਾਰਨ ਪਤਾ ਨਹੀਂ ਲੱਗਦਾ। ਆਪਣੇ ਡਾਕਟਰ ਨੂੰ ਪੁੱਛੋ।' },
] as const
type Lang = (typeof LANGUAGES)[number]['id']

const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null

export function Voices() {
  const [lang, setLang] = useState<Lang>('en')
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [speaking, setSpeaking] = useState(false)
  const current = LANGUAGES.find((l) => l.id === lang)!
  // Only voices installed on the device, so no text is sent to a speech service.
  const voice = voices.find((v) => v.localService && v.lang.toLowerCase().startsWith(current.speech))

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
    const u = new SpeechSynthesisUtterance(current.text)
    u.voice = voice
    u.lang = voice.lang
    u.rate = 0.95
    u.onend = u.onerror = () => setSpeaking(false)
    setSpeaking(true)
    synth.speak(u)
  }

  return (
    <section id="languages" className="border-t border-rule py-24 lg:py-32">
      <div className="wrap grid items-center gap-14 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <SectionHeading label="Languages and voice" title={<>Read it in yours. Or <em>hear</em> it.</>}>
            Explanations in English, Hindi and Punjabi, for you and for whoever sits beside you at the appointment.
          </SectionHeading>
          <p className="mt-6 flex max-w-md gap-3 text-ink-soft">
            <Mic size={20} className="mt-1 shrink-0 text-teal" />
            Asking by voice is planned too. This preview does not use your microphone.
          </p>
        </div>
        <div className="rounded-2xl border border-ink bg-sheet p-5 shadow-sheet sm:p-8">
          <Tabs label="Language" value={lang} onChange={(l) => { stop(); setLang(l) }} options={LANGUAGES.map((l) => ({ id: l.id, label: l.label }))} />
          <p lang={lang} className="mt-6 min-h-48 font-serif text-2xl leading-relaxed sm:text-[1.7rem]">{current.text}</p>
          <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-rule pt-5">
            <button type="button" onClick={speaking ? stop : listen} disabled={!voice} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-sheet hover:bg-teal disabled:cursor-default disabled:opacity-45">
              {speaking ? <><Square size={15} /> Stop</> : <><Volume2 size={17} /> Listen</>}
            </button>
            <p className="text-sm text-moss">{voice ? 'Uses a voice on your device.' : 'No on-device voice for this language in this browser.'}</p>
          </div>
          <p className="mt-4 text-xs text-moss">Sample wording. Translations will be checked by native speakers and a clinician before launch.</p>
        </div>
      </div>
    </section>
  )
}
