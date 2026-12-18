import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {database} from './quota-db.mjs'
import {createSearch} from '../worker/hybrid.mjs'
import {fuse} from '../worker/fusion.mjs'
import {retrieve} from '../worker/retrieve.mjs'

const docs={schema:1,corpus:[
  {id:'one',href:'#blog/one',title:'Preferences',text:'Learning from comparisons'},
  {id:'two',href:'#blog/two',title:'Trees',text:'Branching paths'}
],chunks:[{id:'one',title:'Example',text:'Two human ratings'}]}

function setup(t,snapshot=docs){
  const {env}=database(t)
  let now=1797560000000
  t.mock.method(Date,'now',()=>now)
  const harness={env,snapshot,requests:[],reads:0,fail:false,advance:()=>{now+=190000}}
  const key='placeholder'
  env.OPENAI_API_KEY=key
  function response(text,index){
    const row=new Float32Array(512)
    row[/^Trees/.test(text)?1:0]=1
    return {index,embedding:Buffer.from(row.buffer).toString('base64')}
  }
  t.mock.method(globalThis,'fetch',async(url,opt)=>{
    if(url.startsWith('https://raw.githubusercontent.com/')){
      assert.equal(opt.headers,undefined)
      harness.reads++
      return Response.json(harness.snapshot)
    }
    assert.equal(url,'https://api.openai.com/v1/embeddings')
    const {model,dimensions,input}=JSON.parse(opt.body)
    assert.equal(model,'text-embedding-3-small')
    assert.equal(dimensions,512)
    harness.requests.push(input)
    if(harness.fail)return new Response(null,{status:429})
    return Response.json({data:input.map(response).reverse()})
  })
  return harness
}
const build=()=>createSearch(docs,retrieve,fuse)

test('Real SQLite round trip, semantic-only retrieval, warm reuse, no query persisted',async t=>{
  const h=setup(t),run=build()
  const q='사람이 선호하는 대답은?'
  const res=await run(h.env,q,'private conversation')
  assert.equal(res.headers['X-Portfolio-Retrieval'],'hybrid')
  assert.equal(res.headers['X-Portfolio-Index'].split('-')[0],'github')
  assert.equal(res.records[0].url,'#blog/one')
  assert.equal(h.requests[0].length,3)
  assert.deepEqual(h.requests[1],[q])
  assert.ok(!JSON.stringify(h.requests).includes('private conversation'))
  await build()(h.env,'other visitor')
  assert.equal(h.reads,1)
  assert.equal(h.requests.length,3)
  const rows=await h.env.DB.batch(['rag_manifest','rag_vectors'].map(table=>h.env.DB.prepare('SELECT * FROM '+table).bind()))
  assert.equal(rows[1].results.length,3)
  assert.ok(!JSON.stringify(rows).includes(q))
})

test('Refresh reuses identical text, replaces edited passages, drops deleted pages and rejects unsafe data',async t=>{
  const h=setup(t),run=build()
  await run(h.env,'Trees')
  h.snapshot={schema:1,corpus:[docs.corpus[0]],chunks:[{...docs.chunks[0],text:'Changed passage'}]}
  h.advance()
  const result=await run(h.env,'Trees','','#blog/one','en')
  assert.equal(h.requests[2].length,1)
  assert.match(h.requests[2][0],/Changed passage/)
  assert.equal(result.records.length,1)
  assert.match(result.records[0].text,/Currently open.*Learning/s)
  assert.match(result.records[0].text,/Changed passage/)
  h.snapshot={...docs,corpus:[{...docs.corpus[0],href:'https://example.org/other'}]}
  h.advance()
  const stale=await build()(h.env,'Preferences')
  assert.match(stale.headers['X-Portfolio-Index'],/^stale-/)
  assert.deepEqual(stale.records.map(r=>r.url),['#blog/one'])
})

