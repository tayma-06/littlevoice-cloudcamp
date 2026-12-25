import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { baseWords } from '../src/vocabulary.mjs'
import { findMatches } from '../src/match.mjs'
import { buildLearning, emptyOverrides, normalizeOverrides } from '../src/learning.mjs'
import { RequestError } from './input.mjs'

const day = 86_400_000
const pinLifetime = 15 * 60_000
const token = () => randomBytes(32).toString('base64url')
const digest = (value) => createHash('sha256').update(value).digest('hex')
const key = (value) => value.normalize('NFC').toLowerCase()
const starterIds = new Set(baseWords.map((word) => word.id))

function missing() {
  throw new RequestError('This item is no longer available.', 404)
}

function duplicate() {
  throw new RequestError('This item already exists.', 409)
}

export class Households {
  constructor(filename) {
    this.db = new DatabaseSync(filename)
    this.db.exec(`
      PRAGMA foreign_keys = ON;
      PRAGMA secure_delete = ON;
      CREATE TABLE IF NOT EXISTS households (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL DEFAULT 'Rumi',
        goal INTEGER NOT NULL DEFAULT 3,
        mic INTEGER NOT NULL DEFAULT 0,
        salt TEXT, pin_hash BLOB, access_hash TEXT,
        unlocked_until INTEGER NOT NULL DEFAULT 0,
        failures INTEGER NOT NULL DEFAULT 0,
        retry_after INTEGER NOT NULL DEFAULT 0
      ) STRICT;
      CREATE TABLE IF NOT EXISTS words (
        owner TEXT NOT NULL REFERENCES households(id) ON DELETE CASCADE,
        id TEXT PRIMARY KEY, en TEXT NOT NULL, bn TEXT NOT NULL, alias TEXT NOT NULL, icon TEXT NOT NULL
      ) STRICT;
      CREATE INDEX IF NOT EXISTS words_owner ON words(owner);
      CREATE TABLE IF NOT EXISTS events (
        owner TEXT NOT NULL REFERENCES households(id) ON DELETE CASCADE,
        kind TEXT NOT NULL, word TEXT, tag TEXT, result TEXT, level INTEGER, at INTEGER NOT NULL
      ) STRICT;
      CREATE INDEX IF NOT EXISTS events_owner ON events(owner, at);
      CREATE TABLE IF NOT EXISTS reviews (
        owner TEXT NOT NULL REFERENCES households(id) ON DELETE CASCADE,
        id TEXT PRIMARY KEY, attempt TEXT NOT NULL, en TEXT NOT NULL, bn TEXT NOT NULL, at INTEGER NOT NULL
      ) STRICT;
      CREATE INDEX IF NOT EXISTS reviews_owner ON reviews(owner, at);
      CREATE TABLE IF NOT EXISTS learning_overrides (
        owner TEXT PRIMARY KEY REFERENCES households(id) ON DELETE CASCADE,
        data TEXT NOT NULL
      ) STRICT;
    `)
    const householdColumns = this.db.prepare('PRAGMA table_info(households)').all().map(column => column.name)
    for (const name of ['cloud_text', 'cloud_speech']) {
      if (!householdColumns.includes(name)) this.db.exec('ALTER TABLE households ADD COLUMN ' + name + ' INTEGER NOT NULL DEFAULT 0')
    }
    const columns = this.db.prepare('PRAGMA table_info(events)').all().map((column) => column.name)
    for (const [name, type] of [
      ['tag', 'TEXT'],
      ['result', 'TEXT'],
      ['level', 'INTEGER'],
    ]) {
      if (!columns.includes(name)) this.db.exec(`ALTER TABLE events ADD COLUMN ${name} ${type}`)
    }
  }

  close() {
    this.db.close()
  }

  // Mutations and the resulting snapshot are a single synchronous operation.
  transact(operation) {
    this.db.exec('BEGIN IMMEDIATE')
    try {
      const result = operation()
      this.db.exec('COMMIT')
      return result
    } catch (error) {
      this.db.exec('ROLLBACK')
      throw error
    }
  }

  prune(now) {
    this.db.prepare('DELETE FROM events WHERE at < ?').run(now - 90 * day)
    this.db.prepare('DELETE FROM reviews WHERE at < ?').run(now - 30 * day)
  }

