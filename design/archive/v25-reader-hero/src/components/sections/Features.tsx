/* What else is in the app. One large story and a ruled list, not a wall of equal cards. */
import { ArrowUpRight } from 'lucide-react'

const WORDS = [['Lymphocytes', 'लिम्फोसाइट्स'], ['Ferritin', 'फेरिटिन'], ['HbA1c', 'एचबीए1सी']]
const LIST = [
  ['Medicines', 'Read what a medicine’s official US label says. Type the composition from your strip; brand names are not recognised yet.'],
  ['Two medicines together', 'See whether one label warns about the other, with the words quoted.'],
  ['Trends', 'The same test across your dated reports, in order.'],
  ['Research', 'Published studies and registered trials, with India selected first.'],
] as const

export function Features() {
  return (
    <section id="features" className="bg-lilac py-16 lg:py-24">
      <div className="wrap grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
        <div>
          <p className="eyebrow !text-accent">The glossary</p>
          <h2 className="mt-4 text-[clamp(2.8rem,5.4vw,4.8rem)] leading-[0.98] tracking-[-0.02em]">Those words on the report, <em className="text-emph">explained.</em></h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-soft">Search a term the way it is printed, or the way you would say it: sugar, BP, khoon ki kami. Meanings come in English, Hindi and Punjabi.</p>
          <ul className="mt-9 max-w-md">
            {WORDS.map(([en, hi], i) => (
              <li key={en} style={{ marginLeft: `${i * 2}rem` }} className="mb-3 flex items-baseline justify-between gap-4 rounded-full bg-card px-6 py-3 shadow-lift">
                <span className="font-serif text-3xl">{en}</span>
                <span lang="hi" className="text-soft">{hi}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="self-end">
          <ul>
            {LIST.map(([name, text]) => (
              <li key={name} className="border-t border-plum/25 last:border-b">
                <a href="#/start" className="group flex items-start gap-4 py-6">
                  <span className="flex-1">
                    <span className="block font-serif text-4xl leading-tight transition-colors group-hover:text-emph">{name}</span>
                    <span className="mt-1 block text-soft">{text}</span>
                  </span>
                  <ArrowUpRight aria-hidden className="mt-2 shrink-0 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-soft">These open after you make an account.</p>
        </div>
      </div>
    </section>
  )
}
