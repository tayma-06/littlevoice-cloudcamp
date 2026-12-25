import { useEffect, useState, type FormEvent } from 'react'
import {
  ClipboardCheck,
  FileText,
  KeyRound,
  LogOut,
  ScanFace,
  ShieldCheck,
  Trash2,
  UsersRound,
} from 'lucide-react'
import { ApiError, request, type Lang } from './api'
import { careCopy } from './careCopy'
import type { Activity, Role } from './careTypes'
import { guides } from './mouthContent.mjs'
import { MouthPicture } from './Mouth'
import { baseWords } from './vocabulary.mjs'
import './caregiver.css'
import './care.css'

type Version<T> = { version: number; at: number } & T
type Policy = { goal: boolean; audio: boolean; note: boolean }
type Overview = {
  totals: { accounts: number; children: number; connections: number; reports: number }
  activities: { id: Activity | 'explore'; on: boolean }[]
  lines: { id: string; en: string; bn: string; versions: Version<{ en: string; bn: string }>[] }[]
  guides: { id: string; versions: Version<{ reviewer: string }>[] }[]
  signs: {
    id: string
    word: string
    en: string
    bn: string
    credit: string
    reviewer: string | null
    at: number
  }[]
  reports: { id: string; about: string; text: string; at: number }[]
  policy: Record<Role, Policy>
  grants: { id: string; role: Role; audio: boolean; active: boolean }[]
  audit: { action: string; target: string; at: number }[]
  usage: { path: string; n: number }[]
}
type Send = (action: string, body?: object) => Promise<boolean>
type Pane = { lang: Lang; data: Overview; send: Send }

function ReviewForm({
  lang,
  reviewer,
  save,
}: {
  lang: Lang
  reviewer: string
  save: (name: string) => void
}) {
  const { t } = careCopy(lang)
  return reviewer ? (
    <div className="cg-row">
      <p className="cg-copy">
        {t('Approved by ', 'অনুমোদন করেছেন ')}
        <strong>{reviewer}</strong>
      </p>
      <button className="secondary cg-remove" onClick={() => save('')}>
        {t('Withdraw approval', 'অনুমোদন তুলে নিন')}
      </button>
    </div>
  ) : (
    <form
      className="cg-form"
      onSubmit={(e) => {
        e.preventDefault()
        save(String(new FormData(e.currentTarget).get('reviewer')))
      }}
    >
      <label>
        {t('Reviewer and qualification', 'পর্যালোচকের নাম ও যোগ্যতা')}
        <input name="reviewer" required maxLength={120} pattern=".*\S.*" />
      </label>
      <button className="primary">{t('Record review and publish', 'পর্যালোচনা লিখে প্রকাশ করুন')}</button>
    </form>
  )
}

