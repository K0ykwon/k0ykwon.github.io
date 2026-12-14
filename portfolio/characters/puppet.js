import {ink,white,path,line,oval,star,joint,turn,move,round,sin,cos,PI,clamp,ease} from './drawing.js';
import {cast} from './cast.js?v=3';
import {arms,legs,frontArm} from './stride.js?v=3';

const scale=(x,y=x)=>' scale('+round(x)+' '+round(y)+')';
const lids=line('M-15 0Q-10 -8 -5 0M5 0Q10 -8 15 0',ink,3.7);
const worried=line('M-15 -9L-6 0L-15 5M15 -9L6 0L15 5',ink,3.5);
const flat=line('M-15 -1H-5M5 -1H15',ink,3.6);
const pupil=x=>oval(x,0,6,9.4,ink)+oval(x+1.1,-3.7,1.6,2.1,white);
const normal=pupil(-10)+pupil(10);
const gaze={
  shy:worried,delighted:lids,sour:flat+line('M-16 -10L-5 -6M16 -10L5 -6',ink,3.1),
  calm:flat,curious:normal,uneasy:normal+line('M-16 -10L-8 -14M16 -10L8 -14',ink,3),
  absorbed:normal
};
// One mouth, independent of blinking and of the held / travelling eye poses.
const mouths={
  delighted:'M-7 8Q0 10 7 8Q6 18 0 18Q-6 18 -7 8Z',
  happy:'M-6 12Q0 13 6 12Q6 20 0 20Q-6 20 -6 12Z',
  sour:'M-6 13Q0 7 6 13',calm:'M-4 12H4',
  uneasy:'M-3.4 14A3.4 4.4 0 1 0 3.4 14A3.4 4.4 0 1 0 -3.4 14Z',
  curious:'M-5 12Q0 16 5 12',absorbed:'M-5 12Q0 15 5 12',smile:'M-6 12Q0 18 6 12'
};
const reactions={
  delighted:star(58,-53,9)+star(-64,-32,6),
  sour:line('M54 -52Q54 -45 47 -45M61 -52Q61 -45 68 -45M54 -38Q54 -31 47 -31M61 -38Q61 -31 68 -31',white,4),
  uneasy:line('M-57 -28L-68 -34M-50 -40L-56 -54',white,4.6),
  shy:path('M-36 -38Q-51 -18 -37 -18Q-24 -18 -36 -38Z',white,2.5),
  curious:star(-46,-43,7),calm:'',absorbed:''
};
// Put contour strokes behind the torso and colour strokes above it. A
// shoulder or hip then reads as part of the same continuous silhouette.
const stroke=(id,index,color,width)=>
  '<path data-joint="'+id+index+'" fill="none" stroke="'+(index?color:ink)+'" stroke-width="'+(index?width:width+7)+'"/>';

export function puppet(key) {
  const {body,color,face:[x,y,a],mood,arms,legs,mute,oneEye,front='',tail='',trim='',detail=''}=cast[key];
  const width=cast[key].limbWidth??(key==='moon'||key==='telescope'?10:12);
  const cap=width/2+4.7;
  const hands=(i,parts=arms)=>parts.map(n=>stroke('arm'+n,i,color,width)).join('');
  const feet=i=>legs===2 ? [0,1].map(n=>stroke('leg'+n,i,color,width)).join('') : '';
  const near=arms.filter(n=>frontArm(key,n)),far=arms.filter(n=>!frontArm(key,n));
  const joins=near.map(n=>joint('join'+n,oval(0,0,cap,cap,color))).join('');
  const open=oneEye?pupil(0):normal;
  const reaction=oneEye ? open : gaze[mood];
  const mouth=mute?'':'<path data-joint="mouth" stroke="'+ink+'"/>';
  const face='<g transform="'+move(x,y)+' rotate('+a+')">'+joint('face',
    joint('blink',joint('eyes',open)+joint('reaction',reaction))+mouth)+'</g>';
  // The black under-stroke of the antenna sits behind the crown of the head.
  const head=key==='crawl'?joint('insect',trim+body+face):trim+body;
  const behind=tail+feet(0)+hands(0,far);
  const limbs=feet(1)+hands(0,near)+hands(1)+joins;
  const chest=joint('chest',behind+head+limbs+detail+(key==='crawl'?'':face)+front+joint('accent',reactions[mood]));
  const puff=[-1,1].map(d=>joint('dust'+d,line('M0 0L'+(d*12)+' -4M'+(d*18)+' -7l'+(d*2)+' -1',white,3.1))).join('');
  return joint('shadow',oval(0,0,37,4.6,'#888'))+joint('dust',puff)+
    joint('body',chest);
}

