import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

async function openWorkspace(page: Page) {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() => localStorage.setItem('lv-lang', 'en'))
  const setup = await page.request.get('/api/state')
  const { consent } = await setup.json()
  expect((await page.request.post('/api/unlock', { data: { pin: '2580' } })).ok()).toBe(true)
  expect(
    (await page.request.post('/api/consent', { data: { ...consent, sharing: true, history: true } })).ok(),
  ).toBe(true)
  expect((await page.request.post('/api/lock', { data: {} })).ok()).toBe(true)
  await page.goto('/#caregiver')
  await page.locator('input[name=pin]').fill('2580')
  await button(page, 'Unlock').click()
  await button(page, 'Care plan').click()
  await button(page, 'Sharing').click()
}

test('a PIN-protected invitation supports assigned goals, selected attempts, review and an export', async ({
  page,
  browser,
  baseURL,
}) => {
  await openWorkspace(page)
  expect(
    (
      await page.request.post('/api/event', {
        data: {
          kind: 'play',
          detail: { activity: 'listen', mode: 'touch', cue: false, level: 1 },
        },
      })
    ).ok(),
  ).toBe(true)
  await page.getByLabel('Adult nickname').fill('Maya')
  await button(page, 'Create invitation').click()
  const code = await page.locator('.care-work code').innerText()
  await page
    .locator('.care-tabs')
    .getByRole('button', { name: /Review/ })
    .click()
  await page.getByRole('checkbox', { name: 'Maya' }).check()
  await expect(page.locator('.care-work').getByRole('status')).toContainText('Saved')
  await button(page, 'Lock & exit').click()
  await expect(page.locator('.care-work')).toHaveCount(0)

  const clinician = await browser.newPage({ baseURL })
  try {
    await openWorkspace(clinician)
    await clinician.getByLabel('Invitation code').fill(code)
    await button(clinician, 'Accept invitation').click()
    await clinician.getByLabel('Care team roster').selectOption({ index: 1 })
    await expect(clinician.locator('.care-work h3').first()).toContainText('Therapist')
    await clinician.getByLabel('Skill', { exact: true }).fill('Recognize objects')
    await clinician.getByLabel('Starting point').fill('Looks at two pictures')
    await clinician.getByLabel('Target', { exact: true }).fill('Choose a ball')
    await clinician.getByRole('checkbox', { name: 'Listening' }).check()
    await button(clinician, 'Save plan').click()
    await expect(clinician.locator('.care-highlight')).toContainText('Choose a ball')
    await clinician
      .locator('.care-tabs')
      .getByRole('button', { name: /Review/ })
      .click()
    await button(clinician, 'Review attempt').click()
    await clinician.getByLabel('Observation or cue to try').fill('Offer a picture cue')
    await button(clinician, 'Save review').click()
    await expect(clinician.locator('.care-work .cg-attempt')).toContainText('Offer a picture cue')
    const ready = clinician.waitForEvent('download')
    await button(clinician, 'Download report').click()
    const download = await ready
    expect(await readFile(await download.path(), 'utf8')).toContain('Offer a picture cue')
    expect(await clinician.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  } finally {
    await clinician.close()
  }
  expect((await (await page.request.get('/api/state')).json()).plan.activity).toBe('listen')
})
