import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mountPortraitToggle} from '../portfolio/portrait-toggle.js';

function instantiate(storage) {
 const buttons=['photo','character'].map(p=>({dataset:{portraitMode:p},attrs:{},setAttribute(n,v){this.attrs[n]=v;}}));
 const images=['photo','character'].map(p=>({dataset:{portraitImage:p},hidden:undefined}));
 const controls={hidden:true,addEventListener(_,handler){this.click=handler;}};
 mountPortraitToggle({querySelectorAll(q){return q==='[data-portrait-mode]'?buttons:images;},querySelector(){return controls;}},storage);
 return {buttons,images,controls,click(i){controls.click({target:{closest(){return buttons[i];}}});}};
}
test('Photo is the default, either mode toggles in place, and the choice persists',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const a=instantiate(storage);
 assert.equal(a.controls.hidden,false);
 assert.deepEqual(a.images.map(x=>x.hidden),[false,true]);
 a.click(1);
 assert.deepEqual(a.buttons.map(x=>x.attrs['aria-pressed']),['false','true']);
 assert.deepEqual(a.images.map(x=>x.hidden),[true,false]);
 const b=instantiate(storage);
 assert.deepEqual(b.images.map(x=>x.hidden),[true,false]);
 b.click(0);
 assert.deepEqual(b.buttons.map(x=>x.attrs['aria-pressed']),['true','false']);
 assert.deepEqual(b.images.map(x=>x.hidden),[false,true]);
});
test('A blocked preference store does not stop image switching',()=>{
 const a=instantiate({getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}});
 a.click(1);
 assert.deepEqual(a.images.map(x=>x.hidden),[true,false]);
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
 assert.match(html,/data-portrait-mode="photo"[^>]*aria-pressed="true"/);
 assert.match(html,/data-portrait-mode="character"[^>]*aria-pressed="false"/);
});
