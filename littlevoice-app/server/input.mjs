import { themeIds } from '../src/learning.mjs'

// Only route-specific fields are accepted. Never persist unreviewed free text as an event.
export class RequestError extends Error {
  constructor(message, status = 400) {
    super(message)
    this.status = status
  }
}

function invalid() {
  throw new RequestError('Check the fields and try again.')
}

function fields(body, allowed) {
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Object.keys(body).some((key) => !allowed.includes(key))
  )
    invalid()
}

function text(value, max = 100, optional = false) {
  if (typeof value !== 'string' || !value.isWellFormed() || /[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(value))
    invalid()
  const clean = value.normalize('NFC').trim().replace(/\s+/gu, ' ')
  if ((!clean && !optional) || Array.from(clean).length > max) invalid()
  return clean
}

function id(value) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(value)) invalid()
  return value
}

function flag(value) {
  if (typeof value !== 'boolean') invalid()
  return value
}

function phrase(body) {
  return {
    en: text(body.en),
    bn: text(body.bn ?? '', 100, true),
    alias: text(body.alias ?? '', 100, true),
  }
}

export const protectedPaths = new Set([
  '/profile',
  '/consent',
  '/word',
  '/word/delete',
  '/review/resolve',
  '/learning/interest',
  '/learning/difficulty',
  '/reset',
])
const eventKinds = new Set(['talk', 'play', 'story', 'adventure', 'confirmed', 'rejected', 'choice', 'answer'])
const resultKinds = new Set(['correct', 'retry'])
const choices = new Set(['auto', 'favorite', 'hidden'])
const levels = new Set(['auto', 'gentle', 'steady', 'stretch'])

function level(value, min, max) {
  if (!Number.isInteger(value) || value < min || value > max) invalid()
  return value
}

export function validate(path, body) {
  switch (path) {
    case '/consent':
      fields(body, ['text', 'speech'])
      return { text: flag(body.text), speech: flag(body.speech) }
    case '/interpret':
      fields(body, ['text', 'language', 'context'])
      if (!['en', 'bn'].includes(body.language) || !['none', 'kitchen', 'playground', 'family', 'school'].includes(body.context ?? 'none')) invalid()
      return { text: text(body.text), language: body.language, context: body.context ?? 'none' }
    case '/speech/transcribe': {
      fields(body, ['audio', 'mimeType', 'language'])
      if (!['en', 'bn'].includes(body.language) || body.mimeType !== 'audio/wav' ||
        typeof body.audio !== 'string' || body.audio.length > 4 * 1024 * 1024 || body.audio.length < 16 ||
        body.audio.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(body.audio)) invalid()
      return { audio: body.audio, mimeType: body.mimeType, language: body.language }
    }
    case '/speech/synthesize':
      fields(body, ['text', 'language', 'rate'])
      if (!['en', 'bn'].includes(body.language) || (body.rate !== undefined &&
        (typeof body.rate !== 'number' || !Number.isFinite(body.rate) || body.rate < 0.5 || body.rate > 1.5))) invalid()
      return { text: text(body.text, 600), language: body.language, rate: body.rate ?? 0.9 }
    case '/event': {
      fields(body, ['kind', 'word', 'tag', 'result', 'level'])
      if (!eventKinds.has(body.kind)) invalid()
      if (Array.isArray(body.word)) {
        if (body.kind !== 'talk' || !body.word.length || body.word.length > 6) invalid()
        return { kind: body.kind, word: body.word.map(id) }
      }
      const word = body.word === undefined ? null : id(body.word)
      if (body.kind === 'choice') {
        if (!themeIds.includes(body.tag)) invalid()
        return {
          kind: body.kind,
          word,
          tag: body.tag,
          ...(body.level === undefined ? {} : { level: level(body.level, 0, 2) }),
        }
      }
      if (body.kind === 'answer') {
        if (!word || !resultKinds.has(body.result)) invalid()
        return {
          kind: body.kind,
          word,
          result: body.result,
          ...(body.level === undefined ? {} : { level: level(body.level, 1, 3) }),
        }
      }
      if (body.tag !== undefined || body.result !== undefined || body.level !== undefined) invalid()
      return { kind: body.kind, word }
    }
    case '/learning/interest':
      fields(body, ['tag', 'choice'])
      if (!themeIds.includes(body.tag) || !choices.has(body.choice)) invalid()
      return { tag: body.tag, choice: body.choice }
    case '/learning/difficulty':
      fields(body, ['level'])
      if (!levels.has(body.level)) invalid()
      return { level: body.level }
    case '/generate': {
      fields(body, ['task'])
      const tasks = new Set(['story', 'game', 'routine'])
      if (!tasks.has(body.task)) invalid()
      return { task: body.task }
    }
    case '/review':
      fields(body, ['attempt', 'en', 'bn'])
      return { attempt: text(body.attempt), en: text(body.en), bn: text(body.bn ?? '', 100, true) }
    case '/unlock':
      fields(body, ['pin'])
      if (typeof body.pin !== 'string' || !/^\d{4,8}$/.test(body.pin)) {
        throw new RequestError('Enter a PIN with 4 to 8 digits.')
      }
      return { pin: body.pin }
    case '/lock':
    case '/reset':
      fields(body, [])
      return {}
    case '/profile':
      fields(body, ['name', 'goal', 'mic'])
      if (!Number.isInteger(body.goal) || body.goal < 1 || body.goal > 10) invalid()
      return { name: text(body.name, 40), goal: body.goal, mic: flag(body.mic) }
    case '/word':
      fields(body, ['en', 'bn', 'alias', 'icon'])
      return { ...phrase(body), icon: id(body.icon) }
    case '/word/delete':
      fields(body, ['id'])
      return { id: id(body.id) }
    case '/review/resolve':
      fields(body, ['id', 'approve', 'en', 'bn', 'icon'])
      return {
        id: id(body.id),
        approve: flag(body.approve),
        en: body.en === undefined ? undefined : text(body.en),
        bn: body.bn === undefined ? undefined : text(body.bn, 100, true),
        icon: id(body.icon ?? 'star'),
      }
    case '/rank': {
      fields(body, ['text', 'candidates'])
      if (!Array.isArray(body.candidates) || body.candidates.length < 1 || body.candidates.length > 5)
        invalid()
      const candidates = body.candidates.map((item) => {
        fields(item, ['id', 'en', 'bn', 'alias'])
        return { id: id(item.id), ...phrase(item) }
      })
      if (new Set(candidates.map((item) => item.id)).size !== candidates.length) invalid()
      return { text: text(body.text), candidates }
    }
    default:
      throw new RequestError('Route not found.', 404)
  }
}
