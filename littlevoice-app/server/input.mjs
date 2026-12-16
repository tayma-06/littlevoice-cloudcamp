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

export const protectedPaths = new Set(['/profile', '/word', '/word/delete', '/review/resolve', '/reset'])
const eventKinds = new Set(['talk', 'play', 'story', 'adventure', 'confirmed', 'rejected'])

export function validate(path, body) {
  switch (path) {
    case '/event': {
      fields(body, ['kind', 'word'])
      if (!eventKinds.has(body.kind)) invalid()
      if (Array.isArray(body.word)) {
        if (body.kind !== 'talk' || !body.word.length || body.word.length > 6) invalid()
        return { kind: body.kind, word: body.word.map(id) }
      }
      return { kind: body.kind, word: body.word === undefined ? null : id(body.word) }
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
