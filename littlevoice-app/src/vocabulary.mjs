import { allConcepts, wordGroups as groups } from './concepts-all.mjs'

// Used by the picture board and the server's approval checks.
/** @type {[string, 'needs'|'feelings'|'social', string, string, string, string, string[]][]} */
const essentials = [
  [
    'water',
    'needs',
    'Water',
    'পানি',
    'I want water',
    'আমি পানি চাই',
    ['i wan wawa', 'wawa', 'pani', 'ami pani chai', 'পানি চাই', 'জল', 'পা নি'],
  ],
  [
    'food',
    'needs',
    'Food',
    'খাবার',
    'I am hungry',
    'আমার খিদে পেয়েছে',
    ['hungry', 'eat', 'i want food', 'খিদে', 'খাব', 'ভাত', 'khabar'],
  ],
  [
    'toilet',
    'needs',
    'Toilet',
    'টয়লেট',
    'I need the toilet',
    'আমি টয়লেটে যাব',
    ['bathroom', 'potty', 'washroom', 'টয়লেটে যাব'],
  ],
  [
    'help',
    'needs',
    'Help',
    'সাহায্য',
    'Please help me',
    'আমাকে সাহায্য করো',
    ['help me', 'help please', 'হেল্প', 'সাহায্য করো'],
  ],
  ['happy', 'feelings', 'Happy', 'খুশি', 'I feel happy', 'আমি খুশি', ['i am happy', 'খুশি লাগছে', 'khushi']],
  ['sad', 'feelings', 'Sad', 'মন খারাপ', 'I feel sad', 'আমার মন খারাপ', ['i am sad', 'কষ্ট', 'mon kharap']],
  ['yes', 'social', 'Yes', 'হ্যাঁ', 'Yes', 'হ্যাঁ', ['yeah', 'yep', 'হ্যা', 'hya']],
  ['no', 'social', 'No', 'না', 'No', 'না', ['nope', 'na']],
  ['more', 'needs', 'More', 'আরও', 'I want more', 'আমি আরও চাই', ['আরো', 'aro']],
  [
    'rest',
    'needs',
    'Rest',
    'বিশ্রাম',
    'I need a break',
    'আমি একটু বিশ্রাম চাই',
    ['sleep', 'tired', 'break', 'ঘুম', 'ক্লান্ত'],
  ],
  ['stop', 'social', 'Stop', 'থামো', 'Please stop', 'দয়া করে থামো', ['থাম', 'থামুন']],
  [
    'home',
    'needs',
    'Home',
    'বাড়ি',
    'I want to go home',
    'আমি বাড়ি যেতে চাই',
    ['go home', 'বাড়ি যাব', 'bari'],
  ],
  ['milk', 'needs', 'Milk', 'দুধ', 'I want milk', 'আমি দুধ চাই', ['milky', 'dudh']],
  ['play', 'social', 'Play', 'খেলা', 'Let’s play', 'চলো খেলি', ['i want to play', 'খেলব', 'খেলতে চাই']],
  [
    'book',
    'social',
    'Story',
    'গল্প',
    'Tell me a story',
    'আমাকে একটা গল্প বলো',
    ['book', 'read', 'বই', 'গল্প বলো'],
  ],
  ['thanks', 'social', 'Thank you', 'ধন্যবাদ', 'Thank you', 'ধন্যবাদ', ['thanks', 'ধন্যবাদ তোমাকে']],
  ['love', 'feelings', 'Love', 'ভালোবাসা', 'I love you', 'আমি তোমাকে ভালোবাসি', ['love you', 'ভালোবাসি']],
  ['excited', 'feelings', 'Excited', 'আনন্দ', 'I feel excited', 'আমার খুব আনন্দ হচ্ছে', ['i am excited', 'মজা']],
  ['angry', 'feelings', 'Angry', 'রাগ', 'I feel angry', 'আমার রাগ হচ্ছে', ['i am mad', 'angry', 'রাগ হচ্ছে']],
  ['scared', 'feelings', 'Scared', 'ভয়', 'I feel scared', 'আমার ভয় লাগছে', ['afraid', 'ভয় লাগছে']],
]

const legacyWords = essentials.map(([id, category, enTitle, bnTitle, en, bn, hints]) => ({
  id,
  category,
  icon: id,
  title: /** @type {[string, string]} */ ([enTitle, bnTitle]),
  en,
  bn,
  hints,
  alias: hints[0],
}))

const ids = new Set(legacyWords.map(word => word.id))
const lookup = new Map(allConcepts.map(word => [word.id, word]))
export const baseWords = [
  ...legacyWords.map(word => ({
    ...word,
    category: lookup.get(word.id)?.category || (word.category === 'social' ? 'needs' : word.category),
    position: lookup.get(word.id)?.position,
    slot: lookup.get(word.id)?.slot,
    sprite: lookup.get(word.id)?.sprite,
  })),
  ...allConcepts.filter(word => !ids.has(word.id)).map(word => ({
    id: word.id,
    category: word.category,
    icon: word.id,
    title: [word.en, word.bn],
    en: word.id === 'mango' ? 'I want mango' : word.id === 'banana' ? 'I want banana' : word.en,
    bn: word.id === 'mango' ? 'আমি আম চাই' : word.id === 'banana' ? 'আমি কলা চাই' : word.bn,
    phraseEn: word.phraseEn,
    phraseBn: word.phraseBn,
    position: word.position,
    slot: word.slot,
    sprite: word.sprite,
    alias: '',
    hints: [],
  })),
]
export const wordGroups = groups
