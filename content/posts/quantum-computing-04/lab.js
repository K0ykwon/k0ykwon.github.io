import {lessons,seq,f,pct,svg,line,label,dot,plot,stats,row,options,btn,split,bars,legend,mint,lilac,gold,grid,muted} from '../../../blog/quantum.js?v=20261219-quantum';

const {PI,sin,cos}=Math;
const names='ABCDE';
export const ring=n=>n===2?[[0,1]]:seq(n,i=>[i,(i+1)%n].sort((a,b)=>a-b));
export const cut=(bits,edges)=>edges.reduce((sum,[a,b])=>sum+Number(bits[a]!==bits[b]),0);
const assignments=n=>seq(2**n,i=>i.toString(2).padStart(n,'0'));
const score=(n,edges)=>assignments(n).map(bits=>cut(bits,edges));
function interactiveVertex(x,y,i,bit){
  return `<button type="button" style="left:${x/3}%;top:${y/2.6}%;width:17%" data-op="flip:${i}" aria-pressed="${bit==='1'}">${names[i]}·${bit}</button>`;
}
const maxcut=t=>({
  title:'MaxCut Playground',initial:{n:4,bits:'0011',edges:ring(4)},
  change(s,op,i){
    if(op==='count'){s.n=i;s.bits=s.bits.padEnd(i,'0').slice(0,i);s.edges=ring(i);}
    if(op==='flip')s.bits=seq(s.n,j=>j===i?String(1-Number(s.bits[j])):s.bits[j]).join('');
    if(op==='edge'){
      const edge=[Math.floor(i/10),i%10];
      const rest=s.edges.filter(e=>String(e)!==String(edge));
      s.edges=rest.length===s.edges.length?[...rest,edge]:rest;
    }
    if(op==='best'){
      const costs=score(s.n,s.edges);
      s.bits=assignments(s.n)[costs.indexOf(Math.max(...costs))];
    }
  },
  render({n,bits,edges}){
    const points=seq(n,i=>{const a=2*PI*i/n-(n===4?3*PI/4:PI/2);return [150+111*cos(a),130+96*sin(a)]});
    const pairs=points.flatMap((_,a)=>seq(n-a-1,i=>[a,i+a+1]));
    const graph=svg(300,260,t('그룹별 간선','Edges between groups'),edges.map(([a,b])=>line(...points[a],...points[b],bits[a]!==bits[b]?gold:grid,4,bits[a]===bits[b])).join(''));
    const costs=score(n,edges),best=Math.max(...costs);
    return {
      view:split(plot(`<div class="ql-grid">${graph}${points.map(([x,y],i)=>interactiveVertex(x,y,i,bits[i])).join('')}</div>`)+
        legend([t('잘린 간선','Cut edge'),gold],[t('같은 그룹','Same group'),muted]),
        stats([names.slice(0,n),bits],[t('현재 / 최대','Cut / best'),cut(bits,edges)+' / '+best,gold])+
        options('count',[3,4,5].map(k=>[k,k+t('개 정점',' vertices')]),n)+
        row(...pairs.map(([a,b])=>btn('edge:'+(10*a+b),names[a]+names[b],edges.some(e=>e[0]===a&&e[1]===b))))+
        row(btn('best',t('최적 배치 보기','Show an optimum')))),
      note:t('정점을 눌러 그룹을 바꾸고 간선 이름을 눌러 연결을 바꿔 보세요. 전체 ','Select a vertex to change its group or a pair to toggle an edge. Of ')+costs.length+t('개 배치 중 ',' assignments, ')+costs.filter(x=>x===best).length+t('개가 최적입니다.',' are optimal.')
    };
  }
});

