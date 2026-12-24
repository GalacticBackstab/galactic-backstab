(()=>{
let renderer=null,raf=0,observer=null,lastKey="",busy=false;
const $=id=>document.getElementById(id);
function scene(){
 const host=$("encounter");if(!host||!window.THREE)return;
 const title=host.querySelector(".monster")?.textContent||"UNKNOWN";
 const isMonster=!!host.querySelector(".monster")&&!title.includes("Die Luft riecht")&&!title.includes("Die Tür entriegelt");
 const key=(isMonster?"monster:":"door:")+title;
 if(key===lastKey&&host.querySelector("canvas"))return;lastKey=key;
 let area=host.querySelector(".arena3d");
 if(!area){area=document.createElement("div");area.className="arena3d";host.prepend(area)}
 area.innerHTML='<canvas aria-label="Animierte 3D-Spielszene"></canvas><div class="scene-caption">'+(isMonster?"GEFAHR IN DER ARENA":"DIE SCHLEUSE ZUM UNBEKANNTEN")+'</div>';
 const canvas=area.querySelector("canvas"),T=THREE,w=Math.max(300,area.clientWidth||700),h=Math.max(180,area.clientHeight||270);
 if(raf)cancelAnimationFrame(raf);if(renderer){renderer.dispose();renderer=null}
 const sc=new T.Scene();const glow=getComputedStyle(document.documentElement).getPropertyValue("--room-glow").trim()||"#53d9ff";const col=new T.Color(glow);
 sc.background=new T.Color(0x0b1325);
 const cam=new T.PerspectiveCamera(38,w/h,.1,100);cam.position.set(0,3.8,8.5);cam.lookAt(0,1.25,0);
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(w,h,false);renderer.shadowMap.enabled=true;
 sc.add(new T.HemisphereLight(0xb9d7ff,0x151020,1.9));
 const keyLight=new T.DirectionalLight(0xffffff,2.2);keyLight.position.set(4,8,6);keyLight.castShadow=true;sc.add(keyLight);
 const glowLight=new T.PointLight(col,3.4,14);glowLight.position.set(-2,3,2);sc.add(glowLight);
 const floor=new T.Mesh(new T.CircleGeometry(4,64),new T.MeshStandardMaterial({color:0x182849,metalness:.7,roughness:.35}));floor.rotation.x=-Math.PI/2;floor.position.y=-.12;floor.scale.set(1.7,1,1);sc.add(floor);
 const ring=new T.Mesh(new T.TorusGeometry(2.5,.04,8,80),new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.65}));ring.rotation.x=Math.PI/2;ring.position.y=-.04;sc.add(ring);
 const group=new T.Group();sc.add(group);let doorPivot=null;
 if(!isMonster){
  const frameMat=new T.MeshStandardMaterial({color:0x506e9c,metalness:.8,roughness:.25});
  const doorMat=new T.MeshStandardMaterial({color:0x1b3156,metalness:.65,roughness:.3,emissive:0x122747});
  const frame=new T.Mesh(new T.BoxGeometry(2.5,3.3,.42),frameMat);frame.position.y=1.55;group.add(frame);
  const inner=new T.Mesh(new T.BoxGeometry(2.05,2.85,.15),new T.MeshStandardMaterial({color:0x030916,emissive:col,emissiveIntensity:.22}));inner.position.set(0,1.55,.25);group.add(inner);
  doorPivot=new T.Group();doorPivot.position.set(-.98,0,.4);group.add(doorPivot);
  const leaf=new T.Mesh(new T.BoxGeometry(1.95,2.82,.18),doorMat);leaf.position.set(.975,1.55,0);doorPivot.add(leaf);
  for(let i=0;i<5;i++){const bar=new T.Mesh(new T.BoxGeometry(.055,2.55,.05),new T.MeshStandardMaterial({color:i%2?0x4fe8ed:0xff4d9d,emissive:i%2?0x1d7b91:0x8c164f}));bar.position.set(.35+i*.3,1.55,.13);doorPivot.add(bar)}
  const knob=new T.Mesh(new T.SphereGeometry(.11,16,12),new T.MeshStandardMaterial({color:0xffd166,metalness:.8}));knob.position.set(1.7,1.45,.17);doorPivot.add(knob);
 }else{
  const seed=title.split("").reduce((a,ch)=>a+ch.charCodeAt(0),0),skin=new T.MeshStandardMaterial({color:new T.Color().setHSL((seed%360)/360,.62,.48),roughness:.55}),dark=new T.MeshStandardMaterial({color:0x172036,metalness:.3}),eyes=new T.MeshStandardMaterial({color:0xff315f,emissive:0xff1649,emissiveIntensity:1.6});
  const body=new T.Mesh(new T.SphereGeometry(.82,20,16),skin);body.scale.set(.9,1.15,.7);body.position.y=1.35;group.add(body);
  const head=new T.Mesh(new T.SphereGeometry(.59,20,16),skin);head.scale.set(1.1,.9,.9);head.position.y=2.35;group.add(head);
  for(const x of [-.24,.24]){const eye=new T.Mesh(new T.SphereGeometry(.11,12,10),eyes);eye.position.set(x,2.4,.49);group.add(eye)}
  for(const x of [-.98,.98]){const arm=new T.Mesh(new T.CylinderGeometry(.18,.22,1.25,12),skin);arm.position.set(x,1.35,0);arm.rotation.z=x<0?-.5:.5;group.add(arm);const claw=new T.Mesh(new T.ConeGeometry(.22,.55,8),dark);claw.position.set(x*1.12,.68,.1);claw.rotation.z=Math.PI;group.add(claw)}
  for(const x of [-.36,.36]){const leg=new T.Mesh(new T.CylinderGeometry(.2,.25,1.05,10),dark);leg.position.set(x,.35,0);group.add(leg)}
  for(let i=0;i<3;i++){const horn=new T.Mesh(new T.ConeGeometry(.13,.5,8),skin);horn.position.set((i-1)*.35,2.95,0);group.add(horn)}
  const aura=new T.Mesh(new T.TorusGeometry(1.5,.045,8,64),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.75}));aura.position.y=.12;aura.rotation.x=Math.PI/2;group.add(aura);
 }
 const particles=new T.Group();for(let i=0;i<40;i++){const p=new T.Mesh(new T.SphereGeometry(.025+(i%3)*.008,6,6),new T.MeshBasicMaterial({color:i%2?col:0xff6ab1}));p.position.set((Math.random()-.5)*8,Math.random()*4,(Math.random()-.5)*4-1);particles.add(p)}sc.add(particles);
 let t=0;const doorStarts=host.classList.contains("door-opening");function animate(){raf=requestAnimationFrame(animate);t+=.012;if(doorPivot){const target=host.classList.contains("door-opening")?-1.85:0;doorPivot.rotation.y+=(target-doorPivot.rotation.y)*.035}if(isMonster){group.rotation.y=Math.sin(t*.7)*.18;group.position.y=.05+Math.sin(t*2)*.08}else group.position.y=.03+Math.sin(t*1.5)*.025;ring.rotation.z=t*.2;particles.rotation.y=t*.025;renderer.render(sc,cam)}animate();
}
function boot(){const game=$("game");if(!game)return;observer=new MutationObserver(()=>{if(!game.classList.contains("hidden")){if(!busy){busy=true;requestAnimationFrame(()=>{scene();busy=false})}}});observer.observe(game,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});window.addEventListener("resize",()=>{lastKey="";scene()});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();