  session(household, access, now, create) {
    const row = household && this.db.prepare('SELECT * FROM households WHERE id = ?').get(digest(household))
    if (!row) {
      if (!create) throw new RequestError('Reload the app to start a session.', 401)
      household = token()
      const id = digest(household)
      this.db.prepare('INSERT INTO households(id) VALUES (?)').run(id)
      return { id, household, unlocked: false }
    }
    const unlocked = Boolean(access && row.access_hash === digest(access) && row.unlocked_until > now)
    if (unlocked) {
      this.db.prepare('UPDATE households SET unlocked_until = ? WHERE id = ?').run(now + pinLifetime, row.id)
    }
    return { id: row.id, unlocked }
  }

  unlock(session, pin, now) {
    const row = this.db.prepare('SELECT * FROM households WHERE id = ?').get(session.id)
    if (row.retry_after > now) throw new RequestError('Too many attempts. Try again in one minute.', 429)
    const salt = row.salt ?? token()
    const hash = scryptSync(pin, salt, 32)
    if (row.pin_hash && !timingSafeEqual(row.pin_hash, hash)) {
      // Return the error so the failed-attempt counter is committed.
      const failures = row.failures + 1
      const blocked = failures >= 5
      this.db
        .prepare('UPDATE households SET failures = ?, retry_after = ? WHERE id = ?')
        .run(blocked ? 0 : failures, blocked ? now + 60_000 : 0, session.id)
      return new RequestError(
        blocked ? 'Too many attempts. Try again in one minute.' : 'Incorrect PIN.',
        blocked ? 429 : 401,
      )
    }
    session.access = token()
    session.unlocked = true
    this.db
      .prepare(
        `UPDATE households SET salt = ?, pin_hash = ?, access_hash = ?,
      unlocked_until = ?, failures = 0, retry_after = 0 WHERE id = ?`,
      )
      .run(salt, hash, digest(session.access), now + pinLifetime, session.id)
  }

  lock(session) {
    this.db
      .prepare('UPDATE households SET access_hash = NULL, unlocked_until = 0 WHERE id = ?')
      .run(session.id)
    session.access = ''
    session.unlocked = false
  }

  reset(session, now) {
    this.db.prepare('DELETE FROM households WHERE id = ?').run(session.id)
    Object.assign(session, this.session(null, null, now, true), { access: '' })
  }

  consent(owner) {
    const row = this.db.prepare('SELECT cloud_text, cloud_speech FROM households WHERE id = ?').get(owner)
    return { text: Boolean(row?.cloud_text), speech: Boolean(row?.cloud_speech) }
  }

  words(owner) {
    return this.db
      .prepare('SELECT id, en, bn, alias, icon FROM words WHERE owner = ? ORDER BY rowid DESC')
      .all(owner)
  }

  learningOverrides(owner) {
    const row = this.db.prepare('SELECT data FROM learning_overrides WHERE owner = ?').get(owner)
    if (!row) return emptyOverrides()
    try {
      return normalizeOverrides(JSON.parse(row.data))
    } catch {
      return emptyOverrides()
    }
  }

  setLearningOverrides(owner, overrides) {
    this.db
      .prepare(
        `INSERT INTO learning_overrides(owner, data) VALUES (?, ?)
       ON CONFLICT(owner) DO UPDATE SET data = excluded.data`,
      )
      .run(owner, JSON.stringify(overrides))
  }

  checkShortlist(owner, { text, candidates }) {
    // Rebuild from this household's approved data before sending anything to a model.
    // Already validated candidate IDs are unique, so matching every item and count suffices.
    const matches = findMatches(text, [...baseWords, ...this.words(owner)])
    if (
      matches.length !== candidates.length ||
      !candidates.every((candidate) => {
        const word = matches.find((item) => item.id === candidate.id)
        return (
          word && ['en', 'bn', 'alias'].every((field) => word[field].normalize('NFC') === candidate[field])
        )
      })
    )
      throw new RequestError('Check the suggested words and try again.')
  }

  addWord(owner, { en, bn, alias, icon }) {
    const words = this.words(owner)
    if (words.some((word) => key(word.en) === key(en) && key(word.alias) === key(alias))) duplicate()
    if (words.length >= 128) throw new RequestError('Remove a word before adding another.', 409)
    this.db
      .prepare('INSERT INTO words(owner, id, en, bn, alias, icon) VALUES (?, ?, ?, ?, ?, ?)')
      .run(owner, randomUUID(), en, bn, alias, icon)
  }

