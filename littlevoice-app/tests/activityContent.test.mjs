import { test } from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { activityPrompts, storyPages } from '../src/activityContent.mjs'
import { prompts } from '../src/prompts.mjs'

function hasPrompt(text) {
  assert.ok(Object.hasOwn(prompts, text), 'Missing audio for ' + text)
  const file = new URL('../public/voice/' + prompts[text], import.meta.url)
  assert.ok(statSync(file).size > 512, 'Empty audio for ' + text)
}
test('both languages of the stock activity prompts have offline audio', () => {
  for (const pair of activityPrompts()) {
    assert.equal(pair.length, 2)
    pair.forEach(hasPrompt)
  }
})

test('all story combinations have offline narration and a choice of endings', () => {
  for (let character = 0; character < 3; character++) {
    for (let location = 0; location < 3; location++) {
      for (let mood = 0; mood < 3; mood++) {
        const selection = [character, location, mood]
        for (const level of [1, 2, 3]) {
          const dance = storyPages(selection, level, false)
          const clap = storyPages(selection, level, true)
          assert.equal(dance.length, 3)
          assert.notDeepEqual(dance[2], clap[2])
          ;[...dance, ...clap].flat(2).forEach(hasPrompt)
        }
      }
    }
  }
})
