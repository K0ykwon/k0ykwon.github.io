import {homeRig} from './home.js?v=visits';
import {playground} from './playground.js?v=software-ink';
import {dialogue} from './dialogue.js?v=polish';
import {resetCues,titlePose,coverPose,attention} from './cues.js?v=polish';
import {voices} from './lines.js?v=visits';
import {beat, ease, poseFor} from './drawing.js';
import about from './about.js?v=3';
import research from './research.js?v=3';
import software from './software.js?v=software-ink';
import writing from './writing.js?v=2';
import contact from './contact.js?v=2';

const html = document.documentElement;
const root = document.querySelector('#ykr-sliding-portfolio');
const control = root.querySelector('[data-motion]');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const ns = 'http://www.w3.org/2000/svg';
const pct = number => 100*number+'%';
const bounded = number => 'clamp(22px,'+pct(number)+',calc(100% - 22px))';

function canvas(crop) {
  const svg = document.createElementNS(ns,'svg');
  svg.setAttribute('aria-hidden','true');
  svg.setAttribute('viewBox',crop.join(' '));
  svg.setAttribute('preserveAspectRatio','none');
  svg.setAttribute('stroke-linecap','round');
  svg.setAttribute('stroke-linejoin','round');
  return svg;
}

// Resolve joint names once. Subsequent frames only write attributes that changed.
function painter(element) {
  const joints = new Map(), last = new Map();
  element.querySelectorAll('[data-joint],[id]').forEach(node => {
    joints.set(node.dataset.joint || node.id,node);
  });
  return values => {
    for (const name in values) {
      if (last.get(name) === values[name]) continue;
      const [joint,attribute='transform'] = name.split(':');
      joints.get(joint).setAttribute(attribute,values[name]);
      last.set(name,values[name]);
    }
  };
}

function actorButton(scene,actor) {
  const [ox,oy,width,height] = scene.crop;
  const [x,y,w,h] = actor.box;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'character-button';
  button.dataset.mascot = actor.key;
  Object.assign(button.style,{
    left:bounded((x+w/2-ox)/width),top:bounded((y+h/2-oy)/height),
    width:pct(w/width),height:pct(h/height)
  });
  let timer;
  button.addEventListener('pointerenter',event => {
    if (event.pointerType === 'mouse') timer = setTimeout(() => {
      if(!actor.partner) perform(scene,actor,true);
    },140);
  });
  button.addEventListener('pointerleave',() => clearTimeout(timer));
  button.addEventListener('click',() => {
    clearTimeout(timer);
    if (scene!==active || travel.busy(actor)) return;
    speech.tap(scene,actor);
    perform(scene,actor,true);
  });
  scene.stage.append(button);
  actor.button = button;
  travel.bind(scene,actor);
}

function coverScene() {
  const panel = root.querySelector('.ykr-home-art');
  const stage = panel.querySelector('.ykr-sheet');
  const actors = [
    {key:'peek',en:'Play peekaboo',ko:'청록색 캐릭터 숨바꼭질',delay:1.04},
    {key:'hop',en:'Make the yellow mascot jump',ko:'노란색 캐릭터 점프',delay:2.48}
  ];
  const scene = {panel,stage,crop:[0,0,1586,992],actors};
  panel.setAttribute('role','group');
  stage.removeAttribute('aria-hidden');
  stage.querySelectorAll('.ykr-greeting').forEach(el=>el.setAttribute('aria-hidden','true'));
  for (const actor of actors) {
    const band = stage.querySelector(actor.key==='peek' ? '.young' : '.kwon');
    const layer = document.createElement('span');
    layer.className = 'character-layer';
    actor.box = homeRig.outlines[actor.key];
    const [x,y,w,h] = actor.box;
    const svg = canvas(actor.box);
    const figure = document.createElementNS(ns,'g');
    figure.innerHTML = homeRig.art[actor.key];
    figure.dataset.figure=actor.key;
    actor.figure=figure;
    svg.append(figure);
    Object.assign(svg.style,{position:'absolute',left:pct(x/1586),top:pct(y/992),width:pct(w/1586),height:pct(h/992)});
    layer.append(svg);
    band.append(layer);
    actorButton(scene,actor);
  }
  const draw = painter(stage);
  draw(homeRig.pose(0,{idle:0}));
  scene.paint = () => {
    const [p,h] = actors;
    const pose=homeRig.pose(time,{p:time-p.start,h:time-h.start,
      px:p.x,py:p.y,pc:p.close,hx:h.x,hy:h.y,hc:h.close});
    coverPose(pose,p,h);
    draw(Object.assign(pose,p.hostPose,h.hostPose));
  };
  return scene;
}

