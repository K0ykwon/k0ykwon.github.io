// Short research notes use the same reader as the papers, without a PDF or demo.
export const notes = [
  {
    slug: 'parent-resolution',
    authors: 'Yunbo Shim, Youngkwon Ko, Seayul Choi, JinYeong Bak',
    title: 'Parent Resolution from Context: Feature Composition and LLM Behavior',
    // Lineage, OCTOBER_MANUSCRIPT_JEM.csv, V2/full, TIER_deepseek_{0,6}shot.
    // The separate November replication uses a different evaluation set.
    en: {
      venue: 'ACL Rolling Review · Manuscript submitted in October 2026',
      intro: 'Can a language model identify the parent of an item from context, and leave it unlinked when the evidence is insufficient?',
      sections: [
        ['When should a model abstain?',
          'Consider a document with two chapters, each containing a section numbered 3. The reference “Section 3” alone does not identify a chapter. A nearby chapter heading can resolve the ambiguity. Without such a clue, selecting either chapter would be a guess.'],
        ['How answers are scored',
          'Lineage evaluates the linking decision and, when a link is warranted, the parent ID. Joint exact match (JEM) gives credit only when both parts are correct. The October analysis covered 1,117 cases across law, military records and geography.'],
        ['What changed with six examples?',
          'In the full V2 evaluation, giving DeepSeek six examples raised the equal-weight mean of the law and military scores from 86.78% to 90.51%. Geography moved in the opposite direction, from 85.93% to 77.53%.']
      ]
    },
    ko: {
      venue: 'ACL Rolling Review · 2026년 10월 투고 원고',
      intro: '언어 모델은 문맥을 보고 어떤 항목이 어디에 속하는지 찾을 수 있을까? 단서가 부족할 때는 연결을 보류할 수 있을까?',
      sections: [
        ['연결을 보류해야 하는 경우',
          '예를 들어 문서의 1장과 2장에 각각 3절이 있다고 하자. “3절”이라는 표현만으로는 어느 장에 속하는지 알 수 없다. 주변에 장 제목이 있으면 상위 항목을 특정할 수 있지만, 단서가 없다면 어느 쪽을 골라도 추측이다.'],
        ['정답을 세는 기준',
          'Lineage는 먼저 연결 여부를 판단하고, 연결할 때는 상위 항목의 ID까지 맞혀야 정답으로 인정한다. 이 비율을 JEM(Joint Exact Match)이라고 한다. 10월 투고 원고에서는 법률·군사·지리 세 분야의 사례 1,117건을 평가했다.'],
        ['예시 여섯 개의 효과',
          'V2 전체 평가에서 DeepSeek에 예시를 여섯 개 주자 법률·군사 두 분야의 JEM을 같은 비중으로 평균한 값은 86.78%에서 90.51%로 올랐다. 반면 지리에서는 85.93%에서 77.53%로 낮아졌다.']
      ]
    }
  },
  {
    slug: 'civilian-impact-2026',
    authors: 'Doun Lee, Yunbo Shim, Youngkwon Ko, Muhyeon Park',
    title: 'From Scenarios to Dynamic Graphs and Persona Banks: LLM-Based Civilian Impact Simulation for Operational Planning Support',
    originalTitle: '시나리오에서 동적 그래프와 페르소나 뱅크까지: 작전 계획 지원을 위한 LLM 기반 민간 영향 시뮬레이션',
    en: {
      venue: 'Defense Modeling and Simulation Seminar · 2026',
      intro: 'How can a simulation represent the different ways a single event affects people in the same community?',
      sections: [
        ['Two views of a scenario',
          'A dynamic graph tracks how relationships among people, places and services change over time. A persona bank describes the people who rely on those services. Together they give a language model context for describing how an event might affect different residents.'],
        ['Example · A bus route closes',
          'Imagine a temporary bus suspension. A resident who walks to work may see little change. A resident who takes that bus to a clinic may need to reschedule an appointment. The change to the transport network is the same. Its consequences depend on who relies on that route.']
      ]
    },
    ko: {
      venue: '국방M&S 세미나 · 2026년',
      intro: '같은 지역에서 같은 사건을 겪어도 사람마다 일상에 미치는 영향은 다르다. 이 차이를 시뮬레이션에 어떻게 담을 수 있을까?',
      sections: [
        ['시나리오를 두 가지 관점에서 읽기',
          '동적 그래프는 사람과 장소, 서비스 사이의 연결이 시간에 따라 어떻게 바뀌는지 나타낸다. 페르소나 뱅크에는 각 사람이 어떤 서비스를 이용하고 무엇에 의존하는지를 담는다. 언어 모델은 두 정보를 함께 참조해 한 사건이 주민마다 어떤 영향을 줄 수 있는지 설명할 수 있다.'],
        ['예시 · 버스 운행이 중단된다면',
          '버스 한 노선의 운행이 잠시 중단됐다고 가정해 보자. 걸어서 출근하는 주민의 일상은 거의 바뀌지 않지만, 그 버스를 타고 병원에 가는 주민은 진료 일정을 바꿔야 할 수 있다. 교통망에서 사라진 연결은 하나지만, 누가 그 노선을 이용했는지에 따라 영향이 달라진다.']
      ]
    }
  },
  {
    slug: 'defense-ms-records-2026',
    authors: 'Yunbo Shim, Youngkwon Ko, Doun Lee, Muhyeon Park',
    title: 'Evidence-Preserving Information Extraction and Representation of Historical Battle Records for Defense M&S Input',
    originalTitle: '국방 M&S 입력을 위한 역사 전투기록의 근거 보존형 정보 추출과 표현',
    en: {
      venue: 'Defense Modeling and Simulation Seminar · Oral presentation · 2026',
      intro: 'How can a reader trace a simulation input back to the historical passage that supports it?',
      sections: [
        ['What gets lost in a field?',
          'A narrative can describe an event using an approximate time or an ambiguous place name. A structured record can hide that uncertainty. Keeping a link between an extracted value and its source passage lets a reader check the interpretation.'],
        ['Example · An approximate time',
          'Suppose a source says “on the morning of September 15.” A simulation might require a precise time such as 09:00. Keeping the original phrase alongside the chosen value makes it clear that the hour is a modeling assumption.']
      ]
    },
    ko: {
      venue: '국방M&S 세미나 · 구두 발표 · 2026년',
      intro: '역사 기록에서 뽑은 정보를 시뮬레이션에 넣을 때, 각각의 입력값이 원문의 어느 구절에서 나왔는지 어떻게 확인할 수 있을까?',
      sections: [
        ['기록을 입력값으로 바꿀 때 사라지는 정보',
          '서술형 기록에는 시각이 대략적으로 적혀 있거나 지명이 여러 뜻으로 쓰이기도 한다. 이를 표의 한 칸에 옮기면 원래 표현에 담긴 불확실성이 사라질 수 있다. 추출한 값과 근거 구절을 연결해 두면 해석이 적절했는지 원문에서 다시 확인할 수 있다.'],
        ['예시 · 오전을 몇 시로 입력할까?',
          '기록에는 “9월 15일 오전”이라고만 적혀 있다고 하자. 시뮬레이션에 정확한 시각이 필요해 09:00을 입력했다면, 원문 표현을 함께 남겨야 9시라는 값이 모델링 과정에서 선택한 가정임을 알 수 있다.']
      ]
    }
  }
];

const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');

export function researchNote(note, lang) {
  const ko = lang === 'ko';
  const {venue, intro, sections} = ko ? note.ko : note.en;
  const title = ko && note.originalTitle ? note.originalTitle : note.title;
  const original = !ko && note.originalTitle
    ? '<p class="paper-original-title" lang="ko">'+escape(note.originalTitle)+'</p>' : '';
  const authors = escape(note.authors).replace('Youngkwon Ko','<strong>Youngkwon Ko</strong>');
  const prose = sections.map(([heading, paragraph], i) =>
    `<section class="article-section" id="${note.slug}-${i+1}"><h2>${escape(heading)}</h2><p>${escape(paragraph)}</p></section>`
  ).join('');
  return {
    section:'research', title, intro,
    body:`<article class="research-article" data-content-localized lang="${ko?'ko':'en'}" aria-labelledby="page-title">
      <div class="paper-details">
        ${original}
        <p class="publication-authors">${authors}</p>
        <p class="publication-venue">${escape(venue)}</p>
      </div>
      <div class="article-columns"><div class="article-prose">
        ${prose}
        <footer class="article-footer"><a href="#research">${ko?'연구 목록':'All research'} →</a></footer>
      </div></div>
    </article>`
  };
}
