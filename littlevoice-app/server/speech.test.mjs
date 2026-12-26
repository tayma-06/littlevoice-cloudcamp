import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test } from 'node:test'
import { semanticRanks } from './retrieval.mjs'
import { interpretation } from '../src/interpret.mjs'
import { transcribe } from './speech.mjs'
import { createApp } from './index.mjs'

async function fixture(t, options = {}) {
  let time = Date.now()
  const app = createApp({ databasePath: ':memory:', now: () => time, ...options })
  app.listen(0, '127.0.0.1')
  await once(app, 'listening')
  t.after(() => new Promise((resolve) => app.close(resolve)))
  const origin = `http://127.0.0.1:${app.address().port}`

  function client(cookies = {}) {
    const jar = { ...cookies }
    let child = ''
    async function request(path, data, expected = 200, headers = {}) {
      const cookie = Object.entries(jar)
        .map(([key, value]) => key + '=' + value)
        .join('; ')
      const res = await fetch(origin + '/api' + path, {
        method: data === undefined ? 'GET' : 'POST',
        headers: { 'Content-Type': 'application/json', cookie, origin, ...(child && { 'X-LV-Child': child }), ...headers },
        body: JSON.stringify(data),
      })
      assert.equal(res.status, expected, path + ' returned HTTP ' + res.status)
      for (const value of res.headers.getSetCookie()) {
        const [name, token] = value.split(';')[0].split('=')
        if (token) jar[name] = token
        else delete jar[name]
      }
      const result = await res.json(); if(result.childId) child=result.childId; return result
    }
    return Object.assign(request, { jar })
  }
  return { client }
}

const pin = { pin: '0851' }
const wav = Buffer.alloc(32044)
wav.write('RIFF'); wav.writeUInt32LE(wav.length-8,4); wav.write('WAVEfmt ',8); wav.writeUInt32LE(16,16)
wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22); wav.writeUInt32LE(16000,24); wav.writeUInt32LE(32000,28)
wav.writeUInt16LE(2,32); wav.writeUInt16LE(16,34); wav.write('data',36); wav.writeUInt32LE(wav.length-44,40)
const audio=wav.toString('base64')
const payload={audio,mimeType:'audio/wav',language:'en'}
async function permitted(a) {
  await a('/state'); await a('/unlock',pin)
  await a('/profile',{name:'Rumi',goal:3,mic:true})
  await a('/consent',{record:true})
}
function local(t) {
  const prev=process.env.STT_PROVIDER; process.env.STT_PROVIDER='faster-whisper'
  t.after(()=>{if(prev===undefined)delete process.env.STT_PROVIDER;else process.env.STT_PROVIDER=prev})
}


