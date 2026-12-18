import voices from './cast-labels.js'
const names=Object.keys(voices)
const options=[...names,'random']
// Store the selection per tab. A drawn name stays fixed until the next chat.
const key='pip.companion.v2'
function draw(choices){
  return choices[Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/4294967296*choices.length)]
}
function random(...except){
  return draw(names.filter(name=>!except.includes(name)))
}

// A page visit previews a local speaker without changing the open conversation.
export function pagePicker(){
  const previous=new Map()
  let current
  return (path,section,cast)=>{
    if(!cast.length){current=null;return null}
    if(current!==path){
      const storageKey=key+'.page.'+section
      let last=previous.get(section)
      try{last=sessionStorage.getItem(storageKey) || last}catch{}
      const choices=cast.filter(name=>name!==last)
      previous.set(section,draw(choices.length?choices:cast))
      try{sessionStorage.setItem(storageKey,previous.get(section))}catch{}
      current=path
    }
    return previous.get(section)
  }
}
function saveSelection(name){
  try{sessionStorage.setItem(key,name)}catch{}
  return name
}
function initial(){
  try{
    const name=sessionStorage.getItem(key)
    if(options.includes(name))return name
  }catch{}
  return saveSelection(random())
}
export let companion=initial()
let beforePreview=null

// A home reload can offer someone new without replacing an ongoing conversation.
export function redrawHome(hasConversation){
  let last
  try{last=sessionStorage.getItem(key+'.home')}catch{}
  beforePreview=hasConversation?companion:null
  companion=random(companion,last)
  if(!hasConversation)saveSelection(companion)
  try{sessionStorage.setItem(key+'.home',companion)}catch{}
}
export function finishPreview(sent=false){
  if(!beforePreview)return
  if(sent)saveSelection(companion)
  else companion=beforePreview
  beforePreview=null
  if(!sent)refresh()
}
export const validName=name=>names.includes(name)?name:'Pip'
export const portrait=name=>'/avatars/'+(name==='random'?'random':validName(name))+'.svg'
// Keep the picker stable. Only an actual character goes into the transcript and model request.
export function speakerForTurn(previous,replaced){
  return companion==='random'?random(previous,replaced):companion
}
const by=id=>document.getElementById(id)
const txt=(en,ko)=>document.documentElement.lang==='ko'?ko:en
export const selectionLabel=()=>companion==='random'?txt('Random','랜덤'):companion
const dialog=by('cast-dialog'),list=by('cast-list')
export function choose(name){
  beforePreview=null
  companion=saveSelection(options.includes(name)?name:random(companion))
  if(dialog.open)dialog.close()
  refresh()
}
function refresh(){
  updateCast()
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
    el.title=label+' · '+selectionLabel()
    el.setAttribute('aria-label',el.title)
    el.querySelector('img').src=portrait(companion)
    el.onclick=openPicker
  }
  by('current-name').textContent=selectionLabel()
  list.replaceChildren()
  for(const name of options){
    const el=document.createElement('button')
    el.type='button'
    const img=document.createElement('img')
    img.alt='';img.src=portrait(name);el.append(img)
    el.setAttribute('aria-pressed',String(name===companion))
    const detail=document.createElement('span')
    const title=document.createElement('b')
    title.textContent=name==='random'?txt('Random','랜덤'):name
    const subtitle=document.createElement('small')
    subtitle.textContent=name==='random'?txt('Surprising me','깜짝 등장'):txt(...voices[name])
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
