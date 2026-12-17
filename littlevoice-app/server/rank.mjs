import { askModel, parseModelJson } from './model.mjs'
import { prompt, promptVersions } from './prompts.mjs'

export const promptVersion = promptVersions.rank

export async function rank({ text, candidates }, options = {}) {
  const ids = candidates.map((item) => item.id)
  const config = prompt('rank', { text, candidates })
  const fallback = (report) => ({ ids, model: false, telemetry: report || config.telemetry })
  const startedAt = options.startedAt ?? Date.now()
  const result = await askModel(config, { ...options, startedAt })
  if (!result.ok) return fallback(result.telemetry)
  const parsed = parseModelJson(result.content)
  const ordered = Array.isArray(parsed?.ids) ? parsed.ids : null
  if (!ordered || ordered.length !== ids.length || !ids.every((id) => ordered.includes(id)))
    return fallback({ ...result.telemetry, status: 'invalid' })
  return { ids: ordered, model: true, telemetry: result.telemetry }
}
