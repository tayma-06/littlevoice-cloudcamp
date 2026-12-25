export const version = 'littlevoice-learning-v1'
export const personalizeVersion = 'littlevoice-personalize-v1'

export const themeIds = ['animals', 'nature', 'feelings', 'games', 'stories', 'routines', 'needs', 'social']
export const skillIds = ['words', 'actions', 'phrases']
export const activityIds = ['talk', 'play', 'story', 'adventure']
export const difficultyIds = ['gentle', 'steady', 'stretch']
export const choiceIds = ['auto', 'favorite', 'hidden']

export const storyOptions = { friend: 3, place: 3, mood: 3 }
export const activityTasks = ['story', 'game', 'routine']

const themes = {
  animals: {
    label: ['Animals', 'প্রাণী'],
    activity: 'story',
    reason: ['A story with a familiar friend', 'চেনা বন্ধুর সাথে গল্প'],
    plan: ['Stories with animal friends', 'প্রাণী বন্ধুদের নিয়ে গল্প'],
  },
  nature: {
    label: ['Nature', 'প্রকৃতি'],
    activity: 'story',
    reason: ['A story in a place you chose', 'তুমি বেছে নেওয়া জায়গার গল্প'],
    plan: ['Stories in forests, beaches and gardens', 'বন, সৈকত ও বাগানের গল্প'],
  },
  feelings: {
    label: ['Feelings', 'অনুভূতি'],
    activity: 'play',
    reason: ['Name a feeling together', 'একসাথে অনুভূতি চেনা'],
    plan: ['Name feelings in little moments', 'ছোট ঘটনায় অনুভূতি বলা'],
  },
  games: {
    label: ['Games', 'খেলা'],
    activity: 'play',
    reason: ['A short game with useful feedback', 'সাহায্যসহ ছোট খেলা'],
    plan: ['Short picture games with turns', 'পালা করে ছোট ছবির খেলা'],
  },
  stories: {
    label: ['Stories', 'গল্প'],
    activity: 'story',
    reason: ['Another tale to read aloud', 'আরেকটা গল্প শোনা'],
    plan: ['Read a new tale together', 'একসাথে নতুন গল্প পড়া'],
  },
  routines: {
    label: ['Daily routines', 'রোজকার কাজ'],
    activity: 'adventure',
    reason: ['Practice a familiar routine', 'চেনা কাজের অনুশীলন'],
    plan: ['Practice the steps of daily routines', 'রোজকার কাজের ধাপ শেখা'],
  },
  needs: {
    label: ['Needs', 'প্রয়োজন'],
    activity: 'talk',
    reason: ['Ask for what you need', 'প্রয়োজনীয় কথা বলা'],
    plan: ['Ask for water, food and help', 'পানি, খাবার ও সাহায্য চাওয়া'],
  },
  social: {
    label: ['Chat', 'কথা'],
    activity: 'talk',
    reason: ['Build a message with kind words', 'কথা দিয়ে বার্তা বানানো'],
    plan: ['Build short, friendly messages', 'ছোট ও বন্ধুত্বপূর্ণ বার্তা বানানো'],
  },
}

const skills = {
  words: {
    label: ['Word use', 'শব্দ ব্যবহার'],
    activity: 'talk',
    tag: 'needs',
    reason: ['Use more familiar words', 'আরও চেনা শব্দ ব্যবহার'],
    plan: ['Use familiar words in new messages', 'চেনা শব্দ দিয়ে নতুন বার্তা'],
  },
  actions: {
    label: ['Action words', 'কাজের শব্দ'],
    activity: 'play',
    tag: 'games',
    reason: ['Practice action words in a game', 'খেলায় কাজের শব্দ অনুশীলন'],
    plan: ['Practice action words through play', 'খেলার মাধ্যমে কাজের শব্দ শেখা'],
  },
  phrases: {
    label: ['Sentences', 'বাক্য'],
    activity: 'talk',
    tag: 'social',
    reason: ['Put two words together', 'দুটি শব্দ একসাথে বলা'],
    plan: ['Build two-word messages step by step', 'ধাপে ধাপে দুই শব্দের বার্তা'],
  },
}

const levelRank = { emerging: 0, developing: 1, strong: 2 }
const day = 86_400_000

/** @returns {import('./api').Overrides} */
export function emptyOverrides() {
  return { interests: {}, difficulty: 'auto' }
}

