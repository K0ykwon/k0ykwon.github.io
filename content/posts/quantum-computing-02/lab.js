import {lessons,seq,f,pct,svg,line,label,dot,path,plot,stats,row,options,btn,split,bars,legend,mint,lilac,gold,muted} from '../../../blog/quantum.js?v=20261219-quantum';

// Real two-qubit states suffice for this gate palette. The left bit is q1.
export function runCircuit(gates) {
  let a=[1,0,0,0];
  for(const op of gates){
    if(op==='CX')a=[a[0],a[1],a[3],a[2]];
    else {
      const mask=op[1]==='1'?2:1;
      a=a.map((x,i)=>{
        const y=a[i^mask];
        if(op[0]==='X')return y;
        if(op[0]==='Z')return i&mask?-x:x;
        return ((i&mask?-x:x)+y)*Math.SQRT1_2;
      });
    }
  }
  return a;
}
function wires(gates){
  const tracks=[27,82].map((y,i)=>label(13,y+5,'q'+(i+1))+line(29,y,346,y,muted)).join('');
  const symbols=gates.map((op,i)=>{
    const x=46+i*40;
    if(op==='CX')return line(x,27,x,82,gold,2)+dot(x,27,5,gold)+dot(x,82,13,gold)+dot(x,82,11,'#121a23')+
      line(x-7,82,x+7,82,gold,2)+line(x,75,x,89,gold,2);
    const y=op[1]==='1'?27:82,c=y===27?mint:lilac;
    return `<rect x="${x-14}" y="${y-14}" width="28" height="28" rx="4" stroke="${c}" fill="#121d25"/>`+label(x,y+5,op[0],c,16);
  }).join('');
  return svg(353,110,gates.join(' → ')||'|00⟩',tracks+symbols);
}
const circuit=t=>({
  title:'Quantum Circuit Explorer',initial:{gates:['H1','CX']},
  change(s,op){
    if(op==='empty')s.gates=[];
    else if(op==='undo')s.gates=s.gates.slice(0,-1);
    else if(op==='swap')s.gates=[...s.gates].reverse();
    else if(op==='bell')s.gates=['H1','CX'];
    else if(s.gates.length<8)s.gates=[...s.gates,op];
  },
  render({gates}){
    const a=runCircuit(gates),entangled=Math.abs(a[0]*a[3]-a[1]*a[2])>1e-10;
    return {
      view:plot(wires(gates))+split(
        legend(['Amplitude',mint],[t('음수','Negative'),gold])+bars(a.map((x,i)=>['|'+i.toString(2).padStart(2,'0')+'⟩',x,x<0?gold:mint,f(x)])),
        legend([t('측정 확률','Probability'),lilac])+bars(a.map((x,i)=>['|'+i.toString(2).padStart(2,'0')+'⟩',x*x,lilac]))
      )+stats(['P(q₁ = 0)',pct(a[0]**2+a[1]**2)],['P(q₂ = 0)',pct(a[0]**2+a[2]**2),lilac],['ad − bc',f(a[0]*a[3]-a[1]*a[2]),gold]),
      actions:row(...['H1','H2','X1','X2','Z1','Z2','CX'].map(k=>btn(k,k==='CX'?'CX₁→₂':k[0]+(k[1]==='1'?'₁':'₂'))))+
        row(btn('empty','|00⟩'),btn('bell','Bell'),btn('undo',t('한 단계 취소','Undo')),btn('swap',t('순서 뒤집기','Reverse order'))),
      note:(entangled?t('두 큐비트가 얽혀 있습니다. ','The qubits are entangled. '):t('두 상태의 곱으로 분리됩니다. ','The state factors into two qubits. '))+
        (gates.length===8?t('게이트 8개를 채웠습니다. 한 단계를 취소해 보세요.','All eight slots are full. Undo a gate to make room.'):t('왼쪽부터 실행합니다. 게이트를 눌러 끝에 추가하세요.','Gates run from left to right. Select one to append it.'))
    };
  }
});
// Controlled Ry(2a) leaves <g0|g1> = cos(a). Its inverse can remove the
// record only after the optional phase has been applied to the data wire.
export const pZero=(a,phase,undo)=>.5*(1+(undo?1:Math.cos(a))*Math.cos(phase));
const uncompute=t=>({
  title:'Uncomputation',initial:{record:90,phase:0,undo:0},
  controls:[['record',t('기록 각도','Record angle'),0,90,1,x=>x+'°'],['phase',t('상대 위상','Phase'),0,360,1,x=>x+'°']],
  render({record,phase,undo}){
    const angle=record*Math.PI/180,phi=phase*Math.PI/180;
    const p=pZero(angle,phi,undo);
    const graph=seq(101,i=>[28+i*3,132-112*pZero(angle,2*Math.PI*i/100,undo)]);
    const x=28+300*phase/360;
    return {
      view:plot(svg(350,164,'P(0)',[0,.5,1].map(v=>line(28,132-v*112,328,132-v*112)+label(22,136-v*112,v,muted,11,'end')).join('')+
        [0,90,180,270,360].map(a=>label(28+300*a/360,152,a+'°')).join('')+
        path(seq(101,i=>[28+3*i,132-112*pZero(angle,2*Math.PI*i/100,true)]),lilac,1.5)+path(graph,mint,3)+line(x,17,x,132,gold,1,true)+dot(x,132-112*p,5,gold)))+
        legend([t('기록 제거 시','After cleanup'),lilac],[t('현재 P(0)','Current P(0)'),mint],[t('선택한 위상','Selected phase'),gold])+
        stats([t('기록 겹침','Overlap'),f(undo?1:Math.cos(angle))],['P(0)',pct(p)],['P(1)',pct(1-p),lilac]),
      actions:options('undo',[[0,t('기록 유지','Keep record')],[1,t('역연산으로 제거','Uncompute')]],undo),
      note:t('기록 각도 0°에서는 두 보조 상태가 같고 90°에서는 직교합니다. 기록을 지운 뒤 위상을 바꿔 간섭이 복원되는지 확인하세요.','At 0° the records coincide. At 90° they are orthogonal. Undo the record and vary the phase to see interference return.')
    };
  }
});
export const mountQubitFigures=lessons({circuit,uncompute});
