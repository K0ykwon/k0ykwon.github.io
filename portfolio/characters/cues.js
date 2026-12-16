import {beat,step,move,turn,round,sin,PI,poseFor} from './drawing.js';

// The lead actor gets one entrance. Subsequent visits use a smaller gesture,
// and a tap or a lift always wins over a scripted action.
const leads=new Set(['cheer','telescope','crawl','underline','dash']);
export function resetCues(scene,enter) {
  scene.glanceAt=12+Math.random()*7;
  scene.glance=null;
  for(const a of scene.actors) {
    a.entry=enter && leads.has(a.key) ? (scene.seen ? .48 : 1) : 0;
    a.next=leads.has(a.key) ? 10+Math.random()*4 : a.delay;
    a.bumpAt=-10;
    a.bump=a.peek=a.aim=0;
    a.approaching=false;
    a.watch=null;
  }
}

export function titlePose(actor,state) {
  const {key,entry,bump,aim}=actor;
  const u=(state.t-.15)/(entry===1?1:.65);
  const arriving=entry && u<1.33;
  if(arriving) {
    // The printed underline is already there. Cover it until the pen moves.
    const phase=key==='underline'?Math.max(.13,u):u;
    state={...state,u:phase,active:beat(phase,0,.22,.87,1.33)*entry};
  }
  if(key==='telescope' && aim) state={...state,active:0};
  const p=poseFor(actor,state);
  if(key==='telescope' && aim) p.scope=turn(aim,489,132)+' '+p.scope;
  if(arriving && key==='dash') {
    const flight=1-step(u,0,.66);
    const land=beat(u,.56,.7,.73,.94);
    const lift=sin(PI*flight);
    p.runner=move(entry*(111*flight-6*land),entry*(-18*lift+7*land))+' '+
      turn(entry*(-13*flight+5*land),482,151)+' '+p.runner;
    p['speed:opacity']=round(1-flight);
  } else if(key==='dash') p['speed:opacity']=1;
  if(arriving && key==='crawl') {
    // Nibble pulls each ring up the slope in turn. Its foot moves with it.
    for(let i=0;i<=4;i++) {
      const rest=1-step(u,.095*i,.75+.095*i);
      const offset=move(-46*rest*entry,(23*rest-5*sin(2*PI*rest))*entry)+' ';
      const part=i===4?'head':'ring'+i;
      p[part]=offset+p[part];
      if(i<4) p['foot'+i]=offset+p['foot'+i];
    }
  }
  if(bump) {
    // Some bodies are part of the lettering. Only compress complete shapes.
    p.open='scale(1 '+round(1-.88*bump)+')';
    p['open:opacity']=1;
    p['closed:opacity']=0;
    if(key==='cheer') p.dance=squash(901,382,bump)+' '+p.dance;
    else if(key==='dash') p.runner=squash(490,260,bump)+' '+p.runner;
    else if(key==='push') {
      const bend=squash(396,325,bump)+' ';
      p.torso=bend+p.torso;
      p.elbow=bend+p.elbow;
    } else if(key==='lean') p.head=move(0,4*bump)+' '+p.head;
  }
  return p;
}

const squash=(x,y,k)=>move(x,y)+' scale('+round(1+.06*k)+' '+round(1-.12*k)+') '+move(-x,-y);
export function coverPose(p,pip,ping) {
  const k=pip.peek;
  if(k) {
    p.pHead=move(5*k,-6*k)+' '+turn(4*k,392,536)+' '+p.pHead;
    p.pRight=move(8*k,-2*k)+' '+p.pRight;
    p.pLeft=move(4*k,0)+' '+p.pLeft;
  }
  if(pip.bump) {
    p.pHead=move(0,17*pip.bump)+' '+p.pHead;
    p.pOpen='scale(1 '+round(1-.88*pip.bump)+')';
  }
  if(ping.bump) p.yPair=squash(800,865,ping.bump);
  return p;
}

// Travel positions use viewport pixels. Convert them back to the drawing
// once, including keyboard and touch input, without an idle layout read.
export function attention(scene,time,dt,travel,quiet) {
  const {actors}=scene;
  const states=actors.map(a=>travel.stateFor(a));
  const moving=states.find(s=>s?.phase==='held') || states.find(s=>s && !['approach','meet'].includes(s.phase));
  let target;
  if(moving) {
    const [x,y,w,h]=scene.crop;
    const rect=scene.stage.getBoundingClientRect();
    if(rect.width && rect.height) target={
      x:x+(moving.x-rect.left)*w/rect.width,
      y:y+(moving.y-rect.top)*h/rect.height
    };
  }
  if(!quiet || states.some(Boolean)) scene.glance=null;
  else if(time>=scene.glanceAt && actors.every(a=>time-a.start>1.35)) {
    const i=Math.floor(Math.random()*(actors.length-1));
    scene.glance={i,start:time};
    scene.glanceAt=time+17+Math.random()*9;
  }
  const blend=1-Math.exp(-dt*9);
  actors.forEach((actor,i)=>{
    const s=actor.partner && travel.stateFor(actor.partner);
    const approach=s?.phase==='approach';
    if(approach && !actor.approaching) {
      const size=s.home.unit;
      if(Math.abs(s.x-s.hostX)<Math.max(22,actor.box[2]*size*.52) &&
         s.y-s.hostY<Math.max(16,actor.box[3]*size*.22)) actor.bumpAt=time;
    }
    actor.approaching=approach;
    actor.bump=approach?beat(time-actor.bumpAt,.04,.16,.19,.45):0;
    actor.watch=null;
    if(states[i] || actor.partner) actor.entry=0;
    if(actor.key==='peek') {
      const watching=states[1]?.phase==='held' && !states[0];
      actor.peek+=blend*(Number(watching)-actor.peek);
      if(!watching && actor.peek<.01) actor.peek=0;
      if(watching) actor.watch=target;
    }
    if(actor.key==='telescope') {
      const tracking=target && !states[i] && !actor.partner && target.x>515;
      const pitch=tracking?Math.atan2(target.y-132,target.x-489)*180/PI+12:0;
      const angle=tracking?Math.max(-8,Math.min(5,pitch))-2.5*actor.y:0;
      actor.aim+=blend*(angle-actor.aim);
      if(!tracking && Math.abs(actor.aim)<.02) actor.aim=0;
      if(tracking) {
        actor.watch=target;
        actor.entry=0;
      }
    }
    if(scene.glance && (i===scene.glance.i || i===scene.glance.i+1)) {
      const first=i===scene.glance.i,side=first?1:-1;
      const u=time-scene.glance.start-(first?0:.17);
      // A glance across the lettering, then one looks away first.
      if(u>=0 && u<1.14) actor.watch={
        x:actor.box[0]+actor.box[2]/2+side*(u<.64?340:-190),
        y:actor.box[1]+actor.box[3]/2+(u<.64?(actors[i+side].box[1]-actor.box[1]):160)
      };
    }
  });
}
