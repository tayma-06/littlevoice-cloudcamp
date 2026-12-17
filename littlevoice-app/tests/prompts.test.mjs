import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildLearning } from '../src/learning.mjs'
import { prompt, promptVersions, supportedTasks } from '../server/prompts.mjs'

const now = Date.parse('2026-12-17T12:00:00Z')
const learning = buildLearning({
  events: [
    { kind: 'choice', tag: 'animals', level: 2, at: now },
    { kind: 'answer', word: 'cat', result: 'retry', level: 2, at: now },
  ],
  words: [{ id: 'cat', en: 'My cat', bn: 'আমার বিড়াল', alias: '', icon: 'heart' }],
  now,
})
const words = [{ id: 'cat', en: 'My cat' }]

test('prompt versions and task coverage are stable', () => {
  assert.deepEqual(supportedTasks(), ['rank', 'plan', 'story', 'game', 'routine'])
  assert.deepEqual(promptVersions, {
    rank: 'littlevoice-rank-v2',
    plan: 'littlevoice-plan-v2',
    story: 'littlevoice-story-v1',
    game: 'littlevoice-game-v1',
    routine: 'littlevoice-routine-v1',
  })
  assert.throws(() => prompt('chat'), /Unknown prompt task/)
})

test('rank prompt uses verified examples and a closed ID set', () => {
  const config = prompt('rank', {
    text: 'wawa',
    candidates: [
      { id: 'water', alias: 'wawa' },
      { id: 'cup', alias: 'kapa' },
      { id: 'milk', alias: '' },
    ],
  })
  const input = JSON.parse(config.user)
  assert.equal(config.version, promptVersions.rank)
  assert.equal(input.text, 'wawa')
  assert.deepEqual(input.examples, [
    { alias: 'wawa', id: 'water' },
    { alias: 'kapa', id: 'cup' },
  ])
  assert.deepEqual(config.format.properties.ids.items.enum, ['water', 'cup', 'milk'])
  assert.equal(config.maxTokens, 120)
})

test('plan prompt injects profile, recurring mistakes, goal and structured options', () => {
  const config = prompt('plan', { learning, words, goal: 6 })
  const input = JSON.parse(config.user)
  assert.equal(config.version, promptVersions.plan)
  assert.equal(input.profile.goal, 6)
  assert.equal(input.profile.interests[0].tag, 'animals')
  assert.equal(input.profile.mistakes[0].word, 'cat')
  assert.deepEqual(input.approvedWords, [{ id: 'cat', en: 'My cat' }])
  assert.deepEqual(config.format.required, ['activities', 'focus', 'story'])
  assert.equal(config.format.properties.focus.enum.includes('words'), true)
  assert.equal(config.format.properties.activities.items.properties.tag.enum.includes('cats'), false)
})

test('story, game and routine prompts are task-specific and grounded', () => {
  for (const [task, activity] of [
    ['story', 'story'],
    ['game', 'play'],
    ['routine', 'adventure'],
  ]) {
    const config = prompt(task, { learning, words, goal: 5 })
    const input = JSON.parse(config.user)
    assert.equal(config.version, promptVersions[task])
    assert.equal(input.profile.goal, 5)
    assert.deepEqual(input.options.words, ['cat'])
    assert.deepEqual(config.format.properties.activity.enum, [activity])
    assert.deepEqual(config.format.properties.word.enum, ['cat', null])
    assert.deepEqual(config.format.required, ['activity', 'theme', 'skill', 'level', 'step', 'word', 'story'])
  }
})
