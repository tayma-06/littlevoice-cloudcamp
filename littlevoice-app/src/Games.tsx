import { actionLines, clues, conceptLines, sequence, socialScenes } from './activityContent.mjs'
import { guideFor } from './mouthContent.mjs'
import { MouthGuide } from './Mouth'
import { lazy, Suspense, useState, type ReactNode } from 'react'
import {
  Apple,
  ArrowRight,
  Bell,
  Camera,
  Cat,
  CircleCheck,
  Dog,
  Fish,
  Hand,
  Lightbulb,
  MessagesSquare,
  Mic,
  Music2,
  RotateCcw,
  ScanFace,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react'
import type { Plan } from './careTypes'
import type { AttemptDetail, Learning, Theme } from './api'
import { themeForWord } from './learning.mjs'
import { suggest } from './suggest'
import { Picture, title, baseWords, type Tile } from './words'
import { useRecorder, encodeClip } from './recorder'
import { stopSpeech } from './speech'
import {
  Chooser,
  Controls,
  Finish,
  Progress,
  corrected,
  translate,
  type Props,
  type Choice,
  type Pair,
} from './ActivityUI'

const ids = ['match', 'listen', 'pronunciation', 'actions', 'concepts', 'feelings', 'social', 'explore'] as const
const Explorer = lazy(() => import('./Explorer'))
type Game = (typeof ids)[number]

const games: Choice[] = [
  [
    'yes',
    ['Picture match', 'ছবি মেলাও'],
    ['Take turns finding a picture.', 'পালা করে ছবি খুঁজে নাও।'],
    <Picture icon="water" />,
  ],
  [
    'play',
    ['Listen and find', 'শুনে খুঁজি'],
    ['Listen or look for a word.', 'শুনে বা দেখে শব্দটি খুঁজে নাও।'],
    <Music2 />,
  ],
  [
    'milk',
    ['Sound practice', 'ধ্বনি চর্চা'],
    ['Try a sound, word or phrase.', 'ধ্বনি, শব্দ বা বাক্য বলার চেষ্টা করো।'],
    <Mic />,
  ],
  ['book', ['Follow the clues', 'সূত্র ধরে খুঁজি'], ['What can you hear or do?', 'কী শুনছ বা কী করছ?'], <Hand />],
  [
    'more',
    ['Big and small', 'বড় আর ছোট'],
    ['Compare pictures and put them in order.', 'ছবি তুলনা করো আর সাজাও।'],
    <Apple />,
  ],
  [
    'happy',
    ['Feeling faces', 'মুখের ভাব'],
    ['How might you feel?', 'তোমার কেমন লাগতে পারে?'],
    <Picture icon="sad" />,
  ],
  [
    'friend',
    ['With other people', 'সবার সাথে'],
    ['Pick what you might say or do.', 'কী বলবে বা করবে বেছে নাও।'],
    <MessagesSquare />,
  ],
  [
    'banana',
    ['Look around', 'চারপাশে খুঁজি'],
    ['Find real things with a grown-up.', 'বড়দের সাথে আসল জিনিস খুঁজি।'],
    <Camera />,
  ],
]
function shuffle<T>(source: T[]) {
  const a = [...source]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const gameForTheme: Record<Theme, Game> = {
  animals: 'match',
  nature: 'listen',
  feelings: 'feelings',
  games: 'match',
  stories: 'actions',
  routines: 'concepts',
  needs: 'listen',
  social: 'social',
}
const optionCount = { gentle: 2, steady: 3, stretch: 4 }
const interestScore = (id: string, learning: Learning) =>
  learning.interests.find((item) => item.tag === themeForWord(id))?.score ??
  (learning.mistakes.some((item) => item.word === id) ? 20 : 0)

type Option = { label: Pair; picture: ReactNode; audio?: string; word?: string }
type Round = { question: Pair; first?: Pair; answers: Option[]; options: Option[] }
function option(word: Tile): Option {
  return {
    label: [title(word, 'en'), title(word, 'bn')],
    picture: <Picture photo={word.photo} icon={word.icon} />,
    audio: word.audio,
    word: word.id,
  }
}

const actionPictures = [
  <Cat />,
  <Dog />,
  <Bell />,
  <Picture icon="book" />,
  <Picture icon="water" />,
  <Picture icon="rest" />,
  <Picture icon="play" />,
]
const actions = actionLines.map(([question, label], i) => ({
  question,
  item: { label, picture: actionPictures[i] },
}))

function conceptRounds(level: number): Round[] {
  const contrasts: [Pair, Pair, Option, Option][] = [
    [
      conceptLines[0],
      conceptLines[1],
      { label: ['Big', 'বড়'], picture: <Apple size={65} /> },
      { label: ['Small', 'ছোট'], picture: <Apple size={31} /> },
    ],
    [
      conceptLines[2],
      conceptLines[3],
      { label: ['More', 'বেশি'], picture: '★★★' },
      { label: ['Fewer', 'কম'], picture: '★' },
    ],
    [
      conceptLines[4],
      conceptLines[5],
      {
        label: ['Inside', 'ভেতরে'],
        picture: (
          <span className="fish-box">
            <Fish />
          </span>
        ),
      },
      {
        label: ['Outside', 'বাইরে'],
        picture: (
          <span className="fish-box outside">
            <Fish />
          </span>
        ),
      },
    ],
  ]
  const rounds = contrasts.flatMap(([first, second, a, b]) => [
    { question: first, answers: [a], options: shuffle([a, b]) },
    { question: second, answers: [b], options: shuffle([a, b]) },
  ])
  if (level === 1) return shuffle(rounds)
  const timeline: Option[] = [
    { label: ['1 • Eat', '১ • খাই'], picture: <Picture icon="food" /> },
    { label: ['2 • Read', '২ • পড়ি'], picture: <Picture icon="book" /> },
    { label: ['3 • Sleep', '৩ • ঘুমাই'], picture: <Picture icon="rest" /> },
  ]
  return [
    ...shuffle(rounds).slice(0, 3),
    { question: conceptLines[6], answers: [timeline[0]], options: timeline },
    { question: conceptLines[7], answers: [timeline[2]], options: timeline },
  ]
}

function makeRounds(
  game: Game,
  words: Tile[],
  level: number,
  count: number,
  learning: Learning,
  focus?: string | null,
): Round[] {
  const make = (pool: Option[], target: Option, question: Pair, multiStep = false) => {
    const rest = shuffle(pool.filter((w) => w !== target)).slice(0, count - 1)
    question = corrected(question)
    const first = question
    const answers = [target]
    if (multiStep) {
      answers.push(rest[0])
      question = [
        question[0] + ' ' + corrected(sequence)[0] + ' ' + corrected(rest[0].label)[0] + '.',
        question[1] + ' ' + corrected(sequence)[1] + ' ' + corrected(rest[0].label)[1] + '।',
      ]
    }
    return { question, first, answers, options: shuffle([target, ...rest]) }
  }
  if (game === 'concepts') return conceptRounds(level)
  if (game === 'social')
    return shuffle(socialScenes).map(({ prompt, answers }) => {
      const options = answers
        .slice(0, level === 1 ? 2 : 3)
        .map(([icon, label]): Option => ({ label, picture: <Picture icon={icon} /> }))
      return { question: prompt, answers: [options[0]], options }
    })
  if (game === 'actions') {
    const pool = actions.map(({ item }) => item)
    return shuffle(actions).map(({ question, item }, i) =>
      make(pool, item, question, level === 3 || (level === 2 && i % 2 === 1)),
    )
  }
  const feeling = game === 'feelings'
  const candidates = baseWords.filter((w) =>
    feeling ? Object.hasOwn(clues, w.id) : !['yes', 'no', 'thanks', 'love', 'me', 'want', 'other'].includes(w.id),
  )
  const pool = candidates.map(option)
  // Shuffle first, so that equally familiar pictures still vary between games.
  const targets = shuffle(pool)
    .sort((a, b) => interestScore(b.word!, learning) - interestScore(a.word!, learning))
    .slice(0, 5)
  if (game === 'listen') {
    const extra = shuffle(
      words.filter(
        (w) =>
          w.category === 'mine' &&
          w.en.length <= 24 &&
          w.bn.length <= 24 &&
          !pool.some(({ label }) => label[0].toLowerCase() === w.en.toLowerCase() || label[1] === w.bn),
      ),
    )
      .sort((a, b) => Number(b.id === focus) - Number(a.id === focus))
      .slice(0, 2)
    targets.splice(1, extra.length, ...extra.map(option))
  }
  return targets.map((target, i) => {
    const question: Pair = feeling
      ? clues[candidates[pool.indexOf(target)].id]
      : ['Can you find ' + target.label[0] + '?', 'খুঁজে নাও ' + target.label[1] + '।']
    return make(pool, target, question, level === 3 && game !== 'feelings' && i > 0)
  })
}

type GameProps = Props & {
  game: Game
  plan: Plan | null
  menu: () => void
  finish: (detail: AttemptDetail) => void
  focus?: string | null
}

function Find({ lang, name, words, state, speak, game, plan, menu, finish, observe, focus }: GameProps) {
  const level = plan?.level ?? 2
  const { learning } = state
  // An approved care plan always wins over the automatic challenge level.
  const count = plan ? (level === 1 ? 2 : 3) : optionCount[learning.difficulty]
  // These games have no wrong answer.
  const open = game === 'feelings' || game === 'social'
  const [rounds] = useState(() => makeRounds(game, words, level, count, learning, focus).slice(0, state.preferences.length))
  const [index, setIndex] = useState(0)
  const [chosen, choose] = useState<Option[]>([])
  const [retry, setRetry] = useState(false)
  const [participated, setParticipated] = useState(false)
  const [showText, setShowText] = useState(false)
  const [hint, setHint] = useState(false)
  const [cued, setCued] = useState(Boolean(plan && plan.cue !== 'none'))
  const { question, first, answers, options } = rounds[index]
  const t = translate(lang)
  const final = index + 1 === rounds.length
  const completed = chosen.length === answers.length
  const hidden = game === 'listen' && !showText && !hint && (!plan || plan.cue === 'none')
  function listen() {
    const pictureWord = game === 'match' || game === 'listen'
    const parts: { text: string; audio?: string }[] = pictureWord
      ? [{ text: t(...answers[0].label), audio: answers[0].audio }]
      : [{ text: t(...(first ?? question)) }]
    if (answers.length > 1) parts.push({ text: t(...sequence) }, { text: t(...answers[1].label) })
    speak(game === 'listen' ? parts.map(({ text }) => text).join(' ') : t(...question), parts)
  }
  const suggested = plan?.cue === 'picture' || hint
  function next() {
    stopSpeech()
    if (final) {
      if (participated) finish({ activity: game, mode: 'picture', level, cue: cued })
      else menu()
      return
    }
    setIndex(index + 1)
    choose([])
    setRetry(false)
    setShowText(false)
    setHint(false)
  }
  return (
    <div className="act-step">
      <Controls lang={lang} back={t('All games', 'সব খেলা')} menu={menu} skip={next} />
      <Progress step={index + 1} total={rounds.length} />
      <span className="act-tag">
        {t(name + '’s turn', name + 'র পালা')} · {(index + 1).toLocaleString(lang)}/
        {rounds.length.toLocaleString(lang)}
      </span>
      <h2 aria-live="polite">
        {hidden ? t('Listen, then pick a picture', 'শুনে ছবি বেছে নাও') : t(...question)}
      </h2>
      {open && (
        <p>
          {game === 'social'
            ? t('What could you do? Any answer is fine.', 'তুমি কী করতে পারো? সব উত্তরই ঠিক।')
            : t('How might you feel?', 'তোমার কেমন লাগতে পারে?')}
        </p>
      )}
      {!completed && plan?.cue === 'model' && (
        <div className="act-model">
          {open
            ? game === 'social'
              ? t('One idea', 'একটি উপায়')
              : t('One possible feeling', 'একটি সম্ভাব্য অনুভূতি')
            : t('Try this', 'এটি চেষ্টা করো')}
          <strong>{answers.map(({ label }) => t(...label)).join(' → ')}</strong>
        </div>
      )}
      <div className="act-actions">
        <button className="secondary" onClick={listen}>
          <Volume2 />
          {t('Listen', 'শোনো')}
        </button>
        {hidden && (
          <button
            className="link-btn"
            onClick={() => {
              setShowText(true)
              setCued(true)
            }}
          >
            {t('Show words', 'শব্দ দেখাও')}
          </button>
        )}
        {!completed && !open && !suggested && (
          <button
            className="link-btn"
            onClick={() => {
              setHint(true)
              setCued(true)
            }}
          >
            <Lightbulb size={18} />
            {t('Hint', 'ইশারা')}
          </button>
        )}
      </div>
      {answers.length > 1 && !completed && (
        <p className="act-sequence" role="status">
          {chosen.length
            ? t('Now pick the next picture.', 'এবার পরের ছবিটি বেছে নাও।')
            : t('Pick two pictures in order.', 'পরপর দুটি ছবি বেছে নাও।')}
        </p>
      )}
      <div className="play-options" data-count={options.length}>
        {options.map((item, i) => (
          <button
            key={i}
            className="word"
            disabled={completed || chosen.includes(item)}
            aria-pressed={chosen.includes(item)}
            data-hint={!completed && suggested && item === answers[chosen.length] && !open}
            onClick={() => {
              setParticipated(true)
              const accepted = open || item === answers[chosen.length]
              setRetry(!accepted)
              if (accepted) choose([...chosen, item])
              const { word } = answers[chosen.length]
              if (open) observe('choice', { tag: game === 'social' ? 'social' : 'feelings' })
              else if (word) observe('answer', { word, result: accepted ? 'correct' : 'retry', level: Math.min(3, count - 1) })
              if (game === 'social') speak(t(...item.label))
            }}
          >
            <span className="game-picture" aria-hidden="true">
              {item.picture}
            </span>
            {!completed && suggested && item === answers[chosen.length] && !open && (
              <Lightbulb size={28} aria-label={t('Hint', 'ইশারা')} />
            )}
            <span>{t(...item.label)}</span>
          </button>
        ))}
      </div>
      <div className="act-answer" role="status">
        {completed ? (
          <>
            <strong>
              <CircleCheck />
              {open
                ? t('Thanks for sharing!', 'আমাকে বলার জন্য ধন্যবাদ!')
                : t('You found it!', 'তুমি খুঁজে পেয়েছ!')}
            </strong>
            <button className="primary" onClick={next}>
              {final ? t('Finish', 'শেষ করি') : t('Next turn', 'পরের পালা')}
              <ArrowRight />
            </button>
          </>
        ) : retry ? (
          <span>{t('Try another picture.', 'আরেকটি ছবি চেষ্টা করো।')}</span>
        ) : null}
      </div>
    </div>
  )
}

const units: Pair[] = [
  ['Sound', 'ধ্বনি'],
  ['Syllable', 'শব্দাংশ'],
  ['Word', 'শব্দ'],
  ['Phrase', 'বাক্য'],
]
const practiceWords: { picture: ReactNode; en: string[]; bn: string[] }[] = [
  {
    picture: <Picture icon="milk" />,
    en: ['Mmm', 'Mi', 'Milk', 'More milk, please'],
    bn: ['দ্', 'দু', 'দুধ', 'আমি দুধ চাই'],
  },
  {
    picture: <Picture icon="fish" />,
    en: ['Fff', 'Fi', 'Fish', 'I see a fish'],
    bn: ['ম্', 'মা', 'মাছ', 'আমি মাছ দেখি'],
  },
  {
    picture: <Picture icon="book" />,
    en: ['Buh', 'Boo', 'Book', 'Read me a book'],
    bn: ['ব্', 'বই', 'বই', 'আমাকে বই পড়ে শোনাও'],
  },
  {
    picture: <Picture icon="play" />,
    en: ['Puh', 'Pla', 'Play', 'Let’s play'],
    bn: ['খ্', 'খে', 'খেলা', 'চলো খেলি'],
  },
  {
    picture: <Picture icon="more" />,
    en: ['Mmm', 'Mo', 'More', 'I want more'],
    bn: ['আ', 'আ', 'আরও', 'আমি আরও চাই'],
  },
]

function Pronunciation({ lang, state, speak, plan, menu, finish }: GameProps) {
  const t = translate(lang)
  const recorder = useRecorder(state.consent.record)
  const [index, setIndex] = useState(0)
  const [unit, setUnit] = useState(plan ? plan.level : 2)
  const [hint, setHint] = useState(Boolean(plan && plan.cue !== 'none'))
  const [mouth, setMouth] = useState(false)
  const { clip, phase } = recorder
  const recording = phase === 'recording'
  const busy = phase !== 'idle'
  const canKeep = state.consent.history && state.consent.saveAudio && state.consent.record
  const target = practiceWords[index][lang]
  const model = target[Math.max(unit, 2)]
  const guide = guideFor(target[0])
  const guided = guide !== undefined && state.content.guides.includes(guide)
  function reset() {
    recorder.discard()
    stopSpeech()
    setHint(Boolean(plan && plan.cue !== 'none'))
  }
  function done(save = false) {
    stopSpeech()
    finish({
      activity: 'pronunciation',
      mode: clip ? 'voice' : 'picture',
      cue: hint,
      level: Math.max(1, unit),
      ...(clip && canKeep && save && { audio: encodeClip(clip) }),
    })
  }
  return (
    <div className="act-step say-practice">
      <Controls
        lang={lang}
        back={t('All games', 'সব খেলা')}
        menu={menu}
        pause={() => {
          if (busy) recorder.discard()
        }}
        skip={() => {
          reset()
          setIndex((index + 1) % practiceWords.length)
        }}
      />
      <div className="practice-picks" role="group" aria-label={t('Pick a picture', 'ছবি বেছে নাও')}>
        {practiceWords.map((w, i) => (
          <button
            key={i}
            aria-pressed={index === i}
            aria-label={w[lang][2]}
            disabled={busy}
            onClick={() => {
              if (index !== i) {
                reset()
                setIndex(i)
              }
            }}
          >
            {w.picture}
          </button>
        ))}
      </div>
      <div
        className="practice-units"
        role="group"
        aria-label={t('Choose what to practice', 'যা শিখবে বেছে নাও')}
      >
        {units.slice(0, (plan?.level ?? 3) + 1).map((label, i) => (
          <button
            key={i}
            aria-pressed={unit === i}
            disabled={busy}
            onClick={() => {
              if (unit !== i) {
                reset()
                setUnit(i)
              }
            }}
          >
            {t(...label)}
          </button>
        ))}
      </div>
      <h2 aria-live="polite">{target[unit]}</h2>
      <div className="act-actions">
        <button className="secondary" disabled={busy} onClick={() => speak(model)}>
          <Volume2 />
          {unit < 2 ? t('Hear the word', 'শব্দটি শোনো') : t('Listen', 'শোনো')}
        </button>
        {!hint && (
          <button className="link-btn" disabled={busy} onClick={() => setHint(true)}>
            <Lightbulb />
            {t('Hint', 'ইশারা')}
          </button>
        )}
        {guided && (
          <button className="link-btn" aria-expanded={mouth} onClick={() => setMouth(!mouth)}>
            <ScanFace />
            {t('See the mouth', 'মুখ দেখি')}
          </button>
        )}
      </div>
      {mouth && guided && (
        <MouthGuide key={guide} id={guide} lang={lang} camera={state.consent.camera} busy={busy} speak={speak} />
      )}
      {hint ? (
        <div className="sound-hint" role="status">
          <span>{[...new Set(target.slice(0, Math.max(unit + 1, 3)))].join(' → ')}</span>
          {t('Point to each part or try it together.', 'প্রতিটি অংশ দেখাও বা একসাথে বলার চেষ্টা করো।')}
        </div>
      ) : (
        <p>{t('Point or try it your way.', 'দেখাও বা নিজের মতো করে বলো।')}</p>
      )}
      {state.consent.record && (
        <div className="practice-recorder">
          {recording ? (
            <button className="secondary recording" onClick={recorder.stop}>
              <Square fill="currentColor" />
              {t('Recording · Stop', 'রেকর্ড হচ্ছে · থামাও')}
            </button>
          ) : (
            <button
              className="secondary"
              disabled={busy}
              onClick={() => {
                stopSpeech()
                recorder.start()
              }}
            >
              {clip ? <RotateCcw /> : <Mic />}
              {phase === 'requesting'
                ? t('Getting ready…', 'অপেক্ষা করো…')
                : phase === 'processing'
                  ? t('One moment…', 'একটু অপেক্ষা…')
                  : clip
                    ? t('Try again', 'আবার চেষ্টা')
                    : t('Record', 'রেকর্ড করি')}
            </button>
          )}
          {clip && !recording && (
            <>
              <button
                className="secondary"
                disabled={busy}
                onClick={() => {
                  stopSpeech()
                  recorder.play()
                }}
              >
                <Volume2 />
                {t('Hear myself', 'নিজের কথা শুনি')}
              </button>
              <button className="link-btn" onClick={recorder.discard}>
                <Trash2 size={19} />
                {t('Discard', 'মুছে ফেলি')}
              </button>
            </>
          )}
          {busy && !recording && !clip && (
            <button className="link-btn" onClick={recorder.discard}>
              {t('Cancel', 'বাতিল')}
            </button>
          )}
          {recorder.error && (
            <p role="alert">
              {t(
                'No recording this time. You can use the picture.',
                'রেকর্ড করা যায়নি। ছবিটি ব্যবহার করতে পারো।',
              )}
            </p>
          )}
        </div>
      )}
      <div className="act-actions">
        {!busy && clip && canKeep && (
          <button className="secondary" onClick={() => done(true)}>
            {t('Save recording and finish', 'রেকর্ড রেখে শেষ করি')}
          </button>
        )}
        <button className="primary" onClick={() => done()} disabled={busy}>
          {clip ? t('Finish without saving', 'রেকর্ড না রেখে শেষ করি') : t('Use the picture', 'ছবি দিয়ে বলি')}
          <ArrowRight />
        </button>
      </div>
    </div>
  )
}

export function Play(props: Props) {
  const [game, setGame] = useState<Game>()
  const [focus, setFocus] = useState<string | null>()
  const [finished, setFinished] = useState(false)
  function menu() {
    setGame(undefined)
    setFinished(false)
  }
  const { plan, consent, content } = props.state
  const available = ids.filter((id) => !content.off.includes(id) && (id !== 'explore' || consent.camera))
  function start(next: Game, word?: string | null) {
    props.observe('choice', { tag: 'games' })
    setFocus(word)
    setGame(next)
  }
  async function pick() {
    const { theme, word } = await suggest('game', props.state)
    // A chosen custom word can only appear in the listening game.
    const next = word ? 'listen' : gameForTheme[theme]
    start(available.includes(next) ? next : available[0], word)
  }
  if (!game || !available.includes(game))
    return (
      <Chooser
        mode="play"
        lang={props.lang}
        entries={available.map((id) => games[ids.indexOf(id)])}
        suggested={available.findIndex((id) => id === plan?.activity)}
        start={(i) => start(available[i])}
        pick={pick}
      />
    )
  if (finished) return <Finish lang={props.lang} again={() => setFinished(false)} menu={menu} />
  function finish(detail: AttemptDetail) {
    props.onComplete(detail)
    setFinished(true)
  }
  if (game === 'explore')
    return (
      <Suspense fallback={<div role="status">{translate(props.lang)('Getting ready…', 'প্রস্তুত হচ্ছে…')}</div>}>
        <Explorer lang={props.lang} speak={props.speak} menu={menu} finish={finish} />
      </Suspense>
    )
  const Component = game === 'pronunciation' ? Pronunciation : Find
  return (
    <Component
      {...props}
      game={game}
      menu={menu}
      finish={finish}
      plan={plan?.activity === game ? plan : null}
      focus={focus}
    />
  )
}
