// Everyday objects the on-device detector can name. People are deliberately absent, so they are never labelled.
/** @typedef {{en: string, bn: string, icon: string, ask: boolean}} Thing */
/** @type {[string, string, string, string, boolean][]} detector class, English, Bangla, picture, can be requested */
const rows = [
  ['banana', 'banana', 'কলা', '🍌', true],
  ['apple', 'apple', 'আপেল', '🍎', true],
  ['orange', 'orange', 'কমলা', '🍊', true],
  ['carrot', 'carrot', 'গাজর', '🥕', true],
  ['sandwich', 'sandwich', 'স্যান্ডউইচ', '🥪', true],
  ['cake', 'cake', 'কেক', '🍰', true],
  ['bottle', 'bottle', 'বোতল', '🧴', true],
  ['cup', 'cup', 'কাপ', '☕', true],
  ['bowl', 'bowl', 'বাটি', '🥣', true],
  ['spoon', 'spoon', 'চামচ', '🥄', true],
  ['book', 'book', 'বই', '📖', true],
  ['teddy bear', 'teddy', 'পুতুল', '🧸', true],
  ['sports ball', 'ball', 'বল', '⚽', true],
  ['umbrella', 'umbrella', 'ছাতা', '☂️', true],
  ['backpack', 'bag', 'ব্যাগ', '🎒', true],
  ['toothbrush', 'toothbrush', 'ব্রাশ', '🪥', true],
  ['clock', 'clock', 'ঘড়ি', '🕐', false],
  ['chair', 'chair', 'চেয়ার', '🪑', false],
  ['bed', 'bed', 'বিছানা', '🛏️', false],
  ['tv', 'TV', 'টিভি', '📺', false],
  ['cell phone', 'phone', 'ফোন', '📱', false],
  ['potted plant', 'plant', 'গাছ', '🪴', false],
  ['car', 'car', 'গাড়ি', '🚗', false],
  ['bus', 'bus', 'বাস', '🚌', false],
  ['truck', 'truck', 'ট্রাক', '🚚', false],
  ['bicycle', 'bicycle', 'সাইকেল', '🚲', false],
  ['boat', 'boat', 'নৌকা', '⛵', false],
  ['cat', 'cat', 'বিড়াল', '🐱', false],
  ['dog', 'dog', 'কুকুর', '🐶', false],
  ['bird', 'bird', 'পাখি', '🐦', false],
  ['cow', 'cow', 'গরু', '🐄', false],
  ['horse', 'horse', 'ঘোড়া', '🐴', false],
]
/** @type {Record<string, Thing>} */
export const things = Object.fromEntries(rows.map(([id, en, bn, icon, ask]) => [id, { en, bn, icon, ask }]))
export const minScore = 0.55

/** @param {Thing} thing @returns {[string, string]} */
export const nameOf = ({ en, bn }) => [en.charAt(0).toUpperCase() + en.slice(1), bn]
/** @param {Thing} thing @returns {[string, string]} */
export function sentenceFor({ en, bn, ask }) {
  const item = (/^[aeiou]/.test(en) ? 'an ' : 'a ') + en
  return ask ? ['I want ' + item, 'আমি ' + bn + ' চাই'] : ['I see ' + item, 'আমি ' + bn + ' দেখছি']
}
/** @type {[string, string, string][]} */
export const colors = [
  ['Red', 'লাল', '#e23b3b'],
  ['Yellow', 'হলুদ', '#ffd21f'],
  ['Green', 'সবুজ', '#36a852'],
  ['Blue', 'নীল', '#2f7de1'],
  ['Orange', 'কমলা', '#ff8a1f'],
  ['Brown', 'বাদামি', '#8a5a33'],
  ['Black', 'কালো', '#222222'],
  ['White', 'সাদা', '#ffffff'],
]

/** Pick the most confident supported object. Low confidence gives no label.
 * @param {{class: string, score: number}[]} detections */
export function bestThing(detections) {
  const [best] = detections
    .filter((d) => Object.hasOwn(things, d.class) && d.score >= minScore)
    .sort((a, b) => b.score - a.score)
  return best?.class ?? null
}
export function objectPrompts() {
  return [
    ...Object.values(things).flatMap((thing) => [nameOf(thing), sentenceFor(thing)]),
    ...colors.map(([en, bn]) => /** @type {[string, string]} */ ([en, bn])),
  ]
}
