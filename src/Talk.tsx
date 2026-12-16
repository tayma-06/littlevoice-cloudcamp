import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  CircleHelp,
  CornerDownLeft,
  Delete,
  Ear,
  Grid2X2,
  Mic,
  Plus,
  RotateCcw,
  Send,
  Square,
  Volume2,
  X,
} from 'lucide-react'
import { request, type Lang, type Post, type Usage } from './api'
import { title, Picture, type Tile } from './words'
import { findMatches } from './match.mjs'
import { Recognition, speechLocale, type SpeechEngine } from './speech'
import './talk.css'

type Props = {
  lang: Lang
  words: Tile[]
  speak: (text: string) => void
  record: (kind: Usage['kind'], word?: Usage['word']) => void
  change: () => void
}

export function Board({ lang, words, speak, record, change, initial }: Props & { initial?: Tile }) {
  const [line, setLine] = useState<Tile[]>(initial ? [initial] : [])
  const [group, setGroup] = useState<'all' | Tile['category']>('all')
  const [sent, setSent] = useState(false)
  const t = (en: string, bn: string) => (lang === 'bn' ? bn : en)
  const message = line.map((w) => w[lang] || w.en).join(t('. ', '। '))
  function edit(next: Tile[]) {
    setSent(false)
    setLine(next)
  }
  function say() {
    speak(message)
    if (!sent) record('talk', line.length === 1 ? line[0].id : line.map((w) => w.id))
    setSent(true)
  }
  return (
    <div className="board">
      <div className="panel sentence">
        <div className="line-tiles" aria-live="polite">
          {line.length === 0 && (
            <span className="hint">
              <Plus />
              {t('Pick words below to make a message.', 'বার্তা বানাতে নিচের শব্দগুলো বেছে নাও।')}
            </span>
          )}
          {sent ? (
            <strong>{message}</strong>
          ) : (
            line.map((w, i) => (
              <button
                key={i}
                onClick={() => edit(line.filter((_, j) => j !== i))}
                aria-label={t('Remove ', 'বাদ দাও ') + title(w, lang)}
              >
                <Picture icon={w.icon} />
                {w[lang] || w.en}
                <X size={16} />
              </button>
            ))
          )}
        </div>
        <div className="line-actions">
          <button
            className="secondary"
            disabled={!line.length}
            aria-label={t('Undo', 'শেষ শব্দ মুছো')}
            onClick={() => edit(line.slice(0, -1))}
          >
            <Delete />
          </button>
          <button className="secondary" disabled={!line.length} onClick={() => edit([])}>
            {t('Clear', 'মুছো')}
          </button>
          <button className="primary" disabled={!line.length} onClick={say}>
            <Volume2 />
            {sent ? t('Again', 'আবার') : t('Speak', 'বলো')}
          </button>
        </div>
      </div>
      <div className="board-filter">
        <div className="choices" role="group" aria-label={t('Word groups', 'শব্দের ধরন')}>
          {(
            [
              ['all', 'All', 'সব'],
              ['needs', 'Needs', 'প্রয়োজন'],
              ['feelings', 'Feelings', 'অনুভূতি'],
              ['social', 'Chat', 'কথা'],
              ['mine', 'My own', 'আমার'],
            ] as const
          )
            .filter(([key]) => key !== 'mine' || words.some((w) => w.category === 'mine'))
            .map(([key, en, bn]) => (
              <button key={key} aria-pressed={group === key} onClick={() => setGroup(key)}>
                {t(en, bn)}
              </button>
            ))}
        </div>
        <button className="link-btn" onClick={change}>
          <Ear size={20} />
          {t('Understand Me', 'আমাকে বোঝো')}
          <ArrowRight size={18} />
        </button>
      </div>
      {line.length >= 6 && !sent && (
        <p role="status">
          {t('Your message is full. Speak or remove a word.', 'বার্তা পূর্ণ হয়েছে। এবার বলো অথবা একটি শব্দ মুছো।')}
        </p>
      )}
      <div className="word-grid all-words">
        {words
          .filter((w) => group === 'all' || group === w.category)
          .map((w) => (
            <button
              key={w.id}
              className="word"
              disabled={line.length >= 6 && !sent}
              onClick={() => edit(sent ? [w] : [...line, w])}
            >
              <Picture icon={w.icon} />
              <span>{title(w, lang)}</span>
            </button>
          ))}
      </div>
    </div>
  )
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
  const t = (en: string, bn: string) => (lang === 'bn' ? bn : en)
  const chosen = matches[0]
  const input = useRef<HTMLInputElement>(null)
  useEffect(
    () => () => {
      ear.current?.abort()
      ear.current = null
      ticket.current++
    },
    [],
  )
  function edit(value: string) {
    ticket.current++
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
    if (results.length > 1) {
      try {
        const candidates = results.map(({ id, en, bn, alias }) => ({ id, en, bn, alias }))
        const ranked = await request<{ model: boolean; ids: string[] }>('/rank', { text: value, candidates })
        if (id !== ticket.current) return
        if (ranked.model) {
          results = [...results].sort((a, b) => ranked.ids.indexOf(a.id) - ranked.ids.indexOf(b.id))
          setModel(true)
        }
      } catch {
        /* Keep the verified matches in local order. */
      }
    }
    if (id === ticket.current) {
      setMatches(results)
      setPhase('suggest')
    }
  }
  function confirm(match: Tile) {
    setMatches([match])
    setPhase('done')
    speak(match[lang] || match.en)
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
      <div className="panel interpret-main">
        <img src="/talk.webp" alt="" width="140" />
        <h2>{t('What would you like to say?', 'তুমি কী বলতে চাও?')}</h2>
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
            <button
              type="button"
              onClick={listen}
              className={'mic-btn' + (listening ? ' live' : '')}
              aria-label={t('Microphone', 'মাইক')}
              aria-pressed={listening}
            >
              {listening ? <Square /> : <Mic />}
            </button>
          </div>
          <button className="primary" disabled={!text.trim() || listening || phase === 'search'}>
            {phase === 'search' ? t('Looking…', 'খুঁজছি…') : t('Find what I mean', 'আমার কথা বোঝো')}
            <CornerDownLeft size={20} />
          </button>
        </form>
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
                    <Picture icon={match.icon} />
                    <strong>{match[lang] || match.en}</strong>
                    <button className="primary" onClick={() => confirm(match)}>
                      <Volume2 />
                      {t('Yes, say it', 'হ্যাঁ, বলো')}
                    </button>
                  </div>
                ))}
                <button className="link-btn" onClick={reject}>
                  <X size={18} />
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
                {chosen[lang] || chosen.en}
              </h3>
              <div className="result-actions">
                <button className="primary" onClick={() => speak(chosen[lang] || chosen.en)}>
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
