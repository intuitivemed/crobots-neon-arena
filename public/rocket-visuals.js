// Decorative arcade exhaust only. The virtual drive percentage changes pixels, not game state.
export function plumeStyle(drive){
 const p=Math.max(0,Math.min(1,(Number(drive)||0)/100));
 return {visible:p>0,length:(1.2+5.8*p)*.4,width:(.28+.44*p)*.4,opacity:.32+.48*p};
}
export function addHoverShell(THREE,group,mesh,box,paint,glow,metal,dark,joint){
 // Beveled, wedge-shaped game-art shell. Forward point and broad rear give the pod a spacecraft silhouette.
 const shell=(coords,height,y,mat)=>{
  const shape=new THREE.Shape();coords.forEach(([x,z],i)=>i?shape.lineTo(x,z):shape.moveTo(x,z));shape.closePath();
  const hull=mesh(new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:true,bevelThickness:.13,bevelSize:.13,bevelSegments:2,steps:1,curveSegments:1}),mat,0,y,0,group);hull.rotation.x=Math.PI/2;return hull;
 };
 shell([[2.72,0],[1.42,1.26],[-1.85,1.82],[-2.34,1.02],[-2.34,-1.02],[-1.85,-1.82],[1.42,-1.26]],.88,1.45,metal);
 shell([[2.38,0],[1.24,.92],[-1.65,1.39],[-2,.83],[-2,-.83],[-1.65,-1.39],[1.24,-.92]],.47,1.94,paint);
 shell([[2.2,0],[1.15,.55],[-1.3,.7],[-1.6,0],[-1.3,-.7],[1.15,-.55]],.10,2.08,dark);
 // The low, angular space-pod silhouette replaces wheels and tracks.
 for(const z of [-1.68,1.68]){
  const wing=box(3.7,.28,.94,metal,-.22,1.15,z,group);wing.rotation.y=z<0?-.12:.12;
  const accent=box(2.8,.18,.22,paint,-.30,1.32,z*1.23,group);accent.rotation.y=z<0?-.12:.12;
  box(2.5,.055,.1,glow,-.1,1.24,z*1.3,group);
 }
 // A purely decorative flared exhaust bell and compact rear engine housing.
 const engine=mesh(new THREE.CylinderGeometry(.86,.62,1.05,12),metal,-2.54,1.0,0,group);engine.rotation.z=Math.PI/2;
 const rim=mesh(new THREE.TorusGeometry(.69,.11,8,20),joint,-3.06,1.0,0,group);rim.rotation.y=Math.PI/2;
 const recess=mesh(new THREE.CircleGeometry(.65,24),new THREE.MeshBasicMaterial({color:0x09151f,side:THREE.DoubleSide}),-3.075,1.0,0,group);recess.rotation.y=Math.PI/2;
 const nozzle=mesh(new THREE.TorusGeometry(.48,.075,8,20),glow,-3.09,1.0,0,group);nozzle.rotation.y=Math.PI/2;
 // Two nested luminous, elongated teardrops: a blue/cyan halo and near-white core.
 const exhaust=new THREE.Group();exhaust.position.set(-3.14,1.0,0);group.add(exhaust);
 const halo=mesh(new THREE.ConeGeometry(1,1,20,1,true),new THREE.MeshBasicMaterial({color:0x2cafff,transparent:true,opacity:.34,side:THREE.DoubleSide,depthWrite:false}),-.5,0,0,exhaust);halo.rotation.z=Math.PI/2;halo.castShadow=false;halo.receiveShadow=false;
 const core=mesh(new THREE.ConeGeometry(.62,.78,16,1,true),new THREE.MeshBasicMaterial({color:0xdffcff,transparent:true,opacity:.83,side:THREE.DoubleSide,depthWrite:false}),-.39,0,0,exhaust);core.rotation.z=Math.PI/2;core.castShadow=false;core.receiveShadow=false;
 const hot=mesh(new THREE.SphereGeometry(.45,12,8),new THREE.MeshBasicMaterial({color:0xc0f8ff,transparent:true,opacity:.94,depthWrite:false}),-.06,0,0,exhaust);hot.scale.x=.45;hot.castShadow=false;hot.receiveShadow=false;
 exhaust.visible=false;
 return {exhaust,halo,core,nozzle};
}
export function updatePlume(jet,drive,alive,time=0){
 const style=plumeStyle(drive),flicker=1+Math.sin(time*27)*.07+Math.sin(time*41)*.035;
 jet.exhaust.visible=alive&&style.visible;
 jet.exhaust.scale.set(style.length*flicker,style.width,style.width);
 jet.halo.material.opacity=style.opacity*.72;jet.core.material.opacity=style.opacity;
}
export function drawHoverIcon(ctx,r,color,drive,alive=true,hit=false,detailed=true){
 const style=plumeStyle(drive);
 // At swarm-scale use a tiny flat-color icon instead of per-robot gradients.
 if(!detailed){
  if(alive&&style.visible){ctx.fillStyle='#79eaff';ctx.beginPath();ctx.moveTo(-r,-r*style.width*.55);ctx.lineTo(-r-r*style.length*.37,0);ctx.lineTo(-r,r*style.width*.55);ctx.closePath();ctx.fill()}
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(r,0);ctx.lineTo(-r,-r*.72);ctx.lineTo(-r*.75,0);ctx.lineTo(-r,r*.72);ctx.closePath();ctx.fill();return;
 }
 if(alive&&style.visible){
  const base=-r*1.06,tail=base-r*style.length*.37,w=r*style.width*.62;
  const g=ctx.createLinearGradient(base,0,tail,0);g.addColorStop(0,'#f6ffff');g.addColorStop(.23,'#8efbff');g.addColorStop(.62,'#268cf4');g.addColorStop(1,'#1065da00');ctx.fillStyle=g;
  ctx.beginPath();ctx.moveTo(base,-w);ctx.quadraticCurveTo(base-(base-tail)*.52,-w*.8,tail,0);ctx.quadraticCurveTo(base-(base-tail)*.5,w*.8,base,w);ctx.closePath();ctx.fill();
  if(detailed){ctx.fillStyle='#f3ffff';ctx.beginPath();ctx.moveTo(base,-w*.45);ctx.lineTo(base-(base-tail)*.60,0);ctx.lineTo(base,w*.45);ctx.closePath();ctx.fill()}
 }
 ctx.fillStyle='#0a121d';ctx.beginPath();ctx.moveTo(r*1.15,0);ctx.lineTo(r*.62,-r*.58);ctx.lineTo(-r*.9,-r*.96);ctx.lineTo(-r*.99,-r*.45);ctx.lineTo(-r*1.18,-r*.36);ctx.lineTo(-r*1.18,r*.36);ctx.lineTo(-r*.99,r*.45);ctx.lineTo(-r*.9,r*.96);ctx.lineTo(r*.62,r*.58);ctx.closePath();ctx.fill();
 ctx.fillStyle=hit?'#f9edce':color;ctx.beginPath();ctx.moveTo(r*.99,0);ctx.lineTo(r*.53,-r*.46);ctx.lineTo(-r*.79,-r*.77);ctx.lineTo(-r*.9,0);ctx.lineTo(-r*.79,r*.77);ctx.lineTo(r*.53,r*.46);ctx.closePath();ctx.fill();
 if(detailed){ctx.fillStyle='#203748';ctx.beginPath();ctx.moveTo(r*.66,0);ctx.lineTo(r*.27,-r*.31);ctx.lineTo(-r*.67,-r*.37);ctx.lineTo(-r*.79,0);ctx.lineTo(-r*.67,r*.37);ctx.lineTo(r*.27,r*.31);ctx.closePath();ctx.fill();ctx.fillStyle='#698ba0';ctx.fillRect(-r*1.1,-r*.31,r*.32,r*.62);ctx.fillStyle=style.visible?'#c8faff':'#22394a';ctx.fillRect(-r*1.18,-r*.22,r*.12,r*.44)}
}
