import test from 'node:test';
import assert from 'node:assert/strict';
import {newMatch,step,FUEL_CAPACITY,result,compile,SPEC_VERSION,RELOAD} from '../public/engine.js';
const noop={name:'test',code:'int main(){while(1){0;}}'};
test('unlimited game movement retains requested throttle and full legacy reserve',()=>{
 assert.equal(FUEL_CAPACITY,100);assert.equal(RELOAD,15);
 const m=newMatch([noop,noop],42);const b=m.bots[0];b.throttle=100;
 for(let i=0;i<500;i++){step(m);assert.equal(b.effectiveThrottle,100);assert.equal(b.fuel,100);}
 for(const throttle of [50,25,75,0,100]){b.throttle=throttle;step(m);assert.equal(b.effectiveThrottle,throttle);assert.equal(b.fuel,100);}
 assert.equal(result(m).bots[0].fuel,100);
});
test('legacy fuel observation always reports full reserve',()=>{
 const p={name:'fuel observer',code:'int main(){int q=0;while(1){q=fuel();drive(0,100);}}'};
 assert.ok(compile(p.code).length);const m=newMatch([p,noop],42);m.bots[0].fuel=0;
 step(m);assert.equal(m.bots[0].vm.vars.q,100);assert.equal(m.bots[0].fuel,100);
 for(let i=0;i<120;i++)step(m);
 assert.equal(m.bots[0].effectiveThrottle,100);assert.equal(SPEC_VERSION,'neon-1.4');
});
test('all seven default game programs request full drive after initialization',async()=>{
 const {PRESETS}=await import('../public/engine.js');
 for(const p of PRESETS){
  const m=newMatch([p,noop],42);
  for(let i=0;i<8&&!m.over;i++)step(m);
  assert.equal(m.bots[0].throttle,100,p.name);
  for(let i=0;i<100&&!m.over;i++){step(m);if(m.bots[0].alive)assert.equal(m.bots[0].effectiveThrottle,100,p.name);}
 }
});
