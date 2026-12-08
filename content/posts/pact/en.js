export default {
  title: "PACT: What Should Survive a Quantum Restart?",
  summary: "Shorter circuit blocks, a phase-aware handoff, and what changes when that handoff remembers only position.",
  sections: [
    { id: "problem", title: "The restart problem", html: `
<p>Imagine an optimization landscape with two valleys. The obvious readout tells you how much of a quantum state sits over each valley. It does not tell you how that state will move the next time you apply the circuit. Two states can look identical in a position measurement and behave differently one step later.</p>
        <p>That is the restart problem I wanted to isolate with PACT. Continuous-variable QAOA uses a continuous coordinate for the candidate solution. The cost operation writes information about the objective into the state’s phase; the mixer then lets that information change where the probability lies. If I divide the circuit into short blocks and restart each block from a position histogram alone, I may throw away the very information the next mixer needs.</p>
    ` },
    { id: "handoff", title: "What the handoff keeps", html: `
<p>PACT runs a short block, characterizes the resulting state, fits a compact description built from Gaussian components, and uses that description to prepare the input to the next block. The fit is phase-aware: its job is not just to reproduce where measurement outcomes fall, but to preserve phase-sensitive structure that affects what comes next. It does not try to reconstruct the full state exactly.</p>
        <figure class="field-figure">
          <svg viewBox="0 0 640 226" role="img" aria-labelledby="pact-figure-title pact-figure-desc">
            <title id="pact-figure-title">Same position spread, opposite phase-space tilts</title>
            <desc id="pact-figure-desc">Two schematic ovals have the same horizontal extent but opposite slopes in position and momentum. Both cast the same horizontal shadow, though the mixer can evolve them differently.</desc>
            <g fill="none" stroke="var(--ink)" stroke-width="2.5">
              <path d="M34 141H281M158 31V154M360 141H607M484 31V154"/>
              <path d="M83 181H233M409 181H559" stroke="var(--accent)" stroke-width="7" stroke-linecap="round"/>
              <path d="M83 141V180M233 141V180M409 141V180M559 141V180" stroke="var(--muted)" stroke-dasharray="5 5"/>
            </g>
            <g fill="#e99e7e" fill-opacity=".6" stroke="var(--accent)" stroke-width="3">
              <ellipse cx="158" cy="102" rx="85" ry="24" transform="rotate(-30 158 102)"/>
              <ellipse cx="484" cy="102" rx="85" ry="24" transform="rotate(30 484 102)"/>
            </g>
            <g fill="var(--ink)" font-family="system-ui, sans-serif" font-size="20" font-weight="700">
              <text x="163" y="30">p</text><text x="283" y="148">x</text>
              <text x="489" y="30">p</text><text x="608" y="148">x</text>
              <text x="158" y="211" text-anchor="middle">Position spread</text>
              <text x="484" y="211" text-anchor="middle">Same position spread</text>
            </g>
          </svg>
          <figcaption><strong>Sketch, not data.</strong> Two states can have the same position spread but different position–momentum correlations. A mixing step can turn that difference into a change you can see in position.</figcaption>
        </figure>
        <p>Three comparisons help interpret the restart: an uninterrupted deep circuit, a shallow circuit that never hands anything forward, and a restart that drops explicitly phase-sensitive information. The shallow control asks whether a short run alone is enough. The phase-blind control asks whether transferring position information alone is enough.</p>
    ` },
    { id: "observation", title: "What the simulations showed", html: `
<p>In two cohorts of 60 simulated optimization instances each, I compared the probability of sampling near the minimum under the same success criterion. Mean success moved from <strong>20.7% to 22.7%</strong> in the first cohort and from <strong>21.6% to 25.0%</strong> in the second, relative to the uninterrupted deep baseline. The phase-blind and shallow controls did not retain performance as well. This is an average result for the tested instances and settings, not a promise that a restart improves every instance.</p>
        <p>A restart changes the state intentionally. So the result does not say that the algorithm reproduces the deep circuit; it says the compressed handoff can carry enough of what matters for this optimization readout. A full-state reconstruction would answer a different question.</p>
    ` },
    { id: "next", title: "What I still want to know", html: `
<p>A shorter coherent block does not automatically make the whole run cheaper. A physical restart would need enough measurements to estimate the handoff and enough successful preparations to feed the next block. Both costs belong in the comparison, alongside loss and the effects of fitting an imperfect state. The numerical result is not a hardware demonstration or evidence of a loss or speed advantage.</p>
        <p>The next comparison I want is end to end: with the same measurement and preparation budget, when is a compressed handoff worth another restart, and when is it better to keep evolving the original state?</p>
<p><a href="#blog/cv-qaoa-continuous-problems" data-section="blog" data-post="cv-qaoa-continuous-problems">Background: CV-QAOA for continuous problems</a></p>
    ` },
  ],
};
