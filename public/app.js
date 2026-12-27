import * as THREE from './vendor/three.module.min.js';
import {addHoverShell,updatePlume,drawHoverIcon} from './rocket-visuals.js';
import {layout3DLabels} from './arena-labels.js';
import {PRESETS,COLORS,compile,newMatch,step,result,SLOTS,RELOAD,LIMIT,SPEC_VERSION,upgradeRoster} from './engine.js';
const $=id=>document.getElementById(id), rad=d=>d*Math.PI/180;
const PROFILES=[
 {title:'The Hunter',description:'Searches for virtual board echoes, checks a narrower sector and uses the existing game prediction option; approaches distant pieces faster and conserves fuel nearby.',speed:'10% searching · distance-based pursuit'},
 {title:'The Marksman',description:'Uses a broad game scan, followed by a narrower check. Two recent observations can produce a predicted board position; otherwise it uses the original game action.',speed:'100% throttle'},
 {title:'The Evader',description:'Keeps track of recent virtual board echoes and refines them with smaller sectors. Periodically checks the full board and uses short edge-avoidance checks. Saves finite game fuel by requesting less drive when opponents are farther away.',speed:'Distance-based throttle · 0–100%'},
 {title:'The Perimeter Runner',description:'Circles the fictional arena at a steady 50% cruise with a tighter five-unit turn margin. Observes only the inward game-board quadrant in corners and half-board along sides.',speed:'50% cruising throttle'},
 {title:'The Metronome',description:'User-contributed virtual arena program with a fixed-beat design. Original source and timing fillers are preserved.',speed:'100% throttle'},
 {title:'The Pinwheel',description:'A virtual board-game challenger with a distinctive looping movement pattern.',speed:'Dynamic throttle'},
 {title:'The Cornerman',description:'Moves into the nearest game-board corner, then follows a small looping route while observing a 90° inward sector.',speed:'50% approach · 100% corner loop'}
];
function updateProfile(){
 const p=PROFILES[selected],stock=$('code').value===PRESETS[selected].code;
 $('robotProfile').style.setProperty('--profile-color',COLORS[selected]);
 $('profileLabel').textContent=stock?'DEFAULT STRATEGY':'STOCK PROFILE · EDITED PROGRAM';
 $('profileTitle').textContent=p.title;
 $('profileDescription').textContent=p.description;
 $('profileSpeed').textContent=p.speed;
}

