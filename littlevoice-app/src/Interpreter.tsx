import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AudioLines,
  Check,
  ChevronDown,
  ListMusic,
  MessageCircleMore,
  Mic,
  Play,
  Plus,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react'
import { request, type Lang, type State } from './api'
import { embed, minExamples } from './acoustics.mjs'
import { decodeClip, encodeClip, useRecorder } from './recorder'
import { stopSpeech } from './speech'
import './interpreter.css'

type Translation = (en: string, bn: string) => string
type Example = { id: string; at: number; context: string; saved: boolean }
type Meaning = { id: string; label: string; language: Lang; context: string; examples: Example[] }
type Decision = 'confirmed' | 'corrected' | 'rejected'
type Match = { id: string | null; confidence: 'close' | 'possible' | 'uncertain'; alternatives: string[] }
type Dictionary = {
  entries: Meaning[]
  history: { at: number; decision: Decision; proposed: string | null; chosen: string | null }[]
}
type Props = {
  lang: Lang
  state: State
  speak: (text: string) => void
  onSummary?: (summary: NonNullable<State['speech']>) => void
}

export function Interpreter(props: Props) {
  const { childId, consent } = props.state
  return <SpeechPanel key={childId + JSON.stringify(consent)} {...props} />
}

function Correction({
  t,
  lang,
  entries,
  disabled,
  submit,
}: {
  t: Translation
  lang: Lang
  entries: Meaning[]
  disabled: boolean
  submit: (id: string, newLabel?: string) => void
}) {
  const [selected, setSelected] = useState(entries.length ? '' : 'new')
  return (
    <form
      className="cg-form"
      onSubmit={(e) => {
        e.preventDefault()
        submit(
          selected,
          selected === 'new' ? String(new FormData(e.currentTarget).get('newLabel')) : undefined,
        )
      }}
    >
      {entries.length > 0 && (
        <label>
          {t('Actual meaning', 'সঠিক অর্থ')}
          <select required value={selected} onChange={(e) => setSelected(e.target.value)}>
            <option value="" disabled>
              {t('Choose…', 'বেছে নিন…')}
            </option>
            {entries.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
            <option value="new">{t('Add a new meaning', 'নতুন অর্থ যোগ করুন')}</option>
          </select>
        </label>
      )}
      {selected === 'new' && (
        <label>
          {t('New meaning', 'নতুন অর্থ')} · {lang === 'bn' ? 'বাংলা' : 'English'}
          <input required maxLength={100} pattern=".*\S.*" name="newLabel" />
        </label>
      )}
      <button className="primary" disabled={disabled}>
        {t('Confirm correction', 'সংশোধন নিশ্চিত করুন')}
      </button>
    </form>
  )
}

function SpeechPanel({ lang, state, speak, onSummary }: Props) {
  const t: Translation = (en, bn) => (lang === 'bn' ? bn : en)
  const { consent, childId } = state
  const enabled = consent.learn && consent.record
  const [dictionary, setDictionary] = useState<Dictionary>()
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [target, setTarget] = useState('')
  const [tryMatch, setTryMatch] = useState(false)
  const [match, setMatch] = useState<Match>()
  const [correcting, setCorrecting] = useState(false)
  const [context, setContext] = useState('')
  const [saveAudio, setSaveAudio] = useState(false)
  const [learn, setLearn] = useState(true)
  const [remove, setRemove] = useState('')
  const [confirmed, setConfirmed] = useState<Meaning>()
  const recorder = useRecorder(enabled)
  const { clip, phase } = recorder
  const feature = useMemo(() => clip && embed(clip), [clip])
  const idle = phase === 'idle' && !busy
  const entries = dictionary?.entries ?? []
  const history = dictionary?.history ?? []
  const entry = (id?: string | null) => entries.find((m) => m.id === id)
  const chosen = entry(target) ?? entries[0]
  const result = entry(match?.id)
  const atLimit = (result?.examples.length ?? 0) >= 12
  const reviewOnly = !!result && !correcting && (atLimit || !learn)
  const live = useRef(false)
  const recordArea = useRef<HTMLDivElement>(null)

  async function run(action: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await action()
    } catch (err) {
      const message = err instanceof Error ? err.message : ''
      setError(
        message.includes('already exists')
          ? t(
              'This meaning or sample is already saved. Try a different label or a fresh recording.',
              'এই অর্থ বা নমুনা সংরক্ষিত আছে। অন্য নাম দিন বা নতুন রেকর্ড করুন।',
            )
          : message.includes('already has')
            ? t(
                'The limit is 20 meanings and 12 examples per meaning. Remove one to make room.',
                'সর্বোচ্চ ২০টি অর্থ এবং প্রতি অর্থে ১২টি নমুনা রাখা যায়। একটি সরিয়ে নিন।',
              )
            : t(
                'Could not complete this step. Check the connection, PIN and permissions.',
                'কাজটি করা যায়নি। সংযোগ, পিন ও অনুমতি পরীক্ষা করুন।',
              ),
      )
    } finally {
      setBusy(false)
    }
  }
  function update(data: Dictionary) {
    if (!live.current) return
    setDictionary(data)
    const count = (action: Decision) => data.history.filter((x) => x.decision === action).length
    onSummary?.({
      entries: data.entries.length,
      examples: data.entries.reduce((n, m) => n + m.examples.length, 0),
      confirmed: count('confirmed'),
      corrected: count('corrected'),
      rejected: count('rejected'),
    })
  }
  function load() {
    void run(async () => {
      const data = await request<Dictionary>('/speech/list', {}, childId)
      update(data)
      setTryMatch(data.entries.some((m) => m.examples.length >= minExamples))
    })
  }
  useEffect(() => {
    live.current = true
    if (enabled) load()
    return () => {
      live.current = false
    }
  }, [])

  function clearTake() {
    recorder.discard()
    setContext('')
    setMatch(undefined)
    setConfirmed(undefined)
    setCorrecting(false)
    setSaveAudio(false)
    setLearn(true)
    setRemove('')
    setNotice('')
    setError('')
  }
  function teach(id: string) {
    clearTake()
    setTarget(id)
    setTryMatch(false)
    recordArea.current?.focus()
  }
  function change(path: string, body: object, message: string, after?: (data: Dictionary) => void) {
    return run(async () => {
      const data = await request<Dictionary>('/speech/' + path, body, childId)
      if (!live.current) return
      update(data)
      clearTake()
      after?.(data)
      setNotice(message)
    })
  }
  function review(decision: Decision | 'enroll', meaning?: Meaning, newLabel?: string) {
    if (!clip || !feature) return
    void change(
      'review',
      {
        feature,
        decision,
        proposed: match?.id,
        ...(decision !== 'rejected' && {
          entry: meaning?.id,
          ...(newLabel && { newLabel, language: lang }),
          confirmed: true,
          ...(reviewOnly
            ? { reviewOnly: true }
            : { context, audio: saveAudio ? encodeClip(clip) : undefined }),
        }),
      },
      reviewOnly && decision === 'confirmed'
        ? t('Meaning confirmed. Recording discarded.', 'অর্থ নিশ্চিত হয়েছে। রেকর্ডিং বাদ দেওয়া হয়েছে।')
        : decision !== 'rejected'
          ? t('Confirmed example saved.', 'নিশ্চিত নমুনা সংরক্ষিত হয়েছে।')
          : t('Recording discarded.', 'রেকর্ডিং বাদ দেওয়া হয়েছে।'),
      (data) => {
        const chosen = newLabel ? data.entries[0] : meaning
        if (chosen) {
          setTarget(chosen.id)
          setConfirmed(chosen)
        }
      },
    )
  }
  function removeButton(id: string, kind: 'entry' | 'example') {
    const action =
      kind === 'entry' ? t('Delete meaning and examples', 'অর্থ ও নমুনা মুছুন') : t('Delete example', 'নমুনা মুছুন')
    return remove === id ? (
      <div className="cg-row">
        <button type="button" className="link-btn" onClick={() => setRemove('')}>
          {t('Cancel', 'বাতিল')}
        </button>
        <button
          type="button"
          className="secondary cg-remove"
          disabled={!idle}
          onClick={() => void change(kind + '/delete', { id }, t('Deleted.', 'মুছে ফেলা হয়েছে।'))}
        >
          {t('Confirm', 'নিশ্চিত করুন')} · {action}
        </button>
      </div>
    ) : (
      <button
        type="button"
        className="link-btn sp-remove"
        disabled={!idle || !!clip}
        onClick={() => setRemove(id)}
      >
        <Trash2 size={18} />
        {action}
      </button>
    )
  }
  function meaningForm(meaning?: Meaning) {
    return (
      <form
        className="cg-form"
        key={meaning?.label}
        onSubmit={(e) => {
          e.preventDefault()
          const form = e.currentTarget
          void change(
            'entry',
            { id: meaning?.id, ...Object.fromEntries(new FormData(form)) },
            meaning
              ? t('Changes saved.', 'পরিবর্তন সংরক্ষিত হয়েছে।')
              : t(
                  'Meaning added. Record two different examples to begin.',
                  'অর্থ যোগ হয়েছে। শুরু করতে দুটি আলাদা নমুনা রেকর্ড করুন।',
                ),
            (data) => {
              if (!meaning) {
                form.reset()
                teach(data.entries[0].id)
              }
            },
          )
        }}
      >
        <div className="cg-fields">
          <label>
            {t('Intended meaning', 'কথার অর্থ')}
            <input
              name="label"
              lang={meaning?.language}
              required
              maxLength={100}
              pattern=".*\S.*"
              placeholder={t('I want water', 'পানি চাই')}
              defaultValue={meaning?.label}
            />
          </label>
          <label>
            {t('Language', 'ভাষা')}
            <select name="language" defaultValue={meaning?.language ?? lang}>
              <option value="bn">বাংলা</option>
              <option value="en">English</option>
            </select>
          </label>
        </div>
        <label>
          {t('Context (optional)', 'পরিস্থিতি (ঐচ্ছিক)')}
          <input
            name="context"
            maxLength={100}
            placeholder={t('At breakfast', 'সকালের নাশতার সময়')}
            defaultValue={meaning?.context}
          />
        </label>
        <button className="primary" disabled={!idle || !!clip}>
          {meaning ? (
            <>
              <Check size={18} />
              {t('Save changes', 'পরিবর্তন রাখুন')}
            </>
          ) : (
            <>
              <Plus size={18} />
              {t('Add meaning', 'অর্থ যোগ করুন')}
            </>
          )}
        </button>
      </form>
    )
  }
  const board = (
    <a className="link-btn" href="#words">
      <MessageCircleMore size={20} />
      {t('Use the picture board', 'ছবির বোর্ড ব্যবহার করুন')}
    </a>
  )
  const decisions = {
    confirmed: t('Confirmed', 'নিশ্চিত'),
    corrected: t('Corrected', 'সংশোধিত'),
    rejected: t('Not sure', 'নিশ্চিত নই'),
  }
  return (
    <section className="sp-panel">
      <h2 className="cg-row">
        <AudioLines size={28} />
        {t('Personal speech dictionary', 'নিজস্ব কথার অভিধান')}
      </h2>
      <p>
        {t(
          'Check each meaning with the child. For pain, safety or urgent care, always check directly.',
          'প্রতিটি অর্থ শিশুর সঙ্গে যাচাই করুন। ব্যথা, নিরাপত্তা বা জরুরি যত্নের জন্য সবসময় সরাসরি নিশ্চিত হোন।',
        )}
      </p>
      {!enabled ? (
        <aside className="cg-aside">
          <h3>{t('The dictionary is off', 'অভিধান বন্ধ আছে')}</h3>
          <p>
            {t(
              'Enable recording and dictionary learning in Settings to teach or match short sounds. You can use pictures at any time.',
              'ছোট কথার নমুনা শেখাতে বা মেলাতে সেটিংসে রেকর্ডিং ও অভিধানে শেখার অনুমতি দিন। যেকোনো সময় ছবি ব্যবহার করতে পারেন।',
            )}
          </p>
          {board}
        </aside>
      ) : !dictionary ? (
        <div role="status">
          {busy ? (
            t('Opening dictionary…', 'অভিধান খুলছে…')
          ) : (
            <button className="secondary" onClick={load}>
              {t('Try again', 'আবার চেষ্টা করুন')}
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="sp-columns">
            <div ref={recordArea} tabIndex={-1} className="sp-recorder">
              {!chosen ? (
                <>
                  <Mic size={44} />
                  <h3>{t('Start with a familiar request', 'পরিচিত একটি অনুরোধ দিয়ে শুরু করুন')}</h3>
                  <p>
                    {t(
                      'Add its meaning, then record two short examples on separate tries. The dictionary compares new sounds with this child’s confirmed examples only.',
                      'অর্থ যোগ করে আলাদাভাবে দুটি ছোট নমুনা রেকর্ড করুন। অভিধানটি শুধু এই শিশুর নিশ্চিত করা নমুনার সঙ্গে নতুন কথা মেলায়।',
                    )}
                  </p>
                </>
              ) : (
                <>
                  <div className="sp-modes">
                    <button
                      disabled={!idle || !!clip}
                      aria-pressed={!tryMatch}
                      onClick={() => teach(chosen.id)}
                    >
                      {t('Teach', 'শেখান')}
                    </button>
                    <button
                      disabled={!idle || !!clip}
                      aria-pressed={tryMatch}
                      onClick={() => {
                        clearTake()
                        setTryMatch(true)
                      }}
                    >
                      {t('Find a match', 'মিল খুঁজুন')}
                    </button>
                  </div>
                  {!tryMatch ? (
                    <label>
                      {t('Record for', 'যে কথার নমুনা নেবেন')}
                      <select
                        disabled={!idle || !!clip}
                        value={chosen.id}
                        onChange={(e) => teach(e.target.value)}
                      >
                        {entries.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.label} ({m.examples.length.toLocaleString(lang)})
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <p>
                      {t(
                        'Only meanings with two or more confirmed examples can be suggested.',
                        'কমপক্ষে দুটি নিশ্চিত নমুনা থাকলে তবেই সম্ভাব্য অর্থ দেখানো হবে।',
                      )}
                    </p>
                  )}
                  {!tryMatch && chosen.examples.length >= 12 ? (
                    <p>
                      {t(
                        'This meaning has 12 examples. Remove one before teaching another.',
                        'এই অর্থের ১২টি নমুনা আছে। নতুন নমুনা শেখাতে একটি সরান।',
                      )}
                    </p>
                  ) : phase === 'recording' ? (
                    <button className="sp-record sp-live" aria-live="assertive" onClick={recorder.stop}>
                      <Square fill="currentColor" />
                      {t('Recording · Stop', 'রেকর্ড হচ্ছে · থামান')}
                    </button>
                  ) : phase === 'requesting' || phase === 'processing' ? (
                    <button className="secondary" onClick={clearTake}>
                      {phase === 'requesting'
                        ? t('Waiting for microphone · Cancel', 'মাইক্রোফোনের অপেক্ষায় · বাতিল')
                        : t('Preparing clip · Cancel', 'রেকর্ড তৈরি হচ্ছে · বাতিল')}
                    </button>
                  ) : !clip && phase !== 'playing' ? (
                    <button
                      className="sp-record"
                      disabled={!idle}
                      onClick={() => {
                        stopSpeech()
                        clearTake()
                        void recorder.start()
                      }}
                    >
                      <Mic size={30} />
                      {tryMatch
                        ? t('Record to compare', 'মেলাতে রেকর্ড করুন')
                        : t('Record example', 'নমুনা রেকর্ড করুন')}
                    </button>
                  ) : null}
                  {!clip && phase === 'idle' && (tryMatch || chosen.examples.length < 12) && (
                    <small>
                      {t(
                        'Ask first. Stop any time or after 4 seconds.',
                        'আগে সম্মতি নিন। যেকোনো সময় থামান বা ৪ সেকেন্ড পর রেকর্ড বন্ধ হবে।',
                      )}
                    </small>
                  )}
                  {phase === 'playing' && (
                    <button className="secondary" onClick={recorder.stop}>
                      <Square size={18} />
                      {t('Stop playback', 'শোনা থামান')}
                    </button>
                  )}
                  {recorder.error && (
                    <p role="alert" className="cg-error">
                      {t(
                        'Could not use audio. Check the microphone or choose pictures.',
                        'অডিও ব্যবহার করা যায়নি। মাইক্রোফোন দেখুন অথবা ছবি বেছে নিন।',
                      )}
                    </p>
                  )}
                  {clip && (
                    <>
                      <div className="cg-row">
                        {phase !== 'playing' && (
                          <button className="secondary" disabled={!idle} onClick={() => void recorder.play()}>
                            <Play size={18} />
                            {t('Listen', 'শুনুন')}
                          </button>
                        )}
                        <button className="link-btn" disabled={busy} onClick={clearTake}>
                          {t('Discard', 'বাদ দিন')}
                        </button>
                      </div>
                      {!feature ? (
                        <p role="status">
                          {t(
                            'I’m not sure what this means. Try a clear, short sound with a quiet pause.',
                            'এর অর্থ বুঝতে পারছি না। একটু বিরতি দিয়ে ছোট ও পরিষ্কার করে আবার চেষ্টা করুন।',
                          )}
                        </p>
                      ) : tryMatch && !match ? (
                        <button
                          className="primary"
                          disabled={!idle}
                          onClick={() =>
                            void run(async () => {
                              setMatch(await request<Match>('/speech/match', { feature }, childId))
                            })
                          }
                        >
                          {t('Suggest meaning', 'সম্ভাব্য অর্থ দেখুন')}
                        </button>
                      ) : (
                        <>
                          {match && (
                            <div className="sp-result" role="status">
                              {result ? (
                                <>
                                  <small>
                                    {match.confidence === 'close'
                                      ? t('Close sound match', 'বেশ মিল আছে')
                                      : t('Possible sound match', 'কিছু মিল আছে')}
                                  </small>
                                  <h3 lang={result.language}>{result.label}?</h3>
                                  {result.context && <p>{result.context}</p>}
                                  {match.alternatives.length > 0 && (
                                    <small>
                                      {t('Also possible', 'অন্য সম্ভাবনা')} ·{' '}
                                      {match.alternatives.map((id) => entry(id)?.label).join(' / ')}
                                    </small>
                                  )}
                                </>
                              ) : (
                                <h3>{t('I’m not sure what this means.', 'এর অর্থ বুঝতে পারছি না।')}</h3>
                              )}
                            </div>
                          )}
                          {result && !correcting && (
                            <label className="cg-mic">
                              <input
                                type="checkbox"
                                disabled={atLimit}
                                checked={!reviewOnly}
                                onChange={(e) => setLearn(e.target.checked)}
                              />
                              {atLimit
                                ? t(
                                    '12 examples saved. This take will be discarded.',
                                    '১২টি নমুনা আছে। এই রেকর্ডিং বাদ যাবে।',
                                  )
                                : t('Save this example if confirmed', 'নিশ্চিত করলে নমুনা রাখুন')}
                            </label>
                          )}
                          {!reviewOnly && (
                            <>
                              <label>
                                {t('When was this said? (optional)', 'কখন বলেছে? (ঐচ্ছিক)')}
                                <input
                                  maxLength={100}
                                  value={context}
                                  onChange={(e) => setContext(e.target.value)}
                                />
                              </label>
                              {consent.saveAudio && (
                                <label className="cg-mic">
                                  <input
                                    type="checkbox"
                                    checked={saveAudio}
                                    onChange={(e) => setSaveAudio(e.target.checked)}
                                  />
                                  {t('Keep this audio for playback', 'পরে শোনার জন্য এই অডিও রাখুন')}
                                </label>
                              )}
                              <small>
                                {t(
                                  'Confirming saves this sound pattern for this child only.',
                                  'নিশ্চিত করলে শুধু এই শিশুর জন্য শব্দের ধরনটি সংরক্ষিত হবে।',
                                )}
                              </small>
                            </>
                          )}
                          {!match ? (
                            <button
                              className="primary"
                              disabled={!idle}
                              onClick={() => review('enroll', chosen)}
                            >
                              <Check size={18} />
                              {t('Confirm example', 'নমুনা নিশ্চিত করুন')}
                            </button>
                          ) : (
                            <>
                              <div className="cg-row">
                                {result && !correcting && (
                                  <button
                                    className="primary"
                                    disabled={!idle}
                                    onClick={() => review('confirmed', result)}
                                  >
                                    <Check size={18} />
                                    {t('Confirm', 'নিশ্চিত করুন')}
                                  </button>
                                )}
                                <button
                                  className="secondary"
                                  disabled={!idle}
                                  onClick={() => setCorrecting(!correcting)}
                                >
                                  {correcting
                                    ? t('Cancel', 'বাতিল')
                                    : result
                                      ? t('Correct', 'সংশোধন করুন')
                                      : t('Choose meaning', 'অর্থ বেছে নিন')}
                                </button>
                                <button
                                  className="link-btn"
                                  disabled={!idle}
                                  onClick={() => review('rejected')}
                                >
                                  {t('Not sure', 'নিশ্চিত নই')}
                                </button>
                              </div>
                              {correcting && (
                                <Correction
                                  t={t}
                                  lang={lang}
                                  disabled={!idle}
                                  entries={entries.filter((m) => m.id !== result?.id)}
                                  submit={(id, newLabel) => review('corrected', entry(id), newLabel)}
                                />
                              )}
                            </>
                          )}
                        </>
                      )}
                    </>
                  )}
                  {confirmed && (
                    <button className="secondary" disabled={!idle} onClick={() => speak(confirmed.label)}>
                      <Volume2 size={19} />
                      {confirmed.label}
                    </button>
                  )}
                </>
              )}
              {board}
            </div>
            <div className="sp-add">
              <h3>{t('Add a meaning', 'অর্থ যোগ করুন')}</h3>
              {meaningForm()}
              <p>
                {t(
                  'Only sound patterns are compared. Context is a note for caregivers.',
                  'শুধু শব্দের ধরন মেলানো হয়। পরিস্থিতির নোট অভিভাবকের জন্য।',
                )}
              </p>
            </div>
          </div>
          {notice && (
            <p className="cg-success" role="status">
              {notice}
            </p>
          )}
          <h3>
            {t('Meanings', 'অর্থ')} · {entries.length.toLocaleString(lang)}
          </h3>
          {entries.map((m) => (
            <details key={m.id} className="sp-entry">
              <summary>
                <span lang={m.language}>{m.label}</span>
                <small>
                  {m.examples.length.toLocaleString(lang)}{' '}
                  {t(m.examples.length === 1 ? 'example' : 'examples', 'নমুনা')}
                </small>
                <ChevronDown size={19} />
              </summary>
              <div className="sp-details">
                <div className="cg-row">
                  <button className="secondary" disabled={!idle || !!clip} onClick={() => teach(m.id)}>
                    <Mic size={18} />
                    {t('Add example', 'নমুনা যোগ করুন')}
                  </button>
                  <button className="link-btn" disabled={!idle} onClick={() => speak(m.label)}>
                    <Volume2 size={18} />
                    {t('Say meaning', 'অর্থ বলুন')}
                  </button>
                </div>
                {m.examples.map((example) => (
                  <div className="cg-row cg-item" key={example.id}>
                    <div className="cg-copy">
                      <strong>{new Date(example.at).toLocaleString(lang)}</strong>
                      {example.context && <p>{example.context}</p>}
                    </div>
                    {example.saved && (
                      <button
                        className="secondary"
                        disabled={!idle}
                        onClick={() =>
                          void run(async () => {
                            const { audio } = await request<{ audio: string }>(
                              '/speech/play',
                              { id: example.id },
                              childId,
                            )
                            if (live.current) void recorder.play(decodeClip(audio))
                          })
                        }
                      >
                        <Play size={18} />
                        {t('Play sample', 'নমুনা শুনুন')}
                      </button>
                    )}
                    {entries.length > 1 && (
                      <form
                        className="cg-row"
                        onSubmit={(e) => {
                          e.preventDefault()
                          void change(
                            'example/move',
                            { id: example.id, entry: new FormData(e.currentTarget).get('entry') },
                            t('Example moved.', 'নমুনা সরানো হয়েছে।'),
                          )
                        }}
                      >
                        <select
                          required
                          name="entry"
                          aria-label={t('Move sample to', 'যে অর্থে নেবেন')}
                          defaultValue=""
                        >
                          <option value="" disabled>
                            {t('Move to…', 'সরান…')}
                          </option>
                          {entries
                            .filter((item) => item.id !== m.id)
                            .map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.label}
                              </option>
                            ))}
                        </select>
                        <button className="link-btn" disabled={!idle || !!clip}>
                          {t('Move', 'সরান')}
                        </button>
                      </form>
                    )}
                    {removeButton(example.id, 'example')}
                  </div>
                ))}
                <h3>{t('Edit meaning', 'অর্থ সম্পাদনা করুন')}</h3>
                {meaningForm(m)}
                {removeButton(m.id, 'entry')}
              </div>
            </details>
          ))}
          {consent.history && (
            <details className="sp-entry">
              <summary>
                <ListMusic size={20} />
                <span>
                  {t('Reviews', 'পর্যালোচনা')} · {history.length.toLocaleString(lang)}
                </span>
                <ChevronDown size={19} />
              </summary>
              <div className="sp-details">
                <p>
                  {t(
                    'Up to 200 recent decisions. The first meaning is the suggestion.',
                    'সাম্প্রতিক সর্বোচ্চ ২০০টি সিদ্ধান্ত। প্রথমটি প্রস্তাবিত অর্থ।',
                  )}
                </p>
                {history.map((h, i) => (
                  <div className="cg-row" key={i}>
                    <small>{new Date(h.at).toLocaleString(lang)}</small>
                    <span className="cg-copy">
                      {entry(h.proposed)?.label ?? t('Unsure', 'অনিশ্চিত')}
                      {h.decision === 'corrected' && ' → ' + entry(h.chosen)?.label}
                    </span>
                    <strong>{decisions[h.decision]}</strong>
                  </div>
                ))}
              </div>
            </details>
          )}
        </>
      )}
      {error && (
        <p role="alert" className="cg-error">
          {error}
        </p>
      )}
    </section>
  )
}
