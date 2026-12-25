import assert from 'node:assert/strict'
import { once } from 'node:events'
import test from 'node:test'
import { createApp } from './index.mjs'
import { propose, prioritize } from './planner.mjs'

const code = 'test-admin-code-123'
const video = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypisom'), Buffer.alloc(40)]).toString(
  'base64',
)

async function start(t, options = {}) {
  let time = Date.UTC(2026, 0, 1, 12)
  const app = createApp({ databasePath: ':memory:', now: () => time++, adminCode: code, ...options })
  app.listen(0, '127.0.0.1')
  await once(app, 'listening')
  t.after(() => new Promise((resolve) => app.close(resolve)))
  const origin = 'http://127.0.0.1:' + app.address().port
  function client() {
    const jar = {}
    return async (path, body, expected = 200) => {
      const res = await fetch(origin + '/api/' + path, {
        method: body === undefined ? 'GET' : 'POST',
        headers: {
          origin,
          'Content-Type': 'application/json',
          cookie: Object.entries(jar)
            .map((pair) => pair.join('='))
            .join('; '),
        },
        body: body && JSON.stringify(body),
      })
      for (const value of res.headers.getSetCookie()) {
        assert.match(value, /HttpOnly; SameSite=Strict/)
        const [name, token] = value.split(';')[0].split('=')
        jar[name] = token
      }
      assert.equal(res.status, expected, path + ' ' + res.status)
      return res.headers.get('content-type').startsWith('video/') ? res : res.json()
    }
  }
  return { client, advance: (ms) => (time += ms) }
}
async function family(client, name) {
  const send = client()
  await send('state')
  const { consent } = await send('unlock', { pin: '8520' })
  await send('profile', { name, goal: 3 })
  await send('consent', { ...consent, history: true, sharing: true, record: true, saveAudio: true })
  return send
}
const goal = {
  skill: 'Private skill',
  baseline: 'Private baseline',
  target: 'Private target',
  reviewDate: '2026-02-01',
  exercises: ['listen', 'match'],
  level: 1,
  ceiling: 2,
  cue: 'picture',
}
const attempt = { kind: 'play', detail: { activity: 'listen', mode: 'touch', level: 1, cue: false } }

test('the administrator needs a separate code, is throttled and expires', async (t) => {
  const { client, advance } = await start(t)
  const parent = await family(client, 'Mina')
  await parent('admin/view', {}, 403)
  const admin = client()
  await admin('admin/view', {}, 403)
  for (let i = 0; i < 5; i++) await admin('admin/login', { code: 'wrong' }, 401)
  await admin('admin/login', { code }, 429)
  advance(60_001)
  await admin('admin/login', { code })
  await admin('admin/view', {})
  await admin('unlock', { pin: '1234' }, 401)
  await admin('speech/list', {}, 401)
  advance(16 * 60_000)
  await admin('admin/view', {}, 403)
  await admin('admin/login', { code })
  await admin('admin/logout', {})
  await admin('admin/view', {}, 403)
  const { client: other } = await start(t, { adminCode: undefined })
  await other()('admin/login', { code: '' }, 403)
})

test('the administrator view contains no names, notes, goals or recordings', async (t) => {
  const { client } = await start(t)
  const parent = await family(client, 'Zebranick')
  await parent('care/goal', goal)
  await parent('care/note', { text: 'Private note' })
  await parent('care/invite', { role: 'therapist', label: 'Privatelabel', audio: true })
  await parent('report', { about: 'translation', text: 'A word looks wrong' })
  await parent('report', { about: 'unknown', text: 'x' }, 400)
  const admin = client()
  const view = await admin('admin/login', { code })
  const text = JSON.stringify(view)
  for (const secret of ['Zebranick', 'Private', '8520']) assert.equal(text.includes(secret), false, secret)
  assert.deepEqual(view.totals, { accounts: 1, children: 1, connections: 0, reports: 1 })
  assert.equal(view.reports[0].text, 'A word looks wrong')
  assert.equal((await admin('admin/report', { id: view.reports[0].id })).reports.length, 0)
})

