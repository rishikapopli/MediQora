import { useState, type FormEvent } from 'react'
import { api, ApiError, type Me } from '../../api'
import type { Pose } from '../character/Guide'
import type { PanelId } from '../sections/Panels'
import { Code } from './Code'
import { digits, Field, Heading, isEmail, isMobile, Submit, useWays, type Way } from './fields'
import { Shell } from './Shell'

const LANGUAGES = [['English', 'Plain words', 'en'], ['हिन्दी', 'आसान शब्द', 'hi'], ['ਪੰਜਾਬੀ', 'ਸੌਖੇ ਸ਼ਬਦ', 'pa']] as const
const GUIDE: [string, Pose][] = [['Let’s begin with you.', 'listen'], ['A quick check that it is you.', 'note'], ['Which words feel like home?', 'show'], ['Two things to agree on.', 'explain'], ['You are all set.', 'listen']]

export function Start({ onOpen, onSignedIn }: { onOpen: (p: PanelId) => void; onSignedIn: (me: Me) => void }) {
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [email, setEmail] = useState('')
  const ways = useWays()
  const way: Way = ways.includes('email') ? 'email' : 'phone'  // email is how a new account is verified when it is offered
  const who = way === 'email' ? { email: email.trim() } : { phone: mobile }
  const record = way === 'email' ? { mobile } : {}
  const [language, setLanguage] = useState(0)
  const [agreed, setAgreed] = useState([false, false])
  const [code, setCode] = useState('')
  const [account, setAccount] = useState<Me>()
  const [errors, setErrors] = useState<{ name?: string; email?: string; mobile?: string; agree?: string }>({})

  const aboutYou = async (e: FormEvent) => {
    e.preventDefault()
    const next = { name: name.trim() ? undefined : 'Tell us what to call you.', email: way === 'email' && !isEmail(email) ? 'Enter a valid email address.' : undefined, mobile: isMobile(mobile) ? undefined : 'Enter a ten-digit Indian mobile number.' }
    setErrors(next)
    if (next.name || next.email || next.mobile) return
    try {
      await api('/auth/code', 'POST', who)
      setStep(1)
    } catch (problem) {
      setErrors({ [way === 'email' ? 'email' : 'mobile']: (problem as Error).message })
    }
  }
  // Without consent the server answers 409 for a new number: the code is right, so carry on.
  const checkCode = async (entered: string) => {
    try {
      onSignedIn(await api<Me>('/auth/verify', 'POST', { ...who, code: entered }))
    } catch (problem) {
      if (!(problem instanceof ApiError && problem.status === 409)) throw problem
      setCode(entered)
      setStep(2)
    }
  }
  const agree = async (e: FormEvent) => {
    e.preventDefault()
    if (!agreed.every(Boolean)) return setErrors({ agree: 'Please tick both to continue.' })
    try {
      setAccount(await api<Me>('/auth/verify', 'POST', { ...who, ...record, code, name, lang: LANGUAGES[language][2], consent: true }))
      setStep(4)
    } catch (problem) {
      setErrors({ agree: `${(problem as Error).message} Go back to the start to get a new code.` })
    }
  }
  const link = (id: PanelId, text: string) => <button type="button" onClick={() => onOpen(id)} className="font-semibold underline underline-offset-4">{text}</button>

  return (
    <Shell says={GUIDE[step][0]} pose={GUIDE[step][1]}>
      {step < 4 && (
        <div className="mb-8" role="img" aria-label={`Step ${step + 1} of 4`}>
          <div className="flex gap-2">{[0, 1, 2, 3].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-coral-deep' : 'bg-rule'}`} />)}</div>
        </div>
      )}

      {step === 0 && (
        <form noValidate onSubmit={aboutYou} className="space-y-5">
          <Heading title="Get started">This account is just for you, and your own reports.</Heading>
          <Field label="Your first name" autoComplete="given-name" value={name} error={errors.name} onChange={(e) => (setName(e.target.value), setErrors({ ...errors, name: undefined }))} />
          {way === 'email' && <Field label="Email address" type="email" inputMode="email" autoComplete="email" value={email} error={errors.email} onChange={(e) => (setEmail(e.target.value), setErrors({ ...errors, email: undefined }))} />}
          <Field label='Mobile number' prefix="+91" type="tel" inputMode="numeric" autoComplete="tel-national" value={mobile} error={errors.mobile} onChange={(e) => (setMobile(digits(e.target.value, 10)), setErrors({ ...errors, mobile: undefined }))} />
          <Submit>Continue</Submit>
          <p className="text-center text-sm text-soft">Been here before? <a href="#/login" className="font-semibold underline underline-offset-4">Log in</a></p>
        </form>
      )}

      {step === 1 && <Code mobile={mobile} email={email.trim()} way={way} onBack={() => setStep(0)} onDone={checkCode} />}

      {step === 2 && (
        <form onSubmit={(e) => (e.preventDefault(), setStep(3))} className="space-y-5">
          <Heading title="Choose your language">For explanations. You will be able to change it later.</Heading>
          <fieldset className="space-y-3">
            <legend className="sr-only">Language</legend>
            {LANGUAGES.map(([label, sample, code], i) => (
              <label key={code} className="flex min-h-16 cursor-pointer items-center gap-4 rounded-2xl border border-rule bg-card px-5 has-checked:border-plum has-checked:bg-blush">
                <input type="radio" name="language" checked={language === i} onChange={() => setLanguage(i)} className="h-5 w-5 accent-plum" />
                <span lang={code} className="font-serif text-3xl">{label}</span>
                <span lang={code} className="ml-auto text-sm text-soft">{sample}</span>
              </label>
            ))}
          </fieldset>
          <Submit>Continue</Submit>
        </form>
      )}

      {step === 3 && (
        <form noValidate onSubmit={agree} className="space-y-5">
          <Heading title="Before you begin">So there are no surprises.</Heading>
          {['I am 18 or older, and I will only add my own reports.', 'I understand MediQora explains reports. It does not diagnose, prescribe or replace my doctor.'].map((text, i) => (
            <label key={text} className="flex cursor-pointer items-start gap-4 rounded-2xl border border-rule bg-card p-5 has-checked:border-plum">
              <input type="checkbox" checked={agreed[i]} onChange={() => (setAgreed(agreed.map((v, j) => (j === i ? !v : v))), setErrors({}))} className="mt-0.5 h-5 w-5 shrink-0 accent-plum" />
              <span>{text}</span>
            </label>
          ))}
          {errors.agree && <p role="alert" className="text-sm font-semibold text-emph">{errors.agree}</p>}
          <p className="text-sm text-soft">Read the {link('privacy', 'privacy note')}, {link('terms', 'terms')} and {link('medical', 'medical disclaimer')}.</p>
          <Submit>Finish</Submit>
        </form>
      )}

      {step === 4 && (
        <div>
          <Heading title={`Hello, ${name.trim()}.`}>Your account is ready. Add a report to see what it says.</Heading>
          <dl className="mb-8">
            {[[way === 'email' ? 'Email' : 'Mobile', way === 'email' ? email.trim() : `+91 ${mobile}`], ['Explanations in', LANGUAGES[language][0]]].map(([k, v]) => (
              <div key={k} className="flex justify-between border-t border-rule py-3 last:border-b">
                <dt className="text-muted">{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <button type="button" onClick={() => account && onSignedIn(account)} className="inline-flex min-h-14 items-center rounded-full bg-plum px-8 font-semibold text-porcelain hover:bg-plum-soft">Open the dashboard</button>
        </div>
      )}
    </Shell>
  )
}
