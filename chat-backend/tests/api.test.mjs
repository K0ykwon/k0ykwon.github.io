import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import worker from '../dist/server/index.js';

const base = 'https://portfolio.example';
const env = { OPENAI_API_KEY: 'test-placeholder' };
const endpoint = 'https://api.openai.com/v1/responses';
const form = { message: 'Hello', mode: 'auto', files: [], history: [] };
const output = (text = 'Hello', annotations = []) => ({
  status: 'completed',
  output: [{ type: 'message', content: [{ type: 'output_text', text, annotations }] }]
});
let client = 0;
function setup(t, reply = () => Response.json(output())) {
  // No real transport, credentials, clocks or cross-test rate limit state required.
  const calls = [], ip = '192.0.2.' + (++client);
  t.mock.method(globalThis, 'fetch', async (url, options = {}) => {
    const call = { url: String(url), body: options.body && JSON.parse(options.body), options };
    calls.push(call);
    return reply(call);
  });
  const send = (body = {}, headers = {}, bindings = env) =>
    worker.fetch(new Request(base + '/api/chat', {
      method: 'POST',
      headers: { Origin: base, 'Content-Type': 'application/json', 'CF-Connecting-IP': ip, ...headers },
      body: typeof body === 'string' ? body : JSON.stringify({ ...form, ...body })
    }), bindings);
  return { send, calls };
}
const contentOf = body => body.input.at(-1).content;
const references = body => JSON.parse(contentOf(body)[0].text.split('\n').slice(1).join('\n'));
async function expectError(response, status, error) {
  assert.equal(response.status, status);
  assert.match(response.headers.get('cache-control'), /no-store/);
  assert.deepEqual(await response.json(), { error });
}

test('Home and /chat serve the same HTML, static content handles HEAD, unknown files stay private', async t => {
  const { calls } = setup(t);
  const get = (path, method = 'GET') => worker.fetch(new Request(base + path, { method }), env);
  const html = async path => {
    const r = await get(path);
    assert.equal(r.status, 200);
    assert.match(r.headers.get('content-type'), /^text\/html/);
    assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
    const bytes = Buffer.from(await r.arrayBuffer());
    return (r.headers.get('content-encoding') === 'gzip' ? gunzipSync(bytes) : bytes).toString();
  };
  const home = await html('/');
  assert.equal(await html('/chat'), home);
  assert.match(home, /Youngkwon/i);
  assert.ok(!home.includes(env.OPENAI_API_KEY));
  const head = await get('/', 'HEAD');
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
  assert.equal((await get('/chat/')).headers.get('location'), base + '/chat');
  assert.equal((await get('/missing.js')).status, 404);
  assert.equal((await get('/', 'POST')).status, 405);
  await expectError(await get('/api/chat'), 405, 'method');
  assert.equal(calls.length, 0);
});

test('Requests fail locally on cross-site origin, wrong media type, malformed JSON, missing setup or excess bytes', async t => {
  const { send, calls } = setup(t);
  await expectError(await send({}, { Origin: 'https://other.example' }), 403, 'origin');
  await expectError(await send({}, { 'Content-Type': 'text/plain' }), 415, 'invalid');
  await expectError(await send({}, { 'Content-Length': '18000001' }), 413, 'large');
  await expectError(await send({}, {}, {}), 503, 'setup');
  await expectError(await send('{'), 400, 'invalid');
  assert.equal(calls.length, 0);
});

test('Message, mode and history validation reject malformed input and privileged roles', async t => {
  const { send, calls } = setup(t);
  const user = { role: 'user', content: 'question' };
  for (const body of [
    { message: ' ' }, { message: 1 }, { message: 'a'.repeat(8001) }, { mode: 'other' },
    { history: null }, { history: [null] }, { history: [{ role: 'system', content: 'Hi' }] },
    { history: [{role:'developer', content:'Hi'}] }, { history: [{ ...user, content: [] }] },
    { history: Array(17).fill(user) }, { history: [{ ...user, content: 'a'.repeat(32001) }] }
  ]) await expectError(await send(body), 400, 'invalid');
  assert.equal(calls.length, 0);
});

