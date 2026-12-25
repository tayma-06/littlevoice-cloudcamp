import { test, expect } from '@playwright/test'

test.beforeEach(async ({page})=>{await page.addInitScript(()=>localStorage.setItem('lv-lang','en'))})

test('home, quick messages, board editing, speech, localization and stars', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Water', exact: true }).click()
  const modal = page.getByRole('dialog')
  await expect(modal).toContainText('I want water')
  await modal.getByText('Add to message').click()
  await page.getByRole('button', { name: 'Food', exact: true }).click()
  await page.getByRole('button', { name: 'Undo' }).click()
  await page.getByRole('button', { name: 'Speak' }).click()
  await expect(page.locator('.line-tiles')).toHaveText('I want water')
  await page.getByRole('link', { name: 'My stars' }).click()
  await expect(page.locator('.reward h3')).toContainText('1 / 3')
  await page.getByRole('button', { name: 'English' }).click()
  await page.getByRole('button', { name: 'বাংলা' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'bn')
  await page.getByRole('link', { name: 'হোম' }).click()
  await expect(page.locator('h1')).toContainText('রুমি')
  await page.locator('.activity-card.talk').click()
  await page.locator('.say-input input').fill('পানি চাই')
  await page.locator('.say-form .primary').click()
  await expect(page.locator('.match-row')).toContainText('আমি পানি চাই')
})

test('matching never speaks before confirmation and can be rejected', async ({ page }) => {
  await page.addInitScript(() => {
    // A native utterance requires a genuine platform voice object. Mock the pair.
    Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {
      constructor(public text:string) {}
    }})
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () => [{lang:'en-US',localService:true}],
        cancel: () => {},
        speak: (s: { text: string }) => sessionStorage.setItem('speech', s.text),
      },
    })
  })
  await page.goto('/#talk')
  await page.getByRole('button', { name: 'Microphone' }).click()
  await expect(page.getByRole('alert')).toContainText('caregiver')
  await page.getByText('i wan wawa').click()
  await expect(page.locator('.match-row strong')).toHaveText('I want water')
  expect(await page.evaluate(() => sessionStorage.getItem('speech'))).toBeNull()
  await page.getByText('Something else').click()
  await expect(page.locator('.match-row')).toHaveCount(0)
  await page.getByText('Try again').click()
  await page.getByText('help me').click()
  await page.getByText('Yes, say it').click()
  await expect
    .poll(() => page.evaluate(() => sessionStorage.getItem('speech')))
    .toBe('Please help me')
  await page.getByRole('link', { name: 'My stars' }).click()
  await expect(page.locator('.reward h3')).toContainText('1 / 3')
})

test('one multi-picture message earns one star and reports both words', async ({ page }) => {
  await page.goto('/#words')
  await page.getByRole('button', { name: 'Water', exact: true }).click()
  await page.getByRole('button', { name: 'Food', exact: true }).click()
  await page.getByRole('button', { name: 'Speak' }).click()
  await page.getByRole('link', { name: 'My stars' }).click()
  await expect(page.locator('.reward h3')).toContainText('1 / 3')
  await page.getByRole('link', { name: 'Caregiver' }).click()
  await page.locator('input[name=pin]').fill('7208')
  await page.locator('input[name=again]').fill('7208')
  await page.getByText('Set PIN').click()
  await expect(page.locator('.cg-aside')).toContainText('Water')
  await expect(page.locator('.cg-aside')).toContainText('Food')
  await expect(page.locator('.cg-bar[data-kind=talk] strong')).toHaveText('1')
})

test('all quick words are visible above navigation in both languages', async ({ page }) => {
  await page.goto('/')
  const words = page.locator('.quick .word')
  await expect(words).toHaveCount(8)
  for (const language of ['en', 'bn']) {
    if (language === 'bn') {
      await page.locator('.lang-btn').click()
      await page.locator('.lang-list [lang=bn]').click()
    }
    await expect(page.locator('html')).toHaveAttribute('lang', language)
    await page.evaluate(() => document.fonts.ready)
    for (const [width, height] of [
      [390, 844],
      [768, 1024],
      [1280, 720],
    ]) {
      await page.setViewportSize({ width, height })
      const covered = await words.evaluateAll((buttons) =>
        buttons
          .filter((button) => {
            const { x, bottom, width } = button.getBoundingClientRect()
            return !button.contains(document.elementFromPoint(x + width / 2, bottom - 3))
          })
          .map((button) => button.textContent),
      )
      expect(covered, language + ' at ' + width).toEqual([])
    }
  }
})

test('mobile and desktop layouts fit the viewport', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await expect(page.locator('.activity-card')).toHaveCount(4)
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 390, 600, 768, 920, 1040, 1280, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    for (const section of ['home', 'talk', 'words', 'play', 'story', 'adventure', 'stars', 'caregiver']) {
      await page.goto('/#' + section)
      if (section !== 'home') await expect(page.locator('.page-heading h1')).toBeVisible()
      await page.waitForFunction((hash) => location.hash === hash, '#' + section)
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      )
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        section + ' overflow',
      ).toBeLessThanOrEqual(width)
    }
  }
  expect(errors).toEqual([])
})
