import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {routeFor} from '../portfolio/routes.js';
import experiences from '../content/experience/index.js';
import awards from '../content/awards/index.js';

test('Public About shows the existing experience and awards in one continuous view',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const about=html.slice(html.indexOf('id="ykr-panel-about"'),html.indexOf('id="ykr-panel-research"'));
 const sections=[...about.matchAll(/<section[^>]*aria-labelledby="(about-[\w-]+)"/g)].map(m=>m[1]);
 assert.deepEqual(sections,['about-education-title','about-experience-title','about-awards-title','about-interests','about-implementation-title','about-skills-title']);
 for(const r of [...experiences,...awards]) assert.equal(about.split('id="about-'+r.slug+'"').length,2,r.slug);
 assert.match(about,/class="about-tagline"[^>]*>Subtle perturbations, distinct outcomes\.<\/p>/);
 assert.match(about,/<img class="about-portrait" src="assets\/youngkwon-ko\.jpg" alt="Portrait of Youngkwon Ko"/);
 const original=readFileSync(new URL('../assets/youngkwon-ko.jpg',import.meta.url));
 assert.equal(original.subarray(0,2).toString('hex'),'ffd8');
 assert.ok(about.indexOf('about-actions')>about.indexOf('about-profiles'));
 assert.ok(about.indexOf('about-profiles')>about.indexOf('about-skills-title'));
 for (const name of ['GitHub','LinkedIn','ORCID']) assert.match(about,new RegExp('>'+name+'</a>'));
 assert.match(about,/Expected service completion: August 2027/);
 assert.doesNotMatch(about,/<details|href="#about\/profile"/);
 assert.match(about,/<a class="ykr-red cursor-interaction" href="assets\/cv\/youngkwon-ko-cv\.pdf" target="_blank" rel="noopener noreferrer" data-ko="이력서 · PDF">CV · PDF<\/a>/);
 assert.match(about,/<button type="button" class="ykr-text-button cursor-interaction" data-go="contact" data-ko="연락하기">Get in touch<\/button>/);
 for(const old of ['#about/profile','#experience','#about/cv'])assert.equal(routeFor(old),'about');
});
