export type Lang = 'en' | 'bn'
export type Word = { id: string; en: string; bn: string; alias: string; icon: string }
export type Usage = {
  kind: 'talk' | 'play' | 'story' | 'adventure' | 'confirmed' | 'rejected'
  word?: string | string[]
  at: number
}
export type Review = { id: string; attempt: string; en: string; bn: string; at: number }
export type State = {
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

export async function request<T>(path: string, data?: object): Promise<T> {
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
  const payload = await res.json()
  if (!res.ok) throw new Error(payload.error || 'Could not save changes')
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
