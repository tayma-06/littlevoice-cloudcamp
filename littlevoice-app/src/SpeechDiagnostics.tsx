import { useEffect, useState } from 'react'
import { isBrowserMode, request, type Lang } from './api'
import { AudioCapture } from './capture'
import { readAloud, speechStatus, stopSpeech } from './speech'

type Capabilities = Record<'stt' | 'tts' | 'llm', { provider: string; configured: boolean; tested: boolean; locales?: string[]; local?: boolean; onlineFree?: boolean }>
type AiStatus = { speech: Capabilities; localAi?: { ok?: boolean; error?: string }; noPaidApis?: boolean }
export function SpeechDiagnostics({ lang }: { lang: Lang }) {
  const t = (en: string, bn: string) => lang === 'bn' ? bn : en
  const [capabilities, setCapabilities] = useState<Capabilities>()
  const [aiStatus, setAiStatus] = useState<AiStatus>()
  const [error, setError] = useState('')
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [status, setStatus] = useState(speechStatus())
  useEffect(() => {
    let live = true
    void request<AiStatus>('/ai/status').then(value => {
      if (!live) return
      setAiStatus(value)
      setCapabilities(value.speech)
    }).catch(() => {
      void request<Capabilities>('/speech/status').then(value => { if (live) setCapabilities(value) })
        .catch(() => { if (live) setError(t('Provider status unavailable. Static mode has device speech only.', 'প্রোভাইডারের অবস্থা পাওয়া যায়নি। স্ট্যাটিক মোডে শুধু ডিভাইসের কণ্ঠ থাকে।')) })
    })
    const refresh = () => setVoices(window.speechSynthesis?.getVoices() || [])
    const update = () => setStatus(speechStatus())
    refresh()
    window.speechSynthesis?.addEventListener('voiceschanged', refresh)
    window.addEventListener('littlevoice-speech-status', update)
    return () => { live = false; window.speechSynthesis?.removeEventListener('voiceschanged', refresh); window.removeEventListener('littlevoice-speech-status', update); stopSpeech() }
  }, [])
  return <section className="cg-form">
    <h3>{t('Speech diagnostics', 'স্পিচ পরীক্ষা')}</h3>
    <p>{t('Configured does not mean connected or tested. Live provider checks require an explicit speech or recording action.', 'কনফিগার করা মানে সংযুক্ত বা পরীক্ষিত নয়। পরীক্ষা করতে কথা বলা বা রেকর্ড করার বোতাম চাপতে হবে।')}</p>
    <dl><dt>{t('Mode', 'মোড')}</dt><dd>{isBrowserMode() ? t('Browser-local demo', 'ব্রাউজার-ভিত্তিক ডেমো') : t('Node / SQLite', 'Node / SQLite')}</dd>
      <dt>{t('Local AI service', 'লোকাল এআই সেবা')}</dt><dd>{aiStatus ? (aiStatus.localAi?.ok ? t('Running', 'চলছে') : t('Not running', 'চলছে না')) : t('Unknown', 'অজানা')}</dd>
      <dt>{t('Microphone recording', 'মাইক রেকর্ডিং')}</dt><dd>{AudioCapture.supported() ? t('Supported; permission checked when recording starts', 'সমর্থিত; রেকর্ড শুরু হলে অনুমতি চাওয়া হবে') : t('Unavailable', 'পাওয়া যায়নি')}</dd>
      <dt>{t('Latest playback', 'সর্বশেষ শোনা')}</dt><dd>{status.provider} · {status.status} · {status.locale || '—'} {status.latencyMs !== undefined ? status.latencyMs.toLocaleString(lang) + ' ' + t('ms', 'মিলিসেকেন্ড') : ''}</dd>
    </dl>
    {capabilities && <ul>{(['stt', 'tts', 'llm'] as const).map(key => <li key={key}>{key.toUpperCase()} · {capabilities[key].provider}
      {capabilities[key].local ? ' · ' + t('on-device', 'ডিভাইসে') : ''}
      {capabilities[key].onlineFree ? ' · ' + t('free online voice', 'ফ্রি অনলাইন কণ্ঠ') : ''} · {capabilities[key].configured ? t('Configured, live test required', 'কনফিগার করা, সরাসরি পরীক্ষা বাকি') : t('Unavailable', 'পাওয়া যায়নি')}</li>)}</ul>}
    {error && <p role="status">{error}</p>}
    <p>{t('Local speech-to-text runs on this device with microphone permission. The default free voice service uses bn-BD for Bengali and en-US for English. Device voice locale is shown below. No pronunciation quality claim has been verified.', 'লোকাল স্পিচ-টু-টেক্সট মাইক্রোফোন অনুমতি দিয়ে এই ডিভাইসে চলে। ডিফল্ট ফ্রি কণ্ঠ সেবায় বাংলার জন্য bn-BD ও ইংরেজির জন্য en-US ব্যবহৃত হয়। ডিভাইসের কণ্ঠের অঞ্চল নিচে দেখা যায়। উচ্চারণের মান এখনো যাচাই করা হয়নি।')}</p>
    {(['en', 'bn'] as const).map(language => <label key={language}>{language === 'bn' ? 'বাংলা' : 'English'}
      <select defaultValue={localStorage.getItem('lv-voice-' + language) || ''} onChange={e => localStorage.setItem('lv-voice-' + language, e.target.value)}>
        <option value="">{t('Automatic matching voice', 'মিলিয়ে কণ্ঠ বেছে নাও')}</option>
        {voices.filter(voice => voice.lang.toLowerCase().startsWith(language)).map(voice => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} · {voice.lang} · {voice.localService ? t('device', 'ডিভাইস') : t('browser network voice', 'ব্রাউজারের নেটওয়ার্ক কণ্ঠ')}</option>)}
      </select></label>)}
    <label>{t('Speaking speed', 'কথার গতি')}<select defaultValue={localStorage.getItem('lv-speech-rate') || '0.9'} onChange={e => localStorage.setItem('lv-speech-rate', e.target.value)}>
      <option value="0.7">{t('Slow', 'ধীরে')}</option><option value="0.9">{t('Gentle', 'সহজ')}</option><option value="1">{t('Normal', 'স্বাভাবিক')}</option>
    </select></label>
    <button className="secondary" onClick={() => readAloud(lang === 'bn' ? 'আমি পানি চাই।' : 'I want water.', lang, () => setError(t('No matching voice is available. The written message remains usable.', 'এই ভাষার কণ্ঠ পাওয়া যায়নি। লেখা ব্যবহার করতে পারো।')))}>{t('Test this language', 'এই ভাষা পরীক্ষা করুন')}</button>
    <button className="secondary" onClick={stopSpeech}>{t('Stop playback', 'শোনা থামাও')}</button>
  </section>
}
