import {
  activityTasks,
  applyActivityGenerated,
  buildLearning,
  emptyOverrides,
  normalizeOverrides,
  personalizeVersion,
  themeIds,
} from './learning.mjs'

import { interpretation } from './interpret.mjs'
import { baseWords } from './vocabulary.mjs'

export type Lang = 'en' | 'bn'
export type Pair = [string, string]
export type Word = { id: string; en: string; bn: string; alias: string; icon: string }
export type Theme =
  | 'animals'
  | 'nature'
  | 'feelings'
  | 'games'
  | 'stories'
  | 'routines'
  | 'needs'
  | 'social'
export type SkillId = 'words' | 'actions' | 'phrases'
export type Difficulty = 'gentle' | 'steady' | 'stretch'
export type Preference = 'auto' | 'favorite' | 'hidden'
export type EventDetail = { tag?: Theme; result?: 'correct' | 'retry'; level?: number }
export type Usage = {
  kind: 'talk' | 'play' | 'story' | 'adventure' | 'confirmed' | 'rejected' | 'choice' | 'answer'
  word?: string | string[]
  tag?: Theme
  result?: 'correct' | 'retry'
  level?: number
  at: number
}
export type Review = { id: string; attempt: string; en: string; bn: string; at: number }
export type Interest = {
  tag: Theme
  label: Pair
  score: number
  evidence: number
  trend: 'rising' | 'steady' | 'quiet'
  choice: Preference
}
export type Skill = {
  id: SkillId
  label: Pair
  level: 'emerging' | 'developing' | 'strong'
  accuracy: number | null
  evidence: number
}
export type Mistake = { word: string; label: string; tag: Theme; count: number; lastAt: number }
export type Recommendation = {
  activity: 'talk' | 'play' | 'story' | 'adventure'
  tag: Theme
  label: Pair
  reason: Pair
}
export type Overrides = {
  interests: Partial<Record<Theme, 'favorite' | 'hidden'>>
  difficulty: 'auto' | Difficulty
}
export type Learning = {
  version: string
  updatedAt: number
  interests: Interest[]
  skills: Skill[]
  mistakes: Mistake[]
  difficulty: Difficulty
  recommendations: Recommendation[]
  plan: Pair[]
  story: { friend: number; place: number; mood: number; line: Pair }
  overrides: Overrides
  model: boolean
}
export type Telemetry = {
  promptVersion: string
  latencyMs: number
  estimatedPromptTokens: number
  estimatedResponseTokens: number
  model: boolean
  status: 'ok' | 'error' | 'invalid' | 'disabled'
}
export type Personalization = Pick<Learning, 'plan' | 'recommendations' | 'story' | 'model'> & {
  promptVersion: string
  telemetry?: Telemetry
}
export type GeneratedActivity = {
  task: 'story' | 'game' | 'routine'
  activity: 'talk' | 'play' | 'story' | 'adventure'
  theme: Theme
  skill: SkillId
  level: Difficulty
  step: number
  word: string | null
  recommendation: Recommendation
  story: { friend: number; place: number; mood: number; line: Pair }
  line: Pair
  model: boolean
  promptVersion: string
  telemetry?: Telemetry
}
export type RecordEvent = (
  kind: Usage['kind'],
  word?: Usage['word'],
  detail?: EventDetail,
) => void
export type State = {
  consent: { text: boolean; speech: boolean }
  name: string
  goal: number
  pinSet: boolean
  unlocked: boolean
  mic: boolean
  words: Word[]
  events: Usage[]
  learning: Learning
  reviews: Review[]
  pending: number
}
export type Post = (path: string, data?: object) => Promise<State>

type Stored = {
  state: State
  overrides: Overrides
  pinHash: string
  failures: number
  retryAfter: number
}

const browserKey = 'littlevoice_browser_state_v1'
const eventKinds = new Set<Usage['kind']>([
  'talk',
  'play',
  'story',
  'adventure',
  'confirmed',
  'rejected',
  'choice',
  'answer',
])
const protectedPaths = new Set([
  '/profile',
  '/consent',
  '/word',
  '/word/delete',
  '/review/resolve',
  '/learning/interest',
  '/learning/difficulty',
  '/reset',
])
const starterIds = new Set(baseWords.map(word => word.id))

class ApiRequestError extends Error {}

let browserMode = false
let serverConnected = false
let memoryStored: Stored | undefined
let unlockedUntil = 0
export const isBrowserMode = () => browserMode

