import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {homeRig} from '../portfolio/characters/home.js';
import {poseFor,beat} from '../portfolio/characters/drawing.js';

const source=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const styles=readFileSync(new URL('../portfolio/portfolio.css',import.meta.url),'utf8');
const scenes=['about','research','software','writing','contact'];

function check(values,names) {
  for (const [key,value] of Object.entries(values)) {
    const [id,attribute='transform']=key.split(':');
    assert.ok(names.has(id),'Unknown joint '+id);
    assert.ok(['opacity','transform','d'].includes(attribute));
    assert.doesNotMatch(String(value),/NaN|Infinity|undefined|null/);
    if (attribute==='opacity') assert.ok(value>=0 && value<=1);
  }
}

test('The two O cutouts keep their original bounds and mascot poses',()=>{
  assert.match(source,/src="portfolio\/characters\/index\.js(?:\?v=[\w-]+)?"/);
  assert.match(source,/href="portfolio\/characters\/motion\.css(?:\?v=[\w-]+)?"/);
  assert.match(source,/data-motion .*hidden/);
  assert.deepEqual(homeRig.outlines,{peek:[290,485,170,92],hop:[724,716,154,164]});
  const ids=new Set([...Object.values(homeRig.art).join('').matchAll(/id="(\w+)"/g)].map(m=>m[1]));
  for (let frame=0;frame<=140;frame++) for (const look of [-1,0,1]) {
    const t=frame/60;
    check(homeRig.pose(t,{p:t,h:t,px:look,py:look,hx:-look,hy:look,pc:1,hc:1}),ids);
  }
});

const ids = new Set(Object.keys(homeRig.outlines));
for (const page of scenes) {
  const {default:{crop,actors}}=await import('../portfolio/characters/'+page+'.js');
  test(page+' has three independent actions and matching artwork coordinates',()=>{
    const [ox,oy,width,height] = crop;
    assert.ok(styles.includes('--ykr-'+page+'-header-aspect: '+width+' / '+height+';'));
    assert.equal(actors.length,3);
    for (const actor of actors) {
      const {key,box:[x,y,w,h],en,ko}=actor;
      assert.ok(en && ko && !ids.has(key),key);
      ids.add(key);
      assert.ok(x>=ox && y>=oy && x+w<=ox+width && y+h<=oy+height,key);
      const joints=[...actor.art.matchAll(/data-joint="(\w+)"/g)].map(m=>m[1]);
      const names=new Set(joints);
      assert.equal(names.size,joints.length,key);
      const pose=(u,active)=>poseFor(actor,{t:2,u,x:0,y:0,active,blink:0});
      assert.notDeepEqual(pose(6,0),pose(.37,1),key);
      for(let frame=0;frame<=100;frame++) {
        const u=frame/60;
        check(poseFor(actor,{t:u+4,u,x:Math.cos(u*10),y:Math.sin(u*10),
          active:beat(u,0,.22,.87,1.33),blink:beat(u,.03,.08,.11,.20)}),names);
      }
    }
  });
}

test('The resting and waving crescent use a single arm from the shoulder to the fingers',async()=>{
  const {default:{actors}}=await import('../portfolio/characters/research.js');
  const moon=actors.find(actor=>actor.key==='moon');
  const still=readFileSync(new URL('../portfolio/art/research.svg',import.meta.url),'utf8');
  const arm=moon.art.match(/data-joint="hand"><path [^>]*d="([^"]+)"/)[1];
  assert.ok(still.includes('d="'+arm+'"'));
  const xs=arm.match(/-?\d+(?:\.\d+)?/g).filter((_,i)=>i%2===0).map(Number);
  const [angle,pivot]=moon.pose({u:.2,active:1,breath:0,rhythm:1}).hand.match(/-?\d+(?:\.\d+)?/g).map(Number);
  assert.ok(angle>0 && Math.min(...xs)<1230 && Math.max(...xs)>=pivot && pivot>1310);
});

test('Rusty and Pixel keep their full outlines in motion and in the still Software title',async()=>{
  const {default:{actors}}=await import('../portfolio/characters/software.js');
  const {backdrops}=await import('../portfolio/characters/backdrops.js');
  const still=readFileSync(new URL('../portfolio/art/software.svg',import.meta.url),'utf8');
  const [rusty,pixel]=actors;
  for(const actor of [rusty,pixel]){
    assert.ok(actor.art.startsWith(backdrops[actor.key]));
    const live=actor.art.slice(backdrops[actor.key].length);
    const paths=live.replace(/<g data-joint="closed">.*?<\/g>/g,'').match(/<path [^>]+>/g);
    // Compare the resting paths in paint order. Blinking and looking are live only.
    const section=still.split('<g id="'+actor.key+'"')[1].split('\n  </g>')[0];
    assert.deepEqual(section.match(/<path [^>]+>/g),paths);
    const body=paths.find(p=>p.startsWith('<path fill="#000000"'));
    assert.match(body,/stroke="#000000" stroke-width="8"/);
    assert.ok(paths.some(p=>!p.includes('#000000') && p.includes(body.match(/ d="[^"]+"/)[0])));
  }
  const reach=pixel.art.indexOf('data-joint="reach"'),body=pixel.art.indexOf('data-joint="steps"');
  const paws=pixel.art.slice(reach,body).match(/<path [^>]+>/g);
  assert.equal(paws.length,4);
  for(const i of [0,2]){
    assert.match(paws[i],/stroke="#000000" stroke-width="20"/);
    assert.match(paws[i+1],/stroke="#22c9b6" stroke-width="12"/);
    assert.ok(paws[i+1].includes(paws[i].match(/ d="[^"]+"/)[0]));
  }
  for(let frame=0;frame<=90;frame++){
    const u=frame/60;
    const pose=poseFor(pixel,{t:u+1,u,x:0,y:0,active:beat(u,0,.22,.87,1.33),blink:0});
    assert.equal(pose.rim,pose.steps);
  }
});
