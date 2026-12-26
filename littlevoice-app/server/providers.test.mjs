import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test } from 'node:test'
import { askModel } from './model.mjs'
import { rank } from './rank.mjs'
import { createApp } from './index.mjs'
import { selectLlmProvider } from './providers.mjs'
import { speechCapabilities } from './speech.mjs'

const envKeys = ['LLM_PROVIDER', 'LLM_MODEL', 'GEMINI_API_KEY', 'XAI_API_KEY', 'LITTLEVOICE_MODEL']
const baseEnv = Object.freeze({
  LLM_PROVIDER: '',
  LLM_MODEL: '',
  GEMINI_API_KEY: '',
  XAI_API_KEY: '',
  LITTLEVOICE_MODEL: '',
})

async function withEnv(values, fn) {
  const saved = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]))
  Object.assign(process.env, baseEnv, values)
  try {
    return await fn()
  } finally {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  }
}

const jsonResponse = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

const config = {
  version: 'littlevoice-rank-v2',
  system: 'Rank the IDs.',
  user: JSON.stringify({ text: 'wawa', candidates: [{ id: 'water' }, { id: 'milk' }] }),
  format: { type: 'object', required: ['ids'], properties: { ids: { type: 'array', items: { type: 'string' } } } },
  maxTokens: 120,
}

async function fixture(t, options = {}) {
  let time = Date.now()
  const app = createApp({ databasePath: ':memory:', now: () => time, ...options })
  app.listen(0, '127.0.0.1')
  await once(app, 'listening')
  t.after(() => new Promise((resolve) => app.close(resolve)))
  const origin = `http://127.0.0.1:${app.address().port}`

  function client(cookies = {}) {
    const jar = { ...cookies }
    let child = ''
    async function request(path, data, expected = 200) {
      const cookie = Object.entries(jar).map(([key, value]) => key + '=' + value).join('; ')
      const res = await fetch(origin + '/api' + path, {
        method: data === undefined ? 'GET' : 'POST',
        headers: { 'Content-Type': 'application/json', cookie, origin, ...(child && { 'X-LV-Child': child }) },
        body: JSON.stringify(data),
      })
      assert.equal(res.status, expected, path + ' returned HTTP ' + res.status)
      for (const value of res.headers.getSetCookie()) {
        const [name, token] = value.split(';')[0].split('=')
        if (token) jar[name] = token
        else delete jar[name]
      }
      const result = await res.json(); if(result.childId) child=result.childId; return result
    }
    return Object.assign(request, { jar })
  }
  return { client }
}

test('provider selection requires consent and credentials for cloud providers', async () => {
  await withEnv({ LLM_PROVIDER: 'grok', XAI_API_KEY: 'xai-secret', LITTLEVOICE_MODEL: 'qwen2.5:3b' }, () => {
    assert.deepEqual(selectLlmProvider(process.env, false), { name: 'ollama', model: 'qwen2.5:3b', key: '' })
    assert.deepEqual(selectLlmProvider(process.env, true), { name: 'ollama', model: 'qwen2.5:3b', key: '' })
    assert.equal(speechCapabilities(process.env).llm.provider, 'grok')
    assert.equal(speechCapabilities(process.env).llm.configured, true)
  })
  await withEnv({ LLM_PROVIDER: 'gemini', GEMINI_API_KEY: 'gemini-secret', LLM_MODEL: 'gemini-2.5-flash' }, () => {
    assert.equal(selectLlmProvider(process.env, false), null)
    assert.deepEqual(selectLlmProvider(process.env, true), { name: 'gemini', model: 'gemini-2.5-flash', key: 'gemini-secret' })
    assert.equal(speechCapabilities(process.env).llm.provider, 'gemini')
    assert.equal(speechCapabilities(process.env).llm.configured, true)
  })
  await withEnv({ LLM_PROVIDER: 'grok', XAI_API_KEY: '', LITTLEVOICE_MODEL: '' }, () => {
    assert.equal(selectLlmProvider(process.env, true), null)
    assert.equal(speechCapabilities(process.env).llm.configured, false)
  })
})

test('Grok ranks approved candidates and falls back on provider errors', async () => {
  const env = { LLM_PROVIDER: 'grok', XAI_API_KEY: 'xai-secret', LLM_MODEL: 'grok-3-mini-fast-latest' }
  await withEnv(env, async () => {
    const seen = []
    const fetchImpl = async (url, init) => {
      seen.push({ url, headers: init.headers, body: JSON.parse(init.body) })
      return jsonResponse({ choices: [{ message: { content: '{"ids":["milk","water"]}' } }] })
    }
    const result = await askModel(config, { env, allowCloud: true, fetchImpl })
    assert.equal(result.ok, true)
    assert.equal(result.telemetry.provider, 'grok')
    assert.equal(result.telemetry.providerModel, 'grok-3-mini-fast-latest')
    assert.equal(result.telemetry.model, true)
    assert.equal(result.telemetry.status, 'ok')
    assert.equal(JSON.stringify(result.telemetry).includes('xai-secret'), false)
    assert.equal(seen[0].url, 'https://api.x.ai/v1/chat/completions')
    assert.equal(seen[0].headers.Authorization, 'Bearer xai-secret')
    assert.deepEqual(seen[0].body.response_format, { type: 'json_object' })

    const ranked = await rank({ text: 'wawa', candidates: [{ id: 'water' }, { id: 'milk' }] }, { env, allowCloud: true, fetchImpl })
    assert.equal(ranked.model, true)
    assert.deepEqual(ranked.ids, ['milk', 'water'])

    const failed = await rank({ text: 'wawa', candidates: [{ id: 'water' }, { id: 'milk' }] }, {
      env, allowCloud: true, fetchImpl: async () => jsonResponse({ error: 'unavailable' }, 503),
    })
    assert.equal(failed.model, false)
    assert.deepEqual(failed.ids, ['water', 'milk'])
    assert.equal(failed.telemetry.status, 'error')
    assert.equal(failed.telemetry.provider, 'grok')

    const invalid = await rank({ text: 'wawa', candidates: [{ id: 'water' }, { id: 'milk' }] }, {
      env, allowCloud: true, fetchImpl: async () => jsonResponse({ choices: [{ message: { content: '{"ids":["unknown","water"]}' } }] }),
    })
    assert.equal(invalid.model, false)
    assert.equal(invalid.telemetry.status, 'invalid')
  })
})

