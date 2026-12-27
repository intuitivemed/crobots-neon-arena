// Visual-only classic renderer, retaining the original arena and model geometry.
import * as THREE from './vendor/three.module.min.js';
import {addHoverShell,updatePlume} from './rocket-visuals.js';
import {layout3DLabels} from './arena-labels.js';
const rad=d=>d*Math.PI/180;
export function createClassic(view,labels){
let scene,camera,renderer,botViews=[],orbs=[],drag=null,state=null,entries=[],colors=[],angle=.83,elevation=1.02,zoom=1,large=true,showNames=true,showScans=true,follow=null;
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

 renderer.domElement.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId)});
 renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;angle-=(e.clientX-drag.x)*.008;elevation=Math.max(.45,Math.min(1.55,elevation+(e.clientY-drag.y)*.006));drag={x:e.clientX,y:e.clientY};draw()});renderer.domElement.addEventListener('pointerup',()=>drag=null);renderer.domElement.addEventListener('pointercancel',()=>drag=null);
 renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.001))},{passive:false});new ResizeObserver(()=>{resize();draw()}).observe(view);resize();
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

function disposeView(v){for(const root of [v.group,v.radar,v.ring]){scene.remove(root);root.traverse(o=>{o.geometry?.dispose();if(o.material&&![metal,dark,joint].includes(o.material))o.material.dispose()})}v.label.remove()}
function resize(){let w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);const aspect=w/h;const halfH=Math.max(67,76/aspect);camera.left=-halfH*aspect;camera.right=halfH*aspect;camera.top=halfH;camera.bottom=-halfH;camera.updateProjectionMatrix()}
function setZoom(z){zoom=Math.max(.7,Math.min(4,z));draw()}
function draw(){if(!state||view.hidden)return;const distance=140,pos=follow===null?null:state.positions.find(p=>p[3]===follow),cx=pos?pos[0]-50:0,cz=pos?pos[1]-50:0;camera.position.set(cx+Math.cos(angle)*Math.cos(elevation)*distance,Math.sin(elevation)*distance,cz+Math.sin(angle)*Math.cos(elevation)*distance);camera.zoom=zoom*(pos?2.5:1);camera.lookAt(cx,0,cz);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 for(const [x,y,hp,id,a,turret,scanAngle,scanWidth,scanFlash,fireFlash,hitFlash,velocity,throttle] of state.positions){const v=botViews[id];if(!v)continue;const alive=hp>0;v.group.visible=alive;v.group.position.set(x-50,.36,y-50);v.group.rotation.y=-rad(a);v.group.scale.setScalar(large?1.85:1.15);v.paint.color.set(hitFlash>0?'#fbfcff':colors[id]);v.turret.rotation.y=-rad(turret-a);v.dish.rotation.y=-rad(scanAngle-a);v.flash.visible=alive&&fireFlash>0;updatePlume(v.jet,throttle,alive,state.tick*.072);v.ring.visible=alive;v.ring.position.set(x-50,.025,y-50);v.ring.material.opacity=.38;v.radar.visible=showScans&&alive&&scanFlash>0&&(state.total<=32||follow===id);v.radar.position.set(x-50,0,y-50);v.radar.rotation.y=-rad(scanAngle);if(v.radarWidth!==scanWidth){v.cone.geometry.dispose();v.cone.geometry=new THREE.CircleGeometry(47,36,-rad(scanWidth),rad(scanWidth*2));v.radarWidth=scanWidth}v.cone.material.opacity=.085+scanFlash*.025;v.label.hidden=!alive||(!large&&state.total>12);v.label.querySelector('.bot-name').textContent=entries[id].name;v.label.querySelector('.hp-value').textContent=' '+hp+'%';v.label.querySelector('b').style.width=hp+'%';}
 layout3DLabels(THREE,camera,view,state.positions.map(p=>({label:botViews[p[3]].label,group:botViews[p[3]].group,visible:p[2]>0&&(large||state.total<=12)})),showNames);
 while(orbs.length<state.tokens.length){const orb=mesh(new THREE.SphereGeometry(.68,10,8),new THREE.MeshBasicMaterial({color:0xffeab5}));orb.castShadow=false;orbs.push(orb)}for(let i=0;i<orbs.length;i++){const p=state.tokens[i],o=orbs[i];o.visible=!!p;if(p)o.position.set(p[0]-50,1.25,p[1]-50)}renderer.render(scene,camera)
}
buildWorld();return {setState(s,e,c,big,names,scans,target){if(entries!==e){for(const v of botViews)disposeView(v);entries=e;colors=c;botViews=e.map((_,i)=>makeRobot(c[i],i))}state=s;large=big;showNames=names;showScans=scans;follow=target;draw()},zoomBy(f){setZoom(zoom*f)},fit(){angle=.83;elevation=1.02;setZoom(1)},resize(){resize();draw()}}
}
