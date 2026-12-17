import { applyGenerated } from '../src/learning.mjs'
import { askModel, parseModelJson } from './model.mjs'
import { prompt, promptVersions } from './prompts.mjs'

export const promptVersion = promptVersions.plan

export async function personalize(learning, words = [], options = {}) {
  const config = prompt('plan', { learning, words, goal: options.goal ?? 3 })
  const fallback = (report) => ({
    plan: learning.plan,
    recommendations: learning.recommendations,
    story: learning.story,
    model: false,
    promptVersion,
    telemetry: report,
  })
  const startedAt = options.startedAt ?? Date.now()
  const result = await askModel(config, { ...options, startedAt })
  if (!result.ok) return fallback(result.telemetry)
  const generated = parseModelJson(result.content)
  const accepted = applyGenerated(learning, generated)
  if (!accepted) return fallback({ ...result.telemetry, status: 'invalid' })
  return { ...accepted, promptVersion, telemetry: result.telemetry }
}