test('explicit local STT requires both permissions and active child, but no caregiver unlock or cloud consent', async t => {
  local(t); let count=0
  const {client}=await fixture(t,{transcriber:async()=>{count++;return {status:'recognized',transcript:'water'}}})
  const a=client(); await a('/state'); await a('/speech/status',undefined,403)
  await a('/speech/transcribe',payload,403)
  await a('/unlock',pin); await a('/profile',{name:'Rumi',goal:3,mic:true})
  await a('/speech/transcribe',payload,403)
  await a('/consent',{record:true}); await a('/lock',{})
  assert.equal((await a('/speech/transcribe',payload)).transcript,'water')
  await a('/speech/transcribe',payload,409,{'X-LV-Child':'wrong'})
  await a('/speech/transcribe',payload,409,{'X-LV-Child':''})
  await a('/speech/list',{},403)
  assert.equal(count,1)
})
test('STT validates malformed and oversized audio before inference',async t=>{
  local(t); const {client}=await fixture(t);const a=client();await permitted(a)
  await a('/speech/transcribe',{...payload,audio:'invalid'},400)
  assert.equal((await a('/speech/transcribe',{...payload,audio:Buffer.alloc(60).toString('base64')})).status,'invalid_audio')
  await a('/speech/transcribe',{...payload,audio:'A'.repeat(1300000)},413)
  assert.equal((await transcribe(payload,{env:{STT_PROVIDER:'faster-whisper'},fetchImpl:async()=>{throw Error('offline')}})).status,'error')
})
for(const change of ['record','mic','child']) test('discard STT after in-flight '+change+' change',async t=>{
  local(t);let finish,started;const waiting=new Promise(r=>started=r)
  const {client}=await fixture(t,{transcriber:()=>{started();return new Promise(r=>finish=r)}})
  const a=client();await permitted(a)
  const pending=a('/speech/transcribe',payload,change==='child'?409:403)
  await waiting
  if(change==='child') await a('/child/create',{name:'Other'})
  else if(change==='record')await a('/consent',{record:false})
  else await a('/profile',{name:'Rumi',goal:3,mic:false})
  finish({status:'recognized',transcript:'discard this'});await pending
})
test('consent patches preserve existing seven fields and default external permission off',async t=>{
  const {client}=await fixture(t); const a=client();await permitted(a)
  await a('/consent',{history:true});const state=await a('/consent',{text:true})
  assert.equal(state.consent.record,true);assert.equal(state.consent.history,true)
  const old={record:true,learn:false,saveAudio:false,camera:false,sharing:false,history:true,sync:false}
  assert.equal((await a('/consent',old)).consent.text,true)
  assert.equal((await a('/consent',{text:false})).consent.text,false)
})
test('semantic-only approved candidates survive interpretation and forged IDs are discarded',async t=>{
  const {client}=await fixture(t,{ai:{semanticRanks:async()=>({status:'ok',ids:['water','forged']})}})
  const a=client();await a('/state')
  const result=await a('/interpret',{text:'quench my thirst',language:'en',context:'none'})
  assert.deepEqual(result.candidates.map(w=>w.id),['water']);assert.equal(result.requires_confirmation,true)
  assert.deepEqual(interpretation('x',[{id:'water',en:'water'}],'en','none',['forged'],['water','forged']).candidates.map(w=>w.id),['water'])
})
test('semantic inference rejects child switches and deleted vocabulary',async t=>{
  let finish,started;const waiting=new Promise(r=>started=r)
  const {client}=await fixture(t,{ai:{semanticRanks:()=>{started();return new Promise(r=>finish=r)}}})
  const a=client();await permitted(a)
  const pending=a('/interpret',{text:'something',language:'en',context:'none'},409)
  await waiting;await a('/child/create',{name:'Other'});finish({status:'ok',ids:['water']});await pending
})
test('embedding batches retain associations beyond 256 and reject malformed vectors',async()=>{
  const words=Array.from({length:600},(_,i)=>({id:'w'+i,en:'word '+i}));const sizes=[]
  const env={EMBEDDING_PROVIDER:'sentence-transformers'}
  const result=await semanticRanks('query',words,'none',{env,embed:async texts=>{sizes.push(texts.length);return {vectors:texts.map(t=>t==='query'||t.includes('word 599 |')?[1,0]:[0,1])}}})
  assert.deepEqual(sizes,[256,256,89]);assert.deepEqual(result.ids,['w599'])
  for(const vectors of [[],[[1,0]],[[1,0],[1]],[[1,0],[NaN,1]]]) {
    assert.equal((await semanticRanks('query',words.slice(0,1),'none',{env,embed:async()=>({vectors})})).status,'error')
  }
})
test('model-assisted interpretation needs text consent and only reorders approved candidates', async (t) => {
  const calls = []
  const { client } = await fixture(t, {
    ranker: async (data, options) => {
      calls.push({ text: data.text, allowCloud: options.allowCloud })
      if (!options.allowCloud) return { ids: [], model: false }
      const ids = data.candidates.map((item) => item.id)
      return { ids: [...ids].reverse(), model: true }
    },
  })
  const a = client()
  await a('/state')
  const local = await a('/interpret', { text: 'ভাত', language: 'bn', context: 'kitchen' })
  assert.equal(local.status, 'needs_confirmation')
  assert.equal(local.model, false)
  assert.equal(local.fallback, 'disabled')
  assert.deepEqual(local.candidates.map((item) => item.id), ['food', 'rice'])
  assert.deepEqual(calls, [{ text: 'ভাত', allowCloud: false }])
  await a('/unlock', pin)
  await a('/consent', { text: true, speech: false })
  const ranked = await a('/interpret', { text: 'ভাত', language: 'bn', context: 'kitchen' })
  assert.equal(ranked.model, true)
  assert.deepEqual(ranked.candidates.map((item) => item.id), ['rice', 'food'])
  assert.deepEqual(ranked.candidates.map((item) => item.id), ['rice', 'food'])
  assert.deepEqual(calls.at(-1), { text: 'ভাত', allowCloud: true })
  const clarify = await a('/interpret', { text: 'xyzzy', language: 'en', context: 'none' })
  assert.equal(clarify.status, 'needs_clarification')
  assert.equal(clarify.requires_clarification, true)
  assert.deepEqual(clarify.candidates, [])
})

test('a rejected review never becomes approved vocabulary', async (t) => {
  const { client } = await fixture(t)
  const a = client()
  await a('/state')
  await a('/unlock', pin)
  await a('/review', { attempt: 'gimme cookie', en: 'I want a cookie', bn: '' })
  const pending = await a('/state')
  assert.equal(pending.pending, 1)
  assert.equal(pending.reviews.length, 1)
  assert.equal(pending.words.some((item) => item.en === 'I want a cookie'), false)
  const resolved = await a('/review/resolve', { id: pending.reviews[0].id, approve: false })
  assert.equal(resolved.pending, 0)
  assert.equal(resolved.words.some((item) => item.en === 'I want a cookie'), false)
  const matched = await a('/interpret', { text: 'gimme cookie', language: 'en', context: 'none' })
  assert.equal(matched.status, 'needs_clarification')
})
