import { aiEmbed, aiServiceBase } from './ai-service.mjs'
import { providerJson } from './provider-http.mjs'
import { hostedModel, ollamaBase, onThisDevice } from './providers.mjs'

// The Python service accepts at most 1,000 characters per text. Small batches keep slow computers within the deadline.
const batchSize = 32
const maxText = 1000

// Similarity a passage needs before it counts as related. Every model family uses its own part of the scale.
// These are starting points. Check them with `node tests/rag-eval.mjs` after changing the model.
const floors = [
  [/e5/i, 0.82],
  [/bge/i, 0.5],
  [/minilm/i, 0.45],
]

/**
 * The assistant embeds a child's records, so this model must run on this device. Returns null when it does not.
 * RAG_EMBEDDING_PROVIDER lets the assistant use a different model from the board's semantic matching.
 */
export function embeddingConfig(env = process.env) {
  const name = (env.RAG_EMBEDDING_PROVIDER || env.EMBEDDING_PROVIDER || '').trim().toLowerCase()
  const ollama = name === 'ollama'
  if (!ollama && name !== 'sentence-transformers') return null
  const url = ollama ? ollamaBase(env) : aiServiceBase(env)
  const model = ollama ? env.RAG_EMBEDDING_MODEL?.trim() || 'bge-m3' : ''
  return onThisDevice(url) && !hostedModel(model) ? { name, url, model } : null
}

export function similarityFloor(model, env = process.env) {
  const chosen = Number(env.RAG_MIN_SIMILARITY)
  if (env.RAG_MIN_SIMILARITY && chosen > 0 && chosen < 1) return chosen
  return floors.find(([pattern]) => pattern.test(model))?.[1] ?? 0.45
}

function unit(vector) {
  const values = Float32Array.from(vector)
  const length = Math.hypot(...values)
  if (!length || !Number.isFinite(length)) throw new Error('Invalid embedding')
  return values.map((value) => value / length)
}

async function ollamaEmbed({ url, model }, input, options) {
  const data = await providerJson(
    url + '/api/embed',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, input, truncate: true }),
    },
    { ...options, timeout: 60_000, maxBytes: 8 * 1024 * 1024 },
  )
  return { model, vectors: data.embeddings }
}

/** Embed texts as a `query` or as a `passage`. Returns unit vectors and the name of the model that made them. */
export async function embedTexts(texts, kind, { env = process.env, fetchImpl } = {}) {
  const config = embeddingConfig(env)
  if (!config) throw new Error('Embeddings are not configured')
  const options = { env, ...(fetchImpl && { fetchImpl }) }
  const vectors = []
  let model = config.model || env.EMBEDDING_MODEL || ''
  for (let start = 0; start < texts.length; start += batchSize) {
    // The E5 family was trained with these prefixes.
    const prefix = /e5/i.test(model) ? kind + ': ' : ''
    const batch = texts.slice(start, start + batchSize).map((text) => (prefix + text).slice(0, maxText))
    const result = await (config.name === 'ollama'
      ? ollamaEmbed(config, batch, options)
      : aiEmbed(batch, { ...options, timeout: 60_000 }))
    if (!Array.isArray(result.vectors) || result.vectors.length !== batch.length)
      throw new Error('Invalid embedding count')
    model = result.model || model
    for (const vector of result.vectors) {
      if (!Array.isArray(vector) || !vector.length || !vector.every(Number.isFinite))
        throw new Error('Invalid embedding')
      vectors.push(unit(vector))
      if (vectors.at(-1).length !== vectors[0].length) throw new Error('Invalid embedding size')
    }
  }
  return { model, vectors }
}
