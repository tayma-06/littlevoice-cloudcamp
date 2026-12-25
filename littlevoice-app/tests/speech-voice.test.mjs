import assert from 'node:assert/strict'
import { test } from 'node:test'
import { selectSpeechVoice } from '../src/speech-voice.mjs'

test('Bangla voice selection never falls back to a Hindi voice', () => {
  const voices = [{ lang: 'hi-IN', name: 'Hindi voice', localService: true, voiceURI: 'hindi' }]
  assert.equal(selectSpeechVoice(voices, 'bn', 'bn-bd', ''), undefined)
})

test('Bangla voice selection accepts a Bengali locale variant', () => {
  const voice = { lang: 'bn-IN', name: 'Bengali voice', localService: true, voiceURI: 'bengali' }
  assert.equal(selectSpeechVoice([voice], 'bn', 'bn-bd', ''), voice)
})
