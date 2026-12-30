import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import cv from '../assets/cv/manifest.js';
import {routeFor, sectionFor} from '../portfolio/routes.js';
import {preparePage} from '../portfolio/reader.js';
import {getLanguage,t} from '../i18n.js';
import {POSTS} from '../blog/posts.js';
import {publications} from '../content/research/index.js';
import {notes} from '../content/research/notes.js';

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

test('Korean Home preserves the English SVG greeting and translates the role', () => {
  const navigation = read('portfolio/navigation.js').toString();
  assert.match(html, /class="ykr-greeting" lang="ko"><span>AI\/ML 연구자<br>&amp; 소프트웨어 개발자/);
  assert.match(navigation, /Hello, I’m Youngkwon Ko\. AI\/ML 연구자/);
  assert.doesNotMatch(html + navigation, /안녕하세요/);
  const roleStart = css.match(/\.ykr-band\.role\s*\{[^}]*inset\([^)]* (\d+%)\)/)[1];
  assert.ok(css.match(/\.ykr-greeting\s*\{([^}]*)\}/)[1].includes('left:'+roleStart));
});

test('Only the original Home illustration is revealed and motion can be disabled', () => {
  assert.match(html, /prefers-reduced-motion:\s*reduce/);
  assert.match(html, /location\.hash !== '#home'/);
  assert.match(css, /html\.reduce #ykr-sliding-portfolio \*::before/);
  for (const band of ['greeting','role','young','kwon']) {
    assert.ok(html.includes('class="ykr-band '+band+'"'));
    assert.ok(css.includes('.ykr-band.'+band));
  }
  const cover = html.match(/as="image" type="image\/svg\+xml" href="portfolio\/(art\/home\.svg(?:\?v=[\w-]+)?)"/)[1];
  assert.ok(css.includes("--ykr-home-art: url('"+cover+"')"));
  assert.ok(css.includes("url('"+cover+"#breeze')"));
});

test('Only the hair moves after the entrance, with a static portrait when paused or motion is reduced', () => {
  const svg = read('portfolio/art/home.svg').toString();
  const hair = svg.match(/<g id="breeze"[^>]*>([\s\S]*?)<\/g>/)[1];
  assert.match(hair, /#breeze:target \.lock\s*\{\s*animation: sway/);
  assert.doesNotMatch(svg.replace(hair,''), /class="lock"|animation:/);
  assert.match(svg, /<path id="face" stroke="none"/);
  const locks = [...hair.matchAll(/class="lock" style="transform-origin:[^;]+;--bend:([-\d.]+)deg;--return:([-\d.]+)deg;--lag:([\d.]+)s"/g)];
  assert.equal(locks.length, 10);
  assert.ok(new Set(locks.map(m=>m[3])).size > 1);
  for (const [,bend,back] of locks) {
    assert.ok(bend * back < 0 && Math.abs(back) < Math.abs(bend));
    assert.ok(Math.abs(bend) <= 18);
  }
  assert.ok(locks.some(([,bend,back])=>Math.abs(bend-back) >= 20));
  assert.match(hair, /rotate\(var\(--return\)\)/);
  assert.match(css, /@media \(prefers-reduced-motion:\s*no-preference\)\s*\{\s*html\.ready:not\(\.home-entry\) \.ykr-portfolio:not\(\.mascots-paused\) \.ykr-sheet\s*\{[^}]*#breeze/);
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

test('The cover, compact wordmark and five illustrated titles scale as vector paths', () => {
  const files = [...css.matchAll(/url\('art\/(\w+)\.svg(?:\?v=[\w-]+)?'\)/g)].map(match=>match[1]);
  assert.deepEqual(files.sort(), ['about','contact','home','research','software','wordmark','writing']);
  for (const file of files) {
    const vector = read('portfolio/art/'+file+'.svg').toString();
    assert.match(vector, /<svg [^>]*viewBox="[-.\d ]+"/);
    assert.match(vector, /<path /);
    assert.doesNotMatch(vector, /<(image|script|foreignObject|text)\b|data:image|NaN/);
    // Keep the published source illustrations available to old links and social previews.
    if (file!=='wordmark') assert.equal(read('portfolio/'+file+'.webp').subarray(8,12).toString(),'WEBP');
  }
  assert.doesNotMatch(html,/<span>YOUNG<\/span>/);
  assert.ok(css.includes("url('../assets/software/p2i-transformer.webp')"));
  assert.equal(read('assets/software/p2i-transformer.webp').subarray(8,12).toString(),'WEBP');
  assert.ok(html.includes('href="apps/p2imap/"'));
  assert.ok(html.includes(`href="${cv.pdf}"`));
});

test('Published anchors and old bookmarks keep their corresponding menu selection', () => {
  for(const key of ['', '#', '#home', '#unknown', '#blog/../../bad']) assert.equal(routeFor(key),'home');
  assert.equal(routeFor('#experience'),'about');
  assert.equal(routeFor('#about/cv'),'about');
  assert.equal(routeFor('#about/profile'),'about');
  assert.equal(routeFor('#writing/pact'),'blog/pact');
  assert.equal(sectionFor(routeFor('#blog')),'writing');
  const destinations = new Set(['blog','writing','about/profile','software','research/pact','research/coast',
    ...notes.map(n=>'research/'+n.slug), ...POSTS.map(p=>'blog/'+p.slug),
    ...publications.flatMap(p=>['research/'+p.slug,'research/'+p.slug+'/demo'])]);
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

test('Research supports direct demo links and keeps ongoing work in its original section',async t => {
  const doc = globalThis.document;
  t.after(() => { if (doc) globalThis.document=doc; else delete globalThis.document; });
  for (const {slug} of publications) {
    const path = 'research/'+slug+'/demo';
    assert.equal(routeFor('#'+path),path);
    const render = await preparePage(path);
    assert.match(render('en').body,/research-illustration/);
  }
  assert.equal(routeFor('#research/pact/demo/more'),'home');
  for (const slug of ['pact','coast']) {
    const research = await preparePage('research/'+slug);
    const writing = await preparePage('blog/'+slug);
    for (const lang of ['en','ko']) {
      globalThis.document={documentElement:{lang}};
      assert.equal(research(lang).title,writing(lang).title);
      assert.equal(research(lang).section,'research');
      assert.equal(sectionFor(writing(lang).section),'writing');
    }
  }
});
