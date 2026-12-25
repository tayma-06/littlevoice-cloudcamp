import type { Lang } from './api'
import { prompts } from './prompts.mjs'
import { decodeClip } from './clip'

export type SpeechEngine = {
  lang: string
  processLocally: boolean
  start(): void
  stop(): void
  abort(): void
  onresult: (e: { results: { 0: { 0: { transcript: string } } } }) => void
  onerror: () => void
  onend: () => void
}
type EngineClass = new () => SpeechEngine
const browser = window as Window & { SpeechRecognition?: EngineClass; webkitSpeechRecognition?: EngineClass }
const engine = browser.SpeechRecognition || browser.webkitSpeechRecognition
export const Recognition = engine && 'processLocally' in engine.prototype ? engine : undefined

export const speechLocale = (lang: Lang) => (lang === 'bn' ? 'bn-BD' : 'en-US')
let volume = 0.85
let generation = 0
let player: HTMLAudioElement | null = null
let playback: AudioContext | null = null

export function setVolume(percent:number) {volume = percent / 100}
export function outputVolume(){return volume}
export function stopSpeech() {
  generation++
  window.speechSynthesis?.cancel()
  player?.pause()
  player=null
  if(playback) void playback.close()
  playback=null
}
document.addEventListener('visibilitychange',()=>{if(document.hidden) stopSpeech()})

type Phrase = {text:string; audio?:string}
const pack = new Map(Object.entries(prompts).map(([text,path])=>[text.normalize('NFC'),path]))

// Restrict speech to installed local voices, the packaged clips or approved tile audio.
export function readAloud(text:string,lang:Lang,failed:()=>void,parts?:Phrase[]) {
  stopSpeech()
  if(!volume) return
  const id=generation
  const safety=()=>{if(generation===id) failed()}
  const browser=window.speechSynthesis
  const deviceVoices=browser?.getVoices().filter(v=>v.localService)??[]
  const voiceFor=(s:string)=>{
    const language=/[\u0980-\u09ff]/.test(s)?'bn':/[a-z]/i.test(s)?'en':lang
    return deviceVoices.find(v=>v.lang===speechLocale(language)) || deviceVoices.find(v=>v.lang.toLowerCase().startsWith(language))
  }
  const mixed = /[\u0980-\u09ff]/.test(text)&&/[a-z]/i.test(text)
  const lines=parts?.length && (mixed || parts.some(p=>p.audio) || (!pack.has(text.normalize('NFC')) && !voiceFor(text)))?parts:[{text}]
  function play(index:number) {
    if(id!==generation || !lines[index]) return
    const {text:line,audio}=lines[index]
    const next=()=>play(index+1)
    if(audio) {
      try{
        const ctx=new AudioContext()
        playback=ctx
        const samples=decodeClip(audio)
        const buffer=ctx.createBuffer(1,samples.length,16000)
        buffer.getChannelData(0).set(samples)
        const src=ctx.createBufferSource()
        src.buffer=buffer
        const gain=ctx.createGain()
        gain.gain.value=volume
        src.connect(gain).connect(ctx.destination)
        src.onended=()=>{
          if(playback===ctx) {playback=null;void ctx.close()}
          next()
        }
        src.start()
      }catch{safety()}
      return
    }
    function packaged() {
      if(id!==generation) return
      const path=pack.get(line.normalize('NFC'))
      if(!path) return safety()
      const clip=new Audio('/voice/'+path)
      player=clip
      clip.volume=volume
      clip.onended=next
      void clip.play().catch(safety)
    }
    const voice=voiceFor(line)
    if(!voice || !window.SpeechSynthesisUtterance) return packaged()
    const sentence=new SpeechSynthesisUtterance(line)
    sentence.voice=voice
    sentence.lang=voice.lang
    sentence.volume=volume
    sentence.rate=0.9
    sentence.onerror=(e)=>{if(!['interrupted','canceled'].includes(e.error)) packaged()}
    sentence.onend=next
    try{browser.speak(sentence)}catch{packaged()}
  }
  play(0)
}
