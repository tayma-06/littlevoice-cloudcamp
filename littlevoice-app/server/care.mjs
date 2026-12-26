import { randomBytes, randomUUID, createHash } from 'node:crypto'
import { RequestError, fields } from './input.mjs'
import { open, seal } from './private.mjs'
import { disabledActivities, rolePolicy } from './content.mjs'
import { propose } from './planner.mjs'
import { speechSummary } from './interpreter.mjs'

const day = 86_400_000
const activities = [
  'pronunciation',
  'listen',
  'story',
  'adventure',
  'match',
  'actions',
  'feelings',
  'concepts',
  'social',
]
const digest = (code) => createHash('sha256').update(code).digest('hex')
const canPlay = (consent) => consent.history && consent.record && consent.saveAudio

export function initCare(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS care_access (
      id TEXT PRIMARY KEY,
      owner TEXT NOT NULL REFERENCES households ON DELETE CASCADE,
      issuer TEXT NOT NULL REFERENCES households ON DELETE CASCADE,
      member TEXT REFERENCES households ON DELETE CASCADE,
      role TEXT NOT NULL, label TEXT NOT NULL, audio INTEGER NOT NULL,
      code_hash TEXT UNIQUE, expires INTEGER NOT NULL,
      UNIQUE(owner,member)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS care_goals (
      owner TEXT PRIMARY KEY REFERENCES households ON DELETE CASCADE,
      body TEXT NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS care_notes (
      id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES households ON DELETE CASCADE,
      author TEXT, role TEXT NOT NULL, body TEXT NOT NULL, at INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS care_notes_owner ON care_notes(owner);
    CREATE TABLE IF NOT EXISTS care_note_picks (
      note TEXT NOT NULL REFERENCES care_notes ON DELETE CASCADE,
      access TEXT NOT NULL REFERENCES care_access ON DELETE CASCADE,
      PRIMARY KEY(note, access)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS care_event_picks (
      event TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      access TEXT NOT NULL REFERENCES care_access ON DELETE CASCADE,
      PRIMARY KEY(event, access)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS care_reviews (
      event TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      author TEXT NOT NULL, role TEXT NOT NULL, body TEXT NOT NULL,
      ready INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY(event,author)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS care_audit (
      owner TEXT NOT NULL REFERENCES households ON DELETE CASCADE,
      actor TEXT NOT NULL, action TEXT NOT NULL, at INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS care_audit_owner ON care_audit(owner, at);
  `)
}

export function revokeCare(db, owner) {
  db.prepare('DELETE FROM care_access WHERE owner=?').run(owner)
}

export function revokeCareAudio(db, owner) {
  db.prepare('UPDATE care_access SET audio=0 WHERE owner=?').run(owner)
}

function goalFor(db, owner) {
  const row = db.prepare('SELECT body FROM care_goals WHERE owner=?').get(owner)
  return row ? JSON.parse(open(row.body)) : null
}

// Keep clinical text out of child state. Only completed activities affect order.
// Day boundaries are local to Bangladesh, even when the host uses UTC.
export function dailyPlan(db, owner, now) {
  const goal = goalFor(db, owner)
  if (!goal) return null
  const start = Math.floor((now + day / 4) / day) * day - day / 4
  const history = db
    .prepare(
      `SELECT json_extract(detail,'$.activity') activity,
      SUM(at >= ?) today, COUNT(*) total FROM events e JOIN households h ON h.id=e.owner
      WHERE e.owner=? AND json_extract(h.consent,'$.history')=1 AND detail IS NOT NULL AND at>=?
      GROUP BY activity`,
    )
    .all(start, owner, Math.max(start - 7 * day, goal.at))
  const stats = (id) => history.find((x) => x.activity === id) ?? { today: 0, total: 0 }
  const off = disabledActivities(db)
  const [activity] = goal.exercises.filter((id) => !off.includes(id)).sort(
    (a, b) => stats(a).today - stats(b).today || stats(b).total - stats(a).total,
  )
  return activity ? { activity, level: goal.level, cue: goal.cue } : null
}

function requireField(ok) {
  if (!ok) throw new RequestError('Check the fields and try again.')
}
function requireAccess(ok) {
  if (!ok) throw new RequestError('This record is not shared with you.', 403)
}
function clean(value, max = 360) {
  requireField(
    typeof value === 'string' && value.isWellFormed() && !/[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(value),
  )
  const text = value.normalize('NFC').trim()
  requireField(text.length > 0 && text.length <= max)
  return text
}
function validGoal(data, role, now) {
  const { level, ceiling, cue, exercises, reviewDate } = data
  requireField(
    Array.isArray(exercises) &&
      exercises.length > 0 &&
      exercises.length <= activities.length &&
      exercises.every((id) => activities.includes(id)) &&
      new Set(exercises).size === exercises.length,
  )
  requireField(['none', 'picture', 'model'].includes(cue))
  requireField([1, 2, 3].includes(level) && [1, 2, 3].includes(ceiling) && level <= ceiling)
  requireField(
    typeof reviewDate === 'string' &&
      /^\d{4}-\d\d-\d\d$/.test(reviewDate) &&
      Number.isFinite(Date.parse(reviewDate)) &&
      new Date(reviewDate).toISOString().slice(0, 10) === reviewDate,
  )
  return {
    skill: clean(data.skill, 100),
    baseline: clean(data.baseline),
    target: clean(data.target),
    reviewDate,
    level,
    ceiling,
    cue,
    exercises,
    assigned: role,
    at: now,
  }
}

function saveGoal(db, owner, goal) {
  db.prepare('INSERT OR REPLACE INTO care_goals(owner, body) VALUES(?,?)').run(
    owner,
    seal(JSON.stringify(goal)),
  )
}

function audit(db, owner, actor, action, now) {
  db.prepare('INSERT INTO care_audit VALUES (?,?,?,?)').run(owner, actor, action, now)
  db.prepare(
    `DELETE FROM care_audit WHERE rowid IN
    (SELECT rowid FROM care_audit WHERE owner=? ORDER BY at DESC,rowid DESC LIMIT -1 OFFSET 500)`,
  ).run(owner)
}

// A remote principal can address a child only via a live, account-bound grant.
// Re-check both the grant and the child's current permissions on every request.
function scopeFor(db, active, access, account, consent) {
  if (access === undefined)
    return {
      owner: active,
      role: 'caregiver',
      grant: null,
      consent,
      audio: canPlay(consent),
      can: { goal: true, note: true, audio: true },
    }
  const grant = db
    .prepare(
      `SELECT a.id,a.owner,a.role,a.audio,h.consent
    FROM care_access a JOIN households h ON h.id=a.owner WHERE a.id=? AND a.member=?`,
    )
    .get(clean(access, 64), account)
  requireAccess(grant)
  const remote = JSON.parse(grant.consent)
  requireAccess(remote.sharing)
  const can = rolePolicy(db, grant.role)
  return {
    owner: grant.owner,
    role: grant.role,
    grant: grant.id,
    consent: remote,
    audio: !!grant.audio && can.audio && canPlay(remote),
    can,
  }
}

function roster(db, account) {
  return db
    .prepare(
      `SELECT a.id,a.role,a.owner,h.name,
    (SELECT count(*) FROM care_event_picks p JOIN events e ON e.id=p.event WHERE p.access=a.id
      AND json_extract(h.consent,'$.history')=1
      AND NOT EXISTS (SELECT 1 FROM care_reviews r WHERE r.event=e.id AND r.author=a.id)) waiting
    FROM care_access a
    JOIN households h ON h.id=a.owner WHERE a.member=? AND json_extract(h.consent,'$.sharing')=1
    ORDER BY a.rowid DESC`,
    )
    .all(account)
    .map(({ owner, ...row }) => ({ ...row, reviewDate: goalFor(db, owner)?.reviewDate ?? null }))
}

function connections(db, owner) {
  return db
    .prepare(
      'SELECT id,role,label,audio,member IS NOT NULL AS active,expires FROM care_access WHERE owner=? ORDER BY rowid DESC',
    )
    .all(owner)
    .map((row) => ({ ...row, label: open(row.label), active: !!row.active, audio: !!row.audio }))
}

function invite(db, scope, account, data, now) {
  const { owner, audio, consent, grant } = scope
  requireAccess(!grant && consent.sharing)
  requireField(['therapist', 'caregiver'].includes(data.role) && typeof data.audio === 'boolean')
  requireAccess(!data.audio || audio)
  if (db.prepare('SELECT COUNT(*) n FROM care_access WHERE owner=?').get(owner).n >= 10)
    throw new RequestError('Remove an invitation first.', 409)
  const code = randomBytes(24).toString('base64url')
  db.prepare(
    `INSERT INTO care_access(id,owner,issuer,label,role,audio,code_hash,expires)
    VALUES (?,?,?,?,?,?,?,?)`,
  ).run(
    randomUUID(),
    owner,
    account,
    seal(clean(data.label, 40)),
    data.role,
    Number(data.audio),
    digest(code),
    now + day,
  )
  return code
}

function accept(db, account, data, now) {
  const row = db
    .prepare(
      `SELECT a.id,a.owner FROM care_access a JOIN households h ON h.id=a.owner
    WHERE a.code_hash=? AND a.expires>? AND a.issuer!=? AND a.member IS NULL
    AND json_extract(h.consent,'$.sharing')=1`,
    )
    .get(digest(clean(data.code, 64)), now, account)
  requireAccess(
    row && !db.prepare('SELECT 1 FROM care_access WHERE owner=? AND member=?').get(row.owner, account),
  )
  db.prepare('UPDATE care_access SET member=?,code_hash=NULL WHERE id=?').run(account, row.id)
  audit(db, row.owner, row.id, 'accept', now)
}

function eventFor(db, scope, id) {
  const { owner, grant, consent } = scope
  requireAccess(consent.history)
  const row = db
    .prepare(
      `SELECT id FROM events WHERE owner=? AND id=? AND (? IS NULL OR EXISTS
    (SELECT 1 FROM care_event_picks p WHERE p.event=events.id AND p.access=?))`,
    )
    .get(owner, clean(id, 64), grant, grant)
  requireAccess(row)
  return row.id
}

function selectRecord(db, scope, data) {
  const { owner, grant, consent } = scope
  requireAccess(!grant && consent.sharing)
  const access = clean(data.recipient, 64)
  requireAccess(db.prepare('SELECT 1 FROM care_access WHERE owner=? AND id=?').get(owner, access))
  requireField(typeof data.selected === 'boolean' && ['event', 'note'].includes(data.type))
  const id = clean(data.id, 64)
  if (data.type === 'event') {
    eventFor(db, scope, id)
    db.prepare(
      data.selected
        ? 'INSERT OR IGNORE INTO care_event_picks VALUES (?,?)'
        : 'DELETE FROM care_event_picks WHERE event=? AND access=?',
    ).run(id, access)
  } else {
    requireAccess(
      db.prepare('SELECT 1 FROM care_notes WHERE owner=? AND id=? AND author IS NULL').get(owner, id),
    )
    db.prepare(
      data.selected
        ? 'INSERT OR IGNORE INTO care_note_picks VALUES (?,?)'
        : 'DELETE FROM care_note_picks WHERE note=? AND access=?',
    ).run(id, access)
  }
}

function eventsFor(db, { owner, grant, audio, consent }) {
  if (!consent.history) return []
  const feedback = db
    .prepare(
      `SELECT r.event,r.role,r.body,r.ready,r.at,r.author FROM care_reviews r
    JOIN events e ON e.id=r.event WHERE e.owner=? AND (? IS NULL OR (
      r.author IN ('owner',?) AND EXISTS (
        SELECT 1 FROM care_event_picks p WHERE p.event=e.id AND p.access=?)))
    ORDER BY r.at DESC`,
    )
    .all(owner, grant, grant, grant)
  const grouped = new Map()
  for (const { event, role, body, ready, at, author } of feedback) {
    if (!grouped.has(event)) grouped.set(event, [])
    grouped
      .get(event)
      .push({ role, text: open(body), ready: !!ready, at, own: author === (grant ?? 'owner') })
  }
  const rows = db
    .prepare(
      `SELECT e.id,e.kind,e.detail,e.at,e.audio IS NOT NULL recording,
    (SELECT json_group_array(p.access) FROM care_event_picks p WHERE p.event=e.id) shared
    FROM events e WHERE e.owner=? AND e.id IS NOT NULL AND e.kind NOT IN ('choice','answer') AND (? IS NULL OR EXISTS
      (SELECT 1 FROM care_event_picks p WHERE p.event=e.id AND p.access=?))
    ORDER BY e.at DESC,e.rowid DESC`,
    )
    .all(owner, grant, grant)
  return rows.map(({ id, kind, detail, at, recording, shared }) => ({
    id,
    kind,
    at,
    detail: detail ? JSON.parse(detail) : null,
    recording: !!recording && audio,
    feedback: grouped.get(id) ?? [],
    shared: grant ? [] : JSON.parse(shared),
  }))
}

function notesFor(db, { owner, grant }) {
  return db
    .prepare(
      `SELECT id,role,body,author,at,
    (SELECT json_group_array(access) FROM care_note_picks WHERE note=care_notes.id) shared
    FROM care_notes WHERE owner=? AND (? IS NULL OR author=? OR EXISTS
      (SELECT 1 FROM care_note_picks WHERE note=care_notes.id AND access=?))
    ORDER BY at DESC,rowid DESC`,
    )
    .all(owner, grant, grant, grant)
    .map(({ id, role, body, author, at, shared }) => ({
      id,
      role,
      text: open(body),
      own: author === grant,
      at,
      shared: grant ? [] : JSON.parse(shared),
    }))
}

// Read-only records for the caregiver assistant. Only the owning account can reach them.
export function careRecords(db, owner, consent) {
  const scope = { owner, grant: null, audio: false, consent }
  return { goal: goalFor(db, owner), notes: notesFor(db, scope), events: eventsFor(db, scope) }
}

function readyCount(goal, events) {
  if (!goal) return 0
  return events.filter(
    (e) =>
      e.at >= goal.at &&
      e.detail?.level === goal.level &&
      goal.exercises.includes(e.detail.activity) &&
      e.feedback.some((r) => r.ready),
  ).length
}

function snapshot(db, scope, account, now) {
  const { owner, grant, role, consent } = scope
  const goal = goalFor(db, owner)
  const events = eventsFor(db, scope)
  return {
    name: db.prepare('SELECT name FROM households WHERE id=?').get(owner).name,
    role,
    history: consent.history,
    goal,
    can: scope.can,
    events,
    notes: notesFor(db, scope),
    ready: readyCount(goal, events),
    roster: roster(db, account),
    connections: grant ? [] : connections(db, owner),
    plan: grant ? null : dailyPlan(db, owner, now),
    ...(!grant && consent.learn && { speech: speechSummary(db, owner) }),
  }
}

const parameters = new Map(
  Object.entries({
    '/care/view': [],
    '/care/invite': ['role', 'label', 'audio'],
    '/care/accept': ['code'],
    '/care/revoke': ['id'],
    '/care/goal': ['skill', 'baseline', 'target', 'level', 'ceiling', 'cue', 'exercises', 'reviewDate'],
    '/care/clear': [],
    '/care/advance': [],
    '/care/propose': [],
    '/care/apply': ['id'],
    '/care/share': ['recipient', 'id', 'type', 'selected'],
    '/care/note': ['text'],
    '/care/remove-note': ['id'],
    '/care/review': ['id', 'text', 'ready'],
    '/care/audio': ['id'],
    '/care/remove-audio': ['id'],
  }),
)

// Called synchronously inside the same PIN-validated transaction as profile lookup.
export function care(db, active, path, data, now, consent, account) {
  if (!parameters.has(path)) throw new RequestError('Route not found.', 404)
  fields(data, ['access', ...parameters.get(path)])
  db.prepare('DELETE FROM care_access WHERE member IS NULL AND expires<=?').run(now)
  const scope = scopeFor(db, active, data.access, account, consent)
  const { owner, grant, role, can } = scope
  if (['/care/goal', '/care/advance', '/care/propose', '/care/apply'].includes(path)) requireAccess(can.goal)
  if (['/care/note', '/care/review'].includes(path)) requireAccess(can.note)
  const suggestions = () => {
    const goal = goalFor(db, owner)
    const events = eventsFor(db, scope)
    return propose(goal, events, readyCount(goal, events), now, disabledActivities(db))
  }
  let code
  audit(db, owner, grant ?? 'owner', path, now)
  switch (path) {
    case '/care/view':
      break
    case '/care/invite':
      code = invite(db, scope, account, data, now)
      break
    case '/care/accept':
      requireAccess(!grant)
      accept(db, account, data, now)
      break
    case '/care/revoke':
      requireAccess(!grant)
      requireAccess(
        db.prepare('DELETE FROM care_access WHERE owner=? AND id=?').run(owner, clean(data.id, 64)).changes,
      )
      break
    case '/care/goal':
      saveGoal(db, owner, validGoal(data, role, now))
      break
    case '/care/clear':
      requireAccess(!grant)
      db.prepare('DELETE FROM care_goals WHERE owner=?').run(owner)
      break
    case '/care/advance': {
      const goal = goalFor(db, owner)
      requireAccess(goal && goal.level < goal.ceiling && readyCount(goal, eventsFor(db, scope)) >= 3)
      saveGoal(db, owner, { ...goal, level: goal.level + 1, assigned: role, at: now })
      break
    }
    case '/care/propose':
      return { proposals: suggestions(), goal: goalFor(db, owner) }
    case '/care/apply': {
      // Recompute the evidence. A stale or invented proposal cannot change the plan.
      const proposal = suggestions().find((p) => p.id === data.id)
      requireAccess(proposal)
      saveGoal(db, owner, { ...goalFor(db, owner), ...proposal.change, assigned: role, at: now })
      break
    }
    case '/care/share':
      selectRecord(db, scope, data)
      break
    case '/care/note':
      if (db.prepare('SELECT COUNT(*) n FROM care_notes WHERE owner=?').get(owner).n >= 100)
        throw new RequestError('Remove a note first.', 409)
      db.prepare('INSERT INTO care_notes VALUES (?,?,?,?,?,?)').run(
        randomUUID(),
        owner,
        grant,
        role,
        seal(clean(data.text)),
        now,
      )
      break
    case '/care/remove-note':
      requireAccess(
        db
          .prepare('DELETE FROM care_notes WHERE owner=? AND id=? AND (? IS NULL OR author=?)')
          .run(owner, clean(data.id, 64), grant, grant).changes,
      )
      break
    case '/care/review': {
      const event = eventFor(db, scope, data.id)
      requireField(typeof data.ready === 'boolean')
      db.prepare('INSERT OR REPLACE INTO care_reviews VALUES (?,?,?,?,?,?)').run(
        event,
        grant ?? 'owner',
        role,
        seal(clean(data.text)),
        Number(data.ready),
        now,
      )
      break
    }
    case '/care/audio': {
      requireAccess(scope.audio)
      const id = eventFor(db, scope, data.id)
      const { audio } = db.prepare('SELECT audio FROM events WHERE owner=? AND id=?').get(owner, id)
      requireAccess(audio)
      return { audio: open(audio) }
    }
    case '/care/remove-audio': {
      requireAccess(!grant)
      const id = eventFor(db, scope, data.id)
      db.prepare('UPDATE events SET audio=NULL WHERE owner=? AND id=?').run(owner, id)
      break
    }
    default:
      throw new RequestError('Route not found.', 404)
  }
  return { ...snapshot(db, scope, account, now), code }
}
