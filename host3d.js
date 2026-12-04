// Presentador 3D (solo en la tele): Paco Pelotas. Muñeco hecho con primitivas de three.js,
// materiales físicos suaves, animación a 60 fps con suavizado por tiempo y boca sincronizada con la voz.
import * as THREE from "https://unpkg.com/three@0.160.0/build/three.module.js";

export function init(box){
  const W=()=>box.clientWidth||260,H=()=>box.clientHeight||380;
  const R=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"});
  R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));R.setSize(W(),H());
  R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.0;
  box.appendChild(R.domElement);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,W()/H(),.1,100);cam.position.set(0,2.05,9.2);cam.lookAt(0,1.85,0);

  // Entorno: degradado cálido de estudio de tele para reflejos suaves
  {const c=document.createElement("canvas");c.width=256;c.height=128;const x=c.getContext("2d"),g=x.createLinearGradient(0,0,0,128);
   g.addColorStop(0,"#fff6ea");g.addColorStop(.45,"#ffd9c4");g.addColorStop(.55,"#b05070");g.addColorStop(1,"#3a1c2c");x.fillStyle=g;x.fillRect(0,0,256,128);
   x.fillStyle="#ffffff";x.fillRect(40,18,50,22);x.fillRect(170,22,40,16);
   const tx=new THREE.CanvasTexture(c);tx.mapping=THREE.EquirectangularReflectionMapping;tx.colorSpace=THREE.SRGBColorSpace;
   const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromEquirectangular(tx).texture;tx.dispose();pm.dispose()}
  scene.add(new THREE.HemisphereLight(0xfff4e0,0x553344,.9));
  const key=new THREE.DirectionalLight(0xfff1e0,2.4);key.position.set(3,6,6);scene.add(key);
  const rim=new THREE.DirectionalLight(0xff8fc8,1.6);rim.position.set(-5,4,-4);scene.add(rim);
  const fill=new THREE.DirectionalLight(0x9fc4ff,.5);fill.position.set(-4,1,5);scene.add(fill);

  const P=(c,o)=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:.5,metalness:0},o||{}));
  const INK=new THREE.MeshBasicMaterial({color:0x2b1d16,side:THREE.BackSide});
  const mesh=(g,m,par,o)=>{const x=new THREE.Mesh(g,m);if(o&&o.ol!==false){const l=new THREE.Mesh(g,INK);l.scale.setScalar(1+(o&&o.ol||.035));x.add(l)}(par||scene).add(x);return x};
  const SKIN=P(0xffc4a0,{roughness:.55,sheen:.6,sheenColor:new THREE.Color(0xffb0a0),sheenRoughness:.5}),
   SUIT=P(0xc0122c,{roughness:.38,clearcoat:.45,clearcoatRoughness:.3}),
   SHIRT=P(0xffffff,{roughness:.7}),GOLD=P(0xffc21a,{metalness:.85,roughness:.25}),HAIR=P(0x1a0f0a,{roughness:.5,clearcoat:.35,clearcoatRoughness:.4}),
   DARK=P(0x231a26,{roughness:.6}),SHOE=P(0x0a0a0a,{roughness:.35,clearcoat:.5,clearcoatRoughness:.3}),WHITE=P(0xffffff,{roughness:.1,clearcoat:1}),
   BLACK=P(0x120a0a,{roughness:.05,clearcoat:1}),MOUTH=new THREE.MeshBasicMaterial({color:0x4a0a16}),TONG=P(0xff6f86,{roughness:.4}),
   MIC=P(0x2a2a34,{metalness:.6,roughness:.35}),GRILL=P(0xc9c9d6,{metalness:.9,roughness:.3});
  const sph=(r)=>new THREE.SphereGeometry(r,48,32),cap=(r,l)=>new THREE.CapsuleGeometry(r,l,12,28);

  const root=new THREE.Group();root.scale.x=-1;scene.add(root);
  // sombra suave
  {const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d"),g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,"rgba(0,0,0,.42)");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,128,128);
   var sh=new THREE.Mesh(new THREE.PlaneGeometry(3,3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.01;scene.add(sh)}
  const body=new THREE.Group();root.add(body);
  const legs=[];for(const s of[-1,1]){const g=new THREE.Group();g.position.set(.32*s,1.05,0);body.add(g);mesh(cap(.22,.55),DARK,g).position.y=-.45;const shoe=mesh(sph(.27),SHOE,g);shoe.scale.set(1,.55,1.5);shoe.position.set(0,-.98,.12);legs.push(g)}
  const torso=new THREE.Group();torso.position.y=1.15;body.add(torso);
  const jac=mesh(cap(.72,.7),SUIT,torso);jac.position.y=.62;jac.scale.set(1,1,.82);
  const shirt=mesh(new THREE.CylinderGeometry(.01,.42,.95,3,1),SHIRT,torso,{ol:false});shirt.position.set(0,.98,.66);shirt.rotation.set(Math.PI,0,0);shirt.scale.set(1,1,.2);
  const bow=new THREE.Group();bow.position.set(0,.92,.72);torso.add(bow);for(const s of[-1,1]){const w=mesh(new THREE.ConeGeometry(.17,.3,32),GOLD,bow,{ol:.06});w.rotation.z=s*Math.PI/2;w.position.x=-.15*s}mesh(sph(.08),GOLD,bow);
  for(const y of[.5,.26]){const b=mesh(sph(.055),GOLD,torso,{ol:false});b.position.set(0,y,.66)}
  const arm=(s)=>{const sh=new THREE.Group();sh.position.set(.78*s,1.25,0);torso.add(sh);mesh(cap(.17,.5),SUIT,sh).position.y=-.36;const el=new THREE.Group();el.position.y=-.68;sh.add(el);mesh(cap(.15,.42),SUIT,el).position.y=-.3;const hand=mesh(sph(.2),SKIN,el);hand.position.y=-.66;return{sh,el,hand}};
  const AR=arm(-1),AL=arm(1);
  const mic=new THREE.Group();AL.hand.add(mic);const qw=new THREE.Quaternion(),qt=new THREE.Quaternion().setFromEuler(new THREE.Euler(.35,0,.25));
  mesh(new THREE.CylinderGeometry(.06,.045,.55,24),MIC,mic).position.y=.25;mesh(sph(.13),GRILL,mic).position.y=.6;
  const head=new THREE.Group();head.position.y=2.75;body.add(head);
  const skull=mesh(sph(.92),SKIN,head);skull.scale.set(1,1.03,.95);
  for(const s of[-1,1]){const e=mesh(sph(.2),SKIN,head);e.position.set(.9*s,0,0);e.scale.set(.5,1,.8)}
  const hair=mesh(new THREE.SphereGeometry(.97,48,24,0,Math.PI*2,0,Math.PI*.42),HAIR,head);hair.rotation.x=-.25;hair.position.y=.06;
  const quiff=mesh(new THREE.TorusGeometry(.32,.17,20,40,Math.PI*1.3),HAIR,head);quiff.position.set(.08,.83,.42);quiff.rotation.set(-.3,.2,.4);
  const nose=mesh(sph(.2),P(0xffa886,{roughness:.45,sheen:.5}),head);nose.position.set(0,-.05,.92);nose.scale.set(1,.85,.9);
  // mejillas sonrosadas
  for(const s of[-1,1]){const c=new THREE.Mesh(sph(.16),new THREE.MeshBasicMaterial({color:0xff7f8f,transparent:true,opacity:.35,depthWrite:false}));c.position.set(.52*s,-.2,.68);c.scale.set(1,.6,.3);head.add(c)}
  const eyes=[],pupils=[],brows=[];
  for(const s of[-1,1]){const e=new THREE.Group();e.position.set(.33*s,.2,.78);head.add(e);const w=mesh(sph(.2),WHITE,e,{ol:.05});w.scale.set(1,1.15,.6);const p=mesh(sph(.095),BLACK,e,{ol:false});p.position.z=.12;const hl=mesh(sph(.03),new THREE.MeshBasicMaterial({color:0xffffff}),p,{ol:false});hl.position.set(.04,.04,.08);eyes.push(e);pupils.push(p);
    const b=mesh(cap(.035,.26),HAIR,head,{ol:false});b.position.set(.33*s,.5,.85);b.rotation.z=Math.PI/2-.15*s;brows.push(b)}
  for(const s of[-1,1]){const m=mesh(cap(.075,.3),HAIR,head,{ol:false});m.position.set(.2*s,-.27,.93);m.rotation.z=Math.PI/2+.35*s}
  const mouth=new THREE.Group();mouth.position.set(0,-.5,.82);head.add(mouth);
  const mo=mesh(sph(.24),MOUTH,mouth,{ol:false});mo.scale.set(1.25,.35,.4);
  const teeth=mesh(new THREE.BoxGeometry(.42,.09,.05,1,1,1),P(0xffffff,{roughness:.2}),mouth,{ol:false});teeth.position.set(0,.05,.09);
  const tongue=mesh(sph(.12),TONG,mouth,{ol:false});tongue.scale.set(1.3,.5,.6);tongue.position.set(0,-.05,.05);

  let talking=false,amp=null,pose="idle",hidden=false,blinkAt=1.5,last=performance.now(),t=0,open=0,bob=0;
  // suavizado independiente de los fps: a hacia b con "velocidad" s (por segundo)
  const ease=(a,b,s,dt)=>a+(b-a)*(1-Math.exp(-s*dt));
  function frame(now){
    requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;if(hidden)return;t+=dt;
    const tk=talking||amp!=null;
    bob=ease(bob,tk?.06:.035,4,dt);
    const bounce=(Math.sin(t*(tk?4.6:2.6))*.5+.5)*bob;
    body.position.y=bounce;sh.scale.setScalar(1-bounce*.9);
    torso.scale.y=1+Math.sin(t*1.8)*.012;torso.scale.x=1-Math.sin(t*1.8)*.006;
    root.rotation.y=ease(root.rotation.y,pose==="point"?-.45:Math.sin(t*.55)*.2,2.5,dt);
    body.rotation.z=Math.sin(t*1.3)*.025;
    const nod=tk?Math.sin(t*6.2)*.06*(amp!=null?.4+amp:1):Math.sin(t*1.1)*.035;
    head.rotation.x=ease(head.rotation.x,nod,10,dt);
    head.rotation.z=ease(head.rotation.z,Math.sin(t*.9)*.06,3,dt);head.rotation.y=ease(head.rotation.y,pose==="point"?-.25:Math.sin(t*.7)*.14,3,dt);
    // boca: con la voz real sigue el volumen; si no, una animación aproximada
    const target=amp!=null?Math.min(1,amp):talking?.25+.6*Math.abs(Math.sin(t*12)*Math.sin(t*4.7+1)):.08;
    open=ease(open,target,22,dt);
    mo.scale.y=.35+open*1.15;tongue.position.y=-.05-open*.13;teeth.position.y=.05+open*.13;mo.scale.x=1.25-open*.15;
    brows.forEach((b,i)=>{b.position.y=ease(b.position.y,.5+(tk?open*.08+Math.max(0,Math.sin(t*2.3+i))*.04:0),12,dt)});
    // parpadeo suave
    const bt=t-blinkAt;let ey=1;if(bt>0){ey=bt<.09?1-bt/.09*.92:bt<.2?.08+(bt-.09)/.11*.92:1;if(bt>.2)blinkAt=t+2+Math.random()*3.5}
    eyes.forEach(e=>e.scale.y=ey);
    pupils.forEach(p=>{p.position.x=ease(p.position.x,pose==="point"?-.06:Math.sin(t*.5)*.04,4,dt)});
    let rS=.25,rE=-.2,lS=-.5,lE=-1.5,rX=0;
    if(pose==="wave"){rS=2.6+Math.sin(t*8)*.25;rE=-.6+Math.sin(t*8)*.35}
    else if(pose==="point"){rS=1.75+Math.sin(t*2)*.04;rE=-.05;rX=-.4}
    else if(pose==="cheer"){rS=2.8+Math.sin(t*9)*.15;rE=-.3;lS=-2.7;lE=-.4}
    else if(tk){rS=.9+Math.sin(t*2.6)*.45;rE=-1.1+Math.sin(t*3.7)*.35}
    AR.sh.rotation.z=ease(AR.sh.rotation.z,-rS,7,dt);AR.el.rotation.z=ease(AR.el.rotation.z,rE,7,dt);AR.sh.rotation.x=ease(AR.sh.rotation.x,rX,7,dt);
    AL.sh.rotation.z=ease(AL.sh.rotation.z,-lS,6,dt);AL.el.rotation.x=ease(AL.el.rotation.x,lE,6,dt);AL.sh.rotation.x=ease(AL.sh.rotation.x,pose==="cheer"?0:-.35,6,dt);
    legs.forEach((g,i)=>g.rotation.x=ease(g.rotation.x,pose==="cheer"?Math.sin(t*9+i*Math.PI)*.25:0,10,dt));
    scene.updateMatrixWorld();AL.hand.getWorldQuaternion(qw);mic.quaternion.copy(qw.invert().multiply(root.quaternion.clone().multiply(qt)));
    R.render(scene,cam);
  }
  requestAnimationFrame(frame);
  new ResizeObserver(()=>{R.setSize(W(),H());cam.aspect=W()/H();cam.updateProjectionMatrix()}).observe(box);
  return{talk(v){talking=!!v;if(!v)amp=null},amp(v){amp=v},pose(p){pose=p||"idle"},show(v){hidden=!v;last=performance.now()}};
}
