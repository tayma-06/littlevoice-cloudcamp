import { test, expect } from '@playwright/test'

test('home, quick messages, board editing, speech, localization and stars', async ({ page }) => {
  await page.goto('/#home')
  await page.getByRole('button', { name: 'Water', exact: true }).click()
  const modal = page.getByRole('dialog')
  await expect(modal).toContainText('I want water')
  await modal.getByText('Add to message').click()
  await page.locator('.word-grid.all-words').getByRole('button', { name: 'Food', exact: true }).click()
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
  await expect(page.locator('.hello')).toContainText('রুমি')
  await page.locator('.dashboard-action.understand-action').click()
  await page.locator('.say-input input').fill('পানি চাই')
  await page.locator('.say-form .primary').click()
  await expect(page.locator('.match-row')).toContainText('আমি পানি চাই')
})

test('matching never speaks before confirmation and can be rejected', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      value: class {
        text: string
        constructor(text: string) {
          this.text = text
        }
      },
    })
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () => [{ lang: 'en-US', name: 'Test voice', localService: true, voiceURI: 'test' }],
        addEventListener: () => {},
        removeEventListener: () => {},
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
  await page.locator('.word-grid.all-words').getByRole('button', { name: 'Food', exact: true }).click()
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

test('mobile and desktop layouts fit the viewport', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/#home')
  await expect(page.locator('.dashboard-action')).toHaveCount(5)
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

test('caregiver enables cloud interpretation while confirmation stays required', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      value: class {
        text: string
        constructor(text: string) {
          this.text = text
        }
      },
    })
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () => [{ lang: 'en-US', name: 'Test voice', localService: true, voiceURI: 'test' }],
        addEventListener: () => {},
        removeEventListener: () => {},
        cancel: () => {},
        speak: (s: { text: string }) => sessionStorage.setItem('speech', s.text),
      },
    })
  })
  const interpreted: string[] = []
  await page.route('**/api/interpret', async (route) => {
    interpreted.push(String(route.request().postDataJSON().text))
    await route.continue()
  })
  await page.goto('/#caregiver')
  await page.locator('input[name=pin]').fill('6342')
  await page.locator('input[name=again]').fill('6342')
  await page.getByRole('button', { name: 'Set PIN', exact: true }).click()
  await page.getByRole('button', { name: 'Settings', exact: true }).click()
  await expect(page.getByLabel('Allow Gemini text ranking')).not.toBeChecked()
  await expect(page.getByLabel('Allow network speech voice')).not.toBeChecked()
  await page.getByLabel('Allow Gemini text ranking').check()
  await page.getByLabel('Allow network speech voice').check()
  await page.getByRole('button', { name: 'Save provider choices', exact: true }).click()
  await expect(page.getByText('Provider choices saved.')).toBeVisible()
  await page.getByRole('button', { name: 'Lock & exit', exact: true }).click()
  await page.locator('.dashboard-action.understand-action').click()
  await page.getByRole('textbox', { name: 'Your words' }).fill('i wan wawa')
  await page.getByRole('button', { name: 'Find what I mean', exact: true }).click()
  await expect(page.locator('.match-row strong')).toHaveText('I want water')
  expect(await page.evaluate(() => sessionStorage.getItem('speech'))).toBeNull()
  await page.getByRole('button', { name: 'Yes, say it', exact: true }).click()
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('speech'))).toBe('I want water')
  expect(interpreted).toEqual(['i wan wawa'])
  await page.getByRole('button', { name: 'Send for caregiver review', exact: true }).click()
  await expect(page.getByText('Sent to your caregiver')).toBeVisible()
  await page.getByRole('link', { name: 'Caregiver' }).click()
  await page.locator('input[name=pin]').fill('6342')
  await page.getByRole('button', { name: 'Unlock', exact: true }).click()
  await page.getByRole('button', { name: 'Reviews (1)', exact: true }).click()
  await expect(page.locator('.cg-item')).toContainText('i wan wawa')
})
