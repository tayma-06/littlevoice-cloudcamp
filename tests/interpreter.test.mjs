import { once } from 'node:events'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createApp } from '../server/index.mjs'
import { validClip } from '../server/interpreter.mjs'
import { embed, suggest, validFeature } from '../src/acoustics.mjs'
import { encodeClip, decodeClip } from '../src/clip.ts'
import { signal, evaluate } from './synthetic-speech.mjs'

const query = (session, shape = 0) => embed(signal(shape, session))
const permission = { record: true, learn: true, saveAudio: true, history: true, sharing: false, sync: false, camera: false }

test('synthetic variations from held-out sessions exercise ranking and unknown rejection', () => {
  const metrics = evaluate()
  assert.equal(
    metrics.training.some((id) => metrics.heldOut.includes(id)),
    false,
  )
  assert.equal(metrics.participants, 0)
  for (const row of metrics.results) {
    if (row.noise === 0.5) {
      assert.equal(row.coverage, 0)
      assert.equal(row.acceptedAccuracy, null)
    } else {
      assert.ok(row.top3 > 0.9 && row.top1 > 0.8)
      assert.ok(row.coverage > 0.6)
      assert.ok(row.acceptedAccuracy > 0.9)
    }
    assert.equal(row.unknownRejection, 1)
  }
})

test('poor quality, unsupported, ambiguous and distant audio do not force a label', () => {
  assert.equal(embed(new Float32Array(32000)), null)
  assert.equal(embed(new Float32Array(64000).fill(1)), null)
  assert.equal(embed(signal(0, 1).slice(0, 2000)), null)
  assert.equal(validFeature(new Array(144).fill(0)), false)
  assert.equal(validFeature([NaN]), false)
  const a = { id: 'a', features: [query(0), query(1)] }
  const similar = { id: 'similar', features: [query(2), query(3)] }
  const unknown = { id: null, confidence: 'uncertain', alternatives: [] }
  assert.deepEqual(suggest(query(4), []), unknown)
  assert.deepEqual(suggest(query(4), [{ ...a, features: [query(0)] }]), unknown)
  assert.deepEqual(suggest(query(4), [a, similar]), unknown)
  assert.deepEqual(suggest(query(4, 6), [a]), unknown)
  assert.equal(suggest(query(4), [a]).id, 'a')
})

test('optional playback format round trips four seconds of bounded local audio', () => {
  const samples = Float32Array.of(-1, -0.25, 0, 0.25, 32767 / 32768)
  assert.deepEqual(decodeClip(encodeClip(samples)), samples)
  assert.equal(validClip(encodeClip(new Float32Array(64000))), true)
  assert.equal(validClip(encodeClip(new Float32Array(64001))), false)
  for (const item of ['', null, 123, 'x', 'AAAA', '**']) assert.equal(validClip(item), false)
})

async function household(t) {
  const server = createApp({ databasePath: ':memory:' })
  t.after(() => new Promise((resolve) => server.close(resolve)))
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const origin = 'http://127.0.0.1:' + server.address().port
  const jar = new Map()
  return async (path, data, status = 200, childId) => {
    const res = await fetch(origin + '/api/' + path, {
      method: data === undefined ? 'GET' : 'POST',
      headers: {
        origin,
        'Content-Type': 'application/json',
        cookie: [...jar.values()].join('; '),
        ...(childId && { 'X-LV-Child': childId }),
      },
      body: JSON.stringify(data),
    })
    const payload = await res.json()
    assert.equal(res.status, status, path + ' ' + (payload.error || ''))
    for (const cookie of res.headers.getSetCookie()) jar.set(cookie.split('=')[0], cookie.split(';')[0])
    return payload
  }
}

