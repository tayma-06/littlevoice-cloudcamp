import { useState } from 'react'
import { Lightbulb } from 'lucide-react'
import { request, type Lang } from './api'
import { careCopy } from './careCopy'
import type { Activity, CareData, Proposal } from './careTypes'

const week = 7 * 86_400_000

function Bars({ rows, lang }: { rows: [string, number][]; lang: Lang }) {
  const { n } = careCopy(lang)
  const max = Math.max(1, ...rows.map(([, value]) => value))
  return (
    <div className="cg-chart">
      {rows.map(([label, value]) => (
        <div className="cg-bar" key={label}>
          <span>{label}</span>
          <strong>{n(value)}</strong>
          <div aria-hidden="true">
            <i style={{ width: (100 * value) / max + '%' }} />
          </div>
        </div>
      ))}
    </div>
  )
}

/** Describes participation and adult observations. It never scores speech. */
export function Insights({ lang, data, remote }: { lang: Lang; data: CareData; remote: boolean }) {
  const { t, n, activity } = careCopy(lang)
  const [now] = useState(Date.now)
  const attempts = data.events.filter((e) => e.detail)
  const recent = attempts.filter((e) => e.at > now - 8 * week)
  const day = (at: number) => new Date(at).toLocaleDateString(lang, { day: 'numeric', month: 'short' })
  const weeks = Array.from({ length: 8 }, (_, i): [string, number] => {
    const end = now - (7 - i) * week
    return [
      day(end - week + 86_400_000) + ' – ' + day(end),
      recent.filter((e) => e.at > end - week && e.at <= end).length,
    ]
  })
  const tally = (pick: (e: (typeof recent)[number]) => string) => {
    const counts = new Map<string, number>()
    for (const e of recent) counts.set(pick(e), (counts.get(pick(e)) ?? 0) + 1)
    return [...counts].sort((a, b) => b[1] - a[1])
  }
  const modes = { touch: t('Touch', 'স্পর্শ'), picture: t('Picture', 'ছবি'), voice: t('Voice', 'কণ্ঠ') }
  const reviewed = recent.filter((e) => e.feedback.length)
  if (!recent.length)
    return (
      <p>
        {remote
          ? t('No shared attempts in the last 8 weeks.', 'গত ৮ সপ্তাহে শেয়ার করা কোনো প্রচেষ্টা নেই।')
          : t('No saved attempts in the last 8 weeks.', 'গত ৮ সপ্তাহে রাখা কোনো প্রচেষ্টা নেই।')}
      </p>
    )
  return (
    <div className="cg-form">
      <p>
        {remote &&
          t('Based only on the attempts this family shared. ', 'শুধু পরিবারের শেয়ার করা প্রচেষ্টার হিসাব। ')}
        {t(
          'These counts describe participation. They do not measure speech development.',
          'এই সংখ্যা অংশগ্রহণ দেখায়। এটি কথার বিকাশের মূল্যায়ন নয়।',
        )}
      </p>
      <h3>{t('Attempts each week', 'প্রতি সপ্তাহের প্রচেষ্টা')}</h3>
      <Bars lang={lang} rows={weeks} />
      <h3>{t('Activities', 'কাজ')}</h3>
      <Bars lang={lang} rows={tally((e) => activity[e.detail!.activity as Activity])} />
      <h3>{t('Ways of answering', 'উত্তর দেওয়ার উপায়')}</h3>
      <Bars lang={lang} rows={tally((e) => modes[e.detail!.mode])} />
      <h3>{t('Support and review', 'সহায়তা ও পর্যালোচনা')}</h3>
      <Bars
        lang={lang}
        rows={[
          [t('Without a cue', 'ইঙ্গিত ছাড়া'), recent.filter((e) => !e.detail!.cue).length],
          [t('With a cue', 'ইঙ্গিতসহ'), recent.filter((e) => e.detail!.cue).length],
          [t('Reviewed by an adult', 'প্রাপ্তবয়স্ক দেখেছেন'), reviewed.length],
          [
            t('Marked ready for more', 'পরের স্তরের জন্য প্রস্তুত'),
            reviewed.filter((e) => e.feedback.some((r) => r.ready)).length,
          ],
        ]}
      />
      <p>
        {t('Attempts counted: ', 'মোট প্রচেষ্টা: ')}
        {n(recent.length)}
      </p>
    </div>
  )
}

