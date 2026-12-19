export default {
  "title": "Quantum Computing - 05. 측정하면 상태가 붕괴하는데 어떻게 오류를 정정할 수 있을까?",
  "summary": "논리 큐비트의 값을 읽지 않고 오류의 흔적을 측정하는 방법을 세 큐비트 반복 코드에서 Surface Code까지 따라간다.",
  "partLabel": "양자 오류 정정",
  "sections": [
    {
      "id": "intro",
      "title": "0. Introduction",
      "html": "<p>고전 컴퓨터에서 하나의 Bit를 세 곳에 저장했다고 하자. 나중에 읽은 값이 010이라면 가운데 Bit에 오류가 생겼다고 추정하고 000으로 고칠 수 있다.</p>\n<p>이를 양자컴퓨터에도 적용하려고 하면 바로 두 가지 문제가 생긴다.</p>\n<blockquote><p>임의의 양자 상태를 똑같이 세 개 만들 수 있을까? 세 값을 읽는 순간 보존하려던 중첩은 어떻게 될까?</p></blockquote>\n<p>이 질문을 풀기 위해 처음부터 오류가 하나 발생한 경우를 생각해 보자. 알고 싶은 것은 저장했던 값일까, 아니면 어느 자리가 달라졌는지일까?</p>"
    },
    {
      "id": "cloning",
      "title": "1. No-Cloning Theorem",
      "html": "<p>임의의 상태를 복제하는 연산 U가 존재한다고 가정하자. 적어도 두 기저 상태에 대해서는 다음 조건을 만족해야 한다.</p>\n<div data-math=\"display\">U|0\\rangle|0\\rangle=|00\\rangle,\\qquad U|1\\rangle|0\\rangle=|11\\rangle</div>\n<p>그렇다면 선형성에 의해 중첩 상태에서는 다음 결과가 나온다.</p>\n<div data-math=\"display\">U(\\alpha|0\\rangle+\\beta|1\\rangle)|0\\rangle=\\alpha|00\\rangle+\\beta|11\\rangle</div>\n<p>반면 원하던 복제 결과를 직접 전개하면 다음과 같다.</p>\n<div data-math=\"display\">|\\psi\\rangle|\\psi\\rangle=\\alpha^2|00\\rangle+\\alpha\\beta|01\\rangle+\\alpha\\beta|10\\rangle+\\beta^2|11\\rangle</div>\n<p>예를 들어 입력이 <span data-math=\"inline\">|+\\rangle</span>라면 첫 번째 식은 Bell State이고, 두 번째 식에는 네 기저 상태가 모두 등장한다.</p>\n<p>더 일반적으로 복제 전후에 두 입력의 내적이 보존되어야 한다. 복제 장치가 같은 상태로 끝난다고 놓으면 다음 조건을 얻는다.</p>\n<div data-math=\"display\">\\langle\\phi|\\psi\\rangle=\\langle\\phi|\\psi\\rangle^2.</div>\n<p>서로 다른 두 비직교 상태를 완벽하게 복제하는 장치를 만들 수 없다. 그렇다면 앞에서 의도치 않게 만들어진 얽힌 상태를 그대로 활용하면 어떨까?</p>"
    },
    {
      "id": "repetition",
      "title": "2. Quantum Repetition Code",
      "html": "<p>한 Qubit에 정보를 담고, 나머지 두 Qubit을 0으로 준비한다. 첫 번째 Qubit을 제어 비트로 사용해 두 번의 CNOT을 적용한다.</p>\n<div data-math=\"display\">(\\alpha|0\\rangle+\\beta|1\\rangle)|00\\rangle\\xrightarrow{\\mathrm{CNOT}_{1,2}}\\alpha|000\\rangle+\\beta|110\\rangle</div>\n<div data-math=\"display\">\\xrightarrow{\\mathrm{CNOT}_{1,3}}\\alpha|000\\rangle+\\beta|111\\rangle</div>\n<p>이제 세 개의 Physical Qubit으로 하나의 Logical Qubit을 표현한다.</p>\n<div data-math=\"display\">|0_L\\rangle=|000\\rangle,\\quad |1_L\\rangle=|111\\rangle,\\quad |\\psi_L\\rangle=\\alpha|0_L\\rangle+\\beta|1_L\\rangle</div>\n<p>여기서 두 번째 Qubit이 뒤집혔다고 가정하자.</p>\n<div data-math=\"display\">X_2|\\psi_L\\rangle=\\alpha|010\\rangle+\\beta|101\\rangle</div>\n<p>첫 번째 항과 두 번째 항은 정반대의 비트열이다. 그런데 두 항 모두 가운데 자리만 양옆과 다르다.</p>\n<p>이 공통점만 측정할 수 있다면 α와 β가 어떤 값인지 몰라도 가운데 비트를 고칠 수 있다.</p>"
    },
    {
      "id": "syndrome",
      "title": "3. Error Syndrome",
      "html": "<h3>3.1. Parity Measurement</h3>\n<p>이웃한 두 비트가 같으면 +1, 다르면 −1을 주는 연산은 앞서 MaxCut에서 본 ZZ 연산이다.</p>\n<div data-math=\"display\">S_1=Z_1Z_2,\\qquad S_2=Z_2Z_3</div>\n<p>두 연산 모두 오류가 없는 논리 기저 상태에서 고윳값이 +1이다. 따라서 이 두 상태의 임의의 중첩에서도 항상 같은 값을 얻는다.</p>\n<div data-math=\"display\">S_1|\\psi_L\\rangle=S_2|\\psi_L\\rangle=|\\psi_L\\rangle</div>\n<p>측정할 때는 0으로 준비한 보조 Qubit을 표적으로 두고 비교할 두 Qubit에서 각각 CNOT을 적용한다.</p>\n<div data-math=\"display\">|a,b\\rangle|0\\rangle\\longmapsto |a,b\\rangle|a\\oplus b\\rangle</div>\n<p>보조 Qubit이 0이면 +1, 1이면 −1로 읽는다. 두 검사 결과를 순서대로 모은 것이 Error Syndrome이다.</p>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">오류</th><th scope=\"col\"><span data-math=\"inline\">Z_1Z_2</span></th><th scope=\"col\"><span data-math=\"inline\">Z_2Z_3</span></th><th scope=\"col\">단일 오류를 가정한 복구</th></tr>\n</thead><tbody>\n<tr><td>없음</td><td>+1</td><td>+1</td><td><span data-math=\"inline\">I</span></td></tr>\n<tr><td><span data-math=\"inline\">X_1</span></td><td>−1</td><td>+1</td><td><span data-math=\"inline\">X_1</span></td></tr>\n<tr><td><span data-math=\"inline\">X_2</span></td><td>−1</td><td>−1</td><td><span data-math=\"inline\">X_2</span></td></tr>\n<tr><td><span data-math=\"inline\">X_3</span></td><td>+1</td><td>−1</td><td><span data-math=\"inline\">X_3</span></td></tr>\n</tbody></table></div>\n<h3>3.2. What Does the Measurement Collapse?</h3>\n<p>가운데 비트가 뒤집힌 예제에서 두 보조 Qubit까지 쓰면 측정 직전의 상태는 다음과 같다.</p>\n<div data-math=\"display\">(\\alpha|010\\rangle+\\beta|101\\rangle)\\otimes|11\\rangle</div>\n<p>두 항에 같은 보조 상태가 붙어 있어 어느 항인지 알아낼 정보가 없다. Syndrome을 측정하고 두 번째 비트를 다시 뒤집으면 원래 상태가 복원된다.</p>\n<div data-math=\"display\">X_2(\\alpha|010\\rangle+\\beta|101\\rangle)=\\alpha|000\\rangle+\\beta|111\\rangle</div>\n<p>오류가 없는 경우와 오류가 있는 경우가 중첩되어 있다면 측정은 각 Syndrome에 대응하는 부분공간 중 하나를 선택한다. 같은 부분공간 안에서 논리 상태의 상대 위상은 보존될 수 있다.</p>\n<figure id=\"quantum-computing-05-correction-figure\" data-qubit=\"correction\"></figure>"
    },
    {
      "id": "two-errors",
      "title": "4. What Happens When Two Errors Occur?",
      "html": "<p>이번에는 첫 번째와 세 번째 Qubit을 동시에 뒤집어 보자.</p>\n<div data-math=\"display\">X_1X_3|\\psi_L\\rangle=\\alpha|101\\rangle+\\beta|010\\rangle</div>\n<p>Syndrome은 앞서 가운데 비트 하나가 뒤집힌 경우와 동일하다. 한 개의 오류가 더 흔하다고 가정한 Decoder는 두 번째 비트를 뒤집는다.</p>\n<div data-math=\"display\">X_2X_1X_3|\\psi_L\\rangle=\\alpha|111\\rangle+\\beta|000\\rangle=X_L|\\psi_L\\rangle</div>\n<p>검사를 다시 하면 두 값 모두 +1이다. 코드 공간에는 돌아왔지만 논리 정보는 뒤집혔다. Syndrome이 오류의 전체 이력을 알려 주지는 않는다.</p>\n<p>각 Qubit이 한 라운드에서 서로 독립적으로 확률 p로 뒤집히고, 그 외의 연산과 측정은 완벽하다고 하자. 위 방식은 두 개 이상이 뒤집히면 실패한다.</p>\n<div data-math=\"display\">P_L=\\binom32p^2(1-p)+p^3=3p^2-2p^3</div>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">물리 오류율</th><th scope=\"col\">논리 오류율</th></tr>\n</thead><tbody>\n<tr><td>10%</td><td>2.8%</td></tr>\n<tr><td>5%</td><td>0.725%</td></tr>\n<tr><td>1%</td><td>0.0298%</td></tr>\n<tr><td>0.1%</td><td>0.0002998%</td></tr>\n</tbody></table></div>\n<p>작은 p에서 지배적인 항이 p의 제곱에 비례한다. 여기에 측정 오류나 공통 원인으로 발생하는 오류가 추가되면 같은 표를 그대로 사용할 수 없다.</p>"
    },
    {
      "id": "phase-flip",
      "title": "5. Phase-Flip Error",
      "html": "<p>0과 1은 그대로 두고 상대 위상만 바꾸는 오류가 생기면 어떨까?</p>\n<div data-math=\"display\">Z_1|\\psi_L\\rangle=\\alpha|000\\rangle-\\beta|111\\rangle</div>\n<p>두 ZZ 검사는 여전히 +1이다. 한 개의 Z 오류만으로도 이 코드에서는 논리 위상이 뒤집힌다.</p>\n<p>기저를 바꾸면 상황이 달라진다. Hadamard Gate를 이용하면 X와 Z의 역할을 바꿀 수 있다.</p>\n<div data-math=\"display\">HZH=X,\\qquad Z|+\\rangle=|-\\rangle,\\qquad Z|-\\rangle=|+\\rangle</div>\n<div data-math=\"display\">|0_L\\rangle=|+++\\rangle,\\qquad |1_L\\rangle=|---\\rangle</div>\n<p>이 기저에서 XX 검사를 하면 위치 하나의 위상 반전을 찾을 수 있다. 하지만 이번에는 X 오류에 취약하다. 두 종류의 오류를 함께 다루려면 논리 정보를 유지하면서 서로 양립하는 검사들을 골라야 한다.</p>"
    },
    {
      "id": "surface",
      "title": "6. Surface Code",
      "html": "<p>Surface Code는 2차원 격자에 데이터를 배치하고 주변의 Qubit을 묶어 국소적인 검사를 반복한다. 코드 공간의 상태를 그대로 두는 검사 연산자를 Stabilizer라고 한다.</p>\n<div data-math=\"display\">S_X(A)=\\prod_{i\\in A}X_i,\\qquad S_Z(B)=\\prod_{j\\in B}Z_j</div>\n<p>한 자리에서는 X와 Z의 순서를 바꾸면 부호가 바뀐다. 두 검사가 짝수 개의 데이터 Qubit을 공유하면 부호 변화가 서로 상쇄되어 두 연산이 교환한다.</p>\n<div data-math=\"display\">S_X(A)S_Z(B)=(-1)^{|A\\cap B|}S_Z(B)S_X(A)</div>\n<p>X 오류는 자신과 겹치는 Z 검사의 부호를, Z 오류는 X 검사의 부호를 바꾼다. 여러 오류가 이어지면 경로 내부에서 부호 변화가 두 번씩 일어나 사라지고 끝부분에서만 남을 수 있다.</p>\n<p>아래에서 같은 열의 X 오류를 위에서부터 하나씩 추가해 보자. 경계에서 경계까지 연결했을 때 모든 검사 부호가 원래대로 돌아오는 순간을 확인할 수 있다.</p>\n<figure id=\"quantum-computing-05-surface-figure\" data-qubit=\"surface\"></figure>\n<h3>6.1. Code Distance</h3>\n<p>검사에 걸리지 않으면서 논리 상태에 비자명한 작용을 하는 Pauli 연산 중 가장 적은 수의 데이터 Qubit을 건드리는 연산의 무게를 Code Distance라고 한다.</p>\n<div data-math=\"display\">t=\\left\\lfloor\\frac{d-1}{2}\\right\\rfloor</div>\n<p>이상적인 Syndrome을 가정하면 거리 d인 코드는 임의의 t개 이하의 데이터 오류를 정정할 수 있다. 다음은 Stabilizer마다 보조 Qubit 하나를 배치한 정사각형 Rotated Surface Code 한 패치의 예다.</p>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">거리 d</th><th scope=\"col\">데이터 <span data-math=\"inline\">d^2</span></th><th scope=\"col\">보조 <span data-math=\"inline\">d^2-1</span></th><th scope=\"col\">합계 <span data-math=\"inline\">2d^2-1</span></th><th scope=\"col\">t</th></tr>\n</thead><tbody>\n<tr><td>3</td><td>9</td><td>8</td><td>17</td><td>1</td></tr>\n<tr><td>5</td><td>25</td><td>24</td><td>49</td><td>2</td></tr>\n<tr><td>7</td><td>49</td><td>48</td><td>97</td><td>3</td></tr>\n<tr><td>9</td><td>81</td><td>80</td><td>161</td><td>4</td></tr>\n</tbody></table></div>\n<p>실제 측정도 틀릴 수 있으므로 여러 라운드의 변화를 함께 해석한다. 위 표에는 논리 연산에 필요한 추가 패치나 배선 공간이 포함되어 있지 않다.</p>\n<h3>6.2. Lattice Surgery</h3>\n<p>보호한 두 논리 Qubit 사이에서 연산하려면 어떻게 해야 할까? 두 패치의 경계를 따라 검사 조합을 바꾸고 여러 라운드에 걸쳐 측정하면 두 논리 값의 패리티를 알아낼 수 있다.</p>\n<div data-math=\"display\">Z_L^{(1)}Z_L^{(2)}</div>\n<p>두 논리 Qubit을 각각 + 상태로 준비하면 처음에는 네 항이 같은 Amplitude를 가진다.</p>\n<div data-math=\"display\">|+\\rangle_L|+\\rangle_L=\\frac{|00\\rangle_L+|01\\rangle_L+|10\\rangle_L+|11\\rangle_L}{2}</div>\n<div class=\"study-table\" tabindex=\"0\"><table><thead>\n<tr><th scope=\"col\">논리 패리티</th><th scope=\"col\">확률</th><th scope=\"col\">분리 후의 이상적인 논리 상태</th></tr>\n</thead><tbody>\n<tr><td>+1</td><td>50%</td><td><span data-math=\"inline\">(|00\\rangle_L+|11\\rangle_L)/\\sqrt2</span></td></tr>\n<tr><td>−1</td><td>50%</td><td><span data-math=\"inline\">(|01\\rangle_L+|10\\rangle_L)/\\sqrt2</span></td></tr>\n</tbody></table></div>\n<p>개별 논리 값을 읽지 않고 두 값이 같은지 측정했을 뿐인데 얽힘이 만들어졌다. 이 표는 경계 병합과 분리에서 얻은 부가적인 Pauli 보정을 반영한 논리 수준의 설명이다.</p>"
    },
    {
      "id": "discussion",
      "title": "7. Discussion",
      "html": "<p>처음에는 측정이 양자 오류 정정에서 가장 큰 장애물이라고 생각했다. 그런데 계산 중 보존하려는 정보와 오류를 알아내는 데 필요한 정보는 서로 달랐다.</p>\n<p>특히 010과 101이 같은 Syndrome을 갖는다는 점이 기억에 남았다. 이 둘을 구분하지 못해야 중첩을 보호할 수 있고, 바로 그 이유로 서로 다른 오류가 같은 흔적을 남기기도 한다.</p>\n<p>지금까지는 측정 결과를 비트열로 표현해 왔다. 마지막 글에서는 표현 자체에 관한 질문으로 돌아가고자 한다.</p>\n<blockquote><p>위치나 운동량처럼 연속적으로 변하는 물리량에 계산할 값을 담으면 어떤 일이 일어날까?</p></blockquote>"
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
