// Simplified side-view mouth positions. Each stays hidden in child mode until a professional review is recorded.
/** @typedef {{jaw: number, lips: 'closed'|'teeth'|'open', tongue: 'rest'|'teeth'|'back'|'low', text: [string, string], sounds: string[]}} Guide */
/** @type {Record<string, Guide>} */
export const guides = {
  lips: {
    jaw: 0, lips: 'closed', tongue: 'rest',
    text: ['Press your lips together, then let go.', 'দুই ঠোঁট একসাথে চেপে ধরো, তারপর ছেড়ে দাও।'],
    sounds: ['Mmm', 'Buh', 'Puh', 'ম্', 'ব্'],
  },
  teeth: {
    jaw: 3, lips: 'teeth', tongue: 'rest',
    text: ['Rest your top teeth on your bottom lip and blow.', 'নিচের ঠোঁটে উপরের দাঁত রেখে ফুঁ দাও।'],
    sounds: ['Fff'],
  },
  tongue: {
    jaw: 5, lips: 'open', tongue: 'teeth',
    text: ['Touch the back of your top teeth with your tongue.', 'জিভের ডগা উপরের দাঁতের পেছনে লাগাও।'],
    sounds: ['দ্'],
  },
  back: {
    jaw: 6, lips: 'open', tongue: 'back',
    text: ['Lift the back of your tongue, then let the air out.', 'জিভের পেছনটা উপরে তোলো, তারপর বাতাস ছাড়ো।'],
    sounds: ['খ্'],
  },
  open: {
    jaw: 13, lips: 'open', tongue: 'low',
    text: ['Open your mouth wide and keep your tongue low.', 'মুখ বড় করে খোলো আর জিভ নিচে রাখো।'],
    sounds: ['আ'],
  },
}
export const guideIds = Object.keys(guides)
/** @param {string} sound */
export const guideFor = (sound) => guideIds.find((id) => guides[id].sounds.includes(sound))
