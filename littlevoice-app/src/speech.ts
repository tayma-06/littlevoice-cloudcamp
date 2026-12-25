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

type SpeechStatus = { provider: string; status: string; locale?: string; latencyMs?: number }
let generation = 0
let cleanup: (() => void) | undefined
let currentAudio: HTMLAudioElement | undefined
let cloudAllowed = false
let currentStatus: SpeechStatus = { provider: 'device', status: 'not_tested' }
export const speechStatus = () => currentStatus
export function configureSpeech(allowCloud: boolean) {
  if (cloudAllowed !== allowCloud) stopSpeech()
  cloudAllowed = allowCloud
}
function report(value: SpeechStatus) {
  currentStatus = value
  window.dispatchEvent(new Event('littlevoice-speech-status'))
}
export function stopSpeech() {
  generation++
  cleanup?.()
  cleanup = undefined
  currentAudio?.pause()
  currentAudio = undefined
  window.speechSynthesis?.cancel()
}
export function pauseSpeech() { currentAudio ? currentAudio.pause() : window.speechSynthesis?.pause() }
export function resumeSpeech() {
  if (currentAudio) void currentAudio.play().catch(() => report({ provider: 'google', status: 'playback_failed' }))
  else window.speechSynthesis?.resume()
}

export function readAloud(text: string, lang: Lang, failed: () => void) {
  stopSpeech()
  const id = generation
  if (!text.trim()) return
  const voiceLang = /[\u0980-\u09ff]/.test(text) ? 'bn' : lang === 'bn' && /[a-z]/i.test(text) ? 'en' : lang
  let speed = 0.9
  try { speed = Math.max(0.5, Math.min(1.5, Number(localStorage.getItem('lv-speech-rate')) || 0.9)) } catch { /* default */ }
  const fallback = () => {
    if (id !== generation) return
    const audio = window.speechSynthesis
    if (!audio || !window.SpeechSynthesisUtterance) { report({ provider: 'device', status: 'unavailable' }); failed(); return }
    const speak = () => {
      if (id !== generation) return
      const tag = (value: string) => value.toLowerCase().replaceAll('_', '-')
      const desired = tag(speechLocale(voiceLang))
      const matches = audio.getVoices().filter(v => tag(v.lang).split('-')[0] === voiceLang)
      let preference = ''
      try { preference = localStorage.getItem('lv-voice-' + voiceLang) || '' } catch { /* default */ }
      const voice = matches.find(v => v.voiceURI === preference) ||
        matches.find(v => v.localService && tag(v.lang) === desired) ||
        matches.find(v => tag(v.lang) === desired) || matches.find(v => v.localService) || matches[0]
      if (!voice) { report({ provider: 'device', status: 'unavailable', locale: desired }); failed(); return }
      const sentence = new SpeechSynthesisUtterance(text)
      sentence.voice = voice
      sentence.lang = voice.lang
      sentence.rate = speed
      sentence.onstart = () => { if (id === generation) report({ provider: 'device', status: cloudAllowed ? 'fallback_active' : 'playing', locale: voice.lang }) }
      sentence.onend = () => { if (id === generation) report({ provider: 'device', status: 'completed', locale: voice.lang }) }
      sentence.onerror = e => {
        if (id === generation && !['interrupted', 'canceled'].includes(e.error)) {
          report({ provider: 'device', status: 'playback_failed', locale: voice.lang }); failed()
        }
      }
      try { audio.speak(sentence) } catch { failed() }
    }
    if (audio.getVoices().length) { speak(); return }
    let timer: ReturnType<typeof setTimeout>
    const finish = () => { cleanup?.(); cleanup = undefined; speak() }
    cleanup = () => { clearTimeout(timer); audio.removeEventListener?.('voiceschanged', finish) }
    timer = setTimeout(finish, 1000)
    audio.addEventListener?.('voiceschanged', finish)
  }
  if (!cloudAllowed) { fallback(); return }
  report({ provider: 'google', status: 'loading' })
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 14000)
  cleanup = () => { clearTimeout(timeout); controller.abort() }
  void fetch('/api/speech/synthesize', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal,
    body: JSON.stringify({ text, language: voiceLang, rate: speed }),
  }).then(async response => {
    if (!response.ok) throw new Error('Speech unavailable')
    const data = await response.json()
    if (id !== generation) return
    if (data.status !== 'ready' || typeof data.audio !== 'string' || data.audio.length > 4 * 1024 * 1024) throw new Error('Speech unavailable')
    cleanup?.()
    const bytes = Uint8Array.from(atob(data.audio), ch => ch.charCodeAt(0))
    const url = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }))
    const audio = new Audio(url)
    currentAudio = audio
    cleanup = () => { audio.pause(); audio.removeAttribute('src'); URL.revokeObjectURL(url) }
    audio.onended = () => { if (id === generation) { report({ provider: 'google', status: 'completed', locale: data.locale, latencyMs: data.latencyMs }); cleanup?.(); cleanup = undefined; currentAudio = undefined } }
    audio.onerror = () => { if (id === generation) { cleanup?.(); cleanup = undefined; fallback() } }
    await audio.play()
    if (id === generation) report({ provider: 'google', status: 'playing', locale: data.locale, latencyMs: data.latencyMs })
  }).catch(() => {
    if (id !== generation) return
    cleanup?.(); cleanup = undefined; currentAudio = undefined
    fallback()
  })
}
