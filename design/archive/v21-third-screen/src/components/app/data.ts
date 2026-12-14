/* Made-up reports for the preview. Hindi and Punjabi need a fluent reader before release. */
import { HISTORY, OTHERS } from '../sections/sample'

export type Lang = 'en' | 'hi' | 'pa'
export const LANGS: { id: Lang; label: string; voice: string }[] = [
  { id: 'en', label: 'English', voice: 'en-IN' },
  { id: 'hi', label: 'हिन्दी', voice: 'hi-IN' },
  { id: 'pa', label: 'ਪੰਜਾਬੀ', voice: 'pa-IN' },
]
type Words = Record<Lang, string>

const INSIDE: Words = { en: 'Yours is inside the range your lab printed.', hi: 'आपका स्तर लैब की लिखी सीमा के अंदर है।', pa: 'ਤੁਹਾਡਾ ਪੱਧਰ ਲੈਬ ਦੀ ਲਿਖੀ ਹੱਦ ਦੇ ਅੰਦਰ ਹੈ।' }
const BELOW: Words = { en: 'Yours is below the range your lab printed. Ask your doctor what that means for you.', hi: 'आपका स्तर लैब की लिखी सीमा से कम है। डॉक्टर से पूछें कि आपके लिए इसका क्या मतलब है।', pa: 'ਤੁਹਾਡਾ ਪੱਧਰ ਲੈਬ ਦੀ ਲਿਖੀ ਹੱਦ ਤੋਂ ਘੱਟ ਹੈ। ਡਾਕਟਰ ਨੂੰ ਪੁੱਛੋ ਕਿ ਤੁਹਾਡੇ ਲਈ ਇਸ ਦਾ ਕੀ ਮਤਲਬ ਹੈ।' }

export const TESTS = [
  { name: 'Vitamin D', unit: 'ng/mL', low: 30, high: 100, values: HISTORY.map((h) => h.value), what: { en: 'Vitamin D helps your body use calcium.', hi: 'विटामिन डी शरीर को कैल्शियम इस्तेमाल करने में मदद करता है।', pa: 'ਵਿਟਾਮਿਨ ਡੀ ਸਰੀਰ ਨੂੰ ਕੈਲਸ਼ੀਅਮ ਵਰਤਣ ਵਿੱਚ ਮਦਦ ਕਰਦਾ ਹੈ।' } },
  { name: OTHERS[0].name, unit: OTHERS[0].unit, low: 12, high: 15.5, values: OTHERS[0].values, what: { en: 'Haemoglobin carries oxygen in your blood.', hi: 'हीमोग्लोबिन खून में ऑक्सीजन ले जाता है।', pa: 'ਹੀਮੋਗਲੋਬਿਨ ਖੂਨ ਵਿੱਚ ਆਕਸੀਜਨ ਲੈ ਕੇ ਜਾਂਦਾ ਹੈ।' } },
  { name: OTHERS[1].name, unit: OTHERS[1].unit, low: 0.4, high: 4, values: OTHERS[1].values, what: { en: 'TSH is a signal your body sends to the thyroid.', hi: 'TSH शरीर से थायरॉइड को जाने वाला संकेत है।', pa: 'TSH ਸਰੀਰ ਵੱਲੋਂ ਥਾਇਰਾਇਡ ਨੂੰ ਭੇਜਿਆ ਜਾਣ ਵਾਲਾ ਸੰਕੇਤ ਹੈ।' } },
  { name: OTHERS[2].name, unit: OTHERS[2].unit, low: 15, high: 150, values: OTHERS[2].values, what: { en: 'Ferritin shows how much iron your body has stored.', hi: 'फेरिटिन बताता है कि शरीर में कितना आयरन जमा है।', pa: 'ਫੈਰੀਟਿਨ ਦੱਸਦਾ ਹੈ ਕਿ ਸਰੀਰ ਵਿੱਚ ਕਿੰਨਾ ਆਇਰਨ ਜਮ੍ਹਾਂ ਹੈ।' } },
]

export const isLow = (t: (typeof TESTS)[number], i: number) => t.values[i] < t.low
export const explain = (t: (typeof TESTS)[number], i: number, lang: Lang) => `${t.what[lang]} ${isLow(t, i) ? BELOW[lang] : INSIDE[lang]}`

/* A doctor's note that came with the newest report. */
export const NOTE: { line: string; plain: Words } = { line: '“Follow-up advised.”', plain: { en: 'They would like to look again later. Ask your doctor when.', hi: 'वे बाद में दोबारा देखना चाहते हैं। डॉक्टर से पूछें कब।', pa: 'ਉਹ ਬਾਅਦ ਵਿੱਚ ਦੁਬਾਰਾ ਵੇਖਣਾ ਚਾਹੁੰਦੇ ਹਨ। ਡਾਕਟਰ ਨੂੰ ਪੁੱਛੋ ਕਦੋਂ।' } }

export const QUESTIONS = ['Should we check my vitamin D again, and when?', 'Could anything in my routine explain the drop?', 'Do my other results need a second look?', 'Is there anything I should change day to day?']
