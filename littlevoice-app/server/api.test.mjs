import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { buildLearning } from '../src/learning.mjs'
import { createApp } from './index.mjs'

async function fixture(t, options = {}) {
  let time = Date.now()
  const app = createApp({ databasePath: ':memory:', now: () => time, ...options })
  app.listen(0, '127.0.0.1')
  await once(app, 'listening')
  t.after(() => new Promise((resolve) => app.close(resolve)))
  const origin = `http://127.0.0.1:${app.address().port}`

  function client(cookies = {}) {
    const jar = { ...cookies }
    async function request(path, data, expected = 200, headers = {}) {
      const cookie = Object.entries(jar)
        .map(([key, value]) => key + '=' + value)
        .join('; ')
      const res = await fetch(origin + '/api' + path, {
        method: data === undefined ? 'GET' : 'POST',
        headers: { 'Content-Type': 'application/json', cookie, origin, ...headers },
        body: JSON.stringify(data),
      })
      assert.equal(res.status, expected, path + ' returned HTTP ' + res.status)
      assert.equal(res.headers.get('cache-control'), 'no-store')
      for (const value of res.headers.getSetCookie()) {
        assert.match(value, /HttpOnly; SameSite=Strict/)
        const [name, token] = value.split(';')[0].split('=')
        if (token) jar[name] = token
        else delete jar[name]
      }
      const result = await res.json()
      if (expected !== 200) assert.deepEqual(Object.keys(result), ['error'])
      return result
    }
    return Object.assign(request, { jar })
  }
  return {
    client,
    origin,
    advance: (ms) => {
      time += ms
    },
  }
}

async function allowHistory(client) {
  const state=await client('/unlock',pin)
  await client('/consent',{...state.consent, history:true})
}
// Check the original household fields independently of generated child IDs and consent versions.
function checkHousehold(state,expected) {
  assert.deepEqual(Object.fromEntries(Object.keys(blank).map(k=>[k,state[k]])),expected)
}
const pin = { pin: '0851' }
const profile = { name: 'মিতা', mic: true, goal: 7 }
const sample = { en: 'I want water', bn: 'আমি পানি চাই', attempt: 'wan wa' }
const word = { en: 'Play outside', bn: 'বাইরে খেলব', alias: 'pay out', icon: 'sun' }
const blank = {
  name: 'Rumi',
  goal: 3,
  mic: false,
  pinSet: false,
  unlocked: false,
  words: [],
  events: [],
  learning: buildLearning(),
  reviews: [],
  pending: 0,
}

test('only a household cookie and its own valid caregiver session allow private changes', async (t) => {
  const { client, advance } = await fixture(t)
  const a = client()
  await a('/event', { kind: 'talk' }, 401)
  checkHousehold(await a('/state'), blank)
  await a('/profile', profile, 403)
  await a('/word', word, 403)
  await a('/word/delete', { id: 'foo' }, 403)
  await a('/review/resolve', { id: 'foo', approve: false }, 403)
  await a('/reset', {}, 403)
  const child = client(a.jar)
  checkHousehold(await a('/unlock', pin), { ...blank, pinSet: true, unlocked: true })
  checkHousehold(await a('/profile', profile), { ...blank, ...profile, pinSet: true, unlocked: true })
  await child('/profile', profile, 403)
  const other = client()
  await other('/state')
  const mixed = client({ ...other.jar, lv_access: a.jar.lv_access })
  await mixed('/profile', profile, 403)
  checkHousehold(await other('/state'), blank)
  const previous = client(a.jar)
  assert.equal((await a('/lock', {})).unlocked, false)
  await previous('/reset', {}, 403)
  await a('/unlock', pin)
  advance(15 * 60_000)
  await a('/profile', profile, 403)
  assert.equal((await a('/state')).unlocked, false)
})

test('PIN failures survive new requests, throttle and recover without resetting the PIN', async (t) => {
  const { client, advance } = await fixture(t)
  const a = client()
  await a('/state')
  for (const bad of ['000', '123456789', 6543, '123a']) await a('/unlock', { pin: bad }, 400)
  await a('/unlock', pin)
  await a('/lock', {})
  for (let i = 0; i < 4; i++) await a('/unlock', { pin: '0000' }, 401)
  await a('/unlock', { pin: '0000' }, 429)
  await a('/unlock', pin, 429)
  advance(60_001)
  assert.equal((await a('/unlock', pin)).unlocked, true)
})

