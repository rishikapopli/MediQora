import { Volume2 } from 'lucide-react'
import { useState } from 'react'
import { BodyChart, type Organ } from '../art/BodyChart'
import { RoomHead } from './RoomHead'

const LANGS = [['en', 'English', 'en-IN'], ['hi', 'हिन्दी', 'hi-IN'], ['pa', 'ਪੰਜਾਬੀ', 'pa-IN']] as const
type Lang = (typeof LANGS)[number][0]

const LINES: { organ: Organ; name: string; quote: string; certainty: string; text: Record<Lang, string> }[] = [
  { organ: 'liver', name: 'Liver', quote: 'Grade I fatty changes in liver.', certainty: 'The report states this', text: { en: 'Fat was seen in the liver. Grade I is the lowest of the grades used on reports.', hi: 'लिवर में चर्बी दिखाई दी है। ग्रेड I रिपोर्ट में इस्तेमाल होने वाला सबसे निचला ग्रेड है।', pa: 'ਜਿਗਰ ਵਿੱਚ ਚਰਬੀ ਦਿਖਾਈ ਦਿੱਤੀ ਹੈ। ਗ੍ਰੇਡ I ਰਿਪੋਰਟਾਂ ਵਿੱਚ ਸਭ ਤੋਂ ਹੇਠਲਾ ਗ੍ਰੇਡ ਹੈ।' } },
  { organ: 'kidneys', name: 'Kidney', quote: 'A small calculus cannot be excluded.', certainty: 'The report is not certain', text: { en: 'A calculus is a stone. The scan could not rule out a small one. It does not say there is one.', hi: 'कैलकुलस का मतलब पथरी है। स्कैन एक छोटी पथरी की संभावना को नकार नहीं सका। इसका मतलब यह नहीं कि पथरी है।', pa: 'ਕੈਲਕੂਲਸ ਦਾ ਮਤਲਬ ਪੱਥਰੀ ਹੈ। ਸਕੈਨ ਛੋਟੀ ਪੱਥਰੀ ਦੀ ਸੰਭਾਵਨਾ ਨੂੰ ਰੱਦ ਨਹੀਂ ਕਰ ਸਕਿਆ। ਇਸ ਦਾ ਇਹ ਮਤਲਬ ਨਹੀਂ ਕਿ ਪੱਥਰੀ ਹੈ।' } },
  { organ: 'heart', name: 'Heart', quote: 'Cardiac size within normal limits.', certainty: 'The report states this', text: { en: 'The heart looked a normal size on the image.', hi: 'तस्वीर में दिल का आकार सामान्य दिखा।', pa: 'ਤਸਵੀਰ ਵਿੱਚ ਦਿਲ ਦਾ ਆਕਾਰ ਆਮ ਦਿਖਿਆ।' } },
  { organ: 'thyroid', name: 'Thyroid', quote: 'TSH 2.10 µIU/mL (0.40 – 4.50)', certainty: 'A measured value', text: { en: 'TSH tells the thyroid how hard to work. This value is inside the range the lab printed.', hi: 'TSH थायरॉइड को बताता है कि कितना काम करना है। यह मान लैब की लिखी सीमा के अंदर है।', pa: 'TSH ਥਾਇਰਾਇਡ ਨੂੰ ਦੱਸਦਾ ਹੈ ਕਿ ਕਿੰਨਾ ਕੰਮ ਕਰਨਾ ਹੈ। ਇਹ ਮੁੱਲ ਲੈਬ ਦੀ ਲਿਖੀ ਹੱਦ ਦੇ ਅੰਦਰ ਹੈ।' } },
]

export function ReadingRoom() {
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
    <section id="reading" className="paper bg-porcelain py-24 lg:py-32">
      <div className="wrap">
        <RoomHead no="Room 2" room="The reading room" title={<>We read the <em className="text-emph">small print.</em></>}>
          Choose a line from the report. See where it sits in the body, what it means and how sure the report itself is.
        </RoomHead>

        <div className="mt-16 grid items-start gap-10 lg:grid-cols-[1fr_0.8fr_1fr]">
          <ol className="border-[10px] border-clay bg-card shadow-lift">
            {LINES.map((l, i) => (
              <li key={l.organ}>
                <button type="button" aria-pressed={on === i} onClick={() => setOn(i)} className={`w-full border-b border-dashed border-rule p-4 text-left ${on === i ? 'bg-blush' : 'hover:bg-oat'}`}>
                  <span className="eyebrow">Line {i + 1} · {l.name}</span>
                  <span className="mt-2 block font-mono text-sm">{l.quote}</span>
                </button>
              </li>
            ))}
          </ol>

          <BodyChart on={line.organ} onPick={(o) => setOn(LINES.findIndex((l) => l.organ === o))} />

          <div className="on-dark rounded-[2rem] bg-plum p-5 text-porcelain shadow-lift">
            <div className="mb-4 flex justify-center gap-1" role="group" aria-label="Language of explanation">
              {LANGS.map(([id, label]) => (
                <button key={id} type="button" aria-pressed={lang === id} onClick={() => setLang(id)} className={`min-h-10 rounded-full px-4 text-sm ${lang === id ? 'bg-coral text-plum-deep' : 'hover:bg-plum-soft'}`}>{label}</button>
              ))}
            </div>
            <div aria-live="polite" className="min-h-72 rounded-2xl bg-lilac p-6 text-plum">
              <p className="font-serif text-4xl">{line.name}</p>
              <p lang={lang} className="mt-3 text-lg leading-relaxed">{line.text[lang]}</p>
              <p className="plate mt-5 border-plum/40">{line.certainty}</p>
              <p className="mt-4 text-xs text-accent">Source: line {on + 1} of your report · sample</p>
            </div>
            <button type="button" onClick={speak} className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-porcelain/40 text-sm font-semibold hover:bg-plum-soft"><Volume2 size={18} /> Read aloud</button>
          </div>
        </div>
      </div>
    </section>
  )
}
