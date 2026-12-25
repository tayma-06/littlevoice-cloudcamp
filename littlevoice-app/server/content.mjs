import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import { activityPrompts } from '../src/activityContent.mjs'
import { guideIds } from '../src/mouthContent.mjs'
import { baseWords } from '../src/vocabulary.mjs'
import { RequestError, cleanText, fields, validId } from './input.mjs'

// Shared content and the administrator role. Nothing here can read a child's name,
// notes, goals, speech dictionary or recordings.
export const activityIds = [
  'match',
  'listen',
  'pronunciation',
  'actions',
  'concepts',
  'feelings',
  'social',
  'explore',
  'story',
  'adventure',
]
export const adminLifetime = 15 * 60_000
export const maxVideo = 8 * 1024 * 1024
const openPolicy = { goal: true, audio: true, note: true }
const digest = (value) => createHash('sha256').update(value).digest('hex')
const lines = new Map(activityPrompts().map((pair) => ['line-' + digest(pair.join('|')).slice(0, 16), pair]))

export function initContent(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS content_versions (
      id TEXT NOT NULL, version INTEGER NOT NULL, body TEXT NOT NULL, at INTEGER NOT NULL,
      PRIMARY KEY(id, version)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS content_signs (
      id TEXT PRIMARY KEY, word TEXT NOT NULL, en TEXT NOT NULL, bn TEXT NOT NULL, credit TEXT NOT NULL,
      type TEXT NOT NULL, video BLOB NOT NULL, reviewer TEXT, at INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS content_reports (
      id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES households(id) ON DELETE CASCADE,
      about TEXT NOT NULL, body TEXT NOT NULL, at INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS admin_audit (action TEXT NOT NULL, target TEXT NOT NULL, at INTEGER NOT NULL) STRICT;
  `)
}

function latest(db) {
  return db
    .prepare(
      'SELECT id,version,body,at FROM content_versions c WHERE version=(SELECT max(version) FROM content_versions WHERE id=c.id)',
    )
    .all()
    .map((row) => ({ ...row, body: JSON.parse(row.body) }))
}
function currentVersion(db, id) {
  const row = db.prepare('SELECT body FROM content_versions WHERE id=? ORDER BY version DESC LIMIT 1').get(id)
  return row && JSON.parse(row.body)
}
function saveVersion(db, id, body, now) {
  db.prepare(
    'INSERT INTO content_versions SELECT ?, coalesce(max(version),0)+1, ?, ? FROM content_versions WHERE id=?',
  ).run(id, JSON.stringify(body), now, id)
}

export function disabledActivities(db) {
  return latest(db)
    .filter((r) => r.id.startsWith('activity-') && !r.body.on)
    .map((r) => r.id.slice(9))
}
export function rolePolicy(db, role) {
  return { ...openPolicy, ...currentVersion(db, 'policy-' + role) }
}

/** Approved content for child mode. Drafts are never included. */
export function publicContent(db) {
  const rows = latest(db)
  return {
    off: disabledActivities(db),
    lines: rows
      .filter((r) => lines.has(r.id))
      .map((r) => [lines.get(r.id).join('|'), [r.body.en, r.body.bn]]),
    guides: rows.filter((r) => r.id.startsWith('guide-') && r.body.reviewer).map((r) => r.id.slice(6)),
    signs: db
      .prepare('SELECT id,word,en,bn,credit FROM content_signs WHERE reviewer IS NOT NULL ORDER BY rowid')
      .all(),
  }
}

export function report(db, owner, { about, text }, now) {
  if (db.prepare('SELECT count(*) n FROM content_reports WHERE owner=?').get(owner).n >= 20)
    throw new RequestError('An administrator needs to answer earlier reports first.', 409)
  db.prepare('INSERT INTO content_reports VALUES(?,?,?,?,?)').run(randomUUID(), owner, about, text, now)
}

export function signVideo(db, id, drafts = false) {
  const row = db.prepare('SELECT type,video,reviewer FROM content_signs WHERE id=?').get(id)
  if (!row || (!drafts && !row.reviewer)) throw new RequestError('This item is no longer available.', 404)
  return row
}

function check(ok) {
  if (!ok) throw new RequestError('Check the fields and try again.')
}
function found(ok) {
  if (!ok) throw new RequestError('This item is no longer available.', 404)
}

// Trust the bytes rather than a claimed type.
function readVideo(encoded) {
  check(typeof encoded === 'string' && encoded.length <= (maxVideo * 4) / 3 + 4)
  const video = Buffer.from(encoded, 'base64')
  check(video.length > 16 && video.toString('base64') === encoded)
  if (video.toString('latin1', 4, 8) === 'ftyp') return { video, type: 'video/mp4' }
  if (video.readUInt32BE(0) === 0x1a45dfa3) return { video, type: 'video/webm' }
  throw new RequestError('Choose an MP4 or WebM video under 8 MB.')
}

function overview(db, now) {
  const count = (sql, ...args) => db.prepare(sql).get(...args).n
  const versions = db.prepare('SELECT id,version,body,at FROM content_versions ORDER BY version DESC').all()
  const history = (id) =>
    versions.filter((v) => v.id === id).map(({ version, body, at }) => ({ version, at, ...JSON.parse(body) }))
  return {
    totals: {
      accounts: count('SELECT count(*) n FROM households WHERE account IS NULL'),
      children: count('SELECT count(*) n FROM households WHERE account IS NOT NULL'),
      connections: count('SELECT count(*) n FROM care_access WHERE member IS NOT NULL'),
      reports: count('SELECT count(*) n FROM content_reports'),
    },
    activities: activityIds.map((id) => ({ id, on: currentVersion(db, 'activity-' + id)?.on ?? true })),
    lines: [...lines].map(([id, [en, bn]]) => ({ id, en, bn, versions: history(id) })),
    guides: guideIds.map((id) => ({ id, versions: history('guide-' + id) })),
    signs: db.prepare('SELECT id,word,en,bn,credit,reviewer,at FROM content_signs ORDER BY rowid DESC').all(),
    reports: db.prepare('SELECT id,about,body text,at FROM content_reports ORDER BY at').all(),
    policy: { therapist: rolePolicy(db, 'therapist'), caregiver: rolePolicy(db, 'caregiver') },
    // Connections are listed by role only. Names belong to the family.
    grants: db
      .prepare(
        'SELECT id,role,audio,member IS NOT NULL active FROM care_access WHERE member IS NOT NULL OR expires>? ORDER BY rowid DESC',
      )
      .all(now)
      .map((g) => ({ ...g, audio: !!g.audio, active: !!g.active })),
    audit: db.prepare('SELECT action,target,at FROM admin_audit ORDER BY at DESC,rowid DESC LIMIT 100').all(),
    usage: db.prepare('SELECT path,count(*) n FROM audit GROUP BY path ORDER BY n DESC').all(),
  }
}

export function createAdmin(db, code) {
  const expected = code ? Buffer.from(digest(code), 'hex') : null
  let session = { hash: '', until: 0 }
  let failures = 0
  let retry = 0

  function authorize(token, now) {
    if (!expected) throw new RequestError('The administrator area is not set up on this server.', 403)
    if (!token || digest(token) !== session.hash || session.until <= now)
      throw new RequestError('Enter the administrator code first.', 403)
    session.until = now + adminLifetime
  }

  function run(path, data, token, now) {
    function log(action, target) {
      db.prepare('INSERT INTO admin_audit VALUES(?,?,?)').run(action, target, now)
      db.prepare(
        'DELETE FROM admin_audit WHERE rowid IN (SELECT rowid FROM admin_audit ORDER BY at DESC,rowid DESC LIMIT -1 OFFSET 1000)',
      ).run()
    }
    if (path === '/admin/login') {
      fields(data, ['code'])
      check(typeof data.code === 'string' && data.code.length <= 200)
      if (!expected) throw new RequestError('The administrator area is not set up on this server.', 403)
      if (retry > now) throw new RequestError('Too many attempts. Try again in one minute.', 429)
      if (!timingSafeEqual(expected, Buffer.from(digest(data.code.trim()), 'hex'))) {
        if (++failures >= 5) {
          failures = 0
          retry = now + 60_000
        }
        throw new RequestError('Incorrect code.', 401)
      }
      failures = 0
      const fresh = randomBytes(32).toString('base64url')
      session = { hash: digest(fresh), until: now + adminLifetime }
      log('login', '')
      return { session: fresh, state: overview(db, now) }
    }
    authorize(token, now)
    const action = path.slice(7)
    switch (action) {
      case 'view':
        fields(data, [])
        return { state: overview(db, now) }
      case 'logout':
        fields(data, [])
        session = { hash: '', until: 0 }
        log(action, '')
        return { session: '', state: {} }
      case 'activity':
        fields(data, ['id', 'on'])
        check(activityIds.includes(data.id) && typeof data.on === 'boolean')
        saveVersion(db, 'activity-' + data.id, { on: data.on }, now)
        break
      case 'line':
        fields(data, ['id', 'en', 'bn'])
        found(lines.has(data.id))
        saveVersion(db, data.id, { en: cleanText(data.en, 160), bn: cleanText(data.bn, 160) }, now)
        break
      case 'restore': {
        // Version 0 is the wording shipped with the app. History is kept.
        fields(data, ['id', 'version'])
        found(lines.has(data.id) && Number.isInteger(data.version))
        const [en, bn] = lines.get(data.id)
        const row = db
          .prepare('SELECT body FROM content_versions WHERE id=? AND version=?')
          .get(data.id, data.version)
        found(row || data.version === 0)
        saveVersion(db, data.id, row ? JSON.parse(row.body) : { en, bn }, now)
        break
      }
      case 'guide':
        fields(data, ['id', 'reviewer'])
        found(guideIds.includes(data.id))
        saveVersion(db, 'guide-' + data.id, { reviewer: cleanText(data.reviewer, 120, true) }, now)
        break
      case 'sign-add': {
        fields(data, ['word', 'en', 'bn', 'credit', 'video'])
        check(baseWords.some((w) => w.id === data.word))
        const { video, type } = readVideo(data.video)
        if (db.prepare('SELECT count(*) n FROM content_signs').get().n >= 60)
          throw new RequestError('Remove a video first.', 409)
        data.id = randomUUID()
        db.prepare('INSERT INTO content_signs VALUES(?,?,?,?,?,?,?,NULL,?)').run(
          data.id,
          data.word,
          cleanText(data.en, 160),
          cleanText(data.bn, 160),
          cleanText(data.credit, 120),
          type,
          video,
          now,
        )
        break
      }
      case 'sign-review':
        fields(data, ['id', 'reviewer'])
        found(
          db
            .prepare('UPDATE content_signs SET reviewer=? WHERE id=?')
            .run(cleanText(data.reviewer, 120, true) || null, validId(data.id)).changes,
        )
        break
      case 'sign-delete':
        fields(data, ['id'])
        found(db.prepare('DELETE FROM content_signs WHERE id=?').run(validId(data.id)).changes)
        break
      case 'report':
        fields(data, ['id'])
        found(db.prepare('DELETE FROM content_reports WHERE id=?').run(validId(data.id)).changes)
        break
      case 'policy': {
        fields(data, ['role', 'goal', 'audio', 'note'])
        const { role, goal, audio, note } = data
        check(
          ['therapist', 'caregiver'].includes(role) &&
            [goal, audio, note].every((v) => typeof v === 'boolean'),
        )
        saveVersion(db, 'policy-' + role, { goal, audio, note }, now)
        break
      }
      case 'revoke':
        fields(data, ['id'])
        found(db.prepare('DELETE FROM care_access WHERE id=?').run(validId(data.id)).changes)
        break
      default:
        throw new RequestError('Route not found.', 404)
    }
    log(action, data.id ?? data.role ?? '')
    return { state: overview(db, now) }
  }
  return { run, authorize }
}
