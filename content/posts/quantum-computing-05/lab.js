import {lessons,seq,svg,label,dot,path,plot,stats,row,options,btn,split,legend,mint,lilac,gold,grid,muted} from '../../../blog/quantum.js?v=20261219-quantum';

export function decode(mask){
  const a=mask>>2,b=(mask>>1)&1,c=mask&1;
  const s1=a^b,s2=b^c;
  const fix=[0,1,4,2][2*s1+s2];
  return {s1:s1?-1:1,s2:s2?-1:1,fix,residual:mask^fix};
}
const word=x=>x.toString(2).padStart(3,'0');
const sign=x=>x===1?'+1':'−1';
const correction=t=>({
  title:'Error Correction',initial:{mask:2,step:1},
  change(s,op,i){
    if(op==='error'){s.mask^=i;s.step=0;}
    else if(op==='example'){s.mask=i;s.step=1;}
    else s.step=i;
  },
  render({mask,step}){
    const {s1,s2,fix,residual}=decode(mask),current=step===2?residual:mask;
    const checks=[s1,s2].map((v,i)=>{
      const x=104+140*i,c=step===0?muted:v<0?gold:mint;
      return path([[x-70,42],[x-70,73],[x,109],[x+70,73],[x+70,42]],grid)+dot(x,109,19,'#182836')+
        label(x,114,step===0?'?':sign(v),c,15)+label(x,147,i?'Z₂Z₃':'Z₁Z₂',muted,14);
    }).join('');
    const qubits=[4,2,1].map((bit,i)=>{
      const x=34+i*140;
      return dot(x,34,23,current&bit?gold:'#23313f')+label(x,40,current&bit?'X':'I',current&bit?'#12171d':mint,18);
    }).join('');
    const correctionName=['I','X₃','X₂','','X₁'][fix];
    return {
      view:split(plot(svg(348,160,t('데이터와 패리티 검사','Data and parity checks'),checks+qubits))+
        row(...[4,2,1].map((bit,i)=>btn('error:'+bit,'X'+['₁','₂','₃'][i],!!(mask&bit)))),
        stats([t('데이터 상태','Data state'),'α|'+word(current)+'⟩ + β|'+word(current^7)+'⟩'])+
        stats([t('측정값','Syndrome'),step?sign(s1)+', '+sign(s2):'?',gold],[t('복구 연산','Recovery'),step===2?correctionName:'?',lilac])),
      actions:options('step',[[0,t('오류 주입','Inject')],[1,t('검사 측정','Measure')],[2,t('복구 적용','Recover')]],step)+
        row(btn('example:2',t('가운데 한 곳','Middle flip')),btn('example:5',t('양 끝 두 곳','Outer pair'))),
      note:step===0?t('원하는 위치를 선택한 뒤 두 패리티를 측정하세요.','Toggle faults on the three wires, then measure both parities.'):
        step===1?t('한 곳만 뒤집혀도, 양옆이 함께 뒤집혀도 같은 검사 결과가 나올 수 있습니다.','A single middle fault and a pair of outer faults produce the same signs.'):
        residual?t('검사 결과에 따라 복구했지만 세 비트가 모두 반전되었습니다. 논리 X 오류가 남았습니다.','Recovery followed the measured syndrome, but all three bits are now flipped. A logical X remains.'):
        t('두 논리 성분이 모두 원래 위치로 돌아왔습니다. 측정값은 복구 직전의 기록입니다.','Both logical branches are restored. The signs shown are the pre-recovery record.')
    };
  }
});

