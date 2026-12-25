import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  ChartColumn,
  Check,
  ClipboardList,
  Copy,
  Download,
  MessagesSquare,
  RefreshCw,
  Target,
  Trash2,
  UsersRound,
  Volume2,
} from 'lucide-react'
import { ApiError, request, type State, type Post, type Lang } from './api'
import { decodeClip, useRecorder } from './recorder'
import { careCopy, downloadSummary } from './careCopy'
import type { Activity, CareData, CareEvent, Connection } from './careTypes'
import { Insights, Planner } from './CareInsights'
import './care.css'
import './extras.css'

type Props = { lang: Lang; state: State; post: Post }
type Action = (action: string, body?: object) => Promise<boolean>
type Pane = { lang: Lang; data: CareData; run: Action; remote: boolean; child: string; access: string }
type Tab = 'insights' | 'plan' | 'review' | 'notes' | 'share'
const activities: Activity[] = [
  'pronunciation',
  'listen',
  'match',
  'feelings',
  'actions',
  'concepts',
  'social',
  'story',
  'adventure',
]

function Danger({ label, lang, onConfirm }: { label: string; lang: Lang; onConfirm: () => void }) {
  const [confirm, setConfirm] = useState(false)
  const { t } = careCopy(lang)
  return confirm ? (
    <div className="cg-row">
      <button type="button" className="secondary" onClick={() => setConfirm(false)}>
        {t('Cancel', 'বাতিল')}
      </button>
      <button
        type="button"
        className="secondary cg-remove"
        onClick={() => {
          setConfirm(false)
          onConfirm()
        }}
      >
        {t('Confirm', 'নিশ্চিত করুন')} · {label}
      </button>
    </div>
  ) : (
    <button type="button" className="secondary cg-remove" onClick={() => setConfirm(true)}>
      <Trash2 size={17} />
      {label}
    </button>
  )
}

