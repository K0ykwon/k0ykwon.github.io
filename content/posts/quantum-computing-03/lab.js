import {lessons,seq,f,pct,svg,line,label,dot,path,plot,stats,row,options,btn,split,legend,mint,lilac,gold,grid,muted} from '../../../blog/quantum.js?v=20261219-quantum';

const {sin,cos,asin,sqrt,PI}=Math;
export function groverSteps(n,m,k){
  let values=Array(n).fill(1/sqrt(n)),input,oracle,mean;
  for(let i=0;i<k;i++){
    input=values;
    oracle=input.map((x,j)=>j>=n-m?-x:x);
    mean=oracle.reduce((a,b)=>a+b,0)/n;
    values=oracle.map(x=>2*mean-x);
  }
  return {input,oracle,mean,values};
}
export function rotate(n,m,k){
  const theta=asin(sqrt(m/n)),angle=(2*k+1)*theta;
  return {theta,angle,success:sin(angle)**2};
}
const sizeActions=(s,t)=>row(...[4,8,16].map(n=>btn('size:'+n,'N = '+n,n===s.n)))+
  row(btn('less',t('− 정답 수','− Match')),btn('more',t('+ 정답 수','+ Match')));
function change(s,op,i){
  if(op==='size'){s.n=i;s.m=Math.min(i-1,s.m);}
  else if(op==='less')s.m=Math.max(1,s.m-1);
  else if(op==='more')s.m=Math.min(s.n-1,s.m+1);
  else s[op]=i;
}
const grover=t=>({
  title:'Grover Visualizer',initial:{n:4,m:1,k:1,step:2},change,
  controls:[['k',t('반복 차수','Iteration'),1,8,1]],
  render(s){
    const {n,m,k,step}=s;
    const {input,oracle,mean,values}=groverSteps(n,m,k);
    const a=[input,oracle,values][step];
    const success=a.slice(-m).reduce((r,x)=>r+x*x,0);
    const w=320/n;
    const chart=[-1,-.5,0,.5,1].map(x=>line(26,107-94*x,346,107-94*x,x?grid:muted)+label(20,111-94*x,x,muted,11,'end')).join('')+
      a.map((v,j)=>{
        const x=26+(j+.5)*w,c=j>=n-m?mint:lilac;
        return `<rect x="${x-w*.32}" y="${Math.min(107,107-94*v)}" width="${w*.64}" height="${Math.max(1,94*Math.abs(v))}" rx="2" fill="${c}"/>`+
          label(x,220,n===4?j.toString(2).padStart(2,'0'):j,c,12)+(n<=8?label(x,107-94*v+(v<0?13:-5),f(v,2),c,11):'');
      }).join('')+(step?line(26,107-94*mean,346,107-94*mean,gold,1.7,true):'');
    return {
      view:plot(svg(354,230,t('후보별 진폭','Amplitude by candidate'),chart))+
        legend([t('일반 후보','Unmarked'),lilac],[t('정답','Match'),mint],...(step?[[t('반사 기준','Reflection axis'),gold]]:[]))+
        stats(['M / N',m+' / '+n],['ā',f(step?mean:input.reduce((x,y)=>x+y)/n),gold],[t('성공 확률','Success'),pct(success)]),
      actions:options('step',[[0,t('반복 전','Input')],[1,'Oracle'],[2,'Diffusion']],step)+sizeActions(s,t),
      note:[t('이번 반복이 시작될 때의 진폭입니다. 오른쪽 끝의 M개가 정답입니다.','The last M candidates are matches. These are amplitudes entering this iteration.'),t('정답의 부호만 바뀝니다. 점선은 이 단계의 평균 진폭입니다.','Only the signs of the matches flip. The dashed line is the new mean amplitude.'),t('점선을 기준으로 직전 진폭을 반사했습니다. 같은 거리만큼 반대쪽으로 이동합니다.','The amplitudes have reflected across the dashed mean. Each moves the same distance past it.')][step]
    };
  }
});
const rotation=t=>({
  title:'Amplitude Amplification',initial:{n:8,m:1,k:2},change,
  controls:[['k',t('반복 횟수','Iterations'),0,12,1]],
  render(s){
    const {n,m,k}=s,{theta,angle,success}=rotate(n,m,k);
    const point=a=>[121+96*cos(a),121-96*sin(a)];
    const [x,y]=point(angle);
    const circle=svg(244,244,t('두 부분공간에서의 회전','Rotation in the two-dimensional subspace'),
      `<circle cx="121" cy="121" r="96" stroke="${grid}" fill="none"/>`+
      line(14,121,227,121)+line(121,14,121,228)+label(234,126,'B')+label(121,12,'G')+
      line(121,121,...point(theta),lilac,2)+line(x,y,121,y,gold,1.6,true)+line(121,121,x,y,mint,2.8)+dot(x,y,5,mint)+dot(121,y,3,gold));
    const curve=seq(13,i=>[22+i*18,192-157*rotate(n,m,i).success]);
    const history=svg(260,231,t('반복별 성공 확률','Success probability by iteration'),[0,.5,1].map(v=>line(22,192-157*v,238,192-157*v)+label(20,183-157*v,v*100+'%',muted,12,'start')).join('')+
       path(curve,lilac)+curve.map(([u,v],i)=>dot(u,v,i===k?5:2.8,i===k?mint:lilac)+label(u,212,i,i===k?mint:muted,11)).join(''));
    return {
      view:split(plot(circle)+legend(['|s⟩',lilac],['Gᵏ|s⟩',mint]),plot(history)+legend([t('반복별 성공 확률','Success by iteration'),lilac]))+
        stats(['M / N',m+' / '+n],['θ',f(theta*180/PI,1)+'°',lilac],['(2k+1)θ',f(angle*180/PI,1)+'°',gold],[t('성공 확률','Success'),pct(success)]),
      actions:sizeActions(s,t),
      note:t('세로 좌표의 제곱이 성공 확률입니다. 상태 벡터가 위쪽과 아래쪽을 향할 때 모두 성공 확률이 높습니다.','The square of the vertical coordinate gives the success probability. Both upward and downward directions can be close to certain success.')
    };
  }
});
export const mountQubitFigures=lessons({grover,rotation});
