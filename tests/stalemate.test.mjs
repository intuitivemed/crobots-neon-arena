import test from 'node:test';
import assert from 'node:assert/strict';
import {newMatch,step,result,LIMIT,STALEMATE_TICKS,EMPTY_CRAWL} from '../public/engine.js';
const noop={name:'test',code:'int main(){while(1){0;}}'};
function setup(){const m=newMatch([noop,noop],42);for(const b of m.bots)b.fuel=0;return m;}
test('depleted quiet game ends early; remaining integrity alone determines winner',()=>{
 const m=setup();m.bots[0].health=90;m.bots[1].health=80;m.bots[1].damageDealt=1000;
 for(let i=0;i<STALEMATE_TICKS-1;i++)step(m);
 assert.equal(m.over,false);step(m);assert.equal(m.over,true);assert.equal(m.winner,0);assert.equal(result(m).reason,'stalemate');
});
test('tie is a draw despite different scores at early finish or time limit',()=>{
 for(const early of [true,false]){const m=setup();m.bots[1].damageDealt=70;
 if(!early){m.bots[0].fuel=10;m.tick=LIMIT-1;}else for(let i=0;i<STALEMATE_TICKS-1;i++)step(m);
 step(m);assert.equal(m.over,true);assert.equal(m.winner,null);assert.equal(m.reason,early?'stalemate':'time-limit');}
});
test('empty crawl respects requested direction and throttle, no fuel regeneration; zero still stops',()=>{
 const m=setup();m.bots[0].throttle=100;m.bots[1].fuel=10;
 const b=m.bots[0],x=b.x,y=b.y;
 for(let i=0;i<45;i++)step(m);
 assert.equal(b.effectiveThrottle,EMPTY_CRAWL);assert.equal(b.fuel,0);assert.ok(Math.hypot(b.x-x,b.y-y)>0.5);
 assert.ok(Math.abs(b.velocity-0.72*EMPTY_CRAWL/100)<0.001);
 b.throttle=2;step(m);assert.equal(b.effectiveThrottle,2);
 b.throttle=0;step(m);assert.equal(b.effectiveThrottle,0);assert.equal(m.emptyQuietTicks,0);
});
test('one surviving robot with fuel prevents early finish',()=>{
 const m=setup();m.bots[1].fuel=1;for(let i=0;i<STALEMATE_TICKS+1;i++)step(m);
 assert.equal(m.over,false);assert.equal(m.emptyQuietTicks,0);
});
