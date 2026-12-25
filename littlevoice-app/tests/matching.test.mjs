import { test } from 'node:test'
import assert from 'node:assert/strict'
import { baseWords } from '../src/vocabulary.mjs'
import { findMatches } from '../src/match.mjs'
import { interpretation } from '../src/interpret.mjs'
import { rank } from '../server/rank.mjs'

const match = (text) => findMatches(text, baseWords).map((w) => w.id)

test('approved AAC examples, punctuation and Bangla Unicode', () => {
  for (const text of [' I WAN  WAWA! ', 'পানি চাই।', 'পা নি', 'ami pani chai', 'wawa', 'I want waterr']) {
    assert.deepEqual(match(text), ['water'])
  }
  assert.deepEqual(match('ভয়'.normalize('NFD')), ['scared'])
  assert.deepEqual(match('না'), ['no'])
  assert.deepEqual(match('হ্যাঁ'), ['yes'])
})

test('abstain on negation, noise, novel vocabulary, and partial words', () => {
  for (const text of [
    "I don't want water",
    'not happy',
    'পানি চাই না',
    'না না',
    'x',
    '',
    '?!',
    'yes no',
    'i want a cookie',
    'ওষুধ',
    'yo',
  ]) {
    assert.deepEqual(match(text), [])
  }
})

test('multiple approved examples stay separate and exact evidence wins', () => {
  const entry = { id: 'cup', alias: 'wawa', en: 'Where is my cup?', bn: '' }
  const words = [...baseWords, entry]
  assert.deepEqual(
    findMatches('wawa', words).map((w) => w.id),
    ['water', 'cup'],
  )
  assert.deepEqual(findMatches('where is my cup', words), [entry])
  assert.deepEqual(
    findMatches('waterr', [...words, { ...entry, alias: 'waterr' }]).map((w) => w.id),
    ['cup'],
  )
})

test('short ambiguous sounds offer known candidates and require confirmation', () => {
  const options = interpretation('ba', baseWords).candidates.map((c) => c.id)
  assert.ok(options.includes('ball'))
  assert.ok(options.includes('banana'))
  assert.equal(interpretation('ba', baseWords).requires_confirmation, true)
  assert.equal(interpretation('ba', baseWords).requires_clarification, false)
  assert.equal(interpretation('ba', baseWords, 'en', 'playground').candidates[0].id, 'ball')
  assert.equal(interpretation('ba', baseWords, 'en', 'kitchen').candidates[0].id, 'banana')
  assert.deepEqual(match('yo'), [])
})

test('model can reorder IDs only and falls back on bad data or errors', async (t) => {
  const previous = process.env.LITTLEVOICE_MODEL
  process.env.LITTLEVOICE_MODEL = 'test'
  t.after(() => {
    if (previous) process.env.LITTLEVOICE_MODEL = previous
    else delete process.env.LITTLEVOICE_MODEL
  })
  const input = { text: 'wawa', candidates: [{ id: 'water' }, { id: 'cup' }] }
  const original = { ids: ['water', 'cup'], model: false }
  const visible = (result) => ({ ids: result.ids, model: result.model })
  const mocked = t.mock.method(globalThis, 'fetch', async () => {
    throw Error()
  })
  const fallback = await rank(input)
  assert.deepEqual(visible(fallback), original)
  assert.equal(fallback.telemetry.promptVersion, 'littlevoice-rank-v2')
  assert.equal(fallback.telemetry.status, 'error')
  for (const ids of [
    ['water', 'new'],
    ['cup', 'cup'],
    ['cup'],
    ['water', 'cup', 'unknown'],
    ['cup', 'water'],
  ]) {
    mocked.mock.mockImplementation(async () =>
      Response.json({ message: { content: JSON.stringify({ ids }) } }),
    )
    const result = await rank(input)
    assert.deepEqual(visible(result), ids.join() === 'cup,water' ? { ids, model: true } : original)
    assert.equal(result.telemetry.promptVersion, 'littlevoice-rank-v2')
    assert.ok(['ok', 'invalid'].includes(result.telemetry.status))
  }
})
