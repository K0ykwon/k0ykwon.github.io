import voices from './cast-labels.js'
const names=Object.keys(voices)
const key='pip.companion.v1'
function random(except){
  const choices=names.filter(name=>name!==except)
  return choices[Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/4294967296*choices.length)]
}
function initial(){
  try{
    const name=sessionStorage.getItem(key)
    if(names.includes(name))return name
  }catch{}
  return random()
}
export let companion=initial()
export const validName=name=>names.includes(name)?name:'Pip'
export const portrait=name=>'/avatars/'+validName(name)+'.svg'
const by=id=>document.getElementById(id)
const txt=(en,ko)=>document.documentElement.lang==='ko'?ko:en
const dialog=by('cast-dialog'),list=by('cast-list')
export function choose(name){
  companion=names.includes(name)?name:random(companion)
  try{sessionStorage.setItem(key,companion)}catch{}
  updateCast()
  if(dialog.open)dialog.close()
  document.dispatchEvent(new Event('companion-change'))
}
function openPicker(){
  dialog.showModal()
  list.querySelector('[aria-pressed=true]').focus({preventScroll:true})
  list.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest'})
}
export function updateCast(){
  const label=txt('Choose a character','캐릭터 선택')
  by('cast-title').textContent=label
  by('close-cast').setAttribute('aria-label',txt('Close','닫기'))
  for(const el of [by('pick-home'),by('pick-chat')]){
    el.title=label+' · '+companion
    el.setAttribute('aria-label',el.title)
    el.querySelector('img').src=portrait(companion)
    el.onclick=openPicker
  }
  by('current-name').textContent=companion
  list.replaceChildren()
  for(const name of [...names,'']){
    const el=document.createElement('button')
    el.type='button'
    const img=document.createElement('img')
    if(name){
      img.alt='';img.src=portrait(name);el.append(img)
      el.setAttribute('aria-pressed',String(name===companion))
    }else el.append(by('shuffle-svg').content.cloneNode(true))
    const detail=document.createElement('span')
    const title=document.createElement('b')
    title.textContent=name||txt('Random','랜덤')
    const subtitle=document.createElement('small')
    subtitle.textContent=name?txt(...voices[name]):txt('Surprise me','무작위로 선택')
    detail.append(title,subtitle);el.append(detail)
    el.onclick=()=>choose(name)
    list.append(el)
  }
}
by('close-cast').onclick=()=>dialog.close()
dialog.addEventListener('click',e=>{
  const r=dialog.getBoundingClientRect()
  if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
})
try{sessionStorage.setItem(key,companion)}catch{}