// Exact p = 1 state vector. The diagonal cost phase is followed by n local
// exp(-i β X) gates. Accumulate probabilities for equal cut sizes.
export function distribution(n,edges,gamma,beta){
  const cost=score(n,edges),norm=1/Math.sqrt(cost.length),c=cos(beta),s=sin(beta);
  const re=cost.map(x=>norm*cos(gamma*x)),im=cost.map(x=>-norm*sin(gamma*x));
  for(let mask=1;mask<cost.length;mask*=2)for(let i=0;i<cost.length;i++){
    if(i&mask)continue;
    const j=i|mask;
    [re[i],im[i],re[j],im[j]]=[c*re[i]+s*im[j],c*im[i]-s*re[j],c*re[j]+s*im[i],c*im[j]-s*re[i]];
  }
  const p=Array(Math.max(...cost)+1).fill(0);
  cost.forEach((v,i)=>{p[v]+=re[i]**2+im[i]**2});
  return {p,mean:p.reduce((a,v,i)=>a+i*v,0)};
}
const surfaces=new Map();
function heat(n,metric){
  const key=n+':'+metric;
  if(!surfaces.has(key)){
    const edges=ring(n),cols=48,rows=32;
    const cells=seq(rows,j=>seq(cols,i=>{
      const {mean,p}=distribution(n,edges,(i+.5)*PI/cols,(rows-j-.5)*PI/(2*rows));
      const v=metric?p.at(-1):mean/edges.length;
      return `<rect x="${36+6*i}" y="${10+6*j}" width="6.1" height="6.1" fill="rgb(${Math.round(31+62*v)} ${Math.round(28+213*v)} ${Math.round(72+128*v)})"/>`;
    }).join('')).join('');
    surfaces.set(key,`<g shape-rendering="crispEdges">${cells}</g>`);
  }
  return surfaces.get(key);
}
const landscape=t=>({
  title:'QAOA Landscape',initial:{n:4,g:45,b:22.5,metric:0},
  controls:[['g','γ',0,180,.5,x=>x+'°'],['b','β',0,90,.5,x=>x+'°']],
  change(s,op,i){
    if(op==='opt'){s.g=s.n===4?45:90;s.b=22.5;}
    else s[op]=i;
  },
  render({n,g,b,metric}){
    const {p,mean}=distribution(n,ring(n),g*PI/180,b*PI/180);
    const x=36+288*g/180,y=202-192*b/90;
    const field=svg(348,236,t('각도별 점수','Score by angle'),heat(n,metric)+
      [0,45,90].map(a=>label(30,206-192*a/90,a+'°',muted,11,'end')).join('')+
      [0,45,90,135,180].map(a=>label(36+288*a/180,220,a+'°',muted,11)).join('')+
      label(15,70,'β',mint)+label(345,220,'γ',mint)+line(36,y,324,y,'#fff',1,true)+line(x,10,x,202,'#fff',1,true)+dot(x,y,6,'#081118')+dot(x,y,4,gold));
    return {
      view:split(plot(field)+legend([t('낮음','Low'),'#362e6b'],[t('높음','High'),mint],[t('현재 각도','Angles'),gold]),
        stats([t('기대 점수','Mean cut'),f(mean)],[t('최적해 확률','Optimal cut'),pct(p.at(-1),3),gold])+
        bars(p.flatMap((v,i)=>n===4&&i%2?[]:[['C = '+i,v,i===p.length-1?gold:lilac,pct(v,3)]]))),
      actions:options('n',[[2,t('간선 하나','One edge')],[4,t('정사각형','Square')]],n)+
        options('metric',[[0,t('기댓값 지도','Mean score')],[1,t('최적해 확률 지도','Success probability')]],metric)+
        row(btn('opt',t('본문의 각도 적용','Use the example angles'))),
      note:t('위의 편집 가능한 그래프와 독립적인 두 예제입니다. 가로축은 γ, 세로축은 β이며 오른쪽으로 갈수록 γ가 커집니다.','These two examples are independent of the editable graph above. The horizontal axis is γ and the vertical axis is β.')
    };
  }
});
export const mountQubitFigures=lessons({maxcut,landscape});
