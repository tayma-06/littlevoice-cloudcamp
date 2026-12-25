import { MessageCircle, Smile, Star, Sun, Utensils, Waves, X } from 'lucide-react'
import type { Lang, Word } from './api'
import { baseWords as vocabulary } from './vocabulary.mjs'

export type Tile = Word & {
  category: (typeof vocabulary)[number]['category'] | 'mine'
  title?: [string, string]
  hints?: string[]
}

export const baseWords: Tile[] = vocabulary
export const tiles = (custom: Word[]): Tile[] => [
  ...baseWords,
  ...custom.map((w) => ({ ...w, category: 'mine' as const })),
]
export function title(w: Tile, lang: Lang) {
  if(w.language) return w[w.language] || w.en
  return w.title?.[lang === 'bn' ? 1 : 0] || w[lang] || w.en
}
export function phrase(w:Tile,lang:Lang) {return w[w.language||lang]||w.en}
const pictographs = new Map(Object.entries({
  finished:'🏁',hurt:'🩹',other:'💬',me:'🙋',want:'🤲',mom:'👩',dad:'👨',friend:'🧒',
  school:'🏫',outside:'🌳',park:'🛝',rice:'🍚',fish:'🐟',banana:'🍌',mango:'🥭',juice:'🧃',
  thirsty:'🥤',go:'🚶',wait:'✋',turn:'🙋‍♀️',space:'↔️',sick:'🤒',doctor:'🩺',loud:'🔊',wave:'👋'
}))
const images = new Map(baseWords.filter(w=>!pictographs.has(w.icon)).map((w, i) => [w.icon, (i < 8 ? '/' : '/word-') + w.icon + '.webp']))
images.set('heart', '/word-love.webp')
images.set('toy', '/word-play.webp')
const symbols = {
  star: Star,
  drink: Waves,
  meal: Utensils,
  sun: Sun,
  smile: Smile,
  clear: X,
  chat: MessageCircle,
}
export function Picture({ icon,photo }: { icon: string;photo?:string }) {
  if(photo) return <img className="word-picture custom-photo" src={photo} alt="" draggable={false} />
  if(pictographs.has(icon)) return <span className="word-picture pictograph" aria-hidden="true">{pictographs.get(icon)}</span>
  if (images.has(icon))
    return <img className="word-picture" src={images.get(icon)} alt="" draggable={false} />
  const Icon = Object.hasOwn(symbols, icon) ? symbols[icon as keyof typeof symbols] : MessageCircle
  return (
    <span className="word-symbol" data-icon={icon}>
      <Icon size={32} aria-hidden="true" />
    </span>
  )
}
