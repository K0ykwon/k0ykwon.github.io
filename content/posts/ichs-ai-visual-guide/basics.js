// Small, explicitly illustrative calculations. These values are not model traces.
const maps = [[2, 1, 0, 3], [4, 0, 2, 1]];
const combinations = [[1, .5], [.5, 1], [1, -1]];
const number = value => String(Number(value.toFixed(3))).replace('-', '−');

export function mountBasics(root, saved = {}, signal) {
  const state = {
    position: saved.position ?? 0,
    combination: saved.combination ?? 0,
    a: saved.a ?? 2,
    b: saved.b ?? 1
  };
  const find = id => root.querySelector('#' + id);
  const mix = find('mix-demo');
  const scores = find('score-demo');
  const gridButtons = [...mix.querySelectorAll('[data-mix-cell]')];

  function renderMix() {
    const [wa, wb] = combinations[state.combination];
    const output = maps[0].map((value, i) => value * wa + maps[1][i] * wb);
    const all = [...maps, output];
    for (const button of gridButtons) {
      const index = Number(button.dataset.mixCell);
      const map = Number(button.dataset.mixMap);
      const value = all[map][index];
      button.textContent = number(value);
      button.setAttribute('aria-pressed', String(index === state.position));
      button.setAttribute('aria-label', `${['첫 지도 A', '둘째 지도 B', '새 지도'][map]}, ${Math.floor(index / 2) + 1}행 ${index % 2 + 1}열, 값 ${number(value)}`);
      button.dataset.sign = value < 0 ? 'negative' : value > 0 ? 'positive' : 'zero';
    }
    mix.querySelectorAll('[data-mix-combination]').forEach(button => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.mixCombination) === state.combination));
    });
    const i = state.position;
    find('mix-position').textContent = `${Math.floor(i / 2) + 1}행 ${i % 2 + 1}열의 계산`;
    find('mix-formula').innerHTML = `<span class="basic-a">${number(maps[0][i])} × ${number(wa)}</span><span>+</span><span class="basic-b">${number(maps[1][i])} × ${wb < 0 ? '(' + number(wb) + ')' : number(wb)}</span><span>=</span><strong>${number(output[i])}</strong>`;
    find('mix-products').textContent = `곱한 결과 ${number(maps[0][i] * wa)}와 ${number(maps[1][i] * wb)}를 더하면 ${number(output[i])}입니다.`;
    find('mix-a-weight').textContent = `× ${number(wa)}`;
    find('mix-b-weight').textContent = `× ${number(wb)}`;
  }

  function renderScores() {
    const {a, b} = state;
    find('score-a').value = a;
    find('score-b').value = b;
    find('score-a-value').textContent = number(a);
    find('score-b-value').textContent = number(b);
    // Each class uses the SAME two inputs with its own weights and bias.
    const paper = 2 * a + b;
    const plastic = a + 3 * b - 1;
    const values = [paper, plastic];
    for (const [index, name] of ['paper', 'plastic'].entries()) {
      const [wa, wb, bias] = index === 0 ? [2, 1, 0] : [1, 3, -1];
      find(`score-${name}-a`).textContent = `${number(a)} × ${wa} = ${number(a * wa)}`;
      find(`score-${name}-b`).textContent = `${number(b)} × ${wb} = ${number(b * wb)}`;
      find(`score-${name}-bias`).textContent = number(bias);
      find(`score-${name}-total`).textContent = number(values[index]);
      find(`score-${name}-card`).dataset.winner = String(values[index] > values[1 - index]);
    }
    const equal = paper === plastic;
    const winner = paper > plastic ? '종이' : '플라스틱';
    find('score-decision').textContent = equal
      ? `두 점수가 ${number(paper)}로 같습니다. 이 예시는 어느 쪽도 선택하지 않습니다.`
      : `${winner}를 고릅니다. ${number(Math.max(...values))}점이 ${number(Math.min(...values))}점보다 높기 때문입니다.`;
    // Stable two-class softmax; the displayed percentages always sum to 100.0%.
    const max = Math.max(...values);
    const exps = values.map(value => Math.exp(value - max));
    const paperPercent = Math.round(1000 * exps[0] / (exps[0] + exps[1])) / 10;
    const percentages = [paperPercent, 100 - paperPercent];
    for (const [index, name] of ['paper', 'plastic'].entries()) {
      find(`score-${name}-probability`).textContent = percentages[index].toFixed(1) + '%';
      find(`score-${name}-bar`).style.width = percentages[index] + '%';
    }
    find('score-probability-note').textContent = equal
      ? '점수가 같으면 확률도 50%씩입니다.'
      : `확률로 바꿔도 ${winner}가 더 높습니다. 이 비율은 설명용 계산의 결과입니다.`;
  }

  mix.addEventListener('click', event => {
    const cell = event.target.closest('[data-mix-cell]');
    const combination = event.target.closest('[data-mix-combination]');
    if (cell) state.position = Number(cell.dataset.mixCell);
    else if (combination) state.combination = Number(combination.dataset.mixCombination);
    else return;
    renderMix();
  }, {signal});
  scores.addEventListener('input', event => {
    if (event.target.id === 'score-a') state.a = Number(event.target.value);
    else if (event.target.id === 'score-b') state.b = Number(event.target.value);
    else return;
    renderScores();
  }, {signal});
  scores.addEventListener('click', event => {
    const button = event.target.closest('[data-score-example]');
    if (!button) return;
    [state.a, state.b] = button.dataset.scoreExample === '0' ? [2, 1] : [1, 2];
    renderScores();
  }, {signal});
  renderMix();
  renderScores();
  return {getState: () => ({...state})};
}
