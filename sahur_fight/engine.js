import * as C from './vendor/cannon-es.js';
export const ROSTER=[
 {id:'tung',name:'퉁퉁퉁',en:'TUNG TUNG TUNG',role:'근접 · 거대화',color:'#dca966',hp:1250,atk:76,def:18,speed:4.6,mass:85,range:2.8,cd:7,skill:'거대 공명',desc:'몽둥이로 적을 밀어내고, 4초간 거대화합니다. 공격력과 충돌 범위가 증가합니다.'},
 {id:'tata',name:'타타타',en:'TA TA TA',role:'원거리 · 증기',color:'#8cd5db',hp:980,atk:60,def:12,speed:4.2,mass:65,range:7,cd:6,skill:'고압 증기',desc:'열탄을 발사합니다. 고압 증기는 주변 적에게 열 피해와 4초간 화상을 남깁니다.'},
 {id:'tete',name:'테테테',en:'TE TE TE',role:'전격 · 중장갑',color:'#fa6678',hp:1400,atk:68,def:26,speed:3.4,mass:135,range:6,cd:7,skill:'적뢰강림',desc:'붉은 전격이 가까운 적에게 연쇄 피해를 주고 1.2초간 기절시킵니다.'},
 {id:'titi',name:'티티티',en:'TI TI TI',role:'돌진 · 벽돌',color:'#df805f',hp:1500,atk:72,def:32,speed:3.8,mass:165,range:2.6,cd:5,skill:'벽돌 돌진',desc:'거대한 충격량으로 돌진합니다. 돌진 중 실제 몸체 충돌이 추가 피해를 줍니다.'},
 {id:'pata',name:'파타핌',en:'BRR BRR PATAPIM',role:'자연 · 광역 제어',color:'#9bd182',hp:1460,atk:66,def:20,speed:3.6,mass:150,range:3.3,cd:8,skill:'숲의 발구르기',desc:'거대한 발로 대지를 울려 주변 적을 띄우고 뿌리로 2초간 이동을 막습니다.'},
 {id:'fusion',name:'합체 사후르',en:'LA SAHUR COMBINASION',role:'융합 · 전천후',color:'#c4a2ff',hp:1880,atk:91,def:24,speed:3.8,mass:195,range:3.6,cd:10,skill:'일족 대공명',desc:'목재·증기·전격·벽돌이 합체한 형태. 충격파와 화상, 기절을 함께 부여합니다.'},
 {id:'ferro',name:'페로페로',en:'FERRO FERRO',role:'금속 · 수호자',color:'#b6c6db',hp:1650,atk:56,def:38,speed:3.2,mass:210,range:2.7,cd:7,skill:'강철 요새',desc:'금속 주먹으로 타격합니다. 4초간 받는 피해가 65% 감소하고 체력을 일부 회복합니다.'},
 {id:'uranio',name:'우라니오',en:'URANIO URANIO',role:'방사선 · 지속 피해',color:'#c1ec57',hp:1050,atk:63,def:15,speed:4.1,mass:90,range:6.5,cd:7,skill:'녹색 펄스',desc:'빛나는 에너지 구체를 발사합니다. 주변 적에게 지속 피해를 남기는 방사선 펄스를 방출합니다.'},
 {id:'job',name:'잡잡잡',en:'JOB JOB JOB',role:'서류 · 정신 교란',color:'#f0deae',hp:900,atk:48,def:10,speed:5.5,mass:45,range:7.5,cd:6,skill:'취업 압박',desc:'입사지원서를 발사합니다. 가장 가까운 적을 2.5초간 기절시키고 에너지를 빼앗습니다.'},
 {id:'god',name:'갓 사후르',en:'GOD SAHUR',role:'광휘 · 초월',color:'#ffe198',hp:1700,atk:88,def:22,speed:4.4,mass:120,range:6,cd:10,skill:'새벽의 심판',desc:'빛의 구체와 광역 심판을 사용합니다. 아군 전체의 체력을 100 회복합니다.'}
];
export const getDef=id=>ROSTER.find(d=>d.id===id);
const dist=(a,b)=>Math.hypot(a.position.x-b.position.x,a.position.z-b.position.z);
export class Battle {
 constructor(teams,seed=1248){
  this.seed=seed>>>0;this.time=0;this.state='ready';this.winner=null;this.events=[];this.units=[];this.projectiles=[];this.hits=new Map();this.nextId=0;
  this.world=new C.World({gravity:new C.Vec3(0,-18,0)});this.world.solver.iterations=10;this.world.defaultContactMaterial.friction=.002;this.world.defaultContactMaterial.restitution=.16;
  const floor=new C.Body({mass:0,shape:new C.Plane()});floor.quaternion.setFromEuler(-Math.PI/2,0,0);this.world.addBody(floor);
  for(let i=0;i<32;i++){const a=i*Math.PI/16;const w=new C.Body({mass:0,shape:new C.Box(new C.Vec3(1.48,4,.35)),position:new C.Vec3(Math.sin(a)*14,3,Math.cos(a)*14)});w.quaternion.setFromEuler(0,a,0);this.world.addBody(w);}
  teams.forEach((ids,team)=>ids.forEach((id,j)=>{const d=getDef(id);if(!d)return;const radius=id==='fusion'?1.12:id==='pata'?1.05:.82;const body=new C.Body({mass:d.mass,shape:new C.Sphere(radius),position:new C.Vec3(team?6:-6,radius+.08,(j-(ids.length-1)/2)*3.3),linearDamping:.48,angularDamping:1,fixedRotation:true});const u={uid:this.nextId++,d,team,body,radius,hp:d.hp,energy:25+j*7,attackCd:.5+j*.15,skillCd:2,stun:0,root:0,burn:0,burnSource:null,giant:0,shield:0,charge:0,dead:false,damage:0,kills:0,attackAnim:0,heading:team?-Math.PI/2:Math.PI/2};body.unit=u;this.world.addBody(body);this.units.push(u);body.addEventListener('collide',e=>this.collision(u,e));}));
 }
 random(){this.seed=(Math.imul(1664525,this.seed)+1013904223)>>>0;return this.seed/4294967296;}
 emit(type,data={}){this.events.push({type,time:this.time,...data});}
 drain(){const e=this.events;this.events=[];return e;}
 start(){if(this.state==='ready'){this.state='running';this.emit('log',{text:'전투 개시 · 사후르 일족이 격돌합니다.',kind:'system'});}}
 collision(u,e){const v=e.body.unit;if(!v||v.dead||u.dead||u.team===v.team||this.state!=='running')return;const key=[u.uid,v.uid].sort().join('-');if((this.hits.get(key)||-10)>this.time-.5)return;const impact=Math.abs(e.contact.getImpactVelocityAlongNormal());if(impact>4){this.hits.set(key,this.time);this.hurt(u,v,Math.min(65,impact*2.3)*(u.charge>0?2:1),'충돌',0);}}
 hurt(a,b,raw,kind='타격',push=1){if(b.dead)return;const amount=Math.max(1,raw*(1-b.d.def/100)*(b.shield>0?.35:1));b.hp=Math.max(0,b.hp-amount);a.damage+=amount;this.emit('hit',{a:a.uid,b:b.uid,amount:Math.round(amount),kind});if(push){const dx=b.body.position.x-a.body.position.x,dz=b.body.position.z-a.body.position.z,l=Math.hypot(dx,dz)||1;b.body.applyImpulse(new C.Vec3(dx/l*push*b.d.mass,Math.min(push*.4,2)*b.d.mass,dz/l*push*b.d.mass));}if(b.hp<=0){b.dead=true;a.kills++;this.world.removeBody(b.body);this.emit('death',{uid:b.uid});this.emit('log',{text:`${a.d.name} → ${b.d.name} 격파`,kind:'kill',team:a.team});}}
 area(u,r,damage,kind,push,status){this.units.filter(v=>!v.dead&&v.team!==u.team&&dist(u.body,v.body)<r).forEach(v=>{this.hurt(u,v,damage,kind,push);if(status==='burn'){v.burn=4;v.burnSource=u;}if(status==='stun')v.stun=1.2;if(status==='root')v.root=2;});}
 skill(u,target){u.energy=0;u.skillCd=u.d.cd;u.attackAnim=.6;this.emit('skill',{uid:u.uid,target:target.uid,id:u.d.id});this.emit('log',{text:`${u.d.name} · ${u.d.skill}`,kind:'skill',team:u.team});
  switch(u.d.id){
   case 'tung':u.giant=4;u.body.shapes[0].radius=u.radius*1.6;u.body.shapes[0].updateBoundingSphereRadius();u.body.updateBoundingRadius();u.body.updateMassProperties();u.body.aabbNeedsUpdate=true;this.area(u,4.8,115,'거대 공명',6);break;
   case 'tata':this.area(u,7,110,'고압 증기',2,'burn');break;
   case 'tete':this.area(u,8,105,'적뢰강림',2,'stun');break;
   case 'titi':{u.charge=1;const dx=target.body.position.x-u.body.position.x,dz=target.body.position.z-u.body.position.z,l=Math.hypot(dx,dz)||1;u.body.applyImpulse(new C.Vec3(dx/l*2400,420,dz/l*2400));break;}
   case 'pata':this.area(u,6.5,125,'숲의 발구르기',7,'root');break;
   case 'fusion':this.area(u,7.5,165,'일족 대공명',6,'burn');this.units.filter(v=>!v.dead&&v.team!==u.team&&dist(u.body,v.body)<7.5).forEach(v=>v.stun=1);break;
   case 'ferro':u.shield=4;u.hp=Math.min(u.d.hp,u.hp+90);this.area(u,4,75,'강철 요새',4);break;
   case 'uranio':this.area(u,8,90,'녹색 펄스',1,'burn');break;
   case 'job':this.hurt(u,target,95,'취업 압박',0);target.stun=2.5;target.energy=Math.max(0,target.energy-30);break;
   case 'god':this.area(u,8,140,'새벽의 심판',4);this.units.filter(v=>!v.dead&&v.team===u.team).forEach(v=>v.hp=Math.min(v.d.hp,v.hp+100));break;
  }
 }
 shoot(u,v){const p=new C.Body({mass:1,shape:new C.Sphere(.22),collisionResponse:false,position:u.body.position.clone()});p.position.y+=.65;const dx=v.body.position.x-p.position.x,dz=v.body.position.z-p.position.z,l=Math.hypot(dx,dz)||1;p.position.x+=dx/l*1.35;p.position.z+=dz/l*1.35;p.velocity.set(dx/l*15,0,dz/l*15);p.linearDamping=0;p.collisionFilterMask=0;this.world.addBody(p);const obj={id:this.nextId++,body:p,owner:u,life:1.5};this.projectiles.push(obj);this.emit('projectile',{id:obj.id,uid:u.uid});}
 step(dt=1/60){if(this.state!=='running')return;this.time+=dt;
  for(const u of this.units){if(u.dead)continue;u.attackAnim=Math.max(0,u.attackAnim-dt);u.attackCd-=dt;u.skillCd-=dt;u.energy=Math.min(100,u.energy+dt*12);for(const k of ['stun','root','shield','charge'])u[k]=Math.max(0,u[k]-dt);if(u.giant>0){u.giant-=dt;if(u.giant<=0){u.body.shapes[0].radius=u.radius;u.body.shapes[0].updateBoundingSphereRadius();u.body.updateBoundingRadius();u.body.updateMassProperties();u.body.aabbNeedsUpdate=true;}}
   if(u.burn>0){u.burn-=dt;if(u.burnSource)this.hurt(u.burnSource,u,dt*15,'지속 피해',0);}if(u.dead||u.stun>0)continue;
   const enemies=this.units.filter(v=>v.team!==u.team&&!v.dead).sort((a,b)=>dist(u.body,a.body)-dist(u.body,b.body));if(!enemies.length)continue;const target=enemies[0],distance=dist(u.body,target.body),dx=target.body.position.x-u.body.position.x,dz=target.body.position.z-u.body.position.z,l=Math.hypot(dx,dz)||1;u.heading=Math.atan2(dx,dz);const range=u.d.range*(u.giant>0?1.5:1);
   if(u.root<=0&&u.charge<=0){let dir=distance>range*.88?1:(u.d.range>5&&distance<3?-1:0);const vx=dx/l*u.d.speed*dir,vz=dz/l*u.d.speed*dir;u.body.force.x+=(vx-u.body.velocity.x)*u.d.mass*3;u.body.force.z+=(vz-u.body.velocity.z)*u.d.mass*3;}
   if(u.d.id==='titi'&&distance>2&&u.body.position.y<u.radius+.06&&u.attackCd<=0)u.body.velocity.y=4;
   if(u.energy>=100&&u.skillCd<=0&&distance<Math.max(range,6.5))this.skill(u,target);
   if(distance<=range&&u.attackCd<=0){u.attackCd=u.d.id==='job'?.85:1.15+this.random()*.25;u.attackAnim=.32;u.energy=Math.min(100,u.energy+6);if(u.d.range>5)this.shoot(u,target);else this.hurt(u,target,u.d.atk*(u.giant>0?1.65:1),'타격',u.d.id==='pata'?3.2:2.2);this.emit('attack',{uid:u.uid,target:target.uid});}
  }
  for(const p of this.projectiles){p.body.force.y+=18;p.life-=dt;const near=this.units.find(v=>!v.dead&&v.team!==p.owner.team&&dist(p.body,v.body)<v.body.shapes[0].radius+.5&&Math.abs(v.body.position.y-p.body.position.y)<2.5);if(near){this.hurt(p.owner,near,p.owner.d.atk,'투사체',1.3);p.life=0;}}
  this.world.step(dt);for(let i=this.projectiles.length-1;i>=0;i--){const p=this.projectiles[i];if(p.life<=0){this.world.removeBody(p.body);this.emit('projectileEnd',{id:p.id});this.projectiles.splice(i,1);}}
  const alive=[0,1].map(t=>this.units.filter(u=>u.team===t&&!u.dead));if(!alive[0].length||!alive[1].length||this.time>=180){this.state='finished';const totals=[0,1].map(t=>this.units.filter(u=>u.team===t).reduce((s,u)=>s+u.hp,0));this.winner=totals[0]===totals[1]?-1:totals[0]>totals[1]?0:1;this.emit('finish',{winner:this.winner,timeout:this.time>=180});}
 }
}