test('only explicit caregiver approval adds an example, scoped to its owner', async (t) => {
  const { client } = await fixture(t)
  const a = client()
  const b = client()
  await a('/state')
  await b('/state')
  const request = await a('/review', sample)
  checkHousehold(request, { ...blank, pending: 1 })
  await a('/review', { ...sample, attempt: '  WAN    wa ' }, 409)
  const {
    reviews: [review],
  } = await a('/unlock', pin)
  assert.deepEqual(review, { ...sample, id: review.id, at: review.at })
  await b('/unlock', pin)
  await b('/review/resolve', { id: review.id, approve: true }, 404)
  const resolve = { id: review.id, approve: true, en: 'Water please', bn: 'পানি চাই', icon: 'cup' }
  const state = await a('/review/resolve', resolve)
  assert.equal(state.pending, 0)
  assert.deepEqual(state.reviews, [])
  const id = state.words[0].id
  assert.deepEqual(state.words, [{ id, en: resolve.en, bn: resolve.bn, alias: sample.attempt, icon: 'cup' }])
  await allowHistory(a)
  await allowHistory(b)
  await a('/event', { kind: 'talk', word: id })
  await b('/event', { kind: 'talk', word: id }, 400)
  await a('/review/resolve', resolve, 404)
  await b('/word/delete', { id }, 404)
  assert.deepEqual((await b('/state')).words, [])
  assert.deepEqual((await a('/lock', {})).words, state.words)
  await a('/unlock', pin)
  assert.deepEqual((await a('/word/delete', { id })).words, [])
  await a('/event', { kind: 'talk', word: id }, 400)
  const second = await a('/review', sample)
  const dismissed = await a('/review/resolve', { id: second.reviews[0].id, approve: false })
  assert.equal(dismissed.pending, 0)
  assert.deepEqual(dismissed.words, [])
})

test('editing a tile keeps its ID, photo and favorite, and drops a recording of the old wording', async (t) => {
  const { client } = await fixture(t)
  const a = client()
  const b = client()
  for (const c of [a, b]) {
    await c('/state')
    await c('/unlock', pin)
  }
  const { consent } = await a('/state')
  await a('/consent', { ...consent, record: true, saveAudio: true })
  const photo = 'data:image/jpeg;base64,/9j/AAAA'
  const audio = Buffer.alloc(3200).toString('base64')
  const {
    words: [{ id }],
  } = await a('/word', { ...word, photo, audio })
  await a('/word', { ...word, en: 'Read', alias: 'ree' })
  await a('/favorite', { id })
  const { en, bn, alias } = word
  let state = await a('/word/update', { id, en, bn, alias: 'pay owt', icon: 'toy' })
  assert.deepEqual(state.words[0], { id, en, bn, alias: 'pay owt', icon: 'toy', photo, audio })
  state = await a('/word/update', { id, en: 'Go outside', bn, alias, icon: 'sun', language: 'bn' })
  assert.deepEqual(state.words[0], { id, en: 'Go outside', bn, alias, icon: 'sun', photo, language: 'bn' })
  assert.deepEqual(state.favorites, [id])
  await a('/word/update', { id, en: 'READ', bn, alias: 'ree', icon: 'sun' }, 409)
  await a('/word/update', { id, en: ' ', bn, alias, icon: 'sun' }, 400)
  await b('/word/update', { id, en, bn, alias, icon: 'sun' }, 404)
  await a('/lock', {})
  await a('/word/update', { id, en, bn, alias, icon: 'sun' }, 403)
  assert.equal((await a('/state')).words[0].en, 'Go outside')
})

test('duplicate approval rolls back without losing the pending review', async (t) => {
  const { client } = await fixture(t)
  const a = client()
  await a('/state')
  await a('/unlock', pin)
  await a('/word', word)
  await a('/word', { ...word, alias: 'PAY   OUT' }, 409)
  const {
    reviews: [review],
  } = await a('/review', { attempt: word.alias, en: word.en, bn: word.bn })
  await a('/review/resolve', { id: review.id, approve: true }, 409)
  const state = await a('/state')
  assert.deepEqual(state.reviews, [review])
  assert.equal(state.words.length, 1)
})

