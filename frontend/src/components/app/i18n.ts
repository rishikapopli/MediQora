/* The words around a report's analysis, in each language. English is the original; Hindi and Punjabi have not yet been
   read by a fluent speaker. Medical terms and test names are shown as printed on the report. */
import type { Lang, Status } from '../../api'

type Words = {
  low: string; high: string; normal: string; unable: string
  needsLook: string; allResults: string; askDoctor: string; addQ: string; addedQ: string; showMore: string; showFewer: string
  summary: (out: number, inside: number, unable: number) => string
  readTogether: string; labRange: string; notPrinted: string; upTo: (n: number) => string; orMore: (n: number) => string
  previous: (p: number, n: number, d: string, t: string) => string
  trends: Record<'improving' | 'worsening' | 'stable' | 'not_judged', string>
  checkedByYou: string; readFromPaper: string; thisIsRight: string; readAbout: (t: string) => string; medInfo: string
  urgent: string; whyNoRange: string; whyCheck: string
  translate: string; words: string; textRead: string; yourDoc: string; original: string; remove: string; explainIn: string; dateOn: string
  loading: string; closing: string; reasons: string[]; unclear: string
  tr: { tracked: string; reports: string; dated: string; outside: string; points: string; latest: string; from: string; filterOut: string; filterAll: string; why: string; title: string; note: string }
}

