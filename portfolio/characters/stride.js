import {sin,cos,PI,round,move} from './drawing.js';

// Each drawing has different attachment points. Hip fields are centre, spacing,
// height, stride radius and foot lift. The last two stay short on squat bodies.
const hips={
  hop:[0,14,33,22,10], lean:[-18,11,45,30,16], cheer:[0,9,31,26,12],
  cloud:[29,14,20,18,12], telescope:[0,15,34,26,13], chart:[0,10,31,20,11],
  moon:[15,8,34,22,14], push:[-20,9,45,24,13], climb:[-24,12,24,22,11],
  underline:[-2,12,31,23,11], read:[0,12,16,18,13],
  deliver:[0,15,36,23,10], hello:[0,12,31,21,10]
};
const sockets={
  lean:[[-29,-16],[20,-15]], cheer:[[-37,0],[37,0]], cloud:[[-47,6]],
  telescope:[[-27,11],[29,13]],moon:[[14,2],[31,7]],push:[null,[-20,-6]],
  climb:[[-11,-15],[30,-22]],underline:[null,[-20,19]],
  paper:[[-15,25],[13,12]],dash:[[-31,31],[53,-10]],deliver:[[-36,-2],[35,-4]],
  hello:[[-19,-3],[20,0]]
};

const mix=(a,b,k)=>a+(b-a)*k;
const blend=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)];
const point=p=>p.map(round).join(' ');
const curve=(a,b,c)=>'M'+point(a)+'Q'+point(b)+' '+point(c);
const stroke=(out,key,d)=>{out[key+'0:d']=out[key+'1:d']=d;};

// The envelope has two long legs attached at opposite corners of its sloped
// bottom seam. Its trailing foot tips down as the forward knee comes up.
function envelopeLegs(out,s,pose,tilt) {
  const {pace,air,carry}=s;
  for(let i=0;i<2;i++) {
    const hip=i?[32,24]:[-46,33];
    const phase=s.stride+i*PI;
    const up=Math.max(0,-sin(phase))*pace;
    const kick=Math.max(0,(i?1:-1)*pose.kick);
    const hanging=(i?42:-59)+13*pose.kick+(i?9:-7)*air;
    const step=(i?41:-58)+(i?30:23)*s.reach*cos(phase);
    const x=mix(hanging,step,pace);
    const toeY=i ? 3+kick*4 : 3+carry*5+up*10+air*5;
    const toeX=i ? 15 : 16-toeY*.9;
    const lift=kick*18+air*15+up*(i?33:26);
    const y=s.base-8-toeY+s.bob*s.profile.bounce-lift-x*sin(tilt*PI/180);
    const bend=kick+up+.45*air;
    const knee=[(hip[0]+x)/2+(i?13:7)+(i?35:15)*bend,(hip[1]+y)/2-6-23*bend];
    stroke(out,'leg'+i,curve(hip,knee,[x,y])+'l'+point([toeX,toeY]));
  }
}

// The run is a series of planted, passing and lifted poses. The two feet
// share a contact height. Trailing toes roll off instead of sliding sideways.
export function legs(out,key,s,pose,tilt) {
  if(key==='dash') return envelopeLegs(out,s,pose,tilt);
  const [center,span,y,radius,lift]=hips[key];
  const run=s.pace,air=s.air,kick=pose.kick||0;
  for(let i=0;i<2;i++) {
    const side=i?1:-1;
    const hip=center+side*span;
    const phase=s.stride+i*PI;
    const swing=cos(phase),high=Math.max(0,-sin(phase));
    const reach=radius*s.reach;
    const free=hip+side*(4+(pose.spread||0)+7*air)+kick*9;
    // Each foot keeps its own track in this three-quarter view. The body
    // silhouettes leave only a few pixels between the knees and the ground.
    const track=Math.max(10,span+2+reach*.28+side*reach*.56*swing);
    const step=center+side*track;
    const foot=mix(free,step,run);
    const tuck=lift*(Math.max(0,side*kick)*.78+air*.63);
    const curl=mix(tuck,lift*high,run);
    const depth=key==='moon'||key==='telescope'?5:6;
    const yaw=tilt*PI/180;
    const bottom=s.base-depth+s.bob*(s.profile.bounce??5)-curl-foot*sin(yaw);
    const toe=mix(side*(9-2*air),i?9-5*high:-4-5*high,run);
    const knee=mix(hip,foot,.48)+run*(4+6*high)+5*air+kick*3;
    const ankle=bottom-2;
    const d=curve([hip,y],[knee,(y+ankle)/2-2],[foot,ankle])+
      'q'+round(toe*.1)+' 2 '+round(toe*.55)+' 2h'+round(toe*.45);
    stroke(out,'leg'+i,d);
  }
}

