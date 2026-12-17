import {routeFor} from './portfolio/routes.js?v=20261217-about'

const by=id=>document.getElementById(id)
const html=document.documentElement,root=by('ykr-sliding-portfolio'),chat=by('chat-page')
const small=matchMedia('(max-width:850px)')
const bar=by('source-bar'), close=by('close-source'),reopen=by('reopen'),embed=by('source-embed')
const home='https://k0ykwon.github.io'
const text=(a,b)=>html.lang==='ko'?b:a
const atChat=()=>location.pathname==='/chat'
let last='',before=null,showing='',savedY=0,restoreY=null
function normalized(value){
  let u
  try{u=new URL(value,location.href)}catch{return ''}
  if(u.origin!==home&&u.origin!==location.origin)return ''
  if((u.pathname==='/'||u.pathname==='/index.html'||u.pathname==='/chat')&&routeFor(u.hash)!=='home')return '#'+routeFor(u.hash)
  const path=u.hash.startsWith('#embed/')?'/'+u.hash.slice(7):u.pathname
  return /^\/(?:apps\/(?:p2imap|newsletter)(?:\/[A-Za-z0-9_-]+)*\/?|assets\/cv\/youngkwon-ko-cv\.pdf)$/.test(path)?'#embed'+path:''
}
export function linkMode(anchor){
  if(normalized(anchor.href)){
    anchor.removeAttribute('target')
    anchor.setAttribute('aria-controls','source-bar')
    anchor.classList.add('internal-source')
  }else{
    anchor.target='_blank';anchor.rel='noopener noreferrer'
  }
}
export function currentReading(){
  if(!atChat())return ''
  const key=normalized(location.href)
  return key.startsWith('#embed/')?home+key.slice(6):key
}
function navigate(next,replace=false){
  const base='/chat'+location.search
  const replaceExisting=replace||!!showing
  const state=next?{pip:true,pipOffset:restoreY??0,pipSource:showing?!!history.state?.pipSource:true}:{pip:true}
  history[replaceExisting?'replaceState':'pushState'](state,'',base+next)
  window.dispatchEvent(new Event('pip-route'))
  syncPane()
}
function dismiss(){
  if(!showing)return
  if(history.state?.pipSource)history.back()
  else navigate('',true)
}
export function clearPane(){
  if(showing)navigate('',true)
  last=showing='';savedY=0;before=null
  reopen.hidden=true
}
function sizing(){
  chat.inert=Boolean(showing&&small.matches)
  if(!showing)return
  if(chat.inert)close.focus({preventScroll:true})
  root.dispatchEvent(new Event('guide-layout'))
}
export function syncPane(){
  const target=atChat()?normalized(location.href):''
  const changed=target!==showing
  const hosted=target.startsWith('#embed/')
  const open=!!target
  if(showing&&!open){
    if(atChat())last=showing
    if(before?.isConnected)before.focus({preventScroll:true})
  }
  showing=target
  html.classList.toggle('side-open',open)
  html.classList.toggle('show-embed',hosted)
  reopen.hidden=open||!last
  reopen.title=text('Reopen last page','마지막 페이지 다시 열기')
  reopen.setAttribute('aria-label',reopen.title)
  bar.setAttribute('aria-label',text('Portfolio reader','포트폴리오 읽기'))
  close.querySelector('span').textContent=text('Back to chat','채팅으로')
  chat.inert=open&&small.matches
  if(!open){
    embed.replaceChildren()
    if(changed&&atChat()){
      window.scrollTo(0,0)
      if(before?.isConnected)before.focus({preventScroll:true})
      else by('question').focus({preventScroll:true})
    }
    return
  }
  const name=target.split('/')[0].slice(1)
  const sections={blog:['Writing','글'],writing:['Writing','글'],about:['About','소개'],contact:['Contact','연락처'],software:['Software','소프트웨어'],research:['Research','연구']}
  by('source-label').textContent=hosted?target.includes('newsletter')?'Newsletter':target.includes('p2imap')?'P2I':'CV':text(...(sections[name]||['Portfolio','포트폴리오']))
  if(!changed)return
  last=target
  embed.replaceChildren()
  if(hosted){
    const iframe=document.createElement('iframe')
    iframe.title=by('source-label').textContent
    iframe.referrerPolicy='no-referrer'
    iframe.src=target.includes('/assets/cv/')?target.slice(6):home+target.slice(6)
    if(!target.includes('/assets/cv/'))iframe.setAttribute('sandbox','allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox')
    embed.append(iframe)
  }
  sizing()
  close.focus({preventScroll:true})
  const y=restoreY||0
  restoreY=null
  requestAnimationFrame(()=>{
    if(showing===target){root.dispatchEvent(new Event('guide-layout'));window.scrollTo(0,y)}
  })
}
window.addEventListener('scroll',()=>{if(showing&&!html.classList.contains('show-embed'))savedY=window.scrollY},{passive:true})
document.addEventListener('click',e=>{
  if(!atChat()||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
  const a=e.target.closest('a[href]')
  if(!a||(!by('thread').contains(a)&&!root.contains(a)))return
  const target=normalized(a.href)
  if(!target){
    if(/^https?:/.test(a.protocol)&&a.origin!==location.origin){a.target='_blank';a.rel='noopener noreferrer'}
    return
  }
  e.preventDefault()
  if(by('thread').contains(a))before=a
  if(target===showing){dismiss();return}
  savedY=0
  navigate(target)
},true)
reopen.onclick=()=>{before=reopen;restoreY=savedY;navigate(last)}
close.onclick=dismiss
document.addEventListener('keydown',e=>{
  if(showing&&e.key==='Escape'&&!e.defaultPrevented&&!document.querySelector('dialog[open]')&&by('mode-options').hidden){
    e.preventDefault();dismiss()
  }
})
window.addEventListener('hashchange',syncPane)
window.addEventListener('pip-section',syncPane)
small.addEventListener('change',sizing)
