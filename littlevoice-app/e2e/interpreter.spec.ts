import { test, expect } from '@playwright/test'

test('voluntary microphone recordings require confirmation, support rejection and stop on exit', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() => {
    localStorage.setItem('lv-lang', 'en')
    // A synthetic stream exercises the actual browser encoder and decoder without requesting hardware.
    let take = 0
    navigator.mediaDevices.getUserMedia = async () => {
      const context = new AudioContext()
      const dest = context.createMediaStreamDestination()
      const source = context.createBufferSource()
      const buffer = context.createBuffer(1, 12800, 16000)
      const samples = buffer.getChannelData(0)
      const frequency = 400 + ++take * 2
      for (let i = 1600; i < 11200; i++) {
        samples[i] =
          0.18 * Math.sin((2 * Math.PI * i * frequency) / 16000) * Math.sin((Math.PI * (i - 1600)) / 9600)
      }
      source.connect(dest)
      source.buffer = buffer
      const track = dest.stream.getAudioTracks()[0]
      const stop = track.stop.bind(track)
      track.stop = () => {
        stop()
        if (context.state !== 'closed') void context.close()
        document.body.dataset.lastTrack = track.readyState
      }
      document.body.dataset.lastTrack = track.readyState
      document.body.dataset.tone = 'pending'
      source.onended = () => {
        document.body.dataset.tone = 'done'
      }
      await context.resume()
      source.start(context.currentTime + 0.1)
      return dest.stream
    }
  })
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const listen = async (action: string) => {
    await button(action).click()
    await expect(button('Recording · Stop')).toBeVisible()
    await expect(page.locator('body')).toHaveAttribute('data-tone', 'done')
    await button('Recording · Stop').click()
    await expect(page.locator('body')).toHaveAttribute('data-last-track', 'ended')
    await expect(button('Listen')).toBeVisible()
  }
  await page.goto('/#caregiver')
  await page.locator('input[name=pin]').fill('5678')
  await page.locator('input[name=again]').fill('5678')
  await button('Set PIN').click()
  await button('Interpreter').click()
  await expect(button('Record example')).toHaveCount(0)
  await button('Settings').click()
  for (const name of ['record', 'learn', 'history', 'saveAudio'])
    await page.locator('input[name=' + name + ']').check()
  await button('Save permissions').click()
  await button('Interpreter').click()
  await page.locator('.sp-add input[name=label]').fill('More water')
  await button('Add meaning').click()
  await listen('Record example')
  await expect(page.getByLabel('Keep this audio for playback')).not.toBeChecked()
  await page.getByLabel('Keep this audio for playback').check()
  await button('Confirm example').click()
  await button('Find a match').click()
  await listen('Record to compare')
  await button('Suggest meaning').click()
  await expect(page.getByText('I’m not sure what this means.', { exact: true })).toBeVisible()
  await button('Not sure').click()
  await button('Teach').click()
  await listen('Record example')
  await button('Confirm example').click()
  await button('Find a match').click()
  await listen('Record to compare')
  await button('Suggest meaning').click()
  await expect(page.getByText('More water?', { exact: true })).toBeVisible()
  await button('Confirm').click()
  const entry = page.locator('.sp-entry').filter({ hasText: 'More water' }).first()
  await expect(entry.locator('summary')).toContainText('3 examples')
  await entry.locator('summary').click()
  await expect(button('Play sample')).toHaveCount(1)
  await button('Play sample').click()
  await button('Stop playback').click()
  await button('Delete example').first().click()
  await button('Confirm · Delete example').click()
  await expect(entry.locator('summary')).toContainText('2 examples')
  await listen('Record to compare')
  await button('Suggest meaning').click()
  await button('Correct').click()
  await page.getByLabel('New meaning').fill('More juice')
  await button('Confirm correction').click()
  await expect(page.locator('summary').filter({ hasText: 'More juice' })).toContainText('1 example')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
  await button('Record to compare').click()
  await expect(button('Recording · Stop')).toBeVisible()
  await page.getByRole('link', { name: 'Use the picture board' }).click()
  await expect(page.locator('body')).toHaveAttribute('data-last-track', 'ended')
})
