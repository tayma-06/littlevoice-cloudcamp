import { steps } from './activityContent.mjs'
import { useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  Check,
  ListChecks,
  Moon,
  Pencil,
  Plus,
  Shirt,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react'
import { Picture } from './words'
import { stopSpeech } from './speech'
import { suggest } from './suggest'
import type { Theme } from './api'
import { Chooser, Controls, Finish, translate, type Choice, type Entry, type Props } from './ActivityUI'

const routines: Choice[] = [
  [
    'book',
    ['Pack my school bag', 'স্কুলের ব্যাগ গোছাই'],
    ['Get ready for school.', 'স্কুলে যাওয়ার প্রস্তুতি নিই।'],
    <img src="/adventure.webp" alt="" />,
  ],
  [
    'food',
    ['Snack time', 'নাশতার সময়'],
    ['Ask for a favorite snack.', 'পছন্দের নাশতা চাই।'],
    <Picture icon="milk" />,
  ],
  ['rest', ['Time for bed', 'ঘুমের সময়'], ['Wind down for the night.', 'ঘুমের জন্য তৈরি হই।'], <Moon />],
  ['happy', ['Get dressed', 'জামা পরি'], ['Choose clothes for today.', 'আজ কী পরব তা বেছে নিই।'], <Shirt />],
  [
    'water',
    ['Brush my teeth', 'দাঁত মাজি'],
    ['Get ready at the sink.', 'দাঁত মাজার প্রস্তুতি নিই।'],
    <Sparkles />,
  ],
]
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
function stepIcon(line: string) {
  const matches: [RegExp, string][] = [
    [/drink|water|wash|brush|পানি|ধো|ধু|দাঁত|ব্রাশ/i, 'water'],
    [/milk|দুধ/i, 'milk'],
    [/eat|snack|food|lunch|খাব|ভাত|নাশতা/i, 'food'],
    [/book|story|read|school|বই|গল্প|স্কুল|পড়ি/i, 'book'],
    [/wear|shirt|dress|জামা|পোশাক/i, 'shirt'],
    [/bed|sleep|rest|ঘুম|বিশ্রাম/i, 'rest'],
    [/game|toy|play|খেল/i, 'play'],
    [/help|সাহায্য/i, 'help'],
    [/home|বাড়ি/i, 'home'],
    [/toilet|টয়লেট/i, 'toilet'],
  ]
  return matches.find(([pattern]) => pattern.test(line))?.[1] ?? 'step'
}
function StepPicture({ icon, n }: { icon: string; n: number }) {
  return icon === 'shirt' ? (
    <Shirt className="word-picture" />
  ) : icon === 'step' ? (
    <strong>{n}</strong>
  ) : (
    <Picture icon={icon} />
  )
}

export function Adventure({ state, lang, speak, observe, onComplete }: Props) {
  const [selection, select] = useState<string | number>(-1)
  const [index, setIndex] = useState(0)
  const [done, setDone] = useState<number[]>([])
  const [cue, setCue] = useState(false)
  const t = translate(lang)
  const plan = state.plan?.activity === 'adventure' ? state.plan : null
  const level = plan?.level ?? 2
  const routineId = (i: number) => (i < routines.length ? i : state.routines[i - routines.length].id)
  function start(i: number) {
    observe('choice', { tag: 'routines' })
    select(routineId(i))
    setIndex(0)
    setDone([])
    setCue(Boolean(plan && plan.cue !== 'none'))
  }
  const menu = () => select(-1)
  const entries: Choice[] = [
    ...routines,
    ...state.routines.map(({ name, steps }): Choice => [
      'yes',
      [name, name],
      [steps[0], steps[0]],
      <ListChecks />,
    ]),
  ]
  const routine = entries.findIndex((_, i) => routineId(i) === selection)
  const chooser = <Chooser mode="adventure" lang={lang} entries={entries} start={start} pick={async () => start(routineForTheme[(await suggest('routine', state)).theme])} />
  if (routine < 0) return chooser
  const list: Entry[] =
    steps[routine] ??
    state.routines[routine - routines.length].steps.map((line) => [
      stepIcon(line),
      [line, line],
      [line, line],
    ])
  if (index > list.length) return chooser
  if (index === list.length) return <Finish lang={lang} again={() => start(routine)} menu={menu} />
  const [icon, action, phrase] = list[index]
  const last = index + 1 === list.length
  function move(next: number) {
    stopSpeech()
    setIndex(next)
  }
  function advance(completed: boolean) {
    if (completed && !done.includes(index)) setDone([...done, index])
    if (last) {
      if (!completed && done.length === 0) return menu()
      onComplete({ activity: 'adventure', mode: 'touch', cue, level })
    }
    move(index + 1)
  }
  return (
    <div className="act-step routine">
      <Controls lang={lang} back={t('All routines', 'সব কাজ')} menu={menu} skip={() => advance(false)} />
      <span className="act-tag">
        {t(...entries[routine][1])} · {(index + 1).toLocaleString(lang)}/{list.length.toLocaleString(lang)}
      </span>
      <div className="routine-track" data-cue={plan?.cue}>
        {list.map(([icon, action], i) => (
          <button
            key={i}
            aria-label={t(...action)}
            aria-current={i === index ? 'step' : undefined}
            aria-pressed={done.includes(i)}
            onClick={() => move(i)}
          >
            <StepPicture icon={icon} n={i + 1} />
            {done.includes(i) && <Check />}
          </button>
        ))}
      </div>
      <div className="act-practice" aria-live="polite">
        <StepPicture icon={icon} n={index + 1} />
        <h2>{t(...action)}</h2>
        {plan?.cue === 'model' && t(...action) !== t(...phrase) && (
          <p>
            {t('Try saying', 'বলতে পারো')} “{t(...phrase)}”
          </p>
        )}
        {level === 3 && !last && <p>{t('What comes next?', 'এরপর কী করব?')}</p>}
        <button
          className="secondary"
          onClick={() => {
            setCue(true)
            speak(t(...(level === 1 && plan?.cue !== 'model' ? action : phrase)))
          }}
        >
          <Volume2 />
          {level === 1 || plan?.cue === 'model' || t(...action) === t(...phrase)
            ? t('Listen', 'শোনো')
            : t(...phrase)}
        </button>
      </div>
      <div className="act-actions">
        {index > 0 && (
          <button className="secondary" onClick={() => move(index - 1)}>
            <ArrowLeft />
            {t('Back', 'আগের ধাপ')}
          </button>
        )}
        <button className="primary" onClick={() => advance(true)}>
          <Check />
          {last ? t('Finish', 'শেষ করি') : t('Done, next step', 'হয়েছে, পরের ধাপ')}
        </button>
      </div>
      <div className="routine-requests">
        {[
          ['help', t('Please help me', 'আমাকে সাহায্য করো')],
          ['no', t('No, thank you', 'না, ধন্যবাদ')],
          ['hurt', t('It hurts', 'আমার ব্যথা করছে')],
          ['rest', t('I need a break', 'আমি একটু বিশ্রাম চাই')],
        ].map(([icon, label]) => (
          <button key={icon} onClick={() => speak(label)}>
            <Picture icon={icon} />
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

type Routine = Props['state']['routines'][number]

export function RoutineEditor({ state, post, lang }: Pick<Props, 'state' | 'post' | 'lang'>) {
  const t = translate(lang)
  const [draft, setDraft] = useState<Routine>({ id: '', name: '', steps: [''] })
  const [removing, setRemoving] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<'ok' | 'error'>()
  const custom = state.routines
  async function save(routines: Routine[]) {
    setBusy(true)
    setStatus(undefined)
    try {
      await post('/routines', { routines })
      setDraft({ id: '', name: '', steps: [''] })
      setRemoving('')
      setStatus('ok')
    } catch {
      setStatus('error')
    } finally {
      setBusy(false)
    }
  }
  function submit(e: FormEvent) {
    e.preventDefault()
    const entry = {
      id: draft.id || crypto.randomUUID(),
      name: draft.name.trim(),
      steps: draft.steps.map((line) => line.trim()),
    }
    if (!entry.name || entry.steps.some((line) => !line)) return setStatus('error')
    void save(draft.id ? custom.map((r) => (r.id === draft.id ? entry : r)) : [...custom, entry])
  }
  function copy(index: number) {
    setStatus(undefined)
    setDraft(
      index < 0
        ? { id: '', name: '', steps: [''] }
        : { id: '', name: t(...routines[index][1]), steps: steps[index].map(([, action]) => t(...action)) },
    )
  }
  return (
    <section className="cg-form routine-editor">
      <h3>{t('Visual routines', 'ছবিতে রোজকার কাজ')}</h3>
      <p>
        {t(
          'Try a step together away from the screen. Offer a choice and wait for a tap, a gesture or a word.',
          'পর্দা থেকে চোখ সরিয়ে একসাথে একটি ধাপ চেষ্টা করুন। পছন্দ করতে দিন। স্পর্শ, ইশারা বা কথায় উত্তর দেওয়ার সময় দিন।',
        )}
      </p>
      {custom.map((r) => (
        <div key={r.id} className="cg-item cg-row">
          <strong className="cg-copy">{r.name}</strong>
          <button
            type="button"
            className="secondary"
            disabled={busy}
            onClick={() => {
              setDraft(r)
              setRemoving('')
              setStatus(undefined)
            }}
          >
            <Pencil size={17} />
            {t('Edit', 'সম্পাদনা')}
          </button>
          <button
            type="button"
            className="secondary cg-remove"
            disabled={busy}
            onClick={() =>
              removing === r.id ? void save(custom.filter((entry) => entry.id !== r.id)) : setRemoving(r.id)
            }
          >
            <Trash2 size={17} />
            {removing === r.id ? t('Confirm removal', 'মুছে ফেলুন') : t('Remove', 'মুছুন')}
          </button>
          {removing === r.id && (
            <button type="button" className="link-btn" onClick={() => setRemoving('')}>
              {t('Cancel', 'বাতিল')}
            </button>
          )}
        </div>
      ))}
      {status === 'ok' && (
        <p role="status" className="cg-success">
          {t('Routines saved.', 'রোজকার কাজ সংরক্ষিত হয়েছে।')}
        </p>
      )}
      {status === 'error' && (
        <p role="alert" className="cg-error">
          {t(
            'Check the steps and your connection, then try again.',
            'ধাপ ও সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।',
          )}
        </p>
      )}
      {(custom.length < 8 || draft.id) && (
        <form className="cg-form" onSubmit={submit} onChange={() => setStatus(undefined)}>
          {!draft.id && (
            <label>
              {t('Copy a routine to customize', 'পরিবর্তনের জন্য একটি কাজ বেছে নিন')}
              <select value="-1" disabled={busy} onChange={(e) => copy(Number(e.target.value))}>
                <option value="-1">{t('New routine', 'নতুন কাজ')}</option>
                {routines.map(([, name], i) => (
                  <option value={i} key={i}>
                    {t(...name)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            {t('Routine name', 'কাজের নাম')}
            <input
              maxLength={60}
              required
              value={draft.name}
              disabled={busy}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
          </label>
          {draft.steps.map((line, i) => (
            <div key={i} className="routine-line">
              <StepPicture icon={stepIcon(line)} n={i + 1} />
              <label>
                {t('Step ', 'ধাপ ') + (i + 1).toLocaleString(lang)}
                <input
                  required
                  maxLength={100}
                  value={line}
                  disabled={busy}
                  onChange={(e) =>
                    setDraft({ ...draft, steps: draft.steps.map((v, j) => (i === j ? e.target.value : v)) })
                  }
                />
              </label>
              {draft.steps.length > 1 && (
                <button
                  type="button"
                  aria-label={t('Remove step ', 'ধাপ মুছুন ') + (i + 1).toLocaleString(lang)}
                  disabled={busy}
                  className="link-btn"
                  onClick={() => setDraft({ ...draft, steps: draft.steps.filter((_, j) => j !== i) })}
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>
          ))}
          <div className="cg-row">
            {draft.steps.length < 8 && (
              <button
                type="button"
                className="secondary"
                disabled={busy}
                onClick={() => setDraft({ ...draft, steps: [...draft.steps, ''] })}
              >
                <Plus size={18} />
                {t('Add step', 'ধাপ যোগ করুন')}
              </button>
            )}
            <button className="primary" disabled={busy}>
              {t('Save routine', 'কাজ সংরক্ষণ করুন')}
            </button>
            {(draft.id || draft.name || draft.steps.some(Boolean)) && (
              <button type="button" className="link-btn" disabled={busy} onClick={() => copy(-1)}>
                {t('Cancel', 'বাতিল')}
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  )
}
