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

test('Coauthored studies preserve authorship and submission status without redirecting readers',()=>{
  for(const [,,body] of entries){
    assert.ok(body.includes('<strong>Youngkwon Ko</strong>'));
    assert.match(body,/<summary[^>]*>[^]*?data-ko="[^"]*[가-힣][^"]*"[^]*?<\/summary>/);
  }
  assert.doesNotMatch(panel,/href="https?:/);
  assert.match(panel,/2026년 10월 투고.*Submitted Oct 2026/);
});

test('Expanding a study does not change its heading color',()=>{
  const css=readFileSync(new URL('../portfolio/portfolio.css',import.meta.url),'utf8');
  assert.doesNotMatch(css,/\.ykr-paper\[open\] summary[^{]*\{[^}]*\bcolor:/);
});

test('Every overview opens in the portfolio reader in both languages',async()=>{
  const {preparePage}=await import('../portfolio/reader.js');
  const {notes}=await import('../content/research/notes.js');
  assert.equal(notes.length,3);
  for(const note of notes){
    const path='research/'+note.slug;
    const entry=entries.find(([,,body])=>body.includes('href="#'+path+'"'));
    assert.ok(entry);
    assert.doesNotMatch(entry[2],/target="_blank"/);
    const render=await preparePage(path);
    for(const lang of ['en','ko']){
      const page=render(lang);
      assert.equal(page.section,'research');
      assert.equal(page.title,lang==='ko' && note.originalTitle ? note.originalTitle : note.title);
      assert.match(page.intro,lang==='ko'?/[가-힣]/:/[a-z]/);
      assert.match(page.body,/href="#research"/);
      assert.doesNotMatch(page.body,/href="https?:|data-research-demo|undefined/);
      assert.ok(page.body.replace(/<[^>]+>/g,'').includes(note.authors));
    }
    assert.equal((await preparePage(path+'/demo'))('en'),null);
  }
});
