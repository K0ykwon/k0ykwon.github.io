import {ink,white,path,line,oval,star,joint,turn,move,round,sin,cos,PI,clamp,ease} from './drawing.js';
import {cast} from './cast.js';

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
const mouths={
  delighted:path('M-7 8Q0 10 7 8Q6 18 0 18Q-6 18 -7 8Z'),
  sour:line('M-6 12Q0 7 6 12',ink,3.4),
  calm:line('M-4 10H4',ink,3),
  shy:oval(0,12,3.8,4.7,ink),uneasy:oval(0,16,4.7,5.5,ink),
  curious:line('M-5 13Q0 16 5 13',ink,3.2),absorbed:line('M-5 11Q0 15 6 11',ink,3)
};
const reactions={
  delighted:star(58,-53,9)+star(-64,-32,6),
  sour:line('M54 -52Q54 -45 47 -45M61 -52Q61 -45 68 -45M54 -38Q54 -31 47 -31M61 -38Q61 -31 68 -31',white,4),
  uneasy:line('M-57 -28L-68 -34M-50 -40L-56 -54',white,4.6),
  shy:path('M-36 -38Q-51 -18 -37 -18Q-24 -18 -36 -38Z',white,2.5),
  curious:star(-46,-43,7),calm:'',absorbed:''
};
const propHand=(key,i)=>i===1 && ['paper','underline','deliver'].includes(key);
const arm=(id,c,w=12)=>[ink,c].map((fill,i)=>
  '<path data-joint="'+id+i+'" fill="none" stroke="'+fill+'" stroke-width="'+(i?w:w+6)+'"/>').join('');

export function puppet(key) {
  const {body,color,face:[x,y,a],mood,gloves,arms,legs,mute,oneEye,front='',tail='',trim=''}=cast[key];
  const fill=gloves?white:color;
  // The fingers on a page, a map, an envelope or a pencil already belong
  // to that prop. Moving the same hand twice would add an extra limb.
  const hands=arms.map(i=>{
    const fingers=propHand(key,i) ? '' : joint('hand'+i,oval(0,0,10,9,ink)+oval(0,0,7,6,fill));
    return arm('arm'+i,fill,gloves?7:11)+fingers;
  }).join('');
  const feet=legs===2 ? [0,1].map(i=>arm('leg'+i,fill,gloves?7:12)).join('') : '';
  const open=oneEye?pupil(0):normal;
  const reaction=(oneEye ? open : gaze[mood])+(mute?'':mouths[mood]);
  const face='<g transform="'+move(x,y)+' rotate('+a+')">'+joint('face',
    joint('eyes',open)+joint('reaction',reaction))+'</g>';
  // The black under-stroke of the antenna sits behind the crown of the head.
  const head=key==='crawl'?joint('insect',trim+body+face):trim+body+face;
  const frontArm=['telescope','push','underline','cloud','dash','paper'].includes(key);
  const chest=joint('chest',tail+(frontArm?head+hands:hands+head)+front+joint('accent',reactions[mood]));
  const puff=[-1,1].map(d=>joint('dust'+d,line('M0 0L'+(d*12)+' -4M'+(d*18)+' -7l'+(d*2)+' -1',white,3.1))).join('');
  return joint('shadow',oval(0,0,37,4.6,'#888'))+joint('dust',puff)+
    joint('body',feet+chest);
}

function stroke(out,id,d) {
  out[id+'0:d']=d;
  out[id+'1:d']=d;
}
function bend(from,via,end) {
  return 'M'+from.map(round).join(' ')+'Q'+via.map(round).join(' ')+' '+end.map(round).join(' ');
}

