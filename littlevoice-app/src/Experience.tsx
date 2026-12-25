import { useEffect, useRef, useState } from 'react'
import type { RecordEvent } from './api'
import { activities, activityGroups, bookshelf, interestTopics, routines, pair, spriteStyle } from './content.mjs'
import { baseWords, wordGroups } from './vocabulary.mjs'
import { Picture, title, type Tile } from './words'

type Lang = 'en' | 'bn'
type Pair = [string, string]
type Activity = {
  id: string
  group: string
  tag: number[]
  type: string
  name: Pair
  hint: Pair
  sprite: [string, number, number]
  choices?: Pair[]
  ending?: Pair
}
type Book = {
  id: string
  kind: 'book' | 'film'
  title: Pair
  film?: string
  cover: [string, number, number]
  pages?: { text: Pair; choices?: Pair[]; alt?: Pair }[]
  prompts?: [string, string, Pair, Pair][]
  beats?: (Pair | [Pair, Pair])[]
  stops?: number[]
}
type Routine = { id: string; title: Pair; cover: [string, number, number]; before: Pair; after: Pair; steps: Pair[] }

type Props = {
  route: string
  lang: Lang
  name: string
  words: Tile[]
  speak: (text: string, lang: Lang) => void
  record: RecordEvent
}
const wordsByCategory = new Map<string, Tile[]>()
for (const [cat, , ] of wordGroups) {
  wordsByCategory.set(cat, baseWords.filter((w) => w.category === cat).map((w) => ({ ...w, icon: w.id } as Tile)))
}
const pickWords = (cat: string, n = 4) => (wordsByCategory.get(cat) || baseWords.map((w) => ({ ...w, icon: w.id } as Tile))).slice(0, n)
const loadPrefs = () => {
  try {
    return JSON.parse(localStorage.getItem('lv-lab-prefs') || '{"favorites":[],"later":[]}')
  } catch {
    return { favorites: [], later: [] }
  }
}
const Art = ({ sprite, className = '' }: { sprite: [string, number, number]; className?: string }) => (
  <span className={'registry-art ' + className} aria-hidden="true" style={spriteStyle(sprite)} />
)
const T = ({ value, lang }: { value: Pair | string; lang: Lang }) => <>{pair(value, lang)}</>
const t = (value: Pair | string, lang: Lang) => pair(value, lang)

