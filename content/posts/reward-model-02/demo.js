import {lab, slider, bar, tr} from '../../../blog/study-demo.js';

// Exact upper tail for an odd number of independent Bernoulli trials.
export function majority(p, n) {
  let sum = 0, coefficient = 1;
  for (let j = 0; j <= n; j++) {
    if (2*j > n) sum += coefficient * p**j * (1-p)**(n-j);
    coefficient *= (n-j) / (j+1);
  }
  return sum;
}

function vote(root, signal) {
  lab(root, signal, tr(
    '한 문제의 정답률을 50% 아래로 내려 보자. 표본들이 독립이라고 가정한 이항분포 계산이다.',
    'Try a success rate below 50%. This calculation assumes independent draws on a single question.'
  ), slider('percent',tr('한 번에 맞힐 확률 (%)','Single-sample accuracy (%)'),0,100,1,60) +
     slider('n',tr('투표 수','Votes'),1,51,2,31), ({percent,n}) => {
    const p = percent/100;
    const q = majority(p,n);
    const gain = 100*q-percent;
    const sign = gain > 0.005 ? '+' : '';
    const delta = Math.abs(gain)<0.005 ? '0.00' : gain.toFixed(2);
    return bar(tr('한 번','One draw'),p,percent.toFixed(1)+'%') +
      bar(tr('다수결','Majority'),q,(100*q).toFixed(1)+'%',true) +
      `<p>${tr('정답률 변화','Accuracy change')}　${sign}${delta} ${tr('%p','percentage points')}</p>`;
  });
}

export const DEMOS = {'reward-vote':vote};
