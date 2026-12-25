import {test,expect} from '@playwright/test'

test('Bangla AAC plays a cached phrase after an offline reload and syncs once with consent',async({page,context})=>{
  await page.setViewportSize({width:390,height:844})
  await page.addInitScript(()=>{
    Object.defineProperty(window,'speechSynthesis',{value:undefined})
    const play=HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play=async function(){
      await play.call(this)
      document.body.dataset.heard=this.src
    }
  })
  const {consent}=await (await page.request.get('/api/state')).json()
  const post=async(path:string,data:object)=>expect((await page.request.post('/api'+path,{data})).ok()).toBe(true)
  await post('/unlock',{pin:'8372'})
  await post('/consent',{...consent,history:true,sync:true})
  await post('/word',{en:'Bus ride',bn:'বাসে যাব',icon:'sun'})
  await post('/routines',{routines:[{id:'trip',name:'ভ্রমণ',steps:['জুতা পরি','বাসে উঠি']}]})
  await post('/lock',{})
  await page.goto('/#words')
  await expect(page.locator('html')).toHaveAttribute('lang','bn')
  await expect(page.getByText('বাসে যাব',{exact:true})).toBeVisible()
  await page.evaluate(async()=>{await navigator.serviceWorker.ready})
  await context.setOffline(true)
  try{
    await page.reload()
    await expect(page.locator('.offline')).toBeVisible()
    await expect(page.getByText('বাসে যাব',{exact:true})).toBeVisible()
    const word=(name:string)=>page.locator('.all-words').getByRole('button',{name,exact:true})
    for(const name of ['আমি','পানি','চাই'])await word(name).click()
    await page.locator('.sentence .primary').click()
    await expect(page.locator('.line-tiles')).toHaveText('আমি পানি চাই।')
    await expect(page.locator('body')).toHaveAttribute('data-heard',/bn-practice-3\.mp3/)
    await page.getByRole('link',{name:'রুটিন'}).click()
    await expect(page.getByText('ভ্রমণ',{exact:true})).toBeVisible()
    await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('lv-outbox')||'[]').length)).toBe(1)
    expect(await page.evaluate(async()=> (await caches.keys()).length)).toBeGreaterThan(0)
  } finally {
    await context.setOffline(false)
  }
  await expect(page.locator('.offline')).toHaveCount(0)
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem('lv-outbox'))).toBe('[]')
  await page.reload()
  await expect(page.locator('main')).toBeVisible()
  const state=await (await page.request.get('/api/state')).json()
  expect(state.events).toHaveLength(1)
  expect(state.events[0].word).toEqual(['me','water','want'])
})

test('without permission participation stays in memory and the browser copy contains no private fields',async({page})=>{
  await page.goto('/#words')
  await page.locator('.all-words .word').first().click()
  await page.locator('.sentence .primary').click()
  await page.locator('.stars-link').click()
  await expect(page.locator('.reward h3')).toContainText('১ / ৩')
  const state=await (await page.request.get('/api/state')).json()
  expect(state.events).toHaveLength(0)
  const cached=await page.evaluate(()=>JSON.parse(localStorage.getItem('lv-active')!))
  expect(cached.unlocked).toBe(false)
  expect(cached.consentHistory).toBeUndefined()
  expect(cached.words).toEqual([])
  expect(cached.events).toEqual([])
  expect(await page.evaluate(async()=>!!(await caches.match('/api/state')))).toBe(false)
})
