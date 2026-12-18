export default {
  "title": "Reward Model - 01. Reward Model은 어떻게 인간의 선호도를 학습하는가?",
  "summary": "같은 두 답변도 질문의 마지막 한 문장에 따라 순위가 바뀐다. 승패만 기록한 데이터로 보상 점수를 학습하는 과정을 Bradley–Terry 모델부터 따라가 본다.",
  "partLabel": "선호 학습",
  "sections": [
    {
      "id": "dice",
      "title": "1. 답은 같은데, 어느 쪽이 더 좋을까?",
      "html": "<blockquote>\n<p>공정한 육면체 주사위 두 개를 독립적으로 던졌다. 두 눈의 합이 7일 확률은? <strong>기약분수 하나만 써 줘.</strong></p>\n</blockquote>\n<p><strong>A</strong>　1/6</p>\n<p><strong>B</strong>　첫 번째 주사위가 몇이든 합이 7이 되려면 두 번째 주사위에서 나와야 하는 눈은 하나뿐이다. 따라서 확률은 1/6이다.</p>\n<p>나는 A를 고르겠다. B의 풀이도 맞지만, 분수 하나만 달라고 했으니까. 이번에는 두 답변을 그대로 두고 질문의 마지막 문장만 바꿔 보자.</p>\n<blockquote>\n<p><strong>경우의 수를 36개 다 나열하지 말고, 왜 그런지 설명해 줘.</strong></p>\n</blockquote>\n<p>이제는 B다. 바뀐 건 한 문장인데 순위가 뒤집혔다.</p>\n<p>그런데 첫 번째 질문에서 A를 고른 평가 모델이 이렇게 설명했다면 어떨까?</p>\n<blockquote>\n<p>A가 더 간결하다. 수학 문제에는 짧은 답이 좋다.</p>\n</blockquote>\n<p>첫 번째 선택에는 동의한다. 이 설명을 다음 학습에 써도 될지는 망설여진다. 저 기준대로라면 두 번째 질문에서도 A를 고를 테니까.</p>\n<p>2025년 7월 세미나에서 Reward Model을 다뤘다. 발표 자료를 다시 읽다가 한 가지가 걸렸다. <strong>평가 모델이 답을 맞혔다는 사실로, 그 모델의 판단 근거까지 믿을 수 있을까?</strong> 더 구체적으로는 같은 답을 고른 여러 근거 중 무엇을 다음 모델에 가르쳐야 할까?</p>\n<p>이 질문을 따라 <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/abs/2410.12832\">Generative Reward Models</a>와 <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/abs/2506.16712\">ReasonGRM</a>을 다시 읽었다. 앞의 논문은 평가 모델이 스스로 쓴 설명을 학습에 활용한다. 뒤의 논문은 그렇게 얻은 설명들 사이에 다시 순위를 매긴다. 이번 글에서는 그 출발점인 선호 한 건에서 무엇을 배울 수 있는지부터 살펴보자.</p>"
    },
    {
      "id": "pretraining",
      "title": "2. Pre-training에서 모델이 맞히는 것",
      "html": "<p>“두 눈의 합이 7일 확률은” 다음에 무엇이 올까? 문제집이라면 물음표가, 해설지라면 “1/6이다”가 이어질 법하다. 질의응답 게시판이라면 엉뚱한 풀이도 등장할 수 있다.</p>\n<p>자기회귀 언어 모델은 앞에 나온 토큰을 바탕으로 실제 텍스트의 다음 토큰에 높은 확률을 주도록 학습한다. 토큰열을 <span data-math=\"inline\">w_1,\\ldots,w_T</span>라고 쓰면 손실은 다음과 같다.</p>\n<div data-math=\"display\">\\mathcal L_{\\mathrm{LM}}=-\\sum_{t=1}^{T}\\log p_\\theta(w_t\\mid w_{&lt;t}).</div>\n<p>이렇게 학습한 모델은 문제를 풀 수도 있고 그럴듯한 오답을 이어 쓸 수도 있다. 그중 어떤 행동을 사용자가 원했는지 알려 주려면 학습 예시를 다르게 구성해야 한다.</p>"
    },
    {
      "id": "sft",
      "title": "3. SFT에서 보여 주는 것",
      "html": "<p>지도 미세 조정(Supervised Fine-Tuning, SFT)에서는 요청 <span data-math=\"inline\">x</span>와 모범 응답 <span data-math=\"inline\">y</span>를 짝지어 준다. ‘분수 하나만’이라는 요청에는 A를, ‘왜 그런지’라는 요청에는 B를 붙이는 식이다. 응답 부분에만 손실을 주는 설정이라면 다음처럼 쓸 수 있다.</p>\n<div data-math=\"display\">\\mathcal L_{\\mathrm{SFT}}=-\\sum_{t=1}^{|y|}\\log \\pi_\\theta(y_t\\mid x,y_{&lt;t}).</div>\n<p>여기서 <span data-math=\"inline\">\\pi_\\theta</span>는 모델이 다음 토큰을 고르는 확률 분포, 즉 정책이다. 사전 학습과 수식이 꽤 닮았다. 달라진 건 어떤 문장을 어떤 맥락에서 따라 쓰게 하느냐다.</p>\n<p>이제 조금 다른 데이터를 생각해 보자. 누군가 모범 답안을 새로 쓰지는 않았지만, 모델이 쓴 두 답을 읽고 “이 질문에는 A 쪽이 낫다”라고 표시해 뒀다. A를 SFT 예시로 쓰면 간단하다. 다만 그렇게 하면 A와 경쟁했던 B가 무엇이었는지는 사라진다. <strong>두 답변 사이의 차이까지 학습하려면 어떻게 해야 할까?</strong></p>"
    },
    {
      "id": "feedback",
      "title": "4. 피드백을 받아 답변을 바꾸는 과정",
      "html": "<p><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/abs/2203.02155\">InstructGPT</a>의 학습 과정을 단순화하면 다음과 같다.</p>\n<ol type=\"1\">\n<li>모범 답변으로 언어 모델을 미세 조정한다.</li>\n<li>같은 요청에 대해 여러 답변을 생성하고 사람이 순위를 매긴다.</li>\n<li>이 순위를 예측하도록 보상 모델(Reward Model, RM)을 학습한다.</li>\n<li>언어 모델이 새로 생성한 답변을 RM으로 채점하고, 그 점수를 이용해 답변을 쓰는 정책을 개선한다.</li>\n</ol>\n<p>이때 피드백을 사람이 제공하면 RLHF(Reinforcement Learning from Human Feedback), AI가 제공하면 RLAIF(Reinforcement Learning from AI Feedback)라고 부른다. 실제로는 <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/abs/2212.08073\">Constitutional AI</a>처럼 평가 항목에 따라 두 종류의 피드백을 함께 쓸 수도 있다. <strong>누가 선호를 표시했는가</strong>와 <strong>그 선호를 어떤 구조의 모델로 학습하는가</strong>는 별개의 선택이다.</p>\n<p>4번에서 보상 점수를 최대화하기만 하면 점수를 잘 받는 표현을 과도하게 반복할 수도 있다. 그래서 기준 정책 <span data-math=\"inline\">\\pi_{\\mathrm{ref}}</span>에서 너무 멀어지는 데 비용을 부과한다. 질문 <span data-math=\"inline\">x</span> 하나에 대한 목표를 다음처럼 적어 보자.</p>\n<div data-math=\"display\">J_x(\\theta)=\n\\mathbb E_{y\\sim\\pi_\\theta(\\cdot\\mid x)}[r_\\phi(x,y)]\n-\\beta D_{\\mathrm{KL}}\\!\\left(\\pi_\\theta(\\cdot\\mid x)\\,\\Vert\\,\\pi_{\\mathrm{ref}}(\\cdot\\mid x)\\right).</div>\n<p>첫 항은 RM이 준 평균 점수다. 두 번째 항은 기준 정책과의 분포 차이를 측정한다. <span data-math=\"inline\">\\beta</span>가 크면 같은 보상 개선을 위해 정책을 크게 바꾸기가 더 부담스럽다. <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/abs/1707.06347\">PPO</a>는 이런 목표를 두고 정책을 조금씩 갱신할 때 쓸 수 있는 알고리즘이다. 3편에서 볼 GRPO와 비교하기 위해 이 구분을 기억해 두자.</p>\n<details>\n<summary>수식 노트 · 기준 정책과 비교하면 왜 로그 확률의 차이가 나올까?</summary>\n<p>KL 발산의 정의에 자기회귀 분해를 대입하면 된다. 아래의 기댓값은 모두 현재 정책에서 뽑은 응답에 대한 것이다.</p>\n<div data-math=\"display\">D_{\\mathrm{KL}}(\\pi_\\theta\\Vert\\pi_{\\mathrm{ref}})\n=\\mathbb E_y\\!\\left[\\log\\frac{\\pi_\\theta(y\\mid x)}{\\pi_{\\mathrm{ref}}(y\\mid x)}\\right]\n=\\mathbb E_y\\!\\left[\\sum_t\\log\n\\frac{\\pi_\\theta(y_t\\mid x,y_{&lt;t})}{\\pi_{\\mathrm{ref}}(y_t\\mid x,y_{&lt;t})}\\right].</div>\n<p>한 응답에서 계산한 로그 비율의 합은 음수일 수도 있다. 음이 아닌 값이 보장되는 것은 전체 분포에 대해 기댓값을 취한 KL 발산이다. 이 기준 정책은 3편에서 PPO의 업데이트 폭을 계산할 때 등장할 직전 정책과 역할이 다르다.</p>\n</details>"
    },
    {
      "id": "pairs",
      "title": "5. 데이터에는 대개 몇 점인지 적혀 있지 않다",
      "html": "<p>첫 번째 질문에 대한 선호 한 건을 <span data-math=\"inline\">(x,y_w,y_l)</span>로 기록하자. 아래첨자 <span data-math=\"inline\">w</span>는 선택된 응답, <span data-math=\"inline\">l</span>은 선택되지 않은 응답이다. 여기서는 <span data-math=\"inline\">y_w=A</span>, <span data-math=\"inline\">y_l=B</span>다. A에 몇 점을 줬는지, 얼마나 큰 차이로 이겼는지는 모른다.</p>\n<p>한 답변씩 채점하는 방식을 <em>pointwise</em>, 한 쌍의 순서를 다루는 방식을 <em>pairwise</em>라고 부른다. 둘은 한 모델 안에서도 만난다. 답변 하나씩 점수를 낸 뒤, 두 점수의 차이로 어느 답변이 선택됐는지 학습할 수 있다.</p>"
    },
    {
      "id": "head",
      "title": "6. 스칼라 보상 헤드",
      "html": "<p>한 가지 흔한 구현은 질문과 응답을 이어 붙여 Transformer에 넣고, 마지막 유효 토큰에 해당하는 은닉 상태 <span data-math=\"inline\">h_\\phi(x,y)\\in\\mathbb R^d</span>를 꺼내 선형층에 통과시키는 것이다.</p>\n<div data-math=\"display\">r_\\phi(x,y)=\\mathbf w^\\top h_\\phi(x,y)+b.</div>\n<p>A를 넣었더니 1.2, B를 넣었더니 0.2가 나왔다고 하자. A가 앞선다는 건 알겠다. 그렇다면 모델이 A의 승리를 얼마나 확신한다고 읽어야 할까?</p>\n<details>\n<summary>PyTorch · 마지막 유효 토큰에 보상 헤드 연결하기</summary>\n<pre tabindex=\"0\" class=\"python\"><code>import torch\nfrom torch import nn\nfrom torch.nn import functional as F\n\nclass RewardModel(nn.Module):\n    def __init__(self, backbone, hidden_size):\n        super().__init__()\n        self.backbone = backbone\n        self.head = nn.Linear(hidden_size, 1)\n\n    def forward(self, input_ids, attention_mask):\n        hidden = self.backbone(\n            input_ids=input_ids,\n            attention_mask=attention_mask,\n        ).last_hidden_state\n        # Each example needs at least one valid token.\n        pos = torch.arange(hidden.size(1), device=hidden.device)\n        last = pos[None, :].masked_fill(~attention_mask.bool(), -1)\n        rows = torch.arange(hidden.size(0), device=hidden.device)\n        return self.head(hidden[rows, last.amax(dim=1)]).squeeze(-1)\n\ndef ranking_loss(chosen, rejected):\n    return -F.logsigmoid(chosen - rejected).mean()</code></pre>\n</details>"
    },
    {
      "id": "ranking",
      "title": "7. Bradley–Terry 모델과 Pairwise Ranking Loss",
      "html": "<p><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://doi.org/10.1093/biomet/39.3-4.324\">Bradley–Terry 모델</a>에서는 두 후보에 양의 강도 <span data-math=\"inline\">s_A,s_B</span>를 부여하고, A가 이길 확률을 전체 강도에서 A가 차지하는 비율로 놓는다. 점수는 음수여도 되므로 <span data-math=\"inline\">s_i=e^{r_i}</span>로 두면 편하다.</p>\n<div data-math=\"display\">P_\\phi(A\\succ B\\mid x)\n=\\frac{e^{r_A}}{e^{r_A}+e^{r_B}}\n=\\frac{1}{1+e^{-(r_A-r_B)}}\n=\\sigma(r_A-r_B).</div>\n<p>앞의 예에서는 점수 차이가 1이므로 모델이 예측한 A의 승률은 약 73.1%다. <strong>실제 사람 100명 중 73명이 A를 골랐다는 관측값은 아직 없다.</strong> 모델이 출력한 확률을 실제 선택 빈도로 믿으려면 별도의 보정 성능을 확인해야 한다.</p>\n<p>학습 데이터에서 이긴 쪽이 앞에 오게 정렬하고 <span data-math=\"inline\">\\Delta=r_w-r_l</span>로 두자. 관측한 선택에 큰 확률을 주려면 다음 손실을 최소화하면 된다.</p>\n<div data-math=\"display\">\\ell(\\Delta)=-\\log\\sigma(\\Delta)=\\log(1+e^{-\\Delta}).</div>\n<div class=\"study-table\" tabindex=\"0\"><table>\n<thead>\n<tr class=\"header\">\n<th scope=\"col\">이긴 답변의 점수 − 진 답변의 점수</th>\n<th scope=\"col\" class=\"num\">이긴 답변에 부여한 확률</th>\n<th scope=\"col\" class=\"num\">손실</th>\n</tr>\n</thead>\n<tbody>\n<tr class=\"odd\">\n<td>−1</td>\n<td class=\"num\">26.9%</td>\n<td class=\"num\">1.313</td>\n</tr>\n<tr class=\"even\">\n<td>0</td>\n<td class=\"num\">50.0%</td>\n<td class=\"num\">0.693</td>\n</tr>\n<tr class=\"odd\">\n<td>+1</td>\n<td class=\"num\">73.1%</td>\n<td class=\"num\">0.313</td>\n</tr>\n</tbody>\n</table></div>\n<p>여기서 의외로 유용한 사실 하나가 나온다. 두 점수를 11.2와 10.2로 바꿔도 확률과 손실이 같다. 두 답변에 ‘둘 다 훌륭하다’와 ‘둘 다 별로다’라는 평가를 구분해서 가르치고 싶어도, 이 한 쌍의 승패만으로는 정보가 부족하다.</p>\n<details>\n<summary>수식 노트 · 기울기와 점수의 기준점</summary>\n<p>선택된 예시 <span data-math=\"inline\">N</span>개가 조건부로 독립이라고 놓으면 관측한 선호의 우도는 <span data-math=\"inline\">\\prod_{i=1}^{N}\\sigma(\\Delta_i)</span>다. 여기에 음의 로그를 취하고 <span data-math=\"inline\">N</span>으로 나누면 평균 손실을 얻는다.</p>\n<div data-math=\"display\">\\mathcal L_{\\mathrm{RM}}=-\\frac1N\\sum_{i=1}^{N}\\log\\sigma(\\Delta_i),\n\\qquad\n\\frac{\\partial\\ell}{\\partial\\Delta}=\\sigma(\\Delta)-1.</div>\n<p>모델이 순서를 거꾸로 예측한 예시일수록 점수 차이를 키우는 방향의 기울기가 크다. 반대로 이미 충분히 앞서면 기울기는 0에 가까워진다.</p>\n<p>또한 모든 응답에 같은 <span data-math=\"inline\">c(x)</span>를 더한 <span data-math=\"inline\">\\tilde r(x,y)=r(x,y)+c(x)</span>도 같은 선호 확률을 만든다. 질문마다 다른 상수를 더해도 된다. 그래서 서로 다른 질문의 원점수를 직접 비교할 때는 조심해야 한다. 공통 편향 <span data-math=\"inline\">b</span>도 이 손실 안에서 상쇄된다.</p>\n</details>\n<details>\n<summary>코드 노트 · 큰 점수 차이에서도 안정적인 손실 계산</summary>\n<pre tabindex=\"0\" class=\"python\"><code>from math import exp, log1p\n\ndef pair_loss(chosen, rejected):\n    z = rejected - chosen\n    return max(z, 0.0) + log1p(exp(-abs(z)))\n\nprint(round(pair_loss(1.2, 0.2), 4))    # 0.3133\nprint(round(pair_loss(11.2, 10.2), 4))  # 0.3133\nprint(pair_loss(-1000, 1000))            # 2000.0</code></pre>\n<p>PyTorch에서는 동일한 크기의 점수 텐서 두 개에 대해 <code>torch.nn.functional.softplus(rejected - chosen).mean()</code>으로 쓸 수 있다.</p>\n</details>"
    },
    {
      "id": "limits",
      "title": "8. 스칼라 점수가 놓치는 것",
      "html": "<p>처음에는 점수가 숫자 하나여서 ‘분수만’과 ‘풀이까지’를 구별하기 어려운가 싶었다. 다시 수식을 보니 <span data-math=\"inline\">x</span>가 들어 있다. 요청이 달라지면 같은 답변의 점수도 달라질 수 있다. <strong>주사위 예시는 스칼라 RM도 충분히 풀 수 있다.</strong></p>\n<p>그렇다면 이 구조가 실제로 제한하는 건 무엇일까? 질문 하나를 고정하고 답변 C를 추가해 보자. A가 B를, B가 C를 각각 50% 넘는 확률로 이기면 <span data-math=\"inline\">r_A&gt;r_B&gt;r_C</span>다. 따라서 C가 A를 50% 넘는 확률로 이기는 순환 선호는 표현할 수 없다. 서로 다른 기준을 가진 평가자들의 표를 합치면 이런 순환이 생길 수 있다.</p>\n<p>이와 별도로 데이터에 관한 문제도 있다. 예컨대 학습 데이터에서 긴 답변이 자주 이기면 모델은 길이를 유용함의 단서로 쓸 수 있다. ‘분수만’ 같은 사례가 드문 분포에서 학습했다면 낯선 요청에서 그 단서가 방해될 수 있다. 사람에게 새 비교를 부탁하면 비용이 들고, AI에게 맡기면 그 평가자의 취향까지 따라 배울 수 있다.</p>\n<p>이제 답변을 쓰는 정책까지 연결해 보자. 설명을 한 줄 더 붙일 때마다 RM이 높은 점수를 준다면, 정책은 더 긴 답변을 쓰는 법을 배울 수 있다. 사용자는 여전히 분수 하나를 기다리고 있는데 말이다. 정책이 대리 점수의 허점을 이용해 원래 목적에서 멀어지는 현상을 보상 해킹(reward hacking)이라고 한다. <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/abs/2210.10760\">Gao 등</a>은 대리 보상을 지나치게 최적화할 때 일어나는 성능 저하를 실험적으로 연구했다.</p>\n<p>이제 점수를 매기는 순서를 바꿔 보자. <strong>두 답을 같은 문맥에서 읽은 모델이 직접 승자를 고르게 하면 어떨까?</strong></p>"
    }
  ],
  "demos": [
    {
      "type": "reward-margin",
      "id": "lab-margin",
      "after": "ranking",
      "title": "점수 차이와 선호 확률"
    }
  ],
  "sourceText": [
    {
      "title": "Training Language Models to Follow Instructions with Human Feedback",
      "detail": "Ouyang et al. (2022). · 시범 답변, 선호 비교, 보상 모델 및 PPO 학습."
    },
    {
      "title": "Constitutional AI: Harmlessness from AI Feedback",
      "detail": "Bai et al. (2022). · 원칙을 활용하는 AI 피드백과 사람의 선호도."
    },
    {
      "title": "Proximal Policy Optimization Algorithms",
      "detail": "Schulman et al. (2017). · 정책의 확률 비율과 클리핑 목적함수."
    },
    {
      "title": "Rank Analysis of Incomplete Block Designs: The Method of Paired Comparisons",
      "detail": "Bradley & Terry (1952). · 두 후보의 상대 강도와 선호 확률."
    },
    {
      "title": "Scaling Laws for Reward Model Overoptimization",
      "detail": "Gao et al. (2022). · 대리 보상을 계속 최적화할 때 발생하는 품질 저하."
    },
    {
      "title": "Generative Reward Models",
      "detail": "Mahan et al. (2024). · 선택 토큰, STaR 변형과 투표 실험. 그림 3·4와 부록 B 표 3."
    },
    {
      "title": "ReasonGRM: Enhancing Generative Reward Models through Large Reasoning Models",
      "detail": "Chen et al. (2025). · 학습 절차와 R★ 선별식. 그림 2·3과 표 1–3."
    }
  ]
};
