import { test, expect } from '@playwright/test'

test('local microphone captures PCM WAV, exposes editable transcript, requires confirmation and stops on exit',async({page})=>{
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

  await page.goto('/#talk')
  await page.evaluate(async()=>{
    const state=await (await fetch('/api/state')).json()
    const post=(path:string,data:object)=>fetch('/api'+path,{method:'POST',headers:{'Content-Type':'application/json','X-LV-Child':state.childId},body:JSON.stringify(data)})
    await post('/unlock',{pin:'5678'});await post('/profile',{name:'Rumi',goal:3,mic:true});await post('/consent',{record:true})
  })
  await page.reload()
  let bytes: Buffer | undefined
  await page.route('**/api/speech/transcribe',async route=>{
    expect(route.request().headers()['x-lv-child']).toBeTruthy()
    const body=route.request().postDataJSON();expect(body.mimeType).toBe('audio/wav')
    bytes=Buffer.from(body.audio,'base64')
    await route.fulfill({json:{status:'recognized',transcript:'water'}})
  })
  const mic=page.getByRole('button',{name:'Microphone',exact:true})
  await mic.click();await expect(mic).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('body')).toHaveAttribute('data-tone','done');await mic.click()
  await expect(page.getByRole('textbox',{name:'Your words'})).toHaveValue('water')
  expect(bytes!.toString('ascii',0,4)).toBe('RIFF');expect(bytes!.readUInt32LE(24)).toBe(16000)
  expect(bytes!.readUInt16LE(22)).toBe(1);expect(bytes!.readUInt16LE(34)).toBe(16)
  await expect(page.locator('body')).toHaveAttribute('data-last-track','ended')
  await expect(page.locator('.match-row')).toHaveCount(0)
  await page.getByRole('textbox',{name:'Your words'}).fill('help me')
  await page.getByRole('button',{name:'Find what I mean'}).click()
  await expect(page.locator('.match-row strong')).toHaveText('Please help me')
  await expect(page.getByRole('button',{name:'Yes, say it'})).toBeVisible()
  await mic.click();await expect(mic).toHaveAttribute('aria-pressed','true')
  await page.getByRole('button',{name:'Use the picture board'}).click()
  await expect(page.locator('body')).toHaveAttribute('data-last-track','ended')
})
