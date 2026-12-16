import { MessageCircle, Smile, Star, Sun, Utensils, Waves, X } from 'lucide-react'
import type { Lang, Word } from './api'
import { baseWords as vocabulary } from './vocabulary.mjs'

export type Tile = Word & {
  category: 'needs' | 'feelings' | 'social' | 'mine'
  title?: [string, string]
  hints?: string[]
}

export const baseWords: Tile[] = vocabulary
export const tiles = (custom: Word[]): Tile[] => [
  ...baseWords,
  ...custom.map((w) => ({ ...w, category: 'mine' as const })),
]
export function title(w: Tile, lang: Lang) {
  return w.title?.[lang === 'bn' ? 1 : 0] || w[lang] || w.en
}
const images = new Map(baseWords.map((w, i) => [w.icon, (i < 8 ? '/' : '/word-') + w.icon + '.webp']))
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
export function Picture({ icon }: { icon: string }) {
  if (images.has(icon))
    return <img className="word-picture" src={images.get(icon)} alt="" draggable={false} />
  const Icon = Object.hasOwn(symbols, icon) ? symbols[icon as keyof typeof symbols] : MessageCircle
  return (
    <span className="word-symbol" data-icon={icon}>
      <Icon size={32} aria-hidden="true" />
    </span>
  )
}
