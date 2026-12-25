import { expect, test, type Page } from '@playwright/test'

const adminCode = 'browser-test-admin-code'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
async function prepare(page: Page, permissions: object) {
  await page.addInitScript(() => localStorage.setItem('lv-lang', 'en'))
  const { consent } = await (await page.request.get('/api/state')).json()
  await page.request.post('/api/unlock', { data: { pin: '2580' } })
  expect((await page.request.post('/api/consent', { data: { ...consent, ...permissions } })).ok()).toBe(true)
  await page.request.post('/api/lock', { data: {} })
}

test('the camera game finds a real object on this device and stops the camera', async ({ page }) => {
  await prepare(page, { camera: true })
  const outside: string[] = []
  page.on('request', (r) => {
    // Kaspersky antivirus injects its own script into local pages on some computers.
    if (/^http:\/\/[\w.]+\.kaspersky-labs\.com\//.test(r.url())) return
    if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) outside.push(r.url())
  })
  // Feed a picture of an apple through a real MediaStream.
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const canvas = document.createElement('canvas')
      canvas.width = 640
      canvas.height = 480
      const image = new Image()
      image.src = '/food.webp'
      await image.decode()
      const context = canvas.getContext('2d')!
      const paint = () => {
        context.fillStyle = '#e9e4da'
        context.fillRect(0, 0, 640, 480)
        context.drawImage(image, 170, 90, 300, 300)
      }
      paint()
      setInterval(paint, 100)
      const stream = canvas.captureStream(10)
      ;(window as unknown as { cam: MediaStream }).cam = stream
      return stream
    }
  })
  await page.goto('/#play')
  await page.getByRole('button', { name: /Look around/ }).click()
  await button(page, 'Start camera').click()
  await expect(page.locator('.found-thing h2')).toHaveText('Apple', { timeout: 45_000 })
  expect(
    await page.evaluate(() =>
      (window as unknown as { cam: MediaStream }).cam.getTracks().every((x) => x.readyState === 'ended'),
    ),
  ).toBe(true)
  await button(page, 'Yes').click()
  await button(page, 'Red').click()
  await button(page, 'Next').click()
  await page.locator('.play-options').getByRole('button', { name: 'Apple' }).click()
  await expect(page.getByText('I want an apple')).toBeVisible()
  await button(page, 'Finish').click()
  await expect(page.getByText('You earned a star!')).toBeVisible()
  expect(outside).toEqual([])
})

test('the camera game stays hidden until a caregiver allows it', async ({ page }) => {
  await prepare(page, {})
  await page.goto('/#play')
  await expect(page.getByRole('button', { name: /With other people/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Look around/ })).toHaveCount(0)
})

test('social practice accepts every answer, and the companion can be dressed and moved', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('lv-lang', 'en'))
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#play')
  await page.getByRole('button', { name: /With other people/ }).click()
  for (let i = 0; i < 5; i++) {
    await page.locator('.play-options .word').last().click()
    await expect(page.getByText('Thanks for sharing!')).toBeVisible()
    await page.locator('.act-answer .primary').click()
  }
  await expect(page.getByText('You earned a star!')).toBeVisible()
  await page.goto('/#stars')
  await expect(page.locator('.scene-stickers i')).toHaveCount(1)
  await button(page, 'Bunny').click()
  await button(page, 'Crown').click()
  await button(page, 'Under the sea').click()
  await button(page, 'Dance').click()
  await expect(page.locator('.friend-says')).toHaveText('Let’s dance!')
  await page.reload()
  await expect(page.locator('.friend-scene')).toHaveAttribute('data-scene', 'sea')
  await expect(page.locator('.friend-outfit')).toHaveText('👑')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})