const en: Words = {
  low: 'Low', high: 'High', normal: 'Normal', unable: 'Unable to determine',
  needsLook: 'Needs a look', allResults: 'All results', askDoctor: 'Ask your doctor', addQ: 'Add to my questions', addedQ: 'Added to my questions', showMore: 'Show {n} more', showFewer: 'Show fewer',
  summary: (o, i, u) => `${o} outside your lab’s range, ${i} inside${u ? `, ${u} unable to determine` : ''}`,
  readTogether: 'Read these together', labRange: 'Lab’s reference range', notPrinted: 'not printed', upTo: (n) => `up to ${n}`, orMore: (n) => `${n} or more`,
  previous: (p, n, d, t) => `Previous ${p}, now ${n} (${d}): ${t}.`,
  trends: { improving: 'moved towards the range (improving)', worsening: 'moved away from the range (worsening)', stable: 'about the same (stable)', not_judged: 'no range to judge it by' },
  checkedByYou: 'Checked by you against your paper report.', readFromPaper: 'Read from your paper:', thisIsRight: 'This is right', readAbout: (t) => `Read about ${t}`, medInfo: 'Medicine information',
  urgent: 'This value is far outside the usual range. Please contact a doctor promptly. If you feel very unwell, dial 112.',
  whyNoRange: 'Your lab printed no range for this.', whyCheck: 'This number was not read clearly. Check it against your paper.',
  translate: 'Translate this report', words: 'Medical words in this report', textRead: 'Text read from your file', yourDoc: 'Your document', original: 'Original file', remove: 'Delete', explainIn: 'Explain in', dateOn: 'Date on the report',
  loading: 'Loading results…', closing: 'Compare every line with your paper report: some rows may not have been read.',
  reasons: ['Two programs that read the picture did not both agree on this number.', 'Two programs that read the picture disagreed on the unit or range.', 'There was more than one number on this line.', 'The unit was missing or not the usual one.', 'No reference range was found for it.', 'The printed range did not look right.', 'The number is far outside the range, which can happen when a decimal point is misread.', 'The number is not a believable value for this test.', 'This test appeared twice on the report.'],
  unclear: 'It was not read clearly.',
  tr: { tracked: 'Tests tracked', reports: 'Reports', dated: 'With a date', outside: 'Outside range now', points: 'reports', latest: 'Latest', from: 'since the first', filterOut: 'Outside range', filterAll: 'All tests', why: 'A test appears here once two reports with different dates include it.', title: 'Trends', note: 'Each test across your dated reports.' },
}
const hi: Words = {
  low: 'कम', high: 'ज़्यादा', normal: 'सामान्य', unable: 'तय नहीं हो सका',
  needsLook: 'ध्यान देने योग्य', allResults: 'सभी नतीजे', askDoctor: 'डॉक्टर से पूछें', addQ: 'मेरे सवालों में जोड़ें', addedQ: 'मेरे सवालों में जुड़ गया', showMore: '{n} और दिखाएँ', showFewer: 'कम दिखाएँ',
  summary: (o, i, u) => `${o} लैब की सीमा से बाहर, ${i} सीमा के अंदर${u ? `, ${u} तय नहीं हो सका` : ''}`,
  readTogether: 'इन्हें साथ में पढ़ें', labRange: 'लैब की संदर्भ सीमा', notPrinted: 'छपी नहीं है', upTo: (n) => `${n} तक`, orMore: (n) => `${n} या ज़्यादा`,
  previous: (p, n, d, t) => `पहले ${p}, अब ${n} (${d}): ${t}।`,
  trends: { improving: 'सीमा की ओर बढ़ा (सुधार)', worsening: 'सीमा से दूर गया (बिगाड़)', stable: 'लगभग वैसा ही (स्थिर)', not_judged: 'परखने के लिए कोई सीमा नहीं' },
  checkedByYou: 'आपने इसे अपनी कागज़ी रिपोर्ट से मिला लिया है।', readFromPaper: 'कागज़ से पढ़ा हुआ:', thisIsRight: 'यह सही है', readAbout: (t) => `${t} के बारे में पढ़ें`, medInfo: 'दवा की जानकारी',
  urgent: 'यह मान सामान्य सीमा से बहुत दूर है। कृपया जल्दी डॉक्टर से संपर्क करें। बहुत बीमार महसूस हो तो 112 पर कॉल करें।',
  whyNoRange: 'आपकी लैब ने इसके लिए कोई सीमा नहीं छापी।', whyCheck: 'यह संख्या साफ़ नहीं पढ़ी जा सकी। इसे अपनी कागज़ी रिपोर्ट से मिलाएँ।',
  translate: 'इस रिपोर्ट का अनुवाद', words: 'रिपोर्ट के चिकित्सा शब्द', textRead: 'फ़ाइल से पढ़ा गया पाठ', yourDoc: 'आपका दस्तावेज़', original: 'मूल फ़ाइल', remove: 'हटाएँ', explainIn: 'इस भाषा में समझाएँ', dateOn: 'रिपोर्ट की तारीख़',
  loading: 'नतीजे लोड हो रहे हैं…', closing: 'अपनी कागज़ी रिपोर्ट की हर पंक्ति से मिलाएँ: कुछ पंक्तियाँ शायद पढ़ी नहीं गई हों।',
  reasons: ['इमेज पढ़ने वाले दोनों प्रोग्राम इस संख्या पर एकमत नहीं थे।', 'दोनों प्रोग्राम इकाई या सीमा पर असहमत थे।', 'इस पंक्ति में एक से ज़्यादा संख्याएँ थीं।', 'इकाई नहीं थी या सामान्य इकाई से अलग थी।', 'इसके लिए कोई संदर्भ सीमा नहीं मिली।', 'छपी हुई सीमा सही नहीं लगी।', 'संख्या सीमा से बहुत दूर है, जो दशमलव बिंदु ग़लत पढ़ने से हो सकता है।', 'यह संख्या इस जाँच के लिए विश्वसनीय नहीं लगती।', 'यह जाँच रिपोर्ट में दो बार आई।'],
  unclear: 'यह साफ़ नहीं पढ़ी गई।',
  tr: { tracked: 'ट्रैक की गई जाँचें', reports: 'रिपोर्टें', dated: 'तारीख़ वाली', outside: 'अभी सीमा से बाहर', points: 'रिपोर्टें', latest: 'ताज़ा', from: 'पहली रिपोर्ट से', filterOut: 'सीमा से बाहर', filterAll: 'सभी जाँचें', why: 'कोई जाँच यहाँ तभी दिखती है जब अलग-अलग तारीख़ की दो रिपोर्टों में वह हो।', title: 'रुझान', note: 'आपकी तारीख़ वाली रिपोर्टों में हर जाँच।' },
}
const pa: Words = {
  low: 'ਘੱਟ', high: 'ਵੱਧ', normal: 'ਆਮ', unable: 'ਤੈਅ ਨਹੀਂ ਹੋ ਸਕਿਆ',
  needsLook: 'ਧਿਆਨ ਦੇਣ ਯੋਗ', allResults: 'ਸਾਰੇ ਨਤੀਜੇ', askDoctor: 'ਡਾਕਟਰ ਨੂੰ ਪੁੱਛੋ', addQ: 'ਮੇਰੇ ਸਵਾਲਾਂ ਵਿੱਚ ਜੋੜੋ', addedQ: 'ਮੇਰੇ ਸਵਾਲਾਂ ਵਿੱਚ ਜੋੜਿਆ ਗਿਆ', showMore: '{n} ਹੋਰ ਦਿਖਾਓ', showFewer: 'ਘੱਟ ਦਿਖਾਓ',
  summary: (o, i, u) => `${o} ਲੈਬ ਦੀ ਹੱਦ ਤੋਂ ਬਾਹਰ, ${i} ਹੱਦ ਦੇ ਅੰਦਰ${u ? `, ${u} ਤੈਅ ਨਹੀਂ ਹੋ ਸਕਿਆ` : ''}`,
  readTogether: 'ਇਹਨਾਂ ਨੂੰ ਇਕੱਠੇ ਪੜ੍ਹੋ', labRange: 'ਲੈਬ ਦੀ ਹਵਾਲਾ ਹੱਦ', notPrinted: 'ਛਪੀ ਨਹੀਂ ਹੈ', upTo: (n) => `${n} ਤੱਕ`, orMore: (n) => `${n} ਜਾਂ ਵੱਧ`,
  previous: (p, n, d, t) => `ਪਹਿਲਾਂ ${p}, ਹੁਣ ${n} (${d}): ${t}।`,
  trends: { improving: 'ਹੱਦ ਵੱਲ ਆਇਆ (ਸੁਧਾਰ)', worsening: 'ਹੱਦ ਤੋਂ ਦੂਰ ਗਿਆ (ਵਿਗਾੜ)', stable: 'ਲਗਭਗ ਓਹੀ (ਸਥਿਰ)', not_judged: 'ਪਰਖਣ ਲਈ ਕੋਈ ਹੱਦ ਨਹੀਂ' },
  checkedByYou: 'ਤੁਸੀਂ ਇਸ ਨੂੰ ਆਪਣੀ ਕਾਗਜ਼ੀ ਰਿਪੋਰਟ ਨਾਲ ਮਿਲਾ ਲਿਆ ਹੈ।', readFromPaper: 'ਕਾਗਜ਼ ਤੋਂ ਪੜ੍ਹਿਆ:', thisIsRight: 'ਇਹ ਸਹੀ ਹੈ', readAbout: (t) => `${t} ਬਾਰੇ ਪੜ੍ਹੋ`, medInfo: 'ਦਵਾਈ ਦੀ ਜਾਣਕਾਰੀ',
  urgent: 'ਇਹ ਮੁੱਲ ਆਮ ਹੱਦ ਤੋਂ ਬਹੁਤ ਦੂਰ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਜਲਦੀ ਡਾਕਟਰ ਨਾਲ ਸੰਪਰਕ ਕਰੋ। ਬਹੁਤ ਬਿਮਾਰ ਮਹਿਸੂਸ ਹੋਵੇ ਤਾਂ 112 ’ਤੇ ਕਾਲ ਕਰੋ।',
  whyNoRange: 'ਤੁਹਾਡੀ ਲੈਬ ਨੇ ਇਸ ਲਈ ਕੋਈ ਹੱਦ ਨਹੀਂ ਛਾਪੀ।', whyCheck: 'ਇਹ ਗਿਣਤੀ ਸਾਫ਼ ਨਹੀਂ ਪੜ੍ਹੀ ਗਈ। ਇਸ ਨੂੰ ਆਪਣੀ ਕਾਗਜ਼ੀ ਰਿਪੋਰਟ ਨਾਲ ਮਿਲਾਓ।',
  translate: 'ਇਸ ਰਿਪੋਰਟ ਦਾ ਅਨੁਵਾਦ', words: 'ਰਿਪੋਰਟ ਦੇ ਮੈਡੀਕਲ ਸ਼ਬਦ', textRead: 'ਫ਼ਾਈਲ ਵਿੱਚੋਂ ਪੜ੍ਹਿਆ ਪਾਠ', yourDoc: 'ਤੁਹਾਡਾ ਦਸਤਾਵੇਜ਼', original: 'ਅਸਲ ਫ਼ਾਈਲ', remove: 'ਹਟਾਓ', explainIn: 'ਇਸ ਭਾਸ਼ਾ ਵਿੱਚ ਸਮਝਾਓ', dateOn: 'ਰਿਪੋਰਟ ਦੀ ਤਾਰੀਖ਼',
  loading: 'ਨਤੀਜੇ ਲੋਡ ਹੋ ਰਹੇ ਹਨ…', closing: 'ਆਪਣੀ ਕਾਗਜ਼ੀ ਰਿਪੋਰਟ ਦੀ ਹਰ ਲਾਈਨ ਨਾਲ ਮਿਲਾਓ: ਕੁਝ ਲਾਈਨਾਂ ਸ਼ਾਇਦ ਪੜ੍ਹੀਆਂ ਨਹੀਂ ਗਈਆਂ।',
  reasons: ['ਤਸਵੀਰ ਪੜ੍ਹਨ ਵਾਲੇ ਦੋਵੇਂ ਪ੍ਰੋਗਰਾਮ ਇਸ ਗਿਣਤੀ ’ਤੇ ਸਹਿਮਤ ਨਹੀਂ ਸਨ।', 'ਦੋਵੇਂ ਪ੍ਰੋਗਰਾਮ ਇਕਾਈ ਜਾਂ ਹੱਦ ’ਤੇ ਅਸਹਿਮਤ ਸਨ।', 'ਇਸ ਲਾਈਨ ਵਿੱਚ ਇੱਕ ਤੋਂ ਵੱਧ ਗਿਣਤੀਆਂ ਸਨ।', 'ਇਕਾਈ ਨਹੀਂ ਸੀ ਜਾਂ ਆਮ ਇਕਾਈ ਤੋਂ ਵੱਖਰੀ ਸੀ।', 'ਇਸ ਲਈ ਕੋਈ ਹਵਾਲਾ ਹੱਦ ਨਹੀਂ ਮਿਲੀ।', 'ਛਪੀ ਹੋਈ ਹੱਦ ਸਹੀ ਨਹੀਂ ਲੱਗੀ।', 'ਗਿਣਤੀ ਹੱਦ ਤੋਂ ਬਹੁਤ ਦੂਰ ਹੈ, ਜੋ ਦਸ਼ਮਲਵ ਬਿੰਦੂ ਗ਼ਲਤ ਪੜ੍ਹਨ ਨਾਲ ਹੋ ਸਕਦਾ ਹੈ।', 'ਇਹ ਗਿਣਤੀ ਇਸ ਜਾਂਚ ਲਈ ਭਰੋਸੇਯੋਗ ਨਹੀਂ ਲੱਗਦੀ।', 'ਇਹ ਜਾਂਚ ਰਿਪੋਰਟ ਵਿੱਚ ਦੋ ਵਾਰ ਆਈ।'],
  unclear: 'ਇਹ ਸਾਫ਼ ਨਹੀਂ ਪੜ੍ਹੀ ਗਈ।',
  tr: { tracked: 'ਟਰੈਕ ਕੀਤੀਆਂ ਜਾਂਚਾਂ', reports: 'ਰਿਪੋਰਟਾਂ', dated: 'ਤਾਰੀਖ਼ ਵਾਲੀਆਂ', outside: 'ਹੁਣ ਹੱਦ ਤੋਂ ਬਾਹਰ', points: 'ਰਿਪੋਰਟਾਂ', latest: 'ਤਾਜ਼ਾ', from: 'ਪਹਿਲੀ ਰਿਪੋਰਟ ਤੋਂ', filterOut: 'ਹੱਦ ਤੋਂ ਬਾਹਰ', filterAll: 'ਸਾਰੀਆਂ ਜਾਂਚਾਂ', why: 'ਕੋਈ ਜਾਂਚ ਇੱਥੇ ਤਾਂ ਹੀ ਦਿਸਦੀ ਹੈ ਜਦੋਂ ਵੱਖ-ਵੱਖ ਤਾਰੀਖ਼ ਦੀਆਂ ਦੋ ਰਿਪੋਰਟਾਂ ਵਿੱਚ ਉਹ ਹੋਵੇ।', title: 'ਰੁਝਾਨ', note: 'ਤੁਹਾਡੀਆਂ ਤਾਰੀਖ਼ ਵਾਲੀਆਂ ਰਿਪੋਰਟਾਂ ਵਿੱਚ ਹਰ ਜਾਂਚ।' },
}
const ALL: Record<Lang, Words> = { en, hi, pa }
export const words = (lang: Lang): Words => ALL[lang] ?? en
export const statusLabel = (lang: Lang, s: Status) => ({ low: words(lang).low, high: words(lang).high, in_range: words(lang).normal, no_range: words(lang).unable, check: words(lang).unable })[s]
