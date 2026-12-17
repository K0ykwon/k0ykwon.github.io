import { test } from 'node:test';
import assert from 'node:assert/strict';
import { searchPapers } from '../worker/papers.mjs';

function offline(t, handler = () => new Response(null,{status:503})) {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (target, options) => {
    const url = new URL(target);
    calls.push({ url, options });
    return handler(url);
  });
  return calls;
}

test('English and Korean prompts use exact identifiers and never send the full prompt to indexes', async t => {
  const calls = offline(t, url => {
    if (url.host !== 'export.arxiv.org') return Response.json({results:[]});
    return new Response(`<feed><entry>
      <id>http://arxiv.org/abs/1706.03762v7</id>
      <title>Sample &amp; Research</title><published>2017-06-12</published>
      <author><name>A. Person</name></author><summary>Sample abstract</summary>
    </entry></feed>`);
  });
  for (const q of [
    'Find the title of the paper arXiv:1706.03762. One line and citation.',
    '이 논문(arXiv: 1706.03762)을 요약해줘.',
    'https://arxiv.org/pdf/1706.03762.pdf?tracking=example 제목 알려줘',
    '논문 1706.03762의 연구 방법은?',
    'Read https://doi.org/10.48550/arXiv.1706.03762.',
    'x'.repeat(350) + ' see arXiv:1706.03762'
  ]) {
    assert.deepEqual(await searchPapers(q), [{
      title:'Sample & Research', url:'https://arxiv.org/abs/1706.03762',
      authors:'A. Person', year:2017, abstract:'Sample abstract'
    }]);
  }
  for (const {url} of calls) {
    if (url.host === 'api.openalex.org') assert.equal(url.searchParams.get('filter'),'doi:10.48550/arxiv.1706.03762');
    else {
      assert.equal(url.host,'export.arxiv.org');
      assert.equal(url.searchParams.get('id_list'),'1706.03762');
    }
    assert.ok(!url.searchParams.has('search'));
  }
});

test('arXiv HTML fallback handles reordered attributes, repeated authors, entities and versioned URLs', async t => {
  const calls = offline(t, url => {
    if (url.host === 'export.arxiv.org') return new Response(null,{status:429});
    if (url.host !== 'arxiv.org') throw Error('offline');
    return new Response(`<html><head>
    <meta name="citation_arxiv_id" content="1706.03762">
    <meta content="Sample &amp; metadata" name="citation_title" />
    <meta name='citation_author' content='A. Author'/>
    <meta name="citation_author" content="B. Author"/>
    <meta name="citation_date" content="2017/06/12"/>
    <meta property="og:description" content="An abstract
       with &quot;quotes&quot;."/>
    </head></html>`);
  });
  const papers = await searchPapers('요약 [논문](https://arxiv.org/pdf/1706.03762v2.pdf?test=example)');
  assert.deepEqual(papers,[{
    url:'https://arxiv.org/abs/1706.03762v2', title:'Sample & metadata',
    authors:'A. Author, B. Author', year:2017, abstract:'An abstract with "quotes".'
  }]);
  const page = calls.at(-1);
  assert.equal(page.url.href,papers[0].url);
  assert.equal(page.options.method,'GET');
  assert.equal(page.options.redirect,'error');
});

test('A mismatched Atom entry and HTML metadata cannot supply a title for another paper', async t => {
  offline(t, url => {
    if (url.host === 'export.arxiv.org')
      return new Response('<entry><id>http://arxiv.org/abs/1706.037621</id><title>Incorrect</title></entry>');
    if (url.host === 'arxiv.org')
      return new Response('<meta name="citation_arxiv_id" content="1801.12345"><meta name="citation_title" content="Incorrect">');
    return Response.json({results:[]});
  });
  assert.deepEqual(await searchPapers('arXiv:1706.03762 논문의 제목'),[{
    title:'arXiv:1706.03762', url:'https://arxiv.org/abs/1706.03762',
    abstract:'', year:null, authors:'', unverified:true
  }]);
});

test('A matching DOI with balanced parentheses is kept and surrounding sentence punctuation is excluded', async t => {
  const calls = offline(t, url => {
    if (url.host === 'api.crossref.org') return Response.json({message:{
      DOI:'10.1016/S1234(99)01234-5', title:['DOI result'], published:{'date-parts':[[1999]]}
    }});
    throw Error('not available');
  });
  for (const query of [
    'Summarize (doi:10.1016/S1234(99)01234-5).',
    '논문 https://doi.org/10.1016/S1234(99)01234-5의 결과',
    'Read 10.1016/S1234(99)01234-5, please'
  ]) {
    const [paper] = await searchPapers(query);
    assert.equal(paper.title,'DOI result');
    assert.equal(paper.year,1999);
    assert.equal(paper.url,'https://doi.org/10.1016/s1234(99)01234-5');
  }
  for (const {url} of calls.filter(c => c.url.host === 'api.crossref.org')) {
    assert.equal(decodeURIComponent(url.pathname),'/works/10.1016/s1234(99)01234-5');
  }
});

test('Outage preserves identifier-only links without inventing metadata for DOI and historical arXiv IDs', async t => {
  offline(t, () => { throw Error('offline'); });
  for (const [query,title,url] of [
    ['Read arXiv:hep-th/9901001.','arXiv:hep-th/9901001','https://arxiv.org/abs/hep-th/9901001'],
    ['논문 DOI: 10.1234/ABC 연구 방법은?','DOI:10.1234/abc','https://doi.org/10.1234/abc']
  ]) assert.deepEqual(await searchPapers(query),[{title,url,unverified:true,authors:'',year:null,abstract:''}]);
  assert.deepEqual(await searchPapers('broad topic'),[]);
});

test('Malformed or unrelated URLs do not resolve as identifiers or become fetch destinations', async t => {
  const calls = offline(t);
  for (const query of [
    'https://example.com/abs/1706.03762',
    'https://arxiv.org/abs/1706.03762/subpath',
    'https://arxiv.org.other.example/abs/1706.03762',
    'https://arxiv.org/abs/1706.03762.bad',
    'https://arxiv.org/abs/../private'
  ]) assert.deepEqual(await searchPapers(query),[]);
  assert.equal(calls.length,0);
});

test('A stalled export endpoint leaves time for a successful abstract-page fallback', async t => {
  const calls = offline(t, url => {
    if (url.host === 'export.arxiv.org') return new Promise(() => {});
    if (url.host === 'arxiv.org') return new Response('<meta name="citation_title" content="Fallback paper">');
    return Response.json({results:[]});
  });
  // Resolve just the export deadline early. Keep the overall safety timeout intact.
  const schedule = globalThis.setTimeout;
  t.mock.method(globalThis, 'setTimeout', (fn, ms) => schedule(fn, ms < 6000 ? 1 : ms));
  const [paper] = await searchPapers('arxiv:1706.03762');
  assert.equal(paper.title,'Fallback paper');
  assert.equal(calls.at(-1).url.href,'https://arxiv.org/abs/1706.03762');
});

test('An exact OpenAlex result remains usable when both arXiv endpoints fail', async t => {
  offline(t,url => url.host === 'api.openalex.org'
    ? Response.json({results:[{doi:'https://doi.org/10.48550/arXiv.1706.03762',title:'From OpenAlex'}]})
    : new Response(null,{status:500}));
  const [paper] = await searchPapers('arXiv:1706.03762');
  assert.equal(paper.title,'From OpenAlex');
  assert.equal(paper.url,'https://arxiv.org/abs/1706.03762');
  assert.equal(paper.unverified,undefined);
});
