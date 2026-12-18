// In-memory search over the public portfolio. No queries or conversation state are retained.
const cache=new WeakMap();
const fold=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/résumé/g,'resume')
  .replace(/([a-z0-9])([가-힣])/g,'$1 $2').replace(/([가-힣])([a-z0-9])/g,'$1 $2')
  .replace(/[^a-z0-9가-힣]+/g,' ').trim();
const stop=new Set(('a an and any are as at be by can could do does did for from give has have he her here his how i in is it its ko like me my of on or our please she show should some tell that the their them there these they this those to us was were what when where which who why will with would you your youngkwon k0ykwon about more also next something anything others other another else similar get use used work recent latest related compare between difference different '+ 
  '어떤 어떤가요 도와줘 당신 고영권 영권 너는 무엇 뭐 뭐야 뭘 어떤지 알려줘 알려주세요 알려줄 알려 설명해 설명해줘 보여줘 보여주세요 있을까 있나요 대해 저자 대해서 궁금해 관련 그리고 더 그 이 그거 거 수 좀 또 비교 차이 무엇인가요 최근 최신 다른 비슷한 자세히').split(/\s+/));
const stem=w=>/^[가-힣]+$/.test(w)?w.replace(/^(.{2,}?)(에서는|으로는|에서|한테|으로|에게|까지|하고|이랑|에는|인가요|이야|하는|했던|하나요|은|는|과|와|를|의|을|에|이|가|로|도|엔|란|만|들)$/,'$1'):w;
const words=s=>fold(s).split(' ').map(stem).filter(w=>w.length>1&&!stop.has(w));
const aliases={
  about:'about you|어떤 사람|누군가|뭐하는 사람|youngkwon ko|what do you do|yourself|who are you|who is|intro|introduce|bio|background|yonsei|university|major|education|skills|student|school|고영권은 누구|누구|소개|연세대|학교|대학|학력|전공|기술 스택|사용 언어|프로그래밍 언어|캐릭터|마스코트|pip|ping|mascot|mascots',
  profile:'career|work experience|experience|navy|military|intern|internship|root education|creai|medisys|samo|경력|경험|인턴|근무|회사|해군|복무|군대|군인|창업|이력|동아리',
  awards:'awards|award|honors|cv|resume|curriculum vitae|competition|수상|상장|이력서|대회|상 받',
  contact:'contact|reach|email|mail|e mail|collaborate|collaborations|collaboration|hire|get in touch|linkedin|orcid|github|연락|문의|공동연구|공동 연구|협업|제안|컨택|메일|이메일|깃허브|링크드인|채용|zip|eddy|tock',
  research:'research|researching|interests|publications|papers|studies|researcher|연구|논문|관심사|관심 분야|학술|발표|cosmo|lyra|cress',
  software:'software|projects|project|apps|built|build|developer|programs|tools|repositories|software development|소프트웨어|프로젝트|만들|만든|개발|작품|도구|저장소|miney|ai document assistant|마이니|판례|법률|문서 처리|문서 분석|rusty|pixel|nibble',
  p2i:'p2i|p two i|pytorch|architecture atlas|model map|visualization|파이토치|구조 지도|모델 지도|지도로|아키텍처|시각화',
  newsletter:'newsletter|newsletters|news|digest|뉴스|뉴스레터|소식|발행|기술의 다음 질문',
  writing:'writing|blog|posts|articles|essays|read|start reading|review|reviews|recommendations|recommend|글|블로그|리뷰|읽|추천|포스팅|pearl|quill|rolo',
  pact:'pact|restart|restarts|phase aware|팩트|재시작|재기동|위상 보존',
  coast:'coast|gomoku|tic tac toe|minimax|transpositions|코스트|오목|틱택토|게임 트리|진폭 증폭|전이 상태|승률',
  'mission-aware-hyperspectral':'hyperspectral|drone|drones|image compression|spectral|patch ranking|초분광|드론|영상 압축|이미지 압축',
  'historical-battle-records':'historical|battle records|incheon|inchon|corpus|information extraction|역사|전투|인천|상륙|말뭉치|정보 추출',
  'ship-fire-smoke':'ship|cctv|fire|smoke|camera|화재|카메라|조기경보|함정|연기 감지',
  'attention-is-all-you-need':'transformer|transformers|attention|qkv|q k v|어텐션|어탠션|트랜스포머|인과 마스크',
  'calm-continuous-autoregressive-language-models':'calm|latent|autoregressive|language models|continuous representations|자기회귀|잠재|언어 모델|언어모델|연속 표현',
  tinyvit:'tinyvit|tiny vit|distillation|vision transformer|지식 증류|경량화|타이니',
  'weight-space-programming':'wsp|weight space|model editing|weights|가중치|모델 편집',
  'nested-learning':'nested learning|hope|continual learning|memory|중첩 학습|연속 학습|메모리|기억',
  'cv-qaoa-continuous-problems':'qaoa|cv qaoa|continuous optimization|연속 최적화|연속변수',
  'geo-harness':'geo|harness|visibility|하네스|검색 노출|생성형 검색',
  'boj-python-9663-n-queens':'9663|queens|backtracking|퀸|백트래킹',
  'boj-python-1799-bishops':'1799|bishop|bishops|비숍',
  'boj-python-1126-equal-towers':'1126|towers|두 탑|같은 탑',
  'boj-python-2392-polygon-partition':'2392|polygon|triangulation|다각형|삼각분할',
  'boj-python-17467-n-mod-p-2':'17467|wilson|factorial|윌슨|계승|팩토리얼'
};
const names=Object.entries(aliases).map(([id,s])=>[id,s.split('|')]);
const has=(q,t)=>/[가-힣]/.test(t)?q.includes(t):(' '+q+' ').includes(' '+t+' ');
function field(text) {
  const freq=new Map(),tokens=words(text);
  for(const w of tokens) freq.set(w,(freq.get(w)||0)+1);
  return {freq,len:tokens.length};
}
function build(corpus,chunks) {
  const saved=cache.get(corpus);
  if(saved && saved.chunks===chunks && saved.docs.length===corpus.length && saved.count===chunks.length) return saved;
  const docs=corpus.map(d=>({d,name:field(d.title+' '+d.id),base:field(d.text),parts:[]}));
  const byId=new Map(docs.map(rec=>[rec.d.id,rec]));
  for(const c of chunks) byId.get(c.id)?.parts.push({...c,f:field(c.title+' '+c.text)});
  const fields=docs.flatMap(r=>[r.base,...r.parts.map(p=>p.f)]);
  const df=new Map();
  for(const f of fields) for(const w of f.freq.keys()) df.set(w,(df.get(w)||0)+1);
  const idf=w=>Math.log(1+(fields.length-(df.get(w)||0)+.5)/((df.get(w)||0)+.5));
  const avg=fields.reduce((n,f)=>n+f.len,0)/fields.length||1;
  const index={docs,idf,avg,chunks,count:chunks.length};
  cache.set(corpus,index);
  return index;
}
function signals(query) {
  const q=fold(query),boost=new Map();
  const boostEach=(ids,weight)=>ids.split(' ').forEach(id=>boost.set(id,Math.max(boost.get(id)||0,weight)));
  const hit=s=>s.split('|').some(t=>has(q,t));
  const demos=hit('demo|demos|interactive|try|데모|시연|체험|해볼|해 볼');
  const news=hit(aliases.newsletter),recent=hit('latest|newest|recent|today|this week|최근|최신|이번 주|오늘');
  const broad=hit('research|연구|papers|논문|연구분야|publications');
  const general=hit('home|portfolio|overview|site|explore|what do you do|what does youngkwon do|what can you do|포트폴리오|홈페이지|사이트|뭘 해|뭐 하는|둘러보');
  for(const [id,terms] of names) {
    if(!terms.some(t=>has(q,t))) continue;
    if(id==='awards' && hit('qaoa')) continue;
    boostEach(id, ['research','writing','software','about'].includes(id)?15:23);
  }
  if(q==='about' || q==='고영권' || q==='youngkwon ko') boostEach('about',25);
  if(hit('contact|email|연락|메일|협업|협력')) boostEach('contact',31);
  if(hit('양자|quantum|qaoa')) boostEach('pact',8);
  if(hit('awards|cv|이력서|수상')&&!hit('qaoa')) boostEach('awards',24);
  if(hit('review|reviews|리뷰|글쓰기')) boostEach('writing',26);
  if(hit('interest|interests|관심|전공')) boostEach('about',18);
  if(hit('quantum|quantum computing|양자')) {boostEach('pact coast',16);boostEach('cv-qaoa-continuous-problems',12);boostEach('research',8);}
  if(hit('ai|ml|artificial intelligence|machine learning|deep learning|딥러닝|인공지능|머신러닝')) boostEach('about research writing software',6);
  if(hit('computer vision|vision|비전')) boostEach('mission-aware-hyperspectral tinyvit profile',12);
  if(hit('algorithms|algorithm|boj|백준|알고리즘')) boostEach(Object.keys(aliases).filter(k=>k.startsWith('boj-')).join(' '),9);
  if(hit('reviews|review|리뷰')) boostEach('attention-is-all-you-need calm-continuous-autoregressive-language-models weight-space-programming',6);
  if((broad && !hit('review|reviews|리뷰') && ![...boost.values()].some(v=>v>=23)) || hit('ongoing|진행 중')) boostEach('pact coast mission-aware-hyperspectral ship-fire-smoke historical-battle-records',7);
  if(general || !q || /^(?:hello|hi|hey|안녕\S*|youngkwon|고영권)$/.test(q)) {boostEach('about',15);boostEach('research software writing contact',8);}
  for(const id of ['mission-aware-hyperspectral','ship-fire-smoke','historical-battle-records']) {
    if(demos) boostEach(id+'-demo',(boost.get(id)||0)+12);
  }
  const carry=hit('this|that|them|it|its|those|more|other|another|also|what about|about that|related|result|results|compare|difference|how much|그거|그럼|그중|그 연구|거기|관련|해당|비교|차이|더|결과|방법|둘|그건');
  return {q,boost,demos,news,recent,carry};
}
function newsletterTopics(q) {
  const topics=[];
  if (/\b(?:ai|artificial intelligence)\b|인공지능|인공 지능/.test(q)) topics.push('ai');
  if (/\b(?:dev|developer|development|software)\b|개발|소프트웨어/.test(q)) topics.push('dev');
  if (/\b(?:qpu|quantum)\b|양자/.test(q)) topics.push('qpu');
  return topics;
}
function selectText(row,parts) {
  const base=row.d.text;
  const selected=parts[0];
  if(!selected?.score || (base.length>=1000 && selected.score<=row.baseScore*1.18))
    return base.slice(0,1700);
  const excerpt=selected.text;
  if(base.includes(excerpt)) return base.slice(0,1700);
  if(excerpt.includes(base)) return excerpt.slice(0,1700);
  if(excerpt.length+base.length+1<=1700) return base+'\n'+excerpt;
  const sentences=base.split(/(?<=[.!?])\s+|\n/);
  const prefix=[];
  let room=1699-excerpt.length;
  for(const s of sentences) {
    if(s.length>room || excerpt.includes(s)) continue;
    prefix.push(s);room-=s.length+1;
  }
  return [...prefix,excerpt].join('\n').slice(0,1700);
}
export function retrieve(corpus,chunks,query,prior='') {
  if(!corpus?.length || !String(query??'').trim()) return [];
  const {docs,avg,idf}=build(corpus,chunks||[]);
  const now=signals(query),prev=signals(String(prior||'').slice(-800));
  const history=prior ? (!now.boost.size || now.carry || now.demos ? .78:0) : 0;
  const recentNews=now.recent && (now.news || (history && prev.news));
  const topics=recentNews ? newsletterTopics(now.news ? now.q : prev.q) : [];
  const weights=new Map();
  const equivalents=[['위상','phase'],['결과','results simulated'],['한계','limitations'],['오목','gomoku'],['증폭','amplification'],['필터','filtering'],['승리','winning'],['배치','batch'],['샘플','sample'],['회로','circuit'],['큐비트','qubit'],['성공','success'],['비용','cost'],['교육','education'],['저선량','low dose'],['보고서','reports']];
  for(const [ko,en] of equivalents) if(now.q.includes(ko)) {
    for(const term of en.split(' ')) weights.set(term,.9*idf(term));
  }
  for(const [q,w] of [[now.q,1],[prev.q,history]]) {
    if(!w) continue;
    for(const t of new Set(words(q).slice(0,40))) if(!weights.has(t)) weights.set(t,w*idf(t));
  }
  function relevance(f){
    let score=0;
    for(const [w,v] of weights) {
      const count=f.freq.get(w);
      if(count) score+=v*count*2.2/(count+1.2*(.25+.75*f.len/avg));
    }
    return score;
  }
  const ranked=docs.map(({d,base,name,parts},order)=>{
    const top=parts.map(({f,text})=>({text,score:relevance(f)})).sort((a,b)=>b.score-a.score);
    const baseScore=relevance(base);
    const lexical=relevance(name)*.75+Math.max(baseScore,top[0]?.score||0);
    const demo=d.id.endsWith('-demo'),news=d.id.startsWith('news-');
    const old=(prev.boost.get(d.id)||0)+(demo&&now.demos ? prev.boost.get(d.id.slice(0,-5))||0:0);
    const intent=now.boost.get(d.id)||0;
    let score=intent+old*history+Math.min(25,lexical);
    if(!intent && !old && now.boost.size && !news) score*=.52;
    if(demo&&!now.demos) score*=.24;
    if(news && (now.news||history>.3&&prev.news)) score+=now.recent?40:14;
    const date=(d.id+' '+d.title).match(/20\d\d[-.]?\d\d[-.]?\d\d/)?.[0].replace(/\D/g,'')||'';
    // A repeated topic word in an older issue must not beat the latest release.
    // Sort matching issues by the publication date in their ID, then by relevance.
    const issueDate=recentNews && news && (!topics.length || topics.some(t=>d.id.endsWith('-'+t))) ? date : '';
    return {d,order,top,baseScore,score,date,issueDate};
  }).sort((a,b)=>b.issueDate.localeCompare(a.issueDate) || b.score-a.score || b.date.localeCompare(a.date) || a.order-b.order);
  const seen=new Set(),found=[];
  for(const r of ranked){
    if(!r.score || r.score<ranked[0].score*.15 || found.length===7) break;
    const {title,href:url}=r.d;
    if(seen.has(url)) continue;
    seen.add(url);
    const overview=r.d.text.length>=1000 && (r.d.id===now.q || (now.boost.has('pact')&&now.boost.has('coast') && !/결과|1 000|1000|output|실험|필터/.test(now.q)));
    found.push({title,url,text:overview?r.d.text.slice(0,1700):selectText(r,r.top)});
  }
  return found;
}
