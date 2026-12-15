import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, sampleRidge, wrap, normalizeSeed } from '../src/world.js';
test('same seed produces identical worlds', () => assert.deepEqual(createWorld('still water'), createWorld('still water')));
test('distinct seeds create different terrain', () => assert.notDeepEqual(createWorld('one'), createWorld('two')));
test('seed normalizes blank and oversized input', () => {assert.equal(normalizeSeed('  '), 'noema'); assert.equal(normalizeSeed('a'.repeat(200)).length, 80);});
test('generated coordinates and opacity stay within bounds', () => {const w=createWorld('night'); assert.equal(w.stars.length,110); assert.ok(w.stars.every(s=>s.x>=0&&s.x<1&&s.y>=0&&s.y<.64&&s.alpha>0&&s.alpha<=1)); assert.equal(w.ridges.length,5);});
test('ridge sampling is deterministic, finite and bounded', () => {const r=createWorld('ridges').ridges[0]; const a=sampleRidge(r,.2,15); assert.equal(a,sampleRidge(r,.2,15)); assert.ok(a>=0&&a<=1); assert.ok(Number.isFinite(sampleRidge(r,.9,1e9)));});
test('wrap handles negative and positive phase',()=>{assert.equal(wrap(-.25,1),.75); assert.equal(wrap(1.25,1),.25);});

test('engraving marks are deterministic and bounded across seeds', async () => {
  const { createEngraving } = await import('../src/world.js');
  const a=createEngraving('still water');
  assert.deepEqual(a,createEngraving('still water'));
  assert.notDeepEqual(a,createEngraving('salt flats'));
  assert.equal(a.length, 1600);
  assert.ok(a.every(m=>m.x>=0&&m.x<1&&m.y>=0&&m.y<1&&m.length>0&&m.length<=.022&&m.opacity>0&&m.opacity<=1));
});
