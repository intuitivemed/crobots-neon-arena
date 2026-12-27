// Screen-space overlay layout: keep label rectangles clear of all visible game pieces.
export function placeLabels(items,width,height){
 const intersects=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
 const bounds=items.map(i=>i.body),used=[],pad=5;
 return items.map(({body,w,h})=>{
  const x=(body.left+body.right)/2,y=(body.top+body.bottom)/2;
  for(const [cx,cy] of [[x,body.top-pad-h/2],[x,body.bottom+pad+h/2],[body.right+pad+w/2,y],[body.left-pad-w/2,y]]){
   const left=Math.max(2,Math.min(width-w-2,cx-w/2)),top=Math.max(2,Math.min(height-h-2,cy-h/2));const r={left,top,right:left+w,bottom:top+h};
   if(w+4>width||h+4>height||bounds.some(b=>intersects(r,b))||used.some(b=>intersects(r,b)))continue;
   used.push(r);return r;
  }
  return null;
 });
}
export function layout3DLabels(THREE,camera,view,items,enabled=true){
 const width=view.clientWidth,height=view.clientHeight;
 if(!enabled||!width||!height){for(const i of items)i.label.hidden=true;return;}
 const visible=[];
 for(const item of items){const {label,group}=item;if(!item.visible){label.hidden=true;continue}label.hidden=false;const w=label.offsetWidth,h=label.offsetHeight,scale=group.scale.x,r=3.35*scale;const points=[];
  for(const dx of [-r,r])for(const dz of [-r,r])for(const dy of [0,3.8*scale]){const p=new THREE.Vector3(group.position.x+dx,group.position.y+dy,group.position.z+dz).project(camera);points.push([(p.x*.5+.5)*width,(-p.y*.5+.5)*height]);}
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);const body={left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),bottom:Math.max(...ys)};
  if(body.right<0||body.bottom<0||body.left>width||body.top>height){label.hidden=true;continue}visible.push({label,w,h,body});
 }
 const slots=placeLabels(visible,width,height);visible.forEach(({label},i)=>{const p=slots[i];label.hidden=!p;if(p){label.style.left=p.left+'px';label.style.top=p.top+'px';label.style.transform='none';}});
}
