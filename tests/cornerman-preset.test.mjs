import test from 'node:test';
import assert from 'node:assert/strict';
import {PRESETS,COLORS,newMatch,step,compile,upgradeRoster} from '../public/engine.js';
test('seven distinct stock game presets, with Cornerman appended',()=>{
 assert.equal(PRESETS.length,7);assert.equal(COLORS.length,7);assert.equal(PRESETS[3].name,'PERIZOOM');assert.equal(PRESETS[6].name,'Cornerman');
 assert.ok(compile(PRESETS[6].code).length);const custom={name:'My game piece',code:'int main(){while(1){0;}}'};
 assert.deepEqual(upgradeRoster([...PRESETS.slice(0,3),custom,...PRESETS.slice(4,6)])[3],custom);
});
test('Cornerman approaches a corner and follows a full-speed local game loop',()=>{
 const idle={name:'Inactive game piece',code:'int main(){while(1){0;}}'};
 const m=newMatch([PRESETS[6],idle],42);Object.assign(m.bots[0],{x:12,y:12});Object.assign(m.bots[1],{x:97,y:97});
 for(let i=0;i<45;i++)step(m);
 const b=m.bots[0];assert.equal(b.vm.vars.arrived,1);assert.equal(b.throttle,100);
 assert.ok(b.x>=3&&b.x<=22&&b.y>=3&&b.y<=22);
});
