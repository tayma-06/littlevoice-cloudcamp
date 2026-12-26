// Measure the assistant's search on fictional questions. Run it after changing the guide or the embedding model:
//   node tests/rag-eval.mjs
// Without an embedding provider only keyword search is measured. Add --details to list every miss.
import { randomUUID } from 'node:crypto'
import { assistantDocuments, library } from '../server/ask.mjs'
import { care } from '../server/care.mjs'
import { embeddingConfig, embedTexts, similarityFloor } from '../server/embeddings.mjs'
import { validate } from '../server/input.mjs'
import { guide } from '../server/knowledge.mjs'
import { search } from '../server/passages.mjs'
import { seal } from '../server/private.mjs'
import { Households } from '../server/store.mjs'
import {
  documentQuestions,
  guideQuestions,
  recordQuestions,
  sampleChild,
  sampleDocuments,
} from './rag-questions.mjs'

const details = process.argv.includes('--details')
// Build the same library the app searches: the guide, two added documents and one fictional child's records.
const now = Date.UTC(2026, 11, 24, 6)
const homes = new Households(':memory:')
const { id: child, account } = homes.session(null, null, now, true)
homes.setConsent(child, { assistant: true, history: true }, now)
const consent = homes.consent(child)
homes.update(
  child,
  '/profile',
  { name: 'Rumi', goal: 3, mic: false, preferences: sampleChild.preferences },
  now,
)
care(homes.db, child, '/care/goal', sampleChild.goal, now, consent, account)
for (const [role, text] of sampleChild.notes)
  homes.db
    .prepare('INSERT INTO care_notes VALUES(?,?,NULL,?,?,?)')
    .run(randomUUID(), child, role, seal(text), now)
for (const event of sampleChild.events) homes.update(child, '/event', validate('/event', event), now)
for (const { title, text } of sampleDocuments)
  assistantDocuments(homes.db, child, '/ask/add', { title, text }, now, consent)

const known = new Map([...guide, ...sampleDocuments].map(({ id, title }) => [[title].flat()[0], id]))
const passages = library(homes.db, child, consent, now).map(({ title, forms }) => ({
  id: known.get(title[0]) ?? title[0].split(' · ').slice(0, 2).join(' · '),
  forms: forms.map(({ text }) => ({ text })),
}))
homes.close()
const sets = [
  ['Guide, tuning half', guideQuestions.tune],
  ['Guide, checking half', guideQuestions.check],
  ['Added documents', documentQuestions],
  ['Child records', recordQuestions],
]

const vectors = new Map()
let floor = 0
const config = embeddingConfig()
if (config) {
  const forms = passages.flatMap((passage) => passage.forms)
  const embedded = await embedTexts(
    forms.map((form) => form.text),
    'passage',
  )
  forms.forEach((form, i) => (form.vector = embedded.vectors[i]))
  const questions = sets.flatMap(([, rows]) => rows.map(([question]) => question))
  const asked = await embedTexts(questions, 'query')
  questions.forEach((question, i) => vectors.set(question, asked.vectors[i]))
  floor = similarityFloor(embedded.model)
  console.log(`Embedding model: ${embedded.model}. A passage counts as related from similarity ${floor}.\n`)
} else console.log('No embedding model is configured, so only keyword search is measured.\n')

const only = (field) =>
  passages.map(({ id, forms }) => ({ id, forms: forms.map((form) => ({ text: '', [field]: form[field] })) }))
const [wordsOnly, meaningOnly] = [only('text'), only('vector')]
const ignore = 'Rumi রুমি'
const options = (question) => ({ vector: vectors.get(question), minSimilarity: floor, ignore })
const modes = [
  ['Keywords', (question) => search(question, wordsOnly, { ignore })],
  ...(config
    ? [
        ['Meaning', (question) => search(question, meaningOnly, options(question))],
        ['Both', (question) => search(question, passages, options(question))],
      ]
    : []),
]
const percent = (n, of) => (of ? Math.round((100 * n) / of) + '%' : '-')
const rows = []
for (const [name, questions] of sets) {
  for (const [mode, run] of modes) {
    const score = { answerable: 0, first: 0, found: 0, reciprocal: 0, unrelated: 0, declined: 0 }
    for (const [question, expected] of questions) {
      const ids = run(question).map((result) => result.passage.id)
      if (!expected.length) {
        score.unrelated++
        if (!ids.length) score.declined++
        else if (details) console.log(`[${mode}] should find nothing: ${question} -> ${ids.join(', ')}`)
        continue
      }
      const place = ids.findIndex((id) => expected.includes(id)) + 1
      score.answerable++
      if (place) score.found++
      if (place === 1) score.first++
      if (place) score.reciprocal += 1 / place
      if (place !== 1 && details)
        console.log(`[${mode}] ${question} -> ${ids.join(', ') || 'nothing'} (wanted ${expected[0]})`)
    }
    rows.push({
      Questions: name,
      Search: mode,
      'Right source first': percent(score.first, score.answerable),
      'Right source in top 5': percent(score.found, score.answerable),
      MRR: (score.reciprocal / score.answerable).toFixed(2),
      'Unrelated declined': percent(score.declined, score.unrelated),
    })
  }
}
console.table(rows)
