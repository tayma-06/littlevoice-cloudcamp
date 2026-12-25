import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { activities, activityGroups, bookshelf, interestTopics, routines, pair, spriteStyle } from '../src/content.mjs'

const root = resolve(import.meta.dirname, '..')
const bengali = /[\u0980-\u09FF]/u

test('typed registry covers 20 games, 6 books, 6 routines and stable bilingual labels', () => {
  assert.equal(activities.length, 20)
  assert.equal(new Set(activities.map((a) => a.id)).size, 20)
  assert.equal(activityGroups.length, 5)
  assert.equal(interestTopics.length, 6)
  assert.equal(bookshelf.length, 6)
  assert.equal(bookshelf.filter((b) => b.kind === 'film').length, 2)
  assert.equal(routines.length, 6)
  for (const item of [...activities, ...bookshelf, ...routines]) {
    const name = item.name || item.title
    assert.ok(Array.isArray(name) && name[0].trim() && bengali.test(name[1]), JSON.stringify(name))
  }
  for (const [, en, bn] of [...activityGroups, ...interestTopics]) {
    assert.ok(en.trim() && bengali.test(bn), en)
  }
  for (const book of bookshelf) {
    if (book.kind === 'book') {
      assert.equal(book.pages.length, 3)
      assert.ok(book.pages[2].alt)
    } else {
      assert.ok(existsSync(resolve(root, 'public', book.film.substring(1))), book.film)
      assert.equal(book.prompts.length, 4)
      assert.equal(book.stops.join(','), '15,45,75,95')
      assert.equal(book.beats.length, 23)
      for (const beat of book.beats) assert.ok(bengali.test(pair(Array.isArray(beat[0]) ? beat[0] : beat, 'bn')))
    }
  }
  for (const routine of routines) assert.equal(routine.steps.length, 4)
  for (const sprite of [...activities.map((a) => a.sprite), ...bookshelf.map((b) => b.cover), ...routines.map((r) => r.cover)]) {
    const style = spriteStyle(sprite)
    assert.match(style.backgroundImage, /^url\(\/(kids|pages|games)\.png\)$/)
    assert.ok(typeof style.backgroundPosition === 'string')
  }
})

test('approved films and sprite sheets are present in public assets', () => {
  for (const name of ['meadow.png', 'friends.png', 'kids.png', 'pages.png', 'games.png', 'meadow-reference.webp', 'films/river-film.mp4', 'films/train-film.mp4']) {
    const file = resolve(root, 'public', name)
    assert.ok(existsSync(file), name)
    assert.ok(statSync(file).size > 1000, name)
  }
})
