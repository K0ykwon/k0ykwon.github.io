import assert from 'node:assert/strict';
import {Battle,ROSTER} from './engine.js';
function run(teams,seed=1248){const b=new Battle(teams,seed);b.start();let skills=0,projectiles=0,collisions=0;for(let i=0;i<10801&&b.state==='running';i++){b.step();for(const u of b.units){assert(Number.isFinite(u.hp));assert(u.hp>=0&&u.hp<=u.d.hp);assert(Number.isFinite(u.body.position.x));assert(Math.hypot(u.body.position.x,u.body.position.z)<16);}for(const e of b.drain()){if(e.type==='skill')skills++;if(e.type==='projectile')projectiles++;if(e.kind==='충돌')collisions++;}}assert.equal(b.state,'finished');return {winner:b.winner,time:b.time,hp:b.units.map(u=>u.hp),skills,projectiles,collisions};}
const defaultTeams=[['tung','tata','pata'],['tete','titi','fusion']];
const first=run(defaultTeams);assert.deepEqual(first,run(defaultTeams));console.log('PASS deterministic replay',JSON.stringify(first));
for(const d of ROSTER){const r=run([[d.id],['tung']]);assert(r.skills>0);console.log('PASS duel',d.id,JSON.stringify(r));}
const eight=run([['tung','tata','pata','ferro'],['tete','titi','uranio','god']],8);assert(eight.projectiles>0);assert(eight.collisions>0);console.log('PASS 4v4',JSON.stringify(eight));
const pause=new Battle(defaultTeams);pause.start();pause.step();pause.state='paused';const time=pause.time;for(let i=0;i<60;i++)pause.step();assert.equal(pause.time,time);console.log('PASS pause freezes simulation');
const force=new Battle([['tung'],['tete']]);force.start();const a=force.units[0],b=force.units[1];force.hurt(a,b,100,'test',6);assert(b.body.velocity.x>0);assert(b.body.velocity.y>0);assert(b.hp<b.d.hp);console.log('PASS impulse and damage');
const status=new Battle([['tung','tata','pata','ferro'],['tete','titi','uranio','job']]);status.start();const tung=status.units[0];status.skill(tung,status.units[4]);assert.equal(tung.body.shapes[0].radius,tung.radius*1.6);console.log('PASS giant updates collider');
console.log('All simulation checks passed.');
