import {lessons,seq,f,svg,line,label,path,plot,stats,row,options,btn,legend,mint,lilac,gold,grid,muted} from '../../../blog/quantum.js?v=20261219-quantum';

const {PI,cos,sin,sqrt,exp,hypot,atan2}=Math;
export function wave(x,mu,sigma,q,chi){
  const z=x-mu,amp=exp(-z*z/(4*sigma*sigma))/(2*PI*sigma*sigma)**.25;
  const phase=q*z+chi*z*z;
  return [amp*cos(phase),amp*sin(phase),amp*amp];
}
export function moments(g,b){
  const mean=2*b*g,variance=((1-b*g)**2+b*b)/2;
  return {mean,variance,cost:((mean-2)**2+variance)/2};
}
// Exact Gaussian propagator for C(x)=(x-2)^2/2, initial σ²=1/2.
// Evaluate π^(-1/4) exp((u+iv)/(r+is) + iφ) / sqrt(r+is).
function gaussian(r,s,u,v,phi){
  const len=hypot(r,s),amp=PI**(-.25)*exp((u*r+v*s)/(len*len))/sqrt(len);
  const angle=phi+(v*r-u*s)/(len*len)-atan2(s,r)/2;
  return [amp*cos(angle),amp*sin(angle),amp*amp];
}
export function evolve(z,g,b,stage){
  if(stage===0)return wave(z,0,Math.SQRT1_2,0,0);
  if(stage===1)return gaussian(1,0,-z*z/2,0,-g*(z-2)**2/2);
  if(stage===2||stage===3){
    return gaussian(1,g,-((z-2*g)**2)/2,0,-2*g-(stage===3?b*z*z/2:0));
  }
  return gaussian(1-g*b,b,-z*z/2,-g*z*z/2+2*g*z-2*b*g*g,-2*g);
}

function chart(fn,lo,hi,axis,guide,t,baseline){
  const samples=seq(601,i=>fn(lo+(hi-lo)*i/600));
  const scale=94/Math.max(1,...samples.flat().map(Math.abs));
  const x=z=>36+400*(z-lo)/(hi-lo);
  const y=v=>119-scale*v;
  const curve=(values,hue,width)=>path(values.map((z,i)=>[+(36+400*i/600).toFixed(2),+y(z).toFixed(2)]),hue,width);
  const ticks=seq(5,i=>lo+(hi-lo)*i/4).map(z=>line(x(z),14,x(z),220)+label(x(z),238,f(z,Number.isInteger(z)?0:1),muted,14)).join('');
  const scaleMarks=[-1,0,1].map(v=>line(36,y(v),436,y(v),v?grid:muted)+label(28,y(v)+5,v,muted,13,'end')).join('');
  const traces=[lilac,gold,mint].map((c,j)=>curve(samples.map(p=>p[j]),c,j===2?3:1.7)).join('');
  const guideLine=line(x(guide),12,x(guide),219,muted,1.4,true);
  const overlay=baseline?curve(seq(601,i=>baseline(lo+(hi-lo)*i/600)),muted,1.4):'';
  return plot(svg(460,248,t('파동함수와 확률 밀도','Wavefunction and probability density'),ticks+scaleMarks+label(451,124,axis,mint,15)+guideLine+overlay+traces))+
    legend(['Re ψ',lilac],['Im ψ',gold],['|ψ|²',mint],...(baseline?[[t('초기 밀도','Initial density'),muted]]:[]));
}
const fmt=x=>f(x,2);
const wavepacket=t=>({
  title:'Gaussian Wavepacket',initial:{mu:0,sigma:.8,q:2,chi:.5},
  controls:[['mu',t('중심 μ','Center μ'),-3,3,.1,fmt],['sigma',t('폭 σ','Width σ'),.3,1.6,.05,fmt],
    ['q',t('운동량 q','Momentum q'),-5,5,.1,fmt],['chi',t('이차 위상 χ','Chirp χ'),-2,2,.05,fmt]],
  change(s,op){if(op==='flat'){s.q=0;s.chi=0;}else{s.q=3;s.chi=1;}},
  render({mu,sigma,q,chi}){
    const spread=sqrt(1/(4*sigma**2)+4*chi**2*sigma**2);
    return {
      view:chart(z=>wave(z,mu,sigma,q,chi),-8,8,'x',mu,t)+
        stats(['Δx',fmt(sigma)],['Δp',f(spread),gold],['Δx Δp',f(sigma*spread),lilac]),
      actions:row(btn('flat',t('위상 제거','Remove phase')),btn('chirp','q = 3, χ = 1')),
      note:t('점선은 평균 위치입니다. 위상만 바꾸면 실수부와 허수부는 달라지지만 민트색 위치 확률 밀도는 그대로입니다.','The dashed line marks the mean position. A phase change alters the real and imaginary parts while leaving the mint position density intact.')
    };
  }
});
const presets=[[.5,2],[1,1],[2,.5]];
const evolution=t=>({
  title:'CV-QAOA',initial:{g:1,b:1,stage:4},
  controls:[['g',t('비용 γ','Cost γ'),0,2,.05,fmt],['b',t('진화 β','Evolution β'),0,2,.05,fmt]],
  change(s,op,i){
    if(op==='stage')s.stage=i;
    if(op==='preset'){[s.g,s.b]=presets[i];s.stage=4;}
  },
  render({g,b,stage}){
    const momentum=stage===2||stage===3;
    const {mean,variance,cost}=moments(g,b);
    const notes=[
      t('초기 위치 분포는 평균 0, 분산 0.5입니다.','The initial position has mean 0 and variance 0.5.'),
      t('비용 위상을 적용했습니다. 위치 확률 밀도는 초기 분포와 같습니다.','The cost phase leaves the initial position density unchanged.'),
      t('푸리에 변환 후 가로축은 운동량 p입니다. 평균 운동량이 2γ로 이동했습니다.','After the Fourier transform the horizontal axis is momentum p. Its mean has shifted to 2γ.'),
      t('운동에너지에 따른 위상이 바뀌었습니다. 운동량 확률 밀도는 직전 단계와 같습니다.','The kinetic phase changes the wavefunction without changing its momentum density.'),
      t('다시 위치 x로 돌아왔습니다. 점선은 목표 위치 2입니다. 아래 세 조합의 중심과 폭을 비교하세요.','Back in position x, the dashed line marks the target at 2. Compare centers and widths for the three presets.')
    ];
    return {
      view:chart(z=>evolve(z,g,b,stage),momentum?-5:-6,momentum?13:10,momentum?'p':'x',momentum?2*g:2,t,
        stage===4?x=>wave(x,0,Math.SQRT1_2,0,0)[2]:null)+
        (momentum?stats(['⟨p⟩',f(2*g)],['Var(p)',f((1+g*g)/2),gold]):
          stats(['⟨x⟩',f(stage===4?mean:0)],['Var(x)',f(stage===4?variance:.5),gold],['E[C]',f(stage===4?cost:2.25,4),lilac])),
      actions:options('stage',[[0,t('초기','Initial')],[1,t('비용 위상','Cost')],[2,'ℱ'],[3,t('운동에너지','Kinetic')],[4,'ℱ⁻¹']],stage)+
        row(...presets.map(([u,v],i)=>btn('preset:'+i,'('+u+', '+v+')',u===g&&v===b))),
      note:notes[stage]
    };
  }
});
export const mountQubitFigures=lessons({wavepacket,evolution});
