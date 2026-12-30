// Sources are the public page and the same checked-in content modules used by
// the site. Never crawl arbitrary links, execute fetched code or include chats.
import {readFileSync} from 'node:fs'
import {POSTS, ENGLISH_POSTS} from '../../content/posts/index.js'
import {publications} from '../../content/research/index.js'
import {notes, researchNote} from '../../content/research/notes.js'
import {voices, duets} from '../../portfolio/characters/lines.js'
import {branchOf} from '../../portfolio/atlas-preview.js'

const read = name => readFileSync(new URL('../../'+name,import.meta.url),'utf8')
const origin = 'https://k0ykwon.github.io/'
const entities = {amp:'&',lt:'<',gt:'>',nbsp:' ',quot:'"',apos:"'",ndash:'–',mdash:'—',times:'×',minus:'−'}
const plain = (html='') => html
  .replace(/<!--[^]*?-->|<(svg|script|style|template)\b[^>]*>[^]*?<\/\1>/gi,' ')
  .replace(/<sup>/gi,'^').replace(/<sub>/gi,'_')
  .replace(/<\/?(?:b|i|em|a|strong|sup|sub|var|code|time)\b[^>]*>/gi,'')
  .replace(/<\/(?:p|h[1-6]|div|li|tr|blockquote|dd|figcaption)>/gi,'\n')
  .replace(/<[^>]+>/g,' ')
  .replace(/&(#x[\da-f]+|#\d+|\w+);/gi,(entity,key)=>{
    if(!key.startsWith('#'))return entities[key]??entity
    const n=Number(key.slice(1).replace(/^x/i,'0x'))
    return n<=0x10ffff ? String.fromCodePoint(n) : entity
  })
  .replace(/[^\S\n]+/g,' ').replace(/ *\n[\s\n]*/g,'\n').trim()
