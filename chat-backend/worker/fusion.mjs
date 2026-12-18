// Retrieval operates on URLs, even when several chunks or document IDs share one page.
const LIMIT = 7
const BUDGET = 1700
// With two lists of at most seven pages, a small offset still separates the top and tail.
const reciprocal = rank => 1 / (4 + rank)
const normalize = value => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()

function denseRanking(corpus, chunks, scores) {
  if (scores?.length !== corpus.length + chunks.length) return []
  const documents = new Map(corpus.map(doc => [doc.id, doc]))
  const best = new Map()
  function consider(doc, text, similarity) {
    if (!doc || !Number.isFinite(similarity) || similarity < 0.25) return
    const previous = best.get(doc.href)
    if (!previous || previous.similarity < similarity) {
      best.set(doc.href, {doc, text, similarity})
    }
  }
  corpus.forEach((doc, i) => consider(doc, doc.text, scores[i]))
  chunks.forEach((part, i) => consider(documents.get(part.id), part.text, scores[corpus.length + i]))
  const ranked = [...best.values()].sort((a,b) => b.similarity - a.similarity)
  // Keep weak tail matches out even when fewer than seven pages qualify.
  return ranked.slice(0, LIMIT).filter(row => row.similarity >= ranked[0].similarity * 0.72)
}

function excerpt(primary, secondary) {
  if (!secondary || primary.includes(secondary)) return primary.slice(0,BUDGET)
  if (secondary.includes(primary)) return secondary.slice(0,BUDGET)
  // Prefer the winning passage, reserving room for distinct lexical evidence.
  const text = primary.slice(0, BUDGET - 1 - Math.min(700, secondary.length))
  return text + '\n' + secondary.slice(0, BUDGET - text.length - 1)
}

// Exact page lookups and explicit recency requests carry information cosine distance lacks.
function directHit(doc, query) {
  const q = normalize(query)
  if (normalize(doc.id) === q || normalize(doc.title) === q) return true
  if (doc.id.startsWith('news-') && /latest|newest|recent|today|최근|최신|오늘/.test(q)) return true
  return doc.id.endsWith('-demo') && /demo|interactive|체험|데모|시연/.test(q)
}

export function fuse(corpus, chunks, lexical, similarities, query) {
  const dense = denseRanking(corpus, chunks, similarities)
  if (!dense.length) return lexical
  const rows = new Map()
  for (const hit of lexical) {
    if (!rows.has(hit.url)) rows.set(hit.url, {hit, score:reciprocal(rows.size+1)})
  }
  dense.forEach(({doc,text,similarity},i) => {
    const url = doc.href
    const row = rows.get(url)
    const hit = {
      title:row?.hit.title ?? doc.title,
      url,
      text:excerpt(text, row?.hit.text ?? doc.text)
    }
    rows.set(url, {hit, score:(row?.score ?? 0) + reciprocal(i+1), similarity})
  })
  const first = corpus.find(doc => doc.href === lexical[0]?.url)
  if (first && directHit(first,query)) rows.get(first.href).score += 1
  // Disjoint rank-one hits tie under RRF. Prefer a confident paraphrase over incidental
  // word overlap, keeping the lexical order if neither page clears the confidence gate.
  const tie = row => row.similarity >= 0.4 ? row.similarity : 0
  // Preserve all top releases sharing the latest explicitly requested date.
  if(first?.id.startsWith('news-') && directHit(first,query)){
    const latest=first.id.slice(0,15)
    for(const hit of lexical.slice(1)){
      if(corpus.find(d=>d.href===hit.url)?.id.startsWith(latest))rows.get(hit.url).score+=0.5
    }
  }
  return [...rows.values()].sort((a,b) => b.score - a.score || tie(b) - tie(a))
    .slice(0,LIMIT).map(row => row.hit)
}
