import { expect, test, type Page } from '@playwright/test'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.addInitScript(() => localStorage.setItem('lv-lang', 'en'))
})

test('speech practice and multi-step listening can both be completed by touch', async ({ page }) => {
  await page.goto('/#play')
  await page.getByText('Sound practice').click()
  await expect(button(page, 'Record')).toHaveCount(0)
  await button(page, 'Fish').click()
  await button(page, 'Phrase').click()
  await button(page, 'Hint').click()
  await expect(page.locator('.sound-hint')).toContainText('Fish')
  await button(page, 'Break').click()
  await expect(page.getByRole('dialog')).toContainText('Take your time')
  await button(page, 'Resume').click()
  await expect(page.locator('.act-step h2')).toHaveText('I see a fish')
  await button(page, 'Skip').click()
  await expect(page.locator('.act-step h2')).toHaveText('Read me a book')
  await button(page, 'Use the picture').click()
  await button(page, 'Choose another').click()
  await page.getByText('Follow the clues').click()
  await button(page, 'Skip').click()
  await button(page, 'Hint').click()
  const answer = page.locator('.play-options [data-hint="true"]')
  await answer.click()
  await expect(page.locator('.act-sequence')).toContainText('next picture')
  await answer.click()
  await button(page, 'Next turn').click()
  for (let i = 0; i < 3; i++) await button(page, 'Skip').click()
  await expect(page.locator('.act-finish')).toBeVisible()
})

test('the story ending responds to a picture choice and a routine tracks completed steps', async ({
  page,
}) => {
  await page.goto('/#story')
  await page.getByText('The pink shell').click()
  await button(page, 'Read aloud').click()
  await expect(page.locator('.story-line[data-active="true"]').first()).toBeVisible()
  await button(page, 'Next page').click()
  await button(page, 'Clap').click()
  await button(page, 'Next page').click()
  await expect(page.locator('.book-page p')).toContainText('clapped')
  await button(page, 'Back').click()
  await button(page, 'Dance').click()
  await button(page, 'Next page').click()
  await expect(page.locator('.book-page p')).toContainText('twirled')
  await page.goto('/#adventure')
  await page.getByText('Get dressed').click()
  await button(page, 'Done, next step').click()
  await expect(button(page, 'Choose a shirt')).toHaveAttribute('aria-pressed', 'true')
  await button(page, 'Skip').click()
  await expect(button(page, 'Check how it feels')).toHaveAttribute('aria-pressed', 'false')
})

test('a caregiver can copy a routine, adapt its steps and open it from child mode', async ({ page }) => {
  await page.goto('/#caregiver')
  await page.locator('input[name=pin]').fill('6261')
  await page.locator('input[name=again]').fill('6261')
  await button(page, 'Set PIN').click()
  await button(page, 'Routines').click()
  await page.getByLabel('Copy a routine to customize').selectOption({ label: 'Get dressed' })
  await expect(page.getByLabel('Routine name')).toHaveValue('Get dressed')
  await page.getByLabel('Routine name').fill('School morning')
  await page.getByLabel('Step 1', { exact: true }).fill('Choose my school shirt')
  await button(page, 'Remove step 2').click()
  await button(page, 'Save routine').click()
  await expect(page.locator('.routine-editor')).toContainText('Routines saved.')
  await button(page, 'Lock & exit').click()
  await page.getByRole('link', { name: 'Routine', exact: true }).click()
  await page.getByText('School morning', { exact: true }).click()
  await expect(page.locator('.act-practice h2')).toHaveText('Choose my school shirt')
  await expect(page.locator('.routine-track button')).toHaveCount(3)
})

test('a practice recording is discarded on pause and only kept on explicit save', async ({ page }) => {
  // No hardware. Exercise MediaRecorder with a synthetic mono signal.
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const context = new AudioContext()
      const destination = context.createMediaStreamDestination()
      const source = context.createOscillator()
      source.connect(destination)
      source.start()
      const track = destination.stream.getAudioTracks()[0]
      const stop = track.stop.bind(track)
      track.stop = () => {
        stop()
        document.body.dataset.capture = track.readyState
        if (context.state !== 'closed') void context.close()
      }
      await context.resume()
      document.body.dataset.capture = track.readyState
      return destination.stream
    }
  })
  const { consent } = await (await page.request.get('/api/state')).json()
  expect((await page.request.post('/api/unlock', { data: { pin: '0693' } })).ok()).toBe(true)
  expect(
    (
      await page.request.post('/api/consent', {
        data: { ...consent, history: true, record: true, saveAudio: true },
      })
    ).ok(),
  ).toBe(true)
  expect((await page.request.post('/api/lock', { data: {} })).ok()).toBe(true)
  await page.goto('/#play')
  await page.getByText('Sound practice').click()
  await button(page, 'Record').click()
  await expect(button(page, 'Recording · Stop')).toBeVisible()
  await button(page, 'Break').click()
  await expect(page.locator('body')).toHaveAttribute('data-capture', 'ended')
  await button(page, 'Resume').click()
  await expect(button(page, 'Hear myself')).toHaveCount(0)

  for (const save of [false, true]) {
    await button(page, 'Record').click()
    await expect(button(page, 'Recording · Stop')).toBeVisible()
    await page.waitForTimeout(400)
    await button(page, 'Recording · Stop').click()
    await button(page, 'Hear myself').click()
    const response = page.waitForResponse((res) => res.url().endsWith('/api/event'))
    await button(page, save ? 'Save recording and finish' : 'Finish without saving').click()
    const event = await response
    expect(event.ok()).toBe(true)
    const { detail } = event.request().postDataJSON()
    expect(detail.mode).toBe('voice')
    expect(Boolean(detail.audio)).toBe(save)
    if (!save) await button(page, 'Go again').click()
  }
})
