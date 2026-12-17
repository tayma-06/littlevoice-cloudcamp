import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookHeart,
  Check,
  CircleCheck,
  Heart,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  Volume2,
} from 'lucide-react'
import {
  localRead,
  localSave,
  request,
  type GeneratedActivity,
  type Lang,
  type Learning,
  type RecordEvent,
  type Theme,
} from './api'
import { themeForWord } from './learning.mjs'
import { Picture, baseWords, title, type Tile } from './words'
import './activities.css'

type Props = {
  mode: 'play' | 'story' | 'adventure'
  lang: Lang
  name: string
  words: Tile[]
  speak: (line: string) => void
  record: RecordEvent
  learning: Learning
  onComplete: () => void
}
type Pair = [string, string]
const translate = (l: Lang) => (en: string, bn: string) => (l === 'bn' ? bn : en)
function Progress({ step, total }: { step: number; total: number }) {
  return (
    <div className="act-progress" aria-label={step + ' / ' + total}>
      {Array.from({ length: total }, (_, i) => (
        <span className={i < step ? 'filled' : ''} key={i} />
      ))}
    </div>
  )
}
function Finish({ lang, again, menu }: Pick<Props, 'lang'> & { again: () => void; menu: () => void }) {
  const t = translate(lang)
  return (
    <div className="act-finish" role="status">
      <Star size={64} fill="#ffcf4d" stroke="#ecaa18" />
      <h2>{t('You earned a star!', 'তুমি একটি তারা পেয়েছ!')}</h2>
      <div className="act-actions">
        <button className="primary" onClick={again}>
          <RotateCcw size={19} />
          {t('Go again', 'আবার করি')}
        </button>
        <button className="secondary" onClick={menu}>
          {t('Choose another', 'অন্যটি বেছে নাও')}
        </button>
      </div>
    </div>
  )
}

