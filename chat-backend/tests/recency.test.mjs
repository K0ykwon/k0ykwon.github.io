import {test} from 'node:test'
import assert from 'node:assert/strict'
import {retrieve} from '../worker/retrieve.mjs'
import {fuse} from '../worker/fusion.mjs'

function issue(date, topic, headline) {
  const id='news-'+date+'-'+topic
  return {id,title:headline,href:'#'+id,text:date+' '+topic+' Newsletter 뉴스레터 '+headline}
}
const docs=[
  issue('2026-11-25','ai','latest AI 뉴스레터 artificial intelligence 최신 서비스'),
  issue('2026-11-24','dev','newest development 개발 뉴스레터 소프트웨어'),
  issue('2026-11-23','qpu','quantum QPU 오늘의 양자 뉴스레터'),
  issue('2026-12-18','qpu','Measurement'),
  issue('2026-12-17','dev','Build tools'),
  issue('2026-12-18','ai','Camera motion'),
  issue('2026-12-16','dev','Types'),
  {id:'newsletter',title:'Newsletter',href:'#archive',text:'뉴스레터 최신 소식'},
  {id:'writing',title:'Writing',href:'#writing',text:'Writing and articles'}
]
const urls=(query,prior)=>retrieve(docs,[],query,prior).map(hit=>hit.url)

test('Recency ranks newsletter release dates first, including every topic on the newest day',()=>{
  for(const query of ['가장 최신 뉴스레터', 'today’s news', 'newest newsletter']){
    const hits=urls(query)
    assert.deepEqual(hits.slice(0,2).sort(),[docs[5].href,docs[3].href])
    assert.equal(hits[2],docs[4].href)
    assert.equal(hits[3],docs[6].href)
  }
})

test('Specific newsletter topics use the latest available issue in that category',()=>{
  for(const [query,index] of [['최신 AI 뉴스레터',5],['recent artificial intelligence newsletter',5],
    ['개발 뉴스레터 최신호',4],['newest dev digest',4],['오늘의 양자 소식',3],['latest QPU newsletter',3]]){
    const lexical=retrieve(docs,[],query)
    assert.equal(lexical[0].url,docs[index].href,query)
    assert.match(lexical[0].text,/^2026-12-1[78]/)
    const scores=docs.map((_,i)=>i<3 ? .73 : .19)
    assert.equal(fuse(docs,[],lexical,scores,query)[0].url,docs[index].href,query)
  }
  assert.equal(urls('가장 최근?', 'Dev 뉴스레터')[0],docs[4].href)
})

test('A named subject without a recency request can still retrieve an older issue',()=>{
  assert.equal(urls('AI 뉴스레터 서비스').find(url=>url.startsWith('#news-')),docs[0].href)
  assert.equal(urls('writing')[0],docs[8].href)
})
