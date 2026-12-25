import { randomUUID } from 'node:crypto'
import { suggest, validFeature } from '../src/acoustics.mjs'
import { RequestError } from './input.mjs'
import { seal, open } from './private.mjs'

export function initInterpreter(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS speech_entries (
      owner TEXT NOT NULL REFERENCES households(id) ON DELETE CASCADE,
      id TEXT PRIMARY KEY, label TEXT NOT NULL, language TEXT NOT NULL, context TEXT NOT NULL,
      UNIQUE(owner, id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS speech_examples (
      owner TEXT NOT NULL, id TEXT PRIMARY KEY, entry TEXT NOT NULL, at INTEGER NOT NULL,
      feature TEXT NOT NULL, audio TEXT, context TEXT NOT NULL,
      FOREIGN KEY(owner, entry) REFERENCES speech_entries(owner, id) ON DELETE CASCADE
    ) STRICT;
    CREATE INDEX IF NOT EXISTS speech_examples_owner ON speech_examples(owner, entry);
    CREATE TABLE IF NOT EXISTS speech_reviews (
      owner TEXT NOT NULL REFERENCES households(id) ON DELETE CASCADE, at INTEGER NOT NULL,
      decision TEXT NOT NULL, proposed TEXT, chosen TEXT,
      FOREIGN KEY(owner, proposed) REFERENCES speech_entries(owner, id) ON DELETE CASCADE,
      FOREIGN KEY(owner, chosen) REFERENCES speech_entries(owner, id) ON DELETE CASCADE
    ) STRICT;
    CREATE INDEX IF NOT EXISTS speech_reviews_owner ON speech_reviews(owner, at);
  `)
}

export function clearSpeechHistory(db, owner) {
  db.prepare('DELETE FROM speech_reviews WHERE owner=?').run(owner)
}

export function clearSpeech(db, owner, keepFeatures = false) {
  if (keepFeatures) {
    db.prepare('UPDATE speech_examples SET audio=NULL WHERE owner=?').run(owner)
  } else {
    clearSpeechHistory(db, owner)
    db.prepare('DELETE FROM speech_entries WHERE owner=?').run(owner)
  }
}

export function speechSummary(db, owner) {
  const tally = { confirmed: 0, corrected: 0, rejected: 0 }
  for (const row of db
    .prepare('SELECT decision, count(*) AS n FROM speech_reviews WHERE owner=? GROUP BY decision')
    .all(owner)) {
    tally[row.decision] = row.n
  }
  return {
    ...tally,
    entries: db.prepare('SELECT count(*) AS n FROM speech_entries WHERE owner=?').get(owner).n,
    examples: db.prepare('SELECT count(*) AS n FROM speech_examples WHERE owner=?').get(owner).n,
  }
}

// 16 kHz, signed 16-bit PCM mono, capped at four seconds.
export function validClip(encoded) {
  if (typeof encoded !== 'string' || !encoded || encoded.length > 170668) return false
  const raw = Buffer.from(encoded, 'base64')
  return raw.length <= 128000 && raw.length % 2 === 0 && raw.toString('base64') === encoded
}

function check(ok) {
  if (!ok) throw new RequestError('Check the speech fields and try again.')
}

function text(value, optional = false) {
  check(
    typeof value === 'string' && value.isWellFormed() && !/[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(value),
  )
  const clean = value.trim().normalize('NFC').replace(/\s+/gu, ' ')
  check((optional || clean) && Array.from(clean).length <= 100)
  return clean
}

function exists(result) {
  if (!result) throw new RequestError('This item is no longer available.', 404)
  return result
}

function permitted(ok) {
  if (!ok) throw new RequestError('Enable the required speech permissions in Settings first.', 403)
}

function snapshot(db, owner) {
  const entries = db
    .prepare('SELECT id,label,language,context FROM speech_entries WHERE owner=? ORDER BY rowid DESC')
    .all(owner)
  const samples = db
    .prepare(
      'SELECT id,entry,context,at,audio IS NOT NULL AS saved FROM speech_examples WHERE owner=? ORDER BY at DESC,rowid DESC',
    )
    .all(owner)
  return {
    entries: entries.map(({ id, label, language, context }) => ({
      id,
      label: open(label),
      language,
      context: open(context),
      examples: samples
        .filter((sample) => sample.entry === id)
        .map(({ id, context, at, saved }) => ({ id, context: open(context), at, saved: !!saved })),
    })),
    history: db
      .prepare(
        'SELECT at,decision,proposed,chosen FROM speech_reviews WHERE owner=? ORDER BY at DESC,rowid DESC',
      )
      .all(owner),
  }
}

function references(db, owner) {
  const groups = new Map()
  for (const { entry, feature } of db
    .prepare('SELECT entry,feature FROM speech_examples WHERE owner=?')
    .all(owner)) {
    if (!groups.has(entry)) groups.set(entry, { id: entry, features: [] })
    groups.get(entry).features.push(JSON.parse(open(feature)))
  }
  return Array.from(groups.values())
}

function checkCapacity(db, owner, entry) {
  if (
    db.prepare('SELECT count(*) AS n FROM speech_examples WHERE owner=? AND entry=?').get(owner, entry).n >=
    12
  ) {
    throw new RequestError('This meaning already has 12 examples.', 409)
  }
}

function storeEntry(db, owner, data) {
  const { id } = data
  check(id === undefined || typeof id === 'string')
  check(data.language === 'bn' || data.language === 'en')
  const label = text(data.label)
  const context = text(data.context ?? '', true)
  const last = db.prepare('SELECT id,label FROM speech_entries WHERE owner=?').all(owner)
  if (last.some((e) => e.id !== id && open(e.label).toLowerCase() === label.toLowerCase())) {
    throw new RequestError('This meaning already exists.', 409)
  }
  if (id !== undefined) {
    exists(
      db
        .prepare('UPDATE speech_entries SET label=?,language=?,context=? WHERE owner=? AND id=?')
        .run(seal(label), data.language, seal(context), owner, id).changes,
    )
  } else {
    if (last.length >= 20) throw new RequestError('The dictionary already has 20 meanings.', 409)
    const created = randomUUID()
    db.prepare('INSERT INTO speech_entries(owner,id,label,language,context) VALUES (?,?,?,?,?)').run(
      owner,
      created,
      seal(label),
      data.language,
      seal(context),
    )
    return created
  }
}

function review(db, owner, data, now, consent) {
  permitted(consent.learn && consent.record)
  const { feature, decision, proposed, audio, newLabel, language } = data
  let entry = data.entry
  if (newLabel !== undefined || language !== undefined)
    check(decision === 'corrected' && entry === undefined && newLabel !== undefined && language !== undefined)
  check(validFeature(feature))
  const groups = references(db, owner)
  const best = suggest(feature, groups)
  // Recompute from the current child dictionary, rejecting stale reviews and mismatched confirmations.
  if (decision !== 'enroll') {
    if (best.id !== proposed) throw new RequestError('The dictionary changed. Try the match again.', 409)
    check(
      (decision === 'confirmed' && proposed && entry === proposed) ||
        (decision === 'corrected' && entry !== proposed) ||
        (decision === 'rejected' && entry === undefined && audio === undefined),
    )
  }
  if (decision !== 'rejected') {
    check(data.confirmed === true)
    if (newLabel !== undefined) entry = storeEntry(db, owner, { label: newLabel, language })
    check(typeof entry === 'string')
    exists(db.prepare('SELECT id FROM speech_entries WHERE owner=? AND id=?').get(owner, entry))
  }
  if (data.reviewOnly !== undefined) {
    check(
      data.reviewOnly === true &&
        decision === 'confirmed' &&
        audio === undefined &&
        data.context === undefined,
    )
  }
  if (decision !== 'rejected' && !data.reviewOnly) {
    if (audio !== undefined) {
      permitted(consent.saveAudio)
      check(validClip(audio))
    }
    const context = text(data.context ?? '', true)
    // Replaying one clip cannot provide the two examples required for a suggestion.
    const duplicate = groups.some((g) => g.features.some((f) => f.every((n, i) => n === feature[i])))
    if (duplicate) throw new RequestError('This example already exists. Record another take.', 409)
    checkCapacity(db, owner, entry)
    db.prepare(
      'INSERT INTO speech_examples(owner,id,entry,at,feature,audio,context) VALUES (?,?,?,?,?,?,?)',
    ).run(
      owner,
      randomUUID(),
      entry,
      now,
      seal(JSON.stringify(feature)),
      audio ? seal(audio) : null,
      seal(context),
    )
  }
  if (decision !== 'enroll' && consent.history) {
    db.prepare('INSERT INTO speech_reviews(owner,at,decision,proposed,chosen) VALUES (?,?,?,?,?)').run(
      owner,
      now,
      decision,
      proposed,
      entry ?? null,
    )
    db.prepare(
      'DELETE FROM speech_reviews WHERE rowid IN (SELECT rowid FROM speech_reviews WHERE owner=? ORDER BY at DESC,rowid DESC LIMIT -1 OFFSET 200)',
    ).run(owner)
  }
}

// Called in the household transaction after the caregiver PIN and active profile have been checked.
export function interpreter(db, owner, path, data, now, consent) {
  check(data && typeof data === 'object' && !Array.isArray(data))
  const fields = (...keys) => check(Object.keys(data).every((key) => keys.includes(key)))
  const { id } = data
  switch (path) {
    case '/speech/list':
      fields()
      break
    case '/speech/entry': {
      permitted(consent.learn)
      fields('id', 'label', 'language', 'context')
      storeEntry(db, owner, data)
      break
    }
    case '/speech/entry/delete':
      fields('id')
      check(typeof id === 'string')
      exists(db.prepare('DELETE FROM speech_entries WHERE owner=? AND id=?').run(owner, id).changes)
      break
    case '/speech/example/delete':
      fields('id')
      check(typeof id === 'string')
      exists(db.prepare('DELETE FROM speech_examples WHERE owner=? AND id=?').run(owner, id).changes)
      break
    case '/speech/example/move':
      permitted(consent.learn)
      fields('id', 'entry')
      check(typeof id === 'string' && typeof data.entry === 'string')
      exists(db.prepare('SELECT id FROM speech_entries WHERE owner=? AND id=?').get(owner, data.entry))
      checkCapacity(db, owner, data.entry)
      exists(
        db.prepare('UPDATE speech_examples SET entry=? WHERE owner=? AND id=?').run(data.entry, owner, id)
          .changes,
      )
      break
    case '/speech/play':
      permitted(consent.saveAudio)
      fields('id')
      check(typeof id === 'string')
      return {
        audio: open(
          exists(
            db.prepare('SELECT audio FROM speech_examples WHERE owner=? AND id=?').get(owner, id)?.audio,
          ),
        ),
      }
    case '/speech/match':
      permitted(consent.record && consent.learn)
      fields('feature')
      check(validFeature(data.feature))
      return suggest(data.feature, references(db, owner))
    case '/speech/review':
      fields(
        'feature',
        'decision',
        'entry',
        'proposed',
        'confirmed',
        'audio',
        'context',
        'newLabel',
        'language',
        'reviewOnly',
      )
      review(db, owner, data, now, consent)
      break
    default:
      throw new RequestError('Route not found.', 404)
  }
  return snapshot(db, owner)
}
