// All state transformations use radians and the usual right-handed Bloch axes.
const {cos,sin,PI,hypot,atan2}=Math;
const rad=PI/180;
const unit=v=>Math.max(-1,Math.min(1,v));
export const vector=(theta,phi)=>[sin(theta)*cos(phi),sin(theta)*sin(phi),cos(theta)];
export const probZero=z=>(1+unit(z))/2;
export function applyGate([x,y,z],gate) {
  switch(gate){
    case 'X':return [x,-y,-z];
    case 'Y':return [-x,y,-z];
    case 'Z':return [-x,-y,z];
    case 'H':return [z,-y,x];
    default:throw new Error('Unknown gate');
  }
}
export function angles([x,y,z]) {
  return [atan2(hypot(x,y),z),hypot(x,y)<1e-12?0:(atan2(y,x)+2*PI)%(2*PI)];
}
export function shots(p,n,random=Math.random){
  let zero=0;
  for(let i=0;i<n;i++) if(random()<p) zero++;
  return [zero,n-zero];
}
export function interference(phi,bit) {
  const sign=bit?-1:1;
  const re=(1+sign*cos(phi))/2,im=sign*sin(phi)/2;
  return {re,im,p:re*re+im*im};
}

const pct=p=>(100*p).toFixed(2)+'%';
const fixed=n=>(Math.abs(n)<.0005?0:n).toFixed(3).replace('-','−');
const heading=(title,t)=>`<div class="q-head"><b>${title}</b><button type="button" data-q-reset>↺ ${t('초기화','Reset')}</button></div>`;
const slider=(key,symbol,max,name)=>`<label class="q-range"><span>${symbol} ${name}</span><input type="range" min="0" max="${max}" step="1" data-angle="${key}" aria-label="${name}"><output></output></label>`;
const presets=(key,labels)=>`<div class="q-options">${labels.map((label,i)=>`<button type="button" data-${key}="${i}">${label}</button>`).join('')}</div>`;
const probabilities=()=>[0,1].map(bit=>`<div class="q-prob"><span>P(${bit})</span><div><i></i></div><b></b></div>`).join('');
function updateProbabilities(root,p){
  root.querySelectorAll('.q-prob').forEach((el,i)=>{
    const value=i?1-p:p;
    el.querySelector('i').style.width=100*value+'%';
    el.querySelector('b').textContent=pct(value);
  });
}
function showSlider(input,angle){
  const deg=angle/rad;
  input.value=deg;
  const rounded=Math.round(deg);
  input.nextElementSibling.textContent=(Math.abs(rounded-deg)<.001?rounded:deg.toFixed(1))+'°';
}
function arrow(a,b,color,width=2.5){
  const dx=b[0]-a[0],dy=b[1]-a[1],len=hypot(dx,dy);
  if(len<.5)return `<circle cx="${a[0]}" cy="${a[1]}" r="3.8" fill="${color}"/>`;
  const angle=atan2(dy,dx)/rad,tip=Math.min(8,len*.6);
  return `<g transform="translate(${a.join(' ')}) rotate(${angle})" fill="${color}"><path d="M0 0 H${len-tip*.75}" stroke="${color}" stroke-width="${width}"/><path d="M${len} 0 l${-tip} ${tip*.48}v${-tip*.96}z"/></g>`;
}

