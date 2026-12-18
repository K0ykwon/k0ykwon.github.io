import {lab, slider, bar, tr} from '../../../blog/study-demo.js';

export function advantages(scores) {
  const mean = scores.reduce((a,b) => a+b,0)/scores.length;
  const sd = Math.sqrt(scores.reduce((s,x) => s+(x-mean)**2,0)/scores.length);
  return scores.map(score => sd ? (score-mean)/sd : 0);
}

function group(root, signal) {
  const boxes = [1,1,0,1].map((value,i) =>
    `<label><input type="checkbox" name="r${i}" ${value ? 'checked' : ''}>${tr('평가','Trial')} ${i+1}</label>`
  ).join('');
  lab(root, signal, tr(
    '체크한 평가만 정답으로 처리한다. 네 개를 모두 맞히거나 모두 틀린 경우도 비교해 보자.',
    'A checked box means a correct choice. Try four successes, then four mistakes.'
  ), boxes, values => {
    const scores = Object.values(values).map(Number);
    const hits = scores.reduce((a,b)=>a+b,0);
    const update = hits > 0 && hits < scores.length;
    const yes = tr('사용','Use'), no = tr('건너뜀','Skip');
    const hard = hits < scores.length ? tr('포함','Include') : tr('제외','Exclude');
    return `<div class="study-advantages">${advantages(scores).map((a,i) =>
      `<span>${tr('평가','Trial')} ${i+1}<strong>${a>0?'+':''}${a.toFixed(3)}</strong></span>`
    ).join('')}</div><p>${tr('1단계 업데이트','Stage 1 update')} · ${update?yes:no}
     　/　${tr('3단계 문제 수집','Stage 3 hard set')} · ${hard}</p>`;
  });
}

function paths(root, signal) {
  lab(root, signal, tr(
    '두 경로 모두 정답 A를 골랐다. 근거의 평균 확률은 ① 0.80, ② 0.90으로 고정하고 마지막 선택의 확률만 바꿔 보자.',
    'Both paths chose A correctly. Hold the mean rationale probabilities at 0.80 and 0.90, then vary only the choice probabilities.'
  ), slider('a',tr('① 형식 확인 · V','① Checks format · V'),0.01,1,0.01,0.95) +
     slider('b',tr('② 길이 선호 · V','② Prefers brevity · V'),0.01,1,0.01,0.80), ({a,b}) => {
    const x = 0.80*a, y = 0.90*b;
    const tied = Math.abs(x-y)<1e-9;
    const winner = tied ? tr('동점','Tie') : x>y ? '①' : '②';
    return bar('① R★',x,x.toFixed(3),x>y && !tied) + bar('② R★',y,y.toFixed(3),y>x && !tied) +
      `<p>${tr('가장 높은 점수','Highest score')} · ${winner}</p>`;
  });
}

export const DEMOS = {'reward-group':group, 'reward-paths':paths};
