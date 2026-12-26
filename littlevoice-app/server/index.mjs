import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { readFile, realpath } from 'node:fs/promises'
import { dirname, extname, isAbsolute, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { RequestError, protectedPaths, validate } from './input.mjs'
import { rank } from './rank.mjs'
import { personalize } from './personalize.mjs'
import { generateActivity } from './generate.mjs'
import { Households } from './store.mjs'
import { care } from './care.mjs'
import { createAdmin, maxVideo, signVideo } from './content.mjs'
import { prioritize } from './planner.mjs'
import { interpreter } from './interpreter.mjs'
import { interpretation, retrieve } from '../src/interpret.mjs'
import { baseWords } from '../src/vocabulary.mjs'
import { speechCapabilities, transcribe, speechRuntime } from './speech.mjs'
import { aiHealth } from './ai-service.mjs'
import { semanticRanks } from './retrieval.mjs'
import { assistantDocuments, createAssistant, library, listDocuments, saveVectors } from './ask.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const maxBytes = 16 * 1024
const cookieOptions = 'Path=/api; HttpOnly; SameSite=Strict'
const types = new Map(
  Object.entries({
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.avif': 'image/avif',
    '.ico': 'image/x-icon',
    '.svg': 'image/svg+xml',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.webmanifest': 'application/manifest+json',
    '.json': 'application/json',
    '.bin': 'application/octet-stream',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
  }),
)

function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(data))
}

function checkOrigin(req) {
  const { host, origin } = req.headers
  if (
    !/^(127\.0\.0\.1|localhost|\[::1\])(:\d{1,5})?$/.test(host) ||
    (origin && origin !== 'http://' + host) ||
    req.headers['sec-fetch-site'] === 'cross-site'
  ) {
    throw new RequestError('Open LittleVoice on this device.', 403)
  }
}

function cookie(req, name) {
  const prefix = name + '='
  const raw = req.headers.cookie?.split(/;\s*/).find((value) => value.startsWith(prefix))
  const value = raw?.slice(prefix.length)
  return /^[A-Za-z0-9_-]{43}$/.test(value) ? value : null
}

function setCookies(res, session) {
  const values = []
  if (session.household) values.push(`lv_home=${session.household}; Max-Age=31536000; ${cookieOptions}`)
  if (session.access !== undefined) {
    values.push(`lv_access=${session.access}; ${session.access ? '' : 'Max-Age=0; '}${cookieOptions}`)
  }
  if (values.length) res.setHeader('Set-Cookie', values)
}

async function readJson(req,limit=maxBytes) {
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new RequestError('Send JSON data.', 415)
  }
  let size = 0
  const chunks = []
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length
    if (size > limit) {
      req.resume()
      throw new RequestError('Request too large.', 413)
    }
    chunks.push(chunk)
  }
  try {
    const raw = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks))
    return JSON.parse(raw)
  } catch {
    throw new RequestError('Invalid JSON data.')
  }
}

async function servePage(req, res, distDir, path) {
  if (!['GET', 'HEAD'].includes(req.method)) throw new RequestError('Method not allowed.', 405)
  const missing = new RequestError('Page not found.', 404)
  let url
  try {
    url = decodeURIComponent(path)
  } catch {
    throw missing
  }
  if (!url.startsWith('/') || /[\\:\0]/.test(url) || url.split('/').some((part) => part.startsWith('.')))
    throw missing
  const filename = extname(url) ? url.substring(1) : 'index.html'
  const type = types.get(extname(filename))
  if (!type) throw missing
  const dir = await realpath(distDir).catch(() => null)
  if (!dir) throw new RequestError('Run npm run build first, or use the development server.', 503)
  const file = await realpath(resolve(dir, filename)).catch(() => null)
  if (!file || relative(dir, file).startsWith('..') || isAbsolute(relative(dir, file))) throw missing
  const bytes = await readFile(file).catch(() => null)
  if (!bytes) throw missing
  res.writeHead(200, { 'Content-Type': type, 'Content-Length': bytes.length })
  res.end(req.method === 'HEAD' ? undefined : bytes)
}

// Whoever can read this folder already controls the server, so a local file is enough to prove it.
function localAdminCode() {
  const filename = resolve(root, '.littlevoice/admin-code.txt')
  try {
    writeFileSync(filename, randomBytes(15).toString('base64url') + '\n', { flag: 'wx', mode: 0o600 })
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
  }
  return readFileSync(filename, 'utf8').trim()
}

