import type { AttemptDetail, Usage } from './api'

export type Activity =
  | 'pronunciation'
  | 'listen'
  | 'story'
  | 'adventure'
  | 'match'
  | 'feelings'
  | 'actions'
  | 'concepts'
  | 'social'

export type Plan = {
  activity: Activity
  level: number
  cue: 'none' | 'picture' | 'model'
}

export type Role = 'therapist' | 'caregiver'
export type Goal = {
  skill: string
  baseline: string
  target: string
  reviewDate: string
  exercises: Activity[]
  cue: Plan['cue']
  level: number
  ceiling: number
  assigned: Role
  at: number
}
export type Connection = {
  id: string
  role: Role
  label: string
  audio: boolean
  active: boolean
  expires: number
}
export type RosterItem = { id: string; role: Role; name: string; waiting: number; reviewDate: string | null }
export type Proposal = {
  id: 'fade' | 'level' | 'support' | 'ease' | 'variety' | 'date'
  change: Partial<Pick<Goal, 'cue' | 'level' | 'exercises' | 'reviewDate'>>
  count: number
}
export type CareEvent = {
  id: string
  kind: Usage['kind']
  at: number
  detail: AttemptDetail | null
  recording: boolean
  feedback: { role: Role; text: string; at: number; ready: boolean; own: boolean }[]
  shared: string[]
}
export type CareData = {
  name: string
  role: Role
  history: boolean
  plan: Plan | null
  goal: Goal | null
  ready: number
  can: { goal: boolean; note: boolean; audio: boolean }
  events: CareEvent[]
  notes: { id: string; role: Role; text: string; at: number; shared: string[]; own: boolean }[]
  roster: RosterItem[]
  connections: Connection[]
  code?: string
  speech?: {
    confirmed: number
    corrected: number
    rejected: number
    entries: number
    examples: number
  }
}