let roster=PRESETS.map(e=>({...e}));try{const x=JSON.parse(localStorage.getItem('neon-roster-v1'));if(Array.isArray(x)&&(x.length>=4&&x.length<=PRESETS.length)){x.forEach(e=>compile(e.code));roster=upgradeRoster(x.map(e=>({name:String(e.name).slice(0,18),code:e.code})));for(let i=roster.length;i<PRESETS.length;i++)roster.push({...PRESETS[i]});try{localStorage.setItem('neon-roster-v1',JSON.stringify(roster))}catch{}}}catch{}
let showNames=true;
let selected=0, matchEntries=roster.map(e=>({...e})), match=newMatch(matchEntries,42), running=false, speed=1, started=false, dirty=false, mode='orbit', angle=0.83, elevation=1.02, zoom=1.03, last=performance.now(), acc=0, lastUI=0, tournament=false, audioOn=true;
function seed(){return Math.max(1,Math.min(9999999,Math.trunc(Number($('seed').value)||42)))}
let scene,camera,renderer,baseCam,botViews=[],particles=[],orbs=[],fallback=null,drag=null;
const view=$('view3d'), labels=$('labels');
function mesh(geo,mat,x=0,y=0,z=0,parent=scene){let o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
const box=(w,h,d,mat,x,y,z,p)=>mesh(new THREE.BoxGeometry(w,h,d),mat,x,y,z,p);
const metal=new THREE.MeshStandardMaterial({color:0x314452,metalness:.72,roughness:.34}), dark=new THREE.MeshStandardMaterial({color:0x0c141b,metalness:.5,roughness:.55}), joint=new THREE.MeshStandardMaterial({color:0x657888,metalness:.7,roughness:.4});
function floorTexture(){const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.fillStyle='#182632';x.fillRect(0,0,1024,1024);
 for(let i=0;i<10;i++)for(let j=0;j<10;j++){x.fillStyle=(i+j)%2?'#1a2935':'#1c2d39';x.fillRect(i*102.4+2,j*102.4+2,99,99);x.strokeStyle='#0d1d27';x.lineWidth=1;x.strokeRect(i*102.4+5,j*102.4+5,92,92);x.fillStyle='#4c606e';x.fillRect(i*102.4+8,j*102.4+8,3,3);x.fillRect(i*102.4+91,j*102.4+91,3,3)}
 x.strokeStyle='#53717b';x.lineWidth=3;x.strokeRect(10,10,1004,1004);x.setLineDash([18,15]);x.beginPath();x.moveTo(512,0);x.lineTo(512,1024);x.moveTo(0,512);x.lineTo(1024,512);x.stroke();x.setLineDash([]);
 x.strokeStyle='#607984';x.lineWidth=2;for(let r of [102,204,306]){x.beginPath();x.arc(512,512,r,0,Math.PI*2);x.stroke()}x.fillStyle='#8ca0aa';x.font='bold 22px monospace';x.fillText('01',24,55);x.fillText('02',958,55);x.fillText('03',958,997);x.fillText('04',24,997);let t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function buildWorld(){
 scene=new THREE.Scene();scene.background=new THREE.Color(0x090f18);scene.fog=new THREE.Fog(0x090f18,170,280);
 renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.24;view.appendChild(renderer.domElement);
 camera=new THREE.OrthographicCamera(-70,70,50,-50,.1,350);
 scene.add(new THREE.HemisphereLight(0xc0e5ff,0x15212a,2.1));let sun=new THREE.DirectionalLight(0xe8f6ff,3.15);sun.position.set(38,90,-45);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-72;sun.shadow.camera.right=72;sun.shadow.camera.top=72;sun.shadow.camera.bottom=-72;sun.shadow.normalBias=.07;scene.add(sun);
 const blue=new THREE.DirectionalLight(0x50ddec,1.1);blue.position.set(-50,15,55);scene.add(blue);
 let f=mesh(new THREE.PlaneGeometry(100,100),new THREE.MeshStandardMaterial({map:floorTexture(),metalness:.22,roughness:.8}));f.rotation.x=-Math.PI/2;f.castShadow=false;
 const bottom=box(105,1.5,105,dark,0,-.85,0);bottom.castShadow=false;
 const edge=new THREE.MeshStandardMaterial({color:0x446879,metalness:.8,roughness:.35}), strip=new THREE.MeshStandardMaterial({color:0x487482,emissive:0x3ce7e3,emissiveIntensity:.55});
 for(const q of [-1,1]){box(105,2,1.8,edge,0,1,q*51);box(1.8,2,105,edge,q*51,1,0);box(104,.15,.3,strip,0,2.08,q*50.4);box(.3,.15,104,strip,q*50.4,2.08,0)}
 for(let i=-45;i<=45;i+=15)for(const side of [-1,1]){box(2.8,3,2.5,metal,i,1.5,side*51);box(2.5,3,2.8,metal,side*51,1.5,i);box(1.6,.3,1.6,strip,i,3.1,side*51);box(1.6,.3,1.6,strip,side*51,3.1,i)}
 // Four luminous corner launch pads; above-ground structures are decorative only.
 for(let i=0;i<4;i++){let x=[-32,32,32,-32][i],z=[-32,-32,32,32][i],m=new THREE.MeshBasicMaterial({color:COLORS[i],transparent:true,opacity:.25,side:THREE.DoubleSide});let ring=mesh(new THREE.RingGeometry(5.7,6,48),m,x,.018,z);ring.rotation.x=-Math.PI/2;}
 for(let i=0;i<roster.length;i++)botViews.push(makeRobot(COLORS[i],i));
 renderer.domElement.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId)});
 renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;mode='orbit';angle-=(e.clientX-drag.x)*.008;elevation=Math.max(.45,Math.min(1.52,elevation+(e.clientY-drag.y)*.006));drag={x:e.clientX,y:e.clientY};cameraButtons()});renderer.domElement.addEventListener('pointerup',()=>drag=null);renderer.domElement.addEventListener('pointercancel',()=>drag=null);
 renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.7,Math.min(2.4,zoom*Math.exp(e.deltaY*.001)))},{passive:false});new ResizeObserver(resize).observe(view);resize();
}
function makeRobot(color,i){
 let group=new THREE.Group();scene.add(group);const paint=new THREE.MeshStandardMaterial({color,metalness:.52,roughness:.28}), glow=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:1.7,metalness:.15,roughness:.3});
 const jet=addHoverShell(THREE,group,mesh,box,paint,glow,metal,dark,joint);
 let turret=new THREE.Group();turret.position.set(0,2.13,0);group.add(turret);mesh(new THREE.CylinderGeometry(1.08,1.35,.56,8),metal,0,0,0,turret);box(2.45,.52,.66,paint,1.30,.13,0,turret);box(.55,.7,.86,joint,2.57,.13,0,turret);box(.06,.37,.42,glow,2.87,.13,0,turret);
 let dish=new THREE.Group();dish.position.set(-1.18,2.06,0);group.add(dish);mesh(new THREE.CylinderGeometry(.16,.28,.48,8),joint,0,.22,0,dish);let panel=box(.24,.69,1.2,paint,0,.62,0,dish);box(.08,.48,.9,glow,.15,.62,0,dish);
 let flash=mesh(new THREE.SphereGeometry(.55,10,6),new THREE.MeshBasicMaterial({color:0xfff3b5,transparent:true,opacity:.95}),3.15,.14,0,turret);flash.visible=false;
 const radar=new THREE.Group();scene.add(radar);let cone=mesh(new THREE.CircleGeometry(47,50,-.25,.5),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.12,side:THREE.DoubleSide,depthWrite:false}),0,.05,0,radar);cone.rotation.x=-Math.PI/2;cone.castShadow=false;
 let scanLine=mesh(new THREE.BoxGeometry(45,.025,.12),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.7,depthWrite:false}),22.5,.07,0,radar);scanLine.castShadow=false;
 let ring=mesh(new THREE.RingGeometry(4.1,4.27,48),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}),0,.03,0,scene);ring.rotation.x=-Math.PI/2;ring.castShadow=false;
 let label=document.createElement('div');label.className='robot-label';label.style.setProperty('--color',color);label.innerHTML='<span><span class="bot-name"></span><span class="hp-value"></span></span><i><b></b></i>';labels.append(label);
 return {group,paint,turret,dish,flash,radar,cone,radarWidth:null,jet,ring,label,initialized:false};
}
function resize(){if(!renderer)return;let w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);const a=w/h;camera.left=-55*a;camera.right=55*a;camera.top=55;camera.bottom=-55;camera.updateProjectionMatrix()}
function cameraButtons(){for(const [id,val] of [['overhead','orbit'],['topView','top'],['focus','follow']])$(id).classList.toggle('selected',mode===val)}
function render3D(now){
 const time=now/1000,target=mode==='follow'?match.bots[selected]:null;
 let x=target?target.x-50:0,z=target?target.y-50:0;const e=mode==='top'?Math.PI/2-.001:elevation,az=mode==='top'?0:angle;
 const distance=mode==='follow'?75:140;camera.position.set(x+Math.cos(az)*Math.cos(e)*distance,Math.sin(e)*distance,z+Math.sin(az)*Math.cos(e)*distance);camera.zoom=1/zoom*(mode==='follow'?2.5:1);camera.lookAt(x,0,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 for(let i=0;i<match.bots.length;i++){const b=match.bots[i],v=botViews[i];
 v.group.visible=b.alive||b.eliminated>0;v.group.position.set(b.x-50,b.alive?.36:0,b.y-50);v.group.rotation.y=-rad(b.angle);v.group.rotation.z=b.alive?0:.16;v.group.scale.setScalar(b.alive?1.45:1.25);
 v.paint.color.set(b.alive?(b.hitFlash>0?'#fbfcff':b.color):'#313238');v.paint.emissive.set(b.hitFlash>0?'#f0a066':'#000000');v.paint.emissiveIntensity=b.hitFlash>0?.35:0;
 v.turret.rotation.y=-rad(b.turret-b.angle);v.dish.rotation.y=-rad(b.scanAngle-b.angle);v.flash.visible=b.alive&&b.fireFlash>0;v.flash.scale.setScalar(.3+b.fireFlash*.22);
 updatePlume(v.jet,b.effectiveThrottle,b.alive,time);
 v.ring.visible=b.alive;v.ring.position.set(b.x-50,.025,b.y-50);v.ring.material.opacity=selected===i?.95:.36;
 v.radar.visible=b.alive&&b.scanFlash>0;v.radar.position.set(b.x-50,0,b.y-50);v.radar.rotation.y=-rad(b.scanAngle);
 if(v.radarWidth!==b.scanWidth){v.cone.geometry.dispose();v.cone.geometry=new THREE.CircleGeometry(47,36,-rad(b.scanWidth),rad(b.scanWidth*2));v.radarWidth=b.scanWidth}
 v.cone.material.opacity=.035+b.scanFlash*.014;
 v.label.hidden=!b.alive;v.label.style.setProperty('--color',b.color);v.label.querySelector('.bot-name').textContent=b.name;v.label.querySelector('.hp-value').textContent=' '+b.health+'%';v.label.querySelector('b').style.width=b.health+'%';
 }
 layout3DLabels(THREE,camera,view,match.bots.map((b,i)=>({label:botViews[i].label,group:botViews[i].group,visible:b.alive})),showNames);
 while(orbs.length<match.projectiles.length){let light=mesh(new THREE.SphereGeometry(.63,12,8),new THREE.MeshBasicMaterial({color:0xefffff}));light.castShadow=false;let halo=mesh(new THREE.SphereGeometry(1.45,10,8),new THREE.MeshBasicMaterial({color:0xffb25f,transparent:true,opacity:.22,depthWrite:false}));halo.castShadow=false;orbs.push({light,halo})}
 orbs.forEach((o,i)=>{const p=match.projectiles[i];o.light.visible=o.halo.visible=!!p;if(p){o.light.position.set(p.x-50,1.25,p.y-50);o.halo.position.copy(o.light.position);o.halo.material.color.set(match.bots[p.owner].color)}});
 for(let i=particles.length-1;i>=0;i--){let p=particles[i];p.life-=1/60;if(p.life<=0){scene.remove(p.obj);p.obj.geometry.dispose();p.obj.material.dispose();particles.splice(i,1);continue}p.obj.position.addScaledVector(p.vel,1/60);p.vel.y-=.24;p.obj.material.opacity=Math.min(1,p.life*2);if(p.ring)p.obj.scale.multiplyScalar(1.055)}
 renderer.render(scene,camera);
}
function spawnEffect(e){if(!scene||particles.length>150)return;let count=e.type==='destroy'?22:e.type==='impact'?11:e.type==='hit'?8:0;if(!count)return;
 for(let i=0;i<count;i++){let c=e.type==='destroy'?0xffa64d:0xffedaa;let mat=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:1,depthWrite:false});let o=mesh(new THREE.BoxGeometry(.27,.27,.27),mat,e.x-50,1,e.y-50);o.castShadow=false;particles.push({obj:o,vel:new THREE.Vector3((Math.random()-.5)*12,Math.random()*7,(Math.random()-.5)*12),life:.5+Math.random()*.5})}
 let o=mesh(new THREE.RingGeometry(.7,1.0,32),new THREE.MeshBasicMaterial({color:0xffb366,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}),e.x-50,.1,e.y-50);o.rotation.x=-Math.PI/2;o.castShadow=false;particles.push({obj:o,vel:new THREE.Vector3(),life:.65,ring:true});
}
function smoke(){if(!scene||particles.length>120)return;for(const b of match.bots){if(b.health>=45||Math.random()>.42)continue;let o=mesh(new THREE.SphereGeometry(.5,7,5),new THREE.MeshBasicMaterial({color:b.alive?0x75818b:0x47515b,transparent:true,opacity:.35,depthWrite:false}),b.x-50,2,b.y-50);o.castShadow=false;particles.push({obj:o,vel:new THREE.Vector3(.1,.9,-.16),life:1.5})}}
function fallback2d(){fallback=document.createElement('canvas');view.replaceChildren(fallback);labels.replaceChildren();$('overhead').disabled=$('topView').disabled=$('focus').disabled=true;$('viewport').classList.add('fallback');}
function render2d(){let w=view.clientWidth,h=view.clientHeight;fallback.width=w;fallback.height=h;let c=fallback.getContext('2d'),size=Math.min(w,h)*.87,ox=(w-size)/2,oy=(h-size)/2,s=size/100;c.fillStyle='#07101a';c.fillRect(0,0,w,h);c.fillStyle='#213241';c.fillRect(ox,oy,size,size);c.strokeStyle='#416170';for(let i=0;i<=10;i++){c.beginPath();c.moveTo(ox+i*size/10,oy);c.lineTo(ox+i*size/10,oy+size);c.moveTo(ox,oy+i*size/10);c.lineTo(ox+size,oy+i*size/10);c.stroke()}for(const b of match.bots){let x=ox+b.x*s,y=oy+b.y*s;if(b.alive&&b.scanFlash){c.fillStyle=b.color+'24';c.beginPath();c.moveTo(x,y);c.arc(x,y,47*s,rad(b.scanAngle-b.scanWidth),rad(b.scanAngle+b.scanWidth));c.fill()}c.save();c.translate(x,y);c.rotate(rad(b.angle));drawHoverIcon(c,2.4*s,b.alive?b.color:'#555',b.effectiveThrottle,b.alive,b.hitFlash>0,true);c.restore();c.save();c.translate(x,y);c.rotate(rad(b.turret));c.fillStyle=b.color;c.fillRect(0,-.5*s,3*s,s);c.restore();c.fillStyle='#fff';c.font='bold 12px monospace';c.textAlign='center';if(showNames)c.fillText(b.name+' '+b.health+'%',x,y-5*s-4)}for(const p of match.projectiles){c.fillStyle='#fff8b3';c.beginPath();c.arc(ox+p.x*s,oy+p.y*s,4,0,7);c.fill()}}
try{buildWorld()}catch(err){console.warn('WebGL unavailable',err);fallback2d()}
// Synthesized game sound effects only, with no borrowed recordings or music.
let audio=null, master=null, engineOsc=null, engineGain=null, scanAt=Array(roster.length).fill(-100),noiseBuffer=null;
function initAudio(){
 if(audio){audio.resume().catch(()=>{});return}
 try{audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=audioOn?.45:0;let limiter=audio.createDynamicsCompressor();master.connect(limiter);limiter.connect(audio.destination);
 let len=Math.floor(audio.sampleRate*.7);noiseBuffer=audio.createBuffer(1,len,audio.sampleRate);let data=noiseBuffer.getChannelData(0);for(let i=0;i<len;i++)data[i]=Math.random()*2-1;
 engineOsc=audio.createOscillator();engineOsc.type='triangle';engineOsc.frequency.value=55;engineGain=audio.createGain();engineGain.gain.value=0;engineOsc.connect(engineGain);engineGain.connect(master);engineOsc.start();audio.resume().catch(()=>{});
 }catch(err){console.warn('Audio unavailable',err);audioOn=false;$('soundBtn').textContent='Sound unavailable'}
}
function tone(freq,lastFreq,seconds,gain,pan=0,type='sine'){
 if(!audio||!audioOn)return;const t=audio.currentTime,o=audio.createOscillator(),v=audio.createGain(),p=audio.createStereoPanner();p.pan.value=pan;o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(10,lastFreq),t+seconds);v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(gain,t+.008);v.gain.exponentialRampToValueAtTime(.001,t+seconds);o.connect(v);v.connect(p);p.connect(master);o.start(t);o.stop(t+seconds+.02)
}
function hiss(seconds,volume,pan,frequency){if(!audio||!audioOn)return;let t=audio.currentTime,s=audio.createBufferSource(),v=audio.createGain(),p=audio.createStereoPanner(),f=audio.createBiquadFilter();s.buffer=noiseBuffer;f.type='lowpass';f.frequency.value=frequency;p.pan.value=pan;v.gain.setValueAtTime(volume,t);v.gain.exponentialRampToValueAtTime(.001,t+seconds);s.connect(f);f.connect(v);v.connect(p);p.connect(master);s.start(t);s.stop(t+seconds)}
function effect(e){let b=match.bots[e.id],pan=(b.x-50)/60;
 if(!audioOn||speed>2)return;
 if(e.type==='scan'&&e.result&&match.tick-scanAt[e.id]>=10){scanAt[e.id]=match.tick;tone(790,1110,.10,.065,pan)}
 if(e.type==='fire'){tone(165,48,.25,.32,pan,'triangle');hiss(.09,.21,pan,1500)}
 if(e.type==='impact'){hiss(.22,.23,pan,900);tone(90,35,.20,.12,pan)}
 if(e.type==='hit')tone(300,125,.10,.07,pan,'triangle');
 if(e.type==='destroy'){hiss(.50,.40,pan,500);tone(98,23,.55,.26,pan,'triangle')}
}
function audioLoop(){if(!audio||!engineGain)return;let avg=match.bots.reduce((x,b)=>x+b.velocity,0)/match.bots.length;engineGain.gain.setTargetAtTime(running&&speed<=2?.025+avg*.045:0,audio.currentTime,.18);engineOsc.frequency.setTargetAtTime(41+avg*75,audio.currentTime,.15)}
function makeCards(){
 const c=$('cards');c.replaceChildren();$('tabs').replaceChildren();
 roster.forEach((e,i)=>{const el=document.createElement('div');el.className='bot-card';el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label','Inspect '+e.name);el.style.setProperty('--color',COLORS[i]);el.innerHTML='<div class="bot-heading"><strong></strong><span class="hp"></span></div><div class="bot-role"></div><div class="health"><i></i></div><div class="fuel-info"><span>FUEL</span><b class="fuel-value"></b></div><div class="fuel-meter"><i></i></div><div class="stats"><div><b class="cycles"></b><span>CPU</span></div><div><b class="scans"></b><span>SCANS</span></div><div><b class="shots"></b><span>PULSES</span></div></div><div class="substat"><span class="drive"></span><span class="reload"></span></div><div class="substat"><span class="event-name"></span><span class="line"></span></div>';el.querySelector('.bot-role').textContent=e.code===PRESETS[i].code?PROFILES[i].title:'Custom program';el.addEventListener('click',()=>select(i));el.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();select(i)}});c.append(el);
 const tab=document.createElement('button');tab.textContent=e.name;tab.style.setProperty('--color',COLORS[i]);tab.addEventListener('click',()=>select(i));$('tabs').append(tab)});
}
function updateUI(force=false){
 $('time').textContent='TICK '+String(match.tick).padStart(4,'0');$('rounds').textContent='CPU '+String(match.round).padStart(5,'0');
 $('matchState').textContent=match.over?'COMPLETE':running?'LIVE':started?'PAUSED':'READY';$('play').textContent=match.over?'↻ Replay':running?'Ⅱ Pause':started?'▶ Resume':'▶ Start';$('play').disabled=tournament;$('step').disabled=running||match.over;
 for(let i=0;i<match.bots.length;i++){let b=match.bots[i],el=$('cards').children[i];el.classList.toggle('active',i===selected);el.classList.toggle('dead',!b.alive);el.querySelector('strong').textContent=b.name;el.querySelector('.hp').textContent=b.alive?b.health+'%':'OUT';el.querySelector('.health i').style.width=b.health+'%';el.querySelector('.fuel-value').textContent=Math.floor(b.fuel+1e-9)+'%';el.querySelector('.fuel-meter i').style.width=b.fuel+'%';el.querySelector('.cycles').textContent=b.vm.cycles.toLocaleString();el.querySelector('.scans').textContent=b.scans;el.querySelector('.shots').textContent=b.shots;el.querySelector('.drive').textContent='DRIVE '+Math.round(b.effectiveThrottle)+'%'+(b.effectiveThrottle+0.1<b.throttle?' / '+b.throttle+'%':'');el.querySelector('.reload').textContent=b.reloading?'CD '+b.reloading+'/'+RELOAD:'READY';el.querySelector('.event-name').textContent=b.alive?b.last:'Disabled';el.querySelector('.line').textContent='L'+b.vm.line;}
 let entries=match.history.slice(-5).reverse();$('feed').replaceChildren();
 if(!entries.length)$('feed').textContent='Awaiting arena events.';
 for(let e of entries){const line=document.createElement('div');line.className='event';const strong=document.createElement('b');strong.textContent=e.name;strong.style.color=COLORS[e.id];line.append(document.createTextNode(String(e.tick).padStart(3,'0')+' '),strong,document.createTextNode(e.type==='fire'?(e.forecast?' · Predicted pulse':' · Pulse launched'):e.type==='hit'?' · −'+e.amount+' integrity':e.type==='destroy'?' · Disabled':' · Impact'));$('feed').append(line)}
 if(match.over){running=false;$('banner').hidden=false;$('banner').querySelector('span').textContent='MATCH COMPLETE';$('banner').querySelector('strong').textContent=match.winner===null?'Draw':match.bots[match.winner].name+' wins';$('banner').querySelector('p').textContent='Match finished at tick '+match.tick+(match.reason==='stalemate'?' (fuel stalemate)':match.reason==='time-limit'?' (time limit)':'')+'. Replay the same seed or edit the robots for a new challenge.';$('bigStart').textContent='↻ Replay match';}
 audioLoop();
}
function select(i){if(dirty){drafts[selected]={code:$('code').value,name:$('botName').value}}selected=i;let e=drafts[i]||roster[i];$('code').value=e.code;$('botName').value=e.name;$('editorTitle').textContent=roster[i].name;updateProfile();dirty=!!drafts[i];$('compileStatus').textContent=dirty?'Uncompiled edits.':'Edit, compile, then start a new match.';$('compileStatus').style.color='';[...$('tabs').children].forEach((el,j)=>el.classList.toggle('selected',i===j));[...$('cards').children].forEach((el,j)=>el.classList.toggle('active',i===j));}
const drafts={};
function reset(useLatest=false){running=false;started=false;acc=0;if(useLatest){matchEntries=roster.map(e=>({...e}));match=newMatch(matchEntries,seed())}else match=newMatch(matchEntries,match.seed);scanAt=Array(roster.length).fill(-100);if(scene){for(const p of particles){scene.remove(p.obj);p.obj.material.dispose();p.obj.geometry.dispose()}particles=[]}
 $('banner').hidden=false;$('banner').querySelector('span').textContent='THE ARENA IS LIVE';$('banner').querySelector('strong').textContent='Ready to compete?';$('banner').querySelector('p').textContent=roster.length+' virtual robots. One deterministic match. Press Start to watch their programs run.';$('bigStart').textContent='▶ Start match';updateUI(true);}
