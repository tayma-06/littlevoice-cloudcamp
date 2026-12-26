import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  CircleHelp,
  CornerDownLeft,
  Grid2X2,
  Hand,
  Megaphone,
  MessagesSquare,
  Mic,
  Plus,
  RotateCcw,
  Send,
  Square,
  Undo2,
  Volume2,
  X,
} from 'lucide-react'
import { request, type Lang, type Post, type Sign, type Usage } from './api'
import { title, phrase, Picture, type Tile } from './words'
import { findMatches } from './match.mjs'
import { Recognition, speechLocale, type SpeechEngine } from './speech'
import { AudioInput } from './AudioInput'
import './talk.css'

type Props = {
  lang: Lang
  words: Tile[]
  speak: (text: string, parts?:{text:string;audio?:string}[]) => void
  record: (kind: Usage['kind'], word?: Usage['word']) => void
  change: () => void
}

const lists:Record<string,string[]>={
  drinks:['water','milk'],food:['food'],places:['home','toilet'],choices:['yes','no','more','stop'],
  health:['rest','help','toilet'],actions:['play','stop','help'],needs:['hurt','finished','other','stop','yes','no']
}
export function Board({ lang, words, speak, record, change, initial,favorites,signs }: Props & { initial?: Tile; favorites:string[]; signs:Sign[] }) {
  const [showing, show] = useState<Sign>()
  const [line, setLine] = useState<Tile[]>(initial ? [initial] : [])
  const lineSigns=signs.filter(s=>line.some(w=>w.id===s.word))
  const [group, setGroup] = useState<'all' | 'favorites' | Tile['category']>('all')
  const [sent, setSent] = useState(false)
  const tray = useRef<HTMLDivElement>(null)
  const t = (en: string, bn: string) => (lang === 'bn' ? bn : en)
  const composing = line.some(w=>w.id==='me' || w.id==='want')
  const parts=line.map(w=>({text:composing?title(w,lang):phrase(w,lang),audio:w.audio}))
  const sentence=parts.map(p=>p.text).join(composing?' ':t('. ', '। '))
  const message=composing && line.length>1 ? (lang==='bn'?sentence+'।':sentence.charAt(0).toUpperCase()+sentence.slice(1).toLowerCase()+'.') : sentence
  const full = line.length >= 6 && !sent
  useEffect(() => {
    // Reveal new pictures without scrolling the board away from the child's hand.
    if (tray.current) tray.current.scrollTop = sent ? 0 : tray.current.scrollHeight
  }, [line.length, sent])
  function edit(next: Tile[]) {
    setSent(false)
    setLine(next)
  }
  function say() {
    speak(message,parts)
    if (!sent) record('talk', line.length === 1 ? line[0].id : line.map((w) => w.id))
    setSent(true)
  }
  return (
    <div className="panel board">
      <div className="sentence">
        <div className="line-tiles" aria-live="polite" ref={tray}>
          {line.length === 0 && (
            <span className="hint">
              <Plus />
              {t('Pick pictures for a message.', 'বার্তা বানাতে ছবি বেছে নাও।')}
            </span>
          )}
          {sent ? (
            <strong>{message}</strong>
          ) : (
            line.map((w, i) => (
              <button
                key={i}
                data-category={w.category}
                onClick={() => edit(line.filter((_, j) => j !== i))}
                aria-label={t('Remove ', 'বাদ দাও ') + title(w, lang)}
              >
                <Picture icon={w.icon} photo={w.photo}/>
                {parts[i].text}
                <X size={16} />
              </button>
            ))
          )}
        </div>
        <div className="line-actions">
          <button className="secondary" disabled={!line.length} onClick={() => edit(line.slice(0, -1))}>
            <Undo2 />
            {t('Undo', 'ফেরাও')}
          </button>
          <button className="secondary" disabled={!line.length} onClick={() => edit([])}>
            <X />
            {t('Clear', 'মুছো')}
          </button>
          <button className="primary" disabled={!line.length} onClick={say}>
            <Megaphone />
            {sent ? t('Again', 'আবার') : t('Speak', 'বলো')}
          </button>
        </div>
        {lineSigns.length>0 && <div className="line-actions">{lineSigns.map(s=>
          <button key={s.id} className="secondary" onClick={()=>show(s)}><Hand/>{t('Sign','ইশারা')} · {t(s.en,s.bn)}</button>)}</div>}
        {showing && <SignVideo sign={showing} lang={lang} close={()=>show(undefined)}/>}
        {full && (
          <p role="status">
            {t(
              'Your message is full. Speak or remove a word.',
              'বার্তা পূর্ণ হয়েছে। এবার বলো অথবা একটি শব্দ মুছো।',
            )}
          </p>
        )}
      </div>
      <div className="board-filter">
        <div className="choices" role="group" aria-label={t('Word groups', 'শব্দের ধরন')}>
          {(
            [
              ['all', 'All', 'সব'],
              ['favorites','Favorites','পছন্দ'],
              ['needs', 'Needs', 'প্রয়োজন'],
              ['feelings', 'Feelings', 'অনুভূতি'],
              ['social', 'Chat', 'কথা'],
              ['choices','Choices','বেছে নিই'],
              ['health','Help & health','সাহায্য ও শরীর'],
              ['food','Food & fruit','খাবার ও ফল'],
              ['drinks','Drinks','পানীয়'],
              ['people','People','মানুষ'],
              ['places','Places','জায়গা'],
              ['actions','Actions','কাজ'],
              ['mine', 'My own', 'আমার'],
            ] as const
          )
            .filter(([key]) => key !== 'mine' || words.some((w) => w.category === 'mine'))
            .filter(([key])=>key!=='favorites' || favorites.length)
            .map(([key, en, bn]) => (
              <button
                key={key}
                data-category={key}
                aria-pressed={group === key}
                onClick={() => setGroup(key)}
              >
                {t(en, bn)}
              </button>
            ))}
        </div>
        <button className="secondary" onClick={change}>
          <MessagesSquare size={20} />
          {t('Understand Me', 'আমাকে বোঝো')}
          <ArrowRight size={18} />
        </button>
      </div>
      <div className="word-grid all-words">
        {words
          .filter((w) => group === 'all' || group === w.category || lists[group]?.includes(w.id) || group==='favorites' && favorites.includes(w.id))
          .map((w) => (
            <button
              key={w.id}
              className="word"
              data-category={w.category}
              disabled={full}
              onClick={() => {edit(sent ? [w] : [...line, w]);speak(phrase(w,lang),[{text:phrase(w,lang),audio:w.audio}])}}
            >
              <span className="word-art">
                <Picture icon={w.icon} photo={w.photo}/>
              </span>
              <span>{title(w, lang)}</span>
            </button>
          ))}
      </div>
    </div>
  )
}

