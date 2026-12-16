// Render the built app with a fresh in-memory database and a new browser profile.
import { chromium } from '@playwright/test'
import { once } from 'node:events'
import { createApp } from '../server/index.mjs'

const server = createApp({ databasePath: ':memory:' }).listen(0, '127.0.0.1')
await once(server, 'listening')
let browser
try {
  const origin = 'http://127.0.0.1:' + server.address().port
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
  const page = await browser.newPage()
  page.on('pageerror', (error) => console.error(error))
  for (const output of process.argv.slice(2)) {
    const [hash, width, language = 'en'] = output.split('-')
    await page.setViewportSize({ width: Number(width), height: 900 })
    await page.goto(origin + '/#' + hash)
    await page.locator('main').waitFor()
    if ((await page.locator('html').getAttribute('lang')) !== language) {
      await page.locator('.lang-btn').click()
      await page.locator('.lang-list [lang=' + language + ']').click()
    }
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(300)
    // Capture the whole page with the fixed navigation at its bottom edge.
    const height = await page.evaluate(() => document.documentElement.scrollHeight)
    await page.setViewportSize({ width: Number(width), height })
    await page.screenshot({ path: 'screenshots/' + output + '.png', fullPage: true })
  }
} finally {
  await browser?.close()
  server.close()
}