function Goals({ lang, data, run, remote, child, access }: Pane) {
  const { t, n, activity, cue, by, level } = careCopy(lang)
  const { goal, plan } = data
  const [edit, setEdit] = useState(!goal && data.can.goal)
  const [minimum, setMinimum] = useState(goal?.level ?? 1)
  const [ceiling, setCeiling] = useState(goal?.ceiling ?? 1)
  const [selected, setSelected] = useState<Activity[]>(goal?.exercises ?? [])
  const [error, setError] = useState(false)
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!selected.length) {
      setError(true)
      return
    }
    const values = Object.fromEntries(new FormData(e.currentTarget))
    if (await run('goal', { ...values, exercises: selected, level: minimum, ceiling })) setEdit(false)
  }
  const matches = data.events.filter(
    (e) =>
      goal &&
      e.at >= goal.at &&
      e.detail &&
      goal.exercises.includes(e.detail.activity as Activity) &&
      e.detail.level === goal.level,
  )
  const reviewed = matches.filter((e) => e.feedback.length).length
  if (!edit && !goal)
    return (
      <p>
        {t(
          'No active goal. This role can view the plan only.',
          'সক্রিয় লক্ষ্য নেই। এই ভূমিকায় শুধু পরিকল্পনা দেখা যায়।',
        )}
      </p>
    )
  if (!edit && goal)
    return (
      <div className="cg-form">
        <div className="care-highlight">
          <div>
            <strong>
              {t('Current goal', 'বর্তমান লক্ষ্য')} · {by(goal.assigned)}
            </strong>
            <h3>{goal.skill}</h3>
            <p>{goal.target}</p>
          </div>
          <div>
            <strong>{t('Starting point', 'শুরুর অবস্থা')}</strong>
            <p>{goal.baseline}</p>
          </div>
          <div>
            <strong>{t('Practice', 'অনুশীলন')}</strong>
            <p>{goal.exercises.map((id) => activity[id]).join(' · ')}</p>
            <p>
              {level(goal.level)} / {n(goal.ceiling)} · {cue[goal.cue]}
            </p>
          </div>
          <div>
            <strong>{t('Review date', 'পর্যালোচনার দিন')}</strong>
            <p>{new Date(goal.reviewDate + 'T00:00').toLocaleDateString(lang, { dateStyle: 'long' })}</p>
          </div>
        </div>
        {plan && (
          <div>
            <h3>
              {t('Next activity', 'পরবর্তী কাজ')} · {activity[plan.activity]}
            </h3>
            <p>
              {t(
                'The plan starts with the least practiced activity today. Ties favor familiar activities, then your first choice.',
                'আজ যে কাজ কম হয়েছে তা আগে আসবে। সমান হলে পরিচিত কাজ, তারপর আপনার প্রথম পছন্দ আগে আসবে।',
              )}
            </p>
          </div>
        )}
        <div>
          <h3>
            {t('At this level', 'এই স্তরে')} · {n(reviewed)} / {n(matches.length)} {t('reviewed', 'পর্যালোচিত')}
          </h3>
          <p>
            {t(
              'Counted since the last plan change. Participation does not measure speech development.',
              'পরিকল্পনা পরিবর্তনের পরের তথ্য। অংশগ্রহণ দিয়ে কথার বিকাশ মাপা যায় না।',
            )}
          </p>
          {goal.level < goal.ceiling && (
            <p>
              {n(data.ready)} / {n(3)}{' '}
              {t(
                'attempts marked ready for more. A change always needs approval.',
                'অনুশীলন পরের স্তরের জন্য প্রস্তুত হিসেবে চিহ্নিত। স্তর বদলাতে অনুমোদন প্রয়োজন।',
              )}
            </p>
          )}
        </div>
        {data.can.goal && (
          <Planner lang={lang} child={child} access={access} apply={(id) => run('apply', { id })} />
        )}
        {data.can.goal && (
          <div className="cg-row cg-item">
            {goal.level < goal.ceiling && data.ready >= 3 && (
              <button className="primary" onClick={() => run('advance')}>
                {t('Approve', 'অনুমোদন করুন')} · {level(goal.level + 1)}
              </button>
            )}
            <button className="secondary" onClick={() => setEdit(true)}>
              {t('Edit plan', 'পরিকল্পনা বদলান')}
            </button>
            {!remote && (
              <Danger label={t('Clear goal', 'লক্ষ্য সরান')} lang={lang} onConfirm={() => run('clear')} />
            )}
          </div>
        )}
      </div>
    )
  return (
    <form className="cg-form" onSubmit={submit}>
      <div>
        <h3>
          {goal
            ? t('Edit practice plan', 'অনুশীলন পরিকল্পনা বদলান')
            : t('Set a practice goal', 'অনুশীলনের লক্ষ্য ঠিক করুন')}
        </h3>
        <p>
          {t(
            'Only the suggested activity and its cues appear in child mode. You can update the plan at any time.',
            'শিশু শুধু প্রস্তাবিত কাজ ও ইঙ্গিত দেখবে। যে কোনো সময় পরিকল্পনা বদলাতে পারেন।',
          )}
        </p>
      </div>
      <label>
        {t('Skill', 'দক্ষতা')}
        <input
          name="skill"
          required
          maxLength={100}
          defaultValue={goal?.skill}
          placeholder={t('Asking for help', 'সাহায্য চাওয়া')}
        />
      </label>
      <div className="cg-fields">
        <label>
          {t('Starting point', 'শুরুর অবস্থা')}
          <input
            name="baseline"
            required
            maxLength={360}
            defaultValue={goal?.baseline}
            placeholder={t('Points to an object', 'ইশারায় জিনিস দেখায়')}
          />
        </label>
        <label>
          {t('Target', 'লক্ষ্য')}
          <input
            name="target"
            required
            maxLength={360}
            defaultValue={goal?.target}
            placeholder={t('Choose a help picture at snack time', 'খাবারের সময় সাহায্যের ছবি বেছে নেয়')}
          />
        </label>
      </div>
      <fieldset className="care-options">
        <legend>{t('Allowed activities', 'অনুমোদিত কাজ')}</legend>
        {activities.map((id) => (
          <label className="cg-mic" key={id}>
            <input
              type="checkbox"
              checked={selected.includes(id)}
              onChange={(e) => {
                setError(false)
                setSelected(e.target.checked ? [...selected, id] : selected.filter((x) => x !== id))
              }}
            />
            {activity[id]}
          </label>
        ))}
      </fieldset>
      {error && (
        <p className="cg-error" role="alert">
          {t('Select at least one activity.', 'অন্তত একটি কাজ বেছে নিন।')}
        </p>
      )}
      {selected.length > 1 && (
        <label>
          {t('First choice when practice counts are equal', 'সমান অনুশীলন হলে প্রথম পছন্দ')}
          <select
            value={selected[0]}
            onChange={(e) => {
              const first = e.target.value as Activity
              setSelected([first, ...selected.filter((id) => id !== first)])
            }}
          >
            {activities
              .filter((id) => selected.includes(id))
              .map((id) => (
                <option value={id} key={id}>
                  {activity[id]}
                </option>
              ))}
          </select>
        </label>
      )}
      <div className="cg-fields">
        <label>
          {t('Starting cue', 'শুরুর ইঙ্গিত')}
          <select name="cue" defaultValue={goal?.cue ?? 'picture'}>
            {Object.entries(cue).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('Current level', 'বর্তমান স্তর')}
          <select
            value={minimum}
            onChange={(e) => {
              const x = Number(e.target.value)
              setMinimum(x)
              setCeiling(Math.max(x, ceiling))
            }}
          >
            {[1, 2, 3].map((i) => (
              <option value={i} key={i}>
                {level(i)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('Approved maximum', 'অনুমোদিত সর্বোচ্চ স্তর')}
          <select value={ceiling} onChange={(e) => setCeiling(Number(e.target.value))}>
            {[1, 2, 3]
              .filter((i) => i >= minimum)
              .map((i) => (
                <option value={i} key={i}>
                  {level(i)}
                </option>
              ))}
          </select>
        </label>
        <label>
          {t('Review date', 'পর্যালোচনার দিন')}
          <input
            type="date"
            required
            name="reviewDate"
            defaultValue={goal?.reviewDate ?? new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)}
          />
        </label>
      </div>
      <div className="cg-row">
        <button className="primary">
          <Check size={19} />
          {t('Save plan', 'পরিকল্পনা রাখুন')}
        </button>
        {goal && (
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setMinimum(goal.level)
              setCeiling(goal.ceiling)
              setSelected(goal.exercises)
              setError(false)
              setEdit(false)
            }}
          >
            {t('Cancel', 'বাতিল')}
          </button>
        )}
      </div>
    </form>
  )
}