export function createApp({
  databasePath = process.env.LITTLEVOICE_DB || resolve(root, '.littlevoice/data.sqlite'),
  distDir = resolve(root, 'dist'),
  now = Date.now,
  ranker = rank,
  planner = prioritize,
  personalizer = personalize,
  generator = generateActivity,
  transcriber = transcribe,
  ai = { health: aiHealth, semanticRanks },
  assistant = createAssistant(),
  adminCode = process.env.LITTLEVOICE_ADMIN_CODE,
} = {}) {
  if (databasePath !== ':memory:') {
    mkdirSync(dirname(databasePath), { recursive: true, mode: 0o700 })
    mkdirSync(resolve(root,'.littlevoice'), {recursive:true,mode:0o700})
  }
  if (adminCode && adminCode.length < 12) throw new Error('Use an administrator code with at least 12 characters.')
  if (!adminCode && databasePath !== ':memory:') adminCode = localAdminCode()
  const db = new Households(databasePath)
  const admin = createAdmin(db.db, adminCode)
  db.prune(now())

  const budgets = new Map()
  let activeProviders = 0
  function limitProvider(owner, time) {
    for (const [id, entry] of budgets) if (time - entry.start >= 60000 && !entry.active) budgets.delete(id)
    const entry = budgets.get(owner) || { start: time, count: 0, active: 0 }
    if (activeProviders >= 4 || entry.count >= 20 || entry.active >= 2 || (!budgets.has(owner) && budgets.size >= 1024))
      throw new RequestError('Please wait before trying again.', 429)
    entry.count++
    entry.active++
    activeProviders++
    budgets.set(owner, entry)
    return () => { entry.active--; activeProviders-- }
  }

  async function handle(req, res) {
    checkOrigin(req)
    const url = req.url.split('?')[0]
    if (!url.startsWith('/api/')) return servePage(req, res, distDir, url)
    const path = url.substring(4)
    if (path.startsWith('/admin/')) return handleAdmin(req, res, path)
    if (path.startsWith('/sign/')) {
      if (req.method !== 'GET') throw new RequestError('Method not allowed.', 405)
      return sendVideo(res, signVideo(db.db, path.slice(6)))
    }
    const reading = path === '/state' || path === '/learning/plan' || path === '/speech/status' || path === '/ai/status' || path === '/runtime'
    if (path === '/runtime' && req.method === 'GET') return send(res, 200, { application: 'littlevoice', version: 'recovery-v1', instance: process.env.LITTLEVOICE_RUN_ID || null })
    if (req.method !== (reading ? 'GET' : 'POST')) throw new RequestError('Method not allowed.', 405)
    const panel=path.startsWith('/care/')?care:path.startsWith('/speech/') && !['/speech/status','/speech/transcribe'].includes(path)?interpreter:path.startsWith('/ask/') && path!=='/ask/question'?assistantDocuments:null
    const media=['/event','/word','/speech/review','/routines','/ask/add'].includes(path)
    const body=reading ? {} : await readJson(req, path === '/speech/transcribe' ? 1281000 : (media ? 512*1024 : maxBytes))
    if(media && !body?.detail?.audio && !body?.audio && !body?.photo && !['/routines','/ask/add'].includes(path) && Buffer.byteLength(JSON.stringify(body))>maxBytes)
      throw new RequestError('Request too large.',413)
    const data = reading || panel ? body : validate(path,body)
    const time = now()
    const home = cookie(req, 'lv_home')
    const access = cookie(req, 'lv_access')
    function checkProfile(session) {
      const expected=req.headers['x-lv-child']
      if(expected!==undefined && expected!==session.id && path!=='/lock')
        throw new RequestError('The active child has changed. Reload this page.',409)
    }
    if (path === '/speech/status') {
      const session = db.session(home, access, time, false)
      if (!session.unlocked) throw new RequestError('Unlock caregiver access first.', 403)
      return send(res, 200, { ...(await speechRuntime(process.env)), consent: db.consent(session.id) })
    }
    if (path === '/ai/status') {
      const session = db.session(home, access, time, false)
      if (!session.unlocked) throw new RequestError('Unlock caregiver access first.', 403)
      const localAi = await ai.health({ env: process.env }).catch(() => ({ ok: false }))
      return send(res, 200, { speech: await speechRuntime(process.env), localAi, noPaidApis: process.env.LITTLEVOICE_NO_PAID_APIS === '1', storage: {
        db: databasePath,
        aiModelsDir: process.env.LITTLEVOICE_AI_MODELS_DIR || null,
        aiCacheDir: process.env.LITTLEVOICE_AI_CACHE_DIR || null,
        aiMediaDir: process.env.LITTLEVOICE_AI_MEDIA_DIR || null,
      } })
    }
    function keepVectors(permitted) {
      return (forms) => {
        permitted()
        db.transact(() => saveVectors(db.db, forms))
      }
    }
    function activeSession() {
      const session = db.session(home, access, now(), false)
      if (!req.headers['x-lv-child']) throw new RequestError('Active child is required.', 409)
      checkProfile(session)
      return session
    }
    if (path === '/speech/transcribe') {
      const session = activeSession()
      function permitted() {
        const current = activeSession()
        if (current.id !== session.id) throw new RequestError('The active child has changed.', 409)
        const state = db.snapshot(current, now())
        if (!state.mic || !state.consent.record) throw new RequestError('A caregiver must enable microphone use and recording permission first.', 403)
      }
      permitted()
      if (speechCapabilities(process.env).stt.provider !== 'faster-whisper')
        throw new RequestError('Local speech recognition is unavailable.', 503)
      const release = limitProvider(session.id, time)
      try {
        const result = await transcriber(data)
        permitted()
        return send(res, 200, result)
      } finally { release() }
    }
    if (path === '/ask/question') {
      const session = activeSession()
      const personal = db.consent(session.id).assistant
      function permitted() {
        const current = activeSession()
        if (!current.unlocked) throw new RequestError('Unlock caregiver access first.', 403)
        if (current.id !== session.id) throw new RequestError('The active child has changed.', 409)
        const consent = db.consent(session.id)
        if (personal && !consent.assistant) throw new RequestError('The assistant permission changed.', 403)
        return consent
      }
      const consent = permitted()
      const release = limitProvider(session.id, time)
      try {
        const passages = db.transact(() => {
          db.prune(time)
          db.db.prepare('INSERT INTO audit(owner,path,at) VALUES(?,?,?)').run(session.id, path, time)
          return library(db.db, session.id, consent, time)
        })
        const { name } = db.db.prepare('SELECT name FROM households WHERE id=?').get(session.id)
        return send(res, 200, await assistant.answer({ ...data, name, passages, permitted, store: keepVectors(permitted) }))
      } finally { release() }
    }
    if (path === '/interpret') {
      const session = activeSession()
      const release = limitProvider(session.id, time)
      try {
        const words = [...baseWords, ...db.words(session.id)]
        const semanticPromise = ai.semanticRanks(data.text, words, data.context, { env: process.env }).catch(() => ({ status: 'error' }))
        let candidates = retrieve(data.text, words, data.context)
        const semantic = await semanticPromise
        const ids = [...new Set([...candidates.map(w => w.id), ...(semantic.ids || [])])]
        candidates = ids.map(id => words.find(w => w.id === id)).filter(Boolean).slice(0, 5)
        activeSession()
        const allowCloud = db.consent(session.id).text === true
        let ranked
        if (candidates.length > 1) {
          ranked = await ranker({ text: data.text, candidates: candidates.map(({ id, en, bn, alias }) => ({ id, en, bn, alias })) }, { allowCloud }).catch(() => ({ model: false }))
        }
        activeSession()
        if (allowCloud && !db.consent(session.id).text) throw new RequestError('Text processing permission changed.', 403)
        const result = interpretation(data.text, [...baseWords, ...db.words(session.id)], data.language, data.context,
          ranked?.model ? ranked.ids : undefined, candidates.map(w => w.id))
        return send(res, 200, { ...result, fallback: result.model ? null : (ranked?.telemetry?.status || 'disabled'), retrieval: { semantic: semantic.status || 'skipped' } })
      } finally { release() }
    }
    if (path === '/rank') {
      const session = db.session(home, access, time, false)
      checkProfile(session)
      db.checkShortlist(session.id, data)
      const release = limitProvider(session.id, time)
      try { return send(res, 200, await ranker(data, { allowCloud: db.consent(session.id).text })) }
      finally { release() }
    }
    if (path === '/learning/plan' || path === '/generate') {
      const { session, state } = db.transact(() => {
        const session = db.session(home, access, time, reading)
        checkProfile(session)
        db.prune(time)
        return { session, state: db.snapshot(session, time) }
      })
      setCookies(res, session)
      const allowCloud = db.consent(session.id).text
      // Only IDs and wording reach these helpers. Photos and recordings stay in the database.
      const { learning, goal } = state
      const words = state.words.map(({ id, en, bn, alias, icon }) => ({ id, en, bn, alias, icon }))
      return send(
        res,
        200,
        reading
          ? await personalizer(learning, words, { goal, allowCloud })
          : await generator(data.task, { learning, words, goal }, { allowCloud }),
      )
    }

    const result = db.transact(() => {
      const session = db.session(home, access, time, reading)
      checkProfile(session)
      if ((panel || protectedPaths.has(path)) && !session.unlocked) {
        throw new RequestError('Unlock caregiver access first.', 403)
      }
      db.prune(time)
      if(panel || protectedPaths.has(path) || path==='/unlock'){
        db.db.prepare('INSERT INTO audit(owner,path,at) VALUES(?,?,?)').run(session.id,path,time)
      }
      if(panel) return {session,state:panel(db.db,session.id,path,data,time,db.consent(session.id),session.account)}
      if (path === '/unlock') {
        const failure = db.unlock(session, data.pin, time)
        if (failure) return failure
      } else if (path === '/lock') {
        db.lock(session)
      } else if (path === '/reset') {
        db.reset(session, time)
      } else if (path.startsWith('/child/')){
        db.selectChild(session,path,data)
      } else if (!reading && path!=='/refresh') {
        db.update(session.id, path, data, time)
      }
      return { session, state: db.snapshot(session,time) }
    })
    if (result instanceof RequestError) throw result
    setCookies(res, result.session)
    if (path === '/care/propose') {
      const { proposals, goal } = result.state
      return send(res, 200, await planner(proposals, goal))
    }
    if (path === '/ask/list') void assistant.warm?.()
    if (path === '/ask/add') {
      // The document is saved already. If no model answers now, the next question tries again.
      const { id } = result.session
      const permitted = () => {
        if (!db.consent(id).assistant) throw new RequestError('The assistant permission changed.', 403)
      }
      const documents = library(db.db, id, db.consent(id), time).filter((passage) => passage.kind === 'document')
      await assistant.index(documents, keepVectors(permitted))
      return send(res, 200, listDocuments(db.db, id, db.consent(id)))
    }
    send(res, 200, result.state)
  }

  function sendVideo(res, { type, video }) {
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': video.length })
    res.end(video)
  }

  async function handleAdmin(req, res, path) {
    const token = cookie(req, 'lv_admin')
    if (req.method === 'GET' && path.startsWith('/admin/sign/')) {
      admin.authorize(token, now())
      return sendVideo(res, signVideo(db.db, path.slice(12), true))
    }
    if (req.method !== 'POST') throw new RequestError('Method not allowed.', 405)
    // Check the session before buffering a large upload.
    const upload = path === '/admin/sign-add'
    if (upload) admin.authorize(token, now())
    const body = await readJson(req, upload ? maxVideo * 1.4 : maxBytes)
    const { session, state } = db.transact(() => admin.run(path, body, token, now()))
    if (session !== undefined)
      res.setHeader('Set-Cookie', `lv_admin=${session}; ${session ? '' : 'Max-Age=0; '}Path=/api/admin; HttpOnly; SameSite=Strict`)
    send(res, 200, state)
  }

  const server = createServer({ requestTimeout: 15_000 }, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader('Permissions-Policy', 'camera=(self), geolocation=(), microphone=(self)')
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; form-action 'self'",
    )
    try {
      await handle(req, res)
    } catch (error) {
      if (error instanceof RequestError) send(res, error.status, { error: error.message })
      else send(res, 500, { error: 'Unable to complete this request.' })
    }
  })
  server.on('close', () => db.close())
  return server
}

