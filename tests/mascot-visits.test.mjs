import {test} from 'node:test';
import assert from 'node:assert/strict';
import {homeRig} from '../portfolio/characters/home.js';
import {duets} from '../portfolio/characters/lines.js';
import {cast} from '../portfolio/characters/cast.js';
import {puppet,poseAway} from '../portfolio/characters/puppet.js';
import {lift,pull,advance} from '../portfolio/characters/physics.js';
import {beginVisit,advanceVisit,endVisit} from '../portfolio/characters/visits.js';

const cover={crop:[0,0,1586,992],actors:['peek','hop'].map(key=>
  ({key,box:homeRig.outlines[key],art:homeRig.art[key]}))};
const pages=[cover];
for(const page of ['about','research','software','writing','contact']) {
  pages.push((await import('../portfolio/characters/'+page+'.js')).default);
}

function release(pair,width) {
  const [a,b]=pair;
  const page=pages.find(p=>p.actors.some(actor=>actor.key===a));
  const [ox,oy,w]=page.crop;
  const actor={...page.actors.find(c=>c.key===a)},friend={...page.actors.find(c=>c.key===b)};
  const unit=page===cover?width/1586:Math.min(830,width-32)/w;
  const point=([ax,ay])=>({ax,ay,x:16+(ax-ox)*unit,y:103+(ay-oy)*unit,unit});
  const host=point(cast[b].anchor);
  const s=lift(cast[a],point(cast[a].anchor),width,840);
  pull(s,host.x,host.y-(width<620?53:0),.03);
  return beginVisit({actor,state:s},friend,host,pair);
}

test('Both turns play in place, then all 32 visits walk and jump back to the starting letter',()=>{
  for(const width of [320,390,1280]) for(const pair of duets) {
    const v=release(pair,width), {s,actor,friend,host}=v;
    const joints=new Set([...puppet(actor.key).matchAll(/data-joint="(\w+)"/g)].map(m=>m[1]));
    const fixed=new Set([...friend.art.matchAll(/(?:data-joint|id)="(\w+)"/g)].map(m=>m[1]));
    assert.equal(s.phase,'approach');
    const turns=[];
    while(v.t<v.depart) {
      const cue=advanceVisit(v,.05,host);
      if(cue) {
        assert.equal(s.phase,'meet');
        if(cue[0]) turns.push([cue[0].key,cue[1]]);
      }
      assert.ok(s.x>=0 && s.x<=width && s.y>=0 && s.y<840);
      for(const [pose,names] of [[v.pose,joints],[v.hostPose,fixed]]) {
        for(const [attr,value] of Object.entries(pose)) {
          assert.ok(names.has(attr.split(':')[0]),attr);
          assert.doesNotMatch(String(value),/NaN|undefined|Infinity/);
        }
      }
      if(cue) assert.doesNotMatch(JSON.stringify(poseAway(actor.key,s)),/NaN|undefined|Infinity/);
    }
    const [a,b,line,reply,hostFirst]=pair;
    assert.deepEqual(turns,[[hostFirst?b:a,line],[hostFirst?a:b,reply]]);
    endVisit(v,true);
    assert.equal(s.phase,'run');
    assert.ok(!actor.partner && !friend.partner && !friend.hostPose);
    let jumped=false;
    for(let i=0;i<600 && s.phase!=='home';i++) {
      if(advance(s,1/90)==='jump') jumped=true;
    }
    assert.ok(jumped && s.phase==='home');
    assert.equal(s.x,s.home.x);
    assert.ok(Math.abs(s.y-s.home.y)<.01);
    assert.equal(s.dir,1);
  }
});

test('Pip joins Ping only after the invitation and a second grab releases the host',()=>{
  const v=release(duets.find(([id])=>id==='peek'),390);
  const {host,actor,friend}=v;
  advanceVisit(v,v.approach+.3,host);
  assert.ok(!v.rim);
  advanceVisit(v,v.answer+2.25-v.t,host);
  assert.ok(v.rim && v.s.x<host.x && v.s.x>host.x-70*host.unit);
  assert.equal(v.pose['reaction:opacity'],1);
  assert.equal(friend.hostPose['yShut:opacity'],1);
  endVisit(v,false);
  assert.ok(!actor.partner && !friend.partner && !friend.hostPose);
  assert.notEqual(v.s.phase,'run');
});
