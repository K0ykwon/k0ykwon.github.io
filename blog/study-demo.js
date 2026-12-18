import {attach, prose} from './review-demo-common.js';

// All controls are native so the reader can restore them when changing language.
export function slider(key, label, min, max, step, value) {
  return `<label class="study-range">${label}
    <input name="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}">
    <output></output></label>`;
}

export function lab(root, signal, caption, controls, update) {
  root.classList.add('study-lab');
  root.innerHTML = `<p>${caption}</p><div class="study-inputs">${controls}</div>
    <div class="study-result" role="status" aria-atomic="true"></div>`;
  const result = root.querySelector('.study-result');
  const inputs = [...root.querySelectorAll('input, select')];
  attach(root, signal, () => {
    const values = Object.fromEntries(inputs.map(input => [
      input.name, input.type === 'checkbox' ? input.checked : Number(input.value)
    ]));
    result.innerHTML = update(values);
  });
}

export function bar(label, ratio, value, highlight = false) {
  const width = Math.min(100, Math.max(0, 100 * ratio));
  return `<div class="study-bar"><span>${label}</span>
    <span class="study-track" aria-hidden="true"><i style="width:${width}%"
    class="${highlight ? 'is-key' : ''}"></i></span><strong>${value}</strong></div>`;
}

export {prose as tr};
