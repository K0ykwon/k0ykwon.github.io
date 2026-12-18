import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mountPortraitToggle} from '../portfolio/portrait-toggle.js';

function instantiate(storage) {
 const photo={}, character={};
 const button={
  querySelector(q){return {'[data-portrait-image="photo"]':photo,'[data-portrait-image="character"]':character}[q];},
  setAttribute(k,v){this[k]=v;},
  addEventListener(k,listener){this[k]=listener;}
 };
 mountPortraitToggle(button,storage);
 return {button,check(illustrated){
  assert.equal(photo.hidden,illustrated);
  assert.equal(character.hidden,!illustrated);
  assert.equal(button['aria-pressed'],String(illustrated));
 }};
}

test('Activating the same portrait toggles both ways and restores the last choice',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const a=instantiate(storage);
 a.check(false);
 a.button.click();
 a.check(true);
 assert.equal(data.get('portfolio.about.portrait'),'character');
 const b=instantiate(storage);
 b.check(true);
 b.button.click();
 b.check(false);
 assert.equal(data.get('portfolio.about.portrait'),'photo');
});

test('The portrait still works with missing, invalid or blocked storage',()=>{
 for (const storage of [undefined,{getItem:()=>'unknown'},{getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}}]){
  const view=instantiate(storage);
  view.check(false);
  for(let i=0;i<10;i++){
   view.button.click();
   view.check(i%2===0);
  }
 }
});

test('The illustrated avatar uses the existing portrait paths, not a new character',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const home=read('portfolio/art/home.svg'),portrait=read('portfolio/art/about-portrait.svg'),html=read('index.html');
 assert.match(portrait,/viewBox="894 358 292 292"/);
 for (const id of ['face','sweater']) {
  const attr=new RegExp('<path id="'+id+'"[^>]* d="([^"]+)"');
  assert.equal(portrait.match(attr)[1],home.match(attr)[1]);
 }
 assert.doesNotMatch(portrait,/<style|<script|<image|id="role"/);
 assert.match(html,/data-portrait-image="character" hidden/);
 const button=html.match(/<button type="button"[^>]*data-portrait-toggle[^>]*>[\s\S]*?<\/button>/)[0];
 assert.match(button,/aria-pressed="false"/);
 assert.equal(button.match(/<img /g).length,2);
 assert.doesNotMatch(button,/\btitle=|<svg/);
 assert.doesNotMatch(html,/data-portrait-mode|about-portrait-switch|about-portrait-stack/);
});
