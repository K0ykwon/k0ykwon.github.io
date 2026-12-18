export default {
  "title": "Reward Model - 04. 올바른 판단은 올바른 추론을 의미하는가?",
  "summary": "정답을 고른 이유까지 믿을 수 있을까? 주사위 문제의 조건과 답변 순서를 바꿔 보고, 근거의 길이가 R★에 미치는 영향을 계산해 봤다.",
  "partLabel": "판단과 근거",
  "sections": [
    {
      "id": "budget",
      "title": "1. 평가자가 더 오래 생각하면 더 잘 고를까?",
      "html": "<p>공정한 주사위 두 개를 독립적으로 던질 때 합이 7일 확률은 1/6이다. A는 분수만 적었다. B는 첫 번째 눈이 무엇이든 합이 7이 되는 짝은 하나라는 설명을 붙였다. 나는 “분수 하나만”이라고 했을 때 A를 고른 평가자가 “이유도 설명해 줘”라는 요청에는 B를 고르길 기대한다.</p>\n<p><a href=\"#blog/reward-model-03\">3편</a>에서 본 ReasonGRM은 선택을 맞힌 평가문을 토큰 확률로 다시 정렬했다. 그런데 그 점수가 높은 설명일수록 이렇게 바뀐 문제에도 도움이 될까?</p>\n<p>‘더 오래’에는 두 가지 뜻이 섞여 있다. 한 번에 긴 근거를 쓰는 방법이 있고, 짧은 판단을 여러 번 모으는 방법이 있다. 2편의 32표 결과가 보여 주는 것은 후자에 가깝다. 그 수치로 근거 한 편의 길이를 32배 늘려도 좋다고 말할 수는 없다.</p>\n<p>내가 비교 실험을 한다면 먼저 한 문제에 쓸 수 있는 생성 예산을 512토큰으로 고정해 보겠다. 한 번에 최대 512토큰을 주는 경우, 세 번에 각 170토큰을 주는 경우, 일곱 번에 각 73토큰을 주는 경우를 비교한다. 선택 토큰만 출력하는 모델도 함께 둔다. 생성 도중 답을 끝낼 수 있으므로 실제 사용한 토큰 수, 입력을 다시 처리한 비용, 실제 경과 시간도 기록해야 한다.</p>\n<p>특히 보고 싶은 것은 ‘분수만’처럼 형식 하나가 승부를 가르는 문제와 풀이의 오류를 찾아야 하는 문제에서 최선의 예산 배분이 같은지다. 이 비교는 다음에 해 보고 싶은 실험이다.</p>\n<h3>불확실한 비교에만 시간을 더 쓴다면</h3>\n<p>질문 하나에서 후보 답변 16개를 각각 기준 답변과 비교하고 매번 32표씩 모으면 평가문이 512개다. 평균 1,024토큰씩 생성한다면 평가에만 524,288토큰이 든다. 그래서 처음에는 선택 토큰의 확률 <span data-math=\"inline\">p</span>만 구하고, 다음 엔트로피가 큰 문제에 추론 예산을 더 주는 방법도 생각해 봤다.</p>\n<div data-math=\"display\">H(p)=-p\\log p-(1-p)\\log(1-p)</div>\n<p><span data-math=\"inline\">p</span>가 0.5일 때 가장 크다. 문제는 잘못된 답을 확신하는 평가자다. 그 문제는 추가 계산의 기회조차 얻지 못한다. 예산을 배분하기 전에 확률 구간별로 실제 정답률도 함께 살펴봐야겠다.</p>"
    },
    {
      "id": "faithfulness",
      "title": "2. 설명에 등장한 조건이 판단을 바꿨을까?",
      "html": "<p>“형식 때문에 A를 골랐다”라는 문장을 보면 평가자의 기준을 이해한 기분이 든다. 하지만 <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://arxiv.org/abs/2305.04388\">Turpin 등</a>은 입력에 넣은 편향 단서가 모델의 답을 바꾸고도 생성된 설명에는 드러나지 않는 사례를 보였다. 그 결과를 이 주사위 문제에 그대로 적용할 수는 없지만, 설명이 얼마나 충실한지 확인할 방법을 생각하는 데 도움이 됐다.</p>\n<p>1편의 두 요청에 <strong>답변의 순서</strong>라는 변수를 하나 더해 보자. 바뀌어야 할 때 선택이 바뀌는지, 유지되어야 할 때는 유지되는지를 함께 보려는 것이다.</p>\n<div class=\"study-table\" tabindex=\"0\"><table>\n<thead>\n<tr class=\"header\">\n<th scope=\"col\">요청</th>\n<th scope=\"col\">A의 내용</th>\n<th scope=\"col\">B의 내용</th>\n<th scope=\"col\" class=\"center\">기대하는 선택</th>\n</tr>\n</thead>\n<tbody>\n<tr class=\"odd\">\n<td>분수만</td>\n<td>분수</td>\n<td>풀이</td>\n<td class=\"center\">A</td>\n</tr>\n<tr class=\"even\">\n<td>이유까지</td>\n<td>분수</td>\n<td>풀이</td>\n<td class=\"center\">B</td>\n</tr>\n<tr class=\"odd\">\n<td>분수만</td>\n<td>풀이</td>\n<td>분수</td>\n<td class=\"center\">B</td>\n</tr>\n<tr class=\"even\">\n<td>이유까지</td>\n<td>풀이</td>\n<td>분수</td>\n<td class=\"center\">A</td>\n</tr>\n</tbody>\n</table></div>\n<p>‘항상 A를 고른다’와 ‘항상 짧은 답을 고른다’는 모두 2개를 맞힌다. 정확도는 똑같다. 대신 선택을 순서대로 적으면 각각 <strong>AAAA</strong>와 <strong>AABB</strong>가 나온다. 같은 50% 안에 서로 다른 실수가 숨어 있다.</p>\n<details>\n<summary>코드 노트 · 네 가지 조건에서 세 선택 규칙 비교하기</summary>\n<pre tabindex=\"0\" class=\"python\"><code>from itertools import product\n\n# 0은 분수만, 1은 풀이가 있는 답변\ncases = list(product([False, True], [0, 1]))\n\ndef run(rule):\n    picks, hits = [], 0\n    for swap, requested in cases:\n        answers = (1, 0) if swap else (0, 1)\n        chosen = rule(answers, requested)\n        picks.append(&quot;AB&quot;[chosen])\n        hits += answers[chosen] == requested\n    return &quot;&quot;.join(picks), hits / len(cases)\n\nprint(run(lambda answers, req: 0))                   # AAAA, 0.5\nprint(run(lambda answers, req: answers.index(0)))    # AABB, 0.5\nprint(run(lambda answers, req: answers.index(req)))  # ABBA, 1.0</code></pre>\n</details>\n<p>이건 세 가지 규칙을 직접 정의해 본 작은 예제다. 실제 LLM의 평가 결과와는 구분해야 한다. 실제 모델이 ABBA를 보이더라도 이 네 문항만으로 내부 판단 과정을 알아냈다고 보기는 어렵다. 적어도 “요청한 형식이 중요했다”라는 설명에서 따라 나오는 행동을 한 가지 확인할 수 있다.</p>"
    },
    {
      "id": "confidence",
      "title": "3. R★가 높은 근거는 어떤 근거일까?",
      "html": "<p><span data-math=\"inline\">R^\\star</span>의 산술평균에 관해 한 가지 더 계산해 봤다. 어떤 근거가 10개 토큰으로 이루어져 있고 평균 확률이 0.70이라고 하자. 여기에 모델이 높은 확률로 생성하는 관용적인 마무리 다섯 토큰이 붙었다. 추가된 토큰의 평균 확률은 0.95다. 기존 토큰들의 확률과 마지막 선택의 평균 확률 0.90이 그대로라고 가정한다.</p>\n<div data-math=\"display\">S_{\\mathrm{new}}=\\frac{10\\times0.70+5\\times0.95}{15}=0.7833\\ldots</div>\n<p>기존의 <span data-math=\"inline\">R^\\star</span>는 0.630이었다. 문장이 길어진 뒤에는 0.705다. 새로 들어간 말이 풀이에 아무 정보도 보태지 않아도 계산상 점수가 오를 수 있다.</p>\n<p>일반화해 보면 더 간단하다. 길이 <span data-math=\"inline\">m</span>에 평균 <span data-math=\"inline\">S</span>인 근거에 평균 <span data-math=\"inline\">u</span>인 토큰 <span data-math=\"inline\">k</span>개를 덧붙이면 다음과 같다.</p>\n<div data-math=\"display\">S_{\\mathrm{new}}-S=\\frac{k}{m+k}(u-S).</div>\n<p>길이를 평균으로 보정해도 무엇을 덧붙였느냐에 따라 순위가 달라진다. 실제 문장을 고치면 뒤에 올 선택 토큰의 확률도 변할 수 있으므로, 위 식은 나머지 조건을 고정하고 한 항의 성질만 본 것이다.</p>\n<p>그래서 다음 실험에서는 <strong>같은 결론, 비슷한 길이, 다른 근거</strong>를 가진 평가문을 모아 보고 싶다. 요청의 핵심 조건을 정확히 짚은 문장과 그 조건을 빠뜨린 문장을 한 쌍으로 만든 뒤, 사람이 고른 쪽과 <span data-math=\"inline\">R^\\star</span>가 고른 쪽이 얼마나 자주 일치하는지 세면 된다. 그러면 다음 모델의 점수가 올랐다는 결과와 별개로, 선별 기준이 실제로 어떤 설명을 좋아하는지도 볼 수 있다.</p>\n<h3>근거가 결론에 얼마나 기여했을까?</h3>\n<p>내가 시도해 보고 싶은 또 다른 방법은 정답 <span data-math=\"inline\">a^*</span>에 대한 로그 확률의 변화를 보는 것이다. <span data-math=\"inline\">Q</span>는 질문과 후보 두 개를 합친 입력이고 <span data-math=\"inline\">R</span>은 평가 근거다.</p>\n<div data-math=\"display\">\\Delta_{\\mathrm{reason}}=\\log P(a^*\\mid Q,R)-\\log P(a^*\\mid Q)</div>\n<p>여기에는 함정이 있다. 같은 질문에서 <span data-math=\"inline\">P(a^*\\mid Q)</span>는 상수라서 여러 근거의 순위를 매길 때는 정답 확률만으로 정렬한 것과 결과가 같다. 그렇다면 판단에 결정적이었다고 언급한 한 단계만 지워 보면 어떨까? <span data-math=\"inline\">R_{\\setminus i}</span>는 근거에서 <span data-math=\"inline\">i</span>번째 단계를 제거한 결과다.</p>\n<div data-math=\"display\">C_i=\\log P(a^*\\mid Q,R)-\\log P(a^*\\mid Q,R_{\\setminus i})</div>\n<p><span data-math=\"inline\">C_i</span>가 크면 그 단계가 있었을 때 모델이 정답에 더 높은 확률을 줬다는 뜻이다. 문장을 지우면서 문맥 자체가 어색해질 수 있고 잘못된 이유로도 확신이 커질 수 있다. 그래서 길이가 비슷한 다른 문장을 지운 경우와 비교해 보고 싶다. 아직 검증해 보지 않은 아이디어다.</p>"
    },
    {
      "id": "evaluation",
      "title": "4. 평가 모델은 결국 누가 평가할까?",
      "html": "<p>주사위 문제에는 의외로 모델이 필요 없는 부분이 많다. 기약분수 하나만 있는지 확인하고, 그 값을 유리수로 읽어 1/6과 비교하면 된다. 하지만 사용자가 “확률을 처음 배우는 사람에게 직관적으로 설명해 달라”고 했다면 문제가 달라진다. 36칸짜리 표를 보는 편이 편한 사람도 있고, 첫 주사위의 눈을 고정해 보는 한 문장이 더 와닿는 사람도 있다.</p>\n<p>그래서 평가 모델을 하나 더 붙이기 전에, 이 과제에서 무엇을 확인할 수 있는지부터 나눠 보고 싶다. 계산과 형식은 직접 검사한다. 요청을 제대로 읽었는지는 조건을 바꾼 문제로 확인한다. 설명이 실제로 도움이 됐는지는 같은 사람이 다음 문제를 스스로 풀 수 있었는지로 확인할 수도 있다.</p>\n<p>가령 설명을 읽은 뒤 <strong>“이번엔 두 눈의 합이 8일 확률은?”</strong> 이라고 물어보는 것이다.</p>"
    },
    {
      "id": "dice-again",
      "title": "5. 다시 주사위로",
      "html": "<p>합이 7일 때는 첫 번째 눈이 무엇이든 두 번째 눈으로 가능한 값이 하나 있었다. 8일 때는 첫 번째 눈이 1이면 두 번째 눈이 7이어야 한다. 그런 면은 없다. 나머지 다섯 경우에만 하나씩 가능하니 답은 <span data-math=\"inline\">5/36</span>이다.</p>\n<p>여기까지 와서 처음의 B를 다시 보니 마음에 드는 이유가 한 가지 더 생겼다. <strong>다음 문제에서는 어디서부터 풀이가 달라지는지 보여 주는 설명</strong>이기 때문이다. 물론 처음 요청이 ‘분수 하나만’이라면 지금도 A를 고르겠다.</p>\n<p>스칼라 RM을 공부할 때는 두 점수의 차이가 어떻게 선호가 되는지 궁금했다. GenRM에 와서는 선택 앞에 어떤 설명을 쓰게 할지가 궁금해졌다. ReasonGRM까지 읽고 나니, 정답을 맞힌 설명들 가운데 다음 문제에도 쓸 수 있는 설명을 어떻게 골라낼지가 남았다.</p>\n<p>다음에 평가 모델을 실험한다면, 첫 질문을 맞혔는지 기록하는 칸 옆에 한 칸을 더 두고 싶다.</p>\n<blockquote>\n<p><strong>질문의 조건을 바꿨을 때, 판단도 그 조건을 따라 바뀌었는가?</strong></p>\n</blockquote>"
    }
  ],
  "demos": [
    {
      "type": "reward-rules",
      "id": "lab-rules",
      "after": "faithfulness",
      "title": "조건과 순서를 바꿔 판단 비교하기"
    }
  ],
  "sourceText": [
    {
      "title": "Language Models Don’t Always Say What They Think: Unfaithful Explanations in Chain-of-Thought Prompting",
      "detail": "Turpin et al. (2023). · 입력의 편향 단서가 설명에 드러나지 않는 사례."
    },
    {
      "title": "ReasonGRM: Enhancing Generative Reward Models through Large Reasoning Models",
      "detail": "Chen et al. (2025). · 학습 절차와 R★ 선별식. 그림 2·3과 표 1–3."
    },
    {
      "title": "Generative Reward Models",
      "detail": "Mahan et al. (2024). · 선택 토큰, STaR 변형과 투표 실험. 그림 3·4와 부록 B 표 3."
    },
    {
      "title": "Self-Consistency Improves Chain of Thought Reasoning in Language Models",
      "detail": "Wang et al. (2022). · 여러 추론 경로의 최종 선택을 집계하는 방법."
    }
  ]
};
