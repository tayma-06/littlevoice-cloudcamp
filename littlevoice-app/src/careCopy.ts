import type { Lang } from './api'
import type { Activity, CareData, CareEvent, Role } from './careTypes'

export function careCopy(lang: Lang) {
  const t = (en: string, bn: string) => (lang === 'bn' ? bn : en)
  const n = (value: number) => value.toLocaleString(lang)
  const stamp = (value: number) =>
    new Date(value).toLocaleString(lang, { dateStyle: 'medium', timeStyle: 'short' })
  const activity = {
    pronunciation: t('Pronunciation', 'উচ্চারণ'),
    listen: t('Listening', 'শুনে চেনা'),
    match: t('Picture matching', 'ছবি মেলানো'),
    feelings: t('Feelings', 'অনুভূতি'),
    actions: t('Actions', 'কাজ'),
    concepts: t('Concepts', 'ধারণা'),
    story: t('Story', 'গল্প'),
    adventure: t('Daily routine', 'দৈনন্দিন কাজ'),
    social: t('Social practice', 'মেলামেশার অনুশীলন'),
    explore: t('Camera finds', 'ক্যামেরায় খোঁজা'),
  }
  const cue = {
    none: t('No initial cue', 'শুরুতে ইঙ্গিত নয়'),
    picture: t('Picture cue', 'ছবির ইঙ্গিত'),
    model: t('Demonstration', 'করে দেখানো'),
  }
  const by = (role: Role) => (role === 'therapist' ? t('Therapist', 'থেরাপিস্ট') : t('Caregiver', 'অভিভাবক'))
  const eventName = (e: CareEvent) => {
    const kinds = {
      talk: t('Picture board', 'ছবির বোর্ড'),
      play: t('Play', 'খেলা'),
      story: activity.story,
      adventure: activity.adventure,
      confirmed: t('Accepted phrase', 'গৃহীত বার্তা'),
      rejected: t('Declined phrase', 'বাদ দেওয়া বার্তা'),
      choice: t('Content choices', 'বিষয় বেছে নেওয়া'),
      answer: t('Game answers', 'খেলার উত্তর'),
    }
    return activity[e.detail?.activity as Activity] || kinds[e.kind]
  }
  const level = (x: number) => t('Level ', 'স্তর ') + n(x)
  const detail = (e: CareEvent) => {
    const mode = { touch: t('Touch', 'স্পর্শ'), picture: t('Picture', 'ছবি'), voice: t('Voice', 'কণ্ঠ') }
    const d = e.detail
    return d
      ? [mode[d.mode], level(d.level), d.cue ? t('With cue', 'ইঙ্গিতসহ') : t('No cue', 'ইঙ্গিত ছাড়া')].join(
          ' · ',
        )
      : ''
  }
  return { t, n, stamp, by, activity, cue, detail, eventName, level }
}

// Plain UTF-8 text keeps notes readable offline and cannot execute markup or formulas.
export function downloadSummary(lang: Lang, data: CareData, shared: boolean) {
  const { t, n, stamp, by, activity, cue, detail, eventName, level } = careCopy(lang)
  const { goal, events, notes, speech } = data
  const sections = [
    'LittleVoice · ' + t('Practice summary', 'অনুশীলনের সারাংশ') + ' · ' + data.name,
    stamp(Date.now()),
    ...(shared ? [t('Only shared records are included.', 'শুধু শেয়ার করা তথ্য অন্তর্ভুক্ত।')] : []),
    t(
      'These records show participation. They do not measure clinical improvement.',
      'এটি অংশগ্রহণের বিবরণ। এর মাধ্যমে চিকিৎসার অগ্রগতি মাপা যায় না।',
    ),
    '',
    t('Practice plan', 'অনুশীলন পরিকল্পনা'),
    ...(goal
      ? [
          by(goal.assigned) + ' · ' + stamp(goal.at),
          t('Skill', 'দক্ষতা') + ' — ' + goal.skill,
          t('Starting point', 'শুরুর অবস্থা') + ' — ' + goal.baseline,
          t('Target', 'লক্ষ্য') + ' — ' + goal.target,
          goal.exercises.map((id) => activity[id]).join(', '),
          [cue[goal.cue], level(goal.level), t('Limit ', 'সীমা ') + n(goal.ceiling)].join(' · '),
          t('Review date', 'পর্যালোচনার দিন') + ' — ' + goal.reviewDate,
        ]
      : [t('No active goal', 'সক্রিয় লক্ষ্য নেই')]),
    '',
    t('App activity', 'অ্যাপে অংশগ্রহণ') + ' · ' + n(events.length),
    ...events.map((e) => [stamp(e.at), eventName(e), detail(e)].filter(Boolean).join(' · ')),
  ]
  for (const role of ['caregiver', 'therapist'] as const) {
    sections.push(
      '',
      by(role) + ' · ' + t('Notes and observations', 'মন্তব্য ও পর্যবেক্ষণ'),
      ...notes.filter((item) => item.role === role).map((item) => stamp(item.at) + ' — ' + item.text),
      ...events.flatMap((e) =>
        e.feedback
          .filter((r) => r.role === role)
          .map(
            (r) =>
              stamp(r.at) +
              ' · ' +
              eventName(e) +
              ' (' +
              stamp(e.at) +
              ') — ' +
              r.text +
              (r.ready ? t(' (Ready for more)', ' (পরের স্তরের জন্য প্রস্তুত)') : ''),
          ),
      ),
    )
  }
  if (speech)
    sections.push(
      '',
      t('Interpreter suggestions and human review', 'ইন্টারপ্রেটারের প্রস্তাব ও মানুষের পর্যালোচনা'),
      n(speech.entries) + t(' meanings', 'টি অর্থ') + ' · ' + n(speech.examples) + t(' examples', 'টি নমুনা'),
      n(speech.confirmed) +
        t(' confirmed', 'টি নিশ্চিত') +
        ' · ' +
        n(speech.corrected) +
        t(' corrected', 'টি সংশোধিত') +
        ' · ' +
        n(speech.rejected) +
        t(' rejected', 'টি প্রত্যাখ্যাত'),
    )
  const url = URL.createObjectURL(
    new Blob(['\uFEFF' + sections.join('\r\n')], { type: 'text/plain;charset=utf-8' }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = 'LittleVoice-' + new Date().toISOString().slice(0, 10) + '.txt'
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
