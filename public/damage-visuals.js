// Cosmetic canvas effects for the neon arena. They only read display state.
// Use deterministic variation so a paused or stepped match does not flicker.
const TAU=Math.PI*2;
function rand(seed){let h=Math.imul(seed|0,0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b);return ((h^(h>>>16))>>>0)/4294967296}
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
export function damageLevel(hp){return hp<=25?3:hp<=50?2:hp<100?1:0}
function dot(ctx,x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
export function drawDamageSmoke(ctx,x,y,r,hp,heading,tick,id,detail=true){
 const level=damageLevel(hp);if(level<2||!detail||r<8)return;
 ctx.save();ctx.translate(x,y);const a=heading*Math.PI/180,backX=-Math.cos(a),backY=-Math.sin(a);
 for(let i=0;i<(level===3?5:3);i++){
  const phase=((tick+i*5+id*3)%25+25)%25/25;
  const seed=id*211+i*17,side=(rand(seed)-.5)*r*.55;
  const distance=r*(.55+phase*2.1);
  ctx.globalAlpha=(1-phase)*(level===3?.44:.29);
  dot(ctx,backX*distance-backY*side,backY*distance+backX*side,r*(.19+phase*.37),'#a7b0c5');
 }
 ctx.restore();
}
export function drawDamageWear(ctx,r,hp,id,tick){
 const level=damageLevel(hp);if(!level||r<8)return;
 ctx.save();ctx.shadowBlur=0;
 // Isolated chipped panels stay inside the colored hull.
 ctx.beginPath();ctx.moveTo(r*.99,0);ctx.lineTo(r*.53,-r*.46);ctx.lineTo(-r*.79,-r*.77);ctx.lineTo(-r*.9,0);ctx.lineTo(-r*.79,r*.77);ctx.lineTo(r*.53,r*.46);ctx.closePath();ctx.clip();
 const count=level===1?Math.max(1,Math.min(3,Math.ceil((100-hp)/16))):level===2?4:6;
 for(let i=0;i<count;i++){
  const seed=(id+1)*413+i*113;
  const x=r*(-.67+rand(seed)*1.28),y=r*(rand(seed+1)>.5?1:-1)*(.29+rand(seed+2)*.30),s=r*(.12+rand(seed+3)*.15);
  ctx.fillStyle='#151925';ctx.beginPath();ctx.moveTo(x-s,y-s*.45);ctx.lineTo(x+s*.55,y-s);ctx.lineTo(x+s,y+s*.2);ctx.lineTo(x-s*.12,y+s*.64);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#bdc2cd';ctx.globalAlpha=.75;ctx.lineWidth=Math.max(1,r*.042);ctx.beginPath();ctx.moveTo(x-s,y-s*.45);ctx.lineTo(x+s*.55,y-s);ctx.stroke();ctx.globalAlpha=1;
 }
 if(level===3){
  // A glowing, irregular seam flickers as the integrity drops.
  ctx.globalAlpha=.5+.4*rand(id*113+Math.floor(tick/3));ctx.strokeStyle='#ffae63';ctx.lineWidth=Math.max(1.3,r*.065);
  ctx.beginPath();ctx.moveTo(-r*.72,-r*.43);ctx.lineTo(-r*.48,-r*.24);ctx.lineTo(-r*.29,-r*.44);ctx.lineTo(-r*.13,-r*.28);ctx.stroke();
 }
 ctx.restore();
}
export function drawHitSparks(ctx,x,y,r,hitFlash,id,detail=true){
 if(hitFlash<=0||!detail||r<8)return;
 const f=clamp(hitFlash/7,0,1),progress=1-f;
 ctx.save();ctx.translate(x,y);ctx.globalAlpha=f;
 ctx.strokeStyle='#ff9e65';ctx.lineWidth=Math.max(1,r*.065);ctx.beginPath();ctx.arc(0,0,r*(1.23+progress*.33),0,TAU);ctx.stroke();
 for(let i=0;i<7;i++){
  const angle=rand(id*149+i*67)*TAU,dx=Math.cos(angle),dy=Math.sin(angle),dist=r*(1.0+progress*.85+rand(id*41+i)*.4);
  ctx.strokeStyle=i%3===0?'#fff0ae':'#ffb46c';ctx.lineWidth=Math.max(1,r*.05);
  ctx.beginPath();ctx.moveTo(dx*dist,dy*dist);ctx.lineTo(dx*(dist+r*.20),dy*(dist+r*.20));ctx.stroke();
 }
 ctx.restore();
}
export function drawArcadeBurst(ctx,x,y,age,scale,seed,detailed=true){
 if(age<0||age>=7)return;
 const p=age/7,fade=1-p,R=Math.max(3,(2+age*.85)*scale);
 ctx.save();ctx.translate(x,y);
 // A hot core and orange afterglow make the recorded impact easier to see.
 if(detailed){
  ctx.globalAlpha=fade*.82;const g=ctx.createRadialGradient(0,0,0,0,0,R*.93);
  g.addColorStop(0,'#fffbd8');g.addColorStop(.18,'#ffe78f');g.addColorStop(.42,'#ffad4a');g.addColorStop(.72,'#f85b29a0');g.addColorStop(1,'#ff662200');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R*.93,0,TAU);ctx.fill();
  if(age<=2){ctx.globalAlpha=fade*.95;dot(ctx,0,0,Math.max(2,R*.24),'#fff9e1')}
  for(let i=0;i<12;i++){
   const angle=rand(seed+i*97)*TAU,dist=R*(.45+rand(seed+i*83+5)*.58),dx=Math.cos(angle),dy=Math.sin(angle);
   const length=Math.max(2,scale*(.28+fade*.4));ctx.globalAlpha=fade*(.55+rand(seed+i*7)*.4);ctx.strokeStyle=i%3===0?'#fff5bc':'#ffad6b';ctx.lineWidth=Math.max(1,Math.min(3,scale*.2));ctx.beginPath();ctx.moveTo(dx*dist,dy*dist);ctx.lineTo(dx*(dist+length),dy*(dist+length));ctx.stroke();
  }
 }else{ctx.globalAlpha=fade*.28;dot(ctx,0,0,R,'#ffad4a')}
 ctx.globalAlpha=fade*.95;ctx.strokeStyle='#ffbc79';ctx.lineWidth=Math.max(1.5,Math.min(4,scale*.28));ctx.beginPath();ctx.arc(0,0,R,0,TAU);ctx.stroke();
 ctx.globalAlpha=fade*.35;ctx.strokeStyle='#fff1bf';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,R*.7,0,TAU);ctx.stroke();
 ctx.restore();
}
