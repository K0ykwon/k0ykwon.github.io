export default {
  "title": "Quantum Computing - 05. How Can We Correct Quantum Errors If Measurement Collapses the State?",
  "summary": "From three qubits to a surface code, follow the information a measurement can reveal while keeping a logical state intact.",
  "partLabel": "Error correction",
  "sections": [
    {
      "id": "intro",
      "title": "0. Introduction",
      "html": "<p>Suppose I store a classical bit in three places. If I later read 010, I can infer that the middle bit probably flipped and correct the word to 000.</p>\n<p>Trying to do this with a qubit raises two questions.</p>\n<blockquote><p>Can we make three identical copies of an arbitrary quantum state? If we read all three, what happens to the superposition we hoped to protect?</p></blockquote>\n<p>Consider a single fault. Do we need to learn the stored value, or would it be enough to identify which position changed?</p>"
    },
    {
      "id": "cloning",
      "title": "1. No-Cloning Theorem",
      "html": "<p>Suppose a unitary U could copy an arbitrary state. At a minimum, it would have to copy both basis states.</p>\n<div data-math=\"display\">U|0\\rangle|0\\rangle=|00\\rangle,\\qquad U|1\\rangle|0\\rangle=|11\\rangle</div>\n<p>Linearity fixes the result for any superposition.</p>\n<div data-math=\"display\">U(\\alpha|0\\rangle+\\beta|1\\rangle)|0\\rangle=\\alpha|00\\rangle+\\beta|11\\rangle</div>\n<p>Expand the two independent copies we wanted.</p>\n<div data-math=\"display\">|\\psi\\rangle|\\psi\\rangle=\\alpha^2|00\\rangle+\\alpha\\beta|01\\rangle+\\alpha\\beta|10\\rangle+\\beta^2|11\\rangle</div>\n<p>For input <span data-math=\"inline\">|+\\rangle</span>, the first expression gives a Bell state. The second has nonzero amplitudes on all four basis states.</p>\n<p>Another way to see the obstruction is to preserve inner products. If the copier ends in the same state for both inputs, unitarity requires</p>\n<div data-math=\"display\">\\langle\\phi|\\psi\\rangle=\\langle\\phi|\\psi\\rangle^2.</div>\n<p>A perfect copier for arbitrary nonorthogonal states is impossible. Could we use the entangled state we obtained along the way?</p>"
    },
    {
      "id": "repetition",
      "title": "2. Quantum Repetition Code",
      "html": "<p>Start with one qubit of information and two fresh zeros. Use the first qubit as the control for two CNOT gates.</p>\n<div data-math=\"display\">(\\alpha|0\\rangle+\\beta|1\\rangle)|00\\rangle\\xrightarrow{\\mathrm{CNOT}_{1,2}}\\alpha|000\\rangle+\\beta|110\\rangle</div>\n<div data-math=\"display\">\\xrightarrow{\\mathrm{CNOT}_{1,3}}\\alpha|000\\rangle+\\beta|111\\rangle</div>\n<p>The three physical qubits now encode one logical qubit.</p>\n<div data-math=\"display\">|0_L\\rangle=|000\\rangle,\\quad |1_L\\rangle=|111\\rangle,\\quad |\\psi_L\\rangle=\\alpha|0_L\\rangle+\\beta|1_L\\rangle</div>\n<p>Suppose the second qubit flips.</p>\n<div data-math=\"display\">X_2|\\psi_L\\rangle=\\alpha|010\\rangle+\\beta|101\\rangle</div>\n<p>The two bit strings are complements. In both, the middle bit differs from its neighbors.</p>\n<p>If we can measure just that shared property, we can fix the middle wire without learning either amplitude.</p>"
    },
    {
      "id": "syndrome",
      "title": "3. Error Syndrome",
      "html": "<h3>3.1. Parity Measurement</h3>\n<p>We have already met the operation that gives +1 for equal neighbors and −1 for unequal ones. It was the ZZ term in MaxCut.</p>\n<div data-math=\"display\">S_1=Z_1Z_2,\\qquad S_2=Z_2Z_3</div>\n<p>Both operators have eigenvalue +1 on both logical basis states. Every superposition in the code space therefore gives the same two check results.</p>\n<div data-math=\"display\">S_1|\\psi_L\\rangle=S_2|\\psi_L\\rangle=|\\psi_L\\rangle</div>\n<p>To measure a check, initialize an ancilla to zero and target it with one CNOT from each of the two data qubits.</p>\n<div data-math=\"display\">|a,b\\rangle|0\\rangle\\longmapsto |a,b\\rangle|a\\oplus b\\rangle</div>\n<p>Read ancilla 0 as +1 and 1 as −1. The ordered pair of check outcomes is the error syndrome.</p>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">Error</th><th scope=\"col\"><span data-math=\"inline\">Z_1Z_2</span></th><th scope=\"col\"><span data-math=\"inline\">Z_2Z_3</span></th><th scope=\"col\">Single-fault recovery</th></tr>\n</thead><tbody>\n<tr><td>None</td><td>+1</td><td>+1</td><td><span data-math=\"inline\">I</span></td></tr>\n<tr><td><span data-math=\"inline\">X_1</span></td><td>−1</td><td>+1</td><td><span data-math=\"inline\">X_1</span></td></tr>\n<tr><td><span data-math=\"inline\">X_2</span></td><td>−1</td><td>−1</td><td><span data-math=\"inline\">X_2</span></td></tr>\n<tr><td><span data-math=\"inline\">X_3</span></td><td>+1</td><td>−1</td><td><span data-math=\"inline\">X_3</span></td></tr>\n</tbody></table></div>\n<h3>3.2. What Does the Measurement Collapse?</h3>\n<p>For the middle-bit error, include both ancillas and look at the state just before measuring them.</p>\n<div data-math=\"display\">(\\alpha|010\\rangle+\\beta|101\\rangle)\\otimes|11\\rangle</div>\n<p>The ancillas carry the same record for both terms and cannot distinguish them. Measuring them and flipping the middle bit restores the state.</p>\n<div data-math=\"display\">X_2(\\alpha|010\\rangle+\\beta|101\\rangle)=\\alpha|000\\rangle+\\beta|111\\rangle</div>\n<p>If a coherent error creates a superposition of fault patterns with different syndromes, measurement selects a syndrome subspace. The relative phase of the logical branches inside that subspace can survive.</p>\n<figure id=\"quantum-computing-05-correction-figure\" data-qubit=\"correction\"></figure>"
    },
    {
      "id": "two-errors",
      "title": "4. What Happens When Two Errors Occur?",
      "html": "<p>Flip the first and third qubits together.</p>\n<div data-math=\"display\">X_1X_3|\\psi_L\\rangle=\\alpha|101\\rangle+\\beta|010\\rangle</div>\n<p>This gives exactly the syndrome of a single middle-bit error. A decoder that favors a single fault flips the middle bit.</p>\n<div data-math=\"display\">X_2X_1X_3|\\psi_L\\rangle=\\alpha|111\\rangle+\\beta|000\\rangle=X_L|\\psi_L\\rangle</div>\n<p>Both checks now return +1. We are back in the code space with a logical bit flip. The syndrome did not tell us the full history of the errors.</p>\n<p>Assume each data qubit flips independently with probability p in one round, and all other operations and measurements are perfect. Majority recovery fails on two or three flips.</p>\n<div data-math=\"display\">P_L=\\binom32p^2(1-p)+p^3=3p^2-2p^3</div>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">Physical error rate</th><th scope=\"col\">Logical error rate</th></tr>\n</thead><tbody>\n<tr><td>10%</td><td>2.8%</td></tr>\n<tr><td>5%</td><td>0.725%</td></tr>\n<tr><td>1%</td><td>0.0298%</td></tr>\n<tr><td>0.1%</td><td>0.0002998%</td></tr>\n</tbody></table></div>\n<p>The leading term is quadratic in p for small p. Measurement noise or correlated faults change the calculation behind this table.</p>"
    },
    {
      "id": "phase-flip",
      "title": "5. Phase-Flip Error",
      "html": "<p>What happens if an error preserves all the bits but changes a relative phase?</p>\n<div data-math=\"display\">Z_1|\\psi_L\\rangle=\\alpha|000\\rangle-\\beta|111\\rangle</div>\n<p>Both ZZ checks still give +1. A single Z error already acts as a logical phase flip in this code.</p>\n<p>A basis change helps. A Hadamard exchanges the roles of X and Z.</p>\n<div data-math=\"display\">HZH=X,\\qquad Z|+\\rangle=|-\\rangle,\\qquad Z|-\\rangle=|+\\rangle</div>\n<div data-math=\"display\">|0_L\\rangle=|+++\\rangle,\\qquad |1_L\\rangle=|---\\rangle</div>\n<p>In this encoding, XX checks locate a single phase flip. Now an X error can go unnoticed. To handle both, we need compatible checks that preserve the encoded information.</p>"
    },
    {
      "id": "surface",
      "title": "6. Surface Code",
      "html": "<p>A surface code places data on a two-dimensional lattice and repeatedly measures local checks. A stabilizer fixes every state in the code space.</p>\n<div data-math=\"display\">S_X(A)=\\prod_{i\\in A}X_i,\\qquad S_Z(B)=\\prod_{j\\in B}Z_j</div>\n<p>On one wire, reversing X and Z introduces a minus sign. Two checks that overlap on an even number of wires pick up an even number of signs and commute.</p>\n<div data-math=\"display\">S_X(A)S_Z(B)=(-1)^{|A\\cap B|}S_Z(B)S_X(A)</div>\n<p>X errors change the signs of overlapping Z checks and Z errors change X checks. Along a chain of errors, two flips may cancel at each interior check, leaving events only at the ends.</p>\n<p>Add X errors down one column in the patch below. Notice when all checks return to their original signs as the chain reaches the opposite boundary.</p>\n<figure id=\"quantum-computing-05-surface-figure\" data-qubit=\"surface\"></figure>\n<h3>6.1. Code Distance</h3>\n<p>The code distance is the minimum weight of a Pauli operator that acts nontrivially on the encoded information while evading all checks.</p>\n<div data-math=\"display\">t=\\left\\lfloor\\frac{d-1}{2}\\right\\rfloor</div>\n<p>With ideal syndrome information, a distance-d code can correct any error on at most t data qubits. Here is one square rotated patch with one ancilla per stabilizer.</p>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">Distance d</th><th scope=\"col\">Data <span data-math=\"inline\">d^2</span></th><th scope=\"col\">Ancillas <span data-math=\"inline\">d^2-1</span></th><th scope=\"col\">Total <span data-math=\"inline\">2d^2-1</span></th><th scope=\"col\">t</th></tr>\n</thead><tbody>\n<tr><td>3</td><td>9</td><td>8</td><td>17</td><td>1</td></tr>\n<tr><td>5</td><td>25</td><td>24</td><td>49</td><td>2</td></tr>\n<tr><td>7</td><td>49</td><td>48</td><td>97</td><td>3</td></tr>\n<tr><td>9</td><td>81</td><td>80</td><td>161</td><td>4</td></tr>\n</tbody></table></div>\n<p>Physical measurements can fail too, so decoders compare changes across several rounds. The table excludes extra patches and routing space needed for logical operations.</p>\n<h3>6.2. Lattice Surgery</h3>\n<p>How can two protected qubits interact? By changing which checks are measured along a shared boundary and repeating them for several rounds, we can obtain a joint logical parity.</p>\n<div data-math=\"display\">Z_L^{(1)}Z_L^{(2)}</div>\n<p>Start both logical qubits in the plus state. All four terms have equal amplitude.</p>\n<div data-math=\"display\">|+\\rangle_L|+\\rangle_L=\\frac{|00\\rangle_L+|01\\rangle_L+|10\\rangle_L+|11\\rangle_L}{2}</div>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">Logical parity</th><th scope=\"col\">Probability</th><th scope=\"col\">Ideal logical state after splitting</th></tr>\n</thead><tbody>\n<tr><td>+1</td><td>50%</td><td><span data-math=\"inline\">(|00\\rangle_L+|11\\rangle_L)/\\sqrt2</span></td></tr>\n<tr><td>−1</td><td>50%</td><td><span data-math=\"inline\">(|01\\rangle_L+|10\\rangle_L)/\\sqrt2</span></td></tr>\n</tbody></table></div>\n<p>Measuring only the parity has generated entanglement. This is the logical picture after accounting for any Pauli frame updates from merging and splitting the patches.</p>"
    },
    {
      "id": "discussion",
      "title": "7. Discussion",
      "html": "<p>I initially saw measurement as the central obstacle to error correction. Working through the example separated the information I wanted to protect from the information I needed to diagnose a fault.</p>\n<p>The pair 010 and 101 stayed with me. The check must leave these branches indistinguishable to preserve their superposition. That same ambiguity also lets different faults leave identical evidence.</p>\n<p>So far every readout has been a bit string. For the last post I want to return to a question about representation itself.</p>\n<blockquote><p>What changes when a continuous quantity such as position or momentum carries the variable we want to compute with?</p></blockquote>"
    }
  ],
  "sourceText": [
    {
      "title": "A Single Quantum Cannot Be Cloned",
      "detail": "William K. Wootters & Wojciech H. Zurek, Nature 299, 802–803 (1982)."
    },
    {
      "title": "Stabilizer Codes and Quantum Error Correction",
      "detail": "Daniel Gottesman, Caltech (1997)."
    },
    {
      "title": "Surface Codes: Towards Practical Large-Scale Quantum Computation",
      "detail": "Austin G. Fowler, Matteo Mariantoni, John M. Martinis & Andrew N. Cleland, Physical Review A 86, 032324 (2012)."
    },
    {
      "title": "Surface Code Quantum Computing by Lattice Surgery",
      "detail": "Dominic Horsman, Austin G. Fowler, Simon Devitt & Rodney Van Meter, New Journal of Physics 14, 123011 (2012)."
    }
  ]
};
