const QUESTIONS = [
  ['Does MediQora diagnose me?', 'No. It explains and organises what your papers say. It does not diagnose, prescribe or change a dose. A doctor does that.'],
  ['What can I upload?', 'A PDF, PNG or JPEG of a blood report, prescription or doctor’s note. Printed pages work; handwriting is not supported.'],
  ['Which languages can I read in?', 'English, Hindi and Punjabi. Report photos themselves are read in English only. The Hindi and Punjabi wording has not yet been checked by a fluent reviewer.'],
  ['Is my report sent anywhere?', 'Reading the file happens on the computer running MediQora. Text goes to an AI service only if you ask for an explanation or translation, or tick the box to analyse on upload. Searching the glossary, medicines or research sends your search words to public medical databases.'],
  ['Can I delete my data?', 'Yes. Delete a single document, or your whole account with every document, from inside the app.'],
  ['Can I search Indian medicine brands?', 'Not yet. Type the ingredients printed on the strip, for example “Paracetamol IP 650 mg”.'],
] as const

export function Faq() {
  return (
    <section id="faq" className="bg-porcelain py-16 lg:py-24">
      <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.4fr]">
        <h2 className="text-[clamp(2.8rem,5.4vw,4.8rem)] leading-[0.98] tracking-[-0.02em]">Fair <em className="text-emph">questions.</em></h2>
        <div>
          {QUESTIONS.map(([q, a]) => (
            <details key={q} name="faq" className="group border-t border-plum/25 last:border-b">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-serif text-2xl sm:text-3xl [&::-webkit-details-marker]:hidden">
                {q}
                <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-plum/30 font-sans text-xl transition-[rotate,background-color] duration-300 group-open:rotate-45 group-open:bg-coral">+</span>
              </summary>
              <p className="max-w-2xl pb-6 text-lg leading-relaxed text-soft">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