// A rotated patch with X half checks at the top/bottom and Z half checks
// on the sides. Every opposite-type pair overlaps on zero or two data sites.
export function checks(d){
  const out=[];
  for(let r=-1;r<d;r++)for(let c=-1;c<d;c++){
    const type=(r+c)%2===0?'X':'Z';
    if((r<0||r===d-1)&&type!=='X')continue;
    if((c<0||c===d-1)&&type!=='Z')continue;
    const support=[[r,c],[r,c+1],[r+1,c+1],[r+1,c]].filter(([y,x])=>x>=0&&y>=0&&x<d&&y<d).map(([y,x])=>y*d+x);
    if(support.length>=2)out.push({type,r,c,support});
  }
  return out;
}
export function inspect(d,pauli,errors){
  const faces=checks(d).map(face=>({...face,negative:face.type!==pauli&&face.support.filter(i=>errors.includes(i)).length%2===1}));
  const count=faces.filter(face=>face.negative).length;
  const logical=!count&&errors.filter(i=>pauli==='X'?i<d:i%d===0).length%2===1;
  return {faces,count,logical};
}
const surface=t=>({
  title:'Surface Code',initial:{d:3,pauli:'X',errors:[4]},
  change(s,op,i){
    if(op==='fault'){s.errors=s.errors.includes(i)?s.errors.filter(p=>p!==i):[...s.errors,i];return;}
    if(op==='chain'){
      s.errors=seq(s.d,j=>s.pauli==='X'?j*s.d+Math.floor(s.d/2):Math.floor(s.d/2)*s.d+j);
      return;
    }
    if(op==='d')s.d=i;
    if(op==='kind')s.pauli=i?'Z':'X';
    s.errors=[];
  },
  render({d,pauli,errors}){
    const {faces,count,logical}=inspect(d,pauli,errors);
    const pitch=300/(d+.6),xy=k=>150+(k-(d-1)/2)*pitch;
    const vertices=seq(d*d,i=>[xy(i%d),xy(Math.floor(i/d))]);
    const tiles=faces.map(({type,r,c,support,negative})=>{
      const x=xy(c+.5),y=xy(r+.5),color=negative?gold:type==='Z'?lilac:mint;
      const points=support.map(i=>vertices[i]);
      if(points.length===2)points.push([x,y]);
      return `<polygon points="${points.map(p=>p.join(',')).join(' ')}" stroke="${color}" stroke-opacity=".55" fill="${color}" fill-opacity="${negative ? .35 : .08}"/>`+
        dot(x,y,negative?12:9,negative?gold:'#111c26')+label(x,y+4,(negative?'−':'')+type,negative?'#10161c':color,12);
    }).join('');
    const buttons=vertices.map(([x,y],i)=>{
      const active=errors.includes(i);
      return `<button type="button" style="left:${x/3}%;top:${y/3}%;width:${d===3?12:10.5}%" aria-label="${pauli} (${Math.floor(i/d)+1}, ${i%d+1})" data-op="fault:${i}" aria-pressed="${active}">${active?pauli:'·'}</button>`;
    }).join('');
    const description=logical?t('모든 검사가 +1이지만 경계를 잇는 논리 오류가 남았습니다.','All checks are +1, yet a logical error spans the patch.'):
      count?t('노란색은 −1 검사입니다. 이웃한 오류 두 개가 같은 검사를 뒤집으면 부호 변화가 상쇄됩니다.','Gold checks read −1. Two neighboring faults that flip the same check cancel there.'):
      t('음수인 검사가 없고 이 오류 패턴은 논리 상태를 바꾸지 않습니다.','Every check is positive and this pattern preserves the logical state.');
    return {
      view:split(plot(`<div class="ql-grid">${svg(300,300,'d = '+d,tiles)}${buttons}</div>`)+legend(['X',mint],['Z',lilac],['−1',gold]),
        stats([t('데이터','Data'),d*d],[t('검사','Checks'),faces.length,lilac],[t('−1 검사','Negative'),count,gold])+
        options('d',[[3,'d = 3'],[5,'d = 5']],d)+
        options('kind',[[0,t('X 오류','X error')],[1,t('Z 오류','Z error')]],pauli==='Z'?1:0)+
        row(btn('chain',t('논리 경로','Logical path')),btn('clear',t('모두 지우기','Clear all')))),
      note:description+' '+t('원형 데이터 점을 눌러 오류를 켜거나 끄세요.','Toggle faults on the circular data sites.')
    };
  }
});
export const mountQubitFigures=lessons({correction,surface});
