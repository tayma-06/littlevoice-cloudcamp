import { test } from 'node:test'
import assert from 'node:assert/strict'
import { allConcepts, wordGroups } from '../src/concepts-all.mjs'
import { baseWords } from '../src/vocabulary.mjs'

test('250 reviewed bilingual concepts keep stable positions in eight groups', async () => {
  assert.equal(allConcepts.length, 250)
  assert.ok(baseWords.length >= 250)
  assert.equal(new Set(baseWords.map((w) => w.id)).size, baseWords.length)
  assert.equal(wordGroups.length, 8)
  assert.equal(new Set(allConcepts.map((c) => c.id)).size, 250)
  assert.equal(new Set(allConcepts.map((c) => c.position)).size, 250)
  assert.deepEqual(
    allConcepts.map((c) => c.position),
    allConcepts.map((_, i) => i),
  )
  assert.deepEqual(allConcepts.slice(0, 96).map((c) => c.id), (await import('../src/concepts.mjs')).concepts.map((c) => c.id))
  const categories = new Set(wordGroups.map(([id]) => id))
  for (const concept of allConcepts) {
    assert.ok(categories.has(concept.category), concept.id)
    assert.ok(concept.en.trim().length > 0, concept.id)
    assert.match(concept.bn, /[\u0980-\u09FF]/u, concept.id)
    assert.ok(concept.sprite.col >= 0 && concept.sprite.col < 3, concept.id)
    assert.ok(concept.sprite.row >= 0 && concept.sprite.row < (concept.sprite.sheet === 'games' ? 2 : 3), concept.id)
    assert.ok(['kids', 'pages', 'games'].includes(concept.sprite.sheet), concept.id)
  }
  assert.equal(baseWords.find((w) => w.id === 'water').en, 'I want water')
  assert.equal(baseWords.find((w) => w.id === 'water').bn, 'আমি পানি চাই')
})
