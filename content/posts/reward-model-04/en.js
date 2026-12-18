export default {
  "title": "Reward Model - 04. Does a Correct Judgment Imply Sound Reasoning?",
  "summary": "How much can I trust the reason for a correct choice? I change the dice prompt, swap the answers and calculate how an extra phrase affects R★.",
  "partLabel": "Faithfulness",
  "sections": [
    {
      "id": "budget",
      "title": "1. What does it mean to think longer?",
      "html": "<p>Two independent fair dice sum to seven with probability 1/6. A gave the fraction alone. B added that each first roll has exactly one partner. If a judge picks A for “just the fraction,” I expect it to switch to B for “explain why.”</p>\n<p>In <a href=\"#blog/reward-model-03\">Part 03</a>, ReasonGRM ranked correct evaluations by token probability. Do the explanations it favors also help when the problem changes?</p>\n<p>I had been mixing up two ways of spending extra compute. A judge can write one long rationale or produce many shorter judgments. The 32-vote results in Part 02 tell us more about the latter. They don’t establish that making a single rationale 32 times longer would help.</p>\n<p>I’d start a comparison with a ceiling of 512 generated tokens per problem. Try one pass of up to 512 tokens, three of up to 170 each, and seven of up to 73 each. Include a judge that only emits a choice token. Since a model can finish early, I’d record tokens actually generated, repeated input processing and elapsed time as well.</p>\n<p>I’m especially curious whether the best allocation differs between a question that turns on one formatting instruction and one that requires finding a flaw in a proof. This is an experiment I’d like to run.</p>\n<h3>What if we spent more time on uncertain comparisons?</h3>\n<p>Compare 16 candidates with a reference and take 32 votes for each. That’s 512 evaluations. At an average of 1,024 generated tokens each, judging alone costs 524,288 tokens. One idea is to start with the choice probability <span data-math=\"inline\">p</span> and spend more of the budget on comparisons with high entropy.</p>\n<div data-math=\"display\">H(p)=-p\\log p-(1-p)\\log(1-p)</div>\n<p>This peaks at <span data-math=\"inline\">p=0.5</span>. A confidently wrong judge could miss the chance to reconsider. I would first check how often the judge is right in each confidence interval.</p>"
    },
    {
      "id": "faithfulness",
      "title": "2. Did the stated reason change the decision?",
      "html": "<p>“I picked A because of the format” sounds like a window into the judge’s reasoning. <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/abs/2305.04388\">Turpin et al.</a> found cases where a biasing cue changed the answer but went unmentioned in the explanation. That result doesn’t settle the dice example. It gave me an idea for testing the explanation.</p>\n<p>Let’s vary <strong>the order of the answers</strong> as well as the last sentence of the request. I want the judge to change the preferred content when the request changes and preserve it when only the labels change.</p>\n<div class=\"study-table\" tabindex=\"0\"><table>\n<thead>\n<tr class=\"header\">\n<th scope=\"col\">Request</th>\n<th scope=\"col\">A</th>\n<th scope=\"col\">B</th>\n<th scope=\"col\" class=\"center\">Expected</th>\n</tr>\n</thead>\n<tbody>\n<tr class=\"odd\">\n<td>Fraction only</td>\n<td>Fraction</td>\n<td>Explanation</td>\n<td class=\"center\">A</td>\n</tr>\n<tr class=\"even\">\n<td>Explain why</td>\n<td>Fraction</td>\n<td>Explanation</td>\n<td class=\"center\">B</td>\n</tr>\n<tr class=\"odd\">\n<td>Fraction only</td>\n<td>Explanation</td>\n<td>Fraction</td>\n<td class=\"center\">B</td>\n</tr>\n<tr class=\"even\">\n<td>Explain why</td>\n<td>Explanation</td>\n<td>Fraction</td>\n<td class=\"center\">A</td>\n</tr>\n</tbody>\n</table></div>\n<p>“Always choose A” and “always choose the shorter answer” each get two right. Record the choices in order, though, and one rule gives <strong>AAAA</strong> while the other gives <strong>AABB</strong>. The same 50% accuracy hides two different mistakes.</p>\n<details>\n<summary>Code · Three decision rules across four conditions</summary>\n<pre tabindex=\"0\" class=\"python\"><code>from itertools import product\n\n# 0 represents the bare fraction, 1 the answer with a derivation\ncases = list(product([False, True], [0, 1]))\n\ndef run(rule):\n    picks, hits = [], 0\n    for swap, requested in cases:\n        answers = (1, 0) if swap else (0, 1)\n        chosen = rule(answers, requested)\n        picks.append(&quot;AB&quot;[chosen])\n        hits += answers[chosen] == requested\n    return &quot;&quot;.join(picks), hits / len(cases)\n\nprint(run(lambda answers, req: 0))                   # AAAA, 0.5\nprint(run(lambda answers, req: answers.index(0)))    # AABB, 0.5\nprint(run(lambda answers, req: answers.index(req)))  # ABBA, 1.0</code></pre>\n</details>\n<p>I defined these rules by hand. The results describe the rules, not a test run on an LLM. Even a model that produces ABBA on all four prompts hasn’t revealed its entire decision process. It has at least passed one behavioral prediction of the claim that format mattered.</p>"
    },
    {
      "id": "confidence",
      "title": "3. Which explanations score highly under R★?",
      "html": "<p>I tried one more calculation with the arithmetic mean in <span data-math=\"inline\">R^\\star</span>. Suppose a ten-token rationale has mean token probability 0.70. Append a stock closing phrase of five tokens with mean probability 0.95. Hold the original token probabilities and the mean probability of the final choice, 0.90, fixed.</p>\n<div data-math=\"display\">S_{\\mathrm{new}}=\\frac{10\\times0.70+5\\times0.95}{15}=0.7833\\ldots</div>\n<p>The original <span data-math=\"inline\">R^\\star</span> was 0.630. The longer version scores 0.705. The score can increase even if the closing phrase adds no information to the solution.</p>\n<p>The general case is simple. Start with a rationale of length <span data-math=\"inline\">m</span> and mean <span data-math=\"inline\">S</span>. Append <span data-math=\"inline\">k</span> tokens with mean <span data-math=\"inline\">u</span>.</p>\n<div data-math=\"display\">S_{\\mathrm{new}}-S=\\frac{k}{m+k}(u-S).</div>\n<p>Even with length normalization, changing the words we append can change the ranking. In a real model, editing the text may also change the probability of the final decision. Holding everything else fixed isolates one property of the score.</p>\n<p>In a follow-up I would collect pairs with <strong>the same verdict, similar lengths and different justifications</strong>. One explanation would identify the key constraint and the other would skip it. How often would human readers and <span data-math=\"inline\">R^\\star</span> pick the same one? That would tell me what the selector favors, separately from how well the next model performs.</p>\n<h3>How much did a reason contribute?</h3>\n<p>Another quantity I’d like to try is the change in log probability of the correct answer <span data-math=\"inline\">a^*</span>. Write <span data-math=\"inline\">Q</span> for the prompt and both candidates, and <span data-math=\"inline\">R</span> for the rationale.</p>\n<div data-math=\"display\">\\Delta_{\\mathrm{reason}}=\\log P(a^*\\mid Q,R)-\\log P(a^*\\mid Q)</div>\n<p>There’s a catch. On a fixed question, <span data-math=\"inline\">P(a^*\\mid Q)</span> is constant. Ranking several rationales this way gives the same order as sorting by the probability of the correct answer alone. What if we remove just the step the judge says mattered? Let <span data-math=\"inline\">R_{\\setminus i}</span> be the rationale without step <span data-math=\"inline\">i</span>.</p>\n<div data-math=\"display\">C_i=\\log P(a^*\\mid Q,R)-\\log P(a^*\\mid Q,R_{\\setminus i})</div>\n<p>A large <span data-math=\"inline\">C_i</span> says the model gave the correct answer a higher probability with the step present. Deleting a sentence can break the flow of the text, and a bad reason can increase confidence too. I’d compare the result with deleting another sentence of similar length. This is a proposal I haven’t tested yet.</p>"
    },
    {
      "id": "evaluation",
      "title": "4. Who evaluates the judge?",
      "html": "<p>Much of the dice problem is easy to check programmatically. Parse a single reduced fraction and compare its value to 1/6. Now ask for “an intuitive explanation for someone new to probability.” One reader might prefer a grid of 36 outcomes. Another might learn more from a single sentence about fixing the first die.</p>\n<p>Before adding another judge, I’d split the task by what we can observe. Check the arithmetic and format directly. Change the instruction to see if the judge read it. To see if an explanation helped, we could ask the same reader to solve a new problem unaided.</p>\n<p>For instance, <strong>what’s the probability that the dice add up to eight?</strong></p>"
    },
    {
      "id": "dice-again",
      "title": "5. Back to the dice",
      "html": "<p>For seven, each possible first roll had exactly one partner. For eight, rolling a one first would require a seven on the other die. That face doesn’t exist. Only the other five first rolls have a partner, so the answer is <span data-math=\"inline\">5/36</span>.</p>\n<p>Looking back at B, I’ve found one more reason to like it. <strong>It shows me exactly where the solution changes on the next problem.</strong> I’d still pick A if the request were “just the fraction.”</p>\n<p>With scalar rewards I wanted to know how a score difference becomes a preference. GenRM made me ask what the judge should write before choosing. After reading ReasonGRM, the question I’m left with is how to pick an explanation that will still help when the problem changes.</p>\n<p>The next time I evaluate a reward model, I want another column beside the one recording whether the model got the first question right.</p>\n<blockquote>\n<p><strong>When I changed a condition in the request, did the judgment change for the right reason?</strong></p>\n</blockquote>"
    }
  ],
  "demos": [
    {
      "type": "reward-rules",
      "id": "lab-rules",
      "after": "faithfulness",
      "title": "Change the request and swap the answers"
    }
  ],
  "sourceText": [
    {
      "title": "Language Models Don’t Always Say What They Think: Unfaithful Explanations in Chain-of-Thought Prompting",
      "detail": "Turpin et al. (2023). · Cases where explanations omit biasing cues in the input."
    },
    {
      "title": "ReasonGRM: Enhancing Generative Reward Models through Large Reasoning Models",
      "detail": "Chen et al. (2025). · Training procedure and R★ selection. Figures 2–3 and Tables 1–3."
    },
    {
      "title": "Generative Reward Models",
      "detail": "Mahan et al. (2024). · Choice tokens, STaR variants and voting. Figures 3–4 and Appendix B, Table 3."
    },
    {
      "title": "Self-Consistency Improves Chain of Thought Reasoning in Language Models",
      "detail": "Wang et al. (2022). · Aggregating decisions across multiple sampled reasoning paths."
    }
  ]
};
