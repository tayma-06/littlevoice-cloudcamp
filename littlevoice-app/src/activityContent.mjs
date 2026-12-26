import { guides } from './mouthContent.mjs'
import { objectPrompts } from './objectContent.mjs'
// Bilingual activity text. The offline pack and the UI share the same prompts.
/** @typedef {[string, string]} Pair */
/** @type {Record<string, Pair>} */
export const clues = {
  happy: ['My friend gave me a big hug.', 'বন্ধু আমাকে জড়িয়ে ধরল।'],
  sad: ['I miss my friend.', 'আমার বন্ধুর কথা মনে পড়ছে।'],
  excited: ['We are going to the fair!', 'আমরা মেলায় যাচ্ছি!'],
  angry: ['My tower got knocked down again!', 'আবার আমার টাওয়ার ভেঙে গেল!'],
  scared: ['I heard a loud noise in the dark.', 'অন্ধকারে জোরে একটা শব্দ শুনলাম।'],
}

/** @type {[string, Pair, Pair][][]} */
export const steps = [
  [
    ['book', ['Find your books', 'বইগুলো খুঁজে নাও'], ['Where are my books?', 'আমার বইগুলো কোথায়?']],
    [
      'help',
      ['Check for pencils', 'পেন্সিল আছে কি না দেখো'],
      ['Can you help me find my pencil?', 'পেন্সিলটা খুঁজতে সাহায্য করবে?'],
    ],
    ['food', ['Pack a snack', 'নাশতা নিয়ে নাও'], ['I would like an apple.', 'আমি একটা আপেল চাই।']],
    ['water', ['Fill your bottle', 'বোতলে পানি ভরো'], ['May I have some water?', 'একটু পানি পেতে পারি?']],
    ['yes', ['Zip up the bag', 'ব্যাগের চেইন লাগাও'], ['I am ready for school!', 'আমি স্কুলে যাওয়ার জন্য তৈরি!']],
  ],
  [
    ['food', ['Ask for a snack', 'নাশতা চাও'], ['I feel hungry.', 'আমার খিদে পেয়েছে।']],
    ['water', ['Wash your hands', 'হাত ধুয়ে নাও'], ['May I have some soap?', 'একটু সাবান দেবে?']],
    ['milk', ['Choose a drink', 'পানীয় বেছে নাও'], ['I would like some milk.', 'আমি একটু দুধ চাই।']],
    ['more', ['Ask for more', 'আরও চাও'], ['A little more, please.', 'আরেকটু দেবে?']],
    ['thanks', ['Say thank you', 'ধন্যবাদ দাও'], ['Thank you for my snack!', 'নাশতার জন্য ধন্যবাদ!']],
  ],
  [
    ['play', ['Put away the toys', 'খেলনা গুছিয়ে রাখো'], ['Let’s tidy up.', 'চলো গুছিয়ে রাখি।']],
    ['water', ['Brush your teeth', 'দাঁত মাজো'], ['I need my toothbrush.', 'আমার টুথব্রাশ লাগবে।']],
    ['book', ['Pick a bedtime story', 'গল্প বেছে নাও'], ['Please read to me.', 'আমাকে গল্প পড়ে শোনাও।']],
    ['love', ['Choose a goodnight wish', 'শুভরাত্রি জানাও'], ['Can I have a hug?', 'আমাকে জড়িয়ে ধরবে?']],
    ['rest', ['Get comfortable', 'আরাম করে শুয়ে পড়ো'], ['Good night!', 'শুভরাত্রি!']],
  ],

  [
    ['shirt', ['Choose a shirt', 'জামা পছন্দ করো'], ['I like this one.', 'আমার এটা পছন্দ।']],
    ['no', ['Check how it feels', 'কেমন লাগছে দেখো'], ['No, this feels itchy.', 'না, এটা গায়ে চুলকায়।']],
    [
      'help',
      ['Fasten the buttons', 'বোতাম লাগাও'],
      ['Please help with my buttons.', 'বোতাম লাগাতে সাহায্য করো।'],
    ],
    ['yes', ['Look in the mirror', 'আয়নায় দেখো'], ['I am ready!', 'আমি তৈরি!']],
  ],
  [
    ['water', ['Get your brush', 'ব্রাশ নাও'], ['Where is my toothbrush?', 'আমার ব্রাশ কোথায়?']],
    ['help', ['Add toothpaste', 'পেস্ট লাগাও'], ['I need a little help.', 'একটু সাহায্য করো।']],
    ['happy', ['Brush your teeth', 'দাঁত মাজো'], ['I can do it.', 'আমি পারি।']],
    ['water', ['Wash the brush', 'ব্রাশ ধুয়ে রাখো'], ['All done!', 'হয়ে গেছে!']],
  ],
]

