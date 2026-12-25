import { askModel, parseModelJson, telemetry } from './model.mjs'
import { prompt, promptVersions } from './prompts.mjs'

export const promptVersion = promptVersions.rank

// Optional, local reranking only. The speech board supplies all displayable text.
export const rank = ({ text, candidates }, options) =>
  order(
    candidates.map((item) => item.id),
    prompt('rank', { text, candidates }),
    options,
  )

/** Ask the local model for a permutation of known IDs. Anything else keeps the given order. */
export async function order(ids, config, options = {}) {
  const startedAt = options.startedAt ?? Date.now()
  const fallback = (report) => ({ ids, model: false, telemetry: report })
  if (ids.length < 2) return fallback(telemetry(config, startedAt, 'disabled'))
  const result = await askModel(config, { ...options, startedAt })
  if (!result.ok) return fallback(result.telemetry)
  const ordered = parseModelJson(result.content)?.ids
  if (!Array.isArray(ordered) || ordered.length !== ids.length || !ids.every((id) => ordered.includes(id)))
    return fallback({ ...result.telemetry, status: 'invalid' })
  return { ids: ordered, model: true, telemetry: result.telemetry }
}