export function normalizeOverrides(value) {
  const result = emptyOverrides()
  if (!value || typeof value !== 'object') return result
  if (value.interests && typeof value.interests === 'object') {
    for (const tag of themeIds) {
      if (value.interests[tag] === 'favorite' || value.interests[tag] === 'hidden')
        result.interests[tag] = value.interests[tag]
    }
  }
  if (value.difficulty === 'auto' || difficultyIds.includes(value.difficulty)) result.difficulty = value.difficulty
  return result
}

export function themeForWord(word, words = []) {
  if (typeof word !== 'string' || !word) return null
  const custom = words.find((item) => item.id === word)
  const text = [custom?.en, custom?.bn, custom?.alias, word].filter(Boolean).join(' ').toLowerCase()
  if (word === 'play' || /\b(toy|game|ball|খেলা|খেল)\b/u.test(text)) return 'games'
  if (word === 'book' || /\b(story|book|read|গল্প|বই)\b/u.test(text)) return 'stories'
  if (/\b(cat|dog|bird|animal|fish|bunny|fox|puppy|kitten|বিড়াল|কুকুর|পাখি)\b/u.test(text)) return 'animals'
  if (/\b(flower|tree|garden|forest|beach|park|nature|leaf|leaves|ফুল|বাগান|গাছ)\b/u.test(text)) return 'nature'
  if (
    custom?.category === 'feelings' ||
    /\b(happy|sad|angry|scared|excited|love|feel|খুশি|রাগ|ভয়)\b/u.test(text)
  )
    return 'feelings'
  if (['water', 'food', 'toilet', 'help', 'more', 'rest', 'home', 'milk'].includes(word) || ['drink', 'meal'].includes(custom?.icon))
    return 'needs'
  if (custom?.category === 'social' || ['yes', 'no', 'stop', 'thanks'].includes(word)) return 'social'
  return null
}

export function recommendation(tag) {
  const theme = themes[tag]
  return {
    activity: theme.activity,
    tag,
    label: theme.label,
    reason: theme.reason,
  }
}

export function storyLine(tag, skillId) {
  const interest = (tag && themes[tag]?.label) || ['new things', 'নতুন কিছু']
  const practice = (skillId && skills[skillId]?.label) || ['new words', 'নতুন শব্দ']
  return [
    'Let’s practice ' + practice[0].toLowerCase() + ' with ' + interest[0].toLowerCase() + '.',
    interest[1] + ' দিয়ে ' + practice[1] + ' অনুশীলন করি।',
  ]
}

export function contentOptions() {
  return {
    activities: [...activityIds],
    themes: [...themeIds],
    skills: [...skillIds],
    difficulty: [...difficultyIds],
    story: { ...storyOptions },
    tasks: [...activityTasks],
  }
}

export function applyGenerated(learning, generated) {
  if (!generated || !Array.isArray(generated.activities)) return null
  const options = contentOptions()
  const seen = new Set()
  const recommendations = []
  for (const item of generated.activities) {
    if (
      !item ||
      !options.activities.includes(item.activity) ||
      !options.themes.includes(item.tag) ||
      seen.has(item.activity)
    )
      return null
    seen.add(item.activity)
    recommendations.push(recommendation(item.tag))
  }
  const focus = options.skills.includes(generated.focus) ? generated.focus : null
  const plan = recommendations.slice(0, 2).map((item) => themes[item.tag].plan)
  if (focus) plan.push(skills[focus].plan)
  if (!plan.length) return null
  const pick = (key) => {
    const value = generated.story?.[key]
    return Number.isInteger(value) && value >= 0 && value < options.story[key]
      ? value
      : learning.story[key]
  }
  return {
    plan,
    recommendations,
    story: {
      friend: pick('friend'),
      place: pick('place'),
      mood: pick('mood'),
      line: storyLine(recommendations[0].tag, focus),
    },
    model: true,
  }
}