function ShareRecord({
  lang,
  connections,
  run,
  id,
  type,
  shared,
}: {
  lang: Lang
  connections: Connection[]
  run: Action
  id: string
  type: 'event' | 'note'
  shared: string[]
}) {
  const { t } = careCopy(lang)
  const [pending, setPending] = useState<{ recipient: string; selected: boolean }>()
  if (!connections.length) return null
  return (
    <div className="care-picks">
      <strong>{t('Share with', 'শেয়ার করুন')}</strong>
      {connections.map((c) => (
        <label className="cg-mic" key={c.id}>
          <input
            type="checkbox"
            checked={pending?.recipient === c.id ? pending.selected : shared.includes(c.id)}
            onChange={async (e) => {
              const selection = { recipient: c.id, selected: e.target.checked }
              setPending(selection)
              await run('share', { type, id, ...selection })
              setPending(undefined)
            }}
          />
          {c.label}
          {type === 'event' && c.audio && t(' · with saved audio', ' · সংরক্ষিত অডিওসহ')}
        </label>
      ))}
    </div>
  )
}

function Notes({ data, lang, run, remote }: Pane) {
  const { t, stamp, by } = careCopy(lang)
  return (
    <div className="cg-form">
      {data.can.note && (
        <form
          className="cg-form"
          onSubmit={async (e) => {
            e.preventDefault()
            const form = e.currentTarget
            if (await run('note', { text: new FormData(form).get('text') })) form.reset()
          }}
        >
          <label>
            {remote
              ? t('Feedback for caregiver', 'অভিভাবকের জন্য মতামত')
              : t('Caregiver note', 'অভিভাবকের মন্তব্য')}
            <input
              name="text"
              required
              maxLength={360}
              pattern=".*\S.*"
              placeholder={t('What did you notice?', 'কী লক্ষ্য করেছেন?')}
            />
          </label>
          <p>
            {remote
              ? t('The caregiver will see your feedback.', 'অভিভাবক আপনার মতামত দেখবেন।')
              : t(
                  'Notes stay private until you choose who can see each one.',
                  'কাকে দেখাবেন তা বেছে নেওয়া পর্যন্ত প্রতিটি মন্তব্য ব্যক্তিগত থাকবে।',
                )}
          </p>
          <button className="primary">{t('Add note', 'মন্তব্য যোগ করুন')}</button>
        </form>
      )}
      {data.notes.map((note) => (
        <article className="cg-form cg-item" key={note.id}>
          <div className="cg-row">
            <div className="cg-copy">
              <strong>
                {by(note.role)} · {stamp(note.at)}
              </strong>
              <p>{note.text}</p>
            </div>
            {(!remote || note.own) && (
              <Danger
                lang={lang}
                label={t('Delete note', 'মন্তব্য মুছুন')}
                onConfirm={() => run('remove-note', { id: note.id })}
              />
            )}
          </div>
          {note.own && (
            <ShareRecord
              lang={lang}
              connections={data.connections}
              run={run}
              type="note"
              id={note.id}
              shared={note.shared}
            />
          )}
        </article>
      ))}
    </div>
  )
}

