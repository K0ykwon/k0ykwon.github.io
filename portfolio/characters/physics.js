import {clamp, ease} from './drawing.js';

export const holdDelay = 380;
export const slop = 9;
export const sole = 68;
const between = (x,a,b) => Math.max(a,Math.min(b,x));
const mix = (a,b,t) => a+(b-a)*t;
const {min,max,abs,sin,cos,PI} = Math;

// All positions are viewport pixels. The bottom of the screen is only a
// safety boundary. Each release creates its own small landing below the hand.
export function lift(profile,home,width,height) {
  const size=between(home.unit*profile.scale,.46,max(1.22,.92*profile.scale));
  const pad=min(width/3,size*(profile.pad||76));
  const base=profile.base||sole, bottom=height-10-base*size;
  return {
    profile,home,size,pad,width,height,base,bottom,floor:bottom,ground:height-10,
    x:home.x,y:home.y,vx:0,vy:0,swing:0,spin:0,phase:'held',t:0,age:0,
    angle:0,dir:1,stride:0,bob:0,land:0,impact:0,air:0,dock:0,bounces:0,
    carry:1,pace:0,reach:1,turn:1,liftOffset:0
  };
}

export function pull(s,x,y,dt) {
  const nx=between(x,s.pad,s.width-s.pad);
  const ny=between(y,max(80,s.profile.top||0)*s.size,s.bottom);
  const delta=between(dt,.008,.1);
  s.vx=mix(s.vx,between((nx-s.x)/delta,-1600,1600),.42);
  s.vy=mix(s.vy,between((ny-s.y)/delta,-1250,1250),.42);
  s.x=nx;
  s.y=ny;
}

function enter(s,phase) {
  s.phase=phase;
  s.t=0;
}

export function drop(s) {
  if(s.phase!=='held') return;
  enter(s,'fall');
  s.floor=min(s.bottom,s.y+between(57*s.size,25,54));
  s.ground=s.floor+s.base*s.size;
  s.vx=between(s.vx*.115,-98,98);
  s.vy=between(s.vy*.085,-58,96);
  s.air=0;
}

export function startRun(s) {
  const dx=s.home.x-s.x;
  const gap=min(abs(dx)*.22,38*s.size);
  s.goal=between(s.home.x-Math.sign(dx)*gap,s.pad,s.width-s.pad);
  s.goalY=between(s.home.y+min(48,40*s.size),70*s.size,s.bottom);
  s.from=s.x;
  s.fromY=s.floor;
  const distance=Math.hypot(s.goal-s.x,s.goalY-s.y);
  // A mostly vertical return takes a shallow curved path. Settle just
  // below the original letter so the last hop is small even on a tall page.
  const room=s.from>s.width/2?-1:1;
  const bend=clamp(1-abs(dx)/(135*s.size));
  s.bend=room*bend*min(72*s.size,distance*.27);
  const speed=s.profile.speed*.72*between(s.size,.65,1.03);
  s.duration=between(distance/speed+.22,.79,3.15);
  const cadence=1.55+s.profile.speed/1300;
  s.steps=max(1,Math.round(s.duration*cadence));
  s.reach=between(distance/(135*s.size*s.steps),.32,1);
  enter(s,'run');
}

export function advance(s,dt) {
  s.t+=dt;
  s.age+=dt;
  s.impact=max(0,s.impact-dt*3.7);
  s.land=0;
  if(s.phase==='held') {
    // The grip follows input immediately. Only the hanging body has inertia.
    s.spin+=(-s.swing*112-s.spin*14+between(s.vx*1.46,-2080,2080))*dt;
    s.swing+=s.spin*dt;
    s.angle=between(s.swing,-21,21);
    s.vx*=Math.exp(-9*dt);
    s.vy*=Math.exp(-9*dt);
  } else if(s.phase==='fall') {
    const g=1450*s.profile.weight*max(.64,s.size);
    s.carry=min(s.carry,1-ease(s.t/.19));
    s.air=s.bounces ? .24*sin(PI*clamp(s.t*g/(2*s.rebound))) : .55*ease(s.t/.21);
    s.angle*=Math.exp(-10*dt);
    s.x=between(s.x+s.vx*dt,s.pad,s.width-s.pad);
    s.vx*=Math.exp(-5*dt);
    s.y+=(s.vy+.5*g*dt)*dt;
    s.vy+=g*dt;
    if(s.y>=s.floor && s.vy>=0) {
      s.y=s.floor;
      s.impactX=s.x;
      s.impactY=s.ground;
      s.impact=1;
      s.carry=s.air=s.angle=0;
      s.rebound=s.bounces ? 0 : s.vy*s.profile.spring;
      s.turnAround=(s.home.x-s.x)*s.dir<0;
      s.bounces++;
      enter(s,'land');
    }
  } else if(s.phase==='land') {
    const bounce=s.rebound>83;
    const progress=clamp(s.t/(bounce ? .125 : .19));
    s.land=sin(PI*progress)*(s.bounces===1 ? .87 : .43);
    // Change direction once, while the pose is compressed on impact.
    s.turn=!bounce && s.turnAround ? 1-.28*sin(PI*progress) : 1;
    if(!bounce && progress>=.5) s.dir=s.home.x<s.x?-1:1;
    if(progress===1) {
      if(bounce) {
        s.vy=-s.rebound;
        s.vx*=.32;
        enter(s,'fall');
      } else startRun(s);
    }
  } else if(s.phase==='run') {
    const p=clamp(s.t/s.duration);
    const r=.17;
    const k=p<r?p*p/(2*r):p>1-r?1-r-(1-p)**2/(2*r):p-r/2;
    const progress=k/(1-r);
    s.pace=ease(p/r)*ease((1-p)/r);
    s.stride=progress*2*PI*s.steps;
    s.x=mix(s.from,s.goal,progress)+s.bend*sin(PI*progress);
    s.floor=mix(s.fromY,s.goalY,ease(progress));
    s.ground=s.floor+s.base*s.size;
    const hop=s.profile.legs===0;
    s.bob=s.pace*(hop?(1-cos(s.stride))*.5:sin(s.stride)**2);
    s.y=s.floor-(s.profile.bounce??(hop?13:5))*s.size*s.bob;
    s.land=ease((p-.88)/.12)*.55;
    if(p===1) {
      s.from=s.x;
      s.turnHome=s.dir<0;
      s.duration=.45+.1*s.size;
      enter(s,'jump');
    }
  } else if(s.phase==='jump') {
    const p=clamp(s.t/s.duration);
    // Turn while coiling for the last hop. A mirrored face must not
    // dissolve into a second pair of eyes on the printed character.
    if(s.turnHome) {
      const face=ease(p/.4);
      s.dir=face<.5?-1:1;
      s.turn=1-.54*sin(PI*face);
    }
    const h=max(0,s.floor-s.home.y);
    const rise=min(17*s.size,max(0,s.home.y-65*s.size));
    const arc=(Math.sqrt(h+rise)+Math.sqrt(rise))**2;
    s.land=.55*(1-ease(p/.22));
    s.x=mix(s.from,s.home.x,p);
    s.y=mix(s.floor,s.home.y,p)-arc*p*(1-p);
    s.air=sin(PI*p);
    s.dock=ease((p-.63)/.37);
    if(p===1) enter(s,'home');
  }
  return s.phase;
}
