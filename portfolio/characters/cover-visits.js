import {beat,step,clamp,move,turn,sin,PI,ease} from './drawing.js';

const arc=p=>4*p*(1-p);
const mix=(a,b,k)=>a+(b-a)*k;

function hideAndSeek({s,t,answer,end,pose,hostPose:host}) {
  const r=t-answer;
  const hide=beat(t,.26,.69,answer+.83,answer+1.28);
  const grin=beat(r,1.65,1.76,1.95,2.08);
  host.pHead=move(3.5+sin(t*2),2+62*hide-3*beat(r,1.25,1.39,1.45,1.7))+' '+turn(1.6,390,535);
  host.pLeft=move(333+3*hide,555+2*hide)+' '+turn(6*hide,0,0);
  host.pRight=move(423-4*hide,555+2*hide)+' '+turn(-6*hide,0,0);
  if(grin) {
    host['pShut:opacity']=grin;
    host['pOpen:opacity']=1-grin;
  }
  const facing=1-step(t,end+.15,end+.61);
  const nod=beat(r,-.03,.17,.2,.45)+.5*beat(r,.47,.62,.64,.9);
  const down=beat(r,-.75,-.45,.33,.69);
  pose.face=move(-5.6*facing,(3.4+4.1*down+1.6*nod)*facing);
  pose.chest=turn((1.8-4*nod+1.1*sin(2.7*t))*facing,0,26);
  pose.stem=pose.root=turn((-16+4*sin(4*t)-28*nod)*facing,0,-43);
  const happy=beat(r,.33,.46,.85,.97);
  pose['reaction:opacity']=happy;
  pose['eyes:opacity']=1-happy;
  // Ping's antenna and face are drawn facing left on the original cover.
  s.dir=1;
}

function roomForTwo(v) {
  const {s,t,answer,end,pose,hostPose:host,host:{x,y,unit:u}}=v;
  const r=t-answer, after=t-end;
  const aside=beat(r,.26,.85,end-answer+1.41,end-answer+2.01);
  const h1=arc(clamp((r-.26)/.59)),h2=arc(clamp((after-1.41)/.6));
  const nest=beat(r,1.13,1.84,end-answer+1.13,end-answer+1.75);
  const snug=beat(r,1.66,2.05,end-answer+1.03,end-answer+1.28);
  const spring=beat(r,1.75,1.93,1.94,2.25);
  const laugh=beat(r,2.1,2.23,end-answer+.52,end-answer+.67);
  const opening=beat(r,.34,1.15,end-answer+1.49,end-answer+2.03);
  const compress=beat(r,.09,.24,.26,.42)+beat(r,.80,.89,.94,1.12)
    +beat(after,1.24,1.38,1.41,1.59)+beat(after,1.95,2.06,2.08,2.25);
  const w=1-.24*aside-.045*spring+.06*compress;
  const h=1-.14*aside-.075*compress-.055*spring;
  host.yWindow=move(800.5,799.55)+' scale('+(1+(6*opening+1.8*spring)/67.8)+' '+(1+2.7*opening/72.8)+') translate(-800.5 -799.55)';
  host.yPair=move(800+30*aside+2.8*spring,865-8*aside-5*h1-15*h2)+' scale('+w+' '+h+') translate(-800 -865)';
  if(laugh) {
    host['yShut:opacity']=laugh;
    host['yOpen:opacity']=1-laugh;
  }

  const shy=beat(t,.14,.58,1.39,1.96);
  const wave=beat(t,1.78,2.02,2.27,2.57);
  const prep=beat(r,.69,.95,.97,1.17);
  const jump=clamp((r-1.07)/.76),exit=clamp((after-1.13)/.62);
  const up=arc(jump),out=arc(exit);
  const flip=step(after,1.32,1.56);
  const k=ease(jump)-ease(exit);
  s.x=mix(s.x,x-49*u,k)+u*(-5*prep+2*shy+2.4*spring);
  s.floor=mix(s.y,y+15*u,k);
  s.y=s.floor+u*(-48*up-58*out-3*shy+1.15*sin(3.15*t));
  s.air=.82*(up+out);
  s.dir=flip<.5?1:-1;
  s.turn=1-.52*sin(PI*flip);
  s.angle=-7*up+5*out;
  s.land=.98*prep+.55*spring+.75*beat(after,.83,1.08,1.12,1.28)+.74*beat(after,1.69,1.80,1.81,1.99);
  pose.face=move(4-3*snug,-4.2+3*shy+1.7*spring);
  pose.chest=turn(-2.9-3.1*shy+5.1*snug+5.4*spring,0,21);
  const happy=beat(r,2.02,2.17,end-answer+.48,end-answer+.64);
  pose['eyes:opacity']=1-happy;
  pose['reaction:opacity']=happy;
  if(happy) pose.blink='scale(1 1)';
  const mask=beat(r,1.41,1.91,end-answer+1.03,end-answer+1.46);
  pose.mittR=move(mix(35+7*shy-5*wave,39,mask),mix(35-23*shy-12*wave-6*(up+out),37,mask))+' '+turn(-15*shy-10*wave-8*mask,0,0);
  pose.mittL=move(mix(-38,-15,mask),mix(35-7*(up+out),20,mask))+' '+turn(-52*mask,0,0);
  // Pip needs the natural letter scale inside the O even when touch mode
  // has enlarged the moving character for visibility.
  const fit=mix(1,1.07*u/s.size,nest);
  v.squeeze=' scale('+fit*(1-.196*nest)+' '+fit*(1-.06*nest)+')';
  v.rim=mask>0?[x+u*(.5-138*(1-mask)),y-1.45*u,u*(73.8+1.8*spring+170*(1-mask)),u*(75.5+110*(1-mask))]:null;
  pose['shadow:opacity']=.23*(1-nest)*(1-s.air);
}

export function coverVisit(v) {
  if(v.actor.key==='hop') hideAndSeek(v);
  else roomForTwo(v);
}

// The window clips Pip's head, while both mittens hold the front of the
// sill. Keep the same puppet, joints and catch target through a second grab.
export function pipWindow(svg) {
  const node=tag=>document.createElementNS(svg.namespaceURI,tag);
  const joint=name=>svg.querySelector('[data-joint="'+name+'"]');
  const body=joint('body'),chest=joint('chest'),eyes=joint('reaction').firstElementChild;
  const worried=eyes.getAttribute('d');
  const rim=node('clipPath'),ellipse=node('ellipse'),inside=node('g');
  const arms=node('g'),hands=node('g');
  rim.id='pip-visit-window';
  rim.append(ellipse);
  arms.append(hands);
  body.before(rim,inside,arms);
  inside.append(body);
  hands.append(joint('mittL'),joint('mittR'));
  eyes.setAttribute('d','M-16 1Q-10 -8 -5 1M5 1Q10 -8 16 1');
  return {
    paint(pose,mask) {
      if(mask) {
        ['cx','cy','rx','ry'].forEach((name,i)=>ellipse.setAttribute(name,mask[i]));
        inside.setAttribute('clip-path','url(#pip-visit-window)');
      } else inside.removeAttribute('clip-path');
      arms.setAttribute('transform',pose.body);
      hands.setAttribute('transform',pose.chest);
    },
    remove() {
      eyes.setAttribute('d',worried);
      chest.append(...hands.children);
      inside.replaceWith(body);
      arms.remove();
      rim.remove();
    }
  };
}
