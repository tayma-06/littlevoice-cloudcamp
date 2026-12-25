import { interpretation, retrieve } from '../src/interpret.mjs'
import { baseWords } from '../src/vocabulary.mjs'
import { speechCapabilities, transcribe, synthesize, speechRuntime } from './speech.mjs'
import { aiHealth } from './ai-service.mjs'
import { createServer } from 'node:http'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { readFile, realpath } from 'node:fs/promises'
import { dirname, extname, isAbsolute, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { RequestError, protectedPaths, validate } from './input.mjs'
import { rank } from './rank.mjs'
import { personalize } from './personalize.mjs'
import { generateActivity } from './generate.mjs'
import { Households } from './store.mjs'
import { semanticRanks } from './retrieval.mjs'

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
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.mp4': 'video/mp4',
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

async function readJson(req, limit = maxBytes) {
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
  const range = req.headers.range
  const match = /^bytes=(\d*)-(\d*)$/.exec(range || '')
  if (match && (match[1] || match[2])) {
    const start = match[1] ? Number(match[1]) : Math.max(0, bytes.length - Number(match[2]))
    const end = match[1] && match[2] ? Math.min(bytes.length - 1, Number(match[2])) : bytes.length - 1
    if (start >= bytes.length || end < start) {
      res.writeHead(416, { 'Content-Range': 'bytes */' + bytes.length })
      res.end()
      return
    }
    const chunk = bytes.subarray(start, end + 1)
    res.writeHead(206, {
      'Content-Type': type,
      'Content-Range': 'bytes ' + start + '-' + end + '/' + bytes.length,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunk.length,
    })
    res.end(req.method === 'HEAD' ? undefined : chunk)
    return
  }
  res.writeHead(200, {
    'Content-Type': type,
    'Content-Length': bytes.length,
    'Accept-Ranges': 'bytes',
  })
  res.end(req.method === 'HEAD' ? undefined : bytes)
}

export function createApp({
  databasePath = process.env.LITTLEVOICE_DB || resolve(root, '.littlevoice/data.sqlite'),
  distDir = resolve(root, 'dist'),
  now = Date.now,
  ranker = rank,
  personalizer = personalize,
  generator = generateActivity,
  transcriber = transcribe,
  synthesizer = synthesize,
  ai = { health: aiHealth, semanticRanks },
} = {}) {
  if (databasePath !== ':memory:') mkdirSync(dirname(databasePath), { recursive: true, mode: 0o700 })
  const db = new Households(databasePath)
  db.prune(now())

  const budgets = new Map()
  function limitProvider(owner, time) {
    for (const [id, entry] of budgets) if (time - entry.start >= 60000) budgets.delete(id)
    const entry = budgets.get(owner) || { start: time, count: 0, active: 0 }
    if (entry.count >= 20 || entry.active >= 2 || (!budgets.has(owner) && budgets.size >= 1024))
      throw new RequestError('Please wait before trying again.', 429)
    entry.count++
    entry.active++
    budgets.set(owner, entry)
    return () => { entry.active-- }
  }

  async function handle(req, res) {
    checkOrigin(req)
    const url = req.url.split('?')[0]
    if (!url.startsWith('/api/')) return servePage(req, res, distDir, url)
    const path = url.substring(4)
    const reading = path === '/state' || path === '/learning/plan' || path === '/speech/status' || path === '/ai/status'
    if (req.method !== (reading ? 'GET' : 'POST')) throw new RequestError('Method not allowed.', 405)
    const data = reading ? {} : validate(path, await readJson(req, path === '/speech/transcribe' ? 4 * 1024 * 1024 + 1024 : maxBytes))
    const time = now()
    const home = cookie(req, 'lv_home')
    const access = cookie(req, 'lv_access')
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
    if (path === '/speech/transcribe' || path === '/speech/synthesize') {
      const session = db.session(home, access, time, false)
      const state = db.snapshot(session, time)
      const caps = speechCapabilities(process.env)
      const isLocalStt = path.endsWith('transcribe') && caps.stt.provider === 'faster-whisper'
      const needsSpeechConsent = path.endsWith('synthesize') ? true : !isLocalStt
      if ((needsSpeechConsent && !state.consent.speech) || (path.endsWith('transcribe') && !state.mic))
        throw new RequestError(path.endsWith('transcribe') ? 'A caregiver must enable microphone use (and speech consent for cloud STT) first.' : 'A caregiver must enable speech voice service first.', 403)
      const release = limitProvider(session.id, time)
      try {
        const result = await (path.endsWith('transcribe') ? transcriber(data) : synthesizer(data))
        // Discard output if the household was reset or consent was revoked in flight.
        const currentConsent = db.consent(session.id)
        if (path.endsWith('synthesize') && !currentConsent.speech) throw new RequestError('Speech service is disabled.', 403)
        if (path.endsWith('transcribe') && !isLocalStt && !currentConsent.speech) throw new RequestError('Cloud speech is disabled.', 403)
        return send(res, 200, result)
      } finally { release() }
    }
    if (path === '/interpret') {
      const session = db.session(home, access, time, false)
      const words = [...baseWords, ...db.words(session.id)]
      let candidates = retrieve(data.text, words, data.context)
      let semantic = { status: 'skipped' }
      if (candidates.length < 3) {
        semantic = await ai.semanticRanks(data.text, words, data.context, { env: process.env }).catch((e) => ({ status: 'error', error: e?.message || 'error' }))
        if (semantic.ids?.length) {
          const merged = [...new Set([...candidates.map(w => w.id), ...semantic.ids])]
          candidates = merged.map(id => words.find(w => w.id === id)).filter(Boolean).slice(0, 5)
        }
      }
      let ranked
      if (candidates.length > 1) {
        const release = limitProvider(session.id, time)
        try { ranked = await ranker({ text: data.text, candidates: candidates.map(({ id, en, bn, alias }) => ({ id, en, bn, alias })) }, { allowCloud: db.consent(session.id).text }) }
        finally { release() }
      }
      // Re-read approved vocabulary: deleted entries must not survive a pending model call.
      const result = interpretation(data.text, [...baseWords, ...db.words(session.id)], data.language, data.context,
        ranked?.model ? ranked.ids : undefined)
      return send(res, 200, {
        ...result,
        fallback: candidates.length > 1 && !ranked?.model ? ranked?.telemetry?.status || 'disabled' : null,
        retrieval: { semantic: semantic.status || 'skipped' },
      })
    }
    if (path === '/rank') {
      const session = db.session(home, access, time, false)
      db.checkShortlist(session.id, data)
      const release = limitProvider(session.id, time)
      try { return send(res, 200, await ranker(data, { allowCloud: db.consent(session.id).text })) }
      finally { release() }
    }
    if (path === '/learning/plan' || path === '/generate') {
      const planned = db.transact(() => {
        const session = db.session(home, access, time, true)
        db.prune(time)
        return { session, state: db.snapshot(session, time) }
      })
      setCookies(res, planned.session)
      const allowCloud = db.consent(planned.session.id).text
      return send(
        res,
        200,
        path === '/learning/plan'
          ? await personalizer(planned.state.learning, planned.state.words, { goal: planned.state.goal, allowCloud })
          : await generator(data.task, {
              learning: planned.state.learning,
              words: [...planned.state.words],
              goal: planned.state.goal,
            }, { allowCloud }),
      )
    }

    const result = db.transact(() => {
      const session = db.session(home, access, time, reading)
      if (protectedPaths.has(path) && !session.unlocked) {
        throw new RequestError('Unlock caregiver access first.', 403)
      }
      db.prune(time)
      if (path === '/unlock') {
        const failure = db.unlock(session, data.pin, time)
        if (failure) return failure
      } else if (path === '/lock') {
        db.lock(session)
      } else if (path === '/reset') {
        db.reset(session, time)
      } else if (!reading) {
        db.update(session.id, path, data, time)
      }
      return { session, state: db.snapshot(session, time) }
    })
    if (result instanceof RequestError) throw result
    setCookies(res, result.session)
    send(res, 200, result.state)
  }

  const server = createServer({ requestTimeout: 15_000 }, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader('Permissions-Policy', 'camera=(), geolocation=(), microphone=(self)')
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; form-action 'self'",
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
  })
}