function Attempt({ lang, data, run, remote, event }: Pane & { event: CareEvent }) {
  const { t, stamp, eventName, detail, by } = careCopy(lang)
  const own = event.feedback.find((r) => r.own)
  const [edit, setEdit] = useState(false)
  return (
    <article className="cg-form cg-item">
      <div className="cg-row">
        <div className="cg-copy">
          <strong>{eventName(event)}</strong>
          <p>{stamp(event.at)}</p>
          <p>{detail(event)}</p>
        </div>
        {event.recording && (
          <>
            <button className="secondary" onClick={() => run('audio', { id: event.id })}>
              <Volume2 size={18} />
              {t('Play clip', 'অডিও শুনুন')}
            </button>
            {!remote && (
              <Danger
                lang={lang}
                label={t('Delete clip', 'অডিও মুছুন')}
                onConfirm={() => run('remove-audio', { id: event.id })}
              />
            )}
          </>
        )}
        {data.can.note && (
          <button className="secondary" aria-expanded={edit} onClick={() => setEdit(!edit)}>
            {edit
              ? t('Cancel', 'বাতিল')
              : own
                ? t('Edit review', 'পর্যালোচনা বদলান')
                : t('Review attempt', 'পর্যালোচনা করুন')}
          </button>
        )}
      </div>
      {event.feedback.map((r, i) => (
        <div key={i} className="cg-attempt">
          <strong>
            {by(r.role)} · {stamp(r.at)} {r.ready && t('· Ready for more', '· পরের স্তরের জন্য প্রস্তুত')}
          </strong>
          <p>{r.text}</p>
        </div>
      ))}
      {edit && (
        <form
          className="cg-form"
          onSubmit={async (e) => {
            e.preventDefault()
            const values = new FormData(e.currentTarget)
            if (await run('review', { id: event.id, text: values.get('text'), ready: values.has('ready') }))
              setEdit(false)
          }}
        >
          <label>
            {t('Observation or cue to try', 'পর্যবেক্ষণ বা পরের ইঙ্গিত')}
            <input required maxLength={360} name="text" defaultValue={own?.text} pattern=".*\S.*" />
          </label>
          {event.detail && (
            <label className="cg-mic">
              <input type="checkbox" name="ready" defaultChecked={own?.ready} />
              {t('Ready for more at the next level', 'পরের স্তরের জন্য প্রস্তুত')}
            </label>
          )}
          <button className="primary">
            <Check size={18} />
            {t('Save review', 'পর্যালোচনা রাখুন')}
          </button>
        </form>
      )}
      <ShareRecord
        lang={lang}
        connections={data.connections}
        run={run}
        id={event.id}
        type="event"
        shared={event.shared}
      />
    </article>
  )
}

