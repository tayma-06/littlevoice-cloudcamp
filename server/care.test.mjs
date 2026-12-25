import assert from 'node:assert/strict'
import { once } from 'node:events'
import test from 'node:test'
import { createApp } from './index.mjs'

async function workspace(t) {
  let now = Date.UTC(2026, 0, 1, 12)
  const server = createApp({ databasePath: ':memory:', now: () => now++ })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => new Promise((resolve) => server.close(resolve)))
  const origin = 'http://127.0.0.1:' + server.address().port
  const client = async () => {
    const jar = {}
    async function send(path, body = {}, expected = 200) {
      const res = await fetch(origin + '/api/' + path, {
        method: path === 'state' ? 'GET' : 'POST',
        headers: {
          origin,
          'Content-Type': 'application/json',
          cookie: Object.entries(jar)
            .map(([k, v]) => k + '=' + v)
            .join('; '),
        },
        body: path === 'state' ? undefined : JSON.stringify(body),
      })
      for (const pair of res.headers.getSetCookie()) {
        const [k, v] = pair.split(';')[0].split('=')
        jar[k] = v
      }
      const result = await res.json()
      assert.equal(res.status, expected, path + ': ' + JSON.stringify(result).slice(0, 180))
      return result
    }
    await send('state')
    await send('care/view', {}, 403)
    await send('unlock', { pin: '8520' })
    return send
  }
  return {
    client,
    advance: (ms) => {
      now += ms
    },
  }
}

const consent = { history: true, record: true, saveAudio: true, sharing: true, sync: false, camera: false, learn: true }
const invitation = { role: 'therapist', label: 'Maya', audio: true }
const goal = {
  skill: 'Choice',
  baseline: 'তিনটি ছবি',
  target: 'Ask for more',
  reviewDate: '2026-02-01',
  exercises: ['pronunciation', 'story'],
  level: 1,
  ceiling: 2,
  cue: 'picture',
}
const audio = 'AAECAw=='
const attempt = {
  kind: 'play',
  detail: { activity: 'pronunciation', mode: 'voice', level: 1, cue: false, audio },
}

test('grants are one-use and account bound; sharing, audio, and goal changes are separately scoped', async (t) => {
  const { client } = await workspace(t)
  const family = await client()
  const therapist = await client()
  const other = await client()
  await family('care/invite', invitation, 403)
  await family('consent', consent)
  await family('event', attempt)
  const { code, events, connections } = await family('care/invite', invitation)
  assert.equal(code.length, 32)
  assert.equal(connections[0].active, false)
  const id = events[0].id
  await family('care/accept', { code }, 403)
  const { roster } = await therapist('care/accept', { code })
  assert.equal(roster.length, 1)
  const access = roster[0].id
  assert.equal(access, connections[0].id)
  await other('care/accept', { code }, 403)
  await other('care/view', { access }, 403)
  await other('care/goal', { access, ...goal }, 403)
  await other('care/view', { owner: access }, 400)
  await therapist('care/view', { access: 123 }, 400)
  await therapist('care/revoke', { access, id: access }, 403)
  await therapist('care/invite', { access, ...invitation }, 403)
  assert.equal((await therapist('care/view', { access })).events.length, 0)
  await therapist('care/audio', { access, id }, 403)
  await therapist('care/review', { access, id, text: 'foo', ready: true }, 403)
  const { notes } = await family('care/note', { text: 'My note' })
  assert.deepEqual((await therapist('care/view', { access })).notes, [])
  await family('care/share', { id: notes[0].id, recipient: access, type: 'note', selected: true })
  await family('care/share', { id, recipient: access, type: 'event', selected: true })
  const view = await therapist('care/view', { access })
  assert.equal(view.notes[0].text, 'My note')
  assert.equal(view.events[0].recording, true)
  assert.equal(view.events[0].detail.audio, undefined)
  assert.equal(view.speech, undefined)
  assert.deepEqual(view.connections, [])
  assert.deepEqual(await therapist('care/audio', { access, id }), { audio })
  await therapist('care/remove-audio', { access, id }, 403)
  await therapist('care/remove-note', { access, id: notes[0].id }, 403)
  await therapist('care/goal', { access, ...goal })
  const child = await family('lock')
  assert.deepEqual(child.plan, { activity: 'pronunciation', level: 1, cue: 'picture' })
  assert.equal(JSON.stringify(child).includes(goal.baseline), false)
  await family('care/view', {}, 403)
  await family('unlock', { pin: '8520' })
  await therapist('care/review', { access, id, text: 'Good participation', ready: false })
  const feedback = (await family('care/view')).events[0].feedback[0]
  assert.equal(feedback.text, 'Good participation')
  assert.equal(feedback.role, 'therapist')
  await family('care/share', { id, recipient: access, type: 'event', selected: false })
  await therapist('care/audio', { access, id }, 403)
  await family('care/revoke', { id: access })
  await therapist('care/view', { access }, 403)
  await therapist('care/goal', { access, ...goal }, 403)
  assert.deepEqual((await therapist('care/view')).roster, [])
})

