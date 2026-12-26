import {ApiError, localRead,localSave,request, type State,type Usage} from './api'
import {buildLearning} from './learning.mjs'

const snapshotKey='lv-active'
const queueKey='lv-outbox'
type Pending={key:string;child:string;version:string;at:number;event:Omit<Usage,'at'>}
const off={record:false,learn:false,saveAudio:false,camera:false,history:false,sync:false,sharing:false}
const guest:State={
  name:'Rumi', childId:'', goal:3,pinSet:true,unlocked:false,mic:false,offline:true,
  words:[],events:[],reviews:[],pending:0,consent:off,consentVersion:'',favorites:[],friend:'puppy',outfit:'',scene:'park',routines:[],content:{off:[],lines:[],guides:[],signs:[]},plan:null,learning:buildLearning(),
  preferences:{age:'',language:'bn',mode:'mixed',topics:'',baseline:'',notes:'',length:5,volume:85,large:false,reduced:false,reminder:''}
}
function pending():Pending[] {
  try{return JSON.parse(localRead(queueKey)||'[]')}catch{return []}
}
function remove(key:string) {
  try{localStorage.removeItem(key)}catch{/* storage disabled */}
}
export function forgetChild(id:string) {
  remove('lv-stories:'+id)
  remove('lv-lang:'+id)
  remove('lv-reminder:'+id)
  localSave(queueKey,JSON.stringify(pending().filter(p=>p.child!==id)))
  remove(snapshotKey)
}
export function cacheBoard(state:State){
  const {childId,preferences,consent,consentVersion}=state
  if(state.offline) return
  if(!consent.history) remove('lv-stories:'+childId)
  // An allowlist keeps PIN data, other profiles, notes, recordings and photos out of browser storage.
  const board:State={...guest, childId,goal:state.goal,friend:state.friend,outfit:state.outfit,scene:state.scene,
    // Shared, approved content only. Videos need the server.
    content:{...state.content,signs:[]},
    preferences:{...guest.preferences,volume:preferences.volume,large:preferences.large,reduced:preferences.reduced,length:preferences.length,language:preferences.language},
    ...(consent.sync && {
      consentVersion,consent:{...off,sync:true,history:true},learning:{...guest.learning,overrides:state.learning.overrides},routines:state.routines,favorites:state.favorites,
      words:state.words.map(({id,en,bn,icon,language})=>({id,en,bn,icon,language,alias:''}))
    })
  }
  remove(snapshotKey)
  localSave(snapshotKey,JSON.stringify(board))
  const queue=pending().filter(p=>p.child!==childId || (consent.sync && p.version===consentVersion))
  localSave(queueKey,JSON.stringify(queue))
}
export function offlineBoard():State{
  try{
    const state:State=JSON.parse(localRead(snapshotKey))
    return {...guest,...state,unlocked:false,offline:true,consent:{...off,history:state.consent.sync,sync:state.consent.sync},
      events:pending().filter(p=>p.child===state.childId && p.version===state.consentVersion).map(({event,at})=>({...event,at}))}
  }catch{return guest}
}

export function enqueue(state:State,item:Usage){
  if(!state.consent.sync || !state.consent.history) return
  const {at,kind,word,detail,tag,result,level}=item
  const event={kind,word,tag,result,level,detail:detail && {...detail,audio:undefined}}
  const items=pending()
  items.push({key:crypto.randomUUID(),child:state.childId,version:state.consentVersion,at,event})
  localSave(queueKey,JSON.stringify(items.slice(-250)))
}

export async function flush(state:State) {
  if(!state.consent.sync || !state.consent.history) return state
  for(const {child,...payload} of pending()){
    if(child!==state.childId || payload.version!==state.consentVersion) continue
    try{
      state=await request<State>('/sync',payload,child)
    }catch(error){
      if(!(error instanceof ApiError) || error.status!==400) break
    }
    localSave(queueKey,JSON.stringify(pending().filter(p=>p.key!==payload.key)))
  }
  return state
}
if(import.meta.env.PROD && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register('/sw.js').catch(()=>{})
}