/** @type {[Pair, Pair][]} */
export const actionLines = [
  [
    ['Meow! Who is calling?', 'মিয়াও! কে ডাকছে?'],
    ['Cat', 'বিড়াল'],
  ],
  [
    ['Woof! Who is barking?', 'ঘেউ ঘেউ! কে ডাকছে?'],
    ['Dog', 'কুকুর'],
  ],
  [
    ['Ding dong! What is ringing?', 'ঢং ঢং! কী বাজছে?'],
    ['Bell', 'ঘণ্টা'],
  ],
  [
    ['Find something to read.', 'পড়ার জন্য কিছু খুঁজে নাও।'],
    ['Read', 'পড়ি'],
  ],
  [
    ['I am thirsty. Find a drink.', 'পিপাসা লেগেছে। কিছু পান করতে চাই।'],
    ['Drink', 'পান করি'],
  ],
  [
    ['I am sleepy. What could I do?', 'আমার ঘুম পাচ্ছে। আমি কী করতে পারি?'],
    ['Rest', 'বিশ্রাম নিই'],
  ],
  [
    ['Find a fun game to play.', 'খেলার জন্য কিছু খুঁজে নাও।'],
    ['Play', 'খেলি'],
  ],
]
/** @type {Pair[]} */
export const conceptLines = [
  ['Find the big apple.', 'বড় আপেলটি খুঁজে নাও।'],
  ['Find the small apple.', 'ছোট আপেলটি খুঁজে নাও।'],
  ['Which group has more stars?', 'কোথায় বেশি তারা আছে?'],
  ['Which group has fewer stars?', 'কোথায় কম তারা আছে?'],
  ['Which fish is in the box?', 'কোন মাছটি বাক্সের ভেতরে?'],
  ['Which fish is outside the box?', 'কোন মাছটি বাক্সের বাইরে?'],
  ['What comes before reading?', 'পড়ার আগে কী করি?'],
  ['What comes after reading?', 'পড়ার পরে কী করি?'],
]
// Every answer is welcome. Gestures and declining count the same as speech.
/** @type {{prompt: Pair, answers: [string, Pair][]}[]} */
export const socialScenes = [
  {
    prompt: ['Someone new sits next to you.', 'নতুন একজন তোমার পাশে বসল।'],
    answers: [
      ['wave', ['I can wave', 'আমি হাত নাড়তে পারি']],
      ['chat', ['Hi! What is your name?', 'হ্যালো! তোমার নাম কী?']],
      ['space', ['I want to sit quietly', 'আমি চুপচাপ বসতে চাই']],
    ],
  },
  {
    prompt: ['A friend has the ball you want.', 'তুমি যে বলটা চাও, সেটা বন্ধুর কাছে।'],
    answers: [
      ['turn', ['Can I have a turn?', 'আমাকে একবার দেবে?']],
      ['wait', ['I can wait', 'আমি অপেক্ষা করতে পারি']],
      ['play', ['Let’s play together', 'চলো একসাথে খেলি']],
    ],
  },
  {
    prompt: ['Someone wants a hug. You do not.', 'কেউ জড়িয়ে ধরতে চায়। তুমি চাও না।'],
    answers: [
      ['no', ['No hugs, please', 'আমাকে জড়িয়ে ধরো না']],
      ['wave', ['Let’s wave instead', 'চলো হাত নাড়ি']],
      ['space', ['I need space', 'একটু দূরে থাকো']],
    ],
  },
  {
    prompt: ['You do not know how to play the game.', 'খেলাটা কীভাবে খেলে, তুমি জানো না।'],
    answers: [
      ['help', ['Can you show me?', 'আমাকে দেখিয়ে দেবে?']],
      ['other', ['Can I just watch?', 'আমি কি শুধু দেখতে পারি?']],
      ['chat', ['What do I do first?', 'আগে কী করব?']],
    ],
  },
  {
    prompt: ['The room is very loud.', 'ঘরে অনেক শব্দ হচ্ছে।'],
    answers: [
      ['loud', ['It’s too loud', 'অনেক শব্দ হচ্ছে']],
      ['rest', ['I need a break', 'আমি একটু বিশ্রাম চাই']],
      ['help', ['Please help me', 'আমাকে সাহায্য করো']],
    ],
  },
  {
    prompt: ['Your friend looks sad.', 'বন্ধুর মন খারাপ মনে হচ্ছে।'],
    answers: [
      ['chat', ['Are you okay?', 'তুমি ঠিক আছ?']],
      ['play', ['Do you want to play?', 'খেলতে চাও?']],
      ['wait', ['I can sit with you', 'আমি তোমার পাশে বসতে পারি']],
    ],
  },
]
/** @type {Record<string, Pair>} */
export const friendLines = {
  hello: ['Hello, friend!', 'হ্যালো, বন্ধু!'],
  snack: ['Yum! Thank you!', 'মজা! ধন্যবাদ!'],
  dance: ['Let’s dance!', 'চলো নাচি!'],
  rest: ['Time to rest.', 'এবার একটু বিশ্রাম নিই।'],
}
/** @type {Pair} */
export const sequence = ['Then pick', 'তারপর বেছে নাও']
/** @type {Pair[]} */
export const friends = [
  ['Milo', 'মাইলো'],
  ['Bunny', 'বানি'],
  ['Mimi', 'মিমি'],
]

