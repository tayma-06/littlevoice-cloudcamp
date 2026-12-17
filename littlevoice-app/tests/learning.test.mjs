import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  applyGenerated,
  buildLearning,
  contentOptions,
  emptyOverrides,
  normalizeOverrides,
  themeForWord,
  version,
} from '../src/learning.mjs'
import { personalize, promptVersion } from '../server/personalize.mjs'

const now = Date.parse('2026-12-17T12:00:00Z')
const event = (kind, extra = {}, at = now) => ({ kind, at, ...extra })

test('an empty profile is deterministic and clearly marked as rule based', () => {
  const first = buildLearning({ now })
  const second = buildLearning({ now: now + 100_000 })
  assert.equal(first.version, version)
  assert.equal(first.updatedAt, 0)
  assert.deepEqual(first.interests, [])
  assert.equal(first.difficulty, 'gentle')
  assert.equal(first.model, false)
  assert.deepEqual(first.overrides, emptyOverrides())
  assert.deepEqual(first, second)
})

test('repeated recent choices outweigh older ones and shape story and recommendations', () => {
  const old = now - 40 * 86_400_000
  const events = [
    event('choice', { tag: 'nature', level: 0 }, old),
    event('choice', { tag: 'animals', level: 2 }, now - 2 * 86_400_000),
    event('choice', { tag: 'animals', level: 2 }, now - 86_400_000),
    event('story', {}, now - 3_600_000),
  ]
  const profile = buildLearning({ events, now })
  const animals = profile.interests.find((item) => item.tag === 'animals')
  const nature = profile.interests.find((item) => item.tag === 'nature')
  assert.ok(animals.score > nature.score)
  assert.equal(animals.evidence, 2)
  assert.equal(nature.trend, 'quiet')
  assert.equal(profile.story.friend, 2)
  assert.equal(profile.story.place, 0)
  assert.ok(profile.plan.some((line) => line[0].includes('animal')))
  assert.ok(profile.recommendations.some((item) => item.activity === 'story'))
})

test('word use, game answers and messages become skill observations', () => {
  const events = [
    event('talk', { word: ['water', 'milk'] }, now - 6 * 86_400_000),
    event('confirmed', { word: 'book' }, now - 5 * 86_400_000),
    event('answer', { word: 'happy', result: 'correct', level: 2 }, now - 4 * 86_400_000),
    event('answer', { word: 'water', result: 'retry', level: 2 }, now - 3 * 86_400_000),
    event('adventure', {}, now - 2 * 86_400_000),
  ]
  const profile = buildLearning({ events, now })
  const words = profile.skills.find((item) => item.id === 'words')
  const actions = profile.skills.find((item) => item.id === 'actions')
  const phrases = profile.skills.find((item) => item.id === 'phrases')
  assert.equal(words.evidence, 4)
  assert.equal(phrases.evidence, 1)
  assert.equal(actions.evidence, 3)
  assert.equal(actions.accuracy, 50)
  assert.equal(profile.difficulty, 'gentle')
  assert.equal(profile.updatedAt, now - 2 * 86_400_000)
})

test('retries become recurring practice without storing free text', () => {
  const words = [
    { id: 'water', en: 'Water', bn: 'পানি' },
    { id: 'milk', en: 'Milk', bn: 'দুধ' },
  ]
  const events = [
    event('answer', { word: 'water', result: 'retry', level: 2 }, now - 86_400_000),
    event('answer', { word: 'water', result: 'retry', level: 2 }, now - 86_400_000),
    event('answer', { word: 'milk', result: 'retry', level: 2 }, now - 3_600_000),
  ]
  const profile = buildLearning({ events, words, now })
  assert.deepEqual(profile.mistakes, [
    { word: 'water', label: 'Water', tag: 'needs', count: 2, lastAt: now - 86_400_000 },
    { word: 'milk', label: 'Milk', tag: 'needs', count: 1, lastAt: now - 3_600_000 },
  ])
  assert.equal(JSON.stringify(profile).includes('free text'), false)
})

