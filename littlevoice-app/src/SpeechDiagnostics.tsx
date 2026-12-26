import { useEffect, useState } from 'react'
import { browserOnly, request, type Lang } from './api'
export function SpeechDiagnostics({lang}:{lang:Lang}) {
  const [status,setStatus]=useState<{localAi?:{ok:boolean;stt?:{model:string;state:string;device:string;computeType:string};embeddings?:{model:string;state:string}};storage?:{aiModelsDir?:string|null}}>()
  const [error,setError]=useState(false)
  const [refresh,setRefresh]=useState(0)
  useEffect(()=>{if(browserOnly)return;const controller=new AbortController();setError(false);void request<NonNullable<typeof status>>('/ai/status',undefined,undefined,controller.signal).then(setStatus).catch(()=>{if(!controller.signal.aborted)setError(true)});return()=>controller.abort()},[refresh])
  if(browserOnly)return null
  const t=(en:string,bn:string)=>lang==='bn'?bn:en
  const ai=status?.localAi
  return <section className="cg-form"><h2>{t('Local speech service','স্থানীয় স্পিচ সেবা')}</h2>
    <p role="status">{error || ai?.ok===false?t('Service unavailable. Typing and pictures still work.','সেবা পাওয়া যাচ্ছে না। লেখা ও ছবি এখনো কাজ করবে।'):ai?t('Service connected','সেবা সংযুক্ত আছে'):t('Checking service…','সেবা পরীক্ষা করা হচ্ছে…')}</p>
    {ai?.stt && <p>Whisper: {ai.stt.model} · {ai.stt.state} · {ai.stt.device} / {ai.stt.computeType}</p>}
    {ai?.embeddings && <p>{t('Semantic matching','অর্থভিত্তিক মিল')}: {ai.embeddings.model} · {ai.embeddings.state}</p>}
    {status?.storage?.aiModelsDir && <p>{t('Model folder','মডেল ফোল্ডার')}: {status.storage.aiModelsDir}</p>}
    <button type="button" className="secondary" onClick={()=>setRefresh(v=>v+1)}>{t('Refresh service status','সেবার অবস্থা রিফ্রেশ করুন')}</button>
  </section>
}