// Two coherent contributions, drawn head-to-tail in the complex plane.
function phasor(phi,bit) {
  const {re,im}=interference(phi,bit);
  const origin=[100,99], joint=[136,99], end=[100+72*re,99-72*im];
  return `<circle cx="100" cy="99" r="72" fill="none" stroke="#394650"/>
    <circle cx="100" cy="99" r="36" fill="none" stroke="#354047" stroke-dasharray="2 4"/>
    <path d="M15 99H185M100 14V184" stroke="#52616a"/>
    <g fill="#a1b1be" font-size="11"><text x="106" y="17">Im</text><text x="176" y="93">Re</text></g>
    ${arrow(origin,joint,'#f4bf64',3)}${arrow(joint,end,'#b6a7ff',3)}
    ${arrow(origin,end,'#65e9c9',2)}<circle cx="${end[0]}" cy="${end[1]}" r="4.6" fill="#65e9c9" stroke="#12221f" stroke-width="1.5"/>`;
}
function mountInterference(root,t,initial,on,save){
  root.innerHTML=heading('Quantum Interference',t)+`
    <div class="q-pad">
      <div class="q-circuit" aria-label="H P(φ) H">|0⟩<i></i><b>H</b><i></i><b>P(φ)</b><i></i><b>H</b><i></i><span>${t('측정','Measure')}</span></div>
      <div class="q-planes">${[0,1].map(bit=>`<div>
        <b>⟨${bit}|ψ⟩ = (1 ${bit?'−':'+'} e<sup>iφ</sup>)/2</b>
        <svg viewBox="0 0 200 194" aria-hidden="true"></svg><span></span>
      </div>`).join('')}</div>
      <div class="q-legend"><span>½</span><span>± ½ e<sup>iφ</sup></span><span>${t('합성 진폭','Resulting amplitude')}</span></div>
      ${slider('phase','φ',360,t('상대 위상','Relative phase'))}
      ${presets('phase',['0','π/4','π/2','3π/4','π','3π/2','2π'])}
      <div class="q-readout">${probabilities()}</div>
      <div class="q-help">${t('첫 번째 H를 지난 뒤에는 위상을 바꿔도 두 확률이 각각 50%다. 두 번째 H를 지나면 위쪽 두 벡터 합의 길이를 제곱한 값이 각각의 측정 확률이 된다.','After the first H, changing the phase leaves both probabilities at 50%. After the second H, the squared length of each vector sum gives its measurement probability.')}</div>
    </div>`;
  const input=root.querySelector('input'),values=[0,45,90,135,180,270,360];
  function draw(degrees){
    const phi=degrees*rad;
    showSlider(input,phi);
    root.querySelectorAll('[data-phase]').forEach(b=>b.setAttribute('aria-pressed',String(degrees===values[+b.dataset.phase])));
    root.querySelectorAll('.q-planes > div').forEach((el,bit)=>{
      const {re,im}=interference(phi,bit);
      el.querySelector('svg').innerHTML=phasor(phi,bit);
      el.querySelector('span').textContent=fixed(re)+(im<-.0005?' − ':' + ')+fixed(Math.abs(im))+'i';
    });
    updateProbabilities(root,interference(phi,0).p);
    save(degrees);
  }
  on(input,'input',()=>draw(+input.value));
  on(root,'click',e=>{
    const b=e.target.closest('button');
    if(b?.hasAttribute('data-phase'))draw(values[+b.dataset.phase]);
    if(b?.hasAttribute('data-q-reset'))draw(45);
  });
  draw(initial??45);
}

