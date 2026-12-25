import { callProvider, ollamaEndpoint, resolveProvider } from './providers.mjs'

export const modelEndpoint = ollamaEndpoint

export function telemetry(config, startedAt, status, promptChars = 0, responseChars = 0, provider = null) {
  return {
    promptVersion: config.version,
    latencyMs: Math.max(0, Date.now() - startedAt),
    estimatedPromptTokens: Math.ceil(promptChars / 4),
    estimatedResponseTokens: Math.ceil(responseChars / 4),
    model: Boolean(provider),
    status,
    provider: provider?.name || 'none',
    providerModel: provider?.model || null,
  }
}

export async function askModel(config, { fetchImpl = globalThis.fetch, startedAt = Date.now(), allowCloud = false, env = process.env } = {}) {
  const provider = await resolveProvider(env, allowCloud, { fetchImpl })
  if (!provider) return { ok: false, content: '', telemetry: telemetry(config, startedAt, 'disabled') }
  try {
    const content = await callProvider(provider, config, { fetchImpl, env })
    return {
      ok: true,
      content,
      telemetry: telemetry(config, startedAt, 'ok', config.user.length, content.length, provider),
    }
  } catch {
    return { ok: false, content: '', telemetry: telemetry(config, startedAt, 'error', 0, 0, provider) }
  }
}

export function parseModelJson(content) {
  try {
    return JSON.parse(content)
  } catch {
    return null
  }
}