function Queue(props: Pane) {
  const { t, n } = careCopy(props.lang)
  const { data, remote } = props
  const [filter, setFilter] = useState('all')
  const [limit, setLimit] = useState(8)
  const events = data.events.filter(
    (e) =>
      filter === 'all' ||
      (filter === 'waiting' && !e.feedback.some((r) => r.own)) ||
      (filter === 'audio' && e.recording),
  )
  return (
    <div className="cg-form">
      <div className="cg-row cg-head">
        <h3>
          {t('Practice history', 'অনুশীলনের ইতিহাস')} · {n(events.length)}
        </h3>
        <select
          aria-label={t('Filter attempts', 'অনুশীলন বাছাই')}
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value)
            setLimit(8)
          }}
        >
          <option value="all">{t('All attempts', 'সব প্রচেষ্টা')}</option>
          <option value="waiting">{t('Awaiting my review', 'আমার পর্যালোচনা বাকি')}</option>
          <option value="audio">{t('With recordings', 'অডিওসহ')}</option>
        </select>
      </div>
      <p>
        {remote
          ? t(
              'Only attempts selected by the caregiver appear here. The caregiver will see your reviews.',
              'শুধু অভিভাবকের বেছে নেওয়া প্রচেষ্টাগুলো এখানে থাকবে। অভিভাবক আপনার পর্যালোচনা দেখবেন।',
            )
          : !data.history
            ? t(
                'Enable practice history in Settings to save new attempts.',
                'নতুন প্রচেষ্টা রাখতে সেটিংসে অনুশীলনের ইতিহাস চালু করুন।',
              )
            : t(
                'Each attempt includes your observation when shared. Select a recipient to share it or clear the box to stop sharing.',
                'প্রচেষ্টা শেয়ার করলে আপনার পর্যবেক্ষণও দেখা যাবে। শেয়ার করতে প্রাপক বেছে নিন। বন্ধ করতে টিক সরান।',
              )}
      </p>
      {!events.length && <p>{t('No attempts to show.', 'দেখানোর মতো কোনো প্রচেষ্টা নেই।')}</p>}
      {events.slice(0, limit).map((e) => (
        <Attempt {...props} key={e.id} event={e} />
      ))}
      {events.length > limit && (
        <button className="secondary" onClick={() => setLimit(limit + 8)}>
          {t('Show more', 'আরও দেখুন')}
        </button>
      )}
    </div>
  )
}

