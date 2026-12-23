// The 3D classroom: look-around camera, chalkboard, door, and hidden hint key
const Room=(()=>{
const T=THREE,cv=document.querySelector('#c');
const R=new T.WebGLRenderer({canvas:cv,antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));
R.shadowMap.enabled=true;
R.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.1,80);
cam.rotation.order='YXZ';
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.65,...o});
const add=(g,m,x=0,y=0,z=0,p=scene)=>{
 const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o;
};
const box=(w,h,d,m,x,y,z,p=scene)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,p);
const cyl=(a,b,h)=>new T.CylinderGeometry(a,b,h,28);
const sph=r=>new T.SphereGeometry(r,32,24);
const plane=(w,h,m,x,y,z,ry=0,rx=0)=>{
 const o=add(new T.PlaneGeometry(w,h),m,x,y,z);o.rotation.set(rx,ry,0);o.castShadow=false;return o;
};
const wood=M('#a9713f',{roughness:.45}),dark=M('#5b3a22'),metal=M('#8d939d',{metalness:.7,roughness:.3}),gold=M('#ffc83d',{metalness:.6,roughness:.25,emissive:'#4a3200'}),wall=M('#e8dcc3');

plane(14,17,wall,0,0,.5,0,-Math.PI/2);
plane(14,17,M('#f4f1ea'),0,6.5,.5,0,Math.PI/2);
plane(14,17,M('#fff'),0,3.25,-8.5,0,0);
plane(14,17,M('#fff'),0,3.25,8.5,0,Math.PI);
plane(17,6.5,M('#fff'),-7,3.25,.5,Math.PI/2);
plane(17,6.5,M('#fff'),7,3.25,.5,-Math.PI/2);

scene.add(new T.HemisphereLight('#ffffff','#8a6a50',.62));
const sun=new T.DirectionalLight('#fff0d0',.55);
sun.position.set(-6,9,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);

for(const x of[-4.7,-2.6,2.6,4.7])for(const z of[-2.8,.2,3.2,6.2]){
 box(1.6,.1,1,wood,x,1.35,z);
 box(1.3,.25,.7,dark,x,1.15,z);
 for(const a of[-.68,.68])for(const b of[-.38,.38])add(cyl(.045,.035,1.3),metal,x+a,.65,z+b);
 box(.9,.12,.8,M('#2f6f8f'),x,.85,z+.85);
}
box(2.4,.14,1.1,wood,-4.6,1.55,-6.6);
box(2.2,1.4,.9,dark,-4.6,.77,-6.6);
add(sph(.16),M('#d6283c',{roughness:.3}),-3.9,1.77,-6.4);

for(const z of[-4,0,4]){
 plane(2.5,2.4,M('#8fc7ef'),-6.95,3.4,z,Math.PI/2);
 box(.12,2.8,.12,M('#f4f1ea'),-6.82,3.4,z);
 box(2.5,.12,.12,M('#f4f1ea'),-6.82,3.4,z);
}

const man=new T.Group();man.position.set(5.8,0,-4.6);scene.add(man);
const skin=M('#e0ac86'),shirt=M('#5b3fe0'),pant=M('#2d3a55');
add(cyl(.8,.85,.12),dark,0,.06,0,man);
add(new T.CapsuleGeometry(.3,.6,8,20),shirt,0,2.45,0,man);
add(sph(.27),skin,.04,3.28,0,man);
let walking=true,ph=0;
const legs=[];
for(const z of[-.18,.18]){
 const a=new T.Group();a.position.set(0,1.92,z);man.add(a);
 add(new T.CapsuleGeometry(.15,.75,8,20),pant,0,-.38,0,a);
 const b=new T.Group();b.position.set(0,-.75,0);a.add(b);
 add(new T.CapsuleGeometry(.12,.72,8,20),pant,0,-.36,0,b);
 legs.push([a,b]);
}
cv.addEventListener?.('contextmenu',()=>{});

const tall=innerWidth<innerHeight;
const bw=tall?4.2:6.4,bh=tall?5.25:4,by=tall?3.3:3;
Board.size(tall?1024:1280,tall?1280:800);
const bt=new T.CanvasTexture(Board.cv);bt.anisotropy=8;
Board.onChange=()=>bt.needsUpdate=true;
box(bw+.3,bh+.3,.12,dark,0,by,-7.93);
const board=plane(bw,bh,new T.MeshBasicMaterial({map:bt}),0,by,-7.85);
box(bw,.08,.25,wood,0,by-bh/2-.18,-7.82);

