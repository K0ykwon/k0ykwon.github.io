import {cast} from './cast.js';
import {backdrops} from './backdrops.js';
import {puppet,poseAway} from './puppet.js';
import {advance,drop,lift,pull,holdDelay,slop} from './physics.js';

const ns='http://www.w3.org/2000/svg';
const svgNode=tag=>document.createElementNS(ns,tag);
const html=document.documentElement;

function origin(scene,profile) {
  const r=scene.stage.getBoundingClientRect();
  const [ox,oy,w,h]=scene.crop;
  return {
    x:r.left+(profile.anchor[0]-ox)*r.width/w,
    y:r.top+(profile.anchor[1]-oy)*r.height/h,
    unit:r.width/w
  };
}

export function playground({painter,enabled,rest}) {
  // There is one grip but several characters can be finding their way home.
  const away=new Map(), dragged=new WeakSet();
  let grip=null;

  function putBack(actor) {
    const trip=away.get(actor);
    if(!trip) return;
    trip.svg.remove();
    trip.patch.remove();
    actor.figure.removeAttribute('visibility');
    actor.figure.removeAttribute('opacity');
    delete actor.button.dataset.away;
    away.delete(actor);
    rest(actor);
  }

  function paint(trip) {
    const {actor,state,svg,draw}=trip;
    if(svg.dataset.phase!==state.phase) svg.dataset.phase=state.phase;
    const pose=poseAway(actor.key,state);
    draw(pose);
    if(state.dock>0) {
      const opacity=pose['body:opacity'];
      trip.patch.setAttribute('opacity',opacity);
      actor.figure.setAttribute('visibility','visible');
      actor.figure.setAttribute('opacity',1-opacity);
    }
  }

  function pickUp(g) {
    if(grip!==g || !enabled(g.scene) || away.has(g.actor)) return;
    const {actor,scene}=g;
    const profile=cast[actor.key];
    const home=origin(scene,profile);
    if(!home.unit) return;
    const state=lift(profile,home,html.clientWidth,html.clientHeight);
    const patch=svgNode('g');
    patch.innerHTML=backdrops[actor.key];
    const svg=svgNode('svg');
    svg.classList.add('mascot-trip');
    svg.dataset.traveler=actor.key;
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('stroke-linecap','round');
    svg.setAttribute('stroke-linejoin','round');
    svg.innerHTML=puppet(actor.key);
    const trip={actor,state,scene,svg,patch,draw:painter(svg)};
    g.trip=trip;
    g.offset=g.touch?-Math.max(53,state.size*63+22):g.id==='keys'?0:state.size*14;
    pull(state,g.x,g.y+g.offset,.04);
    state.vx=state.vy=0;
    state.liftOffset=g.touch ? home.y-state.y : 0;
    paint(trip);
    actor.figure.setAttribute('visibility','hidden');
    actor.figure.after(patch);
    delete actor.button.dataset.arming;
    actor.button.dataset.away='true';
    if(g.id!=='keys') dragged.add(actor.button);
    html.classList.add('carrying-mascot');
    document.body.append(svg);
    away.set(actor,trip);
  }

  function finish(cancel=false) {
    if(!grip) return;
    const {timer,actor,trip,id}=grip;
    grip=null;
    clearTimeout(timer);
    delete actor.button.dataset.arming;
    if(id!=='keys' && actor.button.hasPointerCapture(id)) actor.button.releasePointerCapture(id);
    if(!trip) return;
    html.classList.remove('carrying-mascot');
    if(cancel) putBack(actor);
    else drop(trip.state);
  }

  function reset() {
    finish(true);
    for(const actor of away.keys()) putBack(actor);
  }

  function down(e,scene,actor) {
    if(e.button!==0 || !e.isPrimary || grip || away.has(actor) || !enabled(scene)) return;
    const touch=e.pointerType==='touch';
    const g={scene,actor,id:e.pointerId,touch,x:e.clientX,y:e.clientY,last:e.timeStamp};
    grip=g;
    dragged.delete(actor.button);
    // Real pointer presses have capture. Document listeners also handle a
    // release outside the button if a platform cannot provide capture.
    try { actor.button.setPointerCapture(g.id); } catch {}
    if(touch) {
      actor.button.dataset.arming='true';
      g.timer=setTimeout(()=>pickUp(g),holdDelay);
    }
  }

  function move(e) {
    const g=grip;
    if(!g || e.pointerId!==g.id) return;
    if(!g.trip) {
      const distance=Math.hypot(e.clientX-g.x,e.clientY-g.y);
      if(g.touch) {
        // A swipe before the hold belongs entirely to native scrolling.
        if(distance>slop) {dragged.add(g.actor.button);finish(true);}
        return;
      }
      if(distance<5) return;
      pickUp(g);
    }
    if(!g.trip) return;
    // As soon as the finger travels, finish the upward easing so even
    // the first fast movement leaves the character clear of the fingertip.
    const state=g.trip.state;
    if(g.touch && state.liftOffset) {
      const distance=Math.hypot(e.clientX-g.x,e.clientY-g.y);
      state.liftOffset*=Math.max(0,1-distance/22);
    }
    pull(state,e.clientX,e.clientY+g.offset,(e.timeStamp-g.last)/1000);
    g.last=e.timeStamp;
  }

  function keyboard(e,scene,actor) {
    if(!enabled(scene)) return;
    const accept=e.key===' '||e.key==='Enter';
    if(!grip && !away.has(actor) && e.shiftKey && accept && !e.repeat) {
      e.preventDefault();
      const {x,y}=origin(scene,cast[actor.key]);
      grip={actor,scene,id:'keys',x,y};
      pickUp(grip);
    } else if(grip?.id==='keys' && grip.actor===actor) {
      const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if(!dir && !accept && e.key!=='Escape') return;
      e.preventDefault();
      if(dir) {
        const s=grip.trip.state, d=e.shiftKey?64:22;
        pull(s,s.x+d*dir[0],s.y+d*dir[1],.05);
      } else if(!e.repeat) finish(e.key==='Escape');
    }
  }

  function bind(scene,actor) {
    const b=actor.button;
    b.addEventListener('pointerdown',e=>down(e,scene,actor));
    b.addEventListener('lostpointercapture',e=>{
      if(e.pointerId===grip?.id) finish(true);
    });
    // Only the long press claims touch moves. Do not disable scrolling on
    // the illustration, and never suppress pinch gestures.
    b.addEventListener('touchmove',e=>{
      if(grip?.actor===actor && grip.touch && grip.trip && e.touches.length===1 && e.cancelable) e.preventDefault();
    },{passive:false});
    b.addEventListener('contextmenu',e=>{if(grip?.actor===actor && grip.touch) e.preventDefault();});
    b.addEventListener('click',e=>{
      if(away.has(actor) || (e.detail && dragged.has(b))) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      dragged.delete(b);
    },true);
    b.addEventListener('keydown',e=>keyboard(e,scene,actor));
    b.addEventListener('blur',()=>{if(grip?.id==='keys' && grip.actor===actor) finish(true);});
  }

  document.addEventListener('pointermove',move,{passive:true});
  document.addEventListener('pointerdown',e=>{
    if(grip?.touch && e.pointerType==='touch' && !e.isPrimary) finish(true);
  },true);
  document.addEventListener('pointerup',e=>{if(grip?.id===e.pointerId) finish();});
  document.addEventListener('pointercancel',e=>{if(grip?.id===e.pointerId) finish(true);});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && (grip || away.size)) {
      e.preventDefault();
      reset();
    }
  },true);
  window.addEventListener('blur',reset);
  window.addEventListener('pagehide',reset);
  window.addEventListener('resize',reset);
  window.addEventListener('scroll',()=>{
    if(grip?.touch && !grip.trip) finish(true);
  },{passive:true});

  function update(dt) {
    for(const [actor,trip] of away) {
      const s=trip.state;
      // Measure during the return so the jump still meets the letter after
      // scrolling or switching languages. The artwork may be mid-transition.
      if(s.phase!=='held') s.home=origin(trip.scene,s.profile);
      let remaining=dt;
      while(remaining>0 && s.phase!=='home') {
        const step=Math.min(remaining,1/90);
        advance(s,step);
        remaining-=step;
      }
      if(s.phase==='home') putBack(actor);
      else paint(trip);
    }
  }
  return {bind,reset,update,busy:actor=>away.has(actor)||grip?.actor===actor};
}
