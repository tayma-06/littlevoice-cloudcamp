import { createServer } from 'node:http'
import { mkdirSync } from 'node:fs'
import { readFile, realpath } from 'node:fs/promises'
import { dirname, extname, isAbsolute, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { RequestError, protectedPaths, validate } from './input.mjs'
import { rank } from './rank.mjs'
import { personalize } from './personalize.mjs'
import { generateActivity } from './generate.mjs'
import { Households } from './store.mjs'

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

async function readJson(req) {
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new RequestError('Send JSON data.', 415)
  }
  let size = 0
  const chunks = []
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length
    if (size > maxBytes) {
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

export function createApp({
  databasePath = process.env.LITTLEVOICE_DB || resolve(root, '.littlevoice/data.sqlite'),
  distDir = resolve(root, 'dist'),
  now = Date.now,
  ranker = rank,
  personalizer = personalize,
  generator = generateActivity,
} = {}) {
  if (databasePath !== ':memory:') mkdirSync(dirname(databasePath), { recursive: true, mode: 0o700 })
  const db = new Households(databasePath)
  db.prune(now())

  async function handle(req, res) {
    checkOrigin(req)
    const url = req.url.split('?')[0]
    if (!url.startsWith('/api/')) return servePage(req, res, distDir, url)
    const path = url.substring(4)
    const reading = path === '/state' || path === '/learning/plan'
    if (req.method !== (reading ? 'GET' : 'POST')) throw new RequestError('Method not allowed.', 405)
    const data = reading ? {} : validate(path, await readJson(req))
    const time = now()
    const home = cookie(req, 'lv_home')
    const access = cookie(req, 'lv_access')
    if (path === '/rank') {
      const session = db.session(home, access, time, false)
      db.checkShortlist(session.id, data)
      return send(res, 200, await ranker(data))
    }
    if (path === '/learning/plan' || path === '/generate') {
      const planned = db.transact(() => {
        const session = db.session(home, access, time, true)
        db.prune(time)
        return { session, state: db.snapshot(session, time) }
      })
      setCookies(res, planned.session)
      return send(
        res,
        200,
        path === '/learning/plan'
          ? await personalizer(planned.state.learning, planned.state.words, { goal: planned.state.goal })
          : await generator(data.task, {
              learning: planned.state.learning,
              words: [...planned.state.words],
              goal: planned.state.goal,
            }),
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
      "default-src 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; form-action 'self'",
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

if (import.meta.main) {
  const server = createApp()
  server.listen(Number(process.env.PORT ?? 4173), '127.0.0.1', () => {
    console.log(`LittleVoice running at http://127.0.0.1:${server.address().port}`)
  })
}
