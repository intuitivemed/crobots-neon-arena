import test from 'node:test';
import assert from 'node:assert/strict';
import {newMatch,step,result,LIMIT} from '../public/engine.js';
const noop={name:'test',code:'int main(){while(1){0;}}'};
test('time limit uses remaining integrity regardless of game score',()=>{
 const m=newMatch([noop,noop],42);m.bots[0].health=90;m.bots[1].health=80;m.bots[1].damageDealt=1000;m.tick=LIMIT-1;
 step(m);assert.equal(m.over,true);assert.equal(m.winner,0);assert.equal(result(m).reason,'time-limit');
});
test('equal integrity draws despite different score at limit',()=>{
 const m=newMatch([noop,noop],42);m.bots[1].damageDealt=70;m.tick=LIMIT-1;step(m);assert.equal(m.over,true);assert.equal(m.winner,null);assert.equal(m.reason,'time-limit');
});
test('no fuel-exhaustion finish in unlimited movement',()=>{
 const m=newMatch([noop,noop],42);for(const b of m.bots)b.fuel=0;m.bots[0].throttle=50;for(let i=0;i<150;i++)step(m);
 assert.equal(m.over,false);assert.equal(m.bots[0].effectiveThrottle,50);assert.equal(m.bots[0].fuel,100);
});
test('last surviving game piece still wins immediately',()=>{
 const m=newMatch([noop,noop],42);m.bots[1].alive=false;m.bots[1].health=0;step(m);assert.equal(m.over,true);assert.equal(m.winner,0);assert.equal(m.reason,'last-robot');
});
