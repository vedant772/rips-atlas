import test from "node:test";
import assert from "node:assert/strict";
import {compute,betti} from "../src/persistence.mjs";
import {example} from "../src/examples.mjs";
test("square has one loop from side to diagonal",()=>{
  const p=compute(example("Square"));
  assert.deepEqual(betti(p,0),[4,0]);
  assert.deepEqual(betti(p,2),[1,1]);
  assert.deepEqual(betti(p,Math.sqrt(8)),[1,0]);
  const h=p.find(i=>i.dim===1&&i.death>i.birth);
  assert.equal(h.birth,2);assert.equal(h.death,Math.sqrt(8));assert.equal(h.cycle.length,4);
});
test("triangle has no positive length loop",()=>{
  const p=compute([[0,0],[1,0],[0,1]]);
  assert.equal(p.filter(i=>i.dim===1&&i.death>i.birth).length,0);
  assert.deepEqual(betti(p,2),[1,0]);
});
test("duplicate points and empty input",()=>{
  assert.deepEqual(betti(compute([]),0),[0,0]);
  assert.deepEqual(betti(compute([[0,0],[0,0]]),0),[1,0]);
  assert.throws(()=>compute([[NaN,0]]));
});
test("all examples connect and lose loops at full diameter",()=>{
  for(const name of ["Ring","Two rings","Cluster","Square"]){
    const pts=example(name),p=compute(pts);
    const max=Math.max(...p.map(i=>i.birth),...p.filter(i=>Number.isFinite(i.death)).map(i=>i.death));
    assert.deepEqual(betti(p,max),[1,0]);
  }
});
