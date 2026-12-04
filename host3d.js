// Presentador 3D (solo en la tele). Muñeco hecho con primitivas de three.js y sombreado "toon".
import * as THREE from "https://unpkg.com/three@0.160.0/build/three.module.js";

export function init(box){
  const W=()=>box.clientWidth||260,H=()=>box.clientHeight||380;
  const R=new THREE.WebGLRenderer({antialias:true,alpha:true});
  R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));R.setSize(W(),H());R.outputColorSpace=THREE.SRGBColorSpace;
  box.appendChild(R.domElement);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,W()/H(),.1,100);cam.position.set(0,2.05,9.2);cam.lookAt(0,1.85,0);
  scene.add(new THREE.HemisphereLight(0xfff4e0,0x553344,1.5));
  const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(3,6,5);scene.add(sun);
  const rim=new THREE.DirectionalLight(0xff9ad5,1.2);rim.position.set(-4,3,-3);scene.add(rim);
  const grad=new THREE.DataTexture(new Uint8Array([90,90,90,255,170,170,170,255,255,255,255,255]),3,1,THREE.RGBAFormat);grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;
  const M=c=>new THREE.MeshToonMaterial({color:c,gradientMap:grad});
  const INK=new THREE.MeshBasicMaterial({color:0x2b1d16,side:THREE.BackSide});
  const mesh=(g,m,par,o)=>{const x=new THREE.Mesh(g,m);if(o&&o.ol!==false){const l=new THREE.Mesh(g,INK);l.scale.setScalar(1+(o&&o.ol||.06));x.add(l)}(par||scene).add(x);return x};
  const SKIN=M(0xffc9a3),SUIT=M(0xe0263f),SHIRT=M(0xffffff),GOLD=M(0xffc21a),HAIR=M(0x2a1a12),DARK=M(0x231a26),WHITE=M(0xffffff),BLACK=new THREE.MeshBasicMaterial({color:0x140c0c}),MOUTH=new THREE.MeshBasicMaterial({color:0x5a0e1a}),TONG=M(0xff6f86),MIC=M(0x333340),GRILL=M(0xb9b9c8);
  const sph=(r)=>new THREE.SphereGeometry(r,32,24),cap=(r,l)=>new THREE.CapsuleGeometry(r,l,8,16);

  const root=new THREE.Group();root.scale.x=-1;scene.add(root);
  // sombra
  const sh=new THREE.Mesh(new THREE.CircleGeometry(1.25,40),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.28}));sh.rotation.x=-Math.PI/2;sh.position.y=.01;scene.add(sh);
  const body=new THREE.Group();root.add(body);
  // piernas
  const legs=[];for(const s of[-1,1]){const g=new THREE.Group();g.position.set(.32*s,1.05,0);body.add(g);mesh(cap(.22,.55),DARK,g).position.y=-.45;const shoe=mesh(sph(.27),BLACK,g);shoe.scale.set(1,.55,1.5);shoe.position.set(0,-.98,.12);legs.push(g)}
  // torso
  const torso=new THREE.Group();torso.position.y=1.15;body.add(torso);
  const jac=mesh(cap(.72,.7),SUIT,torso);jac.position.y=.62;jac.scale.set(1,1,.82);
  const shirt=mesh(new THREE.CylinderGeometry(.01,.42,.95,3,1),SHIRT,torso,{ol:false});shirt.position.set(0,.98,.66);shirt.rotation.set(Math.PI,0,0);shirt.scale.set(1,1,.2);
  const bow=new THREE.Group();bow.position.set(0,.92,.72);torso.add(bow);for(const s of[-1,1]){const w=mesh(new THREE.ConeGeometry(.17,.3,16),GOLD,bow,{ol:.1});w.rotation.z=s*Math.PI/2;w.position.x=-.15*s}mesh(sph(.08),GOLD,bow);
  for(const y of[.5,.26]){const b=mesh(sph(.055),GOLD,torso,{ol:false});b.position.set(0,y,.66)}
  // brazos
  const arm=(s)=>{const sh=new THREE.Group();sh.position.set(.78*s,1.25,0);torso.add(sh);const up=mesh(cap(.17,.5),SUIT,sh);up.position.y=-.36;const el=new THREE.Group();el.position.y=-.68;sh.add(el);mesh(cap(.15,.42),SUIT,el).position.y=-.3;const hand=mesh(sph(.2),SKIN,el);hand.position.y=-.66;return{sh,el,hand}};
  const AR=arm(-1),AL=arm(1);
  // micro en la mano izquierda (lado derecho de la pantalla)
  const mic=new THREE.Group();AL.hand.add(mic);const qw=new THREE.Quaternion(),qt=new THREE.Quaternion().setFromEuler(new THREE.Euler(.35,0,.25));mesh(new THREE.CylinderGeometry(.06,.045,.55,16),MIC,mic).position.y=.25;mesh(sph(.13),GRILL,mic).position.y=.6;
  // cabeza
  const head=new THREE.Group();head.position.y=2.75;body.add(head);
  const skull=mesh(sph(.92),SKIN,head);skull.scale.set(1,1.03,.95);
  for(const s of[-1,1]){const e=mesh(sph(.2),SKIN,head);e.position.set(.9*s,0,0);e.scale.set(.5,1,.8)}
  const hair=mesh(new THREE.SphereGeometry(.97,32,16,0,Math.PI*2,0,Math.PI*.42),HAIR,head);hair.rotation.x=-.25;hair.position.y=.06;
  const quiff=mesh(new THREE.TorusGeometry(.32,.17,12,24,Math.PI*1.3),HAIR,head);quiff.position.set(.08,.83,.42);quiff.rotation.set(-.3,.2,.4);
  const nose=mesh(sph(.2),M(0xffa886),head);nose.position.set(0,-.05,.92);nose.scale.set(1,.85,.9);
  const eyes=[],pupils=[],brows=[];
  for(const s of[-1,1]){const e=new THREE.Group();e.position.set(.33*s,.2,.78);head.add(e);const w=mesh(sph(.2),WHITE,e,{ol:.08});w.scale.set(1,1.15,.6);const p=mesh(sph(.095),BLACK,e,{ol:false});p.position.z=.12;const hl=mesh(sph(.03),WHITE,p,{ol:false});hl.position.set(.04,.04,.08);eyes.push(e);pupils.push(p);
    const b=mesh(new THREE.BoxGeometry(.34,.07,.08),HAIR,head,{ol:false});b.position.set(.33*s,.5,.85);b.rotation.z=-.15*s;brows.push(b)}
  // bigote
  for(const s of[-1,1]){const m=mesh(cap(.075,.3),HAIR,head,{ol:false});m.position.set(.2*s,-.27,.93);m.rotation.z=Math.PI/2+.35*s}
  // boca
  const mouth=new THREE.Group();mouth.position.set(0,-.5,.82);head.add(mouth);
  const mo=mesh(sph(.24),MOUTH,mouth,{ol:false});mo.scale.set(1.25,.35,.4);
  const teeth=mesh(new THREE.BoxGeometry(.42,.09,.05),WHITE,mouth,{ol:false});teeth.position.set(0,.05,.09);
  const tongue=mesh(sph(.12),TONG,mouth,{ol:false});tongue.scale.set(1.3,.5,.6);tongue.position.set(0,-.05,.05);

  let talking=false,pose="idle",t0=performance.now(),blinkAt=1.5,hidden=false,lastF=0;
  const lerp=(a,b,k)=>a+(b-a)*k;
  function frame(now){
    requestAnimationFrame(frame);if(hidden||now-lastF<32)return;lastF=now;
    const t=(now-t0)/1000,k=.15;
    const bounce=Math.abs(Math.sin(t*(talking?5.2:3)))*(talking?.08:.05);
    body.position.y=bounce;sh.scale.setScalar(1-bounce*.8);
    root.rotation.y=lerp(root.rotation.y,pose==="point"?-.45:Math.sin(t*.7)*.22,.05);
    body.rotation.z=Math.sin(t*1.5)*.03;
    head.rotation.x=lerp(head.rotation.x,talking?Math.sin(t*7)*.09:Math.sin(t*1.2)*.04,.3);
    head.rotation.z=Math.sin(t*1.1)*.06;head.rotation.y=lerp(head.rotation.y,pose==="point"?-.25:Math.sin(t*.9)*.15,.08);
    // boca
    const open=talking?.25+.75*Math.abs(Math.sin(t*13)*Math.sin(t*5.3+1)):.12;
    mo.scale.y=lerp(mo.scale.y,.35+open*1.1,.5);tongue.position.y=-.05-open*.12;teeth.position.y=.05+open*.12;
    // cejas
    brows.forEach((b,i)=>{b.position.y=.5+(talking?Math.abs(Math.sin(t*3+i))*.07:0)});
    // parpadeo
    if(t>blinkAt){eyes.forEach(e=>e.scale.y=.1);if(t>blinkAt+.12){blinkAt=t+2+Math.random()*3}}else eyes.forEach(e=>e.scale.y=lerp(e.scale.y,1,.5));
    pupils.forEach(p=>{p.position.x=lerp(p.position.x,pose==="point"?-.06:Math.sin(t*.6)*.04,.1)});
    // brazos
    let rS=.25,rE=-.2,lS=-.5,lE=-1.5,rX=0;
    if(pose==="wave"){rS=2.6+Math.sin(t*9)*.25;rE=-.6+Math.sin(t*9)*.35}
    else if(pose==="point"){rS=1.75;rE=-.05;rX=-.4}
    else if(pose==="cheer"){rS=2.8+Math.sin(t*10)*.15;rE=-.3;lS=-2.7;lE=-.4}
    else if(talking){rS=.9+Math.sin(t*3.1)*.5;rE=-1.1+Math.sin(t*4.3)*.4}
    AR.sh.rotation.z=lerp(AR.sh.rotation.z,-rS,k);AR.el.rotation.z=lerp(AR.el.rotation.z,rE,k);AR.sh.rotation.x=lerp(AR.sh.rotation.x,rX,k);
    AL.sh.rotation.z=lerp(AL.sh.rotation.z,-lS,k);AL.el.rotation.x=lerp(AL.el.rotation.x,lE,k);AL.sh.rotation.x=lerp(AL.sh.rotation.x,pose==="cheer"?0:-.35,k);
    legs.forEach((g,i)=>g.rotation.x=pose==="cheer"?Math.sin(t*10+i*Math.PI)*.25:0);
    scene.updateMatrixWorld();AL.hand.getWorldQuaternion(qw);mic.quaternion.copy(qw.invert().multiply(root.quaternion.clone().multiply(qt)));
    R.render(scene,cam);
  }
  requestAnimationFrame(frame);
  new ResizeObserver(()=>{R.setSize(W(),H());cam.aspect=W()/H();cam.updateProjectionMatrix()}).observe(box);
  return{talk(v){talking=!!v},pose(p){pose=p||"idle"},show(v){hidden=!v}};
}
