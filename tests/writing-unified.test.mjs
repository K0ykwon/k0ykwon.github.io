import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {POSTS} from '../blog/posts.js';
import {localizePost} from '../blog/localization.js';
import {locateSection,nextBySlug,rankWriting,trails,snippet,sectionAliases} from '../portfolio/writing-data.js';
import {routeFor,sectionFor} from '../portfolio/routes.js';
import {preparePage} from '../portfolio/reader.js';

const bySlug=new Map(POSTS.map(p=>[p.slug,p]));
const text=h=>h?.replace(/<[^>]*>/g,' ');
const index=POSTS.map((ko,order)=>{
 const en=localizePost(ko,'en');
 return {slug:ko.slug,category:ko.category,en,order,keywords:[ko.title,ko.summary,ko.id,en.title,en.summary,...ko.tags].join(' '),sections:ko.sections.map(s=>{
  const other=en.sections.find(x=>x.id===s.id);
  return {id:s.id,headings:[s.title,other?.title,sectionAliases(ko.slug,s.id)].join(' '),body:[text(s.html),text(other?.html)].join(' ')};
 })};
});

test('Writing and the old archive bookmark resolve to one overview',()=>{
 assert.equal(routeFor('#writing'),'writing');
 assert.equal(routeFor('#blog'),'writing');
 const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const writing=index.slice(index.indexOf('id="ykr-panel-writing"'),index.indexOf('id="ykr-panel-contact"'));
 assert.match(writing,/data-writing-root/);
 assert.doesNotMatch(writing,/All writing|전체 글 보기|href="#blog"/);
 assert.match(writing,/data-sketch="attention"/);
 assert.match(index,/href="apps\/newsletter\/"/);
});
test('All question-led reading paths and next stops lead to published articles',()=>{
 assert.deepEqual(trails.map(x=>x.id),['quantum','models','search']);
 for(const {path} of trails)for(const slug of path){
  assert.ok(bySlug.has(slug),slug);
  assert.equal(sectionFor(routeFor('#blog/'+slug)),'writing');
 }
 for(const [slug,[target,en,ko]] of Object.entries(nextBySlug)){
  assert.ok(bySlug.has(slug)&&bySlug.has(target)&&en&&ko&&slug!==target);
 }
});

test('The same archive can rank English or Korean and filter without hiding the full collection by default',()=>{
 assert.equal(rankWriting(index,'').length,POSTS.length);
 assert.equal(rankWriting(index,'','알고리즘').length,POSTS.filter(x=>x.category==='알고리즘').length);
 for(const [q,slug] of [['중복 경로','coast'],['first-hit','coast'],['17467','boj-python-17467-n-mod-p-2'],['CALM','calm-continuous-autoregressive-language-models']]){
  const matches=rankWriting(index,q);assert.ok(matches.slice(0,3).some(m=>m.row.slug===slug),q+' -> '+matches.map(m=>m.row.slug));
 }
 assert.deepEqual(rankWriting(index,'zzzznonesuch'),[]);
 assert.ok(snippet('word '.repeat(70)+'needle then more text','needle').includes('needle'));
});

test('Every searchable article section links to the existing rendered section and old article URLs keep working', async ()=>{
 for(const a of POSTS){
  for(const s of a.sections){
   const path=routeFor(locateSection(a.slug,s.id));
   assert.equal(path,'blog/'+a.slug+'/section/'+s.id);
   assert.equal(sectionFor(path),'writing');
  }
  const page=(await preparePage('blog/'+a.slug+'/section/'+a.sections[0].id))('en');
  assert.ok(page.body.includes('id="'+a.slug+'-'+a.sections[0].id+'"'));
  const alias=(await preparePage(routeFor('#writing/'+a.slug)))('en');
  assert.equal(page.title,alias.title);
  if(nextBySlug[a.slug])assert.match(page.body,/class="wr-next cursor-interaction"/);
 }
});