function expression(out,s,key,held,running,t) {
  const {mood}=s.profile;
  const smile=mood==='delighted';
  const react=held ? (mood==='shy' ? sin(3.2*t)<.65 : true) : (smile && s.air>.06);
  const blink=t%3.42>3.3 || (s.land>.54);
  const read=key==='read',scan=key==='telescope';
  const gaze=held?(read?2.4*sin(2.5*t):scan?3*sin(2.3*t):1.3*sin(3*t)):running?1.7:0;
  out.face=move(gaze,read?2:s.phase==='fall'?2:0);
  out.blink=scale(1,blink ? .14 : 1);
  if(!s.profile.mute) {
    const expression=react||read ? mood : key==='deliver'?'happy':'smile';
    const d=mouths[expression];
    out['mouth:d']=d;
    out['mouth:fill']=d.endsWith('Z')?ink:'none';
    out['mouth:stroke-width']=d.endsWith('Z')?0:3.1;
  }
  out['reaction:opacity']=+react;
  out['eyes:opacity']=+!react;
  out.accent=move(key==='deliver'?-11:key==='lean'?14:0,(['cheer','hello','dash','deliver','paper','chart'].includes(key)?-21:0)-4*sin(t*3.2))+scale(.96+.12*sin(4*t));
  out['accent:opacity']=held ? round(.82+.18*cos(4*t)) : 0;
}

function equipment(out,s,key,held,running,t,pose) {
  const f=sin(5*t),w=sin(3*t),swing=sin(s.stride)*s.pace;
  switch(key) {
    case 'peek': {
      // The peeker has two soft mitts and no legs. Paddle to the sill.
      const k=swing;
      out.mittL=move(...(held?pose.l:[-38+11*k,35-12*Math.max(0,k)-8*s.air]))+turn(-10*k,0,0);
      out.mittR=move(...(held?pose.r:[35-11*k,35+12*Math.min(0,k)-8*s.air]))+turn(10*k,0,0);
      break;
    }
    case 'hop': out.root=out.stem=turn((held?22:9)*sin(t*5.6)-s.angle*.46+21*s.land,0,-43);break;
    case 'lean': out['crossed:opacity']=round(ease((s.carry-.6)/.4));break;
    case 'chart': out.map=move(0,1)+turn(held?4*sin(6*t):2*swing,0,12);break;
    case 'read':
      out.book=move(0,0)+turn(w*1.5-swing*2,0,13);
      out.sheet=scale(cos(PI*((t*.54)%1)),1);
      out['sheet:opacity']=+(t%3.7<1.85);
      break;
    case 'underline': out.pencil=move(...pose.r)+turn(-20+(held?8*sin(t*5):6*swing),0,0);break;
    case 'paper':
      out.tail=turn(running?12*sin(s.stride):12*sin(4*t),-24,28);
      out.note=move(pose.r[0],pose.r[1]-25)+turn(12+9*f-4*swing,0,25);break;
    case 'deliver': out.envelope=move(pose.r[0],pose.r[1]-15)+turn(12+7*f,0,15);break;
    case 'crawl': {
      const grounded=1-Math.max(s.carry,s.air);
      out.insect=move(0,grounded*(28+2*swing));
      out.a=turn(18*f,25,-33);out.b=turn(16*sin(t*5+1),42,-32);
      for(let i=0;i<4;i++) {
        const k=3-i, p=(running?s.stride:t*4)-k*1.12, v=sin(p);
        // Let the tail hang from the head. On the floor a travelling wave
        // passes through all four segments and alternately plants their feet.
        const x=10-18*k+(4+k)*v+(-9*k+2*cos(p)-(4+k)*v)*grounded;
        const top=2+14*k+3*cos(p);
        const y=top+(40-6*Math.max(0,v)+s.bob*2-top)*grounded;
        out['ring'+i]=move(x,y);
        out['toe'+i]=turn((held?40:18)*cos(p),0,9);
      }
      break;
    }
  }
}

export function poseAway(key,s) {
  const out={}, t=s.age, held=s.phase==='held', running=s.phase==='run';
  const pose=s.profile.hold(t);
  pose.kick=(pose.kick||0)*s.carry;
  pose.spread=(pose.spread||0)*s.carry;
  const swing=sin(s.stride)*s.pace;
  const pop=1+.045*sin(PI*clamp(t/.33))*s.carry;
  const unit=s.size*pop*(1-s.dock*(1-clamp(s.home.unit*s.profile.scale/s.size)));
  const squash=s.land*.16;
  const length=1-squash+(s.phase==='fall' ? .05*clamp(s.vy/400):0);
  const angle=s.angle+s.dir*pose.tilt*s.carry;
  const tilt=(key==='crawl'?0:key==='read'?1:key==='dash'?7:3)*s.pace+2*swing;
  const base=s.base,lift=(s.liftOffset||0)*(1-ease(t/.16));
  out.body=move(s.x,s.y+(pose.rise||0)*s.carry+lift)+move(0,base*unit)+
    turn(angle,0,-base*unit)+scale(s.dir*unit*(1+squash*.59)*s.turn,unit*length)+move(0,-base);
  out['body:opacity']=round(1-ease((s.dock-.32)/.68));
  out.chest=turn(tilt,0,29);
  out.shadow=move(s.x,s.ground+1)+scale(s.size*(1+s.land*.22));
  out['shadow:opacity']=round(.3*clamp(1-(s.floor-s.y)/(84*s.size))*(1-s.carry)*(1-s.dock));
  out.dust=move(s.impactX??s.x,s.impactY??s.ground)+scale(s.size*.75);
  out['dust:opacity']=round(s.impact*.72);
  for(const sign of [-1,1]) out['dust'+sign]=move(sign*(30+36*(1-s.impact)),-11*(1-s.impact));
  arms(out,key,s,pose);
  if(s.profile.legs===2) legs(out,key,s,pose,tilt);
  expression(out,s,key,held,running,t);
  equipment(out,s,key,held,running,t,pose);
  return out;
}
