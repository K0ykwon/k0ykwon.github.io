// Question-led reading routes; every step points to an existing article.
export const trails = [
  {id:'quantum', topic:['Quantum','양자'], question:['When do different paths lead to the same answer?','다른 경로가 같은 답에 도달하면 어떻게 셀까?'], hint:['Start by counting end states; then ask what survives a restart.','종료 상태를 세는 법부터, 다시 시작할 때 무엇을 보존할지까지.'], path:['coast','pact']},
  {id:'models', topic:['Language models','언어 모델'], question:['Do language models have to work one token at a time?','언어 모델은 꼭 토큰 하나씩 계산해야 할까?'], hint:['See how tokens exchange information, then explore generation in continuous space.','토큰이 정보를 주고받는 원리를 보고, 연속 공간에서 생성하는 방식으로 넘어가요.'], path:['attention-is-all-you-need','calm-continuous-autoregressive-language-models']},
  {id:'search', topic:['Algorithms','알고리즘'], question:['Which branches of a chessboard search can we skip?','체스판 탐색에서 어떤 경우를 건너뛸 수 있을까?'], hint:['Try pruning with queens, then use the board’s structure to split the bishops problem.','퀸 문제에서 가지치기를 보고, 비숍 문제에서는 보드 자체를 나눠 봐요.'], path:['boj-python-9663-n-queens','boj-python-1799-bishops']}
];
export const nextBySlug = {
  coast:['pact','What should survive when you prepare the state again?','그 상태를 다시 준비할 때 무엇을 보존해야 할까?'],
  pact:['cv-qaoa-continuous-problems','How do we set up the original continuous optimization problem?','그 출발점인 연속 최적화 문제는 어떻게 만들까?'],
  'attention-is-all-you-need':['calm-continuous-autoregressive-language-models','What if generation takes place in continuous space instead of token space?','토큰 공간 대신 연속 공간에서 생성하면 어떻게 달라질까?'],
  'calm-continuous-autoregressive-language-models':['weight-space-programming','Can we replace learned computation rather than change the generation interface?','생성 방식이 아니라 이미 학습된 연산 자체를 바꿀 수 있을까?'],
  'weight-space-programming':['tinyvit','What can a smaller model learn from a larger one?','작은 모델은 큰 모델에서 무엇을 배울 수 있을까?'],
  'nested-learning':['weight-space-programming','What happens when we change computation directly in the weights?','가중치에서 연산을 직접 바꾸면 어떻게 될까?'],
  tinyvit:['attention-is-all-you-need','What is the attention mechanism these vision models inherit?','비전 모델이 가져온 어텐션은 어떻게 작동할까?'],
  'boj-python-9663-n-queens':['boj-python-1799-bishops','Can splitting the board make a different search easier?','보드를 먼저 나누면 탐색이 더 쉬워질까?'],
  'boj-python-1799-bishops':['boj-python-1126-equal-towers','Instead of splitting the board, can we merge equivalent search states?','문제를 나누는 대신, 같은 탐색 상태를 합칠 수 있을까?'],
};
// Human-written search labels for concepts the published section explains in other words.
export function sectionAliases(slug,id) {
  const terms={
    'coast/weighting':'중복 경로 중복 상태 first hit first-hit duplicate paths paths transpositions distinct terminal sets',
    'pact/handoff':'다시 시작 재시작 상태 준비 위상 보존 phase-aware restart state preparation',
    'calm-continuous-autoregressive-language-models/model':'CALM 잠재 공간 연속 공간 latent space continuous space',
    'boj-python-9663-n-queens/problem':'가지치기 백트래킹 pruning backtracking chessboard n-queens'
  };
  return terms[slug+'/'+id]??'';
}
export const categoryNames = {
  'Ongoing Work':['Ongoing work','진행 중 연구'], 'Paper review':['Paper reviews','논문 리뷰'],
  '알고리즘':['Algorithms','알고리즘'], Devlog:['Devlog','개발 기록'], '연구노트':['Research notes','연구 노트'],
};
const aliases = [
  ['중복 경로','중복 상태','duplicate paths','transpositions','first hit','first-hit','terminal states'],
  ['다시 시작','재시작','restart','state preparation','상태 준비'],
  ['가지치기','pruning','backtracking','백트래킹','n queens','n-queens','비숍','bishops'],
  ['attention','어텐션','self attention','자기 주의'],
  ['latent reasoning','latent space','잠재 공간','잠재 추론','연속 공간','continuous space'],
  ['weight space','weight-space','가중치 공간','가중치 편집'],
];
const stop = new Set(['a','an','the','for','of','to','in','is','are','and','do','does','how','what','when','why','can','we','i','my','it','을','를','은','는','이','가','의','왜','어떻게','무엇','있을까','있나요']);
const clean = s => String(s??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const has = (text,term) => /[가-힣]/.test(term) ? text.includes(term) : (' '+text+' ').includes(' '+term+' ');
export function queryModel(query) {
  const phrase=clean(query); const terms=[...new Set(phrase.split(' ').map(t=>t.length>2?t.replace(/(?:에서|으로|까지|부터|이나|처럼|은|는|을|를|이|가|의)$/u,'')||t:t).filter(t=>t&&!stop.has(t)))];
  const expansions=aliases.filter(group=>group.some(word=>has(phrase,clean(word)))).flatMap(group=>group.map(clean));
  return {phrase,terms,expansions:[...new Set(expansions)]};
}
function weight(hay,{phrase,terms,expansions}) {
  const s=clean(hay);
  const exact=phrase&&has(s,phrase)?8:0;
  const hits=terms.filter(t=>has(s,t)).length;
  const semantic=expansions.some(t=>has(s,t))?1.4:0;
  return exact+hits*2+semantic+(terms.length>1 && hits===terms.length?3:0);
}
export function locateSection(slug,id) {
  return /^[a-z0-9][a-z0-9_-]*$/i.test(id??'') ? '#blog/'+slug+'/section/'+id.toLowerCase() : '#blog/'+slug;
}
export function rankWriting(index,query,category='all') {
  const scope=index.filter(row=>category==='all'||row.category===category);
  if(!query.trim()) return scope.sort((a,b)=>String(b.en?.published??'').localeCompare(String(a.en?.published??''))||a.order-b.order).map(row=>({row,section:null}));
  const model=queryModel(query);
  if(!model.terms.length&&!model.expansions.length) return [];
  return scope.flatMap(row=>{
    const meta=weight(row.keywords,model);
    let best=null, bestScore=0;
    for(const sec of row.sections) {
      const score=weight(sec.headings,model)*2.7+weight(sec.body,model);
      if(score>bestScore){best=sec;bestScore=score;}
    }
    const score=meta*3+bestScore;
    return score>0?[{row,section:best,score}]:[];
  }).sort((a,b)=>b.score-a.score||a.row.order-b.row.order);
}
export function snippet(s, query, length=155) {
  const text=String(s??'').replace(/\s+/g,' ').trim();
  if(text.length<=length)return text;
  const needles=queryModel(query).terms;
  const low=text.toLowerCase();
  const places=needles.map(t=>low.indexOf(t)).filter(i=>i>=0);
  let first=places.length?Math.max(0,Math.min(...places)-43):0;
  if(first>0){const space=text.indexOf(' ',first);if(space>=first&&space<first+20)first=space+1;}
  let last=Math.min(text.length,first+length);
  if(last<text.length){const space=text.lastIndexOf(' ',last);if(space>first+length-25)last=space;}
  return (first?'…':'')+text.slice(first,last)+(last<text.length?'…':'');
}
