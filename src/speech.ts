import type { Lang } from './api'

type SpeechEngine = {
  lang: string
  start(): void
  stop(): void
  abort(): void
  onresult: (e: { results: { 0: { 0: { transcript: string } } } }) => void
  onerror: () => void
  onend: () => void
}
type EngineClass = new () => SpeechEngine
const browser = window as Window & { SpeechRecognition?: EngineClass; webkitSpeechRecognition?: EngineClass }
export const Recognition = browser.SpeechRecognition || browser.webkitSpeechRecognition
export type { SpeechEngine }

export const speechLocale = (lang: Lang) => (lang === 'bn' ? 'bn-BD' : 'en-US')
export function stopSpeech() {
  window.speechSynthesis?.cancel()
}

export function readAloud(text: string, lang: Lang, failed: () => void) {
  const audio = window.speechSynthesis
  if (!audio || !window.SpeechSynthesisUtterance) return failed()
  stopSpeech()
  const voiceLang = /[\u0980-\u09ff]/.test(text) ? 'bn' : lang === 'bn' && /[a-z]/i.test(text) ? 'en' : lang
  const sentence = new SpeechSynthesisUtterance(text)
  sentence.lang = speechLocale(voiceLang)
  sentence.rate = 0.9
  const voices = audio.getVoices()
  const local = voices.filter((v) => v.localService && v.lang.toLowerCase().startsWith(voiceLang))
  const voice = local.find((v) => v.lang === sentence.lang) || local[0]
  if (voices.length && !voice) return failed()
  if (voice) sentence.voice = voice
  sentence.onerror = (e) => {
    if (!['interrupted', 'canceled'].includes(e.error)) failed()
  }
  try {
    audio.speak(sentence)
  } catch {
    failed()
  }
}
