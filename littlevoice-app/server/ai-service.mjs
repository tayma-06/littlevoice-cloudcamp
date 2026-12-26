import { providerJson } from './provider-http.mjs'

const safe = (v) => typeof v === 'string' ? v.trim() : ''

export function aiServiceBase(env = process.env) {
  const base = safe(env.LITTLEVOICE_AI_URL) || `http://127.0.0.1:${safe(env.LITTLEVOICE_AI_PORT) || '4310'}`
  return base.replace(/\/$/, '')
}

export async function aiHealth(options = {}) {
  const env = options.env || process.env
  try {
    const data = await providerJson(aiServiceBase(env) + '/health', { method: 'GET' }, { ...options, timeout: 2500, maxBytes: 65536 })
    return { ok: true, ...data }
  } catch (error) {
    return { ok: false, error: error?.name === 'TimeoutError' ? 'timeout' : 'unavailable' }
  }
}

export async function aiTranscribe({ audio, mimeType, language }, options = {}) {
  const env = options.env || process.env
  return providerJson(aiServiceBase(env) + '/transcribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ audio, mimeType, language, model: safe(env.STT_MODEL) || 'small' }),
  }, { ...options, timeout: options.timeout ?? 45000, maxBytes: 1024 * 1024 })
}

export async function aiSynthesize({ text, language, rate = 0.9 }, options = {}) {
  const env = options.env || process.env
  return providerJson(aiServiceBase(env) + '/synthesize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language, rate,
      voice: language === 'bn' ? safe(env.TTS_VOICE_BN) : safe(env.TTS_VOICE_EN) }),
  }, { ...options, timeout: options.timeout ?? 20000, maxBytes: 6 * 1024 * 1024 })
}

export async function aiEmbed(texts, options = {}) {
  const env = options.env || process.env
  return providerJson(aiServiceBase(env) + '/embed', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texts, model: safe(env.EMBEDDING_MODEL) || 'paraphrase-multilingual-MiniLM-L12-v2' }),
  }, { ...options, timeout: options.timeout ?? 30000, maxBytes: 8 * 1024 * 1024 })
}