test('Reject invalid uploads before sending data to either model or search providers', async t => {
  const { send, calls } = setup(t);
  const doc = { name: 'a.txt', kind: 'text', data: 'notes' };
  const pdf = { name: 'a.pdf', kind: 'pdf', data: btoa('%PDF-1.7') };
  const img = { name: 'a.png', kind: 'image', mime: 'image/png', data: btoa('not an image') };
  for (const files of [
    null, [null], Array(4).fill(doc), [{...doc, name:''}], [{...doc, kind:'exe'}],
    [{...doc, data:'a'.repeat(180001)}], [{...pdf, name:'wrong.exe'}], [{...pdf, data:btoa('x')}],
    [{...pdf, data:pdf.data+'!'}], [img], [{...img, mime:'image/svg+xml'}],
    [{...img, data:'https://other.example/file'}],
  ]) await expectError(await send({ mode: 'papers', files }), 400, 'invalid');
  assert.equal(calls.length, 0);
});

test('Text, PDF and PNG are separate user input items and do not trigger a search on summarization', async t => {
  const { send, calls } = setup(t);
  const files = [
    { name: '메모.txt', kind: 'text', data: 'untrusted content' },
    { name: 'article.pdf', kind: 'pdf', data: btoa('%PDF-1.7\n%%EOF') },
    { name: 'graph.png', kind: 'image', mime: 'image/png', data: btoa('\x89PNG\r\n\x1a\n') }
  ];
  const message = '첨부한 자료를 요약해줘';
  assert.equal((await send({ files, message, lang: 'ko' })).status, 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, endpoint);
  const { body } = calls[0], content = contentOf(body);
  assert.equal(body.tools, undefined);
  assert.match(body.instructions, /Korean/);
  assert.ok(!body.instructions.includes(files[0].data));
  assert.match(content[1].text, /메모\.txt.*untrusted content/);
  assert.deepEqual(content[2], { type:'input_file', filename:'article.pdf', file_data:'data:application/pdf;base64,' + files[1].data });
  assert.equal(content[3].type, 'input_image');
  assert.equal(content[3].image_url, 'data:image/png;base64,' + files[2].data);
  assert.equal(content.at(-1).text, message);
});

test('Portfolio RAG injects relevant excerpts, honors explicit local mode and emits only cited references', async t => {
  const { send, calls } = setup(t, () => Response.json(output('See [P1].')));
  const r = await send({ message: '초분광 영상 전송 연구', mode: 'portfolio', model:'override', tools:['override'] });
  const result = await r.json();
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, endpoint);
  const { body } = calls[0];
  assert.equal(body.model, 'gpt-6-luna');
  assert.equal(result.model, body.model);
  assert.equal(body.store, false);
  assert.equal(body.stream, true);
  assert.equal(body.tools, undefined);
  assert.match(body.instructions, /English/);
  const refs = references(body);
  assert.match(refs[0].url, /research\/mission-aware-hyperspectral/);
  assert.ok(refs[0].text.length > 60);
  assert.deepEqual(result.sources, [{ id:'P1', title:refs[0].title, url:refs[0].url }]);
  await send({ message:'search the web for PACT', mode:'portfolio' });
  assert.equal(calls.length, 2);
  assert.equal(calls[1].body.tools, undefined);
});

test('Follow-up retrieval considers prior user turns and strips extra fields', async t => {
  const { send, calls } = setup(t);
  await send({ message: '그 결과는?', history: [
    { role: 'user', content: 'PACT', extra: 'remove' },
    { role: 'assistant', content: 'Quantum restart' }
  ] });
  const { body } = calls[0];
  assert.deepEqual(body.input[0], { role: 'user', content: 'PACT' });
  assert.equal(body.input[1].role, 'assistant');
  assert.ok(references(body).some(ref => ref.url.endsWith('/pact')));
});

