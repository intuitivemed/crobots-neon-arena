// Original, educational game implementation. All quantities are fictional arena units.
export const ARENA=100, SLOTS=60, RELOAD=15, LIMIT=2200;
export const MAX_MATCH_ROBOTS=1000;
// Abstract game resource: all bots have the same fictional energy budget.
export const FUEL_CAPACITY=100, FUEL_RECHARGE=0, EMPTY_CRAWL=5, STALEMATE_TICKS=100, SPEC_VERSION="neon-1.3";
export const COLORS=['#55efdf','#ff985a','#bc93ff','#f1d35f','#8ee77c','#ef74c9','#69b6ff'];
export const PRESETS=[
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
export function upgradeRoster(entries){
 return entries.map((e,i)=>{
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
const ARITY={scan:2,cannon:2,forecast_pulse:0,drive:2,damage:0,loc_x:0,loc_y:0,speed:0,fuel:0,rand:1,abs:1,sqrt:1,heading:0};
const precedence={'||':1,'&&':2,'==':3,'!=':3,'<':4,'>':4,'<=':4,'>=':4,'+':5,'-':5,'*':6,'/':6,'%':6};
export function compile(src){
 if(src.length>24000)throw Error('Program is too long (24,000 characters maximum).');
 let tokens=[],i=0,line=1;
 while(i<src.length){
   const s=src.slice(i);let m;
   if((m=s.match(/^\s+/))){line+=(m[0].match(/\n/g)||[]).length;i+=m[0].length;continue}
   if((m=s.match(/^\/\/[^\n]*/))){i+=m[0].length;continue}
   if((m=s.match(/^\/\*[\s\S]*?\*\//))){line+=(m[0].match(/\n/g)||[]).length;i+=m[0].length;continue}
   m=s.match(/^(?:\d+(?:\.\d+)?|[A-Za-z_]\w*|==|!=|<=|>=|&&|\|\||[{}();,=+*\/!%<>-])/);
   if(!m)throw Error('Line '+line+': unexpected character '+s[0]);
   tokens.push({s:m[0],line});i+=m[0].length;
 }
 tokens.push({s:'EOF',line});let p=0,out=[],vars=new Set,loops=[];
 const cur=()=>tokens[p].s, peek=()=>tokens[p+1]?.s, eat=()=>tokens[p++].s;
 const err=m=>{throw Error('Line '+tokens[p].line+': '+m)};
 const take=s=>{if(cur()!==s)err('expected "'+s+'", found "'+cur()+'"');return eat()};
 const emit=(op,a,b)=>{out.push({op,a,b,line:tokens[Math.max(0,p-1)].line});if(out.length>4000)err('program exceeds 4,000 instructions');return out.length-1};
 const id=()=>{if(!/^[A-Za-z_]\w*$/.test(cur())||cur()==='EOF')err('expected variable name');return eat()};
 function expression(min=1){
   const t=eat();
   if(t==='-'||t==='!'||t==='+'){expression(7);if(t!=='+')emit('UN',t)}
   else if(t==='('){expression();take(')')}
   else if(/^\d/.test(t))emit('PUSH',Math.trunc(Number(t)));
   else if(/^[A-Za-z_]\w*$/.test(t)){
     if(cur()==='('){if(!(t in ARITY))err('unknown function '+t);eat();let n=0;if(cur()!==')'){do{if(n)take(',');expression();n++}while(cur()===',')}take(')');if(n!==ARITY[t])err(t+' needs '+ARITY[t]+' argument(s)');emit('CALL',t,n)}
     else {if(!vars.has(t))err('undeclared variable '+t);emit('LOAD',t)}
   }else err('expected expression');
   while(precedence[cur()]>=min){const o=eat();expression(precedence[o]+1);emit('BIN',o)}
 }
 function statement(){
   if(cur()==='{'){eat();while(cur()!=='}'){if(cur()==='EOF')err('missing closing brace');statement()}eat();return}
   if(cur()===';'){eat();return}
   if(cur()==='int'){eat();let v=id();if(vars.has(v))err('duplicate variable '+v);vars.add(v);if(cur()==='='){eat();expression()}else emit('PUSH',0);emit('STORE',v);take(';');return}
   if(cur()==='while'){eat();take('(');let start=out.length;expression();take(')');let exit=emit('JZ',0), loop={start,breaks:[]};loops.push(loop);statement();loops.pop();emit('JMP',start);out[exit].a=out.length;for(const x of loop.breaks)out[x].a=out.length;return}
   if(cur()==='if'){eat();take('(');expression();take(')');const exit=emit('JZ',0);statement();if(cur()==='else'){eat();const j=emit('JMP',0);out[exit].a=out.length;statement();out[j].a=out.length}else out[exit].a=out.length;return}
   if(cur()==='break'||cur()==='continue'){let t=eat();if(!loops.length)err(t+' outside loop');take(';');let l=loops.at(-1);if(t==='break')l.breaks.push(emit('JMP',0));else emit('JMP',l.start);return}
   if(cur()==='return'){eat();if(cur()!==';'){expression();emit('POP')}take(';');emit('HALT');return}
   if(peek()==='='){let v=id();if(!vars.has(v))err('undeclared variable '+v);take('=');expression();emit('STORE',v);take(';');return}
   expression();emit('POP');take(';');
 }
 if(cur()==='int'&&peek()==='main')eat();
 if(cur()==='main'){eat();take('(');take(')');statement();take('EOF')}
 else while(cur()!=='EOF')statement();
 emit('HALT');return out;
}
const rad=d=>d*Math.PI/180, norm=d=>((d%360)+360)%360;
const diff=(a,b)=>Math.abs(((a-b+540)%360)-180);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function rng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}}
export function newMatch(entries,seed=42){
 if(!Array.isArray(entries)||entries.length<2||entries.length>MAX_MATCH_ROBOTS)throw Error('Matches require 2–1,000 virtual robots.');
 const random=rng(seed), points=[[18,18],[82,18],[82,82],[18,82]],offset=Math.floor(random()*4);
 // Keep original 2–4-player seeded starts unchanged. Larger games distribute tokens on distinct shuffled grid cells.
 if(entries.length>4){const side=Math.ceil(Math.sqrt(entries.length));points.length=0;for(let y=0;y<side;y++)for(let x=0;x<side;x++)points.push([5+90*(x+.5)/side,5+90*(y+.5)/side]);for(let i=points.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[points[i],points[j]]=[points[j],points[i]]}}
 const compiled=new Map();
 const bots=entries.map((e,i)=>{let [x,y]=points[(i+offset)%points.length];if(!compiled.has(e.code))compiled.set(e.code,compile(e.code));return{
   id:i,name:e.name,color:COLORS[i%COLORS.length],x,y,angle:Math.floor(random()*360),desired:0,velocity:0,throttle:0,effectiveThrottle:0,fuel:FUEL_CAPACITY,health:100,alive:true,code:compiled.get(e.code),
   vm:{pc:0,stack:[],vars:{},cycles:0,halted:false,line:1},reloading:0,scanAngle:0,scanWidth:0,scanFlash:0,turret:0,fireFlash:0,hitFlash:0,scans:0,shots:0,forecasts:0,echoes:[],damageDealt:0,eliminated:0,active:0,last:'Ready'
 }});
 return {seed,random,bots,tick:0,round:0,projectiles:[],events:[],history:[],over:false,winner:null,reason:null,emptyQuietTicks:0};
}
function signal(m,type,b,extra={}){
 const e={type,id:b.id,name:b.name,tick:m.tick,...extra};m.events.push(e);
 if(type!=='scan'&&type!=='drive'){m.history.push(e);if(m.history.length>120)m.history.shift()}
}
function builtin(m,b,name,args){
 switch(name){
 case 'scan':{const d=norm(args[0]),w=clamp(Math.abs(args[1]),1,45);b.scanAngle=d;b.scanWidth=w;b.scanFlash=8;b.scans++;let nearest=Infinity;
 let nearby=m.largeScanCache?.[b.id];
 if(m.largeScanCache&&!nearby){nearby=[];for(const other of m.bots){if(!other.alive||other===b)continue;const r=dist(b,other);if(r<100)nearby.push(norm(Math.atan2(other.y-b.y,other.x-b.x)*180/Math.PI),r)}m.largeScanCache[b.id]=nearby;}
 if(nearby){for(let i=0;i<nearby.length;i+=2)if(nearby[i+1]<nearest&&diff(nearby[i],d)<=w)nearest=nearby[i+1];}
 else for(const other of m.bots){if(!other.alive||other===b)continue;const a=norm(Math.atan2(other.y-b.y,other.x-b.x)*180/Math.PI);if(diff(a,d)<=w&&dist(b,other)<nearest)nearest=dist(b,other)}
 const result=nearest<100?Math.round(nearest):0;
 // Keep only a coarse estimate derived from the toy scan itself, never the other robot's state.
 if(result && w<=6){
   const grid={x:Math.round((b.x+Math.cos(rad(d))*result)/2)*2,y:Math.round((b.y+Math.sin(rad(d))*result)/2)*2,tick:m.tick};
   if(b.echoes.length && b.echoes.at(-1).tick===m.tick)b.echoes[b.echoes.length-1]=grid;
   else b.echoes.push(grid);
   if(b.echoes.length>2)b.echoes.shift();
 }
 b.last=result?'Scan: echo':'Scan: clear';signal(m,'scan',b,{result});return result}
 case 'drive':b.desired=norm(args[0]);b.throttle=clamp(args[1],0,100);b.last='Drive '+b.throttle+'%';return 1;
 case 'cannon':{if(b.reloading||b.active>=2)return 0;
 const d=norm(args[0]),r=clamp(args[1],0,90);if(r<1)return 0;
 b.turret=d;b.fireFlash=4;b.reloading=RELOAD;b.shots++;b.active++;b.last='Energy pulse';
 // A game token moves between two board positions; no physical ballistics.
 const tx=clamp(b.x+Math.cos(rad(d))*r,0,100),ty=clamp(b.y+Math.sin(rad(d))*r,0,100);
 m.projectiles.push({owner:b.id,x:b.x,y:b.y,sx:b.x,sy:b.y,tx,ty,age:0,life:Math.max(3,Math.ceil(r/4))});signal(m,'fire',b);return 1}
 case 'forecast_pulse':{
 // A strictly fictional board-cell prediction from the last two narrow virtual echoes.
 // No real-world sensor, targeting interface, or physical ballistics model.
 const [older,now]=b.echoes;
 if(b.echoes.length!==2 || m.tick-now.tick>2)return 0;
 const span=now.tick-older.tick;
 if(span<2||span>45)return 0;
 const dx=now.x-older.x,dy=now.y-older.y;
 if(Math.hypot(dx,dy)>span*0.72+6)return 0; // discard unrelated/ambiguous game echoes
 const travel=Math.max(3,Math.ceil(Math.hypot(now.x-b.x,now.y-b.y)/4));
 const futureX=clamp(now.x+clamp(dx/span,-0.72,0.72)*travel,3,97),futureY=clamp(now.y+clamp(dy/span,-0.72,0.72)*travel,3,97);
 const length=Math.hypot(futureX-b.x,futureY-b.y);if(length>90||length<1)return 0;
 const accepted=builtin(m,b,'cannon',[Math.atan2(futureY-b.y,futureX-b.x)*180/Math.PI,length]);
 if(accepted){b.forecasts++;b.last='Predicted game pulse';m.events.at(-1).forecast=true;}
 return accepted;
 }
 case 'fuel':return Math.floor(b.fuel+1e-9);case 'damage':return 100-b.health;case 'loc_x':return Math.round(b.x);case 'loc_y':return Math.round(b.y);case 'speed':return Math.round(b.velocity*100);case 'heading':return Math.round(b.angle);
 case 'rand':return Math.floor(m.random()*Math.max(1,Math.min(1000000,Math.abs(args[0]))));case 'abs':return Math.abs(args[0]);case 'sqrt':return Math.floor(Math.sqrt(Math.max(0,args[0])));
 default:return 0;
 }
}
function bin(o,a,b){switch(o){case '+':return a+b;case '-':return a-b;case '*':return a*b;case '/':return b?Math.trunc(a/b):0;case '%':return b?a%b:0;case '<':return +(a<b);case '>':return +(a>b);case '<=':return +(a<=b);case '>=':return +(a>=b);case '==':return +(a===b);case '!=':return +(a!==b);case '&&':return +(!!a&&!!b);case '||':return +(!!a||!!b);default:return 0}}
function instruction(m,b){
 const v=b.vm;v.cycles++;
 if(v.halted)return;
 const cmd=b.code[v.pc++];if(!cmd){v.halted=true;return}
 v.line=cmd.line;const s=v.stack,push=x=>s.push(Number.isFinite(x)?Math.trunc(clamp(x,-2147483648,2147483647)):0);
 switch(cmd.op){case 'PUSH':push(cmd.a);break;case 'LOAD':push(v.vars[cmd.a]||0);break;case 'STORE':v.vars[cmd.a]=s.pop()||0;break;case 'POP':s.pop();break;case 'UN':{let a=s.pop();push(cmd.a==='-'?-a:+!a);break}case 'BIN':{let r=s.pop(),l=s.pop();push(bin(cmd.a,l,r));break}
 case 'JMP':v.pc=cmd.a;break;case 'JZ':if(!s.pop())v.pc=cmd.a;break;case 'CALL':{let args=s.splice(s.length-cmd.b,cmd.b);push(builtin(m,b,cmd.a,args));break}case 'HALT':v.halted=true;b.throttle=0;break}
 if(s.length>256){v.halted=true;b.last='Stack limit'}
}
function hurt(m,b,amount,owner,x,y){
 if(!b.alive)return;
 const n=Math.min(b.health,Math.round(amount));if(n<=0)return;
 b.health-=n;b.hitFlash=7;b.last='Damage −'+n;
 if(owner!==null&&owner!==b.id)m.bots[owner].damageDealt+=n;
 signal(m,'hit',b,{amount:n,x,y});
 if(b.health<=0){b.alive=false;b.throttle=0;b.effectiveThrottle=0;b.velocity=0;b.eliminated=m.tick;signal(m,'destroy',b,{x:b.x,y:b.y})}
}
export function step(m){
 if(m.over)return;
 m.events=[];
 m.largeScanCache=m.bots.length>32?[]:null;
 for(let r=0;r<SLOTS;r++){for(const bot of m.bots)if(bot.alive)instruction(m,bot);m.round++}
 m.largeScanCache=null;
 m.tick++;
 for(const b of m.bots){
 if(b.reloading)b.reloading--;b.scanFlash=Math.max(0,b.scanFlash-1);b.fireFlash=Math.max(0,b.fireFlash-1);b.hitFlash=Math.max(0,b.hitFlash-1);
 if(!b.alive)continue;
 if(m.tick===1)b.desired=b.angle;
 let turn=((b.desired-b.angle+540)%360)-180;b.angle=norm(b.angle+clamp(turn,-18,18));
 // A game resource, not a physical energy or propulsion model.
 const available=b.fuel+FUEL_RECHARGE;
 const paidThrottle=Math.min(b.throttle,100*available);
 b.effectiveThrottle=available>0?paidThrottle:Math.min(b.throttle,EMPTY_CRAWL);
 b.fuel=clamp(available-paidThrottle/100,0,FUEL_CAPACITY);
 if(b.fuel<1e-9)b.fuel=0;
 b.velocity+=(b.effectiveThrottle/100*0.72-b.velocity)*0.18;
 let x=b.x+Math.cos(rad(b.angle))*b.velocity,y=b.y+Math.sin(rad(b.angle))*b.velocity;
 if(x<3||x>97||y<3||y>97){b.velocity*=0.3;b.desired=norm(b.angle+130);b.last='Boundary'}
 b.x=clamp(x,3,97);b.y=clamp(y,3,97);
 }
 for(const p of m.projectiles){
 p.age++;const t=p.age/p.life;p.x=p.sx+(p.tx-p.sx)*t;p.y=p.sy+(p.ty-p.sy)*t;
 if(p.age>=p.life){
 let owner=m.bots[p.owner];owner.active=Math.max(0,owner.active-1);signal(m,'impact',owner,{x:p.tx,y:p.ty});
 for(const b of m.bots){let d=dist(b,{x:p.tx,y:p.ty});if(d<=7)hurt(m,b,30*(1-d/8),p.owner,p.tx,p.ty)}
 }
 }
 m.projectiles=m.projectiles.filter(p=>p.age<p.life);
 const alive=m.bots.filter(b=>b.alive);
 // End a depleted-board stalemate only after a full quiet interval; any loss of integrity resets it.
 const depleted=alive.length>1&&alive.every(b=>b.fuel===0);
 m.emptyQuietTicks=depleted&&!m.events.some(e=>e.type==='hit')?m.emptyQuietTicks+1:0;
 if(alive.length<=1||m.tick>=LIMIT||m.emptyQuietTicks>=STALEMATE_TICKS){
  m.over=true;m.reason=alive.length<=1?'last-robot':m.tick>=LIMIT?'time-limit':'stalemate';
  const rank=[...alive].sort((a,b)=>b.health-a.health);
  m.winner=rank.length===1?rank[0].id:rank.length>1&&rank[0].health>rank[1].health?rank[0].id:null;
 }
}
export function result(m){return {tick:m.tick,winner:m.winner,over:m.over,reason:m.reason,bots:m.bots.map(b=>({name:b.name,health:b.health,fuel:Math.round(b.fuel*100)/100,cycles:b.vm.cycles,scans:b.scans,shots:b.shots,forecasts:b.forecasts,damage:b.damageDealt}))}}
