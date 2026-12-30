import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {choices} from '../portfolio/research-previews.js';
import * as figures from '../portfolio/study-figures.js';
import {publications} from '../content/research/index.js';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const research=html.split('id="ykr-panel-research"')[1].split('</section>')[0];
const articles=[...research.matchAll(/<article class="study" aria-labelledby="study-([^"]+)">([^]*?)<\/article>/g)];

test('Research has one interactive figure per item, with no privileged open entry',()=>{
  assert.doesNotMatch(research,/<details\b[^>]*open/);
  const seen=new Set();
  for(const [,slug,body] of articles){
    assert.ok(body.includes('id="study-'+slug+'"'));
    const previews=[...body.matchAll(/class="study-preview" data-study="(\w+)"/g)];
    assert.equal(previews.length,1);
    seen.add(previews[0][1]);
    if(publications.some(p=>p.slug===slug)) assert.ok(body.includes('href="#research/'+slug+'/demo"'));
    if(['parent-resolution','civilian-impact-2026','defense-ms-records-2026'].includes(slug)){
      for(const lang of ['','ko/'])assert.ok(body.includes('https://shimyunbo.com/'+lang+'research/'+slug+'/'));
    }else assert.ok(body.includes('href="#research/'+slug+'"'));
  }
  assert.equal(articles.length,8);
  assert.deepEqual(seen,new Set(Object.keys(choices)));
  assert.equal(research.match(/<strong>Youngkwon Ko<\/strong>/g).length,6);
});

test('Each research control draws distinct bilingual examples and exposes a description',()=>{
  for(const [name,config] of Object.entries(choices)){
    for(const lang of ['en','ko']){
      assert.ok(config[lang][config.initial]);
      const examples=config[lang].map((text,i)=>{
        assert.ok(text.trim());
        const {description,drawing}=figures[name](i,lang==='ko');
        assert.match(description,lang==='ko'?/[가-힣]/:/[A-Za-z]/);
        assert.doesNotMatch(drawing,/undefined|NaN|Infinity|<script|<image/);
        return drawing;
      });
      assert.equal(new Set(examples).size,3,name);
    }
  }
});