export function Planner({
  lang,
  child,
  access,
  apply,
}: {
  lang: Lang
  child: string
  access: string
  apply: (id: string) => Promise<boolean>
}) {
  const { t, n, activity, cue, level } = careCopy(lang)
  const [result, setResult] = useState<{ proposals: Proposal[]; model: boolean }>()
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  async function ask() {
    setBusy(true)
    setFailed(false)
    try {
      setResult(await request('/care/propose', access ? { access } : {}, child))
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }
  function describe({ id, change, count }: Proposal): [string, string] {
    const ready = t(
      `${count} reviewed attempts are marked ready for more.`,
      `${n(count)}টি পর্যালোচিত প্রচেষ্টা পরের স্তরের জন্য প্রস্তুত বলা হয়েছে।`,
    )
    const support = t(
      `None of the last ${count} reviewed attempts is marked ready for more.`,
      `শেষ ${n(count)}টি পর্যালোচিত প্রচেষ্টার কোনোটিই পরের স্তরের জন্য প্রস্তুত বলা হয়নি।`,
    )
    switch (id) {
      case 'fade':
        return [t('Offer less help: ', 'সহায়তা কমান: ') + cue[change.cue!], ready]
      case 'level':
        return [
          t('Move to ', 'পরের ধাপ: ') + level(change.level!),
          ready + ' ' + t('It stays within your approved maximum.', 'এটি আপনার অনুমোদিত সীমার মধ্যে।'),
        ]
      case 'support':
        return [t('Offer more help: ', 'সহায়তা বাড়ান: ') + cue[change.cue!], support]
      case 'ease':
        return [t('Go back to ', 'আগের ধাপ: ') + level(change.level!), support]
      case 'variety':
        return [
          t('Add ', 'যোগ করুন: ') + activity[change.exercises!.at(-1)!],
          t(
            `One activity was chosen ${count} times. A related one may add variety.`,
            `একটি কাজ ${n(count)} বার করা হয়েছে। কাছাকাছি আরেকটি কাজ বৈচিত্র্য আনতে পারে।`,
          ),
        ]
      case 'date':
        return [
          t('Set a new review date: ', 'নতুন পর্যালোচনার দিন: ') +
            new Date(change.reviewDate! + 'T00:00').toLocaleDateString(lang, { dateStyle: 'long' }),
          t(
            'The review date has passed. Check the goal first.',
            'পর্যালোচনার দিন পেরিয়ে গেছে। আগে লক্ষ্যটি দেখে নিন।',
          ),
        ]
    }
  }
  return (
    <section className="cg-form cg-item">
      <h3>{t('Plan suggestions', 'পরিকল্পনার প্রস্তাব')}</h3>
      <p>
        {t(
          'Suggestions use adult reviews at the current level. Nothing changes until you approve it.',
          'বর্তমান স্তরে প্রাপ্তবয়স্কদের পর্যালোচনা থেকে প্রস্তাব আসে। আপনার অনুমোদন ছাড়া কিছু বদলাবে না।',
        )}
      </p>
      <button type="button" className="secondary" disabled={busy} onClick={() => void ask()}>
        <Lightbulb size={18} />
        {t('Suggest next steps', 'পরের ধাপের প্রস্তাব দিন')}
      </button>
      {failed && <p role="alert">{t('Could not get suggestions.', 'প্রস্তাব আনা যায়নি।')}</p>}
      {result && !result.proposals.length && (
        <p role="status">
          {t(
            'Not enough evidence for a change. Review at least 3 attempts at this level.',
            'বদলানোর মতো যথেষ্ট তথ্য নেই। এই স্তরের অন্তত ৩টি প্রচেষ্টা পর্যালোচনা করুন।',
          )}
        </p>
      )}
      {result?.proposals.map((p) => {
        const [title, reason] = describe(p)
        return (
          <article className="cg-row cg-item" key={p.id}>
            <div className="cg-copy">
              <strong>{title}</strong>
              <p>{reason}</p>
            </div>
            <button type="button" className="primary" onClick={() => void apply(p.id)}>
              {t('Approve', 'অনুমোদন করুন')}
            </button>
          </article>
        )
      })}
      {result?.model && (
        <small>
          {t(
            'A local AI model ordered this list. It cannot add suggestions.',
            'স্থানীয় এআই মডেল তালিকাটি সাজিয়েছে। এটি নতুন প্রস্তাব যোগ করতে পারে না।',
          )}
        </small>
      )}
    </section>
  )
}
