import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {askedPage, readingKey, routeFor} from '../portfolio/routes.js'

const script = path => readFileSync(new URL(path,import.meta.url),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]
const entry = script('../chat/index.html'), boot = script('../index.html')
const origin = 'https://k0ykwon.github.io'

function simulate(url, viaDirectory) {
  const location = new URL(url,origin)
  const flags = new Set()
  const replace = path => { location.href = new URL(path,location).href }
  if (viaDirectory) runInNewContext(entry,{location:Object.assign(location,{replace})})
  runInNewContext(boot,{
    location, history:{replaceState:(_state,_title,path)=>replace(path)},
    document:{documentElement:{classList:flags}},
    matchMedia:()=>({matches:false}), setTimeout:()=>{}
  })
  return {location, flags}
}

test('Chat refresh retains query and reading pane before startup without touching tab storage',()=>{
  for(const suffix of ['', '#research/pact', '?layout=side&item=a%20b&item=3#blog/tinyvit', '?__yko_chat=1&x=3#embed/apps/newsletter/']) {
    const {location,flags}=simulate('/chat/'+suffix,true)
    assert.equal(location.href,origin+'/chat'+suffix)
    assert.equal(new URL('home-guide.js',location).href,origin+'/home-guide.js')
    assert.deepEqual([...flags],['chat-open'])
  }
})
test('Direct Worker chat, normal home and portfolio routes are unchanged',()=>{
  for(const [path,flag] of [['/chat','chat-open'],['/?layout=side','home-entry'],['/?__yko_chat=10#about','section-entry']]){
    const {location,flags}=simulate(path,false)
    assert.equal(location.href,origin+path)
    assert.deepEqual([...flags],[flag])
  }
})

test('Questions retain an addressable source on refresh without forcing the mobile reader open',()=>{
  const links = new Set(JSON.parse(readFileSync(new URL('../chat-backend/worker/corpus.json',import.meta.url))).map(r=>r.href))
  for(const href of [...links,'#blog/pact','#blog/coast','#blog/tinyvit/section/demo','#writing/geo-harness']){
    if(!href.startsWith('#'))continue
    const path=routeFor(href)
    const {location,flags}=simulate('/chat/?layout=side#ask/'+path,true)
    assert.equal(askedPage(location),path)
    assert.equal(location.search,'?layout=side')
    assert.equal(routeFor(location.hash),'home')
    assert.ok(links.has(readingKey('#'+path)),href)
    assert.ok(flags.has('chat-open'))
  }
})

test('Only contextual chat routes provide a page to the composer',()=>{
  for(const u of ['/#ask/about','/chat','/chat#about','/chat#ask/','/chat#ask/https://example.org','/chat#ask/blog/../contact','/chat#ask/embed/apps/p2imap/']){
    assert.equal(askedPage(new URL(u,origin)),'')
  }
  assert.equal(readingKey('#blog/pact'),'#research/pact')
  assert.equal(readingKey('#blog/coast'),'#research/coast')
  assert.equal(readingKey('#blog/tinyvit'),'#blog/tinyvit')
})
