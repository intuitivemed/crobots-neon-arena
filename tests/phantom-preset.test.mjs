import test from 'node:test';
import assert from 'node:assert/strict';
import {PRESETS,upgradeRoster,compile} from '../public/engine.js';
const old="// PHANTOM: virtual arena keep-away and closest observed game token.\nint main() {\n  int d = 0;\n  int r = 0;\n  int best = 0;\n  int bestd = 0;\n  int move = 0;\n  int x = 0;\n  int y = 0;\n  int i = 0;\n  int candidate = 0;\n  int gap = 0;\n  int score = 999;\n  while (1) {\n    // Examine six sectors of the fictional board, choosing the closest echo.\n    best = 0;\n    d = 0;\n    while (d < 360) {\n      r = scan(d, 30);\n      if (r > 0 && (best == 0 || r < best)) {\n        best = r;\n        bestd = d;\n      }\n      d = d + 60;\n    }\n    if (best > 0) {\n      // This is a toy keep-away game: seek an open direction on the board.\n      move = (bestd + 180) % 360;\n      cannon(bestd, best);\n    }\n    x = loc_x();\n    y = loc_y();\n    score = 999;\n    // Pick among the eight game-board directions, avoiding edge-facing moves.\n    i = 0;\n    while (i < 360) {\n      if (!((x < 24 && i > 90 && i < 270) ||\n            (x > 76 && (i < 90 || i > 270)) ||\n            (y < 24 && i > 180) ||\n            (y > 76 && i > 0 && i < 180))) {\n        gap = abs(i - move);\n        if (gap > 180) gap = 360 - gap;\n        if (gap < score) {\n          score = gap;\n          candidate = i;\n        }\n      }\n      i = i + 45;\n    }\n    drive(candidate, 100);\n  }\n}";
test('previous unmodified Phantom preset upgrades but custom user code is preserved',()=>{
 const r=PRESETS.map(e=>({...e}));r[2].code=old;
 assert.deepEqual(upgradeRoster(r)[2],PRESETS[2]);
 r[2].code=old+'\n// my customization';
 assert.equal(upgradeRoster(r)[2].code,r[2].code);
 assert.ok(compile(PRESETS[2].code).length>0);
});