export async function request<T>(path: string, data?: object): Promise<T> {
  if (browserMode) return browserRequest<T>(path, data)
  try {
    const res = await fetch(
      '/api' + path,
      data === undefined
        ? { cache: 'no-store' }
        : {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
          },
    )
    if (!(res.headers.get('content-type') || '').toLowerCase().includes('application/json')) {
      if (serverConnected || path !== '/state' || data !== undefined) throw new ApiRequestError('The server is unavailable. Your message has been kept.')
      browserMode = true
      return browserRequest<T>(path, data)
    }
    serverConnected = true
    const payload = await res.json()
    if (!res.ok) throw new ApiRequestError(payload.error || 'Could not save changes')
    return payload as T
  } catch (error) {
    if (error instanceof ApiRequestError || serverConnected || path !== '/state' || data !== undefined) throw error
    browserMode = true
    return browserRequest<T>(path, data)
  }
}

function fresh(): Stored {
  return {
    state: {
      consent: { text: false, speech: false },
      name: 'Rumi',
      goal: 3,
      pinSet: false,
      unlocked: false,
      mic: false,
      words: [],
      events: [],
      learning: buildLearning() as unknown as Learning,
      reviews: [],
      pending: 0,
    },
    overrides: emptyOverrides() as Overrides,
    pinHash: '',
    failures: 0,
    retryAfter: 0,
  }
}

function loadStored(): Stored {
  const raw = localRead(browserKey)
  if (!raw) return memoryStored || fresh()
  try {
    const parsed = JSON.parse(raw) as Partial<Stored>
    const state: State = { ...fresh().state, ...(parsed.state || {}) }
    state.words = Array.isArray(state.words) ? state.words : []
    state.events = Array.isArray(state.events) ? state.events : []
    state.reviews = Array.isArray(state.reviews) ? state.reviews : []
    state.pending = state.reviews.length
    state.unlocked = unlockedUntil > Date.now()
    state.consent = { text: false, speech: false }
    return {
      state,
      overrides: normalizeOverrides(parsed.overrides ?? parsed.state?.learning?.overrides) as Overrides,
      pinHash: typeof parsed.pinHash === 'string' ? parsed.pinHash : '',
      failures: Number.isInteger(parsed.failures) ? Number(parsed.failures) : 0,
      retryAfter: Number.isFinite(parsed.retryAfter) ? Number(parsed.retryAfter) : 0,
    }
  } catch {
    return fresh()
  }
}

function saveStored(stored: Stored) {
  memoryStored = stored
  localSave(browserKey, JSON.stringify({ ...stored, state: { ...stored.state, unlocked: false } }))
}

function snapshot(stored: Stored): State {
  const { state } = stored
  const events = state.events.map((event) => ({
    ...event,
    ...(Array.isArray(event.word) ? { word: [...event.word] } : {}),
  }))
  return {
    ...state,
    words: state.words.map((word) => ({ ...word })),
    events,
    learning: buildLearning({
      events,
      words: state.words,
      overrides: stored.overrides,
      now: Date.now(),
    }) as unknown as Learning,
    reviews: state.unlocked ? state.reviews.map((review) => ({ ...review })) : [],
    pending: state.reviews.length,
  }
}

function clean(value: unknown, max = 100): string {
  if (typeof value !== 'string') throw new Error('Check the fields and try again.')
  const result = value.normalize('NFC').trim().replace(/\s+/gu, ' ')
  if (!result || Array.from(result).length > max) throw new Error('Check the fields and try again.')
  return result
}

function optional(value: unknown, max = 100): string {
  if (value === undefined || value === null || value === '') return ''
  return clean(value, max)
}

function normalize(value: string): string {
  return value.normalize('NFC').toLowerCase()
}