const join = (...parts) => [...new Set(parts.flat().filter(Boolean))].join(' · ')
const translations = html => join([...html.matchAll(/data-ko="([^"]+)"/g)].map(m=>plain(m[1])))
const links = html => join([...html.matchAll(/href="([^"]+)"/g)].map(m=>new URL(m[1],origin).href))
function excerpt(text,max=1700) {
  if(text.length<=max)return text
  const head=text.slice(0,max)
  const stop=Math.max(head.lastIndexOf('. ')+1,head.lastIndexOf(' · '),head.lastIndexOf('\n'))
  return stop>max*.6 ? head.slice(0,stop).trim() : split(text,max)[0]
}

// Keep paragraph and sentence boundaries when possible. Never split a
// surrogate pair, even in a very long formula without word boundaries.
function split(text,limit=1500){
  const parts=[]
  while(text.length>limit){
    const head=text.slice(0,limit)
    let n=head.lastIndexOf('\n')
    if(n<limit*.55)n=Math.max(head.lastIndexOf('. ')+1,head.lastIndexOf('? ')+1)
    if(n<limit*.55)n=head.lastIndexOf(' ')
    if(n<limit*.55)n=/[\uD800-\uDBFF]/.test(head.at(-1))?limit-1:limit
    parts.push(text.slice(0,n).trim())
    text=text.slice(n).trim()
  }
  if(text)parts.push(text)
  return parts
}

export async function generateIndex(){
  const corpus=[], chunks=[], ids=new Set()
  function record(id,title,href,text){
    if(!/^[a-z0-9_-]+$/.test(id)||ids.has(id)||!title||!href||!text.trim())
      throw Error('Invalid or duplicate portfolio record: '+id)
    ids.add(id)
    corpus.push({id,title,href,text:excerpt(text)})
  }
  // Merge short consecutive sections of a single document and language.
  function passages(id,sections){
    let current
    for(const [section,copy] of sections){
      if(!copy?.trim())continue
      for(const text of split(section+' · '+copy.trim())){
        if(current && current.text.length+1+text.length<=1500){
          current.text+='\n'+text
        }else{
          current={id,title:section,text}
          chunks.push(current)
        }
      }
    }
  }

  const page=read('index.html')
  const panels={}
  for(const id of ['about','research','software','writing','contact']){
    const body=page.split('id="ykr-panel-'+id+'"')[1]?.split(/<section class="ykr-page"|id="reader-parent"/)[0]
    if(!body)throw Error('Missing portfolio panel: '+id)
    panels[id]=body.slice(body.indexOf('>')+1,body.lastIndexOf('</section>'))
  }
  const actors={}
  for(const id of Object.keys(panels)){
    const {default:scene}=await import('../../portfolio/characters/'+id+'.js')
    const keys=scene.actors.map(a=>a.key)
    if(id==='about')keys.unshift('peek','hop')
    actors[id]='Mascots: '+keys.map(key=>voices[key].name).join(', ')+'.'
    const exchanges=duets.filter(([key])=>keys.includes(key)).map(([a,b,line,reply,reverse])=>{
      const guest=voices[a].name, host=voices[b].name
      return guest+' visits '+host+'. '+(reverse?host:guest)+': '+line+' '+(reverse?guest:host)+': '+reply
    })
    passages(id,[['Mascot reactions',keys.map(k=>voices[k].name+': '+voices[k].tap).join(' ')],
      ['Mascot visits',exchanges.join(' ')]])
  }

  // The active About page is all in index.html, including its Korean labels.
  const about=panels.about
  const block=id=>about.match(new RegExp('<section[^>]* id="'+id+'"[^>]*>([\\s\\S]*?)</section>'))?.[1]
  const research=block('about-experience'), professional=block('about-professional'), awards=block('about-awards')
  if(!research||!professional||!awards)throw Error('Missing About records')
  const experience=research+'\n'+professional
  const profile=about.replace(research,'').replace(professional,'').replace(awards,'')
    .split('<div class="ykr-action-row about-actions"')[0]
    .replace(/<div class="about-profiles"[^>]*>[^]*?<\/div>/,'')
    .replace(/<button\b[^>]*>[^]*?<\/button>/g,'')
  const cv=about.split('about-actions">')[1]||''
  const aboutText=join(plain(profile),'고영권',actors.about,
    'Tap a mascot, drag or touch and hold it, or press Shift + Enter, use arrow keys, then Enter to drop it.',
    Object.keys(voices).length+' mascots and '+duets.length+' two-character exchanges.')
  record('about','About Youngkwon Ko','#about',aboutText)
  passages('about',[['소개',translations(profile)],['About',aboutText]])
  record('profile','Research & professional experience','#about/profile',plain(experience))
  passages('profile',[['경력',translations(experience)],['Experience',plain(experience)]])
  record('awards','Awards, honors & CV','#about/profile',join(plain(awards),translations(awards),plain(cv),links(cv)))
  for(const id of ['contact','software']){
    const body=panels[id].replace(/<button\b[^>]*>[^]*?<\/button>/g,'')
      .replace(/<div[^>]*class="[^"]*software-preview[^"]*"[^>]*>[^]*?<\/div>/g,'')
    record(id,id==='contact'?'Contact':'Software projects','#'+id,join(plain(body),links(body),actors[id]))
    passages(id,[[id,translations(body)]])
  }

  const graph=JSON.parse(read('apps/p2imap/catalog.json'))
  const {nodes,edges}=branchOf(graph)
  const lookup=new Map(graph.nodes.map(n=>[n.id,n]))
  const p2i=panels.software.match(/<article[^>]*data-project="p2i"[^>]*>([^]*?)<\/article>/)?.[1]
  if(!p2i)throw Error('Missing P2I project')
  record('p2i','P2I · Architecture Atlas',origin+'apps/p2imap/',join(
    plain(p2i.split('</header>')[0]),links(p2i),
    'Software preview: drag a node or use arrow keys to move it. Select a model to open the full map.',
    nodes.map(n=>n.full+' ('+n.year+')'),edges.map(e=>e.child.label+' extends '+e.parent.label)))
  passages('p2i',graph.nodes.filter(n=>n.kind==='model').map(n=>{
    const outgoing=graph.edges.filter(e=>e.source===n.id)
    const paper=lookup.get(outgoing.find(e=>e.relation==='documented_in')?.target)
    const related=outgoing.filter(e=>['uses','extends'].includes(e.relation)).map(e=>e.relation+' '+lookup.get(e.target)?.label)
    return [n.label,join(n.summary,n.runtime_note,related,paper?.label,paper?.url)]
  }))
  record('newsletter','Technology Newsletter · 기술의 다음 질문',origin+'apps/newsletter/',
    'Korean newsletter on software development, AI and quantum computing. 개발·AI·양자컴퓨팅 뉴스레터.')

  // Keep the venue and submission status alongside the title in both languages.
  const studies=[...panels.research.matchAll(/<details class="ykr-paper"[^>]*>([^]*?)<\/details>/g)].map(m=>m[1])
  const bibliography=studies.map(c=>join(plain(c.match(/<p class="ykr-meta"><span[^>]*>([^]*?)<\/span>/)?.[1]),
    plain(c.match(/<p class="study-title"[^>]*>([^]*?)<\/p>/)?.[1])))
  const ongoing=POSTS.filter(p=>p.kind==='ongoing').map(p=>p.paperTitle||p.title)
  record('research','Research','#research',join(bibliography,'Ongoing work',ongoing,actors.research))
  passages('research',studies.map(study=>['Research · 연구',join(plain(study),translations(study),links(study))]))
  for(const note of notes){
    const en=researchNote(note,'en'), ko=researchNote(note,'ko')
    const text=page=>join(page.title,page.intro,plain(page.body))
    record(note.slug,en.title,'#research/'+note.slug,text(en))
    passages(note.slug,[['Research',text(en)],['연구 개요',text(ko)]])
  }
  const titles=publications.map(p=>plain(p.html.en.match(/<h3[^>]*>([^]*?)<\/h3>/)?.[1]))
  for(const [i,{slug,article:a,html}] of publications.entries()){
    const href='#research/'+slug
    const study=lang=>join(plain(html[lang]),a.approach[lang],a.results?.[lang],a.source)
    record(slug,titles[i],href,study('en'))
    passages(slug,[['연구 개요',study('ko')]])
    record(slug+'-demo',a.topic+' · Interactive demo',href+'/demo',join(a.approach.en,plain(a.renderDemo('en'))))
    passages(slug+'-demo',[['데모',join(a.approach.ko,plain(a.renderDemo('ko')))]])
  }

  const writing=POSTS.map(p=>[p.published,p.category,p.title].filter(Boolean).join(' · '))
  record('writing','Writing','#writing',join(actors.writing,writing))
  if(join(writing).length>1500)passages('writing',[['Writing',writing.join('\n')]])
  for(const post of POSTS){
    const id=post.slug, en=ENGLISH_POSTS[id]||post
    const variants=post.contentLanguage==='en'||en===post?[post]:[post,en]
    const details=join(post.category,post.subcategory,post.published,post.paperTitle,post.paper?.authors,
      post.paper?.venue,post.paper?.year,post.tags,en.tags,post.subtitle,post.title,post.summary,en.summary)
    const demos=join(variants.flatMap(p=>[p.demoTitle,...(p.demos||[]).map(d=>d.title)]))
    const results=en.sections.filter(s=>/results|simulations showed|winning batch|conclusions?|summary/i.test(s.title))
      .map(s=>plain(s.html)).join('\n')
    record(id,en.title,(post.kind==='ongoing'?'#research/':'#blog/')+id,
      join(details,demos,post.sources?.[0]?.url,post.kind==='studylog'?en.sections.map(s=>s.title):results))
    for(const variant of variants){
      passages(id,variant.sections.map(s=>[join(s.chapter,plain(s.title)),join(plain(s.preface),plain(s.html))]))
    }
    if(post.code)passages(id,[['Python · '+post.title,post.code]])
    if(post.sources?.length)passages(id,[['References',post.sources.map(s=>join(s.title,s.detail,s.url)).join('\n')]])
  }
  return {corpus,chunks}
}
