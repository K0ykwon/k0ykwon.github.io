import { test } from 'node:test'
import assert from 'node:assert/strict'
import {database} from './quota-db.mjs'
import '../scripts/build-api.mjs'
const {default:worker} = await import('../dist/api/index.js')

const origin = 'https://k0ykwon.github.io'
const url = 'https://api.example/api/chat'
const body = JSON.stringify({message:'Hello!', history:[], files:[], mode:'auto', companion:'Ping'})
const headers = {origin, 'Content-Type':'application/json','X-Chat-Visitor':'a'.repeat(32)}
const post = (env, overrides={}) => worker.fetch(new Request(url,{method:'POST',headers,body,...overrides}), env)
const env = { OPENAI_API_KEY:'test-placeholder', QUOTA_SALT:'test-salt' }

test('Preflight allows only the portfolio and rejects malformed requests before quota or model use', async t=>{
  const preflight = await worker.fetch(new Request(url,{method:'OPTIONS',headers:{origin}}),env)
  assert.equal(preflight.status,204)
  assert.equal(preflight.headers.get('access-control-allow-origin'),origin)
  assert.match(preflight.headers.get('access-control-allow-headers'), /X-Chat-Visitor/i)
  for(const value of ['',origin+'.example.org','null']){
    const r=await post(env,{headers:{...headers,origin:value}})
    assert.equal(r.status,403)
    assert.equal(r.headers.get('access-control-allow-origin'),null)
  }
  assert.equal((await post(env,{body:'{}'})).status,400)
  assert.equal((await post(env,{headers:{...headers,'X-Chat-Visitor':'oops'}})).status,400)
  assert.equal((await post(env)).status,503)
})

test('Minute and daily limits reject before model calls and preserve streaming and CORS', async t=>{
  const {env:{DB}, rows}=database(t)
  const start=Date.parse('2026-12-18T09:00:00+09:00')
  let now=start
  t.mock.method(Date,'now',()=>now)
  const fetch=t.mock.method(globalThis,'fetch',async()=>new Response('data: '+JSON.stringify({
    type:'response.completed',response:{status:'completed',output:[{type:'message',content:[{type:'output_text',text:'Hi!'}]}]}
  })+'\n\n',{headers:{'Content-Type':'text/event-stream'}}))
  const attempt=()=>post({...env,DB})
  for(let burst=0;burst<10;burst++){
    now=start+burst*60_000
    for(let n=0;n<10;n++){
      const r=await attempt()
      assert.equal(r.status,200)
      assert.equal(r.headers.get('access-control-allow-origin'),origin)
      assert.match(r.headers.get('content-type'),/ndjson/)
      assert.match(await r.text(),/"answer":"Hi!"/)
    }
    now+=59_999
    const r=await attempt()
    assert.equal(r.status,429)
    assert.equal(r.headers.get('access-control-allow-origin'),origin)
    assert.deepEqual(await r.json(),{error:burst===9?'limit_day':'limit_minute'})
    assert.equal(fetch.mock.callCount(),10*(burst+1))
    assert.equal(rows()[0].attempts,10*(burst+1))
  }
  now++
  assert.deepEqual(await (await attempt()).json(),{error:'limit_day'})
  assert.equal(fetch.mock.callCount(),100)
})