test('event data is bounded, server timestamped, retained for 90 days and separate from pending reviews', async (t) => {
  const { client, advance } = await fixture(t)
  const a = client()
  await a('/state')
  await allowHistory(a)
  await a('/lock',{})
  await a('/event', { kind: 'talk', word: 'raw sentence here' }, 400)
  await a('/event', { kind: 'talk', word: 'unrecognized' }, 400)
  await a('/event', { kind: 'talk', word: ['water', 'unrecognized'] }, 400)
  await a('/event', { kind: 'talk', word: Array(7).fill('water') }, 400)
  await a('/event', { kind: 'talk', at: Date.now() }, 400)
  await a('/event', { kind: 'confirmed', attempt: 'test' }, 400)
  await a('/event', { kind: 'pause' }, 400)
  await a('/event', { kind: 'talk', word: 'water' })
  const state = await a('/event', { kind: 'confirmed' })
  assert.deepEqual(
    state.events.map((event) => event.kind),
    ['talk', 'confirmed'],
  )
  assert.equal(state.events[0].word, 'water')
  assert.equal(typeof state.events[0].at, 'number')
  assert.deepEqual(Object.keys(state.events[1]).sort(), ['at', 'kind'])
  await a('/review', sample)
  advance(31 * 86_400_000)
  const later = await a('/state')
  assert.equal(later.pending, 0)
  assert.equal(later.events.length, 2)
  advance(60 * 86_400_000)
  checkHousehold(await a('/state'), {...blank,pinSet:true})
})

test('reset deletes one household and rejects its former cookies', async (t) => {
  const { client } = await fixture(t)
  const a = client()
  const b = client()
  await a('/state')
  await b('/state')
  await a('/unlock', pin)
  await a('/profile', profile)
  await allowHistory(a)
  await allowHistory(b)
  await a('/event', { kind: 'story' })
  await a('/review', sample)
  await a('/word', word)
  await b('/event', { kind: 'play' })
  const old = client(a.jar)
  checkHousehold(await a('/reset', {}), blank)
  assert.notEqual(old.jar.lv_home, a.jar.lv_home)
  await old('/profile', profile, 401)
  checkHousehold(await old('/state'), blank)
  assert.equal((await b('/state')).events.length, 1)
})

test('ranking validates the shortlist, has no state side effects and never accepts audio', async (t) => {
  const seen = []
  const { client } = await fixture(t, {
    ranker: async (data) => {
      seen.push(data)
      return { ids: data.candidates.map((item) => item.id), model: false }
    },
  })
  const a = client()
  const candidate = { id: 'water', en: sample.en, bn: sample.bn, alias: 'i wan wawa' }
  const data = { text: 'wawa', candidates: [candidate] }
  await a('/rank', data, 401)
  await a('/state')
  await a('/rank', { ...data, text: ' ' }, 400)
  await a('/rank', { ...data, candidates: [] }, 400)
  await a('/rank', { ...data, candidates: [candidate, candidate] }, 400)
  await a('/rank', { ...data, candidates: Array(6).fill(candidate) }, 400)
  await a('/rank', { ...data, audio: 'recording' }, 400)
  await a('/rank', { ...data, text: 'x'.repeat(101) }, 400)
  await a('/rank', { ...data, text: 'I do not want water' }, 400)
  await a('/rank', { ...data, candidates: [{ ...candidate, en: 'Different words' }] }, 400)
  assert.deepEqual(await a('/rank', { ...data, text: '  wawa  ' }), { ids: ['water'], model: false })
  assert.deepEqual(seen, [data])
  checkHousehold(await a('/state'), blank)
})

test('ranking accepts only complete and verified matches from the current household', async (t) => {
  const { client } = await fixture(t, {
    ranker: async ({ candidates }) => ({ ids: candidates.map((item) => item.id).reverse(), model: true }),
  })
  const a = client()
  const b = client()
  await a('/state')
  await b('/state')
  await a('/review', sample)
  const unknown = { id: 'guess', en: sample.en, bn: sample.bn, alias: sample.attempt }
  await a('/rank', { text: sample.attempt, candidates: [unknown] }, 400)
  await a('/unlock', pin)
  await a('/word', word)
  const custom = await a('/word', { ...word, en: 'Play together', bn: 'একসাথে খেলি' })
  const candidates = custom.words.map(({ id, en, bn, alias }) => ({ id, en, bn, alias }))
  const data = { text: word.alias, candidates }
  await b('/rank', data, 400)
  await a('/rank', { ...data, candidates: candidates.slice(1) }, 400)
  await a('/lock', {})
  const result = await a('/rank', data)
  assert.deepEqual(new Set(result.ids), new Set(candidates.map((row) => row.id)))
})

