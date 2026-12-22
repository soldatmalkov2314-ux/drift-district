import * as THREE from 'three';
import './style.css';

const mount=document.querySelector('#game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9bb4c5);
scene.fog=new THREE.Fog(0x9bb4c5,65,260);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,600);
camera.position.set(0,5,10);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xdcecff,0x35404a,2.1));
const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(-35,55,25);sun.castShadow=true;scene.add(sun);
const mat=(c,r=.8)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const asphalt=mat(0x252b31),lineMat=mat(0xe9e9df),grass=mat(0x536e59),concrete=mat(0x747c82),glass=mat(0x142c3c,.25);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(500,500),grass);ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
const road=new THREE.Mesh(new THREE.PlaneGeometry(24,420),asphalt);road.rotation.x=-Math.PI/2;road.position.set(0,0,-135);road.receiveShadow=true;scene.add(road);
for(let z=70;z>-345;z-=12){const dash=new THREE.Mesh(new THREE.BoxGeometry(.22,.025,5),lineMat);dash.position.set(0,.025,z);scene.add(dash)}
for(const x of [-12.2,12.2]){const edge=new THREE.Mesh(new THREE.BoxGeometry(.35,.25,420),concrete);edge.position.set(x,.05,-135);scene.add(edge)}
// Urban skyline, street lamps and roadside blocks
for(let i=0;i<42;i++){const z=55-i*9.5;for(const side of [-1,1]){const h=8+(i*7%19),w=5+(i%3)*2;const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,7),mat([0x394550,0x53616b,0x303b46][i%3]));b.position.set(side*(20+(i%4)*4),h/2,z);b.castShadow=true;scene.add(b);const win=new THREE.Mesh(new THREE.BoxGeometry(w*.72,.12,.08),mat(0x9eb7c5,.4));win.position.set(b.position.x,h*.63,z-3.56);scene.add(win)}}
for(let z=60;z>-340;z-=25){for(const x of [-15,15]){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.08,.12,5,8),mat(0x252b30));pole.position.set(x,2.5,z);scene.add(pole);const lamp=new THREE.Mesh(new THREE.BoxGeometry(1.2,.12,.35),mat(0xffe6b0));lamp.position.set(x+(x<0?.45:-.45),5,z);scene.add(lamp)}}
function makeCar(color=0xe34a32){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(2.05,.62,4.1),mat(color,.35));body.position.y=.75;body.castShadow=true;g.add(body);const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.55,.72,1.9),glass);cabin.position.set(0,1.38,-.15);g.add(cabin);const hood=new THREE.Mesh(new THREE.BoxGeometry(1.9,.12,1.1),mat(color,.3));hood.position.set(0,1.06,1.35);g.add(hood);for(const x of [-1,1])for(const z of [-1.35,1.35]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.28,16),mat(0x101215));w.rotation.z=Math.PI/2;w.position.set(x*1.04,.48,z);w.castShadow=true;g.add(w)}const lampmat=mat(0xf4edcf);for(const x of [-.65,.65]){const l=new THREE.Mesh(new THREE.BoxGeometry(.42,.16,.08),lampmat);l.position.set(x,.88,2.06);g.add(l)}return g}
const car=makeCar();scene.add(car);car.position.set(0,0,12);
const cones=[];function addCone(x,z){const c=new THREE.Mesh(new THREE.ConeGeometry(.48,1.15,12),mat(0xff762e));c.position.set(x,.58,z);scene.add(c);cones.push(c)}
for(let i=0;i<16;i++){addCone((i%2?1:-1)*(4.5+(i%3)), -35-i*12)}
let mode='menu',speed=0,steer=0,heading=0,drift=0,checkpoint=0,carIndex=0;
const cars=[['NIGHTRUN S',0xe34a32],['VORTEX R',0x398bd0],['KAIRO GT',0xe0d8c8]];
let power=6,grip=5;const keys={left:false,right:false,gas:false,brake:false,hand:false};
const $=id=>document.getElementById(id);
function showToast(t){$('toast').textContent=t;setTimeout(()=>{$('toast').textContent=''},1700)}
function start(m){mode=m;$('menu').classList.add('hidden');$('garage').classList.add('hidden');$('controls').classList.remove('hidden');$('modeLabel').textContent=m==='skill'?'SKILL TEST':'FREE DRIVE';$('progress').textContent=m==='skill'?'CHECKPOINT 0 / 12':'CITY RUN';car.position.set(0,0,12);speed=0;heading=0;checkpoint=0}
$('driveBtn').onclick=()=>start('city');$('skillBtn').onclick=()=>start('skill');
$('garageBtn').onclick=()=>{$('menu').classList.add('hidden');$('garage').classList.remove('hidden')};
$('backGarage').onclick=()=>{$('garage').classList.add('hidden');$('menu').classList.remove('hidden')};
function selectCar(){const c=cars[carIndex];$('carName').textContent=c[0];car.children[0].material.color.setHex(c[1]);showToast(c[0])}
$('prevCar').onclick=()=>{carIndex=(carIndex+cars.length-1)%cars.length;selectCar()};
$('nextCar').onclick=()=>{carIndex=(carIndex+1)%cars.length;selectCar()};
$('power').oninput=e=>power=+e.target.value;$('grip').oninput=e=>grip=+e.target.value;
$('exitBtn').onclick=()=>{mode='menu';$('controls').classList.add('hidden');$('menu').classList.remove('hidden');speed=0};
document.querySelectorAll('[data-control]').forEach(b=>{const k=b.dataset.control;const down=e=>{e.preventDefault();keys[k]=true};const up=e=>{e.preventDefault();keys[k]=false};b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up)});
addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='a')keys.left=true;if(e.key==='ArrowRight'||e.key==='d')keys.right=true;if(e.key==='ArrowUp'||e.key==='w')keys.gas=true;if(e.key==='ArrowDown'||e.key==='s')keys.brake=true;if(e.key===' ')keys.hand=true});
addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key==='a')keys.left=false;if(e.key==='ArrowRight'||e.key==='d')keys.right=false;if(e.key==='ArrowUp'||e.key==='w')keys.gas=false;if(e.key==='ArrowDown'||e.key==='s')keys.brake=false;if(e.key===' ')keys.hand=false});
function checkpointGate(z){const target=-45-checkpoint*23;if(checkpoint<12&&Math.abs(z-target)<1.8){checkpoint++;$('progress').textContent=`CHECKPOINT ${checkpoint} / 12`;showToast(checkpoint===12?'TEST COMPLETE':'CHECKPOINT '+checkpoint);if(checkpoint===12)speed=0}}
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
if(mode!=='menu'&&mode!=='garage'){
 const accel=keys.gas?18*(power/6):0;speed+=accel*dt;speed-=keys.brake?30*dt:5.5*dt;speed=Math.max(0,Math.min(speed,48));
 const steerInput=(keys.left?1:0)-(keys.right?1:0);steer=THREE.MathUtils.damp(steer,steerInput,7,dt);
 const hand=keys.hand?1:0;drift=THREE.MathUtils.damp(drift,hand?1:Math.abs(steer)*.25,4,dt);
 heading+=steer*speed*.0018*(1+drift*.7)*dt*60;
 const forward=new THREE.Vector3(Math.sin(heading),0,-Math.cos(heading));
 car.position.addScaledVector(forward,speed*dt*.55);
 car.position.x=THREE.MathUtils.clamp(car.position.x,-9.5,9.5);
 car.rotation.y=heading-steer*drift*.16;car.rotation.z=-steer*drift*.07;
 if(mode==='skill')checkpointGate(car.position.z);
 camera.position.lerp(new THREE.Vector3(car.position.x-forward.x*9,5.1,car.position.z-forward.z*9),1-Math.pow(.001,dt));
 camera.lookAt(car.position.x,1,car.position.z-4);
 $('speed').textContent=String(Math.round(speed*4.2)).padStart(3,'0');$('gear').textContent=String(Math.max(1,Math.min(6,Math.floor(speed/8)+1)));
}
renderer.render(scene,camera)}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))});
