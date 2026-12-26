import { findMatches } from './match.mjs'

export const contexts = ['none', 'kitchen', 'playground', 'family', 'school']
const contextWords = {
  kitchen: ['food', 'mango', 'banana', 'water', 'milk', 'rice', 'bread'],
  playground: ['ball', 'play', 'park', 'run', 'toy'],
  family: ['mum', 'dad', 'mother', 'father', 'family', 'sister', 'brother'],
  school: ['school', 'book', 'teacher', 'pencil'],
}

// Retrieval uses only the supplied profile's approved vocabulary. Context can
// reorder exact/fuzzy matches; it cannot introduce an unsupported meaning.
export function retrieve(text, words, context = 'none') {
  const matches = findMatches(text, words)
  const hints = contextWords[context] || []
  const relevance = (word) => hints.some((hint) =>
    (word.id + ' ' + word.en).toLowerCase().split(/[^a-z]+/).includes(hint))
  return [...matches].sort((a, b) => Number(relevance(b)) - Number(relevance(a)))
}

export function interpretation(text, words, language = 'en', context = 'none', orderedIds, candidateIds) {
  const found = Array.isArray(candidateIds)
    ? [...new Set(candidateIds)].map(id => words.find(w => w.id === id)).filter(Boolean)
    : retrieve(text, words, context)
  const validOrder = Array.isArray(orderedIds) && orderedIds.length === found.length &&
    new Set(orderedIds).size === found.length && orderedIds.every(id => found.some(w => w.id === id))
  const ordered = validOrder ? orderedIds.map(id => found.find(w => w.id === id)) : found
  return {
    input: text, language, context,
    status: found.length ? 'needs_confirmation' : 'needs_clarification',
    candidates: ordered.slice(0, 3).map(word => ({
      id: word.id, concept_id: word.id, display_en: word.en, display_bn: word.bn,
      evidence: [word.category ? 'board_vocabulary' : 'approved_example',
        ...(context !== 'none' ? ['chosen_context'] : [])],
    })),
    requires_confirmation: true,
    requires_clarification: found.length === 0,
    model: Boolean(validOrder),
  }
}
