import { activityTasks, applyActivityGenerated } from '../src/learning.mjs'
import { askModel, parseModelJson } from './model.mjs'
import { prompt } from './prompts.mjs'

export { activityTasks }

function localPlan(task, learning, words, goal) {
  const interest = learning.interests[0]?.tag || 'games'
  const skill = learning.skills.reduce((weakest, item) => {
    const rank = { emerging: 0, developing: 1, strong: 2 }
    return rank[item.level] < rank[weakest.level] ? item : weakest
  }, learning.skills[0] || { id: 'words', level: 'emerging' })
  const themeWord = words.find((item) => item.en.toLowerCase().includes(interest.slice(0, 3)))
  return applyActivityGenerated(
    task,
    {
      activity: { story: 'story', game: 'play', routine: 'adventure' }[task],
      theme: interest,
      skill: skill.id || 'words',
      level: learning.difficulty,
      step: Math.max(0, Math.min(4, goal - 1)),
      word: themeWord?.id ?? null,
      story: {},
    },
    learning,
    words,
  )
}

export async function generateActivity(task, { learning, words = [], goal = 3 } = {}, options = {}) {
  if (!activityTasks.includes(task)) throw Error('Unknown activity task.')
  const config = prompt(task, { learning, words, goal })
  const fallback = (report) => ({
    ...localPlan(task, learning, words, goal),
    model: false,
    promptVersion: config.version,
    telemetry: report,
  })
  const startedAt = options.startedAt ?? Date.now()
  const result = await askModel(config, { ...options, startedAt })
  if (!result.ok) return fallback(result.telemetry)
  const accepted = applyActivityGenerated(task, parseModelJson(result.content), learning, words)
  if (!accepted) return fallback({ ...result.telemetry, status: 'invalid' })
  return { ...accepted, model: true, promptVersion: config.version, telemetry: result.telemetry }
}
