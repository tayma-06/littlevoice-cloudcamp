import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { baseWords } from '../src/vocabulary.mjs'
import { findMatches } from '../src/match.mjs'
import { buildLearning, emptyOverrides, normalizeOverrides } from '../src/learning.mjs'
import { RequestError, defaultConsent, defaultPreferences } from './input.mjs'
import { loadLocalKey, seal, open } from './private.mjs'
import { initContent, publicContent, report } from './content.mjs'
import { initCare, dailyPlan, revokeCare, revokeCareAudio } from './care.mjs'
import { clearAssistant, initAssistant } from './ask.mjs'
import { initInterpreter, clearSpeech, clearSpeechHistory, speechSummary, validClip } from './interpreter.mjs'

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
    if(filename!==':memory:') loadLocalKey()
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
        kind TEXT NOT NULL, word TEXT, at INTEGER NOT NULL
      ) STRICT;
      CREATE INDEX IF NOT EXISTS events_owner ON events(owner, at);
      CREATE TABLE IF NOT EXISTS reviews (
        owner TEXT NOT NULL REFERENCES households(id) ON DELETE CASCADE,
        id TEXT PRIMARY KEY, attempt TEXT NOT NULL, en TEXT NOT NULL, bn TEXT NOT NULL, at INTEGER NOT NULL
      ) STRICT;
      CREATE INDEX IF NOT EXISTS reviews_owner ON reviews(owner, at);
    `)
    this.transact(()=>{
      this.migrate()
      initInterpreter(this.db)
      initCare(this.db)
      initContent(this.db)
      initAssistant(this.db)
    })
  }

  migrate() {
    const db=this.db
    const columns = (table,definitions) => {
      const existing = db.prepare(`PRAGMA table_info(${table})`).all().map(col=>col.name)
      for(const [name,type] of Object.entries(definitions)) {
        if(!existing.includes(name)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${type}`)
      }
    }
    columns('households',{
      account:'TEXT REFERENCES households(id) ON DELETE CASCADE',active:'TEXT',consent:"TEXT NOT NULL DEFAULT '{}'",
      version:'TEXT',preferences:'TEXT',routines:'TEXT',favorites:"TEXT NOT NULL DEFAULT '[]'",friend:"TEXT NOT NULL DEFAULT 'puppy'",
      outfit:"TEXT NOT NULL DEFAULT ''",scene:"TEXT NOT NULL DEFAULT 'park'"
    })
    columns('words',{photo:'TEXT',audio:'TEXT',language:'TEXT'})
    columns('events',{id:'TEXT',detail:'TEXT',audio:'TEXT',sync_key:'TEXT',tag:'TEXT',result:'TEXT',level:'INTEGER'})
    db.exec(`
      CREATE UNIQUE INDEX IF NOT EXISTS event_id ON events(id);
      CREATE UNIQUE INDEX IF NOT EXISTS event_sync ON events(owner,sync_key);
      CREATE INDEX IF NOT EXISTS children_of ON households(account);
      CREATE TABLE IF NOT EXISTS permissions (
        owner TEXT NOT NULL REFERENCES households(id) ON DELETE CASCADE,
        version TEXT PRIMARY KEY, consent TEXT NOT NULL, at INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS learning_overrides (
        owner TEXT PRIMARY KEY REFERENCES households(id) ON DELETE CASCADE, data TEXT NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS audit (
        owner TEXT NOT NULL REFERENCES households(id) ON DELETE CASCADE, path TEXT NOT NULL, at INTEGER NOT NULL
      ) STRICT;
    `)
    // Move legacy single profiles into their own rows. PINs and cookies belong to the account.
    for(const row of db.prepare('SELECT id,name,goal FROM households WHERE account IS NULL AND active IS NULL').all()) {
      const child=this.createChild(row.id,row.name)
      db.prepare('UPDATE households SET goal=? WHERE id=?').run(row.goal,child)
      db.prepare("UPDATE households SET name='Rumi',goal=3,mic=0 WHERE id=?").run(row.id)
      for(const table of ['events','words','reviews','learning_overrides']) db.prepare(`UPDATE ${table} SET owner=? WHERE owner=?`).run(child,row.id)
    }
    db.exec("UPDATE events SET id=lower(hex(randomblob(16))) WHERE id IS NULL")
  }

  createChild(account,name){
    if(this.db.prepare('SELECT count(*) n FROM households WHERE account=?').get(account).n>=10)
      throw new RequestError('This account already has ten profiles.',409)
    const child=randomUUID()
    this.db.prepare('INSERT INTO households(id,account,name,version,consent) VALUES(?,?,?,?,?)')
      .run(child,account,name,randomUUID(),JSON.stringify(defaultConsent))
    this.db.prepare('UPDATE households SET active=? WHERE id=?').run(child,account)
    return child
  }

  selectChild(session,path,data){
    const {account,id}=session
    if(path==='/child/create') {
      session.id=this.createChild(account,data.name)
      return
    }
    let next=data.id
    if(path==='/child/delete'){
      if(data.id!==id) missing()
      next=this.db.prepare('SELECT id FROM households WHERE account=? AND id!=? ORDER BY rowid LIMIT 1').get(account,id)?.id
      this.db.prepare('DELETE FROM households WHERE id=? AND account=?').run(id,account)
      if(!next) next=this.createChild(account,'Rumi')
    }
    if(!this.db.prepare('SELECT id FROM households WHERE id=? AND account=?').get(next,account)) missing()
    this.db.prepare('UPDATE households SET active=? WHERE id=?').run(next,account)
    session.id=next
  }

  consent(owner) {
    const row=this.db.prepare('SELECT consent FROM households WHERE id=?').get(owner)
    return {...defaultConsent,...JSON.parse(row.consent)}
  }

  setConsent(owner, consent, now) {
    const previous=this.consent(owner)
    consent={...previous,...consent}
    if((!consent.record&&(consent.learn||consent.saveAudio)) || (consent.sync&&!consent.history)) throw new RequestError('Invalid permission combination.',400)
    if(!consent.learn && previous.learn) clearSpeech(this.db,owner)
    if(!consent.saveAudio && previous.saveAudio){
      clearSpeech(this.db,owner,true)
      revokeCareAudio(this.db,owner)
      this.db.prepare('UPDATE events SET audio=NULL WHERE owner=?').run(owner)
      this.db.prepare('UPDATE words SET audio=NULL WHERE owner=?').run(owner)
    }
    if(!consent.history && previous.history) {
      revokeCareAudio(this.db,owner)
      this.db.prepare('DELETE FROM events WHERE owner=?').run(owner)
      clearSpeechHistory(this.db,owner)
    }
    if(!consent.sharing && previous.sharing) revokeCare(this.db,owner)
    if(!consent.assistant && previous.assistant) clearAssistant(this.db,owner)
    const version=randomUUID()
    const value=JSON.stringify(consent)
    this.db.prepare('INSERT INTO permissions(owner,version,consent,at) VALUES(?,?,?,?)').run(owner,version,value,now)
    this.db.prepare('UPDATE households SET version=?,consent=? WHERE id=?').run(version,value,owner)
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
    this.db.prepare('DELETE FROM speech_reviews WHERE at < ?').run(now - 90 * day)
    this.db.prepare('DELETE FROM audit WHERE at < ?').run(now - 90 * day)
    this.db.prepare('DELETE FROM events WHERE at < ?').run(now - 90 * day)
    this.db.prepare('DELETE FROM reviews WHERE at < ?').run(now - 30 * day)
  }

  session(household, access, now, create) {
    const row = household && this.db.prepare('SELECT * FROM households WHERE id = ? AND account IS NULL').get(digest(household))
    if (!row) {
      if (!create) throw new RequestError('Reload the app to start a session.', 401)
      household = token()
      const id = digest(household)
      this.db.prepare('INSERT INTO households(id) VALUES (?)').run(id)
      return { id:this.createChild(id,'Rumi'),account:id, household, unlocked: false }
    }
    const unlocked = Boolean(access && row.access_hash === digest(access) && row.unlocked_until > now)
    if (unlocked) {
      this.db.prepare('UPDATE households SET unlocked_until = ? WHERE id = ?').run(now + pinLifetime, row.id)
    }
    if(!this.db.prepare('SELECT id FROM households WHERE id=? AND account=?').get(row.active,row.id)) missing()
    return { id: row.active, account:row.id, unlocked }
  }

  unlock(session, pin, now) {
    const row = this.db.prepare('SELECT * FROM households WHERE id = ?').get(session.account)
    if (row.retry_after > now) throw new RequestError('Too many attempts. Try again in one minute.', 429)
    const salt = row.salt ?? token()
    const hash = scryptSync(pin, salt, 32)
    if (row.pin_hash && !timingSafeEqual(row.pin_hash, hash)) {
      // Return the error so the failed-attempt counter is committed.
      const failures = row.failures + 1
      const blocked = failures >= 5
      this.db
        .prepare('UPDATE households SET failures = ?, retry_after = ? WHERE id = ?')
        .run(blocked ? 0 : failures, blocked ? now + 60_000 : 0, session.account)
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
      .run(salt, hash, digest(session.access), now + pinLifetime, session.account)
  }

  lock(session) {
    this.db
      .prepare('UPDATE households SET access_hash = NULL, unlocked_until = 0 WHERE id = ?')
      .run(session.account)
    session.access = ''
    session.unlocked = false
  }

  reset(session, now) {
    this.db.prepare('DELETE FROM households WHERE id = ?').run(session.account)
    Object.assign(session, this.session(null, null, now, true), { access: '' })
  }

  words(owner) {
    return this.db
      .prepare('SELECT id, en, bn, alias, icon,photo,audio,language FROM words WHERE owner = ? ORDER BY rowid')
      .all(owner)
      .map(({photo,audio,language,...word})=>({...word,...(photo && {photo:open(photo)}),...(audio && {audio:open(audio)}),...(language && {language})}))
  }

  learningOverrides(owner) {
    const row = this.db.prepare('SELECT data FROM learning_overrides WHERE owner = ?').get(owner)
    return row ? normalizeOverrides(JSON.parse(row.data)) : emptyOverrides()
  }

  setLearningOverrides(owner, overrides) {
    this.db
      .prepare(
        'INSERT INTO learning_overrides(owner, data) VALUES (?, ?) ON CONFLICT(owner) DO UPDATE SET data = excluded.data',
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

  addWord(owner, { en, bn, alias, icon,photo,audio,language }) {
    const words = this.words(owner)
    if (words.some((word) => key(word.en) === key(en) && key(word.alias) === key(alias))) duplicate()
    if (words.length >= 128) throw new RequestError('Remove a word before adding another.', 409)
    if(audio!==undefined && !this.consent(owner).saveAudio) throw new RequestError('Saving audio is disabled.',403)
    if(audio!==undefined && !validClip(audio)) throw new RequestError('Check this recording.')
    if(words.reduce((n,w)=>n+(w.audio?.length??0)+(w.photo?.length??0),0)+(photo?.length??0)+(audio?.length??0)>3_000_000)
      throw new RequestError('Remove a photo or recording first.',409)
    this.db
      .prepare('INSERT INTO words(owner, id, en, bn, alias, icon,photo,audio,language) VALUES (?, ?, ?, ?, ?, ?,?,?,?)')
      .run(owner, randomUUID(), en, bn, alias, icon,photo?seal(photo):null,audio?seal(audio):null,language||null)
  }

  updateWord(owner, { id, en, bn, alias, icon, language }) {
    const words = this.words(owner)
    const old = words.find((word) => word.id === id)
    if (!old) missing()
    if (words.some((word) => word.id !== id && key(word.en) === key(en) && key(word.alias) === key(alias)))
      duplicate()
    // A saved recording speaks the old wording, so it cannot stay on a tile with a new message.
    const reworded = old.en.normalize('NFC') !== en || old.bn.normalize('NFC') !== bn
    this.db
      .prepare(
        'UPDATE words SET en=?,bn=?,alias=?,icon=?,language=?,audio=CASE WHEN ? THEN NULL ELSE audio END WHERE id=? AND owner=?',
      )
      .run(en, bn, alias, icon, language || null, Number(reworded), id, owner)
  }

  update(owner, path, data, now) {
    switch (path) {
      case '/profile':
        this.db
          .prepare('UPDATE households SET name = ?, goal = ?, mic = ?,preferences=coalesce(?,preferences) WHERE id = ?')
          .run(data.name, data.goal, Number(data.mic),data.preferences?seal(JSON.stringify(data.preferences)):null,owner)
        break
      case '/consent':
        this.setConsent(owner,data,now)
        break
      case '/friend':
        this.db.prepare('UPDATE households SET friend=?,outfit=?,scene=? WHERE id=?').run(data.friend,data.outfit,data.scene,owner)
        break
      case '/report':
        report(this.db,owner,data,now)
        break
      case '/routines':
        this.db.prepare('UPDATE households SET routines=? WHERE id=?').run(seal(JSON.stringify(data.routines)),owner)
        break
      case '/favorite': {
        if(!starterIds.has(data.id) && !this.db.prepare('SELECT id FROM words WHERE owner=? AND id=?').get(owner,data.id)) missing()
        const favorites = new Set(JSON.parse(this.db.prepare('SELECT favorites FROM households WHERE id=?').get(owner).favorites))
        if(!favorites.delete(data.id)) favorites.add(data.id)
        this.db.prepare('UPDATE households SET favorites=? WHERE id=?').run(JSON.stringify([...favorites]),owner)
        break
      }
      case '/sync':
      case '/event': {
        const consent=this.consent(owner)
        if(!consent.history) throw new RequestError('Activity history is disabled.',403)
        if(data.audio!==undefined) {
          if(!consent.record || !consent.saveAudio) throw new RequestError('Saving audio is disabled.',403)
          if(!validClip(data.audio)) throw new RequestError('Check this recording.')
        }
        if(path==='/sync') {
          const {version}=this.db.prepare('SELECT version FROM households WHERE id=?').get(owner)
          if(!consent.sync || version!==data.version) throw new RequestError('Offline sync is disabled.',403)
          if(data.at<now-90*day || data.at>now+60_000) throw new RequestError('Invalid offline time.')
        }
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
          .prepare('INSERT INTO events(id,owner,kind,word,at,detail,audio,sync_key,tag,result,level) VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(owner,sync_key) DO NOTHING')
          .run(randomUUID(),owner,data.kind,value,Math.min(data.at??now,now),data.detail?JSON.stringify(data.detail):null,
            data.audio?seal(data.audio):null,data.key??null,data.tag??null,data.result??null,data.level??null)
        this.db
          .prepare(
            `DELETE FROM events WHERE rowid IN
          (SELECT rowid FROM events WHERE owner = ? ORDER BY at DESC, rowid DESC LIMIT -1 OFFSET 2000)`,
          )
          .run(owner)
        break
      }
      case '/learning/interest': {
        const overrides = this.learningOverrides(owner)
        if (data.choice === 'auto') delete overrides.interests[data.tag]
        else overrides.interests[data.tag] = data.choice
        this.setLearningOverrides(owner, overrides)
        break
      }
      case '/learning/difficulty':
        this.setLearningOverrides(owner, { ...this.learningOverrides(owner), difficulty: data.level })
        break
      case '/word':
        this.addWord(owner, data)
        break
      case '/word/update':
        this.updateWord(owner, data)
        break
      case '/word/delete':
        if (!this.db.prepare('DELETE FROM words WHERE id = ? AND owner = ?').run(data.id, owner).changes)
          missing()
        this.db.prepare('UPDATE households SET favorites=(SELECT json_group_array(value) FROM json_each(favorites) WHERE value!=?) WHERE id=?').run(data.id,owner)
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
      default:
        throw new RequestError('Route not found.', 404)
    }
  }

  snapshot({ id, account, unlocked },now) {
    const row = this.db.prepare('SELECT * FROM households WHERE id = ? AND account=?').get(id,account)
    const pinSet=Boolean(this.db.prepare('SELECT pin_hash IS NOT NULL AS pinSet FROM households WHERE id=?').get(account).pinSet)
    const consent=this.consent(id)
    const preferences=row.preferences ? JSON.parse(open(row.preferences)) : {...defaultPreferences}
    if(!unlocked) {
      for(const field of ['age','baseline','notes','topics','mode']) preferences[field]=defaultPreferences[field]
    }
    const events = consent.history ? this.db
      .prepare('SELECT kind, word, at,detail,tag,result,level FROM events WHERE owner = ? ORDER BY at, rowid')
      .all(id):[]
    const history = events.map(({ kind, at, word, detail, tag, result, level }) => ({
      kind, at, ...(word&&{word:word.startsWith('[') ? JSON.parse(word) : word}),
      ...(tag && {tag}), ...(result && {result}), ...(level!==null && {level}),
      ...(unlocked && detail && {detail:JSON.parse(detail)})
    }))
    const words = this.words(id)
    const pending = this.db.prepare('SELECT count(*) AS n FROM reviews WHERE owner = ?').get(id).n
    return {
      name: row.name,
      goal: row.goal,
      pinSet,
      childId:id,
      preferences,
      consent,consentVersion:row.version,
      favorites:JSON.parse(row.favorites),
      routines:row.routines?JSON.parse(open(row.routines)):[],
      friend:({fox:'puppy',pip:'kitten'})[row.friend]||row.friend,outfit:row.outfit,scene:row.scene,
      content:publicContent(this.db),
      plan:dailyPlan(this.db,id,now),
      ...(unlocked && {
        children:this.db.prepare('SELECT id,name FROM households WHERE account=? ORDER BY rowid').all(account),
        consentHistory:this.db.prepare('SELECT consent,at FROM permissions WHERE owner=? ORDER BY at DESC,rowid DESC').all(id).map(row=>({...row,consent:JSON.parse(row.consent)})),
        speech:speechSummary(this.db,id)
      }),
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
