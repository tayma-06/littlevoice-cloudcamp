import { careRecords } from './care.mjs'
import { open } from './private.mjs'
import { baseWords } from '../src/vocabulary.mjs'

const day = 86_400_000
const activities = {
  pronunciation: ['Pronunciation', 'উচ্চারণ'],
  listen: ['Listening', 'শুনে চেনা'],
  match: ['Picture matching', 'ছবি মেলানো'],
  feelings: ['Feelings', 'অনুভূতি'],
  actions: ['Actions', 'কাজ'],
  concepts: ['Concepts', 'ধারণা'],
  story: ['Story', 'গল্প'],
  adventure: ['Daily routine', 'দৈনন্দিন কাজ'],
  social: ['Social practice', 'মেলামেশার অনুশীলন'],
  explore: ['Camera finds', 'ক্যামেরায় খোঁজা'],
}
const cues = {
  none: ['no first cue', 'শুরুতে ইঙ্গিত নয়'],
  picture: ['picture cue', 'ছবির ইঙ্গিত'],
  model: ['demonstration', 'করে দেখানো'],
}
const roles = { therapist: ['therapist', 'থেরাপিস্ট'], caregiver: ['caregiver', 'অভিভাবক'] }
const kinds = [
  [
    ['talk', 'confirmed'],
    ['picture messages', 'ছবির বার্তা'],
  ],
  [['play'], ['games', 'খেলা']],
  [['story'], ['stories', 'গল্প']],
  [['adventure'], ['routines', 'রুটিন']],
]

// Dates follow Bangladesh time, like the daily plan.
const date = (value, lang) =>
  new Date(value).toLocaleDateString(['en-GB', 'bn-BD'][lang], {
    timeZone: 'Asia/Dhaka',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
const number = (value, lang) => value.toLocaleString(['en-GB', 'bn-BD'][lang])

function practice(db, owner, now, lang) {
  const t = (en, bn) => [en, bn][lang]
  const events = db
    .prepare(
      "SELECT kind,word,at FROM events WHERE owner=? AND at>=? AND kind NOT IN ('choice','answer','rejected')",
    )
    .all(owner, now - 30 * day)
  if (!events.length) return t('Nothing was saved in the last 30 days.', 'গত ৩০ দিনে কোনো অনুশীলন রাখা হয়নি।')
  const counts = (days) => {
    const recent = events.filter((event) => event.at >= now - days * day)
    const list = kinds.map(
      ([ids, name]) => name[lang] + ' ' + number(recent.filter((e) => ids.includes(e.kind)).length, lang),
    )
    return t(`In the last ${days} days: `, `গত ${number(days, lang)} দিনে: `) + list.join(', ') + t('.', '।')
  }
  const custom = db.prepare('SELECT id,en,bn FROM words WHERE owner=?').all(owner)
  const names = new Map([
    ...baseWords.map((word) => [word.id, word.title[lang]]),
    ...custom.map((word) => [word.id, (lang && word.bn) || word.en]),
  ])
  const used = new Map()
  for (const { word } of events) {
    for (const id of word?.startsWith('[') ? JSON.parse(word) : word ? [word] : [])
      if (names.has(id)) used.set(id, (used.get(id) ?? 0) + 1)
  }
  const top = [...used]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id, n]) => names.get(id) + ' ' + number(n, lang))
  return [
    counts(7),
    counts(30),
    top.length &&
      t('Most used words in the last 30 days: ', 'গত ৩০ দিনে সবচেয়ে বেশি ব্যবহার করা শব্দ: ') +
        top.join(', ') +
        t('.', '।'),
    t('These counts show app use, not progress in speech.', 'এই সংখ্যা অ্যাপের ব্যবহার দেখায়, কথার অগ্রগতি নয়।'),
  ]
    .filter(Boolean)
    .join(' ')
}

/**
 * Describe one child's records as short bilingual passages for the assistant. Only the owning account reaches this.
 * The nickname, recordings and speech dictionary are never included.
 */
