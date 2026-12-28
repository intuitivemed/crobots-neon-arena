// Stock fictional game programs and exact legacy preset migrations. No DOM or rendering dependencies.
const PREVIOUS_THROTTLE_PRESETS=[
{ name:"SHARK", code:"// SHARK — fictional Neon League game piece, narrow board scans and finite drive fuel.\nint main() {\n int d=0; int r=0; int a=0; int power=10;\n while(1) {\n  r=scan(d,18);\n  if(r>0){\n   // Refine the virtual game echo within its board sector.\n   a=d-12; r=scan(a,6);\n   if(r==0){a=d;r=scan(a,6);}\n   if(r==0){a=d+12;r=scan(a,6);}\n   if(r>0){\n    int q=0; int b=a-3;\n    q=scan(b,3);if(q==0){b=a+3;q=scan(b,3);}if(q>0){a=b;r=q;}\n    d=(a+360)%360;\n    // A distant game echo requests faster drive; nearby echoes conserve fuel.\n    power=10+r*12/10;\n    if(power>100)power=100;\n    drive(d,power);\n    if(!forecast_pulse()) cannon(d,r);\n   }else{drive(d,10);d=(d+36)%360;}\n  }else{\n   drive(d,10);\n   d=(d+36)%360;\n  }\n }\n}"},
{ name:"SharpShooter", code:`// SharpShooter: narrow scans plus a virtual board prediction.
int main() {
  int d = 0;
  int r = 0;
  int a = 0;
  while (1) {
    d = (d + 24) % 360;
    r = scan(d, 24);
    if (r > 0) {
      // Confirm the game echo with a narrower sector.
      r = 0;
      a = d - 24;
      while (a <= d + 24 && r == 0) {
        r = scan(a, 6);
        if (r > 0) {
          // Predict a future cell using successive game echoes.
          if (!forecast_pulse()) cannon(a, r);
        } else {
          a = a + 12;
        }
      }
    }
    drive(d, 100);
  }
}`},
{ name:"PHANTOM", code:"// PHANTOM \u2014 fictional Neon League board-game program with finite drive fuel.\n// Remember the last visible game sector; keep the board movement loop short.\nint main() {\n int d=0; int r=0; int best=0; int b=0; int a=0; int q=0;\n int locked=0; int cycles=0; int x=0; int y=0; int m=90; int power=0;\n while(1){\n  power=0;\n  cycles=cycles+1;\n  if(locked==0 || cycles>=4){\n   best=0; d=0; cycles=0;\n   while(d<360){\n    r=scan(d,30);\n    if(r>0 && (best==0 || r<best)){best=r;b=d;}\n    d=d+60;\n   }\n   locked=best>0;\n  }\n  if(locked){\n   r=scan(b,12);\n   if(r==0){\n    a=b-24;\n    r=scan(a,12);\n    if(r==0){a=b+24;r=scan(a,12);}\n    if(r>0)b=(a+360)%360;\n   }\n   if(r>0){\n    // Only the fictional game action; no external systems or physical data.\n    q=scan(b,6);\n    if(q==0){\n     a=b-9;q=scan(a,6);\n     if(q==0){a=b+9;q=scan(a,6);}\n     if(q>0)b=(a+360)%360;\n    }\n    if(q>0)cannon(b,q);\n    m=(b+180+-15)%360;\n    // Virtual game fuel: full drive at 30 board units or closer, slower farther away.\n    power=3000/r;\n    if(power>100)power=100;\n   }else{locked=0;}\n  }\n  x=loc_x(); y=loc_y();\n  if(x<16){if(m>90 && m<270)m=(m<180)*90+(m>=180)*270;}\n  if(x>100-16){if(m<90 || m>270)m=(m<90)*90+(m>270)*270;}\n  if(y<16){if(m>180)m=(m<270)*180;}\n  if(y>100-16){if(m>0 && m<180)m=(m>=90)*180;}\n  if(x<16 && (m==90 || m==270))m=(m==90)*45+(m==270)*315;\n  if(x>100-16 && (m==90 || m==270))m=(m==90)*135+(m==270)*225;\n  drive(m,power);\n }\n}"},
{ name:"PERIZOOM", code:"// PERIZOOM: clockwise patrol, 50% cruising drive for finite game fuel.\nint main() {\n  int leg = 0;\n  int d = 0;\n  int r = 0;\n  int x = 0;\n  int y = 0;\n  int wall = 0;\n  int inward = 0;\n  int sweep = 0; int arc=0;\n  if (loc_y() > 50) leg = 2;\n  while (1) {\n    if (leg == 0) {\n      if (loc_y() <= 5) leg = 1;\n    } else if (leg == 1) {\n      if (loc_x() >= 95) leg = 2;\n    } else if (leg == 2) {\n      if (loc_y() >= 95) leg = 3;\n    } else {\n      if (loc_x() <= 5) leg = 0;\n    }\n    drive((leg + 3) * 90, 50);\n\n    // Measure distance to the four fictional board edges.\n    x = loc_x();\n    y = loc_y();\n    wall = x;\n    inward = 0;\n    if (100 - x < wall) {\n      wall = 100 - x;\n      inward = 180;\n    }\n    if (y < wall) {\n      wall = y;\n      inward = 90;\n    }\n    if (100 - y < wall) inward = 270;\n    // One game scan per loop; inward board sectors depend on edge or corner.\n    if((x<12 || x>88) && (y<12 || y>88)){\n       inward=45+90*(x>50)+(y>50)*(270-180*(x>50));\n       sweep=sweep%3; d=inward+sweep*30-30; sweep=(sweep+1)%3; arc=15;\n    }else{\n       sweep=sweep%5; d=inward+sweep*(180/5)-90+90/5;\n       sweep=(sweep+1)%5; arc=90/5;\n    }\n    r = scan(d, arc);\n    if (r > 0) cannon(d, r);\n  }\n}"},
{ name:"Metronome", code:`// METRONOME: a tracker that fires on a fixed 15-tick beat.
// Every branch is padded to the same length (the "0;" and "!0;" fillers), so one pass of the
// loop takes exactly 900 instruction slots = 15 world ticks. That gives it a clock, which the
// language does not provide: it knows how long passed between two sightings, so it can work out
// a target's speed. Do not remove the fillers or reorder statements, or the timing drifts.
int main(){
int b=0;int r=0;int q=0;int e=0;int n=0;int side=0;int x=0;int y=0;int h=0;int ra=0;int ba=0;
int xa=0;int ya=0;int u=0;int w=0;int c=0;int s=0;int vr=0;int vt=0;int t=0;int hr=0;int cn=0;
int q0=0;int q1=0;int q2=0;int q3=0;int q4=0;int q5=0;int q6=0;int q7=0;int fx=0;int fy=0;
int a=0;int rb=0;int bb=0;int xb=0;int yb=0;
side=1;r=60;x=loc_x();y=loc_y();drive(45+90*(x>50)+(y>50)*(270-180*(x>50))+0,100);0;0;0;0;0;0;0;
while(1){

// 1. Sweep eight sectors. Remember the range in each, and lock on to the nearest robot.
r=999;
q=scan(0,23);q0=q;
if(q>0&&q<r){r=q;b=0;}else{0;!0;}
q=scan(45,23);q1=q;
if(q>0&&q<r){r=q;b=45;}else{0;!0;}
q=scan(90,23);q2=q;
if(q>0&&q<r){r=q;b=90;}else{0;!0;}
q=scan(135,23);q3=q;
if(q>0&&q<r){r=q;b=135;}else{0;!0;}
q=scan(180,23);q4=q;
if(q>0&&q<r){r=q;b=180;}else{0;!0;}
q=scan(225,23);q5=q;
if(q>0&&q<r){r=q;b=225;}else{0;!0;}
q=scan(270,23);q6=q;
if(q>0&&q<r){r=q;b=270;}else{0;!0;}
q=scan(315,23);q7=q;
if(q>0&&q<r){r=q;b=315;}else{0;!0;}

// 2. Halve the sector around it until the bearing is known to about half a degree.
0;0;0;0;0;0;0;0;0;0;0;0;
r=scan(b,26);
if(scan(b-13,13)==r){b=b-13;}else{b=b-(-13);}
if(scan(b-7,7)==r){b=b-7;}else{b=b-(-7);}
0;0;0;0;0;0;0;0;0;0;0;0;0;0;0;
r=scan(b,9);
if(scan(b-4,4)==r){b=b-4;}else{b=b-(-4);}
if(scan(b-2,2)==r){b=b-2;}else{b=b-(-2);}
if(scan(b-1,1)==r){b=b-1;}else{b=b-(-1);}
e=scan(b-1,1)==r;
x=loc_x();y=loc_y();

// 3. Keep this first fix, then steer: pushed away by every robot in proportion to how close
// it is and by the walls, with a slight sideways slip so it does not get pinned.
ra=r;ba=2*b+1-2*e;xa=x;ya=y;
b=(b+360)%360;c=(b+90)%360;u=b>180;w=b-180*u;w=w*(180-w);
s=4000*w/(40500-w)*(1-2*u);
u=c>180;w=c-180*u;w=w*(180-w);
c=4000*w/(40500-w)*(1-2*u);hr=b;
a=150000/(r*r+400);
q0=(q0>0)*60000/(q0*q0+400);q1=(q1>0)*60000/(q1*q1+400);q2=(q2>0)*60000/(q2*q2+400);q3=(q3>0)*60000/(q3*q3+400);q4=(q4>0)*60000/(q4*q4+400);q5=(q5>0)*60000/(q5*q5+400);q6=(q6>0)*60000/(q6*q6+400);q7=(q7>0)*60000/(q7*q7+400);
fx=q4-q0+(q3+q5-q1-q7)*7/10-a*c/1000-side*a*s/1000*4/10+5*((x<30)*(30-x)-(x>70)*(x-70));
fy=q6-q2+(q5+q7-q1-q3)*7/10-a*s/1000+side*a*c/1000*4/10+5*((y<30)*(30-y)-(y>70)*(y-70));
h=90*fy/(abs(fx)+abs(fy)+1);h=(h+(fx<0)*(180-2*h)+360)%360;
drive(h,100);

// 4. Second fix on the same robot, exactly seven ticks later.
r=scan(b,22);
if(scan(b-11,11)==r){b=b-11;}else{b=b-(-11);}
if(scan(b-6,6)==r){b=b-6;}else{b=b-(-6);}
0;!0;
r=scan(b,9);
if(scan(b-4,4)==r){b=b-4;}else{b=b-(-4);}
if(scan(b-2,2)==r){b=b-2;}else{b=b-(-2);}
if(scan(b-1,1)==r){b=b-1;}else{b=b-(-1);}
e=scan(b-1,1)==r;
x=loc_x();y=loc_y();

// 5. Work out how that robot is moving, lead it, and fire as the 15-tick cooldown ends.
u=(2*b+1-2*e-ba+1080)%720-360;w=(2*(b-hr)+1080)%720-360;
q=c;c=c-s*w/115;s=s+q*w/115;
vr=((r*1000-ra*(1000-u*u/26))+(x-xa)*c+(y-ya)*s)/70;
vt=(ra*u*873/100+(y-ya)*c-(x-xa)*s)/70;
if(vr*vr+vt*vt>10000){vr=0;vt=0;}else{0;!0;}
t=r*100/(400-vr)+2;hr=r*100+vr*t;u=vt*t*573/hr;
cannon((b*10+5-10*e+u+5)/10,(hr+50)/100);
0;0;0;0;0;0;0;0;0;0;!0;
}}`},
{ name:"Pinwheel", code:"// PINWHEEL: a virtual Neon League game piece. Reuses the existing game preset, with a looping board-motion pattern.\nint main() {\n  int d = 0;\n  int r = 0;\n  int a = 0; int i = 0; int h=0;\n  while (1) {\n    d = (d + 24) % 360;\n    r = scan(d, 24);\n    if (r > 0) {\n      // Confirm the game echo with a narrower sector.\n      r = 0;\n      a = d - 24;\n      while (a <= d + 24 && r == 0) {\n        r = scan(a, 6);\n        if (r > 0) {\n          // Predict a future cell using successive game echoes.\n          if (!forecast_pulse()) cannon(a, r);\n        } else {\n          a = a + 12;\n        }\n      }\n    }\n    if(i%16==0){h=(h+90)%360;drive(h,100);} i=i+1;\n  }\n}"},
{ name:"Cornerman", code:"// CORNERMAN — fictional Neon League game piece. Corner loop and inward board scan.\nint main() {\n  int d = 0;\n  int r = 0;\n  int a = 0; int tx=12; int ty=12; int cx=12; int cy=12; int phase=0; int laps=0; int x=0; int y=0; int h=0; int arrived=0; if(loc_x()>50)tx=88; if(loc_y()>50)ty=88; cx=tx;cy=ty; d=45+90*(tx>50)+(ty>50)*(270-180*(tx>50));\n  while (1) {\n    x=loc_x();y=loc_y();\n if(abs(x-tx)<=2 && abs(y-ty)<=2){\n   if(!arrived){arrived=1;phase=0;}\n   else{phase=(phase+1)%8;if(phase==0)laps=laps+1;}\n   tx=cx;ty=cy;\n   if(phase==0){tx=cx+6;}\n   if(phase==1){tx=cx+4;ty=cy+4;}\n   if(phase==2){ty=cy+6;}\n   if(phase==3){tx=cx-4;ty=cy+4;}\n   if(phase==4){tx=cx-6;}\n   if(phase==5){tx=cx-4;ty=cy-4;}\n   if(phase==6){ty=cy-6;}\n   if(phase==7){tx=cx+4;ty=cy-4;}\n }\n {\n  if(abs(x-tx)<=2){h=90+180*(y>ty);}\n  else if(abs(y-ty)<=2){h=180*(x>tx);}\n  else{h=45+90*(x>tx)+(y>ty)*(270-180*(x>tx));}\n  drive(h,50-(50-100)*arrived);\n }\n \n    r = scan(d, 45);\n    if (r > 0) {\n      // Confirm the game echo with a narrower sector.\n      r = 0;\n      a = d - 45;\n      while (a <= d + 45 && r == 0) {\n        r = scan(a, 6);\n        if (r > 0) {\n          // Predict a future cell using successive game echoes.\n          if (!forecast_pulse()) cannon(a, r);\n        } else {\n          a = a + 12;\n        }\n      }\n    }\n\n  }\n}"}
];
// The current seven stock game programs use full drive. Retain the former exact
// sources for migration; customized programs retain their own requested throttle.
export const PRESETS=PREVIOUS_THROTTLE_PRESETS.map(p=>{
 let code=p.code;
 if(p.name==='SHARK')code=code.replace('narrow board scans and finite drive fuel.','narrow board scans and full drive.').replace('A distant game echo requests faster drive; nearby echoes conserve fuel.','The inherited distance-power value is retained for compatibility; full drive is requested.').replaceAll('drive(d,power);','drive(d,100);').replaceAll('drive(d,10);','drive(d,100);');
 if(p.name==='PHANTOM')code=code.replace('with finite drive fuel.','with full drive.').replace('Virtual game fuel: full drive at 30 board units or closer, slower farther away.','The inherited distance-power value is retained; full drive is requested.').replace('drive(m,power);','drive(m,100);');
 if(p.name==='PERIZOOM')code=code.replace('50% cruising drive for finite game fuel.','100% cruising drive.').replace('drive((leg + 3) * 90, 50);','drive((leg + 3) * 90, 100);');
 if(p.name==='Cornerman')code=code.replace('drive(h,50-(50-100)*arrived);','drive(h,100);')
   .replace('int a = 0; int tx=12;', 'int a = 0; int sector=0; int tx=12;')
   .replace('r = scan(d, 45);', '// Two overlapping 50-degree sectors cover the fictional corner quadrant.\n    sector=d-20;\n    r=scan(sector,25);\n    if(r==0){sector=d+20;r=scan(sector,25);}')
   .replace('a = d - 45;', 'a = sector - 25;')
   .replace('a <= d + 45 && r == 0','a <= sector + 25 && r == 0');
 return {...p,code};
});
// Preserve customized saved programs; migrate only the unmodified original preset.
const LEGACY_SHARK_FUEL_CODE = "// SHARK — fictional Neon League game piece, finite drive fuel.\nint main() {\n int d=0; int r=0; int a=0; int power=10;\n while(1) {\n  r=scan(d,18);\n  if(r>0){\n   // Refine the virtual game echo within its board sector.\n   a=d-12; r=scan(a,6);\n   if(r==0){a=d;r=scan(a,6);}\n   if(r==0){a=d+12;r=scan(a,6);}\n   if(r>0){\n    d=(a+360)%360;\n    // A distant game echo requests faster drive; nearby echoes conserve fuel.\n    power=10+r*12/10;\n    if(power>100)power=100;\n    drive(d,power);\n    cannon(d,r);\n   }else{drive(d,10);d=(d+36)%360;}\n  }else{\n   drive(d,10);\n   d=(d+36)%360;\n  }\n }\n}";
const LEGACY_SHARK_CODE = "// SHARK: pursuit robot in the fictional arena.\nint main() {\n  int d = 0;\n  int r = 0;\n  while (1) {\n    r = scan(d, 18);\n    if (r > 0) {\n      drive(d, 60);\n      cannon(d, r);\n    } else {\n      drive(d, 20);\n      d = (d + 18) % 360;\n    }\n  }\n}";
const LEGACY_VECTOR_CODE = `// A simple arena robot.
int main() {
  int d = 0;
  int r = 0;
  while (1) {
    r = scan(d, 18);
    if (r > 0) {
      cannon(d, r);
    } else {
      d = (d + 18) % 360;
    }
    drive(d + 90, 35);
  }
}`;
const LEGACY_EMBER_CODE = `int main() {
  int d = 0;
  int r = 0;
  while (1) {
    d = (d + 24) % 360;
    r = scan(d, 24);
    if (r > 0) cannon(d, r);
    drive(d, 55);
  }
}`;
const LEGACY_PHANTOM_V2_CODE = "// PHANTOM V2 \u2014 fictional Neon League board-game program only.\n// Remember the last visible game sector; keep the board movement loop short.\nint main() {\n int d=0; int r=0; int best=0; int b=0; int a=0; int q=0;\n int locked=0; int cycles=0; int x=0; int y=0; int m=90;\n while(1){\n  cycles=cycles+1;\n  if(locked==0 || cycles>=4){\n   best=0; d=0; cycles=0;\n   while(d<360){\n    r=scan(d,30);\n    if(r>0 && (best==0 || r<best)){best=r;b=d;}\n    d=d+60;\n   }\n   locked=best>0;\n  }\n  if(locked){\n   r=scan(b,12);\n   if(r==0){\n    a=b-24;\n    r=scan(a,12);\n    if(r==0){a=b+24;r=scan(a,12);}\n    if(r>0)b=(a+360)%360;\n   }\n   if(r>0){\n    // Only the fictional game action; no external systems or physical data.\n    q=scan(b,6);\n    if(q==0){\n     a=b-9;q=scan(a,6);\n     if(q==0){a=b+9;q=scan(a,6);}\n     if(q>0)b=(a+360)%360;\n    }\n    if(q>0)cannon(b,q);\n    m=(b+180+-15)%360;\n   }else{locked=0;}\n  }\n  x=loc_x(); y=loc_y();\n  if(x<16){if(m>90 && m<270)m=(m<180)*90+(m>=180)*270;}\n  if(x>100-16){if(m<90 || m>270)m=(m<90)*90+(m>270)*270;}\n  if(y<16){if(m>180)m=(m<270)*180;}\n  if(y>100-16){if(m>0 && m<180)m=(m>=90)*180;}\n  if(x<16 && (m==90 || m==270))m=(m==90)*45+(m==270)*315;\n  if(x>100-16 && (m==90 || m==270))m=(m==90)*135+(m==270)*225;\n  drive(m,100);\n }\n}";
const LEGACY_PHANTOM_V1_CODE = "// PHANTOM: virtual arena keep-away and closest observed game token.\nint main() {\n  int d = 0;\n  int r = 0;\n  int best = 0;\n  int bestd = 0;\n  int move = 0;\n  int x = 0;\n  int y = 0;\n  int i = 0;\n  int candidate = 0;\n  int gap = 0;\n  int score = 999;\n  while (1) {\n    // Examine six sectors of the fictional board, choosing the closest echo.\n    best = 0;\n    d = 0;\n    while (d < 360) {\n      r = scan(d, 30);\n      if (r > 0 && (best == 0 || r < best)) {\n        best = r;\n        bestd = d;\n      }\n      d = d + 60;\n    }\n    if (best > 0) {\n      // This is a toy keep-away game: seek an open direction on the board.\n      move = (bestd + 180) % 360;\n      cannon(bestd, best);\n    }\n    x = loc_x();\n    y = loc_y();\n    score = 999;\n    // Pick among the eight game-board directions, avoiding edge-facing moves.\n    i = 0;\n    while (i < 360) {\n      if (!((x < 24 && i > 90 && i < 270) ||\n            (x > 76 && (i < 90 || i > 270)) ||\n            (y < 24 && i > 180) ||\n            (y > 76 && i > 0 && i < 180))) {\n        gap = abs(i - move);\n        if (gap > 180) gap = 360 - gap;\n        if (gap < score) {\n          score = gap;\n          candidate = i;\n        }\n      }\n      i = i + 45;\n    }\n    drive(candidate, 100);\n  }\n}";
const LEGACY_PHANTOM_CODE = `int main() {
  int d = 120;
  int r = 0;
  while (1) {
    r = scan(d, 30);
    if (r > 0) cannon(d, r);
    d = (d + 30) % 360;
    drive(d + 90, 18);
  }
}`;
const LEGACY_PERIZOOM_FUEL_CODE = "// PERIZOOM: clockwise patrol, 25% cruising drive for finite game fuel.\nint main() {\n  int leg = 0;\n  int d = 0;\n  int r = 0;\n  int x = 0;\n  int y = 0;\n  int wall = 0;\n  int inward = 0;\n  int sweep = 0;\n  if (loc_y() > 50) leg = 2;\n  while (1) {\n    if (leg == 0) {\n      if (loc_y() <= 9) leg = 1;\n    } else if (leg == 1) {\n      if (loc_x() >= 91) leg = 2;\n    } else if (leg == 2) {\n      if (loc_y() >= 91) leg = 3;\n    } else {\n      if (loc_x() <= 9) leg = 0;\n    }\n    drive((leg + 3) * 90, 25);\n\n    // Measure distance to the four fictional board edges.\n    x = loc_x();\n    y = loc_y();\n    wall = x;\n    inward = 0;\n    if (100 - x < wall) {\n      wall = 100 - x;\n      inward = 180;\n    }\n    if (y < wall) {\n      wall = y;\n      inward = 90;\n    }\n    if (100 - y < wall) inward = 270;\n    // One scan per loop, no second confirmation stage.\n    d = inward + sweep * 40 - 40;\n    sweep = (sweep + 1) % 3;\n    r = scan(d, 20);\n    if (r > 0) cannon(d, r);\n  }\n}";
const LEGACY_PERIZOOM_CODE = "// PERIZOOM: clockwise patrol, one-pass game scan.\nint main() {\n  int leg = 0;\n  int d = 0;\n  int r = 0;\n  int x = 0;\n  int y = 0;\n  int wall = 0;\n  int inward = 0;\n  int sweep = 0;\n  if (loc_y() > 50) leg = 2;\n  while (1) {\n    if (leg == 0) {\n      if (loc_y() <= 9) leg = 1;\n    } else if (leg == 1) {\n      if (loc_x() >= 91) leg = 2;\n    } else if (leg == 2) {\n      if (loc_y() >= 91) leg = 3;\n    } else {\n      if (loc_x() <= 9) leg = 0;\n    }\n    drive((leg + 3) * 90, 100);\n\n    // Measure distance to the four fictional board edges.\n    x = loc_x();\n    y = loc_y();\n    wall = x;\n    inward = 0;\n    if (100 - x < wall) {\n      wall = 100 - x;\n      inward = 180;\n    }\n    if (y < wall) {\n      wall = y;\n      inward = 90;\n    }\n    if (100 - y < wall) inward = 270;\n    // One scan per loop, no second confirmation stage.\n    d = inward + sweep * 40 - 40;\n    sweep = (sweep + 1) % 3;\n    r = scan(d, 20);\n    if (r > 0) cannon(d, r);\n  }\n}";
const LEGACY_ATLAS_CODE = `int main() {
  int d = 270;
  int r = 0;
  while (1) {
    d = (d + 36) % 360;
    r = scan(d, 34);
    if (r > 0) cannon(d, r);
    drive(d, 42);
  }
}`;
const LEGACY_ATLAS_PATROL_CODE = `// ATLAS: clockwise patrol around the arena border.
int main() {
  int leg = 0;
  int d = 270;
  int r = 0;
  if (loc_y() > 50) leg = 2;
  while (1) {
    if (leg == 0) {
      if (loc_y() <= 9) leg = 1;
    } else if (leg == 1) {
      if (loc_x() >= 91) leg = 2;
    } else if (leg == 2) {
      if (loc_y() >= 91) leg = 3;
    } else {
      if (loc_x() <= 9) leg = 0;
    }
    drive((leg + 3) * 90, 65);
    d = (d + 36) % 360;
    r = scan(d, 34);
    if (r > 0) cannon(d, r);
  }
}`;
const LEGACY_PHANTOM_RETREAT_CODE = `// PHANTOM: evasive robot in the virtual arena.
int main() {
  int d = 120;
  int r = 0;
  while (1) {
    r = scan(d, 30);
    if (r > 0) {
      drive(d + 180, 80);
      cannon(d, r);
    } else {
      d = (d + 30) % 360;
      drive(d + 90, 18);
    }
  }
}`;
const LEGACY_EMBER_FULL_SPEED_CODE = `// EMBER: broad and narrow scans in the virtual arena.
int main() {
  int d = 0;
  int r = 0;
  int a = 0;
  while (1) {
    d = (d + 24) % 360;
    r = scan(d, 24);
    if (r > 0) {
      // Confirm the game echo with a narrower sector.
      r = 0;
      a = d - 24;
      while (a <= d + 24 && r == 0) {
        r = scan(a, 6);
        if (r > 0) {
          cannon(a, r);
        } else {
          a = a + 12;
        }
      }
    }
    drive(d, 100);
  }
}`;
const LEGACY_EMBER_LOW_SPEED_CODE = `// EMBER: broad and narrow scans in the virtual arena.
int main() {
  int d = 0;
  int r = 0;
  int a = 0;
  while (1) {
    d = (d + 24) % 360;
    r = scan(d, 24);
    if (r > 0) {
      // Confirm the game echo with a narrower sector.
      r = 0;
      a = d - 24;
      while (a <= d + 24 && r == 0) {
        r = scan(a, 6);
        if (r > 0) {
          cannon(a, r);
        } else {
          a = a + 12;
        }
      }
    }
    drive(d, 55);
  }
}`;
const LEGACY_PHANTOM_FULL_SPEED_CODE = `// PHANTOM: sidestep and wall recovery in the virtual arena.
int main() {
  int d = 120;
  int r = 0;
  int move = 210;
  int pace = 100;
  int x = 0;
  int y = 0;
  int recovery = 0;
  while (1) {
    r = scan(d, 30);
    if (r > 0) {
      // Prefer a lateral game movement instead of backing up.
      move = (d + 90) % 360;
      pace = 100;
      cannon(d, r);
    } else {
      d = (d + 30) % 360;
      pace = 100;
    }

    x = loc_x();
    y = loc_y();
    // If the planned sidestep runs toward a nearby board edge,
    // use the other side instead.
    if ((x < 20 && move > 90 && move < 270) ||
        (x > 80 && (move < 90 || move > 270)) ||
        (y < 20 && move > 180) ||
        (y > 80 && move > 0 && move < 180)) {
      move = (move + 180) % 360;
    }

    // A corner or wall is a game navigation problem. Temporarily
    // head back into the board and stay out until there is room.
    if (x < 10 || x > 90 || y < 10 || y > 90) recovery = 1;
    if (x > 18 && x < 82 && y > 18 && y < 82) recovery = 0;
    if ((x < 20 && move > 90 && move < 270) ||
        (x > 80 && (move < 90 || move > 270)) ||
        (y < 20 && move > 180) ||
        (y > 80 && move > 0 && move < 180)) recovery = 1;
    if (recovery) {
      pace = 100;
      if (x <= 18) {
        move = 0;
        if (y <= 18) move = 45;
        if (y >= 82) move = 315;
      } else if (x >= 82) {
        move = 180;
        if (y <= 18) move = 135;
        if (y >= 82) move = 225;
      } else if (y <= 18) {
        move = 90;
      } else if (y >= 82) {
        move = 270;
      } else {
        recovery = 0;
      }
    }
    drive(move, pace);
  }
}`;
const LEGACY_PHANTOM_LOW_SPEED_CODE = `// PHANTOM: sidestep and wall recovery in the virtual arena.
int main() {
  int d = 120;
  int r = 0;
  int move = 210;
  int pace = 45;
  int x = 0;
  int y = 0;
  int recovery = 0;
  while (1) {
    r = scan(d, 30);
    if (r > 0) {
      // Prefer a lateral game movement instead of backing up.
      move = (d + 90) % 360;
      pace = 80;
      cannon(d, r);
    } else {
      d = (d + 30) % 360;
      pace = 45;
    }

    x = loc_x();
    y = loc_y();
    // If the planned sidestep runs toward a nearby board edge,
    // use the other side instead.
    if ((x < 20 && move > 90 && move < 270) ||
        (x > 80 && (move < 90 || move > 270)) ||
        (y < 20 && move > 180) ||
        (y > 80 && move > 0 && move < 180)) {
      move = (move + 180) % 360;
    }

    // A corner or wall is a game navigation problem. Temporarily
    // head back into the board and stay out until there is room.
    if (x < 10 || x > 90 || y < 10 || y > 90) recovery = 1;
    if (x > 18 && x < 82 && y > 18 && y < 82) recovery = 0;
    if ((x < 20 && move > 90 && move < 270) ||
        (x > 80 && (move < 90 || move > 270)) ||
        (y < 20 && move > 180) ||
        (y > 80 && move > 0 && move < 180)) recovery = 1;
    if (recovery) {
      pace = 80;
      if (x <= 18) {
        move = 0;
        if (y <= 18) move = 45;
        if (y >= 82) move = 315;
      } else if (x >= 82) {
        move = 180;
        if (y <= 18) move = 135;
        if (y >= 82) move = 225;
      } else if (y <= 18) {
        move = 90;
      } else if (y >= 82) {
        move = 270;
      } else {
        recovery = 0;
      }
    }
    drive(move, pace);
  }
}`;
const LEGACY_ATLAS_LOW_SPEED_CODE = `// ATLAS: clockwise patrol, inward radar, game-range confirmation.
int main() {
  int leg = 0;
  int d = 0;
  int r = 0;
  int x = 0;
  int y = 0;
  int wall = 0;
  int inward = 0;
  int lastWall = -1;
  int sweep = 0;
  int phase = 0;
  int a = 0;
  int end = 0;
  int span = 0;
  if (loc_y() > 50) leg = 2;
  while (1) {
    if (leg == 0) {
      if (loc_y() <= 9) leg = 1;
    } else if (leg == 1) {
      if (loc_x() >= 91) leg = 2;
    } else if (leg == 2) {
      if (loc_y() >= 91) leg = 3;
    } else {
      if (loc_x() <= 9) leg = 0;
    }
    drive((leg + 3) * 90, 65);

    // Measure distance to the four fictional board edges.
    x = loc_x();
    y = loc_y();
    wall = x;
    inward = 0;
    if (100 - x < wall) {
      wall = 100 - x;
      inward = 180;
    }
    if (y < wall) {
      wall = y;
      inward = 90;
    }
    if (100 - y < wall) inward = 270;
    if (inward != lastWall) {
      phase = 0;
      sweep = 0;
      lastWall = inward;
    }

    if (phase == 0) {
      // Scan the game interior, not the wall.
      d = inward + sweep * 40 - 40;
      sweep = (sweep + 1) % 3;
      r = scan(d, 20);
      if (r > 0) {
        // Arbitrary game distance bands: far scans are narrower.
        span = 12;
        if (r > 45) span = 8;
        if (r > 70) span = 4;
        a = d - 20;
        end = d + 20;
        phase = 1;
      }
    } else {
      r = scan(a, span);
      if (r > 0) {
        cannon(a, r);
        phase = 0;
      } else {
        a = a + span;
        if (a > end) phase = 0;
      }
    }
  }
}`;
const LEGACY_ATLAS_FULL_SPEED_CODE = `// ATLAS: clockwise patrol, inward radar, game-range confirmation.
int main() {
  int leg = 0;
  int d = 0;
  int r = 0;
  int x = 0;
  int y = 0;
  int wall = 0;
  int inward = 0;
  int lastWall = -1;
  int sweep = 0;
  int phase = 0;
  int a = 0;
  int end = 0;
  int span = 0;
  if (loc_y() > 50) leg = 2;
  while (1) {
    if (leg == 0) {
      if (loc_y() <= 9) leg = 1;
    } else if (leg == 1) {
      if (loc_x() >= 91) leg = 2;
    } else if (leg == 2) {
      if (loc_y() >= 91) leg = 3;
    } else {
      if (loc_x() <= 9) leg = 0;
    }
    drive((leg + 3) * 90, 100);

    // Measure distance to the four fictional board edges.
    x = loc_x();
    y = loc_y();
    wall = x;
    inward = 0;
    if (100 - x < wall) {
      wall = 100 - x;
      inward = 180;
    }
    if (y < wall) {
      wall = y;
      inward = 90;
    }
    if (100 - y < wall) inward = 270;
    if (inward != lastWall) {
      phase = 0;
      sweep = 0;
      lastWall = inward;
    }

    if (phase == 0) {
      // Scan the game interior, not the wall.
      d = inward + sweep * 40 - 40;
      sweep = (sweep + 1) % 3;
      r = scan(d, 20);
      if (r > 0) {
        // Arbitrary game distance bands: far scans are narrower.
        span = 12;
        if (r > 45) span = 8;
        if (r > 70) span = 4;
        a = d - 20;
        end = d + 20;
        phase = 1;
      }
    } else {
      r = scan(a, span);
      if (r > 0) {
        cannon(a, r);
        phase = 0;
      } else {
        a = a + span;
        if (a > end) phase = 0;
      }
    }
  }
}`;
const PREVIOUS_FULL_DRIVE_CORNERMAN_CODE=PREVIOUS_THROTTLE_PRESETS[6].code.replace('drive(h,50-(50-100)*arrived);','drive(h,100);');
export function upgradeRoster(entries){
 return entries.map((e,i)=>{
  if(i===6 && e.name==='Cornerman' && e.code===PREVIOUS_FULL_DRIVE_CORNERMAN_CODE)return {...PRESETS[6]};
  if(PREVIOUS_THROTTLE_PRESETS[i] && e.name===PREVIOUS_THROTTLE_PRESETS[i].name && e.code===PREVIOUS_THROTTLE_PRESETS[i].code)return {...PRESETS[i]};
  if(i===0 && e.name==='SHARK' && (e.code===LEGACY_SHARK_CODE || e.code===LEGACY_SHARK_FUEL_CODE))return {...PRESETS[0]};
  if(i===0 && e.name==='VECTOR'){
   if(e.code===LEGACY_VECTOR_CODE || e.code===LEGACY_SHARK_CODE.replace('// SHARK:', '// VECTOR:'))return {...PRESETS[0]};
   return {...e,name:PRESETS[0].name};
  }
  if(i===1 && e.name==='EMBER'){
   if(e.code===LEGACY_EMBER_CODE || e.code===LEGACY_EMBER_LOW_SPEED_CODE || e.code===LEGACY_EMBER_FULL_SPEED_CODE || e.code===PRESETS[1].code.replace('// SharpShooter:', '// EMBER:'))return {...PRESETS[1]};
   return {...e,name:PRESETS[1].name};
  }
  if(i===2 && e.name==='PHANTOM' && (e.code===LEGACY_PHANTOM_V2_CODE || e.code===LEGACY_PHANTOM_V1_CODE || e.code===LEGACY_PHANTOM_CODE || e.code===LEGACY_PHANTOM_RETREAT_CODE || e.code===LEGACY_PHANTOM_LOW_SPEED_CODE || e.code===LEGACY_PHANTOM_FULL_SPEED_CODE))return {...PRESETS[2]};
  if(i===3 && e.name==='PERIZOOM' && (e.code===LEGACY_PERIZOOM_CODE || e.code===LEGACY_PERIZOOM_FUEL_CODE))return {...PRESETS[3]};
  if(i===3 && e.name==='ATLAS'){
   if(e.code===LEGACY_ATLAS_CODE || e.code===LEGACY_ATLAS_PATROL_CODE || e.code===LEGACY_ATLAS_LOW_SPEED_CODE || e.code===LEGACY_ATLAS_FULL_SPEED_CODE || e.code===LEGACY_PERIZOOM_CODE.replace('// PERIZOOM:', '// ATLAS:'))return {...PRESETS[3]};
   return {...e,name:PRESETS[3].name};
  }
  return {...e};
 });
}