test('speech requests require the PIN, correct child, explicit review and active consent', async (t) => {
  const api = await household(t)
  const { childId } = await api('state')
  const word = { label: 'পানি চাই', language: 'bn', context: 'সকালে' }
  await api('speech/list', {}, 403)
  await api('unlock', { pin: '4567' })
  await api('speech/entry', word, 403)
  await api('consent', { ...permission, saveAudio: false })
  const {
    entries: [water],
  } = await api('speech/entry', word)
  assert.equal(water.label, word.label.normalize('NFC'))
  const entry = water.id
  const enroll = { entry, feature: query(0), decision: 'enroll', confirmed: true, context: 'Breakfast' }
  const audio = encodeClip(signal(0, 0))
  await api('speech/review', { ...enroll, confirmed: false }, 400)
  await api('speech/review', { ...enroll, audio }, 403)
  await api('speech/match', { feature: [1] }, 400)
  await api('speech/match', { feature: query(3), context: 'force label' }, 400)
  await api('consent', permission)
  const sample = (await api('speech/review', { ...enroll, audio })).entries[0].examples[0]
  assert.equal(sample.saved, true)
  assert.equal((await api('speech/play', { id: sample.id })).audio, audio)
  await api('speech/review', enroll, 409)
  assert.equal((await api('speech/match', { feature: query(3) })).id, null)
  await api('speech/review', { ...enroll, feature: query(1) })
  assert.equal((await api('speech/match', { feature: query(3) })).id, entry)
  assert.equal((await api('speech/match', { feature: query(3, 6) })).id, null)
  await api('speech/review', { decision: 'rejected', feature: query(3), proposed: entry })
  let snapshot = await api('speech/list', {})
  assert.equal(snapshot.entries[0].examples.length, 2)
  assert.equal(snapshot.history[0].decision, 'rejected')
  assert.equal(JSON.stringify(snapshot).includes('feature'), false)
  assert.equal(JSON.stringify(snapshot).includes(audio), false)
  const reviewOnly = {
    feature: query(3),
    proposed: entry,
    entry,
    decision: 'confirmed',
    confirmed: true,
    reviewOnly: true,
  }
  await api('speech/review', { ...reviewOnly, audio }, 400)
  assert.equal((await api('speech/review', reviewOnly)).entries[0].examples.length, 2)
  await api('speech/review', { ...enroll, decision: 'confirmed', feature: query(3), proposed: null }, 409)
  await api('speech/review', { ...enroll, decision: 'confirmed', feature: query(3), proposed: entry })
  const other = (await api('speech/entry', { label: 'More', language: 'en' })).entries[0].id
  const correction = {
    decision: 'corrected',
    entry: other,
    feature: query(4),
    proposed: entry,
    confirmed: true,
  }
  snapshot = await api('speech/review', correction)
  assert.equal(snapshot.history[0].chosen, other)
  assert.equal(snapshot.history[0].decision, 'corrected')
  assert.equal(snapshot.entries[0].examples.length, 1)
  await api('speech/example/move', { id: snapshot.entries[0].examples[0].id, entry })
  assert.equal((await api('speech/list', {})).entries[0].examples.length, 0)
  await api('speech/entry', { id: other, label: 'More food', language: 'en' })
  assert.equal((await api('speech/list', {})).entries[0].label, 'More food')
  assert.deepEqual((await api('state')).speech, {
    confirmed: 2,
    corrected: 1,
    rejected: 1,
    entries: 2,
    examples: 4,
  })

  await api('child/create', { name: 'Second' })
  await api('consent', permission)
  await api('speech/list', {}, 409, childId)
  assert.deepEqual(await api('speech/list', {}), { entries: [], history: [] })
  assert.equal((await api('speech/match', { feature: query(3) })).id, null)
  await api('speech/review', enroll, 404)
  await api('speech/play', { id: sample.id }, 404)
  await api('speech/entry/delete', { id: entry }, 404)
  await api('speech/example/delete', { id: sample.id }, 404)
  await api('child/switch', { id: childId })
  await api('consent', { ...permission, saveAudio: false, history: false })
  await api('speech/play', { id: sample.id }, 403)
  await api('consent', permission)
  await api('speech/play', { id: sample.id }, 404)
  assert.equal((await api('speech/list', {})).history.length, 0)
  await api('speech/example/delete', { id: sample.id })
  await api('speech/example/delete', { id: sample.id }, 404)
  await api('speech/entry/delete', { id: other })
  await api('consent', { ...permission, learn: false })
  assert.deepEqual(await api('speech/list', {}), { entries: [], history: [] })
  assert.equal((await api('state')).speech.examples, 0)
  await api('lock', {})
  await api('speech/list', {}, 403)
  assert.equal((await api('state')).speech, undefined)
})