function PlayRunner({
  activity,
  lang,
  speak,
  onDone,
  onChoice,
}: {
  activity: Activity
  lang: Lang
  speak: (text: string, lang: Lang) => void
  onDone: () => void
  onChoice?: (tag: 'animals' | 'nature' | 'games') => void
}) {
  const [round, setRound] = useState(0)
  const [choices, setChoices] = useState<Pair[]>([])
  const [feedback, setFeedback] = useState<Pair | null>(null)
  const [notes, setNotes] = useState<number[]>([])
  const [done, setDone] = useState(false)
  const audio = useRef<AudioContext | null>(null)
  const tone = (hz: number) => {
    try {
      audio.current ||= new AudioContext()
      const ctx = audio.current
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.frequency.value = hz
      osc.connect(gain)
      gain.connect(ctx.destination)
      gain.gain.setValueAtTime(0.001, ctx.currentTime)
      gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.45)
      osc.start()
      osc.stop(ctx.currentTime + 0.5)
    } catch {}
  }
  useEffect(() => {
    if (activity.type === 'pretend' && activity.choices) setChoices(activity.choices.slice(0, 4))
    else setChoices(pickWords(activity.tag.includes(1) ? 'food' : activity.tag.includes(3) ? 'animals' : 'things', 4).map((w) => [title(w, 'en'), title(w, 'bn')] as Pair))
  }, [activity])
  const finish = () => {
    setDone(true)
    onDone()
  }
  const answer = (value: Pair) => {
    speak(t(value, lang), lang)
    onChoice?.(activity.tag.includes(3) ? 'animals' : activity.tag.includes(4) ? 'nature' : 'games')
    setFeedback(['Great! ' + t(value, 'en'), 'বাহ! ' + t(value, 'bn')])
    if (round + 1 >= 4) finish()
    else setRound(round + 1)
  }
  const noteSequence = [523, 659, 784, 1046]
  return (
    <section className="play-runner panel">
      <h2><T value={activity.name} lang={lang} /></h2>
      <p><T value={activity.hint} lang={lang} /></p>
      {done ? (
        <div className="act-finish" role="status">
          <h3>{t(['You earned a star!', 'তুমি একটি তারা পেলে!'], lang)}</h3>
          <button className="primary" onClick={() => { setRound(0); setFeedback(null); setDone(false) }}>
            {t(['Play again', 'আবার খেলো'], lang)}
          </button>
          <a href="#play">{t(['All games', 'সব খেলা'], lang)}</a>
        </div>
      ) : activity.type === 'music' ? (
        <div className="melody">
          <p>{t(['Tap notes to make a tune, then replay.', 'সুর বানাতে নোট চাপো, তারপর শোনো।'], lang)}</p>
          <div className="melody-keys">
            {noteSequence.map((hz, i) => (
              <button key={hz} onClick={() => { tone(hz); setNotes([...notes, i]) }}>
                {['Do', 'Re', 'Mi', 'Sol'][i]}
              </button>
            ))}
          </div>
          <div className="act-actions">
            <button
              className="primary"
              onClick={() => {
                notes.slice(0, 8).forEach((n, i) => setTimeout(() => tone(noteSequence[n]), i * 320))
                speak(t(activity.name, lang), lang)
                finish()
              }}
              disabled={!notes.length}
            >
              {t(['Play my tune', 'আমার সুর শোনাও'], lang)}
            </button>
          </div>
        </div>
      ) : activity.type === 'kite' || activity.type === 'rocket' ? (
        <div className="steer">
          <p>{t(['Choose a direction to steer through the sky.', 'আকাশে পথ দেখাতে দিক বেছে নাও।'], lang)}</p>
          <div className="steer-pad">
            {([['Left', 'বাঁয়ে'], ['Up', 'উপরে'], ['Right', 'ডানে']] as Pair[]).map((dir) => (
              <button key={dir[0]} className="primary" onClick={() => answer(dir)}><T value={dir} lang={lang} /></button>
            ))}
          </div>
        </div>
      ) : (
        <div className="act-choices">
          <div className="act-step">
            <h3>{t(['Round ' + (round + 1) + ' of 4', 'পালা ' + (round + 1) + ' / ৪'], lang)}</h3>
            <p>{t(activity.hint, lang)}</p>
          </div>
          <div className="play-options">
            {choices.slice(0, 4).map((choice) => (
              <button key={choice[0]} onClick={() => answer(choice)}>
                <T value={choice} lang={lang} />
              </button>
            ))}
          </div>
          {feedback && <p role="status" className="act-feedback"><T value={feedback} lang={lang} /></p>}
        </div>
      )}
    </section>
  )
}

function BookReader({ book, lang, speak, onDone, onChoice }: { book: Book; lang: Lang; speak: Props['speak']; onDone: () => void; onChoice: (tag: 'nature' | 'animals') => void }) {
  const [page, setPage] = useState(0)
  const [picks, setPicks] = useState<number[]>([])
  const pages = book.pages || []
  const current = pages[page]
  const text = page === 2 && picks[1] === 1 && current.alt ? current.alt : current?.text
  return (
    <section className="book-reader">
      <div className="book-page panel">
        <Art sprite={book.cover} className="book-cover" />
        <h2><T value={book.title} lang={lang} /></h2>
        <p>{text && <T value={text} lang={lang} />}</p>
        <button className="primary" onClick={() => text && speak(t(text, lang), lang)}>
          {t(['Read aloud', 'পড়ে শোনাও'], lang)}
        </button>
      </div>
      <div className="act-actions">
        {current?.choices && (
          <div className="play-options">
            {current.choices.map((choice, i) => (
              <button
                key={choice[0]}
                onClick={() => {
                  setPicks([...picks.slice(0, page), i])
                  speak(t(choice, lang), lang)
                  onChoice(page === 0 ? 'nature' : 'animals')
                  setPage(page + 1)
                }}
              >
                <T value={choice} lang={lang} />
              </button>
            ))}
          </div>
        )}
        {page === 2 && (
          <>
            <button onClick={() => setPage(1)}>{t(['Change ending', 'শেষ বদলাই'], lang)}</button>
            <button className="primary" onClick={onDone}>{t(['Save story', 'গল্প রাখি'], lang)}</button>
          </>
        )}
      </div>
    </section>
  )
}

