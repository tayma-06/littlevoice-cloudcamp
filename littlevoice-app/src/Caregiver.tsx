import { useEffect, useState, type FormEvent } from 'react'
import {
  BookOpen,
  AudioLines, Brain, ClipboardList, CalendarCheck,
  ChartColumn,
  Check,
  KeyRound,
  LockKeyhole,
  LogOut,
  MessageCircleQuestionMark,
  MessageSquareText,
  Pencil,
  Plus,
  Settings,
  Star,
  Trash2,
  type LucideIcon,
} from 'lucide-react'
import { browserOnly, type Lang, type State, type Post, type Word } from './api'
import { LearningProfile } from './LearningProfile'
import { Picture } from './words'
import { friendIds, FriendArt } from './FriendArt'
import {SpeechDiagnostics} from './SpeechDiagnostics'
import {Permissions, Preferences, Profiles, Report} from './ProfileSettings'
import {Favorites,TileMedia} from './TileTools'
import {Interpreter} from './Interpreter'
import {CarePlan} from './CarePlan'
import { Ask } from './Ask'
import {RoutineEditor} from './Activities'
import './caregiver.css'

type Props = {
  lang: Lang
  state: State
  name: string
  speak: (text:string)=>void
  stars: number
  post: Post
  exit: () => void
  label: (id: string) => string
}
type Tab = 'activity' | 'learning' | 'review' | 'words' | 'profile' | 'speech' | 'plan' | 'routine' | 'ask'

function ProfilePicture({ friend }: { friend: string }) {
  const index = Math.max(0, friendIds.indexOf(friend as (typeof friendIds)[number]))
  return (
    <span className="cg-photo" aria-hidden="true">
      <FriendArt friend={friendIds[index]} />
      <LockKeyhole />
    </span>
  )
}

