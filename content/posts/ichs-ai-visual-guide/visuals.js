import {readText} from '../../read-text.js';
import {mountBasics} from './basics.js?v=20261228-bilingual';
const trace=JSON.parse(await readText(new URL('./trace.json?v=20261220-ichs-inline',import.meta.url)));
export function mountWasteGuide(root,lang,saved={}){
  const controller=new AbortController(),signal=controller.signal;
  const ko = lang === 'ko';
  const tr = (korean, english) => ko ? korean : english;
  const photoNames = {metal: 'Can', plastic: 'Plastic bottle', paper: 'Paper'};
  const D = ko ? trace : {
    ...trace,
    labels: trace.classes.map(name => name[0].toUpperCase() + name.slice(1)),
    samples: trace.samples.map(sample => ({...sample, name: photoNames[sample.id]}))
  };
  const basics=mountBasics(root,saved.basics,signal,lang);
  let exPhotoName=D.samples[0].name;
  const listenWindow=(type,fn,options={})=>window.addEventListener(type,fn,{...options,signal});
  const listenDocument=(type,fn,options={})=>document.addEventListener(type,fn,{...options,signal});

const $=id=>root.querySelector('#'+id);
const C={ink:'#f5f5f5',muted:'#b8b8b8',green:'#67e4c6',light:'#193a32',blue:'#b7a6ff',bl:'#2b263c',orange:'#fac970',ol:'#392e20',line:'#393939',paper:'#222',purple:'#b7a6ff'};
const fmt=(x,n=2)=>Number(x).toFixed(n), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const el=(tag,attrs={},body='')=>`<${tag} ${Object.entries(attrs).map(([k,v])=>`${k}="${v}"`).join(' ')}>${body}</${tag}>`;
const R=(x,y,w,h,fill=C.paper,stroke='none',rx=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;
const T=(x,y,text,size=13,anchor='start',color=C.ink,weight=400)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" style="font-size:${size}px;fill:${color};font-weight:${weight}">${text}</text>`;
const L=(x1,y1,x2,y2,color=C.line,width=1)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}"/>`;
function A(x1,y1,x2,y2,color=C.muted){let ang=Math.atan2(y2-y1,x2-x1),z=6;return L(x1,y1,x2,y2,color,1.3)+`<path d="M${x2},${y2} L${x2-z*Math.cos(ang-.45)},${y2-z*Math.sin(ang-.45)} L${x2-z*Math.cos(ang+.45)},${y2-z*Math.sin(ang+.45)}Z" fill="${color}"/>`;}
function svg(w,h,s,label){return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${s}</svg>`;}
function width(id,max=700){return Math.max(260,Math.min(max,$(id).getBoundingClientRect().width||640));}
function grid(x,y,n,cell,data,hi=-1){let s='';for(let r=0;r<n;r++)for(let c=0;c<n;c++){let v=data?data[r*n+c]:((r*3+c*2)%5)/4;s+=R(x+c*cell,y+r*cell,cell-2,cell-2,`rgba(103,228,198,${.08+.72*v})`,r*n+c===hi?C.ink:'none',2);}return s;}
function drawHero(){if(!$('hero-figure'))return;let w=width('hero-figure'),small=w<550,h=small?285:175,s='';const bw=small?(w-24)/2:(w-48)/4;const blocks=[[tr('사진', 'Photo'),tr('RGB 픽셀', 'RGB pixels')],['EfficientNet-B2',tr('특징 추출기', 'Feature extractor')],[tr('1,408개 숫자', '1,408 values'),tr('특징 벡터', 'Feature vector')],[tr('로지스틱 회귀', 'Logistic regression'),tr('여섯 종류로 분류', 'Six classes')]];blocks.forEach((v,i)=>{let x=small?(i%2)*(bw+24):i*(bw+16),y=small?Math.floor(i/2)*145:0;s+=R(x,y,bw,128,i===1?C.green:'#fff',i===1?'none':C.line,10);let col=i===1?'#fff':C.ink,cx=x+bw/2;
if(i===0){s+=`<g transform="translate(${cx-14},${y+17})"><rect x="7" y="0" width="14" height="9" rx="2" fill="${C.green}"/><path d="M7 9 L7 16 Q0 20 0 29 L0 58 Q0 64 7 64 L21 64 Q28 64 28 58 L28 29 Q28 20 21 16 L21 9Z" fill="${C.light}" stroke="${C.green}"/><path d="M1 34 H27 M1 48 H27" stroke="${C.green}"/><path d="M7 24 V30" stroke="white" stroke-width="3"/></g>`;}
if(i===1){for(let j=0;j<4;j++)s+=R(cx-38+j*19,y+31-j*2,13,35+j*4,['#8cc5aa','#a6d7bd','#c4e7d3','#e4f0e9'][j]);}
if(i===2){for(let j=0;j<12;j++)s+=R(cx-43+j*7.5,y+70-((j*7)%35+14),4,(j*7)%35+14,C.green,'none',1);}
if(i===3){for(let j=0;j<6;j++)s+=R(cx-40,y+20+j*8,[43,57,32,65,80,24][j],4,j===4?C.green:C.line,'none',2);}
s+=T(cx,y+101,v[0],small?12:13,'middle',col,650)+T(cx,y+119,v[1],10,'middle',i===1?'#d4eade':C.muted);
if(!small&&i<3)s+=A(x+bw+3,y+61,x+bw+13,y+61);});if(small){s+=A(bw+4,63,bw+20,63)+L(w-bw/2,130,w-bw/2,137,C.muted)+L(w-bw/2,137,bw/2,137,C.muted)+A(bw/2,137,bw/2,144)+A(bw+4,208,bw+20,208);} $('hero-figure').innerHTML=svg(w,h,s,tr('사진, EfficientNet-B2, 1,408차원 특징, 로지스틱 회귀로 연결되는 구조', 'A photo passes through EfficientNet-B2, a 1,408-dimensional feature vector and logistic regression'));}
// 01 — RGB samples from the same TrashNet plastic photograph used in the introduction.
const pixelColors=[[237,228,215],[236,230,218],[237,230,218],[235,230,219],[234,230,219],[234,229,221],[233,229,220],[233,227,219],[231,225,217],[230,223,214],[226,221,211],[223,218,208],[222,215,204],[219,211,200],[216,208,196],[211,203,190],[237,229,216],[235,230,218],[236,230,219],[234,230,219],[234,230,219],[234,229,222],[233,228,221],[231,226,219],[229,225,215],[227,223,212],[224,220,209],[221,217,205],[219,214,202],[217,209,198],[214,206,194],[210,202,189],[237,229,217],[237,229,219],[237,229,219],[234,230,219],[233,229,220],[231,226,220],[228,223,217],[227,222,216],[226,221,214],[224,219,210],[221,217,206],[219,214,203],[215,211,200],[213,206,195],[211,203,192],[208,199,186],[234,230,218],[235,230,219],[237,229,219],[234,230,219],[212,207,201],[164,159,157],[166,163,162],[186,182,181],[204,199,194],[212,207,202],[212,208,201],[213,208,198],[213,205,195],[210,202,191],[208,200,188],[206,196,184],[235,230,219],[235,231,220],[236,230,220],[183,177,173],[78,76,78],[55,54,57],[97,97,99],[89,88,91],[90,88,94],[115,113,117],[143,140,141],[167,164,161],[187,182,174],[202,194,183],[204,196,185],[202,193,181],[235,229,218],[235,230,220],[234,230,221],[233,229,218],[85,83,84],[54,53,57],[75,73,78],[57,57,57],[76,76,77],[73,73,74],[100,100,107],[100,99,106],[108,107,112],[157,154,147],[197,189,178],[199,191,178],[233,229,218],[234,230,219],[234,229,220],[232,226,217],[217,209,200],[123,119,121],[77,75,82],[52,50,56],[52,50,55],[58,57,59],[90,92,96],[105,106,110],[90,89,95],[161,156,150],[194,185,175],[196,189,177],[232,228,217],[233,229,218],[233,229,218],[232,227,220],[229,223,213],[220,211,202],[191,183,176],[138,132,130],[93,89,94],[68,66,74],[89,84,92],[103,101,106],[92,91,95],[175,170,164],[192,184,174],[196,188,176],[231,227,215],[232,228,217],[232,228,217],[232,228,217],[231,225,219],[227,220,214],[218,211,201],[209,200,191],[200,191,182],[181,174,167],[148,141,140],[123,119,122],[134,129,126],[188,179,170],[194,186,176],[197,189,178],[229,225,213],[230,226,215],[231,227,216],[231,226,216],[230,225,219],[227,223,215],[224,220,209],[220,212,203],[213,206,197],[207,198,189],[199,190,181],[195,186,177],[194,185,176],[197,189,178],[198,190,179],[198,190,177],[230,222,211],[229,223,213],[229,225,214],[229,225,214],[228,223,216],[227,223,212],[225,221,210],[223,216,206],[220,211,202],[215,206,197],[209,200,191],[205,196,187],[202,194,183],[201,193,182],[200,192,181],[199,189,177],[225,218,207],[226,221,209],[226,222,210],[226,222,211],[226,222,211],[225,221,210],[225,219,209],[224,215,206],[221,212,203],[217,208,199],[213,205,194],[209,201,190],[206,198,187],[204,196,184],[201,192,180],[198,189,173]];
let {px=7, py=6} = saved;
function drawPixels(){let can=$('pixel-canvas'),ctx=can.getContext('2d'),sz=24;ctx.clearRect(0,0,384,288);pixelColors.forEach((rgb,i)=>{ctx.fillStyle=`rgb(${rgb})`;ctx.fillRect((i%16)*sz,Math.floor(i/16)*sz,sz,sz);});ctx.strokeStyle='white';ctx.lineWidth=5;ctx.strokeRect(px*sz+2,py*sz+2,sz-4,sz-4);ctx.strokeStyle=C.ink;ctx.lineWidth=2;ctx.strokeRect(px*sz+2,py*sz+2,sz-4,sz-4);let c=pixelColors[py*16+px];$('pixel-swatch').style.background=`rgb(${c})`;$('pixel-coordinate').textContent=`x ${px}, y ${py}`;$('rgb-bars').innerHTML=c.map((v,i)=>`<div class="rgb-row"><b>${['R','G','B'][i]}</b><div class="bar-track"><div class="bar-fill" style="width:${100*v/255}%;background:${['#b7493d','#367953','#3c70a3'][i]}"></div></div><span>${v}</span></div>`).join('');can.setAttribute('aria-label',(ko ? `${exPhotoName} 사진을 16×12칸으로 줄인 그림. 선택 좌표 x ${px}, y ${py}. RGB ${c.join(', ')}. 방향키로 이동.` : `${exPhotoName} on a 16 × 12 grid. Selected pixel x ${px}, y ${py}. RGB ${c.join(', ')}. Use the arrow keys to move.`));}
$('pixel-canvas').addEventListener('click',e=>{let r=e.currentTarget.getBoundingClientRect();px=clamp(Math.floor((e.clientX-r.left)/r.width*16),0,15);py=clamp(Math.floor((e.clientY-r.top)/r.height*12),0,11);drawPixels();});
$('pixel-canvas').addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();px=clamp(px+(e.key==='ArrowRight')-(e.key==='ArrowLeft'),0,15);py=clamp(py+(e.key==='ArrowDown')-(e.key==='ArrowUp'),0,11);drawPixels();});
const sig=x=>1/(1+Math.exp(-x));
// 03 — Activation functions, drawn from equations.
let {activation='relu'} = saved;
function drawActivation(){let w=width('activation-svg'),h=260,l=43,r=w-20,t=20,b=217;const X=x=>l+(x+4)/8*(r-l),Y=y=>b-(y+1)/5*(b-t);let s='';[-4,-2,0,2,4].forEach(v=>{s+=L(X(v),t,X(v),b)+T(X(v),b+20,String(v),11,'middle',C.muted);});[-1,0,1,2,3,4].forEach(v=>{s+=L(l,Y(v),r,Y(v))+T(l-10,Y(v)+4,String(v),11,'end',C.muted);});s+=L(l,Y(0),r,Y(0),C.muted)+L(X(0),t,X(0),b,C.muted);let d='';for(let i=0;i<=160;i++){let x=-4+i/20,y=activation==='linear'?x:activation==='relu'?Math.max(0,x):x*sig(x);if(y>=-1&&y<=4)d+=(d?' L':'M')+X(x)+','+Y(y);}s+=`<path d="${d}" fill="none" stroke="${C.green}" stroke-width="3"/>`+T(r,b+39,tr('원래 입력', 'Input'),11,'end')+T(l,12,tr('출력', 'Output'),11);$('activation-svg').setAttribute('viewBox',`0 0 ${w} ${h}`);$('activation-svg').innerHTML=s;$('activation-caption').textContent={linear:tr('y = x. 입력을 그대로 통과시키는 직선이다. 세로축 표시 범위 아래의 음수 구간은 생략했다.', 'y = x. This line passes the input through unchanged. The graph cuts off negative values below the vertical range.'),relu:tr('y = max(0, x). 음수는 0, 양수는 그대로 통과한다.', 'y = max(0, x). Negative inputs become zero. Positive inputs pass through unchanged.'),silu:tr('y = x × sigmoid(x). 입력을 부드럽게 바꾼다. EfficientNet에서 사용하는 함수다.', 'y = x × sigmoid(x). This smooth activation function is the one EfficientNet uses.')}[activation];}
$('activation-buttons').addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;activation=b.dataset.activation;root.querySelectorAll('[data-activation]').forEach(x=>x.setAttribute('aria-pressed',x===b));drawActivation();});
// 04 — Discrete 5x5 example, no padding, stride 1.
const convInput=[0,0,1,1,1,0,0,1,1,1,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0];
const kernels={vertical:[-1,0,1,-1,0,1,-1,0,1],horizontal:[-1,-1,-1,0,0,0,1,1,1],average:Array(9).fill(1/9)};let {kernel='vertical', pos=0} = saved;
function convValues(){return Array.from({length:9},(_,i)=>{let r=Math.floor(i/3),c=i%3;return kernels[kernel].reduce((sum,v,j)=>sum+v*convInput[(r+Math.floor(j/3))*5+c+j%3],0);});}
function drawConv(){let r=Math.floor(pos/3),c=pos%3,k=kernels[kernel],out=convValues();$('conv-input').style.gridTemplateColumns='repeat(5,1fr)';$('conv-kernel').style.gridTemplateColumns='repeat(3,1fr)';$('conv-output').style.gridTemplateColumns='repeat(3,1fr)';$('conv-input').innerHTML=convInput.map((v,i)=>{let rr=Math.floor(i/5),cc=i%5,hit=rr>=r&&rr<r+3&&cc>=c&&cc<c+3;return `<span class="cell ${hit?'patch':''}" style="background:${v?C.green:C.paper};color:${v?'#071913':C.ink}">${v}</span>`;}).join('');$('conv-kernel').innerHTML=k.map(v=>`<span class="cell" style="background:${v<0?C.ol:v>0?C.light:C.paper}">${kernel==='average'?'⅑':v}</span>`).join('');$('conv-output').innerHTML=out.map((v,i)=>`<button type="button" class="cell ${i===pos?'selected':''}" data-pos="${i}" aria-pressed="${i===pos}" aria-label="${(ko ? `출력 ${Math.floor(i/3)+1}행 ${i%3+1}열, 값 ${fmt(v)}` : `Output row ${Math.floor(i/3)+1}, column ${i%3+1}, value ${fmt(v)}`)}">${Number.isInteger(v)?v:fmt(v,2)}</button>`).join('');let terms=k.map((v,j)=>`${convInput[(r+Math.floor(j/3))*5+c+j%3]}×(${kernel==='average'?'1/9':v})`);let patch=k.map((v,j)=>convInput[(r+Math.floor(j/3))*5+c+j%3]);if(kernel==='vertical'){let left=patch[0]+patch[3]+patch[6],right=patch[2]+patch[5]+patch[8];$('conv-math').textContent=(ko ? `왼쪽 세 칸의 합 ${left}, 오른쪽 세 칸의 합 ${right} → ${right} − ${left} = ${out[pos]}` : `Left column sum ${left}, right column sum ${right} → ${right} − ${left} = ${out[pos]}`);}else if(kernel==='horizontal'){let top=patch[0]+patch[1]+patch[2],bottom=patch[6]+patch[7]+patch[8];$('conv-math').textContent=(ko ? `위쪽 세 칸의 합 ${top}, 아래쪽 세 칸의 합 ${bottom} → ${bottom} − ${top} = ${out[pos]}` : `Top row sum ${top}, bottom row sum ${bottom} → ${bottom} − ${top} = ${out[pos]}`);}else{$('conv-math').textContent=(ko ? `아홉 칸의 합 ${patch.reduce((a,b)=>a+b)} ÷ 9 = ${fmt(out[pos],3)}` : `Sum of nine cells ${patch.reduce((a,b)=>a+b)} ÷ 9 = ${fmt(out[pos],3)}`);}$('conv-position').textContent=(ko ? `필터 위치 ${pos+1} / 9 · 출력 ${r+1}행 ${c+1}열` : `Position ${pos+1} / 9 · Output row ${r+1}, column ${c+1}`);}
$('conv-next').onclick=()=>{pos=(pos+1)%9;drawConv();};$('conv-prev').onclick=()=>{pos=(pos+8)%9;drawConv();};$('conv-output').onclick=e=>{let b=e.target.closest('button');if(b){pos=+b.dataset.pos;drawConv();}};
$('kernel-buttons').onclick=e=>{let b=e.target.closest('button');if(!b)return;kernel=b.dataset.kernel;root.querySelectorAll('[data-kernel]').forEach(x=>x.setAttribute('aria-pressed',x===b));drawConv();};
function drawReceptive(){let w=width('receptive-figure'),small=w<450,h=small?330:170,s='';let sets=small?[[15,20,5],[w-105,45,3],[w/2-14,240,1]]:[[10,23,5],[w*.47-39,49,3],[w-60,75,1]];sets.forEach(([x,y,n],j)=>{let z=small?22:24;for(let a=0;a<n;a++)for(let b=0;b<n;b++)s+=R(x+b*z,y+a*z,z-2,z-2,j===2?C.green:j===1?C.bl:C.light,'none',2);s+=T(x+n*z/2,y+n*z+22,[tr('원본의 5 × 5', 'Input 5 × 5'),tr('중간의 3 × 3', '3 × 3 map'),tr('마지막 한 칸', '1 cell')][j],12,'middle');});if(small)s+=A(140,75,w-115,75)+A(w-72,147,w/2+10,225)+T(w/2,310,tr('마지막 한 칸 ← 원본의 25개 위치', 'One output cell ← 25 input positions'),12,'middle');else s+=A(144,85,w*.47-53,85)+A(w*.47+46,85,w-72,85);$('receptive-figure').innerHTML=svg(w,h,s,tr('3×3 합성곱 두 층의 이론적 수용 영역 5×5', 'Two 3 × 3 convolutions give a theoretical receptive field of 5 × 5'));}
// 06 — Cost comparison, excludes expansion and SE.
function drawDepth(){let w=width('depthwise-figure'),h=215,s='',start=18,step=(w-45)/3;for(let j=0;j<3;j++){let x=start+j*step;s+=T(x+step*.36,19,[tr('특징 지도들', 'Maps'),tr('지도마다 주변 보기', 'Filter each'),tr('여러 지도 섞기', 'Mix maps')][j],w<400?11:13,'middle');for(let c=0;c<3;c++){let color=[C.light,C.bl,C.ol][c];s+=R(x+c*10,42+c*12,step*.53,65,color,C.line,3);if(j===1)s+=R(x+c*10+10,53+c*12,21,21,'none',[C.green,C.blue,C.orange][c],1);if(j===2)s+=L(x+c*10+step*.53/2,75+c*12,x+step*.3,150,C.muted);}if(j<2)s+=A(x+step*.66+8,84,x+step-8,84);if(j===2)s+=R(x+step*.3-13,150,26,22,C.green);}s+=T(w/2,200,tr('주변을 보는 일과 지도를 섞는 일을 나눈다', 'Scan each map, then mix channels'),12,'middle',C.muted);$('depthwise-figure').innerHTML=svg(w,h,s,tr('채널별 합성곱과 1×1 채널 결합', 'Depthwise convolution followed by 1 × 1 channel mixing'));let c=+$('channel-count').value,a=9*c*c,b=9*c+c*c;$('channel-value').textContent=c;$('conv-cost').innerHTML=[[tr('일반 합성곱', 'Standard'),a,C.blue],[tr('깊이별 + 1 × 1', 'Depthwise + 1 × 1'),b,C.green]].map(([n,v,col])=>`<div class="compare-row"><span>${n}</span><div class="bar-track"><div class="bar-fill" style="width:${v/a*100}%;background:${col}"></div></div><strong>${v.toLocaleString()}</strong></div>`).join('')+`<p class="caption">${(ko ? `이 구성의 가중치 수: ${fmt(a/b,2)}배 차이. 같은 크기의 지도에 계산할 때, 곱하고 더하는 횟수도 같은 비율로 줄어든다.` : `The standard filter uses ${fmt(a/b,2)} times as many weights. For maps of the same size, the number of multiply-add operations falls by the same factor.`)}</p>`;}
$('channel-count').oninput=drawDepth;
// 08 — Compound-scaling schematic.
function drawScaling(){let w=width('scaling-figure'),small=w<480,s='',h=small?375:190;const names=[tr('기준', 'Baseline'),tr('더 깊게', 'Deeper'),tr('더 넓게', 'Wider'),tr('더 큰 입력', 'Larger input')];for(let i=0;i<4;i++){let cw=small?w/2:w/4,x=(i%(small?2:4))*cw,y=small?Math.floor(i/2)*185:0,cx=x+cw/2,n=i===1?5:3,bw=i===2?cw*.7:cw*.46;for(let k=0;k<n;k++)s+=R(cx-bw/2,y+88-k*14,bw,9,i===0?C.line:C.green,'none',2);let gridSize=i===3?6:4,cell=i===3?8:7;s+=grid(cx-gridSize*cell/2,y+112,gridSize,cell);s+=T(cx,y+173,names[i],12,'middle',C.ink,600);} $('scaling-figure').innerHTML=svg(w,h,s,tr('기준 구조와 깊이·너비·해상도를 각각 늘린 구조', 'A baseline model alongside deeper, wider and higher-resolution versions'));}
// 09 — Standard EfficientNet-B2 stages, 224 input.
const stages=[
[tr('사진', 'Photo'),tr('색 정보 3장', '3 color channels'),224,224,3,0,tr('사진 한 장이다. RGB 세 채널이며, 배치 축은 생략했다.', 'One photo, with three RGB channels. We’ve left out the batch dimension.')],
[tr('첫 필터', 'First filter'),tr('3 × 3 · 두 칸씩 이동', '3 × 3 · stride 2'),112,112,32,1,tr('RGB 숫자들을 계산해 특징 지도 32장을 만든다. 각 지도의 가로세로는 사진의 절반이다.', 'The filter combines RGB values into 32 maps. Each is half the height and width of the photo.')],
[tr('계산 묶음 1', 'Stage 1'),tr('MBConv1 2회 · 3 × 3', '2 × MBConv1 · 3 × 3'),112,112,16,2,tr('확장 배율 1인 블록 2개. 별도 채널 확장 없이 깊이별 합성곱과 SE, 투영을 사용한다.', 'Two blocks with an expansion factor of 1. They use depthwise convolution, SE and projection with no separate expansion step.')],
[tr('계산 묶음 2', 'Stage 2'),tr('MBConv6 3회 · 3 × 3', '3 × MBConv6 · 3 × 3'),56,56,24,3,tr('블록 3개. 첫 블록의 스트라이드는 2, 나머지는 1이다. 출력 채널은 24개다.', 'Three blocks. The first uses stride 2 and the others use stride 1. The output has 24 channels.')],
[tr('계산 묶음 3', 'Stage 3'),tr('MBConv6 3회 · 5 × 5', '3 × MBConv6 · 5 × 5'),28,28,48,3,tr('5 × 5 공간 필터를 쓰는 블록 3개. 첫 블록이 공간 크기를 줄인다. 출력 채널 48개.', 'Three blocks use 5 × 5 spatial filters. The first reduces the map size. The output has 48 channels.')],
[tr('계산 묶음 4', 'Stage 4'),tr('MBConv6 4회 · 3 × 3', '4 × MBConv6 · 3 × 3'),14,14,88,4,tr('블록 4개. 첫 블록은 스트라이드 2로 공간을 줄이고 88채널로 바꾼다.', 'Four blocks. The first uses stride 2 to shrink the maps and brings the channel count to 88.')],
[tr('계산 묶음 5', 'Stage 5'),tr('MBConv6 4회 · 5 × 5', '4 × MBConv6 · 5 × 5'),14,14,120,4,tr('공간 크기 14 × 14는 유지하면서 120채널로 바뀐다. 블록 4개.', 'Four blocks keep the 14 × 14 map size and increase the channel count to 120.')],
[tr('계산 묶음 6', 'Stage 6'),tr('MBConv6 5회 · 5 × 5', '5 × MBConv6 · 5 × 5'),7,7,208,5,tr('첫 블록에서 공간 크기를 7 × 7로 줄인다. 208채널, 블록 5개.', 'The first block reduces the maps to 7 × 7. Five blocks, with 208 output channels.')],
[tr('계산 묶음 7', 'Stage 7'),tr('MBConv6 2회 · 3 × 3', '2 × MBConv6 · 3 × 3'),7,7,352,2,tr('공간 크기를 유지하며 352채널로 바꾼다. 블록 2개.', 'Two blocks keep the same map size and increase the channel count to 352.')],
[tr('마지막 결합', 'Final mix'),tr('1 × 1로 지도 섞기', '1 × 1 convolution'),7,7,1408,1,tr('1 × 1 합성곱으로 352채널을 1,408채널로 바꾼다. 공간 크기는 유지한다.', 'A 1 × 1 convolution takes us from 352 channels to 1,408. The map size stays the same.')],
[tr('평균 풀링', 'Average pooling'),tr('채널별 평균', 'Mean per channel'),1,1,1408,0,tr('각 채널의 49개 값을 평균 낸다. 펼치면 길이 1,408의 특징 벡터가 된다.', 'Average the 49 values in each channel. Flatten the result into a vector of 1,408 features.')]];let {stageIndex=4} = saved;
function drawArchitecture(){let a=stages[stageIndex];$('architecture-list').innerHTML=stages.map((d,i)=>`<button type="button" class="arch-row" data-stage="${i}" aria-pressed="${i===stageIndex}"><span>${String(i).padStart(2,'0')}</span><span><b>${d[0]}</b><br><small>${d[1]}</small></span><span class="dims">${d[2]}×${d[3]}×${d[4]}</span></button>`).join('');let s='',n=stageIndex===0?3:stageIndex===10?8:5,sz=stageIndex===10?17:65+Math.log2(a[2]+1)*9;for(let i=n-1;i>=0;i--)s+=R(45+i*12,35+i*9,sz,sz,stageIndex===0?[C.light,C.bl,C.ol][i]:i===0?C.light:'#182722',C.green,3);s+=T(150,215,`${a[2]} × ${a[3]} × ${a[4]}`,20,'middle',C.green,650);$('tensor-svg').innerHTML=s;$('architecture-detail').innerHTML=`<h4>${a[0]} · ${a[1]}</h4><p>${a[6]}</p><p class="caption">${(ko ? `계산값 ${ (a[2]*a[3]*a[4]).toLocaleString()}개${a[5]>1?' · 블록 '+a[5]+'회 반복':''}` : `${ (a[2]*a[3]*a[4]).toLocaleString()} values${a[5]>1?' · '+a[5]+' blocks':''}`)}</p>`;}
$('architecture-list').onclick=e=>{let b=e.target.closest('button');if(b){stageIndex=+b.dataset.stage;drawArchitecture();}};
// 10 — Spatial permutation keeps the global average unchanged.
let {poolShift=0} = saved;const poolBase=[0,0,0,0,0,4,8,0,0,8,4,0,0,0,0,0];
function drawPool(){let data=Array(16).fill(0);for(let y=0;y<4;y++)for(let x=0;x<4;x++)data[y*4+(x+poolShift)%4]=poolBase[y*4+x];$('pool-grid').style.gridTemplateColumns='repeat(4,1fr)';$('pool-grid').innerHTML=data.map(v=>`<span class="cell" style="background:rgba(103,228,198,${.07+v/12});color:${v>=8?'#071913':C.ink}">${v}</span>`).join('');$('pool-mean').textContent=fmt(data.reduce((a,b)=>a+b)/16,2);}
$('pool-change').onclick=()=>{poolShift=(poolShift+1)%4;drawPool();};
// 11 — Two-dimensional illustrative feature space.
const pts=[[-2.7,-1.6,0],[-2,-.8,0],[-1.5,-2.4,0],[-.8,-1.4,0],[.2,-.5,0],[-1.8,.3,0],[-.6,.4,0],[.7,.4,1],[1.2,1.8,1],[2.5,.8,1],[1.8,2.5,1],[.3,2.3,1],[-.4,1.6,1],[2.7,2.2,1],[.2,-1,1]];
function drawBoundary(){let w=width('boundary-svg'),h=335,l=43,r=w-18,t=20,b=285;let bias=+$('boundary-b').value;const X=x=>l+(x+3.5)/7*(r-l),Y=y=>b-(y+3.5)/7*(b-t);let s='',step=14;for(let xx=l;xx<r;xx+=step)for(let yy=t;yy<b;yy+=step){let x=(xx-l)/(r-l)*7-3.5,y=3.5-(yy-t)/(b-t)*7,p=sig(x+y+bias);s+=R(xx,yy,Math.min(step,r-xx),Math.min(step,b-yy),p>=.5?C.light:C.bl,'none',0);}for(let v of [-3,0,3])s+=L(X(v),t,X(v),b,'#3e4544')+L(l,Y(v),r,Y(v),'#3e4544')+T(X(v),b+18,String(v),11,'middle')+T(l-9,Y(v)+4,String(v),11,'end');let ends=[];for(let x of [-3.5,3.5]){let y=-x-bias;if(y>=-3.5&&y<=3.5)ends.push([X(x),Y(y)]);}for(let y of [-3.5,3.5]){let x=-y-bias;if(x>=-3.5&&x<=3.5)ends.push([X(x),Y(y)]);}if(ends.length>=2)s+=L(...ends[0],...ends[1],C.ink,2);let errors=0;pts.forEach(([x,y,c])=>{let wrong=((x+y+bias)>=0?1:0)!==c;errors+=wrong?1:0;let px=X(x),py=Y(y);s+=c===0?`<circle cx="${px}" cy="${py}" r="6" fill="${C.blue}" stroke="${wrong?C.ink:'#fff'}" stroke-width="${wrong?2.5:1}"/>`:`<path d="M${px},${py-7} L${px-6},${py+5} L${px+6},${py+5}Z" fill="${C.green}" stroke="${wrong?C.ink:'#fff'}" stroke-width="${wrong?2.5:1}"/>`;});s+=T(r,b+38,tr('첫째 특징', 'Feature 1'),11,'end')+T(l,12,tr('둘째 특징', 'Feature 2'),11)+T(l+5,t+19,'○ A / △ B',11)+T(r-4,t+19,(ko ? `틀린 점 ${errors}개` : `Errors ${errors}`),11,'end');$('boundary-svg').setAttribute('viewBox',`0 0 ${w} ${h}`);$('boundary-svg').innerHTML=s;$('boundary-value').textContent=fmt(bias,1);}
$('boundary-b').oninput=drawBoundary;
// 12 — Six-class softmax. No model inference is simulated.
const names=D.labels;
function getSoftmax(){let scores=[.1,.2,0,.3,+$('plastic-score').value,-.4],m=Math.max(...scores),ex=scores.map(v=>Math.exp(v-m)),sum=ex.reduce((a,b)=>a+b);return{scores,probs:ex.map(v=>v/sum)};}
function drawSoftmax(){let {scores,probs}=getSoftmax(),winner=probs.indexOf(Math.max(...probs));$('softmax-bars').innerHTML=probs.map((v,i)=>`<div class="soft-row"><span>${names[i]}</span><small>${fmt(scores[i],1)}</small><div class="bar-track"><div class="bar-fill" style="width:${100*v}%;background:${i===winner?C.green:'#687b76'}"></div></div><b>${fmt(100*v,1)}%</b></div>`).join('');$('softmax-value').textContent=fmt(scores[4],1);$('softmax-status').textContent=(ko ? `가장 높은 확률: ${names[winner]}　·　확률의 합: ${fmt(100*probs.reduce((a,b)=>a+b),1)}% (표시값의 반올림 오차 제외)` : `Highest probability — ${names[winner]} · Total ${fmt(100*probs.reduce((a,b)=>a+b),1)}% before rounding`);}
$('plastic-score').oninput=drawSoftmax;
// 14 — Clearly labelled hypothetical confusion matrix.
const cm=[[8,2,0],[1,7,2],[0,1,9]],cmNames=[names[3],names[4],names[2]];
function drawCM(){ $('confusion-body').innerHTML=cm.map((row,r)=>`<tr><th scope="row">${cmNames[r]}</th>${row.map((v,c)=>`<td><button type="button" data-r="${r}" data-c="${c}" aria-pressed="false" style="background:${r===c?'rgba(103,228,198,'+(.09+v*.055)+')':v?C.ol:C.paper}" aria-label="${(ko ? `실제 ${cmNames[r]}, 예측 ${cmNames[c]}, ${v}장` : `Actual ${cmNames[r]}, predicted ${cmNames[c]}, count ${v}`)}">${v}</button></td>`).join('')}</tr>`).join('');}
$('confusion-body').onclick=e=>{let bt=e.target.closest('button');if(!bt)return;root.querySelectorAll('[data-r]').forEach(x=>x.setAttribute('aria-pressed',x===bt));let r=+bt.dataset.r,c=+bt.dataset.c;$('confusion-detail').textContent=(ko ? `실제 ${cmNames[r]} 사진 중 ${cmNames[c]}로 ${r===c?'올바르게':'잘못'} 분류한 사진이 ${cm[r][c]}장이다.` : `${cm[r][c]} ${cm[r][c] === 1 ? 'photo' : 'photos'} of ${cmNames[r].toLowerCase()} classified as ${cmNames[c].toLowerCase()} (${r === c ? 'correct' : 'incorrect'}).`);};
function drawResponsive(){drawHero();drawActivation();drawReceptive();drawDepth();drawScaling();drawBoundary();}
for (const item of root.querySelectorAll('[data-activation]')) item.setAttribute('aria-pressed', item.dataset.activation === activation);
for (const item of root.querySelectorAll('[data-kernel]')) item.setAttribute('aria-pressed', item.dataset.kernel === kernel);
for (const id of ['channel-count','boundary-b','plastic-score']) {
  if (saved.inputs?.[id] != null) $(id).value = saved.inputs[id];
}
drawPixels();drawConv();drawArchitecture();drawPool();drawSoftmax();drawCM();drawResponsive();
if (saved.cell?.r != null) $('confusion-body').querySelector(`[data-r="${saved.cell.r}"][data-c="${saved.cell.c}"]`)?.click();
let resizeFrame;listenWindow('resize',()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(drawResponsive);});
listenWindow('beforeprint',drawResponsive);listenWindow('afterprint',drawResponsive);

    const byId = id => root.querySelector('#'+id);
    const f = (n, d = 3) => Number(n).toFixed(d);
    const pct = p => (p > 0 && p < .0005 ? '< 0.1' : f(p * 100, 1)) + '%';
    const signed = n => (n >= 0 ? '+' : '−') + f(Math.abs(n));
    const sum = a => a.reduce((s, v) => s + v, 0);
    const softmax = xs => { const m = Math.max(...xs), es = xs.map(x => Math.exp(x - m)), z = sum(es); return es.map(x => x / z); };
    const winner = ps => ps.indexOf(Math.max(...ps));
    const color = (v, lim = 1) => {
      const t = Math.min(1, Math.abs(v) / Math.max(lim, 1e-9));
      const target = v >= 0 ? [103, 228, 198] : [183, 166, 255];
      return `rgb(${target.map(c => Math.round(15 + (c - 15) * t)).join(',')})`;
    };
    const {photo=0, stage=0, block=0, channel=0, featureStage='middle', poolIndex=0, resultClass=null} = saved;
    const state = {photo, stage, block, channel, featureStage, poolIndex, resultClass};
    const sample = () => D.samples[state.photo];
    const titles = [tr('사진을 숫자로', 'Read pixels'), tr('작은 무늬 찾기', 'Find patterns'), tr('무늬를 조합하기', 'Combine patterns'), tr('숫자로 요약하기', 'Average maps'), tr('종류 고르기', 'Pick a label')];
    let timer = null;

    function vectorHTML(xs, count = 128) {
      const limit = Math.max(...xs.slice(0, count).map(Math.abs), .01);
      return xs.slice(0, count).map((x, i) => `<i style="background:${color(x, limit)}" title="${(ko ? `${i + 1}번째 값: ${f(x)}` : `Feature ${i + 1} = ${f(x)}`)}"></i>`).join('');
    }
    function stack(key) {
      return `<div class="feature-stack">${sample().stages[key].maps.slice(0, 3).map(m => `<img src="${m.image}" alt="${(ko ? `${m.channel + 1}번 특징 지도` : `Feature map ${m.channel + 1}`)}">`).join('')}</div>`;
    }
    function mapButton(key, map, extra = '') {
      return `<button type="button" class="ex-map-button ${extra}" data-map-stage="${key}" data-map-channel="${map.channel}" aria-label="${(ko ? `${map.channel + 1}번 특징 지도 확대` : `Enlarge feature map ${map.channel + 1}`)}"><img src="${map.image}" alt="${(ko ? `${map.channel + 1}번 특징 지도` : `Feature map ${map.channel + 1}`)}"><span>${(ko ? `${map.channel + 1}번 지도 ↗` : `Map ${map.channel + 1} ↗`)}</span></button>`;
    }
    function gallery(key) { return `<div class="ex-gallery">${sample().stages[key].maps.map(m => mapButton(key, m)).join('')}</div>`; }
    function probabilityRows(ps, selected, clickable = false) {
      return ps.map((p, i) => `<${clickable ? 'button type="button"' : 'div'} class="ex-prob-row" ${clickable ? `data-result-class="${i}" aria-pressed="${i === selected}"` : `data-class="${i}"`}><span>${D.labels[i]}</span><i><b style="width:${p * 100}%;${i === selected ? 'background:#67e4c6' : ''}"></b></i><strong>${pct(p)}</strong></${clickable ? 'button' : 'div'}>`).join('');
    }

    function setupPickers() {
      root.querySelectorAll('[data-photo-picker]').forEach(picker => {
        picker.innerHTML = D.samples.map((s, i) => `<button type="button" data-photo="${i}" aria-pressed="${i === state.photo}"><img src="${s.original}" alt=""><span>${s.name}</span></button>`).join('');
        picker.addEventListener('click', e => {
          const b = e.target.closest('[data-photo]');
          if (!b) return;
          stopWalk();
          state.photo = +b.dataset.photo;
          state.resultClass = null;
          renderAll();
        });
      });
    }
    function setupNodes() {
      byId('ex-nodes').innerHTML = titles.map((title, i) => `<button type="button" class="ex-node" data-step="${i}" aria-controls="ex-inspector" aria-pressed="${i === state.stage}"><span class="ex-node-title"><small>0${i + 1}</small>${title}</span><div class="ex-node-media"></div><small></small></button>`).join('');
      byId('ex-nodes').addEventListener('click', e => {
        const b = e.target.closest('[data-step]');
        if (b) { stopWalk(); setStage(+b.dataset.step, true); }
      });
    }
    function renderNodes() {
      const s = sample(), w = winner(s.probs);
      const media = [
        `<img class="photo" src="${s.crop}" alt="${(ko ? `모델에 넣는 ${s.name} 사진` : `Model input — ${s.name}`)}">`,
        stack('stem') + `<span class="ex-node-badge">${tr('32장', '32 maps')}</span>`,
        stack('late') + `<span class="ex-node-badge">${tr('계산 묶음 23개', '23 blocks')}</span>`,
        `<div class="ex-vector">${vectorHTML(s.features)}</div>`,
        `<div class="mini-probs">${s.probs.map((p, i) => `<div class="mini-prob ${i === w ? 'winner' : ''}"><span>${D.labels[i]}</span><i><b style="width:${p * 100}%"></b></i></div>`).join('')}</div>`
      ];
      const captions = ['224 × 224 · RGB', tr('112 × 112 · 특징 지도', '112 × 112 maps'), tr('지도를 바꾸고 이어 붙이기', 'Mix and connect maps'), tr('1,408개 값 중 128개 표시', '128 of 1,408 features'), (ko ? `모델의 답: ${D.labels[w]}${w !== s.label ? ' (오분류)' : ''}` : `Prediction — ${D.labels[w]}${w !== s.label ? ' (incorrect)' : ''}`)];
      byId('ex-nodes').querySelectorAll('[data-step]').forEach((node, i) => {
        node.setAttribute('aria-pressed', i === state.stage);
        node.classList.toggle('done', i < state.stage);
        node.querySelector('.ex-node-media').innerHTML = media[i];
        node.querySelector(':scope > small').textContent = captions[i];
      });
      byId('walk-prev').disabled = state.stage === 0;
      byId('walk-next').disabled = state.stage === 4;
      byId('ex-photo-status').textContent = (ko ? `선택한 사진: ${s.name} · 데이터셋 정답: ${D.labels[s.label]}${s.id === 'metal' ? ' (캔은 금속에 속한다)' : ''} · 아래의 모든 단계가 이 사진을 따라 바뀝니다.` : `Photo — ${s.name} · Dataset label — ${D.labels[s.label]}${s.id === 'metal' ? ' (a can belongs to the metal class)' : ''}. Every step below follows this photo.`);
      requestAnimationFrame(drawWires);
    }
    function drawWires() {
      const flow = byId('ex-flow'), svg = byId('ex-wires'), boxes = [...byId('ex-nodes').children];
      const fr = flow.getBoundingClientRect();
      svg.setAttribute('viewBox', `0 0 ${flow.clientWidth} ${flow.clientHeight}`);
      let out = '';
      for (let i = 0; i < boxes.length - 1; i++) {
        const a = boxes[i].getBoundingClientRect(), b = boxes[i + 1].getBoundingClientRect();
        const x1 = a.right - fr.left, x2 = b.left - fr.left, y = a.top - fr.top + a.height / 2;
        const c = i < state.stage ? '#67e4c6' : '#56615b';
        for (let k = -2; k <= 2; k++) {
          const dy = k * 14;
          out += `<path d="M ${x1} ${y + dy} C ${x1 + 10} ${y + dy}, ${x2 - 10} ${y + dy * .5}, ${x2} ${y + dy * .5}" fill="none" stroke="${c}" stroke-width="${k === 0 ? 1.8 : .8}" opacity="${k === 0 ? 1 : .5}"/>`;
        }
        out += `<path d="M ${x2 - 6} ${y - 4} L ${x2} ${y} L ${x2 - 6} ${y + 4}" fill="none" stroke="${c}"/>`;
      }
      svg.innerHTML = out;
    }
    function scrollNodeIntoView() {
      const container = root.querySelector('.ex-scroll'), node = byId('ex-nodes').children[state.stage];
      const n = node.getBoundingClientRect(), c = container.getBoundingClientRect();
      if (n.left < c.left || n.right > c.right) container.scrollTo({ left: container.scrollLeft + n.left - c.left - (c.width - n.width) / 2, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    function setStage(stage, scroll = false) {
      state.stage = Math.max(0, Math.min(4, stage));
      renderNodes(); renderInspector();
      if (scroll) scrollNodeIntoView();
    }
    function stopWalk() {
      if (timer) window.clearTimeout(timer);
      timer = null;
      byId('walk-play').textContent = tr('순서대로 보기', 'Play steps');
      byId('walk-play').setAttribute('aria-pressed', 'false');
    }
    function playWalk() {
      if (timer) return stopWalk();
      if (state.stage === 4) setStage(0, true);
      byId('walk-play').textContent = tr('잠시 멈추기', 'Pause');
      byId('walk-play').setAttribute('aria-pressed', 'true');
      const advance = () => {
        if (state.stage >= 4) return stopWalk();
        setStage(state.stage + 1, true);
        if (state.stage === 4) stopWalk(); else timer = window.setTimeout(advance, 4200);
      };
      timer = window.setTimeout(advance, 4200);
    }

    function renderInspector() {
      const s = sample();
      let body = '';
      if (state.stage === 0) {
        body = `<p>${tr('사진은 빨강·초록·파랑의 세기를 적은 숫자 표입니다. 크기를 맞추고 가운데를 잘라, ', 'A photo is a grid of red, green and blue intensities. We resize it and crop the center to get a ')}<strong>${tr('224 × 224칸의 사진', '224 × 224 image')}</strong>${tr('으로 준비합니다.', '.')}</p><div class="ex-pair"><figure><img src="${s.original}" alt="${(ko ? `${s.name} 원본` : `Original photo — ${s.name}`)}"><figcaption>${tr('같은 사진의 원본', 'Original photo')}</figcaption></figure><div class="operator">→</div><figure><img src="${s.crop}" alt="${(ko ? `가운데를 잘라 만든 ${s.name} 입력` : `Center crop — ${s.name}`)}"><figcaption>${tr('모델에 넣는 224 × 224 사진', '224 × 224 input')}</figcaption></figure></div><p class="caption">${tr('한 칸마다 색 값 3개 → 총 150,528개 값. 색 값도 미리 학습된 B2가 사용하던 기준으로 조정합니다.', 'Three color values per pixel give 150,528 values. We adjust them to the scale that B2 used during pretraining.')}</p>`;
      } else if (state.stage === 1) {
        body = `<p>${tr('작은 필터가 사진 위를 움직이며 주변 숫자를 곱하고 더합니다. 서로 다른 필터를 쓰면 ', 'A small filter slides across the photo, multiplying nearby values by weights and adding the products. Different filters produce ')}<strong>${tr('같은 사진에서 서로 다른 지도', 'different maps of the same photo')}</strong>${tr('가 나옵니다. 값이 0에서 멀수록 색이 선명합니다.', '. Values farther from zero have brighter colors.')}</p>${gallery('stem')}<p class="caption">${tr('112 × 112 지도 32장 중 8장. 지도를 누르면 크게 볼 수 있습니다. 특정 지도가 반드시 ‘캔’이나 ‘종이’를 뜻하는 것은 아닙니다.', 'Here are 8 of the 32 maps, each 112 × 112. Select one to enlarge it. A single map needn’t correspond to a label like “can” or “paper.”')}</p>`;
      } else if (state.stage === 2) {
        const early = state.featureStage === 'middle', key = early ? 'middle' : 'late';
        body = `<p>${tr('앞에서 만든 지도들을 다음 계산의 재료로 씁니다. 주변을 보고, 여러 지도의 값을 섞는 과정을 반복합니다. ', 'Each step works with the maps from the previous one. The network repeatedly scans neighborhoods and mixes values across maps. ')}<strong>${tr('뒤로 갈수록 지도 한 칸은 사진의 더 넓은 범위에서 영향을 받습니다.', 'Deeper in the network, each cell can draw on a larger area of the original photo.')}</strong></p><div class="ex-stage-tabs"><button type="button" data-feature-stage="middle" aria-pressed="${early}">${tr('중간 · 28 × 28', 'Middle · 28 × 28')}</button><button type="button" data-feature-stage="late" aria-pressed="${!early}">${tr('뒤쪽 · 7 × 7', 'Late · 7 × 7')}</button></div>${gallery(key)}<p class="caption">${(ko ? `${early ? '계산 묶음 3의 출력 48장' : '계산 묶음 7의 출력 352장'} 중 8장. 표시한 지도 번호는 사진을 바꿔도 같습니다. ` : `Showing 8 of ${early ? 'the 48 maps from Stage 3' : 'the 352 maps from Stage 7'}. The map numbers stay the same when you change photos. `)}<button type="button" class="ex-inline-link" data-scroll-to="ichs-ai-visual-guide-chapter-4">${tr('이 안에서 하는 다섯 가지 계산 → 4장', 'See the five operations in Section 4 →')}</button></p>`;
      } else if (state.stage === 3) {
        const maps = s.stages.head.maps, map = maps[state.poolIndex];
        body = `<p>${tr('마지막에는 ', 'Near the end we have ')}<strong>${tr('7 × 7 크기의 지도 1,408장', '1,408 maps of size 7 × 7')}</strong>${tr('이 남습니다. 지도마다 49개 값을 더하고 49로 나누면, 지도 한 장이 숫자 하나로 줄어듭니다.', '. Add the 49 values on each map and divide by 49. That leaves one number per map.')}</p><label class="ex-pool-select" for="ex-pool-select">${tr('평균을 볼 지도', 'Choose a map')}<select id="ex-pool-select">${maps.map((m, i) => `<option value="${i}" ${i === state.poolIndex ? 'selected' : ''}>${(ko ? `${m.channel + 1}번 지도` : `Map ${m.channel + 1}`)}</option>`).join('')}</select></label><div class="ex-pool-content"><div>${mapButton('head', map)}</div><div class="ex-pool-summary">${tr('이 지도의 49개 값 평균', 'Mean of its 49 values')}<strong>${f(map.mean, 4)}</strong>${tr('이 값이 ', 'This mean becomes ')}<b>${(ko ? `1,408개 숫자 중 ${map.channel + 1}번째` : `feature ${map.channel + 1} of 1,408`)}</b>${tr('가 됩니다.', '.')}<br>${tr('각 지도에 같은 계산을 반복합니다.', 'Repeat for every map.')}</div></div><details><summary>${tr('실제 7 × 7 숫자 펼치기', 'Show the 7 × 7 values')}</summary><div class="ex-numeric-grid">${map.values.flat().map(v => `<span>${f(v, 2)}</span>`).join('')}</div><p class="caption">${tr('표시값은 소수 둘째 자리에서 반올림했습니다.', 'Values are rounded to two decimal places.')}</p></details>`;
      } else {
        const w = winner(s.probs), k = state.resultClass === null ? w : state.resultClass;
        const contributions = s.standardized.map((v, j) => ({ j, value: v * D.classifier.coef[k][j] })).sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
        const top = contributions.slice(0, 3), rest = sum(contributions.slice(3).map(c => c.value));
        const correct = w === s.label;
        body = `<p>${tr('1,408개 숫자의 크기 차이를 맞춘 뒤, ', 'We standardize the 1,408 features and ')}<strong>${tr('각각에 가중치를 곱하고 더해 종류별 점수', 'add their weighted contributions and a bias for each class')}</strong>${tr('를 냅니다. 점수를 확률로 바꾸고 가장 높은 종류를 고릅니다.', '. We convert the scores to probabilities and choose the highest.')}</p><div class="ex-result-grid"><div>${probabilityRows(s.probs, k, true)}<p class="caption">${tr('종류 이름을 누르면 그 점수에 더해진 값을 볼 수 있습니다.', 'Select a class to see how each feature contributes to its score.')}</p></div><div class="ex-score-box"><small>${(ko ? `${D.labels[k]}의 점수 · 곱한 값들을 더한 결과` : `${D.labels[k]} score · weighted sum plus bias`)}</small><strong>${f(s.scores[k])}</strong>${top.map(c => `<div class="ex-contribution"><span>${(ko ? `${c.j + 1}번째 값 × 가중치` : `Feature ${c.j + 1} × weight`)}</span><b>${signed(c.value)}</b></div>`).join('')}<div class="ex-contribution"><span>${tr('나머지 1,405개 항의 합', 'Other 1,405 terms')}</span><b>${signed(rest)}</b></div><div class="ex-contribution"><span>${tr('기준값 (편향)', 'Bias')}</span><b>${signed(D.classifier.intercept[k])}</b></div><div class="ex-contribution total"><span>${(ko ? `점수 → ${D.labels[k]} 확률` : `Score → ${D.labels[k]} probability`)}</span><b>${pct(s.probs[k])}</b></div></div></div><p class="ex-outcome"><strong>${(ko ? `모델의 답: ${D.labels[w]} · 사진의 정답: ${D.labels[s.label]}.` : `Prediction — ${D.labels[w]} · Actual label — ${D.labels[s.label]}.`)}</strong> ${correct ? tr('이 사진은 올바르게 분류했습니다.', 'The prediction matches the label.') : tr('이 캔 사진은 유리로 잘못 분류했습니다. 확률이 가장 높아도 정답이 보장되지는 않습니다.', 'The classifier mistook this can for glass. Even the highest probability can point to the wrong class.')}</p>`;
      }
      byId('ex-inspector').innerHTML = `<div class="ex-inspector-head"><h3>${titles[state.stage]}</h3><span class="ex-step-label">${state.stage + 1} / 5 · ${s.name}</span></div>${body}`;
    }

    const K = D.classes.length, N = D.samples[0].standardized.length;
    let weights, biases, steps, history, lastLoss;
    const learningRate = .8 / (Math.max(...D.samples.map(s => sum(s.standardized.map(v => v * v)))) + 1);
    function learningProb(s) { return softmax(weights.map((row, k) => row.reduce((z, w, j) => z + w * s.standardized[j], biases[k]))); }
    function learningLoss() { return sum(D.samples.map(s => -Math.log(Math.max(1e-15, learningProb(s)[s.label])))) / D.samples.length; }
    function resetLearning() {
      weights = Array.from({ length: K }, () => new Float64Array(N));
      biases = new Float64Array(K); steps = 0; history = [learningLoss()]; lastLoss = null;
      renderLearning();
    }
    function learningStep(draw = true) {
      lastLoss = learningLoss();
      const gw = Array.from({ length: K }, () => new Float64Array(N)), gb = new Float64Array(K);
      D.samples.forEach(s => {
        const p = learningProb(s);
        for (let k = 0; k < K; k++) {
          const delta = (p[k] - (k === s.label ? 1 : 0)) / D.samples.length;
          gb[k] += delta;
          for (let j = 0; j < N; j++) gw[k][j] += delta * s.standardized[j];
        }
      });
      for (let k = 0; k < K; k++) {
        biases[k] -= learningRate * gb[k];
        for (let j = 0; j < N; j++) weights[k][j] -= learningRate * gw[k][j];
      }
      steps++; history.push(learningLoss()); if(draw) renderLearning();
    }
    function renderLearning() {
      const s = sample(), ps = learningProb(s), loss = learningLoss();
      byId('learning-photo').src = s.crop;
      byId('learning-photo').alt = (ko ? `학습 원리를 살펴볼 ${s.name} 사진` : `Training photo — ${s.name}`);
      byId('learning-label').textContent = (ko ? `이 사진의 정답: ${D.labels[s.label]}` : `Correct label — ${D.labels[s.label]}`);
      byId('learning-vector').innerHTML = vectorHTML(s.standardized, 32);
      byId('learning-bars').innerHTML = probabilityRows(ps, s.label);
      byId('learning-count').textContent = (ko ? `고친 횟수 ${steps}번` : `Updates so far — ${steps}`);
      byId('learning-loss').textContent = f(loss, 4);
      const key = s.standardized.map((v, j) => ({ j, mag: Math.abs(v) })).sort((a, b) => b.mag - a.mag).slice(0, 3);
      byId('learning-feedback').innerHTML = (steps === 0 ? tr('아직 배우지 않았습니다. 모든 가중치가 0이라 여섯 종류에 같은 확률을 줍니다.', 'Training hasn’t started. All weights are zero, so every class gets the same probability.') : `${tr('세 사진의 평균 손실이 ', 'Mean loss across the three photos fell from ')}<strong>${(ko ? `${f(lastLoss, 4)} → ${f(loss, 4)}` : `${f(lastLoss, 4)} to ${f(loss, 4)}`)}</strong>${(ko ? `로 줄었습니다. 현재 이 사진의 정답 ‘${D.labels[s.label]}’에 주는 확률은 ` : `. For this photo, the probability of the correct class, ${D.labels[s.label]}, is now `)}<strong>${pct(ps[s.label])}</strong>${tr('입니다.', '.')}`) + `<div class="learning-weights">${key.map(c => `<span>${(ko ? `${D.labels[s.label]} 점수의 ${c.j + 1}번째 가중치` : `${D.labels[s.label]} weight ${c.j + 1}`)}<b>${f(weights[s.label][c.j], 6)}</b></span>`).join('')}</div>`;
      const cap = history[0], points = history.map((v, i) => [15 + i / Math.max(1, history.length - 1) * 390, 82 - v / cap * 67]);
      byId('learning-loss-chart').innerHTML = `<path d="M15 12 V82 H405" fill="none" stroke="#4a514c"/><path d="${points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')}" fill="none" stroke="#67e4c6" stroke-width="2.5"/><circle cx="${points[points.length - 1][0]}" cy="${points[points.length - 1][1]}" r="3.5" fill="#67e4c6"/><text x="15" y="98" fill="#aaa" font-size="10">${tr('시작', 'Start')}</text><text x="405" y="98" fill="#aaa" font-size="10" text-anchor="end">${(ko ? `현재 ${steps}회` : `Step ${steps}`)}</text>`;
    }

    const blockSteps = [
      [tr('지도를 늘리기', 'Expand'), tr('24 → 144장', '24 → 144'), tr('같은 위치의 값들을 여러 방식으로 섞는다', 'Mix the same position across maps'), tr('들어온 지도 24장의 같은 위치에서 값을 하나씩 가져와 섞습니다. 서로 다른 가중치 조합으로 계산해 새 지도 144장을 만듭니다.', 'Take one number from the same position in each of the 24 input maps. Different sets of weights combine those numbers into 144 new maps.')],
      [tr('주변 보기', 'Neighbors'), tr('144 → 144장', '144 → 144'), tr('한 지도 안에서 주변 칸을 계산한다', 'Look at nearby cells within each map'), tr('이 지도 위에서 3 × 3 필터를 움직입니다. 옆 지도와 섞지 않고, 지도마다 주변 칸을 따로 계산합니다. 지도 장수는 그대로입니다.', 'A 3 × 3 filter slides over each map separately. Each filter combines only the neighboring cells on its own map. The number of maps stays the same.')],
      [tr('반응 조절', 'Scale'), tr('각 지도에 값 곱하기', 'One factor per map'), tr('지도 전체에 같은 조절값을 곱한다', 'Multiply every cell in a map by the same factor'), tr('사진에서 얻은 정보로 지도별 조절값을 정합니다. 아래 지도에는 표시된 값을 곱합니다. 사진이나 지도 번호를 바꾸면 조절값도 바뀝니다.', 'The photo determines a scale factor for each map. The map below uses the factor shown. Change the photo or the map number to see the factor change.')],
      [tr('다시 모으기', 'Project'), tr('144 → 24장', '144 → 24'), tr('여러 지도의 값을 다시 섞어 모은다', 'Mix the channels back down to 24 maps'), tr('144장 중 몇 장을 골라 남기는 과정이 아닙니다. 같은 위치에 겹친 144개 값을 가중치로 섞어서 새 값 하나를 만듭니다. 이를 반복해 지도 24장을 계산합니다.', 'Combine all 144 values at one position using a set of weights to get one new value. Use 24 sets of weights to make 24 new maps.')],
      [tr('원래 값 더하기', 'Add input'), tr('24장 + 24장', '24 + 24 maps'), tr('처음 값에 새 계산 결과를 보탠다', 'Add the new result to the original input'), tr('처음 들어온 지도를 따로 전달해 두었다가, 새로 계산한 결과에 더합니다. 같은 번호 지도의 같은 위치끼리 덧셈합니다.', 'The original maps take a shortcut to the end. Add each original cell to the new cell at the same position in the matching map.')]
    ];
    function pane(key, channel, title) {
      const m = sample().stages[key].maps.find(x => x.channel === channel);
      return `<div class="mb-map-pane"><h4>${title}</h4><button type="button" data-map-stage="${key}" data-map-channel="${channel}" aria-label="${(ko ? `${title}, ${channel + 1}번 지도 확대` : `${title}, enlarge map ${channel + 1}`)}"><img class="map-main" src="${m.image}" alt="${(ko ? `${title}의 ${channel + 1}번 특징 지도` : `${title}, feature map ${channel + 1}`)}"></button><p>${(ko ? `${channel + 1}번 지도 · 56 × 56` : `Map ${channel + 1} · 56 × 56`)}</p></div>`;
    }
    function manyPane(key, title, count) {
      const maps = sample().stages[key].maps, selected = Array.from({ length: 6 }, (_, i) => maps[Math.floor(i * maps.length / 6)]);
      return `<div class="mb-map-pane"><h4>${title}</h4><div class="mb-many">${selected.map(m => `<button type="button" data-map-stage="${key}" data-map-channel="${m.channel}" aria-label="${(ko ? `${m.channel + 1}번 지도 확대` : `Enlarge map ${m.channel + 1}`)}"><img src="${m.image}" alt="${(ko ? `${m.channel + 1}번 지도` : `Map ${m.channel + 1}`)}"></button>`).join('')}</div><p>${(ko ? `${count}장 중 6장 표시 · 함께 섞음` : `6 of ${count} maps shown · mixed together`)}</p></div>`;
    }
    function renderBlock() {
      const n = state.block === 0 || state.block === 1 || state.block === 2 ? 144 : 24;
      state.channel = Math.min(state.channel, n - 1);
      const s = sample(), c = state.channel, step = blockSteps[state.block];
      const get = key => s.stages[key].maps[c];
      byId('mb-track').querySelectorAll('[data-block]').forEach((b, i) => b.setAttribute('aria-pressed', i === state.block));
      byId('mb-stage-description').innerHTML = `<h4>${state.block + 1}. ${step[2]}</h4><p>${step[3]}</p>`;
      byId('mb-channel').max = n - 1; byId('mb-channel').value = c;
      byId('mb-channel-label').textContent = (ko ? `${c + 1} / ${n}번` : `${c + 1} / ${n}`);
      const arrow = '<div class="mb-operator">→</div>';
      let diagrams = '', arithmetic = '';
      if (state.block === 0) {
        diagrams = manyPane('mb_input', tr('들어온 지도 24장', '24 input maps'), 24) + arrow + pane('expand', c, tr('새 지도 144장 중 한 장', 'One of 144 new maps'));
        arithmetic = `<strong>${tr('한 위치의 값 24개 → 새 값 하나.', '24 values at one position → one new value.')}</strong>${tr(' 다른 가중치 조합으로 반복하면 다른 지도가 생깁니다.', ' A new set of weights gives a different map.')}<small>${tr('확장 결과에는 값의 분포와 모양을 조정하는 BatchNorm·SiLU도 포함됩니다.', 'The expansion output also includes BatchNorm and SiLU, which adjust the distribution and transform the values.')}</small>`;
      } else if (state.block === 1) {
        diagrams = pane('expand', c, tr('주변 계산 전', 'Before filtering')) + arrow + pane('depthwise', c, tr('주변 계산 후', 'After filtering'));
        arithmetic = `<strong>${tr('같은 지도 번호를 비교하고 있습니다.', 'Compare the same map number on both sides.')}</strong>${tr(' 주변 칸을 계산하면서 선명한 위치와 반응값이 달라집니다.', ' Filtering changes where strong responses appear and how large they are.')}<small>${tr('두 지도는 값의 범위가 달라 색의 밝기만으로 크기를 직접 비교할 수 없습니다.', 'These maps have different scales. Brightness alone can’t tell you which value is larger.')}</small>`;
      } else if (state.block === 2) {
        const g = s.gates[c], before = get('depthwise').center, after = get('se').center;
        diagrams = pane('depthwise', c, tr('조절 전', 'Before scaling')) + `<div class="mb-operator">×<small>${f(g, 2)}</small></div>` + pane('se', c, tr('조절 후', 'After scaling'));
        arithmetic = `${tr('이 지도의 모든 값에 ', 'Multiply every cell in this map by ')}<strong>${f(g, 4)}</strong>${tr('를 곱합니다.', '.')}<div class="gate-bar"><i style="width:${g * 100}%"></i></div><small>${(ko ? `가운데 한 칸의 실제 계산: ${f(before, 4)} × ${f(g, 4)} ≈ ${f(after, 4)}` : `Center cell — ${f(before, 4)} × ${f(g, 4)} ≈ ${f(after, 4)}`)}<br>${tr('왼쪽과 오른쪽은 같은 색 기준입니다. 조절값이 작을수록 0에 가까워져 어두워집니다.', 'Both sides use the same color scale. A smaller factor brings the values closer to zero, making the map darker.')}</small>`;
      } else if (state.block === 3) {
        diagrams = manyPane('se', tr('조절된 지도 144장', '144 scaled maps'), 144) + arrow + pane('project', c, tr('새 지도 24장 중 한 장', 'One of 24 new maps'));
        arithmetic = `<strong>${tr('한 위치의 값 144개 → 새 값 하나.', '144 values at one position → one new value.')}</strong>${tr(' 24가지 조합을 만들어 다음 계산에 보낼 24장으로 모읍니다.', ' The block makes 24 combinations for the next step.')}<small>${tr('선택한 지도 번호는 새로 만들어진 24장 안에서의 번호입니다.', 'The number you select refers to one of the 24 new maps.')}</small>`;
      } else {
        const a = get('mb_input').center, b = get('project').center, r = get('residual').center;
        diagrams = pane('mb_input', c, tr('처음 지도', 'Input')) + '<div class="mb-operator">+</div>' + pane('project', c, tr('새 계산 결과', 'New result')) + '<div class="mb-operator">=</div>' + pane('residual', c, tr('최종 지도', 'Output'));
        arithmetic = `${tr('같은 위치의 실제 덧셈: ', 'Adding cells at the same position gives ')}<strong>${f(a, 4)} + (${f(b, 4)}) ≈ ${f(r, 4)}</strong><small>${tr('세 지도 모두 같은 색 기준입니다. 소수 넷째 자리까지 표시해 반올림 차이가 있을 수 있습니다.', 'All three maps share a color scale. Values shown to four decimal places may differ slightly due to rounding.')}</small>`;
      }
      byId('mb-comparison').classList.toggle('residual', state.block === 4);
      byId('mb-comparison').innerHTML = diagrams;
      byId('mb-number-example').innerHTML = arithmetic;
    }

    const stageNames = { stem: tr('첫 필터', 'First filter'), middle: tr('중간 계산', 'Middle stage'), late: tr('뒤쪽 계산', 'Late stage'), head: tr('평균 내기 직전', 'Before pooling'), mb_input: tr('블록 입력', 'Block input'), expand: tr('지도를 늘린 결과', 'After expansion'), depthwise: tr('주변을 계산한 결과', 'After filtering'), se: tr('반응을 조절한 결과', 'After scaling'), project: tr('다시 모은 결과', 'After projection'), residual: tr('원래 값을 더한 결과', 'After adding the input') };
    function openMap(key, channel) {
      const s = sample(), st = s.stages[key], m = st.maps.find(x => x.channel === channel);
      byId('map-dialog-content').innerHTML = `<h3>${(ko ? `${stageNames[key]} · ${channel + 1}번 지도` : `${stageNames[key]} · Map ${channel + 1}`)}</h3><img src="${m.image}" alt="${(ko ? `${s.name}에서 얻은 ${channel + 1}번 특징 지도` : `${s.name}, feature map ${channel + 1}`)}"><p>${tr('같은 입력 사진: ', 'Input photo — ')}<strong>${s.name}</strong><br>${(ko ? `원래 지도 크기 ${st.shape[1]} × ${st.shape[2]} · 지도 평균 ${f(m.mean, 4)}` : `Original size ${st.shape[1]} × ${st.shape[2]} · Mean ${f(m.mean, 4)}`)}<br>${(ko ? `가장 작은 값 ${f(m.min, 4)} · 가장 큰 값 ${f(m.max, 4)}` : `Minimum ${f(m.min, 4)} · Maximum ${f(m.max, 4)}`)}</p><p>${(ko ? `보라는 음수, 민트는 양수, 검정은 0에 가까운 값입니다. ${st.shape[1] > 32 ? '파일 크기를 줄이기 위해 그림만 최대 32 × 32로 축소했습니다. 위 통계는 축소 전 실제 계산값입니다.' : '이 그림은 원래 지도의 모든 칸을 보여 줍니다.'}` : `Purple marks negative values, mint green marks positive ones and black marks values close to zero. ${st.shape[1] > 32 ? 'To keep the files small we reduced the preview to at most 32 × 32. The statistics above use the full original map.' : 'This view shows every cell in the original map.'}`)}</p>`;
      const dlg = byId('map-dialog'); if (!dlg.open) dlg.showModal();
    }
    function syncPixels() {
      exPhotoName = sample().name;
      const source = sample().original, img = new Image();
      img.onload = () => {
        if (signal.aborted || sample().original !== source) return;
        const cv = document.createElement('canvas'); cv.width = 16; cv.height = 12;
        const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0, 16, 12);
        const raw = cx.getImageData(0, 0, 16, 12).data, values = [];
        for (let i = 0; i < raw.length; i += 4) values.push([raw[i], raw[i + 1], raw[i + 2]]);
        if (typeof pixelColors !== 'undefined' && typeof drawPixels === 'function') { pixelColors.splice(0, pixelColors.length, ...values); drawPixels(); }
      };
      img.src = source;
    }
    function renderAll() {
      root.querySelectorAll('[data-photo]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.photo === state.photo));
      renderNodes(); renderInspector(); renderLearning(); renderBlock(); syncPixels();
    }

    setupPickers(); setupNodes();
    byId('mb-track').innerHTML = blockSteps.map((b, i) => `<button type="button" data-block="${i}" aria-pressed="${i === state.block}"><span>0${i + 1}</span><b>${b[0]}</b><small>${b[1]}</small></button>`).join('');
    byId('mb-track').addEventListener('click', e => {
      const b = e.target.closest('[data-block]');
      if (b) { state.block = +b.dataset.block; renderBlock(); }
    });
    byId('mb-channel').addEventListener('input', e => { state.channel = +e.target.value; renderBlock(); });
    byId('walk-prev').onclick = () => { stopWalk(); setStage(state.stage - 1, true); };
    byId('walk-next').onclick = () => { stopWalk(); setStage(state.stage + 1, true); };
    byId('walk-play').onclick = playWalk;
    byId('learning-step').onclick = learningStep;
    byId('learning-reset').onclick = resetLearning;
    byId('ex-inspector').addEventListener('click', e => {
      const stage = e.target.closest('[data-feature-stage]');
      if (stage) { state.featureStage = stage.dataset.featureStage; renderInspector(); byId('ex-inspector').querySelector(`[data-feature-stage="${state.featureStage}"]`).focus({preventScroll:true}); }
      const result = e.target.closest('[data-result-class]');
      if (result) { state.resultClass = +result.dataset.resultClass; renderInspector(); byId('ex-inspector').querySelector(`[data-result-class="${state.resultClass}"]`).focus({preventScroll:true}); }
    });
    byId('ex-inspector').addEventListener('change', e => {
      if (e.target.id === 'ex-pool-select') { state.poolIndex = +e.target.value; renderInspector(); byId('ex-pool-select').focus({preventScroll:true}); }
    });
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-map-stage]'); if (b) openMap(b.dataset.mapStage, +b.dataset.mapChannel);
    }, {signal});
    byId('map-dialog-close').onclick = () => byId('map-dialog').close();
    byId('map-dialog').addEventListener('click', e => { if (e.target === byId('map-dialog')) { const r = e.target.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close(); } });
    listenDocument('visibilitychange', () => { if (document.hidden) stopWalk(); });
    root.querySelectorAll('.deep').forEach(d => d.addEventListener('toggle', () => { if (d.open && typeof drawResponsive === 'function') drawResponsive(); }));
    listenWindow('resize', () => requestAnimationFrame(() => { if (!signal.aborted) drawWires(); }));
    resetLearning(); for(let i=0;i<(saved.steps||0);i++) learningStep(false); renderAll();
    // Keep the selected steps in view when the translated controls are remounted.
    for (const [selector, offset] of Object.entries(saved.scroll || {})) {
      root.querySelector(selector).scrollLeft = offset;
    }
    root.wasteExplorer = {
      getState: () => ({
        ...state, px, py, activation, kernel, pos, stageIndex, poolShift,
        inputs: Object.fromEntries(['channel-count','boundary-b','plastic-score'].map(id => [id, $(id).value])),
        cell: {...root.querySelector('#confusion-body [aria-pressed="true"]')?.dataset},
        scroll: {'.ex-scroll': root.querySelector('.ex-scroll').scrollLeft, '#mb-track': byId('mb-track').scrollLeft},
        basics: basics.getState(), steps, loss: learningLoss(), history: [...history],
        learningProbs: D.samples.map(learningProb)
      }),
      data: D
    };
    root.dataset.wasteReady = 'true';

  let lastWidth=0,frame;
  const observer=new ResizeObserver(entries=>{
    const width=entries[0].contentRect.width;
    if(Math.abs(width-lastWidth)<1)return;
    lastWidth=width;cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{drawResponsive();drawWires();});
  });
  observer.observe(root);
  return ()=>{
    stopWalk();controller.abort();observer.disconnect();cancelAnimationFrame(frame);cancelAnimationFrame(resizeFrame);
    root.querySelector('#map-dialog')?.close();
    delete root.wasteExplorer;delete root.dataset.wasteReady;
  };
}
