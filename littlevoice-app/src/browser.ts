import { fields, defaultConsent, defaultPreferences, protectedPaths, validate } from '../server/input.mjs'
import { ApiError, localRead, localSave, type Consent, type Preferences, type State, type Word } from './api'
import { buildLearning, emptyOverrides, normalizeOverrides, personalizeVersion, suggestActivity } from './learning.mjs'
import { baseWords } from './vocabulary.mjs'

// A static host has no API. This keeps one demo profile in localStorage with the same rules.
type Stored = {
  state: State
  overrides: ReturnType<typeof emptyOverrides>
  pinHash: string
  failures: number
  retryAfter: number
}
const storageKey = 'littlevoice_browser_state_v1'
const day = 86_400_000
const same = (a: string, b: string) => a.normalize('NFC').toLowerCase() === b.normalize('NFC').toLowerCase()

function fresh(): Stored {
  return {
    state: {
      name: 'Rumi',
      goal: 3,
      childId: 'browser',
      pinSet: false,
      unlocked: false,
      mic: false,
      words: [],
      events: [],
      reviews: [],
      pending: 0,
      consent: { ...defaultConsent },
      consentVersion: 'browser',
      preferences: { ...defaultPreferences } as Preferences,
      favorites: [],
      routines: [],
      plan: null,
      friend: 'puppy',
      outfit: '',
      scene: 'park',
      content: { off: [], lines: [], guides: [], signs: [] },
      learning: buildLearning(),
    },
    overrides: emptyOverrides(),
    pinHash: '',
    failures: 0,
    retryAfter: 0,
  }
}

function load(): Stored {
  const base = fresh()
  try {
    const saved = JSON.parse(localRead(storageKey)) as Partial<Stored>
    const stored = { ...base, ...saved, state: { ...base.state, ...saved.state } }
    stored.overrides = normalizeOverrides(saved.overrides)
    // Copies saved before permissions existed never agreed to keep history.
    if (!stored.state.consent.history) stored.state.events = []
    return stored
  } catch {
    return base
  }
}

function snapshot({ state, overrides }: Stored, now: number): State {
  return {
    ...state,
    children: state.unlocked ? [{ id: state.childId, name: state.name }] : undefined,
    pending: state.reviews.length,
    reviews: state.unlocked ? state.reviews : [],
    learning: buildLearning({ events: state.events, words: state.words, overrides, now }),
  }
}

async function digest(pin: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pin))
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function addWord(state: State, word: Omit<Word, 'id'>) {
  if (state.words.some((item) => same(item.en, word.en) && same(item.alias, word.alias)))
    throw new ApiError('This item already exists.', 409)
  if (state.words.length >= 128) throw new ApiError('Remove a word before adding another.', 409)
  state.words.push({ ...word, id: crypto.randomUUID() })
}