// Hand centres are also prop pivots. Each pair of run targets keeps hands
// outside the silhouette while the nearer arm counter-swings with the foot.
const effort={
  lean:(k,a)=>[[-56-6*k,9-14*k-14*a],[43-6*k,6+14*k-13*a]],
  cheer:(k,a)=>[[-63-5*k,-3-13*k-14*a],[63-5*k,-3+13*k-14*a]],
  cloud:(k,a)=>[[-22+6*k,34-5*k-7*a]],
  telescope:(k,a)=>[[-66-4*k,13-14*k-13*a],[64-4*k,8+12*k-17*a]],
  moon:(k,a)=>[[-25-6*k,14-11*k-15*a],[62-4*k,14+10*k-13*a]],
  push:(k,a)=>[null,[32-5*k,6+13*k-15*a]],
  climb:(k,a)=>[[-57-4*k,-21-8*k-5*a],[54-5*k,4+11*k-19*a]],
  underline:(k,a)=>[null,[54+3*k,18+6*k-8*a]],
  paper:(k,a)=>[[1+3*k,40-3*a],[66+4*k,10+5*k-6*a]],
  dash:(k,a)=>[[-11-7*k,56+5*k-7*a],[87+4*k,-25-9*k-5*a]],
  deliver:(k,a)=>[[-66-7*k,8-13*k-12*a],[70+3*k,6+5*k-9*a]],
  hello:(k,a)=>[[-54-5*k,3-13*k-12*a],[55-5*k,5+13*k-14*a]]
};

// A free hand is a continuation of the wrist, with an uninterrupted contour.
// Props include a drawn hand at their grip point.
export const propHand=(key,i)=>i===1 && ['paper','underline','deliver'].includes(key);
export const frontArm=(key,i)=>key==='paper' ? i===0 : ['cloud','push','underline','dash'].includes(key);
export function arms(out,key,s,pose) {
  if(!s.profile.arms.length) return;
  const k=sin(s.stride)*s.pace;
  const targets=effort[key](k,s.air);
  for(const i of s.profile.arms) {
    const socket=sockets[key][i],side=i?1:-1;
    const field=i?'r':'l';
    const hand=blend(targets[i],pose[field],s.carry);
    pose[field]=hand;
    const [x,y]=hand;
    // Keep the near arm bent across the seam and the far fist raised.
    if(key==='dash') {
      const bend=i?[70,-1]:[-31,50];
      const wrist=i?[x-5,-10-2*k]:[x-16,y+4];
      stroke(out,'arm'+i,curve(socket,bend,wrist)+'L'+point(hand));
      out['join'+i]=move(...socket);
      continue;
    }
    const elbow=[mix(socket[0],x,.61)+side*4,mix(socket[1],y,.53)+10];
    switch(key) {
      case 'telescope': elbow[0]=side*(54+3*k);elbow[1]=y+15;break;
      case 'cloud': elbow[0]=-73;elbow[1]=44;break;
      case 'moon': elbow[1]=y+10;break;
      case 'push': elbow[1]=24;break;
      case 'underline': elbow[1]=38;break;
      case 'paper': elbow[0]=i?48:x;elbow[1]=i?50:27;break;
      case 'deliver': if(i) elbow[1]=23;break;
      case 'hello': if(!i) elbow[1]=4;break;
    }
    let d=curve(socket,elbow,hand);
    if(!propHand(key,i) && key!=='paper' && key!=='push') {
      // Small rounded mitten with a thumb on the two waving characters.
      d+='l'+(side*3)+' -1';
      if(key==='cheer'||key==='hello') d+='M'+point(hand)+'l'+(-side*2)+' -6';
    }
    stroke(out,'arm'+i,d);
    if(frontArm(key,i)) out['join'+i]=move(...socket);
  }
}
