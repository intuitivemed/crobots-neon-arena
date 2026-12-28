import test from 'node:test';
import assert from 'node:assert/strict';
import {damageLevel,drawDamageSmoke,drawDamageWear,drawHitSparks,drawArcadeBurst} from '../public/damage-visuals.js';
function canvas(){
 const calls=[];let depth=0;
 const ctx=new Proxy({},{
  get(_,k){if(k==='save')return()=>{depth++};if(k==='restore')return()=>{depth--;assert.ok(depth>=0)};if(k==='createRadialGradient')return(...args)=>{assert.ok(args.every(Number.isFinite));calls.push(['gradient',...args]);return {addColorStop(n,color){assert.ok(n>=0&&n<=1);calls.push(["stop",n,color])}}};return (...args)=>{calls.push([k,...args]);assert.ok(args.filter(a=>typeof a==='number').every(Number.isFinite))}},
  set(_,k,v){if(k==='globalAlpha')assert.ok(v>=0&&v<=1); if(k==='lineWidth')assert.ok(v>0);calls.push([k,typeof v==='object'?'gradient':v]);return true}
 });
 return {ctx,calls,balanced:()=>assert.equal(depth,0)};
}
test('cosmetic damage visibly progresses with integrity; healthy, small and distant bots skip expensive effects',()=>{
 assert.deepEqual([100,99,75,50,25,1].map(damageLevel),[0,1,1,2,3,3]);
 const a=canvas(),b=canvas(),c=canvas();drawDamageWear(a.ctx,20,100,0,0);assert.equal(a.calls.length,0);
 drawDamageWear(b.ctx,20,75,1,45);drawDamageWear(c.ctx,20,20,1,45);assert.ok(c.calls.length>b.calls.length);b.balanced();c.balanced();
 drawDamageSmoke(a.ctx,0,0,5,10,0,1,1);drawDamageSmoke(a.ctx,0,0,20,10,0,1,1,false);assert.equal(a.calls.length,0);
 drawDamageSmoke(a.ctx,0,0,20,10,0,1,1);assert.ok(a.calls.length>0);a.balanced();
});
test('arcade bursts and sparks are deterministic and fade; large lineups skip detailed particles',()=>{
 const a=canvas(),b=canvas(),c=canvas();
 drawArcadeBurst(a.ctx,20,20,2,8,42,true);drawArcadeBurst(b.ctx,20,20,2,8,42,true);drawArcadeBurst(c.ctx,20,20,2,8,42,false);
 assert.deepEqual(a.calls,b.calls);assert.ok(a.calls.length>c.calls.length);assert.ok(a.calls.some(e=>e[0]==='gradient'));assert.ok(!c.calls.some(e=>e[0]==='gradient'));a.balanced();b.balanced();c.balanced();
 const d=canvas();drawArcadeBurst(d.ctx,20,20,7,8,42,true);drawHitSparks(d.ctx,20,20,20,0,42);assert.equal(d.calls.length,0);drawHitSparks(d.ctx,20,20,20,3,42);assert.ok(d.calls.length>0);d.balanced();
});