function Sharing({ lang, data, run, state }: Pane & { state: State }) {
  const { t, stamp, by } = careCopy(lang)
  const [copied, setCopied] = useState(false)
  const { consent } = state
  return (
    <div className="cg-form">
      <form
        className="cg-form"
        onSubmit={async (e) => {
          e.preventDefault()
          const form = e.currentTarget
          if (await run('accept', { code: new FormData(form).get('code') })) form.reset()
        }}
      >
        <h3>{t('Join a care team', 'সেবাদলে যোগ দিন')}</h3>
        <p>
          {t(
            'Therapists and additional caregivers can enter a code from another account on this local server. Choose the shared child from the list above after joining.',
            'থেরাপিস্ট ও অন্য অভিভাবক এই স্থানীয় সার্ভারের অন্য অ্যাকাউন্ট থেকে পাওয়া কোড দিন। যোগ দেওয়ার পর উপরের তালিকা থেকে শিশুকে বেছে নিন।',
          )}
        </p>
        <div className="cg-row">
          <label className="cg-copy">
            {t('Invitation code', 'আমন্ত্রণ কোড')}
            <input name="code" required spellCheck="false" autoComplete="off" maxLength={64} />
          </label>
          <button className="secondary">{t('Accept invitation', 'আমন্ত্রণ গ্রহণ করুন')}</button>
        </div>
      </form>
      <div className="cg-form cg-item">
        <h3>
          {t('Invite an adult', 'একজন প্রাপ্তবয়স্ককে আমন্ত্রণ জানান')} · {data.name}
        </h3>
        {consent.sharing ? (
          <form
            className="cg-form"
            onSubmit={async (e) => {
              e.preventDefault()
              const form = e.currentTarget
              const values = new FormData(form)
              setCopied(false)
              if (
                await run('invite', {
                  label: values.get('label'),
                  role: values.get('role'),
                  audio: values.has('audio'),
                })
              )
                form.reset()
            }}
          >
            <p>
              {t(
                'The person who accepts can see the nickname and practice goal, adjust the plan, and leave feedback. Choose individual attempts and notes to share in their tabs. Revoking access cannot recall downloaded reports.',
                'আমন্ত্রিত ব্যক্তি ডাকনাম ও লক্ষ্য দেখতে, পরিকল্পনা বদলাতে এবং মতামত দিতে পারবেন। আলাদাভাবে প্রচেষ্টা ও মন্তব্য শেয়ার করুন। অনুমতি সরালেও ডাউনলোড করা প্রতিবেদন ফেরত নেওয়া যায় না।',
              )}
            </p>
            <div className="cg-fields">
              <label>
                {t('Adult nickname', 'প্রাপ্তবয়স্কের ডাকনাম')}
                <input required maxLength={40} name="label" pattern=".*\S.*" />
              </label>
              <label>
                {t('Role', 'ভূমিকা')}
                <select name="role">
                  <option value="therapist">{by('therapist')}</option>
                  <option value="caregiver">{by('caregiver')}</option>
                </select>
              </label>
            </div>
            {consent.saveAudio && consent.record && consent.history && (
              <label className="cg-mic">
                <input type="checkbox" name="audio" />
                {t(
                  'Allow playback of recordings on selected attempts',
                  'বেছে নেওয়া প্রচেষ্টার অডিও শোনার অনুমতি দিন',
                )}
              </label>
            )}
            <button className="primary">
              <UsersRound size={19} />
              {t('Create invitation', 'আমন্ত্রণ তৈরি করুন')}
            </button>
          </form>
        ) : (
          <p>
            {t(
              'Enable sharing in Settings for this child to invite a therapist or caregiver.',
              'থেরাপিস্ট বা অন্য অভিভাবককে আমন্ত্রণ জানাতে এই শিশুর সেটিংসে শেয়ার করার অনুমতি দিন।',
            )}
          </p>
        )}
        {data.code && (
          <div className="cg-form cg-aside">
            <strong>
              {t(
                'Give this code privately to the intended adult. It works once within 24 hours and is only shown now.',
                'শুধু আমন্ত্রিত ব্যক্তিকে গোপনে কোডটি দিন। এটি এখন একবার দেখানো হবে। ২৪ ঘণ্টার মধ্যে একবার ব্যবহার করা যাবে।',
              )}
            </strong>
            <div className="cg-row">
              <code className="cg-copy">{data.code}</code>
              <button
                className="secondary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(data.code!)
                    setCopied(true)
                  } catch {
                    const node = document.querySelector('.care-work code')
                    if (node) window.getSelection()?.selectAllChildren(node)
                  }
                }}
              >
                <Copy size={17} />
                {copied ? t('Copied', 'কপি হয়েছে') : t('Copy code', 'কোড কপি করুন')}
              </button>
            </div>
          </div>
        )}
      </div>
      {data.connections.map((c) => (
        <div key={c.id} className="cg-row cg-item">
          <div className="cg-copy">
            <strong>
              {c.label} · {by(c.role)}
            </strong>
            <p>
              {c.active
                ? t('Connected', 'যুক্ত আছে')
                : t('Pending until ', 'অপেক্ষমাণ, মেয়াদ ') + stamp(c.expires)}
            </p>
            {c.audio && <p>{t('Can hear shared practice clips', 'শেয়ার করা অনুশীলনের অডিও শুনতে পারেন')}</p>}
          </div>
          <Danger
            lang={lang}
            label={t('Revoke', 'অনুমতি সরান')}
            onConfirm={() => run('revoke', { id: c.id })}
          />
        </div>
      ))}
    </div>
  )
}

