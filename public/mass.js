import {drawHoverIcon} from './rocket-visuals.js';
import {drawDamageSmoke,drawDamageWear,drawHitSparks,drawArcadeBurst} from './damage-visuals.js';
import {placeLabels} from './arena-labels.js';
import {createArenaSound} from './arena-sound.js';
import {compile,MAX_MATCH_ROBOTS,SPEC_VERSION} from './simulation.js';
import {BOT_CATALOG,COLORS} from './bot-catalog.js';
import {populateOptions} from './ui-selectors.js';
import {normalizeSeed,newGameSeed,wantsPremiumRenderer} from './arena-settings.js';
import {countRobots,normalizeCount,presetLineup,addPreset,expandLineup} from './lineup.js';
const $=id=>document.getElementById(id),canvas=$('massCanvas'),ctx=canvas.getContext('2d');
let lineup=presetLineup(),worker=null,playing=false,state=null,entries=null,entrySeed=0,seq=0;
const hue=i=>COLORS[i]||`hsl(${Math.round((i*137.508)%360)},80%,64%)`;
let mapZoom=1,mapX=50,mapY=50,drag=null;
const premiumCanvas=$('premiumCanvas'),premiumViewport=$('massViewport');
let premiumRenderer=null,premiumLoading=false,premiumFailed=false;
function switchPremium(on){premiumCanvas.hidden=!on;premiumViewport.classList.toggle('premium-active',on)}
function failPremium(){premiumFailed=true;premiumRenderer=null;switchPremium(false);if(!$('arenaScreen').hidden)drawMap()}
function ensurePremium(){
 if(premiumRenderer||premiumLoading||premiumFailed)return;
 premiumLoading=true;import('./overhead-3d.js').then(({createOverhead3D})=>{
  if(premiumFailed)return;premiumRenderer=createOverhead3D(premiumCanvas,failPremium);
 }).catch(()=>{premiumFailed=true;premiumRenderer=null}).finally(()=>{premiumLoading=false;draw()});
}

