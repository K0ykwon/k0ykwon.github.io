import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cast} from '../portfolio/characters/cast.js';
import {backdrops} from '../portfolio/characters/backdrops.js';
import {puppet,poseAway} from '../portfolio/characters/puppet.js';
import {lift,pull,drop,advance,sole} from '../portfolio/characters/physics.js';

const keys=['peek','hop'];
for(const scene of ['about','research','software','writing','contact']) {
  const {default:{actors}}=await import('../portfolio/characters/'+scene+'.js');
  keys.push(...actors.map(actor=>actor.key));
}
test('Every idle mascot can be picked up with its own reaction and an empty place to return to',()=>{
  assert.deepEqual(Object.keys(cast).sort(),keys.slice().sort());
  assert.deepEqual(Object.keys(backdrops).sort(),keys.slice().sort());
  const gestures=new Set();
  for(const key of keys) {
    const actor=cast[key];
    const states=[.13,.47,.83].map(t=>actor.hold(t));
    assert.notDeepEqual(states[0],states[1]);
    gestures.add(JSON.stringify(states));
    assert.match(backdrops[key],/<path/);
  }
  assert.equal(gestures.size,17);
});

for(const key of keys) {
  test(key+' can dangle, land nearby, run and dock from either edge',()=>{
    const markup=puppet(key);
    const ids=[...markup.matchAll(/data-joint="([^"]+)"/g)].map(m=>m[1]);
    const joints=new Set(ids);
    assert.equal(joints.size,ids.length);
    const actor=cast[key];
    for(const [width,height,unit] of [[320,568,.22],[390,844,.32],[1366,768,.8],[3840,2160,.82]]) {
      for(const edge of [0,width,width/2]) {
        const home={x:width/2,y:height*.33,unit};
        const s=lift(actor,home,width,height);
        pull(s,edge,-10,.02);
        assert.ok(s.x>=0 && s.x<=width && s.y>=0);
        const check=()=>{
          const pose=poseAway(key,s);
          for(const [prop,v] of Object.entries(pose)){
            assert.ok(joints.has(prop.split(':')[0]),key+' unknown joint '+prop);
            assert.doesNotMatch(String(v),/NaN|undefined|Infinity|null/);
          }
        };
        check();
        for(let i=0;i<72;i++) advance(s,1/90);
        assert.equal(s.phase,'held');
        drop(s);
        const phases=new Set();
        let low=s.y,high=s.y,left=Infinity,right=0;
        for(let i=0;i<690 && s.phase!=='home';i++){
          const phase=advance(s,1/90);
          if(!phases.has(phase)||i%32===0)check();
          phases.add(phase);
          assert.ok(s.x>=0 && s.x<=width);
          assert.ok(s.y>=0 && s.y<=height);
          if(phase==='land') assert.ok(Math.abs(s.y+(actor.base||sole)*s.size-s.ground)<.01);
          if(phase==='fall') high=Math.max(high,s.y);
          if(phase==='run') {left=Math.min(left,s.x); right=Math.max(right,s.x);}
        }
        assert.ok(high>low);
        assert.ok(right-left>8);
        assert.deepEqual([...phases],['fall','land','run','jump','home']);
        assert.equal(s.x,home.x);
        assert.ok(Math.abs(home.y-s.y)<.001);
      }
    }
  });
}

test('A drop right on the floor still lands, takes steps, and comes home',()=>{
  const s=lift(cast.hop,{x:170,y:302,unit:.35},340,585);
  pull(s,170,900,.1);
  drop(s);
  for(let i=0;i<440;i++)advance(s,1/90);
  assert.ok(s.bounces>0 && s.steps>=2);
  assert.equal(s.phase,'home');
});

