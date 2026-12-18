import {trainingFlow} from '../content/posts/reward-flows.js?v=20261218-flow';

const diagrams = {
  rlhf:'reward-model-01-feedback',
  star:'reward-model-02-star',
  reason:'reward-model-03-judge'
};
const icons = {
  model:'M2 7 12 2l10 5-10 5z M2 12l10 5 10-5M2 17l10 5 10-5',
  train:'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h6m4 0h8M7 4h4v4H7zM14 10h4v4h-4zM9 16h4v4H9z',
  data:'M5 2h10l4 4v16H5zM14 2v5h5M9 12h6M9 16h5',
  rank:'M4 19h16M6 15V9m6 6V4m6 11v-3',
  paths:'M4 12h3c5 0 4-7 9-7h4m-4-3 4 3-4 3M4 12h3c5 0 4 7 9 7h4m-4-3 4 3-4 3',
  drop:'M5 5l14 14M19 5 5 19',
  prev:'m15 5-7 7 7 7', next:'m9 5 7 7-7 7', play:'M7 4v16l12-8z', pause:'M8 5v14m8-14v14',
  expand:'M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5', close:'M6 6l12 12m0-12L6 18',
  reset:'M4 10a8 8 0 1 1 2 8M4 4v6h6', correct:'m4 12 5 5L20 6', wrong:'M6 6l12 12M6 18 18 6'
};
const icon = name => `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
const number = value => String(value).padStart(2,'0');
const initial = {rlhf:1, star:0, reason:7};

// A comparison probability, one labelled pair, and four binary outcomes from the posts.
export function exampleState(key, value) {
  if (key==='rlhf') return {probability:100/(1+Math.exp(-value))};
  if (key==='star') return {match:value===0};
  const hits = [1,2,4,8].filter(bit=>value & bit).length;
  return {hits,update:hits>0 && hits<4,mine:hits<4};
}

export function routeForExample(key, nodes, value) {
  const ids=nodes.map(n=>n.id);
  if (key!=='star') return ids;
  return value===0 ? ids.filter(id=>id!=='drop') : ids.slice(0,4).concat('drop');
}

function exampleControls(key,t) {
  if(key==='rlhf') return `
    <label class="tm-gap"><span>${t('보상 점수 차이','Reward gap')} <b>r<sub>A</sub> − r<sub>B</sub></b></span><output data-gap></output>
      <input aria-label="${t('A와 B의 보상 점수 차이','Reward gap between A and B')}" type="range" min="-3" max="3" step="0.1" data-input="gap"></label>
    <div class="tm-odds"><div><span>${t('A · 답만','A · Answer only')}</span><b data-odds></b><span>${t('B · 풀이 포함','B · With steps')}</span></div>
      <div class="tm-bar" aria-hidden="true"><i></i></div></div>`;
  if(key==='star') return `
    <div class="tm-binary"><span>${t('정답 A · 모델의 판단','Label A · Model verdict')}</span><div>
      ${['A','B'].map((l,i)=>`<button type="button" data-input="verdict" data-value="${i}">${l}</button>`).join('')}
    </div></div><output data-verdict></output>`;
  return `<div class="tm-binary"><span>${t('한 질문에 대한 네 번의 판단','Four verdicts on one question')}</span><div>
    ${[0,1,2,3].map(i=>`<button type="button" data-input="bit" data-value="${1<<i}" aria-label="${t('판단 '+(i+1)+'의 정답 여부','Verdict '+(i+1)+' is correct')}"></button>`).join('')}
    </div></div><output data-count></output>`;
}

function layout(key,flow,t) {
  const control=(id,label)=>`<button type="button" data-action="${id}" aria-label="${label}" title="${label}">${icon(id)}</button>`;
  return `<div class="tm-frame" data-content-localized>
    <div class="tm-tools">
      <b>${flow.title}</b><span class="tm-hint">${t('노드를 선택해 연결을 살펴보세요','Select a node to trace its connections')}</span><span data-progress></span>
      ${control('prev',t('이전 단계','Previous step'))}${control('play',t('순서대로 재생','Play steps'))}${control('next',t('다음 단계','Next step'))}
      ${control('expand',t('크게 보기','Expand diagram'))}
    </div>
    <div class="tm-map">
      <svg class="tm-wires" aria-hidden="true"></svg>
      ${flow.stages.map((stage,i)=>`<div class="tm-stage">
        <button type="button" class="tm-stage-label" data-stage="${i}"><span>${number(i+1)}</span>${stage.title}</button>
        ${stage.nodes.map(n=>`<button type="button" class="tm-node" data-node="${n.id}" data-kind="${n.kind}" aria-label="${n.label}">
          ${icon(n.kind)}<span><span class="tm-wide">${n.label}</span><span class="tm-short">${n.short}</span><small></small></span>
        </button>`).join('')}
      </div>`).join('')}
    </div>
    <div class="tm-detail" aria-live="polite" aria-atomic="true"><b></b><div></div></div>
    <div class="tm-example">
      <div class="tm-example-head"><b>${t('예시','Example')}</b>
        <span>${key==='rlhf'?t('두 답변의 선호 확률','Pairwise preference'):key==='star'?t('판단을 바꿔 경로 비교','Switch verdicts to compare paths'):t('정오를 바꿔 선별 조건 비교','Toggle results to compare filters')}</span>
        ${control('reset',t('예시 초기화','Reset example'))}
      </div>
      <div class="tm-inputs">${exampleControls(key,t)}</div>
    </div>
  </div><dialog aria-label="${flow.title}"></dialog>`;
}

// Geometry is measured from the actual buttons. Side lanes carry the branch,
// the feedback loop and the original checkpoints without crossing a node.
export function wirePath(a,b,type,width,height) {
  if(type==='loop'||type==='reuse') {
    const y=height-13;
    if(type==='reuse' && a.y>b.y) {
      const x=width-10;
      return [`M${a.x} ${a.bottom} V${y-7} q0 7 7 7 H${x-7} q7 0 7 -7 V${b.y+7} q0 -7 -7 -7 H${b.right+2}`,'left'];
    }
    const x=10;
    if(type==='reuse') return [`M${a.left} ${a.y} H${x+7} q-7 0 -7 7 V${y-7} q0 7 7 7 H${b.x-7} q7 0 7 -7 V${b.bottom+2}`,'up'];
    return [`M${a.x} ${a.bottom} V${y-7} q0 7 -7 7 H${x+7} q-7 0 -7 -7 V${b.y+7} q0 -7 7 -7 H${b.left-2}`,'right'];
  }
  if(type==='fork'){
    const x=a.right+12;
    return [`M${a.right} ${a.y} H${x-5} q5 0 5 5 V${b.y-5} q0 5 -5 5 H${b.right+1}`,'left'];
  }
  if(Math.abs(a.x-b.x)<1) return [`M${a.x} ${a.bottom} V${b.top-2}`,'down'];
  const mid=(a.right+b.left)/2;
  return [`M${a.right} ${a.y} C${mid+6} ${a.y} ${mid-6} ${b.y} ${b.left-2} ${b.y}`,'right'];
}

function drawWires(map, buttons, edges) {
  const canvas=map.getBoundingClientRect();
  if(!canvas.width) return;
  const boxes={};
  for(const button of buttons) {
    const box=button.getBoundingClientRect();
    const left=box.left-canvas.left,top=box.top-canvas.top;
    boxes[button.dataset.node]={left,top,right:left+box.width,bottom:top+box.height,x:left+box.width/2,y:top+box.height/2};
  }
  const tips={right:'m-6 -3 6 3-6 3',left:'m6 -3-6 3 6 3',up:'m-3 6 3-6 3 6',down:'m-3 -6 3 6 3-6'};
  const svg=map.querySelector('svg');
  svg.innerHTML=edges.map(([from,to,type])=>{
    const a=boxes[from],b=boxes[to];
    const [d,dir]=wirePath(a,b,type,canvas.width,canvas.height);
    const tip={left:[b.right+(type==='fork'?1:2),b.y],right:[b.left-2,b.y],up:[b.x,b.bottom+2],down:[b.x,b.top-2]}[dir];
    return `<g data-edge="${type||'step'}"><path class="tm-line" d="${d}"/><path class="tm-pulse" d="${d}" pathLength="100"/><path d="M${tip.join(' ')}${tips[dir]}"/></g>`;
  }).join('');
}

export function mountTraining(container,language,saved) {
  const key=Object.keys(diagrams).find(k=>container.querySelector('#'+diagrams[k]+' .study-flow'));
  if(!key) return;
  const root=container.querySelector('#'+diagrams[key]+' .study-flow');
  const t=(ko,en)=>language==='ko'?ko:en;
  const flow=trainingFlow(key,language), nodes=flow.stages.flatMap(s=>s.nodes);
  const edges=[...flow.edges,...nodes.filter(n=>n.from).map(n=>[n.from,n.id,'reuse'])];
  const abort=new AbortController();
  const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:abort.signal});
  const html=layout(key,flow,t);
  root.removeAttribute('tabindex');
  root.className='training-map';
  root.id=diagrams[key]+'-flow';
  root.setAttribute('role','group');
  root.setAttribute('aria-label',flow.title+' · '+t('학습 순서','Training sequence'));
  root.innerHTML=html;
  const $=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s));
  const frame=$('.tm-frame'), dialog=$('dialog'), map=$('.tm-map');
  const buttons=all('[data-node]'), stages=all('[data-stage]');
  const action=name=>$('[data-action="'+name+'"]');
  const prev=action('prev'),next=action('next'),play=action('play'),expand=action('expand');
  const info=$('.tm-detail');
  const setIcon=(button,name,label)=>{
    if(button.title===label)return;
    button.innerHTML=icon(name);
    button.title=label;
    button.setAttribute('aria-label',label);
  };
  let value=saved?.key===key?saved.value:initial[key];
  let current=saved?.key===key?saved.current:nodes[0].id;
  let route=routeForExample(key,nodes,value),timer;
  const badge=(id,s)=>{ $(`[data-node="${id}"] small`).textContent=s; };
  const verdict=flag=>flag?t('포함','Keep'):t('제외','Skip');
  function showExample(){
    const state=exampleState(key,value);
    route=routeForExample(key,nodes,value);
    if(key==='rlhf'){
      const p=state.probability.toFixed(2)+'%';
      $('[data-gap]').textContent=(value>0?'+':'')+value.toFixed(1);
      $('[data-input=gap]').value=value;
      $('[data-odds]').textContent='P(A ≻ B) '+p;
      $('.tm-bar i').style.width=p;
      badge('reward','A · '+p);
      badge('policy',t('SFT 모델','SFT model'));
    } else if(key==='star'){
      all('[data-input=verdict]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.value===value)));
      $('[data-verdict]').textContent=state.match?t('A = A  ·  SFT 데이터에 포함','A = A  ·  Keep for SFT'):t('B ≠ A  ·  이번 학습에서 제외','B ≠ A  ·  Discard this round');
      badge('decision',value?'B':'A');
      badge('check',value?'B ≠ A':'A = A');
    } else {
      all('[data-input=bit]').forEach(b=>{
        const hit=!!(value & +b.dataset.value);
        b.setAttribute('aria-pressed',String(hit));
        b.innerHTML=icon(hit?'correct':'wrong');
      });
      $('[data-count]').textContent=t('정답 '+state.hits+'/4','Correct '+state.hits+'/4')+' · Zero-RL '+verdict(state.update)+' · '+t('난제 ','Hard case ')+verdict(state.mine);
      badge('zero',verdict(state.update));
      badge('hard',verdict(state.mine));
      badge('select',t('SFT 데이터','SFT data'));
      badge('final','GRPO');
    }
  }

  function highlight(id) {
    const related=new Set();
    const state=exampleState(key,value);
    const wires=map.querySelectorAll('g');
    edges.forEach(([a,b,type],i)=>{
      const muted=!route.includes(a)||!route.includes(b);
      const connected=(a===id||b===id)&&!muted;
      if(connected) related.add(a===id?b:a);
      const seen=route.indexOf(b)<=route.indexOf(current) && type!=='loop';
      if(wires[i]) wires[i].dataset.tone=muted?'off':connected?'active':seen?'seen':'idle';
    });
    for (const b of buttons) {
      const node=b.dataset.node;
      const filtered=(node==='zero'&&!state.update)||(node==='hard'&&!state.mine);
      b.dataset.tone=node===id?'focus':!route.includes(node)?'off':related.has(node)?'linked':'idle';
      b.classList.toggle('tm-skipped',filtered);
    }
  }
  function draw() {
    drawWires(map,buttons,edges);
    highlight(current);
  }
  function render(){
    const node=nodes.find(n=>n.id===current),i=route.indexOf(current);
    root.dataset.training=key;
    root.dataset.current=current;
    root.dataset.value=String(value);
    $('[data-progress]').textContent=number(i+1)+' / '+number(route.length);
    prev.disabled=i===0;
    next.disabled=i===route.length-1;
    info.querySelector('b').textContent=node.label;
    info.querySelector('div').textContent=node.detail;
    for(const b of buttons) b.setAttribute('aria-pressed',String(b.dataset.node===current));
    stages.forEach((b,j)=>b.setAttribute('aria-pressed',String(flow.stages[j].nodes.includes(node))));
    highlight(current);
  }
  function stop(){
    clearInterval(timer);timer=null;
    setIcon(play,'play',t('순서대로 재생','Play steps'));
  }
  function select(id){
    stop();
    if(!route.includes(id)){
      value=id==='drop'?1:0;
      showExample();
    }
    current=id;
    render();
  }
  function step(delta){
    const i=route.indexOf(current);
    current=route[Math.max(0,Math.min(route.length-1,i+delta))];
    render();
    if(current===route.at(-1))stop();
  }
  function togglePlayback(){
    if(timer){stop();return;}
    if(current===route.at(-1))select(route[0]);
    setIcon(play,'pause',t('일시 정지','Pause'));
    timer=setInterval(()=>step(1),3400);
  }
  function changeExample(nextValue,target){
    value=nextValue;
    showExample();
    select(target);
  }
  function collapse(){
    root.insertBefore(frame,dialog);
    root.style.removeProperty('min-height');
    setIcon(expand,'expand',t('크게 보기','Expand diagram'));
    expand.focus({preventScroll:true});
  }
  on(dialog,'close',collapse);
  on(dialog,'keydown',event=>{if(event.key==='Escape')event.stopPropagation();});
  on(root,'click',event=>{
    const b=event.target.closest('button');
    if(!b) return;
    if(b.dataset.node) select(b.dataset.node);
    if(b.dataset.stage) select(flow.stages[+b.dataset.stage].nodes[0].id);
    if(b===play) togglePlayback();
    if(b===prev||b===next){stop();step(b===prev?-1:1);}
    if(b===expand){
      if(dialog.open) dialog.close();
      else {
        root.style.minHeight=frame.offsetHeight+'px';
        dialog.append(frame);
        setIcon(expand,'close',t('닫기','Close'));
        dialog.showModal();
        expand.focus({preventScroll:true});
      }
    }
    if(b.dataset.action==='reset') changeExample(initial[key],nodes[0].id);
    if(b.dataset.input==='verdict') changeExample(+b.dataset.value,+b.dataset.value?'drop':'keep');
    if(b.dataset.input==='bit') changeExample(value ^ +b.dataset.value,'hard');
  });
  on(root,'input',event=>{
    if(event.target.dataset.input==='gap') changeExample(+event.target.value,'reward');
  });
  on(map,'keydown',event=>{
    if(event.altKey||event.metaKey||event.ctrlKey)return;
    const key=event.key;
    if(!['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','Home','End'].includes(key))return;
    event.preventDefault();
    stop();
    if(key==='Home'||key==='End') select(key==='Home'?route[0]:route.at(-1));
    else step(['ArrowLeft','ArrowUp'].includes(key)?-1:1);
    $(`[data-node="${current}"]`).focus({preventScroll:true});
  });
  for(const b of buttons){
    on(b,'pointerenter',e=>{if(e.pointerType==='mouse'&&!timer)highlight(b.dataset.node);});
    on(b,'pointerleave',()=>highlight(current));
    on(b,'focus',()=>highlight(b.dataset.node));
    on(b,'blur',()=>highlight(current));
  }
  on(document,'visibilitychange',()=>{if(document.hidden)stop();});
  showExample();
  render();
  draw();
  const observer=new ResizeObserver(draw);
  observer.observe(map);
  for(const b of buttons) observer.observe(b);
  return ()=>{
    abort.abort();clearInterval(timer);observer.disconnect();
    if(dialog.open)dialog.close();
  };
}
