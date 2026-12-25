import { activityTasks, applyActivityGenerated, suggestActivity } from '../src/learning.mjs'
import { askModel, parseModelJson } from './model.mjs'
import { prompt } from './prompts.mjs'

export { activityTasks }

export async function generateActivity(task, { learning, words = [], goal = 3 } = {}, options = {}) {
  if (!activityTasks.includes(task)) throw Error('Unknown activity task.')
  const config = prompt(task, { learning, words, goal })
  const fallback = (report) => ({
    ...suggestActivity(task, learning, words, goal),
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
