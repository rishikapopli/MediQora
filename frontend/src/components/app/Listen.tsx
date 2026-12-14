/* Reads text aloud. Speech is separate from translation: it only reads what is on screen. */
import { Square, Volume2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { apiAudio, LANGS, type AiStatus, type Lang } from '../../api'

const voiceFor = (lang: Lang) => window.speechSynthesis?.getVoices().find((v) => v.lang.replace('_', '-').startsWith(lang === 'en' ? 'en' : `${lang}-`))

export function Listen({ text, lang, ai }: { text: string; lang: Lang; ai?: AiStatus }) {
  const [state, setState] = useState<'idle' | 'loading' | 'playing'>('idle')
  const [error, setError] = useState('')
  const audio = useRef<HTMLAudioElement>(null)
  const run = useRef(0)

  const stop = () => {
    run.current++
    audio.current?.pause()
    window.speechSynthesis?.cancel()
    setState('idle')
  }
  useEffect(() => stop, [text])

  const play = async () => {
    setError('')
    const mine = ++run.current
    if (ai?.voice) {
      setState('loading')
      try {
        const url = URL.createObjectURL(await apiAudio(text.slice(0, 3000)))
        if (mine !== run.current) return URL.revokeObjectURL(url)
        const player = new Audio(url)
        audio.current = player
        player.onended = () => (URL.revokeObjectURL(url), setState('idle'))
        await player.play()
        setState('playing')
      } catch (problem) {
        setError((problem as Error).message)
        setState('idle')
      }
      return
    }
    const voice = voiceFor(lang)
    if (!voice) return setError(`This computer has no ${LANGS.find((l) => l.id === lang)!.label} voice. Add a Gemini key to the backend to hear it.`)
    window.speechSynthesis.cancel()
    const words = new SpeechSynthesisUtterance(text)
    words.voice = voice
    words.lang = voice.lang
    words.onend = () => setState('idle')
    words.onerror = () => setState('idle')
    setState('playing')
    window.speechSynthesis.speak(words)
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button type="button" disabled={state === 'loading'} onClick={state === 'playing' ? stop : () => void play()} title={ai?.voice ? 'Sends this text to the AI service to make the audio' : 'Uses the voice on this computer'} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-plum px-4 text-sm font-semibold hover:bg-oat disabled:opacity-60">
        {state === 'playing' ? <Square size={14} aria-hidden /> : <Volume2 size={16} aria-hidden />}
        {state === 'playing' ? 'Stop' : state === 'loading' ? 'Making audio…' : 'Listen'}
      </button>
      <span role="status" className="text-xs font-semibold text-emph">{error}</span>
    </span>
  )
}