test('caregiver choices override inferred interests and challenge level', () => {
  const events = [
    event('choice', { tag: 'games', level: 1 }),
    event('choice', { tag: 'games', level: 1 }),
    event('answer', { word: 'play', result: 'correct', level: 1 }),
    event('answer', { word: 'play', result: 'correct', level: 1 }),
    event('answer', { word: 'play', result: 'correct', level: 1 }),
    event('answer', { word: 'play', result: 'correct', level: 1 }),
  ]
  const plain = buildLearning({ events, now })
  assert.equal(plain.difficulty, 'stretch')
  const overrides = normalizeOverrides({ interests: { games: 'hidden' }, difficulty: 'gentle' })
  const profile = buildLearning({ events, overrides, now })
  assert.equal(profile.difficulty, 'gentle')
  assert.equal(profile.interests[0].score, 0)
  assert.equal(profile.recommendations.some((item) => item.tag === 'games'), false)
  assert.deepEqual(
    normalizeOverrides({ interests: { games: 'sometimes', cats: 'favorite' }, difficulty: 'hard' }),
    emptyOverrides(),
  )
})

test('approved words and icons reveal themes without storing new free text', () => {
  assert.equal(themeForWord('water'), 'needs')
  assert.equal(themeForWord('book'), 'stories')
  const custom = [{ id: 'pet', en: 'My cat', bn: 'আমার বিড়াল', alias: '', icon: 'heart', category: 'mine' }]
  assert.equal(themeForWord('pet', custom), 'animals')
  assert.equal(themeForWord('unknown', custom), null)
})

test('generated plans are accepted only when every ID is from the structured options', () => {
  const learning = buildLearning({ events: [event('choice', { tag: 'animals', level: 1 })], now })
  const options = contentOptions()
  assert.equal(options.themes.includes('cats'), false)
  const valid = applyGenerated(learning, {
    activities: [
      { activity: 'story', tag: 'animals' },
      { activity: 'play', tag: 'feelings' },
      { activity: 'adventure', tag: 'routines' },
    ],
    focus: 'actions',
    story: { friend: 1, place: 2, mood: 0 },
  })
  assert.equal(valid.model, true)
  assert.equal(valid.story.friend, 1)
  assert.equal(valid.plan.length, 3)
  assert.deepEqual(valid.recommendations.map((item) => item.activity), ['story', 'play', 'adventure'])
  for (const bad of [
    { activities: [{ activity: 'chat', tag: 'animals' }] },
    { activities: [{ activity: 'story', tag: 'cats' }] },
    { activities: [{ activity: 'story', tag: 'animals' }, { activity: 'story', tag: 'nature' }] },
  ])
    assert.equal(applyGenerated(learning, bad), null)
  const outOfRange = applyGenerated(learning, {
    activities: [{ activity: 'story', tag: 'animals' }],
    focus: 'words',
    story: { friend: 9, place: -1, mood: 0 },
  })
  assert.deepEqual([outOfRange.story.friend, outOfRange.story.place], [learning.story.friend, 0])
})

test('the AI generator falls back unless a local model returns a verified plan', async (t) => {
  const learning = buildLearning({ events: [event('choice', { tag: 'animals', level: 1 })], now })
  const fallback = await personalize(learning)
  assert.equal(fallback.model, false)
  assert.equal(fallback.promptVersion, promptVersion)
  assert.deepEqual(fallback.plan, learning.plan)

  const previous = process.env.LITTLEVOICE_MODEL
  process.env.LITTLEVOICE_MODEL = 'test'
  t.after(() => {
    if (previous) process.env.LITTLEVOICE_MODEL = previous
    else delete process.env.LITTLEVOICE_MODEL
  })
  const mocked = t.mock.method(globalThis, 'fetch', async () => {
    throw Error('offline')
  })
  assert.equal((await personalize(learning)).model, false)
  const output = {
    activities: [{ activity: 'story', tag: 'animals' }],
    focus: 'actions',
    story: { friend: 2, place: 1, mood: 0 },
  }
  mocked.mock.mockImplementation(async () => Response.json({ message: { content: JSON.stringify(output) } }))
  const generated = await personalize(learning)
  assert.equal(generated.model, true)
  assert.equal(generated.story.friend, 2)
  assert.deepEqual(generated.recommendations.map((item) => item.tag), ['animals'])
  mocked.mock.mockImplementation(async () =>
    Response.json({ message: { content: JSON.stringify({ ...output, activities: [{ activity: 'x', tag: 'y' }] }) } }),
  )
  assert.equal((await personalize(learning)).model, false)
})