test('wording keeps versions, activities can rest and drafts stay hidden from child mode', async (t) => {
  const { client } = await start(t)
  const parent = await family(client, 'Mina')
  await parent('care/goal', goal)
  const admin = client()
  const { lines } = await admin('admin/login', { code })
  const line = lines.find((l) => l.en === 'Find the big apple.')
  await admin('admin/line', { id: line.id, en: 'Which apple is big?', bn: 'কোন আপেলটা বড়?' })
  await admin('admin/line', { id: 'line-missing', en: 'a', bn: 'b' }, 404)
  let { content } = await parent('state')
  assert.deepEqual(content.lines, [[line.en + '|' + line.bn, ['Which apple is big?', 'কোন আপেলটা বড়?']]])
  const { lines: after } = await admin('admin/restore', { id: line.id, version: 0 })
  assert.equal(after.find((l) => l.id === line.id).versions.length, 2)
  assert.deepEqual((await parent('state')).content.lines[0][1], [line.en, line.bn])

  await admin('admin/activity', { id: 'listen', on: false })
  let state = await parent('state')
  assert.deepEqual(state.content.off, ['listen'])
  assert.equal(state.plan.activity, 'match')
  await admin('admin/activity', { id: 'match', on: false })
  assert.equal((await parent('state')).plan, null)

  assert.deepEqual(content.guides, [])
  await admin('admin/guide', { id: 'lips', reviewer: 'Test reviewer' })
  assert.deepEqual((await parent('state')).content.guides, ['lips'])
  await admin('admin/guide', { id: 'lips', reviewer: '' })
  assert.deepEqual((await parent('state')).content.guides, [])

  const sign = { word: 'water', en: 'Water', bn: 'পানি', credit: 'Test signer' }
  await admin(
    'admin/sign-add',
    { ...sign, video: Buffer.from('<script>alert(1)</script>').toString('base64') },
    400,
  )
  await parent('admin/sign-add', { ...sign, video }, 403)
  const id = (await admin('admin/sign-add', { ...sign, video })).signs[0].id
  assert.deepEqual((await parent('state')).content.signs, [])
  await parent('sign/' + id, undefined, 404)
  await parent('admin/sign/' + id, undefined, 403)
  assert.equal((await admin('admin/sign/' + id)).headers.get('content-type'), 'video/mp4')
  await admin('admin/sign-review', { id, reviewer: 'Fluent signer' })
  assert.deepEqual((await parent('state')).content.signs, [{ id, ...sign }])
  assert.equal((await parent('sign/' + id)).headers.get('content-type'), 'video/mp4')
  const { audit } = await admin('admin/sign-delete', { id })
  assert.equal(audit[0].action, 'sign-delete')
  await parent('sign/' + id, undefined, 404)
})

test('role limits apply to invited adults, never the owner, and an administrator can revoke', async (t) => {
  const { client } = await start(t)
  const parent = await family(client, 'Mina')
  const therapist = await family(client, 'Other')
  const audio = 'AAECAw=='
  await parent('event', {
    kind: 'play',
    detail: { ...attempt.detail, activity: 'pronunciation', mode: 'voice', audio },
  })
  const {
    code: invite,
    events,
    connections,
  } = await parent('care/invite', { role: 'therapist', label: 'M', audio: true })
  const access = connections[0].id
  await therapist('care/accept', { code: invite })
  const id = events[0].id
  await parent('care/share', { id, recipient: access, type: 'event', selected: true })
  const { roster } = await therapist('care/view', {})
  assert.equal(roster[0].waiting, 1)
  assert.equal(roster[0].reviewDate, null)
  await therapist('care/audio', { access, id })
  const admin = client()
  await admin('admin/login', { code })
  await admin('admin/policy', { role: 'therapist', goal: false, note: false, audio: false })
  for (const [path, body] of [
    ['goal', goal],
    ['propose', {}],
    ['apply', { id: 'level' }],
    ['note', { text: 'x' }],
    ['review', { id, text: 'x', ready: true }],
    ['audio', { id }],
  ])
    await therapist('care/' + path, { access, ...body }, 403)
  const view = await therapist('care/view', { access })
  assert.deepEqual(view.can, { goal: false, note: false, audio: false })
  assert.equal(view.events[0].recording, false)
  await parent('care/goal', goal)
  await parent('care/audio', { id })
  await admin('admin/policy', { role: 'therapist', goal: true, note: true, audio: true })
  await therapist('care/review', { access, id, text: 'ok', ready: false })
  assert.equal((await therapist('care/view', {})).roster[0].waiting, 0)
  await admin('admin/revoke', { id: access })
  await therapist('care/view', { access }, 403)
})

