import assert from 'node:assert/strict'
import test from 'node:test'
import { guide } from '../server/knowledge.mjs'
import { normalize, search, splitPassages, tokenize, verifyAnswer } from '../server/passages.mjs'
import { right, wrong } from './rag-answers.mjs'

const same = (...forms) => {
  const [first, ...rest] = forms.map((form) => tokenize(form).join(' '))
  assert.ok(first)
  for (const other of rest) assert.equal(other, first, forms.join(' / '))
}

test('Bangla keeps its vowel signs, and related word forms count as one word', () => {
  assert.equal(normalize('আমি পানি চাই।'), 'আমি পানি চাই')
  assert.equal(normalize('২৪ ঘণ্টা'), '24 ঘণ্টা')
  same('পিন', 'পিনের', 'পিনটি')
  same('অনুমতি', 'অনুমতির', 'অনুমতিগুলো')
  same('মুছব', 'মুছুন', 'মুছতে')
  same('রেকর্ডিং', 'রেকর্ডিংয়ের')
  same('শিশু', 'বাচ্চার', 'মেয়েকে')
  same('recording', 'recorded', 'records')
  same('invite', 'invitation')
  same('story', 'stories')
  assert.notEqual(tokenize('পানি').join(), tokenize('পিন').join())
  assert.deepEqual(tokenize('How do I do this?'), [])
})

test('documents split on sentence ends, overlap by one sentence and lose nothing', () => {
  const lines = Array.from({ length: 40 }, (_, i) => `Sentence ${i} is about version 2.5 of the plan.`)
  const parts = splitPassages(lines.join(' '))
  assert.ok(parts.length > 3)
  for (const part of parts) assert.ok(part.length <= 500 && /^Sentence .*plan\.$/s.test(part))
  for (const line of lines) assert.ok(parts.some((part) => part.includes(line)))
  parts
    .slice(1)
    .forEach((part, i) => assert.ok(parts[i].endsWith(part.match(/^Sentence \d+ [^.]+\.5[^.]+\./)[0])))
  assert.deepEqual(splitPassages('প্রথম কথা।দ্বিতীয় কথা।\nতৃতীয় কথা'), ['প্রথম কথা। দ্বিতীয় কথা।\nতৃতীয় কথা'])
  const long = splitPassages('ক'.repeat(1200))
  assert.deepEqual(
    long.map((part) => part.length),
    [500, 500, 200],
  )
  assert.deepEqual(splitPassages(' \n '), [])
})

test('search ranks the best passage first and finds nothing for an unrelated question', () => {
  const passages = [
    { id: 'pin', forms: [{ text: 'Choose a PIN of 4 to 8 digits.' }, { text: '৪ থেকে ৮ সংখ্যার পিন দিন।' }] },
    {
      id: 'camera',
      forms: [{ text: 'The camera game names objects.' }, { text: 'ক্যামেরার খেলা জিনিস চেনে।' }],
    },
    { id: 'story', forms: [{ text: 'Pick a story and read it aloud.' }, { text: 'গল্প বেছে নিয়ে শুনুন।' }] },
  ]
  const ids = (question, options) => search(question, passages, options).map((result) => result.passage.id)
  assert.deepEqual(ids('How many digits is the PIN?'), ['pin'])
  assert.deepEqual(ids('পিনে কয়টি সংখ্যা?'), ['pin'])
  assert.deepEqual(ids('Who won the cricket match?'), [])
  assert.deepEqual(ids('???'), [])

  // Meaning finds a passage that shares no words with the question, and stays quiet when nothing is close.
  const near = Float32Array.of(0.8, 0.6)
  const far = Float32Array.of(-1, 0)
  const vectors = passages.map((passage) => ({
    ...passage,
    forms: passage.forms.map((form) => ({ ...form, vector: passage.id === 'camera' ? near : far })),
  }))
  const options = { vector: Float32Array.of(1, 0), minSimilarity: 0.5 }
  assert.deepEqual(
    search('Is the lens private?', vectors, options).map((r) => r.passage.id),
    ['camera'],
  )
  assert.deepEqual(search('Is the lens private?', vectors, { ...options, minSimilarity: 0.9 }), [])
})

