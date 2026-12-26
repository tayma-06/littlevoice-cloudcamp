import { aiEmbed } from './ai-service.mjs'

const _cache = new Map()
const CACHE_MAX = 200

function normalize(text) {
  return String(text || '').normalize('NFC').toLowerCase().replace(/['’]/gu, '').replace(/[^\p{L}\p{M}\p{N}\s]+/gu, ' ').trim()
}

// Embeddings place "I want water" and "I don't want water" close together. A suggestion must agree with what was
// typed about saying no, so that the app never offers the opposite of what a child means.
const negative = new Set(('no not never none nothing dont doesnt didnt cant cannot wont isnt arent without na nai nei ' +
  'না নাই নেই নয় নই নি চাইনা চাইনে খাবনা যাবনা পারিনা').normalize('NFC').split(' '))
export const refuses = (text) => normalize(text).split(/\s+/).some((word) => negative.has(word))

function cosine(a, b) {
  let dot = 0
  let aa = 0
  let bb = 0
  const n = Math.min(a.length, b.length)
  for (let i = 0; i < n; i++) { dot += a[i] * b[i]; aa += a[i] * a[i]; bb += b[i] * b[i] }
  return aa && bb ? dot / (Math.sqrt(aa) * Math.sqrt(bb)) : 0
}

export async function semanticRanks(text, words, context = 'none', options = {}) {
  const env = options.env || process.env
  if ((env.EMBEDDING_PROVIDER || '').toLowerCase() !== 'sentence-transformers') return { status: 'disabled', ids: [] }
  const query = normalize(text)
  if (!query) return { status: 'empty', ids: [] }
  const refusal = refuses(text)
  const items = words.filter((w) => refusal === [w.en, w.bn].some(refuses)).map((w) => ({ id: w.id, text: [w.en, w.bn, w.alias, ...(w.title || []), context].filter(Boolean).join(' | ') }))
  const key = query + '\u0000' + context + '\u0000' + items.map(i => i.id).join(',')
  const hit = _cache.get(key)
  if (hit) return hit
  try {
    const texts = [query, ...items.map(i => i.text)]
    const vectors = []
    let dimensions
    for (let offset = 0; offset < texts.length; offset += 256) {
      const batch = texts.slice(offset, offset + 256)
      const result = await (options.embed || aiEmbed)(batch, { ...options, env })
      if (!Array.isArray(result.vectors) || result.vectors.length !== batch.length) throw new Error('Invalid embedding count')
      dimensions ??= result.vectors[0]?.length
      if (!dimensions || result.vectors.some(v => !Array.isArray(v) || v.length !== dimensions || v.some(n => !Number.isFinite(n)))) throw new Error('Invalid embedding dimensions')
      vectors.push(...result.vectors)
    }
    const q = vectors[0]
    if (!q) return { status: 'error', ids: [] }
    const scored = items.map((item, i) => ({ id: item.id, score: cosine(q, vectors[i + 1] || []) }))
      .filter(s => Number.isFinite(s.score))
      .sort((a, b) => b.score - a.score)
    const top = scored.filter(s => s.score >= 0.35).slice(0, 5)
    const out = { status: top.length ? 'ok' : 'low_confidence', ids: top.map(s => s.id), scores: Object.fromEntries(scored.slice(0, 8).map(s => [s.id, Number(s.score.toFixed(4))])) }
    _cache.set(key, out)
    while (_cache.size > CACHE_MAX) _cache.delete(_cache.keys().next().value)
    return out
  } catch (error) {
    return { status: 'error', ids: [], error: error?.name === 'TimeoutError' ? 'timeout' : 'unavailable' }
  }
}
