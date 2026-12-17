// One conversation per tab. No raw file, data URL, token or model response ID is persisted.
const key='pip.chat.v1'
const aliases={Pip:'핍',Ping:'핑',Rocco:'로코',Kite:'카이트',Mallow:'말로',Cosmo:'코스모',Lyra:'라이라',Cress:'크레스',Rusty:'러스티',Pixel:'픽셀',Nibble:'니블',Quill:'퀼',Rolo:'롤로',Pearl:'펄',Zip:'집',Eddy:'에디',Tock:'톡'}
export function restore(){
  try{
    const saved=JSON.parse(sessionStorage.getItem(key))
    if(!saved||!Array.isArray(saved.turns))return null
    if(!saved.turns.every(t=>typeof t.message==='string'&&typeof t.answer==='string'&&Array.isArray(t.files)&&Array.isArray(t.sources)))return null
    return saved
  }catch{return null}
}
export function remember(turns,lang,mode){
  try{
    if(!turns.length){sessionStorage.removeItem(key);return true}
    const safe=turns.slice(-60).map(t=>({
      message:t.message,answer:t.answer||'',files:t.files.filter(f=>typeof f==='string'),mode:t.mode,companion:t.companion,
      sources:t.sources.map(({id,title,url})=>({id,title,url})),
      notice:t.notice||'',error:t.error||(!t.answer?'interrupted':'')
    }))
    while(safe.length>1&&JSON.stringify(safe).length>1000000)safe.shift()
    sessionStorage.setItem(key,JSON.stringify({turns:safe,lang,mode}))
    return true
  }catch{try{sessionStorage.removeItem(key)}catch{}return false}
}
export function context(turns,message=''){
  const result=[]
  let remaining=32000
  const prior=turns.filter(t=>t.answer&&!t.error)
  const batch=prior.slice(-8)
  // Keep the last actual reply from an explicitly named character even after a long detour.
  const q=message.toLowerCase()
  const subject=Object.keys(aliases).find(name=>q.includes(name.toLowerCase())||q.includes(aliases[name]))
  const named=subject&&prior.findLast(t=>t.companion===subject)
  if(named&&!batch.includes(named))batch.splice(0,1,named)
  for(const t of batch.reverse()){
    const user=(t.message+(t.files.length?'\nPrevious attachments: '+t.files.join(', '):'')).slice(0,8000)
    if(remaining<user.length+80)break
    const sources=t.sources.map(s=>s.title).join(' · ').slice(0,900)
    const answer=(t.answer.replace(/\[[PRW]\d+\]/g,'')+(sources?'\nSources: '+sources:'')).slice(0,remaining-user.length)
    const speaker=Object.hasOwn(aliases,t.companion)?t.companion:undefined
    result.unshift({role:'user',content:user},{role:'assistant',content:answer,speaker})
    remaining-=user.length+answer.length
  }
  return result
}
