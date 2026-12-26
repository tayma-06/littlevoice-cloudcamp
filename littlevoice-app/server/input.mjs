import { activityTasks, choiceIds, difficultyIds, themeIds } from '../src/learning.mjs'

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

export const cleanText = (...args) => text(...args)
export const validId = (value) => id(value)

export function fields(body, allowed) {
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

export const protectedPaths = new Set(['/profile', '/word', '/word/update', '/word/delete', '/review/resolve', '/reset',
  '/child/create','/child/switch','/child/delete','/consent','/report','/routines','/favorite','/refresh','/learning/interest','/learning/difficulty'])
const eventKinds = new Set(['talk', 'play', 'story', 'adventure', 'confirmed', 'rejected', 'choice', 'answer'])
export const defaultConsent = {record:false,learn:false,saveAudio:false,camera:false,sharing:false,history:false,sync:false,speech:false,text:false,assistant:false}
export const defaultPreferences = {age:'', language:'bn', mode:'mixed', topics:'', baseline:'', notes:'', length:5, volume:85, large:false, reduced:false,reminder:''}
function choice(value,options) {
  if(!options.includes(value)) invalid()
  return value
}
function number(value,min,max) {
  if(!Number.isInteger(value)||value<min||value>max) invalid()
  return value
}
function preferences(p) {
  fields(p,Object.keys(defaultPreferences))
  if(typeof p.reminder!=='string'||(p.reminder&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(p.reminder))) invalid()
  return {
    age:choice(p.age,['','2-3','4-5','6-8','other']),
    language:choice(p.language,['bn','en','mixed']),
    mode:choice(p.mode,['mixed','pictures','voice','gesture']),
    topics:text(p.topics,150,true), baseline:text(p.baseline,300,true),notes:text(p.notes,300,true),
    length:number(p.length,1,5), volume:number(p.volume,0,100),large:flag(p.large),reduced:flag(p.reduced),reminder:p.reminder
  }
}
function attempt(d) {
  if(d===undefined) return null
  fields(d,['activity','mode','cue','level','audio'])
  if(d.audio!==undefined && (typeof d.audio!=='string'|| d.mode!=='voice')) invalid()
  return {
    activity:choice(d.activity,['pronunciation','listen','story','adventure','match','feelings','actions','concepts','social','explore']),
    mode:choice(d.mode,['voice','touch','picture']),cue:flag(d.cue),level:number(d.level,1,3)
  }
}

export function validate(path, body) {
  switch (path) {
    case '/interpret': {
      fields(body, ['text', 'language', 'context'])
      if (!['en', 'bn'].includes(body.language) || !['none', 'kitchen', 'playground', 'family', 'school'].includes(body.context ?? 'none')) invalid()
      return { text: text(body.text), language: body.language, context: body.context ?? 'none' }
    }
    case '/ask/question':
      fields(body, ['question', 'language'])
      return { question: text(body.question, 300), language: choice(body.language, ['en', 'bn']) }
    case '/speech/transcribe': {
      fields(body, ['audio', 'mimeType', 'language'])
      if (!['en', 'bn'].includes(body.language) || body.mimeType !== 'audio/wav' ||
        typeof body.audio !== 'string' || body.audio.length > 4 * 1024 * 1024 || body.audio.length < 16 ||
        body.audio.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(body.audio)) invalid()
      return { audio: body.audio, mimeType: body.mimeType, language: body.language }
    }
    case '/event': {
      fields(body, ['kind', 'word','detail','tag','result','level'])
      if (!eventKinds.has(body.kind)) invalid()
      if (body.kind === 'choice') {
        if (body.word !== undefined || body.detail !== undefined || body.result !== undefined) invalid()
        return { kind: body.kind, word: null, tag: choice(body.tag, themeIds),
          level: body.level === undefined ? undefined : number(body.level, 0, 2) }
      }
      if (body.kind === 'answer') {
        if (body.detail !== undefined || body.tag !== undefined) invalid()
        return { kind: body.kind, word: id(body.word), result: choice(body.result, ['correct', 'retry']),
          level: body.level === undefined ? undefined : number(body.level, 1, 3) }
      }
      if (body.tag !== undefined || body.result !== undefined || body.level !== undefined) invalid()
      if(body.detail!==undefined&&(!['play','story','adventure'].includes(body.kind)||body.word!==undefined)) invalid()
      if (Array.isArray(body.word)) {
        if (body.kind !== 'talk' || !body.word.length || body.word.length > 6) invalid()
        return { kind: body.kind, word: body.word.map(id) }
      }
      const detail=attempt(body.detail)
      if(detail && (['adventure','story'].includes(detail.activity)?detail.activity:'play')!==body.kind) invalid()
      return { kind: body.kind, word: body.word === undefined ? null : id(body.word),detail,audio:body.detail?.audio }
    }
    case '/sync': {
      fields(body,['event','key','at','version'])
      const event=validate('/event',body.event)
      if(event.audio!==undefined) invalid()
      return {...event,key:id(body.key),at:number(body.at,0,Number.MAX_SAFE_INTEGER),version:id(body.version)}
    }
    case '/learning/interest':
      fields(body, ['tag', 'choice'])
      return { tag: choice(body.tag, themeIds), choice: choice(body.choice, choiceIds) }
    case '/learning/difficulty':
      fields(body, ['level'])
      return { level: choice(body.level, ['auto', ...difficultyIds]) }
    case '/generate':
      fields(body, ['task'])
      return { task: choice(body.task, activityTasks) }
    case '/child/create':
      fields(body,['name'])
      return {name:text(body.name,40)}
    case '/child/delete':
    case '/child/switch':
    case '/favorite':
      fields(body,['id'])
      return {id:id(body.id)}
    case '/friend':
      fields(body,['friend','outfit','scene'])
      return {friend:choice(({fox:'puppy',pip:'kitten'})[body.friend]||body.friend,['puppy','bunny','kitten']),
        outfit:choice(body.outfit??'',['','hat','crown','bow','glasses','flower']),
        scene:choice(body.scene??'park',['park','garden','kitchen','market','sea'])}
    case '/report':
      fields(body,['about','text'])
      return {about:choice(body.about,['activity','translation','picture','audio','other']),text:text(body.text,300)}
    case '/routines': {
      fields(body,['routines'])
      if(!Array.isArray(body.routines)||body.routines.length>8) invalid()
      const routines=body.routines.map(item=>{
        fields(item,['id','name','steps'])
        if(!Array.isArray(item.steps)||item.steps.length<1||item.steps.length>8) invalid()
        return {id:id(item.id),name:text(item.name,60),steps:item.steps.map(step=>text(step))}
      })
      if(new Set(routines.map(r=>r.id)).size!==routines.length) invalid()
      return {routines}
    }
    case '/consent': {
      fields(body,Object.keys(defaultConsent))
      for(const key of Object.keys(defaultConsent)) {
        if (body[key] !== undefined && typeof body[key] !== 'boolean') invalid()
      }
      if((!body.record && (body.learn||body.saveAudio)) || (body.sync&&!body.history)) invalid()
      return body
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
    case '/refresh':
    case '/reset':
      fields(body, [])
      return {}
    case '/profile':
      fields(body, ['name', 'goal', 'mic','preferences'])
      if (!Number.isInteger(body.goal) || body.goal < 1 || body.goal > 10) invalid()
      return { name: text(body.name, 40), goal: body.goal, mic: flag(body.mic??false),
        preferences:body.preferences && preferences(body.preferences) }
    case '/word':
      fields(body, ['en', 'bn', 'alias', 'icon','photo','audio','language'])
      if(body.photo!==undefined && (typeof body.photo!=='string' || body.photo.length>100000 || !/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(body.photo))) invalid()
      if(body.audio!==undefined && typeof body.audio!=='string') invalid()
      return { ...phrase(body), icon: id(body.icon), photo:body.photo,audio:body.audio,language:choice(body.language??'',['','bn','en']) }
    case '/word/update':
      fields(body, ['id', 'en', 'bn', 'alias', 'icon', 'language'])
      return { id: id(body.id), ...phrase(body), icon: id(body.icon), language: choice(body.language ?? '', ['', 'bn', 'en']) }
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
