import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Gamepad2,
  WifiOff,
  Check,
  ChevronDown,
  Globe2,
  House,
  LockKeyhole,
  MessageCircleMore,
  Mic,
  Sparkles,
  Star,
  Volume2,
  X,
} from 'lucide-react'
import '@fontsource-variable/nunito'
import '@fontsource-variable/noto-sans-bengali'
import './style.css'
import './home.css'
import { localRead,localSave,type Lang,type AttemptDetail, type Signal, type Usage } from './api'
import {useSession} from './useSession'
import { Picture, tiles, title, type Tile } from './words'
import { readAloud, stopSpeech } from './speech'
import { Board, Understand } from './Talk'
import { Activities } from './Activities'
import { Caregiver } from './Caregiver'
import { Companion, friends } from './Companion'
import './access.css'
import './extras.css'

const Admin = lazy(() => import('./Admin'))

const activities = [
  ['talk', 'Understand Me', 'আমাকে বোঝো', 'Find the words to say', 'কথা খুঁজে নাও'],
  ['play', 'Play Together', 'একসাথে খেলি', 'Play and take turns', 'পালা করে খেলি'],
  ['story', 'Tell a Story', 'গল্প বলি', 'Create your own tale', 'নিজের গল্প বানাও'],
  ['adventure', 'Everyday Adventures', 'রোজকার অভিযান', 'Practice daily routines', 'রোজকার কাজ শিখি'],
] as const
const sections = [
  ['home', 'Home', 'হোম', House],
  ['words', 'My words', 'আমার শব্দ', MessageCircleMore],
  ['stars', 'My stars', 'আমার তারা', Star],
  ['caregiver', 'Caregiver', 'অভিভাবক', LockKeyhole],
  ['admin', 'Administrator', 'প্রশাসক', LockKeyhole],
] as const
const navigation = [
  sections[0],sections[1],
  ['play','Play','খেলি',Gamepad2],
  ['story','Stories','গল্প',BookOpen],
  ['adventure','Routine','রুটিন',CalendarCheck],
] as const
const starKinds = new Set<Usage['kind']>(['talk', 'play', 'story', 'adventure', 'confirmed'])
type Page = (typeof activities)[number][0] | (typeof sections)[number][0]
function pageFromHash(): Page {
  const value = location.hash.slice(1)
  return [...sections, ...activities].find((row) => row[0] === value)?.[0] || 'home'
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
      <button
        className="lang-btn"
        aria-label={lang === 'bn' ? 'বাংলা' : 'English'}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Globe2 size={20} />
        {lang === 'bn' ? 'বাংলা' : 'English'}
        <span className="alt-lang" aria-hidden="true">
          {lang === 'bn' ? '/ English' : '/ বাংলা'}
        </span>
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
  const [page, setPage] = useState<Page>(pageFromHash)
  const {state,post,lang,choose}=useSession()
  const [toast, setToast] = useState('')
  const [quick, setQuick] = useState<Tile>()
  const [initial, setInitial] = useState<Tile>()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const t = (en: string, bn: string) => (lang === 'bn' ? bn : en)
  function notify(message: string) {
    clearTimeout(timer.current)
    setToast(message)
    timer.current = setTimeout(() => setToast(''), 3500)
  }
  useEffect(() => {
    window.speechSynthesis?.getVoices()
    const change = () => {
      const next = pageFromHash()
      if (next !== 'words') setInitial(undefined)
      setQuick(undefined)
      setToast('')
      setPage(next)
      stopSpeech()
      window.scrollTo(0, 0)
      document.querySelector('main')?.focus({ preventScroll: true })
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [post])
  useEffect(()=>{
    if(!state?.preferences.reminder || page!=='home') return
    const check=()=>{
      const now=new Date()
      const key='lv-reminder:'+state.childId
      if(now.toTimeString().slice(0,5)>=state.preferences.reminder && localRead(key)!==now.toDateString() && !document.hidden){
        notify(t('Would you like to practice together?', 'একসাথে একটু অনুশীলন করবে?'))
        localSave(key,now.toDateString())
      }
    }
    check()
    const id=setInterval(check,30_000)
    return ()=>clearInterval(id)
  },[state?.preferences.reminder,state?.childId,lang,page])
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
  const heading = [...sections, ...activities].find((s) => s[0] === page)!
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = t(heading[1], heading[2]) + ' · LittleVoice'
  }, [lang, page])
  function go(dest: Page) {
    location.hash = dest
  }
  function speak(text: string,parts?:{text:string;audio?:string}[]) {
    readAloud(text, lang, () =>
      notify(
        t(
          'No matching voice available. You can show the message instead.',
          'এই ভাষার কণ্ঠ পাওয়া যায়নি। লেখাটি দেখাতে পারো।',
        ),
      ),parts
    )
  }
  function record(kind: Usage['kind'], word?: Usage['word'],detail?:AttemptDetail,signal?:Signal) {
    void post('/event', { kind, word,detail,...signal }).catch(() =>
      notify(t('Couldn’t save this activity.', 'কাজটি সংরক্ষণ করা যায়নি।')),
    )
  }
  if (!state)
    return (
      <div className="loading" role="status">
        <img src="/wordmark.svg" width="240" alt="LittleVoice" />
        <p>{t('Getting ready…', 'প্রস্তুত হচ্ছে…')}</p>
      </div>
    )
  const words = tiles(state.words)
  const name = lang === 'bn' && state.name === 'Rumi' ? 'রুমি' : state.name
  const count = (n: number) => n.toLocaleString(lang)
  const stars = state.events.filter((e) => starKinds.has(e.kind))
  const date = new Date().toDateString()
  const today = stars.filter((e) => new Date(e.at).toDateString() === date)
  const props = { lang, words, speak, record }
  const planPage=state.plan && (['adventure','story'].includes(state.plan.activity)?state.plan.activity:'play')
  const companion=Math.max(0,friends.findIndex(([id])=>id===state.friend))
  const resting=(id:string)=>state.content.off.includes(id)
  const planned=state.plan && activities.find(([id])=>id===planPage)
  // Today's approved plan already has its own badge, so a second suggestion would compete with it.
  const picked=!state.plan && state.learning.interests.some(item=>item.choice!=='hidden')
    ? state.learning.recommendations.find(({activity})=>!resting(activity)) : undefined
  const label = (id: string) => {
    const w = words.find((w) => w.id === id)
    return w ? title(w, lang) : t('Removed word', 'মুছে ফেলা শব্দ')
  }
  return (
    <>
      <div className="sky" aria-hidden="true" />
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
            <img src="/wordmark.svg" alt="" />
          </a>
          <nav aria-label={t('Main', 'মূল মেনু')}>
            {navigation.map(([id, en, bn, Icon]) => (
              <a key={id} href={'#' + id} aria-current={page === id ? 'page' : undefined}>
                <Icon size={21} />
                {t(en, bn)}
              </a>
            ))}
          </nav>
          <div className="tools">
            <a className="stars-link" href="#stars" aria-label={t('My stars','আমার তারা')} aria-current={page==='stars'?'page':undefined}><StarIcon/><span>{count(stars.length)}</span></a>
            <Language lang={lang} choose={choose} />
            <a
              className="parent-btn"
              href="#caregiver"
              aria-current={page === 'caregiver' ? 'page' : undefined}
              aria-label={t('Caregiver Area', 'অভিভাবক')}
            >
              <LockKeyhole size={19} />
              <span>{t('Caregiver Area', 'অভিভাবক')}</span>
            </a>
          </div>
        </div>
      </header>
      <main className="shell" tabIndex={-1} id="main" data-page={page} key={state.childId}>
        {state.offline && <div className="offline" role="status"><WifiOff size={18}/>{t('Offline · pictures and activities are ready','অফলাইন · ছবি ও খেলা চালু আছে')} <button className="link-btn" onClick={()=>void post('/state')}>{t('Retry','আবার চেষ্টা')}</button></div>}
        {page !== 'home' && (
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
            <section className="welcome" data-friend={state.friend}>
              {companion!==0 && <img className="other-friend" src={'/scene-'+(companion*3)+'.webp'} alt={t(friends[companion][1],friends[companion][2])}/>}
              <div className="welcome-copy">
                <h1>
                  <span className="greeting">
                    <span aria-hidden="true">👋</span>
                    <span>
                      {t('Hello, ', 'হ্যালো, ')}
                      {name}!
                    </span>
                  </span>
                  {t('What would you like', 'আজ তুমি কী')} <br />
                  {t('to do today?', 'করতে চাও?')}
                </h1>
                <button className="lets-talk" onClick={() => go('words')}>
                  <Mic size={25} />
                  {t('Let’s talk!', 'চলো কথা বলি!')}
                  <ArrowRight size={24} strokeWidth={3} />
                </button>
              </div>
            </section>
            <section>
              <div className="section-top">
                <h2>
                  {t('Choose an activity', 'একটি কাজ বেছে নাও')} <Sparkles aria-hidden="true" />
                </h2>
                <button className="today" onClick={() => go('stars')}>
                  <StarIcon size={20} />
                  {lang === 'bn'
                    ? 'আজ ' + count(today.length) + 'টি তারা'
                    : count(today.length) + (today.length === 1 ? ' star today' : ' stars today')}
                </button>
              </div>
              <div className="activity-grid">
                {activities.filter(([id])=>!resting(id)).map(([id, en, bn, desc, descBn]) => (
                  <a key={id} href={'#' + id} className={'activity-card ' + id}>
                    {planPage===id && <span className="recommended"><StarIcon size={15}/>{t('Today’s plan','আজকের কাজ')}</span>}
                    <div className="activity-art">
                      <img src={'/' + id + '.webp'} alt="" draggable={false} />
                    </div>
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
            {picked && (
              <section className="picked panel">
                <Sparkles size={30} aria-hidden="true" />
                <div>
                  <h2>{t('Picked for ' + name, name + 'র জন্য বেছে নেওয়া')}</h2>
                  <p>{t(...picked.reason)}</p>
                </div>
                <button className="primary" onClick={() => go(picked.activity)}>
                  {t(...picked.label)}
                  <ArrowRight size={19} />
                </button>
              </section>
            )}
            <section className="quick">
              <div className="section-top">
                <h2>
                  {t('Quick words', 'দরকারি শব্দ')} <Volume2 aria-hidden="true" />
                </h2>
                <a className="link-btn" href="#words">
                  {t('See all words', 'সব শব্দ')}
                  <ArrowRight size={18} />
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
        {page === 'words' && <Board {...props} favorites={state.favorites} signs={state.content.signs} initial={initial} change={() => go('talk')} />}
        {page === 'talk' && <Understand {...props} mic={state.mic && state.consent.record} post={post} change={() => go('words')} />}
        {resting(page) && <div className="panel"><h2>{t('This activity is resting. Pick another one.','এই কাজটি এখন বন্ধ আছে। অন্য একটি বেছে নাও।')}</h2></div>}
        {page === 'admin' && <Suspense fallback={<p role="status">{t('Getting ready…','প্রস্তুত হচ্ছে…')}</p>}><Admin lang={lang}/></Suspense>}
        {(page === 'play' || page === 'story' || page === 'adventure') && !resting(page) && (
          <Activities
            key={page}
            mode={page}
            lang={lang}
            name={name}
            words={words}
            speak={speak}
            state={state}
            post={post}
            observe={(kind, { word, ...signal }) => record(kind, word, undefined, signal)}
            onComplete={(detail) => record(page,undefined,detail)}
          />
        )}
        {page === 'caregiver' && (
          <Caregiver
            speak={speak}
            lang={lang}
            state={state}
            post={post}
            exit={() => go('home')}
            label={label}
            name={name}
            stars={today.length}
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
            <Companion lang={lang} state={state} post={post} today={today.length} speak={speak}
              fail={()=>notify(t('Reconnect to change your friend','বন্ধু বদলাতে আবার সংযোগ করো'))}
              suggestion={planned?{href:'#'+planned[0],label:t(planned[1],planned[2])}:undefined}/>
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
