import {test} from 'node:test';
import assert from 'node:assert/strict';
import {homeRig} from '../portfolio/characters/home.js';
import {resetCues,titlePose,coverPose,attention} from '../portfolio/characters/cues.js';

function stage({actors,crop}) {
  const scene={actors:actors.map(a=>({...a,start:-10,x:0,y:0})),crop,
    stage:{getBoundingClientRect:()=>({left:25,top:100,width:crop[2]/3,height:crop[3]/3})}};
  resetCues(scene,true);
  return scene;
}
function check(pose,art) {
  for(const [key,value] of Object.entries(pose)) {
    const [joint,attr]=key.split(':');
    assert.ok(art.includes('joint="'+joint+'"') || art.includes('id="'+joint+'"'),key);
    assert.doesNotMatch(String(value),/NaN|Infinity|undefined|null/);
    if(attr==='opacity') assert.ok(value>=0 && value<=1);
  }
}
const state=t=>({t,u:10,x:0,y:0,active:0,blink:0});

test('Entrances and soft landings use existing joints and finish at rest',async()=>{
  for(const page of ['about','research','software','writing','contact']) {
    const scene=stage((await import('../portfolio/characters/'+page+'.js')).default);
    const lead=scene.actors.find(a=>a.entry);
    assert.equal(lead.entry,1);
    for(const actor of scene.actors) for(let frame=0;frame<=96;frame++) {
      actor.bump=frame<60?Math.sin(Math.PI*frame/60):0;
      check(titlePose(actor,state(frame/60)),actor.art);
    }
    const at=(t,entry)=>titlePose({...lead,entry},state(t));
    assert.notDeepEqual(at(.41,1),at(.41,0));
    assert.deepEqual(at(1.6,1),at(1.6,0));
    scene.seen=true;
    resetCues(scene,true);
    assert.ok(lead.entry>0 && lead.entry<1);
    assert.deepEqual(at(1.1,lead.entry),at(1.1,0));
    resetCues(scene,false);
    assert.ok(scene.actors.every(a=>!a.entry && !a.watch && !a.bump));
  }
});

test('Pip watches a lifted Ping, ducks once on contact and yields to the visit',()=>{
  const scene=stage({crop:[0,0,1586,992],actors:['peek','hop'].map(key=>({key,box:homeRig.outlines[key]}))});
  const [pip,ping]=scene.actors;
  const guest={phase:'held',x:145,y:270,hostX:145,hostY:278,home:{unit:1/3}};
  const tick=t=>attention(scene,t,.06,{stateFor:a=>a===ping?guest:null},false);
  tick(1);
  assert.ok(Math.hypot(pip.watch.x-360,pip.watch.y-510)<1e-6);
  assert.ok(pip.peek>0);
  const original=homeRig.pose(1);
  const pose=coverPose({...original},pip,ping);
  assert.notEqual(pose.pHead,original.pHead);
  pip.partner=ping;
  guest.phase='approach';
  tick(2);
  tick(2.18);
  assert.equal(pip.bump,1);
  check(coverPose(pose,pip,ping),Object.values(homeRig.art).join(''));
  tick(2.5);
  assert.equal(pip.bump,0);
  guest.phase='meet';
  tick(3);
  assert.equal(pip.watch,null);
});

test('Scope tracks a passing character, then settles. Pointer activity ends a glance.',async()=>{
  const scene=stage((await import('../portfolio/characters/research.js')).default);
  const [observer,chart]=scene.actors;
  let guest={phase:'run',x:180,y:101};
  const tick=(t,quiet=true)=>attention(scene,t,.05,{stateFor:a=>a===chart?guest:null},quiet);
  tick(.5);
  assert.ok(observer.aim<0 && !observer.entry);
  check(titlePose(observer,state(.5)),observer.art);
  guest.y=197;
  tick(.6);
  tick(.7);
  assert.ok(observer.aim>0);
  guest=null;
  for(let k=0;k<30;k++) tick(1+.05*k);
  assert.equal(observer.aim,0);
  tick(22);
  tick(22.4);
  assert.equal(scene.actors.filter(a=>a.watch).length,2);
  tick(22.5,false);
  assert.ok(scene.actors.every(a=>!a.watch));
});