test('A failed embedding call preserves lexical results and the open page with full passages',async t=>{
  const h=setup(t)
  h.fail=true
  const res=await build()(h.env,'Trees','','#blog/one','ko')
  assert.equal(res.headers['X-Portfolio-Retrieval'],'lexical')
  assert.deepEqual(res.records.map(r=>r.url),['#blog/one','#blog/two'])
  assert.match(res.records[0].text,/Two human ratings/)
  assert.deepEqual(h.requests.map(b=>b.length),[3])
})

test('Concurrent cold starts do not pay twice for the same public document batch',async t=>{
  const h=setup(t)
  await Promise.all([build()(h.env,'First'),build()(h.env,'Second')])
  assert.equal(h.requests.filter(b=>b.length>1).length,1)
})

test('The production index fits the cache, fills batches, and reopens across worker instances',async t=>{
  const read=name=>JSON.parse(readFileSync(new URL('../worker/'+name+'.json',import.meta.url)))
  const corpus=[...read('corpus'),...read('newsletter')], chunks=read('chunks')
  const h=setup(t,{schema:1,corpus,chunks})
  const pending=[]
  const first=await build()(h.env,'Reward Model',null,'#blog/reward-model-01','ko',{waitUntil:p=>pending.push(p)})
  assert.match(first.headers['X-Portfolio-Index'],/^github-/)
  assert.equal(first.records[0].url,'#blog/reward-model-01')
  assert.ok(first.records[0].text.length>2000 && first.records[0].text.length<12100)
  await Promise.all(pending)
  const before=h.requests.length
  const fresh=await build()(h.env,'TinyViT')
  const size=corpus.length+chunks.length
  assert.equal(fresh.headers['X-Portfolio-Vectors'],size+'/'+size)
  assert.equal(h.requests.length,before+1)
  assert.equal(h.reads,1)
  assert.equal(fresh.records[0].url,'#blog/tinyvit')
})

test('Recommend a direct post instead of citing the writing archive, while retaining archive queries',async t=>{
  const h=setup(t,{...docs,corpus:[...docs.corpus,{id:'writing',href:'#writing',title:'Writing',text:'Archive of preferences and comparisons'}]})
  const search=build()
  for(const q of ['이런 게시글을 한 편만 추천해줘','Recommend an article on preferences']){
    const {records}=await search(h.env,q)
    assert.ok(records.some(r=>r.url==='#blog/one'))
    assert.ok(records.every(r=>r.url!=='#writing'))
  }
  assert.ok((await search(h.env,'전체 게시글 목록')).records.some(r=>r.url==='#writing'))
})

test('Post recommendations rank within posts before either top-k cutoff and keep vector offsets',async t=>{
  const other=Array.from({length:10},(_,i)=>({id:'news-'+i,title:'Preferences',text:'Preferences and comparisons',href:'https://k0ykwon.github.io/apps/newsletter/'+i+'/'}))
  const h=setup(t,{...docs,corpus:[...other,...docs.corpus],chunks:[{id:'news-0',title:'Ratings',text:'Two ratings'},...docs.chunks]})
  const run=build()
  const {records}=await run(h.env,'Recommend an article on preferences and comparisons')
  assert.deepEqual(records.map(r=>r.url),['#blog/one'])
  const news=await run(h.env,'Recommend a newsletter article on preferences')
  assert.ok(news.records.some(r=>r.url.includes('/newsletter/')))
  const second=await run(h.env,'Trees: suggest a blog post')
  assert.equal(second.records[0].url,'#blog/two')
})

test('A Korean paraphrase still retrieves the relevant blogs if semantic search is down',async t=>{
  const read=name=>JSON.parse(readFileSync(new URL('../worker/'+name+'.json',import.meta.url)))
  const corpus=[...read('corpus'),...read('newsletter')], chunks=read('chunks')
  const h=setup(t,{schema:1,corpus,chunks})
  h.fail=true
  const result=await build()(h.env,'이유를 글로 직접 쓰며 두 대답 중 승자를 가리는 방법을 다룬 게시글을 한 편만 링크와 함께 추천해줘. 두 문장으로.')
  assert.ok(result.records.some(r=>r.url==='#blog/reward-model-02'))
  assert.ok(result.records.every(r=>r.url.startsWith('#blog/')))
})
