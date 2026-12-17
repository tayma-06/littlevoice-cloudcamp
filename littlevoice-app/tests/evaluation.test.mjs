import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildLearning } from '../src/learning.mjs'
import { generateActivity } from '../server/generate.mjs'
import { prompt } from '../server/prompts.mjs'

const now = Date.parse('2026-12-17T12:00:00Z')
const words = [
  { id: 'water', en: 'Water', bn: 'পানি' },
  { id: 'milk', en: 'Milk', bn: 'দুধ' },
]
const events = [
  { kind: 'choice', tag: 'animals', level: 2, at: now },
  { kind: 'answer', word: 'water', result: 'retry', level: 2, at: now },
]
const learning = buildLearning({ events, words, now })
const withModel = async (t, output) => {
  const previous = process.env.LITTLEVOICE_MODEL
  process.env.LITTLEVOICE_MODEL = 'test'
  t.after(() => {
    if (previous) process.env.LITTLEVOICE_MODEL = previous
    else delete process.env.LITTLEVOICE_MODEL
  })
  const mocked = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ message: { content: JSON.stringify(output) } }),
  )
  return mocked
}

test('generated stories only use approved vocabulary and IDs', async (t) => {
  const output = {
    activity: 'story',
    theme: 'animals',
    skill: 'words',
    level: 'gentle',
    step: 1,
    word: 'water',
    story: { friend: 1, place: 2, mood: 0 },
  }
  const mocked = await withModel(t, output)
  const generated = await generateActivity('story', { learning, words, goal: 3 })
  assert.equal(generated.model, true)
  assert.equal(generated.word, 'water')
  assert.equal(generated.story.friend, 1)
  assert.equal(generated.telemetry.status, 'ok')

  mocked.mock.mockImplementation(async () =>
    Response.json({
      message: {
        content: JSON.stringify({
          ...output,
          word: 'cookie',
          story: { friend: 9, place: -1, mood: 4 },
        }),
      },
    }),
  )
  const bad = await generateActivity('story', { learning, words, goal: 3 })
  assert.equal(bad.model, false)
  assert.equal(bad.telemetry.status, 'invalid')
  assert.ok(['water', 'milk', null].includes(bad.word))
})

test('learning goals and recurring mistakes are visible to every generator prompt', () => {
  for (const task of ['story', 'game', 'routine']) {
    const input = JSON.parse(prompt(task, { learning, words, goal: 7 }).user)
    assert.equal(input.profile.goal, 7)
    assert.equal(input.profile.mistakes[0].word, 'water')
    assert.equal(input.options.words.includes('unapproved-free-text'), false)
  }
})

test('personalized generation differs from the rule-based baseline', async () => {
  const baseline = await generateActivity('game', { learning: buildLearning({ words, now }), words, goal: 2 })
  const personalized = await generateActivity('game', { learning, words, goal: 2 })
  assert.equal(baseline.model, false)
  assert.equal(personalized.model, false)
  assert.equal(baseline.theme, 'games')
  assert.equal(personalized.theme, 'animals')
  assert.notDeepEqual(baseline.story, personalized.story)
})
