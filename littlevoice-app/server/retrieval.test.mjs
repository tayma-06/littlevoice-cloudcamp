import assert from 'node:assert/strict'
import test from 'node:test'
import { baseWords } from '../src/vocabulary.mjs'
import { refuses, semanticRanks } from './retrieval.mjs'

const env = { EMBEDDING_PROVIDER: 'sentence-transformers' }

test('Bangla text keeps its vowel signs on the way to the embedding model', async () => {
  let query
  const embed = async (texts) => {
    query ??= texts[0]
    return { vectors: texts.map(() => [1, 0]) }
  }
  await semanticRanks('আমি একটু পানি খেতে চাই!', baseWords, 'none', { env, embed })
  assert.equal(query, 'আমি একটু পানি খেতে চাই')
})

test('a refusal never suggests the opposite message, however close the model says they are', async () => {
  // This model calls every text identical, which is the worst case.
  const embed = async (texts) => ({ vectors: texts.map(() => [1, 0]) })
  const words = [
    ...baseWords,
    { id: 'custom', en: 'I don’t like loud music', bn: 'জোরে গান ভালো লাগে না', alias: '' },
  ]
  const ids = async (text) => (await semanticRanks(text, words, 'none', { env, embed })).ids
  for (const text of [
    'I don’t want water',
    'i dont want any water',
    'আমি পানি চাই না',
    'ami pani chai na',
    'পানি খাব না',
  ])
    assert.deepEqual(await ids(text), ['no', 'custom'], text)
  for (const text of ['I want some water please', 'আমাকে পানি দাও'])
    assert.ok(!(await ids(text)).some((id) => ['no', 'custom'].includes(id)), text)
  assert.ok(!refuses('রান্না হয়েছে') && !refuses('আয়না দেখি') && !refuses('I know the note'))
})
