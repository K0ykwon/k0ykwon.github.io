import {lab, slider, bar, tr} from '../../../blog/study-demo.js';

export function compare(a, b) {
  const gap = a - b;
  return {gap, p:1 / (1 + Math.exp(-gap)), loss:Math.log1p(Math.exp(-gap))};
}

function margin(root, signal) {
  lab(root, signal, tr(
    '데이터에서 A가 이겼다고 하자. 두 점수를 같은 만큼 옮겨도 손실이 달라지는지 확인해 보자.',
    'The label favors A. Move both scores by the same amount and watch the loss.'
  ), slider('a',tr('A 점수','Score A'),-4,4,0.1,1.2) +
     slider('b',tr('B 점수','Score B'),-4,4,0.1,0.2), ({a,b}) => {
    const {gap,p,loss} = compare(a,b);
    return bar('P(A)',p,(100*p).toFixed(1)+'%',true) +
      bar('P(B)',1-p,(100*(1-p)).toFixed(1)+'%') +
      `<p>Δ = ${gap.toFixed(1)}　·　${tr('손실','Loss')} = ${loss.toFixed(3)}　·　∂ℓ/∂Δ = ${(p-1).toFixed(3)}</p>`;
  });
}

export const DEMOS = {'reward-margin':margin};
