import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {routeFor} from '../portfolio/routes.js';
import {preparePage} from '../portfolio/reader.js';
import {renderBlogIndex, renderBlogArticle, getBlogPost} from '../blog/ui.js';
test('Writing mounts the original blog directly after the title, with no added sections',async()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const panel=html.match(/<section class="ykr-page" id="ykr-panel-writing"[\s\S]+?<\/section>/)[0];
 assert.match(panel,/<\/h1>\s*<div class="reader" id="writing-archive">/);
 assert.doesNotMatch(panel,/All writing|data-sketch|Reading trails/);
 assert.equal(routeFor('#blog'),'writing');
 assert.equal(routeFor('#blog/coast'),'blog/coast');
 const template=await preparePage('blog');
 assert.equal(template('en').body,renderBlogIndex());
 const article=renderBlogArticle(getBlogPost('coast'));
 assert.doesNotMatch(article,/NEXT QUESTION|wr-next/);
 assert.match(html,/href="apps\/newsletter\/"/);
});