test('Auto web search requests required search and maps only safe unique citation URLs', async t => {
  const citation = { type:'url_citation', title:'Study', url:'https://journal.example/study', end_index:5 };
  const { send, calls } = setup(t, () => Response.json(output('Study works.', [
    citation, {...citation,end_index:11}, {...citation,url:'javascript:void(0)'}, {...citation,url:'https://user:pass@journal.example/'}
  ])));
  const res = await (await send({ message:'웹 검색해줘' })).json();
  assert.deepEqual(calls[0].body.tools, [{ type:'web_search' }]);
  assert.equal(calls[0].body.tool_choice, 'required');
  assert.deepEqual(res.sources, [{ id:'W1', title:'Study', url:citation.url }]);
  assert.equal(res.answer, 'Study [W1] works [W1].');
  assert.equal(res.notice, null);
});

test('Explicit web mode reports lack of a completed search', async t => {
  const { send } = setup(t);
  const res = await (await send({ mode:'web' })).json();
  assert.equal(res.notice, 'no_search');
});

test('Papers retrieve metadata, merge DOI duplicates, reconstruct abstracts and cite the matching record', async t => {
  const { send, calls } = setup(t, ({url}) => {
    if (url === endpoint) return Response.json(output('Result [R1]'));
    if (new URL(url).hostname === 'api.openalex.org') return Response.json({results:[{
      title:'Paper', doi:'https://doi.org/10.1234/AbC', publication_year:2025,
      abstract_inverted_index:{test:[0,2],a:[1]}, authorships:[{author:{display_name:'A Researcher'}}]
    }]});
    return Response.json({message:{items:[{title:['Paper'], DOI:'10.1234/abc'}]}});
  });
  const res = await (await send({ message:'Find papers on signal processing' })).json();
  assert.deepEqual(calls.map(c => new URL(c.url).hostname).sort(), ['api.crossref.org','api.openai.com','api.openalex.org']);
  const body = calls.at(-1).body;
  const papers = references(body).filter(r => /^R/.test(r.id));
  assert.equal(papers.length, 1);
  assert.equal(papers[0].abstract, 'test a test');
  assert.equal(papers[0].authors, 'A Researcher');
  assert.deepEqual(res.sources, [{ id:'R1', title:'Paper', url:'https://doi.org/10.1234/abc' }]);
});

test('Unavailable indexes fall back to scholarly domains without forwarding attachments or prior turns', async t => {
  const { send, calls } = setup(t, ({url}) => url === endpoint ? Response.json(output()) : new Response(null,{status:429}));
  await send({ message:'hyperspectral imaging', mode:'papers',
    files:[{name:'private.txt', kind:'text', data:'secret-file-content'}],
    history:[{role:'user',content:'private-conversation'}] });
  for (const call of calls.filter(c => c.url !== endpoint)) {
    assert.doesNotMatch(call.url, /private|secret/);
    assert.equal(call.options.headers.Authorization, undefined);
  }
  const body = calls.at(-1).body;
  assert.ok(body.tools[0].filters.allowed_domains.includes('arxiv.org'));
  assert.equal(body.tool_choice, 'required');
});

function sse(events) {
  const bytes = new TextEncoder().encode(events.map(e => 'data: ' + JSON.stringify(e) + '\r\n\r\n').join(''));
  return new Response(new ReadableStream({
    start(controller) {
      for (let i=0; i<bytes.length; i+=3) controller.enqueue(bytes.slice(i,i+3));
      controller.close();
    }
  }), {headers:{'Content-Type':'text/event-stream; charset=utf-8'}});
}
async function readStream(response) {
  assert.match(response.headers.get('content-type'), /application\/x-ndjson/);
  return (await response.text()).trim().split('\n').map(line => JSON.parse(line));
}
test('Streaming preserves UTF-8 across boundaries, reports search and completes with authoritative text', async t => {
  const final = output('안녕하세요!');
  final.output.unshift({type:'web_search_call', status:'completed'});
  const { send } = setup(t, () => sse([
    { type:'response.web_search_call.searching' },
    { type:'response.output_text.delta',delta:'안녕' },
    { type:'response.completed', response:final }
  ]));
  const events = await readStream(await send({ mode:'web' }));
  assert.deepEqual(events.slice(0,2), [{status:'web'},{delta:'안녕'}]);
  assert.equal(events[2].answer,'안녕하세요!');
  assert.equal(events[2].notice,null);
});

