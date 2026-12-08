export default {
  title: "COAST: Should We Count Paths or End States?",
  summary: "Counting distinct ending boards changes the decision rule. Getting a batch of winning samples raises a different question.",
  sections: [
    { id: "weighting", title: "One board, two paths", html: `
<p>Suppose I am scoring a move by looking at the boards a game could end on. Two legal continuations reach the same win, and a third reaches a different terminal board that is not a win. If I weight complete move histories equally, two of the three histories win. If I weight distinct terminal boards equally, one of the two boards wins. Both answers are correct; they are answers to different questions.</p>
        <figure class="field-figure">
          <svg viewBox="0 0 640 224" role="img" aria-labelledby="coast-figure-title coast-figure-desc">
            <title id="coast-figure-title">Three histories reach two terminal boards</title>
            <desc id="coast-figure-desc">Histories one and two reach winning board A. History three reaches non-winning board B. The winning share is two thirds by history and one half by distinct board.</desc>
            <g fill="var(--surface)" stroke="var(--ink)" stroke-width="2.5">
              <path d="M28 22H196L201 64H27ZM29 91H198L200 133H27ZM28 160H197L200 202H29Z"/>
              <path d="M399 47H616L614 92H396ZM399 161H613L615 204H396Z"/>
            </g>
            <g fill="none" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
              <path d="M210 44Q303 40 385 62m-11-9 11 9-14 3M210 111Q309 118 384 79m-14 0 14 0-7 11M210 180H384m-10-7 10 7-10 7"/>
            </g>
            <g fill="var(--ink)" font-family="system-ui, sans-serif" font-size="21" font-weight="700" text-anchor="middle">
              <text x="114" y="51">History 1</text><text x="114" y="120">History 2</text><text x="114" y="189">History 3</text>
              <text x="505" y="78">Board A · Win</text><text x="505" y="190">Board B · No win</text>
            </g>
          </svg>
          <figcaption><strong>Toy example.</strong> The win gets a weight of 2/3 by history, or 1/2 by distinct terminal board.</figcaption>
        </figure>
        <p>COAST makes the second weighting explicit. For each candidate first move, it counts a reachable terminal board once, however many move orders get there, and stops each continuation when the game first ends. This is not a model of how a particular opponent plays, or a substitute for minimax, which chooses moves against optimal opposition.</p>
    ` },
    { id: "decision", title: "A decision rule you can test classically", html: `
<p>I checked the scoring rule across all <strong>4,520 reachable nonterminal tic-tac-toe boards</strong>. With a win scored as 1 and all other outcomes as 0, choosing a highest-scoring move (breaking ties uniformly) agreed with minimax on <strong>91.36%</strong> of boards in expectation, versus <strong>88.13%</strong> with equal weight per complete history. That is one setting, not a universal ranking. In sampled Gomoku endgames, distinct-board weighting improved the ranking comparison but reduced accuracy when moves were sampled in proportion to their scores.</p>
        <p>Those are properties of the score and how it is used. No quantum circuit is needed to observe those differences.</p>
    ` },
    { id: "sampling", title: "A second question: how to get a winning batch", html: `
<p>The quantum part asks how to prepare a distribution that reflects the distinct-board rule, then sample marked outcomes such as wins. I compared applying amplitude amplification directly with adding a coherent filter before amplification. Filtering can lower failure for a single draw, but it also adds operations. Both routes use pilot measurements to choose the amplification settings. Reusing a pilot for a whole batch means the draws share any calibration error, so a good one-draw result is not enough.</p>
        <p>In a noiseless gate-count comparison on <strong>11 selected Gomoku endgames</strong>, 10 had a marked winning outcome. On each board, both routes had the same pilot-budget ceiling: the cost of 8,192 filtered pilot runs. To qualify, a route had to give at least a 99% chance that <em>every</em> requested output was marked. Here is what happened on those 10 boards.</p>
        <dl class="field-results">
          <div><dt>1 or 10 outputs</dt><dd>Direct amplification was the cheapest eligible route on all 10 boards.</dd></div>
          <div><dt>1,000 outputs</dt><dd>Direct amplification was the cheapest eligible option on four boards. On four others, only filtering met the target. Neither route qualified on the other two.</dd></div>
        </dl>
    ` },
    { id: "next", title: "The open question", html: `
<p>The crossover is conditional on the board, the pilot budget, and the number of outputs. The comparison counts expected controlled-NOT gates, including calibration; it is not measured runtime, a hardware result, or a speedup over a classical solver. And the 11 positions were deliberately selected to span starting win probabilities, not to estimate how often either route wins in arbitrary endgames.</p>
        <p>What I want to test next is how reliably you can choose the cheaper route without already knowing the marked probability. That seems more useful than declaring either route the default.</p>
    ` },
  ],
};
