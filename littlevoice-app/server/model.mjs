export const modelEndpoint = 'http://127.0.0.1:11434/api/chat'
const fallbackModel = ''

export function telemetry(config, startedAt, status, promptChars = 0, responseChars = 0) {
  return {
    promptVersion: config.version,
    latencyMs: Math.max(0, Date.now() - startedAt),
    estimatedPromptTokens: Math.ceil(promptChars / 4),
    estimatedResponseTokens: Math.ceil(responseChars / 4),
    model: Boolean(process.env.LITTLEVOICE_MODEL || fallbackModel),
    status,
  }
}

export async function askModel(config, { fetchImpl = globalThis.fetch, startedAt = Date.now() } = {}) {
  const model = process.env.LITTLEVOICE_MODEL
  if (!model) return { ok: false, content: '', telemetry: telemetry(config, startedAt, 'disabled') }
  try {
    const response = await fetchImpl(modelEndpoint, {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(3500),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        stream: false,
        options: { temperature: 0, num_predict: config.maxTokens || 200 },
        messages: [
          { role: 'system', content: config.system },
          { role: 'user', content: config.user },
        ],
        format: config.format,
      }),
    })
    if (!response.ok) return { ok: false, content: '', telemetry: telemetry(config, startedAt, 'error') }
    const payload = await response.json()
    const content = payload?.message?.content
    if (typeof content !== 'string')
      return { ok: false, content: '', telemetry: telemetry(config, startedAt, 'invalid') }
    return { ok: true, content, telemetry: telemetry(config, startedAt, 'ok', config.user.length, content.length) }
  } catch {
    return { ok: false, content: '', telemetry: telemetry(config, startedAt, 'error') }
  }
}

export function parseModelJson(content) {
  try {
    return JSON.parse(content)
  } catch {
    return null
  }
}
