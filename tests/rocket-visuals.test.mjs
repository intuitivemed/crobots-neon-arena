import test from 'node:test';
import assert from 'node:assert/strict';
import {plumeStyle} from '../public/rocket-visuals.js';
test('decorative exhaust grows with virtual drive command, is absent at zero, and clamps invalid values',()=>{
 const off=plumeStyle(0),low=plumeStyle(20),high=plumeStyle(100);
 assert.equal(off.visible,false);assert.equal(low.visible,true);assert.equal(high.visible,true);
 assert.ok(high.length>low.length && high.width>low.width && high.opacity>low.opacity);
 assert.deepEqual(plumeStyle(-5),off);assert.deepEqual(plumeStyle(150),high);
});
