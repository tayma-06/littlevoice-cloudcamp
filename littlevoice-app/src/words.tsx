import { MessageCircle, Smile, Star, Sun, Utensils, Waves, X } from 'lucide-react'
import type { Lang, Word } from './api'
import { allConcepts } from './concepts-all.mjs'
import { baseWords as vocabulary } from './vocabulary.mjs'

export type Tile = Word & {
  category: string
  title?: [string, string]
  hints?: string[]
}

export const baseWords: Tile[] = vocabulary as Tile[]
export const tiles = (custom: Word[]): Tile[] => [
  ...baseWords,
  ...custom.map((w) => ({ ...w, category: 'mine' as const })),
]
export function title(w: Tile, lang: Lang) {
  return w.title?.[lang === 'bn' ? 1 : 0] || w[lang] || w.en
}
const images = new Map(baseWords.slice(0, 20).map((w, i) => [w.icon, (i < 8 ? '/' : '/word-') + w.icon + '.webp']))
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
  const concept = allConcepts.find(word => word.id === icon)
  if (concept) {
    const { sheet, col, row } = concept.sprite
    const isGames = sheet === 'games'
    return (
      <span
        className="word-sprite"
        aria-hidden="true"
        style={{
          backgroundImage: 'url(/' + sheet + '.png)',
          backgroundSize: isGames ? '300% 200%' : '300% 300%',
          backgroundPosition: col * 50 + '% ' + row * (isGames ? 100 : 50) + '%',
        }}
      />
    )
  }
  const Icon = Object.hasOwn(symbols, icon) ? symbols[icon as keyof typeof symbols] : MessageCircle
  return (
    <span className="word-symbol" data-icon={icon}>
      <Icon size={32} aria-hidden="true" />
    </span>
  )
}
