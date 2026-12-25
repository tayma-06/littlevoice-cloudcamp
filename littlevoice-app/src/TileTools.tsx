import {useState} from 'react'
import {Mic, Play, Square, Star, X} from 'lucide-react'
import {useRecorder,encodeClip} from './recorder'
import {tiles,Picture,title} from './words'
import type {State,Lang} from './api'

export function TileMedia({state,lang}:{state:State;lang:Lang}){
  const t=(en:string,bn:string)=>lang==='bn'?bn:en
  const [photo,setPhoto]=useState('')
  const [error,setError]=useState('')
  const enabled=state.consent.record&&state.consent.saveAudio
  const recorder=useRecorder(enabled)
  async function selectPhoto(file?:File){
    setPhoto('')
    setError('')
    if(!file) return
    try{
      if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10_000_000) throw Error()
      const image=await createImageBitmap(file)
      const canvas=document.createElement('canvas')
      const size=Math.min(image.width,image.height)
      canvas.width=canvas.height=240
      canvas.getContext('2d')!.drawImage(image,(image.width-size)/2,(image.height-size)/2,size,size,0,0,240,240)
      image.close()
      const data=canvas.toDataURL('image/jpeg',0.78)
      if(data.length>100000) throw Error()
      setPhoto(data)
    }catch{setError(t('Choose a JPEG, PNG or WebP under 10 MB.','১০ এমবির কম জেপিইজি, পিএনজি বা ওয়েবপি ছবি দিন।'))}
  }
  return <>
    <div className="cg-fields">
      <label>{t('Tile language','ছবির ভাষা')}
        <select name="language"><option value="">{t('Follow the board','বোর্ডের ভাষা')}</option>
          <option value="bn">বাংলা</option><option value="en">English</option>
        </select>
      </label>
      <label>{t('Approved photo (optional)','অনুমোদিত ছবি (ঐচ্ছিক)')}
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>void selectPhoto(e.target.files?.[0])}/>
      </label>
      {photo && <><input type="hidden" name="photo" value={photo}/><Picture icon="star" photo={photo}/></>}
    </div>
    {error && <p role="alert">{error}</p>}
    {enabled && <div className="cg-row">
      {recorder.phase==='idle'?<button type="button" className="secondary" onClick={()=>void recorder.start()}><Mic size={18}/>{t('Record my voice for this tile','এই ছবির জন্য আমার কণ্ঠ রেকর্ড করুন')}</button>:
        <button type="button" className="secondary" onClick={recorder.stop}><Square size={16}/>{recorder.phase==='recording'?t('Recording · Stop','রেকর্ড চলছে · থামুন'):t('Stop','থামুন')}</button>}
      {recorder.clip && <><input type="hidden" name="audio" value={encodeClip(recorder.clip)}/>
        <button type="button" className="secondary" onClick={()=>void recorder.play()}><Play size={16}/>{t('Play clip','শুনুন')}</button>
        <button type="button" className="secondary" onClick={recorder.discard}><X/>{t('Discard','বাদ দিন')}</button></>}
      {recorder.error&&<p role="alert">{t('Microphone unavailable','মাইক্রোফোন পাওয়া যায়নি')}</p>}
    </div>}
  </>
}

export function Favorites({state,lang,toggle}:{state:State;lang:Lang;toggle:(id:string)=>void}){
  const t=(en:string,bn:string)=>lang==='bn'?bn:en
  const [search,setSearch]=useState('')
  return <section className="cg-form cg-item">
    <h3>{t('Board favorites','বোর্ডের পছন্দের শব্দ')}</h3>
    <label>{t('Search words','শব্দ খুঁজুন')}<input type="search" value={search} onChange={e=>setSearch(e.target.value)}/></label>
    <div className="cg-favorites">{tiles(state.words).filter(w=>[w.en,w.bn,...w.title||[]].join(' ').toLowerCase().includes(search.toLowerCase().trim())).map(w=>
      <button key={w.id} aria-pressed={state.favorites.includes(w.id)} onClick={()=>toggle(w.id)}>
        <Picture icon={w.icon} photo={w.photo}/>{title(w,lang)}<Star size={18}/>
      </button>)}
    </div>
  </section>
}
