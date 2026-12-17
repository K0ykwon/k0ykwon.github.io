// Public metadata only. A user-supplied URL is never a fetch destination.
const OA = 'https://api.openalex.org/works';
const CR = 'https://api.crossref.org/works';
const ARXIV = 'https://export.arxiv.org/api/query';
const ABSTRACT = 'https://arxiv.org/abs/';

function doiOf(value) {
  const id = String(value || '').replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '').trim();
  return /^10\.\d{4,9}\/[^\s<>"?#]+$/i.test(id) ? id.toLowerCase() : '';
}

// Accept references in ordinary English/Korean prose, but never copy a user
// supplied host, query string, or fragment into a request.
const arxivPattern = /(?:^|[\s("'“‘<\[가-힣])(?:(?:https?:\/\/)?(?:www\.)?arxiv\.org\/(?:abs|pdf|html)\/|arxiv\s*[:：]?\s*|(?:(?:https?:\/\/)?(?:dx\.)?doi\.org\/|doi\s*[:：]?\s*)?10\.48550\/arxiv\.)?(\d{4}\.\d{4,5}|[a-z-]+(?:\.[a-z]+)?\/\d{7})(v\d+)?(?:\.pdf)?(?=$|[\s?#,;:!'"”’>\])가-힣。]|\.(?![a-z0-9]))/i;
const doiPattern = /(?:^|[\s("'“‘<\[가-힣])(?:(?:https?:\/\/)?(?:dx\.)?doi\.org\/|doi\s*[:：]?\s*)?(10\.\d{4,9}\/[a-z0-9._;()/:+-]+)/i;

function parseQuery(value) {
  if (typeof value !== 'string') return null;
  const q = value.slice(0, 8000).replace(/\s+/g, ' ').trim();
  if (!q) return null;
  const ax = q.match(arxivPattern);
  if (ax) {
    const version = (ax[2] || '').toLowerCase();
    return { arxiv: ax[1] + version, doi: '10.48550/arxiv.' + ax[1].toLowerCase(), version };
  }
  const match = q.match(doiPattern);
  if (match) {
    let id = match[1].replace(/[.:;]+$/, '');
    // DOI suffixes may include balanced parentheses, e.g. 10.1016/S1234(99)01234-5.
    const balance = id.split(')').length - id.split('(').length;
    if (balance > 0) id = id.replace(/\)+$/, suffix => suffix.slice(balance));
    const doi = doiOf(id);
    return doi && !doi.startsWith('10.48550/arxiv.') ? { doi } : null;
  }
  if (/:\/\/|^(?:10\.\d{4,9}\/|doi:|arxiv:)/i.test(q)) return null;
  return { topic: q.slice(0, 300) };
}

const entities = { amp: '&', quot: '"', lt: '<', gt: '>', apos: "'", nbsp: ' ' };
function clean(value, max = 2200) {
  return String(value || '').replace(/<[^>]*>/g, ' ')
    .replace(/&(amp|quot|lt|gt|apos|nbsp|#\d{1,6}|#x[\da-f]{1,6});/gi, (_, k) => {
      if (k[0] !== '#') return entities[k.toLowerCase()];
      const code = k[1] === 'x' ? parseInt(k.slice(2), 16) : Number(k.slice(1));
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ' ';
    }).replace(/\s+/g, ' ').trim().slice(0, max);
}

function abstractOf(index) {
  const words = [];
  for (const [word, positions] of Object.entries(index || {})) {
    for (const i of positions) if (Number.isInteger(i) && i >= 0 && i < 500) words[i] = word;
  }
  return clean(words.join(' '));
}

function authors(names) {
  const first = names.slice(0, 5).map(n => clean(n, 100)).filter(Boolean);
  return first.join(', ') + (names.length > 5 ? ' et al.' : '');
}

function fromOpenAlex({results = []}) {
  return results.filter(p => !p.is_retracted).map(p => ({
    doi: doiOf(p.doi), title: clean(p.title, 400), abstract: abstractOf(p.abstract_inverted_index),
    year: p.publication_year, authors: authors((p.authorships || []).map(a => a.author?.display_name)),
    url: /^https:\/\/openalex\.org\/W\d+$/i.test(p.id) ? p.id : ''
  }));
}

function fromCrossref({message}) {
  return (message.items || [message]).map(p => ({
    doi: doiOf(p.DOI), title: clean(p.title?.[0], 400), abstract: clean(p.abstract),
    year: p.published?.['date-parts']?.[0]?.[0],
    authors: authors((p.author || []).map(a => a.name || [a.given, a.family].filter(Boolean).join(' ')))
  }));
}

// Only parse the entry returned by arXiv's own id_list endpoint.
function fromArxiv(xml, id) {
  const entry = xml.match(/<entry\b[^>]*>([\s\S]*?)<\/entry>/i)?.[1];
  const entryId = entry?.match(/<id>\s*https?:\/\/arxiv\.org\/abs\/([^\s<]+)\s*<\/id>/i)?.[1];
  if (!entryId || (entryId !== id && entryId.replace(/v\d+$/i, '') !== id)) return [];
  return [{
    doi: '10.48550/arxiv.' + id.replace(/v\d+$/i, '').toLowerCase(), url: ABSTRACT + id,
    title: clean(entry.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1], 400),
    abstract: clean(entry.match(/<summary[^>]*>([\s\S]*?)<\/summary>/i)?.[1]),
    year: Number(entry.match(/<published>(\d{4})/)?.[1]),
    authors: authors(Array.from(entry.matchAll(/<name>([^<]*)<\/name>/gi), m => m[1]))
  }];
}

function fromAbstractPage(html, id, doi) {
  const meta = new Map(), names = [];
  const head = html.slice(0, 200000).split(/<\/head>/i)[0];
  for (const [tag] of head.matchAll(/<meta\b[^>]*>/gi)) {
    const name = tag.match(/\s(?:name|property)\s*=\s*["']([^"']+)["']/i)?.[1].toLowerCase();
    const value = tag.match(/\scontent\s*=\s*(["'])([\s\S]*?)\1/i)?.[2];
    if (!name || !value) continue;
    if (name === 'citation_author') names.push(value);
    else meta.set(name, value);
  }
  const pageId = meta.get('citation_arxiv_id');
  if (pageId && pageId !== id) {
    const bareId = id.replace(/v\d+$/i, '');
    if (pageId !== bareId && pageId.replace(/v\d+$/i, '') !== id) return [];
  }
  const title = clean(meta.get('citation_title'), 400);
  if (!title) return [];
  const published = meta.get('citation_date') || meta.get('citation_publication_date');
  return [{
    doi, url: ABSTRACT + id, title, authors: authors(names),
    year: Number(published?.match(/^\d{4}/)?.[0]),
    abstract: clean(meta.get('citation_abstract') || meta.get('og:description'))
  }];
}

async function lookupArxiv(id, doi, signal) {
  // Reserve time within the overall deadline for the abstract page if
  // export.arxiv.org stalls, rejects the request, or returns an error entry.
  let timer;
  try {
    const rows = await Promise.race([
      request(ARXIV, { id_list: id }, signal, xml => fromArxiv(xml, id), true).catch(() => []),
      new Promise(resolve => { timer = setTimeout(() => resolve([]), 2700); })
    ]);
    if (rows[0]?.title) return rows;
  } finally {
    clearTimeout(timer);
  }
  if (signal.aborted) return [];
  const page = await fetch(ABSTRACT + id, {
    method: 'GET', signal, redirect: 'error', headers: { Accept: 'text/html' }
  });
  return page.ok ? fromAbstractPage(await page.text(), id, doi) : [];
}

async function request(base, params, signal, parse, xml = false) {
  const url = new URL(base);
  url.search = new URLSearchParams(params).toString();
  const res = await fetch(url, { signal, redirect: 'error',
    headers: { Accept: xml ? 'application/atom+xml' : 'application/json' } });
  if (!res.ok) return [];
  return parse(xml ? await res.text() : await res.json());
}

export async function searchPapers(query, limit = 5) {
  const parsed = parseQuery(query);
  if (!parsed) return [];
  const { doi, arxiv, topic, version } = parsed;
  const n = Math.max(1, Math.min(10, Math.floor(Number(limit)) || 5));
  const count = doi ? 1 : Math.min(12, n + 2);
  const controller = new AbortController();
  const { signal } = controller;
  const groups = [];
  const jobs = [
    // OpenAlex metadata covers the latest version only.
    version ? [] : request(OA, {
      ...(doi ? { filter: 'doi:' + doi } : { search: topic }),
      per_page: count, select: 'id,doi,title,abstract_inverted_index,publication_year,authorships,is_retracted'
    }, signal, fromOpenAlex),
    arxiv ? lookupArxiv(arxiv, doi, signal)
      : doi ? request(CR + '/' + encodeURIComponent(doi), {}, signal, fromCrossref)
      : request(CR, { 'query.bibliographic': topic, rows: count, select: 'DOI,title,abstract,published,author' },
        signal, fromCrossref)
  ];
  let timer;
  try {
    await Promise.race([
      Promise.allSettled(jobs.map(async (job, i) => { groups[i] = await job; })),
      new Promise(resolve => { timer = setTimeout(resolve, 6500); })
    ]);
  } finally {
    clearTimeout(timer);
    controller.abort();
  }

  // Preserve each provider's ranking, interleaving results and keeping richer duplicates.
  const out = [], known = new Map();
  for (let rank = 0; rank < count; rank++) {
    for (const group of groups) {
      const p = group?.[rank];
      if (!p?.title || (doi && p.doi !== doi)) continue;
      const url = arxiv ? ABSTRACT + arxiv : p.doi ? 'https://doi.org/' + p.doi : p.url;
      if (!url) continue;
      const key = p.title.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
      const match = known.get(url) || (key && known.get(key));
      const item = match || { title: p.title, url, abstract: '', year: null, authors: '' };
      if (!match) out.push(item);
      if (p.abstract.length > item.abstract.length) item.abstract = p.abstract;
      if (Number.isInteger(p.year)) item.year ??= p.year;
      item.authors ||= p.authors;
      known.set(url, item);
      if (key) known.set(key, item);
    }
  }
  if (!out.length && doi) {
    // The identifier came from the user. It is not evidence of a publication.
    return [{
      title: arxiv ? 'arXiv:' + arxiv : 'DOI:' + doi,
      url: arxiv ? ABSTRACT + arxiv : 'https://doi.org/' + doi,
      abstract: '', year: null, authors: '', unverified: true
    }];
  }
  return out.slice(0, n);
}
