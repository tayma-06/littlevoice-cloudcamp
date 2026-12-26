import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Mic, Square } from 'lucide-react'
import { browserOnly, currentChild, request, type Lang } from './api'
import { AudioCapture, audioBase64, recordingWav } from './capture'

type Props = { lang: Lang; allowed: boolean; revision: number; onTranscript: (text: string) => void; onStart: () => void }
export function AudioInput({ lang, allowed, revision, onTranscript, onStart }: Props) {
  const capture = useRef(new AudioCapture())
  const pending = useRef<AbortController | null>(null)
  const epoch = useRef(0)
  const [recording, setRecording] = useState(false)
  const [note, setNote] = useState('')
  const t = (en: string, bn: string) => lang === 'bn' ? bn : en
  function cancel() { epoch.current++; capture.current.cancel(); pending.current?.abort(); pending.current = null }
  useEffect(() => {
    cancel(); setRecording(false); setNote('')
    const hide = () => { if (document.hidden) { cancel(); setRecording(false) } }
    document.addEventListener('visibilitychange', hide)
    return () => { cancel(); document.removeEventListener('visibilitychange', hide) }
  }, [allowed, revision, lang])
  async function start() {
    if (recording) { capture.current.stop(); return }
    if (!allowed) { setNote(t('A caregiver must enable microphone input and recording permission.', 'যত্নকারীকে মাইক্রোফোন এবং রেকর্ড করার অনুমতি চালু করতে হবে।')); return }
    if (browserOnly) { setNote(t('Local speech recognition needs the local app.', 'স্থানীয় স্পিচ শনাক্তকরণের জন্য এই ডিভাইসে অ্যাপটি চালাতে হবে।')); return }
    if (!AudioCapture.supported()) { setNote(t('Microphone unavailable. You can type or use pictures.', 'মাইক্রোফোন পাওয়া যাচ্ছে না। আপনি লিখতে বা ছবি ব্যবহার করতে পারেন।')); return }
    flushSync(onStart)
    await begin()
  }
  async function begin() {
    cancel()
    const id = epoch.current, child = currentChild()
    const controller = new AbortController(); pending.current = controller
    setRecording(true); setNote(t('Recording… Tap again to finish.', 'রেকর্ড হচ্ছে… শেষ করতে আবার ট্যাপ করুন।'))
    await capture.current.start({
      level: () => {},
      error: message => { if (id === epoch.current) { setRecording(false); setNote(/denied/i.test(message) ? t('Microphone permission denied.', 'মাইক্রোফোনের অনুমতি দেওয়া হয়নি।') : t('Microphone unavailable. Try again or type.', 'মাইক্রোফোন পাওয়া যাচ্ছে না। আবার চেষ্টা করুন বা লিখুন।')) } },
      done: async recording => {
        setRecording(false); setNote(t('Processing… The model may be loading.', 'প্রক্রিয়া হচ্ছে… মডেল লোড হতে পারে।'))
        try {
          const audio = await audioBase64(await recordingWav(recording.blob))
          if (id !== epoch.current) return
          const result = await request<{ status: string; transcript: string; error?: string }>('/speech/transcribe', { audio, mimeType: 'audio/wav', language: lang }, child, AbortSignal.any([controller.signal, AbortSignal.timeout(125000)]))
          if (id !== epoch.current || child !== currentChild()) return
          if (result.status === 'recognized') { flushSync(() => onTranscript(result.transcript)); setNote(t('Recognized. Edit your words, then find your message.', 'শব্দ চেনা গেছে। আপনার কথা ঠিক করে তারপর বার্তা খুঁজুন।')) }
          else setNote(result.status === 'no_speech' ? t('No speech detected. Try again.', 'কোনো কথা শোনা যায়নি। আবার চেষ্টা করুন।') : result.error === 'timeout' ? t('Timed out. Try again.', 'সময় শেষ হয়েছে। আবার চেষ্টা করুন।') : t('Speech service unavailable. You can type.', 'স্পিচ সেবা পাওয়া যাচ্ছে না। আপনি লিখতে পারেন।'))
        } catch (error) {
          if (id !== epoch.current) return
          setNote(error instanceof Error && error.name === 'TimeoutError' ? t('Timed out. Try again.', 'সময় শেষ হয়েছে। আবার চেষ্টা করুন।') : t('Speech service unavailable. You can type.', 'স্পিচ সেবা পাওয়া যাচ্ছে না। আপনি লিখতে পারেন।'))
        }
      }
    })
  }
  const alert = !recording && note && note !== t('Recognized. Edit your words, then find your message.', 'শব্দ চেনা গেছে। আপনার কথা ঠিক করে তারপর বার্তা খুঁজুন।') && !note.startsWith(t('Recording', 'রেকর্ড হচ্ছে')) && !note.startsWith(t('Processing', 'প্রক্রিয়া হচ্ছে'))
  return <span><button type="button" className="mic-btn" aria-label={t('Microphone', 'মাইক্রোফোন')} aria-pressed={recording} onClick={() => void start()}>{recording ? <Square/> : <Mic/>}</button>{note && <small role={alert ? 'alert' : 'status'}>{note}</small>}</span>
}
