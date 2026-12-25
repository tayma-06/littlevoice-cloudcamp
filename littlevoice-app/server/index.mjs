import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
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
    const reading = path === '/state' || path === '/learning/plan'
    if (req.method !== (reading ? 'GET' : 'POST')) throw new RequestError('Method not allowed.', 405)
    const panel=path.startsWith('/care/')?care:path.startsWith('/speech/')?interpreter:null
    const media=['/event','/word','/speech/review','/routines'].includes(path)
    const body=reading ? {} : await readJson(req,media?512*1024:maxBytes)
    if(media && !body?.detail?.audio && !body?.audio && !body?.photo && path!=='/routines' && Buffer.byteLength(JSON.stringify(body))>maxBytes)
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
    if (path === '/rank') {
      const session = db.session(home, access, time, false)
      checkProfile(session)
      db.checkShortlist(session.id, data)
      return send(res, 200, await ranker(data))
    }
    if (path === '/learning/plan' || path === '/generate') {
      const { session, state } = db.transact(() => {
        const session = db.session(home, access, time, reading)
        checkProfile(session)
        db.prune(time)
        return { session, state: db.snapshot(session, time) }
      })
      setCookies(res, session)
      // Only IDs and wording reach these helpers. Photos and recordings stay in the database.
      const { learning, goal } = state
      const words = state.words.map(({ id, en, bn, alias, icon }) => ({ id, en, bn, alias, icon }))
      return send(
        res,
        200,
        reading
          ? await personalizer(learning, words, { goal })
          : await generator(data.task, { learning, words, goal }),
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

if (import.meta.main) {
  const server = createApp()
  server.listen(Number(process.env.PORT ?? 4173), '127.0.0.1', () => {
    console.log(`LittleVoice running at http://127.0.0.1:${server.address().port}`)
    if (!process.env.LITTLEVOICE_ADMIN_CODE && process.env.LITTLEVOICE_DB !== ':memory:')
      console.log('Administrator code: .littlevoice/admin-code.txt')
  })
}