test('local requests, content type, size, field names and ranges are enforced', async (t) => {
  const { client, origin } = await fixture(t)
  const a = client()
  await a('/state', undefined, 403, { origin: 'https://example.org' })
  await a('/state')
  await a('/event', { kind: 'play' }, 415, { 'Content-Type': 'text/plain' })
  await a('/event', { kind: 'x'.repeat(16_384) }, 413)
  await a('/review', { ...sample, attempt: '\u202E' }, 400)
  await a('/review', { ...sample, en: '' }, 400)
  assert.equal(
    (
      await fetch(origin + '/api/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{',
      })
    ).status,
    400,
  )
  await a('/unlock', pin)
  await a('/profile', { ...profile, mic: 'true' }, 400)
  await a('/profile', { ...profile, goal: 11 }, 400)
  await a('/profile', { ...profile, goal: 0 }, 400)
  await a('/profile', { ...profile, name: ' ' }, 400)
  await a('/word', { ...word, icon: '<tag>' }, 400)
  await a('/word', { ...word, approve: true }, 400)
  await a('/state', {}, 405)
  await a('/unknown', {}, 404)
})

test('interactions update the learning profile and choose future content', async (t) => {
  const { client } = await fixture(t)
  const a = client()
  assert.deepEqual((await a('/state')).learning.interests, [])
  await allowHistory(a)
  await a('/event', { kind: 'choice', tag: 'animals', level: 2 })
  await a('/event', { kind: 'choice', tag: 'nature', level: 1 })
  await a('/event', { kind: 'answer', word: 'water', result: 'correct', level: 2 })
  await a('/event', { kind: 'talk', word: ['water', 'milk'] })
  const { learning } = await a('/state')
  assert.equal(learning.updatedAt > 0, true)
  assert.equal(learning.story.friend, 2)
  assert.equal(learning.story.place, 1)
  assert.ok(learning.interests.find((item) => item.tag === 'animals').score > 0)
  assert.ok(learning.recommendations.some((item) => item.activity === 'story'))
  assert.ok(learning.skills.find((item) => item.id === 'words').evidence >= 2)
})

test('choice and answer events accept only meaningful, bounded signals', async (t) => {
  const { client } = await fixture(t)
  const a = client()
  await a('/state')
  await allowHistory(a)
  await a('/event', { kind: 'choice' }, 400)
  await a('/event', { kind: 'choice', tag: 'cats' }, 400)
  await a('/event', { kind: 'choice', tag: 'animals', level: 9 }, 400)
  await a('/event', { kind: 'answer', word: 'water' }, 400)
  await a('/event', { kind: 'answer', word: 'water', result: 'maybe' }, 400)
  await a('/event', { kind: 'answer', word: 'unrecognized', result: 'correct' }, 400)
  await a('/event', { kind: 'talk', word: 'water', tag: 'needs' }, 400)
  await a('/event', { kind: 'play', result: 'correct' }, 400)
  await a('/event', { kind: 'choice', tag: 'animals', level: 1 })
  await a('/event', { kind: 'answer', word: 'water', result: 'retry', level: 3 })
  const { events } = await a('/state')
  assert.deepEqual(events.map(({ tag, result, level }) => ({ tag, result, level })), [
    { tag: 'animals', result: undefined, level: 1 },
    { tag: undefined, result: 'retry', level: 3 },
  ])
})

test('only a caregiver can verify inferred interests or set the challenge level', async (t) => {
  const { client } = await fixture(t)
  const a = client()
  await a('/state')
  await allowHistory(a)
  await a('/event', { kind: 'choice', tag: 'animals', level: 1 })
  await a('/lock', {})
  await a('/learning/interest', { tag: 'animals', choice: 'favorite' }, 403)
  await a('/learning/difficulty', { level: 'stretch' }, 403)
  await a('/unlock', pin)
  await a('/learning/interest', { tag: 'cats', choice: 'favorite' }, 400)
  await a('/learning/interest', { tag: 'animals', choice: 'sometimes' }, 400)
  await a('/learning/difficulty', { level: 'hard' }, 400)
  const favorite = await a('/learning/interest', { tag: 'animals', choice: 'favorite' })
  assert.equal(favorite.learning.interests[0].choice, 'favorite')
  assert.equal(favorite.learning.interests[0].score > 0, true)
  const hidden = await a('/learning/interest', { tag: 'animals', choice: 'hidden' })
  assert.equal(hidden.learning.interests[0].score, 0)
  assert.equal(hidden.learning.recommendations.some((item) => item.tag === 'animals'), false)
  const stretch = await a('/learning/difficulty', { level: 'stretch' })
  assert.equal(stretch.learning.difficulty, 'stretch')
  const reset = await a('/learning/interest', { tag: 'animals', choice: 'auto' })
  assert.deepEqual(reset.learning.overrides, { interests: {}, difficulty: 'stretch' })
  assert.equal((await a('/learning/difficulty', { level: 'auto' })).learning.difficulty, 'gentle')
})

