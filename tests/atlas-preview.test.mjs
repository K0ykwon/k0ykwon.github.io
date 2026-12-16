import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {branchOf} from '../portfolio/atlas-preview.js';

const graph=JSON.parse(readFileSync(new URL('../apps/p2imap/catalog.json',import.meta.url)));

test('Atlas preview uses real model dates and only catalogued extension links',()=>{
  const {nodes,edges}=branchOf(graph);
  assert.equal(nodes.length,7);
  assert.equal(edges.length,nodes.length-1);
  assert.equal(nodes[0].id,'model:transformer');
  for(const node of nodes) {
    const source=graph.nodes.find(n=>n.id===node.id);
    assert.equal(node.year,source.reference_year);
    assert.equal(node.full,source.label);
    for(const point of [node.narrow,node.wide]) assert.ok(point.every(k=>k>0 && k<100));
  }
  for(const {parent,child} of edges) {
    assert.ok(graph.edges.some(e=>e.relation==='extends' && e.target===parent.id && e.source===child.id));
    assert.ok(child.year>parent.year);
  }
  assert.throws(()=>branchOf({...graph,edges:graph.edges.filter(e=>e.source!=='model:swin')}),
    /Incomplete Atlas branch/);
});
