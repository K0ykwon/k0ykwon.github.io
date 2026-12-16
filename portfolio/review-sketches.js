// The overview and the full reviews share their numerical examples.
import {attentionExample,chunkBudget} from '../blog/review-models.js?v=20261031-content-folders';

const series=(count,make)=>Array.from({length:count},(_,i)=>make(i)).join('');
const text=(x,y,size,value,fill='white')=>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}">${value}</text>`;
const sub='₀₁₂₃₄₅₆';

function attention(query,ko) {
  const row=attentionExample().weights[query-1];
  const values=row.map(w=>Math.round(w*100)+'%');
  const fan=series(3,i=>{
    const y=20+37*i;
    return `<path d="M60 57 C120 57 115 ${y} 178 ${y}" stroke="#36c9bb" stroke-width="${row[i]*45}" fill="none" stroke-linecap="round"/>`+
      text(211,y+7,21,'K'+sub[i+1])+text(276,y+8,25,values[i]);
  });
  return {
    label:ko?'쿼리':'Query',
    description:(ko?`쿼리 ${query}의 예시 가중치`:`Example weights for query ${query}`)+', '+
      values.map((w,i)=>`K${i+1} ${w}`).join(', '),
    drawing:fan+'<circle cx="57" cy="57" r="49" fill="#36c9bb" stroke="black" stroke-width="6"/>'+
      text(57,71,42,'Q'+sub[query],'black')
  };
}

function calm(k,ko) {
  const tokens=12;
  const {steps}=chunkBudget(tokens,k,0);
  const spacing=300/steps;
  const chunks=series(steps,i=>{
    const x=10+spacing*i;
    const mid=x+spacing/2;
    return series(k,j=>{
      const start=x+(j+.5)*spacing/k;
      return `<path d="M${start} 22 C${start} 44 ${mid} 36 ${mid} 55" stroke="#fed54c" stroke-width="2.5" fill="none"/>
        <rect x="${start-9}" y="5" width="18" height="23" rx="3" fill="white"/>`;
    })+`<rect x="${mid-20}" y="50" width="40" height="31" rx="15.5" fill="#fed54c"/>`+
      text(mid,72,20,'z'+sub[i+1],'black');
  });
  const count=ko?`토큰 12개 → ${steps}단계`:`12 tokens → ${steps} steps`;
  return {label:ko?'묶음 크기':'Chunk size',description:count,drawing:chunks+text(160,108,19,count)};
}

function intervention(a,ko) {
  // The article's rank-one update has Δy = −a₅₀₇ u. The matrix is schematic.
  const delta=a===0?'0':a>0?'−u':'+u';
  const column=ko?'열 인덱스 507':'Column 507';
  const ink='#ff4056';
  const dots=series(9,x=>series(5,y=>
    `<circle cx="${16+15*x}" cy="${13+14*y}" r="4.5" fill="${x===4?'black':'white'}"/>`));
  const vector=a===0?'':
    `<g transform="translate(240 42) scale(${-a} 1)" fill="${ink}">
      <path d="M0 -6H42V-21L65 0L42 21V6H0Z"/></g>`;
  return {
    label:ko?'활성값':'Activation',
    description:(ko?`${column}, 출력 변화`:`${column}, change in output`)+', '+delta,
    drawing:`<rect x="65" y="1" width="22" height="80" rx="11" fill="${ink}"/>`+
      dots+text(76,107,19,column)+
      '<path d="M175 42H305" stroke="#777" stroke-dasharray="3 5" stroke-width="2"/>'+
      vector+'<circle cx="240" cy="42" r="7" fill="white"/>'+text(240,108,23,'Δy = '+delta)
  };
}

export const sketches={
  attention:{draw:attention,choices:[1,2,3],initial:3},
  calm:{draw:calm,choices:[2,3,4],initial:4},
  wsp:{draw:intervention,choices:[-1,0,1],initial:1}
};

function mount(root) {
  const key=root.dataset.sketch;
  const {draw,choices,initial}=sketches[key];
  const options=choices.map(v=>`<label><input type="radio" name="sketch-${key}" value="${v}" ${v===initial?'checked':''}>
    <span>${key==='wsp'?['−1','0','+1'][v+1]:v}</span></label>`).join('');
  root.innerHTML=`<button class="sketch-figure" type="button">
      <svg viewBox="0 0 320 116" aria-hidden="true"></svg>
    </button>
    <div class="sketch-switch" role="radiogroup" aria-labelledby="sketch-${key}">
      <span id="sketch-${key}"></span>${options}
    </div>
    <span role="status" class="ykr-a11y"></span>`;
  const button=root.querySelector('button');
  const svg=root.querySelector('svg');
  const inputs=[...root.querySelectorAll('input')];
  const label=root.querySelector('.sketch-switch > span');
  const status=root.querySelector('[role=status]');
  function update() {
    const ko=document.documentElement.lang==='ko';
    const {drawing,description,label:caption}=draw(+root.querySelector(':checked').value,ko);
    svg.innerHTML=drawing;
    label.textContent=caption;
    status.textContent=description;
    button.setAttribute('aria-label',ko?caption+' 변경':'Change '+caption.toLowerCase());
  }
  root.addEventListener('change',update);
  button.addEventListener('click',()=>{
    const next=(inputs.findIndex(el=>el.checked)+1)%inputs.length;
    inputs[next].checked=true;
    update();
  });
  update();
  return update;
}

if(typeof document!=='undefined') {
  const updates=[...document.querySelectorAll('#ykr-panel-writing [data-sketch]')].map(mount);
  new MutationObserver(()=>updates.forEach(update=>update()))
    .observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
}