test('the plan route uses the structured profile without changing state', async (t) => {
  const seen = []
  const { client } = await fixture(t, {
    personalizer: async (learning, words) => {
      seen.push({ interests: learning.interests.length, words: words.length })
      return {
        plan: [['Mock focus', 'মক']],
        recommendations: [],
        story: { friend: 2, place: 2, mood: 2, line: ['Line', 'লাইন'] },
        model: true,
        promptVersion: 'test',
      }
    },
  })
  const a = client()
  await a('/state')
  await allowHistory(a)
  await a('/event', { kind: 'choice', tag: 'games', level: 0 })
  const plan = await a('/learning/plan')
  assert.deepEqual(seen, [{ interests: 1, words: 0 }])
  assert.equal(plan.model, true)
  assert.deepEqual(plan.plan, [['Mock focus', 'মক']])
  assert.equal(plan.story.friend, 2)
  const state = await a('/state')
  assert.deepEqual(await a('/state'), state)
})

test('the grounded activity route validates its task and reads the current profile', async (t) => {
  const seen = []
  const { client } = await fixture(t, {
    generator: async (task, input) => {
      seen.push({ task, goal: input.goal, words: input.words.length })
      return { task, theme: 'animals', model: false, promptVersion: 'test' }
    },
  })
  const a = client()
  await a('/state')
  await allowHistory(a)
  await a('/event', { kind: 'choice', tag: 'animals', level: 2 })
  await a('/generate', { task: 'cats' }, 400)
  const generated = await a('/generate', { task: 'story' })
  assert.deepEqual(seen, [{ task: 'story', goal: 3, words: 0 }])
  assert.equal(generated.theme, 'animals')
  const state = await a('/state')
  assert.deepEqual(await a('/state'), state)
})

test('learning signals need the history permission and stay out of shared care records', async (t) => {
  const { client } = await fixture(t)
  const a = client()
  await a('/state')
  await a('/event', { kind: 'choice', tag: 'animals', level: 1 }, 403)
  await allowHistory(a)
  await a('/event', { kind: 'choice', tag: 'animals', level: 1 })
  await a('/event', { kind: 'answer', word: 'water', result: 'retry', level: 2 })
  await a('/event', { kind: 'answer', word: 'water', result: 'retry', detail: {} }, 400)
  await a('/event', { kind: 'play', detail: { activity: 'match', mode: 'picture', cue: false, level: 2 } })
  assert.deepEqual((await a('/care/view', {})).events.map((event) => event.kind), ['play'])
  await a('/learning/interest', { tag: 'animals', choice: 'hidden' })
  assert.notEqual((await a('/generate', { task: 'story' })).theme, 'animals')
  const { consent } = await a('/state')
  const { learning, events } = await a('/consent', { ...consent, history: false })
  assert.deepEqual([events, learning.interests, learning.mistakes], [[], [], []])
  assert.equal(learning.overrides.interests.animals, 'hidden')
})

test('each child has a separate learning profile', async (t) => {
  const { client } = await fixture(t)
  const a = client()
  const first = await a('/state')
  await allowHistory(a)
  await a('/event', { kind: 'choice', tag: 'animals', level: 1 })
  await a('/learning/difficulty', { level: 'stretch' })
  const second = await a('/child/create', { name: 'Mita' })
  assert.deepEqual([second.learning.interests, second.learning.difficulty], [[], 'gentle'])
  const back = await a('/child/switch', { id: first.childId })
  assert.deepEqual([back.learning.interests.length, back.learning.difficulty], [1, 'stretch'])
})

test('static files are confined to the requested directory and deep links get the app shell', async (t) => {
  const { origin } = await fixture(t, { distDir: fileURLToPath(new URL('../', import.meta.url)) })
  const page = await fetch(origin + '/story')
  assert.equal(page.status, 200)
  assert.match(page.headers.get('content-type'), /^text\/html/)
  assert.match(page.headers.get('content-security-policy'), /frame-ancestors 'none'/)
  await page.text()
  for (const route of [
    '/.littlevoice/data.sqlite',
    '/server/index.mjs',
    '/%2e%2e%2fpackage.json',
    '/%5cpackage.json',
  ]) {
    assert.equal((await fetch(origin + route)).status, 404)
  }
})
