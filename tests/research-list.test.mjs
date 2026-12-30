import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {publications} from '../content/research/index.js';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const panel=html.split('id="ykr-panel-research"')[1].split('</section>')[0];
const entries=[...panel.matchAll(/<details class="ykr-paper"([^>]*)>([^]*?)<\/details>/g)];

test('All studies start expanded, with the original paper and demo links intact',()=>{
  assert.equal(entries.length,6);
  for(const [,attrs] of entries){
    assert.match(attrs,/\bopen\b/);
    assert.doesNotMatch(attrs,/\bname\s*=/);
  }
  assert.doesNotMatch(panel,/study-preview|study-grid/);
  for(const [i,{slug}] of publications.entries()){
    assert.ok(entries[i][2].includes('href="#research/'+slug+'"'));
    assert.ok(entries[i][2].includes('href="#research/'+slug+'/demo"'));
  }
  for(const slug of ['coast','pact'])assert.ok(panel.includes('href="#research/'+slug+'"'));
});

test('Coauthored studies preserve authorship, submission status and translated source links',()=>{
  for(const [,,body] of entries){
    assert.ok(body.includes('<strong>Youngkwon Ko</strong>'));
    assert.match(body,/<summary[^>]*>[^]*?data-ko="[^"]*[가-힣][^"]*"[^]*?<\/summary>/);
  }
  for(const slug of ['parent-resolution','civilian-impact-2026','defense-ms-records-2026']){
    const entry=entries.find(([,,s])=>s.includes('href="https://shimyunbo.com/research/'+slug+'/'));
    assert.ok(entry?.[2].includes('data-ko-href="https://shimyunbo.com/ko/research/'+slug+'/'));
    if(slug==='parent-resolution')assert.match(entry[2],/2026년 10월 투고.*Submitted Oct 2026/);
  }
});
