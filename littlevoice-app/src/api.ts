import type { Plan } from './careTypes'
export type Lang = 'en' | 'bn'
export type Word = { id: string; en: string; bn: string; alias: string; icon: string; photo?: string; audio?: string; language?: Lang }
export type AttemptDetail = {
  activity: string
  mode: 'touch'|'voice'|'picture'
  cue: boolean
  level: number
  audio?: string
}
export type Consent = Record<'record'|'learn'|'saveAudio'|'camera'|'history'|'sharing'|'sync', boolean>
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
export type Usage = {
  kind: 'talk' | 'play' | 'story' | 'adventure' | 'confirmed' | 'rejected'
  word?: string | string[]
  at: number
  detail?: AttemptDetail
  id?: string
}
export type Review = { id: string; attempt: string; en: string; bn: string; at: number }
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
}
export type Post = (path: string, data?: object) => Promise<State>

let active = ''
export function setChild(id: string) { active = id }
export function currentChild() { return active }
export class ApiError extends Error {
  constructor(message:string, public status:number) { super(message) }
}
export async function request<T>(path: string, data?: object, childId = active): Promise<T> {
  const res = await fetch(
    '/api' + path,
    data === undefined
      ? { cache: 'no-store' }
      : {
          method: 'POST',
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
