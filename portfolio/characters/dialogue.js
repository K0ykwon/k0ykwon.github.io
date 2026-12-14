import {cast} from './cast.js?v=3';
import {voices,duets,greeting} from './lines.js';

const known=key=>Object.hasOwn(voices,key);
const storageKey='ykr-met-v1';

// Private browsing may block even reading the localStorage property.
export function encounters(host) {
  const seen=new Set();
  function merge() {
    try {
      const saved=JSON.parse(host.localStorage.getItem(storageKey));
      if(Array.isArray(saved)) for(const key of saved) if(typeof key==='string' && known(key)) seen.add(key);
    } catch {}
  }
  merge();
  return {
    get complete() {return seen.size===Object.keys(voices).length;},
    meet(key) {
      if(!known(key)) return;
      merge();
      if(seen.has(key)) return;
      seen.add(key);
      try {host.localStorage.setItem(storageKey,JSON.stringify([...seen]));} catch {}
    }
  };
}

// Check both the character and the finger. On touch, the art is lifted
// above the fingertip and the two can be a whole character apart.
export function closestFriend(points,friends) {
  let best=1,found;
  for(const {actor,x,y,radius} of friends) {
    for(const point of points) {
      const score=Math.hypot(x-point.x,y-point.y)/radius;
      if(score<best) {best=score;found=actor;}
    }
  }
  return found;
}

export function exchange(first,second) {
  return duets.find(([a,b])=>(a===first && b===second)||(b===first && a===second));
}

const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));

// Leave time to find the speaker before reading the line, even during a run.
export function readingTime(line) {
  if(line===greeting) return 9000;
  return clamp(3800+100*line.length,5000,7000);
}

// A single speech balloon lives outside the clipped title and scrolling panel.
// It never takes focus, captures pointers or moves surrounding content.
function balloon(stateFor) {
  const node=document.createElement('div');
  node.className='mascot-speech';
  node.lang='en';
  node.setAttribute('role','status');
  node.setAttribute('aria-atomic','true');
  document.body.append(node);
  const name=document.createElement('strong');
  const words=document.createElement('span');
  const motion=document.querySelector('[data-motion]');
  const lastMenu=document.querySelector('.ykr-menu-item:last-child .ykr-menu-word');
  let frame=0,actor,width,height,below;

  function place() {
    const s=stateFor(actor);
    let x,top,bottom,left;
    if(s) {
      x=s.x;
      left=s.x-s.pad;
      top=s.y-Math.max(60,s.profile.top||0)*s.size;
      bottom=s.y+s.base*s.size;
    } else {
      const r=actor.button.getBoundingClientRect();
      const [boxLeft,,w]=actor.box;
      x=r.left+r.width*(cast[actor.key].anchor[0]-boxLeft)/w;
      left=r.left;
      top=r.top;
      bottom=r.bottom;
    }
    const vw=document.documentElement.clientWidth,vh=document.documentElement.clientHeight;
    if(bottom<0 || top>vh) {node.style.visibility='hidden';return;}
    node.style.visibility='';
    // A small dead band stops the tail flipping on every bounce.
    const room=top-height-26;
    if(room<0) below=true;
    else if(room>24 || bottom+height+26>vh) below=false;
    let px=clamp(x-width/2,10,vw-width-10);
    let py=top-height-17;
    // Rightmost illustrations sit directly under the pause and EN / KO
    // controls. Use the space beside the character when its head is high.
    const controls=motion.getBoundingClientRect();
    const overlaps=py<controls.bottom+12 && top>controls.top && px+width>controls.left-8;
    const side=Math.min(left-16,controls.left-10)-width;
    const beside=overlaps && side>=10 && vw>620;
    if(beside) {
      px=side;
      py=top-height+20;
    } else if(overlaps) below=true;
    if(vw<=620 && !s) {
      const menu=lastMenu.getBoundingClientRect();
      if(py<menu.bottom+12 && top>menu.top && px<menu.right) below=true;
    }
    if(below && !beside) py=bottom+17;
    py=clamp(py,13,vh-height-13);
    node.classList.toggle('below',below && !beside);
    node.classList.toggle('beside',beside);
    node.style.transform='translate3d('+Math.round(px)+'px,'+Math.round(py)+'px,0)';
    node.style.setProperty('--tip',Math.round(clamp(x-px,21,width-21))+'px');
  }

  function follow() {
    place();
    frame=requestAnimationFrame(follow);
  }

  function show(speaker,line) {
    actor=speaker;
    below=false;
    node.dataset.speaker=speaker.key;
    node.style.setProperty('--voice',cast[speaker.key].color);
    name.textContent=voices[speaker.key].name;
    if(!node.hasChildNodes()) node.append(name,words);
    words.textContent=line;
    width=node.offsetWidth;
    height=node.offsetHeight;
    place();
    if(!frame) frame=requestAnimationFrame(follow);
  }

  function hide() {
    cancelAnimationFrame(frame);
    frame=0;
    actor=null;
    if(node.hasChildNodes()) node.replaceChildren();
    delete node.dataset.speaker;
  }

  return {show,hide,get visible(){return !!actor;}};
}

