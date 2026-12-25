import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test } from 'node:test'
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
    async function request(path, data, expected = 200) {
      const cookie = Object.entries(jar)
        .map(([key, value]) => key + '=' + value)
        .join('; ')
      const res = await fetch(origin + '/api' + path, {
        method: data === undefined ? 'GET' : 'POST',
        headers: { 'Content-Type': 'application/json', cookie, origin },
        body: JSON.stringify(data),
      })
      assert.equal(res.status, expected, path + ' returned HTTP ' + res.status)
      for (const value of res.headers.getSetCookie()) {
        const [name, token] = value.split(';')[0].split('=')
        if (token) jar[name] = token
        else delete jar[name]
      }
      return res.json()
    }
    return Object.assign(request, { jar })
  }
  return { client }
}

const pin = { pin: '0851' }
const audio = Buffer.alloc(32).toString('base64')

test('speech services stay off until a caregiver unlocks and grants consent', async (t) => {
  const heard = []
  const spoken = []
  const prev = { STT_PROVIDER: process.env.STT_PROVIDER, TTS_PROVIDER: process.env.TTS_PROVIDER }
  process.env.STT_PROVIDER = 'gemini'
  process.env.TTS_PROVIDER = 'google'
  t.after(() => { for (const [k, v] of Object.entries(prev)) { if (v === undefined) delete process.env[k]; else process.env[k] = v } })
  const { client } = await fixture(t, {
    transcriber: async (data) => {
      heard.push(data)
      return { status: 'recognized', provider: 'gemini', transcript: 'water please', confidence: null, alternatives: [], language: 'bn' }
    },
    synthesizer: async (data) => {
      spoken.push(data)
      return { status: 'ready', provider: 'google', audio, mimeType: 'audio/mpeg', locale: 'bn-IN' }
    },
  })
  const a = client()
  assert.deepEqual((await a('/state')).consent, { text: false, speech: false })
  await a('/speech/status', undefined, 403)
  await a('/speech/transcribe', { audio, mimeType: 'audio/wav', language: 'bn' }, 403)
  await a('/speech/synthesize', { text: 'water please', language: 'bn' }, 403)
  await a('/consent', { text: true, speech: true }, 403)
  await a('/unlock', pin)
  assert.deepEqual((await a('/speech/status')).consent, { text: false, speech: false })
  await a('/speech/transcribe', { audio, mimeType: 'audio/wav', language: 'bn' }, 403)
  await a('/consent', { text: false, speech: true })
  assert.deepEqual((await a('/state')).consent, { text: false, speech: true })
  const status = await a('/speech/status')
  assert.equal(status.consent.speech, true)
  assert.equal(status.stt.provider, 'gemini')
  await a('/profile', { name: 'Rumi', goal: 3, mic: false })
  await a('/speech/transcribe', { audio, mimeType: 'audio/wav', language: 'bn' }, 403)
  await a('/profile', { name: 'Rumi', goal: 3, mic: true })
  const transcript = await a('/speech/transcribe', { audio, mimeType: 'audio/wav', language: 'bn' })
  assert.equal(transcript.transcript, 'water please')
  assert.equal(heard.length, 1)
  const sound = await a('/speech/synthesize', { text: 'water please', language: 'bn' })
  assert.equal(sound.status, 'ready')
  assert.equal(spoken.length, 1)
  await a('/consent', { text: false, speech: false })
  await a('/speech/synthesize', { text: 'water please', language: 'bn' }, 403)
})

test('local STT needs mic permission only; network TTS still needs speech consent', async (t) => {
  const prev = { STT_PROVIDER: process.env.STT_PROVIDER, TTS_PROVIDER: process.env.TTS_PROVIDER }
  process.env.STT_PROVIDER = 'faster-whisper'
  process.env.TTS_PROVIDER = 'edge-tts'
  t.after(() => { for (const [k, v] of Object.entries(prev)) { if (v === undefined) delete process.env[k]; else process.env[k] = v } })
  const { client } = await fixture(t, {
    transcriber: async () => ({ status: 'recognized', provider: 'faster-whisper', transcript: 'help me', confidence: 0.9, alternatives: [], language: 'en' }),
    synthesizer: async () => ({ status: 'ready', provider: 'edge-tts', audio, mimeType: 'audio/mpeg', locale: 'en-US' }),
  })
  const a = client()
  await a('/state')
  await a('/unlock', pin)
  await a('/profile', { name: 'Rumi', goal: 3, mic: true })
  const status = await a('/speech/status')
  assert.equal(status.stt.provider, 'faster-whisper')
  assert.equal(status.tts.provider, 'edge-tts')
  const transcript = await a('/speech/transcribe', { audio, mimeType: 'audio/wav', language: 'en' })
  assert.equal(transcript.provider, 'faster-whisper')
  await a('/speech/synthesize', { text: 'help me', language: 'en' }, 403)
  await a('/consent', { text: false, speech: true })
  const sound = await a('/speech/synthesize', { text: 'help me', language: 'en' })
  assert.equal(sound.provider, 'edge-tts')
})

test('model-assisted interpretation needs text consent and only reorders approved candidates', async (t) => {
  const calls = []
  const { client } = await fixture(t, {
    ranker: async (data, options) => {
      calls.push({ text: data.text, allowCloud: options.allowCloud })
      if (!options.allowCloud) return { ids: [], model: false }
      const ids = data.candidates.map((item) => item.id)
      return { ids: [...ids].reverse(), model: true }
    },
  })
  const a = client()
  await a('/state')
  const local = await a('/interpret', { text: 'Hungr', language: 'en', context: 'kitchen' })
  assert.equal(local.status, 'needs_confirmation')
  assert.equal(local.model, false)
  assert.equal(local.fallback, 'disabled')
  assert.deepEqual(local.candidates.map((item) => item.id), ['food', 'hungry'])
  assert.deepEqual(calls, [{ text: 'Hungr', allowCloud: false }])
  await a('/unlock', pin)
  await a('/consent', { text: true, speech: false })
  const ranked = await a('/interpret', { text: 'Hungr', language: 'en', context: 'kitchen' })
  assert.equal(ranked.model, true)
  assert.deepEqual(ranked.candidates.map((item) => item.id), ['hungry', 'food'])
  assert.deepEqual(calls.at(-1), { text: 'Hungr', allowCloud: true })
  const clarify = await a('/interpret', { text: 'xyzzy', language: 'en', context: 'none' })
  assert.equal(clarify.status, 'needs_clarification')
  assert.equal(clarify.requires_clarification, true)
  assert.deepEqual(clarify.candidates, [])
})

test('a rejected review never becomes approved vocabulary', async (t) => {
  const { client } = await fixture(t)
  const a = client()
  await a('/state')
  await a('/unlock', pin)
  await a('/review', { attempt: 'gimme cookie', en: 'I want a cookie', bn: '' })
  const pending = await a('/state')
  assert.equal(pending.pending, 1)
  assert.equal(pending.reviews.length, 1)
  assert.equal(pending.words.some((item) => item.en === 'I want a cookie'), false)
  const resolved = await a('/review/resolve', { id: pending.reviews[0].id, approve: false })
  assert.equal(resolved.pending, 0)
  assert.equal(resolved.words.some((item) => item.en === 'I want a cookie'), false)
  const matched = await a('/interpret', { text: 'gimme cookie', language: 'en', context: 'none' })
  assert.equal(matched.status, 'needs_clarification')
})
