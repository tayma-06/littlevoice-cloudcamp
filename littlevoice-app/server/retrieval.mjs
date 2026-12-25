import { aiEmbed } from './ai-service.mjs'

function normalize(text) {
  return String(text || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}\s]+/gu, ' ').trim()
}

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
  const items = words.map((w) => ({ id: w.id, text: [w.en, w.bn, w.alias, ...(w.title || []), context].filter(Boolean).join(' | ') }))
  try {
    const result = await aiEmbed([query, ...items.map(i => i.text)], { ...options, env })
    const vectors = Array.isArray(result.vectors) ? result.vectors : []
    const q = vectors[0]
    if (!q) return { status: 'error', ids: [] }
    const scored = items.map((item, i) => ({ id: item.id, score: cosine(q, vectors[i + 1] || []) }))
      .filter(s => Number.isFinite(s.score))
      .sort((a, b) => b.score - a.score)
    const top = scored.filter(s => s.score >= 0.35).slice(0, 5)
    return { status: top.length ? 'ok' : 'low_confidence', ids: top.map(s => s.id), scores: Object.fromEntries(scored.slice(0, 8).map(s => [s.id, Number(s.score.toFixed(4))])) }
  } catch (error) {
    return { status: 'error', ids: [], error: error?.name === 'TimeoutError' ? 'timeout' : 'unavailable' }
  }
}
