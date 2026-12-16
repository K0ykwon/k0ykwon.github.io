import {beat,clamp,ease,step,move,sin,PI} from './drawing.js';
import {readingTime} from './dialogue.js?v=visits';
import {startRun} from './physics.js?v=visits';
import {titleVisit} from './title-visits.js';
import {coverVisit} from './cover-visits.js';

const mix=(a,b,k)=>a+(b-a)*k;
const limit=(x,a,b)=>Math.max(a,Math.min(x,b));

// Stand on the open side of the drawing. In particular the observer has a
// long telescope above the right shoulder, and Rolo has a long tail on the left.
const fixedSide={peek:1,hop:-1,lean:1,cloud:-1,telescope:1,chart:1,moon:-1,
  push:1,crawl:-1,underline:1,read:-1,dash:1,hello:-1};

export function meetingSpot(s,friend,host,visitor) {
  const {x,y,unit:u}=host;
  const key=friend.key;
  const side=fixedSide[key] || (s.home.x<x?-1:1);
  const size=key==='telescope'?Math.min(s.size,1.2*u):
    Math.min(s.size,Math.max(.36,u*s.profile.scale));
  const [bx,by,w,h]=friend.box;
  let edge=side<0?host.ax-bx:bx+w-host.ax;
  let floor=y+(by+h-host.ay)*u;
  if(key==='telescope') {
    // The free space below the tube ends at Lyra's chart at x=694.
    edge=40;
    floor=y-10*u+(s.base+90)*size;
  }
  if(key==='peek') floor=y+122*u;
  if(key==='hop') floor=y+6*u+s.base*size;
  // Rusty can lean into the gap above Nibble's tail and leave Pixel clear.
  if(key==='crawl' && visitor==='push') edge=36;
  const gap=key==='peek'?70:key==='hop'?68:s.profile.pad+11;
  const pad=size*s.profile.pad;
  const cx=x+side*(edge*u+gap*size);
  const cy=floor-s.base*size;
  return {side,size,x:limit(cx,pad+5,s.width-pad-5),
    y:limit(cy,(s.profile.top||75)*size+9,s.height-s.base*size-10)};
}

export function beginVisit(trip,friend,host,pair) {
  const {actor,state:s}=trip;
  const [,,line,reply,hostFirst=false]=pair;
  const answer=readingTime(line)/1000+.24;
  const end=answer+readingTime(reply)/1000;
  const spot=meetingSpot(s,friend,host,actor.key);
  const distance=Math.hypot(spot.x-s.x,spot.y-s.y);
  const approach=limit(.58+distance/(620*Math.max(.5,s.size)),.71,1.14);
  actor.partner=friend;
  friend.partner=actor;
  const from={x:s.x,y:s.y+s.liftOffset,angle:s.angle,dir:s.dir,size:s.size};
  Object.assign(s,{phase:'approach',hostX:host.x,hostY:host.y,liftOffset:0,vx:0,vy:0});
  return {actor,friend,s,host,from,approach,side:spot.side,t:-approach,
    answer,end,depart:end+(actor.key==='peek'?2.22:.65),hostFirst,line,reply,
    pose:{},hostPose:{},cue:0};
}

function approachFriend(v,spot) {
  const {s,t,from,approach,side}=v;
  const p=clamp(1+t/approach);
  const k=ease(p),stride=step(p,.25,.96);
  const hop=sin(PI*stride);
  const turn=step(p,.13,.54);
  const turnTo=v.actor.key==='hop'?1:-side;
  s.dir=turn<.5?from.dir:turnTo;
  s.turn=from.dir===turnTo?1:1-.42*sin(PI*turn);
  s.angle=from.angle*(1-step(p,0,.38));
  s.carry=1-step(p,0,.29);
  s.size=mix(from.size,spot.size,k);
  s.stride=2*PI*stride;
  s.reach=.54;
  s.pace=.71*hop;
  s.air=.55*hop;
  s.bob=hop;
  s.land=.58*beat(p,.21,.3,.32,.44)+.42*beat(p,.81,.92,.94,1);
  // The hand can release directly over a face. Clear the face first,
  // then take a short bounding step and settle before saying anything.
  const across=.55*step(p,0,.42)+.45*stride;
  s.x=mix(from.x,spot.x,across);
  const land=Math.min(from.y+37*s.size,s.height-s.base*s.size-8);
  s.floor=mix(land,spot.y,stride);
  s.y=mix(from.y,s.floor,clamp(p/.3)**2)-20*s.size*hop;
}

export function advanceVisit(v,dt,host) {
  const {s,actor,friend,answer,end,depart}=v;
  v.t+=dt;
  const t=v.t;
  v.host=host;
  s.hostX=host.x;
  s.hostY=host.y;
  s.age+=dt;
  const spot=meetingSpot(s,friend,host,actor.key);
  if(t<0) {
    approachFriend(v,spot);
  } else {
    v.pose={};
    v.hostPose={};
    Object.assign(s,{phase:'meet',x:spot.x,y:spot.y,floor:spot.y,dir:-v.side,
      size:spot.size,angle:0,carry:0,air:0,bob:0,land:0,pace:0,stride:0,reach:1,turn:1});
    if(actor.key==='hop'||actor.key==='peek') coverVisit(v);
    else {
      v.pose.face=move(2.2*beat(t,0,.32,end,end+.5),0);
      titleVisit(v);
    }
    friend.hostPose=v.hostPose;
    const homeDir=s.home.x<s.x?-1:1;
    if(homeDir!==s.dir) {
      const pivot=step(t,depart-.36,depart);
      s.turn=1-.46*sin(PI*pivot);
      if(pivot>=.5) s.dir=homeDir;
    }
  }
  s.ground=s.floor+s.base*s.size;
  const cue=t<0?0:t<answer-.24?1:t<answer?2:t<end?3:4;
  if(cue===v.cue) return;
  v.cue=cue;
  if(cue===1) return [v.hostFirst?friend:actor,v.line];
  if(cue===3) return [v.hostFirst?actor:friend,v.reply];
  return [null,''];
}

export function endVisit(v,goHome) {
  const {actor,friend,s}=v;
  delete actor.partner;
  delete friend.partner;
  delete friend.hostPose;
  if(!goHome) return;
  Object.assign(s,{floor:s.y,ground:s.y+s.base*s.size,dir:s.x>s.home.x?-1:1,
    turn:1,angle:0,air:0,land:0,pace:0,bob:0,carry:0,stride:0,impact:0});
  s.pad=Math.min(s.width/3,s.size*s.profile.pad);
  s.bottom=s.height-10-s.base*s.size;
  startRun(s);
}
