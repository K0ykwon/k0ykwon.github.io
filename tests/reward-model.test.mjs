import test from 'node:test';
import assert from 'node:assert/strict';
import {POSTS,ENGLISH_POSTS} from '../content/posts/index.js';
import {getPostDemos,renderBlogArticle,blogCategories,renderBlogIndex} from '../blog/ui.js';
import {localizePost} from '../blog/localization.js';
import {t} from '../i18n.js';
import {compare} from '../content/posts/reward-model-01/demo.js';
import {majority} from '../content/posts/reward-model-02/demo.js';
import {advantages} from '../content/posts/reward-model-03/demo.js';
import {decide} from '../content/posts/reward-model-04/demo.js';

const series=POSTS.filter(p=>p.series==='Reward Model');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8);
test('The Study Log has four ordered, bilingual reward-model posts with distinct reference lists',()=>{
  assert.equal(series.length,4);
  assert.ok(blogCategories().includes('Study Log'));
  assert.equal(t('Study Log','ko'),'스터디 로그');
  const archive=renderBlogIndex();
  for(const [index,post] of series.entries()){
    const part=index+1;
    assert.equal(post.slug,'reward-model-0'+part);
    assert.equal(post.category,'Study Log');
    assert.equal(post.part,part);
    const en=localizePost(post,'en'), ko=localizePost(post,'ko');
    assert.ok(archive.includes(en.title));
    assert.ok(ko.title.startsWith('Reward Model - 0'+part+'. '));
    assert.ok(en.title.startsWith('Reward Model - 0'+part+'. '));
    assert.match(ko.title,/[가-힣]/);
    assert.equal(en.title,ENGLISH_POSTS[post.slug].title);
    assert.equal(post.sources.length,[7,6,4,4][index]);
    assert.deepEqual(ko.sources.map(s=>s.url),en.sources.map(s=>s.url));
    assert.deepEqual(ko.sections.map(s=>s.id),en.sections.map(s=>s.id));
    const equations=p=>p.sections.flatMap(s=>[...s.html.matchAll(/data-math="display">([\s\S]*?)<\/div>/g)].map(m=>m[1]));
    assert.deepEqual(equations(en),equations(ko));
    assert.equal(ko.sections.length,[8,5,6,5][index]);
    for(const [i,sec] of ko.sections.entries()){
      assert.match(sec.title,/[가-힣]/);
      assert.match(sec.html,/[가-힣]/);
      assert.equal(sec.id,en.sections[i].id);
      for(const html of [sec.html,en.sections[i].html]){
        assert.doesNotMatch(html,/undefined|`[0-9]|\$\$|<h3 id=/);
        assert.equal((html.match(/<details>/g)||[]).length,(html.match(/<\/details>/g)||[]).length);
      }
    }
    const rendered=renderBlogArticle(post);
    assert.equal(getPostDemos(post).length,part===3?2:1);
    assert.equal((rendered.match(/aria-current="page"/g)||[]).length,1);
    assert.equal(rendered.includes('rel="prev"'),part>1);
    assert.equal(rendered.includes('rel="next"'),part<4);
    for(const item of series) assert.ok(rendered.includes('href="#blog/'+item.slug+'"'));
    const ids=[...rendered.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(ids.length,new Set(ids).size);
    for(const m of rendered.matchAll(/data-scroll-to="([^"]+)"/g)) assert.ok(ids.includes(m[1]));
  }
  assert.equal(series[0].title,'Reward Model - 01. Reward Model은 어떻게 인간의 선호도를 학습하는가?');
});

test('Study Log computations reproduce the examples and the edge cases',()=>{
  near(compare(1.2,0.2).p,0.73105857863);
  near(compare(1.2,0.2).loss,compare(11.2,10.2).loss);
  near(majority(0.6,31),0.8716182723);
  near(majority(0.4,31),0.1283817277);
  for(let i=1;i<=51;i+=2){
    near(majority(0.5,i),0.5);
    near(majority(1,i),1);
    near(majority(0,i),0);
  }
  assert.deepEqual(advantages([1,1,1,1]),[0,0,0,0]);
  assert.deepEqual(advantages([0,0,0,0]),[0,0,0,0]);
  near(advantages([1,1,0,1])[2],-Math.sqrt(3));
  for(const [rule,expected] of ['AAAA','AABB','ABBA'].entries()){
    const cases=[false,true].flatMap(s=>[false,true].map(e=>decide(rule,e,s)));
    assert.equal(cases.map(row=>row.pick).join(''),expected);
    assert.equal(cases.filter(row=>row.pick===row.target).length,rule===2?4:2);
  }
});
