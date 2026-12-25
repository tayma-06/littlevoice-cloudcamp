import { expect, test } from '@playwright/test'

const btn = (page: import('@playwright/test').Page, name: string) =>
  page.getByRole('button', { name, exact: true })

function mockSpeech(page: import('@playwright/test').Page) {
  return page.addInitScript(() => {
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
}

test('meadow landing shows the approved scene, wordmark, and a calm view setting', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.welcome.meadow h1')).toContainText('Give Every Child a Bright Voice')
  await expect(page.locator('.meadow-card .logoart')).toBeVisible()
  const scene = await page.locator('.meadow-scene').evaluate((el) => getComputedStyle(el).backgroundImage)
  expect(scene).toContain('/meadow.png')
  await expect(page.locator('.meadow-quick a')).toHaveCount(4)
  await page.getByRole('link', { name: 'Caregiver', exact: true }).click()
  await page.locator('input[name=pin]').fill('6342')
  await page.locator('input[name=again]').fill('6342')
  await btn(page, 'Set PIN').click()
  await btn(page, 'Settings').click()
  await page.getByLabel('Calm view (fewer visual distractions)').check()
  await btn(page, 'Save settings').click()
  await btn(page, 'Lock & exit').click()
  await expect(page.locator('body.calm')).toHaveCount(1)
  await page.reload()
  await expect(page.locator('body.calm')).toHaveCount(1)
})

test('a short ba sound offers ball and banana and never speaks without confirmation', async ({ page }) => {
  await mockSpeech(page)
  await page.goto('/#talk')
  await page.locator('.say-input input').fill('ba')
  await btn(page, 'Find what I mean').click()
  const options = await page.locator('.match-row strong').allTextContents()
  expect(options).toContain('Ball')
  expect(options).toContain('I want banana')
  expect(options).not.toContain('I want the ball')
  expect(await page.evaluate(() => sessionStorage.getItem('speech'))).toBeNull()
  await page.getByLabel('Where are you?').selectOption('playground')
  await btn(page, 'Find what I mean').click()
  await expect(page.locator('.match-row strong').first()).toHaveText('Ball')
  await btn(page, 'Something else').click()
  await expect(await page.evaluate(() => sessionStorage.getItem('speech'))).toBeNull()
  await btn(page, 'Ask caregiver').click()
  await page.locator('input[name=phrase]').fill('ba')
  await btn(page, 'Send for review').click()
  await expect(page.getByText('Sent to your caregiver')).toBeVisible()
  await page.getByRole('link', { name: 'Caregiver' }).click()
  await page.locator('input[name=pin]').fill('6342')
  await page.locator('input[name=again]').fill('6342')
  await btn(page, 'Set PIN').click()
  await btn(page, 'Reviews (1)').click()
  await page.getByLabel('Phrase').fill('I want the ball')
  await btn(page, 'Approve').click()
  await expect(btn(page, 'Reviews (0)')).toBeVisible()
  await btn(page, 'Vocabulary').click()
  await expect(page.locator('.cg-copy')).toContainText('I want the ball')
  await btn(page, 'Lock & exit').click()
  await page.locator('.activity-card.talk').click()
  await expect(page.locator('.say-input input')).toBeVisible()
  await page.locator('.say-input input').fill('ba')
  await btn(page, 'Find what I mean').click()
  await expect.poll(async () => page.locator('.match-row strong').allTextContents()).toContain('I want the ball')
})

test('an unavailable optional model shows a visible fallback notice', async ({ page }) => {
  await mockSpeech(page)
  await page.goto('/#talk')
  await page.locator('.say-input input').fill('ba')
  await btn(page, 'Find what I mean').click()
  await expect(page.getByText('Optional model unavailable', { exact: false })).toBeVisible()
})
