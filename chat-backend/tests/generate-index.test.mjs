import {test} from 'node:test'
import assert from 'node:assert/strict'
import {POSTS,ENGLISH_POSTS} from '../../content/posts/index.js'
import {publications} from '../../content/research/index.js'
import {generateIndex} from '../scripts/generate-index.mjs'

const {corpus,chunks}=await generateIndex()
const byId=new Map(corpus.map(row=>[row.id,row]))
const contentFor=id=>chunks.filter(c=>c.id===id).map(c=>c.text).join(' ')

test('Generated records are reproducible, bounded and refer only to public documents',async()=>{
  assert.deepEqual(await generateIndex(),{corpus,chunks})
  assert.equal(byId.size,corpus.length)
  for(const row of [...corpus,...chunks]){
    assert.ok(byId.has(row.id))
    assert.ok(row.title.trim() && row.text.trim())
    assert.ok(row.text.length <= (row.href?1700:1500))
    assert.doesNotMatch(row.text,/<\/?(?:a|div|svg|script|span|h[1-6]|strong|td|p|img)\b/i)
    if(row.href)assert.match(row.href,/^(?:#[a-z0-9/_-]+|https:\/\/k0ykwon\.github\.io\/apps\/[a-z0-9-]+\/)$/)
  }
})

test('Every current post is indexed in publication order with both locale variants',()=>{
  const writing=corpus.filter(r=>r.href.startsWith('#blog/') || POSTS.some(p=>p.kind==='ongoing'&&p.slug===r.id))
  assert.deepEqual(writing.map(r=>r.id),POSTS.map(p=>p.slug))
  for(const p of POSTS){
    const doc=byId.get(p.slug)
    assert.equal(doc.href,(p.kind==='ongoing'?'#research/':'#blog/')+p.slug)
    assert.ok(doc.text.includes(p.published))
    const text=contentFor(p.slug)
    for(const variant of [p,ENGLISH_POSTS[p.slug]].filter(Boolean)){
      for(const section of variant.sections)assert.ok(text.includes(section.title),p.slug+' '+section.title)
    }
  }
})

test('Reward Model includes section bodies, prefaces and equations, not just metadata',()=>{
  const one=contentFor('reward-model-01')
  assert.match(one,/공정한 주사위 두 개/)
  assert.match(one,/Reward Model이 왜 필요한지/)
  assert.match(one,/fair dice/i)
  assert.match(one,/\\mathcal L/)
  assert.match(contentFor('reward-model-02'),/CoT-GenRM/)
  assert.match(contentFor('reward-model-03'),/GRPO/)
  assert.match(contentFor('reward-model-04'),/Who Rewards the Reward Model/)
})

test('Research details and demos, About, projects and interactions use public source content',()=>{
  for(const {slug,article} of publications){
    assert.ok(byId.get(slug).text.includes(article.approach.en))
    assert.ok(contentFor(slug).includes(article.approach.ko))
    assert.equal(byId.get(slug+'-demo').href,'#research/'+slug+'/demo')
    assert.ok(contentFor(slug+'-demo').length>0)
  }
  assert.match(byId.get('about').text,/Subtle perturbations/)
  assert.match(contentFor('about'),/Technical Skills/)
  assert.match(contentFor('about'),/기술 스택/)
  assert.doesNotMatch(contentFor('about'),/SamoAI-InstagramTracker/)
  assert.match(contentFor('profile'),/Yonsei Medisys Lab/)
  assert.match(contentFor('profile'),/SamoAI-InstagramTracker/)
  assert.match(contentFor('profile'),/연구 경력/)
  assert.match(contentFor('profile'),/실무 경력/)
  assert.match(byId.get('awards').text,/\.pdf/)
  assert.match(byId.get('software').text,/MINEY/)
  assert.match(byId.get('software').text,/AI Document Assistant/)
  assert.match(byId.get('software').text,/Technology Newsletter/)
  assert.match(byId.get('p2i').text,/PtwoI\/p2i-core/)
  assert.doesNotMatch(byId.get('p2i').text,/MINEY|AI Document Assistant|Newsletter/)
  assert.match(byId.get('contact').text,/@yonsei\.ac\.kr/)
  assert.match(contentFor('about'),/Pip visits Ping/)
  assert.match(byId.get('pact').text,/20\.7%/)
  assert.match(byId.get('coast').text,/1,000 outputs/)
})

test('Research search distinguishes the submitted manuscript, seminar records and ongoing notes',()=>{
  const overview=byId.get('research').text
  assert.match(overview,/ACL Rolling Review · Submitted Oct 2026 · Parent Resolution/)
  assert.match(overview,/Defense M&S Seminar · Oral presentation · 2026 · Evidence-Preserving/)
  assert.match(overview,/From Scenarios to Dynamic Graphs and Persona Banks/)
  assert.match(overview,/Coherent Outcome Aggregation/)
  const details=contentFor('research')
  assert.match(details,/민간 영향 시뮬레이션/)
  assert.match(details,/국방 M&S 입력을 위한 역사 전투기록/)
  assert.match(details,/2026년 10월 투고/)
  assert.match(details,/Yunbo Shim, Youngkwon Ko, Seayul Choi, JinYeong Bak/)
})

test('The portfolio assistant points to local bilingual research overviews',()=>{
  for(const slug of ['parent-resolution','civilian-impact-2026','defense-ms-records-2026']){
    assert.equal(byId.get(slug).href,'#research/'+slug)
    assert.match(contentFor(slug),/연구 개요/)
    assert.match(contentFor(slug),/Youngkwon Ko/)
  }
  assert.doesNotMatch(contentFor('research'),/shimyunbo\.com/)
})