test('Gemini and local Ollama adapters use their own endpoints and report telemetry', async () => {
  const geminiEnv = { LLM_PROVIDER: 'gemini', GEMINI_API_KEY: 'gemini-secret', LLM_MODEL: 'gemini-2.5-flash' }
  await withEnv(geminiEnv, async () => {
    const seen = []
    const fetchImpl = async (url, init) => {
      seen.push({ url, headers: init.headers })
      return jsonResponse({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: '{"ids":["water","milk"]}' }] } }] })
    }
    const result = await askModel(config, { env: geminiEnv, allowCloud: true, fetchImpl })
    assert.equal(result.ok, true)
    assert.equal(result.telemetry.provider, 'gemini')
    assert.equal(result.telemetry.providerModel, 'gemini-2.5-flash')
    assert.match(seen[0].url, /^https:\/\/generativelanguage\.googleapis\.com\/v1beta\/models\/gemini-2\.5-flash:generateContent$/)
    assert.equal(seen[0].headers['x-goog-api-key'], 'gemini-secret')

    const incomplete = await askModel(config, { env: geminiEnv, allowCloud: true,
      fetchImpl: async () => jsonResponse({ candidates: [{ finishReason: 'MAX_TOKENS', content: { parts: [{ text: '{"ids":[]}' }] } }] }),
    })
    assert.equal(incomplete.ok, false)
    assert.equal(incomplete.telemetry.status, 'error')
  })

  const localEnv = { LITTLEVOICE_MODEL: 'qwen2.5:3b' }
  await withEnv(localEnv, async () => {
    const seen = []
    const fetchImpl = async (url, init) => {
      seen.push({ url, body: JSON.parse(init.body) })
      return jsonResponse({ message: { content: '{"ids":["water","milk"]}' } })
    }
    const result = await askModel(config, { env: localEnv, fetchImpl })
    assert.equal(result.ok, true)
    assert.equal(result.telemetry.provider, 'ollama')
    assert.equal(result.telemetry.providerModel, 'qwen2.5:3b')
    assert.equal(seen[0].url, 'http://127.0.0.1:11434/api/chat')
    assert.equal(seen[0].body.model, 'qwen2.5:3b')

    const invalid = await askModel(config, { env: localEnv, fetchImpl: async () => jsonResponse({}) })
    assert.equal(invalid.ok, false)
    assert.equal(invalid.telemetry.status, 'error')
  })
})

test('interpret and content routes enforce text consent before calling a cloud provider', async (t) => {
  const env = { LLM_PROVIDER: 'grok', XAI_API_KEY: 'xai-secret', LLM_MODEL: 'grok-3-mini-fast-latest' }
  let fail = false
  const calls = []
  const fetchImpl = async (url, init) => {
    calls.push({ url, init })
    if (fail) throw new Error('Network failure')
    return jsonResponse({ choices: [{ message: { content: '{"ids":["rice","food"]}' } }] })
  }
  const planOptions = []
  const generateOptions = []
  const { client } = await fixture(t, {
    ranker: (data, options) => rank(data, { ...options, env, fetchImpl }),
    personalizer: async (learning, words, options) => {
      planOptions.push(options)
      return { plan: learning.plan, recommendations: learning.recommendations, story: learning.story, model: false, telemetry: { status: 'disabled' } }
    },
    generator: async (task, payload, options) => {
      generateOptions.push(options)
      return { task, model: false, telemetry: { status: 'disabled' } }
    },
  })
  const a = client()
  await a('/state')
  const before = await a('/interpret', { text: 'ভাত', language: 'bn', context: 'kitchen' })
  assert.equal(before.model, false)
  assert.equal(before.fallback, 'disabled')
  assert.deepEqual(before.candidates.map((item) => item.id), ['food', 'rice'])
  assert.equal(calls.length, 0)
  await a('/learning/plan')
  await a('/generate', { task: 'story' })
  assert.deepEqual(planOptions.at(-1), { goal: 3, allowCloud: false })
  assert.deepEqual(generateOptions.at(-1), { allowCloud: false })

  await a('/unlock', { pin: '0851' })
  await a('/consent', { text: true, speech: false })
  const ranked = await a('/interpret', { text: 'ভাত', language: 'bn', context: 'kitchen' })
  assert.equal(ranked.model, true)
  assert.deepEqual(ranked.candidates.map((item) => item.id), ['rice', 'food'])
  assert.equal(ranked.fallback, null)
  assert.equal(JSON.stringify(ranked).includes('xai-secret'), false)
  await a('/learning/plan')
  await a('/generate', { task: 'story' })
  assert.deepEqual(planOptions.at(-1), { goal: 3, allowCloud: true })
  assert.deepEqual(generateOptions.at(-1), { allowCloud: true })

  fail = true
  const failed = await a('/interpret', { text: 'ভাত', language: 'bn', context: 'kitchen' })
  assert.equal(failed.model, false)
  assert.equal(failed.fallback, 'error')
  assert.deepEqual(failed.candidates.map((item) => item.id), ['food', 'rice'])
})