function newId(): string {
  return globalThis.crypto?.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

async function hash(value: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle
  if (subtle) {
    const digest = await subtle.digest('SHA-256', new TextEncoder().encode(value))
    return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
  }
  let result = 2166136261
  for (let i = 0; i < value.length; i++) {
    result ^= value.charCodeAt(i)
    result = Math.imul(result, 16777619)
  }
  return (result >>> 0).toString(16)
}

function prune(state: State, now: number) {
  state.events = state.events.filter((event) => Number(event.at) >= now - 90 * 86_400_000).slice(-2000)
  state.reviews = state.reviews.filter((review) => Number(review.at) >= now - 30 * 86_400_000).slice(-50)
  state.pending = state.reviews.length
}

function requireUnlock(stored: Stored) {
  if (!stored.state.unlocked) throw new Error('Unlock caregiver access first.')
}

function addWord(state: State, word: Omit<Word, 'id'>) {
  if (state.words.length >= 128) throw new Error('Remove a word before adding another.')
  if (
    state.words.some(
      (item) => normalize(item.en) === normalize(word.en) && normalize(item.alias) === normalize(word.alias),
    )
  )
    throw new Error('This item already exists.')
  state.words.unshift({ ...word, id: newId() })
}

async function browserRequest<T>(path: string, data: object = {}): Promise<T> {
  const stored = loadStored()
  const { state } = stored
  const now = Date.now()
  prune(state, now)

  state.unlocked = unlockedUntil > now
  if (path === '/state') return snapshot(stored) as T
  if (path === '/interpret') {
    const body = data as { text: string; language: Lang; context?: string }
    if (typeof body.text !== 'string' || body.text.length > 100 || !['en', 'bn'].includes(body.language)) throw new Error('Check your words.')
    return interpretation(body.text, [...baseWords, ...state.words], body.language, body.context) as T
  }
  if (path.startsWith('/speech/') || path === '/ai/status') throw new Error('Speech services need the local Node server. Device speech and pictures remain available.')
  if (path === '/learning/plan') {
    const { learning } = snapshot(stored)
    return {
      plan: learning.plan,
      recommendations: learning.recommendations,
      story: learning.story,
      model: false,
      promptVersion: personalizeVersion,
    } as T
  }
  if (path === '/generate') {
    const task = (data as { task?: unknown }).task
    if (typeof task !== 'string' || !activityTasks.includes(task)) throw new Error('Check the fields and try again.')
    const current = snapshot(stored)
    const learning = current.learning
    const interest = learning.interests[0]?.tag || 'games'
    const skill = learning.skills[0]?.id || 'words'
    const word = current.words.find((item) => item.en.toLowerCase().includes(interest.slice(0, 3)))?.id ?? null
    const generated = applyActivityGenerated(
      task,
      {
        activity: { story: 'story', game: 'play', routine: 'adventure' }[task],
        theme: interest,
        skill,
        level: learning.difficulty,
        step: Math.max(0, Math.min(4, state.goal - 1)),
        word,
        story: {},
      },
      learning as never,
      state.words,
    )
    return {
      ...generated,
      model: false,
      promptVersion: personalizeVersion + '-browser',
    } as T
  }
  if (path === '/rank') {
    const body = data as { candidates?: { id?: unknown }[] }
    const candidates = Array.isArray(body.candidates) ? body.candidates : []
    return {
      model: false,
      ids: candidates.map((candidate) => clean(candidate.id, 64)),
    } as T
  }
  if (path === '/lock') {
    state.unlocked = false
    unlockedUntil = 0
  } else if (path === '/reset') {
    requireUnlock(stored)
    unlockedUntil = 0
    const replacement = fresh()
    stored.state = replacement.state
    stored.overrides = replacement.overrides
    stored.pinHash = replacement.pinHash
    stored.failures = replacement.failures
    stored.retryAfter = replacement.retryAfter
  } else if (path === '/unlock') {
    const pin = (data as { pin?: unknown }).pin
    if (typeof pin !== 'string' || !/^\d{4,8}$/.test(pin)) throw new Error('Enter a PIN with 4 to 8 digits.')
    if (stored.retryAfter > now) throw new Error('Too many attempts. Try again in one minute.')
    const candidate = await hash(pin)
    if (stored.pinHash && stored.pinHash !== candidate) {
      stored.failures += 1
      if (stored.failures >= 5) {
        stored.failures = 0
        stored.retryAfter = now + 60_000
      }
      saveStored(stored)
      throw new Error(
        stored.retryAfter > now ? 'Too many attempts. Try again in one minute.' : 'Incorrect PIN.',
      )
    }
    stored.pinHash = candidate
    stored.failures = 0
    stored.retryAfter = 0
    state.pinSet = true
    state.unlocked = true
    unlockedUntil = now + 15 * 60_000
  } else if (protectedPaths.has(path)) {
    requireUnlock(stored)
    if (path === '/consent') {
      throw new Error('Provider choices require the local Node server. No data was sent.')
    } else if (path === '/profile') {
      const body = data as { name?: unknown; goal?: unknown; mic?: unknown }
      if (!Number.isInteger(body.goal) || Number(body.goal) < 1 || Number(body.goal) > 10)
        throw new Error('Check the fields and try again.')
      if (typeof body.mic !== 'boolean') throw new Error('Check the fields and try again.')
      state.name = clean(body.name, 40)
      state.goal = Number(body.goal)
      state.mic = body.mic
    } else if (path === '/word') {
      const body = data as Record<string, unknown>
      addWord(state, {
        en: clean(body.en),
        bn: optional(body.bn),
        alias: optional(body.alias),
        icon: clean(body.icon ?? 'star', 64),
      })
    } else if (path === '/word/delete') {
      const id = clean((data as { id?: unknown }).id, 64)
      const remaining = state.words.filter((word) => word.id !== id)
      if (remaining.length === state.words.length) throw new Error('This item is no longer available.')
      state.words = remaining
    } else if (path === '/review/resolve') {
      const body = data as { id?: unknown; approve?: unknown; en?: unknown; bn?: unknown; icon?: unknown }
      const id = clean(body.id, 64)
      if (typeof body.approve !== 'boolean') throw new Error('Check the fields and try again.')
      const index = state.reviews.findIndex((review) => review.id === id)
      if (index < 0) throw new Error('This item is no longer available.')
      const review = state.reviews[index]
      if (body.approve) {
        addWord(state, {
          en: body.en === undefined ? review.en : clean(body.en),
          bn: body.bn === undefined ? review.bn : optional(body.bn),
          alias: review.attempt,
          icon: clean(body.icon ?? 'star', 64),
        })
      }
      state.reviews.splice(index, 1)
    } else if (path === '/learning/interest') {
      const body = data as { tag?: unknown; choice?: unknown }
      if (
        typeof body.tag !== 'string' ||
        !themeIds.includes(body.tag as Theme) ||
        (body.choice !== 'auto' && body.choice !== 'favorite' && body.choice !== 'hidden')
      )
        throw new Error('Check the fields and try again.')
      if (body.choice === 'auto') delete stored.overrides.interests[body.tag as Theme]
      else stored.overrides.interests[body.tag as Theme] = body.choice
    } else if (path === '/learning/difficulty') {
      const level = (data as { level?: unknown }).level
      if (level !== 'auto' && level !== 'gentle' && level !== 'steady' && level !== 'stretch')
        throw new Error('Check the fields and try again.')
      stored.overrides.difficulty = level
    }
  } else if (path === '/event') {
    const body = data as {
      kind?: unknown
      word?: unknown
      tag?: unknown
      result?: unknown
      level?: unknown
    }
    if (typeof body.kind !== 'string' || !eventKinds.has(body.kind as Usage['kind']))
      throw new Error('Check the fields and try again.')
    let word: string | string[] | undefined
    if (Array.isArray(body.word)) {
      if (body.kind !== 'talk' || !body.word.length || body.word.length > 6)
        throw new Error('Check the fields and try again.')
      word = body.word.map((item) => clean(item, 64))
    } else if (body.word !== undefined) {
      word = clean(body.word, 64)
    }
    if (word !== undefined) {
      const allowed = new Set([...starterIds, ...state.words.map((item) => item.id)])
      if ((Array.isArray(word) ? word : [word]).some((id) => !allowed.has(id)))
        throw new Error('Choose a word from your board.')
    }
    let detail: EventDetail = {}
    if (body.kind === 'choice') {
      if (
        typeof body.tag !== 'string' ||
        !themeIds.includes(body.tag as Theme) ||
        (body.level !== undefined &&
          (!Number.isInteger(body.level) || (body.level as number) < 0 || (body.level as number) > 2))
      )
        throw new Error('Check the fields and try again.')
      detail = { tag: body.tag as Theme, ...(body.level === undefined ? {} : { level: body.level as number }) }
    } else if (body.kind === 'answer') {
      if (
        typeof word !== 'string' ||
        (body.result !== 'correct' && body.result !== 'retry') ||
        (body.level !== undefined &&
          (!Number.isInteger(body.level) || (body.level as number) < 1 || (body.level as number) > 3))
      )
        throw new Error('Check the fields and try again.')
      detail = {
        result: body.result,
        ...(body.level === undefined ? {} : { level: body.level as number }),
      }
    } else if (body.tag !== undefined || body.result !== undefined || body.level !== undefined) {
      throw new Error('Check the fields and try again.')
    }
    state.events.push({
      kind: body.kind as Usage['kind'],
      ...(word === undefined ? {} : { word }),
      ...detail,
      at: now,
    })
  } else if (path === '/review') {
    const body = data as { attempt?: unknown; en?: unknown; bn?: unknown }
    const attempt = clean(body.attempt)
    const en = clean(body.en)
    if (state.reviews.length >= 50) throw new Error('A caregiver needs to review existing requests first.')
    if (
      state.reviews.some(
        (review) =>
          normalize(review.attempt) === normalize(attempt) && normalize(review.en) === normalize(en),
      )
    )
      throw new Error('This item already exists.')
    state.reviews.unshift({
      id: newId(),
      attempt,
      en,
      bn: optional(body.bn),
      at: now,
    })
  } else {
    throw new Error('Route not found.')
  }

  saveStored(stored)
  return snapshot(stored) as T
}

export function localRead(key: string): string {
  try {
    return localStorage.getItem(key) || ''
  } catch {
    return ''
  }
}

export function localSave(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* Still usable in memory. */
  }
}