export async function browserRequest(path: string, body: object = {}): Promise<unknown> {
  const stored = load()
  const { state } = stored
  const now = Date.now()
  const missing = () => new ApiError('This item is no longer available.', 404)
  state.events = state.events.filter((event) => event.at >= now - 90 * day).slice(-2000)
  state.reviews = state.reviews.filter((review) => review.at >= now - 30 * day)

  const reading = path === '/state' || path === '/learning/plan'
  let data: any
  try {
    if (reading) fields(body, [])
    else data = validate(path, body)
  } catch (error) {
    const { message, status = 400 } = error as Error & { status?: number }
    throw new ApiError(message, status)
  }
  if (protectedPaths.has(path) && !state.unlocked) throw new ApiError('Unlock caregiver access first.', 403)

  switch (path) {
    case '/state':
      return snapshot(stored, now)
    case '/learning/plan': {
      const { plan, recommendations, story } = snapshot(stored, now).learning
      return { plan, recommendations, story, model: false, promptVersion: personalizeVersion }
    }
    case '/generate':
      return {
        ...suggestActivity(data.task, snapshot(stored, now).learning, state.words, state.goal),
        promptVersion: personalizeVersion + '-browser',
      }
    case '/rank':
      return { ids: data.candidates.map((item: { id: string }) => item.id), model: false }
    case '/lock':
      state.unlocked = false
      break
    case '/refresh':
      break
    case '/reset':
      Object.assign(stored, fresh())
      break
    case '/unlock': {
      if (stored.retryAfter > now) throw new ApiError('Too many attempts. Try again in one minute.', 429)
      const hash = await digest(data.pin)
      if (stored.pinHash && stored.pinHash !== hash) {
        const blocked = ++stored.failures >= 5
        if (blocked) Object.assign(stored, { failures: 0, retryAfter: now + 60_000 })
        localSave(storageKey, JSON.stringify(stored))
        throw blocked
          ? new ApiError('Too many attempts. Try again in one minute.', 429)
          : new ApiError('Incorrect PIN.', 401)
      }
      Object.assign(stored, { pinHash: hash, failures: 0, retryAfter: 0 })
      state.pinSet = state.unlocked = true
      break
    }
    case '/profile':
      Object.assign(state, { name: data.name, goal: data.goal, mic: data.mic })
      if (data.preferences) state.preferences = data.preferences
      break
    case '/consent': {
      const consent = { ...state.consent, ...data } as Consent
      if (consent.learn || consent.saveAudio || consent.sync || consent.sharing || consent.text || consent.speech || consent.assistant)
        throw new ApiError('This permission needs the local server.', 503)
      state.consent = consent
      if (!consent.history) state.events = []
      state.consentHistory = [{ at: now, consent }, ...(state.consentHistory ?? [])].slice(0, 50)
      break
    }
    case '/friend':
      Object.assign(state, data)
      break
    case '/routines':
      state.routines = data.routines
      break
    case '/favorite':
      if (![...baseWords, ...state.words].some((word) => word.id === data.id)) throw missing()
      state.favorites = state.favorites.includes(data.id)
        ? state.favorites.filter((id) => id !== data.id)
        : [...state.favorites, data.id]
      break
    case '/word':
      if (data.audio || data.photo) throw new ApiError('Photos and recordings need the local server.', 503)
      addWord(state, { ...data, language: data.language || undefined })
      break
    case '/word/update': {
      const word = state.words.find((item) => item.id === data.id)
      if (!word) throw missing()
      if (state.words.some((item) => item !== word && same(item.en, data.en) && same(item.alias, data.alias)))
        throw new ApiError('This item already exists.', 409)
      Object.assign(word, data, { language: data.language || undefined })
      break
    }
    case '/word/delete':
      if (!state.words.some((word) => word.id === data.id)) throw missing()
      state.words = state.words.filter((word) => word.id !== data.id)
      state.favorites = state.favorites.filter((id) => id !== data.id)
      break
    case '/review':
      if (state.reviews.some((item) => same(item.attempt, data.attempt) && same(item.en, data.en)))
        throw new ApiError('This item already exists.', 409)
      if (state.reviews.length >= 50)
        throw new ApiError('A caregiver needs to review existing requests first.', 409)
      state.reviews.unshift({ id: crypto.randomUUID(), ...data, at: now })
      break
    case '/review/resolve': {
      const review = state.reviews.find((item) => item.id === data.id)
      if (!review) throw missing()
      if (data.approve)
        addWord(state, {
          alias: review.attempt,
          en: data.en ?? review.en,
          bn: data.bn ?? review.bn,
          icon: data.icon,
        })
      state.reviews = state.reviews.filter((item) => item !== review)
      break
    }
    case '/event': {
      if (!state.consent.history) throw new ApiError('Activity history is disabled.', 403)
      if (data.audio) throw new ApiError('Photos and recordings need the local server.', 503)
      const known = new Set([...baseWords, ...state.words].map((word) => word.id))
      if ([data.word ?? []].flat().some((id: string) => !known.has(id)))
        throw new ApiError('Choose a word from your board.', 400)
      const { kind, word, tag, result, level, detail } = data
      state.events.push({
        kind,
        at: now,
        ...(word && { word }),
        ...(tag && { tag }),
        ...(result && { result }),
        ...(level !== undefined && { level }),
        ...(detail && { detail }),
      })
      break
    }
    case '/learning/interest':
      if (data.choice === 'auto') delete stored.overrides.interests[data.tag as never]
      else Object.assign(stored.overrides.interests, { [data.tag]: data.choice })
      break
    case '/learning/difficulty':
      stored.overrides.difficulty = data.level
      break
    default:
      throw new ApiError('This feature needs the local server.', 503)
  }
  localSave(storageKey, JSON.stringify(stored))
  return snapshot(stored, now)
}