test('Travelling characters keep the original limbs, antenna and face',()=>{
  // [free or prop-carrying arms, legs]. The peeker's mitts and the hands
  // drawn directly on the map and the book have no separate arm strokes.
  const parts={
    peek:[0,0],hop:[0,2],lean:[2,2],cheer:[2,2],cloud:[1,2],
    telescope:[2,2],chart:[0,2],moon:[2,2],push:[1,2],climb:[2,2],
    crawl:[0,4],underline:[1,2],paper:[2,0],read:[0,2],dash:[2,2],
    deliver:[2,2],hello:[2,2]
  };
  for(const key of keys) {
    const markup=puppet(key);
    const arms=(markup.match(/data-joint="arm[01]0"/g)||[]).length;
    const legs=(markup.match(/data-joint="(?:leg[01]0|toe[0-3])"/g)||[]).length;
    assert.deepEqual([arms,legs],parts[key],key);
  }
  const yellow=puppet('hop');
  assert.doesNotMatch(yellow,/data-joint="(?:arm|hand|grip)/);
  assert.match(yellow,/data-joint="stem"><path [^>]*stroke="#000000"[^>]+\/><ellipse [^>]*fill="#000000"/);
  assert.match(yellow,/rx="7.9" ry="7.45" fill="#fed54c"/);
  assert.match(puppet('peek'),/data-joint="mittL".*data-joint="mittR"/);
});

test('A quick drop and a cross-screen return both have time for distinct strides',()=>{
  for(const actor of Object.values(cast)) for(const x of [52,800,1500]){
    const s=lift(actor,{x:760,y:420,unit:.75},1600,900);
    pull(s,x,s.floor,.05);
    drop(s);
    for(let i=0;i<200 && s.phase!=='run';i++)advance(s,1/90);
    assert.equal(s.phase,'run');
    assert.ok(s.duration>=.78 && s.steps/s.duration<3.2);
    if(x>1400) assert.ok(s.duration>1.5);
  }
});

test('Short local landings and small final hops are independent of window height',()=>{
  for(const profile of Object.values(cast)) {
    for(const [width,height,unit] of [[360,740,.25],[1480,1050,.72],[2560,1640,.85]]) {
      for(const release of [.15,.44,.81]) {
        const s=lift(profile,{x:width*.24,y:height*.37,unit},width,height);
        pull(s,width*.75,height*release,.04);
        const y=s.y;
        drop(s);
        assert.ok(s.floor-y>=24.9 && s.floor-y<=54.01);
        let landed=false;
        for(let i=0;i<720 && s.phase!=='home';i++) {
          advance(s,1/90);
          if(!landed && s.phase==='land') {
            assert.ok(Math.abs(s.y-y)<=54.01);
            landed=true;
          }
          if(s.phase==='jump') assert.ok(Math.abs(s.y-s.home.y)<52);
        }
        assert.equal(landed,true);
        assert.equal(s.phase,'home');
      }
    }
  }
});

test('Coloured limbs stay connected and each running foot has a separate track',()=>{
  for(const [key,profile] of Object.entries(cast)) {
    const svg=puppet(key);
    for(const [,stroke] of svg.matchAll(/data-joint="(?:leg|arm)[01]1" fill="none" stroke="([^"]+)"/g)){
      assert.equal(stroke,profile.color,key);
    }
    if(profile.legs!==2) continue;
    const s=lift(profile,{x:127,y:210,unit:.83},1280,830);
    pull(s,1070,612,.08);
    drop(s);
    for(let i=0;i<650 && s.phase!=='home';i++) {
      advance(s,1/90);
      if(s.phase!=='run') continue;
      const pose=poseAway(key,s);
      const ankle=id=>Number(pose['leg'+id+'1:d'].split('Q')[1].split(' ')[2]);
      assert.ok(ankle(1)-ankle(0)>12,key+' legs crossed');
    }
  }
});

test('The envelope keeps its bent front arm, raised fist and two long legs throughout a trip',()=>{
  const s=lift(cast.dash,{x:165,y:208,unit:.81},1240,750);
  pull(s,1040,465,.06);
  const coords=d=>d.match(/-?\d+(?:\.\d+)?/g).map(Number);
  for(let i=0;i<750 && s.phase!=='home';i++) {
    if(i===135) drop(s);
    const pose=poseAway('dash',s);
    const [ax,ay,,,,,handX,handY]=coords(pose['arm01:d']);
    const [bx,by,,,,,fistX,fistY]=coords(pose['arm11:d']);
    const [lx,ly,,,footX,footY]=coords(pose['leg01:d']);
    const [rx,ry,,,toeX,toeY]=coords(pose['leg11:d']);
    assert.ok(lx<ax && ax<handX && handX<rx && ay>20 && handY>ay);
    assert.ok(bx>rx && by<0 && fistX>bx && fistY<by);
    assert.ok(footX<handX && handX<toeX && footY>ly+25 && toeY>ry+30);
    assert.ok(Math.max(footY,toeY)>77);
    advance(s,1/90);
  }
  assert.equal(s.phase,'home');
});

test('The manuscript arm emerges behind the ribbon and only the near elbow crosses its face',()=>{
  const art=puppet('paper');
  const loop=art.indexOf('fill-rule="evenodd"');
  assert.ok(art.indexOf('data-joint="arm10"')<loop && loop<art.indexOf('data-joint="arm00"'));
  assert.doesNotMatch(art,/data-joint="join1"/);
});

test('The empty telescope reuses the complete instrument without the blue hands',async()=>{
  const {mount,scope}=await import('../portfolio/characters/research.js');
  assert.ok(backdrops.telescope.includes(mount+scope));
  assert.ok(!backdrops.telescope.includes(cast.telescope.color));
});

test('One mouth stays visible independently of blinking, landing and changing expression',()=>{
  const mouthless=new Set(['peek','hop','chart','moon']);
  for(const [key,actor] of Object.entries(cast)){
    const count=mouthless.has(key)?0:1;
    const art=puppet(key);
    assert.equal((art.match(/data-joint="mouth"/g)||[]).length,count,key);
    const s=lift(actor,{x:243,y:290,unit:.8},1320,820);
    pull(s,1000,490,.05);
    for(let i=0;i<800 && s.phase!=='home';i++){
      if(i===320) drop(s);
      const pose=poseAway(key,s);
      if(count) {
        assert.match(pose['mouth:d'],/^M/,key);
        assert.ok(pose['mouth:fill']!=='none'||pose['mouth:stroke-width']>0,key);
      }
      assert.doesNotMatch(pose.face,/scale/,key+' collapsed mouth');
      advance(s,1/90);
    }
  }
});

test('About keeps the height of the red figure when picked up',()=>{
  for(const unit of [.29,.5,.71,.84]){
    const s=lift(cast.lean,{x:145,y:199,unit},1150,755);
    // The illustrated head begins at y=131 and the feet end at y=423.
    const height=(81+s.base)*s.size;
    assert.ok(Math.abs(height/(292*unit)-1)<.08);
  }
});