function Workspace({ lang, state, post }: Props) {
  const { t, by, n } = careCopy(lang)
  const [data, setData] = useState<CareData>()
  const [access, setAccess] = useState('')
  const [tab, setTab] = useState<Tab>('plan')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const active = useRef(true)
  const rec = useRecorder(true)
  const remote = Boolean(access)
  async function run(action: string, body: object = {}, scope = access) {
    if (busy) return false
    setBusy(true)
    setError('')
    setNotice('')
    rec.discard()
    const payload = scope ? { access: scope, ...body } : body
    try {
      if (action === 'audio') {
        const clip = await request<{ audio: string }>('/care/audio', payload, state.childId)
        if (active.current && !document.hidden) rec.play(decodeClip(clip.audio))
        return true
      }
      const next = await request<CareData>(
        '/care/' + (action === 'export' ? 'view' : action),
        payload,
        state.childId,
      )
      if (!active.current || document.hidden) return false
      setData(next)
      if (action === 'export') downloadSummary(lang, next, !!scope)
      else if (action === 'accept')
        setNotice(t('Joined. Select a shared child above.', 'যুক্ত হয়েছে। উপর থেকে শেয়ার করা শিশুকে বেছে নিন।'))
      else if (action !== 'view' && action !== 'invite') setNotice(t('Saved.', 'সংরক্ষণ করা হয়েছে।'))
      if (!scope && ['goal', 'advance', 'apply', 'clear', 'view', 'remove-audio'].includes(action))
        await post('/refresh')
      return true
    } catch (e) {
      if (e instanceof ApiError && e.status === 403) {
        setError(
          action === 'accept'
            ? t(
                'This code is unavailable. Use a fresh invitation from another account.',
                'কোডটি ব্যবহার করা যাচ্ছে না। অন্য অ্যাকাউন্টের নতুন আমন্ত্রণ ব্যবহার করুন।',
              )
            : t(
                'Access unavailable. Check permissions or unlock again.',
                'অনুমতি নেই। অনুমতি দেখুন বা আবার আনলক করুন।',
              ),
        )
        if (scope) {
          setData(undefined)
          setAccess('')
          setTab('plan')
        }
      } else
        setError(
          t('Check your entries and connection, then try again.', 'তথ্য ও সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'),
        )
      return false
    } finally {
      setBusy(false)
    }
  }
  function open(next: string) {
    setAccess(next)
    setTab('plan')
    setData(undefined)
    void run('view', {}, next)
  }
  useEffect(() => {
    active.current = true
    void run('view')
    return () => {
      active.current = false
    }
  }, [])
  const tabs = [
    ['plan', t('Goal', 'লক্ষ্য'), Target],
    ['review', t('Review', 'পর্যালোচনা'), ClipboardList],
    ['insights', t('Overview', 'সারসংক্ষেপ'), ChartColumn],
    ['notes', t('Notes', 'মন্তব্য'), MessagesSquare],
    ['share', t('Sharing', 'শেয়ার'), UsersRound],
  ] as const
  const pane = data && { lang, data, run, remote, child: state.childId, access }
  const waiting = data?.events.filter((e) => !e.feedback.some((r) => r.own)).length
  return (
    <section className="care-work">
      <div className="cg-row cg-head">
        <h2>{t('Practice plans', 'অনুশীলন পরিকল্পনা')}</h2>
        <div className="cg-row">
          <button className="secondary" disabled={busy} onClick={() => run('view')}>
            <RefreshCw size={17} />
            {t('Refresh', 'হালনাগাদ')}
          </button>
          {data && (
            <button className="secondary" disabled={busy} onClick={() => run('export')}>
              <Download size={18} />
              {t('Download report', 'প্রতিবেদন নামান')}
            </button>
          )}
        </div>
      </div>
      {error && (
        <p className="cg-error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="cg-success" role="status">
          {notice}
        </p>
      )}
      {rec.error && (
        <p className="cg-error" role="alert">
          {t('Could not play this audio.', 'অডিওটি চালানো যায়নি।')}
        </p>
      )}
      {rec.phase === 'playing' && (
        <button className="secondary" onClick={rec.stop}>
          {t('Stop playback', 'অডিও থামান')}
        </button>
      )}
      {!data && busy && <p role="status">{t('Loading…', 'লোড হচ্ছে…')}</p>}
      {data && pane && (
        <fieldset className="care-content" disabled={busy} aria-busy={busy}>
          {data.roster.length > 0 && (
            <label>
              {t('Care team roster', 'সেবাদলের শিশু তালিকা')}
              <select value={access} onChange={(e) => open(e.target.value)}>
                <option value="">
                  {state.name} · {t('My profile', 'আমার প্রোফাইল')}
                </option>
                {data.roster.map((item, i) => (
                  <option key={item.id} value={item.id}>
                    {n(i + 1)}. {item.name} · {by(item.role)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {!remote && data.roster.length > 0 && (
            <div
              className="care-caseload"
              role="group"
              aria-label={t('Children shared with me', 'আমার সাথে শেয়ার করা শিশু')}
            >
              {data.roster.map((item) => (
                <button key={item.id} type="button" onClick={() => open(item.id)}>
                  <strong>{item.name}</strong>
                  <small>
                    {item.waiting
                      ? n(item.waiting) + t(' awaiting my review', 'টি পর্যালোচনা বাকি')
                      : t('Nothing waiting', 'কিছু বাকি নেই')}
                  </small>
                  {item.reviewDate && (
                    <small>
                      {t('Goal review ', 'লক্ষ্য পর্যালোচনা ')}
                      {new Date(item.reviewDate + 'T00:00').toLocaleDateString(lang, { dateStyle: 'medium' })}
                    </small>
                  )}
                </button>
              ))}
            </div>
          )}
          {remote && (
            <h3>
              {by(data.role)} · {data.name}
            </h3>
          )}
          <div className="care-tabs" role="group" aria-label={t('Plan tools', 'পরিকল্পনার সরঞ্জাম')}>
            {tabs
              .filter(([id]) => !remote || id !== 'share')
              .map(([id, title, Icon]) => (
                <button
                  key={id}
                  aria-pressed={tab === id}
                  onClick={() => {
                    rec.discard()
                    setError('')
                    setNotice('')
                    setTab(id)
                  }}
                >
                  <Icon size={18} />
                  {title}
                  {id === 'review' && !!waiting && ' (' + n(waiting) + ')'}
                </button>
              ))}
          </div>
          {tab === 'plan' && <Goals key={data.goal?.at ?? 'new'} {...pane} />}
          {tab === 'review' && <Queue {...pane} />}
          {tab === 'insights' && <Insights lang={lang} data={data} remote={remote} />}
          {tab === 'notes' && <Notes {...pane} />}
          {tab === 'share' && !remote && <Sharing {...pane} state={state} />}
        </fieldset>
      )}
    </section>
  )
}

export function CarePlan(props: Props) {
  return <Workspace key={props.state.childId} {...props} />
}
