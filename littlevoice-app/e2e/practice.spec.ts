import { test, expect } from '@playwright/test'

test('bookshelf, illustrated choices, change ending and a saved star', async ({ page }) => {
  await page.goto('/#story')
  await expect(page.locator('.registry-card')).toHaveCount(6)
  await page.getByRole('link', { name: /Bear’s picnic/ }).click()
  await expect(page.locator('.book-page p')).toContainText('empty basket')
  await page.getByRole('button', { name: 'Read aloud' }).click()
  await page.getByRole('button', { name: 'Mango', exact: true }).click()
  await expect(page.locator('.book-page p')).toContainText('Where shall we sit?')
  await page.getByRole('button', { name: 'Under a tree', exact: true }).click()
  await expect(page.locator('.book-page p')).toContainText('cool shade')
  await page.getByRole('button', { name: 'Change ending' }).click()
  await page.getByRole('button', { name: 'By the pond', exact: true }).click()
  await expect(page.locator('.book-page p')).toContainText('watched the fish')
  await page.getByRole('button', { name: 'Save story' }).click()
  await page.getByRole('link', { name: 'My stars' }).click()
  await expect(page.locator('.reward h3')).toContainText('1 / 3')
})

test('Play Lab separates stories and presents tailored screens for the six featured games', async ({ page }) => {
  await page.goto('/#play')
  await expect(page.locator('.registry-card')).toHaveCount(11)
  await expect(page.getByRole('link', { name: /Little Market/ })).toHaveCount(0)
  const games = [
    ['melody_maker', 'Melody Maker', 'music'],
    ['juice_shop', 'Juice Shop', 'juice'],
    ['youre_the_boss', 'You’re the Boss', 'boss'],
    ['whos_hiding', 'Who’s Hiding?', 'clue'],
    ['kite_festival', 'Kite Festival', 'kite'],
    ['star_pilot', 'Star Pilot', 'rocket'],
  ] as const
  for (const [id, title, type] of games) {
    await page.goto('/#play/' + id)
    await expect(page.locator('.play-runner')).toHaveClass(new RegExp('game-' + type))
    await expect(page.locator('.game-header h2')).toHaveText(title)
    await expect(page.locator('.game-stage')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Favorite', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Hear game instructions', exact: true })).toBeVisible()
  }
  await page.goto('/#play/melody_maker')
  await expect(page.locator('.game-stage-art')).toHaveCount(0)
  await expect(page.locator('.game-badge')).toHaveCSS('background-image', /games\.png/)
  await expect(page.locator('.melody-keys button')).toHaveCount(8)
  await page.getByRole('button', { name: 'English', exact: true }).click()
  await page.getByRole('button', { name: 'বাংলা', exact: true }).click()
  await expect(page.locator('.melody-keys button')).toHaveText(['সা', 'রে', 'গা', 'মা', 'পা', 'ধা', 'নি', 'সা'])
  await page.goto('/#story')
  await expect(page.locator('.registry-card')).toHaveCount(6)
})

test('complete a play lab game and a five-step routine on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#play')
  await expect(page.locator('.registry-card')).toHaveCount(11)
  await page.getByRole('button', { name: /Favorite/ }).first().click()
  await expect(page.getByRole('button', { name: /Favorite/ }).first()).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Not now', exact: true }).first().click()
  await expect(page.locator('.registry-card')).toHaveCount(10)
  await page.getByRole('button', { name: 'All', exact: true }).click()
  await page.getByRole('link', { name: /Picture Pairs/ }).click()
  for (let round = 0; round < 4; round++) {
    await page.locator('.game-choice-grid button').first().click()
  }
  await expect(page.locator('.act-finish')).toContainText('earned a star')
  await page.getByRole('link', { name: 'Home', exact: true }).click()
  await page.locator('.dashboard-action.day-action').click()
  await page.getByRole('link', { name: /Morning at home/ }).click()
  await page.getByRole('button', { name: 'Save to my day' }).click()
  await expect(page.locator('.act-finish')).toHaveCount(0)
  await page.getByRole('link', { name: 'My stars' }).click()
  await expect(page.locator('.reward h3')).toContainText('2 / 3')
})

test('a mid-story language switch and a caregiver favorite preference persist', async ({ page }) => {
  await page.goto('/#story/book/bears_picnic')
  await expect(page.locator('.book-page p')).toContainText('empty basket')
  await page.getByRole('button', { name: 'English', exact: true }).click()
  await page.getByRole('button', { name: 'বাংলা', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'bn')
  await expect(page.locator('.book-page p')).toHaveText(/[\u0980-\u09FF]/)
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'bn')
  await page.getByRole('button', { name: 'বাংলা', exact: true }).click()
  await page.getByRole('button', { name: 'English', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.getByRole('button', { name: 'Mango', exact: true }).click()
  await expect(page.locator('.book-page p')).toContainText('Where shall we sit?')
  await page.getByRole('link', { name: 'Caregiver' }).click()
  await page.locator('input[name=pin]').fill('6342')
  await page.locator('input[name=again]').fill('6342')
  await page.getByRole('button', { name: 'Set PIN', exact: true }).click()
  await page.getByRole('button', { name: 'Learning', exact: true }).click()
  const favorite = page.getByRole('button', { name: 'Favorite', exact: true }).first()
  await favorite.click()
  await expect(favorite).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('Preference saved.')).toBeVisible()
  await page.getByRole('button', { name: 'Lock & exit', exact: true }).click()
  await page.reload()
  await page.getByRole('link', { name: 'Caregiver' }).click()
  await page.locator('input[name=pin]').fill('6342')
  await page.getByRole('button', { name: 'Unlock', exact: true }).click()
  await page.getByRole('button', { name: 'Learning', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Favorite', exact: true }).first()).toHaveAttribute('aria-pressed', 'true')
})

test('an interactive film pauses at four choices and resumes with captions', async ({ page }) => {
  await page.goto('/#story/film/bunnys_boat')
  await expect(page.locator('video')).toHaveAttribute('src', '/films/river-film.mp4')
  await page.getByRole('button', { name: '▶ Start story' }).click()
  await expect(page.locator('.dialogue')).toContainText('island lantern festival')
  await page.locator('video').evaluate((v: HTMLVideoElement) =>
    v.readyState ? Promise.resolve() : new Promise((res) => v.addEventListener('loadedmetadata', res, { once: true })),
  )
  await page.locator('video').evaluate((v: HTMLVideoElement) => { v.currentTime = 15; v.dispatchEvent(new Event('timeupdate')) })
  await expect(page.locator('.decision h3')).toContainText('How can Bunny say hello?')
  await page.getByRole('button', { name: 'Ring the bell', exact: true }).click()
  await expect(page.locator('.decision')).toHaveCount(0)
  await page.locator('video').evaluate((v: HTMLVideoElement) => { v.currentTime = 45; v.dispatchEvent(new Event('timeupdate')) })
  await expect(page.locator('.decision h3')).toContainText('Where should Fish take us?')
  await page.getByRole('button', { name: '↻ Restart' }).click()
  await expect(page.locator('.dialogue')).toContainText('island lantern festival')
})
