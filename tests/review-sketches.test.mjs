import test from 'node:test';
import assert from 'node:assert/strict';
import {sketches} from '../portfolio/review-sketches.js';
import {attentionExample,chunkBudget} from '../blog/review-models.js';

test('Every review sketch has distinct states and localized descriptions',()=>{
  for (const {choices,draw,initial} of Object.values(sketches)) {
    assert.ok(choices.includes(initial));
    const drawings=choices.map(choice=>{
      const en=draw(choice,false);
      const ko=draw(choice,true);
      assert.notEqual(en.label,ko.label);
      assert.notEqual(en.description,ko.description);
      assert.doesNotMatch(en.drawing+ko.drawing,/undefined|NaN|Infinity/);
      return en.drawing;
    });
    assert.equal(new Set(drawings).size,choices.length);
  }
});

test('Attention shows the review’s actual softmax weights for each query',()=>{
  const {weights}=attentionExample();
  for (const q of sketches.attention.choices) {
    const percentages=weights[q-1].map(w=>Math.round(w*100)+'%');
    assert.deepEqual(sketches.attention.draw(q,false).drawing.match(/\d+%/g),percentages);
  }
});

test('CALM groups the same 12 tokens into fewer latent steps',()=>{
  for (const k of sketches.calm.choices) {
    const {steps}=chunkBudget(12,k,0);
    const {description,drawing}=sketches.calm.draw(k,false);
    assert.equal(description,`12 tokens → ${steps} steps`);
    assert.equal(drawing.match(/>z/g).length,steps);
  }
});

test('Editing column 507 changes the output by minus activation times u',()=>{
  for (const [a,delta] of [[-1,'+u'],[0,'0'],[1,'−u']]) {
    const {drawing,description}=sketches.wsp.draw(a,false);
    assert.ok(description.includes('507'));
    assert.ok(drawing.includes('Δy = '+delta));
    assert.equal(drawing.includes('scale('),a!==0);
  }
});
