export default {
  "title": "Quantum Computing - 04. 양자컴퓨터는 어떻게 최적화 문제를 해결하는가?",
  "summary": "MaxCut을 양자회로로 옮겨 본다. 평균적으로 좋은 답을 얻는 회로가 최적해도 가장 자주 내놓을까?",
  "partLabel": "최적화와 QAOA",
  "sections": [
    {
      "id": "intro",
      "title": "0. Introduction",
      "html": "<p>지난 글에서 비용이 15, 7, 12, 3인 네 후보를 살펴봤다. 비용이 10보다 작은 후보만 골라내면 7과 3의 차이를 활용할 수 없었다.</p>\n<p>조건을 만족하면 위상을 π만큼 바꾸던 연산을 조금 수정해 보자. 각 후보의 비용에 비례하여 위상을 바꾸는 것이다.</p>\n<div data-math=\"display\">|x\\rangle\\longmapsto e^{-i\\gamma C(x)}|x\\rangle</div>\n<p>이 연산만으로는 측정 확률이 달라지지 않는다. 그러면 서로 다른 위상을 부여한 상태들을 어떻게 섞어야 좋은 해를 자주 측정할 수 있을까?</p>\n<p>이번에는 정점이 네 개인 그래프를 이용해 Quantum Approximate Optimization Algorithm, 줄여서 QAOA가 하는 일을 따라가 보려고 한다.</p>"
    },
    {
      "id": "maxcut",
      "title": "1. Combinatorial Optimization",
      "html": "<h3>1.1. MaxCut</h3>\n<p>정점들을 두 그룹으로 나누되, 서로 다른 그룹에 속한 두 정점을 연결하는 간선의 수가 최대가 되도록 나누는 문제를 MaxCut이라고 한다.</p>\n<p>정점 A, B, C, D를 순서대로 연결하고 D와 A도 연결한 정사각형을 생각해 보자.</p>\n<div data-math=\"display\">V=\\{A,B,C,D\\},\\qquad E=\\{AB,BC,CD,DA\\}</div>\n<p>각 정점에 0 또는 1을 할당하여 어느 그룹에 속하는지 나타내자. 양 끝의 값이 다를 때만 그 간선의 점수가 1이 된다.</p>\n<div data-math=\"display\">C(x)=\\sum_{(i,j)\\in E}(x_i\\oplus x_j),\\qquad x^\\star\\in\\arg\\max_{x\\in\\{0,1\\}^n}C(x)</div>\n<p>앞선 예제와 달리 여기서는 값이 클수록 좋다. 최소화 문제라면 목적함수에 마이너스 부호를 붙여 최대화 형태로 쓸 수 있다.</p>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">ABCD</th><th scope=\"col\">가로지르는 간선</th><th scope=\"col\">Cut</th></tr>\n</thead><tbody>\n<tr><td>0000</td><td>없음</td><td>0</td></tr>\n<tr><td>0011</td><td>BC, DA</td><td>2</td></tr>\n<tr><td>0101</td><td>AB, BC, CD, DA</td><td>4</td></tr>\n<tr><td>1010</td><td>AB, BC, CD, DA</td><td>4</td></tr>\n</tbody></table></div>\n<p>아래에서 0011을 만든 다음 B와 C의 그룹을 바꿔 보자. 대각선 AC를 추가하면 기존의 최적해가 새 간선에서도 점수를 얻을 수 있을까?</p>\n<figure id=\"quantum-computing-04-maxcut-figure\" data-qubit=\"maxcut\"></figure>\n<p>모든 정점의 값을 동시에 뒤집어도 Cut은 변하지 않는다. 따라서 이 정사각형에서는 최적해에 해당하는 Bitstring이 두 개다.</p>"
    },
    {
      "id": "hamiltonian",
      "title": "2. Hamiltonian",
      "html": "<h3>2.1. Cost Hamiltonian</h3>\n<p>각 Bitstring을 기저 상태에 대응시켰다. 이제 그 상태의 비용을 어떻게 연산자로 표현할 수 있을까?</p>\n<p>양자역학에서 Hamiltonian은 에너지와 시간에 따른 상태 변화를 기술한다. 여기서는 계산 기저의 각 상태가 목적함수 값을 고윳값으로 갖도록 연산자를 구성한다.</p>\n<div data-math=\"display\">H_C|x\\rangle=C(x)|x\\rangle,\\qquad H_C=\\sum_x C(x)|x\\rangle\\langle x|</div>\n<p>이를 문자 그대로 구현하려면 모든 후보의 비용을 먼저 계산해야 하는 것처럼 보인다. MaxCut의 목적함수는 각 간선의 기여를 더한 값이므로 간선 하나에 대한 연산자부터 구하면 된다.</p>\n<div data-math=\"display\">Z|0\\rangle=|0\\rangle,\\qquad Z|1\\rangle=-|1\\rangle</div>\n<div data-math=\"display\">Z_i Z_j|x\\rangle=(-1)^{x_i+x_j}|x\\rangle</div>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">두 비트</th><th scope=\"col\"><span data-math=\"inline\">Z_iZ_j</span>의 고윳값</th><th scope=\"col\"><span data-math=\"inline\">(I-Z_iZ_j)/2</span>의 고윳값</th></tr>\n</thead><tbody>\n<tr><td>00</td><td>+1</td><td>0</td></tr>\n<tr><td>01</td><td>−1</td><td>1</td></tr>\n<tr><td>10</td><td>−1</td><td>1</td></tr>\n<tr><td>11</td><td>+1</td><td>0</td></tr>\n</tbody></table></div>\n<p>두 비트가 다를 때만 1을 얻었다. 이 항을 모든 간선에 대해 더하면 원하는 Cost Hamiltonian을 얻는다.</p>\n<div data-math=\"display\">H_C=\\frac12\\sum_{(i,j)\\in E}(I-Z_iZ_j)</div>\n<p>예를 들어 0101에 이 연산자를 적용하면 네 항이 각각 1씩 기여한다.</p>\n<div data-math=\"display\">H_C|0101\\rangle=4|0101\\rangle</div>"
    },
    {
      "id": "qaoa",
      "title": "3. Quantum Approximate Optimization Algorithm",
      "html": "<h3>3.1. Initial State</h3>\n<p>처음에는 모든 그룹 할당을 동일한 Amplitude로 준비한다.</p>\n<div data-math=\"display\">|s\\rangle=|+\\rangle^{\\otimes n}=\\frac1{\\sqrt{2^n}}\\sum_{x\\in\\{0,1\\}^n}|x\\rangle</div>\n<p>정사각형에서는 가능한 16개 중 두 개가 최적해이므로 초기 성공 확률은 12.5%다.</p>\n<h3>3.2. Cost Operator</h3>\n<p>Cost Hamiltonian을 이용해 각 상태에 위상을 부여한다.</p>\n<div data-math=\"display\">U_C(\\gamma)=e^{-i\\gamma H_C},\\qquad U_C(\\gamma)|x\\rangle=e^{-i\\gamma C(x)}|x\\rangle</div>\n<p>정사각형에서 γ를 π/4로 두면 Cut이 0, 2, 4인 상태에는 각각 1, −i, −1이 곱해진다. 세 수 모두 절댓값은 1이다.</p>\n<p>각 간선 항은 서로 교환하므로 이 연산을 간선별로 나눌 수 있다. 전체에 공통인 위상을 제외하면 각 간선에서 ZZ 회전을 구현하면 된다.</p>\n<div data-math=\"display\">U_C(\\gamma)=e^{-i\\gamma |E|/2}\\prod_{(i,j)\\in E}e^{i\\gamma Z_iZ_j/2}</div>\n<h3>3.3. Mixer Hamiltonian</h3>\n<p>다음으로 서로 다른 Bitstring 사이에서 Amplitude가 이동하도록 한다. 가장 흔히 사용하는 Mixer는 각 Qubit에 작용하는 X 연산의 합이다.</p>\n<div data-math=\"display\">H_M=\\sum_{i=1}^{n}X_i,\\qquad U_M(\\beta)=e^{-i\\beta H_M}=\\bigotimes_{i=1}^n e^{-i\\beta X}</div>\n<div data-math=\"display\">e^{-i\\beta X}|0\\rangle=\\cos\\beta|0\\rangle-i\\sin\\beta|1\\rangle</div>\n<p>한 비트가 유지되는 경로에는 cos β가, 바뀌는 경로에는 −i sin β가 곱해진다. 여러 출발점에서 같은 결과로 오는 경로가 만나면서 앞에서 부여한 위상이 측정 확률에 영향을 준다.</p>\n<p>두 연산을 한 번씩 적용하면 한 층이 된다. p층에서는 매 층마다 각도를 다르게 정할 수 있다.</p>\n<div data-math=\"display\">|\\psi_p\\rangle=U_M(\\beta_p)U_C(\\gamma_p)\\cdots U_M(\\beta_1)U_C(\\gamma_1)|s\\rangle</div>"
    },
    {
      "id": "mechanism",
      "title": "4. How Does QAOA Work?",
      "html": "<h3>4.1. Two-Qubit Example</h3>\n<p>정점 두 개를 잇는 간선 하나만 남겨 보자. 두 비트가 다른 01과 10이 최적해다.</p>\n<div data-math=\"display\">H_C=\\frac12(I-Z_1Z_2)</div>\n<div data-math=\"display\">U_C(\\gamma)|++\\rangle=\\frac{|00\\rangle+e^{-i\\gamma}|01\\rangle+e^{-i\\gamma}|10\\rangle+|11\\rangle}{2}</div>\n<p>이제 Mixer를 거쳐 01에 도착하는 항을 모아 보자. 01과 10에서 출발한 항은 비트를 각각 0개, 2개 뒤집는다. 00과 11에서 출발한 항은 비트를 하나씩 뒤집는다.</p>\n<div data-math=\"display\">a_{01}=\\frac12\\left[e^{-i\\gamma}(\\cos^2\\beta-\\sin^2\\beta)-2i\\cos\\beta\\sin\\beta\\right]</div>\n<div data-math=\"display\">=\\frac12\\left(e^{-i\\gamma}\\cos2\\beta-i\\sin2\\beta\\right)</div>\n<p>대칭성에 의해 10에 도착하는 Amplitude도 같다. 따라서 간선을 자를 확률은 다음과 같다.</p>\n<div data-math=\"display\">P_{\\mathrm{cut}}=2|a_{01}|^2=\\frac12(1+\\sin4\\beta\\sin\\gamma).</div>\n<p>여기에 γ를 π/2, β를 π/8로 넣으면 확률이 정확히 1이 된다. 01과 10 중 어느 하나가 나올 확률은 각각 1/2이다.</p>\n<p>작은 예제에서는 좋은 각도를 식에서 바로 읽을 수 있다. 그래프가 달라지면 같은 각도로도 결과가 달라진다.</p>"
    },
    {
      "id": "parameters",
      "title": "5. Parameter Optimization",
      "html": "<p>어떤 각도가 좋은지 모른다면 회로를 여러 번 실행해 측정 결과의 평균을 구할 수 있다.</p>\n<div data-math=\"display\">F_p(\\boldsymbol\\gamma,\\boldsymbol\\beta)=\\langle\\psi_p|H_C|\\psi_p\\rangle=\\sum_x C(x)|\\langle x|\\psi_p\\rangle|^2</div>\n<div data-math=\"display\">\\widehat F_p=\\frac1S\\sum_{r=1}^S C(x^{(r)})</div>\n<p>한 번 측정하면 Bitstring 하나를 얻는다. 그 결과로 모든 간선의 점수를 계산할 수 있다. 이 과정을 S번 반복해 얻은 추정치를 고전 최적화기에 전달하고, 새 각도를 받아 다시 실행한다.</p>\n<p>이렇게 양자회로가 분포를 만들고 고전 최적화기가 파라미터를 갱신하기 때문에 QAOA를 하이브리드 알고리즘이라고 부른다.</p>\n<p>아래 그림은 한 층의 회로를 직접 계산한 결과다. 간선 하나와 정사각형을 번갈아 선택하고 같은 각도에서 얼마나 다른 분포가 나오는지 비교해 보자. 유한한 측정 횟수에서 생기는 표본 오차는 제외했다.</p>\n<figure id=\"quantum-computing-04-landscape-figure\" data-qubit=\"landscape\"></figure>"
    },
    {
      "id": "success",
      "title": "6. Expected Cost vs. Success Probability",
      "html": "<p>정사각형의 경우 한 층의 기대 Cut은 다음과 같다.</p>\n<div data-math=\"display\">F_1=2(1+\\sin4\\beta\\sin\\gamma\\cos\\gamma).</div>\n<p>γ를 π/4, β를 π/8로 두면 기댓값은 3이다. 그런데 정사각형에서 간선을 정확히 세 개 자르는 경우가 있을까?</p>\n<p>시작점에서 한 바퀴를 돌아 같은 그룹으로 돌아오려면 그룹이 바뀌는 횟수는 짝수여야 한다. 가능한 값은 0, 2, 4뿐이다.</p>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">Cut</th><th scope=\"col\">초기 분포</th><th scope=\"col\">QAOA 한 층 적용 후</th></tr>\n</thead><tbody>\n<tr><td>0</td><td>12.5%</td><td>3.125%</td></tr>\n<tr><td>2</td><td>75%</td><td>43.75%</td></tr>\n<tr><td>4</td><td>12.5%</td><td>53.125%</td></tr>\n</tbody></table></div>\n<div data-math=\"display\">\\mathbb E[C]=0(0.03125)+2(0.4375)+4(0.53125)=3</div>\n<div data-math=\"display\">P(C=4)=0.53125</div>\n<p>기댓값을 최적값으로 나눈 비율은 75%다. 최적해를 얻을 확률은 약 53.1%다. 두 숫자가 답하는 질문은 다르다.</p>\n<p>두 지표로 회로의 순위를 매기면 순서가 바뀔 수도 있다. 이번에는 최댓값이 10인 가상의 문제에서 두 분포를 비교해 보자.</p>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">분포</th><th scope=\"col\">0점</th><th scope=\"col\">9점</th><th scope=\"col\">10점</th><th scope=\"col\">기댓값</th><th scope=\"col\">최적해 확률</th></tr>\n</thead><tbody>\n<tr><td>A</td><td>0%</td><td>90%</td><td>10%</td><td>9.1</td><td>10%</td></tr>\n<tr><td>B</td><td>30%</td><td>0%</td><td>70%</td><td>7.0</td><td>70%</td></tr>\n</tbody></table></div>\n<p>한 번 뽑은 답을 반드시 사용해야 한다면 평균 점수가 높은 A가 유리할 수 있다. 여러 번 뽑아 가장 좋은 값만 사용한다면 B가 매력적이다. 한 번의 성공 확률이 p일 때 독립적으로 S번 뽑아 한 번 이상 성공할 확률은 다음과 같다.</p>\n<div data-math=\"display\">P_{\\ge1}=1-(1-p)^S.</div>"
    },
    {
      "id": "discussion",
      "title": "7. Discussion",
      "html": "<p>QAOA를 공부하면서 가장 의외였던 숫자는 기댓값 3이었다. 실제로 한 번도 측정할 수 없는 값이 최적화의 목표로 쓰이고 있었기 때문이다.</p>\n<p>목적함수로 위상을 정해도 좋은 해를 얻을 수 있을지는 Mixer와 각도에 달려 있다. 층을 추가하면 선택 가능한 회로가 늘어나지만, 더 많은 파라미터를 찾고 더 긴 회로를 실행해야 한다.</p>\n<p>그 과정에서 오류가 발생하면 어떻게 될까? 계산 도중 상태를 직접 읽어 확인한다면 지금까지 만들었던 중첩이 깨질 수도 있다.</p>\n<blockquote><p>계산 중인 값을 알아내지 않고도 어디서 오류가 발생했는지 알 수 있을까?</p></blockquote>"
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
