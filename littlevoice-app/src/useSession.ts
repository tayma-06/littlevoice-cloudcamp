import {useCallback,useEffect,useRef,useState} from 'react'
import {ApiError, browserOnly, currentChild,localRead,localSave,request,setChild,type Lang, type Post,type State,type Usage} from './api'
import {cacheBoard,enqueue,flush,forgetChild,offlineBoard} from './offline'
import {setVolume,stopSpeech} from './speech'
import {setCorrections} from './ActivityUI'
import {buildLearning} from './learning.mjs'

function preferred(state?:State): Lang {
  const stored=(state && localRead('lv-lang:'+state.childId)) || localRead('lv-lang')
  return stored==='en' || stored==='bn' ? stored : state?.preferences.language==='en'?'en':'bn'
}
// The server builds this from saved history. Without it, use only what happened in this session.
function personalized(s:State):State {
  if(s.consent.history && !s.offline) return s
  return {...s,learning:buildLearning({events:s.events,words:s.words,overrides:s.learning.overrides})}
}
export function useSession() {
  const [state,setState]=useState<State>()
  const current=useRef<State>(undefined)
  const [lang,setLang]=useState<Lang>(preferred)
  const queue=useRef(Promise.resolve<unknown>(null))
  const temporary=useRef<Usage[]>([])
  const apply=useCallback((s:State,path:string)=>{
    const old=current.current
    const changed=old?.childId!==s.childId
    if(path==='/reset'){
      old?.children?.forEach(child=>forgetChild(child.id))
      localSave('lv-stories','[]')
    }
    if(path==='/child/delete' && old) forgetChild(old.childId)
    if(changed || path==='/consent') temporary.current=[]
    if(changed) {
      setChild(s.childId)
      setLang(preferred(s))
      stopSpeech()
    }
    if(path==='/profile' && s.preferences.language!=='mixed' && s.preferences.language!==old?.preferences.language){
      localSave('lv-lang:'+s.childId,s.preferences.language)
      setLang(s.preferences.language)
    }
    setVolume(s.preferences.volume)
    setCorrections(s.content.lines)
    document.documentElement.classList.toggle('reduced',s.preferences.reduced)
    document.documentElement.classList.toggle('large-pictures',s.preferences.large)
    cacheBoard(s)
    if(!s.consent.history) s={...s,events:temporary.current}
    s=personalized(s)
    current.current=s
    setState(s)
    return s
  },[])
  const post=useCallback<Post>((path,data={})=>{
    const child=currentChild()
    const next=queue.current.then(async()=>{
      const old=current.current
      if(path==='/event' && old && (!old.consent.history || old.offline)){
        const usage={...data,at:Date.now()} as Usage
        if(old.offline) enqueue(old,usage)
        const events=[...old.events,usage].slice(-2000)
        if(!old.consent.history) temporary.current=events
        const updated=personalized({...old,events})
        current.current=updated
        setState(updated)
        return updated
      }
      try{
        let fresh:State
        if(path==='/state'){
          fresh=await request<State>('/state')
          if(fresh.unlocked) fresh=await request<State>('/lock',{},fresh.childId)
          fresh=await flush(fresh)
        }else {
          fresh=await request<State>(path,data,child)
        }
        return apply(fresh,path)
      }catch(error) {
        if(error instanceof ApiError){
          if(error.status===409 && error.message.includes('active child')) location.reload()
          if(path!=='/state' && path!=='/lock') throw error
        }
        if(!['/state','/lock','/event'].includes(path)) throw error
        const board=offlineBoard()
        if(path==='/event') {
          const event={...data,at:Date.now()} as Usage
          if(event.detail?.audio) throw error
          enqueue(board,event)
          if(board.consent.history) board.events=[...board.events,event]
          else temporary.current=[...temporary.current,event]
        }
        return apply(board,path)
      }
    })
    queue.current=next.catch(()=>{})
    return next
  },[apply])
  useEffect(()=>{
    const resume=()=>{if(!current.current?.unlocked) void post('/state')}
    const wentOffline=()=>{
      if(browserOnly) return
      if(current.current?.unlocked) void post('/lock')
      else apply(offlineBoard(),'/offline')
    }
    const switched=(e:StorageEvent)=>{
      if(e.key==='lv-active' && e.newValue && JSON.parse(e.newValue).childId!==currentChild()) location.reload()
    }
    resume()
    window.addEventListener('storage',switched)
    window.addEventListener('online',resume)
    window.addEventListener('focus',resume)
    window.addEventListener('offline',wentOffline)
    return ()=>{
      window.removeEventListener('storage',switched)
      window.removeEventListener('online',resume)
      window.removeEventListener('focus',resume)
      window.removeEventListener('offline',wentOffline)
    }
  },[post,apply])
  function choose(language:Lang) {
    stopSpeech()
    localSave('lv-lang:'+currentChild(),language)
    setLang(language)
  }
  return {state,post,lang,choose}
}
