import type { Plan } from './careTypes'
export type Lang = 'en' | 'bn'
export type Pair = [string, string]
export type Word = { id: string; en: string; bn: string; alias: string; icon: string; photo?: string; audio?: string; language?: Lang }
export type AttemptDetail = {
  activity: string
  mode: 'touch'|'voice'|'picture'
  cue: boolean
  level: number
  audio?: string
}
export type Consent = Record<'record'|'learn'|'saveAudio'|'camera'|'history'|'sharing'|'sync', boolean> & { text?: boolean; speech?: boolean; assistant?: boolean }
export type Preferences = {
  age: string
  language: Lang|'mixed'
  mode: string
  topics: string
  baseline: string
  notes: string
  length: number
  volume: number
  reduced: boolean
  large: boolean
  reminder: string
}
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
// Topic choices and game answers shape suggestions. They never earn stars.
export type Signal = { tag?: Theme; result?: 'correct' | 'retry'; level?: number }
export type Usage = Signal & {
  kind: 'talk' | 'play' | 'story' | 'adventure' | 'confirmed' | 'rejected' | 'choice' | 'answer'
  word?: string | string[]
  at: number
  detail?: AttemptDetail
  id?: string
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
}
export type Sign = {id:string; word:string; en:string; bn:string; credit:string}
export type Content = {off:string[]; lines:[string,[string,string]][]; guides:string[]; signs:Sign[]}
export type State = {
  content: Content
  outfit: string
  scene: string
  childId: string
  children?: {id:string; name:string}[]
  consent: Consent
  consentVersion: string
  consentHistory?: {at:number; consent:Consent}[]
  preferences: Preferences
  favorites: string[]
  routines: {id:string;name:string;steps:string[]}[]
  plan: Plan | null
  friend: string
  offline?: boolean
  speech?: {confirmed:number; corrected:number; rejected:number; entries:number; examples:number}
  name: string
  goal: number
  pinSet: boolean
  unlocked: boolean
  mic: boolean
  words: Word[]
  events: Usage[]
  reviews: Review[]
  pending: number
  learning: Learning
}
export type Observe = (kind: 'choice' | 'answer', signal: Signal & { word?: string }) => void
export type Post = (path: string, data?: object) => Promise<State>

let active = ''
export function setChild(id: string) { active = id }
export function currentChild() { return active }
export class ApiError extends Error {
  constructor(message:string, public status:number) { super(message) }
}
// The local server only answers on this device, so any other address is a static copy of the app.
export const browserOnly = !/^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname)
export async function request<T>(path: string, data?: object, childId = active, signal?: AbortSignal): Promise<T> {
  if (browserOnly && ['/interpret','/speech/transcribe','/speech/status','/ai/status'].includes(path)) throw new ApiError('Local AI needs the application running on this device.', 503)
  if (browserOnly) return (await import('./browser')).browserRequest(path, data) as Promise<T>
  const res = await fetch(
    '/api' + path,
    data === undefined
      ? { cache: 'no-store', signal, headers: childId ? { 'X-LV-Child': childId } : {} }
      : {
          method: 'POST',
          signal,
          headers: { 'Content-Type': 'application/json', ...(childId && {'X-LV-Child':childId}) },
          body: JSON.stringify(data),
        },
  )
  const payload = await res.json()
  if (!res.ok) throw new ApiError(payload.error || 'Could not save changes', res.status)
  return payload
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
