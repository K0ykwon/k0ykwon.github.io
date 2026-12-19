// Shared controls for authored Study Log figures. Each lesson supplies pure
// calculations, initial values and a renderer. Sliders stay mounted during input.
export const mint='#65e9c9', lilac='#b6a7ff', gold='#f4bf64', muted='#95a8bc', grid='#354553';
export const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
export const f=(x,d=3)=>(Math.abs(x)<.5*10**(-d)?0:x).toFixed(d).replace('-','−');
export const pct=(p,d=2)=>f(100*p+1e-10,d)+'%';
export const svg=(w,h,title,body)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}">${body}</svg>`;
export const line=(x,y,u,v,c=grid,width=1,dashed=false)=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${width}" ${dashed?'stroke-dasharray="4 4"':''}/>`;
export const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
export const label=(x,y,str,c=muted,size=13,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${c}">${str}</text>`;
export const path=(points,c=mint,w=2)=>`<polyline fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" points="${points.map(p=>p.join(',')).join(' ')}"/>`;
export const btn=(op,text,active,aria='')=>`<button type="button" data-op="${op}"${aria?' aria-label="'+aria+'"':''}${active==null?'':' aria-pressed="'+!!active+'"'}>${text}</button>`;
export const row=(...items)=>`<div class="ql-row">${items.join('')}</div>`;
export const options=(key,items,value)=>row(...items.map(([id,name])=>btn(key+':'+id,name,value===id)));
export const stats=(...items)=>`<div class="ql-stats">${items.map(([key,value,color=mint])=>`<div><span>${key}</span><strong style="color:${color}">${value}</strong></div>`).join('')}</div>`;
export const legend=(...items)=>`<div class="ql-key">${items.map(([name,c])=>`<span style="--ink-dot:${c}">${name}</span>`).join('')}</div>`;
export const split=(a,b)=>`<div class="ql-split"><div>${a}</div><div>${b}</div></div>`;
export const plot=html=>`<div class="ql-plot">${html}</div>`;
export const bars=items=>`<div class="ql-bars">${items.map(([name,val,c=mint,formatted=pct(val)])=>`<div><span>${name}</span><i><b style="width:${Math.min(100,100*Math.abs(val))}%;background:${c}"></b></i><strong>${formatted}</strong></div>`).join('')}</div>`;

export function lessons(lessonsByKey){
  return (container,lang,saved={})=>{
    const t=(ko,en)=>lang==='ko'?ko:en;
    const handlers=new AbortController();
    for(const root of container.querySelectorAll('figure[data-qubit]')){
      const key=root.dataset.qubit;
      const {title,initial,controls=[],render,change}=lessonsByKey[key](t);
      let state={...initial,...saved[key]};
      root.classList.add('ql');
      root.setAttribute('aria-label',title);
      root.setAttribute('data-content-localized','');
      root.innerHTML=`<div class="q-head"><b>${title}</b>${btn('reset','↺ '+t('초기화','Reset'))}</div>
        <div class="q-pad"><div class="ql-view"></div><div class="ql-controls">${controls.map(([k,name,min,max,step])=>
          `<label class="q-range"><span>${name}</span><input type="range" aria-label="${name}" data-param="${k}" min="${min}" max="${max}" step="${step}"><output></output></label>`
        ).join('')}</div><div class="ql-actions"></div><div class="q-result" aria-live="polite"></div></div>`;
      const inputs=[...root.querySelectorAll('input')];
      function update(){
        const focused=root.contains(document.activeElement)?document.activeElement.dataset.op:null;
        const {view,actions='',note}=render(state);
        root.querySelector('.ql-view').innerHTML=view;
        root.querySelector('.ql-actions').innerHTML=actions;
        root.querySelector('.q-result').textContent=note;
        inputs.forEach((input,i)=>{
          const [k,,,,,format]=controls[i];
          input.value=state[k];
          const output=format?format(state[k]):String(state[k]);
          input.nextElementSibling.textContent=output;
          input.setAttribute('aria-valuetext',output);
        });
        root.dataset.qState=JSON.stringify(state);
        if(focused) [...root.querySelectorAll('[data-op]')].find(b=>b.dataset.op===focused)?.focus({preventScroll:true});
      }
      root.addEventListener('click',event=>{
        const button=event.target.closest('button[data-op]');
        if(!button)return;
        const [op,index]=button.dataset.op.split(':');
        if(op==='reset') state={...initial};
        else if(change) change(state,op,Number(index));
        else state[op]=Number(index);
        update();
      },{signal:handlers.signal});
      root.addEventListener('input',event=>{
        const k=event.target.dataset.param;
        if(!k)return;
        state[k]=event.target.valueAsNumber;
        update();
      },{signal:handlers.signal});
      update();
    }
    return ()=>handlers.abort();
  };
}
