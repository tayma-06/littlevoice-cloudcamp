import { geminiJson, grokJson, providerJson } from './provider-http.mjs'

export const ollamaEndpoint = 'http://127.0.0.1:11434/api/chat'
export const defaultGrokModel = 'grok-3-mini-fast-latest'

const safeModel = (value) => typeof value === 'string' && /^[a-zA-Z0-9._:-]+$/.test(value) ? value : ''
let geminiModelCache = { key: '', model: '', at: 0 }

export const ollamaBase = (env = process.env) =>
  (env.OLLAMA_URL || ollamaEndpoint).trim().replace(/\/+$/, '').replace(/\/api\/chat$/, '')

// Text stays private only if the address is this computer and Ollama does not pass it on to a hosted model.
export function onThisDevice(url) {
  try {
    return ['127.0.0.1', 'localhost', '[::1]'].includes(new URL(url).hostname)
  } catch {
    return false
  }
}
export const hostedModel = (model) => /[:-]cloud$/i.test(model)

export function configuredLlmProvider(env = process.env) {
  const provider = (env.LLM_PROVIDER || '').toLowerCase()
  if (provider === 'gemini') return env.GEMINI_API_KEY ? 'gemini' : (safeModel(env.LITTLEVOICE_MODEL) ? 'ollama' : 'none')
  if (provider === 'grok') return env.XAI_API_KEY ? 'grok' : (safeModel(env.LITTLEVOICE_MODEL) ? 'ollama' : 'none')
  if (provider === 'ollama' || safeModel(env.LITTLEVOICE_MODEL)) return 'ollama'
  return 'none'
}

export function selectLlmProvider(env = process.env, allowCloud = false) {
  const provider = (env.LLM_PROVIDER || '').toLowerCase()
  if (safeModel(env.LITTLEVOICE_MODEL)) return { name: 'ollama', model: safeModel(env.LITTLEVOICE_MODEL), key: '' }
  if (allowCloud && provider === 'gemini' && env.GEMINI_API_KEY && safeModel(env.LLM_MODEL))
    return { name: 'gemini', model: safeModel(env.LLM_MODEL), key: env.GEMINI_API_KEY }
  if (allowCloud && provider === 'grok' && env.XAI_API_KEY && env.LITTLEVOICE_NO_PAID_APIS !== '1')
    return { name: 'grok', model: safeModel(env.LLM_MODEL) || defaultGrokModel, key: env.XAI_API_KEY }
  if (safeModel(env.LITTLEVOICE_MODEL))
    return { name: 'ollama', model: safeModel(env.LITTLEVOICE_MODEL), key: '' }
  return null
}

export async function resolveGeminiModel(env = process.env, options = {}) {
  const configured = safeModel(env.LLM_MODEL)
  if (configured) return configured
  const key = env.GEMINI_API_KEY
  if (!key) return ''
  if (geminiModelCache.key === key && geminiModelCache.model && Date.now() - geminiModelCache.at < 10 * 60_000)
    return geminiModelCache.model
  try {
    const base = (env.GEMINI_API_BASE || 'https://generativelanguage.googleapis.com/v1beta').replace(/\/$/, '')
    const data = await providerJson(`${base}/models?pageSize=100`, {
      method: 'GET',
      headers: { 'x-goog-api-key': key },
    }, { ...options, timeout: 8000, maxBytes: 512 * 1024 })
    const models = Array.isArray(data.models) ? data.models : []
    const supported = models
      .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
      .map((m) => String(m.name || '').replace(/^models\//, ''))
      .filter((name) => safeModel(name))
    const preferred = [
      'gemini-2.0-flash-lite', 'gemini-2.0-flash-lite-001', 'gemini-1.5-flash-8b-latest',
      'gemini-1.5-flash-8b', 'gemini-1.5-flash-latest', 'gemini-1.5-flash',
      'gemini-2.0-flash', 'gemini-2.5-flash',
    ]
    const picked = preferred.find((name) => supported.some((s) => s === name || s.startsWith(name))) ||
      supported.find((name) => /flash/i.test(name) && !/pro|image|audio|tts|embedding|preview/i.test(name)) ||
      supported[0] || ''
    if (picked) geminiModelCache = { key, model: picked, at: Date.now() }
    return picked
  } catch {
    return ''
  }
}

export async function resolveProvider(env = process.env, allowCloud = false, options = {}) {
  const provider = selectLlmProvider(env, allowCloud)
  if (provider) return provider
  if (!allowCloud || (env.LLM_PROVIDER || '').toLowerCase() !== 'gemini' || !env.GEMINI_API_KEY)
    return null
  const model = await resolveGeminiModel(env, options)
  return model ? { name: 'gemini', model, key: env.GEMINI_API_KEY } : null
}

export async function callOllama(config, { model, fetchImpl = globalThis.fetch, env = globalThis.process?.env || {} } = {}) {
  const url = (env.OLLAMA_URL || ollamaEndpoint).replace(/\/$/, '')
  const endpoint = url.endsWith('/api/chat') ? url : url + '/api/chat'
  const limit = Number(env.LLM_TIMEOUT_MS || env.LITTLEVOICE_LLM_TIMEOUT_MS || 30000)
  const timeout = Math.max(1000, limit, config.timeout || 0)
  const response = await fetchImpl(endpoint, {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(timeout),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      stream: false,
      options: { temperature: 0, num_predict: config.maxTokens || 200, ...(config.context && { num_ctx: config.context }) },
      messages: [
        { role: 'system', content: config.system },
        { role: 'user', content: config.user },
      ],
      format: config.format,
    }),
  })
  if (!response.ok) throw new Error('Provider unavailable')
  const payload = await response.json()
  if (typeof payload?.message?.content !== 'string') throw new Error('Invalid provider output')
  return payload.message.content
}

export async function callGemini(config, { model, key, fetchImpl = globalThis.fetch } = {}) {
  return geminiJson({
    model,
    key,
    system: config.system,
    parts: [{ text: config.user }],
    schema: config.format,
    maxTokens: config.maxTokens || 512,
  }, { fetchImpl })
}

export async function callGrok(config, { model, key, fetchImpl = globalThis.fetch } = {}) {
  return grokJson({
    model,
    key,
    system: config.system,
    user: config.user,
    maxTokens: config.maxTokens || 512,
  }, { fetchImpl })
}

export const llmAdapters = Object.freeze({
  ollama: callOllama,
  gemini: callGemini,
  grok: callGrok,
})

export async function callProvider(provider, config, options = {}) {
  const adapter = llmAdapters[provider.name]
  if (!adapter) throw new Error('Unknown provider')
  return adapter(config, { ...options, model: provider.model, key: provider.key })
}

export { providerJson }
