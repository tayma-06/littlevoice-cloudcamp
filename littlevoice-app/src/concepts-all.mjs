import { concepts as coreConcepts } from './concepts.mjs'
import { extraConcepts } from './concepts-extra.mjs'

export const wordGroups = [
  ['needs', 'Needs', 'প্রয়োজন'],
  ['feelings', 'Feelings', 'অনুভূতি'],
  ['food', 'Food', 'খাবার'],
  ['people', 'People', 'মানুষ'],
  ['actions', 'Actions', 'কাজ'],
  ['places', 'Places', 'জায়গা'],
  ['things', 'Things', 'জিনিস'],
  ['describe', 'Describe', 'বর্ণনা'],
]
const sheetFor = {
  needs: 'kids',
  feelings: 'kids',
  food: 'pages',
  people: 'pages',
  actions: 'pages',
  places: 'games',
  things: 'games',
  describe: 'games',
}
const perCategory = new Map()
export const allConcepts = [...coreConcepts, ...extraConcepts].map((concept, position) => {
  const index = perCategory.get(concept.category) || 0
  perCategory.set(concept.category, index + 1)
  const sheet = sheetFor[concept.category] || 'kids'
  const columns = 3
  const rows = sheet === 'games' ? 2 : 3
  return {
    ...concept,
    position,
    slot: index,
    sprite: {
      sheet,
      col: index % columns,
      row: Math.floor(index / columns) % rows,
    },
    phraseEn: concept.category === 'food' ? 'I want ' + concept.en.toLowerCase() : concept.en,
    phraseBn: concept.category === 'food' ? 'আমি ' + concept.bn + ' চাই' : concept.bn,
  }
})
