import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
async function unlock(page: Page) {
  await page.getByLabel('PIN (4–8 digits)').fill('0851')
  await page.getByLabel('Repeat PIN').fill('0851')
  await button(page, 'Set PIN').click()
}
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('lv-lang', 'en'))
})

test('answers shape the learning profile without earning stars, and the caregiver stays in charge', async ({ page }) => {
  await page.goto('/#play')
  await page.getByText('Picture match', { exact: true }).click()
  // The first game is gentle, with two pictures.
  await expect(page.locator('.play-options .word')).toHaveCount(2)
  const target = /find (.+)\?/.exec(await page.locator('.act-step h2').innerText())![1]
  const words = page.locator('.play-options .word')
  await words.filter({ hasNotText: target }).first().click()
  await expect(page.getByText('Try another picture.')).toBeVisible()
  await words.filter({ hasText: target }).first().click()
  await expect(page.getByText('You found it!')).toBeVisible()
  await expect(page.locator('.stars-link')).toHaveText('0')

  await page.goto('/#home')
  await expect(page.locator('.picked')).toContainText('Picked for Rumi')

  await page.goto('/#caregiver')
  await unlock(page)
  await button(page, 'Learning').click()
  await expect(page.getByText('This session only.', { exact: false })).toBeVisible()
  await expect(page.locator('.cg-interest').first()).toBeVisible()
  await page.getByLabel('Challenge level').selectOption('stretch')
  await expect(page.getByText('Challenge level saved.')).toBeVisible()
  await page.goto('/#play')
  await page.getByText('Picture match', { exact: true }).click()
  await expect(page.locator('.play-options .word')).toHaveCount(4)
  await button(page, 'All games').click()
  await button(page, 'Make a smart pick').click()
  await expect(page.locator('.act-step')).toBeVisible()
})

test('a story starts from a suggestion', async ({ page }) => {
  await page.goto('/#story')
  await button(page, 'Bunny').click().catch(() => page.locator('fieldset').first().getByRole('button').nth(1).click())
  await button(page, 'Surprise me').click()
  await expect(page.locator('.act-picked')).toContainText('Let’s practice')
  await button(page, 'Create my story').click()
  await expect(page.locator('.book-page')).toBeVisible()
})

test('a static copy works in the browser alone and keeps the same permissions', async ({ page }) => {
  const types: Record<string, string> = { js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', html: 'text/html', woff2: 'font/woff2' }
  const api: string[] = []
  await page.route('https://littlevoice.test/**', async (route) => {
    const path = new URL(route.request().url()).pathname
    if (path.startsWith('/api/')) api.push(path)
    const file = path === '/' ? '/index.html' : path
    const body = await readFile('dist' + file).catch(() => null)
    if (!body) return route.fulfill({ status: 404, contentType: 'text/html', body: 'Not found' })
    return route.fulfill({ contentType: types[file.split('.').pop()!] ?? 'application/octet-stream', body })
  })
  await page.goto('https://littlevoice.test/#caregiver')
  await unlock(page)
  await expect(button(page, 'Interpreter')).toHaveCount(0)
  await expect(button(page, 'Care plan')).toHaveCount(0)
  await button(page, 'Settings').click()
  await expect(page.locator('.permission-list input')).toHaveCount(3)
  await page.locator('input[name=history]').check()
  await button(page, 'Save permissions').click()
  await expect(page.getByText('Permissions saved.')).toBeVisible()
  await button(page, 'Vocabulary').click()
  await page.getByLabel('Phrase').first().fill('Red kite')
  await button(page, 'Add word').click()
  await expect(page.getByText('Word added to the board.')).toBeVisible()

  await page.goto('https://littlevoice.test/#words')
  await button(page, 'Water').click()
  await button(page, 'Speak').click()
  await expect(page.locator('.stars-link')).toHaveText('1')
  await page.reload()
  await expect(page.locator('.stars-link')).toHaveText('1')
  await expect(page.locator('main')).toContainText('Red kite')
  await page.goto('https://littlevoice.test/#caregiver')
  await expect(button(page, 'Unlock')).toBeVisible()
  expect(api).toEqual([])
})
