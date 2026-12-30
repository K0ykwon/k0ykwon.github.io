import {gaussianHandoff} from '../content/posts/pact/demo.js';
import {outcomeWeights} from '../content/posts/coast/demo.js';

// The three sketches reuse the illustrative data from their full-length demos.
import {PATCHES, selectPatches} from '../content/research/mission-aware-hyperspectral/demo.js';
import {EXAMPLE, evidenceFor} from '../content/research/historical-battle-records/example.js';
import {CAMERA_EVIDENCE, confirmedCameras} from '../content/research/ship-fire-smoke/demo.js';

const ink='#0b0b0b', paper='#f6f4ea', mint='#3dccbf', pink='#ff9bd2', yellow='#fed54c', red='#ff5265';
const label=(x,y,size,text,color=paper)=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="750" fill="${color}" text-anchor="middle">${text}</text>`;

export function spectrum(step,ko) {
  const n=[6,12,24][step];
  const chosen=new Set(selectPatches(n).map(p=>p.id));
  const grid=receiver=>PATCHES.map(({id,x,y,score})=>{
    const cx=x*15+7, cy=y*15+7;
    if (receiver&&!chosen.has(id)) return `<circle cx="${cx}" cy="${cy}" r="2.2" fill="#515151"/>`;
    const color=score>.8?yellow:score>.58?pink:score>.35?mint:paper;
    return `<rect x="${cx-6.5}" y="${cy-6.5}" width="13" height="13" rx="1" fill="${color}" opacity="${chosen.has(id)?1:.32}"/>`;
  }).join('');
  return {
    description:ko?`예시 영상의 48개 패치 중 우선순위가 높은 ${n}개를 전송합니다.`
      :`The receiver gets the ${n} highest-priority patches out of 48 in the example image.`,
    drawing:`<g stroke="${ink}" stroke-width="3">
        <rect x="6" y="33" width="126" height="96" fill="${mint}"/>
        <rect x="13" y="26" width="126" height="96" fill="${pink}"/>
        <rect x="20" y="19" width="126" height="96" fill="${paper}"/>
      </g>
      <rect x="24" y="23" width="118" height="88" fill="${ink}"/>
      <g transform="translate(23.5 22.5)">${grid(false)}</g>
      <path d="M153 64H173V53L197 73L173 93V82H153Z" fill="${yellow}"/>
      <g transform="translate(211 29)">${grid(true)}</g>
      ${label(76,148,15,ko?'원본':'Source')}
      ${label(270,148,15,(ko?'수신 ':'Received ')+n+' / 48',mint)}`
  };
}

export function records(step,ko) {
  const lang=ko?'ko':'en', field=['unit','place','event'][step];
  const {label:name,span}=evidenceFor(field,lang);
  const parts=EXAMPLE[lang].parts;
  const line=parts.slice(parts.findIndex(p=>p.field==='unit'));
  const prefix=parts.slice(0,parts.indexOf(line[0])).map(p=>p.text).join('').trim();
  // Explicit advances keep each colored span and its connector together across fonts.
  const width=s=>Array.from(s).reduce((n,c)=>n+(/[가-힣]/.test(c)?19:c===' '?7:c==='.'?5:10),0);
  const color=[mint,yellow,pink][step];
  let x=34, anchor;
  const phrase=line.map(p=>{
    const word=p.text.trim(), w=width(word), active=p.field===field;
    const start=x+width(p.text)-width(p.text.trimStart());
    const mark=active?`<rect x="${start-2}" y="54" width="${w+4}" height="27" fill="${color}"/>`:'';
    if(active)anchor=start+w/2;
    const text=word?`<text x="${start}" y="74" textLength="${w}" lengthAdjust="spacingAndGlyphs" font-size="19" font-weight="700" fill="${ink}">${word}</text>`:'';
    x+=width(p.text);
    return mark+text;
  }).join('');
  const tag=ko?['부대','장소','사건'][step]:name;
  return {
    description:ko?`예문에서 ‘${span}’이 ${tag}의 근거입니다.`:`The ${name.toLowerCase()} field links back to “${span}” in the sample sentence.`,
    drawing:`<path d="M24 18H302L327 43V103H24Z" fill="${color}"/>
      <path d="M17 11H295L320 36V96H17Z" fill="${paper}" stroke="${ink}" stroke-width="3"/>
      <path d="M295 12V36H319" fill="${color}" stroke="${ink}" stroke-width="3"/>
      <text x="34" y="42" font-size="16" font-weight="600" fill="#434343">${prefix}</text>
      ${phrase}
      <path d="M${anchor} 82V93C${anchor} 114 170 94 170 126" stroke="${ink}" stroke-width="7" fill="none"/>
      <path d="M${anchor} 82V93C${anchor} 114 170 94 170 126" stroke="${color}" stroke-width="3" fill="none"/>
      <rect x="75" y="116" width="190" height="32" rx="16" fill="${color}"/>
      ${label(170,138,17,tag+' → '+span,ink)}`
  };
}

export function cameras(step,ko) {
  const confirmed=confirmedCameras();
  const candidates=CAMERA_EVIDENCE.filter(camera=>camera.frames.some(Boolean));
  const scenes=candidates.map((cam,i)=>{
    const keep=confirmed.includes(cam), dim=step===2&&!keep;
    const color=step===0?yellow:keep?red:paper;
    const points=cam.frames.map((hit,j)=>`<rect x="${6+j*21}" y="115" width="17" height="18" rx="2" fill="${hit?color:'#474747'}"/>`).join('');
    const count=cam.frames.filter(Boolean).length+'/'+cam.frames.length;
    const status=step===0?(keep?(ko?'연기':'Smoke'):(ko?'반사광':'Glare'))
      :(keep?(ko?'경보':'Alert'):(ko?'제외':'Filtered'));
    return `<g transform="translate(${9+i*166} 5)" opacity="${dim ? .68 : 1}">
      <rect width="156" height="100" rx="6" fill="#252a2a" stroke="${step===2&&keep?red:'#767676'}" stroke-width="2"/>
      <path d="M1 99L44 69H112L155 99Z" fill="#515857"/>
      <path d="M2 2L44 31V69L2 98M154 2L112 31V69L154 98M44 31H112M44 69H112M68 2L71 31M88 2L85 31" stroke="#818785" fill="none" stroke-width="2"/>
      <path d="M20 69H47V89H20ZM102 64H127V81H102Z" fill="${mint}" stroke="${ink}" stroke-width="3"/>
      <rect width="39" height="23" rx="4" fill="${paper}"/>
      ${label(19,17,14,'C'+cam.id,ink)}
      ${keep?`<path d="M66 79Q46 73 56 58Q43 39 63 34C67 14 97 19 95 37Q122 49 98 66Q102 82 76 76Z" fill="${paper}" stroke="${ink}" stroke-width="3"/>`
        :`<path d="M80 24Q82 47 102 49Q82 54 80 77Q76 54 55 49Q76 47 80 24Z" fill="${yellow}" stroke="${ink}" stroke-width="3"/>`}
      <path d="M44 32V16H60M96 16H112V32M44 68V84H60M96 84H112V68" stroke="${color}" stroke-width="4" fill="none"/>
      ${step===1?points+label(132,130,17,count,color):
        label(78,131,19,status,color)}
      </g>`;
  });
  return {
    drawing:scenes.join(''),
    description:(ko?['카메라 02의 연기와 04의 반사광이 탐지 후보입니다.','예시 프레임 5개 중 연기는 3개, 반사광은 1개에서 탐지됩니다.','예시 검증 기준을 통과한 카메라 02에서만 경보가 발생합니다.']:
      ['Camera 02 shows smoke and 04 shows glare. Both are candidates.','Smoke appears in three of five example frames, glare in one.','Only camera 02 meets the example alert threshold.'])[step]
  };
}

// Visual analogies for the three citations, with no implied experimental results.
export function features(step,ko) {
  const clues=ko?['노란색','원','노란 원']:['Yellow','Circle','Yellow circle'];
  const parents=[yellow,mint,yellow].map((color,i)=>{
    const x=56+i*114, lit=step===0?i!==1:step===1?i!==0:i===2;
    return `<g opacity="${lit?1:.26}">
      <path d="M${x} 54 C${x} 92 170 68 170 111" stroke="${color}" stroke-width="4" fill="none" ${step===2?'':'stroke-dasharray="5 5"'}/>
      <rect x="${x-28}" y="9" width="56" height="56" rx="${i?28:4}" fill="${color}"/>
      ${label(x,45,23,'ABC'[i],ink)}</g>`;
  }).join('');
  return {
    drawing:parents+`<rect x="96" y="101" width="148" height="42" rx="21" fill="${paper}"/>
      ${label(170,129,20,clues[step],ink)}`,
    description:ko?['노란색은 A와 C에 해당합니다.','원은 B와 C에 해당합니다.','두 조건을 함께 만족하는 항목은 C입니다.'][step]:
      ['A and C are yellow.','B and C are circles.','Only C is both yellow and circular.'][step]
  };
}

export function personas(step,ko) {
  const people=[mint,pink,yellow].map((color,i)=>{
    const [x,y]=[[72,88],[170,48],[268,88]][i], active=step===i;
    const hair=[
      'M-22 2Q-28 -33 5 -26Q29 -25 22 0Q10 -6 5 -16Q-1 -3 -22 2Z',
      'M-24 5V-7A24 24 0 0 1 24 -7V6L16 -9L7 -6L6 -14L-2 -6H-18Z',
      'M-23 1Q-33 -5 -23 -15Q-26 -25 -13 -24Q-6 -35 5 -27Q16 -34 22 -22Q33 -19 23 -2L15 -12Q6 -4 -6 -11Z'
    ][i];
    return `<g transform="translate(${x} ${y}) scale(${active?1:.77})">
      <circle r="42" fill="${color}" stroke="${ink}" stroke-width="4"/>
      ${active?`<circle r="46" fill="none" stroke="${paper}" stroke-width="2.5"/>`:''}
      <path d="M-29 28Q0 -4 29 28A40 40 0 0 1 -29 28Z" fill="${ink}"/>
      <ellipse cy="-3" rx="21" ry="24" fill="${paper}" stroke="${ink}" stroke-width="3"/>
      <path d="${hair}" fill="${ink}"/>
      <path d="M-7 -2v4M7 -2v4M-4 10q4 3 8 0" stroke="${ink}" stroke-linecap="round" stroke-width="3" fill="none"/>
    </g>`;
  }).join('');
  const edges=['M72 88L170 48','M170 48L268 88','M268 88Q170 146 72 88'].map((d,i)=>
    `<path d="${d}" stroke="${(step+1)%3===i?'#555':[mint,pink,yellow][step]}" stroke-width="4" stroke-dasharray="${(step+1)%3===i?'4 6':'none'}" fill="none"/>`).join('');
  const who='ABC'[step];
  return {drawing:edges+people+label(170,145,16,(ko?'페르소나 ':'Persona ')+who,[mint,pink,yellow][step]),
    description:ko?`예시 관계망에서 페르소나 ${who}의 연결을 강조합니다.`:`Persona ${who} and their connections in an example network.`};
}

export function provenance(step,ko) {
  const color=[pink,yellow,mint][step], y=39+step*37;
  const rows=[0,1,2].map(i=>{
    const selected=step===i, y=39+37*i;
    return `<rect x="15" y="${y-16}" width="106" height="32" fill="${selected?color:paper}"/>
      ${label(35,y+6,17,'0'+(i+1),ink)}
      <path d="M55 ${y-5}h54M55 ${y+5}h${[38,48,28][i]}" stroke="${ink}" stroke-width="4"/>
      <rect x="228" y="${y-16}" width="99" height="32" fill="${selected?color:'#2c2c2c'}"/>
      <path d="M252 ${y-16}v32m39 0v-32" stroke="${ink}" stroke-width="3"/>
      ${label(240,y+6,17,'ABC'[i],selected?ink:paper)}
      <path d="M260 ${y}h22m18 0h17" stroke="${selected?ink:'#808080'}" stroke-width="5"/>`;
  }).join('');
  return {
    drawing:`<path d="M6 15H130V137H6Z" fill="${paper}"/>${rows}
      <path d="M121 ${y}C165 ${y} 170 76 175 76S190 ${y} 217 ${y}" fill="none" stroke="${color}" stroke-width="4"/>
      <path d="M209 ${y-10}l16 10l-16 10Z" fill="${color}"/>
      <circle cx="173" cy="76" r="23" stroke="${ink}" stroke-width="3" fill="${color}"/>
      <g fill="none" stroke="${ink}" stroke-width="3" transform="rotate(-40 173 76)">
        <rect x="156" y="69" width="16" height="14" rx="7"/><rect x="174" y="69" width="16" height="14" rx="7"/>
        <path d="M165 76h16"/>
      </g>`,
    description:ko?`예시 입력 ${'ABC'[step]}의 근거는 원문 ${step+1}행입니다.`:`Example input ${'ABC'[step]} links to line ${step+1} of the source.`
  };
}

// These reuse the analytic and counting examples from the full research notes.
export function phase(step,ko) {
  const k=[-1.4,0,1.4][step];
  const {phaseAwareVariance:v,phaseBlindVariance:ref}=gaussianHandoff(k,.55);
  function curve(variance) {
    return Array.from({length:121},(_,i)=>{
      const x=(i-60)*.06, density=Math.exp(-x*x/(2*variance))/Math.sqrt(2*Math.PI*variance);
      return `${(10+i*320/120).toFixed(1)},${(113-130*density).toFixed(2)}`;
    }).join(' ');
  }
  const line=curve(v);
  return {
    drawing:`<path d="M10 113H330M170 9V113" stroke="#777" stroke-width="1.5"/>
      <polygon points="10,113 ${line} 330,113" fill="${mint}" opacity=".4"/>
      <polyline points="${line}" stroke="${mint}" stroke-width="5" fill="none"/>
      <polyline points="${curve(ref)}" stroke="${paper}" stroke-dasharray="5 5" stroke-width="2.5" fill="none"/>
      ${label(61,32,19,'κ = '+k,mint)}
      ${label(105,141,16,ko?'위상 유지':'Phase kept',mint)}
      ${label(243,141,16,ko?'위상 제거':'Phase discarded')}`,
    description:ko?`예시에서 위상을 유지하면 분산이 ${v.toFixed(2)}, 위상을 제거하면 ${ref.toFixed(2)}입니다.`:
      `Example variance after mixing is ${v.toFixed(2)} with phase and ${ref.toFixed(2)} without.`
  };
}

export function outcomes(step,ko) {
  const paths=step+1;
  const {history,board}=outcomeWeights(paths,1);
  const branches=Array.from({length:paths+1},(_,i)=>{
    const y=16+i*118/paths, win=i<paths, color=win?yellow:pink;
    return `<path d="M18 75C52 75 40 ${y} 84 ${y}S116 ${win?39:111} 165 ${win?39:111}" fill="none" stroke="${color}" stroke-width="3"/>
      <circle cx="84" cy="${y}" r="9" stroke="${ink}" stroke-width="2" fill="${color}"/>`;
  }).join('');
  const result=({wins,total})=>wins+' / '+total;
  return {drawing:branches+`<circle cx="18" cy="75" r="12" fill="${paper}"/>
      <rect x="147" y="15" width="48" height="48" rx="6" fill="${yellow}"/>
      <rect x="147" y="87" width="48" height="48" rx="6" fill="${pink}"/>
      <path d="M157 37L167 49L185 28M160 100L182 122M160 122L182 100" fill="none" stroke="${ink}" stroke-width="5"/>
      ${label(272,27,15,ko?'경로 기준':'By path')}
      ${label(272,60,32,result(history),yellow)}
      ${label(272,99,15,ko?'상태 기준':'By state')}
      ${label(272,132,32,result(board),yellow)}`,
    description:ko?`예시에서 승리 비율은 경로 기준 ${result(history)}, 최종 상태 기준 ${result(board)}입니다.`:
      `The example win fraction is ${result(history)} by path and ${result(board)} by distinct end state.`};
}