/** @type {Pair[]} */
const scenes = [
  [
    'In the forest, a tiny sound came from a pile of leaves. Tap, tap, tap!',
    'বনের মধ্যে পাতার স্তূপ থেকে মৃদু শব্দ এল। টুপ, টুপ, টুপ!',
  ],
  [
    'On the beach, something was tapping inside a pink shell. Tap, tap, tap!',
    'সৈকতে গোলাপি ঝিনুকের ভেতর থেকে শব্দ এল। টুপ, টুপ, টুপ!',
  ],
  [
    'In the garden, something was tapping under a flower. Tap, tap, tap!',
    'বাগানে একটা ফুলের নিচ থেকে শব্দ এল। টুপ, টুপ, টুপ!',
  ],
]
/** @type {Pair[]} */
const animals = [
  ['a little squirrel', 'ছোট্ট কাঠবিড়ালি'],
  ['a tiny crab', 'ছোট্ট কাঁকড়া'],
  ['a little ladybug', 'ছোট্ট গুবরে পোকা'],
]
/** @type {Pair[]} */
const acts = [
  ['giggled and tapped along.', 'হেসে উঠল আর তালে তালে টোকা দিল।'],
  ['leaned closer to listen.', 'আরও কাছে গিয়ে কান পাতল।'],
  ['took a deep breath and stepped forward.', 'গভীর শ্বাস নিয়ে সামনে এগোল।'],
]

/** @param {number[]} key @param {number} level @param {boolean} clap @returns {Pair[][]} */
export function storyPages([animal, place, mood], level, clap) {
  const [en, bn] = friends[animal]
  const walk = /** @type {Pair} */ ([en + ' went for a walk.', bn + ' হাঁটতে বের হলো।'])
  const visitor = /** @type {Pair} */ ([
    'Out came ' + animals[place][0] + '.',
    'বেরিয়ে এল একটা ' + animals[place][1] + '।',
  ])
  const ending = /** @type {Pair} */ (
    clap
      ? ['They clapped together!', 'তারা একসাথে হাততালি দিল!']
      : ['They twirled round and round!', 'তারা ঘুরে ঘুরে নাচল!']
  )
  if (level === 1) return [[walk, ['Tap, tap, tap!', 'টুপ, টুপ, টুপ!']], [visitor], [ending]]
  return [
    [walk, scenes[place]],
    [[en + ' ' + acts[mood][0], bn + ' ' + acts[mood][1]], visitor],
    [
      clap
        ? ['“Will you clap with me?”', '“আমার সাথে হাততালি দেবে?”']
        : ['“Will you dance with me?”', '“আমার সাথে নাচবে?”'],
      ['The new friend tapped a beat.', 'নতুন বন্ধু তাল দিল।'],
      ending,
    ],
  ]
}

export function activityPrompts() {
  const lines = [
    ...steps.flat().flatMap(([, action, phrase]) => [action, phrase]),
    ...Object.values(clues),
    ...actionLines.flat(),
    ...conceptLines,
    sequence,
    ['No, thank you', 'না, ধন্যবাদ'],
  ]
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      for (const level of [1, 2]) lines.push(...storyPages([i, j, j], level, j === 0).flat())
    }
  }
  // Appended last so existing clip numbers stay the same.
  lines.push(
    ...socialScenes.flatMap(({ prompt, answers }) => [prompt, ...answers.map(([, line]) => line)]),
    ...Object.values(friendLines),
    ...Object.values(guides).map(({ text }) => text),
    ...objectPrompts(),
  )
  return [...new Map(lines.map((pair) => [pair.join('|'), pair])).values()]
}