const sound=createArenaSound();let soundOn=true,follow=null;
function updateTotal(){const n=countRobots(lineup);$('total').textContent=`${n.toLocaleString()} robots / ${MAX_MATCH_ROBOTS.toLocaleString()} max`;$('setup').disabled=n<2||n>MAX_MATCH_ROBOTS;return n;}
function renderLineup(){const host=$('lineup');host.replaceChildren();lineup.forEach((r,i)=>{const row=document.createElement('div');row.className='mass-row';const title=document.createElement('strong');title.textContent=r.name;const tag=document.createElement('small');tag.textContent=r.kind;title.append(tag);let qty=document.createElement('input');qty.type='number';qty.min=0;qty.max=MAX_MATCH_ROBOTS;qty.value=r.qty;qty.setAttribute('aria-label',r.name+' number of copies');qty.inputMode='numeric';qty.step=1;qty.oninput=()=>{r.qty=normalizeCount(qty.value);updateTotal()};qty.onchange=()=>{qty.value=r.qty;};const del=document.createElement('button');del.className='secondary';del.textContent='×';del.setAttribute('aria-label','Remove '+r.name);del.onclick=()=>{lineup.splice(i,1);renderLineup()};row.append(title,qty,del);host.append(row);});updateTotal()}
function add(r,kind,render=true){if(lineup.length>=MAX_MATCH_ROBOTS)throw Error('Lineup has 1,000 distinct programs. Remove one before adding more.');compile(r.code);lineup.push({name:r.name,code:r.code,kind,qty:1,key:'custom-'+ ++seq});if(render)renderLineup()}
$('stockLineup').onclick=()=>{lineup=presetLineup();$('quickSize').value=countRobots(lineup);renderLineup();$('setup-status').textContent='Restored six default starters. SharpShooter is optional.';};
function chooseSeed(){entrySeed=$('randomSeed').checked?newGameSeed(entrySeed):normalizeSeed($('massSeed').value);$('massSeed').value=entrySeed;$('matchSeedLabel').textContent='Seed '+entrySeed;return entrySeed}
$('randomSeed').onchange=()=>{$('massSeed').disabled=$('randomSeed').checked};
function showSettings(open){
 if(open&&playing){playing=false;sound.setRunning(false);worker?.postMessage({type:'pause'});}
 $('arenaScreen').hidden=open;$('settingsScreen').hidden=!open;$('openSettings').setAttribute('aria-expanded',String(open));
 $('openSettings').textContent=open?'← Arena':'⚙ Settings';
 if(!open&&state)draw();
 if(typeof window!=='undefined')window.scrollTo({top:0,behavior:'auto'});
}
$('openSettings').onclick=()=>showSettings($('settingsScreen').hidden);
$('closeSettings').onclick=()=>showSettings(false);
function notice(message){$('arenaNotice').hidden=!message;$('arenaNotice').textContent=message||'';}
$('balanced').onclick=()=>{const n=normalizeCount($('quickSize').value,2);$('quickSize').value=n;lineup=presetLineup(n);renderLineup();$('setup-status').textContent='Evenly mixed '+n+' preset copies.';};$('clear').onclick=()=>{lineup=presetLineup().map(r=>({...r,qty:0}));renderLineup();$('setup-status').textContent='Lineup cleared. Set quantities or add copies.';};
$('addPreset').onclick=()=>{try{const qty=normalizeCount($('presetQty').value,1);$('presetQty').value=qty;addPreset(lineup,Number($('presetChoice').value),qty);renderLineup();$('setup-status').textContent='Added '+qty+' copies.';}catch(e){$('setup-status').textContent=e.message;}};
$('loadSaved').onclick=async()=>{const host=$('savedChoices');host.replaceChildren();try{const res=await fetch('/api/workspace',{credentials:'same-origin',cache:'no-store'}),data=await res.json();if(!res.ok)throw Error(data.error||'Workspace unavailable');if(!data.signedIn){$('savedStatus').textContent='Sign in on the robot workshop first.';return}$('savedStatus').textContent=data.robots.length?`${data.robots.length} private saved programs`:'No saved robots. Create one in the workshop.';for(const r of data.robots){const row=document.createElement('div');row.className='mass-choice';const label=document.createElement('span');label.textContent=r.name;const btn=document.createElement('button');btn.className='secondary';btn.textContent='Add';btn.onclick=()=>{try{add(r,'Saved robot')}catch(e){$('savedStatus').textContent=e.message}};row.append(label,btn);host.append(row)}}catch(e){$('savedStatus').textContent=e.message}};
$('massFile').onchange=async()=>{let ok=0,errors=[];for(const file of $('massFile').files){try{if(file.size>100000)throw Error('File too large');const r=JSON.parse(await file.text());if(r.format!=='neon-robot-v1'||typeof r.name!=='string'||r.name.length>18||typeof r.code!=='string')throw Error('Not a robot JSON file');add(r,'Imported robot',false);ok++}catch(e){errors.push(file.name+': '+e.message)}}renderLineup();$('setup-status').textContent=`Imported ${ok}. ${errors.join('; ')}`;$('massFile').value=''};
// The renderer only consumes the existing game's display state. It never changes the simulation.
function draw(){if($('arenaScreen').hidden)return;drawMap()}
let drawQueued=false;
function queueArenaDraw(){if(drawQueued)return;drawQueued=true;requestAnimationFrame(()=>{drawQueued=false;draw()})}
function drawMap(){
 if(follow!==null&&state){const p=state.positions.find(p=>p[3]===follow);if(p){mapX=p[0];mapY=p[1];}}
 const w=canvas.width,h=canvas.height,scale=(Math.min(w,h)-40)/100*mapZoom,px=x=>w/2+(x-mapX)*scale,py=y=>h/2+(y-mapY)*scale;
 const bx=px(0),by=py(0),side=100*scale;
 const n=state?.total||0,large=$('bigModels').checked,uiScale=Math.max(1,w/(canvas.clientWidth||w)),size=(n<=32?34*Math.min(1.35,uiScale):n<=100?19:n<=250?11:6)*(large?1:.62)*mapZoom,r=Math.max(2,Math.min(76,size));
 const want3d=wantsPremiumRenderer($('rendererChoice').value,n,!premiumFailed);let use3d=false;
 if(want3d){if(!premiumRenderer)ensurePremium();else try{premiumRenderer.render(state,entries,hue,{w,h,scale,mapX,mapY,r,cssWidth:canvas.clientWidth});use3d=true}catch{premiumFailed=true;premiumRenderer=null}}
 switchPremium(use3d);
 $('viewStatus').textContent=use3d?'Premium 3D · fixed overhead · drag to pan · + / − to zoom':n>16?'Large match · 2D overhead · zoom for detail':premiumFailed?'2D overhead · WebGL unavailable · drag to pan':'Overhead · drag to pan · zoom with + and −';
 ctx.clearRect(0,0,w,h);
 if(!use3d){
 ctx.fillStyle='#070918';ctx.fillRect(0,0,w,h);
 ctx.save();ctx.beginPath();ctx.rect(bx,by,side,side);ctx.clip();
 const bg=ctx.createRadialGradient(px(50),py(50),0,px(50),py(50),70*scale);bg.addColorStop(0,'#202342');bg.addColorStop(.7,'#10152d');bg.addColorStop(1,'#090d20');ctx.fillStyle=bg;ctx.fillRect(bx,by,side,side);
 for(let x=0;x<10;x++)for(let y=0;y<10;y++)if((x+y)%2===0){ctx.fillStyle='#ffffff05';ctx.fillRect(px(x*10),py(y*10),10*scale,10*scale)}
 ctx.strokeStyle='#4758865c';ctx.lineWidth=1;
 for(let i=0;i<=10;i++){ctx.beginPath();ctx.moveTo(px(i*10),by);ctx.lineTo(px(i*10),by+side);ctx.moveTo(bx,py(i*10));ctx.lineTo(bx+side,py(i*10));ctx.stroke()}
 ctx.strokeStyle='#74b9fa29';ctx.lineWidth=2;for(const ring of [12,25,40]){ctx.beginPath();ctx.arc(px(50),py(50),ring*scale,0,Math.PI*2);ctx.stroke()}
 ctx.strokeStyle='#69d5ff50';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px(48),py(50));ctx.lineTo(px(52),py(50));ctx.moveTo(px(50),py(48));ctx.lineTo(px(50),py(52));ctx.stroke();
 ctx.restore();
 ctx.save();ctx.strokeStyle='#6db7ff88';ctx.shadowColor='#54b8ff';ctx.shadowBlur=11;ctx.lineWidth=3;ctx.strokeRect(bx,by,side,side);ctx.shadowBlur=0;ctx.strokeStyle='#a5f3ff';ctx.lineWidth=4;for(const [x,y,sx,sy] of [[bx,by,1,1],[bx+side,by,-1,1],[bx,by+side,1,-1],[bx+side,by+side,-1,-1]]){ctx.beginPath();ctx.moveTo(x+sx*25,y);ctx.lineTo(x,y);ctx.lineTo(x,y+sy*25);ctx.stroke()}ctx.restore();
 }
 if(!state)return;
 if($('showScans').checked){ctx.save();ctx.beginPath();ctx.rect(bx,by,side,side);ctx.clip();for(const [x,y,hp,id,a,turret,angle,width,flash] of state.positions){if(!hp||!flash||(n>32&&follow!==id))continue;const u=px(x),v=py(y),radius=47*scale,start=(angle-width)*Math.PI/180,end=(angle+width)*Math.PI/180;const color=hue(entries[id].group);ctx.fillStyle=color;ctx.globalAlpha=.12;ctx.beginPath();ctx.moveTo(u,v);ctx.arc(u,v,radius,start,end);ctx.closePath();ctx.fill();ctx.globalAlpha=.55;ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.stroke();}ctx.restore()}
 // Effects display recorded arcade impacts only; keep the expensive detail bounded in large matches.
 const impacts=state.impacts||[],burstDetail=n<=32&&impacts.length<=40;
 ctx.save();ctx.beginPath();ctx.rect(bx,by,side,side);ctx.clip();
 for(const [x,y,tick] of impacts){const age=state.tick-tick;if(age>=7)continue;drawArcadeBurst(ctx,px(x),py(y),age,scale,(x*31+y*53+tick*17)|0,burstDetail);}
 ctx.restore();
 const labels=[];
 for(const [x,y,hp,id,a,turret,scanAngle,scanWidth,scanFlash,fireFlash,hitFlash,velocity,throttle] of state.positions){
  if(hp<=0)continue;const u=px(x),v=py(y),color=hue(entries[id].group);if(u<-r*4||v<-r*4||u>w+r*4||v>h+r*4)continue;
  const damageDetail=n<=32||follow===id;
  drawDamageSmoke(ctx,u,v,r,hp,a,state.tick,id,damageDetail);
  if(!use3d){
  ctx.save();ctx.translate(u,v);ctx.rotate(a*Math.PI/180);ctx.globalAlpha=.7+.3*hp/100;
  if(n<=32){ctx.shadowColor=color;ctx.shadowBlur=8;}drawHoverIcon(ctx,r,color,throttle,true,hitFlash>0,r>=8);if(damageDetail)drawDamageWear(ctx,r,hp,id,state.tick);ctx.restore();if(r<8)continue;
  ctx.save();ctx.translate(u,v);ctx.rotate(turret*Math.PI/180);ctx.fillStyle='#222e49';ctx.beginPath();ctx.arc(0,0,r*.47,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#a6b8d8';ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle=color;ctx.fillRect(0,-r*.13,r*1.48,r*.26);ctx.fillStyle='#d0e5f7';ctx.fillRect(r*1.28,-r*.22,r*.3,r*.44);
  if(fireFlash>0){ctx.fillStyle='#fff6b5';ctx.shadowColor='#ffd45f';ctx.shadowBlur=14;ctx.beginPath();ctx.arc(r*1.72,0,r*.25,0,Math.PI*2);ctx.fill()}ctx.restore();
  }
  if(r<8)continue;
  drawHitSparks(ctx,u,v,r,hitFlash,id,damageDetail);
  if(n<=32||r>=23||follow===id){ctx.fillStyle='#080f20';ctx.fillRect(u-r,v+r*1.15,r*2,4*uiScale);ctx.fillStyle=hp<=30?'#ff866d':color;ctx.fillRect(u-r,v+r*1.15,r*2*hp/100,4*uiScale)}
  if($('showNames').checked&&(n<=32||follow===id)){const font=Math.max(14,11*uiScale);ctx.font='700 '+font+'px system-ui';const name=entries[id].name;labels.push({id,name,color,body:{left:u-r*1.7,right:u+r*1.7,top:v-r*1.35,bottom:v+r*1.6},w:Math.min(240,ctx.measureText(name).width+14*uiScale),h:font+7*uiScale,font});}
 }
 ctx.save();for(const [x,y] of state.tokens){const rr=Math.max(2,Math.min(7,mapZoom*3));ctx.fillStyle='#fff5b8';ctx.shadowColor='#ffd65a';ctx.shadowBlur=11;ctx.beginPath();ctx.arc(px(x),py(y),rr,0,Math.PI*2);ctx.fill()}ctx.restore();
 const positions=placeLabels(labels,w,h);labels.forEach((l,i)=>{const p=positions[i];if(!p)return;ctx.save();ctx.fillStyle='#080d20e8';ctx.fillRect(p.left,p.top,l.w,l.h);ctx.strokeStyle=l.color;ctx.lineWidth=1.5;ctx.strokeRect(p.left,p.top,l.w,l.h);ctx.font='700 '+l.font+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f1f8ff';ctx.fillText(l.name,p.left+l.w/2,p.top+l.h/2,l.w-7);ctx.restore()});
}
function zoomBy(f){mapZoom=Math.max(1,Math.min(8,mapZoom*f));clampMap();drawMap()}
function clampMap(){const d=50/mapZoom;mapX=Math.max(d,Math.min(100-d,mapX));mapY=Math.max(d,Math.min(100-d,mapY))}
$('rendererChoice').onchange=draw;$('bigModels').onchange=draw;$('showNames').onchange=draw;$('showScans').onchange=draw;
$('followBot').onchange=()=>{follow=$('followBot').value===''?null:Number($('followBot').value);mapZoom=follow===null?1:2.5;if(follow===null)mapX=mapY=50;draw()};
$('massSound').onclick=async()=>{soundOn=!soundOn;sound.setEnabled(soundOn);$('massSound').textContent=soundOn?'♫ Sound on':'♫ Sound off';$('massSound').setAttribute('aria-pressed',soundOn);if(soundOn){if(await sound.unlock())sound.test();else notice('Audio was not available. Check device sound settings, then tap Sound again.')}};$('viewZoomOut').onclick=()=>zoomBy(1/1.25);$('viewZoomIn').onclick=()=>zoomBy(1.25);$('viewFit').onclick=()=>{follow=null;$('followBot').value='';mapZoom=1;mapX=mapY=50;draw()};canvas.addEventListener('wheel',e=>{e.preventDefault();zoomBy(Math.exp(-e.deltaY*.001))},{passive:false});canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)};canvas.onpointermove=e=>{if(!drag)return;const s=(canvas.clientWidth-40*canvas.clientWidth/canvas.width)/100*mapZoom;mapX-=(e.clientX-drag.x)/s;mapY-=(e.clientY-drag.y)/s;clampMap();drag={x:e.clientX,y:e.clientY};drawMap()};canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
function drawBroadcast(s){
 const rank=s.stats.map((b,i)=>({...b,i})).sort((a,b)=>b.health-a.health||b.score-a.score||a.i-b.i);
 const host=$('massRank');host.replaceChildren();
 for(const b of rank.slice(0,50)){
  const card=document.createElement('div');card.className='roster-card'+(b.health?'':' eliminated');card.style.setProperty('--bot-color',hue(entries[b.i].group));card.dataset.bot=String(b.i);
  const top=document.createElement('div');top.className='roster-top';const name=document.createElement('strong');name.textContent=b.name;const score=document.createElement('span');score.className='roster-score';score.textContent=b.health?'SCORE '+b.score:'OUT · '+b.score;top.append(name,score);
  const meters=document.createElement('div');meters.className='roster-meters';
  for(const [label,value,kind] of [['HP',b.health,'hp'],['DRIVE',Math.round(b.drive||0),'drive']]){
   const meter=document.createElement('div');meter.className='roster-meter '+kind;const line=document.createElement('div');line.className='meter-label';const caption=document.createElement('span');caption.textContent=label;const num=document.createElement('strong');num.textContent=value+'%';line.append(caption,num);
   const track=document.createElement('div');track.className='meter-track';const bar=document.createElement('div');bar.className='meter-fill';bar.style.width=Math.max(0,Math.min(100,value))+'%';track.append(bar);meter.append(line,track);meters.append(meter);
  }
  card.append(top,meters);host.append(card);
 }
 $('rankStatus').textContent=s.total<=50?s.total+' competitors':`Top 50 / ${s.total} · full export`;
 const feed=$('matchFeed');feed.replaceChildren();
 const recent=(s.feed||[]).slice().reverse().slice(0,6);
 if(!recent.length){const p=document.createElement('p');p.className='feed-empty';p.textContent='Waiting for first match event.';feed.append(p);}
 for(const event of recent){const row=document.createElement('div');row.className='feed-row '+event.type;const t=document.createElement('time');t.textContent='T'+event.tick;const label=document.createElement('span');label.textContent=(entries[event.id]?.name||'Bot')+' '+(event.type==='destroy'?'eliminated':'−'+event.amount+' HP');row.append(t,label);feed.append(row);}
}
function show(s){
 state=s;queueArenaDraw();sound.play(s.effects,Number($('massRate').value)===1);sound.setRunning(playing&&!s.over&&Number($('massRate').value)===1,s.stats.length?s.positions.reduce((sum,p)=>sum+(p[12]||0),0)/s.stats.length:0);
 $('living').textContent=`${s.living}/${s.total}`;$('massTick').textContent=s.tick;$('tickMs').textContent=s.count?(s.workMs/s.count).toFixed(1):'—';
 $('massState').textContent=s.over?((s.winner===null?'MATCH DRAW':entries[s.winner].name+' WINS')+(s.reason==='stalemate'?' · STALEMATE':s.reason==='time-limit'?' · TIME LIMIT':'')):playing?'RUNNING':s.tick?'PAUSED':'READY';
 $('arenaScreen').classList.toggle('match-over',s.over);$('arenaScreen').classList.toggle('match-live',playing&&!s.over);
 if(s.over)playing=false;$('massPlay').textContent=s.over?'▶ Play again':playing?'Ⅱ Pause':s.tick?'▶ Resume':'▶ Start';$('massPlay').disabled=false;$('massStep').disabled=playing||s.over;$('massExport').disabled=!s.over;$('massReset').disabled=false;
 drawBroadcast(s);
}
function launch(startWhenReady=false){worker?.terminate();playing=false;state=null;notice('');$('massPlay').disabled=true;sound.setRunning(false);follow=null;$('followBot').replaceChildren();const whole=document.createElement('option');whole.value='';whole.textContent='Whole arena';$('followBot').append(whole);entries.forEach((e,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=e.name;$('followBot').append(o)});$('followBot').value='';mapX=mapY=50;mapZoom=1;const w=new Worker('./mass-worker.js',{type:'module'});worker=w;w.onmessage=({data:d})=>{if(worker!==w)return;if(d.type==='state'){show(d);if(startWhenReady){startWhenReady=false;startGame();}}else if(d.type==='error'){notice(d.message);$('setup-status').textContent=d.message;playing=false;sound.setRunning(false);$('massPlay').disabled=true}else if(d.type==='result'){const data={format:'neon-mass-results-v1',specVersion:SPEC_VERSION,seed:entrySeed,programs:entries.map(({name,code,group})=>({name,code,group})),...d.result,elapsedSimulationMs:d.elapsedSimulationMs};const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='neon-mass-results.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}};w.onerror=e=>{notice('Simulation failed: '+e.message);$('setup-status').textContent='Simulation failed: '+e.message;$('massPlay').disabled=true};w.postMessage({type:'init',entries,seed:entrySeed});$('setup-status').textContent=`Set up ${entries.length.toLocaleString()} virtual competitors. Lineup edits apply when you choose Apply lineup & return.`;}
function startGame(){if(!worker||!state||state.over)return;playing=true;if(soundOn)sound.unlock();worker.postMessage({type:'start',rate:Number($('massRate').value)});$('massPlay').textContent='Ⅱ Pause';$('massStep').disabled=true;}
$('setup').onclick=()=>{let n=updateTotal();if(n<2||n>MAX_MATCH_ROBOTS)return;entries=expandLineup(lineup);chooseSeed();launch();showSettings(false)};
$('massPlay').onclick=()=>{if(!worker||!state)return;if(state.over){if(soundOn)sound.unlock();chooseSeed();launch(true);return}if(!playing){startGame();return}playing=false;sound.setRunning(false);worker.postMessage({type:'pause'});$('massPlay').textContent='▶ Resume';$('massStep').disabled=false};
$('massStep').onclick=()=>{if(soundOn)sound.unlock();worker?.postMessage({type:'step'})};
$('massReset').onclick=()=>{if(entries){chooseSeed();launch()}};
$('massRate').onchange=()=>{if(Number($('massRate').value)!==1)sound.setRunning(false);worker?.postMessage({type:'rate',rate:Number($('massRate').value)})};
$('massExport').onclick=()=>worker?.postMessage({type:'result'});
populateOptions($('presetChoice'),BOT_CATALOG.map((p,index)=>[String(index),p.name==='SharpShooter'?'SharpShooter (optional)':p.name]));
renderLineup();entries=expandLineup(lineup);chooseSeed();launch();