// Orthographic projection. Depth controls which arcs are on the far hemisphere.
function sphere(v,az,el){
  const r=112;
  function project([x,y,z]){
    const h=x*cos(az)+y*sin(az);
    return [160+r*(-x*sin(az)+y*cos(az)),156-r*(z*cos(el)-h*sin(el)),h*cos(el)+z*sin(el)];
  }
  function arc(sample,main=false){
    let d=['',''],a=project(sample(0)),prev=-1;
    for(let i=1;i<=72;i++){
      const b=project(sample(i*PI/36)),side=+(a[2]+b[2]>=0);
      const point=u=>u[0].toFixed(1)+' '+u[1].toFixed(1);
      d[side]+=(side===prev?'':'M'+point(a))+'L'+point(b);
      a=b;prev=side;
    }
    return `<path d="${d[0]}" stroke="#394953" stroke-dasharray="3 4"/><path d="${d[1]}" stroke="${main?'#8099a4':'#394c56'}"/>`;
  }
  const axes=[[1,0,0],[0,1,0],[0,0,1]];
  const point=project(v).slice(0,2),foot=project([v[0],v[1],0]).slice(0,2);
  let grid=arc(a=>[cos(a),sin(a),0],true);
  for(const lat of [-PI/3,-PI/6,PI/6,PI/3])grid+=arc(a=>vector(PI/2-lat,a));
  for(let k=0;k<4;k++)grid+=arc(a=>vector(a,k*PI/4));
  const axisLines=axes.map(axis=>{
    const ends=[-1.13,1.13].map(m=>project(axis.map(x=>x*m)).slice(0,2).join(' '));
    return `<path d="M${ends[0]}L${ends[1]}" stroke="#7a8a9c" stroke-width="1.2"/>`;
  }).join('');
  const labels=[...axes,[0,0,-1]].map((axis,i)=>{
    const [x,y]=project(axis.map(x=>x*1.24));
    return `<text x="${x}" y="${y+5}" text-anchor="middle" font-size="14" fill="#e1e9f5">${['x','y','|0⟩','|1⟩'][i]}</text>`;
  }).join('');
  return `<defs><radialGradient id="qubit-surface" cx=".35" cy=".24" r=".8"><stop stop-color="#1e3b45"/><stop offset="1" stop-color="#0d141c"/></radialGradient></defs>
    <circle cx="160" cy="156" r="112" fill="url(#qubit-surface)" stroke="#6c7b85"/>
    <g fill="none" stroke-width=".9">${grid}${axisLines}
    <path d="M160 156L${foot.join(' ')}L${point.join(' ')}" stroke="#f4bf64" stroke-dasharray="3 3" stroke-width="1.5"/></g>
    ${labels}${arrow([160,156],point,'#65e9c9',3.2)}
    <circle cx="160" cy="156" r="3.5" fill="#fff"/>
    <circle cx="${point[0]}" cy="${point[1]}" r="9" fill="#65e9c9" opacity=".22"/>
    <circle cx="${point[0]}" cy="${point[1]}" r="4.6" fill="#65e9c9" stroke="#111e24"/>`;
}

