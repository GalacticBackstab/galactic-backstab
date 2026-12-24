(()=>{
const $=id=>document.getElementById(id),G=window.GB;if(!G||!window.THREE)return;
const T=THREE;
const base=[
{name:"Vanguard",icon:"🛡️",bonus:2,penalty:"Fluchtchance −15 %",desc:"Frontkämpfer: +2 Grundstärke. Dafür schwerfällig und schlechter beim Weglaufen.",color:0xb84e63,shape:"heavy"},
{name:"Scout",icon:"🛰️",bonus:1,penalty:"−1 Stärke im direkten Kampf",desc:"Späher: +1 Grundstärke und bessere Flucht. Im offenen Schlagabtausch etwas schwächer.",color:0x55c9b9,shape:"light"},
{name:"Techniker",icon:"🔧",bonus:0,penalty:"−1 Stärke ohne Ausrüstung",desc:"Mechaniker: jedes angelegte Ausrüstungsteil zählt +1 zusätzlich. Ohne Gear −1 Stärke.",color:0xd19a48,shape:"tech"},
{name:"Psion",icon:"🧠",bonus:1,penalty:"−1 Stärke gegen Monster ohne Spezialfähigkeit",desc:"Mentale Kriegsführung: +1 Grundstärke, aber gegen simple Gegner −1.",color:0x9b70df,shape:"psi"},
{name:"Sanitäter",icon:"✚",bonus:0,penalty:"−1 Stärke",desc:"Feldarzt: einmal pro Niederlage keinen Levelverlust. Dafür −1 Stärke.",color:0x68b6e8,shape:"medic"},
{name:"Plünderer",icon:"💰",bonus:1,penalty:"−1 Verteidigung bei Flüchen",desc:"Loot-Profi: +1 Stärke und nach einem Sieg eine zusätzliche Schatzkarte.",color:0xd6b85d,shape:"rogue"}
];
let selected="Vanguard",scene,camera,renderer,crew=[],doors=[],clock=0,walk=0,lastTurn=-1,roomName="HANGAR · SEKTOR 01";
window.GB_BASE_CLASSES=base;
function setupClasses(){
const host=$("baseClassChoices");if(!host)return;
host.innerHTML=base.map(b=>'<button type="button" class="base-class '+(b.name===selected?"selected":"")+'" data-base="'+b.name+'"><b>'+b.icon+" "+b.name+" · "+(b.bonus>=0?"+":"")+b.bonus+" Stärke</b><small>"+b.desc+"</small><small><b>Nachteil:</b> "+b.penalty+"</small></button>').join("");
host.querySelectorAll("button").forEach(b=>b.onclick=()=>{selected=b.dataset.base;window.GB_BASE_CLASS=selected;setupClasses()});
window.GB_BASE_CLASS=selected;
}
function mat(color,metal=.35,rough=.45,emissive=0){return new T.MeshStandardMaterial({color,metalness:metal,roughness:rough,emissive,emissiveIntensity:emissive?0.35:0})}
function box(parent,x,y,z,sx,sy,sz,m){const o=new T.Mesh(new T.BoxGeometry(sx,sy,sz),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function sphere(parent,x,y,z,r,m,sx=1,sy=1,sz=1){const o=new T.Mesh(new T.SphereGeometry(r,16,12),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;parent.add(o);return o}
function cylinder(parent,x,y,z,rt,rb,h,m){const o=new T.Mesh(new T.CylinderGeometry(rt,rb,h,12),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
function makeCharacter(p,index){
const g=new T.Group(),bc=base.find(x=>x.name===p.baseClass)||base.find(x=>x.name===selected)||base[0];
const cl=p.cls||"Space Marine",isBot=!!p.bot;
const colors={"Space Marine":0x526c9c,Hacker:0x3c9b9b,Kopfgeldjäger:0x9a6546,"Weltraum-Pirat":0x9a4f6e,Psioniker:0x785da9,Schrottsammler:0x8a8953,Diplomat:0x8b9baf,"Bio-Techniker":0x538c68};
const main=mat(colors[cl]||bc.color,.55,.35),trim=mat(bc.color,.65,.25,bc.color),dark=mat(0x121b2c,.7,.3),skin=mat(isBot?0x8da4bd:0xc9a48a,.1,.7),visor=mat(0x6cecff,.35,.15,0x1b8aa9);
const heavy=bc.shape==="heavy"||cl==="Space Marine",psi=bc.shape==="psi"||cl==="Psioniker",tech=bc.shape==="tech"||cl==="Hacker"||cl==="Schrottsammler";
box(g,0,.98,0,.72,1.05,.42,main);
box(g,0,1.02,.225,.48,.7,.035,trim);
sphere(g,0,1.85,0,.34,skin,1,.95,.9);
const helmet=sphere(g,0,1.91,.02,.38,main,1.08,.88,.95);
box(g,0,1.91,.335,.42,.12,.04,visor);
if(heavy){box(g,-.48,1.34,0,.36,.48,.48,trim);box(g,.48,1.34,0,.36,.48,.48,trim);sphere(g,0,2.25,0,.12,trim,1,1.4,1)}
if(tech){box(g,-.5,1.35,0,.23,.55,.3,dark);box(g,.5,1.35,0,.23,.55,.3,dark);sphere(g,.51,1.53,.18,.12,visor)}
if(psi){const ring=new T.Mesh(new T.TorusGeometry(.48,.045,8,32),trim);ring.position.y=2.28;ring.rotation.x=Math.PI/2;g.add(ring)}
for(const x of [-.2,.2]){cylinder(g,x,.34,0,.13,.16,.66,dark);box(g,x,.06,.09,.28,.12,.45,trim)}
for(const x of [-.49,.49]){cylinder(g,x,1.0,0,.13,.17,.68,main);sphere(g,x,.66,0,.15,trim)}
// Base-class silhouettes and class insignia
if(bc.shape==="light"){const pack=box(g,0,1.18,-.34,.5,.75,.22,trim);pack.rotation.x=-.1}
if(bc.shape==="medic"){box(g,0,1.45,.25,.18,.42,.04,mat(0xf4f5f8));box(g,0,1.45,.28,.38,.13,.04,mat(0xc94e64))}
if(cl==="Weltraum-Pirat"){const hat=box(g,0,2.28,0,.68,.12,.42,dark);hat.rotation.z=-.08}
if(cl==="Kopfgeldjäger"){const scope=box(g,.35,1.98,.25,.2,.08,.08,trim);scope.rotation.z=-.3}
if(cl==="Bio-Techniker"){sphere(g,.38,1.18,-.2,.2,mat(0x63d58c,.1,.2,0x237a43))}
if(cl==="Diplomat"){const cape=box(g,0,1.35,-.28,.65,.82,.08,mat(0x394b70));cape.rotation.x=-.12}
const gear=p.gear||[];
gear.forEach((item,i)=>{const slot=item.slot||"gear";if(slot==="weapon"){const w=box(g,.64,1.0,.06,.13,.82,.14,mat(0xaabbd0,.85,.2));w.rotation.z=-.12;box(g,.64,1.37,.06,.22,.15,.18,trim)}else if(slot==="armor"){box(g,0,1.05,.25,.82,.72,.15,trim)}else if(slot==="boots"){for(const x of [-.2,.2])box(g,x,.09,.18,.3,.16,.48,trim)}else if(slot==="helmet"){sphere(g,0,1.98,.02,.43,trim,1.05,.85,1);box(g,0,1.98,.42,.45,.12,.04,visor)}else{sphere(g,-.57,1.72,0,.15,mat(0x67d9f4,.4,.2,0x287aaf))}});
g.userData={id:p.id,name:p.name,gear:gear.map(x=>x.name),className:cl};return g;
}
function makeDoor(x,index){
const g=new T.Group();g.position.set(x,0,-5.7);const frame=mat(0x647fa5,.8,.25),leaf=mat([0x3b7c8f,0x74528c,0x916b42][index],.65,.3,[0x1d5267,0x4b2b70,0x654020][index]);
box(g,0,1.45,0,1.55,2.95,.28,frame);box(g,0,1.45,.17,1.22,2.63,.12,leaf);
for(let y=.45;y<2.6;y+=.42)box(g,0,y,.25,1.0,.035,.025,mat(index===0?0x6deaff:index===1?0xff67ba:0xffd166,.3,.2,0x5c9db8));
sphere(g,.43,1.35,.27,.09,mat(0xffd166,.6,.2,0x997733));g.userData={door:index};return g;
}
function build(){
const host=$("crewWorld");if(!host||renderer||host.clientWidth<1||host.clientHeight<1)return;
scene=new T.Scene();scene.background=new T.Color(0x07101f);scene.fog=new T.Fog(0x07101f,12,30);
camera=new T.PerspectiveCamera(54,host.clientWidth/host.clientHeight,.1,100);camera.position.set(0,4.2,9.5);camera.lookAt(0,1.2,-2.2);
renderer=new T.WebGLRenderer({canvas:$("crewCanvas"),antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.8));renderer.setSize(host.clientWidth,host.clientHeight);renderer.shadowMap.enabled=false;
scene.add(new T.HemisphereLight(0xb9d8ff,0x101525,1.65));
const key=new T.DirectionalLight(0xffe6c6,2.1);key.position.set(3,8,5);key.castShadow=true;scene.add(key);
const fill=new T.PointLight(0x43d9ff,4,18);fill.position.set(-4,3,-4);scene.add(fill);
const floor=box(scene,0,-.28,-2,18,.5,22,mat(0x172842,.8,.34));floor.receiveShadow=true;
for(const x of [-8.7,8.7]){box(scene,x,2.5,-2,.35,5,22,mat(0x253c5c,.7,.35));for(let z=-11;z<9;z+=2)box(scene,x*.98,2.7,z,.12,.12,.12,mat(0x5deaff,.2,.2,0x1e8199))}
// Open ceiling for unobstructed third-person camera
for(let z=-10;z<8;z+=2)box(scene,0,.005,z,.045,.02,16,mat(0x3b668a,.2,.3,0x174c68));
doors=[makeDoor(-4.6,0),makeDoor(0,1),makeDoor(4.6,2)];doors.forEach(d=>scene.add(d));
const beacon=new T.PointLight(0x9c5eff,3,8);beacon.position.set(0,3,-5);scene.add(beacon);
}
function getPlayers(){return G.getState()?.players||[]}
function syncCrew(){
const s=G.getState();if(!s)return;
const players=s.players||[],active=s.players[s.turn%s.players.length];
if(active&&active.id!==lastTurn){walk=1;lastTurn=active.id}
crew.forEach(c=>scene.remove(c));crew=[];if(scene.userData.enemy){scene.remove(scene.userData.enemy);scene.userData.enemy=null}const e=s.encounter;if(e&&!e.pending){const m=new T.Group(),skin=mat(0x9b486c,.3,.5),eye=mat(0xff365c,.2,.2,0xff365c);sphere(m,0,1.3,0,.85,skin,1,1.2,.8);sphere(m,0,2.4,0,.6,skin);for(const x of [-.25,.25])sphere(m,x,2.45,.51,.12,eye);for(const x of [-1,1]){cylinder(m,x,1.25,0,.23,.3,1.5,skin);cylinder(m,x*.45,.45,0,.25,.3,.9,skin)}m.position.set(0,0,-3.5);scene.add(m);scene.userData.enemy=m;}
players.forEach((p,i)=>{const model=makeCharacter(p,i);const isActive=p.id===active?.id;model.position.set(isActive?0:(i-(players.length-1)/2)*1.45,0,isActive?2.4:4.2+Math.floor(i/4)*1.2);model.userData.baseZ=isActive?2.4:4.2+Math.floor(i/4)*1.2;model.userData.active=isActive;model.scale.setScalar(isActive?1.12:.9);model.rotation.y=isActive?Math.PI:Math.PI;scene.add(model);crew.push(model)});
const h=$("worldLead");if(h)h.textContent="VORNE: "+(active?.name||"—")+" · "+(active?.cls||"");const r=$("worldRoom");if(r)r.textContent=roomName;
renderRoomChoices();
}
function renderRoomChoices(){
const host=$("roomChoices"),s=G.getState();if(!host||!s)return;
if(s.encounter||s.winner||s.players[s.turn]?.id!==G.getMe()){host.innerHTML='<div class="muted">Die Crew folgt dem aktuellen Gruppenmitglied.</div>';return}
const options=[["Hangar der Fehlentscheidungen","Ein offener Raum mit verdächtig viel Platz."],["Bio-Labor 09","Organische Lebensformen und schlechte Gerüche."],["Maschinenkathedrale","Alte Technik. Noch ältere Flüche."]];
host.innerHTML=options.map((o,i)=>'<button class="room-choice" data-room="'+i+'"><b>🚪 '+o[0]+'</b><small>'+o[1]+'</small></button>').join("");
host.querySelectorAll("button").forEach(b=>b.onclick=()=>chooseRoom(+b.dataset.room));
}
function chooseRoom(i){
const s=G.getState();if(!s||s.encounter||s.players[s.turn]?.id!==G.getMe())return;
const pool=G.getDoors();const themed=pool.filter(x=>i===0?(/Mech|Toaster|Würfel|Staubsauger|Parkautomat|Büroklammer|Router/i.test(x.name)):i===1?(/Kakerlake|Pilz|Krake|Kaninchen|Krabbe|Kater|Lama|Wal/i.test(x.name)):true);
const list=themed.length?themed:pool;const d=list[Math.floor(Math.random()*list.length)];
roomName=["HANGAR · SEKTOR 01","BIO-LABOR · SEKTOR 09","MASCHINENKATHEDRALE · SEKTOR 13"][i];
walk=0;doors.forEach((door,j)=>door.rotation.y=j===i?-1.35:0);scene.fog.color.set(i===0?0x101d32:i===1?0x18332c:0x261d39);s.encounter={...d,pending:true};s.phase="opening";G.say(G.getState().players[s.turn].name+" führt die Crew durch "+roomName+". Die Gruppe rückt gemeinsam vor…");G.save();
setTimeout(()=>{if(!G.getState()?.encounter)return;G.getState().encounter.pending=false;G.getState().phase="combat";G.say("Im Raum wartet "+d.name+"! "+(d.ability||d.flavor));G.save()},1350);
}
window.GB_CHOOSE_ROOM=chooseRoom;
function animate(){
requestAnimationFrame(animate);if(!renderer)return;clock+=.016;
if(walk<1){walk=Math.min(1,walk+.012);crew.forEach((c,i)=>{const target=c.userData.baseZ-(walk*(c.userData.active?2.8:1.25));c.position.z+=(target-c.position.z)*.07;c.position.y=Math.abs(Math.sin(clock*5+i))*.04})}
crew.forEach((c,i)=>{c.rotation.y=Math.PI+Math.sin(clock*.7+i)*.025;c.position.y+=Math.sin(clock*2+i)*.0015});
doors.forEach((d,i)=>{d.rotation.y=Math.sin(clock*.6+i)*.025});
if(scene.userData.enemy){scene.userData.enemy.rotation.y=Math.sin(clock)*.15;scene.userData.enemy.position.y=Math.sin(clock*2)*.05}renderer.render(scene,camera);
}
function resize(){const h=$("crewWorld");if(!renderer||!h)return;camera.aspect=h.clientWidth/h.clientHeight;camera.updateProjectionMatrix();renderer.setSize(h.clientWidth,h.clientHeight)}
const oldRender=window.render;window.render=function(){oldRender();try{if(!renderer)build();if(renderer){resize();syncCrew();renderer.render(scene,camera)}}catch(e){console.error("3D world:",e);$("worldRoom").textContent="3D-Fehler: "+e.message}};
const oldPower=window.power;window.power=p=>{
let value=oldPower(p),bc=base.find(x=>x.name===p.baseClass);
if(bc)value+=bc.bonus;
if(p.baseClass==="Techniker")value+=p.gear.length? p.gear.length:-1;
if(p.baseClass==="Psion"&&G.getState()?.encounter&&!G.getState().encounter.ability)value-=1;
if(p.baseClass==="Sanitäter")value-=1;
return value;
};
const oldFight=window.fight;window.fight=function(){const p=G.getState()?.players.find(x=>x.id===G.getMe());oldFight();if(p&&p.baseClass==="Plünderer"&&p.level>1&&!G.getState()?.winner){p.hand.push({...G.getLoot()[Math.floor(Math.random()*G.getLoot().length)]});G.save()}};
const oldFlee=window.flee;window.flee=function(){const p=G.getState()?.players.find(x=>x.id===G.getMe());if(p?.baseClass==="Scout"&&Math.random()<.25){const s=G.getState();G.say(p.name+" nutzt Scout-Training und entkommt automatisch.");s.encounter=null;s.turn=(s.turn+1)%s.players.length;G.save();return}if(p?.baseClass==="Vanguard"&&Math.random()<.15){const s=G.getState();G.say("Vanguard-Training: Die schwere Rüstung hält den Rückschlag ab.");s.encounter=null;s.turn=(s.turn+1)%s.players.length;G.save();return}oldFlee()};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>{setupClasses();build();animate();window.addEventListener("resize",resize)});else{setupClasses();build();animate();window.addEventListener("resize",resize)}
})();
