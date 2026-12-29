// Read-only Three.js presentation for the fictional neon arena.
// Fixed orthographic top camera shares the exact board projection with the 2D HUD.
import * as THREE from './vendor/three.module.min.js';
import {addHoverShell,updatePlume} from './rocket-visuals.js';

const rad=d=>d*Math.PI/180;
const color=(hex,metalness=.4,roughness=.43)=>new THREE.MeshStandardMaterial({color:hex,metalness,roughness});
const neon=(hex,intensity=1.5)=>new THREE.MeshStandardMaterial({color:hex,emissive:hex,emissiveIntensity:intensity,roughness:.3,metalness:.2});
function canvasTexture(c){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function studioTexture(){
 const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');
 const bg=g.createLinearGradient(0,0,0,256);bg.addColorStop(0,'#7f9bd4');bg.addColorStop(.44,'#28334b');bg.addColorStop(.6,'#11192b');bg.addColorStop(1,'#24314a');g.fillStyle=bg;g.fillRect(0,0,512,256);
 for(const [x,y,w,h,col] of [[20,30,140,16,'#f0f7ff'],[220,26,75,14,'#a6cbff'],[375,55,96,25,'#88c5ed'],[150,97,30,8,'#5866bc']]){g.fillStyle=col;g.fillRect(x,y,w,h)}
 const t=canvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;return t;
}
function floorTexture(){
 const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d'),s=1024/10;
 g.fillStyle='#0b1120';g.fillRect(0,0,1024,1024);
 for(let x=0;x<10;x++)for(let y=0;y<10;y++){
  const u=x*s,v=y*s;const a=g.createLinearGradient(u,v,u+s,v+s);a.addColorStop(0,(x+y)%2?'#142034':'#18263a');a.addColorStop(1,'#0c1424');
  g.fillStyle=a;g.fillRect(u+3,v+3,s-6,s-6);g.strokeStyle='#26364f';g.lineWidth=1.1;g.strokeRect(u+6,v+6,s-12,s-12);
  g.strokeStyle='#101b2b';g.beginPath();g.moveTo(u+6,v+s-13);g.lineTo(u+s-13,v+s-13);g.lineTo(u+s-13,v+6);g.stroke();
  g.fillStyle='#667b90';for(const [dx,dy] of [[10,10],[s-12,10],[10,s-12],[s-12,s-12]])g.fillRect(u+dx,v+dy,2,2);
 }
 g.strokeStyle='#5894cb48';g.lineWidth=2;
 for(const rr of [122,255,407]){g.beginPath();g.arc(512,512,rr,0,Math.PI*2);g.stroke()}
 g.strokeStyle='#679cf35e';g.setLineDash([9,12]);g.beginPath();g.moveTo(512,36);g.lineTo(512,988);g.moveTo(36,512);g.lineTo(988,512);g.stroke();g.setLineDash([]);
 g.strokeStyle='#8cddffbb';g.lineWidth=2;g.beginPath();g.moveTo(492,512);g.lineTo(532,512);g.moveTo(512,492);g.lineTo(512,532);g.stroke();
 g.strokeStyle='#5d90ba';g.lineWidth=3;g.strokeRect(19,19,986,986);g.strokeStyle='#9dc0e77d';g.lineWidth=1;g.strokeRect(34,34,956,956);
 for(let i=0;i<4;i++){g.save();g.translate(i%2?960:64,i>=2?960:64);g.rotate(i===1?Math.PI/2:i===2?-Math.PI/2:i===3?Math.PI:0);g.fillStyle='#84a5bc';g.font='bold 25px monospace';g.fillText('0'+(i+1),-22,5);g.fillStyle='#5e7e9a';g.font='9px monospace';g.fillText('SECTOR',-23,17);g.restore()}
 return canvasTexture(c);
}
export function createOverhead3D(canvas,onContextLost){
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x070918);
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false});
 renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14;
 // Soft, shape-following contact shadows are baked as a small decal per model.
 renderer.shadowMap.enabled=false;
 const camera=new THREE.OrthographicCamera(-55,55,55,-55,.1,300);camera.up.set(0,0,-1);
 const pmrem=new THREE.PMREMGenerator(renderer);const source=studioTexture();const env=pmrem.fromEquirectangular(source);scene.environment=env.texture;scene.environmentIntensity=.8;source.dispose();pmrem.dispose();
 const shared=new Set();function material(m){shared.add(m);return m}
 const metal=material(color(0x465d74,.76,.28)),dark=material(color(0x111b31,.5,.64)),joint=material(color(0x9bb3c9,.82,.25)),black=material(color(0x1b253a,.54,.41)),rail=material(color(0x354b67,.82,.36)),strip=material(neon(0x60bcff,1.4));
 function mesh(geo,mat,x=0,y=0,z=0,parent=scene){const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
 const box=(w,h,d,mat,x,y,z,p)=>mesh(new THREE.BoxGeometry(w,h,d),mat,x,y,z,p);
 scene.add(new THREE.HemisphereLight(0xc5e5ff,0x233045,1.6));
 const sun=new THREE.DirectionalLight(0xcfe8ff,2.5);sun.position.set(-40,90,-40);scene.add(sun);
 const rim=new THREE.DirectionalLight(0x6faeff,1.1);rim.position.set(40,20,37);scene.add(rim);
 const warm=new THREE.DirectionalLight(0xfbb7e5,.45);warm.position.set(-32,17,45);scene.add(warm);
 const floor=mesh(new THREE.PlaneGeometry(100,100),new THREE.MeshStandardMaterial({map:floorTexture(),metalness:.18,roughness:.7}),0,0,0);floor.rotation.x=-Math.PI/2;floor.castShadow=false;
 const base=box(104,1.2,104,dark,0,-.7,0);base.castShadow=false;
 for(const q of [-1,1]){
  box(103,1.55,1.5,rail,0,.65,q*50.9);box(1.5,1.55,103,rail,q*50.9,.65,0);
  const a=box(102,.14,.30,strip,0,1.5,q*50.25);a.castShadow=false;
  const b=box(.30,.14,102,strip,q*50.25,1.5,0);b.castShadow=false;
  for(let i=-45;i<=45;i+=15){box(2.7,1.8,2.2,metal,i,.9,q*51);box(2.2,1.8,2.7,metal,q*51,.9,i);box(1.5,.15,.72,strip,i,1.85,q*51);box(.72,.15,1.5,strip,q*51,1.85,i)}
 }
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;const sc=shadowCanvas.getContext('2d'),sg=sc.createRadialGradient(32,32,7,32,32,32);sg.addColorStop(0,'#030610c8');sg.addColorStop(.52,'#0306109c');sg.addColorStop(1,'#03061000');sc.fillStyle=sg;sc.fillRect(0,0,64,64);const shadowMat=material(new THREE.MeshBasicMaterial({map:canvasTexture(shadowCanvas),transparent:true,depthWrite:false,toneMapped:false}));
 const hitLights=Array.from({length:2},()=>{const l=new THREE.PointLight(0xffb65b,0,18,2);scene.add(l);return l});
 let views=[],oldEntries=null,renderW=0,renderH=0,lost=false;
 const onLost=e=>{e.preventDefault();lost=true;onContextLost?.()};canvas.addEventListener('webglcontextlost',onLost);
 function makeBot(hex,id){
  const group=new THREE.Group();scene.add(group);
  const shadow=mesh(new THREE.PlaneGeometry(6.4,5.0),shadowMat,.30,-.10,.35,group);shadow.rotation.x=-Math.PI/2;shadow.castShadow=false;
  const paint=color(hex,.42,.29),accent=new THREE.MeshBasicMaterial({color:hex,toneMapped:false}),jet=addHoverShell(THREE,group,mesh,box,paint,accent,metal,dark,joint);
  // Raised armor sections, panel seams and a metallic independently animated decorative barrel.
  for(const sign of [-1,1]){
   const panel=box(1.28,.15,.40,paint,-.72,1.87,sign*1.31,group);panel.rotation.y=sign*.16;
   const detail=box(1.16,.05,.08,joint,-.72,1.99,sign*1.27,group);detail.rotation.y=sign*.16;
   box(.16,.07,.57,accent,-1.27,1.99,sign*1.37,group);
  }
  const turret=new THREE.Group();turret.position.set(0,2.2,0);group.add(turret);
  mesh(new THREE.CylinderGeometry(1.04,1.19,.38,12),joint,0,0,0,turret);
  mesh(new THREE.CylinderGeometry(.92,1.03,.42,8),black,0,.28,0,turret);
  box(1.03,.36,1.42,paint,.24,.5,0,turret);
  box(2.08,.45,.68,metal,1.43,.4,0,turret);box(1.70,.08,.24,accent,1.35,.66,0,turret);
  box(.53,.57,.92,joint,2.58,.4,0,turret);box(.06,.33,.49,black,2.86,.4,0,turret);
  const flash=mesh(new THREE.SphereGeometry(.48,10,8),new THREE.MeshBasicMaterial({color:0xffe5ac}),3.13,.4,0,turret);flash.castShadow=false;flash.visible=false;
  const dish=new THREE.Group();dish.position.set(-1.4,2.12,0);group.add(dish);
  mesh(new THREE.CylinderGeometry(.19,.3,.28,8),metal,0,.15,0,dish);box(.21,.51,.8,black,0,.43,0,dish);box(.08,.33,.65,accent,.14,.46,0,dish);
  const scars=[];const chipMat=new THREE.MeshStandardMaterial({color:0x172234,metalness:.55,roughness:.78,side:THREE.DoubleSide});
  for(let i=0;i<6;i++){
   const shape=new THREE.Shape();shape.moveTo(-.23,-.12);shape.lineTo(.08,-.21);shape.lineTo(.27,-.04);shape.lineTo(.14,.18);shape.lineTo(-.19,.13);shape.closePath();
   const sign=i%2?1:-1;const patch=mesh(new THREE.ShapeGeometry(shape),chipMat,-.9+Math.floor(i/2)*.55,2.15,sign*(.94+Math.floor(i/2)*.03),group);patch.rotation.x=-Math.PI/2;patch.rotation.z=i*.68+id*.3;patch.visible=false;patch.castShadow=false;scars.push(patch)
  }
  const amber=neon(0xff742d,1.8),alarm=box(.22,.09,.30,amber,-.94,2.17,-1.21,group);alarm.visible=false;
  return {group,paint,accent,jet,turret,dish,flash,scars,alarm,hex};
 }
 function disposeViews(){const mats=new Set(),geos=new Set();for(const v of views){scene.remove(v.group);v.group.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material&&!shared.has(o.material))mats.add(o.material)})}for(const g of geos)g.dispose();for(const m of mats)m.dispose();views=[];oldEntries=null}
 function render(state,entries,hue,{w,h,scale,mapX,mapY,r,cssWidth}){
  if(lost)throw Error('WebGL context lost');if(oldEntries!==entries){disposeViews();oldEntries=entries;views=entries.map((e,i)=>makeBot(hue(e.group),i))}
  if(state.total>16)throw Error('3D model budget exceeded');const target=Math.max(420,Math.min(740,Math.round((cssWidth||w)*Math.min(typeof devicePixelRatio==='number'?devicePixelRatio:1,1.25))));
  const rw=target,rh=Math.round(target*h/w);if(renderW!==rw||renderH!==rh){renderer.setSize(rw,rh,false);renderW=rw;renderH=rh}
  const halfW=w/(2*scale),halfH=h/(2*scale);camera.left=-halfW;camera.right=halfW;camera.top=halfH;camera.bottom=-halfH;camera.position.set(mapX-50,140,mapY-50);camera.lookAt(mapX-50,0,mapY-50);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  const modelScale=r/(2.30*scale);
  for(const [x,y,hp,id,a,t,scanAngle,scanWidth,scanFlash,fireFlash,hitFlash,velocity,throttle] of state.positions){
   const v=views[id];if(!v)continue;v.group.visible=hp>0;if(!v.group.visible)continue;
   v.group.position.set(x-50,.35,y-50);v.group.scale.setScalar(modelScale);v.group.rotation.y=-rad(a);
   v.turret.rotation.y=-rad(t-a);v.dish.rotation.y=-rad(scanAngle-a);v.flash.visible=fireFlash>0;updatePlume(v.jet,throttle,true,state.tick*.072);
   v.paint.color.set(hitFlash>0?'#fff2da':v.hex);if(hitFlash<=0)v.paint.color.lerp(new THREE.Color(0x536070),(100-hp)/100*.4);
   const wear=hp>=100?0:hp>50?Math.max(1,Math.ceil((100-hp)/17)):hp>25?4:6;v.scars.forEach((s,i)=>s.visible=i<wear);v.alarm.visible=hp<=25;v.alarm.material.emissiveIntensity=.8+Math.abs(Math.sin(state.tick*.3+id))*2;
  }
  const impacts=(state.impacts||[]).filter(p=>state.tick-p[2]>=0&&state.tick-p[2]<5).slice(-2);
  hitLights.forEach((l,i)=>{const p=impacts[i];if(!p){l.intensity=0;return}l.position.set(p[0]-50,2.7,p[1]-50);l.intensity=42*(1-(state.tick-p[2])/5)});
  renderer.render(scene,camera);
 }
 return {render,dispose(){disposeViews();canvas.removeEventListener('webglcontextlost',onLost);env.dispose();renderer.dispose()}}
}
