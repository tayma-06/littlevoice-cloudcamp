import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Cookie, Moon, Music2 } from 'lucide-react'
import type { Lang, Post, State } from './api'
import { friendLines } from './activityContent.mjs'
import { translate } from './ActivityUI'
import { friendIds, FriendArt } from './FriendArt'

export const friends = [
  ['puppy', 'Milo', 'মাইলো'],
  ['bunny', 'Bunny', 'বানি'],
  ['kitten', 'Mimi', 'মিমি'],
] as const
export const outfits: Record<string, string> = {
  hat: '🎩',
  crown: '👑',
  bow: '🎀',
  glasses: '🕶️',
  flower: '🌸',
}
const outfitNames = [
  ['', 'Nothing', 'কিছু না'],
  ['hat', 'Hat', 'টুপি'],
  ['crown', 'Crown', 'মুকুট'],
  ['bow', 'Bow', 'ফিতা'],
  ['glasses', 'Glasses', 'চশমা'],
  ['flower', 'Flower', 'ফুল'],
] as const
const scenes = [
  ['park', 'Animal park', 'পশুপাখির পার্ক', '🦒🐘🌳'],
  ['garden', 'Garden', 'বাগান', '🌻🦋🌷'],
  ['kitchen', 'Kitchen', 'রান্নাঘর', '🍳🫖🥕'],
  ['market', 'Market', 'বাজার', '🛒🍍🧺'],
  ['sea', 'Under the sea', 'সমুদ্রের নিচে', '🐠🐙🪸'],
] as const
const stickers = ['⭐', '🎈', '🌈', '🍓', '🚀', '🎵', '🐞', '⚽', '🍀', '🎁']
type Mood = keyof typeof friendLines

/** Everything here is free to choose. Stickers mark taking part today and nothing is ever taken away. */
export function Companion({
  lang,
  state,
  post,
  today,
  speak,
  fail,
  suggestion,
}: {
  lang: Lang
  state: State
  post: Post
  today: number
  speak: (line: string) => void
  fail: () => void
  suggestion?: { href: string; label: string }
}) {
  const t = translate(lang)
  const [mood, setMood] = useState<Mood>()
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const { friend, outfit, scene } = state
  const index = Math.max(
    0,
    friends.findIndex(([id]) => id === friend),
  )
  const place = scenes.find(([id]) => id === scene) ?? scenes[0]
  const save = (change: object) => void post('/friend', { friend, outfit, scene, ...change }).catch(fail)
  function act(next: Mood) {
    clearTimeout(timer.current)
    setMood(next)
    speak(t(...friendLines[next]))
    timer.current = window.setTimeout(() => setMood(undefined), 4000)
  }
  return (
    <section className="companion panel">
      <h2>{t('My friend', 'আমার বন্ধু')}</h2>
      <div className="friend-scene" data-scene={place[0]}>
        <span className="scene-props" aria-hidden="true">
          {[...place[3]].map((prop, i) => (
            <i key={i}>{prop}</i>
          ))}
        </span>
        <span className="scene-stickers" aria-hidden="true">
          {stickers.slice(0, today).map((s) => (
            <i key={s}>{s}</i>
          ))}
        </span>
        <button className="friend-body" data-mood={mood} onClick={() => act('hello')}>
          <FriendArt friend={friendIds[index]} label={t(friends[index][1], friends[index][2])} />
          {outfit && (
            <span className="friend-outfit" data-outfit={outfit} aria-hidden="true">
              {outfits[outfit]}
            </span>
          )}
        </button>
        <p className="friend-says" role="status">
          {mood ? t(...friendLines[mood]) : ''}
        </p>
      </div>
      <div className="act-actions">
        <button className="secondary" onClick={() => act('snack')}>
          <Cookie />
          {t('Give a snack', 'নাশতা দিই')}
        </button>
        <button className="secondary" onClick={() => act('dance')}>
          <Music2 />
          {t('Dance', 'নাচি')}
        </button>
        <button className="secondary" onClick={() => act('rest')}>
          <Moon />
          {t('Rest', 'বিশ্রাম')}
        </button>
        {suggestion && (
          <a className="primary" href={suggestion.href}>
            {suggestion.label}
            <ArrowRight />
          </a>
        )}
      </div>
      <div className="friend-choices" role="group" aria-label={t('Choose your friend', 'তোমার বন্ধু বেছে নাও')}>
        {friends.map(([id, en, bn], i) => (
          <button key={id} aria-pressed={friend === id} onClick={() => save({ friend: id })}>
            <FriendArt friend={friendIds[i]} />
            {t(en, bn)}
          </button>
        ))}
      </div>
      <div className="friend-choices" role="group" aria-label={t('Dress up', 'সাজাই')}>
        {outfitNames.map(([id, en, bn]) => (
          <button key={id} aria-pressed={outfit === id} onClick={() => save({ outfit: id })}>
            <span aria-hidden="true">{outfits[id] ?? '✨'}</span>
            {t(en, bn)}
          </button>
        ))}
      </div>
      <div className="friend-choices" role="group" aria-label={t('Choose a place', 'জায়গা বেছে নাও')}>
        {scenes.map(([id, en, bn, props]) => (
          <button key={id} aria-pressed={place[0] === id} onClick={() => save({ scene: id })}>
            <span aria-hidden="true">{[...props][0]}</span>
            {t(en, bn)}
          </button>
        ))}
      </div>
    </section>
  )
}