test('an administrator publishes a mouth guide and wording, then rests an activity', async ({
  page,
  browser,
  baseURL,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() => localStorage.setItem('lv-lang', 'en'))
  const child = await browser.newPage({ baseURL })
  try {
    await child.addInitScript(() => localStorage.setItem('lv-lang', 'en'))
    await child.goto('/#play')
    await child.getByRole('button', { name: /Sound practice/ }).click()
    await expect(button(child, 'See the mouth')).toHaveCount(0)

    await page.goto('/#admin')
    await page.getByLabel('Administrator code').fill(adminCode)
    await button(page, 'Sign in').click()
    await button(page, 'Mouth and sign').click()
    const lips = page.getByRole('article', { name: /Press your lips/ })
    await lips.getByLabel('Reviewer and qualification').fill('Test reviewer')
    await lips.getByRole('button', { name: 'Record review and publish' }).click()
    await expect(lips).toContainText('Test reviewer')
    await button(page, 'Content').click()
    await page.getByLabel('Search all wording').fill('new sits next')
    await button(page, 'Edit Someone new sits next to you.').click()
    await page.getByRole('textbox', { name: 'English', exact: true }).fill('A new child sits by you.')
    await button(page, 'Save new version').click()
    await expect(page.getByText('Saved.')).toBeVisible()
    await page.getByRole('checkbox', { name: 'Camera finds' }).click()
    await expect(page.getByRole('checkbox', { name: 'Camera finds' })).not.toBeChecked()
    await page.getByRole('checkbox', { name: 'Story' }).click()
    await expect(page.getByRole('checkbox', { name: 'Story' })).not.toBeChecked()
    for (const name of ['Roles', /Reports and log/]) {
      await page.locator('.care-tabs').getByRole('button', { name }).click()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    }

    await child.reload()
    await child.getByRole('button', { name: /Sound practice/ }).click()
    await button(child, 'See the mouth').click()
    await expect(child.locator('.mouth-picture')).toBeVisible()
    await expect(child.getByText('Press your lips together, then let go.')).toBeVisible()
    const { content } = await (await child.request.get('/api/state')).json()
    expect(content.lines[0][1][0]).toBe('A new child sits by you.')
    await child.goto('/#story')
    await expect(child.getByText('This activity is resting. Pick another one.')).toBeVisible()

    // Leaving the page signs the administrator out.
    await page.goto('/#home')
    await page.goto('/#admin')
    await expect(page.getByLabel('Administrator code')).toBeVisible()
  } finally {
    await child.close()
    // Other tests share this server.
    await page.request.post('/api/admin/login', { data: { code: adminCode } })
    for (const id of ['story', 'explore'])
      await page.request.post('/api/admin/activity', { data: { id, on: true } })
    await page.request.post('/api/admin/guide', { data: { id: 'lips', reviewer: '' } })
  }
})

test('plan suggestions explain themselves and wait for approval', async ({ page }) => {
  await prepare(page, { history: true })
  await page.request.post('/api/unlock', { data: { pin: '2580' } })
  const post = async (path: string, data: object) =>
    (await page.request.post('/api/' + path, { data })).json()
  await post('care/goal', {
    skill: 'Asking',
    baseline: 'Points',
    target: 'Choose help',
    reviewDate: '2099-01-01',
    exercises: ['listen'],
    level: 1,
    ceiling: 2,
    cue: 'none',
  })
  for (let i = 0; i < 3; i++)
    await post('event', { kind: 'play', detail: { activity: 'listen', mode: 'touch', cue: false, level: 1 } })
  for (const { id } of (await post('care/view', {})).events)
    await post('care/review', { id, text: 'Steady', ready: true })
  await post('lock', {})
  await page.goto('/#caregiver')
  await page.locator('input[name=pin]').fill('2580')
  await button(page, 'Unlock').click()
  await button(page, 'Care plan').click()
  await button(page, 'Suggest next steps').click()
  const suggestion = page.locator('article').filter({ hasText: 'Move to Level 2' })
  await expect(suggestion).toContainText('3 reviewed attempts')
  await expect(page.locator('.care-highlight')).toContainText('Level 1')
  await suggestion.getByRole('button', { name: 'Approve' }).click()
  await expect(page.locator('.care-highlight')).toContainText('Level 2')
  await page.locator('.care-tabs').getByRole('button', { name: 'Overview' }).click()
  await expect(
    page.locator('.cg-bar').filter({ hasText: 'Marked ready for more' }).locator('strong'),
  ).toHaveText('3')
})