function Wording({ lang, data, send }: Pane) {
  const { t, n, stamp } = careCopy(lang)
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState('')
  const query = search.trim().toLowerCase()
  const rows = data.lines.filter((row) => {
    const now = row.versions[0]
    return query
      ? [row.en, row.bn, now?.en, now?.bn].some((s) => s?.toLowerCase().includes(query))
      : row.versions.length > 0
  })
  return (
    <section className="cg-form cg-item">
      <h3>{t('Activity wording and translations', 'কাজের লেখা ও অনুবাদ')}</h3>
      <p>
        {t(
          'New wording uses the device voice. Without one, the app shows the text and plays no audio.',
          'নতুন লেখা ডিভাইসের কণ্ঠে শোনাবে। কণ্ঠ না থাকলে শুধু লেখা দেখা যাবে।',
        )}
      </p>
      <label>
        {t('Search all wording', 'সব লেখা খুঁজুন')}
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
      </label>
      {!query && !rows.length && <p>{t('No wording has been changed.', 'কোনো লেখা বদলানো হয়নি।')}</p>}
      {rows.slice(0, 12).map((row) => {
        const now = row.versions[0] ?? row
        return (
          <article key={row.id} className="admin-line cg-item">
            <div className="cg-row">
              <div className="cg-copy">
                <strong>{now.en}</strong>
                <p>{now.bn}</p>
              </div>
              <button
                className="secondary"
                aria-expanded={open === row.id}
                aria-label={t('Edit ', 'সম্পাদনা ') + now.en}
                onClick={() => setOpen(open === row.id ? '' : row.id)}
              >
                {t('Edit', 'সম্পাদনা')}
              </button>
            </div>
            {open === row.id && (
              <>
                <form
                  key={row.versions.length}
                  className="cg-form"
                  onSubmit={(e) => {
                    e.preventDefault()
                    void send('line', { id: row.id, ...Object.fromEntries(new FormData(e.currentTarget)) })
                  }}
                >
                  <label>
                    English
                    <input name="en" required maxLength={160} defaultValue={now.en} />
                  </label>
                  <label>
                    বাংলা
                    <input name="bn" required maxLength={160} defaultValue={now.bn} />
                  </label>
                  <button className="primary">{t('Save new version', 'নতুন সংস্করণ রাখুন')}</button>
                </form>
                {row.versions.slice(1, 6).map((v) => (
                  <div className="cg-row" key={v.version}>
                    <span className="cg-copy">
                      {t('Version ', 'সংস্করণ ')}
                      {n(v.version)} · {stamp(v.at)} · {v.en} / {v.bn}
                    </span>
                    <button
                      className="secondary"
                      onClick={() => send('restore', { id: row.id, version: v.version })}
                    >
                      {t('Restore', 'ফিরিয়ে আনুন')}
                    </button>
                  </div>
                ))}
                {row.versions.length > 0 && (
                  <div className="cg-row">
                    <span className="cg-copy">
                      {t('Original', 'মূল লেখা')} · {row.en} / {row.bn}
                    </span>
                    <button className="secondary" onClick={() => send('restore', { id: row.id, version: 0 })}>
                      {t('Restore original', 'মূল লেখা ফেরান')}
                    </button>
                  </div>
                )}
              </>
            )}
          </article>
        )
      })}
      {rows.length > 12 && <p>{t('Refine the search to see more.', 'আরও দেখতে নির্দিষ্ট করে খুঁজুন।')}</p>}
    </section>
  )
}

function Content(pane: Pane) {
  const { lang, data, send } = pane
  const { t, activity } = careCopy(lang)
  return (
    <>
      <section className="cg-form">
        <h3>{t('Activities in child mode', 'শিশুর জন্য চালু কাজ')}</h3>
        <div className="care-options">
          {data.activities.map(({ id, on }) => (
            <label className="cg-mic" key={id}>
              <input
                type="checkbox"
                checked={on}
                onChange={(e) => send('activity', { id, on: e.target.checked })}
              />
              {activity[id]}
            </label>
          ))}
        </div>
      </section>
      <Wording {...pane} />
    </>
  )
}

