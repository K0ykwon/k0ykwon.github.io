import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {routeFor, sectionFor} from '../portfolio/routes.js';
import {preparePage} from '../portfolio/reader.js';
import {getLanguage,t} from '../i18n.js';
import {POSTS} from '../blog/posts.js';
import {publications} from '../content/research/index.js';

const read = path => readFileSync(new URL('../'+path,import.meta.url));
const html = read('index.html').toString();
const css = read('portfolio/portfolio.css').toString();

test('Home starts in English and the reading controls follow the selected language', () => {
  assert.match(html, /<html lang="en"/);
  assert.match(html, /data-lang="en"[^>]*aria-pressed="true"/);
  assert.match(html, /data-lang="ko"[^>]*aria-pressed="false"/);
  assert.equal(getLanguage(), 'en');
  const navigation = read('portfolio/navigation.js').toString();
  assert.doesNotMatch(navigation + read('i18n.js'), /desk-language|navigator\.language/);
  for (const [en,ko] of [['Search posts','글 찾기'],['1 post','1개의 글'],['14 posts','14개의 글'],
    ['Title, topic, problem number','제목, 주제, 문제 번호'],['Algorithm filters','알고리즘 소분류']]) {
    assert.equal(t(ko,'en'),en);
    assert.equal(t(en,'ko'),ko);
  }
});

test('Only the original Home illustration is revealed and motion can be disabled', () => {
  assert.match(html, /prefers-reduced-motion:\s*reduce/);
  assert.match(html, /location\.hash !== '#home'/);
  assert.match(css, /html\.reduce #ykr-sliding-portfolio \*::before/);
  for (const band of ['greeting','role','young','kwon']) {
    assert.ok(html.includes('class="ykr-band '+band+'"'));
    assert.ok(css.includes('.ykr-band.'+band));
  }
  assert.equal(css.match(/url\('home\.webp'\)/g).length,1);
});

test('The same five menu controls drive Home and the five section panels', () => {
  const buttons = [...html.matchAll(/data-page="([^"]+)"[^>]+aria-controls="([^"]+)"/g)];
  assert.equal(html.match(/<nav\b/g).length,1);
  assert.deepEqual(buttons.map(b => b[1]), ['about','research','software','writing','contact']);
  for (const [,key,id] of buttons) {
    assert.equal(routeFor('#'+key),key);
    assert.equal(sectionFor(key),key);
    assert.equal(html.split('id="'+id+'"').length,2);
    assert.ok(html.includes('ykr-title-'+key));
  }
  assert.equal(html.split('class="ykr-home-art"').length,2);
  assert.match(css,/\.is-open \.ykr-home-art\s*\{\s*display:\s*none/);
  assert.match(css,/prefers-reduced-motion:\s*reduce/);
  assert.match(css,/@container \(max-width: 620px\)/);
  assert.doesNotMatch(html,/desk-art|desk-ink-entry|desk-pages\.css|Character & Navigation Preview/);
});

test('Portfolio assets exist, use WebP and include one hero and five character headers', () => {
  const files = [...css.matchAll(/url\('([^']+\.webp)'\)/g)].map(match=>match[1]);
  assert.equal(files.length,7);
  for(const file of files) assert.equal(read('portfolio/'+file).subarray(8,12).toString(),'WEBP');
  for(const label of ['home','research','about','writing','software','contact']) assert.ok(files.includes(label+'.webp'));
  assert.ok(html.includes('href="apps/p2imap/"'));
  assert.ok(html.includes('href="assets/cv/youngkwon-ko-cv.pdf"'));
});

test('Published anchors and old bookmarks keep their corresponding menu selection', () => {
  for(const key of ['', '#', '#home', '#unknown', '#blog/../../bad']) assert.equal(routeFor(key),'home');
  assert.equal(routeFor('#experience'),'about/profile');
  assert.equal(routeFor('#about/cv'),'about/profile');
  assert.equal(routeFor('#writing/pact'),'blog/pact');
  assert.equal(sectionFor(routeFor('#blog')),'writing');
  const destinations = new Set(['blog','writing','about/profile',...POSTS.map(p=>'blog/'+p.slug),...publications.map(p=>'research/'+p.slug)]);
  for(const [,hash] of html.matchAll(/href="(#[^"]+)"/g)) assert.ok(destinations.has(routeFor(hash)),hash);
});

test('Published research, profile and writing routes resolve to real articles and widgets',async () => {
  for(const {slug} of publications) {
    const path=routeFor('#research/'+slug);
    assert.equal(sectionFor(path),'research');
    const render=await preparePage(path);
    for (const lang of ['en','ko']) assert.match(render(lang).body,/data-research-demo=/);
  }
  for (const {slug} of POSTS) {
    const path=routeFor('#blog/'+slug);
    assert.equal(sectionFor(path),'writing');
    const render=await preparePage(path);
    const article=render('en');
    assert.ok(article.title);
    assert.match(article.body,/class="blog-article"/);
    assert.match(article.body,/class="article-section"/);
  }
  const profile = await preparePage('about/profile');
  for (const lang of ['en','ko']) assert.match(profile(lang).body,/class="career-timeline"/);
  const missing=await preparePage('blog/not-found');
  assert.equal(missing('en'),null);
});