function FilmCinema({ book, lang, speak, onDone }: { book: Book; lang: Lang; speak: Props['speak']; onDone: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [caption, setCaption] = useState<Pair>(book.beats?.[0] as Pair || book.title)
  const [stop, setStop] = useState(-1)
  const [answers, setAnswers] = useState<number[]>([])
  const [voice, setVoice] = useState(false)
  const [muted, setMuted] = useState(true)
  const [paused, setPaused] = useState(true)
  const [stamp, setStamp] = useState('0:00 / 2:00')
  const [ended, setEnded] = useState(false)
  const stops = book.stops || [15, 45, 75, 95]
  const stopBeats = stops.map((s) => Math.floor(s / 5))
  useEffect(() => {
    if (voice) speak(t(caption, lang), lang)
  }, [caption, voice])
  const onTime = () => {
    const v = video.current
    if (!v) return
    const sec = v.currentTime
    setStamp(Math.floor(sec / 60) + ':' + String(Math.floor(sec % 60)).padStart(2, '0') + ' / 2:00')
    const beat = Math.min((book.beats?.length || 1) - 1, Math.floor(sec / 5))
    const line = book.beats?.[beat]
    if (line) {
      const chosen = answers[Math.max(0, stopBeats.indexOf(beat))] || 0
      setCaption(Array.isArray(line[0]) ? line[chosen] as Pair : line as Pair)
    }
    const next = stops[answers.length]
    if (next !== undefined && sec >= next && stop < 0) {
      v.pause()
      setPaused(true)
      setStop(answers.length)
    }
  }
  const choose = (index: number) => {
    setAnswers([...answers, index])
    setStop(-1)
    setPaused(false)
    video.current?.play().catch(() => setPaused(true))
  }
  return (
    <section className="theatre panel">
      <div className="screen">
        <video
          ref={video}
          src={book.film}
          playsInline
          muted={muted}
          preload="metadata"
          onTimeUpdate={onTime}
          onPause={() => setPaused(true)}
          onPlay={() => setPaused(false)}
          onEnded={() => { setEnded(true); onDone() }}
        />
        <p className="dialogue" aria-live="polite"><T value={caption} lang={lang} /></p>
        {stop >= 0 && book.prompts?.[stop] && (
          <div className="decision" role="group" aria-label={t([book.prompts[stop][0], book.prompts[stop][1]], lang)}>
            <h3><T value={[book.prompts[stop][0], book.prompts[stop][1]]} lang={lang} /></h3>
            <div className="act-actions">
              <button className="primary" onClick={() => choose(0)}>
                <T value={book.prompts![stop][2]} lang={lang} />
              </button>
              <button onClick={() => choose(1)}>
                <T value={book.prompts![stop][3]} lang={lang} />
              </button>
            </div>
          </div>
        )}
      </div>
      <div className="filmControls">
        <button
          className="primary"
          onClick={() => {
            const v = video.current
            if (!v) return
            if (v.paused) v.play().catch(() => setPaused(true))
            else v.pause()
          }}
        >
          {paused ? t(['▶ Start story', '▶ গল্প শুরু'], lang) : t(['Ⅱ Pause', 'Ⅱ থামাও'], lang)}
        </button>
        <progress max={120} value={Math.min(120, Number(stamp.split(':')[0]) * 60 + Number(stamp.split(':')[1].split(' ')[0]))} />
        <span>{stamp}</span>
        <button onClick={() => { setMuted(!muted); setVoice(!voice) }}>{t(['Voice', 'কণ্ঠ'], lang)} {voice ? '✓' : '+'}</button>
        <button onClick={() => { video.current?.pause(); if (video.current) video.current.currentTime = 0; setAnswers([]); setStop(-1); setEnded(false); setPaused(true) }}>
          {t(['↻ Restart', '↻ আবার'], lang)}
        </button>
      </div>
      {ended && <div className="act-finish" role="status"><h3>{t(['The end!', 'শেষ!'], lang)}</h3><a href="#story">{t(['Stories', 'গল্প'], lang)}</a></div>}
    </section>
  )
}

function RoutineRunner({ routine, lang, speak, onDone }: { routine: Routine; lang: Lang; speak: Props['speak']; onDone: () => void }) {
  const [done, setDone] = useState<boolean[]>(routine.steps.map(() => false))
  const [saved, setSaved] = useState(false)
  return (
    <section className="routine-run panel">
      <h2><T value={routine.title} lang={lang} /></h2>
      <p className="routine-note"><T value={routine.before} lang={lang} /></p>
      <div className="act-actions">
        {routine.steps.map((step, i) => (
          <button
            key={step[0]}
            className={done[i] ? 'on' : ''}
            onClick={() => {
              const next = [...done]
              next[i] = !next[i]
              setDone(next)
              speak(t(step, lang), lang)
            }}
          >
            <span aria-hidden="true">{done[i] ? '✓' : '○'}</span> <T value={step} lang={lang} />
          </button>
        ))}
      </div>
      <p className="routine-note"><T value={routine.after} lang={lang} /></p>
      <div className="act-actions">
        <button
          className="primary"
          onClick={() => {
            if (!saved) onDone()
            setSaved(true)
          }}
        >
          {t(['Save to my day', 'দিনের তালিকায় রাখি'], lang)}
        </button>
        <button onClick={() => setDone(routine.steps.map(() => false))}>{t(['Start over', 'আবার শুরু'], lang)}</button>
      </div>
    </section>
  )
}

export function Experience({ route, lang, name, words, speak, record }: Props) {
  const [page, segment] = route.split('/')
  const [prefs, setPrefs] = useState(loadPrefs)
  const [group, setGroup] = useState('all')
  const [interest, setInterest] = useState<string | null>(null)
  const save = (next: typeof prefs) => {
    setPrefs(next)
    localStorage.setItem('lv-lab-prefs', JSON.stringify(next))
  }
  const toggle = (key: 'favorites' | 'later', id: string) => {
    const list = prefs[key].includes(id) ? prefs[key].filter((x: string) => x !== id) : [...prefs[key], id]
    save({ ...prefs, [key]: list, ...(key === 'favorites' ? { later: prefs.later.filter((x: string) => x !== id) } : {}) })
  }
  const heading = {
    play: ['Play Lab', 'খেলার ঘর'] as Pair,
    story: ['Storytime', 'গল্পের আসর'] as Pair,
    adventure: ['Everyday Adventures', 'রোজকার অভিযান'] as Pair,
  }[page]
  if (!heading) return null
  const content = () => {
    if (page === 'play') {
      if (segment) {
        const activity = activities.find((a) => a.id === segment)
        if (activity) {
          return (
            <>
              <button className="link-btn" onClick={() => location.hash = '#play'}>← {t(['All games', 'সব খেলা'], lang)}</button>
              <PlayRunner
                activity={activity as Activity}
                lang={lang}
                speak={speak}
                onDone={() => record('play')}
                onChoice={(tag) => record('choice', undefined, { tag })}
              />
            </>
          )
        }
      }
      const shown = activities.filter((a) =>
        (group === 'all' || a.group === group) &&
        (!prefs.later.includes(a.id)) &&
        (!interest || a.tag.includes(interestTopics.findIndex(([id]) => id === interest))),
      )
      return (
        <>
          <p>{t(['Choose a game. Favorite the ones you love, or set one aside for now.', 'খেলা বেছে নাও। পছন্দের খেলা রাখো, অথবা এখনের জন্য সরিয়ে দাও।'], lang)}</p>
          <div className="chip-row">
            {[['all', 'All', 'সব'], ...activityGroups].map(([id, en, bn]) => (
              <button key={id} aria-pressed={group === id} onClick={() => setGroup(id)}>{t([en, bn] as Pair, lang)}</button>
            ))}
          </div>
          <div className="chip-row">
            {interestTopics.map(([id, en, bn]) => (
              <button key={id} aria-pressed={interest === id} onClick={() => setInterest(interest === id ? null : id)}>{t([en, bn] as Pair, lang)}</button>
            ))}
          </div>
          <div className="registry-grid">
            {shown.map((activity) => (
              <article key={activity.id} className="registry-card">
                <a href={'#play/' + activity.id}>
                  <Art sprite={activity.sprite as [string, number, number]} />
                  <h2><T value={activity.name as Pair} lang={lang} /></h2>
                  <p><T value={activity.hint as Pair} lang={lang} /></p>
                </a>
                <div className="card-prefs">
                  <button aria-pressed={prefs.favorites.includes(activity.id)} onClick={() => toggle('favorites', activity.id)}>
                    {prefs.favorites.includes(activity.id) ? '♥' : '♡'} {t(['Favorite', 'পছন্দ'], lang)}
                  </button>
                  <button aria-pressed={prefs.later.includes(activity.id)} onClick={() => toggle('later', activity.id)}>
                    {t(['Not now', 'এখন নয়'], lang)}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )
    }
    if (page === 'story') {
      const [, kind, id] = route.split('/')
      if (kind && id) {
        const book = bookshelf.find((b) => b.id === id)
        if (book) {
          return (
            <>
              <button className="link-btn" onClick={() => location.hash = '#story'}>← {t(['Stories', 'গল্প'], lang)}</button>
              {book.kind === 'book' ? (
                <BookReader
                  book={book as Book}
                  lang={lang}
                  speak={speak}
                  onDone={() => record('story')}
                  onChoice={(tag) => record('choice', undefined, { tag })}
                />
              ) : (
                <FilmCinema book={book as Book} lang={lang} speak={speak} onDone={() => record('story')} />
              )}
            </>
          )
        }
      }
      return (
        <>
          <p>{t(['Choose a book. Decide how it ends.', 'বই বেছে নাও। শেষটা তুমি ঠিক করো।'], lang)}</p>
          <div className="registry-grid">
            {bookshelf.map((book) => (
              <a key={book.id} className="registry-card" href={'#story/' + book.kind + '/' + book.id}>
                <Art sprite={book.cover as [string, number, number]} />
                <h2><T value={book.title as Pair} lang={lang} /></h2>
                <p>{book.kind === 'film' ? t(['▶ Play along · 2:00', '▶ গল্পে অংশ নাও · ২:০০'], lang) : t(['Read together', 'একসাথে পড়ি'], lang)}</p>
              </a>
            ))}
          </div>
        </>
      )
    }
    if (segment) {
      const routine = routines.find((r) => r.id === segment)
      if (routine) {
        return (
          <>
            <button className="link-btn" onClick={() => location.hash = '#adventure'}>← {t(['All routines', 'সব রোজকার কাজ'], lang)}</button>
            <RoutineRunner routine={routine as Routine} lang={lang} speak={speak} onDone={() => record('adventure')} />
          </>
        )
      }
    }
    return (
      <>
        <p>{t(['Practice the little steps that make every day easier.', 'প্রতিদিনের ছোট ছোট ধাপ অনেক সহজ করে দেয়।'], lang)}</p>
        <div className="registry-grid">
          {routines.map((routine) => (
            <a key={routine.id} className="registry-card" href={'#adventure/' + routine.id}>
              <Art sprite={routine.cover as [string, number, number]} />
              <h2><T value={routine.title as Pair} lang={lang} /></h2>
              <p>{t(['Before · during · after', 'আগে · সময়ে · পরে'], lang)}</p>
            </a>
          ))}
        </div>
      </>
    )
  }
  return (
    <div className="experience" data-name={name}>
      <div className="page-heading">
        <button className="back" onClick={() => location.hash = '#home'} aria-label={t(['Back to Home', 'হোমে ফিরে যাও'], lang)}>←</button>
        <h1><T value={heading} lang={lang} /></h1>
      </div>
      {content()}
    </div>
  )
}