function expression(out,s,key,held,running,t) {
  const {mood}=s.profile;
  const smile=mood==='delighted';
  const react=held ? (mood==='shy' ? sin(3.2*t)<.65 : true) : (smile && s.air>.06);
  const blink=t%2.92>2.77 || (s.land>.35);
  const read=key==='read',scan=key==='telescope';
  const gaze=held?(read?2.4*sin(2.5*t):scan?5*sin(2.3*t):1.3*sin(3*t)):running?2.8:0;
  out.face=move(gaze,read?2:s.phase==='fall'?2:0)+scale(1,blink ? .14 : 1);
  out['reaction:opacity']=+react;
  out['eyes:opacity']=+!react;
  out.accent=move(0,-5*sin(t*3.2))+scale(.96+.12*sin(4*t));
  out['accent:opacity']=held ? round(.82+.18*cos(4*t)) : 0;
}

function equipment(out,s,key,held,running,t,pose) {
  const f=sin(5*t),w=sin(3*t);
  switch(key) {
    case 'peek': {
      // The peeker has two soft mitts and no legs. Paddle to the sill.
      const k=running?sin(s.stride):0;
      out.mittL=move(...(held?pose.l:[-39+10*k,35-14*Math.max(0,k)-12*s.air]))+turn(-10*k,0,0);
      out.mittR=move(...(held?pose.r:[37-10*k,35+14*Math.min(0,k)-12*s.air]))+turn(10*k,0,0);
      break;
    }
    case 'hop': out.root=out.stem=turn((held?22:9)*sin(t*5.6)-s.angle*.46+21*s.land,0,-43);break;
    case 'lean': out['crossed:opacity']=+held;break;
    case 'chart': out.map=move(0,2)+(turn(held?5*sin(7*t):3*w,0,12));break;
    case 'read':
      out.book=move(0,0)+turn(w*2,0,13);
      out.sheet=scale(cos(PI*((t*.54)%1)),1);
      out['sheet:opacity']=+(t%3.7<1.85);
      break;
    case 'underline': out.pencil=move(...pose.r)+turn(-31+(held?17*sin(t*6):8*f),0,0);break;
    case 'paper':
      out.tail=turn(running?12*sin(s.stride):12*sin(4*t),-16,28);
      out.note=move(pose.r[0],pose.r[1]-21)+turn(12+13*f,0,24);break;
    case 'deliver': out.envelope=move(pose.r[0],pose.r[1]-12)+turn(13+9*f,0,15);break;
    case 'crawl': {
      out.insect=move(0,running?30:0);
      out.a=turn(18*f,25,-33);out.b=turn(16*sin(t*5+1),42,-32);
      for(let i=0;i<4;i++) {
        const k=3-i, p=(running?s.stride:t*5)-k*1.12, v=sin(p);
        // Let the tail hang from the head. On the floor a travelling wave
        // passes through all four segments and alternately plants their feet.
        const x=held?14-12*k+v*(4+k*1.3):15-k*21+2*cos(p);
        const y=held?2+15*k+4*cos(p):running?39-7*Math.max(0,v)+s.bob*5:3+9*k+5*v;
        out['ring'+i]=move(x,y);
        out['toe'+i]=turn((held?40:18)*cos(p),0,9);
      }
      break;
    }
  }
}

