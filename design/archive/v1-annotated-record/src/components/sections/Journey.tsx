import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, FileText, ShieldCheck, Upload } from 'lucide-react'
import { useEffect, useState } from 'react'
import { latest, result } from '../../data/sample'
import { Sparkline } from '../product/Sparkline'
import { Button } from '../ui/Button'
import { SectionHeading } from '../ui/SectionHeading'

const STEPS = [
  { title: 'Add a report', text: 'A PDF from your lab, or a JPG or PNG of the paper copy.' },
  { title: 'Check what was read', text: 'Doubtful values are marked. You have the last word.' },
  { title: 'See it in context', text: 'Plain explanations and how it compares with before.' },
  { title: 'Take it with you', text: 'A one-page brief with your questions.' },
]
const PHASES = ['Reading the page', 'Hiding personal details', 'Finding test results', 'Ready to check']

export function Journey() {
  const [step, setStep] = useState(0)
  const [phase, setPhase] = useState(-1)
  const [hba1c, setHba1c] = useState('46')
  const [confirmed, setConfirmed] = useState(false)
  const fixed = hba1c.trim() === '5.6'

  useEffect(() => {
    if (phase < 0 || phase >= PHASES.length - 1) return
    const t = setTimeout(() => setPhase(phase + 1), 800)
    return () => clearTimeout(t)
  }, [phase])

  const restart = () => {
    setStep(0)
    setPhase(-1)
    setHba1c('46')
    setConfirmed(false)
  }

  return (
    <section id="how" className="bg-bone py-24 lg:py-32">
      <div className="wrap">
        <SectionHeading label="How it works · try it" title={<>Four steps, and you stay in <em>charge</em> of each one.</>}>
          A walkthrough with a fictional report. Nothing is uploaded and nothing leaves your browser.
        </SectionHeading>
        <div className="mt-14 grid gap-8 lg:grid-cols-[22rem_1fr]">
          <ol className="relative">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => setStep(i)} className={`flex w-full gap-4 rounded-xl p-4 text-left transition-colors ${i === step ? 'bg-sheet shadow-sheet' : 'hover:bg-sheet/60'}`}>
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border font-mono text-xs ${i === step ? 'border-ink bg-ink text-sheet' : 'border-ink/30'}`}>{i + 1}</span>
                  <span>
                    <span className="block font-serif text-xl">{s.title}</span>
                    <span className={`text-sm text-ink-soft ${i === step ? 'block' : 'hidden lg:block'}`}>{s.text}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <div className="min-h-[26rem] rounded-2xl border border-rule bg-sheet p-5 sm:p-8">
            <AnimatePresence mode="wait">
              <motion.div key={step} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
                {step === 0 && (
                  <div className="grid min-h-80 place-items-center rounded-xl border-2 border-dashed border-sage p-6 text-center">
                    {phase < 0 ? (
                      <div>
                        <Upload className="mx-auto text-teal" size={30} />
                        <p className="mt-4 font-serif text-2xl">Add a lab report</p>
                        <p className="mt-1 text-sm text-moss">This preview uses a sample file.</p>
                        <Button className="mt-5" onClick={() => setPhase(0)}>Use the sample report</Button>
                      </div>
                    ) : (
                      <div className="w-full max-w-sm text-left">
                        <p className="flex items-center gap-3 font-mono text-sm"><FileText size={18} /> citycare_nov2026.pdf</p>
                        <ul className="mt-5 space-y-3 text-sm" aria-live="polite">
                          {PHASES.map((p, i) => (
                            <li key={p} className={`flex items-center gap-3 ${i > phase ? 'opacity-35' : ''}`}>
                              <span className={`grid h-5 w-5 place-items-center rounded-full ${i < phase || phase === PHASES.length - 1 ? 'bg-ink text-sheet' : 'border border-ink'}`}>
                                {(i < phase || phase === PHASES.length - 1) && <Check size={12} />}
                              </span>
                              {p}
                            </li>
                          ))}
                        </ul>
                        {phase === PHASES.length - 1 && <Button className="mt-6" onClick={() => setStep(1)}>Check the values <ArrowRight size={16} /></Button>}
                      </div>
                    )}
                  </div>
                )}

                {step === 1 && (
                  <div>
                    <p className="eyebrow mb-4">Compare with the page before saving</p>
                    <div className="grid gap-5 md:grid-cols-2">
                      <div className="rounded-lg bg-bone/60 p-4 font-mono text-xs leading-8" aria-label="Snippet of the original page">
                        <p>TSH ........ 6.80 µIU/mL</p>
                        <p className="rounded bg-mark px-1">HbA1c ...... 5.6 %  [4.0-5.6]</p>
                        <p>LDL-C ...... 104 mg/dL</p>
                      </div>
                      <div className="space-y-3">
                        <p className="flex justify-between border-b border-rule pb-2 text-sm"><span>TSH</span><span className="font-mono">6.8 µIU/mL</span></p>
                        <label className={`block rounded-lg border p-3 ${fixed ? 'border-teal' : 'border-ochre bg-ochre-wash'}`}>
                          <span className="flex items-center justify-between gap-3 text-sm">
                            HbA1c
                            <span className="flex items-center gap-2">
                              <input value={hba1c} inputMode="decimal" maxLength={5} onChange={(e) => { setHba1c(e.target.value); setConfirmed(false) }} className="min-h-10 w-20 rounded-md border border-rule bg-sheet px-2 text-right font-mono" />
                              <span className="font-mono">%</span>
                            </span>
                          </span>
                          <span className={`mt-2 block text-xs ${fixed ? 'text-teal' : 'text-ochre'}`}>{fixed ? 'Matches the page.' : 'This is not a believable HbA1c. The decimal point may be lost. Look at the page and correct it.'}</span>
                        </label>
                        <p className="flex justify-between border-b border-rule pb-2 text-sm"><span>LDL cholesterol</span><span className="font-mono">104 mg/dL</span></p>
                      </div>
                    </div>
                    <Button className="mt-6" disabled={!fixed} onClick={() => { setConfirmed(true); setStep(2) }}>
                      {fixed ? 'Confirm and save' : 'Fix HbA1c to continue'}
                    </Button>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <p className="eyebrow mb-2">{confirmed ? 'Saved to your record' : 'Example of a saved report'}</p>
                    <ul className="divide-y divide-rule">
                      {['tsh', 'hba1c', 'vitd'].map(result).map((r) => (
                        <li key={r.id} className="grid items-center gap-3 py-4 sm:grid-cols-[1fr_8rem]">
                          <div>
                            <p className="font-serif text-xl">{r.name} <span className="tnum font-mono text-sm">{latest(r)} {r.unit}</span></p>
                            <p className="text-sm text-ink-soft">{r.plain}</p>
                          </div>
                          <Sparkline r={r} />
                        </li>
                      ))}
                    </ul>
                    <Button className="mt-4" onClick={() => setStep(3)}>Prepare for a visit <ArrowRight size={16} /></Button>
                  </div>
                )}

                {step === 3 && (
                  <div className="grid min-h-80 place-items-center text-center">
                    <div className="max-w-sm">
                      <ShieldCheck className="mx-auto text-teal" size={30} />
                      <p className="mt-4 font-serif text-3xl leading-tight">Your brief is ready, and it is yours.</p>
                      <p className="mt-3 text-ink-soft">Share it, print it, or keep it to yourself.</p>
                      <div className="mt-6 flex flex-wrap justify-center gap-3">
                        <a href="#prepare" className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm font-medium text-sheet hover:bg-teal">Build a brief</a>
                        <Button tone="line" onClick={restart}>Start again</Button>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
