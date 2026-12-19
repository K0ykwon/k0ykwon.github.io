export default {
  "title": "Quantum Computing - 06. 양자컴퓨터에서 연속적인 값을 표현할 수 있을까?",
  "summary": "위상만 바꿨는데 파동의 중심이 움직인다. 가우시안 파동묶음으로 연속변수 QAOA의 한 층을 계산해 본다.",
  "partLabel": "연속변수와 CV-QAOA",
  "sections": [
    {
      "id": "intro",
      "title": "0. Introduction",
      "html": "<p>지금까지는 양자컴퓨터의 측정 결과를 00, 01, 10, 11과 같은 Bitstring으로 표현했다. MaxCut에서는 각 정점이 어느 그룹에 속하는지만 정하면 되므로 이 표현이 자연스러웠다.</p>\n<p>그렇다면 0과 1 사이의 실수 x에 대해 함숫값이 가장 작아지는 위치를 찾고 싶다면 어떻게 할 수 있을까?</p>\n<p>가장 먼저 떠오르는 방법은 구간을 일정한 간격으로 나누고 각 지점에 번호를 붙이는 것이다. 양 끝점을 포함해 n개의 Qubit으로 표현하면 다음과 같다.</p>\n<div data-math=\"display\">x_k=\\frac{k}{2^n-1},\\qquad k=0,\\ldots,2^n-1.</div>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">Qubit 수</th><th scope=\"col\">격자점 수</th><th scope=\"col\">간격</th></tr>\n</thead><tbody>\n<tr><td>2</td><td>4</td><td>1/3</td></tr>\n<tr><td>4</td><td>16</td><td>1/15</td></tr>\n<tr><td>8</td><td>256</td><td>1/255</td></tr>\n<tr><td>16</td><td>65,536</td><td>1/65,535</td></tr>\n</tbody></table></div>\n<p>이 방식으로 원하는 정밀도에 맞게 이산화할 수 있다. 그런데 물리계에는 처음부터 위치처럼 연속적인 측정값을 갖는 자유도도 있다.</p>\n<blockquote><p>계산하고 싶은 변수를 물리계의 위치 자체에 대응시킬 수는 없을까?</p></blockquote>"
    },
    {
      "id": "continuous",
      "title": "1. Continuous-Variable Quantum Computing",
      "html": "<p>Qubit 하나의 순수 상태를 나타내는 계수는 이미 연속적인 복소수다. 그런데 계산 기저에서 측정하면 얻을 수 있는 결과는 두 개뿐이다.</p>\n<div data-math=\"display\">|\\psi\\rangle=\\alpha|0\\rangle+\\beta|1\\rangle</div>\n<p>Continuous-Variable Quantum Computing에서는 위치와 운동량처럼 연속적인 스펙트럼을 갖는 관측량을 사용한다. 빛의 한 모드에서 서로 직교하는 두 Quadrature가 대표적인 예다.</p>\n<p>위치 기저를 사용하면 이산적인 합이 적분으로 바뀐다.</p>\n<div data-math=\"display\">|\\psi\\rangle=\\int_{-\\infty}^{\\infty}\\psi(x)|x\\rangle\\,dx,\\qquad\\psi(x)=\\langle x|\\psi\\rangle</div>\n<div data-math=\"display\">\\int_{-\\infty}^{\\infty}|\\psi(x)|^2\\,dx=1</div>\n<p>여기서 절댓값의 제곱은 확률 밀도다. 위치가 특정 구간에 들어올 확률은 그 구간의 면적을 구해야 한다.</p>\n<div data-math=\"display\">P(a\\le X\\le b)=\\int_a^b|\\psi(x)|^2\\,dx</div>\n<p>예를 들어 매끄러운 밀도에서 정확히 x가 2일 확률은 0이다. 최적점 근처를 찾는 문제라면 2에서 얼마나 벗어나도 성공으로 볼 것인지 먼저 정해야 한다.</p>"
    },
    {
      "id": "quadratures",
      "title": "2. Position and Momentum",
      "html": "<p>이 글에서는 단위를 정해 <span data-math=\"inline\">\\hbar=1</span>로 둔다. 위치 표현에서 위치 연산자는 x를 곱하고, 운동량 연산자는 x에 대해 미분한다.</p>\n<div data-math=\"display\">\\hat x\\psi(x)=x\\psi(x),\\qquad \\hat p\\psi(x)=-i\\frac{d}{dx}\\psi(x)</div>\n<p>두 연산자의 순서를 바꿔 보면 차이가 남는다.</p>\n<div data-math=\"display\">\\hat x\\hat p\\psi=-ix\\psi',\\qquad \\hat p\\hat x\\psi=-i(\\psi+x\\psi')</div>\n<div data-math=\"display\">[\\hat x,\\hat p]\\psi=i\\psi,\\qquad [\\hat x,\\hat p]=iI</div>\n<p>위치와 운동량의 분포 폭에는 다음과 같은 제약이 있다.</p>\n<div data-math=\"display\">\\Delta x\\,\\Delta p\\ge\\frac12.</div>\n<p>위치를 좁게 모은 상태를 준비할수록 운동량 분포가 가질 수 있는 최소 폭은 넓어진다. 이 관계가 뒤에서 최적화 결과의 폭을 결정한다.</p>"
    },
    {
      "id": "gaussian",
      "title": "3. Gaussian Wavepacket",
      "html": "<h3>3.1. Center and Width</h3>\n<p>가장 다루기 쉬운 예로 중심이 μ이고 위치 표준편차가 σ인 Gaussian Wavepacket을 생각해 보자.</p>\n<div data-math=\"display\">\\psi(x)=A\\exp\\left[-\\frac{(x-\\mu)^2}{4\\sigma^2}\\right],\\qquad A=(2\\pi\\sigma^2)^{-1/4}</div>\n<div data-math=\"display\">|\\psi(x)|^2=\\frac1{\\sqrt{2\\pi}\\sigma}\\exp\\left[-\\frac{(x-\\mu)^2}{2\\sigma^2}\\right]</div>\n<p>파동함수의 지수 분모가 왜 4σ²인지 궁금했는데, 확률 밀도를 구하면서 지수가 두 배가 된다는 것을 생각하면 익숙한 정규분포가 나온다.</p>\n<h3>3.2. Linear and Quadratic Phase</h3>\n<p>여기에 위치에 따라 변하는 위상을 추가해 보자.</p>\n<div data-math=\"display\">\\psi(x)=A\\exp\\left[-\\frac{(x-\\mu)^2}{4\\sigma^2}+iq(x-\\mu)+i\\chi(x-\\mu)^2\\right]</div>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">파라미터</th><th scope=\"col\">의미</th></tr>\n</thead><tbody>\n<tr><td><span data-math=\"inline\">\\mu</span></td><td>위치 분포의 중심</td></tr>\n<tr><td><span data-math=\"inline\">\\sigma</span></td><td>위치 분포의 표준편차</td></tr>\n<tr><td><span data-math=\"inline\">q</span></td><td>선형 위상이 정하는 평균 운동량</td></tr>\n<tr><td><span data-math=\"inline\">\\chi</span></td><td>이차 위상이 조절하는 위치와 운동량의 상관관계</td></tr>\n</tbody></table></div>\n<p>q와 χ를 바꾸더라도 위치 확률 밀도는 변하지 않는다. 대신 파동함수의 실수부와 허수부가 달라진다.</p>\n<figure id=\"quantum-computing-06-wavepacket-figure\" data-qubit=\"wavepacket\"></figure>\n<p>위상을 위치에 대해 미분하면 중심에서 얼마나 떨어져 있는지에 따라 기울기가 달라진다.</p>\n<div data-math=\"display\">\\varphi'(x)=q+2\\chi(x-\\mu)</div>\n<p>평균 운동량은 q다. 이차 위상이 있으면 중심 양쪽의 위상 기울기가 달라져 운동량 분산에 항이 추가된다.</p>\n<div data-math=\"display\">\\langle\\hat p\\rangle=q,\\quad \\sigma_x=\\sigma,\\quad \\sigma_p^2=\\frac1{4\\sigma^2}+4\\chi^2\\sigma^2</div>\n<div data-math=\"display\">\\operatorname{Cov}_{\\mathrm{sym}}(x,p)=\\frac12\\langle\\{\\hat x-\\mu,\\hat p-q\\}\\rangle=2\\chi\\sigma^2</div>\n<p>χ가 0이면 두 표준편차의 곱이 정확히 1/2이다. q를 올려도 운동량의 평균만 바뀌고 폭은 그대로다.</p>"
    },
    {
      "id": "fourier",
      "title": "4. Fourier Transform",
      "html": "<p>같은 양자 상태를 운동량 기저에서 표현하려면 Fourier Transform을 사용한다. 여기서는 다음 부호와 정규화 규약을 사용한다.</p>\n<div data-math=\"display\">\\widetilde\\psi(p)=\\frac1{\\sqrt{2\\pi}}\\int_{-\\infty}^{\\infty}e^{-ipx}\\psi(x)\\,dx</div>\n<div data-math=\"display\">\\psi(x)=\\frac1{\\sqrt{2\\pi}}\\int_{-\\infty}^{\\infty}e^{ipx}\\widetilde\\psi(p)\\,dp</div>\n<p>χ가 0인 Gaussian Wavepacket을 대입하면 운동량 쪽에서도 가우시안이 나온다.</p>\n<div data-math=\"display\">\\widetilde\\psi(p)=\\left(\\frac{2\\sigma^2}{\\pi}\\right)^{1/4}e^{-\\sigma^2(p-q)^2}e^{-ip\\mu}</div>\n<p>위치 분포를 옮기는 μ가 이번에는 위상에 나타나고, 위치 표현에서 위상에만 있던 q가 운동량 분포의 중심이 된다.</p>\n<p>위치만 측정해서 구분되지 않던 상태를 다른 기저에서는 구분할 수 있다. 1편에서 상대 위상이 다른 두 Qubit에 Hadamard Gate를 적용했던 장면과 닮았다.</p>"
    },
    {
      "id": "cvqaoa",
      "title": "5. Continuous-Variable QAOA",
      "html": "<p>4편의 QAOA에서는 각 Bitstring의 비용에 따라 위상을 바꾸고 X 연산으로 후보들을 섞었다. 변수가 연속적일 때는 목적함수를 위치에 대한 연산자로 정의할 수 있다.</p>\n<div data-math=\"display\">H_C=C(\\hat x),\\qquad H_M=\\frac{\\hat p^2}{2}</div>\n<p>질량을 1로 둔 자유입자의 운동에너지를 Mixer로 사용한다. 이번에는 비용을 최소화하는 문제를 생각한다.</p>\n<div data-math=\"display\">U(\\gamma,\\beta)=e^{-i\\beta\\hat p^2/2}e^{-i\\gamma C(\\hat x)}</div>\n<p>먼저 위치 기저에서 Cost Operator를 적용한다.</p>\n<div data-math=\"display\">\\psi_C(x)=e^{-i\\gamma C(x)}\\psi(x),\\qquad |\\psi_C(x)|^2=|\\psi(x)|^2</div>\n<p>운동량 기저로 옮기면 운동에너지 연산도 각 성분에 위상을 곱하는 형태가 된다.</p>\n<div data-math=\"display\">\\widetilde\\psi_C=\\mathcal F[\\psi_C],\\qquad \\widetilde\\psi_M(p)=e^{-i\\beta p^2/2}\\widetilde\\psi_C(p)</div>\n<p>마지막으로 다시 위치 표현으로 돌아온다.</p>\n<div data-math=\"display\">\\psi_{\\mathrm{out}}(x)=\\mathcal F^{-1}\\!\\left[e^{-i\\beta p^2/2}\\mathcal F[e^{-i\\gamma C(x)}\\psi(x)]\\right]\\!(x)</div>\n<p>각 위상 연산은 자신이 대각화되는 기저의 확률을 보존한다. 두 연산의 기저가 다르기 때문에 처음과 마지막의 위치 분포는 달라질 수 있다.</p>"
    },
    {
      "id": "motion",
      "title": "6. Why Does the Wavepacket Move?",
      "html": "<p>이 과정을 연산자의 변화로 살펴보면 어디로 이동하는지 알 수 있다. 비용에 의한 위상 변화를 거친 뒤의 운동량을 계산해 보자.</p>\n<div data-math=\"display\">\\hat p'=U_C^\\dagger\\hat p U_C</div>\n<div data-math=\"display\">\\hat p'\\psi(x)=e^{i\\gamma C(x)}\\left(-i\\frac d{dx}\\right)\\left[e^{-i\\gamma C(x)}\\psi(x)\\right]</div>\n<div data-math=\"display\">=\\left(-i\\frac d{dx}-\\gamma C'(x)\\right)\\psi(x)</div>\n<p>따라서 비용 함수의 기울기에 비례해 운동량이 바뀐다. 이어지는 자유 진화에서는 그 운동량에 따라 위치가 이동한다.</p>\n<div data-math=\"display\">\\boxed{\\hat p'=\\hat p-\\gamma C'(\\hat x)}</div>\n<div data-math=\"display\">\\boxed{\\hat x'=\\hat x+\\beta\\hat p'=\\hat x+\\beta\\hat p-\\beta\\gamma C'(\\hat x)}</div>\n<p>식의 마지막 항은 Gradient Descent와 비슷하게 생겼다. 다만 여기서는 위치와 운동량이 연산자다. 평균을 취해도 일반적으로 다음 두 값은 같지 않다.</p>\n<div data-math=\"display\">\\langle C'(\\hat x)\\rangle\\ne C'(\\langle\\hat x\\rangle)\\quad\\text{in general}</div>\n<p>예를 들어 비용이 x의 네제곱이라면 평균 운동량의 변화에는 위치의 세제곱 평균이 필요하다. 중심만 추적하는 것으로는 충분하지 않다.</p>"
    },
    {
      "id": "example",
      "title": "7. A Simple Example",
      "html": "<p>계산을 끝까지 해 볼 수 있는 이차함수를 선택하자.</p>\n<div data-math=\"display\">C(x)=\\frac12(x-a)^2,\\qquad C'(x)=x-a</div>\n<div data-math=\"display\">\\hat p'=\\hat p-\\gamma(\\hat x-a),\\qquad \\hat x'=(1-\\beta\\gamma)\\hat x+\\beta\\hat p+\\beta\\gamma a</div>\n<p>초기 평균 위치와 운동량을 모두 0으로 두고, 이차 위상도 0으로 두자. 이 경우 위치와 운동량의 대칭화된 공분산은 0이다.</p>\n<div data-math=\"display\">\\langle\\hat x'\\rangle=\\beta\\gamma a</div>\n<div data-math=\"display\">\\operatorname{Var}(x')=(1-\\beta\\gamma)^2\\sigma^2+\\frac{\\beta^2}{4\\sigma^2}</div>\n<p>βγ가 1이면 중심은 한 번에 최솟값을 갖는 위치에 도달한다. 그렇다면 최적화는 끝난 것일까?</p>\n<div data-math=\"display\">\\mathbb E[C(X')]=\\frac12\\left[(\\mathbb E[X']-a)^2+\\operatorname{Var}(X')\\right]</div>\n<p>목표를 <span data-math=\"inline\">a=2</span>, 초기 폭을 <span data-math=\"inline\">\\sigma=1/\\sqrt2</span>로 두고 세 가지 조합을 비교해 보자.</p>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">γ</th><th scope=\"col\">β</th><th scope=\"col\">평균 위치</th><th scope=\"col\">위치 분산</th><th scope=\"col\">기대 비용</th></tr>\n</thead><tbody>\n<tr><td>0.5</td><td>2.0</td><td>2</td><td>2.000</td><td>1.0000</td></tr>\n<tr><td>1.0</td><td>1.0</td><td>2</td><td>0.500</td><td>0.2500</td></tr>\n<tr><td>2.0</td><td>0.5</td><td>2</td><td>0.125</td><td>0.0625</td></tr>\n</tbody></table></div>\n<figure id=\"quantum-computing-06-evolution-figure\" data-qubit=\"evolution\"></figure>\n<p>세 파동의 중심은 모두 2다. 그런데 첫 번째와 세 번째의 기대 비용은 16배 차이가 난다. 첫 번째 설정에서 운동량의 불확실성이 더 긴 자유 진화를 거치며 위치의 분산으로 전달되기 때문이다.</p>\n<p>γ를 끝없이 키우고 β를 줄이면 얼마든지 좁힐 수 있을 것처럼 보인다. 하지만 그 과정에서 필요한 운동량의 범위와 에너지 역시 커진다. 실제 장치의 제약과 측정 분해능까지 고려해야 한다.</p>"
    },
    {
      "id": "discussion",
      "title": "8. Discussion",
      "html": "<p>처음에는 실수를 어떻게 저장할지 궁금해서 시작했다. 계산을 따라가다 보니 하나의 값을 저장한다는 표현보다 어디에 얼마나 넓게 분포해 있는지, 그 분포가 다음 연산에서 어떻게 변하는지에 더 관심이 갔다.</p>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">구분</th><th scope=\"col\">이산변수</th><th scope=\"col\">연속변수</th></tr>\n</thead><tbody>\n<tr><td>상태</td><td><span data-math=\"inline\">\\sum_x\\alpha_x|x\\rangle</span></td><td><span data-math=\"inline\">\\int\\psi(x)|x\\rangle\\,dx</span></td></tr>\n<tr><td>기저</td><td>비트열</td><td>위치, 운동량</td></tr>\n<tr><td>확률</td><td><span data-math=\"inline\">|\\alpha_x|^2</span></td><td><span data-math=\"inline\">|\\psi(x)|^2\\,dx</span></td></tr>\n<tr><td>Cost Operator</td><td><span data-math=\"inline\">e^{-i\\gamma C(x)}</span></td><td><span data-math=\"inline\">e^{-i\\gamma C(\\hat x)}</span></td></tr>\n<tr><td>Mixer Hamiltonian</td><td><span data-math=\"inline\">\\sum_i X_i</span></td><td><span data-math=\"inline\">\\hat p^2/2</span></td></tr>\n</tbody></table></div>\n<p>연속적인 상태 공간을 쓴다고 한 번의 측정으로 무한한 정밀도의 정보를 얻을 수 있는 것은 아니다. 이번에도 측정할 때마다 위치 하나를 얻고, 여러 번의 측정으로 원하는 구간에 얼마나 자주 들어오는지를 확인한다.</p>\n<p>1편에서 동전과 Qubit을 비교할 때도, 보조 Qubit을 지울 때도, 정답을 증폭하거나 오류를 검사할 때도 비슷한 질문으로 돌아오게 된다.</p>\n<blockquote><p>양자 상태가 표현할 수 있는 수많은 가능성 중에서, 우리가 정말로 필요로 하는 정보를 어떻게 효율적으로 얻어낼 수 있을까?</p></blockquote>"
    }
  ],
  "sourceText": [
    {
      "title": "Gaussian Quantum Information",
      "detail": "Christian Weedbrook et al., Reviews of Modern Physics 84, 621–669 (2012)."
    },
    {
      "title": "A Quantum Approximate Optimization Algorithm for Continuous Problems",
      "detail": "Guillaume Verdon, Juan Miguel Arrazola, Kamil Brádler & Nathan Killoran (2019)."
    },
    {
      "title": "A Quantum Approximate Optimization Algorithm",
      "detail": "Edward Farhi, Jeffrey Goldstone & Sam Gutmann (2014)."
    }
  ]
};
