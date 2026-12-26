import {useState} from 'react'
import {Plus, ShieldCheck, Users} from 'lucide-react'
import {browserOnly, type Consent, type Lang, type State} from './api'

type Tools={lang: Lang;state:State;busy:boolean;save:(path:string, data:object, message:string)=>Promise<boolean>}

export function Profiles({state,lang,busy,save}:Tools){
  const t=(en:string,bn:string)=>lang==='bn'?bn:en
  return <section className="cg-form">
    <h2><Users size={24}/> {t('Child profiles','শিশুর প্রোফাইল')}</h2>
    <div className="cg-fields">
      <label>{t('Active child','বর্তমান শিশু')}
        <select value={state.childId} disabled={busy} onChange={e=>void save('/child/switch',{id:e.target.value},'')}>
          {state.children?.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <form className="cg-add" onSubmit={e=>{e.preventDefault();void save('/child/create',{name:new FormData(e.currentTarget).get('newName')},'')}}>
        <label>{t('New child','নতুন শিশু')}
          <input name="newName" required maxLength={40} placeholder={t('Choose a nickname','ডাকনাম দিন')}/>
        </label>
        <button className="secondary" disabled={busy}><Plus size={18}/>{t('Add child','শিশু যোগ করুন')}</button>
      </form>
    </div>
  </section>
}

export function Preferences({state,lang,busy,save}:Tools) {
  const t=(en:string,bn:string)=>lang==='bn'?bn:en
  const p=state.preferences
  return <form className="cg-form cg-item" onSubmit={e=>{
    e.preventDefault()
    const data=new FormData(e.currentTarget)
    const preferences={
      age:data.get('age'),language:data.get('language'),mode:data.get('mode'),topics:data.get('topics'),
      notes:data.get('notes'),baseline:data.get('baseline'),reminder:data.get('reminder'),
      length:Number(data.get('length')),volume:Number(data.get('volume')),reduced:data.has('reduced'),large:data.has('large')
    }
    void save('/profile',{name:data.get('name'),goal:Number(data.get('goal')),mic:data.has('mic'),preferences},t('Settings saved.','সেটিংস সংরক্ষিত হয়েছে।'))
  }}>
    <h2>{t('Practice settings','অনুশীলনের সেটিংস')}</h2>
    <div className="cg-fields">
      <label>{t('Nickname','ডাকনাম')}<input name="name" required defaultValue={state.name} maxLength={40}/></label>
      <label>{t('Age group','বয়সের সীমা')}
        <select name="age" defaultValue={p.age}>
          <option value="">{t('Prefer not to say','জানাতে চাই না')}</option>
          {['2-3','4-5','6-8'].map(a=><option value={a} key={a}>{a}</option>)}
          <option value="other">{t('Another age','অন্য বয়স')}</option>
        </select>
      </label>
      <label>{t('Home language','বাড়ির ভাষা')}
        <select name="language" defaultValue={p.language}>
          <option value="bn">বাংলা</option><option value="en">English</option>
          <option value="mixed">{t('Both languages','দুই ভাষা')}</option>
        </select>
      </label>
      <label>{t('Communication preference','যোগাযোগের পছন্দ')}
        <select name="mode" defaultValue={p.mode}>
          <option value="mixed">{t('Any method','যেকোনো উপায়')}</option>
          <option value="pictures">{t('Pictures and touch','ছবি ও স্পর্শ')}</option>
          <option value="voice">{t('Speech','কথা')}</option>
          <option value="gesture">{t('Gestures or signs','ইশারা বা সংকেত')}</option>
        </select>
      </label>
    </div>
    <div className="cg-fields">
      <label>{t('Favorite topics','পছন্দের বিষয়')}<input name="topics" maxLength={150} placeholder={t('Animals, food, toys…','প্রাণী, খাবার, খেলনা…')} defaultValue={p.topics}/></label>
      <label>{t('What can they do today?','এখন কী কী করতে পারে?')}<input name="baseline" maxLength={300} placeholder={t('Optional observation','ঐচ্ছিক পর্যবেক্ষণ')} defaultValue={p.baseline}/></label>
      <label>{t('Goals or access needs','লক্ষ্য বা বিশেষ প্রয়োজন')}<input name="notes" maxLength={300} defaultValue={p.notes}/></label>
    </div>
    <div className="cg-fields">
      <label>{t('Daily star goal','প্রতিদিনের তারার লক্ষ্য')}
        <select name="goal" defaultValue={state.goal}>{Array.from({length:10},(_,i)=><option key={i} value={i+1}>{(i+1).toLocaleString(lang)}</option>)}</select>
      </label>
      <label>{t('Rounds per game','প্রতি খেলায় রাউন্ড')}
        <select name="length" defaultValue={p.length}>{[1,2,3,4,5].map(i=><option key={i} value={i}>{i.toLocaleString(lang)}</option>)}</select>
      </label>
      <label>{t('Reminder on Home','হোমে মনে করিয়ে দিন')}<input type="time" name="reminder" defaultValue={p.reminder}/></label>
      <label>{t('Volume','শব্দের মাত্রা')}<input type="range" name="volume" min={0} max={100} defaultValue={p.volume}/></label>
    </div>
    <div className="cg-fields">
      <label className="cg-mic"><input type="checkbox" name="mic" defaultChecked={state.mic}/>{t('Enable microphone input','মাইক্রোফোন চালু করুন')}</label>
      <label className="cg-mic"><input type="checkbox" name="reduced" defaultChecked={p.reduced}/>{t('Reduce motion','নড়াচড়া কমান')}</label>
      <label className="cg-mic"><input type="checkbox" name="large" defaultChecked={p.large}/>{t('Large picture buttons','বড় ছবির বোতাম')}</label>
    </div>
    <button disabled={busy} className="primary">{t('Save settings','সেটিংস সংরক্ষণ করুন')}</button>
  </form>
}

export function Report({lang,busy,save}:Tools) {
  const t=(en:string,bn:string)=>lang==='bn'?bn:en
  return <form className="cg-form cg-item" onSubmit={async e=>{
    e.preventDefault()
    const form=e.currentTarget
    if(await save('/report',Object.fromEntries(new FormData(form)),t('Report sent to the administrator.','প্রশাসককে জানানো হয়েছে।'))) form.reset()
  }}>
    <h2>{t('Report a content problem','কোনো ভুল জানান')}</h2>
    <p>{t('The administrator sees this message without your name. Leave out details about the child.','প্রশাসক আপনার নাম ছাড়া বার্তাটি দেখবেন। শিশুর কোনো তথ্য লিখবেন না।')}</p>
    <div className="cg-fields">
      <label>{t('About','বিষয়')}<select name="about">
        <option value="translation">{t('Wording or translation','লেখা বা অনুবাদ')}</option>
        <option value="activity">{t('Activity','কাজ বা খেলা')}</option>
        <option value="picture">{t('Picture','ছবি')}</option>
        <option value="audio">{t('Audio','অডিও')}</option>
        <option value="other">{t('Something else','অন্য কিছু')}</option>
      </select></label>
      <label>{t('What should change?','কী বদলানো দরকার?')}<input name="text" required maxLength={300} pattern=".*\S.*"/></label>
    </div>
    <button className="secondary" disabled={busy}>{t('Send report','জানান')}</button>
    <a className="link-btn" href="#admin">{t('Administrator area','প্রশাসকের পাতা')}</a>
  </form>
}

export function Permissions({state,lang,busy,save}:Tools) {
  const t=(en:string,bn:string)=>lang==='bn'?bn:en
  const [draft,setDraft]=useState(state.consent)
  const [confirm,setConfirm]=useState(false)
  const labels:Partial<Record<keyof Consent,[string,string]>>={
    assistant:[t('Caregiver assistant','অভিভাবকের সহকারী'),t('Let the assistant search documents you add and this child’s goal, notes, reviews and practice counts. They stay on this computer. Turning this off deletes the documents.','আপনার যোগ করা নথি এবং শিশুর লক্ষ্য, মন্তব্য, পর্যালোচনা ও অনুশীলনের হিসাব সহকারীকে খুঁজতে দিন। এগুলো এই কম্পিউটারেই থাকে। বন্ধ করলে নথি মুছে যাবে।')],
    text:[t('External text processing','বাইরের সেবায় লেখা প্রক্রিয়াকরণ'),t('Allow a configured external model to process text and approved vocabulary. Local speech and embeddings do not need this.','নির্ধারিত বাইরের মডেলে লেখা ও অনুমোদিত শব্দ পাঠানোর অনুমতি। স্থানীয় কথার স্বীকৃতি ও শব্দ মেলাতে এটি লাগে না।')],
    history:[t('Practice history','অনুশীলনের ইতিহাস'),t('Keep up to 90 days of activities, responses and cues. Save story choices on this browser.','৯০ দিন পর্যন্ত কাজ, উত্তর ও ইশারা রাখুন। এই ব্রাউজারে পছন্দের গল্প রাখুন।')],
    record:[t('Microphone','মাইক্রোফোন'),t('Allow voluntary, short recordings for practice and matching. Stop if the child declines. Dictation only runs on supported devices locally.','শিশুর সম্মতিতে ছোট রেকর্ডিং ও অনুশীলন। শিশু না চাইলে থামুন। সমর্থিত ডিভাইসেই কণ্ঠ থেকে লেখা হবে।')],
    learn:[t('Personal speech dictionary','ব্যক্তিগত কথার অভিধান'),t('Keep confirmed sound patterns on this server until removed. No shared training.','নিশ্চিত করা শব্দের বৈশিষ্ট্য মুছে ফেলা পর্যন্ত এই সার্ভারে থাকবে। অন্যদের জন্য ব্যবহার হবে না।')],
    saveAudio:[t('Save selected recordings','বাছাই করা রেকর্ডিং রাখুন'),t('Only save clips you choose. Dictionary and tile clips stay until removed. Practice clips expire with their activity.','শুধু বাছাই করা অডিও রাখুন। অভিধান ও বোর্ডের অডিও মুছে ফেলা পর্যন্ত থাকবে। কাজের সঙ্গে অনুশীলনের অডিও মুছে যাবে।')],
    camera:[t('Camera activities','ক্যামেরার কাজ'),t('Allow the object game and practice mirror. Pictures are processed on this device and never saved or sent. People are not identified.','জিনিস খোঁজার খেলা ও অনুশীলনের আয়না চালু করুন। ছবি শুধু এই ডিভাইসে দেখা হয়। কোনো ছবি রাখা বা পাঠানো হয় না এবং মানুষ শনাক্ত করা হয় না।')],
    sync:[t('Offline board and sync','অফলাইন বোর্ড ও সিঙ্ক'),t('Keep custom text and routines in this browser and sync queued activity when reconnected. Photos and recordings stay out of the offline copy.','নিজস্ব লেখা ও রুটিন ব্রাউজারে রাখুন। সংযোগ ফিরলে কাজ সিঙ্ক করুন। ছবি ও অডিও অফলাইনে রাখা হবে না।')],
    sharing:[t('Care team invitations','সহায়তাকারীদের আমন্ত্রণ'),t('Enable invitations. Each person needs a code. Choose their records and recording access separately in Care plan.','আমন্ত্রণ চালু করুন। প্রত্যেকের আলাদা কোড লাগবে। পরিকল্পনা থেকে তথ্য ও অডিও আলাদাভাবে বেছে দিন।')]
  }
  const serverOnly=['assistant','text','learn','saveAudio','sync','sharing']
  const keys=(Object.keys(labels) as (keyof Consent)[]).filter(key=>!browserOnly||!serverOnly.includes(key))
  const withdrawals=keys.filter(k=>state.consent[k]&&!draft[k])
  return <form className="cg-form cg-item" onSubmit={async e=>{
    e.preventDefault()
    if(withdrawals.length&&!confirm){setConfirm(true);return}
    if(await save('/consent',draft,t('Permissions saved.','অনুমতি সংরক্ষিত হয়েছে।'))) setConfirm(false)
  }}>
    <h2><ShieldCheck size={24}/> {t('Permissions and privacy','অনুমতি ও গোপনীয়তা')}</h2>
    <p>{t('All permissions are optional. Turn a permission off to erase the associated saved data or revoke access.','সব অনুমতি ঐচ্ছিক। অনুমতি বন্ধ করলে সংশ্লিষ্ট তথ্য মুছে যাবে বা প্রবেশাধিকার বাতিল হবে।')}</p>
    <div className="permission-list">{keys.map(key=><label className="cg-mic" key={key}>
      <input name={key} type="checkbox" checked={Boolean(draft[key])} disabled={(!draft.record&&(key==='learn'||key==='saveAudio'))||(!draft.history&&key==='sync')} onChange={e=>{
        const next={...draft,[key]:e.target.checked}
        if(!next.record) {next.learn=false;next.saveAudio=false}
        if(!next.history) next.sync=false
        setConfirm(false)
        setDraft(next)
      }}/>
      <span>{labels[key]![0]}<small>{labels[key]![1]}</small></span>
    </label>)}</div>
    {confirm && <p className="cg-error" role="alert">{t('Permanently remove data or access for','তথ্য বা প্রবেশাধিকার স্থায়ীভাবে মুছুন')} {withdrawals.map(k=>labels[k]![0]).join(', ')}?</p>}
    <button className="primary" disabled={busy}>{confirm?t('Confirm removal','মুছে ফেলুন'):t('Save permissions','অনুমতি সংরক্ষণ করুন')}</button>
    <details><summary>{t('Permission history','অনুমতির ইতিহাস')}</summary>
      {!state.consentHistory?.length && <p>{t('No permissions saved yet.','এখনও কোনো অনুমতি দেওয়া হয়নি।')}</p>}
      {state.consentHistory?.map(({at,consent},i)=><p key={i}>{new Date(at).toLocaleString(lang)} · {keys.filter(k=>consent[k]).map(k=>labels[k]![0]).join(', ')||t('All off','সব বন্ধ')}</p>)}
    </details>
  </form>
}