export function recordPassages(db, owner, consent, now) {
  const { goal, notes, events } = careRecords(db, owner, consent)
  const saved = db.prepare('SELECT preferences FROM households WHERE id=?').get(owner).preferences
  const about = saved ? JSON.parse(open(saved)) : {}
  const both = (title, text) => ({ title: [0, 1].map(title), text: [0, 1].map(text) })
  const pick = (names) => (lang) => names[lang]
  const reviews = events
    .flatMap((event) => event.feedback.map((review) => ({ ...review, detail: event.detail, done: event.at })))
    .slice(0, 100)
  const profile = [
    [about.topics, ['Favorite topics: ', 'পছন্দের বিষয়: ']],
    [about.baseline, ['What the child can do today: ', 'শিশু এখন যা পারে: ']],
    [about.notes, ['Goals or access needs: ', 'লক্ষ্য বা বিশেষ প্রয়োজন: ']],
  ].filter(([value]) => value)

  return [
    goal
      ? both(pick(['Practice goal', 'অনুশীলনের লক্ষ্য']), (lang) =>
          [
            ['Current practice goal, set by the ', 'বর্তমান অনুশীলনের লক্ষ্য। ঠিক করেছেন '][lang] +
              roles[goal.assigned][lang] +
              [' on ', ', '][lang] +
              date(goal.at, lang) +
              ['.', '।'][lang],
            ['Skill: ', 'দক্ষতা: '][lang] + goal.skill,
            ['Starting point: ', 'শুরুর অবস্থা: '][lang] + goal.baseline,
            ['Target: ', 'লক্ষ্য: '][lang] + goal.target,
            ['Activities: ', 'কাজ: '][lang] + goal.exercises.map((id) => activities[id][lang]).join(', '),
            ['Starting cue: ', 'শুরুর ইঙ্গিত: '][lang] + cues[goal.cue][lang],
            ['Current level: ', 'বর্তমান স্তর: '][lang] + number(goal.level, lang),
            ['Highest approved level: ', 'অনুমোদিত সর্বোচ্চ স্তর: '][lang] + number(goal.ceiling, lang),
            ['Next review date: ', 'পরবর্তী পর্যালোচনার দিন: '][lang] + date(goal.reviewDate + 'T06:00Z', lang),
          ].join('\n'),
        )
      : both(
          pick(['Practice goal', 'অনুশীলনের লক্ষ্য']),
          pick([
            'No practice goal or review date is set.',
            'কোনো অনুশীলনের লক্ষ্য বা পর্যালোচনার দিন ঠিক করা নেই।',
          ]),
        ),
    both(pick(['Practice summary', 'অনুশীলনের সারাংশ']), (lang) =>
      consent.history
        ? practice(db, owner, now, lang)
        : [
            'Practice history is off, so no practice counts are saved.',
            'অনুশীলনের ইতিহাস বন্ধ আছে, তাই অনুশীলনের কোনো হিসাব রাখা হয় না।',
          ][lang],
    ),
    ...(profile.length
      ? [
          both(pick(['About the child', 'শিশুর সম্পর্কে']), (lang) =>
            profile.map(([value, label]) => label[lang] + value).join('\n'),
          ),
        ]
      : []),
    ...notes.map((note) =>
      both(
        (lang) => ['Note', 'মন্তব্য'][lang] + ' · ' + roles[note.role][lang] + ' · ' + date(note.at, lang),
        () => note.text,
      ),
    ),
    ...reviews.map((review) =>
      both(
        (lang) =>
          ['Practice review', 'অনুশীলনের পর্যালোচনা'][lang] +
          ' · ' +
          roles[review.role][lang] +
          ' · ' +
          date(review.at, lang),
        (lang) =>
          [
            review.detail &&
              activities[review.detail.activity][lang] +
                [', level ', ', স্তর '][lang] +
                number(review.detail.level, lang) +
                ', ' +
                date(review.done, lang) +
                ['.', '।'][lang],
            review.text,
            review.ready && ['Marked ready for more.', 'পরের স্তরের জন্য প্রস্তুত বলে চিহ্নিত।'][lang],
          ]
            .filter(Boolean)
            .join(' '),
      ),
    ),
  ]
}
