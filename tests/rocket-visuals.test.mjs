import test from 'node:test';
import assert from 'node:assert/strict';
import {plumeStyle} from '../public/rocket-visuals.js';
test('decorative exhaust grows with virtual drive command, is absent at zero, and clamps invalid values',()=>{
 const off=plumeStyle(0),low=plumeStyle(20),high=plumeStyle(100);
 assert.equal(off.visible,false);assert.equal(low.visible,true);assert.equal(high.visible,true);
 assert.ok(high.length>low.length && high.width>low.width && high.opacity>low.opacity);
 // Preserve drive scaling while reducing each visual dimension to 40% of the prior size.
 assert.ok(Math.abs(high.length-2.8)<1e-9);assert.ok(Math.abs(high.width-.288)<1e-9);
 assert.ok(Math.abs(low.length-(1.2+5.8*.2)*.4)<1e-9);assert.ok(Math.abs(low.width-(.28+.44*.2)*.4)<1e-9);
 assert.deepEqual(plumeStyle(-5),off);assert.deepEqual(plumeStyle(150),high);
});