export function applyActivityGenerated(task, generated, learning, words = []) {
  const activities = { story: 'story', game: 'play', routine: 'adventure' }
  if (!activityTasks.includes(task) || !generated || typeof generated !== 'object') return null
  if (generated.activity !== activities[task]) return null
  if (!themeIds.includes(generated.theme) || !skillIds.includes(generated.skill)) return null
  if (!difficultyIds.includes(generated.level)) return null
  if (!Number.isInteger(generated.step) || generated.step < 0 || generated.step > 4) return null
  const allowed = words.map((item) => item.id)
  const word = generated.word === null || generated.word === undefined ? null : generated.word
  if (word !== null && !allowed.includes(word)) return null
  const pick = (key, fallback) => {
    const value = generated.story?.[key]
    return Number.isInteger(value) && value >= 0 && value < storyOptions[key] ? value : fallback
  }
  return {
    task,
    activity: generated.activity,
    theme: generated.theme,
    skill: generated.skill,
    level: generated.level,
    step: generated.step,
    word,
    recommendation: { ...recommendation(generated.theme), activity: generated.activity },
    story: {
      friend: pick('friend', generated.theme === 'animals' ? 1 : learning.story.friend),
      place: pick('place', generated.theme === 'nature' ? 1 : learning.story.place),
      mood: pick('mood', generated.theme === 'feelings' ? 1 : learning.story.mood),
      line: storyLine(generated.theme, generated.skill),
    },
    line: storyLine(generated.theme, generated.skill),
    model: true,
  }
}

/** The rule-based choice, shared by the server, offline use and the browser-only demo. */
export function suggestActivity(task, learning, words = [], goal = 3) {
  const interest = learning.interests.find((item) => item.choice !== 'hidden')?.tag || 'games'
  const skill = [...learning.skills].sort((a, b) => levelRank[a.level] - levelRank[b.level])[0]
  const themeWord = words.find((item) => item.en.toLowerCase().includes(interest.slice(0, 3)))
  const activity = { story: 'story', game: 'play', routine: 'adventure' }[task]
  return {
    ...applyActivityGenerated(
      task,
      {
        activity,
        theme: interest,
        skill: skill?.id || 'words',
        level: learning.difficulty,
        step: Math.max(0, Math.min(4, goal - 1)),
        word: themeWord?.id ?? null,
        story: {},
      },
      learning,
      words,
    ),
    model: false,
  }
}

/**
 * @param {{ events?: any[], words?: any[], overrides?: any, now?: number }} input
 * @returns {import('./api').Learning}
 */
