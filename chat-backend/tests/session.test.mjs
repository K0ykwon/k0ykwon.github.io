import {test} from 'node:test'
import assert from 'node:assert/strict'
import {restore,remember,context} from '../../session.js'
const turn = i => ({message:'질문'+i,answer:'답변'+i,companion:i===0?'Ping':'Pip',sources:[],files:[],mode:'auto'})
test('A name can retrieve a speaker from before the 8-turn window',()=>{
  const turns=Array.from({length:12},(_,i)=>turn(i))
  assert.equal(context(turns)[0].content,'질문4')
  for(const q of ['핑이 무슨 말 했어?','Ping이 뭐랬어?']){
    const h=context(turns,q)
    assert.equal(h.length,16)
    assert.deepEqual(h[1],{speaker:'Ping',role:'assistant',content:'답변0'})
    assert.equal(h.at(-1).speaker,'Pip')
  }
  assert.ok(context(turns.map(t=>({...t,answer:'한'.repeat(5000)}))).reduce((n,m)=>n+m.content.length,0)<=32000)
})
test('Tab persistence preserves attribution, strips raw attachments and wipes on reset',()=>{
  const cache=new Map()
  globalThis.sessionStorage={setItem:(k,v)=>cache.set(k,v),getItem:k=>cache.get(k),removeItem:k=>cache.delete(k)}
  remember([{...turn(0),files:['memo.txt',{data:'PRIVATE'}]}],'ko','auto')
  assert.equal(restore().turns[0].companion,'Ping')
  assert.ok(!JSON.stringify(restore()).includes('PRIVATE'))
  remember([],'ko','auto')
  assert.equal(restore(),null)
})
