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
import { stopSpeech } from './speech'
import { AudioInput } from './AudioInput'
import { wordGroups } from './vocabulary.mjs'
import { interpretation } from './interpret.mjs'
import './talk.css'

type Props = {
  lang: Lang
  words: Tile[]
  speak: (text: string) => void
  record: (kind: Usage['kind'], word?: Usage['word']) => void
  change: () => void
}

export function Board({ lang, words, speak, record, change, initial }: Props & { initial?: Tile }) {
  const [line, setLine] = useState<Tile[]>([])
  const [group, setGroup] = useState<'all' | Tile['category']>('all')
  const [sent, setSent] = useState(false)
  const t = (en: string, bn: string) => (lang === 'bn' ? bn : en)
  useEffect(() => { if (initial) { setSent(false); setLine(previous => previous.length < 6 ? [...previous, initial] : previous) } }, [initial])
  const message = line.map((w) => w[lang] || w.en).join(t('. ', '। '))
  function edit(next: Tile[]) {
    stopSpeech()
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
          <button className="secondary" onClick={stopSpeech}>{t('Stop playback', 'শোনা থামাও')}</button>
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
            [['all', 'All', 'সব'], ...wordGroups, ['mine', 'My own', 'আমার']]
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
              disabled={line.length >= 6}
              onClick={() => edit([...line, w])}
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
  cloud = false,
  active = true,
}: Props & { mic: boolean; post: Post; cloud?: boolean; active?: boolean }) {
  const [text, setText] = useState('')
  const [matches, setMatches] = useState<Tile[]>([])
  const [phase, setPhase] = useState<'idle' | 'search' | 'suggest' | 'done' | 'review' | 'saved' | 'repair' | 'preview'>('idle')
  const [note, setNote] = useState('')
  const listening = false
  const [repairGroup, setRepairGroup] = useState('needs')
  const [context, setContext] = useState('none')
  const [model, setModel] = useState(false)
  const [fallback, setFallback] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const ticket = useRef(0)
  const t = (en: string, bn: string) => (lang === 'bn' ? bn : en)
  const chosen = matches[0]
  const input = useRef<HTMLInputElement>(null)
  useEffect(
    () => () => {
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
    setFallback(null)
    setNote('')
  }
  async function search(value: string) {
    if (!value.trim()) return
    edit(value)
    const id = ticket.current
    setPhase('search')
    let ids = interpretation(value, words, lang, context).candidates.map(candidate => candidate.id)
    try {
      const result = await request<{ model: boolean; candidates: { id: string }[]; fallback: string | null }>('/interpret', { text: value, language: lang, context })
      if (id !== ticket.current) return
      ids = [...new Set(result.candidates.map(candidate => candidate.id))].filter(candidate => ids.includes(candidate)).slice(0, 3)
      setModel(result.model)
      setFallback(result.fallback)
    } catch { /* Keep locally approved matches. */ }
    const results = ids.map(id => words.find(word => word.id === id)).filter((word): word is Tile => Boolean(word))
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
    stopSpeech()
    record('rejected')
    setMatches([])
    setModel(false)
  }
  function reset() {
    edit('')
    requestAnimationFrame(() => input.current?.focus())
  }
  async function sendChosenReview() {
    if (!chosen || saving || !text.trim()) return
    const id = ticket.current
    setSaving(true)
    try {
      await post('/review', { attempt: text, en: chosen.en, bn: chosen.bn })
      if (id === ticket.current) setPhase('saved')
    } catch { if (id === ticket.current) setNote(t('Could not send. Check pending caregiver reviews.', 'পাঠানো যায়নি। অভিভাবকের অপেক্ষমান অনুরোধ দেখো।')) }
    finally { setSaving(false) }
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

          </div>
          <button className="primary" disabled={!text.trim() || listening || phase === 'search'}>
            {phase === 'search' ? t('Looking…', 'খুঁজছি…') : t('Find what I mean', 'আমার কথা বোঝো')}
            <CornerDownLeft size={20} />
          </button>
        </form>
        <label>{t('Where are you?', 'কোথায় আছ?')}
          <select value={context} onChange={e => { setContext(e.target.value); edit(text) }}>
            {[['none', 'No context', 'নির্দিষ্ট জায়গা নয়'], ['kitchen', 'Kitchen', 'রান্নাঘর'], ['playground', 'Playground', 'খেলার মাঠ'], ['family', 'Family', 'পরিবার'], ['school', 'School', 'স্কুল']].map(([id, en, bn]) => <option key={id} value={id}>{t(en, bn)}</option>)}
          </select>
        </label>
        <AudioInput lang={lang} enabled={mic} cloud={cloud} active={active} onTranscript={edit} />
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
                {model && <p>{t('Ordered by the configured model; you decide.', 'সাজানো মডেলের সাহায্যে; সিদ্ধান্ত তোমার।')}</p>}
                {fallback && (
                  <p role="status">
                    {t(
                      'Optional model unavailable — using approved picture matches. You still confirm every choice.',
                      'ঐচ্ছিক মডেল পাওয়া যায়নি — অনুমোদিত ছবির মিল ব্যবহার করা হচ্ছে। প্রতিটি পছন্দ তুমি নিশ্চিত করো।',
                    )}
                  </p>
                )}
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
                  <button className="primary" onClick={() => setPhase('repair')}>{t('Let me show you', 'ছবি দিয়ে দেখাই')}</button>
                  <button className="secondary" onClick={() => { edit(text); input.current?.focus() }}>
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
          {phase === 'repair' && <section>
            <h3>{t('Let me show you', 'ছবি দিয়ে দেখাই')}</h3>
            <p>{t('Your expression:', 'তোমার কথা:')} “{text}”</p>
            <div className="choices" role="group" aria-label={t('Picture groups', 'ছবির ধরন')}>
              {wordGroups.map(([key, en, bn]) => <button key={key} aria-pressed={repairGroup === key} onClick={() => setRepairGroup(key)}>{t(en, bn)}</button>)}
            </div>
            <div className="word-grid all-words">
              {words.filter(word => word.category === repairGroup || word.category === 'mine').map(word =>
                <button className="word" key={word.id} onClick={() => { setMatches([word]); setPhase('preview') }}><Picture icon={word.icon} /><span>{title(word, lang)}</span></button>)}
            </div>
            <button className="secondary" onClick={() => setPhase('suggest')}>{t('Back', 'ফিরে যাও')}</button>
          </section>}
          {phase === 'preview' && chosen && <section>
            <h3>{t('Is this your message?', 'এটাই কি তোমার কথা?')}</h3><Picture icon={chosen.icon} /><p>{chosen[lang] || chosen.en}</p>
            <button className="primary" onClick={() => confirm(chosen)}>{t('Yes, say it', 'হ্যাঁ, বলো')}</button>
            <button className="secondary" onClick={() => setPhase('repair')}>{t('Something else', 'অন্য কিছু')}</button>
          </section>}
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
                <button className="secondary" onClick={stopSpeech}>{t('Stop playback', 'শোনা থামাও')}</button>
                <button className="secondary" disabled={saving} onClick={() => void sendChosenReview()}>{t('Send for caregiver review', 'অভিভাবকের অনুমোদনের জন্য পাঠাও')}</button>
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
      <div className="result-actions">
        {words.filter(word => ['help', 'no', 'wait', 'pain', 'stop'].includes(word.id)).map(word => <button className="secondary" key={word.id} onClick={() => { setMatches([word]); setPhase('preview') }}>{title(word, lang)}</button>)}
      </div>
      <button className="secondary" onClick={() => setPhase('repair')}>
        <Grid2X2 />
        {t('Use the picture board', 'ছবি দিয়ে বলো')}
        <ArrowRight size={20} />
      </button>
    </div>
  )
}
