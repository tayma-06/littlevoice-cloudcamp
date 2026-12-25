import { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Globe2,
  Plus,
  Settings,
  Star,
  Volume2,
  X,
} from 'lucide-react'
import '@fontsource-variable/nunito'
import '@fontsource-variable/noto-sans-bengali'
import './style.css'
import './experience.css'
import {
  localRead,
  localSave,
  request,
  type Lang,
  type Post,
  type RecordEvent,
  type State,
  type Usage,
} from './api'
import { Picture, tiles, title, type Tile } from './words'
import { configureSpeech, readAloud, stopSpeech } from './speech'
import { Board, Understand } from './Talk'
import { Experience } from './Experience'
import { Caregiver } from './Caregiver'
import { Wordmark } from './Wordmark'

const activities = [
  ['talk', 'Understand Me', 'আমাকে বোঝো', 'Find the words to say', 'কথা খুঁজে নাও'],
  ['play', 'Play Together', 'একসাথে খেলি', 'Play and take turns', 'পালা করে খেলি'],
  ['story', 'Tell a Story', 'গল্প বলি', 'Create your own tale', 'নিজের গল্প বানাও'],
  ['adventure', 'Everyday Adventures', 'রোজকার অভিযান', 'Practice daily routines', 'রোজকার কাজ শিখি'],
] as const
const starKinds = new Set<Usage['kind']>(['talk', 'play', 'story', 'adventure', 'confirmed'])
const sections = [
  ['home', 'Home', 'হোম'],
  ['words', 'My words', 'আমার শব্দ'],
  ['stars', 'My stars', 'আমার তারা'],
  ['caregiver', 'Caregiver', 'অভিভাবক'],
  ['listen', 'Listen', 'শোনো'],
] as const
const appNavigation = [
  ['home', 'Home', 'হোম', 'home'],
  ['words', 'My Words', 'আমার শব্দ', 'words'],
  ['talk', 'Understand Me', 'আমাকে বোঝো', 'talk'],
  ['play', 'Play Lab', 'খেলার ঘর', 'play'],
  ['story', 'Stories', 'গল্প', 'story'],
  ['stars', 'My Day', 'আমার দিন', 'adventure'],
  ['listen', 'Listen', 'শোনো', 'listen'],
] as const
const pageHeadings = [
  ['home', 'Home', 'হোম'],
  ['words', 'My words', 'আমার শব্দ'],
  ['stars', 'My stars', 'আমার তারা'],
  ['caregiver', 'Caregiver', 'অভিভাবক'],
  ['listen', 'Listen', 'শোনো'],
  ['talk', 'Understand Me', 'আমাকে বোঝো'],
  ['play', 'Play Lab', 'খেলার ঘর'],
  ['story', 'Storytime', 'গল্পের আসর'],
  ['adventure', 'Everyday Adventures', 'রোজকার অভিযান'],
] as const
type Page = string
function hashValue(): string {
  return location.hash.slice(1)
}
function pageFromHash(): Page {
  const value = hashValue().split('/')[0]
  return [...sections, ...activities].find((row) => row[0] === value)?.[0] || value || 'welcome'
}
function StarIcon({ size = 22 }: { size?: number }) {
  return <Star size={size} fill="#ffcc48" color="#efa91e" aria-hidden="true" />
}
function SpriteArt({
  sheet,
  col,
  row,
  className = '',
}: {
  sheet: string
  col: number
  row: number
  className?: string
}) {
  const isGames = sheet === 'games'
  return (
    <span
      className={'sprite-art ' + className}
      aria-hidden="true"
      style={{
        backgroundImage: `url(/${sheet}.png)`,
        backgroundSize: isGames ? '300% 200%' : '300% 300%',
        backgroundPosition: `${col * 50}% ${row * (isGames ? 100 : 50)}%`,
      }}
    />
  )
}
function Language({ lang, choose }: { lang: Lang; choose: (value: Lang) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    function close(e: Event) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('focusin', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('focusin', close)
    }
  }, [])
  return (
    <div
      ref={ref}
      className="language"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setOpen(false)
          ref.current?.querySelector('button')?.focus()
        }
      }}
    >
      <button className="lang-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Globe2 size={20} />
        {lang === 'bn' ? 'বাংলা' : 'English'}
        <ChevronDown size={16} />
      </button>
      {open && (
        <div className="lang-list">
          {(['en', 'bn'] as const).map((l) => (
            <button
              key={l}
              lang={l}
              onClick={() => {
                choose(l)
                setOpen(false)
              }}
            >
              {l === 'bn' ? 'বাংলা' : 'English'}
              {lang === l && <Check size={18} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
function QuickDialog({
  tile,
  lang,
  dismiss,
  say,
  add,
}: {
  tile: Tile
  lang: Lang
  dismiss: () => void
  say: () => void
  add: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [said, setSaid] = useState(false)
  const [failure, setFailure] = useState(false)
  const t = (en: string, bn: string) => (lang === 'bn' ? bn : en)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      aria-labelledby="quick-message"
      ref={ref}
      onCancel={dismiss}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss()
      }}
    >
      <div className="quick-dialog">
        <button className="close" aria-label={t('Close', 'বন্ধ করো')} onClick={dismiss}>
          <X />
        </button>
        <Picture icon={tile.icon} />
        <h2 id="quick-message">{tile[lang] || tile.en}</h2>
        <button
          className="primary"
          onClick={() => {
            if (!said) say()
            setSaid(true)
            setFailure(false)
            readAloud(tile[lang] || tile.en, lang, () => setFailure(true))
          }}
        >
          <Volume2 />
          {said ? t('Say again', 'আবার বলো') : t('Say it', 'বলো')}
        </button>
        {failure && (
          <p role="status">
            {t('No matching voice. Show this message instead.', 'এই ভাষার কণ্ঠ পাওয়া যায়নি। এই লেখাটি দেখাও।')}
          </p>
        )}
        <button className="link-btn" onClick={add}>
          {t('Add to message', 'বার্তায় যোগ করো')}
          <ArrowRight size={18} />
        </button>
      </div>
    </dialog>
  )
}

function HowDialog({ lang, dismiss }: { lang: Lang; dismiss: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const t = (en: string, bn: string) => (lang === 'bn' ? bn : en)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      className="how-dialog"
      aria-labelledby="how-title"
      ref={ref}
      onCancel={dismiss}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss()
      }}
    >
      <div className="how-content">
        <button className="close" aria-label={t('Close', 'বন্ধ করো')} onClick={dismiss}>
          <X />
        </button>
        <h2 id="how-title">{t('How it Works', 'এটি যেভাবে কাজ করে')}</h2>
        <p>{t('A little practice, led by the child.', 'শিশুর নেতৃত্বে একটু অনুশীলন।')}</p>
        <ol>
          <li>
            <strong>{t('Choose a picture', 'একটি ছবি বেছে নাও')}</strong>
            <span>{t('Find a word or message that feels right.', 'মনের মতো একটি শব্দ বা বার্তা খুঁজে নাও।')}</span>
          </li>
          <li>
            <strong>{t('Play and practice', 'খেলো ও অনুশীলন করো')}</strong>
            <span>{t('Try games, stories, and everyday routines together.', 'একসাথে খেলা, গল্প ও রোজকার কাজ অনুশীলন করো।')}</span>
          </li>
          <li>
            <strong>{t('Let your voice be heard', 'নিজের কথা শোনাও')}</strong>
            <span>{t('Build a message and choose when to say it aloud.', 'একটি বার্তা বানাও, আর কখন তা বলবে নিজেই বেছে নাও।')}</span>
          </li>
        </ol>
      </div>
    </dialog>
  )
}

function App() {
  const [hash, setHash] = useState(hashValue)
  const [page, setPage] = useState<Page>(pageFromHash)
  const [lang, setLang] = useState<Lang>(localRead('lv-lang') === 'bn' ? 'bn' : 'en')
  const [state, setState] = useState<State>()
  const [failed, setFailed] = useState(false)
  const [toast, setToast] = useState('')
  const [quick, setQuick] = useState<Tile>()
  const [initial, setInitial] = useState<Tile>()
  const [how, setHow] = useState(false)
  const [calm, setCalm] = useState(() => localRead('lv-calm') === 'yes')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const queue = useRef(Promise.resolve<unknown>(null))
  const t = (en: string, bn: string) => (lang === 'bn' ? bn : en)
  function notify(message: string) {
    clearTimeout(timer.current)
    setToast(message)
    timer.current = setTimeout(() => setToast(''), 3500)
  }
  const post = useCallback<Post>((path, data = {}) => {
    const next = queue.current
      .then(() => request<State>(path, data))
      .then((s) => {
        if (path === '/reset') localSave('lv-stories', '[]')
        setState(s)
        return s
      })
    queue.current = next.catch(() => {})
    return next
  }, [])
  useEffect(() => {
    request<State>('/state')
      .then((s) => {
        if (s.unlocked) return post('/lock')
        setState(s)
      })
      .catch(() => setFailed(true))
    window.speechSynthesis?.getVoices()
    const change = () => {
      const next = pageFromHash()
      if (next !== 'words') setInitial(undefined)
      setQuick(undefined)
      setToast('')
      setPage(next)
      setHash(hashValue())
      stopSpeech()
      window.scrollTo(0, 0)
      document.querySelector('main')?.focus({ preventScroll: true })
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [post])
  useEffect(() => {
    if (page !== 'caregiver') return
    return () => {
      void post('/lock').catch(() => location.reload())
    }
  }, [page, post])
  useEffect(() => {
    if (!state?.unlocked || page !== 'caregiver') return
    const lock = () => {
      void post('/lock').catch(() => location.reload())
    }
    const id = setTimeout(lock, 15 * 60 * 1000)
    const hide = () => {
      if (document.visibilityState === 'hidden') lock()
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      clearTimeout(id)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [state, page, post])
  useEffect(() => { configureSpeech(Boolean(state?.consent?.speech)) }, [state?.consent?.speech])
  const heading =
    pageHeadings.find((row) => row[0] === page) ||
    (page === 'welcome' ? ['welcome', 'Welcome', 'স্বাগতম'] : ['', 'LittleVoice', 'লিটলভয়েস'])
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = t(heading[1], heading[2]) + ' · LittleVoice'
  }, [lang, page])
  useEffect(() => {
    document.body.classList.toggle('calm', calm)
  }, [calm])
  function chooseCalm(value: boolean) {
    localSave('lv-calm', value ? 'yes' : 'no')
    setCalm(value)
  }
  function go(dest: Page) {
    location.hash = dest
  }
  function speak(text: string) {
    readAloud(text, lang, () =>
      notify(
        t(
          'No matching voice available. You can show the message instead.',
          'এই ভাষার কণ্ঠ পাওয়া যায়নি। লেখাটি দেখাতে পারো।',
        ),
      ),
    )
  }
  const record: RecordEvent = (kind, word, detail) => {
    void post('/event', { kind, word, ...detail }).catch(() =>
      notify(t('Couldn’t save this activity.', 'কাজটি সংরক্ষণ করা যায়নি।')),
    )
  }
  if (!state)
    return (
      <div className="loading" role="status">
        <img src="/logo.svg" width="58" alt="LittleVoice" />
        {failed ? (
          <>
            <p>{t('LittleVoice can’t reach the local server.', 'স্থানীয় সার্ভারে সংযোগ করা যাচ্ছে না।')}</p>
            <button className="primary" onClick={() => location.reload()}>
              {t('Retry', 'আবার চেষ্টা')}
            </button>
          </>
        ) : (
          <p>{t('Getting ready…', 'প্রস্তুত হচ্ছে…')}</p>
        )}
      </div>
    )
  const words = tiles(state.words)
  const name = lang === 'bn' && state.name === 'Rumi' ? 'রুমি' : state.name
  const count = (n: number) => n.toLocaleString(lang)
  const today = state.events.filter(
    (e) => starKinds.has(e.kind) && new Date(e.at).toDateString() === new Date().toDateString(),
  )
  const props = { lang, words, speak, record, learning: state.learning }
  const label = (id: string) => {
    const w = words.find((w) => w.id === id)
    return w ? title(w, lang) : t('Removed word', 'মুছে ফেলা শব্দ')
  }
  const dashboardWords = ['water', 'food', 'play', 'more']
    .map((id) => words.find((word) => word.id === id))
    .filter((word): word is Tile => Boolean(word))
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.querySelector('main')?.focus()
        }}
      >
        {t('Skip to content', 'মূল অংশে যাও')}
      </a>
      {page !== 'welcome' && (
        <header className="app-header">
          <div className="shell topbar">
            <a className="brand" href="#home" aria-label="LittleVoice">
              <Wordmark />
            </a>
            <a
              className="stars-pill"
              href="#stars"
              aria-label={t('My stars', 'আমার তারা')}
            >
              <StarIcon size={19} />
              <span className="stars-count">{count(today.length)}</span>
              <span className="stars-label">{t('My Stars', 'আমার তারা')}</span>
            </a>
            <div className="tools">
              <Language
                lang={lang}
                choose={(l) => {
                  stopSpeech()
                  localSave('lv-lang', l)
                  setLang(l)
                }}
              />
              <a
                className="parent-btn"
                href="#caregiver"
                aria-current={page === 'caregiver' ? 'page' : undefined}
                aria-label={t('Caregiver', 'অভিভাবক')}
              >
                <Settings size={19} />
                <span>{t('Caregiver', 'অভিভাবক')}</span>
              </a>
            </div>
          </div>
          {page !== 'home' && (
            <nav className="shell app-nav" aria-label={t('Main', 'মূল মেনু')}>
              {appNavigation.map(([id, en, bn, destination]) => (
                <a
                  key={id}
                  href={'#' + destination}
                  aria-current={page === destination ? 'page' : undefined}
                >
                  {t(en, bn)}
                </a>
              ))}
            </nav>
          )}
        </header>
      )}
      <main
        className={
          page === 'welcome' ? 'shell landing-main' : page === 'home' ? 'shell dashboard-main' : 'shell'
        }
        tabIndex={-1}
        id="main"
      >
        {page === 'welcome' && (
          <section className="landing" aria-labelledby="landing-title">
            <header className="landing-toolbar">
              <a className="landing-brand" href="#home" aria-label="LittleVoice — Explore the app">
                <Wordmark />
              </a>
              <Language
                lang={lang}
                choose={(l) => {
                  stopSpeech()
                  localSave('lv-lang', l)
                  setLang(l)
                }}
              />
            </header>
            <div className="landing-layout">
              <div className="landing-copy">
                <span className="landing-eyebrow">
                  {t('EVERY VOICE MATTERS', 'প্রতিটি কণ্ঠ গুরুত্বপূর্ণ')}
                </span>
                <h1 id="landing-title">
                  {t('Give Every Child', 'প্রতিটি শিশুর')}
                  <br />
                  {t('a Bright Voice', 'উজ্জ্বল কণ্ঠ')}
                  <span aria-hidden="true">✦</span>
                </h1>
                <p>
                  {t(
                    'Choose pictures, play together and tell stories in English and Bangla.',
                    'ছবি বেছে নাও, একসাথে খেলো এবং ইংরেজি ও বাংলায় গল্প বলো।',
                  )}
                </p>
                <nav className="landing-features" aria-label={t('Explore activities', 'কাজ বেছে নাও')}>
                  <a className="feature-words" href="#words">
                    {t('Picture Words', 'ছবির শব্দ')}
                  </a>
                  <a className="feature-talk" href="#talk">
                    {t('Understand Me', 'আমাকে বোঝো')}
                  </a>
                  <a className="feature-stories" href="#story">
                    {t('Stories', 'গল্প')}
                  </a>
                  <a className="feature-play" href="#play">
                    {t('Play Lab', 'খেলার ঘর')}
                  </a>
                </nav>
                <div className="landing-actions">
                  <a className="landing-explore" href="#home">
                    {t('Explore the App', 'অ্যাপটি দেখো')}
                  </a>
                  <button className="landing-how" onClick={() => setHow(true)}>
                    {t('How it Works', 'এটি যেভাবে কাজ করে')}
                  </button>
                </div>
              </div>
              <aside className="landing-card">
                <Wordmark className="logoart" />
                <img
                  src="/friends.png"
                  alt={t(
                    'A bear, frog, deer, rabbit and fox playing together',
                    'ভালুক, ব্যাঙ, হরিণ, খরগোশ ও শিয়াল একসাথে খেলছে',
                  )}
                  draggable={false}
                />
                <div className="landing-card-actions">
                  <a className="landing-caregiver" href="#caregiver">
                    {t('Caregiver', 'অভিভাবক')}
                  </a>
                  <a className="landing-start" href="#words">
                    {t('Start', 'শুরু')}
                  </a>
                </div>
              </aside>
            </div>
          </section>
        )}
        {page !== 'home' && page !== 'welcome' && !['play', 'story', 'adventure'].includes(page) && (
          <div className="page-heading">
            <button
              className="back"
              onClick={() => go('home')}
              aria-label={t('Back to Home', 'হোমে ফিরে যাও')}
            >
              <ArrowLeft />
            </button>
            <h1>{t(heading[1], heading[2])}</h1>
          </div>
        )}
        {page === 'home' && (
          <section className="dashboard" aria-label={t('LittleVoice home', 'লিটলভয়েস হোম')}>
            <p className="sr-only hello">{t('Hello, ', 'হ্যালো, ')}{name}</p>
            <section className="dashboard-words" aria-labelledby="dashboard-words-title">
              <div className="dashboard-heading">
                <h1 id="dashboard-words-title">{t('My Words', 'আমার শব্দ')}</h1>
                <a href="#words">
                  {t('All', 'সব')} {count(words.length)}
                  <ArrowRight size={18} aria-hidden="true" />
                </a>
              </div>
              <div className="pick-picture">
                <span>{t('Pick a picture', 'একটি ছবি বেছে নাও')}</span>
                <button
                  aria-label={t('Browse all words', 'সব শব্দ দেখো')}
                  onClick={() => go('words')}
                >
                  <Plus size={21} />
                </button>
              </div>
              <div className="word-grid dashboard-word-grid">
                {dashboardWords.map((word) => (
                  <button className={'word word-' + word.id} key={word.id} onClick={() => setQuick(word)}>
                    <Picture icon={word.icon} />
                    <span>{title(word, lang)}</span>
                  </button>
                ))}
              </div>
            </section>
            <div className="dashboard-features">
              <a className="dashboard-feature story-feature" href="#story">
                <h2>{t('Tell a Story', 'গল্প বলি')}</h2>
                <div className="dashboard-feature-body">
                  <SpriteArt sheet="pages" col={1} row={1} className="dashboard-feature-art" />
                  <span className="dashboard-feature-cta">
                    {t('Read story', 'গল্প পড়ো')}
                    <ArrowRight size={17} aria-hidden="true" />
                  </span>
                </div>
              </a>
              <a className="dashboard-feature play-feature" href="#play">
                <h2>{t('Play Together', 'একসাথে খেলি')}</h2>
                <div className="dashboard-feature-body">
                  <SpriteArt sheet="kids" col={2} row={0} className="dashboard-feature-art" />
                  <span className="dashboard-feature-cta">
                    {t('Let’s play', 'চলো খেলি')}
                    <ArrowRight size={17} aria-hidden="true" />
                  </span>
                </div>
              </a>
            </div>
            <nav className="dashboard-actions" aria-label={t('Quick actions', 'দ্রুত কাজ')}>
              <a className="dashboard-action listen-action" href="#listen">
                <span>{t('Listen', 'শোনো')}</span>
                <SpriteArt sheet="kids" col={2} row={1} />
              </a>
              <a className="dashboard-action speak-action" href="#words">
                <span>{t('Speak', 'বলো')}</span>
                <SpriteArt sheet="games" col={2} row={0} />
              </a>
              <a className="dashboard-action day-action" href="#adventure">
                <span>{t('My Day', 'আমার দিন')}</span>
                <SpriteArt sheet="kids" col={0} row={2} />
              </a>
              <a className="dashboard-action understand-action" href="#talk">
                <span>{t('Understand', 'বোঝো')}</span>
                <SpriteArt sheet="kids" col={0} row={0} />
              </a>
              <a className="dashboard-action stars-action" href="#stars">
                <span>{t('My Stars', 'আমার তারা')}</span>
                <span className="dashboard-star-art"><StarIcon size={33} /></span>
              </a>
            </nav>
          </section>
        )}
        <div hidden={page !== 'words'}><Board {...props} initial={initial} change={() => go('talk')} /></div>
        <div hidden={page !== 'talk' && page !== 'listen'}><Understand {...props} mic={state.mic} cloud={state.consent?.speech} active={page === 'talk' || page === 'listen'} post={post} change={() => go('words')} /></div>
        {['play', 'story', 'adventure'].includes(page) && (
          <Experience
            key={page}
            route={hash}
            lang={lang}
            name={name}
            words={words}
            speak={speak}
            record={record}
          />
        )}
        {how && <HowDialog lang={lang} dismiss={() => setHow(false)} />}
        {page === 'caregiver' && (
          <Caregiver
            lang={lang}
            state={state}
            post={post}
            exit={() => go('home')}
            label={label}
            calm={calm}
            onCalm={chooseCalm}
          />
        )}
        {page === 'stars' && (
          <>
            <section className="panel reward">
              <h2>
                {today.length >= state.goal
                  ? t('You reached your goal!', 'তুমি লক্ষ্য পূরণ করেছ!')
                  : t('Today’s goal', 'আজকের লক্ষ্য')}
              </h2>
              <div className="star-line" aria-hidden="true">
                {Array.from({ length: state.goal }, (_, i) =>
                  i < today.length ? (
                    <StarIcon key={i} size={54} />
                  ) : (
                    <Star key={i} size={54} color="#d6c7a5" />
                  ),
                )}
              </div>
              <h3>
                {count(today.length)} / {count(state.goal)} {t('stars', 'তারা')}
              </h3>
              <p>
                {t(
                  'Choose a message to say or finish an activity to earn a star.',
                  'একটি বার্তা বলো বা কোনো কাজ শেষ করো, আর একটি তারা পেয়ে যাও।',
                )}
              </p>
            </section>
            <div className="section-top">
              <h2>{t('My day', 'আমার দিন')}</h2>
            </div>
            <div className="activity-grid">
              {activities.map(([id, en, bn]) => (
                <a key={id} className={'activity-card summary ' + id} href={'#' + id}>
                  <img src={'/' + id + '.webp'} alt="" />
                  <h3>{t(en, bn)}</h3>
                  <span>
                    <StarIcon />
                    {count(
                      today.filter((e) =>
                        id === 'talk' ? ['confirmed', 'talk'].includes(e.kind) : e.kind === id,
                      ).length,
                    )}
                  </span>
                </a>
              ))}
            </div>
          </>
        )}
      </main>
      {quick && (
        <QuickDialog
          tile={quick}
          lang={lang}
          dismiss={() => setQuick(undefined)}
          say={() => record('talk', quick.id)}
          add={() => {
            setInitial(quick)
            go('words')
          }}
        />
      )}
      <div className="toast" role="status">
        {toast}
      </div>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