function titleScene(name,{crop,actors}) {
  const panel = root.querySelector('#ykr-panel-'+name);
  const title = panel.querySelector('.ykr-title-art');
  const stage = document.createElement('div');
  stage.className = 'character-stage';
  title.before(stage);
  stage.append(title);
  const svg = canvas(crop);
  const scene = {panel,stage,crop,actors};
  actors.forEach((actor,i) => {
    const group = document.createElementNS(ns,'g');
    group.dataset.figure = actor.key;
    actor.figure=group;
    group.innerHTML = actor.art;
    svg.append(group);
    actor.delay = .62+i*.94;
    actor.draw = painter(group);
    actor.draw(poseFor(actor,{t:0,u:5,x:0,y:0,active:0,blink:0}));
    actorButton(scene,actor);
  });
  title.append(svg);
  scene.paint = () => {
    actors.forEach((actor,i) => {
      const u = time-actor.start;
      const blink = beat((time+1.13+1.7*i)%(3.82+.53*i),0,.05,.10,.18);
      const pose=titlePose(actor,{t:time,u,x:actor.x,y:actor.y,blink,active:beat(u,0,.22,.87,1.33)});
      actor.draw(Object.assign(pose,actor.hostPose));
    });
  };
  return scene;
}

const speech=dialogue({perform,stateFor:actor=>travel.stateFor(actor)});
const travel=playground({
  painter,speech,
  enabled:scene=>!paused && active===scene && !scene.panel.hidden,
  rest:actor=>{actor.start=-10;actor.next=time+3.5;}
});
const home = coverScene();
const scenes = [home,...Object.entries({about,research,software,writing,contact})
  .map(([name,data]) => titleScene(name,data))];
let active, frame=0, last=0, time=0, pointer=null, bounds=null, paused=preference.matches;

function reset(scene,enter=false) {
  time=last=0;
  pointer=bounds=null;
  for (const actor of scene.actors) {
    Object.assign(actor,{start:-10,x:0,y:0,close:0});
  }
  resetCues(scene,enter && !paused);
  scene.paint();
}

function perform(scene,actor,manual=false) {
  if (paused || scene!==active || travel.busy(actor) || (!actor.partner && time-actor.start<1.33)) return;
  actor.entry=0;
  actor.start=time;
  actor.next=time+10.5+Math.random()*4;
  for (const other of scene.actors) {
    if (actor!==other) other.next=Math.max(other.next,time+(manual?3.5:.92));
  }
}

// Track the pointer in the original illustration's coordinates, independent of device size.
function look(actor,i,dt,cursor) {
  let ox=actor.box[0]+actor.box[2]/2, oy=actor.box[1]+actor.box[3]/2;
  let x=0,y=0,close=0;
  if (active===home) {
    ox=i?795:408;
    oy=i?774:526;
    const other=time-home.actors[1-i].start;
    x=(i?-1:1)*(ease((other+.04)/.25)-ease((other-.97)/.38));
    y=.77*x;
  }
  const partner=actor.partner && travel.stateFor(actor.partner);
  cursor=actor.watch||cursor;
  if(partner && Number.isFinite(partner.hostX)) {
    x=Math.sign(partner.x-partner.hostX)*.94;
    y=Math.max(-1,Math.min(1,(partner.y-partner.hostY)/(112*partner.size)));
    close=.5;
  } else if (cursor) {
    const dx=cursor.x-ox, dy=cursor.y-oy, radius=Math.hypot(dx,dy);
    x=dx/Math.max(130,radius);
    y=dy/Math.max(130,radius);
    close=1-ease((radius-28)/150);
  }
  const a=1-Math.exp(-dt*(i?9:13));
  actor.x+=a*(x-actor.x);
  actor.y+=a*(y-actor.y);
  actor.close+=a*(close-actor.close);
}

