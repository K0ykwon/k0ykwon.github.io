import test from 'node:test';
import assert from 'node:assert/strict';
import {gaussianHandoff} from '../content/posts/pact/demo.js';
import {outcomeWeights} from '../content/posts/coast/demo.js';
import {getBlogPost,getPostDemos,renderBlogArticle} from '../blog/ui.js';

const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-12,`${actual} != ${expected}`);
test('Quadratic phase leaves density unchanged until mixing, where X evolves to X+tP',()=>{
  const base=gaussianHandoff(0,0), focused=gaussianHandoff(-1.4,0.55), spread=gaussianHandoff(1.4,0.55);
  assert.deepEqual(focused.initialDensity,base.initialDensity);
  assert.deepEqual(spread.initialDensity,base.initialDensity);
  near(base.initialDensity.reduce((a,b)=>a+b,0)*0.075,1);
  near(gaussianHandoff(-1.4,0).phaseAwareVariance,0.64);
  near(gaussianHandoff(-1.4,0).phaseBlindVariance,0.64);
  near(focused.covariance,-0.70);
  near(spread.covariance,0.70);
  near(focused.phaseAwareVariance,0.219765625);
  near(spread.phaseAwareVariance,1.759765625);
  near(focused.phaseBlindVariance,0.7581640625);
  near(focused.phaseBlindVariance,spread.phaseBlindVariance);
  const zero = gaussianHandoff(0,0.55);
  near(zero.phaseAwareVariance,zero.phaseBlindVariance);
});
test('Duplicate paths only change the history weighting; a new board changes both',()=>{
  assert.deepEqual(outcomeWeights(2,1),{history:{wins:2,total:3},board:{wins:1,total:2}});
  assert.deepEqual(outcomeWeights(3,1),{history:{wins:3,total:4},board:{wins:1,total:2}});
  assert.deepEqual(outcomeWeights(2,4),{history:{wins:2,total:6},board:{wins:1,total:2}});
  assert.deepEqual(outcomeWeights(3,1,true),{history:{wins:4,total:5},board:{wins:2,total:3}});
});
test('Each article renders its own lab and matching table-of-contents link',()=>{
  for(const [slug,lab] of [['pact','pact-phase-lab'],['coast','coast-outcomes-lab']]){
    const post=getBlogPost(slug), demos=getPostDemos(post);
    assert.equal(demos.length,1);
    assert.equal(demos[0].type,lab);
    const html=renderBlogArticle(post);
    assert.match(html,new RegExp(`data-demo="${lab}"`));
    assert.match(html,new RegExp(`data-scroll-to="${slug}-${demos[0].id}"`));
    assert.ok(html.indexOf(`id="${slug}-${demos[0].after}"`)<html.indexOf(`data-demo="${lab}"`));
  }
});
