// Original, educational game implementation. All quantities are fictional arena units.
export const ARENA=100, SLOTS=60, RELOAD=15, LIMIT=2200;
export const MAX_MATCH_ROBOTS=1000;
// Abstract game resource: all bots have the same fictional energy budget.
export const FUEL_CAPACITY=100, FUEL_RECHARGE=0, EMPTY_CRAWL=5, STALEMATE_TICKS=100, SPEC_VERSION="neon-1.3";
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
   id:i,name:e.name,x,y,angle:Math.floor(random()*360),desired:0,velocity:0,throttle:0,effectiveThrottle:0,fuel:FUEL_CAPACITY,health:100,alive:true,code:compiled.get(e.code),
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
