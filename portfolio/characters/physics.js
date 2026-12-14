import {clamp, ease} from './drawing.js';

export const holdDelay = 380;
export const slop = 9;
export const sole = 68;
const between = (x,a,b) => Math.max(a,Math.min(b,x));
const mix = (a,b,t) => a+(b-a)*t;
const {min,max,abs,sin,PI} = Math;

// Positions follow the body centre in viewport pixels. A single clock drives
// pendulum motion, gravity, footfalls, and the jump back to the illustration.
export function lift(profile, home, width, height) {
  const size = between(home.unit * profile.scale, .46, 1.22);
  const pad = min(width/3, size * (profile.pad || 76));
  const base=profile.base||sole;
  return {
    profile,home,size,pad,width,height,base,ground:height-12, floor:height-12-base*size,
    x:home.x, y:home.y, vx:0,vy:0, swing:0,spin:0, phase:'held',t:0,age:0,
    angle:0,dir:1,stride:0,bob:0,land:0,impact:0,air:0,dock:0,bounces:0
  };
}

export function pull(s,x,y,dt) {
  const nx=between(x,s.pad,s.width-s.pad);
  const ny=between(y,80*s.size,s.floor);
  const delta=between(dt,.008,.1);
  // Filter short pointer samples. A quick flick can impart a little momentum.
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
  if (s.phase!=='held') return;
  enter(s,'fall');
  const near=abs(s.x-s.home.x)<58*s.size;
  s.vx*=.28;
  if (near && abs(s.vx)<80) s.vx=(s.x<s.width/2?1:-1)*210;
  s.vy=between(s.vy*.17,-160,270);
  s.air=1;
}

function startRun(s) {
  const dx=s.home.x-s.x;
  s.dir=dx<0?-1:1;
  // Leave a little space for the final leap. Even a vertical drop gets steps.
  const gap=abs(dx)>104*s.size ? 45*s.size : -38*s.size;
  s.goal=between(s.home.x-s.dir*gap,s.pad,s.width-s.pad);
  if(abs(s.goal-s.x)<28*s.size) s.goal=s.x+(s.x<s.width/2?1:-1)*52*s.size;
  s.dir=s.goal>=s.x?1:-1;
  s.from=s.x;
  const distance=abs(s.goal-s.x);
  // Keep long runs readable on large screens without speeding up the feet.
  const pace=s.profile.speed*.72*max(.65,s.size);
  s.duration=between(distance/pace+.22,.79,3.15);
  const cadence=1.8+s.profile.speed/1100;
  s.steps=max(2,Math.round(s.duration*cadence));
  enter(s,'run');
}

export function advance(s,dt) {
  s.t+=dt;
  s.age+=dt;
  s.impact=max(0,s.impact-dt*3.4);
  s.land=0;
  if(s.phase==='held') {
    // The upper body follows the grip. The feet lag behind horizontal motion.
    s.spin+=(-s.swing*134-s.spin*15+between(s.vx*1.85,-2600,2600))*dt;
    s.swing+=s.spin*dt;
    s.angle=between(s.swing,-28,28);
    s.vx*=Math.exp(-9*dt);
    s.vy*=Math.exp(-9*dt);
  } else if(s.phase==='fall') {
    const g=between(s.height*3.08,1950,5900)*s.profile.weight;
    s.angle*=Math.exp(-7*dt);
    s.x+=s.vx*dt;
    s.vx*=Math.exp(-1.9*dt);
    if(s.x<s.pad || s.x>s.width-s.pad) {
      s.vx*=-.45;
      s.x=between(s.x,s.pad,s.width-s.pad);
    }
    s.y+=(s.vy+.5*g*dt)*dt;
    s.vy+=g*dt;
    if(s.y>=s.floor && s.vy>=0) {
      s.y=s.floor;
      s.impactX=s.x;
      s.impact=1;
      s.air=0;
      s.rebound=s.bounces ? 0 : min(s.vy*s.profile.spring,Math.sqrt(g*125*s.size));
      s.bounces++;
      enter(s,'land');
    }
  } else if(s.phase==='land') {
    const bounce=s.rebound>115;
    const progress=clamp(s.t/(bounce ? .14 : .2));
    s.land=sin(PI*progress)*(s.bounces===1?1:.57);
    if(progress===1) {
      if(bounce) {
        s.vy=-s.rebound;
        s.vx*=.41;
        s.air=.6;
        enter(s,'fall');
      } else startRun(s);
    }
  } else if(s.phase==='run') {
    const p=clamp(s.t/s.duration);
    // Nearly uniform speed through the middle with short acceleration ramps.
    const r=.13;
    const k=p<r?p*p/(2*r):p>1-r?1-r-(1-p)**2/(2*r):p-r/2;
    const progress=k/(1-r);
    s.stride=progress*2*PI*s.steps;
    s.x=mix(s.from,s.goal,progress);
    s.bob=s.profile.legs ? abs(sin(s.stride)) : (1-Math.cos(s.stride))*.5;
    s.y=s.floor-(s.profile.legs?6:16)*s.size*s.bob;
    s.land=ease((p-.83)/.17)*.83;
    if(p===1) {
      s.from=s.goal;
      s.dir=s.home.x>s.from?1:-1;
      s.duration=between(.42+Math.sqrt(max(0,s.floor-s.home.y))*.014,.5,1.06);
      enter(s,'jump');
    }
  } else if(s.phase==='jump') {
    const p=clamp(s.t/s.duration);
    const h=max(0,s.floor-s.home.y);
    // Constant acceleration to a peak just above the landing point.
    const rise=min(52*s.size,max(0,s.home.y-65*s.size));
    const arc=(Math.sqrt(h+rise)+Math.sqrt(rise))**2;
    s.x=mix(s.from,s.home.x,p);
    s.y=mix(s.floor,s.home.y,p)-arc*p*(1-p);
    s.air=sin(PI*p);
    s.dock=ease((p-.78)/.22);
    if(p===1) enter(s,'home');
  }
  return s.phase;
}