export function Caregiver({ lang, state, name, stars, post, exit, label,speak }: Props) {
  const t = (en: string, bn: string) => (lang === 'bn' ? bn : en)
  const [tab, setTab] = useState<Tab>('activity')
  const [media,setMedia]=useState(0)
  const [speech,setSpeech]=useState(state.speech)
  useEffect(()=>setSpeech(state.speech),[state.speech])
  const [days, setDays] = useState(7)
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState('')
  const [editing, setEditing] = useState('')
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
  if(state.offline) return <div className="panel cg-pin cg"><h2>{t('Caregiver tools are offline','অভিভাবকের সরঞ্জাম অফলাইনে')}</h2><p>{t('Reconnect to the local server to manage profiles, the interpreter and care plans.','প্রোফাইল, কথার অভিধান ও পরিকল্পনা ব্যবহার করতে স্থানীয় সার্ভারের সঙ্গে সংযোগ করুন।')}</p></div>
  if (!state.unlocked)
    return (
      <form className="panel cg cg-pin" onSubmit={unlock}>
        <div className="cg-intro">
          <ProfilePicture friend={state.friend} />
          <h2>
            {state.pinSet
              ? t('Caregiver PIN', 'অভিভাবকের পিন')
              : t('Create a caregiver PIN', 'অভিভাবকের পিন তৈরি করুন')}
          </h2>
          <p>{warning}</p>
        </div>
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
          <KeyRound size={20} aria-hidden="true" />
          {state.pinSet ? t('Unlock', 'খুলুন') : t('Set PIN', 'পিন সেট করুন')}
        </button>
      </form>
    )

  const progress = stars.toLocaleString(lang) + '\u00a0/\u00a0' + state.goal.toLocaleString(lang)
  const allTabs: [Tab, string, LucideIcon][] = [
    ['activity', t('Activity', 'কার্যক্রম'), ChartColumn],
    ['learning', t('Learning', 'শিখন'), Brain],
    [
      'review',
      t('Reviews', 'পর্যালোচনা') + ' (' + state.pending.toLocaleString(lang) + ')',
      MessageSquareText,
    ],
    ['words', t('Vocabulary', 'শব্দভান্ডার'), BookOpen],
    ['speech',t('Interpreter','কথার অভিধান'),AudioLines],
    ['plan',t('Care plan','পরিকল্পনা'),ClipboardList],
    ['routine',t('Routines','রুটিন'),CalendarCheck],
    ['ask', t('Ask', 'প্রশ্ন'), MessageCircleQuestionMark],
    ['profile', t('Settings', 'সেটিংস'), Settings],
  ]
  // Recordings, sharing and reports have nowhere to go without the local server.
  const tabs = allTabs.filter(([id]) => !browserOnly || (id !== 'speech' && id !== 'plan' && id !== 'ask'))
  const tools={lang,state,busy,save}
  const summary=speech??state.speech
  const phraseFields = (review?: State['reviews'][number], word?: Word) => (
    <div className="cg-fields">
      <label>
        {t('Phrase', 'মূল বার্তা')}
        <input name="en" required maxLength={100} defaultValue={(review ?? word)?.en} pattern=".*\S.*" />
      </label>
      <label>
        {t('Bangla (optional)', 'বাংলা (ঐচ্ছিক)')}
        <input name="bn" maxLength={100} defaultValue={(review ?? word)?.bn} />
      </label>
      {!review && (
        <label>
          {t('Sounds like (optional)', 'যেমন শোনায় (ঐচ্ছিক)')}
          <input name="alias" maxLength={100} defaultValue={word?.alias} />
        </label>
      )}
      <label>
        {t('Symbol', 'প্রতীক')}
        <select name="icon" defaultValue={word?.icon}>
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
      <section className="panel cg-profile">
        <div className="cg-person">
          <ProfilePicture friend={state.friend} />
          <div>
            <h2>{name}</h2>
            <p>{t('PIN protected', 'পিন সুরক্ষিত')}</p>
          </div>
        </div>
        <div className="cg-stats">
          <span>
            <Star size={20} color="#c88213" fill="#ffca30" aria-hidden="true" />
            {t(progress + ' stars today', 'আজকের তারা ' + progress)}
          </span>
          <span>
            <BookOpen size={20} color="#237ea4" aria-hidden="true" />
            {state.words.length.toLocaleString(lang)}{' '}
            {t(state.words.length === 1 ? 'approved word' : 'approved words', 'অনুমোদিত শব্দ')}
          </span>
        </div>
        <button className="primary cg-exit" onClick={exit} disabled={busy}>
          <LogOut size={18} aria-hidden="true" />
          {t('Lock & exit', 'লক করে বের হন')}
        </button>
      </section>
      <div className="cg-nav" role="group" aria-label={t('Caregiver tools', 'অভিভাবকের সরঞ্জাম')}>
        {tabs.map(([id, title, Icon]) => (
          <button
            key={id}
            data-tab={id}
            disabled={busy}
            aria-pressed={tab === id}
            onClick={() => {
              setNotice('')
              setError('')
              setConfirm('')
              setEditing('')
              setTab(id)
            }}
          >
            <Icon size={21} aria-hidden="true" />
            {title}
          </button>
        ))}
      </div>
      {messages}
      <div className="panel cg-body" data-tab={tab}>
        {tab==='speech' && <Interpreter lang={lang} state={state} speak={speak} onSummary={setSpeech}/>}
        {tab==='plan' && <CarePlan lang={lang} state={state} post={post}/>}
        {tab==='ask' && <Ask lang={lang} state={state}/>}
        {tab==='learning' && <LearningProfile {...tools} label={label}/>}
        {tab==='routine' && <RoutineEditor lang={lang} state={state} post={post}/>}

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
                  {form.reset();setMedia(n=>n+1)}
              }}
            >
              {phraseFields()}
              {!browserOnly && <TileMedia key={media} state={state} lang={lang}/>}
              <button disabled={busy} className="primary">
                <Plus size={18} />
                {t('Add word', 'শব্দ যোগ করুন')}
              </button>
            </form>
            <h3>
              {t('Approved words', 'অনুমোদিত শব্দ')} · {state.words.length.toLocaleString(lang)}
            </h3>
            {state.words.map((w) => editing === w.id ? (
              <form
                className="cg-form cg-item"
                key={w.id}
                aria-label={t('Edit ', 'সম্পাদনা ') + w.en}
                onSubmit={async (e) => {
                  e.preventDefault()
                  const data = { id: w.id, ...Object.fromEntries(new FormData(e.currentTarget)) }
                  if (await save('/word/update', data, t('Word updated.', 'শব্দ পরিবর্তন করা হয়েছে।'))) setEditing('')
                }}
              >
                {phraseFields(undefined, w)}
                <label>
                  {t('Tile language', 'ছবির ভাষা')}
                  <select name="language" defaultValue={w.language ?? ''}>
                    <option value="">{t('Follow the board', 'বোর্ডের ভাষা')}</option>
                    <option value="bn">বাংলা</option>
                    <option value="en">English</option>
                  </select>
                </label>
                {w.audio && (
                  <p>
                    {t(
                      'Changing the phrase removes its saved recording, so the tile never says the old words.',
                      'বার্তা বদলালে সংরক্ষিত রেকর্ডিং মুছে যাবে, যাতে ছবিটি পুরোনো কথা না বলে।',
                    )}
                  </p>
                )}
                <div className="cg-row">
                  <button className="primary" disabled={busy}>
                    <Check size={18} />
                    {t('Save changes', 'পরিবর্তন রাখুন')}
                  </button>
                  <button type="button" className="secondary" disabled={busy} onClick={() => setEditing('')}>
                    {t('Cancel', 'বাতিল')}
                  </button>
                </div>
              </form>
            ) : (
              <div className="cg-row cg-item" key={w.id}>
                <Picture icon={w.icon} photo={w.photo} />
                <div className="cg-copy">
                  <strong>{w.en}</strong>
                  {w.bn && <p>{w.bn}</p>}
                  {w.alias && (
                    <p>
                      {t('Sounds like', 'যেমন শোনায়')} “{w.alias}”
                    </p>
                  )}
                </div>
                <div className="cg-row">
                  <button
                    type="button"
                    className="secondary"
                    disabled={busy}
                    aria-label={t('Edit ', 'সম্পাদনা ') + w.en}
                    onClick={() => {
                      setConfirm('')
                      setEditing(w.id)
                    }}
                  >
                    <Pencil size={17} />
                    {t('Edit', 'সম্পাদনা')}
                  </button>
                  {remove(w.id, t('Remove', 'সরান'), '/word/delete', { id: w.id })}
                </div>
              </div>
            ))}
          <Favorites state={state} lang={lang} toggle={id=>void save('/favorite',{id},t('Favorites updated.','পছন্দের শব্দ পরিবর্তন হয়েছে।'))}/>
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
                <div className="cg-row cg-attempt">
                  <strong>{t('Child’s words', 'শিশুর কথা')}</strong>
                  <h3>“{r.attempt}”</h3>
                  <small>{new Date(r.at).toLocaleString(lang)}</small>
                </div>
                {phraseFields(r)}
                <div className="cg-row">
                  <button disabled={busy} className="primary cg-approve">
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
            <p>{warning}</p>
            {browserOnly
              ? <p>{t('This web demo keeps one profile in this browser. Child profiles, recordings, care plans and the interpreter need the app on your own computer.','এই ওয়েব ডেমো এই ব্রাউজারে একটি প্রোফাইল রাখে। একাধিক প্রোফাইল, রেকর্ডিং, পরিকল্পনা ও কথার অভিধানের জন্য নিজের কম্পিউটারে অ্যাপটি চালান।')}</p>
              : <Profiles {...tools}/>}
            <Permissions {...tools}/>
            <Preferences {...tools}/>
            <SpeechDiagnostics lang={lang}/>
            {!browserOnly && <Report {...tools}/>}
            {!browserOnly && <div className="cg-form cg-item">
              <h3>{t('Delete this child’s data','এই শিশুর তথ্য মুছুন')}</h3>
              <p>{t('Permanently remove this child, their board, recordings, examples, notes, history, goals and shared access.','শিশুর প্রোফাইল, ছবির বোর্ড, রেকর্ডিং, উদাহরণ, নোট, ইতিহাস, লক্ষ্য ও শেয়ার স্থায়ীভাবে মুছুন।')}</p>
              {remove('child',t('Delete child','শিশুর তথ্য মুছুন'),'/child/delete',{id:state.childId})}
            </div>}
            <div className="cg-form cg-item">
              <h3>{t('Delete account and all children','অ্যাকাউন্ট ও সব শিশুর তথ্য মুছুন')}</h3>
              <p>{t('This permanently deletes the caregiver PIN and every profile and record in this account.','অভিভাবকের পিন ও এই অ্যাকাউন্টের সব প্রোফাইল ও তথ্য স্থায়ীভাবে মুছে যাবে।')}</p>
              {remove('reset', t('Delete account', 'অ্যাকাউন্ট মুছুন'), '/reset', {})}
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
            {!state.consent.history && <p>{t('This session only. Enable practice history in Settings to keep future attempts.','শুধু এই সেশনের জন্য। পরবর্তী অনুশীলন রাখতে সেটিংস থেকে ইতিহাস চালু করুন।')}</p>}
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
            {summary && <div className="cg-form cg-item">
              <h3>{t('Speech dictionary','কথার অভিধান')}</h3>
              <p>{summary.entries.toLocaleString(lang)} {t('meanings','অর্থ')} · {summary.examples.toLocaleString(lang)} {t('examples','উদাহরণ')}</p>
              {state.consent.history && <p>{t('Recent reviews','সাম্প্রতিক পর্যালোচনা')} · {t('Confirmed','নিশ্চিত')} {summary.confirmed.toLocaleString(lang)} · {t('Corrected','সংশোধিত')} {summary.corrected.toLocaleString(lang)} · {t('Rejected','বাতিল')} {summary.rejected.toLocaleString(lang)}</p>}
            </div>}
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
