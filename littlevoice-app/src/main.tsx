import { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Globe2,
  Grid2X2,
  House,
  MessageCircleMore,
  Sparkles,
  Star,
  UserRound,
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
  ['home', 'Home', 'হোম', House],
  ['words', 'My words', 'আমার শব্দ', Grid2X2],
  ['stars', 'My stars', 'আমার তারা', Star],
  ['caregiver', 'Caregiver', 'অভিভাবক', UserRound],
] as const
type Page = string
function hashValue(): string {
  return location.hash.slice(1)
}
function pageFromHash(): Page {
  const value = hashValue().split('/')[0]
  return [...sections, ...activities].find((row) => row[0] === value)?.[0] || value || 'home'
}
function StarIcon({ size = 22 }: { size?: number }) {
  return <Star size={size} fill="#ffcc48" color="#efa91e" aria-hidden="true" />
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

function App() {
  const [hash, setHash] = useState(hashValue)
  const [page, setPage] = useState<Page>(pageFromHash)
  const [lang, setLang] = useState<Lang>(localRead('lv-lang') === 'bn' ? 'bn' : 'en')
  const [state, setState] = useState<State>()
  const [failed, setFailed] = useState(false)
  const [toast, setToast] = useState('')
  const [quick, setQuick] = useState<Tile>()
  const [initial, setInitial] = useState<Tile>()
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
  const heading = [...sections, ...activities].find((s) => s[0] === page) || ['', 'LittleVoice', 'লিটলভয়েস']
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
      <header className="app-header">
        <div className="shell topbar">
          <a className="brand" href="#home" aria-label="LittleVoice">
            <Wordmark />
          </a>
          <nav aria-label={t('Main', 'মূল মেনু')}>
            {sections.slice(0, 3).map(([id, en, bn, Icon]) => (
              <a key={id} href={'#' + id} aria-current={page === id ? 'page' : undefined}>
                <Icon size={21} />
                {t(en, bn)}
              </a>
            ))}
          </nav>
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
              <UserRound size={20} />
              <span>{t('Caregiver', 'অভিভাবক')}</span>
            </a>
          </div>
        </div>
      </header>
      <main className="shell" tabIndex={-1} id="main">
        {page !== 'home' && !['play', 'story', 'adventure'].includes(page) && (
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
          <>
            <section className="welcome meadow">
              <div className="meadow-scene" aria-hidden="true" />
              <div className="welcome-copy">
                <div className="hello">
                  {t('Hello, ', 'হ্যালো, ')}
                  {name}!
                </div>
                <h1>{t('Give Every Child a Bright Voice', 'প্রতিটি শিশুর উজ্জ্বল কণ্ঠ')}</h1>
                <p>
                  {t(
                    'Point to a picture, build a sentence, and let LittleVoice say it aloud — in English or বাংলা.',
                    'ছবি দেখিয়ে বাক্য বানাও, আর লিটলভয়েসে শুনে নাও — ইংরেজি বা বাংলায়।',
                  )}
                </p>
                <div className="meadow-actions">
                  <button className="primary lets-talk" onClick={() => go('words')}>
                    <MessageCircleMore size={24} />
                    {t('Let’s talk', 'চলো কথা বলি')}
                  </button>
                  <a className="meadow-btn" href="#talk">
                    {t('Understand Me', 'আমাকে বোঝো')}
                    <ArrowRight size={19} />
                  </a>
                </div>
              </div>
              <div className="meadow-card">
                <Wordmark className="logoart" />
                <img className="meadow-friends" src="/friends.png" alt="" draggable={false} />
                <div className="meadow-quick">
                  <a href="#words">{t('Picture Words', 'ছবির শব্দ')}</a>
                  <a href="#play">{t('Play Lab', 'খেলার ঘর')}</a>
                  <a href="#story">{t('Stories', 'গল্প')}</a>
                  <a href="#adventure">{t('Routines', 'রোজকার কাজ')}</a>
                </div>
              </div>
            </section>
            {state.learning.recommendations.length > 0 && (
              <section className="picked panel">
                <Sparkles size={30} aria-hidden="true" />
                <div>
                  <h2>
                    {t('Picked for ' + name, name + 'র জন্য বেছে নেওয়া')}
                    {state.learning.model && (
                      <small>
                        {t(' · shaped by the local model', ' · স্থানীয় মডেলের সাহায্যে')}
                      </small>
                    )}
                  </h2>
                  <p>{t(...state.learning.recommendations[0].reason)}</p>
                </div>
                <button className="primary" onClick={() => go(state.learning.recommendations[0].activity)}>
                  {t(...state.learning.recommendations[0].label)}
                  <ArrowRight size={19} />
                </button>
              </section>
            )}
            <section>
              <div className="section-top">
                <h2>{t('Choose an activity', 'একটি কাজ বেছে নাও')}</h2>
                <button className="today" onClick={() => go('stars')}>
                  <StarIcon size={20} />
                  {count(today.length)} {t(today.length === 1 ? 'star today' : 'stars today', 'টি তারা আজ')}
                </button>
              </div>
              <div className="activity-grid">
                {activities.map(([id, en, bn, desc, descBn]) => (
                  <a key={id} href={'#' + id} className={'activity-card ' + id}>
                    <img src={'/' + id + '.webp'} alt="" draggable={false} />
                    <div className="activity-copy">
                      <h3>{t(en, bn)}</h3>
                      <p>{t(desc, descBn)}</p>
                    </div>
                    <span className="go">
                      <ArrowRight size={21} strokeWidth={2.7} />
                    </span>
                  </a>
                ))}
              </div>
            </section>
            <section className="quick">
              <div className="section-top">
                <h2>{t('Quick words', 'দরকারি শব্দ')}</h2>
                <a className="link-btn" href="#words">
                  {t('See all words', 'সব শব্দ')}
                  <ChevronRight size={19} />
                </a>
              </div>
              <div className="word-grid">
                {words.slice(0, 8).map((w) => (
                  <button className="word" key={w.id} onClick={() => setQuick(w)}>
                    <Picture icon={w.icon} />
                    <span>{title(w, lang)}</span>
                  </button>
                ))}
              </div>
            </section>
          </>
        )}
        <div hidden={page !== 'words'}><Board {...props} initial={initial} change={() => go('talk')} /></div>
        <div hidden={page !== 'talk'}><Understand {...props} mic={state.mic} cloud={state.consent?.speech} active={page === 'talk'} post={post} change={() => go('words')} /></div>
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
