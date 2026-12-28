import test from 'node:test';
import assert from 'node:assert/strict';
import {PRESETS,newMatch,step,upgradeRoster} from '../public/engine.js';
const old="// PERIZOOM: clockwise patrol, one-pass game scan.\nint main() {\n  int leg = 0;\n  int d = 0;\n  int r = 0;\n  int x = 0;\n  int y = 0;\n  int wall = 0;\n  int inward = 0;\n  int sweep = 0;\n  if (loc_y() > 50) leg = 2;\n  while (1) {\n    if (leg == 0) {\n      if (loc_y() <= 9) leg = 1;\n    } else if (leg == 1) {\n      if (loc_x() >= 91) leg = 2;\n    } else if (leg == 2) {\n      if (loc_y() >= 91) leg = 3;\n    } else {\n      if (loc_x() <= 9) leg = 0;\n    }\n    drive((leg + 3) * 90, 100);\n\n    // Measure distance to the four fictional board edges.\n    x = loc_x();\n    y = loc_y();\n    wall = x;\n    inward = 0;\n    if (100 - x < wall) {\n      wall = 100 - x;\n      inward = 180;\n    }\n    if (y < wall) {\n      wall = y;\n      inward = 90;\n    }\n    if (100 - y < wall) inward = 270;\n    // One scan per loop, no second confirmation stage.\n    d = inward + sweep * 40 - 40;\n    sweep = (sweep + 1) % 3;\n    r = scan(d, 20);\n    if (r > 0) cannon(d, r);\n  }\n}";
test('old stock Perizoom upgrades while custom code is untouched',()=>{
 const entries=PRESETS.map(e=>({...e}));entries[3].code=old;
 assert.deepEqual(upgradeRoster(entries)[3],PRESETS[3]);
 entries[3].code="// PERIZOOM: clockwise patrol, 25% cruising drive for finite game fuel.\nint main() {\n  int leg = 0;\n  int d = 0;\n  int r = 0;\n  int x = 0;\n  int y = 0;\n  int wall = 0;\n  int inward = 0;\n  int sweep = 0;\n  if (loc_y() > 50) leg = 2;\n  while (1) {\n    if (leg == 0) {\n      if (loc_y() <= 9) leg = 1;\n    } else if (leg == 1) {\n      if (loc_x() >= 91) leg = 2;\n    } else if (leg == 2) {\n      if (loc_y() >= 91) leg = 3;\n    } else {\n      if (loc_x() <= 9) leg = 0;\n    }\n    drive((leg + 3) * 90, 25);\n\n    // Measure distance to the four fictional board edges.\n    x = loc_x();\n    y = loc_y();\n    wall = x;\n    inward = 0;\n    if (100 - x < wall) {\n      wall = 100 - x;\n      inward = 180;\n    }\n    if (y < wall) {\n      wall = y;\n      inward = 90;\n    }\n    if (100 - y < wall) inward = 270;\n    // One scan per loop, no second confirmation stage.\n    d = inward + sweep * 40 - 40;\n    sweep = (sweep + 1) % 3;\n    r = scan(d, 20);\n    if (r > 0) cannon(d, r);\n  }\n}";assert.deepEqual(upgradeRoster(entries)[3],PRESETS[3]);
 entries[3].code=old+'\n// user code';
 assert.equal(upgradeRoster(entries)[3].code,entries[3].code);
});
test('Perizoom uses the selected game cruising throttle',()=>{
 const idle={name:'Idle board token',code:'int main(){while(1){0;}}'};
 const m=newMatch([PRESETS[3],idle],42);
 step(m);assert.equal(m.bots[0].throttle,100);assert.equal(m.bots[0].effectiveThrottle,100);assert.equal(m.bots[0].fuel,100);
});
