import test from 'node:test';
import assert from 'node:assert/strict';
import {PRESETS,newMatch,step,upgradeRoster} from '../public/engine.js';
const old="// SHARK: pursuit robot in the fictional arena.\nint main() {\n  int d = 0;\n  int r = 0;\n  while (1) {\n    r = scan(d, 18);\n    if (r > 0) {\n      drive(d, 60);\n      cannon(d, r);\n    } else {\n      drive(d, 20);\n      d = (d + 18) % 360;\n    }\n  }\n}";
test('old stock Shark upgrades, customized source stays intact',()=>{
 const entries=PRESETS.map(e=>({...e}));entries[0].code=old;
 assert.deepEqual(upgradeRoster(entries)[0],PRESETS[0]);
 entries[0].code=old+'\n// my customization';
 assert.equal(upgradeRoster(entries)[0].code,entries[0].code);
});
test('Shark requests more game drive for more distant board echoes',()=>{
 const idle={name:'Idle board token',code:'int main(){while(1){0;}}'};
 for(const [distance,expected] of [[20,34],[40,58],[80,100]]){
  const m=newMatch([PRESETS[0],idle],42);
  Object.assign(m.bots[0],{x:5,y:50});Object.assign(m.bots[1],{x:5+distance,y:50});
  for(let t=0;t<12&&m.bots[0].throttle<=10;t++)step(m);
  assert.equal(m.bots[0].throttle,expected);assert.ok(m.bots[0].scans>=2);
 }
});