function begin(){if(tournament)return;if(match.over)reset(false);initAudio();started=true;running=true;$('banner').hidden=true;last=performance.now();updateUI(true)}
function doTick(){step(match);for(const e of match.events){if(e.type==='impact'||e.type==='hit'||e.type==='destroy')spawnEffect(e);effect(e)}if(match.tick%4===0)smoke();if(match.over){running=false;updateUI(true)}}
$('play').onclick=()=>{if(running){running=false;updateUI(true)}else begin()};$('bigStart').onclick=()=>begin();$('step').onclick=()=>{started=true;$('banner').hidden=true;doTick();updateUI(true)};$('reset').onclick=()=>reset(false);
$('seed').onchange=()=>{ $('seed').value=seed();reset(true); };
$('soundBtn').onclick=()=>{audioOn=!audioOn;if(audioOn)initAudio();if(master)master.gain.setTargetAtTime(audioOn?.45:0,audio.currentTime,.04);$('soundBtn').textContent=audioOn?'♫ Sound on':'♫ Sound off';$('soundBtn').setAttribute('aria-pressed',audioOn)};
for(const button of document.querySelectorAll('[data-speed]'))button.onclick=()=>{speed=Number(button.dataset.speed);document.querySelectorAll('[data-speed]').forEach(b=>b.classList.toggle('selected',b===button));audioLoop()};
$('overhead').onclick=()=>{mode='orbit';angle=.83;elevation=1.02;zoom=1.2;cameraButtons()};$('topView').onclick=()=>{mode='top';zoom=1.16;cameraButtons()};$('focus').onclick=()=>{mode='follow';zoom=1.18;cameraButtons()};
$('namesBtn').onclick=()=>{showNames=!showNames;$('namesBtn').textContent=showNames?'Names on':'Names off';$('namesBtn').setAttribute('aria-pressed',showNames)};
$('helpBtn').onclick=()=>$('guide').showModal();$('closeHelp').onclick=()=>$('guide').close();
$('code').addEventListener('input',()=>{dirty=true;updateProfile();$('compileStatus').textContent='Uncompiled edits.'});$('botName').addEventListener('input',()=>{dirty=true;$('compileStatus').textContent='Uncompiled edits.'});
$('restore').onclick=()=>{$('code').value=PRESETS[selected].code;$('botName').value=PRESETS[selected].name;dirty=true;updateProfile();$('compileStatus').textContent='Preset restored to editor. Compile to apply.'};
$('compile').onclick=()=>{try{let code=$('code').value,program=compile(code),name=$('botName').value.trim().slice(0,18)||'ROBOT '+(selected+1);roster[selected]={name,code};try{localStorage.setItem('neon-roster-v1',JSON.stringify(roster))}catch{}delete drafts[selected];dirty=false;makeCards();select(selected);reset(true);$('tournamentResults').innerHTML='<p class="empty">Programs changed. Run a fresh tournament for current standings.</p>';$('downloadResults').disabled=true;lastTournament=null;$('compileStatus').textContent='Compiled '+program.length+' instructions. Ready for new match.';$('compileStatus').style.color='#65edc0';}catch(e){$('compileStatus').textContent=e.message;$('compileStatus').style.color='#ffad8f'}};
$('code').addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();const el=$('code'),s=el.selectionStart;el.setRangeText('  ',s,el.selectionEnd,'end');dirty=true;$('compileStatus').textContent='Uncompiled edits.'}});
let lastTournament=null;
function tournamentSeed(base,index){return (((base+Math.imul(index+1,2654435761))>>>0)||1);}
$('downloadResults').onclick=()=>{if(!lastTournament)return;const u=URL.createObjectURL(new Blob([JSON.stringify(lastTournament,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='neon-tournament-results.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
function rankRow(panel,values,colour,header=false){const line=document.createElement('div');line.className='rank'+(header?' hdr':'');for(let j=0;j<values.length;j++){const el=document.createElement('span');el.textContent=values[j];if(j===0&&colour)el.style.color=colour;line.append(el)}panel.append(line)}
$('tournamentBtn').onclick=async()=>{
 if(tournament)return;tournament=true;running=false;updateUI();$('tournamentBtn').disabled=true;$('downloadResults').disabled=true;lastTournament=null;
 const n=Number($('tourneyRounds').value),base=seed(),mode=$('tourneyMode').value,entries=roster.map(e=>({...e}));
 const totals=entries.map((e,i)=>({i,name:e.name,w:0,l:0,d:0,health:0,damage:0,played:0}));const games=[], schedule=[];
 if(mode==='duel'){for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++)for(let k=0;k<n;k++){const sd=tournamentSeed(base,k);schedule.push({sd,ids:[i,j]},{sd,ids:[j,i]});}}
 else{for(let k=0;k<n;k++)schedule.push({sd:tournamentSeed(base,k),ids:entries.map((_,i)=>i)});}
 try{
  for(let k=0;k<schedule.length;k++){
   if(k%4===0){$('tournamentResults').textContent='Simulating '+(k+1)+' / '+schedule.length+' matches…';await new Promise(r=>setTimeout(r,0));}
   const {sd,ids}=schedule[k],m=newMatch(ids.map(i=>entries[i]),sd);while(!m.over)step(m);const rr=result(m);const winner=m.winner===null?null:ids[m.winner];
   games.push({seed:sd,slots:ids,winningSlot:winner,tick:rr.tick,reason:rr.reason,bots:rr.bots});
   rr.bots.forEach((bot,j)=>{const t=totals[ids[j]];t.played++;t.w+=+(winner===ids[j]);t.d+=+(winner===null);t.l+=+(winner!==null&&winner!==ids[j]);t.health+=bot.health;t.damage+=bot.damage;});
  }
  const ranked=[...totals].sort((a,b)=>b.w-a.w||b.damage-a.damage||a.i-b.i);const panel=$('tournamentResults');panel.replaceChildren();
  rankRow(panel,mode==='duel'?['ROBOT','W','L','D']:['ROBOT','WINS','AVG HP','SCORE'],null,true);
  for(const r of ranked)rankRow(panel,mode==='duel'?[r.name,r.w,r.l,r.d]:[r.name,r.w+'/'+r.played,Math.round(r.health/r.played)+'%',r.damage],COLORS[r.i]);
  const note=document.createElement('p');note.className='workspace-note';note.textContent=games.length+' matches · '+(mode==='duel'?'Each pair plays both starting orders per seed. ':'All-roster arena. ')+games.filter(g=>g.reason==='time-limit').length+' time-limit finishes; '+games.filter(g=>g.reason==='stalemate').length+' stalemates.';panel.append(note);
  if(mode==='duel'){const pairs=document.createElement('div');pairs.className='pair-results';for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++){const matched=games.filter(g=>g.slots.includes(i)&&g.slots.includes(j));const p=document.createElement('p');p.textContent=entries[i].name+' '+matched.filter(g=>g.winningSlot===i).length+'–'+matched.filter(g=>g.winningSlot===j).length+' '+entries[j].name+' ('+matched.filter(g=>g.winningSlot===null).length+' draws)';pairs.append(p);}panel.append(pairs);}
  lastTournament={format:'neon-tournament-v1',specVersion:SPEC_VERSION,mode,seedBase:base,instructionsPerTick:SLOTS,gameTicksLimit:LIMIT,programs:entries,totals:ranked,games};$('downloadResults').disabled=false;
 }catch(err){$('tournamentResults').textContent='Tournament unavailable: '+err.message;}finally{tournament=false;$('tournamentBtn').disabled=false;updateUI();}
};
makeCards();select(0);zoom=1.2;updateUI();
function frame(now){let dt=Math.min(100,now-last);last=now;if(running){acc+=dt*speed;let k=0;while(acc>=72&&running&&k++<10){acc-=72;doTick()}}if(renderer&&!fallback)render3D(now);else if(fallback)render2d();if(now-lastUI>160){lastUI=now;updateUI()}requestAnimationFrame(frame)}requestAnimationFrame(frame);
