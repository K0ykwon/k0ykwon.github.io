import test from 'node:test';
import assert from 'node:assert/strict';
import {localizePost} from '../blog/localization.js';
import {getBlogPost,renderBlogIndex,renderBlogArticle} from '../blog/ui.js';
import {renderMath} from '../blog/math.js';
import {routeFor} from '../portfolio/routes.js';
import {angles, vector, applyGate, interference, probZero, shots} from '../content/posts/quantum-computing-01/qubit.js';

const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-10, x+' != '+y);
test('Both complete editions are on the Study Log and have the same math and figures',()=>{
  const post=getBlogPost('quantum-computing-01');
  assert.equal(post.category,'Study Log');
  assert.equal(post.series,'Quantum Computing');
  assert.equal(post.part,1);
  assert.ok(renderBlogIndex().includes('#blog/'+post.slug));
  const texts=['ko','en'].map(lang=>{
    const article=localizePost(post,lang);
    const body=article.sections.map(s=>s.html).join('');
    assert.deepEqual(article.sections.map(s=>s.id),['intro','state','phase','gates','interference','bloch','discussion']);
    assert.equal(article.sources.length,3);
    assert.match(article.title,/^Quantum Computing - 01\./);
    if(lang==='en')assert.doesNotMatch(body,/[가-힣]/);
    assert.doesNotMatch(body,/COAST|PACT|<code|<pre|undefined/);
    assert.equal((body.match(/<table>/g)||[]).length,4);
    assert.equal((body.match(/<h3>/g)||[]).length,8);
    assert.equal((renderMath(body).match(/class="katex"/g)||[]).length,88);
    for(const key of ['bloch','interference']){
      assert.ok(body.includes('data-qubit="'+key+'"'));
      assert.equal(routeFor('#blog/'+post.slug+'/section/'+key),'blog/'+post.slug);
    }
    return [...body.matchAll(/data-math="(?:display|inline)">([\s\S]*?)<\//g)].map(m=>m[1]);
  });
  assert.deepEqual(...texts);
  const html=renderBlogArticle(post);
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size);
  for(const m of html.matchAll(/data-scroll-to="([^"]+)"/g))assert.ok(ids.includes(m[1]));
});
test('The two phasor sums agree with both the table and H P H on the Bloch sphere',()=>{
  const values=[1,.853553390593,.5,.146446609407,0];
  for(let i=0;i<361;i++){
    const phase=i*Math.PI/180;
    const p=interference(phase,0).p;
    near(p+interference(phase,1).p,1);
    near(p,probZero(applyGate(vector(Math.PI/2,phase),'H')[2]));
    if(i<=180&&i%45===0)near(p,values[i/45]);
  }
});
test('Pauli and Hadamard gates preserve normalization, round-trip and map the axes correctly',()=>{
  for(let i=0;i<=90;i++)for(const gate of ['X','Y','Z','H']){
    const v=vector(Math.PI*i/90,i*.7);
    const next=applyGate(v,gate);
    near(Math.hypot(...next),1);
    const back=applyGate(vector(...angles(next)),gate);
    back.forEach((v0,k)=>near(v0,v[k]));
  }
  assert.equal(probZero(applyGate([1,0,0],'H')[2]),1);
  assert.equal(probZero(applyGate([-1,0,0],'H')[2]),0);
  assert.equal(probZero(applyGate([0,0,1],'Y')[2]),0);
});
test('Independent shots obey the Born rule including deterministic outcomes',()=>{
  let i=0;
  near(probZero(vector(Math.PI/3,Math.PI/4)[2]),.75);
  assert.deepEqual(shots(.75,1000,()=>i++/1000),[750,250]);
  assert.deepEqual(shots(1,1000),[1000,0]);
  assert.deepEqual(shots(0,1000),[0,1000]);
});
