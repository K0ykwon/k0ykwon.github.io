import {beat,clamp,step,move,turn,size,sin,cos,PI,round} from './drawing.js';
import {arms} from './stride.js?v=3';

// Local right always points at the host. Each beat is timed from the
// visitor's landing (t) or the reply (r), independent of reading speed.
export function titleVisit({s,actor,friend,t,answer,end,pose,hostPose:host}) {
  const r=t-answer, key=actor.key;
  const first=beat(t,.05,.47,answer-.64,answer-.17);
  const last=beat(t,answer+.08,answer+.52,end-.28,end+.35);
  const together=beat(t,0,.39,end-.18,end+.52);
  const pulse=(time,duration=.62)=>beat(time,0,duration*.4,duration*.54,duration);
  const nod=time=>pulse(time)+.6*pulse(time-.67,.5);
  const lean=a=>{pose.chest=turn(a,0,s.base-6);};
  const look=(x,y)=>{pose.face=move(x,y);};
  const surprise=k=>{pose['accent:opacity']=round(k);};
  const sleepy=k=>{pose.blink='scale(1 '+round(1-.91*k)+')';};
  function jump(time,height,duration=.7) {
    const p=clamp(time/duration), air=4*p*(1-p);
    s.land=Math.max(s.land,.56*pulse(time+.27,.27),.77*pulse(time-duration,.32));
    s.air=Math.max(s.air,air);
    s.y-=air*height*s.size;
  }
  // Reuse the walk rig, including the inner and outer arm strokes. Props
  // pivot at the actual hand after interpolation so they never float away.
  function reach(k,l,right) {
    const hands={l,r:right};
    arms(pose,key,{...s,carry:k},hands);
    return hands.r;
  }
  function hold(prop,k,hand,grip,angle) {
    const [x,y]=reach(k,key==='paper'?[1,40]:[-66,8],hand);
    pose[prop]=move(x,y-grip)+turn(angle,0,grip);
  }
  function flip(time) {
    const phase=step(time,0,.83);
    pose.sheet='scale('+round(cos(phase*PI))+' 1)';
    pose['sheet:opacity']=round(beat(time,0,.09,.76,.89));
  }
  // A second quick action borrows the host's own joints and timing.
  function replay(u,strength=1) {
    if(u>=0 && u<1.33) {
      const active=strength*beat(u,0,.22,.87,1.33);
      Object.assign(host,friend.pose({t,u,x:friend.x||0,y:friend.y||0,active,
        rhythm:active*sin(3*PI*u),breath:sin(2.22*t)}));
    }
  }

  switch(key+'/'+friend.key) {
    // About
    case 'cheer/lean':
      jump(t-.62,31,.85);
      reach(first,[-59,-38],[60,-38]);
      lean(6*nod(r-.22));
      surprise(pulse(t-.71,.82));
      break;
    case 'lean/cheer':
      // The second jump barely clears the ground. Kite counts it anyway.
      jump(t-.45,21,.57);
      jump(t-1.37,10,.43);
      look(3*first-4*last,3*last);
      lean(-5*last);
      surprise(pulse(r-.28));
      break;
    case 'lean/cloud':
      lean(18*last);
      s.land=1.3*last;
      s.x+=s.dir*37*last*s.size;
      sleepy(beat(t,answer+.58,answer+1.04,end-.12,end+.4));
      reach(last,[-49,28],[22,22]);
      break;
    case 'cloud/lean':
      s.y-=(52+6*sin(3*t))*together*s.size;
      s.air=.55*together;
      lean(6*first-3*last);
      look(2*together,-4*together);
      if(last) host.open='scale(1 '+round(1-.91*last)+')';
      break;
    case 'cheer/cloud':
      jump(t-.54,36,1.06);
      reach(first,[-48,-38],[64,-43]);
      lean(6*first-5*last);
      if(last) host.open='scale(1 '+round(1-.91*last)+')';
      break;
    case 'cloud/cheer': {
      const hush=beat(t,.21,.74,answer+.75,answer+1.31);
      sleepy(hush);
      lean(5*hush);
      s.land=.52*hush;
      // A tiny, deliberately quiet cheer.
      replay(r*.73,.19);
      jump(r-1.26,6,.47);
      break;
    }

    // Research
    case 'telescope/chart':
      reach(first,[-60,12],[61,-38]);
      look(together,-2.5*first+4*last);
      surprise(pulse(t-.35,.95));
      lean(5*first-7*pulse(r-.34,.94));
      break;
    case 'chart/telescope': {
      const point=pulse(t-.27,1.31);
      pose.map=move(0,1-2*point)+turn(-8*point,0,12);
      look(2*together,point-3*last);
      const wink=pulse(r-.97,.68);
      if(wink) host.star0=size(1-.9*wink,868.5,62);
      surprise(pulse(r-1.21,.8));
      break;
    }
    case 'moon/telescope':
      s.y-=s.size*first*(16+4*sin(3*t));
      s.air=.42*first;
      reach(first,[-24,7],[59+7*sin(8*t),-27+9*cos(8*t)]);
      lean(7*first-9*pulse(r-.19,1.12));
      surprise(pulse(r-.67,.77));
      break;
    case 'telescope/moon':
      lean(9*first-7*last);
      reach(first,[-56,6],[46,-16]);
      look(2*first-6*last,-3*first+2*last);
      surprise(pulse(r-.51,.88));
      break;
    case 'chart/moon':
      pose.map=move(0,1-2*first)+turn(3*first*sin(10*t)-8*last,0,12);
      look(together,first*2*sin(5*t)-2*last);
      lean(-4*last);
      if(r>1.28) replay(r-1.28);
      break;
    case 'moon/chart': {
      const poseLeft=pulse(t-.03,1.18),poseRight=pulse(t-1.15,1.18);
      lean(10*(poseLeft-poseRight));
      reach(first,[-27,-11],[63,8]);
      jump(r-.68,20,.87);
      surprise(pulse(r-.64,.91));
      break;
    }

    // Software
    case 'climb/push':
      lean(5*first);
      jump(r-.24,21,.64);
      reach(last,[-57,-10],[63,-53]);
      surprise(pulse(r-.14,.78));
      break;
    case 'push/climb': {
      const shove=nod(t-.12);
      reach(shove,null,[53,1]);
      lean(6*shove-4*last);
      look(1.5*first,-2*last);
      break;
    }
    case 'push/crawl':
      lean(9*first-7*last);
      reach(first,null,[54,-2]);
      surprise(pulse(t-.17,.61));
      look(1.2*first-3*last,1.5*first);
      break;
    case 'crawl/push': {
      // A four-count on the antennae, then push together.
      const count=step(r,.07,1.95), shove=pulse(r-1.53,.83);
      const tick=sin(8*PI*count);
      pose.a=turn(18*tick-30*shove,25,-33);
      pose.b=turn(-18*tick-30*shove,42,-28);
      lean(5*first+8*shove);
      s.x+=s.dir*7*shove*s.size;
      if(r>=0) {
        host.torso=turn(-5*shove,396,321);
        host.elbow=turn(8*shove,456,242);
      }
      break;
    }
    case 'climb/crawl':
      s.land=.46*first;
      reach(first,[-54,19],[45,21]);
      look(2*first,4*first);
      lean(5*first+4*last*sin(8*PI*step(r,.07,2.17)));
      break;
    case 'crawl/climb':
      for(let i=0;i<4;i++) {
        const tick=pulse(t-.12-.41*i,.62);
        pose['toe'+i]=turn(-43*tick,0,9);
      }
      jump(r-.38,10,.66);
      surprise(pulse(r-.06,.72));
      break;

    // Writing
    case 'paper/underline':
      hold('note',first,[74,-11],25,12+3*sin(4*t)-10*first);
      pose.tail=turn(11*last*sin(7*t),-24,28);
      lean(5*first);
      jump(r-1.16,13,.73);
      break;
    case 'underline/paper': {
      const point=nod(t-.11);
      hold('pencil',point,[62,14],0,-20-38*point);
      lean(4*point-5*last);
      if(last) host.paper=turn(12*sin(6*r)*last,1001,190);
      surprise(pulse(r-.42,.9));
      break;
    }
    case 'underline/read':
      hold('pencil',together,[57,16],0,-20-13*first+33*last);
      look(2*together,5*last);
      lean(-7*last);
      surprise(pulse(r-.81,.91));
      break;
    case 'read/underline': {
      const hide=beat(t,.06,.47,answer+.24,answer+1.14);
      pose.book=move(0,-18*hide)+turn(7*hide,0,12);
      look(2*together,-2*hide);
      flip(r-1.27);
      break;
    }
    case 'read/paper':
      flip(t<1.1?t-.13:t-1.15);
      lean(6*first);
      jump(r-.33,18,.67);
      pose.book=move(0,-3*last)+turn(6*last*sin(6*r),0,13);
      break;
    case 'paper/read':
      hold('note',first,[71,1],25,12-8*first);
      lean(7*first+5*nod(r-.55));
      pose.tail=turn(9*last*sin(7*t),-24,28);
      if(r>1.34) replay(r-1.34);
      break;

    // Contact
    case 'dash/deliver':
      s.land=.46*first;
      lean(6*first-8*pulse(r-.05,1.15));
      look(2*first,4*last);
      reach(last,[-11,56],[91,9]);
      break;
    case 'deliver/dash':
      hold('envelope',first,[83,12],15,12-17*first+9*last);
      lean(4*first-8*last);
      surprise(pulse(r-.48,.94));
      break;
    case 'dash/hello': {
      const go=beat(r,.8,1.14,2.04,2.44);
      if(r>=0 && r<1.04) {
        host.open='scale(1 '+round(1-.94*pulse(r,.68))+')';
        host['open:opacity']=1;
        host['closed:opacity']=0;
      }
      s.pace=go;
      s.stride=4*PI*step(r,.8,2.44);
      s.reach=.66;
      s.bob=go*sin(s.stride)**2;
      s.y-=s.bob*6*s.size;
      break;
    }
    case 'hello/dash':
      reach(first,[-52,15],[69,-45]);
      if(t<1.33) replay(t);
      lean(-8*last);
      look(-4*last,0);
      surprise(pulse(r-.18,1.05));
      break;
    case 'deliver/hello':
      hold('envelope',together,[70,-5],15,12+12*first*sin(7*t)-20*last);
      look(3*first,4*first-2*last);
      surprise(pulse(t-.23,.86));
      jump(r-.71,16,.78);
      break;
    case 'hello/deliver':
      lean(7*first-4*last);
      look(3*first-4*pulse(r-.11,.87),2*first);
      reach(beat(r,.69,1.05,2.35,2.76),[-52,13],[65+8*sin(8*r),-38+8*cos(8*r)]);
      surprise(pulse(r-1,.8));
      break;
  }
}