  update(owner, path, data, now) {
    switch (path) {
      case '/consent':
        this.db.prepare('UPDATE households SET cloud_text = ?, cloud_speech = ? WHERE id = ?')
          .run(Number(data.text), Number(data.speech), owner)
        break
      case '/profile':
        this.db
          .prepare('UPDATE households SET name = ?, goal = ?, mic = ? WHERE id = ?')
          .run(data.name, data.goal, Number(data.mic), owner)
        break
      case '/event':
        const ids = Array.isArray(data.word) ? data.word : [data.word]
        const owned = this.db.prepare('SELECT id FROM words WHERE owner = ? AND id = ?')
        for (const id of ids) {
          if (id && !starterIds.has(id) && !owned.get(owner, id)) {
            throw new RequestError('Choose a word from your board.')
          }
        }
        // Existing rows contain a single ID. Only a multi-picture message needs JSON.
        const value = Array.isArray(data.word) ? JSON.stringify(data.word) : data.word
        this.db
          .prepare('INSERT INTO events(owner, kind, word, tag, result, level, at) VALUES (?, ?, ?, ?, ?, ?, ?)')
          .run(
            owner,
            data.kind,
            value,
            data.tag ?? null,
            data.result ?? null,
            data.level ?? null,
            now,
          )
        this.db
          .prepare(
            `DELETE FROM events WHERE rowid IN
          (SELECT rowid FROM events WHERE owner = ? ORDER BY at DESC, rowid DESC LIMIT -1 OFFSET 2000)`,
          )
          .run(owner)
        break
      case '/word':
        this.addWord(owner, data)
        break
      case '/word/delete':
        if (!this.db.prepare('DELETE FROM words WHERE id = ? AND owner = ?').run(data.id, owner).changes)
          missing()
        break
      case '/review': {
        const reviews = this.db.prepare('SELECT attempt, en FROM reviews WHERE owner = ?').all(owner)
        if (reviews.some((row) => key(row.attempt) === key(data.attempt) && key(row.en) === key(data.en)))
          duplicate()
        if (reviews.length >= 50)
          throw new RequestError('A caregiver needs to review existing requests first.', 409)
        this.db
          .prepare('INSERT INTO reviews(owner, id, attempt, en, bn, at) VALUES (?, ?, ?, ?, ?, ?)')
          .run(owner, randomUUID(), data.attempt, data.en, data.bn, now)
        break
      }
      case '/review/resolve': {
        const review = this.db.prepare('SELECT * FROM reviews WHERE id = ? AND owner = ?').get(data.id, owner)
        if (!review) missing()
        if (data.approve)
          this.addWord(owner, {
            alias: review.attempt,
            en: data.en ?? review.en,
            bn: data.bn ?? review.bn,
            icon: data.icon,
          })
        this.db.prepare('DELETE FROM reviews WHERE id = ? AND owner = ?').run(data.id, owner)
        break
      }
      case '/learning/interest': {
        const overrides = this.learningOverrides(owner)
        if (data.choice === 'auto') delete overrides.interests[data.tag]
        else overrides.interests[data.tag] = data.choice
        this.setLearningOverrides(owner, overrides)
        break
      }
      case '/learning/difficulty': {
        const overrides = this.learningOverrides(owner)
        overrides.difficulty = data.level
        this.setLearningOverrides(owner, overrides)
        break
      }
      default:
        throw new RequestError('Route not found.', 404)
    }
  }

  snapshot({ id, unlocked }, now = Date.now()) {
    const row = this.db
      .prepare('SELECT name, goal, mic, pin_hash IS NOT NULL AS pinSet FROM households WHERE id = ?')
      .get(id)
    const events = this.db
      .prepare('SELECT kind, word, tag, result, level, at FROM events WHERE owner = ? ORDER BY at, rowid')
      .all(id)
    const pending = this.db.prepare('SELECT count(*) AS n FROM reviews WHERE owner = ?').get(id).n
    const history = events.map(({ kind, at, word, tag, result, level }) => ({
      kind,
      at,
      ...(word ? { word: word.startsWith('[') ? JSON.parse(word) : word } : {}),
      ...(tag ? { tag } : {}),
      ...(result ? { result } : {}),
      ...(level !== null ? { level } : {}),
    }))
    const words = this.words(id)
    return {
      name: row.name,
      consent: this.consent(id),
      goal: row.goal,
      pinSet: Boolean(row.pinSet),
      unlocked,
      mic: Boolean(row.mic),
      words,
      events: history,
      learning: buildLearning({ events: history, words, overrides: this.learningOverrides(id), now }),
      reviews: unlocked
        ? this.db
            .prepare(
              'SELECT id, attempt, en, bn, at FROM reviews WHERE owner = ? ORDER BY at DESC, rowid DESC',
            )
            .all(id)
        : [],
      pending,
    }
  }
}
