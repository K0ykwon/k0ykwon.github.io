export default {
  "title": "Quantum Computing - 03. 정답을 모르는데 어떻게 정답의 확률을 높일 수 있을까?",
  "summary": "정답에 마이너스 부호를 붙이고 평균을 기준으로 반사하면 무슨 일이 일어날까? 후보 4개와 8개를 직접 계산해 본다.",
  "partLabel": "그로버 탐색",
  "sections": [
    {
      "id": "intro",
      "title": "0. Introduction",
      "html": "<p>100만 개의 후보 가운데 조건을 만족하는 것이 단 하나 있다고 하자. 주어진 후보가 조건을 만족하는지는 금방 확인할 수 있지만, 그 후보가 어디에 있는지는 모른다.</p>\n<p>아무런 규칙도 없다면 순서를 정해 하나씩 확인하는 것이 자연스럽다. 중복 없이 확인하고 정답의 위치가 균일하게 분포한다면 평균적으로 약 50만 번을 확인해야 한다.</p>\n<div data-math=\"display\">N=1{,}000{,}000,\\qquad \\frac{N+1}{2}=500{,}000.5</div>\n<p>Grover’s Algorithm은 이 문제에 필요한 질의 횟수를 제곱근 수준으로 줄인다. 여기서 가장 이해하기 어려웠던 대목은 알고리즘의 첫 단계였다.</p>\n<blockquote><p>정답에 해당하는 상태의 위상을 반전시킨다면, 이미 정답을 알고 있어야 하는 것 아닐까?</p></blockquote>\n<p>계산을 따라가기 전에 정답을 찾는 일과 주어진 답을 확인하는 일을 구분해 보자.</p>"
    },
    {
      "id": "search",
      "title": "1. Search Problem",
      "html": "<p>후보가 N개이고 조건을 만족하는 후보가 M개라고 하자. 판정 함수는 다음과 같다.</p>\n<div data-math=\"display\">f:\\{0,\\ldots,N-1\\}\\rightarrow\\{0,1\\},\\qquad M=\\sum_{x=0}^{N-1} f(x)</div>\n<p>스도쿠의 빈칸을 채우는 방법은 몰라도, 완성된 판을 받으면 각 행과 열, 작은 정사각형에 1부터 9까지의 숫자가 한 번씩 등장하는지 확인할 수 있다. 물론 처음 주어진 숫자도 그대로여야 한다.</p>\n<p>이때 판정 회로에는 규칙을 넣으면 된다. 정답을 미리 나열할 필요가 없다. 실제 스도쿠에는 탐색에 활용할 구조가 많으므로 여기서는 검증과 탐색의 차이만 생각하자.</p>\n<p>이 글에서는 인덱스 사이에 탐색에 쓸 규칙이 없는 경우를 다룬다. 먼저 <span data-math=\"inline\">N=2^n</span>으로 두면 Hadamard Gate만으로 균일 중첩을 준비할 수 있다.</p>\n<div data-math=\"display\">|s\\rangle=H^{\\otimes n}|0^n\\rangle=\\frac{1}{\\sqrt N}\\sum_{x=0}^{N-1}|x\\rangle</div>\n<p>지금 측정하면 성공 확률은 M/N이다. 모든 후보를 중첩시키는 것만으로는 무작위로 하나를 고르는 것과 같은 결과를 얻는다.</p>"
    },
    {
      "id": "oracle",
      "title": "2. Phase Oracle",
      "html": "<p>지난 글에서 계산 결과를 잠시 기록했다가 위상만 남기고 지우는 방법을 살펴봤다. 이를 입력 레지스터의 관점에서 쓰면 다음과 같다.</p>\n<div data-math=\"display\">O_f|x\\rangle=(-1)^{f(x)}|x\\rangle.</div>\n<p>조건을 만족하는 상태에만 마이너스 부호가 붙는다. 이와 같은 연산을 Phase Oracle이라고 한다.</p>\n<p>같은 변환을 한 번의 가역 질의로 얻을 수도 있다. 보조 Qubit을 X Gate의 고윳값이 −1인 상태로 준비한다.</p>\n<div data-math=\"display\">|-\\rangle=\\frac{|0\\rangle-|1\\rangle}{\\sqrt2},\\qquad X|-\\rangle=-|-\\rangle</div>\n<div data-math=\"display\">U_f|x\\rangle|-\\rangle=|x\\rangle X^{f(x)}|-\\rangle=(-1)^{f(x)}|x\\rangle|-\\rangle</div>\n<p>보조 Qubit은 그대로인데 입력에 따라 부호가 달라진다. 이를 Phase Kickback이라고 한다. 판정 과정에서 따로 사용한 작업 공간은 여전히 정리해야 한다.</p>\n<div data-math=\"display\">|\\langle x|O_f|s\\rangle|^2=\\left|\\frac{(-1)^{f(x)}}{\\sqrt N}\\right|^2=\\frac1N</div>\n<p>여기까지는 정답을 측정할 확률이 조금도 증가하지 않았다.</p>"
    },
    {
      "id": "grover",
      "title": "3. Grover’s Algorithm",
      "html": "<h3>3.1. Initialization</h3>\n<p>Qubit 두 개로 표현할 수 있는 네 가지 후보 중 <span data-math=\"inline\">|11\\rangle</span>만 조건을 만족한다고 하자. 예를 들어 두 비트의 AND가 1인지 검사하면 된다.</p>\n<div data-math=\"display\">|s\\rangle=\\frac12(|00\\rangle+|01\\rangle+|10\\rangle+|11\\rangle)</div>\n<h3>3.2. Oracle</h3>\n<p>판정 회로를 한 번 적용하면 마지막 항의 부호만 달라진다.</p>\n<div data-math=\"display\">O_f|s\\rangle=\\frac12(|00\\rangle+|01\\rangle+|10\\rangle-|11\\rangle)</div>\n<h3>3.3. Diffusion Operator</h3>\n<p>이제 네 Amplitude의 평균을 계산해 보자.</p>\n<div data-math=\"display\">\\bar a=\\frac{\\frac12+\\frac12+\\frac12-\\frac12}{4}=\\frac14</div>\n<p>각 Amplitude를 이 평균을 기준으로 반사시킨다. 평균보다 1/4만큼 위에 있던 값은 1/4만큼 아래로 내려간다.</p>\n<div data-math=\"display\">a_x'=2\\bar a-a_x</div>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">후보</th><th scope=\"col\">초기</th><th scope=\"col\">Oracle 후</th><th scope=\"col\">반사 후</th><th scope=\"col\">최종 확률</th></tr>\n</thead><tbody>\n<tr><td><span data-math=\"inline\">|00\\rangle</span></td><td>1/2</td><td>1/2</td><td>0</td><td>0%</td></tr>\n<tr><td><span data-math=\"inline\">|01\\rangle</span></td><td>1/2</td><td>1/2</td><td>0</td><td>0%</td></tr>\n<tr><td><span data-math=\"inline\">|10\\rangle</span></td><td>1/2</td><td>1/2</td><td>0</td><td>0%</td></tr>\n<tr><td><span data-math=\"inline\">|11\\rangle</span></td><td>1/2</td><td>−1/2</td><td>1</td><td>100%</td></tr>\n</tbody></table></div>\n<p>처음에는 평균을 계산하려면 모든 Amplitude를 읽어야 하는 것처럼 느껴졌다. 실제로 회로가 수행하는 연산은 다음 행렬 하나로 표현된다.</p>\n<div data-math=\"display\">D=2|s\\rangle\\langle s|-I</div>\n<div data-math=\"display\">|\\psi\\rangle=\\sum_xa_x|x\\rangle,\\qquad\\langle s|\\psi\\rangle=\\frac1{\\sqrt N}\\sum_xa_x</div>\n<div data-math=\"display\">\\langle x|D|\\psi\\rangle=\\frac2N\\sum_y a_y-a_x=2\\bar a-a_x</div>\n<p>균일 상태 방향의 성분은 유지하고 그에 수직인 성분의 부호를 뒤집는 반사다. 회로에서는 균일 상태를 준비한 연산을 역으로 적용해 기준을 바꿀 수 있다.</p>\n<div data-math=\"display\">D=H^{\\otimes n}(2|0^n\\rangle\\langle0^n|-I)H^{\\otimes n}</div>\n<p>이렇게 Oracle과 Diffusion을 한 번씩 적용하는 것을 한 번의 Grover Iteration이라고 한다.</p>\n<div data-math=\"display\">G=DO_f,\\qquad G|s\\rangle=|11\\rangle</div>\n<p>아래에서 후보를 4개로 두고 세 단계를 번갈아 보자. 부호가 바뀌는 시점과 확률이 바뀌는 시점이 다르다.</p>\n<figure id=\"quantum-computing-03-grover-figure\" data-qubit=\"grover\"></figure>"
    },
    {
      "id": "amplification",
      "title": "4. Amplitude Amplification",
      "html": "<p>후보가 많아져도 같은 방법으로 정답을 한 번에 찾을 수 있을까? 각 상태를 일일이 나열하는 대신, 조건을 만족하는 상태와 나머지 상태를 각각 하나의 단위벡터로 묶어 보자. 두 집합은 모두 비어 있지 않다고 하자.</p>\n<div data-math=\"display\">|G\\rangle=\\frac1{\\sqrt M}\\sum_{f(x)=1}|x\\rangle,\\qquad |B\\rangle=\\frac1{\\sqrt{N-M}}\\sum_{f(x)=0}|x\\rangle</div>\n<div data-math=\"display\">|s\\rangle=\\sqrt{\\frac{N-M}{N}}|B\\rangle+\\sqrt{\\frac MN}|G\\rangle</div>\n<p>두 벡터가 직교하므로 가로축을 B, 세로축을 G로 두고 초기 상태를 각도로 표현할 수 있다.</p>\n<div data-math=\"display\">\\sin^2\\theta=\\frac MN,\\quad |s\\rangle=\\cos\\theta|B\\rangle+\\sin\\theta|G\\rangle</div>\n<p>Oracle은 가로축에 대해 반사한다. 따라서 각도가 θ에서 −θ로 바뀐다. Diffusion은 초기 상태가 놓인 θ 방향에 대해 다시 반사한다.</p>\n<div data-math=\"display\">\\theta\\xrightarrow{O_f}-\\theta\\xrightarrow{D}2\\theta-(-\\theta)=3\\theta</div>\n<p>두 번의 반사를 합치면 매번 2θ만큼 회전하게 된다.</p>\n<div data-math=\"display\">G^k|s\\rangle=\\cos((2k+1)\\theta)|B\\rangle+\\sin((2k+1)\\theta)|G\\rangle</div>\n<div data-math=\"display\">P_{\\mathrm{success}}(k)=\\sin^2((2k+1)\\theta)</div>\n<p>보다 일반적인 Amplitude Amplification에서는 균일 중첩을 준비하던 Hadamard 대신 성공 확률이 a인 알고리즘 A를 사용한다. A와 역연산을 구현할 수 있다면 초기 상태에 대한 반사 역시 구현할 수 있다.</p>\n<div data-math=\"display\">|s_A\\rangle=A|0\\rangle,\\quad D_A=A(2|0\\rangle\\langle0|-I)A^\\dagger,\\quad \\sin^2\\theta=a</div>\n<h3>4.1. More Iterations, Better Performance?</h3>\n<p>후보를 8개로 바꾸고 정답은 여전히 하나라고 하자.</p>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">반복 횟수</th><th scope=\"col\">각도</th><th scope=\"col\">성공 확률</th></tr>\n</thead><tbody>\n<tr><td>0</td><td><span data-math=\"inline\">\\theta</span></td><td>12.50%</td></tr>\n<tr><td>1</td><td><span data-math=\"inline\">3\\theta</span></td><td>78.13%</td></tr>\n<tr><td>2</td><td><span data-math=\"inline\">5\\theta</span></td><td>94.53%</td></tr>\n<tr><td>3</td><td><span data-math=\"inline\">7\\theta</span></td><td>33.01%</td></tr>\n<tr><td>4</td><td><span data-math=\"inline\">9\\theta</span></td><td>1.22%</td></tr>\n</tbody></table></div>\n<p>두 번 반복했을 때 94.53%까지 올라가던 확률이 네 번 반복하면 처음보다 낮아진다. 정답 방향을 지나서도 같은 각도만큼 계속 회전하기 때문이다.</p>\n<figure id=\"quantum-computing-03-rotation-figure\" data-qubit=\"rotation\"></figure>\n<p>첫 번째 최댓값에 가까운 반복 횟수는 다음 실수에 가장 가까운 음이 아닌 정수다.</p>\n<div data-math=\"display\">k_\\ast=\\frac{\\pi}{4\\theta}-\\frac12.</div>\n<p>정답 비율이 작으면 θ는 그 비율의 제곱근에 가깝다. 100만 개 중 정답이 하나인 처음 문제에서 균일한 초기 상태를 준비했다면 약 785번이 된다. 정답 개수를 모르면 반복 횟수를 바꿔 가며 시도하는 별도 전략이 필요하다.</p>"
    },
    {
      "id": "complexity",
      "title": "5. Query Complexity and Computational Complexity",
      "html": "<p>지금까지 한 번이라고 세었던 연산의 단위는 판정 함수에 대한 질의였다.</p>\n<div data-math=\"display\">Q_{\\mathrm{classical}}=\\Theta(N/M),\\qquad Q_{\\mathrm{Grover}}=O(\\sqrt{N/M})</div>\n<p>위 비교는 정답이 드문 비구조적 탐색에서 일정한 성공 확률을 얻는 경우다. 정답 수를 알고 있고 판정 함수가 질의 한 번으로 주어진다고 가정했다.</p>\n<p>실제 회로에서 판정이 복잡하다면 어떨까? 상태를 준비하는 비용과 입력을 검사하고 보조 공간을 비우는 비용, 반사 연산의 비용을 따로 세어야 한다.</p>\n<div data-math=\"display\">C_{\\mathrm{run}}=C_{\\mathrm{prep}}+k(C_{\\mathrm{oracle}}+C_{\\mathrm{diff}})+C_{\\mathrm{readout}}</div>\n<p>고전 데이터가 외부에 있다면 중첩된 인덱스로 데이터를 읽는 과정도 구현해야 한다. 785회라는 숫자만으로 전체 실행 시간을 판단하기 어려운 이유다.</p>"
    },
    {
      "id": "discussion",
      "title": "6. Discussion",
      "html": "<p>Grover’s Algorithm에서 정답을 모른 채로 구현할 수 있었던 연산은 두 가지였다. 규칙에 따라 부호를 바꾸고, 처음 준비한 상태를 기준으로 반사하는 것이다.</p>\n<p>그런데 찾으려는 것이 가장 작은 비용을 갖는 후보라면 어떨까?</p>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">후보</th><th scope=\"col\">A</th><th scope=\"col\">B</th><th scope=\"col\">C</th><th scope=\"col\">D</th></tr>\n</thead><tbody>\n<tr><td>비용</td><td>15</td><td>7</td><td>12</td><td>3</td></tr>\n</tbody></table></div>\n<p>비용이 10보다 작은지 검사하면 B와 D가 모두 정답으로 표시된다. 이 판정만으로는 3이 7보다 좋다는 정보가 사라진다. 기준을 갱신하면서 다시 탐색하는 방법도 있지만, 다른 가능성이 궁금해졌다.</p>\n<blockquote><p>비용 함수의 값을 그대로 양자 상태의 위상에 반영하면 어떨까?</p></blockquote>"
    }
  ],
  "sourceText": [
    {
      "title": "A Fast Quantum Mechanical Algorithm for Database Search",
      "detail": "Lov K. Grover, STOC (1996)."
    },
    {
      "title": "Quantum Amplitude Amplification and Estimation",
      "detail": "Gilles Brassard, Peter Høyer, Michele Mosca & Alain Tapp (2000)."
    },
    {
      "title": "IBM Quantum Learning — Choosing the Number of Iterations",
      "detail": "Fundamentals of Quantum Algorithms, Grover’s Algorithm."
    }
  ]
};
