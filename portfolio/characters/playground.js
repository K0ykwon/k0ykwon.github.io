import {cast} from './cast.js?v=3';
import {closestFriend} from './dialogue.js?v=polish';
import {backdrops} from './backdrops.js?v=software-ink';
import {puppet,poseAway} from './puppet.js?v=3';
import {advance,drop,lift,pull,holdDelay,slop} from './physics.js?v=visits';
import {beginVisit,advanceVisit,endVisit} from './visits.js?v=polish';
import {pipWindow} from './cover-visits.js';

const ns='http://www.w3.org/2000/svg';
const svgNode=tag=>document.createElementNS(ns,tag);
const html=document.documentElement;

function origin(scene,profile) {
  const r=scene.stage.getBoundingClientRect();
  const [ox,oy,w,h]=scene.crop;
  return {
    x:r.left+(profile.anchor[0]-ox)*r.width/w,
    y:r.top+(profile.anchor[1]-oy)*r.height/h,
    unit:r.width/w,ax:profile.anchor[0],ay:profile.anchor[1]
  };
}

export function playground({painter,enabled,rest,speech}) {
  // There is one grip but several characters can be finding their way home.
  const away=new Map(), dragged=new WeakSet();
  const topbar=document.querySelector('.ykr-topbar');
  let grip=null;

  function leave(trip,goHome=false) {
    const v=trip.visit;
    if(!v) return;
    v.window?.remove();
    endVisit(v,goHome);
    delete trip.visit;
    if(goHome) speech.part(trip);
  }

  function putBack(actor) {
    const trip=away.get(actor);
    if(!trip) return;
    leave(trip);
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
    const v=trip.visit;
    if(v) {
      Object.assign(pose,v.pose);
      if(v.squeeze) pose.body+=v.squeeze;
      v.window?.paint(pose,v.rim);
    }
    draw(pose);
    // Keep Ping reachable beside Pip even on a very small touch screen.
    const hitX=v?.rim?Math.min(state.x,v.host.x-trip.half):state.x;
    trip.target.setAttribute('transform','translate('+hitX+' '+state.y+')');
    if(state.dock>0) {
      const opacity=pose['body:opacity'];
      trip.patch.setAttribute('opacity',opacity);
      actor.figure.setAttribute('visibility','visible');
      actor.figure.setAttribute('opacity',1-opacity);
    }
  }

  // Only the small hit area travels over the page. The rest of the
  // viewport stays available for scrolling, links and other characters.
  function makeTrip(scene,actor,state) {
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
    const target=svgNode('rect');
    target.classList.add('catch-mascot');
    const half=Math.max(24,state.size*(state.profile.pad||74)*.83);
    trip.half=half;
    const top=Math.max(half,(state.profile.top||0)*state.size);
    const bottom=Math.max(half,(state.profile.base||0)*state.size);
    target.setAttribute('x',-half);
    target.setAttribute('y',-top);
    target.setAttribute('width',half*2);
    target.setAttribute('height',top+bottom);
    target.setAttribute('rx',half*.62);
    svg.append(target);
    bindPointer(target,scene,actor,trip);
    trip.target=target;
    actor.figure.setAttribute('visibility','hidden');
    actor.figure.after(patch);
    actor.button.dataset.away='true';
    away.set(actor,trip);
    document.body.append(svg);
    return trip;
  }

  function pickUp(g) {
    if(grip!==g || !enabled(g.scene)) return;
    const {actor,scene,returning}=g;
    const profile=cast[actor.key];
    const home=origin(scene,profile);
    if(!home.unit || away.get(actor)!==returning) return;
    const state=lift(profile,home,html.clientWidth,html.clientHeight);
    const trip=returning||makeTrip(scene,actor,state);
    const previous=trip.state;
    const keys=g.id==='keys';
    trip.svg.toggleAttribute('data-key-focus',keys);
    // A second grab keeps the same SVG, pointer capture and empty letter.
    // Keep the grip point under the cursor instead of snapping to the centre.
    g.dx=returning ? previous.x-g.x : 0;
    g.dy=g.touch ? -Math.max(53,state.size*Math.max(63,state.base-5)+22) : returning ? previous.y-g.y : keys?0:state.size*14;
    if(returning) {
      leave(trip);
      state.dir=previous.dir;
      trip.patch.removeAttribute('opacity');
      actor.figure.removeAttribute('opacity');
      actor.figure.setAttribute('visibility','hidden');
      trip.state=state;
    }
    g.trip=trip;
    const y=previous.y;
    pull(state,g.x+g.dx,g.y+g.dy,.04);
    state.vx=state.vy=0;
    state.liftOffset=g.touch ? y-state.y : 0;
    paint(trip);
    delete actor.button.dataset.arming;
    trip.svg.removeAttribute('data-arming');
    if(!keys) dragged.add(actor.button);
    html.classList.add('carrying-mascot');
    speech.pickup(trip);
    // A new guest can be dropped on the same host before the next frame.
    // Detach the earlier pair now so it cannot clear the new guest's link.
    for(const other of away.values()) if(other!==trip && other.visit) leave(other,true);
  }

  function companion(trip,point) {
    const {scene,actor,state}=trip;
    const points=[state];
    if(point) points.push({x:point.clientX,y:point.clientY});
    const friends=scene.actors.filter(a=>a!==actor && !away.has(a)).map(other=>{
      const profile=cast[other.key];
      const {x,y,unit}=origin(scene,profile);
      const radius=Math.max(44,Math.min(132,unit*profile.scale*profile.pad+state.size*63));
      return {actor:other,x,y,radius};
    });
    return closestFriend(points,friends);
  }

  function finish(cancel=false,point) {
    if(!grip) return;
    const {timer,actor,target,returning,trip,id}=grip;
    grip=null;
    clearTimeout(timer);
    delete actor.button.dataset.arming;
    returning?.svg.removeAttribute('data-arming');
    if(id!=='keys' && target.hasPointerCapture(id)) target.releasePointerCapture(id);
    if(!trip) return;
    html.classList.remove('carrying-mascot');
    if(cancel) {
      speech.reset();
      putBack(actor);
    } else {
      const friend=companion(trip,point);
      const pair=speech.release(trip,friend);
      if(pair) {
        const host=origin(trip.scene,cast[friend.key]);
        trip.visit=beginVisit(trip,friend,host,pair);
        if(actor.key==='peek') trip.visit.window=pipWindow(trip.svg);
      } else drop(trip.state);
    }
  }

  function reset() {
    speech.reset();
    finish(true);
    for(const actor of away.keys()) putBack(actor);
  }

  function down(e,scene,actor,returning) {
    if(e.button!==0 || !e.isPrimary || grip || away.get(actor)!==returning || !enabled(scene)) return;
    const touch=e.pointerType==='touch';
    const g={scene,actor,returning,target:e.currentTarget,id:e.pointerId,touch,x:e.clientX,y:e.clientY,last:e.timeStamp};
    grip=g;
    dragged.delete(actor.button);
    // Real pointer presses have capture. Document listeners also handle a
    // release outside the button if a platform cannot provide capture.
    try { g.target.setPointerCapture(g.id); } catch {}
    if(touch) {
      const mark=returning?.svg||actor.button;
      mark.dataset.arming='true';
      g.timer=setTimeout(()=>pickUp(g),holdDelay);
    } else if(returning) {
      pickUp(g);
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
    pull(state,e.clientX+g.dx,e.clientY+g.dy,(e.timeStamp-g.last)/1000);
    // Sync both the drawing and the catch target even if the next animation
    // frame is delayed immediately after a long press.
    paint(g.trip);
    g.last=e.timeStamp;
  }

  function keyboard(e,scene,actor) {
    if(!enabled(scene)) return;
    const accept=e.key===' '||e.key==='Enter';
    if(!grip && e.shiftKey && accept && !e.repeat) {
      e.preventDefault();
      const returning=away.get(actor);
      const {x,y}=returning?.state||origin(scene,cast[actor.key]);
      grip={actor,scene,returning,id:'keys',x,y};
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

  function bindPointer(b,scene,actor,returning) {
    b.addEventListener('pointerdown',e=>down(e,scene,actor,returning));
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
  }

  function bind(scene,actor) {
    const b=actor.button;
    bindPointer(b,scene,actor);
    b.addEventListener('keydown',e=>keyboard(e,scene,actor));
    b.addEventListener('blur',()=>{
      away.get(actor)?.svg.removeAttribute('data-key-focus');
      if(grip?.id==='keys' && grip.actor===actor) finish(true);
    });
  }

  document.addEventListener('pointermove',move,{passive:true});
  document.addEventListener('pointerdown',e=>{
    if(grip?.touch && e.pointerType==='touch' && !e.isPrimary) finish(true);
  },true);
  document.addEventListener('pointerup',e=>{if(grip?.id===e.pointerId) finish(false,e);});
  document.addEventListener('pointercancel',e=>{if(grip?.id===e.pointerId) finish(true);});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && (grip || away.size || speech.visible)) {
      e.preventDefault();
      reset();
    }
  },true);
  window.addEventListener('blur',reset);
  window.addEventListener('pagehide',reset);
  window.addEventListener('resize',reset);
  window.addEventListener('scroll',()=>{
    if(grip?.touch && !grip.trip) finish(true);
    // A visitor is drawn above the scrolling page. Put it back before the
    // illustrated heading slips under the pinned menu, unless still held.
    if(!away.size || grip?.trip || html.clientWidth>620) return;
    const {stage}=away.values().next().value.scene;
    if(stage.classList.contains('character-stage') &&
       stage.getBoundingClientRect().top<=topbar.getBoundingClientRect().bottom) reset();
  },{passive:true});

  function update(dt) {
    for(const [actor,trip] of away) {
      // A moving character waits under the fingertip during long press.
      // Lifting early or swiping simply lets it continue its previous trip.
      if(grip?.returning===trip && !grip.trip) continue;
      const s=trip.state;
      // Measure during the return so the jump still meets the letter after
      // scrolling or switching languages. The artwork may be mid-transition.
      if(s.phase!=='held') s.home=origin(trip.scene,s.profile);
      const v=trip.visit;
      if(v) {
        if(speech.owns(trip) && !away.has(v.friend)) {
          const host=origin(trip.scene,cast[v.friend.key]);
          const cue=advanceVisit(v,dt,host);
          if(cue) speech.turn(trip,...cue);
          if(v.t<v.depart) {
            paint(trip);
            continue;
          }
        }
        leave(trip,true);
      }
      let remaining=dt;
      while(remaining>0 && s.phase!=='home') {
        const step=Math.min(remaining,1/90);
        advance(s,step);
        remaining-=step;
      }
      if(s.phase==='home') {
        putBack(actor);
        speech.back(trip);
      } else paint(trip);
    }
  }
  return {bind,reset,update,stateFor:actor=>away.get(actor)?.state,busy:actor=>away.has(actor)||grip?.actor===actor};
}
