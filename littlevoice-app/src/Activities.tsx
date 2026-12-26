import { friends, storyPages } from './activityContent.mjs'
import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookHeart,
  Check,
  Flower2,
  Footprints,
  Hand,
  Heart,
  type LucideIcon,
  MapPin,
  PawPrint,
  Search,
  ShieldCheck,
  Smile,
  Sparkles,
  Trash2,
  Trees,
  Volume2,
  Waves,
} from 'lucide-react'
import { localRead, localSave, type Theme } from './api'
import { suggest } from './suggest'
import { stopSpeech } from './speech'
import { Play } from './Games'
import { Adventure } from './Routines'
import { ActivityArt, Controls, Progress, translate, type Props, type Pair } from './ActivityUI'
import { friendIds, placeIds, FriendArt } from './FriendArt'
import './activities.css'
export { RoutineEditor } from './Routines'

const places: Pair[] = [
  ['Forest', 'বন'],
  ['Beach', 'সৈকত'],
  ['Garden', 'বাগান'],
]
const moods: Pair[] = [
  ['Happy', 'খুশি'],
  ['Curious', 'কৌতূহলী'],
  ['Brave', 'সাহসী'],
]
const prompts: { label: Pair; icon: LucideIcon; items: Pair[]; symbols?: LucideIcon[] }[] = [
  { label: ['Who is in your story?', 'তোমার গল্পে কে আছে?'], icon: PawPrint, items: friends },
  {
    label: ['Where do they go?', 'কোথায় যাবে?'],
    icon: MapPin,
    items: places,
    symbols: [Trees, Waves, Flower2],
  },
  {
    label: ['How do they feel?', 'কেমন লাগছে?'],
    icon: Heart,
    items: moods,
    symbols: [Smile, Search, ShieldCheck],
  },
]
type StoryKey = [number, number, number]
const library: [StoryKey, Pair][] = [
  [
    [0, 0, 0],
    ['Tapping leaves', 'পাতার শব্দ'],
  ],
  [
    [1, 1, 1],
    ['The pink shell', 'গোলাপি ঝিনুক'],
  ],
  [
    [2, 2, 2],
    ['Under a flower', 'ফুলের নিচে'],
  ],
]
function savedStories(storageKey: string): StoryKey[] {
  try {
    const data = JSON.parse(localRead(storageKey))
    return Array.isArray(data)
      ? data.filter(
          (row) => Array.isArray(row) && row.length === 3 && row.every((n) => [0, 1, 2].includes(n)),
        )
      : []
  } catch {
    return []
  }
}
function picture([animal, place]: StoryKey, className?: string, label?: string) {
  return <FriendArt friend={friendIds[animal]} place={placeIds[place]} className={className} label={label} />
}
const storyTags: Theme[] = ['animals', 'nature', 'feelings']
function Story({ lang, name, speak, observe, onComplete, state }: Props) {
  const t = translate(lang)
  const plan = state.plan?.activity === 'story' ? state.plan : null
  const level = plan?.level ?? 2
  const storageKey = 'lv-stories:' + state.childId
  const [key, choose] = useState<StoryKey>(() => {
    const { friend, place, mood } = state.learning.story
    return [friend, place, mood]
  })
  const [idea, setIdea] = useState<Pair>()
  const [busy, setBusy] = useState(false)
  async function surprise() {
    setBusy(true)
    const { story } = await suggest('story', state)
    choose([story.friend, story.place, story.mood])
    setIdea(story.line)
    setBusy(false)
  }
  const [page, setPage] = useState(-1)
  const [saved, save] = useState<StoryKey[]>(() => (state.consent.history ? savedStories(storageKey) : []))
  const [highlight, mark] = useState<number>()
  const [answer, setAnswer] = useState<number>()
  const [ending, setEnding] = useState<number>()
  const [cue, setCue] = useState(false)
  const [picked, setPicked] = useState(false)
  function turn(next: number) {
    stopSpeech()
    setPage(next)
    setAnswer(undefined)
    mark(undefined)
    if (next === -1) {
      setEnding(undefined)
      setPicked(false)
      setCue(false)
    }
  }
  const [storageError, showError] = useState(false)
  const [animal, place, mood] = key
  const hero = t(...friends[animal])
  const bookTitle = ([a, p, m]: StoryKey) => [t(...friends[a]), t(...places[p]), t(...moods[m])].join(' · ')
  function toggle(book: StoryKey) {
    const next = saved.some((s) => String(s) === String(book))
      ? saved.filter((s) => String(s) !== String(book))
      : [book, ...saved]
    save(next)
    if (state.consent.history) localSave(storageKey, JSON.stringify(next))
    showError(!state.consent.history || localRead(storageKey) !== JSON.stringify(next))
  }
  const isSaved = saved.some((s) => String(s) === String(key))
  const warning = storageError && (
    <div role="alert">
      {t('Your changes will only last while this page is open.', 'এই পাতা বন্ধ করলে পরিবর্তনগুলো থাকবে না।')}
    </div>
  )
  const scene = (
    <ActivityArt>
      {picture(key, 'scene', page === -1 ? hero + ' · ' + t(...places[place]) : bookTitle(key))}
    </ActivityArt>
  )
  if (page === -1)
    return (
      <div className="story-builder">
        <div className="story-layout">
          {scene}
          <div className="story-tools">
            {prompts.map(({ items, label, icon: Icon, symbols }, i) => (
              <fieldset key={i}>
                <legend>
                  <Icon size={20} aria-hidden="true" />
                  {t(...label)}
                </legend>
                <div>
                  {items.map((item, j) => {
                    const ItemIcon = symbols?.[j]
                    return (
                      <button
                        key={j}
                        aria-pressed={key[i] === j}
                        onClick={() => {
                          const next: StoryKey = [...key]
                          next[i] = j
                          choose(next)
                          setIdea(undefined)
                          observe('choice', { tag: storyTags[i], level: j })
                        }}
                      >
                        {ItemIcon ? (
                          <ItemIcon aria-hidden="true" size={20} />
                        ) : (
                          picture([j, place, mood] as StoryKey)
                        )}
                        {t(...item)}
                        {key[i] === j && (
                          <Check aria-hidden="true" className="selected" size={19} strokeWidth={4} />
                        )}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            ))}
            {idea && (
              <p className="act-picked" role="status">
                <Sparkles size={17} aria-hidden="true" />
                <span>
                  {state.learning.interests.some((item) => item.choice !== 'hidden') &&
                    t('Chosen from what ' + name + ' enjoys. ', name + 'র পছন্দ থেকে বেছে নেওয়া। ')}
                  {t(...idea)}
                </span>
              </p>
            )}
            <div className="act-actions">
              <button className="primary" onClick={() => turn(0)}>
                <Sparkles />
                {t('Create my story', 'আমার গল্প বানাও')}
              </button>
              <button className="secondary" disabled={busy} onClick={() => void surprise()}>
                <Sparkles />
                {t('Surprise me', 'নতুন করে বানাও')}
              </button>
            </div>
          </div>
        </div>
        <section className="story-library">
          <h3>{t('Pick a story', 'গল্প বেছে নাও')}</h3>
          <div>
            {library.map(([book, title]) => (
              <button
                key={String(book)}
                className="word"
                onClick={() => {
                  choose(book)
                  turn(0)
                }}
              >
                {picture(book)}
                {t(...title)}
              </button>
            ))}
          </div>
        </section>
        {warning}
        {saved.length > 0 && (
          <section className="books">
            <h3>
              <BookHeart />
              {t('Saved stories', 'আমার গল্পগুলো')}
            </h3>
            {saved.map((s) => (
              <div key={String(s)}>
                <button
                  onClick={() => {
                    choose(s)
                    turn(0)
                  }}
                >
                  {picture(s)}
                  {bookTitle(s)}
                </button>
                <button aria-label={t('Remove ', 'মুছি ') + bookTitle(s)} onClick={() => toggle(s)}>
                  <Trash2 size={20} />
                </button>
              </div>
            ))}
          </section>
        )}
      </div>
    )
  const scripts = storyPages(key, level, ending === 1).map((lines) => lines.map((pair) => t(...pair)))
  const question =
    page === 0
      ? t('Who went for a walk?', 'কে হাঁটতে গিয়েছিল?')
      : page === 1
        ? t('Let’s …', 'চলো …')
        : t('What happened first?', 'আগে কী হয়েছিল?')
  const choices =
    page === 0
      ? friends.map((pair, i) => ({ label: t(...pair), art: picture([i, place, mood] as StoryKey) }))
      : page === 1
        ? [
            { label: t('Dance', 'নাচি'), art: <Sparkles /> },
            { label: t('Clap', 'হাততালি দিই'), art: <Hand /> },
          ]
        : [
            { label: t('A new friend', 'নতুন বন্ধু'), art: <PawPrint /> },
            { label: t('A walk', 'হাঁটতে যাওয়া'), art: <Footprints /> },
          ]
  const target = page === 0 ? animal : 1
  const showQuestion = page === 1 || level === 3 || (level === 2 && page === 0)
  return (
    <div className="story-layout">
      {scene}
      <div className="book-page">
        <Controls
          lang={lang}
          back={t('My stories', 'আমার গল্পগুলো')}
          menu={() => turn(-1)}
          skip={() => turn(page === 2 ? -1 : page + 1)}
          pause={() => mark(undefined)}
        />
        <Progress step={page + 1} total={3} />
        <span className="act-tag">
          {t('Page ', 'পাতা ')}
          {(page + 1).toLocaleString(lang)} / {scripts.length.toLocaleString(lang)}
        </span>
        <p aria-live="polite">
          {scripts[page].map((line, i) => (
            <button
              key={i}
              className="story-line"
              data-active={
                highlight === i ||
                highlight === -1 ||
                (plan?.cue === 'model' && highlight === undefined && i === 0)
              }
              onClick={() => {
                mark(i)
                setCue(true)
                speak(line)
              }}
            >
              {line}{' '}
            </button>
          ))}
        </p>
        <div className="act-actions">
          <button
            className="secondary"
            onClick={() => {
              mark(-1)
              speak(
                scripts[page].join(' '),
                scripts[page].map((text) => ({ text })),
              )
            }}
          >
            <Volume2 />
            {t('Read aloud', 'শোনো')}
          </button>
          <button className="secondary" aria-pressed={isSaved} onClick={() => toggle(key)}>
            <Heart fill={isSaved ? '#eb758a' : 'none'} />
            {isSaved ? t('Saved', 'রাখা আছে') : t('Save', 'রাখি')}
          </button>
        </div>
        {warning}
        {showQuestion && (
          <div className="story-prompt">
            <h3>{question}</h3>
            <div>
              {choices.map(({ label, art }, i) => (
                <button
                  key={i}
                  aria-pressed={(page === 1 ? ending : answer) === i}
                  data-hint={plan?.cue === 'picture' && page !== 1 && i === target}
                  onClick={() => {
                    setPicked(true)
                    if (page === 1) setEnding(i)
                    else setAnswer(i)
                  }}
                >
                  {art}
                  {label}
                </button>
              ))}
            </div>
            <span role="status">
              {answer !== undefined &&
                page !== 1 &&
                (answer === target
                  ? t('That’s it!', 'ঠিক ধরেছ!')
                  : t('Look back at the first page.', 'প্রথম পাতা আরেকবার দেখো।'))}
            </span>
          </div>
        )}
        <div className="act-actions">
          {page > 0 && (
            <button className="secondary" onClick={() => turn(page - 1)}>
              <ArrowLeft />
              {t('Back', 'আগের পাতা')}
            </button>
          )}
          <button
            className="primary"
            onClick={() => {
              if (page === 2) {
                onComplete({
                  activity: 'story',
                  mode: picked ? 'picture' : 'touch',
                  cue: cue || Boolean(plan && plan.cue !== 'none'),
                  level,
                })
                turn(-1)
              } else turn(page + 1)
            }}
          >
            {page === 2 ? t('Finish story', 'গল্প শেষ') : t('Next page', 'পরের পাতা')}
            <ArrowRight />
          </button>
        </div>
      </div>
    </div>
  )
}

export function Activities(props: Props) {
  useEffect(() => () => stopSpeech(), [])
  const Activity = { play: Play, story: Story, adventure: Adventure }[props.mode]
  return (
    <div className="practice" data-mode={props.mode}>
      <Activity key={props.state.childId} {...props} />
    </div>
  )
}
