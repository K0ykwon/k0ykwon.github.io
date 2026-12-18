export default {
  "title": "Reward Model - 02. Reward Model도 추론할 수 있을까?",
  "summary": "평가자가 결론을 내리기 전에 근거를 쓴다면 무엇이 달라질까? GenRM과 STaR를 읽으며 학습 방법의 효과와 여러 번 투표한 효과를 나눠 보았다.",
  "partLabel": "생성형 평가",
  "sections": [
    {
      "id": "choice",
      "title": "1. 점수 두 개에서 선택 토큰 하나로",
      "html": "<p>주사위 두 개의 합이 7일 확률을 기약분수 하나로 답해 달라고 했다. A는 “1/6”이라고만 했고, B는 같은 값에 풀이까지 덧붙였다. <a href=\"#blog/reward-model-01\">1편</a>에서는 두 답을 따로 채점한 다음 점수 차이를 비교했다. 이번에는 평가자에게 처음부터 둘을 같이 보여 주자.</p>\n<p>Mahan 등의 <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/pdf/2410.12832#page=5\">Generative Reward Models, §4</a>에서는 질문과 후보 두 개를 하나의 입력 <span data-math=\"inline\">Q=(x,y_A,y_B)</span>로 묶는다. 가장 단순한 GenRM은 언어 모델이 그 뒤에 A 또는 B를 나타내는 선택 토큰 <span data-math=\"inline\">I</span>를 생성하도록 학습한다.</p>\n<div data-math=\"display\">\\mathcal L_{\\mathrm{GenRM}}=-\\log p_\\phi(I^*\\mid Q).</div>\n<p><span data-math=\"inline\">I^*</span>는 데이터에 기록된 승자다. 예를 들어 A와 B가 각각 단일 토큰이고 두 토큰 중에서만 고르도록 제한했다면, 해당 위치의 로짓 <span data-math=\"inline\">z_A,z_B</span>를 꺼내 다음처럼 계산할 수 있다.</p>\n<div data-math=\"display\">p(A\\mid Q,I\\in\\{A,B\\})=\\sigma\\!\\left(z_A(Q)-z_B(Q)\\right).</div>\n<p>낯익은 식이다. 방금 전까지 스칼라 보상 모델에 쓰던 시그모이드가 다시 나타난다. 차이는 괄호 안에 있다.</p>\n<ul>\n<li>Bradley–Terry RM에서 <span data-math=\"inline\">r_A(x,y_A)</span>를 계산할 때는 B가 보이지 않는다.</li>\n<li>여기서는 <span data-math=\"inline\">z_A(Q)</span>를 계산하는 시점에 A와 B를 모두 읽었다. B가 어떤 답인지에 따라 A를 선택하는 로짓도 달라질 수 있다.</li>\n</ul>\n<p>후보가 많아지면 반대쪽 이점도 보인다. 한 질문에 답변이 10개라면 스칼라 RM은 10개를 각각 채점해서 정렬할 수 있다. 직접 비교로 모든 쌍의 승패를 알고 싶다면 <span data-math=\"inline\">\\binom{10}{2}=45</span>쌍을 읽어야 한다. 승자 한 명만 뽑는 토너먼트라면 9번으로 줄지만, 순환 선호가 있으면 대진표가 결과를 바꿀 수 있다.</p>\n<p><strong>그러면 쉬운 문제에서 GenRM이 더 빠를까?</strong> 비교 대상을 정해야 한다. 선택 토큰만 출력하면 긴 설명을 생성하는 비용은 아낀다. 스칼라 RM과 비교할 때는 입력 길이, 후보 수, 배치 처리까지 달라진다. 생성형이라는 이유만으로 어느 쪽이 빠를지는 정해지지 않는다.</p>"
    },
    {
      "id": "reasoning",
      "title": "2. 결론을 고르기 전에 근거를 써 본다면",
      "html": "<p>CoT-GenRM은 평가 근거 <span data-math=\"inline\">R</span>을 먼저 생성하고 마지막에 선택 <span data-math=\"inline\">I</span>를 출력한다.</p>\n<div data-math=\"display\">p_\\phi(R,I\\mid Q)=p_\\phi(R\\mid Q)\\,p_\\phi(I\\mid Q,R).</div>\n<p>이렇게 쓰면 근거를 생성하는 동안 모델이 어떤 차이에 주목했는지 읽어 볼 수 있다. 예를 들어 논문의 <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/pdf/2410.12832#page=7\">그림 3</a>에는 바다에 사는 동물 두 종류를 묻는 사례가 나온다. 한 평가자는 예시를 세 개 든 답변이 더 풍부하다고 판단했다. 다른 평가자는 요청한 개수가 두 개라는 점을 짚고 더 짧은 답을 골랐다. 도입부의 주사위 문제와 같은 갈림길이다.</p>\n<p>근거를 한 번만 쓸 필요도 없다. 가능한 근거들을 모두 고려한 A의 선택 확률은 다음과 같다.</p>\n<div data-math=\"display\">p_\\phi(I=A\\mid Q)=\\sum_R p_\\phi(R\\mid Q)\\,p_\\phi(I=A\\mid Q,R).</div>\n<p>가능한 문장을 전부 열거하는 대신 근거와 선택을 여러 번 샘플링해 A가 나온 비율을 센다. 다섯 번의 선택이 A, B, A, A, B라면 A의 득표율은 60%다. 최종 승자는 A다. 이런 식의 <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/abs/2203.11171\">self-consistency</a>는 추론 시 계산량을 더 써서 최종 결정을 내리는 방법이다.</p>\n<p>여기서 ‘표를 더 모으면 얼마나 좋아질까’가 궁금해졌다. 아주 단순하게, 한 문제에서 각 판단이 서로 독립이고 정답을 맞힐 확률이 매번 <span data-math=\"inline\">p</span>라고 가정하자. 투표 수 <span data-math=\"inline\">K</span>는 동점을 피하려고 홀수로 잡았다.</p>\n<div data-math=\"display\">P(\\text{majority correct})=\n\\sum_{j=(K+1)/2}^{K}\\binom Kj p^j(1-p)^{K-j}.</div>\n<div class=\"study-table\" tabindex=\"0\"><table>\n<thead>\n<tr class=\"header\">\n<th scope=\"col\">한 번에 맞힐 확률</th>\n<th scope=\"col\" class=\"num\">1표</th>\n<th scope=\"col\" class=\"num\">5표</th>\n<th scope=\"col\" class=\"num\">31표</th>\n</tr>\n</thead>\n<tbody>\n<tr class=\"odd\">\n<td>60%</td>\n<td class=\"num\">60.0%</td>\n<td class=\"num\">68.3%</td>\n<td class=\"num\">87.2%</td>\n</tr>\n<tr class=\"even\">\n<td>40%</td>\n<td class=\"num\">40.0%</td>\n<td class=\"num\">31.7%</td>\n<td class=\"num\">12.8%</td>\n</tr>\n</tbody>\n</table></div>\n<p>두 번째 줄이 더 눈에 들어온다. ‘자세할수록 좋다’는 성향 탓에 이 문제에서 B가 더 자주 나온다면 표를 모을수록 오답으로 기운다. 이 값들은 이항분포로 계산한 예시다. 실제 벤치마크의 평균 정확도를 <span data-math=\"inline\">p</span> 자리에 넣으면 난이도에 따른 문제별 차이를 잃게 된다.</p>\n<details>\n<summary>Python · 이항분포로 다수결 정확도 계산하기</summary>\n<pre tabindex=\"0\" class=\"python\"><code>from math import comb\n\ndef majority_accuracy(p, n):\n    assert n &gt; 0 and n % 2 == 1 and 0 &lt;= p &lt;= 1\n    return sum(\n        comb(n, k) * p**k * (1-p)**(n-k)\n        for k in range(n // 2 + 1, n + 1)\n    )\n\nfor p in [0.4, 0.6]:\n    for n in [1, 5, 31]:\n        print(n, round(100 * majority_accuracy(p, n), 1))</code></pre>\n</details>"
    },
    {
      "id": "star",
      "title": "3. 모델이 직접 쓴 근거를 학습 데이터로 쓰기",
      "html": "<p>선호 데이터에는 대개 승자만 있다. 모든 비교에 사람이 근거까지 달아야 한다면 생성형 평가자를 만드는 비용이 상당할 것이다. 여기서 <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/abs/2203.14465\">STaR(Self-Taught Reasoner)</a>의 아이디어를 가져온다. 모델이 먼저 설명을 쓰게 하고, 우리가 가지고 있는 승자 라벨을 활용해 다음 학습에 쓸 예시를 고른다.</p>\n<p>다시 ‘분수 하나만’ 문제로 돌아가자. 아래 세 줄은 차이를 보기 위해 직접 만든 후보들이다.</p>\n<div class=\"study-table\" tabindex=\"0\"><table>\n<thead>\n<tr class=\"header\">\n<th scope=\"col\">후보</th>\n<th scope=\"col\">생성한 근거</th>\n<th scope=\"col\" class=\"center\">선택</th>\n</tr>\n</thead>\n<tbody>\n<tr class=\"odd\">\n<td>①</td>\n<td>두 답의 값은 같다. 요청한 형식을 지킨 쪽은 A다.</td>\n<td class=\"center\">A</td>\n</tr>\n<tr class=\"even\">\n<td>②</td>\n<td>수학 문제는 짧게 답할수록 좋다.</td>\n<td class=\"center\">A</td>\n</tr>\n<tr class=\"odd\">\n<td>③</td>\n<td>B에는 풀이가 있어서 이해하기 쉽다.</td>\n<td class=\"center\">B</td>\n</tr>\n</tbody>\n</table></div>\n<p><strong>STaR-SFT</strong>는 정답을 고른 ①과 ②를 남긴다. 입력에 이어 근거와 선택을 모두 생성하는 법을 학습하고, 갱신한 모델로 다음 데이터를 만든다. 여기서 확인한 것은 최종 선택이 A라는 사실이다. ②가 품고 있는 과도한 일반화는 그대로 통과한다.</p>\n<p><strong>STaR-Rationalizer</strong>는 정답이 A라는 힌트를 주고 그 결론을 뒷받침할 설명을 생성하게 한다. 처음에 B만 골랐던 문제에서도 학습 예시를 얻을 수 있다. 다만 정답을 알고 나서 쓴 해설을 배우는 일과, 처음 보는 문제에서 결정적인 조건을 스스로 발견하는 일 사이에는 간격이 있다.</p>\n<p><strong>STaR-DPO</strong>는 ③도 활용한다. 같은 문제에서 올바른 선택으로 끝난 출력과 틀린 선택으로 끝난 출력을 짝지어 <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/abs/2305.18290\">DPO</a>를 적용한다. 여기에는 서로 다른 두 층위의 선호가 있다.</p>\n<ol type=\"1\">\n<li>사용자의 요청에 대해 <strong>답변 A와 B</strong> 중 무엇이 나은가?</li>\n<li>그 둘을 채점한 <strong>평가문 ①과 ③</strong> 중 무엇을 모델이 더 자주 생성해야 하는가?</li>\n</ol>\n<p>두 번째 질문에서 ②와 ③도 학습 쌍이 될 수 있다. 그러므로 DPO가 ①을 ②보다 선호하도록 직접 가르쳤다고 볼 근거는 없다.</p>\n<details>\n<summary>수식 노트 · STaR-DPO에서 실제로 비교하는 것</summary>\n<p>평가 모델의 출력 전체를 <span data-math=\"inline\">u=(R,I)</span>라고 하자. 데이터의 승자를 맞힌 평가문은 <span data-math=\"inline\">u^+</span>, 틀린 평가문은 <span data-math=\"inline\">u^-</span>다. 기준 모델과 비교해 현재 모델이 각 평가문에 주는 로그 확률이 얼마나 변했는지 <span data-math=\"inline\">d_\\phi</span>로 적는다.</p>\n<div data-math=\"display\">d_\\phi(u,Q)=\\log \\pi_\\phi(u\\mid Q)-\\log \\pi_{\\mathrm{ref}}(u\\mid Q).</div>\n<p>최소화할 손실은 다음과 같다.</p>\n<div data-math=\"display\">\\mathcal L_{\\mathrm{DPO}}\n=-\\log\\sigma\\!\\left(\\beta[d_\\phi(u^+,Q)-d_\\phi(u^-,Q)]\\right).</div>\n<p>1편에서 다룬 쌍별 손실이 또 나온다. 이번에는 평가문 전체의 로그 확률 변화를 비교한다. 어떤 문장이 결정적인 근거였는지 알려 주는 토큰별 정답은 여전히 없다.</p>\n</details>"
    },
    {
      "id": "results",
      "title": "4. 실험에서 학습과 다수결의 효과 나눠 보기",
      "html": "<p>논문을 읽으면서 먼저 분리하고 싶었던 건 두 가지였다. 모델을 다르게 학습해서 좋아진 걸까? 같은 모델에게 여러 번 물어봐서 좋아진 걸까?</p>\n<p>Mahan 등은 Llama-3.1-8B-Instruct를 기반으로 여러 평가 모델을 만들었다. 아래는 <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/pdf/2410.12832#page=20\">부록 B의 표 3</a>에서 <strong>UltraFeedback으로 세 번째 반복 학습까지 마친 조건</strong>만 뽑은 결과다. UltraFeedback의 별도 평가 분할은 학습 분포 안에서의 평가(ID), RewardBench는 다른 데이터로 옮겨 간 평가(OOD)다. 단위는 정확도(%)다.</p>\n<div class=\"study-table\" tabindex=\"0\"><table>\n<thead>\n<tr class=\"header\">\n<th scope=\"col\">학습 방식</th>\n<th scope=\"col\" class=\"num\">ID 1회</th>\n<th scope=\"col\" class=\"num\">ID 32표</th>\n<th scope=\"col\" class=\"num\">OOD 1회</th>\n<th scope=\"col\" class=\"num\">OOD 32표</th>\n</tr>\n</thead>\n<tbody>\n<tr class=\"odd\">\n<td>STaR-SFT</td>\n<td class=\"num\">66.10</td>\n<td class=\"num\">67.38</td>\n<td class=\"num\">75.48</td>\n<td class=\"num\">77.05</td>\n</tr>\n<tr class=\"even\">\n<td>STaR-Rationalizer</td>\n<td class=\"num\">71.23</td>\n<td class=\"num\">73.22</td>\n<td class=\"num\">67.62</td>\n<td class=\"num\">69.48</td>\n</tr>\n<tr class=\"odd\">\n<td>STaR-DPO</td>\n<td class=\"num\">72.08</td>\n<td class=\"num\">73.58</td>\n<td class=\"num\">79.23</td>\n<td class=\"num\">82.60</td>\n</tr>\n</tbody>\n</table></div>\n<p>같은 행을 옆으로 읽으면 추가 추론의 효과가 보인다. STaR-DPO의 RewardBench 정확도는 79.23%에서 82.60%로 <strong>3.37%p</strong> 올랐다. 같은 열을 아래로 읽으면 한 번만 생성해도 STaR-DPO가 STaR-SFT보다 <strong>3.75%p</strong> 높다. 이 두 비교를 따로 해야 학습 방식과 투표 수를 뒤섞지 않게 된다.</p>\n<p>내가 가장 흥미롭게 본 건 Rationalizer다. 32표 기준으로 학습 분포 안에서는 STaR-DPO와 0.36%p 차이인데, RewardBench에서는 13.12%p까지 벌어진다. ‘정답을 알려 주고 만든 해설이 낯선 질문에도 잘 통할까?’라는 의문을 남긴다. 이 표만으로 격차의 원인까지 가릴 수는 없다.</p>\n<p>학습 데이터를 수학·코드·논리 중심의 UltraInteract로 바꾼 <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/pdf/2410.12832#page=8\">그림 4와 §5.2</a>에서도 과제에 따라 순위가 갈렸다. RewardBench의 Reasoning 부분에서 STaR-DPO는 87.2%, 설명을 생성하지 않는 학습된 GenRM은 70.8%였다. 반면 나머지 부분에서는 별도의 선호 학습을 하지 않은 LLM 평가자가 78.0%로 STaR-DPO의 75.0%를 앞섰다.</p>"
    },
    {
      "id": "verdict",
      "title": "5. 같은 결론을 내린 두 근거 사이",
      "html": "<p>앞에서 본 세 평가문 중 ①과 ②만 남았다고 하자. 둘 다 A를 골랐으니 승자 라벨로는 구분할 수 없다. 하지만 나는 ①을 다음 학습에 쓰고 싶다. 요청을 바꾸면 판단도 바꿀 수 있는 근거가 거기 들어 있기 때문이다.</p>\n<p>이 차이를 어떻게 수치로 만들 수 있을까? <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/abs/2506.16712\">ReasonGRM</a>은 근거를 쓸 때 모델이 각 토큰에 부여했던 확률을 다시 꺼내 본다.</p>"
    }
  ],
  "demos": [
    {
      "type": "reward-vote",
      "id": "lab-vote",
      "after": "reasoning",
      "title": "투표를 늘리면 언제 유리할까?"
    }
  ],
  "sourceText": [
    {
      "title": "Generative Reward Models",
      "detail": "Mahan et al. (2024). · 선택 토큰, STaR 변형과 투표 실험. 그림 3·4와 부록 B 표 3."
    },
    {
      "title": "Self-Consistency Improves Chain of Thought Reasoning in Language Models",
      "detail": "Wang et al. (2022). · 여러 추론 경로의 최종 선택을 집계하는 방법."
    },
    {
      "title": "STaR: Bootstrapping Reasoning With Reasoning",
      "detail": "Zelikman et al. (2022). · 자기 생성 근거를 활용한 반복 학습과 정답 힌트."
    },
    {
      "title": "Direct Preference Optimization: Your Language Model Is Secretly a Reward Model",
      "detail": "Rafailov et al. (2023). · 선호되는 출력과 거부된 출력의 로그 확률 비교."
    },
    {
      "title": "RewardBench: Evaluating Reward Models for Language Modeling",
      "detail": "Lambert et al. (2024). · 언어 모델 평가자를 비교하기 위한 선호도 벤치마크."
    },
    {
      "title": "ReasonGRM: Enhancing Generative Reward Models through Large Reasoning Models",
      "detail": "Chen et al. (2025). · 학습 절차와 R★ 선별식. 그림 2·3과 표 1–3."
    }
  ]
};
