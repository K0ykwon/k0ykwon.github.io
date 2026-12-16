// A small branch of the same catalogue as the full Architecture Atlas.
// Only the starting positions and short display labels are editorial choices.
const layout = [
  ['transformer', 35,52, 50,36],
  ['bert',        11,18, 16,10],
  ['gpt2',        14,76, 50,10],
  ['t5',          43,13, 84,10],
  ['vit',         64,49, 50,61, 'ViT'],
  ['swin',        86,17, 20,84, 'Swin'],
  ['dit',         86,78, 80,84, 'DiT']
];

export function branchOf(graph) {
  const nodes = layout.map(([name,x,y,sx,sy,short]) => {
    const data = graph.nodes.find(node => node.id === 'model:'+name);
    return {id:data.id,label:short || data.label,full:data.label,year:data.reference_year,
      wide:[x,y],narrow:[sx,sy]};
  });
  const lookup = new Map(nodes.map(n => [n.id,n]));
  const edges = graph.edges
    .filter(e => e.relation === 'extends' && lookup.has(e.source) && lookup.has(e.target))
    .map(e => ({child:lookup.get(e.source),parent:lookup.get(e.target)}));
  if(nodes.slice(1).some(n=>!edges.some(e=>e.child===n))) throw new Error('Incomplete Atlas branch');
  return {nodes,edges};
}

const svgNS='http://www.w3.org/2000/svg';
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));