test('an answer is accepted only when every sentence is backed by the passage it cites', () => {
  const sources = [
    { title: 'Invitations', text: 'An invitation code works once and expires in 24 hours.' },
    { title: 'নোট', text: 'সাহায্য করার আগে ১০ সেকেন্ড অপেক্ষা করুন।' },
  ]
  const check = (text, cited = [1], language = /[\u0980-\u09ff]/.test(text) ? 'bn' : 'en') =>
    verifyAnswer([{ text, sources: cited }], sources, language)
  assert.deepEqual(check('The code expires in 24 hours.'), [
    { text: 'The code expires in 24 hours.', sources: [1] },
  ])
  assert.ok(check('কোডটি ২৪ ঘণ্টা পরে বাতিল হয়।'), 'Bangla digits match the English passage')
  assert.ok(check('Wait ten seconds before helping.', [2]), 'number words match Bangla digits')
  assert.equal(check('The code expires in 48 hours.'), null)
  assert.equal(
    check('The code expires in 24 hours.', [2]),
    null,
    'the number is in a passage it did not cite',
  )
  assert.equal(check('Doctors recommend daily massage therapy.'), null)
  assert.equal(check('The code expires in 24 hours.', []), null)
  assert.equal(check('The code expires in 24 hours.', [3]), null)
  assert.equal(check('The code expires in 24 hours.', ['1']), null)
  assert.equal(check('  '), null)
  assert.equal(
    check('The code expires in 24 hours.', [1], 'bn'),
    null,
    'the answer must be in the language asked',
  )
  for (const draft of [undefined, null, {}, 'text', [], [null], [{ text: 'x' }]])
    assert.equal(verifyAnswer(draft, sources, 'en'), null)
  // One unsupported sentence rejects the whole answer.
  const mixed = [
    { text: 'The code expires in 24 hours.', sources: [1] },
    { text: 'You can renew it 3 times.', sources: [1] },
  ]
  assert.equal(verifyAnswer(mixed, sources, 'en'), null)
})

test('an answer may not say the opposite of its passage or borrow a number from another sentence', () => {
  const language = ['en', 'bn']
  const cite = (id, lang) => {
    const { title, text } = guide.find((entry) => entry.id === id)
    return [{ title: title[lang], text: text[lang] }]
  }
  const accepted = ([id, lang, text]) =>
    Boolean(verifyAnswer([{ text, sources: [1] }], cite(id, language.indexOf(lang)), lang))
  for (const row of [...right.tune, ...right.check]) assert.ok(accepted(row), row.join(' · '))
  // Some mistakes need an understanding of meaning, so this is a floor and not a promise.
  const stopped = [...wrong.tune, ...wrong.check].filter((row) => !accepted(row)).length
  assert.ok(stopped >= 40, stopped + ' of 48 wrong answers were stopped')
  assert.equal(accepted(['limits', 'en', 'Yes, LittleVoice can diagnose a speech delay.']), false)
  assert.equal(accepted(['limits', 'bn', 'হ্যাঁ, লিটলভয়েস রোগ নির্ণয় করতে পারে।']), false)

  // Counts for 7 and 30 days sit side by side in the practice summary.
  const summary = [
    {
      title: 'Practice summary',
      text: 'In the last 7 days: games 2, stories 1. In the last 30 days: games 9, stories 4.',
    },
  ]
  const count = (text) => verifyAnswer([{ text, sources: [1] }], summary, 'en')
  assert.ok(count('There were 2 games in the last 7 days.'))
  assert.ok(count('There were 9 games in the last 30 days.'))
  assert.equal(count('There were 9 games in the last 7 days.'), null)

  // Every sentence of the guide passes when it is quoted.
  for (const { id } of guide)
    language.forEach((name, lang) => {
      for (const sentence of cite(id, lang)[0].text.split(/(?<=[.!?।])\s+/u))
        assert.ok(accepted([id, name, sentence]), id + ' · ' + sentence)
    })
})
