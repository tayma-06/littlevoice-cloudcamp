import { activities, activityGroups, interestTopics } from './games.mjs'
import { bookshelf } from './storyData.mjs'
import { routines } from './routines.mjs'

export { activities, activityGroups, interestTopics, bookshelf, routines }

export const pair = (value, lang) => (Array.isArray(value) ? value[lang === 'bn' ? 1 : 0] : value)

export const spriteStyle = ([sheet, col, row], isGames = sheet === 'games') => ({
  backgroundImage: 'url(/' + sheet + '.png)',
  backgroundSize: isGames ? '300% 200%' : '300% 300%',
  backgroundPosition: col * 50 + '% ' + row * (isGames ? 100 : 50) + '%',
})