function mountBloch(root,t,initial,on,save){
  root.innerHTML=heading('Bloch Sphere',t)+`
    <div class="q-pad">
      <div class="q-orbit">
        <div class="q-view">
          <svg tabindex="0" role="img" viewBox="0 0 320 314" aria-label="${t('블로흐 구면. 드래그하거나 방향키를 눌러 시점 회전','Bloch sphere. Drag or use arrow keys to rotate the view')}"></svg>
          <div class="q-vector"></div>
          <div class="q-help">${t('드래그 또는 방향키로 시점 회전','Drag or use the arrow keys to rotate the view')}</div>
        </div>
        <div class="q-controls">
          ${slider('theta','θ',180,t('극각','Polar angle'))}
          ${slider('phi','φ',360,t('상대 위상','Relative phase'))}
          ${presets('state',['|0⟩','|1⟩','|+⟩','|−⟩','|+i⟩','|−i⟩'])}
          <div class="q-caption">${t('게이트 적용','Apply a gate')}</div>
          ${presets('gate',['X','Y','Z','H'])}
          <div class="q-readout">${probabilities()}</div>
          <div class="q-options"><button type="button" data-shots="1">${t('한 번 측정','Measure once')}</button><button type="button" data-shots="1000">${t('1,000회 준비·측정','1,000 shots')}</button></div>
        </div>
      </div>
      <div class="q-result" role="status"></div>
    </div>`;
  const [theta,phi]=root.querySelectorAll('input'),svg=root.querySelector('svg');
  const defaults={theta:PI/3,phi:PI/4,az:-PI/6,el:PI/8};
  const state={...defaults,...initial};
  const presetsList=[[0,0],[180,0],[90,0],[90,180],[90,90],[90,270]];
  const getVector=()=>vector(state.theta,state.phi);
  function renderView(){
    svg.innerHTML=sphere(getVector(),state.az,state.el);
    save(state);
  }
  function draw(){
    const v=getVector(),z=v[2];
    renderView();
    showSlider(theta,state.theta);showSlider(phi,state.phi);
    root.querySelector('.q-vector').textContent='('+v.map(fixed).join(', ')+')';
    updateProbabilities(root,probZero(z));
    root.querySelectorAll('[data-state]').forEach(b=>{
      const [a,p]=presetsList[+b.dataset.state];
      const ref=vector(a*rad,p*rad);
      b.setAttribute('aria-pressed',String(v.every((val,k)=>Math.abs(val-ref[k])<1e-9)));
    });
    const counts=state.counts;
    let help=t('한 번 측정하면 상태가 |0⟩ 또는 |1⟩로 바뀐다. 1,000회 측정은 매번 현재 상태를 새로 준비한다.','A single measurement leaves the state at |0⟩ or |1⟩. The 1,000-shot option prepares a fresh copy of the current state for each trial.');
    if(counts){
      const total=counts[0]+counts[1];
      help=total===1?t('측정 결과 ','Measured ')+(counts[0]?'|0⟩':'|1⟩')+t(' · 지금 다시 측정하면 같은 결과가 나온다.',' · Measuring again now gives the same result.'):
        t('동일한 상태를 1,000번 준비해 측정한 결과','1,000 independent preparations')+' · 0 → '+counts[0]+' · 1 → '+counts[1];
    }
    root.querySelector('.q-result').textContent=help;
  }
  function prepare(a,p){
    state.theta=a; state.phi=p; state.counts=null; draw();
  }
  on(theta,'input',()=>prepare(+theta.value*rad,state.phi));
  on(phi,'input',()=>prepare(state.theta,+phi.value*rad));
  on(root,'click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.hasAttribute('data-q-reset')){
      Object.assign(state,defaults);prepare(state.theta,state.phi);
    } else if(b.hasAttribute('data-state')){
      const [a,p]=presetsList[+b.dataset.state];prepare(a*rad,p*rad);
    } else if(b.hasAttribute('data-gate')){
      prepare(...angles(applyGate(getVector(),b.textContent)));
    } else if(b.dataset.shots){
      const n=+b.dataset.shots;
      state.counts=shots(probZero(getVector()[2]),n);
      if(n===1){state.theta=state.counts[0]?0:PI;state.phi=0;}
      draw();
    }
  });
  let drag;
  function rotate(dx,dy){
    state.az=(state.az+dx)%(2*PI);state.el=Math.max(-1.32,Math.min(1.32,state.el+dy));renderView();
  }
  on(svg,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    svg.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];
  });
  on(svg,'pointermove',e=>{
    if(!drag||!svg.hasPointerCapture(e.pointerId))return;
    rotate((drag[0]-e.clientX)*.012,(e.clientY-drag[1])*.012);
    drag=[e.clientX,e.clientY];
  });
  on(svg,'lostpointercapture',()=>{drag=null;});
  on(svg,'keydown',e=>{
    const delta={ArrowLeft:[.12,0],ArrowRight:[-.12,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key];
    if(delta){e.preventDefault();rotate(...delta);}
  });
  draw();
}

export function mountQubitFigures(container,lang,saved={}) {
  const controller=new AbortController();
  const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:controller.signal});
  const t=(ko,en)=>lang==='ko'?ko:en;
  for(const root of container.querySelectorAll('figure[data-qubit]')){
    const key=root.dataset.qubit;
    const mount=key==='bloch'?mountBloch:mountInterference;
    root.setAttribute('aria-label',key==='bloch'?'Bloch Sphere':'Quantum Interference');
    mount(root,t,saved[key],on,state=>{root.dataset.qState=JSON.stringify(state);});
  }
  return ()=>controller.abort();
}