function SignVideo({sign,lang,close}:{sign:Sign;lang:Lang;close:()=>void}) {
  const t = (en: string, bn: string) => (lang === 'bn' ? bn : en)
  const dialog = useRef<HTMLDialogElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [slow,setSlow]=useState(false)
  useEffect(()=>{dialog.current!.showModal()},[])
  useEffect(()=>{if(video.current) video.current.playbackRate=slow?0.5:1},[slow])
  return <dialog ref={dialog} onClose={close} aria-labelledby="sign-caption"><div className="quick-dialog sign-dialog">
    <button className="close" aria-label={t('Close','বন্ধ করো')} onClick={()=>dialog.current?.close()}><X/></button>
    <video ref={video} src={'/api/sign/'+sign.id} controls loop muted playsInline/>
    <h2 id="sign-caption">{t(sign.en,sign.bn)}</h2>
    <button className="secondary" aria-pressed={slow} onClick={()=>setSlow(!slow)}>{t('Slow','ধীরে')}</button>
    <small>{sign.credit}</small>
  </div></dialog>
}

export function Understand({
  lang,
  words,
  speak,
  record,
  change,
  mic,
  post,
}: Props & { mic: boolean; post: Post }) {
  const [text, setText] = useState('')
  const [matches, setMatches] = useState<Tile[]>([])
  const [phase, setPhase] = useState<'idle' | 'search' | 'suggest' | 'done' | 'review' | 'saved'>('idle')
  const [note, setNote] = useState('')
  const [listening, setListening] = useState(false)
  const [model, setModel] = useState(false)
  const [saving, setSaving] = useState(false)
  const ear = useRef<SpeechEngine | null>(null)
  const ticket = useRef(0)
  const pending = useRef<AbortController | null>(null)
  const [revision, setRevision] = useState(0)
  const [dictation, setDictation] = useState(false)
  const t = (en: string, bn: string) => (lang === 'bn' ? bn : en)
  const chosen = matches[0]
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const hide=()=>{if(document.hidden) ear.current?.abort()}
    document.addEventListener('visibilitychange',hide)
    return () => {
      document.removeEventListener('visibilitychange',hide)
      ear.current?.abort()
      ear.current = null
      ticket.current++
      pending.current?.abort()
    }
  },[mic])
  function edit(value: string) {
    ticket.current++
    pending.current?.abort()
    setRevision(v => v + 1)
    setText(value)
    setMatches([])
    setPhase('idle')
    setModel(false)
    setNote('')
  }
  function listen() {
    if (ear.current) {
      ear.current.stop()
      return
    }
    if (!mic || !Recognition) {
      setNote(
        !mic
          ? t(
              'A caregiver can turn on the microphone in settings. You can type or use pictures now.',
              'অভিভাবক সেটিংস থেকে মাইক চালু করতে পারবেন। এখন লিখতে বা ছবি বেছে নিতে পারো।',
            )
          : t(
              'This browser doesn’t support dictation. Try typing or pictures.',
              'এই ব্রাউজারে মাইক দিয়ে লেখা যায় না। লিখে দেখো অথবা ছবি দেখাও।',
            ),
      )
      return
    }
    edit('')
    const engine = new Recognition()
    engine.processLocally=true
    ear.current = engine
    engine.lang = speechLocale(lang)
    engine.onresult = (e) => {
      if (ear.current === engine) edit(e.results[0][0].transcript.slice(0, 100))
    }
    engine.onerror = () =>
      setNote(
        t(
          'I couldn’t hear that. Try typing or using pictures.',
          'শুনতে পেলাম না। লিখে দেখো অথবা ছবি বেছে নাও।',
        ),
      )
    engine.onend = () => {
      ear.current = null
      setListening(false)
    }
    try {
      engine.start()
      setListening(true)
    } catch {
      engine.onerror()
      engine.onend()
    }
  }
  async function search(value: string) {
    if (!value.trim()) return
    edit(value)
    const id = ticket.current
    setPhase('search')
    let results: Tile[] = findMatches(value, words)
    const controller = new AbortController()
    pending.current = controller
    try {
      const result = await request<{ model: boolean; candidates: { id: string }[] }>('/interpret', { text: value, language: lang, context: 'none' }, undefined, controller.signal)
      if (id !== ticket.current) return
      results = result.candidates.map(c => words.find(w => w.id === c.id)).filter((w): w is Tile => Boolean(w))
      setModel(result.model)
    } catch { /* Keep deterministic approved matches when local AI is unavailable. */ }
    if (id === ticket.current) {
      setMatches(results)
      setPhase('suggest')
    }
  }
  function confirm(match: Tile) {
    setMatches([match])
    setPhase('done')
    speak(phrase(match,lang),[{text:phrase(match,lang),audio:match.audio}])
    record('confirmed', match.id)
  }
  function reject() {
    record('rejected')
    setMatches([])
    setModel(false)
  }
  function reset() {
    edit('')
    requestAnimationFrame(() => input.current?.focus())
  }
  async function submitReview(form: HTMLFormElement) {
    const fields = new FormData(form)
    const value = String(fields.get('phrase')).trim()
    if (!value || saving) return
    setSaving(true)
    setNote('')
    try {
      await post('/review', { attempt: text, en: value, bn: lang === 'bn' ? value : '' })
      setPhase('saved')
    } catch {
      setNote(
        t(
          'Couldn’t send this. Check for an existing review in Caregiver.',
          'পাঠানো যায়নি। অভিভাবকের পাতায় এটি আগে থেকেই আছে কি না দেখো।',
        ),
      )
    } finally {
      setSaving(false)
    }
  }
  return (
    <div className="interpret">
      <div className="speech-bubble">
        <img src="/talk.webp" alt="" width="142" />
        <div>
          <h2>{t('What would you like to say?', 'তুমি কী বলতে চাও?')}</h2>
          <svg viewBox="0 0 284 44" aria-hidden="true" className="sound-wave">
            <path
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
              d="M 7 22v1 M17 19v6 M27 15v14 M37 20v4 M47 17v10 M57 11v22 M67 5v34 M77 13v18 M87 18v8 M97 15v14 M107 19v6 M117 10v24 M127 15v14 M137 3v38 M147 10v24 M157 18v8 M167 14v16 M177 11v22 M187 17v10 M197 19v6 M207 13v18 M217 9v26 M227 13v18 M237 17v10 M247 19v6 M257 15v14 M267 19v6 M277 22v1"
            />
          </svg>
        </div>
      </div>
      <div className="panel interpret-main">
        <form
          className="say-form"
          onSubmit={(e) => {
            e.preventDefault()
            void search(text)
          }}
        >
          <div className="say-input">
            <input
              ref={input}
              maxLength={100}
              value={text}
              readOnly={listening}
              placeholder={
                listening ? t('Listening…', 'শুনছি…') : t('Type what it sounds like…', 'যেমন শোনায় তেমন লেখো…')
              }
              aria-label={t('Your words', 'তোমার কথা')}
              onChange={(e) => edit(e.target.value)}
            />
            {dictation && <button
              type="button"
              onClick={listen}
              className="mic-btn"
              aria-label={t('Microphone', 'মাইক')}
              aria-pressed={listening}
            >
              {listening ? <Square /> : <Mic />}
            </button>}
            {!dictation && <AudioInput lang={lang} allowed={mic} revision={revision} onTranscript={edit} onStart={() => edit('')} />}
          </div>
          <button className="primary" disabled={!text.trim() || listening || phase === 'search'}>
            {phase === 'search' ? t('Looking…', 'খুঁজছি…') : t('Find what I mean', 'আমার কথা বোঝো')}
            <CornerDownLeft size={20} />
          </button>
        </form>
        <label><input type="checkbox" checked={dictation} onChange={e => { ear.current?.abort(); edit(text); setDictation(e.target.checked) }} />{t('Use browser dictation fallback', 'ব্রাউজারের বিকল্প কণ্ঠলেখা ব্যবহার করো')}</label>
        {phase === 'idle' && !listening && (
          <div className="try-words">
            <span>{t('Try', 'চেষ্টা করো')}</span>
            {[t('i wan wawa', 'পা নি'), t('help me', 'সাহায্য করো'), t('go home', 'বাড়ি যাব')].map((s) => (
              <button key={s} onClick={() => void search(s)}>
                {s}
              </button>
            ))}
          </div>
        )}
        {note && <p role="alert">{note}</p>}
        <div aria-live="polite" className="understand-result">
          {phase === 'suggest' &&
            (matches.length ? (
              <>
                <h3>{t('Did you mean…', 'তুমি কি বলতে চাও…')}</h3>
                {model && <p>{t('Ordered by the local model', 'স্থানীয় মডেলের সাজানো ফলাফল')}</p>}
                {matches.map((match) => (
                  <div key={match.id} className="match-row">
                    <Picture icon={match.icon} photo={match.photo}/>
                    <strong>{phrase(match,lang)}</strong>
                    <button className="primary" onClick={() => confirm(match)}>
                      <Volume2 />
                      {t('Yes, say it', 'হ্যাঁ, বলো')}
                    </button>
                  </div>
                ))}
                <button className="secondary reject-match" onClick={reject}>
                  <CircleHelp size={20} />
                  {t('Something else', 'অন্য কিছু')}
                </button>
              </>
            ) : (
              <>
                <h3>{t('Let’s try another way.', 'অন্যভাবে চেষ্টা করি।')}</h3>
                <p>
                  {t(
                    'Pick a picture or show your caregiver what you mean.',
                    'ছবি বেছে নাও অথবা অভিভাবককে দেখাও কী বলতে চাও।',
                  )}
                </p>
                <div className="result-actions">
                  <button className="secondary" onClick={reset}>
                    <RotateCcw size={18} />
                    {t('Try again', 'আবার চেষ্টা')}
                  </button>
                  <button className="primary" onClick={() => setPhase('review')}>
                    <CircleHelp />
                    {t('Ask caregiver', 'অভিভাবককে জানাও')}
                  </button>
                </div>
              </>
            ))}
          {phase === 'done' && (
            <>
              <h3 className="said">
                <Check />
                {phrase(chosen,lang)}
              </h3>
              <div className="result-actions">
                <button className="primary" onClick={() => speak(phrase(chosen,lang),[{text:phrase(chosen,lang),audio:chosen.audio}])}>
                  <Volume2 />
                  {t('Say again', 'আবার বলো')}
                </button>
                <button className="secondary" onClick={reset}>
                  {t('New message', 'নতুন বার্তা')}
                </button>
              </div>
            </>
          )}
          {phase === 'review' && (
            <form
              className="ask-form"
              onSubmit={(e) => {
                e.preventDefault()
                void submitReview(e.currentTarget)
              }}
            >
              <label>
                {t('What did you mean?', 'তুমি কী বোঝাতে চেয়েছিলে?')}
                <input
                  name="phrase"
                  required
                  maxLength={100}
                  placeholder={t('Write the full message', 'পুরো বার্তা লেখো')}
                  pattern=".*\S.*"
                />
              </label>
              <p>{t('Both texts will go to your caregiver for review.', 'দুটো লেখাই অভিভাবকের কাছে যাবে।')}</p>
              <div className="result-actions">
                <button className="secondary" type="button" onClick={reset}>
                  {t('Cancel', 'বাতিল')}
                </button>
                <button className="primary" disabled={saving}>
                  <Send size={18} />
                  {t('Send for review', 'অনুমোদনের জন্য পাঠাও')}
                </button>
              </div>
            </form>
          )}
          {phase === 'saved' && (
            <>
              <h3>{t('Sent to your caregiver', 'অভিভাবকের কাছে পাঠানো হয়েছে')}</h3>
              <button className="secondary" onClick={reset}>
                {t('New message', 'নতুন বার্তা')}
              </button>
            </>
          )}
        </div>
      </div>
      <button className="secondary" onClick={change}>
        <Grid2X2 />
        {t('Use the picture board', 'ছবি দিয়ে বলো')}
        <ArrowRight size={20} />
      </button>
    </div>
  )
}