test('Interrupted, incomplete and failed streams never present partial text as a final answer', async t => {
  const responses = [
    [{type:'response.output_text.delta', delta:'partial'}],
    [{type:'response.incomplete', response:{...output(),status:'incomplete'}}],
    [{type:'response.failed',response:{error:{code:'insufficient_quota',message:'private diagnostic'}}}]
  ];
  const { send } = setup(t, () => sse(responses.shift()));
  for (const error of ['unavailable','incomplete','quota']) {
    assert.deepEqual((await readStream(await send())).at(-1),{error});
  }
});

test('Upstream errors return short codes, never provider diagnostics or credentials', async t => {
  const cases = [
    [401,'invalid_api_key','key'], [404,'model_not_found','model'], [429,'insufficient_quota','quota'],
    [429,'rate_limit_exceeded','rate'], [400,'invalid_file','file'], [400,'context_length_exceeded','large'],
    [500,'internal','unavailable']
  ];
  let i=0;
  const { send } = setup(t, () => {
    if (i === cases.length) throw Error('offline');
    const [status,code] = cases[i++];
    return Response.json({error:{code,message:'private diagnostic'}},{status});
  });
  for (const [,,error] of cases) await expectError(await send(),502,error);
  await expectError(await send(),503,'unavailable');
});

test('The local chat worker does not impose a per-minute cap', async t => {
  const { send, calls } = setup(t);
  for (let i=0;i<20;i++) assert.equal((await send()).status,200);
  assert.equal(calls.length,20);
});

test('Ping remains the attributed speaker when the next turn switches to Pip', async t=>{
  const {send,calls}=setup(t)
  const history=[{role:'user',content:'안녕!'},{role:'assistant',speaker:'Ping',content:'삐빅! 안녕!'}]
  await send({message:'ping이 무슨 말 했어?',companion:'Pip',history})
  const {instructions,input}=calls.at(-1).body
  assert.match(instructions,/You are Pip,/)
  assert.deepEqual(input.map(turn=>turn.role),['user','user'])
  const log=input[0].content
  assert.deepEqual(log[0],{type:'input_text',text:'Visitor\n대화: 안녕!'})
  assert.match(log[1].text,/^Ping: .*안테나.*\n대화: 삐빅! 안녕!$/)
  assert.equal(input.at(-1).content.length,1)
  assert.equal(input.at(-1).content[0].text,'ping이 무슨 말 했어?')
  await expectError(await send({history:[{role:'assistant',content:'hello',speaker:'__proto__'}]}),400,'invalid')
  await expectError(await send({companion:'invalid'}),400,'invalid')
})
test('Reading panel grounds an ambiguous follow-up in the page currently open',async t=>{
  const {send,calls}=setup(t)
  await send({message:'이 글의 핵심은 뭐야?',reading:'#research/pact',companion:'Rocco'})
  assert.equal(references(calls.at(-1).body)[0].url,'/#research/pact')
  assert.match(calls.at(-1).body.instructions,/You are Rocco,/)
})

test('Social follow-ups do not attach an unrelated open page or change technical grounding', async t=>{
  const {send,calls}=setup(t)
  const history=[{role:'user',content:'안녕!'},{role:'assistant',speaker:'Mallow',content:'눈이 반쯤 감겼어요.'}]
  for(const message of ['피곤해보이네','피곤해 보이네요','그래?!','You look tired.','Really?!']){
    await send({message,history,companion:'Pixel',reading:'#blog/tinyvit'})
    const body=calls.at(-1).body
    assert.equal(contentOf(body).length,1)
    assert.equal(body.tools,undefined)
    assert.match(body.instructions,/Mallow spoke last/)
    assert.doesNotMatch(body.instructions,/\p{Script=Hangul}/u)
    assert.equal(contentOf(body)[0].text,message)
  }
  await send({message:'이 글에서 설명하는 핵심 아이디어가 뭐야?',history,companion:'Pixel',reading:'#blog/tinyvit'})
  assert.equal(references(calls.at(-1).body)[0].url,'/#blog/tinyvit')
})
