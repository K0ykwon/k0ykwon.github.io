export default {
  "title": "Reward Model - 01. How Do Reward Models Learn Human Preferences?",
  "summary": "One sentence in a prompt can reverse the ranking of two answers. How can a reward model learn a score from comparisons that only record who won?",
  "partLabel": "Preferences",
  "sections": [
    {
      "id": "dice",
      "title": "1. Two correct answers, one choice",
      "html": "<blockquote>\n<p>I roll two fair six-sided dice independently. What is the probability that they add up to seven? <strong>Give just the reduced fraction.</strong></p>\n</blockquote>\n<p><strong>A</strong>　1/6</p>\n<p><strong>B</strong>　Whatever the first die shows, exactly one face of the second die makes the sum seven. The probability is therefore 1/6.</p>\n<p>I’d pick A. B gets the math right, too, but I asked for a fraction on its own. Now keep both answers and change only the last sentence of the question.</p>\n<blockquote>\n<p><strong>Explain why, without listing all 36 outcomes.</strong></p>\n</blockquote>\n<p>Now I’d pick B. One sentence has reversed the ranking.</p>\n<p>Suppose a judge picked A on the first prompt and gave this explanation.</p>\n<blockquote>\n<p>A is more concise. Short answers are better for math problems.</p>\n</blockquote>\n<p>I agree with the choice. I hesitate to teach the explanation to another model. Follow that rule and you’d pick A the second time as well.</p>\n<p>When I went back to the slides from a seminar I gave in July 2025, I kept coming back to one question. <strong>If a reward model picks the right answer, how much does that tell me about its reasons?</strong> Given several explanations for the same choice, which one would I want the next model to learn?</p>\n<p>I reread <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/abs/2410.12832\">Generative Reward Models</a> and <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/abs/2506.16712\">ReasonGRM</a> with that question in mind. The first paper trains a judge on explanations it writes itself. The second ranks those explanations. Before getting to either, I wanted to understand what we can learn from a choice alone.</p>"
    },
    {
      "id": "pretraining",
      "title": "2. What pretraining predicts",
      "html": "<p>What comes after “The probability that the dice add up to seven is”? A worksheet might leave a blank. An answer key might continue with “1/6.” A forum thread might offer a surprisingly convincing mistake.</p>\n<p>An autoregressive language model learns to give the next token in the observed text a high probability given the preceding tokens. For a sequence <span data-math=\"inline\">w_1,\\ldots,w_T</span>, the loss is</p>\n<div data-math=\"display\">\\mathcal L_{\\mathrm{LM}}=-\\sum_{t=1}^{T}\\log p_\\theta(w_t\\mid w_{&lt;t}).</div>\n<p>A model can learn both how to solve a problem and how to continue a plausible but incorrect solution. To show it which behavior a user wants, we can change the examples we train it on.</p>"
    },
    {
      "id": "sft",
      "title": "3. What supervised fine-tuning shows the model",
      "html": "<p>Supervised fine-tuning (SFT) pairs a request <span data-math=\"inline\">x</span> with a demonstration <span data-math=\"inline\">y</span>. We could pair “just the fraction” with A and “explain why” with B. If we compute the loss only on response tokens, we get</p>\n<div data-math=\"display\">\\mathcal L_{\\mathrm{SFT}}=-\\sum_{t=1}^{|y|}\\log \\pi_\\theta(y_t\\mid x,y_{&lt;t}).</div>\n<p>Here <span data-math=\"inline\">\\pi_\\theta</span> is the policy, the model’s distribution over the next token. The resemblance to pretraining is striking. The difference lies in which continuations we ask the model to imitate and under what conditions.</p>\n<p>Now imagine a different data source. Nobody wrote a demonstration. Someone read two model outputs and marked “For this question I prefer A.” We could use A as an SFT target, but then we would lose the information that it beat B. <strong>How can we train on the comparison itself?</strong></p>"
    },
    {
      "id": "feedback",
      "title": "4. How feedback changes the policy",
      "html": "<p>I find it useful to break the <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/abs/2203.02155\">InstructGPT</a> pipeline into four steps.</p>\n<ol type=\"1\">\n<li>Fine-tune a language model on demonstrations.</li>\n<li>Sample several answers to each request and ask people to rank them.</li>\n<li>Train a reward model (RM) to predict the rankings.</li>\n<li>Use the RM to score new answers and use those scores to improve the policy that writes them.</li>\n</ol>\n<p>The feedback may come from people (RLHF) or from AI systems (RLAIF). <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/abs/2212.08073\">Constitutional AI</a> illustrates how the two can coexist across evaluation criteria. <strong>Who supplies the preferences</strong> and <strong>how we model them</strong> are separate design decisions.</p>\n<p>In step 4 the policy might discover a phrase that earns extra points and repeat it far too often. One way to limit drift is to charge the policy for moving away from a reference <span data-math=\"inline\">\\pi_{\\mathrm{ref}}</span>. For a fixed prompt <span data-math=\"inline\">x</span>, consider this objective.</p>\n<div data-math=\"display\">J_x(\\theta)=\n\\mathbb E_{y\\sim\\pi_\\theta(\\cdot\\mid x)}[r_\\phi(x,y)]\n-\\beta D_{\\mathrm{KL}}\\!\\left(\\pi_\\theta(\\cdot\\mid x)\\,\\Vert\\,\\pi_{\\mathrm{ref}}(\\cdot\\mid x)\\right).</div>\n<p>The first term is the average score from the RM. The second measures how far the policy has moved from the reference. A larger <span data-math=\"inline\">\\beta</span> makes the same shift more expensive. <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/abs/1707.06347\">PPO</a> is one algorithm we can use to update the policy. I’ll return to the distinction between an objective and an update rule when I get to GRPO in Part 03.</p>\n<details>\n<summary>Derivation · Why log probabilities appear in the KL penalty</summary>\n<p>Substitute the autoregressive factorization into the definition of KL divergence. Both expectations below are over responses drawn from the current policy.</p>\n<div data-math=\"display\">D_{\\mathrm{KL}}(\\pi_\\theta\\Vert\\pi_{\\mathrm{ref}})\n=\\mathbb E_y\\!\\left[\\log\\frac{\\pi_\\theta(y\\mid x)}{\\pi_{\\mathrm{ref}}(y\\mid x)}\\right]\n=\\mathbb E_y\\!\\left[\\sum_t\\log\n\\frac{\\pi_\\theta(y_t\\mid x,y_{&lt;t})}{\\pi_{\\mathrm{ref}}(y_t\\mid x,y_{&lt;t})}\\right].</div>\n<p>The sum of log ratios for one particular answer can be negative. The expectation over the full distribution is nonnegative. The reference policy here also serves a different purpose from the old policy used in PPO’s probability ratio.</p>\n</details>"
    },
    {
      "id": "pairs",
      "title": "5. A preference without a score",
      "html": "<p>Write the first preference as <span data-math=\"inline\">(x,y_w,y_l)</span>. The subscripts <span data-math=\"inline\">w</span> and <span data-math=\"inline\">l</span> stand for the chosen and rejected responses. Here <span data-math=\"inline\">y_w=A</span> and <span data-math=\"inline\">y_l=B</span>. We have no numerical grade for A and no record of how close the call was.</p>\n<p>A <em>pointwise</em> model scores one response at a time. A <em>pairwise</em> comparison records the order of two responses. The two fit together neatly. We can score each answer separately and train the difference between those scores to predict the winner.</p>"
    },
    {
      "id": "head",
      "title": "6. A scalar reward head",
      "html": "<p>One common implementation concatenates the prompt and response, passes them through a Transformer, takes the hidden state <span data-math=\"inline\">h_\\phi(x,y)\\in\\mathbb R^d</span> at the last non-padding token, and applies a linear layer.</p>\n<div data-math=\"display\">r_\\phi(x,y)=\\mathbf w^\\top h_\\phi(x,y)+b.</div>\n<p>Suppose the score for A is 1.2 and the score for B is 0.2. A is ahead, but how strongly does the model favor it?</p>\n<details>\n<summary>PyTorch · A reward head on the final valid token</summary>\n<pre tabindex=\"0\" class=\"python\"><code>import torch\nfrom torch import nn\nfrom torch.nn import functional as F\n\nclass RewardModel(nn.Module):\n    def __init__(self, backbone, hidden_size):\n        super().__init__()\n        self.backbone = backbone\n        self.head = nn.Linear(hidden_size, 1)\n\n    def forward(self, input_ids, attention_mask):\n        hidden = self.backbone(\n            input_ids=input_ids,\n            attention_mask=attention_mask,\n        ).last_hidden_state\n        # Each example needs at least one valid token.\n        pos = torch.arange(hidden.size(1), device=hidden.device)\n        last = pos[None, :].masked_fill(~attention_mask.bool(), -1)\n        rows = torch.arange(hidden.size(0), device=hidden.device)\n        return self.head(hidden[rows, last.amax(dim=1)]).squeeze(-1)\n\ndef ranking_loss(chosen, rejected):\n    return -F.logsigmoid(chosen - rejected).mean()</code></pre>\n</details>"
    },
    {
      "id": "ranking",
      "title": "7. The Bradley–Terry model and ranking loss",
      "html": "<p>The <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://doi.org/10.1093/biomet/39.3-4.324\">Bradley–Terry model</a> assigns each candidate a positive strength <span data-math=\"inline\">s_A,s_B</span>. The probability that A wins is its share of their combined strength. Since our scores can be negative, let <span data-math=\"inline\">s_i=e^{r_i}</span>.</p>\n<div data-math=\"display\">P_\\phi(A\\succ B\\mid x)\n=\\frac{e^{r_A}}{e^{r_A}+e^{r_B}}\n=\\frac{1}{1+e^{-(r_A-r_B)}}\n=\\sigma(r_A-r_B).</div>\n<p>A margin of one gives A a predicted win probability of about 73.1%. <strong>We haven’t asked a hundred people and seen 73 of them choose A.</strong> To interpret this number as a frequency, we would need to check calibration against actual choices.</p>\n<p>Put the winner first in each training pair and write <span data-math=\"inline\">\\Delta=r_w-r_l</span>. Assigning the observed choice a high probability amounts to minimizing the following loss.</p>\n<div data-math=\"display\">\\ell(\\Delta)=-\\log\\sigma(\\Delta)=\\log(1+e^{-\\Delta}).</div>\n<div class=\"study-table\" tabindex=\"0\"><table>\n\n<thead>\n<tr class=\"header\">\n<th scope=\"col\">Winner’s score minus loser’s score</th>\n<th scope=\"col\" class=\"num\">Probability assigned to the winner</th>\n<th scope=\"col\" class=\"num\">Loss</th>\n</tr>\n</thead>\n<tbody>\n<tr class=\"odd\">\n<td>−1</td>\n<td class=\"num\">26.9%</td>\n<td class=\"num\">1.313</td>\n</tr>\n<tr class=\"even\">\n<td>0</td>\n<td class=\"num\">50.0%</td>\n<td class=\"num\">0.693</td>\n</tr>\n<tr class=\"odd\">\n<td>+1</td>\n<td class=\"num\">73.1%</td>\n<td class=\"num\">0.313</td>\n</tr>\n</tbody>\n</table></div>\n<p>Here’s a useful consequence. Change the scores to 11.2 and 10.2. Neither the probability nor the loss moves. A single comparison cannot tell us whether two excellent answers were close or two terrible answers were close.</p>\n<details>\n<summary>Derivation · The gradient and the missing zero point</summary>\n<p>With <span data-math=\"inline\">N</span> conditionally independent comparisons the likelihood of the observed preferences is <span data-math=\"inline\">\\prod_{i=1}^{N}\\sigma(\\Delta_i)</span>. Take the negative logarithm and divide by <span data-math=\"inline\">N</span> to get the average loss.</p>\n<div data-math=\"display\">\\mathcal L_{\\mathrm{RM}}=-\\frac1N\\sum_{i=1}^{N}\\log\\sigma(\\Delta_i),\n\\qquad\n\\frac{\\partial\\ell}{\\partial\\Delta}=\\sigma(\\Delta)-1.</div>\n<p>The more confidently the model gets the order wrong, the larger the gradient pushing the margin up. When the winner is already well ahead, the gradient approaches zero.</p>\n<p>Adding the same <span data-math=\"inline\">c(x)</span> to every response gives <span data-math=\"inline\">\\tilde r(x,y)=r(x,y)+c(x)</span>, with identical preference probabilities. The offset can even differ between prompts. This is one reason I’m cautious about comparing raw reward values across questions. The common bias <span data-math=\"inline\">b</span> in the linear head cancels out, too.</p>\n</details>\n<details>\n<summary>Code · A stable loss for large score gaps</summary>\n<pre tabindex=\"0\" class=\"python\"><code>from math import exp, log1p\n\ndef pair_loss(chosen, rejected):\n    z = rejected - chosen\n    return max(z, 0.0) + log1p(exp(-abs(z)))\n\nprint(round(pair_loss(1.2, 0.2), 4))    # 0.3133\nprint(round(pair_loss(11.2, 10.2), 4))  # 0.3133\nprint(pair_loss(-1000, 1000))            # 2000.0</code></pre>\n<p>In PyTorch, the same calculation for two batches of scores with matching shapes is <code>torch.nn.functional.softplus(rejected - chosen).mean()</code>.</p>\n</details>"
    },
    {
      "id": "limits",
      "title": "8. What does the scalar leave out?",
      "html": "<p>I initially wondered whether one number was too little to distinguish “just the fraction” from “explain why.” Then I noticed <span data-math=\"inline\">x</span> in the equation. Change the request and the same answer can receive a different score. <strong>A scalar RM can handle the dice example.</strong></p>\n<p>So what does the structure restrict? Fix one prompt and add a response C. If A beats B with probability above 50% and B beats C with probability above 50%, then <span data-math=\"inline\">r_A&gt;r_B&gt;r_C</span>. There is no way for C to beat A with probability above 50% as well. Such cycles can arise when we aggregate the votes of people with different priorities.</p>\n<p>There’s a separate issue with the data. If longer answers usually win, the model can learn to use length as a cue for helpfulness. A request like “just the fraction” may be rare in training, and the same cue can fail out of distribution. Collecting more human judgments costs time. Asking an AI judge introduces its preferences and mistakes.</p>\n<p>Now put the policy back in the loop. If every extra sentence earns points, the policy can learn to write longer answers. The user is still waiting for a fraction. Exploiting a flaw in the proxy in this way is one form of reward hacking. <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/abs/2210.10760\">Gao et al.</a> studied how performance can deteriorate as we optimize a proxy reward more aggressively.</p>\n<p>I want to change the order of operations. <strong>What if a model reads both answers in the same context and names the winner directly?</strong></p>"
    }
  ],
  "demos": [
    {
      "type": "reward-margin",
      "id": "lab-margin",
      "after": "ranking",
      "title": "From score gap to win probability"
    }
  ],
  "sourceText": [
    {
      "title": "Training Language Models to Follow Instructions with Human Feedback",
      "detail": "Ouyang et al. (2022). · Demonstrations, comparisons, reward modeling and PPO."
    },
    {
      "title": "Constitutional AI: Harmlessness from AI Feedback",
      "detail": "Bai et al. (2022). · Combining AI feedback guided by principles with human feedback."
    },
    {
      "title": "Proximal Policy Optimization Algorithms",
      "detail": "Schulman et al. (2017). · Policy probability ratios and the clipped surrogate objective."
    },
    {
      "title": "Rank Analysis of Incomplete Block Designs: The Method of Paired Comparisons",
      "detail": "Bradley & Terry (1952). · Pairwise comparison probabilities from relative strengths."
    },
    {
      "title": "Scaling Laws for Reward Model Overoptimization",
      "detail": "Gao et al. (2022). · How quality can decline under sustained optimization of proxy rewards."
    },
    {
      "title": "Generative Reward Models",
      "detail": "Mahan et al. (2024). · Choice tokens, STaR variants and voting. Figures 3–4 and Appendix B, Table 3."
    },
    {
      "title": "ReasonGRM: Enhancing Generative Reward Models through Large Reasoning Models",
      "detail": "Chen et al. (2025). · Training procedure and R★ selection. Figures 2–3 and Tables 1–3."
    }
  ]
};
