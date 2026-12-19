export default {
  "title": "Quantum Computing - 04. How Does a Quantum Computer Solve an Optimization Problem?",
  "summary": "Turn MaxCut into a quantum circuit. Does the best average score also give us the best chance of finding an optimum?",
  "partLabel": "Optimization and QAOA",
  "sections": [
    {
      "id": "intro",
      "title": "0. Introduction",
      "html": "<p>In the last post, the four candidates had costs of 15, 7, 12 and 3. A test for costs below 10 made no distinction between 7 and 3.</p>\n<p>The oracle shifted a matching candidate’s phase by π. What if the shift were proportional to the candidate’s cost?</p>\n<div data-math=\"display\">|x\\rangle\\longmapsto e^{-i\\gamma C(x)}|x\\rangle</div>\n<p>This operation preserves every measurement probability in the computational basis. How should we mix the states afterwards to make good solutions more likely?</p>\n<p>I will use a graph with four vertices to work through the Quantum Approximate Optimization Algorithm, or QAOA.</p>"
    },
    {
      "id": "maxcut",
      "title": "1. Combinatorial Optimization",
      "html": "<h3>1.1. MaxCut</h3>\n<p>MaxCut asks us to divide the vertices into two groups so that as many edges as possible cross from one group to the other.</p>\n<p>Connect A, B, C and D in order, then close the square by joining D to A.</p>\n<div data-math=\"display\">V=\\{A,B,C,D\\},\\qquad E=\\{AB,BC,CD,DA\\}</div>\n<p>Assign a 0 or a 1 to each vertex to indicate its group. An edge scores one point when its endpoints differ.</p>\n<div data-math=\"display\">C(x)=\\sum_{(i,j)\\in E}(x_i\\oplus x_j),\\qquad x^\\star\\in\\arg\\max_{x\\in\\{0,1\\}^n}C(x)</div>\n<p>Here a larger value is better. We can express a minimization problem as a maximization by negating its objective.</p>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">ABCD</th><th scope=\"col\">Crossing edges</th><th scope=\"col\">Cut</th></tr>\n</thead><tbody>\n<tr><td>0000</td><td>None</td><td>0</td></tr>\n<tr><td>0011</td><td>BC, DA</td><td>2</td></tr>\n<tr><td>0101</td><td>AB, BC, CD, DA</td><td>4</td></tr>\n<tr><td>1010</td><td>AB, BC, CD, DA</td><td>4</td></tr>\n</tbody></table></div>\n<p>Start with 0011 below, then switch B and C to the other side. Add the diagonal AC. Can the old optimal partition score on the new edge too?</p>\n<figure id=\"quantum-computing-04-maxcut-figure\" data-qubit=\"maxcut\"></figure>\n<p>Flipping every bit leaves every edge score unchanged. On this square, two bit strings realize the optimal cut.</p>"
    },
    {
      "id": "hamiltonian",
      "title": "2. Hamiltonian",
      "html": "<h3>2.1. Cost Hamiltonian</h3>\n<p>Each bit string labels a basis state. How can an operator represent its score?</p>\n<p>In quantum mechanics a Hamiltonian specifies energy and generates time evolution. Here we construct one whose eigenvalue on each computational basis state is the objective value.</p>\n<div data-math=\"display\">H_C|x\\rangle=C(x)|x\\rangle,\\qquad H_C=\\sum_x C(x)|x\\rangle\\langle x|</div>\n<p>The sum looks as though we need to list every candidate and score it. MaxCut decomposes over edges, so we can start with the operator for a single edge.</p>\n<div data-math=\"display\">Z|0\\rangle=|0\\rangle,\\qquad Z|1\\rangle=-|1\\rangle</div>\n<div data-math=\"display\">Z_i Z_j|x\\rangle=(-1)^{x_i+x_j}|x\\rangle</div>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">Bits</th><th scope=\"col\">Eigenvalue of <span data-math=\"inline\">Z_iZ_j</span></th><th scope=\"col\">Eigenvalue of <span data-math=\"inline\">(I-Z_iZ_j)/2</span></th></tr>\n</thead><tbody>\n<tr><td>00</td><td>+1</td><td>0</td></tr>\n<tr><td>01</td><td>−1</td><td>1</td></tr>\n<tr><td>10</td><td>−1</td><td>1</td></tr>\n<tr><td>11</td><td>+1</td><td>0</td></tr>\n</tbody></table></div>\n<p>This gives one precisely when the bits differ. Summing the terms over the graph yields the cost Hamiltonian.</p>\n<div data-math=\"display\">H_C=\\frac12\\sum_{(i,j)\\in E}(I-Z_iZ_j)</div>\n<p>On the state 0101, each of the four edge terms contributes one.</p>\n<div data-math=\"display\">H_C|0101\\rangle=4|0101\\rangle</div>"
    },
    {
      "id": "qaoa",
      "title": "3. Quantum Approximate Optimization Algorithm",
      "html": "<h3>3.1. Initial State</h3>\n<p>Start with equal amplitudes for all assignments.</p>\n<div data-math=\"display\">|s\\rangle=|+\\rangle^{\\otimes n}=\\frac1{\\sqrt{2^n}}\\sum_{x\\in\\{0,1\\}^n}|x\\rangle</div>\n<p>Two of the sixteen assignments on the square are optimal, giving an initial success probability of 12.5%.</p>\n<h3>3.2. Cost Operator</h3>\n<p>Evolve under the cost Hamiltonian to imprint a phase on each state.</p>\n<div data-math=\"display\">U_C(\\gamma)=e^{-i\\gamma H_C},\\qquad U_C(\\gamma)|x\\rangle=e^{-i\\gamma C(x)}|x\\rangle</div>\n<p>Set γ to π/4 on the square. Cuts of 0, 2 and 4 pick up factors of 1, −i and −1. All three factors have unit magnitude.</p>\n<p>All edge terms commute, so the operation splits into one factor per edge. Up to a common phase, the circuit needs a ZZ rotation for each edge.</p>\n<div data-math=\"display\">U_C(\\gamma)=e^{-i\\gamma |E|/2}\\prod_{(i,j)\\in E}e^{i\\gamma Z_iZ_j/2}</div>\n<h3>3.3. Mixer Hamiltonian</h3>\n<p>Next we allow amplitudes to move between bit strings. A common mixer sums a Pauli X operator on every wire.</p>\n<div data-math=\"display\">H_M=\\sum_{i=1}^{n}X_i,\\qquad U_M(\\beta)=e^{-i\\beta H_M}=\\bigotimes_{i=1}^n e^{-i\\beta X}</div>\n<div data-math=\"display\">e^{-i\\beta X}|0\\rangle=\\cos\\beta|0\\rangle-i\\sin\\beta|1\\rangle</div>\n<p>A bit that stays put contributes cos β. A flipped bit contributes −i sin β. Paths from different starting points now meet at the same output, where their phases affect the probability.</p>\n<p>One cost operation followed by one mixer makes a layer. Each of the p layers may have its own angles.</p>\n<div data-math=\"display\">|\\psi_p\\rangle=U_M(\\beta_p)U_C(\\gamma_p)\\cdots U_M(\\beta_1)U_C(\\gamma_1)|s\\rangle</div>"
    },
    {
      "id": "mechanism",
      "title": "4. How Does QAOA Work?",
      "html": "<h3>4.1. Two-Qubit Example</h3>\n<p>Reduce the graph to one edge between two vertices. The optimal assignments are 01 and 10.</p>\n<div data-math=\"display\">H_C=\\frac12(I-Z_1Z_2)</div>\n<div data-math=\"display\">U_C(\\gamma)|++\\rangle=\\frac{|00\\rangle+e^{-i\\gamma}|01\\rangle+e^{-i\\gamma}|10\\rangle+|11\\rangle}{2}</div>\n<p>Collect all paths ending at 01 after the mixer. The paths from 01 and 10 flip zero and two bits respectively. Each path from 00 or 11 flips one bit.</p>\n<div data-math=\"display\">a_{01}=\\frac12\\left[e^{-i\\gamma}(\\cos^2\\beta-\\sin^2\\beta)-2i\\cos\\beta\\sin\\beta\\right]</div>\n<div data-math=\"display\">=\\frac12\\left(e^{-i\\gamma}\\cos2\\beta-i\\sin2\\beta\\right)</div>\n<p>By symmetry the amplitude at 10 is identical. The total probability of cutting the edge is</p>\n<div data-math=\"display\">P_{\\mathrm{cut}}=2|a_{01}|^2=\\frac12(1+\\sin4\\beta\\sin\\gamma).</div>\n<p>Choosing γ = π/2 and β = π/8 gives probability one. Each optimal string occurs with probability 1/2.</p>\n<p>In this small example we can read the angles straight from the formula. The same angles can behave quite differently on another graph.</p>"
    },
    {
      "id": "parameters",
      "title": "5. Parameter Optimization",
      "html": "<p>When the best angles are unknown, run the circuit repeatedly and average the measured scores.</p>\n<div data-math=\"display\">F_p(\\boldsymbol\\gamma,\\boldsymbol\\beta)=\\langle\\psi_p|H_C|\\psi_p\\rangle=\\sum_x C(x)|\\langle x|\\psi_p\\rangle|^2</div>\n<div data-math=\"display\">\\widehat F_p=\\frac1S\\sum_{r=1}^S C(x^{(r)})</div>\n<p>One measurement gives a bit string, enough to score every edge. Repeat S times, pass the estimate to a classical optimizer and run again with the proposed angles.</p>\n<p>This division of labor between quantum state preparation and classical parameter updates makes QAOA a hybrid algorithm.</p>\n<p>The landscape below evaluates a one-layer circuit exactly, without sampling noise. Switch between one edge and a square and compare the distributions at the same angles.</p>\n<figure id=\"quantum-computing-04-landscape-figure\" data-qubit=\"landscape\"></figure>"
    },
    {
      "id": "success",
      "title": "6. Expected Cost vs. Success Probability",
      "html": "<p>For the square, a single layer has expected cut</p>\n<div data-math=\"display\">F_1=2(1+\\sin4\\beta\\sin\\gamma\\cos\\gamma).</div>\n<p>With γ = π/4 and β = π/8 the expectation is three. But can any partition of the square cut exactly three edges?</p>\n<p>A walk around the cycle must return to its starting group, so it crosses between groups an even number of times. The only possible scores are 0, 2 and 4.</p>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">Cut</th><th scope=\"col\">Initial distribution</th><th scope=\"col\">After one QAOA layer</th></tr>\n</thead><tbody>\n<tr><td>0</td><td>12.5%</td><td>3.125%</td></tr>\n<tr><td>2</td><td>75%</td><td>43.75%</td></tr>\n<tr><td>4</td><td>12.5%</td><td>53.125%</td></tr>\n</tbody></table></div>\n<div data-math=\"display\">\\mathbb E[C]=0(0.03125)+2(0.4375)+4(0.53125)=3</div>\n<div data-math=\"display\">P(C=4)=0.53125</div>\n<p>Dividing the expected cut by the optimum gives 75%. The chance of actually seeing an optimal cut is about 53.1%. These numbers answer different questions.</p>\n<p>The metrics can even rank two circuits in opposite orders. Consider two hypothetical distributions on a problem whose best score is 10.</p>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">Distribution</th><th scope=\"col\">Score 0</th><th scope=\"col\">Score 9</th><th scope=\"col\">Score 10</th><th scope=\"col\">Mean</th><th scope=\"col\">Optimum</th></tr>\n</thead><tbody>\n<tr><td>A</td><td>0%</td><td>90%</td><td>10%</td><td>9.1</td><td>10%</td></tr>\n<tr><td>B</td><td>30%</td><td>0%</td><td>70%</td><td>7.0</td><td>70%</td></tr>\n</tbody></table></div>\n<p>If I must use a single draw and care about its average score, I prefer A. If I can keep the best of several draws, B becomes attractive. With per-shot success probability p, the probability of at least one success in S independent shots is</p>\n<div data-math=\"display\">P_{\\ge1}=1-(1-p)^S.</div>"
    },
    {
      "id": "discussion",
      "title": "7. Discussion",
      "html": "<p>The number that stayed with me was three. The optimizer can target an average that I could never read out in a single run.</p>\n<p>Encoding the objective into phases leaves much up to the mixer and the angles. More layers expand the set of available circuits while adding parameters to tune and gates to execute.</p>\n<p>What happens when one of those operations goes wrong? Reading the intermediate state directly could destroy the superposition we took such care to build.</p>\n<blockquote><p>Can we locate an error without learning the value being computed?</p></blockquote>"
    }
  ],
  "sourceText": [
    {
      "title": "A Quantum Approximate Optimization Algorithm",
      "detail": "Edward Farhi, Jeffrey Goldstone & Sam Gutmann (2014)."
    },
    {
      "title": "Quantum Approximate Optimization Algorithm for MaxCut: A Fermionic View",
      "detail": "Zhihui Wang, Stuart Hadfield, Zhang Jiang & Eleanor G. Rieffel, Physical Review A 97, 022304 (2018)."
    },
    {
      "title": "Quantum Approximate Optimization Algorithm: Performance, Mechanism, and Implementation on Near-Term Devices",
      "detail": "Leo Zhou, Sheng-Tao Wang, Soonwon Choi, Hannes Pichler & Mikhail D. Lukin, Physical Review X 10, 021067 (2020)."
    }
  ]
};