test('audio opt-in is per invitation; deleting a clip, disabling sharing, or deleting a child withdraws access', async (t) => {
  const { client } = await workspace(t)
  const family = await client()
  const therapist = await client()
  const caregiver = await client()
  const { childId } = await family('consent', consent)
  await family('event', attempt)
  const { code, events } = await family('care/invite', invitation)
  const id = events[0].id
  const access = (await therapist('care/accept', { code })).roster[0].id
  const second = await family('care/invite', {
    ...invitation,
    label: 'Rima',
    role: 'caregiver',
    audio: false,
  })
  const limited = (await caregiver('care/accept', { code: second.code })).roster[0].id
  await family('care/share', { id, recipient: access, type: 'event', selected: true })
  assert.equal((await caregiver('care/view', { access: limited })).events.length, 0)
  await family('care/share', { id, recipient: limited, type: 'event', selected: true })
  assert.equal((await caregiver('care/view', { access: limited })).events[0].recording, false)
  await caregiver('care/audio', { access: limited, id }, 403)
  await therapist('care/audio', { access, id })
  await family('child/create', { name: 'Sibling' })
  await family('care/audio', { id }, 403)
  await family('care/revoke', { id: access }, 403)
  await family('child/switch', { id: childId })
  await family('care/remove-audio', { id })
  await therapist('care/audio', { access, id }, 403)
  await family('consent', { ...consent, sharing: false })
  await caregiver('care/view', { access: limited }, 403)
  await therapist('care/view', { access }, 403)
  await family('consent', consent)
  await therapist('care/view', { access }, 403)
  const newCode = (await family('care/invite', invitation)).code
  const fresh = (await therapist('care/accept', { code: newCode })).roster[0].id
  assert.deepEqual((await therapist('care/view', { access: fresh })).events, [])
  await family('child/delete', { id: childId })
  await therapist('care/view', { access: fresh }, 403)
  assert.deepEqual((await therapist('care/view')).roster, [])
})

test('daily plan rotates only allowed activities and requires explicit approval after three distinct reviews', async (t) => {
  const { client, advance } = await workspace(t)
  const owner = await client()
  await owner('consent', consent)
  await owner('care/goal', { ...goal, level: 3 }, 400)
  await owner('care/goal', { ...goal, exercises: [] }, 400)
  await owner('care/goal', { ...goal, reviewDate: '2026-02-30' }, 400)
  await owner('care/goal', goal)
  assert.equal((await owner('event', attempt)).plan.activity, 'story')
  await owner('event', attempt)
  await owner('event', attempt)
  const { events } = await owner('care/view')
  await owner('care/advance', {}, 403)
  const review = (id) => owner('care/review', { id, text: 'I observed this', ready: true })
  await review(events[0].id)
  await review(events[0].id)
  assert.equal((await review(events[1].id)).ready, 2)
  await owner('care/advance', {}, 403)
  assert.equal((await review(events[2].id)).ready, 3)
  assert.equal((await owner('state')).plan.level, 1)
  assert.equal((await owner('care/advance')).plan.level, 2)
  await owner('care/advance', {}, 403)
  const { code } = await owner('care/invite', invitation)
  advance(86400001)
  const other = await client()
  await other('care/accept', { code }, 403)
  await owner('unlock', { pin: '8520' })
  assert.deepEqual((await owner('care/view')).connections, [])
  assert.equal((await owner('care/clear')).plan, null)
})