function drawPreview(container,link,{nodes,edges}) {
  const controls = document.createElement('div');
  controls.className = 'atlas-controls';
  controls.innerHTML = '<span id="atlas-hint"></span><button type="button" disabled></button>';
  const hint = controls.firstElementChild;
  const reset = controls.lastElementChild;
  const field = document.createElement('div');
  field.className = 'atlas-field';
  const wires = document.createElementNS(svgNS,'svg');
  wires.setAttribute('aria-hidden','true');
  container.append(controls,field);
  field.append(link,wires);
  for(const edge of edges) {
    edge.path = document.createElementNS(svgNS,'path');
    wires.append(edge.path);
  }
  for(const n of nodes) {
    const a=n.el=link.cloneNode(false);
    a.removeAttribute('data-ko');
    a.className='atlas-node';
    a.draggable=false;
    a.dataset.model=n.id;
    a.dataset.family=n===nodes[0]?'root':edges.some(e=>e.child===n && e.parent===nodes[0])?'direct':'next';
    a.innerHTML='<i></i><span><b></b><time></time></span>';
    a.querySelector('b').textContent=n.label;
    a.querySelector('time').textContent=n.year;
    a.setAttribute('aria-keyshortcuts','ArrowUp ArrowDown ArrowLeft ArrowRight Home');
    a.addEventListener('pointerenter',()=>{if(!drag) highlight(n);});
    a.addEventListener('pointerleave',()=>{if(!drag) highlight();});
    a.addEventListener('focus',()=>highlight(n));
    a.addEventListener('blur',()=>highlight());
    a.addEventListener('pointerdown',e=>grab(e,n));
    a.addEventListener('keydown',e=>moveKey(e,n));
    field.append(a);
  }
  let width=0,height=0,drag,blocked,active;
  function updateHint() {
    const ko=document.documentElement.lang==='ko';
    if(!active) {
      hint.textContent=ko?'노드를 드래그하거나 방향키로 옮겨 보세요':'Drag a node or move it with the arrow keys';
      return;
    }
    const parent=edges.find(e=>e.child===active)?.parent;
    const related=edges.filter(e=>e.parent===active).map(e=>e.child.label);
    hint.textContent=parent
      ? ko ? active.full+' · '+parent.full+' 기반' : active.full+' extends '+parent.full
      : active.full+' → '+related.join(', ');
  }
  function translate() {
    const ko=document.documentElement.lang==='ko';
    updateHint();
    reset.textContent=ko?'초기화':'Reset';
    for(const n of nodes) {
      const parent=edges.find(e=>e.child===n)?.parent;
      const relation=parent?(ko?parent.full+' 기반':'extends '+parent.full):'';
      n.el.setAttribute('aria-label',[n.full,n.year,relation,ko?'P2I 지도 열기':'Open P2I map'].filter(Boolean).join(', '));
      n.el.setAttribute('aria-describedby',hint.id);
    }
  }
  function highlight(node) {
    active=node;
    updateHint();
    for(const {child,parent,path} of edges) {
      path.classList.toggle('connected',child===node||parent===node);
    }
  }
  function paint() {
    for(const n of nodes) n.el.style.transform='translate('+n.x+'px,'+n.y+'px)';
    for(const {parent:p,child:c,path} of edges) {
      const x=(p.x+c.x)/2, y=(p.y+c.y)/2;
      const control=Math.abs(p.x-c.x)>Math.abs(p.y-c.y)?
        x+' '+p.y+' '+x+' '+c.y:p.x+' '+y+' '+c.x+' '+y;
      path.setAttribute('d','M'+p.x+' '+p.y+'C'+control+' '+c.x+' '+c.y);
    }
    reset.disabled=nodes.every(n=>n.x===n.homeX && n.y===n.homeY);
  }
  function arrange() {
    if(!field.clientWidth) return;
    if(drag) release({type:'resize'});
    width=field.clientWidth;
    height=field.clientHeight;
    for(const n of nodes) {
      const [x,y]=width<525?n.narrow:n.wide;
      n.pad=n.el.offsetWidth/2+4;
      n.bottom=height-(n.el.offsetHeight-22)-6;
      move(n,width*x/100,height*y/100);
      n.homeX=n.x;
      n.homeY=n.y;
    }
    paint();
  }
  function move(n,x,y) {
    n.x=clamp(Math.round(x),n.pad,width-n.pad);
    n.y=clamp(Math.round(y),24,n.bottom);
  }
  function crowded(n) {
    return nodes.some(other=>n!==other && Math.abs(n.y-other.y)<(width<525?76:86) &&
      Math.abs(n.x-other.x)<n.pad+other.pad);
  }
  function grab(e,node) {
    if(drag || !e.isPrimary || e.button!==0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    drag={node,id:e.pointerId,x:node.x,y:node.y,startX:e.clientX,startY:e.clientY};
    // Older webviews can decline capture. Document listeners still finish
    // a release outside the model label.
    try {node.el.setPointerCapture(e.pointerId);} catch {}
    highlight(node);
  }
  field.addEventListener('pointerdown',e=>{if(e.isPrimary && !drag) blocked=null;},true);
  document.addEventListener('pointermove',e=>{
    if(!drag || drag.id!==e.pointerId) return;
    const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;
    if(!blocked && Math.hypot(dx,dy)<6) return;
    blocked=drag.node;
    blocked.el.classList.add('moving');
    move(blocked,drag.x+dx,drag.y+dy);
    paint();
  });
  function release(e) {
    if(!drag || (e.pointerId!=null && drag.id!==e.pointerId)) return;
    const {node,id,x,y}=drag;
    drag=null;
    node.el.classList.remove('moving');
    if(e.type!=='pointerup' || crowded(node)) {
      node.x=x;
      node.y=y;
      paint();
    }
    if(node.el.hasPointerCapture(id)) node.el.releasePointerCapture(id);
    highlight();
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture']) document.addEventListener(name,release);
  window.addEventListener('blur',release);
  field.addEventListener('click',e=>{
    if(e.detail && blocked) e.preventDefault();
    blocked=null;
  },true);
  function moveKey(e,node) {
    if(e.key==='Escape' && drag) {
      e.preventDefault();
      release(e);
      return;
    }
    const step=e.shiftKey?32:10;
    const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if(!delta && e.key!=='Home') return;
    e.preventDefault();
    const {x,y}=node;
    move(node,delta?x+step*delta[0]:node.homeX,delta?y+step*delta[1]:node.homeY);
    if(crowded(node)) Object.assign(node,{x,y});
    paint();
  }
  reset.addEventListener('click',arrange);
  translate();
  new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  container.classList.add('atlas-ready');
  arrange();
  new ResizeObserver(()=>{if(field.clientWidth!==width || field.clientHeight!==height) arrange();}).observe(field);
}

// The full-map link and the original still also work without the catalogue.
async function start(container) {
  const link=container.querySelector('a');
  try {
    const response=await fetch(new URL('../apps/p2imap/catalog.json',import.meta.url));
    if(!response.ok) throw new Error('Atlas data unavailable');
    drawPreview(container,link,branchOf(await response.json()));
  } catch {
    container.replaceChildren(link);
    container.classList.remove('atlas-ready');
  }
}

if(typeof document!=='undefined') {
  const preview=document.querySelector('[data-atlas-preview]');
  if(preview) {
    if('IntersectionObserver' in window) {
      const observer=new IntersectionObserver(entries=>{
        if(!entries.some(e=>e.isIntersecting)) return;
        observer.disconnect();
        start(preview);
      },{rootMargin:'120px'});
      observer.observe(preview);
    } else start(preview);
  }
}