test('plan proposals need reviewed evidence, stay within the maximum and apply only when approved', async (t) => {
  const { client } = await start(t)
  const parent = await family(client, 'Mina')
  await parent('care/goal', goal)
  for (let i = 0; i < 3; i++) await parent('event', attempt)
  assert.deepEqual(await parent('care/propose', {}), { proposals: [], model: false })
  await parent('care/apply', { id: 'level' }, 403)
  for (const { id } of (await parent('care/view', {})).events)
    await parent('care/review', { id, text: 'Yes', ready: true })
  const { proposals } = await parent('care/propose', {})
  assert.deepEqual(
    proposals.map((p) => p.id),
    ['fade', 'level'],
  )
  assert.equal((await parent('state')).plan.level, 1)
  const next = await parent('care/apply', { id: 'level' })
  assert.equal(next.goal.level, 2)
  assert.equal(next.goal.skill, goal.skill)
  // The change starts a new evidence period.
  assert.deepEqual((await parent('care/propose', {})).proposals, [])
})

test('proposal rules cover support, easing, variety and review dates without exceeding limits', async () => {
  const now = Date.UTC(2026, 0, 10)
  const base = { ...goal, at: 0, level: 2, ceiling: 2 }
  const event = (ready, activity = 'match') => ({
    at: 5,
    detail: { activity, level: 2 },
    feedback: ready === null ? [] : [{ ready }],
  })
  const ids = (...args) => propose(...args).map((p) => p.id)
  assert.deepEqual(propose(null, [], 0, now), [])
  assert.deepEqual(ids(base, [event(true), event(true), event(true)], 3, now), ['fade'])
  assert.deepEqual(ids({ ...base, cue: 'none' }, [event(true), event(true), event(true)], 3, now), [])
  assert.deepEqual(ids(base, [event(false), event(false), event(false)], 0, now), ['support', 'ease'])
  assert.deepEqual(ids(base, [event(false), event(null), event(false)], 0, now), [])
  const story = { ...base, exercises: ['story'] }
  const many = Array(5).fill(event(null, 'story'))
  assert.deepEqual(propose(story, many, 0, now)[0].change, { exercises: ['story', 'actions'] })
  assert.deepEqual(ids(story, many, 0, now, ['actions']), [])
  assert.deepEqual(ids(base, [], 0, Date.UTC(2026, 5, 1)), ['date'])
})

test('a local model may reorder proposals but never add one or see private text', async (t) => {
  const { fetch: original } = globalThis
  process.env.LITTLEVOICE_MODEL = 'test'
  t.after(() => {
    globalThis.fetch = original
    delete process.env.LITTLEVOICE_MODEL
  })
  const proposals = [
    { id: 'fade', change: {}, count: 3 },
    { id: 'level', change: {}, count: 3 },
  ]
  let sent = ''
  const reply =
    (ids) =>
    async (_, { body }) => {
      sent = body
      return Response.json({ message: { content: JSON.stringify({ ids }) } })
    }
  globalThis.fetch = reply(['level', 'fade'])
  assert.deepEqual(
    (await prioritize(proposals, goal)).proposals.map((p) => p.id),
    ['level', 'fade'],
  )
  assert.equal(sent.includes('Private'), false)
  globalThis.fetch = reply(['level', 'invented'])
  assert.deepEqual(await prioritize(proposals, goal), { proposals, model: false })
})
