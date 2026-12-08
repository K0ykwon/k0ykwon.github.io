import {plot} from '../../../blog/review-demo-common.js?v=20261031-content-folders';

const variance = 0.64;
const fmt = value => value.toFixed(3);
const coordinates = Array.from({length: 161}, (_, i) => (i-80)*0.075);
const gaussian = (x, v) => Math.exp(-x*x/(2*v))/Math.sqrt(2*Math.PI*v);

// ψκ(x) ∝ exp((-1+iκ)x² / (4σ²)); the free mixer evolves X to X+tP.
// Its mixed position variance is Var(X)+2t Cov(X,P)+t² Var(P).
export function gaussianHandoff(chirp, time) {
  const covariance = chirp/2;
  const momentumVariance = (1+chirp**2)/(4*variance);
  return {
    covariance,
    initialVariance: variance,
    phaseAwareVariance: variance+2*time*covariance+time**2*momentumVariance,
    phaseBlindVariance: variance+time**2/(4*variance),
    initialDensity: coordinates.map(x=>gaussian(x,variance)),
  };
}

function pactLab(root, signal) {
  root.classList.add('research-lab','localized-demo');
  root.innerHTML=`
    <p class="demo-kicker">Interactive lab · analytic example</p>
    <p>Both states start with the same position distribution. Change the quadratic phase in one state, then increase the mixer time. The other state acts like a phase-blind handoff: it keeps the initial density but sets the phase to zero.</p>
    <fieldset class="lab-controls">
      <legend>Prepare the two states</legend>
      <label class="lab-slider"><span>Phase chirp κ</span><input data-chirp type="range" min="-1.6" max="1.6" step="0.1" value="-1.4"><output data-chirp-value aria-hidden="true"></output></label>
      <label class="lab-slider"><span>Mixer time t</span><input data-mixer type="range" min="0" max="1" step="0.05" value="0.55"><output data-mixer-value aria-hidden="true"></output></label>
      <div class="lab-buttons"><button type="button" data-phase="-1.4">Focus</button><button type="button" data-phase="0">Zero phase</button><button type="button" data-phase="1.4">Spread</button></div>
    </fieldset>
    <div class="lab-panels">
      <section class="lab-panel"><h3>Before mixing</h3><div data-density-before></div><p data-before-readout></p></section>
      <section class="lab-panel"><h3>After mixing</h3><div data-density-after></div><p data-after-readout></p></section>
    </div>
    <p class="lab-takeaway" data-pact-insight></p>
    <p class="demo-caption">This free-mixer example uses exact Gaussian moments with ℏ = 1, σ = 0.8 and initial position–momentum covariance κ/2. It illustrates what phase can change, not a measurement of PACT’s performance or hardware cost.</p>
    <span class="lab-announcement" data-announcement role="status"></span>`;
  const q = selector => root.querySelector(selector);
  const chirp = q('[data-chirp]'), mixer = q('[data-mixer]');
  const draw = (announce=false) => {
    const k=Number(chirp.value), t=Number(mixer.value), result=gaussianHandoff(k,t);
    const {initialVariance,phaseAwareVariance,phaseBlindVariance,covariance,initialDensity}=result;
    q('[data-chirp-value]').textContent=k.toFixed(1);
    q('[data-mixer-value]').textContent=t.toFixed(2);
    const series = (keep, discard) => [
      {label:'Phase kept (solid)',values:keep},
      {label:'Phase discarded (dashed)',values:discard},
    ];
    const chart = (values,label) => plot(values,{max:1.05,left:'x = −6',right:'6',label});
    q('[data-density-before]').innerHTML=chart(series(initialDensity,initialDensity),'The initial position densities overlap exactly.');
    q('[data-density-after]').innerHTML=chart(series(
      coordinates.map(x=>gaussian(x,phaseAwareVariance)),
      coordinates.map(x=>gaussian(x,phaseBlindVariance))),
      `After the mixer, the position variance is ${fmt(phaseAwareVariance)} with phase kept and ${fmt(phaseBlindVariance)} with phase discarded.`);
    q('[data-before-readout]').textContent=`Position variance: ${fmt(initialVariance)} in both. Position–momentum covariance: ${fmt(covariance)} (kept) vs 0.000 (discarded).`;
    q('[data-after-readout]').textContent=`Position variance: ${fmt(phaseAwareVariance)} (kept) vs ${fmt(phaseBlindVariance)} (discarded).`;
    const diff=phaseAwareVariance-phaseBlindVariance;
    const explanation = t===0 ? 'With no mixing, the position densities are still identical.' :
      k===0 ? 'At zero chirp there is no phase difference to transfer.' :
      Math.abs(diff)<1e-9 ? 'The position variances match at this mixer time, even though the initial phases differed.' :
      `The phase-kept state is now ${diff<0?'narrower':'wider'} in position. The initial density alone could not predict that difference.`;
    q('[data-pact-insight]').textContent=explanation;
    if(announce)q('[data-announcement]').textContent=`${q('[data-after-readout]').textContent} ${explanation}`;
  };
  for(const control of [chirp,mixer]){
    control.addEventListener('input',()=>draw(),{signal});
    control.addEventListener('change',()=>draw(true),{signal});
  }
  root.addEventListener('click',event=>{
    const key=event.target.closest('button[data-phase]');
    if(!key)return;
    chirp.value=key.dataset.phase;
    // The presets share a time, so the only change between them is initial chirp.
    mixer.value='0.55';
    draw(true);
  },{signal});
  draw();
}

export const DEMOS={'pact-phase-lab':pactLab};
