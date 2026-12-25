import { useEffect, useRef, useState } from 'react'
import type { Lang } from './api'
import { AudioCapture, audioBase64, recordingWav, type Recording } from './capture'
import { Recognition, speechLocale, type SpeechEngine, stopSpeech } from './speech'

type Result = { transcript: string; provider: string; status: string; confidence: number | null; language: string | null; latencyMs?: number }
export function AudioInput({ lang, enabled, cloud, active, onTranscript }: { lang: Lang; enabled: boolean; cloud: boolean; active: boolean; onTranscript: (text: string) => void }) {
  const t = (en: string, bn: string) => lang === 'bn' ? bn : en
  const capture = useRef(new AudioCapture())
  const ticket = useRef(0)
  const ear = useRef<SpeechEngine | null>(null)
  const dictationTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const abort = useRef<AbortController | null>(null)
  const [phase, setPhase] = useState('idle')
  const [clip, setClip] = useState<Recording>()
  const [url, setUrl] = useState('')
  const [level, setLevel] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [error, setError] = useState('')
  const [result, setResult] = useState<Result>()
  const preview = useRef<HTMLAudioElement>(null)
  function cancel() {
    ticket.current++
    const engine = ear.current
    ear.current = null
    engine?.abort()
    clearTimeout(dictationTimer.current)
    abort.current?.abort()
    capture.current.cancel()
    preview.current?.pause()
    setClip(undefined); setResult(undefined); setPhase('idle'); setLevel(0)
  }
  useEffect(() => {
    if (!clip) { setUrl(''); return }
    const value = URL.createObjectURL(clip.blob)
    setUrl(value)
    return () => URL.revokeObjectURL(value)
  }, [clip])
  useEffect(() => { if (!active || !enabled) cancel() }, [active, enabled])
  useEffect(() => () => { ticket.current++; capture.current.cancel(); abort.current?.abort(); ear.current?.abort(); clearTimeout(dictationTimer.current) }, [])
  async function start() {
    if (!enabled) { setError(t('A caregiver can enable the microphone. You can type or use pictures.', 'অভিভাবক মাইক্রোফোন চালু করতে পারেন। তুমি লিখতে বা ছবি ব্যবহার করতে পারো।')); return }
    cancel(); stopSpeech(); setError(''); setSeconds(0); setPhase('permission')
    await capture.current.start({
      level: (value, elapsed) => { setPhase('recording'); setLevel(value); setSeconds(elapsed) },
      done: value => { setClip(value); setPhase('preview') },
      error: message => { setError(lang === 'bn' ? 'মাইক্রোফোন কাজ করেনি। আবার চেষ্টা করো অথবা ছবি ব্যবহার করো।' : message); setPhase('idle') },
    })
  }
  function dictate() {
    if (!enabled || !Recognition) return
    cancel(); stopSpeech(); setError('')
    const id = ticket.current
    const engine = new Recognition()
    ear.current = engine
    engine.lang = speechLocale(lang)
    engine.onresult = e => {
      if (id !== ticket.current) return
      const transcript = e.results[0][0].transcript.slice(0, 100)
      setResult({ transcript, provider: 'browser', status: 'recognized', confidence: null, language: lang })
      setPhase('transcript')
    }
    engine.onerror = () => { if (id === ticket.current) setError(t('Dictation failed. Type or use pictures.', 'ডিকটেশন কাজ করেনি। লিখে অথবা ছবি ব্যবহার করো।')) }
    engine.onend = () => { if (id === ticket.current) { ear.current = null; clearTimeout(dictationTimer.current); setPhase(previous => previous === 'dictating' ? 'idle' : previous) } }
    try { engine.start(); setPhase('dictating'); dictationTimer.current = setTimeout(() => engine.stop(), 30000) }
    catch { engine.onerror(); engine.onend() }
  }
  async function send() {
    if (!clip) return
    const id = ++ticket.current
    preview.current?.pause()
    setPhase('sending'); setError('')
    const controller = new AbortController()
    abort.current = controller
    const timeout = setTimeout(() => controller.abort(), 120000)
    try {
      const wav = await recordingWav(clip.blob)
      if (id !== ticket.current) return
      const response = await fetch('/api/speech/transcribe', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal,
        body: JSON.stringify({ audio: await audioBase64(wav), mimeType: 'audio/wav', language: lang }),
      })
      const data: Result & { error?: string } = await response.json().catch(() => ({ status: 'error', provider: 'unknown', transcript: '', confidence: null, language: null }))
      if (!response.ok) throw new Error(data?.error || 'Transcription unavailable')
      if (id !== ticket.current) return
      if (data.status !== 'recognized' || !data.transcript) throw new Error('No transcript')
      setResult(data); setPhase('transcript')
    } catch (e) {
      if (id === ticket.current) { setPhase('preview'); setError(e instanceof Error && e.message ? e.message : t('No reliable transcript was returned. Try again, type, or use pictures.', 'নির্ভরযোগ্য লেখা পাওয়া যায়নি। আবার চেষ্টা করো, লিখে অথবা ছবি ব্যবহার করো।')) }
    } finally { clearTimeout(timeout) }
  }
  return <section className="audio-input" aria-label={t('Record a message', 'একটা বার্তা রেকর্ড করো')}>
    <button type="button" className="secondary" aria-label={t('Microphone', 'মাইক্রোফোন')} onClick={() => void start()} disabled={['permission', 'recording', 'sending', 'dictating'].includes(phase)}>{t('Record', 'রেকর্ড করো')}</button>
    {['permission', 'recording', 'sending', 'dictating'].includes(phase) && <button type="button" className="secondary" onClick={cancel}>{t('Cancel', 'বাতিল')}</button>}
    {phase === 'recording' && <>
      <span role="status">
        {t('Recording', 'রেকর্ড হচ্ছে')} • {Math.floor(seconds).toLocaleString(lang)} {t('/ 30 s', '/ ৩০ সেকেন্ড')}
      </span>
      <meter min={0} max={0.2} value={level} aria-label={t('Microphone level', 'মাইক্রোফোনের শব্দ মাত্রা')} />
      <button type="button" className="primary" onClick={() => capture.current.stop()}>{t('Stop recording', 'রেকর্ডিং থামাও')}</button>
    </>}
    {Recognition && enabled && phase === 'idle' && <details><summary>{t('Browser dictation option', 'ব্রাউজারের লেখা বলার বিকল্প')}</summary>
      <p>{t('Your browser may send audio to its speech service. This is general dictation, not personalized speech recognition.', 'তোমার ব্রাউজার স্পিচ সেবায় অডিও পাঠাতে পারে। এটা লেখা বলা, ব্যক্তিগত স্পিচ রিকগনিশন নয়।')}</p>
      <button type="button" className="secondary" onClick={dictate}>{t('Use browser dictation', 'ব্রাউজারের লেখা বলা ব্যবহার করো')}</button></details>}
    {phase === 'dictating' && <p role="status">{t('Listening…', 'শুনছি…')}</p>}
    {clip && <>
      <audio ref={preview} src={url || undefined} controls preload="metadata" onPlay={stopSpeech} />
      <p>{t('Recording stays on this device until you send it for transcription. It is discarded when you leave.', 'লেখায় পাঠানোর আগে রেকর্ডিং এই ডিভাইসেই থাকে। পাতা ছাড়লে মুছে যায়।')}</p>
      {clip.peak < 0.008 && <p role="status">{t('The recording is quiet. You can listen and retry.', 'রেকর্ডিংয়ের শব্দ কম। শুনে আবার চেষ্টা করতে পারো।')}</p>}
      {!cloud && <p role="status">{t('Local speech transcription can work with microphone permission. Cloud consent is only needed for cloud speech services.', 'মাইক্রোফোন অনুমতি থাকলে লোকাল স্পিচ-টু-টেক্সট কাজ করতে পারে। ক্লাউড স্পিচ সেবার জন্যই শুধু ক্লাউড সম্মতি লাগে।')}</p>}
      {phase !== 'transcript' && <button type="button" className="primary" disabled={phase === 'sending'} onClick={() => void send()}>{phase === 'sending' ? t('Transcribing…', 'লেখা হচ্ছে…') : t('Send for transcription', 'লেখার জন্য পাঠাও')}</button>}
      <button type="button" className="secondary" onClick={cancel}>{t('Discard recording', 'রেকর্ডিং মুছো')}</button>
    </>}
    {result && <div><p>{t('Check the transcript before using it:', 'ব্যবহারের আগে লেখাটি দেখো:')}</p><blockquote>{result.transcript}</blockquote>
      <button type="button" className="primary" onClick={() => { onTranscript(result.transcript); cancel() }}>{t('Use this text', 'এই লেখা ব্যবহার করো')}</button></div>}
    {error && <p role="alert">{error}</p>}
  </section>
}
