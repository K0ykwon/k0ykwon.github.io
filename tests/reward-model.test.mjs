import test from 'node:test';
import assert from 'node:assert/strict';
import {POSTS,ENGLISH_POSTS} from '../content/posts/index.js';
import {getPostDemos,renderBlogArticle,blogCategories,renderBlogIndex} from '../blog/ui.js';
import {localizePost} from '../blog/localization.js';
import {t} from '../i18n.js';
const series=POSTS.filter(p=>p.series==='Reward Model');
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
    assert.equal(post.sources.length,[7,5,5,4][index]);
    assert.deepEqual(ko.sources.map(s=>s.url),en.sources.map(s=>s.url));
    assert.deepEqual(ko.sections.map(s=>s.id),en.sections.map(s=>s.id));
    const equations=p=>p.sections.flatMap(s=>[...s.html.matchAll(/data-math="display">([\s\S]*?)<\/div>/g)].map(m=>m[1]));
    assert.deepEqual(equations(en),equations(ko));
    assert.equal(ko.sections.length,[8,5,6,5][index]);
    for(const [i,sec] of ko.sections.entries()){
      assert.match(sec.title,/^\d+(?:\.\d+)?\. /);
      assert.match(sec.html,/[가-힣]/);
      assert.equal(sec.id,en.sections[i].id);
      for(const html of [sec.html,en.sections[i].html]){
        assert.doesNotMatch(html,/undefined|`[0-9]|\$\$|<h3 id=/);
        assert.equal((html.match(/<details>/g)||[]).length,(html.match(/<\/details>/g)||[]).length);
      }
    }
    const rendered=renderBlogArticle(post);
    assert.equal(getPostDemos(post).length,0);
    assert.doesNotMatch(rendered,/data-demo=|<pre\b|<code\b|<details\b(?! class="article-toc")/);
    for(const sec of post.sections) if(sec.chapter) assert.ok(rendered.includes(sec.chapter));
    for(const variant of [ko,en]){
      const body=variant.sections.map(s=>s.html).join('');
      assert.equal((body.match(/<table>/g)??[]).length,[8,8,11,4][index]);
      assert.equal((body.match(/class="study-flow"/g)??[]).length,[1,2,1,1][index]);
      assert.equal(equations(variant).length,[33,35,39,14][index]);
    }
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

test('The four posts keep the manuscript examples, derivations and closing question',()=>{
  const bodies=series.map(post=>post.sections.map(s=>s.html).join(' '));
  assert.equal(new Set(series.flatMap(post=>post.sources.map(s=>s.url))).size,13);
  assert.match(bodies[0],/서울은 대한민국의/);
  assert.match(bodies[0],/Loss의 Gradient/);
  assert.match(bodies[0],/Listwise/);
  assert.match(bodies[1],/STaR-Rationalizer/);
  assert.match(bodies[1],/13\.12%p/);
  assert.match(bodies[2],/Hard Case Mining/);
  assert.match(bodies[2],/10\.55점/);
  assert.match(bodies[3],/0\.705/);
  assert.match(bodies[3],/새로운 문제에도 적용할 수 있는 추론 과정/);
  assert.match(bodies[3],/다음에는 이 질문에 대해 조금 더 공부해 보고 싶다\./);
});
