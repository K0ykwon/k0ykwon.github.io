import {lab, tr} from '../../../blog/study-demo.js';

export function decide(rule, explain, swap) {
  const target = explain !== swap ? 'B' : 'A';
  const pick = rule === 0 ? 'A' : rule === 1 ? (swap ? 'B' : 'A') : target;
  return {pick, target};
}

function rules(root, signal) {
  const options = [tr('항상 A','Always A'), tr('항상 짧은 답','Always shorter'), tr('요청한 형식','Follow the request')];
  const controls = `<label>${tr('선택 기준','Decision rule')}
    <select name="rule">${options.map((text,i) => `<option value="${i}">${text}</option>`).join('')}</select></label>
    <label><input type="checkbox" name="explain">${tr('풀이도 요청','Ask for reasoning')}</label>
    <label><input type="checkbox" name="swap">${tr('순서 바꾸기','Swap answers')}</label>`;
  lab(root, signal, tr(
    '세 가지 규칙을 직접 적용해 본다. 두 답변 모두 주사위 두 눈의 합이 7일 확률을 정확히 계산했다.',
    'Try three hand-written decision rules. Both answers give the right probability of a sum of seven.'
  ), controls, ({rule,explain,swap}) => {
    const answers = ['1/6',tr('첫 눈마다 가능한 짝이 하나씩이므로 1/6이다.','Each first roll has one partner, so the probability is 1/6.')];
    if (swap) answers.reverse();
    const {pick,target} = decide(rule,explain,swap);
    const cases = [false,true].flatMap(s => [false,true].map(e => decide(rule,e,s)));
    const correct = cases.filter(row=>row.pick===row.target).length;
    return `<p><strong>${explain ? tr('이유도 설명해 줘.','Explain why.') : tr('기약분수 하나만 써 줘.','Give only the reduced fraction.')}</strong></p>
      <p>A　${answers[0]}<br>B　${answers[1]}</p>
      <p>${tr('선택','Chosen')} <strong>${pick}</strong>　·　${tr('기대','Expected')} <strong>${target}</strong>
       　·　${pick===target ? tr('일치','Match') : tr('불일치','Mismatch')}</p>
      <p>${tr('표의 네 조건에서','All four rows')}　<strong>${cases.map(c=>c.pick).join('')}</strong>　${correct} / 4</p>`;
  });
}

export const DEMOS = {'reward-rules':rules};
