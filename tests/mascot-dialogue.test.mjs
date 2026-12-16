import test from 'node:test';
import assert from 'node:assert/strict';
import {cast} from '../portfolio/characters/cast.js';
import {voices,duets,greeting} from '../portfolio/characters/lines.js';
import {encounters,closestFriend,exchange,readingTime} from '../portfolio/characters/dialogue.js';

const ids=Object.keys(cast);
test('Each mascot has an English voice for every gesture',()=>{
  assert.deepEqual(Object.keys(voices).sort(),ids.slice().sort());
  assert.equal(new Set(Object.values(voices).map(v=>v.name)).size,17);
  for(const id of ids) {
    const v=voices[id];
    assert.match(v.name,/^[A-Z][a-z]+$/);
    const lines=['tap','more','lift','wait','again','back'].map(event=>v[event]);
    for(const line of lines) {
      assert.match(line,/[a-z]/i);
      assert.doesNotMatch(line,/[가-힣]/);
    }
    assert.equal(new Set(lines).size,6);
  }
  assert.match(greeting,/you’ve met everyone/);
});

test('Each turn gets its own reading time, including the reply and final greeting',()=>{
  const lines=Object.values(voices).flatMap(({name,...gestures})=>Object.values(gestures));
  for(const [,,first,reply] of duets) lines.push(first,reply);
  const times=lines.sort((a,b)=>a.length-b.length).map(readingTime);
  assert.ok(times.every(ms=>ms>=2500 && ms<=3500));
  assert.deepEqual(times,times.slice().sort((a,b)=>a-b));
  assert.ok(times.at(-1)>times[0]);
  assert.equal(readingTime('Just one more pixel.'),2900);
  assert.equal(readingTime('You called?'),2500);
  assert.equal(readingTime(greeting),4500);
});

test('Each visitor gets a distinct exchange with every other mascot on its illustration',async()=>{
  const groups=[['peek','hop']];
  for(const title of ['about','research','software','writing','contact']) {
    const scene=await import('../portfolio/characters/'+title+'.js');
    groups.push(scene.default.actors.map(a=>a.key));
  }
  const used=new Set();
  for(const group of groups) for(const visitor of group) for(const host of ids) {
    const pair=exchange(visitor,host);
    if(visitor===host || !group.includes(host)) {
      assert.equal(pair,undefined);
      continue;
    }
    assert.ok(pair,`${visitor} visiting ${host}`);
    assert.deepEqual(pair.slice(0,2),[visitor,host]);
    const [,,first,reply,hostFirst=false]=pair;
    assert.equal(typeof hostFirst,'boolean');
    for(const line of [first,reply]) {
      assert.match(line,/[a-z]/i);
      assert.doesNotMatch(line,/[가-힣]/);
    }
    assert.notDeepEqual([first,reply],exchange(host,visitor)?.slice(2,4));
    used.add(pair);
  }
  assert.equal(used.size,32);
  assert.equal(duets.length,used.size);
  assert.deepEqual([...used].sort(),[...duets].sort());
});

test('Pip starts both home conversations, with a different joke for each direction',()=>{
  const [,,question,reply,hostFirst=false]=exchange('peek','hop');
  assert.deepEqual([question,reply,hostFirst],['Room for two?','If we squish!',false]);
  assert.deepEqual(exchange('hop','peek').slice(2),['Am I hidden?','I can see both mittens.',true]);
});

test('The original lines remain available in the matching directions',()=>{
  assert.equal(exchange('climb','push')[3],'You called?');
  assert.equal(exchange('read','paper')[3],'Finally!');
  assert.equal(exchange('telescope','chart')[3],'That’s the moon, Cosmo.');
});

test('The release can land on a neighbour by body or fingertip, or miss both',()=>{
  const friends=[{actor:'near',x:160,y:135,radius:46},{actor:'far',x:232,y:130,radius:55}];
  assert.equal(closestFriend([{x:215,y:125}],friends),'far');
  assert.equal(closestFriend([{x:155,y:75},{x:155,y:133}],friends),'near');
  assert.equal(closestFriend([{x:160,y:135},{x:160,y:196}],friends),'near');
  assert.equal(closestFriend([{x:83,y:60}],friends),undefined);
});

test('Completion needs all 17 distinct visitors, persists and merges across tabs',()=>{
  let saved='["bogus","bogus","constructor",27,null]';
  const host={localStorage:{getItem:()=>saved,setItem:(_,value)=>{saved=value;}}};
  const a=encounters(host),b=encounters(host);
  ids.slice(0,16).forEach((id,i)=>(i%2?a:b).meet(id));
  a.meet(ids[0]);
  assert.equal(a.complete,false);
  b.meet(ids[16]);
  assert.equal(b.complete,true);
  assert.deepEqual(JSON.parse(saved),ids);
  assert.equal(encounters(host).complete,true);
  saved='broken';
  assert.equal(encounters(host).complete,false);
});

test('Storage restrictions still allow the hidden greeting in memory',()=>{
  for(const host of [
    {get localStorage(){throw Error('private browsing');}},
    {localStorage:{getItem:()=>null,setItem(){throw Error('no space');}}}
  ]) {
    const visit=encounters(host);
    for(const id of ids) {
      assert.equal(visit.complete,false);
      visit.meet(id);
    }
    assert.equal(visit.complete,true);
  }
});

test('An empty balloon cannot paint a white oval even if still positioned below a speaker', async()=>{
  const {readFile} = await import('node:fs/promises');
  const css = await readFile(new URL('../portfolio/characters/motion.css',import.meta.url),'utf8');
  const rules = [...css.matchAll(/(\.mascot-speech[^{}]*)\{([^{}]*)\}/g)];
  const boxes = rules.filter(([,selector])=>!selector.trim().includes(' '));
  assert.ok(boxes.some(([s])=>s.includes(':not(:empty).below')));
  for (const [,selector,style] of boxes) {
    if (selector.includes(':not(:empty)')) continue;
    assert.doesNotMatch(style,/\b(background|border|padding|min-width)\s*:/,selector);
  }
});
