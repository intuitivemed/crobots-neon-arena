import test from 'node:test';
import assert from 'node:assert/strict';
import {PRESETS,upgradeRoster,compile} from '../public/engine.js';
const previousV2="// PHANTOM V2 \u2014 fictional Neon League board-game program only.\n// Remember the last visible game sector; keep the board movement loop short.\nint main() {\n int d=0; int r=0; int best=0; int b=0; int a=0; int q=0;\n int locked=0; int cycles=0; int x=0; int y=0; int m=90;\n while(1){\n  cycles=cycles+1;\n  if(locked==0 || cycles>=4){\n   best=0; d=0; cycles=0;\n   while(d<360){\n    r=scan(d,30);\n    if(r>0 && (best==0 || r<best)){best=r;b=d;}\n    d=d+60;\n   }\n   locked=best>0;\n  }\n  if(locked){\n   r=scan(b,12);\n   if(r==0){\n    a=b-24;\n    r=scan(a,12);\n    if(r==0){a=b+24;r=scan(a,12);}\n    if(r>0)b=(a+360)%360;\n   }\n   if(r>0){\n    // Only the fictional game action; no external systems or physical data.\n    q=scan(b,6);\n    if(q==0){\n     a=b-9;q=scan(a,6);\n     if(q==0){a=b+9;q=scan(a,6);}\n     if(q>0)b=(a+360)%360;\n    }\n    if(q>0)cannon(b,q);\n    m=(b+180+-15)%360;\n   }else{locked=0;}\n  }\n  x=loc_x(); y=loc_y();\n  if(x<16){if(m>90 && m<270)m=(m<180)*90+(m>=180)*270;}\n  if(x>100-16){if(m<90 || m>270)m=(m<90)*90+(m>270)*270;}\n  if(y<16){if(m>180)m=(m<270)*180;}\n  if(y>100-16){if(m>0 && m<180)m=(m>=90)*180;}\n  if(x<16 && (m==90 || m==270))m=(m==90)*45+(m==270)*315;\n  if(x>100-16 && (m==90 || m==270))m=(m==90)*135+(m==270)*225;\n  drive(m,100);\n }\n}";
const old="// PHANTOM: virtual arena keep-away and closest observed game token.\nint main() {\n  int d = 0;\n  int r = 0;\n  int best = 0;\n  int bestd = 0;\n  int move = 0;\n  int x = 0;\n  int y = 0;\n  int i = 0;\n  int candidate = 0;\n  int gap = 0;\n  int score = 999;\n  while (1) {\n    // Examine six sectors of the fictional board, choosing the closest echo.\n    best = 0;\n    d = 0;\n    while (d < 360) {\n      r = scan(d, 30);\n      if (r > 0 && (best == 0 || r < best)) {\n        best = r;\n        bestd = d;\n      }\n      d = d + 60;\n    }\n    if (best > 0) {\n      // This is a toy keep-away game: seek an open direction on the board.\n      move = (bestd + 180) % 360;\n      cannon(bestd, best);\n    }\n    x = loc_x();\n    y = loc_y();\n    score = 999;\n    // Pick among the eight game-board directions, avoiding edge-facing moves.\n    i = 0;\n    while (i < 360) {\n      if (!((x < 24 && i > 90 && i < 270) ||\n            (x > 76 && (i < 90 || i > 270)) ||\n            (y < 24 && i > 180) ||\n            (y > 76 && i > 0 && i < 180))) {\n        gap = abs(i - move);\n        if (gap > 180) gap = 360 - gap;\n        if (gap < score) {\n          score = gap;\n          candidate = i;\n        }\n      }\n      i = i + 45;\n    }\n    drive(candidate, 100);\n  }\n}";
test('previous unmodified Phantom preset upgrades but custom user code is preserved',()=>{
 const r=PRESETS.map(e=>({...e}));r[2].code=old;
 assert.deepEqual(upgradeRoster(r)[2],PRESETS[2]);
 r[2].code=previousV2;assert.deepEqual(upgradeRoster(r)[2],PRESETS[2]);
 r[2].code=old+'\n// my customization';
 assert.equal(upgradeRoster(r)[2].code,r[2].code);
 assert.ok(compile(PRESETS[2].code).length>0);
});

test('Phantom conserves its finite game fuel when virtual board echoes are far away',async()=>{
 const {newMatch,step}=await import('../public/engine.js');
 const idle={name:'Idle board token',code:'int main(){while(1){0;}}'};
 for(const [distance,expected] of [[30,100],[60,50],[90,33]]){
  const m=newMatch([PRESETS[2],idle],42);Object.assign(m.bots[0],{x:5,y:50});Object.assign(m.bots[1],{x:5+distance,y:50});
  for(let t=0;t<20&&!m.bots[0].throttle;t++)step(m);
  assert.equal(m.bots[0].throttle,expected);
 }
 const m=newMatch([PRESETS[2],idle],42);Object.assign(m.bots[0],{x:3,y:3});Object.assign(m.bots[1],{x:97,y:97});
 for(let t=0;t<20;t++)step(m);
 assert.equal(m.bots[0].throttle,0);assert.equal(m.bots[0].fuel,100);
});
