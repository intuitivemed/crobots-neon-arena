import test from 'node:test';
import assert from 'node:assert/strict';
import {newMatch,step,FUEL_CAPACITY,FUEL_RECHARGE,result,compile,SPEC_VERSION} from '../public/engine.js';
const noop={name:'test',code:'int main(){while(1){0;}}'};
function setup(throttle,fuel=100){const m=newMatch([noop,noop],42);m.bots[0].throttle=throttle;m.bots[0].fuel=fuel;return m;}
test('game fuel costs once per tick, caps at 100, and limits effective movement without negative energy',()=>{
 assert.equal(FUEL_CAPACITY,100);assert.equal(FUEL_RECHARGE,0.5);
 let m=setup(100);step(m);assert.equal(m.bots[0].fuel,99.5);assert.equal(m.bots[0].effectiveThrottle,100);
 for(let i=1;i<200;i++)step(m);assert.equal(m.bots[0].fuel,0);step(m);
 assert.ok(Math.abs(m.bots[0].effectiveThrottle-50)<1e-8);assert.ok(m.bots[0].fuel<1e-8);
 for(let i=0;i<50;i++)step(m);assert.ok(m.bots[0].fuel>=0);assert.equal(result(m).bots[0].fuel,0);
 m.bots[0].throttle=50;step(m);assert.equal(m.bots[0].fuel,0);assert.equal(m.bots[0].effectiveThrottle,50);
 m.bots[0].throttle=25;step(m);assert.equal(m.bots[0].fuel,.25);assert.equal(m.bots[0].effectiveThrottle,25);
 m.bots[0].throttle=0;step(m);assert.ok(Math.abs(m.bots[0].fuel-.75)<1e-8);
 m=setup(0,99.9);step(m);assert.equal(m.bots[0].fuel,100);
 m=setup(50,50);step(m);assert.equal(m.bots[0].fuel,50);
 m=setup(25,50);step(m);assert.equal(m.bots[0].fuel,50.25);
 m=setup(75,50);step(m);assert.equal(m.bots[0].fuel,49.75);
});
test('fuel function is an integer observation of previous world tick; drive call count does not drain extra',()=>{
 const p={name:'fuel observer',code:'int main(){int q=0;while(1){q=fuel();drive(0,100);}}'};
 assert.ok(compile(p.code).length);let m=newMatch([p,noop],42);m.bots[0].fuel=50.75;
 step(m);assert.equal(m.bots[0].vm.vars.q,50);assert.equal(m.bots[0].fuel,50.25);
 step(m);assert.equal(m.bots[0].fuel,49.75);
 assert.equal(SPEC_VERSION,'neon-1.2');
});