const games: [string, Pair, Pair][] = [
  [
    'yes',
    ['Picture match', 'ছবি মেলাও'],
    ['Take turns finding the right picture.', 'পালা করে ঠিক ছবিটা খুঁজে নাও।'],
  ],
  [
    'happy',
    ['Feeling faces', 'মুখের ভাব'],
    ['Match a feeling to a little moment.', 'ঘটনা শুনে মনের ভাব বেছে নাও।'],
  ],
  [
    'play',
    ['Listen and find', 'শুনে খুঁজি'],
    ['Listen together and find the word.', 'একসাথে শুনে শব্দটি খুঁজে নাও।'],
  ],
]
const clues: Record<string, Pair> = {
  happy: ['My friend gave me a big hug.', 'বন্ধু আমাকে জড়িয়ে ধরল।'],
  sad: ['I miss my friend.', 'আমার বন্ধুর কথা মনে পড়ছে।'],
  excited: ['We are going to the fair!', 'আমরা মেলায় যাচ্ছি!'],
  angry: ['My tower got knocked down again!', 'আবার আমার টাওয়ার ভেঙে গেল!'],
  scared: ['I heard a loud noise in the dark.', 'অন্ধকারে জোরে একটা শব্দ শুনলাম।'],
}
const gameForTheme: Record<Theme, number> = {
  animals: 0,
  nature: 2,
  feelings: 1,
  games: 0,
  stories: 2,
  routines: 2,
  needs: 2,
  social: 1,
}
const routineForTheme: Record<Theme, number> = {
  animals: 2,
  nature: 0,
  feelings: 2,
  games: 1,
  stories: 0,
  routines: 0,
  needs: 1,
  social: 2,
}
function shuffle<T>(source: T[]) {
  const a = [...source]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
function interestScore(id: string, learning: Learning) {
  const tag = themeForWord(id)
  return (
    learning.interests.find((item) => item.tag === tag)?.score ??
    (learning.mistakes.some((item) => item.word === id) ? 20 : 0)
  )
}
function makeRounds(game: number, words: Tile[], learning: Learning, focus?: string | null) {
  const pool = baseWords.filter((w) =>
    game === 1 ? Object.hasOwn(clues, w.id) : !['yes', 'no', 'thanks', 'love'].includes(w.id),
  )
  const practice = shuffle(
    words.filter(
      (w) =>
        w.category === 'mine' &&
        w.en.length <= 24 &&
        w.bn.length <= 24 &&
        !pool.some((p) => title(p, 'en').toLowerCase() === w.en.toLowerCase() || title(p, 'bn') === w.bn),
    ),
  )
  const ranked = shuffle(pool).sort((a, b) => interestScore(b.id, learning) - interestScore(a.id, learning))
  const focused = focus ? ranked.filter((item) => item.id === focus) : []
  const targets = [...focused, ...ranked.filter((item) => item.id !== focused[0]?.id)].slice(0, 5)
  if (game === 2 && practice.length) targets.splice(1, Math.min(2, practice.length), ...practice.slice(0, 2))
  const options = learning.difficulty === 'gentle' ? 2 : learning.difficulty === 'stretch' ? 4 : 3
  return targets.map((target) => ({
    target,
    options: shuffle([target, ...shuffle(pool.filter((w) => w.id !== target.id)).slice(0, options - 1)]),
  }))
}
function Play({ lang, name, words, speak, record, learning, onComplete }: Props) {
  const [game, setGame] = useState(-1)
  const [rounds, setRounds] = useState<ReturnType<typeof makeRounds>>([])
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<Tile>()
  const [reveal, setReveal] = useState(false)
  const [busy, setBusy] = useState(false)
  const t = translate(lang)
  function start(i: number, focus?: string | null) {
    record('choice', undefined, { tag: 'games', level: i })
    setGame(i)
    setIndex(0)
    setChoice(undefined)
    setReveal(false)
    setRounds(makeRounds(i, words, learning, focus))
  }
  async function assist() {
    if (busy) return
    setBusy(true)
    try {
      const generated = await request<GeneratedActivity>('/generate', { task: 'game' })
      start(gameForTheme[generated.theme], generated.word)
    } catch {
      start(0)
    } finally {
      setBusy(false)
    }
  }
  if (game < 0)
    return <Chooser mode="play" lang={lang} entries={games} start={start} assist={assist} busy={busy} />
  if (index === 5) return <Finish lang={lang} again={() => start(game)} menu={() => setGame(-1)} />
  const { target, options } = rounds[index]
  const question =
    game === 1 ? t(...clues[target.id]) : t('Can you find ', 'খুঁজে নাও ') + title(target, lang) + '?'
  const correct = target.id === choice?.id
  const challenge = learning.difficulty === 'gentle' ? 1 : learning.difficulty === 'stretch' ? 3 : 2
  function next() {
    if (index === 4) onComplete()
    setIndex(index + 1)
    setChoice(undefined)
    setReveal(false)
  }
  return (
    <div className="act-step">
      <button className="link-btn" onClick={() => setGame(-1)}>
        <ArrowLeft size={18} />
        {t('All games', 'সব খেলা')}
      </button>
      <Progress step={index + 1} total={5} />
      <span className="act-tag">
        {index % 2 ? t('Your partner’s turn', 'সঙ্গীর পালা') : t(name + '’s turn', name + 'র পালা')} ·{' '}
        {index + 1}/5
      </span>
      <h2 aria-live="polite">
        {game === 2 && !reveal ? t('Listen, then pick a picture', 'শুনে ছবি বেছে নাও') : question}
      </h2>
      {learning.interests.length > 0 && (
        <p className="act-picked">
          <Sparkles size={17} />
          {t('Pictures chosen from what ' + name + ' enjoys', name + 'র পছন্দ থেকে ছবি বেছে নেওয়া')}
        </p>
      )}
      <div className="act-actions">
        <button className="secondary" onClick={() => speak(question)}>
          <Volume2 />
          {t('Listen', 'শোনো')}
        </button>
        {game === 2 && !reveal && (
          <button className="link-btn" onClick={() => setReveal(true)}>
            {t('Show words', 'শব্দ দেখাও')}
          </button>
        )}
      </div>
      <div className="play-options">
        {options.map((w) => (
          <button
            key={w.id}
            className="word"
            disabled={correct}
            aria-pressed={choice === w}
            onClick={() => {
              setChoice(w)
              record('answer', target.id, {
                result: w.id === target.id ? 'correct' : 'retry',
                level: challenge,
              })
            }}
          >
            <Picture icon={w.icon} />
            {title(w, lang)}
          </button>
        ))}
      </div>
      <div className="act-answer" role="status">
        {choice &&
          (correct ? (
            <>
              <strong>
                <CircleCheck />
                {t('You found it!', 'তুমি খুঁজে পেয়েছ!')}
              </strong>
              <button className="primary" onClick={next}>
                {index === 4 ? t('Finish', 'শেষ করি') : t('Next turn', 'পরের পালা')}
                <ArrowRight />
              </button>
            </>
          ) : (
            <span>
              {game === 1
                ? t(
                    'That’s a feeling too. What else might they feel?',
                    'এমনও মনে হতে পারে। আর কেমন লাগতে পারে?',
                  )
                : t('Try another picture.', 'আরেকটি ছবি চেষ্টা করো।')}
            </span>
          ))}
      </div>
    </div>
  )
}

type Entry = [string, Pair, Pair]
function Chooser({
  mode,
  lang,
  entries,
  start,
  assist,
  busy,
}: {
  mode: 'play' | 'adventure'
  lang: Lang
  entries: Entry[]
  start: (i: number) => void
  assist?: () => void
  busy?: boolean
}) {
  const t = translate(lang)
  return (
    <div className={'chooser ' + mode}>
      <div className="act-intro">
        <img src={'/' + mode + '.webp'} alt="" />
        <div>
          <h2>
            {mode === 'play'
              ? t('Pick a game', 'একটি খেলা বেছে নাও')
              : t('What shall we do?', 'আমরা কী করব?')}
          </h2>
          <p>
            {mode === 'play'
              ? t(
                  'Play five turns with a friend or family member.',
                  'বন্ধু বা পরিবারের কারও সাথে পাঁচ পালা খেলো।',
                )
              : t('Try each step and practice what to say.', 'প্রতিটি ধাপে কী বলবে তা শিখে নাও।')}
          </p>
        </div>
      </div>
      <div className="act-choices">
        {entries.map(([icon, label, description], i) => (
          <button key={icon} onClick={() => start(i)} className="panel">
            <Picture icon={icon} />
            <span>
              <strong>{t(...label)}</strong>
              {t(...description)}
            </span>
            <ArrowRight />
          </button>
        ))}
      </div>
      {assist && (
        <div className="act-actions">
          <button className="secondary" disabled={busy} onClick={assist}>
            <Sparkles />
            {t('Make a smart pick', 'চলোকিত বেছে নাও')}
          </button>
        </div>
      )}
    </div>
  )
}
const routines: Entry[] = [
  ['book', ['Pack my school bag', 'স্কুলের ব্যাগ গোছাই'], ['Get ready for school.', 'স্কুলে যাওয়ার প্রস্তুতি নিই।']],
  ['food', ['Snack time', 'নাশতার সময়'], ['Ask for a favorite snack.', 'পছন্দের নাশতা চাই।']],
  ['rest', ['Time for bed', 'ঘুমের সময়'], ['Wind down for the night.', 'ঘুমের জন্য তৈরি হই।']],
]
const steps: Entry[][] = [
  [
    ['book', ['Find your books', 'বইগুলো খুঁজে নাও'], ['Where are my books?', 'আমার বইগুলো কোথায়?']],
    [
      'help',
      ['Check for pencils', 'পেন্সিল আছে কি না দেখো'],
      ['Can you help me find my pencil?', 'পেন্সিলটা খুঁজতে সাহায্য করবে?'],
    ],
    ['food', ['Pack a snack', 'নাশতা নিয়ে নাও'], ['I would like an apple.', 'আমি একটা আপেল চাই।']],
    ['water', ['Fill your bottle', 'বোতলে পানি ভরো'], ['May I have some water?', 'একটু পানি পেতে পারি?']],
    ['yes', ['Zip up the bag', 'ব্যাগের চেইন লাগাও'], ['I am ready for school!', 'আমি স্কুলে যাওয়ার জন্য তৈরি!']],
  ],
  [
    ['food', ['Ask for a snack', 'নাশতা চাও'], ['I feel hungry.', 'আমার খিদে পেয়েছে।']],
    ['water', ['Wash your hands', 'হাত ধুয়ে নাও'], ['May I have some soap?', 'একটু সাবান দেবে?']],
    ['milk', ['Choose a drink', 'পানীয় বেছে নাও'], ['I would like some milk.', 'আমি একটু দুধ চাই।']],
    ['more', ['Ask for more', 'আরও চাও'], ['A little more, please.', 'আরেকটু দেবে?']],
    ['thanks', ['Say thank you', 'ধন্যবাদ দাও'], ['Thank you for my snack!', 'নাশতার জন্য ধন্যবাদ!']],
  ],
  [
    ['play', ['Put away the toys', 'খেলনা গুছিয়ে রাখো'], ['Let’s tidy up.', 'চলো গুছিয়ে রাখি।']],
    ['water', ['Brush your teeth', 'দাঁত মাজো'], ['I need my toothbrush.', 'আমার টুথব্রাশ লাগবে।']],
    ['book', ['Pick a bedtime story', 'গল্প বেছে নাও'], ['Please read to me.', 'আমাকে গল্প পড়ে শোনাও।']],
    ['love', ['Give a hug', 'জড়িয়ে ধরো'], ['Can I have a hug?', 'আমাকে জড়িয়ে ধরবে?']],
    ['rest', ['Get comfortable', 'আরাম করে শুয়ে পড়ো'], ['Good night!', 'শুভরাত্রি!']],
  ],
]
function Adventure({ lang, speak, record, onComplete }: Props) {
  const [routine, select] = useState(-1)
  const [index, setIndex] = useState(0)
  const [busy, setBusy] = useState(false)
  const t = translate(lang)
  function start(i: number) {
    record('choice', undefined, { tag: 'routines', level: i })
    select(i)
    setIndex(0)
  }
  async function assist() {
    if (busy) return
    setBusy(true)
    try {
      const generated = await request<GeneratedActivity>('/generate', { task: 'routine' })
      start(routineForTheme[generated.theme])
    } catch {
      start(0)
    } finally {
      setBusy(false)
    }
  }
  if (routine < 0)
    return <Chooser mode="adventure" lang={lang} entries={routines} start={start} assist={assist} busy={busy} />
  const list = steps[routine]
  if (index === list.length)
    return <Finish lang={lang} again={() => start(routine)} menu={() => select(-1)} />
  const [icon, action, phrase] = list[index]
  const last = index === list.length - 1
  return (
    <div className="act-step">
      <button className="link-btn" onClick={() => select(-1)}>
        <ArrowLeft size={18} />
        {t('All routines', 'সব কাজ')}
      </button>
      <Progress step={index + 1} total={list.length} />
      <span className="act-tag">
        {t(...routines[routine][1])} · {index + 1}/{list.length}
      </span>
      <div className="act-practice" aria-live="polite">
        <Picture icon={icon} />
        <h2>{t(...action)}</h2>
        <button className="secondary" onClick={() => speak(t(...phrase))}>
          <Volume2 /> {t(...phrase)}
        </button>
      </div>
      <div className="act-actions">
        {index > 0 && (
          <button className="secondary" onClick={() => setIndex(index - 1)}>
            <ArrowLeft />
            {t('Back', 'আগের ধাপ')}
          </button>
        )}
        <button
          className="primary"
          onClick={() => {
            if (last) onComplete()
            setIndex(index + 1)
          }}
        >
          <Check />
          {last ? t('Finish', 'শেষ করি') : t('Done, next step', 'হয়েছে, পরের ধাপ')}
        </button>
      </div>
    </div>
  )
}

const friends: Pair[] = [
  ['Foxy', 'ফক্সি'],
  ['Bunny', 'বানি'],
  ['Pip', 'পিপ'],
]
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
type StoryKey = [number, number, number]
function savedStories(): StoryKey[] {
  try {
    const data = JSON.parse(localRead('lv-stories'))
    return Array.isArray(data)
      ? data.filter(
          (row) => Array.isArray(row) && row.length === 3 && row.every((n) => [0, 1, 2].includes(n)),
        )
      : []
  } catch {
    return []
  }
}
const picture = ([animal, place]: StoryKey) => '/scene-' + (animal * 3 + place) + '.webp'
function Story({ lang, name, speak, record, learning, onComplete }: Props) {
  const t = translate(lang)
  const clamp = (value: number) => (Number.isInteger(value) && value >= 0 && value < 3 ? value : 0)
  const [key, choose] = useState<StoryKey>(() => [
    clamp(learning.story.friend),
    clamp(learning.story.place),
    clamp(learning.story.mood),
  ])
  const [line, setLine] = useState<Pair>(learning.story.line)
  const [busy, setBusy] = useState(false)
  const [page, turn] = useState(-1)
  const [saved, save] = useState(savedStories)
  const [storageError, showError] = useState(false)
  const [animal, place, mood] = key
  const hero = t(...friends[animal])
  const bookTitle = ([a, p, m]: StoryKey) => [t(...friends[a]), t(...places[p]), t(...moods[m])].join(' · ')
  function toggle(book: StoryKey) {
    const next = saved.some((s) => String(s) === String(book))
      ? saved.filter((s) => String(s) !== String(book))
      : [book, ...saved]
    save(next)
    localSave('lv-stories', JSON.stringify(next))
    showError(localRead('lv-stories') !== JSON.stringify(next))
  }
  async function surprise() {
    if (busy) return
    setBusy(true)
    try {
      const generated = await request<GeneratedActivity>('/generate', { task: 'story' })
      choose([clamp(generated.story.friend), clamp(generated.story.place), clamp(generated.story.mood)])
      setLine(generated.story.line)
    } catch {
      setLine(learning.story.line)
    } finally {
      setBusy(false)
    }
  }
  const isSaved = saved.some((s) => String(s) === String(key))
  const warning = storageError && (
    <p role="alert">
      {t('Your changes will only last while this page is open.', 'এই পাতা বন্ধ করলে পরিবর্তনগুলো থাকবে না।')}
    </p>
  )
  if (page === -1)
    return (
      <div className="story-builder">
        <div className="story-layout">
          <img
            className="scene"
            src={picture(key)}
            alt={t(...friends[animal]) + ' · ' + t(...places[place])}
          />
          <div className="story-tools">
            {learning.interests.length > 0 && (
              <p className="act-picked">
                <Sparkles size={17} />
                {t('Chosen from what ' + name + ' enjoys', name + 'র পছন্দ থেকে বেছে নেওয়া')}
              </p>
            )}
            {[friends, places, moods].map((items, i) => (
              <fieldset key={i}>
                <legend>
                  {
                    [
                      t('Who is in your story?', 'তোমার গল্পে কে আছে?'),
                      t('Where do they go?', 'কোথায় যাবে?'),
                      t('How do they feel?', 'কেমন লাগছে?'),
                    ][i]
                  }
                </legend>
                <div>
                  {items.map((item, j) => (
                    <button
                      key={j}
                      aria-pressed={key[i] === j}
                      onClick={() => {
                        const next: StoryKey = [...key]
                        next[i] = j
                        choose(next)
                        record('choice', undefined, {
                          tag: (['animals', 'nature', 'feelings'] as Theme[])[i],
                          level: j,
                        })
                      }}
                    >
                      {i === 0 && <img src={picture([j, place, mood])} alt="" />}
                      {t(...item)}
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}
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
                  <img src={picture(s)} alt="" />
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
  const scenes: Pair[] = [
    [
      'In the forest, a tiny sound came from a pile of leaves. Tap, tap, tap!',
      'বনের মধ্যে পাতার স্তূপ থেকে মৃদু শব্দ এল। টুপ, টুপ, টুপ!',
    ],
    [
      'On the beach, something was tapping inside a pink shell. Tap, tap, tap!',
      'সৈকতে গোলাপি ঝিনুকের ভেতর থেকে শব্দ এল। টুপ, টুপ, টুপ!',
    ],
    [
      'In the garden, something was tapping under a flower. Tap, tap, tap!',
      'বাগানে একটা ফুলের নিচ থেকে শব্দ এল। টুপ, টুপ, টুপ!',
    ],
  ]
  const animals: Pair[] = [
    ['a little squirrel', 'ছোট্ট কাঠবিড়ালি'],
    ['a tiny crab', 'ছোট্ট কাঁকড়া'],
    ['a little ladybug', 'ছোট্ট গুবরে পোকা'],
  ]
  const acts: Pair[] = [
    ['giggled and tapped along.', 'হেসে উঠল আর তালে তালে টোকা দিল।'],
    ['leaned closer to listen.', 'আরও কাছে গিয়ে কান পাতল।'],
    ['took a deep breath and stepped forward.', 'গভীর শ্বাস নিয়ে সামনে এগোল।'],
  ]
  const scripts = [
    t(name + ' and ' + hero + ' went for a walk. ', name + ' আর ' + hero + ' হাঁটতে বের হলো। ') +
      t(...scenes[place]),
    hero +
      ' ' +
      t(...acts[mood]) +
      ' ' +
      t(
        '“Hello! Who’s there?” Out came ' + animals[place][0] + '.',
        '“কে ওখানে?” বেরিয়ে এল একটা ' + animals[place][1] + '।',
      ),
    t(
      '“Will you dance with us?” asked ' +
        name +
        '. The new friend tapped a beat. ' +
        hero +
        ' twirled round and round!',
      '“আমাদের সাথে নাচবে?” জিজ্ঞেস করল ' + name + '। নতুন বন্ধু তাল দিল। ' + hero + ' ঘুরে ঘুরে নাচল!',
    ),
  ]
  scripts[2] += ' ' + t(...line)
  return (
    <div className="story-layout">
      <img className="scene" src={picture(key)} alt={bookTitle(key)} />
      <div className="book-page">
        <button className="link-btn" onClick={() => turn(-1)}>
          <ArrowLeft size={17} />
          {t('My stories', 'আমার গল্পগুলো')}
        </button>
        <Progress step={page + 1} total={3} />
        <span className="act-tag">
          {t('Page ', 'পাতা ')}
          {page + 1} / 3
        </span>
        <p aria-live="polite">{scripts[page]}</p>
        <div className="act-actions">
          <button className="secondary" onClick={() => speak(scripts[page])}>
            <Volume2 />
            {t('Read aloud', 'শোনো')}
          </button>
          <button className="secondary" aria-pressed={isSaved} onClick={() => toggle(key)}>
            <Heart fill={isSaved ? '#eb758a' : 'none'} />
            {isSaved ? t('Saved', 'রাখা আছে') : t('Save', 'রাখি')}
          </button>
        </div>
        {warning}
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
                onComplete()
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
  if (props.mode === 'play') return <Play {...props} />
  if (props.mode === 'adventure') return <Adventure {...props} />
  return <Story {...props} />
}
