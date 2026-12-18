import {companion,choose,rotateHome,finishPreview,updateCast,validName,portrait,speakerForTurn,selectionLabel} from './companions.js?v=20261218-rotate'
import {syncPane,currentReading,clearPane,linkMode,previewQuestionPage,rememberReadingPosition} from './reading-pane.js?v=20261218-ask'
import {askedPage,routeFor} from './portfolio/routes.js?v=20261218-ask'
import {accept,prepareFiles} from './attachments.js'
import {renderAnswer} from './markdown.js'
import {restore,remember,context} from './session.js'

const onPages=location.origin==='https://k0ykwon.github.io'
const chatEndpoint=onPages?'https://youngkwon-chat-api.serenelion.chatgpt.site/api/chat':'/api/chat'
let visitor
function visitorId(){
  if(visitor)return visitor
  const key='yk.chat.visitor.v1'
  const fresh=crypto.randomUUID().replaceAll('-','')
  for(const scope of ['localStorage','sessionStorage']){
    try{
      const storage=window[scope], existing=storage.getItem(key)
      if(/^[a-f0-9]{32}$/.test(existing||''))return visitor=existing
      storage.setItem(key,fresh)
      break
    }catch{}
  }
  return visitor=fresh
}

const by=id=>document.getElementById(id)
const html=document.documentElement, root=by('ykr-sliding-portfolio'), form=by('composer'), input=by('question')
const scroll=by('chat-scroll'), thread=by('thread'), menu=by('mode-options'), selector=by('mode')
const pageChat=by('page-chat'),sourceChip=by('question-source'),sourceButton=by('view-question-source')
const restored=restore(),turns=restored?.turns||[]
let active=null, raw=[], files=[], preparing=false, sequence=0, canStore=true
let mode='auto', detached=turns.some(t=>t.files.length), stick=true
const isChat=()=>location.pathname==='/chat'
const en=(a,b)=>html.lang==='ko'?b:a
const label=(el,value)=>{el.title=value;el.setAttribute('aria-label',value)}
function add(parent,tag,style,text){
  const el=document.createElement(tag)
  if(style)el.className=style
  if(text!=null)el.textContent=text
  parent.append(el)
  return el
}
function button(parent,title,click){
  const el=add(parent,'button','',title)
  el.type='button'
  el.onclick=click
  return el
}
function persist(){canStore=remember(turns,html.lang,mode)}
function icon(path){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','19');svg.setAttribute('height','19')
  svg.setAttribute('aria-hidden','true')
  const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',path);svg.append(p)
  return svg
}
const modes={
  auto:['Auto','자동','M3 7h5m4 0h9M3 17h11m4 0h3M12 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0'],
  portfolio:['Portfolio','포트폴리오','M3 5h18v14H3ZM3 10h18M9 10v9'],
  web:['Web search','웹 검색','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c5 4 5 14 0 18-5-4-5-14 0-18'],
  papers:['Papers','논문 검색','M3 5q4-2 9 1 5-3 9-1v14q-4-2-9 1-5-3-9-1zM12 6v14']
}
if(Object.hasOwn(modes,restored?.mode))mode=restored.mode
function modeUI(){
  const name=en(...modes[mode])
  selector.querySelector('span').textContent=name
  selector.querySelector('svg').replaceWith(icon(modes[mode][2]))
  label(selector,en('Mode · ','모드 · ')+name)
  selector.dataset.active=mode!=='auto'
  menu.replaceChildren()
  for(const [id,details] of Object.entries(modes)){
    const el=button(menu,en(...details),()=>{mode=id;toggleMenu(false);modeUI();persist();input.focus()})
    el.prepend(icon(details[2]))
    el.setAttribute('aria-pressed',String(id===mode))
  }
}
function toggleMenu(show){
  menu.hidden=!show
  selector.setAttribute('aria-expanded',String(show))
  if(show)menu.querySelector('[aria-pressed=true]').focus({preventScroll:true})
}
selector.onclick=()=>toggleMenu(menu.hidden)
document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!selector.contains(e.target)&&!menu.contains(e.target))toggleMenu(false)})
form.addEventListener('focusout',e=>{if(!menu.hidden&&e.relatedTarget&&!form.contains(e.relatedTarget))toggleMenu(false)})
function fit(){
  input.style.height='26px'
  input.style.height=Math.max(26,input.scrollHeight)+'px'
  root.dispatchEvent(new Event('guide-layout'))
}
function status(){
  const send=by('send'),resume=by('resume')
  send.classList.toggle('busy',!!active)
  send.disabled=!active&&(preparing||(!input.value.trim()&&!files.length))
  label(send,active?en('Stop generating','답변 중지'):en('Send','전송'))
  resume.hidden=!turns.length||isChat()
  resume.textContent=active?en('View response →','답변 보기 →'):en('Continue chat →','이어서 대화하기 →')
  by('chat-empty').hidden=!!turns.length
  by('attach').disabled=!!active||preparing
  if(preparing)input.placeholder=en('Reading files…','파일 읽는 중…')
  else if(files.length)input.placeholder=en('Ask or send to summarize','질문하거나 바로 보내 요약하기')
  else if(askedPage(location))input.placeholder=en('Ask about this page…','이 페이지에 대해 질문하세요…')
  else if(companion==='random')input.placeholder=en('Ask anything…','무엇이든 물어보세요…')
  else if(turns.length)input.placeholder=en('Message '+companion+'…',companion+'에게 메시지…')
  else input.placeholder=en('Ask '+companion+'…',companion+'에게 질문…')
  by('tab-note').textContent=!canStore?en('Tab storage unavailable. Reloading clears this chat.','저장 공간을 사용할 수 없어 새로고침하면 대화가 사라져요.'):
    files.length?en('Attached files are sent with each message until removed. Reloading removes them.','첨부한 파일은 메시지마다 함께 전송돼요. 새로고침하면 원본이 사라져요.'):
    detached?en('Chat restored. Reattach files to read the originals again.','대화를 복원했어요. 원문을 다시 확인하려면 파일을 첨부해 주세요.'):
    en('Chat history stays in this tab. Check important answers.','대화 기록은 이 탭에만 저장돼요. 중요한 내용은 출처를 확인해 주세요.')
  fit()
}
function warn(text){by('file-error').textContent=text;by('file-error').hidden=!text}
function paintFiles(){
  const chips=by('file-list')
  chips.replaceChildren()
  files.forEach((f,i)=>{
    const chip=button(chips,'',()=>{
      if(active||preparing)return
      raw.splice(i,1);files.splice(i,1);paintFiles();warn('');status();input.focus()
    })
    add(chip,'span','',f.name);chip.append('×')
    label(chip,en('Remove ','첨부 해제 · ')+f.name)
  })
}
async function attach(list){
  if(!list.length||active||preparing)return
  const next=raw.concat(Array.from(list)),n=++sequence
  preparing=true;warn('');status()
  try{
    const result=await prepareFiles(next)
    if(n!==sequence)return
    files=result;raw=next;detached=false;paintFiles()
  }catch(e){if(n===sequence)warn(e.message)}
  finally{if(n===sequence){preparing=false;status()}}
}
by('files').accept=accept
by('files').onchange=e=>{attach(e.target.files);e.target.value=''}
by('attach').onclick=()=>by('files').click()
input.onpaste=e=>{if(e.clipboardData.files.length){e.preventDefault();attach(e.clipboardData.files)}}
document.addEventListener('dragover',e=>{
  if(!e.dataTransfer.types.includes('Files'))return
  e.preventDefault()
  if(isChat()||root.dataset.page==='home')form.classList.add('dropping')
})
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)form.classList.remove('dropping')})
document.addEventListener('drop',e=>{
  form.classList.remove('dropping')
  if(!e.dataTransfer.files.length)return
  e.preventDefault()
  if(isChat()||root.dataset.page==='home')attach(e.dataTransfer.files)
})
const errors={
  interrupted:['The connection was interrupted. Send again to continue.','연결이 끊겼어요. 다시 전송해 주세요.'],
  unavailable:['Could not reach the model. Try again shortly.','모델에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.'],
  model:['The server does not have access to the selected model.','서버에 선택한 모델을 사용할 권한이 없어요.'],
  quota:['The API project has reached its usage limit.','API 프로젝트의 사용 한도에 도달했어요.'],
  key:['The API key could not be verified.','API 키를 인증하지 못했어요.'],
  limit_minute:['You’ve sent 10 messages in the last 60 seconds. Try again shortly.','최근 60초 동안 10번 전송했어요. 잠시 후 다시 시도해 주세요.'],
  limit_day:['You’ve used all 100 messages for today. Try again at midnight in Korea.','오늘 100회를 모두 사용했어요. 한국 시간 자정부터 다시 이용할 수 있어요.'],
  rate:['Too many requests. Please try again shortly.','요청이 많아요. 잠시 후 다시 시도해 주세요.'],
  setup:['The model connection is not configured on this server.','이 서버에 모델 연결이 설정되지 않았어요.'],
  file:['The file could not be read. Please try a different file.','파일을 읽을 수 없어요. 다른 파일을 첨부해 주세요.'],
  large:['Please use a smaller file or a shorter question.','첨부 파일 용량이나 질문 길이를 줄여 주세요.'],
  incomplete:['The response reached its limit. Try a narrower question.','답변 길이 한도에 도달했어요. 질문 범위를 좁혀 주세요.'],
  stopped:['Response stopped.','답변 생성을 중지했어요.'],
  no_search:['Live search could not be verified for this answer.','이 답변의 실시간 검색 결과를 확인할 수 없어요.'],
  request:['The model could not process this request.','모델이 이 요청을 처리하지 못했어요.']
}
function safeLinks(sources){
  if(!Array.isArray(sources))return []
  return sources.filter(s=>s&&typeof s.url==='string'&&/^(https?:\/\/|\/#)/i.test(s.url)&&typeof s.title==='string')
}
function pending(t){
  if(t.mode==='papers')return en('Searching papers…','논문 찾는 중…')
  if(t.mode==='web')return en('Searching the web…','웹 검색 중…')
  return t.files.length?en('Reading your files…','첨부 파일 읽는 중…'):en('Thinking…','생각하는 중…')
}
function showTurn(t){
  const el=add(thread,'article','turn')
  for(const file of t.files)add(el,'div','file-tag',file)
  add(el,'div','question-bubble',t.message)
  const name=add(el,'div','pip-name')
  const img=add(name,'img');img.src=portrait(t.companion);img.alt=''
  name.append(validName(t.companion))
  const body=add(el,'div')
  if(active?.turn===t){
    body.className=active.text?'stream':'pending'
    body.textContent=active.text||active.status||pending(t)
    active.body=body
    return
  }
  if(t.answer){
    body.className='prose'
    const sources=safeLinks(t.sources)
    renderAnswer(body,t.answer,sources)
    body.querySelectorAll('a').forEach(linkMode)
    if(sources.length){
      const refs=add(el,'div','refs')
      for(const s of sources){
        const a=add(refs,'a')
        a.href=s.url;a.title=s.title;linkMode(a)
        add(a,'b','',s.id);add(a,'span','',s.title)
      }
    }
  }
  if(t.error||t.notice)add(el,'div','problem',en(...(errors[t.error||t.notice]||errors.request)))
  const actions=add(el,'div','answer-tools')
  if(t.answer){
    const copy=button(actions,'',async()=>{
      const label=copy.querySelector('span')
      try{await navigator.clipboard.writeText(t.answer);label.textContent=en('Copied','복사됨')}
      catch{label.textContent=en('Select text to copy','직접 선택해 복사해 주세요')}
      setTimeout(()=>{label.textContent=en('Copy','복사')},1600)
    })
    copy.append(icon('M8 8h12v13H8zM4 16H3V3h12v1'))
    add(copy,'span','',en('Copy','복사'))
  }
  if(turns.at(-1)===t){
    const retry=button(actions,en('Retry','다시 시도'),()=>{
      if(preparing||active)return
      if(t.files.length&&!t.files.every(n=>files.some(f=>f.name===n))){
        input.value=t.message;warn(en('Reattach the original files before resending.','원본 파일을 다시 첨부해 주세요.'));status();return
      }
      mode=t.mode;modeUI();send(t.message,true)
    })
    retry.prepend(icon('M4 11a8 8 0 1 1 2 7M4 4v7h7'))
  }
}
function showTurns(){
  thread.replaceChildren()
  turns.forEach(showTurn)
}
function bottom(){if(stick&&isChat())scroll.scrollTop=scroll.scrollHeight}
scroll.addEventListener('scroll',()=>{stick=scroll.scrollHeight-scroll.clientHeight-scroll.scrollTop<90},{passive:true})
new ResizeObserver(bottom).observe(thread)
// Only the public route is sent with a question. The title and reading position stay here.
function pageTitle(page){
  if(page.includes('/')){
    const article=by('page-title')
    if(!by('reader').hidden&&!by('reader').hasAttribute('aria-busy')&&article.textContent)return article.textContent
    return history.state?.askTitle||page.split('/')[1].replaceAll('-',' ')
  }
  return root.querySelector('.ykr-menu-item[data-page="'+page+'"]')?.getAttribute('aria-label')||page
}
function sourceUI(){
  const page=askedPage(location)
  sourceChip.hidden=!page
  label(by('back-home'),page?en('Back to page','읽던 페이지로'):en('Home','홈으로'))
  if(page){
    const name=pageTitle(page)
    sourceButton.querySelector('span').textContent=name
    label(sourceButton,en('Open page · ','원문 보기 · ')+name)
    label(by('remove-question-source'),en('Remove page from chat','질문에서 페이지 제외'))
  }
  const starter=by('starters').firstElementChild
  if(starter)starter.textContent=page?en('Summarize this page','이 페이지 요약'):en('Explore the portfolio','포트폴리오 살펴보기')
}
new MutationObserver(sourceUI).observe(by('reader'),{attributes:true,attributeFilter:['aria-busy']})
pageChat.onclick=()=>{
  const path=routeFor(location.hash)
  if(isChat()||path==='home')return
  const y=window.scrollY
  rememberReadingPosition()
  history.replaceState({...history.state,askY:y},'')
  history.pushState({pip:true,pipOffset:y,originalY:y,askTitle:pageTitle(path),fromPortfolio:true},'','/chat'+location.search+'#ask/'+path)
  window.dispatchEvent(new Event('pip-route'))
  input.focus({preventScroll:true})
}
sourceButton.onclick=previewQuestionPage
by('remove-question-source').onclick=()=>{
  clearPane()
  input.focus({preventScroll:true})
}
let entrySource=null
function route(){
  const chat=isChat()
  if(chat)finishPreview()
  const returning=!chat&&entrySource?.path===routeFor(location.hash)?entrySource:null
  entrySource=askedPage(location)?{path:askedPage(location),y:history.state?.originalY}:null
  html.classList.toggle('chat-open',chat)
  if(chat&&form.parentNode!==by('dock')){
    html.classList.remove('home-entry','section-entry')
    by('dock').append(form)
    document.title=selectionLabel()+' · Youngkwon Ko'
    stick=true;requestAnimationFrame(bottom)
  }else if(!chat){
    by('ask').prepend(form)
    if(!location.hash||location.hash==='#home')document.title='Youngkwon Ko — AI/ML Researcher & Software Developer'
  }
  sourceUI();syncPane();toggleMenu(false)
  if(chat&&(!location.hash||askedPage(location)))document.title=selectionLabel()+' · Youngkwon Ko'
  status()
  if(!chat&&(history.state?.askY!=null||returning)){
    const {askY,...state}=history.state||{}
    const path=routeFor(location.hash)
    history.replaceState(state,'')
    document.title=pageTitle(path)+' — Youngkwon Ko'
    root.classList.add('restoring')
    root.dispatchEvent(new Event('guide-layout'))
    window.scrollTo(0,askY??returning?.y??0)
    root.classList.remove('restoring')
    pageChat.focus({preventScroll:true})
  }
}
function go(chat){
  if(chat===isChat())return
  const page=askedPage(location)
  if(!chat&&page&&history.state?.fromPortfolio){history.back();return}
  history.pushState({pip:chat},'',(chat?'/chat':'/')+location.search+(page?'#'+page:''))
  window.dispatchEvent(new Event('pip-route'))
  if(!chat)window.scrollTo(0,0)
}
by('back-home').onclick=()=>go(false)
by('resume').onclick=()=>go(true)
window.addEventListener('pip-route',route)
window.addEventListener('pip-section',sourceUI)
window.addEventListener('hashchange',sourceUI)
window.addEventListener('popstate',route)
window.addEventListener('pageshow',event=>{if(event.persisted)route()})
async function readReply(response,job){
  if(!response.headers.get('content-type')?.includes('ndjson')){
    const value=await response.json().catch(()=>({error:'unavailable'}))
    return value
  }
  const reader=response.body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer=''
  try{
    for(;;){
      const {done,value}=await reader.read()
      if(done)break
      buffer+=value
      const rows=buffer.split('\n')
      buffer=rows.pop()
      for(const line of rows){
        if(!line)continue
        const packet=JSON.parse(line)
        if(packet.error||packet.answer)return packet
        if(packet.status==='web')job.status=en('Searching the web…','웹 검색 중…')
        if(packet.delta)job.text+=packet.delta
        if(active===job&&!job.frame)job.frame=requestAnimationFrame(()=>{
          job.frame=null
          if(active!==job)return
          job.body.className=job.text?'stream':'pending'
          job.body.textContent=job.text||job.status
          bottom()
        })
      }
    }
    return {error:'interrupted'}
  }finally{reader.cancel().catch(()=>{})}
}
async function send(text,retry=false){
  if(preparing||active)return
  let message=text.trim()
  if(!message&&files.length)message=en('Summarize the attached files and highlight the key findings.','첨부한 파일을 요약하고 핵심 내용을 정리해 줘.')
  if(!message)return
  if(!isChat())finishPreview(true)
  const replaced=retry?turns.pop()?.companion:undefined
  const speaker=speakerForTurn(turns.at(-1)?.companion,replaced)
  const history=context(turns,message)
  const turn={message,companion:speaker,files:files.map(f=>f.name),mode,answer:'',sources:[]}
  const job={turn,controller:new AbortController(),text:''}
  active=job
  turns.push(turn)
  warn('');persist()
  input.value=''
  go(true)
  showTurns();status();stick=true;bottom()
  if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true})
  try{
    const headers={'Content-Type':'application/json'}
    if(onPages)headers['X-Chat-Visitor']=visitorId()
    const response=await fetch(chatEndpoint,{
      method:'POST',headers,signal:job.controller.signal,referrerPolicy:'no-referrer',
      credentials:onPages?'omit':'same-origin',
      body:JSON.stringify({message,mode,history,files,lang:html.lang,companion:turn.companion,reading:currentReading()})
    })
    const reply=await readReply(response,job)
    if(active!==job)return
    if(reply.error||!reply.answer)turn.error=reply.error||'unavailable'
    else Object.assign(turn,{answer:reply.answer,sources:safeLinks(reply.sources),notice:reply.notice})
  }catch{turn.error=job.controller.signal.aborted?'stopped':'unavailable'}
  finally{
    if(active===job){
      active=null;persist();showTurns();status();bottom()
    }
  }
}
form.onsubmit=e=>{e.preventDefault();toggleMenu(false);if(active)active.controller.abort();else send(input.value)}
input.oninput=status
input.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229&&!e.shiftKey){e.preventDefault();if(!active)send(input.value)}
}
document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.isComposing)return
  if(e.key==='Escape'&&!menu.hidden){e.preventDefault();toggleMenu(false);selector.focus()}
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.target!==input&&!document.querySelector('dialog[open]')&&(isChat()||root.dataset.page==='home')){e.preventDefault();input.focus()}
})
const dialog=by('reset-dialog')
function syncCharacter(){
  pageChat.querySelector('img').src=portrait(companion)
  if(isChat()&&(!location.hash||askedPage(location)))document.title=selectionLabel()+' · Youngkwon Ko'
  by('chat-empty').querySelector('img').src=portrait(companion)
  const random=companion==='random'
  label(input,random?en('Message a random character','랜덤 캐릭터에게 메시지 보내기'):en('Message '+companion,companion+'에게 메시지 보내기'))
  dialog.querySelector('p').textContent=random
    ?en('This clears the conversation and attachments. Random stays on.','이 탭의 대화와 첨부 파일을 지워요. 랜덤 선택은 유지돼요.')
    :en('This clears the conversation and attachments and picks a different character for the new chat.','이 탭의 대화와 첨부 파일을 지우고 다른 캐릭터 한 명과 새 대화를 시작해요.')
}
function reset(){
  sequence++;preparing=false
  if(active){active.controller.abort();active=null}
  mode='auto';detached=false;raw=[];files=[];turns.length=0
  clearPane()
  if(companion!=='random')choose()
  input.value='';by('files').value='';warn('');paintFiles();modeUI();persist();showTurns();status();input.focus()
}
by('new-chat').onclick=()=>{
  if(!turns.length&&!files.length&&!input.value)return reset()
  dialog.returnValue='cancel';dialog.showModal()
}
dialog.onclose=()=>{if(dialog.returnValue==='clear')reset()}
by('chat-lang').onclick=()=>root.querySelector('[data-lang="'+en('ko','en')+'"]').click()
function localize(){
  updateCast()
  syncCharacter()
  syncPane()
  label(by('attach'),en('Attach files · up to 3, 12 MiB total','파일 첨부 · 최대 3개, 총 12MiB'))
  pageChat.querySelector('span').textContent=en('Chat','채팅')
  label(pageChat,en('Chat about this page','이 페이지에 대해 채팅하기'))
  pageChat.hidden=false
  by('chat-lang').textContent=en('KO','EN')
  label(by('chat-lang'),en('Switch to Korean','영어로 전환'))
  const fresh=en('New chat','새 대화')
  by('new-chat').querySelector('span').textContent=fresh
  label(by('new-chat'),fresh)
  by('chat-empty').querySelector('h1').textContent=en('What are you curious about?','무엇이 궁금하세요?')
  by('starters').replaceChildren()
  for(const [id,title,question] of [
    ['portfolio',en('Explore the portfolio','포트폴리오 살펴보기'),en('What is Youngkwon working on?','고영권은 어떤 연구를 하고 있어?')],
    ['papers',en('Find papers','논문 찾기'),en('Find papers on ','다음 주제의 논문을 찾아줘. ')],
    ['web',en('Search the web','웹 검색'),'']
  ])button(by('starters'),title,()=>{
    mode=id;modeUI()
    input.value=id==='portfolio'&&askedPage(location)?en('Summarize this page.','이 페이지를 요약해 줘.'):question
    status();input.focus()
  })
  sourceUI()
  dialog.querySelector('h2').textContent=en('Start a new chat?','새 대화를 시작할까요?')
  dialog.querySelector('[value=cancel]').textContent=en('Cancel','취소')
  dialog.querySelector('[value=clear]').textContent=fresh
  modeUI();paintFiles();showTurns();status()
}
const layouts=[...document.querySelectorAll('[data-layout-view]')]
function layout(view){
  html.dataset.layout=view
  layouts.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layoutView===view)))
  fit()
}
layouts.forEach(b=>b.onclick=()=>{
  layout(b.dataset.layoutView)
  const url=new URL(location.href);url.searchParams.set('layout',html.dataset.layout)
  history.replaceState(history.state,'',url)
})
if(restored?.lang==='ko'&&isChat())root.querySelector('[data-lang=ko]').click()
document.addEventListener('companion-change',()=>{syncCharacter();status()})
new MutationObserver(()=>{localize();persist()}).observe(html,{attributes:true,attributeFilter:['lang']})
layout(html.dataset.layout);route();localize()


// Rotate only while the home composer is idle. Keep the visible speaker while typing.
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
let rotationTimer
function syncHomeRotation(){
  clearInterval(rotationTimer)
  if(isChat() || root.dataset.page!=='home'){
    finishPreview()
    return
  }
  if(document.hidden || reducedMotion.matches || root.classList.contains('mascots-paused'))return
  rotationTimer=setInterval(()=>{
    if(active || preparing || files.length || input.value || form.matches(':focus-within') ||
       form.matches(':hover') || document.querySelector('dialog[open]'))return
    rotateHome()
  },5000)
}
new MutationObserver(syncHomeRotation).observe(root,{attributes:true,attributeFilter:['data-page','class']})
document.addEventListener('visibilitychange',syncHomeRotation)
reducedMotion.addEventListener('change',syncHomeRotation)
window.addEventListener('pip-route',syncHomeRotation)
window.addEventListener('popstate',syncHomeRotation)
syncHomeRotation()