function Visuals({ lang, data, send }: Pane) {
  const { t } = careCopy(lang)
  const [error, setError] = useState(false)
  async function upload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const values = new FormData(form)
    const file = values.get('video') as File
    setError(false)
    if (!file.size || file.size > 8 * 1024 * 1024) return setError(true)
    const url = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
    if (await send('sign-add', { ...Object.fromEntries(values), video: url.slice(url.indexOf(',') + 1) }))
      form.reset()
  }
  return (
    <>
      <section className="cg-form">
        <h3>{t('Mouth pictures', 'মুখের ছবি')}</h3>
        <p>
          {t(
            'These simplified drawings are drafts. Publish one only after a speech-language professional has checked it. They stay hidden from children until then.',
            'এগুলো সরল খসড়া ছবি। স্পিচ থেরাপি বিশেষজ্ঞ যাচাই করার পরেই প্রকাশ করুন। তার আগে শিশুরা এগুলো দেখবে না।',
          )}
        </p>
        <div className="admin-guides">
          {data.guides.map(({ id, versions }) => (
            <article key={id} className="cg-form" aria-label={guides[id].text[0]}>
              <MouthPicture id={id} />
              <strong>{guides[id].sounds.join(' · ')}</strong>
              <p>{t(...guides[id].text)}</p>
              <ReviewForm
                lang={lang}
                reviewer={versions[0]?.reviewer ?? ''}
                save={(reviewer) => void send('guide', { id, reviewer })}
              />
            </article>
          ))}
        </div>
      </section>
      <section className="cg-form cg-item">
        <h3>{t('Bangla Sign Language videos', 'বাংলা ইশারা ভাষার ভিডিও')}</h3>
        <p>
          {t(
            'Add videos you have permission to use. Each needs review by a fluent signer before it appears on the picture board.',
            'ব্যবহারের অনুমতি আছে এমন ভিডিও দিন। ছবির বোর্ডে দেখানোর আগে দক্ষ ইশারাভাষীর পর্যালোচনা লাগবে।',
          )}
        </p>
        <form className="cg-form" onSubmit={(e) => void upload(e)}>
          <div className="cg-fields">
            <label>
              {t('Board word', 'বোর্ডের শব্দ')}
              <select name="word">
                {baseWords.map((w) => (
                  <option key={w.id} value={w.id}>
                    {t(...w.title)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t('English caption', 'ইংরেজি লেখা')}
              <input name="en" required maxLength={160} pattern=".*\S.*" />
            </label>
            <label>
              {t('Bangla caption', 'বাংলা লেখা')}
              <input name="bn" required maxLength={160} pattern=".*\S.*" />
            </label>
            <label>
              {t('Signer and permission', 'ইশারাভাষী ও অনুমতি')}
              <input name="credit" required maxLength={120} pattern=".*\S.*" />
            </label>
            <label>
              {t('MP4 or WebM, up to 8 MB', 'এমপি৪ বা ওয়েবএম, সর্বোচ্চ ৮ এমবি')}
              <input name="video" type="file" required accept="video/mp4,video/webm" />
            </label>
          </div>
          {error && (
            <p role="alert" className="cg-error">
              {t('Choose a video under 8 MB.', '৮ এমবির কম ভিডিও দিন।')}
            </p>
          )}
          <button className="primary">{t('Add draft video', 'খসড়া ভিডিও যোগ করুন')}</button>
        </form>
        <div className="admin-guides">
          {data.signs.map((s) => (
            <article key={s.id} className="cg-form">
              <video src={'/api/admin/sign/' + s.id} controls muted playsInline preload="metadata" />
              <strong>{t(s.en, s.bn)}</strong>
              <p>{s.credit}</p>
              <ReviewForm
                lang={lang}
                reviewer={s.reviewer ?? ''}
                save={(reviewer) => void send('sign-review', { id: s.id, reviewer })}
              />
              <Remove
                lang={lang}
                label={t('Delete video', 'ভিডিও মুছুন')}
                act={() => send('sign-delete', { id: s.id })}
              />
            </article>
          ))}
        </div>
      </section>
    </>
  )
}

function Remove({ lang, label, act }: { lang: Lang; label: string; act: () => void }) {
  const { t } = careCopy(lang)
  const [sure, setSure] = useState(false)
  return (
    <div className="cg-row">
      <button className="secondary cg-remove" onClick={() => (sure ? act() : setSure(true))}>
        <Trash2 size={17} />
        {sure ? t('Confirm', 'নিশ্চিত করুন') + ' · ' + label : label}
      </button>
      {sure && (
        <button className="link-btn" onClick={() => setSure(false)}>
          {t('Cancel', 'বাতিল')}
        </button>
      )}
    </div>
  )
}

function Access({ lang, data, send }: Pane) {
  const { t, by } = careCopy(lang)
  const rights = {
    goal: t('Change the practice plan', 'অনুশীলন পরিকল্পনা বদলানো'),
    note: t('Leave notes and reviews', 'মন্তব্য ও পর্যালোচনা লেখা'),
    audio: t('Hear shared recordings', 'শেয়ার করা অডিও শোনা'),
  }
  return (
    <>
      <section className="cg-form">
        <h3>{t('What invited adults can do', 'আমন্ত্রিতরা কী করতে পারবেন')}</h3>
        <p>
          {t(
            'These limits apply to every family. They cannot add access that a family has not given.',
            'এই সীমা সব পরিবারের জন্য। পরিবার যে অনুমতি দেয়নি, তা এখান থেকে দেওয়া যায় না।',
          )}
        </p>
        {(['therapist', 'caregiver'] as const).map((role) => (
          <fieldset className="care-options" key={role}>
            <legend>{role === 'caregiver' ? t('Additional caregiver', 'অন্য অভিভাবক') : by(role)}</legend>
            {(['goal', 'note', 'audio'] as const).map((key) => (
              <label className="cg-mic" key={key}>
                <input
                  type="checkbox"
                  checked={data.policy[role][key]}
                  onChange={(e) => send('policy', { role, ...data.policy[role], [key]: e.target.checked })}
                />
                {rights[key]}
              </label>
            ))}
          </fieldset>
        ))}
      </section>
      <section className="cg-form cg-item">
        <h3>{t('Connections', 'সংযোগ')}</h3>
        <p>
          {t(
            'Names stay with the family. A caregiver can tell you which connection to remove.',
            'নাম শুধু পরিবার দেখতে পায়। কোন সংযোগ সরাতে হবে তা অভিভাবক জানাতে পারেন।',
          )}
        </p>
        {!data.grants.length && <p>{t('No connections.', 'কোনো সংযোগ নেই।')}</p>}
        {data.grants.map((g) => (
          <div className="cg-row cg-item" key={g.id}>
            <span className="cg-copy">
              {by(g.role)} · {g.id.slice(0, 8)} ·{' '}
              {g.active ? t('Connected', 'যুক্ত আছে') : t('Invited', 'আমন্ত্রিত')}
            </span>
            <Remove lang={lang} label={t('Revoke', 'অনুমতি সরান')} act={() => send('revoke', { id: g.id })} />
          </div>
        ))}
      </section>
    </>
  )
}

function Records({ lang, data, send }: Pane) {
  const { t, n, stamp } = careCopy(lang)
  const about: Record<string, string> = {
    activity: t('Activity', 'কাজ বা খেলা'),
    translation: t('Wording or translation', 'লেখা বা অনুবাদ'),
    picture: t('Picture', 'ছবি'),
    audio: t('Audio', 'অডিও'),
    other: t('Something else', 'অন্য কিছু'),
  }
  return (
    <>
      <section className="cg-form">
        <div className="admin-stats">
          {(
            [
              [data.totals.accounts, t('Accounts', 'অ্যাকাউন্ট')],
              [data.totals.children, t('Child profiles', 'শিশুর প্রোফাইল')],
              [data.totals.connections, t('Care connections', 'সেবাদলের সংযোগ')],
            ] as const
          ).map(([value, label]) => (
            <div key={label}>
              <strong>{n(value)}</strong>
              {label}
            </div>
          ))}
        </div>
      </section>
      <section className="cg-form cg-item">
        <h3>
          {t('Problem reports', 'ভুলের খবর')} · {n(data.totals.reports)}
        </h3>
        {data.reports.map((r) => (
          <article className="cg-row cg-item" key={r.id}>
            <div className="cg-copy">
              <strong>
                {about[r.about]} · {stamp(r.at)}
              </strong>
              <p>{r.text}</p>
            </div>
            <button className="secondary" onClick={() => send('report', { id: r.id })}>
              {t('Mark as done', 'সমাধান হয়েছে')}
            </button>
          </article>
        ))}
      </section>
      <section className="cg-form cg-item">
        <h3>{t('Administrator log', 'প্রশাসকের কাজের তালিকা')}</h3>
        {data.audit.slice(0, 30).map((row, i) => (
          <p key={i}>
            {stamp(row.at)} · {row.action} {row.target}
          </p>
        ))}
        <details>
          <summary>{t('Server requests in 90 days', '৯০ দিনের সার্ভার অনুরোধ')}</summary>
          {data.usage.map((u) => (
            <p key={u.path}>
              {u.path} · {n(u.n)}
            </p>
          ))}
        </details>
      </section>
    </>
  )
}

const panes = { content: Content, visuals: Visuals, access: Access, records: Records }

export default function Admin({ lang }: { lang: Lang }) {
  const { t, n } = careCopy(lang)
  const [data, setData] = useState<Overview>()
  const [tab, setTab] = useState<keyof typeof panes>('content')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const send: Send = async (action, body = {}) => {
    if (busy) return false
    setBusy(true)
    setError('')
    setSaved(false)
    try {
      const next = await request<Overview>('/admin/' + action, body)
      setData(action === 'logout' ? undefined : next)
      setSaved(!['login', 'view', 'logout'].includes(action))
      return true
    } catch (e) {
      const status = e instanceof ApiError ? e.status : 0
      if (status === 403) setData(undefined)
      if (action === 'view') return false
      setError(
        status === 401
          ? t('That code is not right.', 'কোডটি ঠিক নয়।')
          : status === 429
            ? t('Too many attempts. Wait one minute.', 'অনেকবার চেষ্টা করা হয়েছে। এক মিনিট অপেক্ষা করুন।')
            : status === 403
              ? t('Enter the administrator code again.', 'আবার প্রশাসকের কোড দিন।')
              : t('Check the entry and connection, then try again.', 'তথ্য ও সংযোগ দেখে আবার চেষ্টা করুন।'),
      )
      return false
    } finally {
      setBusy(false)
    }
  }
  useEffect(() => {
    void send('view')
    // Leaving the page ends the session, so a child cannot return to it.
    return () => void request('/admin/logout', {}).catch(() => {})
  }, [])
  const problem = error && (
    <p role="alert" className="cg-error">
      {error}
    </p>
  )
  if (!data)
    return (
      <form
        className="panel cg cg-pin"
        onSubmit={(e) => {
          e.preventDefault()
          void send('login', { code: new FormData(e.currentTarget).get('code') })
        }}
      >
        <h2>{t('Administrator sign-in', 'প্রশাসকের প্রবেশ')}</h2>
        <p>
          {t(
            'Find the code in .littlevoice/admin-code.txt on the computer running LittleVoice.',
            'যে কম্পিউটারে LittleVoice চলছে, সেখানে .littlevoice/admin-code.txt ফাইলে কোডটি আছে।',
          )}
        </p>
        <label>
          {t('Administrator code', 'প্রশাসকের কোড')}
          <input name="code" type="password" required maxLength={200} autoComplete="off" />
        </label>
        {problem}
        <button className="primary" disabled={busy}>
          <KeyRound size={20} />
          {t('Sign in', 'প্রবেশ করুন')}
        </button>
      </form>
    )
  const Pane = panes[tab]
  const tabs = [
    ['content', t('Content', 'বিষয়বস্তু'), FileText],
    ['visuals', t('Mouth and sign', 'মুখ ও ইশারা'), ScanFace],
    ['access', t('Roles', 'ভূমিকা'), UsersRound],
    ['records', t('Reports and log', 'খবর ও তালিকা') + ' (' + n(data.totals.reports) + ')', ClipboardCheck],
  ] as const
  return (
    <div className="cg care-work">
      <section className="panel cg-row">
        <ShieldCheck aria-hidden="true" />
        <p className="cg-copy">
          {t(
            'This area has no access to children’s names, notes, goals or recordings.',
            'এখান থেকে শিশুর নাম, মন্তব্য, লক্ষ্য বা রেকর্ডিং দেখা যায় না।',
          )}
        </p>
        <button className="secondary" onClick={() => send('logout')}>
          <LogOut size={18} />
          {t('Sign out', 'বের হন')}
        </button>
      </section>
      <div className="care-tabs" role="group" aria-label={t('Administrator tools', 'প্রশাসকের সরঞ্জাম')}>
        {tabs.map(([id, title, Icon]) => (
          <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>
            <Icon size={18} />
            {title}
          </button>
        ))}
      </div>
      {problem}
      {saved && (
        <p role="status" className="cg-success">
          {t('Saved.', 'সংরক্ষণ করা হয়েছে।')}
        </p>
      )}
      <fieldset className="panel cg-body care-content" disabled={busy}>
        <Pane lang={lang} data={data} send={send} />
      </fieldset>
    </div>
  )
}