export function poseAway(key,s) {
  const out={}, t=s.age, held=s.phase==='held', running=s.phase==='run';
  const swing=sin(s.stride), air=s.air;
  const pose=held?s.profile.hold(t):{
    l:[-49-(running?14*swing:5),running?11+27*swing:16-40*air],
    r:[49-(running?14*swing:-5),running?11-27*swing:16-40*air],
    kick:0,tilt:running?4:0
  };
  if(!held && ['paper','deliver'].includes(key)) pose.r=[58,1+sin(5*t)*7];
  const pop=1+.06*sin(PI*clamp(t/.36));
  const dir=running || s.phase==='jump' ? s.dir : 1;
  const unit=s.size*pop*(1-s.dock*(1-clamp(s.home.unit*s.profile.scale/s.size)));
  // Place squash and stretch at the soles so a landing never slides underground.
  const squash=s.land*.24;
  const length=1-squash+(s.phase==='fall' ? .07*clamp(s.vy/1000):0);
  const angle=s.angle+(held?pose.tilt:0);
  if(!held) {
    if(key==='cheer') {pose.l[0]=-60-7*swing;pose.r[0]=60-7*swing;}
    if(key==='cloud') pose.l=[-47+9*swing,37-15*air];
    if(key==='dash') pose.l=[-24+18*swing,52-13*air];
    if(key==='paper') pose.l=[-24+9*swing,36-10*s.bob];
  }
  const base=s.base, lift=(s.liftOffset||0)*(1-ease(t/.16));
  out.body=move(s.x,s.y+(pose.rise||0)+lift)+move(0,base*unit)+
    turn(angle,0,-base*unit)+scale(dir*unit*(1+squash*.7),unit*length)+move(0,-base);
  out['body:opacity']=round(1-ease((s.dock-.32)/.68));
  out.chest=turn(running?pose.tilt+2*cos(s.stride):0,0,31);
  out.shadow=move(s.x,s.ground+1)+scale(s.size*(1+s.land*.3));
  out['shadow:opacity']=round(.58*clamp(1-(s.floor-s.y)/(180*s.size)));
  out.dust=move(s.impactX||s.x,s.ground)+scale(s.size);
  out['dust:opacity']=round(s.impact);
  for(const sign of [-1,1]) out['dust'+sign]=move(sign*(30+44*(1-s.impact)),-13*(1-s.impact));
  for(const i of s.profile.arms) {
    const sign=i?1:-1, [x,y]=i?pose.r:pose.l;
    const shoulder=key==='moon' ? [19,1] : key==='climb' ? [17,-19] :
      key==='cloud'?[-50,11]:key==='dash'?[-31,31]:key==='paper'?[sign*15,24]:
      key==='push'?[-18,-7]:key==='underline'?[-29,12]:
      key==='telescope'?[i?34:7,17]:[sign*23,3];
    const hand=held&&key==='lean' ? [sign*12,7] : [x,y];
    const elbow=[x*.83,hand[1]*.4+9];
    if(key==='telescope'&&held) {elbow[0]=i?51:25;elbow[1]=i?-7:44;}
    if(key==='paper') {elbow[0]=i?47:6;elbow[1]=i?55:28;}
    if(key==='dash') {elbow[0]=-38;elbow[1]=58;}
    if(key==='cloud') elbow[0]=-65;
    if(key==='underline') elbow[1]=39;
    stroke(out,'arm'+i,bend(shoulder,elbow,hand));
    if(!propHand(key,i)) out['hand'+i]=move(...hand);
  }
  if(s.profile.legs===2) {
    for(let i=0;i<2;i++) {
      const sign=i?1:-1;
      const phase=s.stride+i*PI;
      let toe=sign*17, floor=62, knee=sign*13;
      if(running) {
        // The planted foot sweeps backwards as the other knee comes up.
        const back=cos(phase), lift=Math.max(0,sin(phase));
        toe=sign*7+31*back;
        floor+=s.bob*6-19*lift-4*back*back;
        knee=sign*12+13+13*back+13*lift;
      } else {
        toe+=sign*(pose.spread||0)+pose.kick*16+sign*air*13;
        floor-=Math.max(0,sign*pose.kick)*23+air*6;
        knee+=pose.kick*11+sign*air*7;
      }
      if(key==='cloud') {toe+=27;knee+=27;}
      const hip=key==='cloud'?[29+sign*14,19]:key==='moon'?[16,25]:key==='climb'?[-17,19]:key==='push'?[-11,23]:[sign*13,24];
      stroke(out,'leg'+i,bend(hip,[knee,floor-13],[toe,floor])+'l'+(running?10:sign*10)+' 0');
    }
  }
  expression(out,s,key,held,running,t);
  equipment(out,s,key,held,running,t,pose);
  return out;
}
