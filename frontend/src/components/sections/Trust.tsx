import { Blob } from '../ui/Art'
import { Reveal } from '../ui/Reveal'

export function Trust() {
  return (
    <section id="about" className="py-24 lg:py-36">
      <div className="wrap">
        <Reveal>
          <h2 className="display max-w-4xl">Built around people. <em className="text-accent">Powered by intelligence.</em></h2>
        </Reveal>
        <div className="mt-16 grid gap-4 lg:grid-cols-12">
          <Reveal className="relative overflow-hidden bg-plum p-8 text-porcelain lg:col-span-7 lg:p-12">
            <Blob className="absolute -right-24 -bottom-32 h-80 w-80 text-plum-soft" />
            <h3 className="relative text-5xl">Patient-first</h3>
            <p className="relative mt-4 max-w-md text-lg text-lavender">Clear, accessible explanations. What a word means and what changed, in language you would use yourself, with the original always beside it.</p>
          </Reveal>
          <Reveal delay={0.1} className="bg-lilac p-8 lg:col-span-5 lg:p-12">
            <h3 className="text-4xl">AI-powered</h3>
            <p className="mt-4 text-soft">AI to organise complex information and put it in plain words. The comparisons are ordinary arithmetic, and you confirm what was read before it counts.</p>
          </Reveal>
          <Reveal className="bg-blush p-8 lg:col-span-5 lg:p-12">
            <h3 className="text-4xl">Privacy-conscious</h3>
            <p className="mt-4 text-espresso">Medical information deserves careful handling. We are designing MediQora to keep names, numbers and IDs away from outside AI models. This preview collects nothing.</p>
          </Reveal>
          <Reveal delay={0.1} className="border border-plum p-8 lg:col-span-7 lg:p-12">
            <h3 className="text-4xl">Accessible</h3>
            <p className="mt-4 max-w-lg text-soft">For patients, caregivers, and curious minds. Planned in English, Hindi and Punjabi, readable aloud, usable by keyboard, and calm on a small screen.</p>
          </Reveal>
        </div>
        <Reveal className="mt-16 grid gap-6 border-t border-plum pt-8 lg:grid-cols-[1fr_2fr]">
          <p className="eyebrow">About MediQora</p>
          <p className="max-w-3xl font-serif text-3xl leading-snug">An early-stage personal health intelligence platform, designed first for people in India who keep receiving reports and have nowhere sensible to put them. It explains and organises. It does not diagnose or prescribe.</p>
        </Reveal>
      </div>
    </section>
  )
}
