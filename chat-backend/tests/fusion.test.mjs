import test from 'node:test'
import assert from 'node:assert/strict'
import {fuse} from '../worker/fusion.mjs'
import {retrieve} from '../worker/retrieve.mjs'

const doc = (id, text = 'Overview for '+id) => ({id, title:id.toUpperCase(), href:'#'+id, text})
const hit = ({title,href:url,text}) => ({title,url,text})
const docs = [doc('reward-model'), doc('pact'), doc('coast')]
const parts = [
  {id:'reward-model', text:'A comparison of two candidate answers.'},
  {id:'reward-model', text:'A model learns which answer a human rater prefers.'},
  {id:'pact', text:'Phase-aware compression.'}
]
const urls = rows => rows.map(row=>row.url)

test('A cross-language hit can be selected solely through the best passage embedding',()=>{
  const query='사람이 더 좋아하는 대답은 어떻게 학습하지?'
  const lexical=retrieve(docs,parts,query)
  assert.deepEqual(lexical,[])
  const result=fuse(docs,parts,lexical,[-1,.31,.13,.55,.66,.18],query)
  assert.deepEqual(urls(result),['#reward-model'])
  assert.match(result[0].text,/human rater/)
  assert.doesNotMatch(result[0].text,/comparison of two/)
  assert.deepEqual(Object.keys(result[0]).sort(),['text','title','url'])
})

test('RRF rewards agreement and retains both lexical evidence and the winning semantic passage',()=>{
  const lexical=[hit(docs[1]),{...hit(docs[0]),text:'Lexical evidence'}]
  const result=fuse(docs,parts,lexical,[.1,-1,.58,.45,.56,-1],'What were the results?')
  assert.deepEqual(urls(result),['#reward-model','#coast','#pact'])
  assert.match(result[0].text,/Lexical evidence/)
  assert.match(result[0].text,/human rater/)
  assert.equal(lexical[1].text,'Lexical evidence')
})

test('Missing, misaligned, invalid or weak dense scores preserve the lexical retrieval',()=>{
  const lexical=[hit(docs[2])]
  for(const scores of [undefined,[],[.89,.93],[-1,NaN,Infinity],[.12,.04,.21]]){
    assert.deepEqual(fuse(docs,[],lexical,scores,'follow up'),lexical)
  }
  assert.deepEqual(fuse(docs,[],[],[.19,.11,.1],'off topic'),[])
})

test('Ties are deterministic and duplicate URLs get only one vote per ranking',()=>{
  const alias={...doc('alternate'),href:'#pact'}
  const corpus=[...docs,alias]
  const scores=new Float32Array([.6,.6,.6,.6])
  assert.deepEqual(urls(fuse(corpus,[],[],scores,'question')),['#reward-model','#pact','#coast'])
  const result=fuse(corpus,[],[hit(docs[1]),hit(alias)],scores,'question')
  assert.deepEqual(urls(result),['#pact','#reward-model','#coast'])
})

test('A direct page, newest newsletter or interactive demo lookup keeps its first lexical hit',()=>{
  for(const [first,query] of [
    [doc('pact'),'PACT?'],
    [{...doc('abc'),title:'Reward Model 01'},'Reward Model 01'],
    [doc('news-2026-12-18-ai'),'최신 뉴스레터'],
    [doc('ship-fire-smoke-demo'),'show the demo']
  ]){
    const corpus=[first,doc('other')]
    const result=fuse(corpus,[],corpus.map(hit),[.12,.63],query)
    assert.equal(result[0].url,first.href)
  }
})

test('Bound URLs and excerpts even with many results and missing document vectors',()=>{
  const corpus=Array.from({length:12},(_,i)=>doc('item-'+i,'intro '.repeat(500)))
  const chunks=[{id:'removed',text:'unlinked'}, {id:'item-3', text:'semantic '.repeat(400)}]
  const result=fuse(corpus,chunks,corpus.slice(0,7).map(hit),[...corpus.map(()=>.65),.95,.73],'broad question')
  assert.equal(result.length,7)
  assert.equal(new Set(urls(result)).size,7)
  for(const row of result)assert.ok(row.text.length<=1700)
  const text=result.find(row=>row.url==='#item-3').text
  assert.match(text,/semantic/)
  assert.match(text,/intro/)
})

test('Strong semantic-only results break rank ties against incidental word matches',()=>{
  const query='사람이 좋아하는 답변을 학습시키는 방법'
  const lexical=[hit(docs[1])]
  const strong=fuse(docs,[],lexical,[.58,.15,.1],query)
  const weak=fuse(docs,[],lexical,[.28,.15,.1],query)
  assert.equal(strong[0].url,'#reward-model')
  assert.equal(weak[0].url,'#pact')
})
