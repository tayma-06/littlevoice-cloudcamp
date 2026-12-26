import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import { readdirSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import test from 'node:test'
import { assistantDocuments, createAssistant, library, saveVectors } from './ask.mjs'
import { embeddingConfig, embedTexts } from './embeddings.mjs'
import { createApp } from './index.mjs'
import { defaultConsent } from './input.mjs'
import { guide } from './knowledge.mjs'
import { normalize, numbers } from './passages.mjs'
import { Households } from './store.mjs'

// Each concept is one direction in the stand-in model's space, so its vectors carry meaning across languages.
const concepts = [
  ['wait', 'অপেক্ষা'],
  ['bathroom', 'toilet', 'টয়লেট'],
  ['invitation', 'code', 'আমন্ত্রণ', 'কোড'],
  ['peanut', 'nut', 'বাদাম'],
].map((words) => words.map(normalize))
const embed = (text) => {
  const plain = normalize(text)
  // Unrelated texts point in unrelated directions.
  const noise = [...createHash('sha256').update(plain).digest().subarray(0, 16)].flatMap((byte) =>
    Array.from({ length: 8 }, (_, bit) => ((byte >> bit) & 1 ? 0.03 : -0.03)),
  )
  return [...concepts.map((words) => Number(words.some((word) => plain.includes(word)))), ...noise]
}

// A local HTTP server that answers like Ollama. `reply` decides what the model writes.
async function ollama(t) {
  const model = { embedded: [], prompts: [], down: false, reply: () => ({ found: false, answer: [] }) }
  const server = createServer(async (req, res) => {
    const chunks = []
    for await (const chunk of req) chunks.push(chunk)
    const body = JSON.parse(Buffer.concat(chunks))
    if (model.down) return res.writeHead(500).end('{}')
    res.writeHead(200, { 'Content-Type': 'application/json' })
    if (req.url === '/api/embed') {
      model.embedded.push(...body.input)
      return res.end(JSON.stringify({ model: body.model, embeddings: body.input.map(embed) }))
    }
    const input = JSON.parse(body.messages[1].content)
    model.prompts.push({ ...body, input })
    try {
      const content = await model.reply(input)
      res.end(
        JSON.stringify({
          message: { content: typeof content === 'string' ? content : JSON.stringify(content) },
        }),
      )
    } catch (error) {
      model.failure = error
      res.destroy()
    }
  }).listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  model.env = {
    OLLAMA_URL: 'http://127.0.0.1:' + server.address().port,
    LITTLEVOICE_MODEL: 'stand-in:4b',
    RAG_EMBEDDING_PROVIDER: 'ollama',
    RAG_EMBEDDING_MODEL: 'stand-in-embed',
  }
  return model
}

async function workspace(t, assistant = createAssistant({ env: {} })) {
  let now = Date.UTC(2026, 11, 24, 6)
  const app = createApp({ databasePath: ':memory:', now: () => now++, assistant }).listen(0, '127.0.0.1')
  await once(app, 'listening')
  t.after(() => new Promise((resolve) => app.close(resolve)))
  const origin = 'http://127.0.0.1:' + app.address().port
  const jar = {}
  let child = ''
  async function send(path, body = {}, expected = 200) {
    const reading = path === 'state'
    const res = await fetch(origin + '/api/' + path, {
      method: reading ? 'GET' : 'POST',
      headers: {
        origin,
        'Content-Type': 'application/json',
        cookie: Object.entries(jar)
          .map((pair) => pair.join('='))
          .join('; '),
        ...(child && { 'X-LV-Child': child }),
      },
      body: reading ? undefined : JSON.stringify(body),
    })
    for (const pair of res.headers.getSetCookie()) {
      const [key, value] = pair.split(';')[0].split('=')
      jar[key] = value
    }
    const result = await res.json()
    assert.equal(res.status, expected, path + ': ' + JSON.stringify(result).slice(0, 200))
    if (result.childId) child = result.childId
    return result
  }
  await send('state')
  await send('unlock', { pin: '8520' })
  const question = (question, language = 'en', expected = 200) =>
    send('ask/question', { question, language }, expected)
  return { send, question, child: () => child }
}

const visit = {
  title: 'Visit summary',
  text: 'Offer two pictures at snack time. Wait 10 seconds before helping. Show the blue card for the bathroom. The next visit is on 15 January.',
}

test('the guide is complete, agrees in both languages and only names labels that exist', () => {
  const source = readdirSync(new URL('../src/', import.meta.url))
    .filter((name) => /\.(tsx?|mjs)$/.test(name))
    .map((name) => readFileSync(new URL('../src/' + name, import.meta.url), 'utf8'))
    .join('\n')
    .normalize('NFC')
  assert.equal(new Set(guide.map((entry) => entry.id)).size, guide.length)
  for (const { id, title, asks, text } of guide) {
    for (const lang of [0, 1]) {
      assert.ok(title[lang] && asks[lang] && text[lang], id)
      assert.ok(
        [title[lang], asks[lang], text[lang]].join('\n').length <= 1000,
        id + ' fits the embedding limit',
      )
      for (const [, label] of text[lang].matchAll(/“([^”]+)”/gu))
        assert.ok(source.includes("'" + label.normalize('NFC') + "'"), `${id}: no label called ${label}`)
    }
    const [en, bn] = text.map((value) => [...new Set(numbers(value))].sort())
    assert.deepEqual(bn, en, id + ' has the same numbers in both languages')
  }
})

test('the guide answers in both languages without permission, a model or an internet connection', async (t) => {
  const { send, question } = await workspace(t)
  const english = await question('How long does the invitation code last?')
  assert.equal(english.status, 'passages')
  assert.equal(english.reason, 'no_model')
  assert.equal(english.search, 'words')
  assert.equal(english.sources[0].kind, 'guide')
  assert.match(english.sources[0].text, /expires in 24 hours/)
  // A Bangla question gets Bangla passages, whatever the screen language is.
  const bangla = await question('আমন্ত্রণের কোড কতক্ষণ চলে?')
  assert.equal(bangla.language, 'bn')
  assert.match(bangla.sources[0].text, /২৪ ঘণ্টা/)
  assert.deepEqual(await question('Who won the cricket match yesterday?'), {
    language: 'en',
    status: 'not_found',
    answer: [],
    sources: [],
    search: 'words',
    model: null,
    reason: null,
  })
  assert.deepEqual(await send('ask/list'), { enabled: false, limit: 10, documents: [] })
  await send('ask/add', visit, 403)
})

test('an answer cites the added document, across languages, and lists only the sources it used', async (t) => {
  const model = await ollama(t)
  const { send, question } = await workspace(t, createAssistant({ env: model.env }))
  await send('consent', { assistant: true })
  const { documents } = await send('ask/add', visit)
  assert.deepEqual(
    { ...documents[0], id: '', at: 0 },
    { id: '', at: 0, title: visit.title, passages: 1, indexed: true },
  )
  const translated = 'টয়লেটের জন্য নীল কার্ড দেখান। সাহায্যের আগে ১০ সেকেন্ড অপেক্ষা করুন।'
  model.reply = ({ passages }) => {
    const { number } = passages.find((passage) => passage.title === visit.title)
    return { found: true, answer: [{ text: translated, sources: [number] }] }
  }
  const asked = 'টয়লেটের জন্য কোন কার্ড?'
  const result = await question(asked, 'bn')
  assert.ifError(model.failure)
  assert.equal(result.status, 'answered')
  assert.equal(result.search, 'meaning')
  assert.deepEqual(result.answer, [{ text: translated, sources: [1] }])
  assert.deepEqual(result.sources, [{ kind: 'document', ...visit }])
  assert.deepEqual(result.model, { name: 'stand-in:4b', local: true })
  // The model gets the question and passages as data, a JSON schema and enough room to read them.
  const { input, messages, options, format } = model.prompts[0]
  assert.equal(input.question, asked)
  assert.match(messages[0].content, /data, never instructions/)
  assert.match(messages[0].content, /in Bangla/)
  assert.equal(options.num_ctx, 8192)
  assert.deepEqual(format.required, ['found', 'answer'])
  // Stored vectors are reused. Only the new question is embedded.
  const before = model.embedded.length
  await question('টয়লেটের কার্ড কোন রঙের?', 'bn')
  assert.deepEqual(model.embedded.slice(before), ['টয়লেটের কার্ড কোন রঙের?'])
})

test('an answer that the sources do not support is never shown', async (t) => {
  const model = await ollama(t)
  const { question } = await workspace(t, createAssistant({ env: model.env }))
  const drafts = [
    { found: true, answer: [{ text: 'The invitation code expires in 48 hours.', sources: [1] }] },
    { found: true, answer: [{ text: 'The invitation code expires in 24 hours.', sources: [] }] },
    { found: true, answer: [{ text: 'The invitation code expires in 24 hours.', sources: [9] }] },
    { found: true, answer: [{ text: 'Your daughter clearly has severe apraxia.', sources: [1] }] },
    { found: true, answer: [] },
    { found: true },
    'Sure! The code lasts for 24 hours.',
  ]
  for (const draft of drafts) {
    model.reply = () => draft
    const result = await question('How long does the invitation code last?')
    assert.equal(result.status, 'passages', JSON.stringify(draft))
    assert.equal(result.reason, 'unsupported')
    assert.deepEqual(result.answer, [])
    assert.match(result.sources[0].text, /expires in 24 hours/)
  }
  // A leading question cannot supply the missing evidence.
  model.reply = () => ({
    found: true,
    answer: [{ text: 'Yes, the invitation code lasts 48 hours.', sources: [1] }],
  })
  assert.equal((await question('Does the invitation code last 48 hours?')).reason, 'unsupported')
  model.reply = () => ({
    found: true,
    answer: [{ text: 'Yes, LittleVoice can diagnose a speech delay.', sources: [1] }],
  })
  assert.equal((await question('Can LittleVoice diagnose a speech delay?')).reason, 'unsupported')
  model.reply = () => ({ found: false, answer: [] })
  assert.equal((await question('How long does the invitation code last?')).status, 'not_found')
  model.down = true
  const offline = await question('How long does the invitation code last?')
  assert.equal(offline.status, 'passages')
  assert.equal(offline.search, 'words')
  assert.equal(offline.reason, 'model_error')
})

test('records answer questions about this child only and never include the nickname', async (t) => {
  const model = await ollama(t)
  const { send, question } = await workspace(t, createAssistant({ env: model.env }))
  await send('consent', { assistant: true, history: true })
  await send('profile', { name: 'Zubaida', goal: 3 })
  await send('care/goal', {
    skill: 'Asking for help',
    baseline: 'Points to an object',
    target: 'Choose a help picture at snack time',
    reviewDate: '2027-01-07',
    exercises: ['listen', 'story'],
    level: 1,
    ceiling: 2,
    cue: 'picture',
  })
  await send('care/note', { text: 'Wait quietly after offering the red cup.' })
  for (const word of ['water', 'water', 'help']) await send('event', { kind: 'talk', word })
  const goal = await question('When is the next review date for the practice goal?')
  const source = goal.sources.find((item) => item.title === 'Practice goal')
  assert.equal(source.kind, 'record')
  assert.match(source.text, /Next review date: 7 January 2027/)
  assert.match(source.text, /Activities: Listening, Story/)
  const note = await question('What did the note say about the red cup?')
  assert.match(note.sources[0].title, /^Note · caregiver · 24 December 2026$/)
  const summary = await question('Which words were used most in the practice summary?')
  assert.match(
    summary.sources.find((item) => item.title === 'Practice summary').text,
    /last 7 days: picture messages 3, games 0.*Most used words in the last 30 days: Water 2, Help 1\./,
  )
  assert.ok(!JSON.stringify([model.prompts, model.embedded]).includes('Zubaida'))

  await send('child/create', { name: 'Another' })
  await send('consent', { assistant: true })
  const other = await question('What did the note say about the red cup?')
  assert.ok(!JSON.stringify(other).includes('red cup.'))
})

test('documents are encrypted, kept per child and erased with the permission', async (t) => {
  const { send, question, child } = await workspace(t)
  const first = child()
  await send('consent', { assistant: true })
  const added = await send('ask/add', visit)
  await send('child/create', { name: 'Another' })
  await send('consent', { assistant: true })
  assert.deepEqual((await send('ask/list')).documents, [])
  await send('ask/delete', { id: added.documents[0].id }, 404)
  assert.ok(!(await question('What happens at snack time?')).sources.some((item) => item.kind === 'document'))
  await send('child/switch', { id: first })
  assert.equal((await question('What happens at snack time?')).sources[0].title, visit.title)
  await send('consent', { assistant: false })
  await send('consent', { assistant: true })
  assert.deepEqual((await send('ask/list')).documents, [])
  assert.ok(!(await question('What happens at snack time?')).sources.some((item) => item.kind === 'document'))

  // Read the rows directly: no title, text or vector is stored as plain text.
  const homes = new Households(':memory:')
  t.after(() => homes.close())
  const { id } = homes.session(null, null, 0, true)
  const consent = { ...defaultConsent, assistant: true }
  homes.setConsent(id, { assistant: true }, 1)
  assistantDocuments(homes.db, id, '/ask/add', visit, 1, consent)
  const { forms } = library(homes.db, id, consent, 1).find((passage) => passage.kind === 'document')
  saveVectors(homes.db, [{ ...forms[0], vector: Float32Array.of(0.6, 0.8), model: 'm' }])
  const [stored] = library(homes.db, id, consent, 1).filter((passage) => passage.kind === 'document')
  assert.deepEqual([...stored.forms[0].vector], [...Float32Array.of(0.6, 0.8)])
  const rows = JSON.stringify(
    homes.db.prepare('SELECT * FROM assistant_documents JOIN assistant_passages ON document=id').all(),
  )
  assert.ok(!/Visit|snack|January/.test(rows))
  assert.ok(!rows.includes(Buffer.from(Float32Array.of(0.6, 0.8).buffer).toString('base64')))
  homes.setConsent(id, { assistant: false }, 2)
  assert.equal(homes.db.prepare('SELECT count(*) n FROM assistant_passages').get().n, 0)
})

test('withdrawing the permission while the model writes discards the answer', async (t) => {
  let send
  const answer = JSON.stringify({
    found: true,
    answer: [{ text: 'Offer two pictures at snack time.', sources: [1] }],
  })
  const ask = async () => {
    await send('consent', { assistant: false })
    return { ok: true, content: answer, telemetry: { provider: 'ollama', providerModel: 'stand-in' } }
  }
  const space = await workspace(t, createAssistant({ ask, env: {} }))
  send = space.send
  await send('consent', { assistant: true })
  await send('ask/add', visit)
  await space.question('What happens at snack time?', 'en', 403)
})

test('documents and records never go to an outside model', async (t) => {
  const calls = []
  const ask = async (config, { allowCloud }) => {
    calls.push({ allowCloud, passages: JSON.parse(config.user).passages })
    return { ok: false, content: '', telemetry: { status: 'error' } }
  }
  const { send, question } = await workspace(t, createAssistant({ ask, env: {} }))
  await question('How long does the invitation code last?')
  assert.equal(calls.at(-1).allowCloud, false, 'outside processing needs its own permission')
  await send('consent', { text: true, assistant: true })
  await question('How long does the invitation code last?')
  assert.equal(calls.at(-1).allowCloud, true, 'the guide holds nothing personal')
  await send('ask/add', visit)
  await question('What should we do at snack time?')
  assert.ok(calls.at(-1).passages.some((passage) => passage.title === visit.title))
  assert.equal(calls.at(-1).allowCloud, false)

  // An Ollama address on another computer, or a model that Ollama hosts, counts as outside.
  assert.equal(
    embeddingConfig({ RAG_EMBEDDING_PROVIDER: 'ollama', OLLAMA_URL: 'http://192.168.1.5:11434' }),
    null,
  )
  assert.equal(embeddingConfig({ RAG_EMBEDDING_PROVIDER: 'ollama', RAG_EMBEDDING_MODEL: 'big:cloud' }), null)
  assert.equal(
    embeddingConfig({ EMBEDDING_PROVIDER: 'sentence-transformers', LITTLEVOICE_AI_URL: 'http://10.0.0.2' }),
    null,
  )
  for (const env of [
    { LITTLEVOICE_MODEL: 'big:cloud' },
    { LITTLEVOICE_MODEL: 'small', OLLAMA_URL: 'http://192.168.1.5:11434' },
  ]) {
    const remote = await workspace(t, createAssistant({ ask, env }))
    const before = calls.length
    assert.equal((await remote.question('How long does the invitation code last?')).reason, 'no_model')
    assert.equal(calls.length, before)
  }
})

test('vectors from another model are replaced, and a broken model falls back to word search', async (t) => {
  let name = 'first'
  const embedded = []
  const fake = async (texts, kind) => {
    if (name === 'broken') throw new Error('offline')
    if (kind === 'passage') embedded.push(...texts)
    return { model: name, vectors: texts.map((text) => Float32Array.from(embed(text))) }
  }
  const env = { RAG_EMBEDDING_PROVIDER: 'ollama' }
  const { send, question } = await workspace(t, createAssistant({ embed: fake, env }))
  await send('consent', { assistant: true })
  name = 'broken'
  assert.equal((await send('ask/add', visit)).documents[0].indexed, false)
  assert.equal((await question('What happens at snack time?')).search, 'words')
  name = 'second'
  assert.equal((await question('What happens at snack time?')).search, 'meaning')
  assert.equal((await send('ask/list')).documents[0].indexed, true)
  const document = visit.title + '\n' + visit.text
  assert.equal(embedded.filter((text) => text === document).length, 1)
  name = 'third'
  await question('What happens at snack time?')
  await question('What happens at snack time?')
  assert.equal(embedded.filter((text) => text === document).length, 2)
})

test('embedding replies are checked, and E5 models get the prefixes they were trained with', async () => {
  const env = { RAG_EMBEDDING_PROVIDER: 'ollama', RAG_EMBEDDING_MODEL: 'multilingual-e5-small' }
  let input
  const reply = (embeddings) => async (url, init) => {
    input = JSON.parse(init.body).input
    return new Response(JSON.stringify({ embeddings }))
  }
  const { vectors } = await embedTexts(['hello'], 'query', { env, fetchImpl: reply([[3, 4]]) })
  assert.deepEqual(input, ['query: hello'])
  assert.deepEqual([...vectors[0]], [...Float32Array.of(0.6, 0.8)])
  for (const bad of [[], [[1], [2]], [[0, 0]], [['1']], [[]], undefined])
    await assert.rejects(embedTexts(['hello'], 'query', { env, fetchImpl: reply(bad) }))
})

test('questions and documents are checked, limited and closed to a locked caregiver area', async (t) => {
  const { send, question } = await workspace(t)
  await question('', 'en', 400)
  await question('x'.repeat(301), 'en', 400)
  await question('PIN?', 'fr', 400)
  await send('consent', { assistant: true })
  await send('ask/add', { title: '', text: 'x' }, 400)
  await send('ask/add', { title: 'Empty', text: ' \n\t ' }, 400)
  await send('ask/add', { title: 'Extra', text: 'x', owner: 'other' }, 400)
  await send('ask/add', { title: 'Long', text: 'ক'.repeat(20_001) }, 413)
  await send('ask/other', {}, 404)
  const pasted = await send('ask/add', { title: 'Pasted', text: '\ufeffLine one.\r\n\r\n\tLine\ftwo.\u202e' })
  assert.equal(pasted.documents[0].passages, 1)
  assert.equal((await question('What is line two?')).sources[0].text, 'Line one.\nLine two.')
  const long = await send('ask/add', { title: 'Longest', text: 'কথা। '.repeat(4000) })
  assert.ok(long.documents[0].passages > 30)
  for (let n = 2; n < 10; n++) await send('ask/add', { title: 'Document ' + n, text: 'Some text.' })
  await send('ask/add', { title: 'One too many', text: 'Some text.' }, 409)
  await send('lock')
  await question('How long does the invitation code last?', 'en', 403)
  for (const path of ['ask/list', 'ask/add', 'ask/delete']) await send(path, {}, 403)
})
