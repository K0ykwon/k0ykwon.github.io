import test from 'node:test';
import assert from 'node:assert/strict';
import {POSTS} from '../content/posts/index.js';
import {renderBlogArticle,renderBlogIndex} from '../blog/ui.js';
import {localizePost} from '../blog/localization.js';
import {renderMath} from '../blog/math.js';
import {routeFor} from '../portfolio/routes.js';
import {runCircuit,pZero} from '../content/posts/quantum-computing-02/lab.js';
import {groverSteps,rotate} from '../content/posts/quantum-computing-03/lab.js';
import {distribution,ring,cut} from '../content/posts/quantum-computing-04/lab.js';
import {decode,inspect,checks} from '../content/posts/quantum-computing-05/lab.js';
import {evolve,moments,wave} from '../content/posts/quantum-computing-06/lab.js';

const near=(x,y,tol=1e-10)=>assert.ok(Math.abs(x-y)<tol,x+' ≠ '+y);
const series=POSTS.filter(p=>p.series==='Quantum Computing');

test('All six posts have complete parallel editions, two diagrams and ordered neighbors',()=>{
  assert.deepEqual(series.map(p=>p.part),[1,2,3,4,5,6]);
  const archive=renderBlogIndex();
  for(const p of series){
    assert.equal(p.kind,'studylog');
    assert.ok(archive.includes('#blog/'+p.slug));
    const rendered=renderBlogArticle(p);
    assert.equal((rendered.match(/aria-current="page"/g)||[]).length,1);
    for(const item of series)assert.ok(rendered.includes('href="#blog/'+item.slug+'"'));
    for(const [rel,n] of [['prev',p.part-1],['next',p.part+1]]){
      const target=series[n-1];
      assert.equal(rendered.includes('rel="'+rel+'"'),!!target);
      if(target)assert.ok(rendered.includes('href="#blog/'+target.slug+'" rel="'+rel+'"'));
    }
    const ids=[...rendered.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(ids.length,new Set(ids).size);
    for(const m of rendered.matchAll(/data-scroll-to="([^"]+)"/g))assert.ok(ids.includes(m[1]));
    const editions=['ko','en'].map(lang=>{
      const article=localizePost(p,lang);
      assert.equal(article.sections.length,[7,7,7,8,8,9][p.part-1]);
      assert.equal(article.sources.length,p.part===5?4:3);
      assert.equal(/[가-힣]/.test(article.title),lang==='ko');
      const body=article.sections.map(s=>s.html).join('');
      assert.doesNotMatch(body,/COAST|PACT|<pre|<code|undefined|\$\$/);
      if(lang==='en')assert.doesNotMatch(body,/[가-힣]/);
      const math=[...body.matchAll(/data-math="(?:inline|display)">([^<]*)</g)].map(m=>m[1]);
      assert.equal((renderMath(body).match(/class="katex"/g)||[]).length,math.length);
      const figures=[...body.matchAll(/data-qubit="([^"]+)"/g)].map(m=>m[1]);
      assert.equal(figures.length,2);
      for(const k of figures)assert.equal(routeFor('#blog/'+p.slug+'/section/'+k),'blog/'+p.slug);
      assert.equal((body.match(/<table>/g)||[]).length,p.part===3?3:4);
      return {math,figures,sections:article.sections.map(s=>s.id),sources:article.sources.map(r=>r.url)};
    });
    assert.deepEqual(...editions);
  }
});
test('Gate order changes the joint state. Cleanup recovers the full fringe',()=>{
  const bell=runCircuit(['H1','CX']);
  near(bell[0],Math.SQRT1_2);near(bell[3],Math.SQRT1_2);
  near(runCircuit(['CX','H1'])[3],0);
  for(const gate of ['H1','H2','X1','X2','Z1','Z2','CX']){
    runCircuit(['H1','CX',gate,gate]).forEach((v,i)=>near(v,bell[i]));
  }
  for(let i=0;i<360;i++){
    const phi=i*Math.PI/180;
    near(pZero(Math.PI/2,phi,false),.5);
    near(pZero(Math.PI/2,phi,true),Math.cos(phi/2)**2);
  }
});
test('Amplitude reflection and the plane rotation agree for every illustrated search size',()=>{
  for(const n of [4,8,16])for(let m=1;m<n;m++)for(let k=1;k<=12;k++){
    const {values}=groverSteps(n,m,k);
    near(values.reduce((s,v)=>s+v*v,0),1);
    near(values.slice(-m).reduce((s,v)=>s+v*v,0),rotate(n,m,k).success);
  }
  near(rotate(4,1,1).success,1);
  [.125,.78125,.9453125,.330078125,.01220703125].forEach((v,k)=>near(rotate(8,1,k).success,v));
});
test('QAOA uses the article sign convention and the full normalized distribution',()=>{
  const {PI,sin,cos}=Math;
  assert.equal(cut('0011',ring(4)),2);assert.equal(cut('0101',ring(4)),4);
  const p=distribution(4,ring(4),PI/4,PI/8).p;
  [.03125,0,.4375,0,.53125].forEach((v,i)=>near(v,p[i]));
  for(let i=0;i<18;i++)for(let j=0;j<12;j++){
    const g=i*PI/18,b=j*PI/24;
    const edge=distribution(2,ring(2),g,b),square=distribution(4,ring(4),g,b);
    near(edge.mean,.5*(1+sin(4*b)*sin(g)));
    near(square.mean,2*(1+sin(4*b)*sin(g)*cos(g)));
    near(square.p.reduce((a,x)=>a+x,0),1);
  }
});
test('The decoder corrects zero and one flips and miscorrects two and three',()=>{
  for(const mask of [0,1,2,4]){
    assert.equal(decode(mask).residual,0);
    assert.equal(decode(mask^7).residual,7);
    assert.equal(decode(mask).fix,decode(mask^7).fix);
  }
  assert.deepEqual([decode(2).s1,decode(2).s2],[-1,-1]);
});
test('Rotated checks commute, detect single faults and admit the two logical strings',()=>{
  for(const d of [3,5,7,9]){
    const faces=checks(d);
    assert.equal(faces.length,d*d-1);
    for(const a of faces)for(const b of faces)if(a.type!==b.type){
      assert.equal(a.support.filter(x=>b.support.includes(x)).length%2,0);
    }
    for(const pauli of ['X','Z']){
      for(let i=0;i<d*d;i++)assert.ok(inspect(d,pauli,[i]).count>0);
      for(let q=0;q<d;q++){
        const chain=Array.from({length:d},(_,i)=>pauli==='X'?i*d+q:q*d+i);
        const result=inspect(d,pauli,chain);
        assert.equal(result.count,0);assert.equal(result.logical,true);
      }
      assert.equal(inspect(d,pauli,faces.find(f=>f.type===pauli).support).logical,false);
    }
  }
});
test('Gaussian phase leaves density intact and exact propagation gives the three tabulated costs',()=>{
  for(let i=-50;i<=50;i++){
    near(wave(i/10,.2,.7,0,0)[2],wave(i/10,.2,.7,3,1)[2]);
    near(evolve(i/10,1.7,.5,0)[2],evolve(i/10,1.7,.5,1)[2]);
    near(evolve(i/10,1.7,.5,2)[2],evolve(i/10,1.7,.5,3)[2]);
  }
  for(const [g,b,cost] of [[.5,2,1],[1,1,.25],[2,.5,.0625],[0,0,2.25],[1.85,1.65,null]]){
    const m=moments(g,b);
    if(cost!==null)near(m.cost,cost);
    let area=0,mean=0,variance=0;
    for(let i=-2200;i<=2600;i++){
      const x=i/100,[re,im,p]=evolve(x,g,b,4);
      near(re*re+im*im,p);
      area+=p/100;mean+=x*p/100;variance+=(x-m.mean)**2*p/100;
    }
    near(area,1);near(mean,m.mean);near(variance,m.variance);
  }
});
