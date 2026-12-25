import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { test } from 'node:test'
import { bestThing, sentenceFor, things } from '../src/objectContent.mjs'

test('the camera never names people, unsupported items or weak guesses', () => {
  assert.equal(Object.hasOwn(things, 'person'), false)
  assert.equal(bestThing([]), null)
  assert.equal(bestThing([{ class: 'person', score: 0.99 }]), null)
  assert.equal(
    bestThing([
      { class: 'knife', score: 0.99 },
      { class: 'constructor', score: 1 },
    ]),
    null,
  )
  assert.equal(bestThing([{ class: 'banana', score: 0.4 }]), null)
  assert.equal(
    bestThing([
      { class: 'person', score: 0.99 },
      { class: 'cup', score: 0.6 },
      { class: 'banana', score: 0.8 },
    ]),
    'banana',
  )
  assert.deepEqual(sentenceFor(things.apple), ['I want an apple', 'আমি আপেল চাই'])
  assert.deepEqual(sentenceFor(things.cat), ['I see a cat', 'আমি বিড়াল দেখছি'])
})

test('every model weight file is bundled with the app', () => {
  const dir = new URL('../public/vision/', import.meta.url)
  const { weightsManifest } = JSON.parse(readFileSync(new URL('model.json', dir)))
  for (const path of weightsManifest.flatMap((m) => m.paths)) {
    assert.match(path, /^weights-\d\.bin$/)
    assert.ok(statSync(new URL(path, dir)).size > 1_000_000)
  }
})