function loadEnvFile(path) {
  if (!existsSync(path)) return
  const text = readFileSync(path, 'utf8').replace(/^\uFEFF/, '')
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue
    const index = line.indexOf('=')
    if (index < 1) continue
    const key = line.slice(0, index).trim()
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key) || process.env[key] !== undefined) continue
    let value = line.slice(index + 1).trim()
    if (/^(['"]).*\1$/.test(value)) value = value.slice(1, -1)
    process.env[key] = value
  }
}

if (import.meta.main) {
  loadEnvFile(resolve(root, '../.env'))
  loadEnvFile(resolve(root, '.env'))
  for (const key of ['LITTLEVOICE_AI_MODELS_DIR', 'LITTLEVOICE_AI_CACHE_DIR', 'LITTLEVOICE_AI_MEDIA_DIR', 'LITTLEVOICE_AI_VENV']) {
    const value = process.env[key]
    const drive = /^[A-Za-z]:[\\/]/.test(value || '')
    if (value && !drive) console.warn(`Warning: ${key} is not an absolute drive path.`)
  }
  const server = createApp()
  server.listen(Number(process.env.PORT ?? 4173), '127.0.0.1', () => {
    console.log(`LittleVoice running at http://127.0.0.1:${server.address().port}`)
    if (!process.env.LITTLEVOICE_ADMIN_CODE && process.env.LITTLEVOICE_DB !== ':memory:')
      console.log('Administrator code: .littlevoice/admin-code.txt')
  })
}
