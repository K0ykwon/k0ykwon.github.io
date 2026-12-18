import test from 'node:test';
import assert from 'node:assert/strict';
import {trainingFlow} from '../content/posts/reward-flows.js';
import {exampleState,routeForExample,wirePath} from '../blog/training-flow.js';
import {preparePage} from '../portfolio/reader.js';

const keys = ['rlhf','star','reason'];
test('The three training graphs have matching, reachable nodes in both languages',()=>{
  for(const key of keys) {
    const ko=trainingFlow(key,'ko'), en=trainingFlow(key,'en');
    const ids=flow=>flow.stages.flatMap(s=>s.nodes.map(n=>n.id));
    assert.equal(ko.stages.length,3);
    assert.deepEqual(ids(ko),ids(en));
    assert.deepEqual(ko.edges,en.edges);
    assert.doesNotMatch(JSON.stringify(en),/[가-힣]/);
    const nodes=ko.stages.flatMap(s=>s.nodes);
    const names=new Set(ids(ko));
    assert.equal(names.size,nodes.length);
    for(const n of nodes){
      assert.match(n.detail,/[가-힣]/);
      if(n.from)assert.ok(names.has(n.from));
    }
    for(const [a,b] of ko.edges)assert.ok(names.has(a)&&names.has(b));
    for(const value of [0,1]){
      const route=routeForExample(key,nodes,value);
      const reached=new Set([route[0]]);
      for(const id of route.slice(1)){
        assert.ok(ko.edges.some(([a,b])=>b===id&&reached.has(a))||reached.has(nodes.find(n=>n.id===id).from));
        reached.add(id);
      }
    }
  }
  const all=key=>trainingFlow(key,'en').stages.flatMap(s=>s.nodes);
  assert.equal(all('rlhf').find(n=>n.id==='policy').from,'sftModel');
  assert.equal(all('reason').find(n=>n.id==='student').from,'base');
});

test('Bradley–Terry preferences reproduce the score-gap table',()=>{
  const results=[-3,-2,-1,0,1,2,3].map(v=>exampleState('rlhf',v).probability.toFixed(2));
  assert.deepEqual(results,['4.74','11.92','26.89','50.00','73.11','88.08','95.26']);
});
test('STaR follows just the selected verdict and returns to GenRM after tuning',()=>{
  const star=trainingFlow('star','en'), nodes=star.stages.flatMap(s=>s.nodes);
  assert.deepEqual(routeForExample('star',nodes,0),['pairs','judge','decision','check','keep','set','tune','updated']);
  assert.deepEqual(routeForExample('star',nodes,1),['pairs','judge','decision','check','drop']);
  assert.ok(star.edges.some(([a,b,type])=>a==='updated'&&b==='judge'&&type==='loop'));
});
test('Sample filtering and hard-case mining differ for all wrong answers',()=>{
  for(let mask=0;mask<16;mask++){
    const {hits,update,mine}=exampleState('reason',mask);
    assert.equal(hits,mask.toString(2).split('1').length-1);
    assert.equal(update,mask!==0&&mask!==15);
    assert.equal(mine,mask!==15);
  }
});
test('The wire geometry stays finite for compact, regular and expanded maps',()=>{
  for(const width of [270,338,620,858,1060]){
    function box(i){
      const x=width*(1+2*Math.floor(i/3))/6, y=90+90*(i%3);
      return {x,y,left:x-(width-126)/6,right:x+(width-126)/6,top:y-30,bottom:y+30};
    }
    for(const key of keys){
      const {edges,stages}=trainingFlow(key,'en'),nodes=stages.flatMap(s=>s.nodes);
      const boxes=Object.fromEntries(nodes.map((n,i)=>[n.id, box(i)]));
      for(const [a,b,type] of [...edges,...nodes.filter(n=>n.from).map(n=>[n.from,n.id,'reuse'])]){
        const [path,dir]=wirePath(boxes[a],boxes[b],type,width,335);
        assert.match(path,/^M/);
        assert.doesNotMatch(path,/undefined|NaN|Infinity/);
        assert.ok(['up','down','left','right'].includes(dir));
      }
    }
  }
});
test('The actual reader exposes each training figure at its original location',async()=>{
  for(const [i,id] of ['feedback','star','judge'].entries()){
    const slug='reward-model-0'+(i+1);
    const prepare=await preparePage('blog/'+slug);
    const html=prepare('en').body;
    assert.match(html.split('id="'+slug+'-'+id+'"')[1].split('</section>')[0],/<figure class="study-flow"/);
    assert.doesNotMatch(html,/<pre\b|data-demo=|\.pdf" download/);
  }
});

test('Reused weights enter the correct node without crossing downstream model boxes',()=>{
  const base={left:30, x:130, y:90, bottom:120};
  const student={x:405, y:280, right:505, bottom:310};
  const [path,side]=wirePath(base,student,'reuse',820,345);
  assert.equal(side,'up');
  assert.ok(path.startsWith('M30 90 H'));
  assert.ok(path.endsWith('V312'));
  const sft={...base, y:280, bottom:310};
  const policy={...student,y:90,right:790};
  const [reuse,dir]=wirePath(sft,policy,'reuse',820,345);
  assert.equal(dir,'left');
  assert.ok(reuse.startsWith('M130 310 V'));
  assert.ok(reuse.endsWith('H792'));
});