const door=new T.Group();door.position.set(5.2,0,-7.82);scene.add(door);
box(1.6,3.55,.12,wood,.8,1.8,0,door);
box(1.1,1.2,.06,dark,.8,2.55,.07,door);
add(sph(.09),gold,1.4,1.75,.16,door);
let say=()=>{},onKey=()=>{},rattle=0;

const key=new T.Group();
add(new T.TorusGeometry(.14,.045,16,32),gold,-.22,0,0,key);
add(cyl(.04,.04,.45),gold,.12,0,0,key).rotation.z=Math.PI/2;
scene.add(key);key.visible=false;

let yaw=0,pitch=0,busy=false,down=null,open=0;
const home=new T.Vector3();
function fit(){
 const w=innerWidth,h=innerHeight,t=Math.tan(31*Math.PI/180);
 R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
 home.set(0,by+(tall?.15:.1),-7.85+Math.max(bw/2/t/(w/h)*1.06,bh/2/t*(tall?1.2:1.35)));
}
const face=()=>{fit();cam.position.copy(home);yaw=pitch=0};
addEventListener('resize',face);

const tappable=[board,man,door,key];
const ray=new T.Raycaster();
const cast=e=>{
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);
 return ray.intersectObjects(tappable,true).find(h=>h.object.visible);
};
const onBoard=h=>h&&h.object===board;
const boardPoint=h=>[h.uv.x*Board.cv.width,(1-h.uv.y)*Board.cv.height];

cv.onpointerdown=e=>{
 if(busy)return;
 const h=cast(e);
 down={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,drag:onBoard(h)&&Board.tap(...boardPoint(h),true)};
 cv.setPointerCapture(e.pointerId);
};
cv.onpointermove=e=>{
 if(!down||busy)return;
 if(down.drag){const h=cast(e);if(onBoard(h))Board.tap(...boardPoint(h),true)}
 else{yaw+=(e.clientX-down.x)*.005;pitch=Math.max(-.7,Math.min(.7,pitch+(e.clientY-down.y)*.004))}
 down.x=e.clientX;down.y=e.clientY;
};
cv.onpointerup=e=>{
 if(!down||busy)return;
 const d=down;down=null;
 if(d.drag||Math.hypot(e.clientX-d.sx,e.clientY-d.sy)>9)return;
 const h=cast(e);
 if(onBoard(h)){Board.tap(...boardPoint(h))}
 else if(h){
  if(h.object===door||h.object.parent===door){rattle=1;say('Locked. Answer on the board to open it.')}
  if(h.object===man||h.object.parent===man)walking=!walking;
  if(h.object===key||h.object.parent===key){key.visible=false;onKey()}
 }
};

const tween=(ms,f)=>new Promise(res=>{const s=performance.now();const step=()=>{const k=Math.min(1,(performance.now()-s)/ms);f(k<.5?2*k*k:1-2*(1-k)**2);k<1?requestAnimationFrame(step):res()};step()});
function loop(t){
 requestAnimationFrame(loop);
 if(!document.body.classList.contains('playing'))return;
 cam.rotation.set(pitch,yaw,0);
 if(walking)ph+=.045;
 legs.forEach(([a,b],i)=>{const p=ph+i*Math.PI;a.rotation.z=.42*Math.sin(p);b.rotation.z=-.85*Math.max(0,Math.cos(p))-.06});
 rattle*=.92;door.rotation.y=-open*1.9+Math.sin(t/25)*rattle*.04;
 R.render(scene,cam);
}
face();requestAnimationFrame(loop);

return{face,on(s,k){say=s;onKey=k},
enter(){busy=false;open=0;const x=[-4.7,-2.6,2.6,4.7],z=[-2.8,.2,3.2];key.position.set(x[Math.random()*4|0]+.3,1.75,z[Math.random()*3|0]);key.visible=true;face()},
async leave(ok){
 busy=true;down=null;
 const p=cam.position.clone(),y=Math.atan2(Math.sin(yaw),Math.cos(yaw)),pi=pitch,to=new T.Vector3(5.2,2.5,-3.2);
 await tween(1100,k=>{cam.position.lerpVectors(p,to,k);yaw=y*(1-k);pitch=pi*(1-k)});
 await tween(800,k=>open=k);
 const q=new T.Vector3(5.2,2.3,-7.3);
 await tween(1000,k=>{cam.position.lerpVectors(to,q,k);if(k>.6)document.querySelector('#fade').classList.add('on')});
}}})();
