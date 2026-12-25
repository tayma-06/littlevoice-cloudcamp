import { useState, type FormEvent } from 'react'
import { Brain, ChartColumn, Check, LockKeyhole, LogOut, Plus, Trash2 } from 'lucide-react'
import type { Lang, Preference, State, Post } from './api'
import { Picture } from './words'
import './caregiver.css'
import { SpeechDiagnostics } from './SpeechDiagnostics'

type Props = {
  lang: Lang
  state: State
  post: Post
  exit: () => void
  label: (id: string) => string
  calm?: boolean
  onCalm?: (value: boolean) => void
}
type Tab = 'activity' | 'learning' | 'review' | 'words' | 'profile'

export function Caregiver({ lang, state, post, exit, label, calm = false, onCalm }: Props) {
  const t = (en: string, bn: string) => (lang === 'bn' ? bn : en)
  const [tab, setTab] = useState<Tab>('activity')
  const [days, setDays] = useState(7)
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const warning = t(
    'For this demo, use a nickname and fictional examples only.',
    'এই ডেমোতে শুধু ডাকনাম ও কাল্পনিক উদাহরণ ব্যবহার করুন।',
  )
  async function save(path: string, data: object, message: string) {
    if (busy) return false
    setError('')
    setNotice('')
    setBusy(true)
    try {
      await post(path, data)
      setNotice(message)
      return true
    } catch (err) {
      const msg = err instanceof Error ? err.message : ''
      setError(
        msg.includes('Too many')
          ? t('Too many attempts. Wait one minute.', 'অনেকবার চেষ্টা করা হয়েছে। এক মিনিট অপেক্ষা করুন।')
          : path === '/unlock'
            ? t('Check your PIN and try again.', 'পিন পরীক্ষা করে আবার চেষ্টা করুন।')
            : msg.includes('already')
              ? t('This entry already exists.', 'এটি আগে থেকেই আছে।')
              : t(
                  'Could not save. Check the fields and your connection.',
                  'সংরক্ষণ করা যায়নি। তথ্য ও সংযোগ পরীক্ষা করুন।',
                ),
      )
      return false
    } finally {
      setBusy(false)
    }
  }
  async function unlock(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const pin = String(data.get('pin'))
    if (!state.pinSet && pin !== data.get('again')) {
      setError(t('The PINs do not match.', 'পিন দুটি মিলছে না।'))
      return
    }
    setConfirm('')
    setTab('activity')
    await save('/unlock', { pin }, '')
    form.reset()
  }
  const messages = (
    <>
      {error && (
        <p role="alert" className="cg-error">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="cg-success">
          {notice}
        </p>
      )}
    </>
  )
  if (!state.unlocked)
    return (
      <form className="panel cg cg-pin" onSubmit={unlock}>
        <LockKeyhole size={36} />
        <h2>
          {state.pinSet
            ? t('Caregiver PIN', 'অভিভাবকের পিন')
            : t('Create a caregiver PIN', 'অভিভাবকের পিন তৈরি করুন')}
        </h2>
        <p>{warning}</p>
        <label>
          {t('PIN (4–8 digits)', 'পিন (৪–৮ সংখ্যা)')}
          <input
            required
            type="password"
            name="pin"
            inputMode="numeric"
            minLength={4}
            maxLength={8}
            pattern="[0-9]{4,8}"
            autoComplete={state.pinSet ? 'current-password' : 'new-password'}
          />
        </label>
        {!state.pinSet && (
          <label>
            {t('Repeat PIN', 'আবার পিন দিন')}
            <input
              required
              type="password"
              name="again"
              inputMode="numeric"
              minLength={4}
              maxLength={8}
              pattern="[0-9]{4,8}"
              autoComplete="new-password"
            />
          </label>
        )}
        {messages}
        <button className="primary" disabled={busy}>
          {state.pinSet ? t('Unlock', 'খুলুন') : t('Set PIN', 'পিন সেট করুন')}
        </button>
      </form>
    )

  const tabs: [Tab, string][] = [
    ['activity', t('Activity', 'কার্যক্রম')],
    ['learning', t('Learning', 'শিখন')],
    ['review', t('Reviews', 'পর্যালোচনা') + ' (' + state.pending.toLocaleString(lang) + ')'],
    ['words', t('Vocabulary', 'শব্দভান্ডার')],
    ['profile', t('Settings', 'সেটিংস')],
  ]
  const phraseFields = (review?: State['reviews'][number]) => (
    <div className="cg-fields">
      <label>
        {t('Phrase', 'মূল বার্তা')}
        <input name="en" required maxLength={100} defaultValue={review?.en} pattern=".*\S.*" />
      </label>
      <label>
        {t('Bangla (optional)', 'বাংলা (ঐচ্ছিক)')}
        <input name="bn" maxLength={100} defaultValue={review?.bn} />
      </label>
      {!review && (
        <label>
          {t('Sounds like (optional)', 'যেমন শোনায় (ঐচ্ছিক)')}
          <input name="alias" maxLength={100} />
        </label>
      )}
      <label>
        {t('Symbol', 'প্রতীক')}
        <select name="icon">
          <option value="star">{t('Star', 'তারা')}</option>
          <option value="heart">{t('Heart', 'হৃদয়')}</option>
          <option value="toy">{t('Toy', 'খেলনা')}</option>
          <option value="sun">{t('Sun', 'সূর্য')}</option>
          <option value="drink">{t('Drink', 'পানীয়')}</option>
          <option value="meal">{t('Food', 'খাবার')}</option>
          <option value="chat">{t('Chat', 'কথা')}</option>
        </select>
      </label>
    </div>
  )
  function remove(id: string, action: string, path: string, data: object) {
    return confirm === id ? (
      <div className="cg-row">
        <button type="button" className="secondary" onClick={() => setConfirm('')}>
          {t('Cancel', 'বাতিল')}
        </button>
        <button
          type="button"
          className="secondary cg-remove"
          disabled={busy}
          onClick={async () => {
            if (await save(path, data, t('Removed.', 'মুছে ফেলা হয়েছে।'))) {
              setConfirm('')
              if (path === '/reset') exit()
            }
          }}
        >
          {t('Confirm', 'নিশ্চিত করুন')} · {action}
        </button>
      </div>
    ) : (
      <button type="button" className="secondary cg-remove" disabled={busy} onClick={() => setConfirm(id)}>
        <Trash2 size={17} />
        {action}
      </button>
    )
  }
  const floor = new Date()
  floor.setHours(0, 0, 0, 0)
  floor.setDate(floor.getDate() - days + 1)
  const events = state.events.filter((e) => e.at >= floor.getTime())
  const practice = new Map<string, number>()
  for (const item of events) {
    if (item.word && (item.kind === 'talk' || item.kind === 'confirmed')) {
      const ids = Array.isArray(item.word) ? item.word : [item.word]
      for (const id of ids) practice.set(id, (practice.get(id) ?? 0) + 1)
    }
  }
  const top = Array.from(practice)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
  const kinds = [
    ['talk', t('Picture board', 'ছবির বোর্ড')],
    ['play', t('Games', 'খেলা')],
    ['story', t('Stories', 'গল্প')],
    ['adventure', t('Routines', 'রোজকার কাজ')],
    ['confirmed', t('Confirmed suggestions', 'নিশ্চিত বার্তা')],
    ['rejected', t('Declined suggestions', 'বাদ দেওয়া বার্তা')],
    ['choice', t('Content choices', 'বিষয় বেছে নেওয়া')],
    ['answer', t('Game answers', 'খেলার উত্তর')],
  ].map(([kind, title]) => ({ kind, title, total: events.filter((e) => e.kind === kind).length }))
  const max = Math.max(1, ...kinds.map((k) => k.total))
  return (
    <div className="cg">
      <div className="cg-row cg-nav">
        {tabs.map(([id, title]) => (
          <button
            key={id}
            className={tab === id ? 'primary' : 'secondary'}
            disabled={busy}
            aria-pressed={tab === id}
            onClick={() => {
              setNotice('')
              setError('')
              setConfirm('')
              setTab(id)
            }}
          >
            {title}
          </button>
        ))}
        <button className="secondary" onClick={exit} disabled={busy}>
          <LogOut size={18} />
          {t('Lock & exit', 'লক করে বের হন')}
        </button>
      </div>
      {messages}
      <div className="panel cg-body">
        {tab === 'words' && (
          <>
            <h2>{t('Add a word or phrase', 'শব্দ বা বার্তা যোগ করুন')}</h2>
            <p>
              {t('Only add phrases you have verified with the child.', 'শিশুর সঙ্গে যাচাই করা বার্তাই যোগ করুন।')}
            </p>
            <form
              className="cg-form"
              onSubmit={async (e) => {
                e.preventDefault()
                const form = e.currentTarget
                if (
                  await save(
                    '/word',
                    Object.fromEntries(new FormData(form)),
                    t('Word added to the board.', 'বোর্ডে শব্দ যোগ করা হয়েছে।'),
                  )
                )
                  form.reset()
              }}
            >
              {phraseFields()}
              <button disabled={busy} className="primary">
                <Plus size={18} />
                {t('Add word', 'শব্দ যোগ করুন')}
              </button>
            </form>
            <h3>
              {t('Approved words', 'অনুমোদিত শব্দ')} · {state.words.length.toLocaleString(lang)}
            </h3>
            {state.words.map((w) => (
              <div className="cg-row cg-item" key={w.id}>
                <Picture icon={w.icon} />
                <div className="cg-copy">
                  <strong>{w.en}</strong>
                  {w.bn && <p>{w.bn}</p>}
                  {w.alias && (
                    <p>
                      {t('Sounds like', 'যেমন শোনায়')} “{w.alias}”
                    </p>
                  )}
                </div>
                {remove(w.id, t('Remove', 'সরান'), '/word/delete', { id: w.id })}
              </div>
            ))}
          </>
        )}
        {tab === 'learning' && (
          <>
            <div className="cg-row cg-head">
              <h2>
                <Brain size={26} />
                {t('Learning profile', 'শিখনের প্রোফাইল')}
              </h2>
              <span className="cg-tag">
                {t('Updated after every activity', 'প্রতিটি কাজের পর হালনাগাদ')}
              </span>
            </div>
            <p>
              {t(
                'Interests come from choices, words and game answers. Confirm or hide any guess before using it.',
                'আগ্রহ বেছে নেওয়া, শব্দ ও খেলার উত্তর থেকে অনুমান করা হয়। ব্যবহারের আগে অনুমান নিশ্চিত করুন বা লুকান।',
              )}
            </p>
            <div className="cg-columns">
              <div className="cg-chart">
                <h3>{t('Observed interests', 'পর্যবেক্ষিত আগ্রহ')}</h3>
                {state.learning.interests.length === 0 && (
                  <p>
                    {t(
                      'Choose a story, play a game or say a picture message to start building this profile.',
                      'এই প্রোফাইল শুরু করতে গল্প বেছে নাও, খেলো অথবা ছবি দিয়ে বার্তা বলো।',
                    )}
                  </p>
                )}
                {state.learning.interests.map((interest) => {
                  const labels: Record<Preference, string> = {
                    auto: t('Keep', 'রাখি'),
                    favorite: t('Favorite', 'প্রিয়'),
                    hidden: t('Hide', 'লুকাই'),
                  }
                  const trends = {
                    rising: t('growing', 'বাড়ছে'),
                    steady: t('steady', 'স্থির'),
                    quiet: t('less recent', 'কম সম্প্রতি'),
                  }
                  return (
                    <div className="cg-interest" key={interest.tag}>
                      <div className="cg-row">
                        <strong>{interest.label[lang === 'bn' ? 1 : 0]}</strong>
                        <span className="cg-copy">
                          {interest.score}% · {interest.evidence.toLocaleString(lang)}{' '}
                          {t('signals', 'সংকেত')} · {trends[interest.trend]}
                        </span>
                      </div>
                      <div className="cg-bar" aria-hidden="true">
                        <div>
                          <i style={{ width: interest.score + '%' }} />
                        </div>
                      </div>
                      <div className="cg-row">
                        {(['auto', 'favorite', 'hidden'] as Preference[]).map((choice) => (
                          <button
                            key={choice}
                            type="button"
                            className={interest.choice === choice ? 'primary' : 'secondary'}
                            disabled={busy}
                            aria-pressed={interest.choice === choice}
                            onClick={() =>
                              void save(
                                '/learning/interest',
                                { tag: interest.tag, choice },
                                t('Preference saved.', 'পছন্দ সংরক্ষিত।'),
                              )
                            }
                          >
                            {labels[choice]}
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
              <aside className="cg-aside">
                <label>
                  {t('Challenge level', 'চ্যালেঞ্জের মাত্রা')}
                  <select
                    value={state.learning.overrides.difficulty}
                    disabled={busy}
                    onChange={(e) =>
                      void save(
                        '/learning/difficulty',
                        { level: e.target.value },
                        t('Challenge level saved.', 'মাত্রা সংরক্ষিত।'),
                      )
                    }
                  >
                    <option value="auto">{t('Adapt automatically', 'স্বয়ংক্রিয়ভাবে ঠিক করুন')}</option>
                    <option value="gentle">{t('Gentle', 'ধীর')}</option>
                    <option value="steady">{t('Steady', 'মাঝারি')}</option>
                    <option value="stretch">{t('Stretch', 'কঠিন')}</option>
                  </select>
                </label>
                <h3>{t('Learning plan', 'শিখনের পরিকল্পনা')}</h3>
                <ul className="cg-plan">
                  {state.learning.plan.map((item, i) => (
                    <li key={i}>{t(...item)}</li>
                  ))}
                </ul>
                <h3>{t('Practice goal', 'অনুশীলনের লক্ষ্য')}</h3>
                <p>
                  {state.goal.toLocaleString(lang)}{' '}
                  {t('stars a day', 'টি তারা প্রতিদিন')}
                </p>
                <h3>{t('Recurring practice', 'বারবার অনুশীলন')}</h3>
                {state.learning.mistakes.length === 0 && (
                  <p>{t('No repeated answers to review yet.', 'এখনো বারবার ভুল উত্তর নেই।')}</p>
                )}
                {state.learning.mistakes.slice(0, 3).map((item) => (
                  <div className="cg-row" key={item.word}>
                    <span className="cg-copy">{item.label}</span>
                    <strong>{item.count.toLocaleString(lang)}</strong>
                  </div>
                ))}
                <h3>{t('Skills', 'দক্ষতা')}</h3>
                {state.learning.skills.map((skill) => {
                  const levels = {
                    emerging: t('emerging', 'শুরু'),
                    developing: t('developing', 'বিকাশমান'),
                    strong: t('strong', 'শক্তিশালী'),
                  }
                  return (
                    <div className="cg-row" key={skill.id}>
                      <span className="cg-copy">{skill.label[lang === 'bn' ? 1 : 0]}</span>
                      <strong>{levels[skill.level]}</strong>
                      {skill.accuracy !== null && <small>{skill.accuracy}%</small>}
                    </div>
                  )
                })}
                <small>
                  {state.learning.model
                    ? t('Refined by the optional local model.', 'ঐচ্ছিক স্থানীয় মডেল দ্বারা উন্নত।')
                    : t('Made from the rule-based engine.', 'নিয়মভিত্তিক ইঞ্জিন থেকে তৈরি।')}
                </small>
              </aside>
            </div>
            <p>
              {t(
                'These are practice estimates, not a measure of speech development or therapy.',
                'এগুলো অনুশীলনের অনুমান; কথার বিকাশের মাপকাঠি বা চিকিৎসা নয়।',
              )}
            </p>
          </>
        )}
        {tab === 'review' && (
          <>
            <h2>{t('Review requests', 'পর্যালোচনার অনুরোধ')}</h2>
            <p>
              {state.reviews.length
                ? t(
                    'Verify the intended meaning with the child before approving.',
                    'অনুমোদনের আগে শিশুর সঙ্গে বার্তার অর্থ যাচাই করুন।',
                  )
                : t('No requests waiting for review.', 'কোনো অনুরোধ অপেক্ষায় নেই।')}
            </p>
            {state.reviews.map((r) => (
              <form
                className="cg-form cg-item"
                key={r.id}
                onSubmit={(e) => {
                  e.preventDefault()
                  void save(
                    '/review/resolve',
                    { id: r.id, approve: true, ...Object.fromEntries(new FormData(e.currentTarget)) },
                    t('Approved and added to the board.', 'অনুমোদন দিয়ে বোর্ডে যোগ করা হয়েছে।'),
                  )
                }}
              >
                <h3>“{r.attempt}”</h3>
                <small>{new Date(r.at).toLocaleString(lang)}</small>
                <p>{t('Child supplied:', 'শিশুর দেওয়া কথা:')} {r.en}{r.bn ? ' · ' + r.bn : ''}</p>
                <p>{t('Caregiver proposal (editable below):', 'অভিভাবকের প্রস্তাব (নিচে পরিবর্তনযোগ্য):')}</p>
                {phraseFields(r)}
                <div className="cg-row">
                  <button disabled={busy} className="primary">
                    <Check size={19} />
                    {t('Approve', 'অনুমোদন করুন')}
                  </button>
                  {remove(r.id, t('Dismiss', 'বাদ দিন'), '/review/resolve', { id: r.id, approve: false })}
                </div>
              </form>
            ))}
          </>
        )}
        {tab === 'profile' && (
          <>
            <h2>{t('Practice settings', 'অনুশীলনের সেটিংস')}</h2>
            <p>{warning}</p>
            <form
              className="cg-form"
              onSubmit={(e) => {
                e.preventDefault()
                const fields = new FormData(e.currentTarget)
                void save(
                  '/profile',
                  { name: fields.get('name'), goal: Number(fields.get('goal')), mic: fields.has('mic') },
                  t('Settings saved.', 'সেটিংস সংরক্ষিত হয়েছে।'),
                )
              }}
            >
              <div className="cg-fields">
                <label>
                  {t('Nickname', 'ডাকনাম')}
                  <input name="name" required defaultValue={state.name} maxLength={40} />
                </label>
                <label>
                  {t('Daily star goal', 'প্রতিদিনের তারার লক্ষ্য')}
                  <select name="goal" defaultValue={state.goal}>
                    {Array.from({ length: 10 }, (_, i) => (
                      <option key={i} value={i + 1}>
                        {(i + 1).toLocaleString(lang)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="cg-mic">
                <input type="checkbox" name="mic" defaultChecked={state.mic} />
                {t('Allow microphone input', 'মাইক্রোফোন ব্যবহারের অনুমতি দিন')}
              </label>
              {onCalm && (
                <label className="cg-mic">
                  <input
                    type="checkbox"
                    checked={calm}
                    onChange={(e) => onCalm(e.target.checked)}
                  />
                  {t('Calm view (fewer visual distractions)', 'শান্ত দৃশ্য (কম ভিজ্যুয়াল বিঘ্ন)')}
                </label>
              )}
              <p>
                {t(
                  'When dictation is used, the browser may send audio to an external speech service. LittleVoice does not store recordings.',
                  'কথা থেকে লেখার সময় ব্রাউজার অডিও বাইরের সেবায় পাঠাতে পারে। লিটলভয়েস কোনো রেকর্ডিং রাখে না।',
                )}
              </p>
              <button disabled={busy} className="primary">
                {t('Save settings', 'সেটিংস সংরক্ষণ করুন')}
              </button>
            </form>
            <form className="cg-form" onSubmit={e => {
              e.preventDefault()
              const fields = new FormData(e.currentTarget)
              void save('/consent', { text: fields.has('cloud-text'), speech: fields.has('cloud-speech') }, t('Provider choices saved.', 'প্রোভাইডারের পছন্দ সংরক্ষিত।'))
            }}>
              <h3>{t('Optional network services', 'ঐচ্ছিক নেটওয়ার্ক সেবা')}</h3>
              <p>{t('Off by default. Text ranking sends only the current expression and approved candidates to the configured provider. Speech voice sends confirmed message text to the configured voice service for playback. Local speech-to-text runs on this device with microphone permission only. LittleVoice does not store recordings. Provider retention depends on your account.', 'শুরুতে বন্ধ থাকে। টেক্সট সাজাতে শুধু বর্তমান কথা ও অনুমোদিত প্রস্তাব নির্বাচিত প্রোভাইডারে যায়। কণ্ঠ সেবা শোনানোর জন্য নিশ্চিত করা কথা পাঠায়। লোকাল স্পিচ-টু-টেক্সট মাইক্রোফোন অনুমতি দিয়েই এই ডিভাইসে চলে। LittleVoice রেকর্ডিং রাখে না। প্রোভাইডারের তথ্য সংরক্ষণ আপনার অ্যাকাউন্ট অনুযায়ী।')}</p>
              <label className="cg-mic"><input type="checkbox" name="cloud-text" defaultChecked={state.consent?.text} />{t('Allow Gemini text ranking', 'Gemini দিয়ে প্রস্তাব সাজানোর অনুমতি দিন')}</label>
              <label className="cg-mic"><input type="checkbox" name="cloud-speech" defaultChecked={state.consent?.speech} />{t('Allow network speech voice', 'নেটওয়ার্ক কণ্ঠ সেবার অনুমতি দিন')}</label>
              <button className="primary" disabled={busy}>{t('Save provider choices', 'প্রোভাইডারের পছন্দ সংরক্ষণ করুন')}</button>
            </form>
            <SpeechDiagnostics lang={lang} />
            <div className="cg-form cg-item">
              <h3>{t('Reset this profile', 'এই প্রোফাইল মুছুন')}</h3>
              <p>
                {t(
                  'This permanently deletes the PIN, profile, custom words, reviews, activity and saved stories.',
                  'পিন, প্রোফাইল, নিজস্ব শব্দ, পর্যালোচনা, কার্যক্রম ও সংরক্ষিত গল্প স্থায়ীভাবে মুছে যাবে।',
                )}
              </p>
              {remove('reset', t('Reset profile', 'প্রোফাইল মুছুন'), '/reset', {})}
            </div>
          </>
        )}
        {tab === 'activity' && (
          <>
            <div className="cg-row cg-head">
              <h2>
                <ChartColumn size={26} />
                {t('Practice summary', 'অনুশীলনের সারাংশ')}
              </h2>
              <select
                aria-label={t('Time period', 'সময়কাল')}
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
              >
                <option value={1}>{t('Today', 'আজ')}</option>
                <option value={7}>{t('Last 7 days', 'গত ৭ দিন')}</option>
                <option value={30}>{t('Last 30 days', 'গত ৩০ দিন')}</option>
              </select>
            </div>
            <div className="cg-columns">
              <div className="cg-chart">
                {kinds.map(({ kind, title, total }) => (
                  <div key={kind} className="cg-bar" data-kind={kind}>
                    <span>{title}</span>
                    <strong>{total.toLocaleString(lang)}</strong>
                    <div aria-hidden="true">
                      <i style={{ width: (100 * total) / max + '%' }} />
                    </div>
                  </div>
                ))}
              </div>
              <aside className="cg-aside">
                <h3>{t('Most practiced words', 'সবচেয়ে বেশি অনুশীলিত শব্দ')}</h3>
                {top.length === 0 && (
                  <p>
                    {t(
                      'Words appear here after a picture message or confirmed suggestion.',
                      'ছবি দিয়ে বার্তা পাঠালে বা প্রস্তাবে সম্মতি দিলে শব্দ এখানে দেখা যাবে।',
                    )}
                  </p>
                )}
                {top.map(([id, n]) => (
                  <div key={id} className="cg-row">
                    <span className="cg-copy">{label(id)}</span>
                    <strong>{n.toLocaleString(lang)}</strong>
                  </div>
                ))}
              </aside>
            </div>
            <p>
              {t(
                'These counts show app use. They do not measure speech development.',
                'এই সংখ্যা অ্যাপের ব্যবহার দেখায়। এটি কথার বিকাশের মূল্যায়ন নয়।',
              )}
            </p>
          </>
        )}
      </div>
    </div>
  )
}