function render(now) {
  const dt=last?Math.min(.07,(now-last)/1000):0;
  last=now;
  // Give the idle gestures and tap reactions a little more time to breathe.
  // Input, touch recognition and the trip across the screen use real time.
  time+=dt*.78;
  let cursor=null;
  if (pointer && time-pointer.at<3.6) {
    bounds ??= active.stage.getBoundingClientRect();
    const [x,y,w,h]=active.crop;
    if (bounds.width && bounds.height) cursor={
      x:x+(pointer.x-bounds.left)*w/bounds.width,
      y:y+(pointer.y-bounds.top)*h/bounds.height
    };
  }
  if(time>.5) active.seen=true;
  attention(active,time,dt,travel,!cursor && !speech.visible);
  active.actors.forEach((actor,i) => {
    if (!actor.partner && !actor.watch && time>=actor.next) perform(active,actor);
    look(actor,i,dt,cursor);
  });
  travel.update(dt);
  active.paint();
  frame=requestAnimationFrame(render);
}

function labels() {
  const lang=html.lang==='ko'?'ko':'en';
  for (const scene of scenes) for (const actor of scene.actors) {
    const name=voices[actor.key].name;
    actor.button.setAttribute('aria-label',paused ? name : name+' — '+actor[lang]);
    const tap=lang==='ko'?'눌러서 말 걸기.':'Press to say hello.';
    const drag=lang==='ko'
      ? '드래그하거나 길게 눌러 들기. 키보드는 Shift와 Enter로 들고 방향키로 이동한 뒤 Enter로 놓습니다.'
      : 'Drag, or touch and hold. With a keyboard, press Shift + Enter to pick up, arrow keys to move, Enter to drop.';
    actor.button.setAttribute('aria-description',paused ? tap : tap+' '+drag);
    // With reduced motion a tap can still reveal the text on the static art.
    actor.button.disabled=paused && !preference.matches;
  }
  const name=paused ? (lang==='ko'?'캐릭터 재생':'Play mascots') :
    (lang==='ko'?'캐릭터 일시 정지':'Pause mascots');
  control.setAttribute('aria-label',name);
  control.title=name;
  control.dataset.paused=String(paused);
  root.classList.toggle('mascots-paused',paused);
}

// One clock for the visible illustration. Article views have no active scene.
function sync() {
  const scene=scenes.find(item => !item.panel.hidden);
  if (active!==scene) {
    travel.reset();
    active=scene;
    control.hidden=!scene;
    if (scene) {
      reset(scene,true);
      scene.entering=true;
    }
  }
  const hidden=!active || active.offscreen || document.hidden || html.classList.contains('home-entry');
  if (hidden || paused) {
    if (frame || document.hidden || active?.offscreen) travel.reset();
    cancelAnimationFrame(frame);
    last=frame=0;
  } else if (!frame) frame=requestAnimationFrame(render);
  // Hidden panels remain offscreen until IntersectionObserver catches up.
  // Arm the greeting only after the last visibility reset, even on a static page.
  if (!hidden && active.entering && (!paused || preference.matches)) {
    active.entering=false;
    speech.visit(active);
  }
}

function setPaused(value) {
  travel.reset();
  paused=value;
  if (active) reset(active);
  labels();
  sync();
}
control.addEventListener('click',() => setPaused(!paused));
const onPreference=() => setPaused(preference.matches);
if (preference.addEventListener) preference.addEventListener('change',onPreference);
else preference.addListener(onPreference);

document.addEventListener('pointermove',event => {
  if (!frame || event.pointerType==='touch') return;
  pointer={x:event.clientX,y:event.clientY,at:time};
},{passive:true});
html.addEventListener('pointerleave',() => {pointer=null;});
window.addEventListener('blur',() => {pointer=null;});
for (const event of ['scroll','resize']) {
  window.addEventListener(event,() => {bounds=null;},{passive:true});
}
document.addEventListener('visibilitychange',sync);
const visibility = new MutationObserver(sync);
const observer = window.IntersectionObserver && new IntersectionObserver(entries => {
  for (const entry of entries) {
    scenes.find(scene => scene.stage===entry.target).offscreen=!entry.isIntersecting;
  }
  sync();
});
for (const scene of scenes) {
  visibility.observe(scene.panel,{attributes:true,attributeFilter:['hidden']});
  observer?.observe(scene.stage);
}
new MutationObserver(() => {labels();sync();}).observe(html,{attributes:true,attributeFilter:['lang','class']});
labels();
sync();
