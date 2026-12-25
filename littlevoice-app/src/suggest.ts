import { request, type GeneratedActivity, type State } from './api'
import { suggestActivity } from './learning.mjs'

/** Without saved history the server knows nothing about this session, so the rules run here instead. */
export async function suggest(task: GeneratedActivity['task'], state: State): Promise<GeneratedActivity> {
  const { learning, words, goal } = state
  const local = () => suggestActivity(task, learning, words, goal) as GeneratedActivity
  if (state.offline || !state.consent.history) return local()
  return request<GeneratedActivity>('/generate', { task }).catch(local)
}
