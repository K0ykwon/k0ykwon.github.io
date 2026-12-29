import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {editions, evidence} from '../portfolio/software-previews.js';
import paper from '../content/research/mission-aware-hyperspectral/article.js';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('Each software entry has a single interactive preview, a bilingual description and a working destination',()=>{
  const page=read('index.html');
  const projects=[...page.matchAll(/<article class="software-project" data-project="(\w+)"[^>]*>([^]*?)<\/article>/g)];
  const targets={
    p2i:'apps/p2imap/',
    newsletter:'apps/newsletter/',
    miney:'https://github.com/K0ykwon/MINEY',
    assistant:'https://github.com/K0ykwon/AI-Document-Assistant'
  };
  assert.deepEqual(projects.map(([,name])=>name),Object.keys(targets));
  for(const [,name,body] of projects){
    assert.equal(body.match(/class="[^"]*software-preview"/g)?.length,1);
    assert.ok(body.includes(name==='p2i'?'data-atlas-preview':'data-preview="'+name+'"'));
    assert.match(body,/<p data-ko="[^"]*[가-힣][^"]*">[A-Za-z]/);
    assert.ok(body.split('class="ykr-action-row"')[1].includes('href="'+targets[name]+'"'));
  }
});

test('The newsletter preserves publication order and only links to local issue slugs',()=>{
  const publication=JSON.parse(read('apps/newsletter/publication.json'));
  const groups=editions(publication);
  assert.deepEqual([...groups.keys()].sort(),['AI','DEV','QPU']);
  for(const [topic,issues] of groups){
    assert.deepEqual(issues.map(i=>i.slug),publication.articles.filter(i=>i.category===topic).map(i=>i.slug));
  }
  const item=publication.articles[0];
  assert.equal(editions({articles:[null,{...item,slug:'../escape'}, {...item,title:''}, {...item,category:'OTHER'}]}).size,0);
  assert.equal(editions({}).size,0);
});

test('All sample answers and highlights come from the linked article in both languages',()=>{
  for(const lang of ['en','ko']){
    const answers=evidence(paper,lang);
    assert.equal(answers.length,3);
    assert.equal(new Set(answers.map(a=>a.focus)).size,3);
    for(const {question,start,focus,end} of answers){
      assert.ok(question.endsWith('?'));
      assert.ok([paper.approach[lang],paper.results[lang]].some(part=>part.includes(start+focus+end)));
    }
  }
});