export function dialogue({stateFor,perform}) {
  const bubble=balloon(stateFor);
  const visitors=encounters(window);
  const taps=new Map(),carried=new Set();
  let timer,owner,readUntil=0,pending=false,greeted=false;

  function reset() {
    clearTimeout(timer);
    owner=null;
    bubble.hide();
  }

  // Only the latest interaction owns the next line. An older character
  // finishing a run cannot interrupt a conversation or a new pickup.
  function say(actor,line,next=reset) {
    clearTimeout(timer);
    bubble.show(actor,line);
    const duration=readingTime(line);
    readUntil=performance.now()+duration;
    timer=setTimeout(next,duration);
  }

  function discover(actor) {
    const before=visitors.complete;
    visitors.meet(actor.key);
    if(!before && visitors.complete) pending=true;
  }

  function thanks(actor) {
    pending=false;
    greeted=true;
    say(actor,greeting);
  }

  function greetIfHere(scene) {
    reset();
    const tock=scene.actors.find(a=>a.key==='hello');
    if(pending && tock && !scene.panel.hidden && !stateFor(tock)) {
      perform(scene,tock,true);
      thanks(tock);
    }
  }

  function tap(scene,actor) {
    reset();
    discover(actor);
    const count=taps.get(actor.key)||0;
    taps.set(actor.key,count+1);
    if(actor.key==='hello' && visitors.complete && (!greeted || count%3===2)) {
      thanks(actor);
      return;
    }
    const voice=voices[actor.key];
    say(actor,count%2?voice.more:voice.tap,()=>greetIfHere(scene));
  }

  function pickup(trip) {
    reset();
    owner=trip;
    const {actor}=trip;
    discover(actor);
    const voice=voices[actor.key];
    say(actor,carried.has(actor)?voice.again:voice.lift,()=>{
      say(actor,voice.wait,bubble.hide);
    });
    carried.add(actor);
  }

  function release(trip,friend) {
    if(owner!==trip) return;
    const {actor,scene}=trip;
    const pair=friend && exchange(actor.key,friend.key);
    // Stop the held follow-up. On an ordinary drop the current line stays
    // visible through the journey home, even if the user lets go immediately.
    clearTimeout(timer);
    if(!pair) return;
    owner=null;
    const [first,,line,reply]=pair;
    const [a,b]=actor.key===first?[actor,friend]:[friend,actor];
    perform(scene,a,true);
    say(a,line,()=>{
      perform(scene,b,true);
      say(b,reply,()=>greetIfHere(scene));
    });
  }

  function back(trip) {
    if(owner!==trip) return;
    owner=null;
    // A short trip can finish before the pickup line has had time to be read.
    timer=setTimeout(()=>{
      if(trip.actor.key==='hello' && visitors.complete && !greeted) thanks(trip.actor);
      else say(trip.actor,voices[trip.actor.key].back,()=>greetIfHere(trip.scene));
    },Math.max(0,readUntil-performance.now()));
  }

  function visit(scene) {
    if(pending && scene?.actors.some(a=>a.key==='hello')) {
      timer=setTimeout(()=>greetIfHere(scene),750);
    }
  }

  document.addEventListener('pointerdown',e=>{
    if(!e.target.closest('[data-mascot],.catch-mascot,[data-lang]')) reset();
  },true);
  return {tap,pickup,release,back,reset,visit,
    get visible(){return bubble.visible;}};
}