export function buildLearning({ events = [], words = [], overrides, now = Date.now() } = {}) {
  const prefs = normalizeOverrides(overrides)
  const scores = Object.fromEntries(themeIds.map((tag) => [tag, 0]))
  const counts = Object.fromEntries(themeIds.map((tag) => [tag, 0]))
  const recent = Object.fromEntries(themeIds.map((tag) => [tag, 0]))
  const older = Object.fromEntries(themeIds.map((tag) => [tag, 0]))
  const selected = Object.fromEntries(themeIds.map((tag) => [tag, [0, 0, 0]]))
  const usedWords = new Set()
  const misses = new Map()
  let actionTotal = 0
  let actionCorrect = 0
  let routines = 0
  let phrases = 0
  let updatedAt = 0

  function observe(tag, amount, at) {
    if (!themeIds.includes(tag)) return
    const strength = decay(at, now)
    if (!strength) return
    scores[tag] += amount * strength
    counts[tag] += 1
    if (now - at <= 7 * day) recent[tag] += amount * strength
    else older[tag] += amount * strength
  }

  for (const event of events) {
    const at = Number(event.at)
    if (!Number.isFinite(at)) continue
    updatedAt = Math.max(updatedAt, at)
    const ids = Array.isArray(event.word) ? event.word : event.word ? [event.word] : []
    if (event.kind === 'choice') {
      observe(event.tag, 2.6, at)
      if (themeIds.includes(event.tag) && Number.isInteger(event.level) && event.level >= 0 && event.level < 3)
        selected[event.tag][event.level] += 1
      continue
    }
    if (event.kind === 'answer') {
      const tag = themeForWord(event.word, words) || 'games'
      observe(tag, event.result === 'correct' ? 1.9 : 0.9, at)
      for (const id of ids) usedWords.add(id)
      if (event.result === 'retry' && ids.length) {
        const id = ids[0]
        const entry = misses.get(id) || { word: id, tag, count: 0, lastAt: 0 }
        entry.count += 1
        entry.lastAt = Math.max(entry.lastAt, at)
        misses.set(id, entry)
      }
      actionTotal += 1
      if (event.result === 'correct') actionCorrect += 1
      continue
    }
    if (event.kind === 'play') observe('games', 1.6, at)
    else if (event.kind === 'story') observe('stories', 1.6, at)
    else if (event.kind === 'adventure') {
      observe('routines', 1.6, at)
      routines += 1
    } else if (event.kind === 'talk' || event.kind === 'confirmed') {
      if (ids.length >= 2) phrases += 1
      for (const id of ids) {
        usedWords.add(id)
        const tag = themeForWord(id, words)
        if (tag) observe(tag, event.kind === 'confirmed' ? 1.3 : 1.1, at)
      }
    }
  }

  const interests = themeIds
    .map((tag) => {
      const evidence = counts[tag]
      if (!evidence) return null
      const choice = prefs.interests[tag] || 'auto'
      let score = Math.min(100, Math.round((scores[tag] / 14) * 100))
      if (choice === 'favorite') score = Math.min(100, score + 25)
      if (choice === 'hidden') score = 0
      const trend =
        recent[tag] > older[tag] * 1.25 ? 'rising' : older[tag] > recent[tag] * 1.25 ? 'quiet' : 'steady'
      return { tag, label: themes[tag].label, score, evidence, trend, choice }
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || a.tag.localeCompare(b.tag))

  const mistakes = Array.from(misses.values())
    .sort((a, b) => b.count - a.count || b.lastAt - a.lastAt || a.word.localeCompare(b.word))
    .slice(0, 8)
    .map((item) => ({ ...item, label: words.find((word) => word.id === item.word)?.en ?? item.word }))
  const accuracy = actionTotal ? Math.round((100 * actionCorrect) / actionTotal) : null
  const actionEvidence = actionTotal + routines
  const skillsView = skillIds.map((id) => {
    const evidence = id === 'words' ? usedWords.size : id === 'actions' ? actionEvidence : phrases
    let level = 'emerging'
    if (id === 'words') level = evidence >= 12 ? 'strong' : evidence >= 5 ? 'developing' : 'emerging'
    if (id === 'actions')
      level =
        actionEvidence >= 6 && accuracy !== null && accuracy >= 80
          ? 'strong'
          : actionEvidence >= 3
            ? 'developing'
            : 'emerging'
    if (id === 'phrases') level = evidence >= 8 ? 'strong' : evidence >= 3 ? 'developing' : 'emerging'
    return { id, label: skills[id].label, level, accuracy: id === 'actions' ? accuracy : null, evidence }
  })

  let difficulty = 'gentle'
  if (prefs.difficulty !== 'auto') difficulty = prefs.difficulty
  else if (accuracy !== null && actionEvidence >= 4)
    difficulty = accuracy >= 80 ? 'stretch' : accuracy < 50 ? 'gentle' : 'steady'
  else if (events.length >= 8) difficulty = 'steady'

  const active = interests.filter((item) => item.choice !== 'hidden')
  const weakest = [...skillsView].sort((a, b) => levelRank[a.level] - levelRank[b.level])[0]
  const recommendations = active.slice(0, 3).map((item) => recommendation(item.tag))
  if (weakest && weakest.level !== 'strong') {
    const existing = recommendations.find((item) => item.activity === skills[weakest.id].activity)
    if (!existing) {
      recommendations.push({
        activity: skills[weakest.id].activity,
        tag: skills[weakest.id].tag,
        label: skills[weakest.id].label,
        reason: skills[weakest.id].reason,
      })
    }
  }

  const plan = active.slice(0, 2).map((item) => themes[item.tag].plan)
  if (weakest && weakest.level !== 'strong') plan.push(skills[weakest.id].plan)
  if (!plan.length) plan.push(['Try a message, a game or a story.', 'বার্তা, খেলা বা গল্প চেষ্টা করো।'])

  const mostChosen = (tag, fallback) => {
    const values = selected[tag]
    const highest = Math.max(...values)
    return highest === 0 ? fallback : values.indexOf(highest)
  }

  return {
    version,
    updatedAt,
    interests,
    skills: skillsView,
    mistakes,
    difficulty,
    recommendations,
    plan,
    story: {
      friend: mostChosen('animals', 0),
      place: mostChosen('nature', 0),
      mood: mostChosen('feelings', 0),
      line: storyLine(active[0]?.tag, weakest?.level === 'strong' ? null : weakest?.id),
    },
    overrides: prefs,
    model: false,
  }
}

function decay(at, now) {
  if (!Number.isFinite(at)) return 0
  const days = Math.max(0, (now - at) / day)
  if (days > 60) return 0
  return Math.pow(0.5, days / 14)
}
