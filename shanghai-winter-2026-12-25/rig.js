import { decorate } from "./studio.js";
import { sports, sportPose } from "./athletics.js?v=20261225r3";
import * as T from "./three.module.min.js";
const V = (...a) => new T.Vector3(...a),
  add = (p, ...a) => p.clone().add(V(...a)),
  mix = (p, q, f) => p.clone().lerp(q, f);
const { sin, cos, PI, sqrt, max, min } = Math,
  clamp = (x) => max(0, min(1, x)),
  smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x)),
  wave = (t) => 0.5 - 0.5 * cos(2 * PI * t);
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.01, 50);
scene.background = new T.Color(0x102337);
scene.add(new T.HemisphereLight(0xf9ffff, 0xb2c9ed, 1.8));
let key = new T.DirectionalLight(0xfff3df, 2.1);
key.position.set(3, 6, 4);
scene.add(key);
const rim = new T.DirectionalLight(0xa5eaff, 1.65);
rim.position.set(-3, 3, -4);
scene.add(rim);
let renderer,
  host,
  pool = [],
  idx = 0;
const hairSpike = new T.ConeGeometry(1, 1, 8),
  auraRing = new T.TorusGeometry(1, 0.016, 8, 80),
  irisRing = new T.TorusGeometry(1, 0.065, 8, 40),
  ball = new T.SphereGeometry(1, 20, 14),
  tube = new T.CylinderGeometry(1, 1, 1, 20),
  cube = new T.BoxGeometry(),
  up = V(0, 1, 0);
const mint = 0x36d2c2,
  orange = 0xff8446,
  white = 0xf0f6ff,
  blue = 0x447bbe,
  navy = 0x213a58,
  steel = 0x96aec9,
  materials = {};
function mesh(g, c, p, w, h, d) {
  let m = pool[idx++];
  const mat = (materials[c] ??= new T.MeshStandardMaterial({
    color: c,
    roughness: 0.59,
  }));
  if (!m) {
    m = new T.Mesh(g, mat);
    scene.add(m);
    pool.push(m);
  }
  m.geometry = g;
  m.material = mat;
  m.visible = true;
  m.position.copy(p);
  m.scale.set(w, h, d);
  m.quaternion.identity();
  return m;
}
function dot(p, r, c = white, h = r, d = r) {
  return mesh(ball, c, p, r, h, d);
}
function block(x, y, z, w, h, d, c = blue) {
  return mesh(cube, c, V(x, y, z), w, h, d);
}
function rod(a, b, r, c = white, g = tube, width = r) {
  const dir = b.clone().sub(a),
    m = mesh(g, c, mix(a, b, 0.5), width, max(0.0001, dir.length()), r);
  if (dir.lengthSq() > 1e-8)
    m.quaternion.setFromUnitVectors(up, dir.normalize());
  return m;
}
// Two-link inverse kinematics. Pole chooses elbow or knee bend plane.
function joint(a, b, pole, len) {
  const v = b.clone().sub(a),
    l = v.length();
  v.normalize();
  pole.addScaledVector(v, -pole.dot(v)).normalize();
  return mix(a, b, 0.5).addScaledVector(
    pole,
    sqrt(max(0, len * len - (l * l) / 4)),
  );
}
function bar(p, light = false) {
  rod(add(p, -0.88, 0, 0), add(p, 0.88, 0, 0), 0.023, steel);
  for (const s of [-1, 1]) {
    const radius = light ? 0.103 : 0.19;
    rod(add(p, 0.545 * s, 0, 0), add(p, 0.592 * s, 0, 0), 0.044, steel);
    rod(add(p, 0.607 * s, 0, 0), add(p, 0.717 * s, 0, 0), radius, 0xd9532d);
    rod(
      add(p, 0.718 * s, 0, 0),
      add(p, 0.726 * s, 0, 0),
      radius * 0.84,
      orange,
    );
    rod(add(p, 0.726 * s, 0, 0), add(p, 0.741 * s, 0, 0), 0.05, navy);
    rod(add(p, 0.741 * s, 0, 0), add(p, 0.775 * s, 0, 0), 0.034, steel);
    rod(add(p, 0.61 * s, 0, 0), add(p, 0.71 * s, 0, 0), radius + 0.001, orange);
  }
}
function bench(z, h = 0.4, d = 0.5, w = 0.92, x = 0) {
  block(x, h / 2, z, w, h, d, blue);
  block(x, h, z, w + 0.01, 0.025, d + 0.01, mint);
}
function rail(z, h = 0.32, x = 0) {
  if (z < -0.72 || z > 1.06) return;
  for (const s of [-1, 1]) {
    block(x + s * 0.47, h / 2, z, 0.035, h, 0.04, steel);
    block(x + s * 0.47, 0.02, z - 0.16, 0.05, 0.04, 0.36, steel);
  }
  block(x, h, z, 1, 0.055, 0.05, orange);
}
export function mount(el) {
  host = el;
  if (!renderer) {
    try {
      renderer = new T.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(min(2, devicePixelRatio));
    } catch (_) {
      renderer = canvasRenderer();
    }
  }
  host.replaceChildren(renderer.domElement);
  if(host.clientWidth&&host.clientHeight) renderer.setSize(host.clientWidth,host.clientHeight);
}
// A lightweight software projection of the very same joint-driven meshes.
// Keeps the demonstrations visible when WebGL is disabled or unavailable.
function canvasRenderer() {
  const domElement=document.createElement("canvas"), ctx=domElement.getContext("2d");
  if(!ctx) throw new Error("Canvas unavailable");
  const lowSphere=new T.SphereGeometry(1,12,8),
    lowTube=new T.CylinderGeometry(1,1,1,12),
    lowRing=new T.TorusGeometry(1,0.016,5,36),
    lowIris=new T.TorusGeometry(1,0.065,5,20),
    light=V(-.36,.72,.59).normalize();
  const simplified=new Map([[ball,lowSphere],[tube,lowTube],[auraRing,lowRing],[irisRing,lowIris]]);
  const mvp=new T.Matrix4(),normalMatrix=new T.Matrix3();
  const normal=V(),point=V(),project=V();
  let width=0,height=0;
  const colorCache=new Map();
  function fillColor(material,shade){
    const hex=material.color.getHex(),level=Math.round(shade*12);
    const key=hex*16+level;
    if(!colorCache.has(key)){
      const k=level/12;
      colorCache.set(key,"rgb("+[16,8,0].map(n=>Math.min(255,Math.round(((hex>>n)&255)*k))).join(",")+")");
    }
    return colorCache.get(key);
  }
  return {
    domElement,
    setSize(w,h){
      width=w;height=h;
      const ratio=Math.min(1.5,window.devicePixelRatio||1);
      domElement.width=Math.round(w*ratio);domElement.height=Math.round(h*ratio);
      domElement.style.width=w+"px";domElement.style.height=h+"px";
      ctx.setTransform(ratio,0,0,ratio,0,0);
    },
    render(_scene,cam){
      if(!width||!height)return;
      cam.updateMatrixWorld();scene.updateMatrixWorld(true);
      const grad=ctx.createLinearGradient(0,0,0,height);
      grad.addColorStop(0,"#233853");grad.addColorStop(.64,"#415770");grad.addColorStop(1,"#192c45");
      ctx.fillStyle=grad;ctx.fillRect(0,0,width,height);
      ctx.strokeStyle="#abc6ed28";ctx.lineWidth=1;
      // Draw floor grid using the same orthographic camera.
      const screen=(x,y,z)=>{project.set(x,y,z).project(cam);return [(project.x+1)*width/2,(1-project.y)*height/2]};
      for(let n=-4;n<=4;n++){
        for(const [a,b] of [[screen(n/2,0,-2),screen(n/2,0,2)],[screen(-2,0,n/2),screen(2,0,n/2)]]){
          ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();
        }
      }
      const faces=[];
      for(const mesh of pool){
        if(!mesh.visible)continue;
        const geom=simplified.get(mesh.geometry)||mesh.geometry;
        const p=geom.attributes.position,n=geom.attributes.normal,ix=geom.index,mat=mesh.material;
        mvp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(mesh.matrixWorld);
        normalMatrix.getNormalMatrix(mesh.matrixWorld);
        const coords=new Float32Array(p.count*3);
        for(let k=0;k<p.count;k++){
          point.fromBufferAttribute(p,k).applyMatrix4(mvp);
          coords[k*3]=(point.x+1)*width/2;coords[k*3+1]=(1-point.y)*height/2;coords[k*3+2]=point.z;
        }
        const count=ix?ix.count:p.count;
        for(let k=0;k<count;k+=3){
          const a=ix?ix.getX(k):k,b=ix?ix.getX(k+1):k+1,c=ix?ix.getX(k+2):k+2;
          const ax=coords[a*3],ay=coords[a*3+1],bx=coords[b*3],by=coords[b*3+1],cx=coords[c*3],cy=coords[c*3+1];
          if((bx-ax)*(cy-ay)-(by-ay)*(cx-ax)>=-0.02)continue;
          normal.fromBufferAttribute(n,a).applyMatrix3(normalMatrix).normalize();
          const shade=.64+.36*max(0,normal.dot(light));
          faces.push({ax,ay,bx,by,cx,cy,z:(coords[a*3+2]+coords[b*3+2]+coords[c*3+2])/3,color:fillColor(mat,shade)});
        }
      }
      faces.sort((a,b)=>b.z-a.z);
      for(const f of faces){
        ctx.fillStyle=f.color;ctx.strokeStyle=f.color;ctx.lineWidth=.7;
        ctx.beginPath();ctx.moveTo(f.ax,f.ay);ctx.lineTo(f.bx,f.by);ctx.lineTo(f.cx,f.cy);ctx.closePath();ctx.fill();ctx.stroke();
      }
    }
  }
}
// Reusable swept profiles keep the joint centres independent of the surface.
const skin = 0xffe0cb,
  skinLight = 0xffeddf,
  kit = 0x242339,
  trim = 0x625d80,
  shorts = 0x25263b,
  sole = 0xe9f3ff,
  ink = 0x172035;
function profile(points) {
  return new T.LatheGeometry(
    points.map(([x, y]) => new T.Vector2(x, y)),
    20,
  );
}
// Rounded silhouettes in local bone space. Only radii change, never joint positions.
const torsoShape = profile([
  [0, -0.03],
  [0.158, 0],
  [0.183, 0.08],
  [0.186, 0.2],
  [0.184, 0.34],
  [0.179, 0.48],
  [0.183, 0.64],
  [0.197, 0.81],
  [0.193, 0.91],
  [0.17, 0.99],
  [0.079, 1.065],
  [0, 1.07],
]);
const thighShape = profile([
  [0, 0.18],
  [0.087, 0.2],
  [0.103, 0.3],
  [0.104, 0.42],
  [0.099, 0.58],
  [0.087, 0.76],
  [0.073, 0.93],
  [0.07, 1],
  [0, 1.04],
]);
const shinShape = profile([
  [0, -0.05],
  [0.069, 0],
  [0.077, 0.17],
  [0.08, 0.31],
  [0.076, 0.45],
  [0.062, 0.64],
  [0.05, 0.78],
  [0.044, 1],
  [0, 1.04],
]);
const armShape = profile([
  [0, -0.08],
  [0.071, 0],
  [0.073, 0.24],
  [0.071, 0.43],
  [0.065, 0.61],
  [0.053, 0.85],
  [0.049, 1],
  [0, 1.05],
]);
const foreShape = profile([
  [0, -0.04],
  [0.049, 0],
  [0.057, 0.18],
  [0.058, 0.32],
  [0.055, 0.48],
  [0.045, 0.72],
  [0.036, 0.98],
  [0, 1.03],
]);
const legging = profile([
  [0, -0.29],
  [0.092, -0.2],
  [0.109, 0],
  [0.114, 0.3],
  [0.112, 0.64],
  [0.106, 1],
  [0, 1.01],
]);
function sweep(g, p, q, c, side = null, w = 1, d = 1) {
  const y = q.clone().sub(p),
    dim = y.length();
  y.normalize();
  const m = mesh(g, c, p, w, dim, d);
  if (side) {
    const z = side.clone().cross(y).normalize(),
      x = y.clone().cross(z);
    m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
  } else m.quaternion.setFromUnitVectors(up, y);
  return m;
}
function capsule(p, q, r, c, stretch = 1) {
  const m = rod(p, q, r, c, ball, r * stretch);
  m.scale.y *= 0.5;
  return m;
}
function oriented(p, side, axis, w, h, d, c) {
  const m = mesh(ball, c, p, w, h, d),
    front = side.clone().cross(axis).normalize();
  m.quaternion.setFromRotationMatrix(
    new T.Matrix4().makeBasis(axis.clone().cross(front), axis, front),
  );
  return m;
}
// Three independently selectable Gojo-inspired chibi eras. The original
// athlete skeleton is retained; only clothing and head artwork are replaced.
const gojoEras = new Set(["student", "teacher", "unmasked"]);
let characterEra = "unmasked";
export function setCharacter(era) {
  characterEra = gojoEras.has(era) ? era : "unmasked";
  return characterEra;
}
function athlete(hip, shoulder, across, pelvic, face, headAxis, id, t) {
  const spine = shoulder.clone().sub(hip).normalize();
  const local = (p, x, y, z) => p.clone()
    .addScaledVector(across, x).addScaledVector(headAxis, y).addScaledVector(face, z);
  const lying = ["floor","bug","bridge","back","ytw"].includes(id);
  const tight = ["shot","jav","press","over","front","pull","chest","plate","shrug"].includes(id);
  // A compact head and swept hair keep barbells/throwing equipment visible.
  const size = lying ? .91 : tight ? 1.02 : ["copen","rotate","plank","push","bird"].includes(id) ? 1.075 : 1.235;
  const neck = local(shoulder,0,.115,0);
  const head = local(shoulder,0,tight ? .264 : lying ? .248 : .301, tight ? .006 : .021);
  if(lying) head.y = Math.max(head.y,.21);
  const cloth = characterEra === "student" ? 0x30304a : characterEra === "teacher" ? 0x222438 : 0x29253b;
  const seam = characterEra === "student" ? 0x565776 : 0x4d4967;
  rod(shoulder,neck,.059,skin);
  sweep(torsoShape,hip,shoulder,cloth,across,1,lying ? .696 : .762);
  oriented(hip,pelvic,spine,.201,.125,.139,shorts);
  oriented(hip.clone().addScaledVector(spine,.051),pelvic,spine,.191,.028,.145,ink);
  const forward = across.clone().cross(spine).normalize();
  // Stand-up collar with a center seam and lapel; subtle highlights distinguish torso orientation.
  oriented(shoulder.clone().addScaledVector(spine,.052),across,spine,.101,.066,.092,cloth);
  oriented(shoulder.clone().addScaledVector(spine,.09),across,spine,.103,.012,.094,seam);
  for(const sc of [-1,1]){
    const top=shoulder.clone().addScaledVector(across,sc*.155).addScaledVector(forward,.06);
    const low=mix(hip,shoulder,.23).addScaledVector(across,sc*.151).addScaledVector(forward,.07);
    capsule(top,low,.012,seam);
  }
  const collarFront=shoulder.clone().addScaledVector(spine,.05).addScaledVector(forward,.093);
  rod(add(collarFront,0,-.048,0),add(collarFront,0,.036,0),.006,ink);
  const panelA=mix(hip,shoulder,.76).addScaledVector(across,.082).addScaledVector(forward,.135);
  const panelB=mix(hip,shoulder,.31).addScaledVector(across,-.025).addScaledVector(forward,.132);
  rod(panelA,panelB,.008,seam);
  if(characterEra==="student"){
    for(const y of [.72,.48]) dot(mix(hip,shoulder,y).addScaledVector(across,.09).addScaledVector(forward,.139),.023,0xe8b64e);
  } else dot(panelA,.018,0xd6ad62);
  const at=(x,y,z)=>local(head,x*size,y*size,z*size);
  const oval=(x,y,z,w,h,d,c)=>oriented(at(x,y,z),across,headAxis,w*size,h*size,d*size,c);
  const hair=0xf5f5ff, highlight=0xffffff, silver=0xbfc5e1, deep=0x929ab9, lash=0x29253b;
  const blink = 1 - .94*Math.pow(Math.max(0,cos(2*PI*(t-.84))),140);
  // Human face, jaw and small ears: replaces rabbit cheeks, ears and tail.
  oval(0,.009,-.012,.206,.198,.170,skin);
  oval(0,-.057,.022,.174,.137,.154,skin);
  oval(0,-.102,.033,.126,.082,.119,skinLight);
  for(const d of [-1,1]){
    oval(d*.199,-.018,-.006,.033,.061,.035,skin);
    oval(d*.211,-.017,.018,.015,.038,.012,0xe9ab9e);
  }
  // Hair cap and sculpted tapered locks. All locks are rooted on the scalp.
  oval(0,.111,-.055,.223,.171,.184,silver);
  oval(0,.137,-.065,.215,.166,.175,hair);
  const spike=(x1,y1,z1,x2,y2,z2,r,c=hair)=>{
    const root=at(x1,y1,z1),tip=at(x2,y2,z2);
    rod(root,tip,r*size,c,hairSpike,r*size*.87);
  };
  // Back crown, temple tufts, and asymmetrical layered fringe.
  for(const [x,y,z,tx,ty,tz,r] of [
    [-.13,.17,-.08,-.30,.33,-.09,.11],[-.16,.10,-.10,-.29,.21,-.16,.102],
    [-.065,.23,-.06,-.14,.40,-.09,.115],[.023,.235,-.08,.045,.43,-.11,.119],
    [.105,.20,-.065,.21,.38,-.11,.113],[.163,.115,-.08,.31,.24,-.13,.096],
    [-.151,.044,-.077,-.262,.11,-.16,.093],[.148,.026,-.09,.25,.10,-.17,.092],
    [-.082,.166,-.13,-.16,.29,-.29,.10],[.071,.175,-.145,.17,.30,-.28,.11]
  ]) spike(x,y,z,tx,ty,tz,r,ty>.35?highlight:hair);
  if(characterEra==="teacher"){
    // Adult eye covering, recognizable raised fringe.
    for(const [x,y,z,tx,ty,tz,r] of [
      [-.137,.12,.095,-.24,.25,.09,.095],[-.06,.16,.12,-.09,.32,.135,.092],
      [.04,.17,.115,.065,.36,.085,.103],[.13,.13,.09,.23,.275,.07,.097]
    ]) spike(x,y,z,tx,ty,tz,r,highlight);
    oval(0,.019,.041,.218,.066,.15,0x131322);
    oval(0,.02,-.09,.209,.053,.095,0x151524);
    oval(0,.044,.16,.18,.013,.035,0x353344);
    for(const d of [-1,1]) oval(d*.184,.015,.03,.032,.052,.095,0x151524);
  } else {
    // Uncovered eyes framed by graphic lids and bright cyan irises.
    for(const d of [-1,1]){
      const x=d*.081, b=blink;
      oval(x,.009,.154,.068,.034*b,.033,lash);
      oval(x,.006,.171,.059,.027*b,.024,highlight);
      if(b>.28){
        oval(x+.004,.002,.193,.030,.026*b,.013,0x205caa);
        oval(x+.004,-.003,.203,.025,.019*b,.009,0x4ee7ff);
        oval(x+.004,.006,.209,.013,.017*b,.006,0x142e57);
        oval(x-.005,.013,.215,.010,.010*b,.004,highlight);
      }
      rod(at(x-.044,.06,.158),at(x+.043,.065-.012*d,.159),.0065*size,deep);
      oval(d*.134,-.052,.132,.027,.011,.015,0xf2b0a2);
    }
    if(characterEra==="student"){
      for(const d of [-1,1]){
        const x=d*.087;
        oval(x,.012,.181,.077,.066,.022,0x171824);
        oval(x,.012,.197,.064,.055,.013,0x303042);
        const m=mesh(irisRing,0x373747,at(x,.012,.216),.073*size,.063*size,.73*size);
        m.quaternion.setFromUnitVectors(V(0,0,1),face);
        rod(at(d*.139,.019,.19),at(d*.208,.018,.016),.008*size,0x151526);
        rod(at(x-.025,.04,.210),at(x+.018,.046,.210),.004*size,0x77758c);
      }
      rod(at(-.025,.018,.21),at(.025,.018,.21),.007*size,0x151526);
    }
    for(const [x,y,z,tx,ty,tz,r] of [
      [-.155,.129,.069,-.224,-.018,.146,.083],
      [-.09,.19,.085,-.141,.073,.181,.09],
      [-.019,.209,.09,-.062,.034,.191,.087],
      [.044,.205,.092,.018,.058,.198,.088],
      [.105,.168,.084,.088,.044,.186,.077],
      [.153,.115,.067,.22,-.002,.142,.075]
    ]) spike(x,y,z,tx,ty,tz,r,highlight);
  }
  oval(0,-.036,.179,.022,.023,.025,0xf7cbb4);
  // Small smirk, readable without an animal muzzle.
  const smile=[at(-.044,-.075,.153),at(-.023,-.088,.159),at(.007,-.088,.161),at(.037,-.072,.154)];
  for(let i=1;i<smile.length;i++) rod(smile[i-1],smile[i],.0052*size,lash);
  oval(.006,-.08,.158,.024,.008,.008,0xfff5eb);
}
function limbs(H, K, A, S, E, W, toe, s, grip) {
  sweep(thighShape,H,K,shorts);
  dot(K,.074,shorts);
  sweep(shinShape,K,A,shorts);
  rod(mix(H,K,.32),mix(H,K,.40),.108,0x41405c);
  rod(mix(K,A,.79),A,.056,0x36354c);
  dot(A,.05,ink);
  const f = toe.clone().normalize(),
    lateral = V(1, 0, 0);
  if (Math.abs(f.x) > 0.84) lateral.set(0, 0, -1);
  const vertical = f.clone().cross(lateral).normalize();
  const shoeCenter = A.clone()
    .addScaledVector(f, 0.066)
    .addScaledVector(vertical, -0.019);
  const side = vertical.clone().cross(f);
  oriented(
    shoeCenter,
    side,
    vertical,
    0.067,
    0.056,
    0.132,
    0x212132,
  );
  oriented(
    shoeCenter.clone().addScaledVector(vertical, -0.034),
    side,
    vertical,
    0.068,
    0.021,
    0.14,
    s < 0 ? 0xff672b : 0xffaa3e,
  );
  oriented(
    A.clone().addScaledVector(f, 0.014),
    side,
    vertical,
    0.064,
    0.059,
    0.078,
    0x212132,
  );
  for (let i = 0; i < 3; i++) {
    const p = shoeCenter
      .clone()
      .addScaledVector(vertical, 0.05)
      .addScaledVector(f, 0.024 * i);
    rod(
      p.clone().addScaledVector(side, -0.033),
      p.clone().addScaledVector(side, 0.033),
      0.004,
      s < 0 ? 0xff672b : 0xffaa3e,
    );
  }
  dot(S,.082,kit);
  sweep(armShape,S,E,kit);
  rod(S,mix(S,E,.235),.079,kit);
  rod(mix(S,E,.21),mix(S,E,.245),.08,trim);
  dot(E,.052,kit);
  sweep(foreShape,E,W,kit);
  const fore = W.clone().sub(E).normalize();
  rod(mix(E,W,.82),mix(E,W,.94),.045,trim);
  const palm = W.clone().addScaledVector(fore, grip ? 0 : 0.019);
  capsule(
    palm.clone().addScaledVector(fore, -0.058),
    palm.clone().addScaledVector(fore, 0.059),
    grip ? 0.044 : 0.052,
    skinLight,
  );
  dot(add(palm, -s * 0.037, 0.008, 0), 0.023, skin);
}
// A graded contact shadow separates airborne feet from planted ones without
// requiring a shadow map on older mobile GPUs.
let shadowMap;
function shadows(hip, shoulder, pose, floor) {
  if (!shadowMap) {
    const c = document.createElement("canvas");
    c.width = c.height = 96;
    const g = c.getContext("2d"),
      radial = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    radial.addColorStop(0, "rgba(0,8,19,.88)");
    radial.addColorStop(0.55, "rgba(0,8,19,.46)");
    radial.addColorStop(1, "rgba(0,8,19,0)");
    g.fillStyle = radial;
    g.fillRect(0, 0, 96, 96);
    shadowMap = new T.CanvasTexture(c);
  }
  const contact = (p, w, d, index, alpha) => {
    const matKey = "shadow" + index;
    materials[matKey] ??= new T.MeshBasicMaterial({
      map: shadowMap,
      transparent: true,
      depthWrite: false,
    });
    materials[matKey].opacity = alpha;
    const m = mesh(shadowPlane, matKey, V(p.x, 0.007, p.z), w, d, 1);
    m.rotation.x = -PI / 2;
  };
  contact(hip, 0.98, floor ? 1.42 : 0.72, 0, 0.48);
  if (floor) contact(shoulder, 0.94, 0.85, 1, 0.48);
  pose.forEach(({ A, toe }, i) =>
    contact(
      A.clone().addScaledVector(toe, 0.39),
      0.32 + A.y * 0.15,
      0.54 + i * 0.001,
      i + 2,
      max(0.055, 0.94 - A.y * 2.25),
    ),
  );
}
const shadowPlane = new T.PlaneGeometry(1, 1);
const env = {
  block,
  rail,
  bench,
  lane(distance) {},
  highBar() {
    for (const s of [-1, 1])
      block(s * 0.76, 0.84, 0.92, 0.036, 1.68, 0.036, steel);
    block(0, 1.39, 0.92, 1.56, 0.029, 0.03, orange);
    block(0, 0.19, 1.08, 1.63, 0.38, 0.3, blue);
  },
  projectile(p, jav, shot, t) {
    if (jav) {
      let axis = V(
        0,
        0.17 +
          0.32 * smooth((t - 0.31) / 0.33) -
          0.21 * smooth((t - 0.65) / 0.35),
        1,
      ).normalize();
      const point = (l) => p.clone().addScaledVector(axis, l);
      rod(point(-1.22), point(0.93), 0.014, orange);
      rod(point(0.93), point(1.06), 0.012, white);
      rod(point(-0.095), point(0.095), 0.022, navy);
    } else {
      dot(p, shot ? 0.061 : 0.139, shot ? steel : orange);
      if (!shot) rod(add(p, 0, -0.009, 0), add(p, 0, 0.009, 0), 0.14, navy);
    }
  },
};
const floors = "floor bird bug bridge back ytw plank copen rotate push".split(
  " ",
);
const wide = "jav over shot chest broad box approach hurdle high".split(" ");
export function frame(id, t, angle, measureOnly = false, close = false) {
  if (id === "slowRdl") {
    // Three seconds down, 1.5 seconds up at normal playback.
    id = "rdl";
    t = t <= 2 / 3 ? t * 0.75 : 0.5 + 1.5 * (t - 2 / 3);
  }
  idx = 0;
  const audit = [];
  const is = (...ids) => ids.includes(id),
    q = wave(t),
    u = t * 2 * PI,
    fast = smooth(t / 0.25) * (1 - smooth((t - 0.43) / 0.57)),
    floor = floors.includes(id);
  let hip = V(0, 0.95, 0),
    lean = 0,
    yaw = 0,
    shoulder,
    gear,
    ballPos,
    face = V(0, 0, 1),
    across = V(1, 0, 0),
    center = V(0, 0.96, 0),
    extent = 2.34;
  const settle = smooth(t / 0.23) * (1 - smooth((t - 0.81) / 0.19));
  const motion = sports.includes(id) ? sportPose(id, t, env) : null;
  let pelvisTurn = 0,
    hands;
  const wind = smooth(t / 0.28),
    turn = smooth((t - 0.3) / 0.4);
  if(is("gojoIdle","gojoWalk","gojoJump","gojoDomain")){
    if(is("gojoIdle")) hip.y=.926+.012*sin(u);
    if(is("gojoWalk")) { hip.set(.19*sin(u),.881+.018*cos(2*u),0); yaw=.29; lean=.045; }
    if(is("gojoJump")) { const lift=sin(PI*t)**2; hip.y=.88+.47*lift; lean=.15*(1-lift); }
    if(is("gojoDomain")) { hip.y=.935+.009*sin(u); yaw=.13; }
  } else if (is("soleus")) {
    hip.set(0, 0.832 + 0.069 * settle, -0.067 + 0.022 * settle);
    lean = 0.14;
    for (const x of [-0.36, 0.36])
      block(x, 0.635, 0.595, 0.047, 1.27, 0.047, steel);
    block(0, 1.245, 0.595, 0.79, 0.044, 0.045, blue);
  } else if (is("suitcase")) {
    hip.y -= 0.014 * (1 - settle);
    lean = 0.008 * sin(u);
  } else if (is("sideToss")) {
    const drive = smooth((t - 0.27) / 0.345);
    hip.set(
      -0.116 * wind + 0.216 * drive,
      0.886 - 0.095 * wind + 0.113 * drive,
      0,
    );
    pelvisTurn = -0.47 * wind + 1.31 * drive;
    yaw = -0.84 * wind + 2.05 * turn;
    lean = 0.13 * (wind - drive);
    const reach =
      0.33 +
      0.244 * smooth((t - 0.42) / 0.225) -
      0.14 * smooth((t - 0.7) / 0.3);
    hands = add(
      hip,
      sin(yaw) * reach,
      0.27 - 0.137 * wind + 0.316 * turn - 0.14 * smooth((t - 0.72) / 0.28),
      cos(yaw) * reach,
    );
    // Continue along the release tangent; after leaving the frame the ball is no longer drawn.
    const dt = max(0, t - 0.62) * 3.8;
    ballPos =
      t <= 0.62
        ? hands
        : V(0.577 + 2.93 * dt, 1.32 + 1.46 * dt, 0.307 - 1.89 * dt);
    ballPos.y -= 4.905 * dt * dt;
    if (dt < 0.43) dot(ballPos, 0.125, orange);
  } else if (motion) {
    hip = motion.hip;
    lean = motion.lean;
    yaw = motion.yaw;
  } else if (is("dead", "rdl", "snap", "single", "row", "fastrow", "pull")) {
    const hinge = is("row", "fastrow")
      ? 1
      : is("snap", "pull")
        ? 1 - fast
        : is("dead")
          ? 1 - q
          : q;
    lean = hinge * (is("single") ? 1.28 : is("dead") ? 0.95 : 1.05);
    hip.z = -hinge * (is("single") ? 0.14 : 0.27);
    hip.y -= hinge * (is("dead") ? 0.419 : is("single") ? 0.071 : 0.12);
    if (is("single")) hip.x = 0.093 * hinge;
    if (is("dead", "rdl", "row", "fastrow", "pull")) {
      const pull = is("row") ? q : is("fastrow") ? fast : 0;
      // Fixed grip width; the bar hangs under the shoulder and clears the shin.
      const z = 0.12 + 0.058 * hinge - 0.123 * pull;
      const dz = z - (hip.z + 0.52 * sin(lean)),
        armDrop = sqrt(0.649 ** 2 - 0.091 ** 2 - dz ** 2);
      const highPull =
        smooth((t - 0.115) / 0.165) * (1 - smooth((t - 0.41) / 0.465));
      gear = V(
        0,
        hip.y +
          0.52 * cos(lean) -
          armDrop +
          0.32 * pull +
          (is("pull") ? 0.51 * highPull : 0),
        z,
      );
    }
  } else if (
    is(
      "front",
      "squat",
      "split",
      "barSplit",
      "bulgarian",
      "hold",
      "press",
      "step",
    )
  ) {
    const split = is("split", "barSplit", "bulgarian", "hold");
    const f = is("hold") ? settle : is("press") ? wave(min(1, t * 2.6)) : q;
    hip.y -=
      (split ? 0.065 : 0) + f * (is("press") ? 0.13 : split ? 0.235 : 0.37);
    hip.z = -f * (split ? 0.035 : 0.18);
    lean = f * (is("squat") ? 0.57 : is("front") ? 0.32 : 0.16);
    if (is("bulgarian")) bench(-0.55, 0.34, 0.36);
    if (is("step")) {
      bench(0.36, 0.32, 0.48);
      hip.set(0, 0.9 + 0.37 * fast, -0.07 + 0.4 * fast);
      lean = 0.22 * (1 - fast);
    }
  } else if (is("plate", "lunge", "shift", "side", "cross")) {
    hip.x = is("shift")
      ? 0.206 * sin(u)
      : is("side", "cross")
        ? 0.76 * (q - 0.5)
        : 0.32 * q;
    hip.y -= is("side", "cross")
      ? 0.112 + 0.038 * sin(2 * u) ** 2
      : is("shift")
        ? 0.103 + 0.058 * sin(u) ** 2
        : 0.119 + 0.254 * q;
    lean = is("shift") ? 0.04 : 0.24 * q;
  } else if (is("calf", "raise")) hip.y += 0.105 * (is("calf") ? settle : q);
  else if (is("wall", "drive")) {
    lean = is("wall") ? 0.267 + 0.125 * q : 0.41 + 0.092 * settle;
    hip.z = 0.28;
    hip.y = is("drive") ? 0.79 + 0.03 * settle : 0.91;
    for (const i of [-1, 1]) block(0.53 * i, 1, 1.09, 0.03, 2, 0.03, steel);
    for (const y of [0.04, 0.6, 1.35, 1.94])
      block(0, y, 1.09, 1.09, 0.026, 0.026, blue);
  } else if (is("twist")) {
    yaw = -0.74 + 1.48 * q;
  }
  if (is("swing", "hip", "ankle", "balance"))
    hip.x = 0.101 * (is("balance") ? settle : 1);
  shoulder = add(hip, 0, 0.52 * cos(lean), 0.52 * sin(lean));
  across.set(cos(yaw), 0, -sin(yaw));
  face.set(sin(yaw), 0, cos(yaw));
  if (is("front", "squat", "barSplit", "press"))
    gear = add(
      shoulder,
      0,
      0.045 + (is("press") ? 0.586 * pressHeight(t) : 0),
      is("squat", "barSplit")
        ? -0.105
        : is("press")
          ? 0.145 + 0.087 * sin(PI * pressHeight(t)) - 0.118 * pressHeight(t)
          : 0.135,
    );
  if (is("plate")) ballPos = add(shoulder, 0, -0.14, 0.24);
  if (is("twist"))
    ballPos = add(hip, 0.343 * sin(yaw), 0.112 + 0.558 * q, 0.343 * cos(yaw));
  if (floor) {
    center.y = 0.51;
    extent = 2.36;
    if (is("floor", "bug", "bridge")) {
      const a = is("bridge") ? 0.261 * q : 0;
      hip.set(0, 0.125 + a, 0);
      shoulder.set(0, 0.135, -sqrt(0.52 ** 2 - a * a));
      face.set(0, 1, 0);

      if (is("floor")) gear = add(shoulder, 0, 0.236 + 0.375 * q, 0.13);
    } else if (is("bird", "push", "back", "ytw")) {
      hip.set(0, is("bird") ? 0.53 : is("push") ? 0.54 - 0.14 * q : 0.13, 0);
      shoulder.set(
        0,
        is("bird")
          ? 0.58
          : is("push")
            ? 0.85 - 0.23 * q
            : 0.16 + (is("back") ? 0.18 * q : 0),
        0.5,
      );
      face.set(0, -1, 0);

      if (is("push")) {
        const a = 0.621 - 0.247 * q;
        hip.set(0, 0.075 + 0.889 * sin(a), -0.76 + 0.889 * cos(a));
        shoulder.set(0, 0.075 + 1.409 * sin(a), -0.76 + 1.409 * cos(a));
        bench(0.55, 0.33, 0.47);
      }
      if (is("bird")) {
        hip.y = 0.517;
        shoulder.set(0, 0.668, 0.497);
      }
    } else {
      const roll = is("rotate") ? q * 1.04 : 0;
      hip.set(
        0,
        is("copen")
          ? 0.568 - 0.148 * (1 - settle)
          : 0.393 - (is("plank") ? 0.067 * (1 - settle) : 0),
        0,
      );
      shoulder.set(0.195 * sin(roll), 0.065 + 0.325 + 0.195 * cos(roll), 0.51);
      hip.z =
        shoulder.z -
        sqrt(0.52 ** 2 - shoulder.x ** 2 - (shoulder.y - hip.y) ** 2);
      across.set(sin(roll), cos(roll), 0);
      face.set(cos(roll), -sin(roll), 0);
      if (is("copen")) {
        block(0, 0.56, -0.43, 0.73, 0.054, 0.255, mint);
        for (const side of [-1, 1]) {
          block(side * 0.315, 0.268, -0.43, 0.045, 0.532, 0.18, blue);
          block(side * 0.315, 0.021, -0.43, 0.072, 0.042, 0.34, steel);
        }
      }
    }
  }
  const pelvic =
    floor && is("plank", "rotate", "copen")
      ? up
      : V(
          cos(motion?.pelvis || pelvisTurn),
          0,
          -sin(motion?.pelvis || pelvisTurn),
        );
  const headAxis = shoulder.clone().sub(hip).normalize();
  if (is("bridge")) headAxis.set(0, 0, -1);
  if (!floor) {
    headAxis
      .lerp(
        up,
        is("dead", "single", "rdl", "row", "fastrow", "snap") ? 0.15 : 0.48,
      )
      .normalize();
    face = across.clone().cross(headAxis).normalize();
  } else {
    face = across.clone().cross(headAxis).normalize();
  }
  athlete(hip, shoulder, across, pelvic, face, headAxis, id, t);
  if (gear) bar(gear, is("fastrow", "pull"));
  if (is("plate", "twist"))
    rod(
      ballPos.clone().addScaledVector(face, -0.03),
      ballPos.clone().addScaledVector(face, 0.03),
      0.174,
      orange,
    );
  for (const s of [-1, 1]) {
    const R = s < 0,
      H = hip.clone().addScaledVector(pelvic, s * 0.105),
      S = shoulder.clone().addScaledVector(across, s * 0.195);
    let A = V(0.15 * s, 0.075, 0),
      K,
      E,
      W = add(S, s * 0.075, -0.635, 0.075),
      toe = V(0, 0, 0.17),
      kPole = V(0.08 * s, 0, 1),
      ePole = V(s * 0.35, 0, -1);
    if(is("gojoIdle","gojoWalk","gojoJump","gojoDomain")){
      A.set(.15*s,.075,0);
      if(is("gojoWalk")){
        const phase=u+(R?0:PI), step=sin(phase);
        A.z=.26*cos(phase); A.y=.075+.12*max(0,step); A.x+=hip.x;
        W=add(S,s*.035,-.59,-.23*cos(phase));
      } else if(is("gojoJump")){
        const lift=sin(PI*t)**2;
        A.y=.075+.47*lift; A.z=-.11*lift;
        W=add(S,s*(.11+.20*lift),-.54+.53*lift,.12+.18*lift);
      } else if(is("gojoDomain")){
        const seal=smooth(t/.26)*(1-smooth((t-.78)/.22));
        if(R){ W=add(S,.16*seal,-.61+.63*seal,.15+.32*seal); ePole.set(-.55,-.1,-.3); }
        else W=add(S,-.04,-.58,.09);
      } else W=add(S,s*.057,-.605,.075+.012*sin(u));
    } else if (is("soleus")) {
      const tilt = 0.4 * settle;
      toe.set(0, -sin(tilt) * 0.17, cos(tilt) * 0.17);
      A.y = 0.075 * cos(tilt) + 0.206 * sin(tilt);
      A.z = 0.206 * (1 - cos(tilt)) + 0.075 * sin(tilt);
      W.set(S.x, 1.245, 0.595);
      ePole.set(0.22 * s, -1, 0);
    } else if (is("suitcase")) {
      if (R) {
        W = add(S, -0.129, -0.632, 0.033);
        rod(add(W, 0, 0, -0.128), add(W, 0, 0, 0.128), 0.023, steel);
        for (const end of [-1, 1])
          rod(
            add(W, 0, 0, 0.086 * end),
            add(W, 0, 0, 0.147 * end),
            0.094,
            orange,
          );
      } else W = add(S, 0.107, -0.606, 0.14);
    } else if (is("sideToss")) {
      W = hands.clone().addScaledVector(across, 0.123 * s);
      ePole.set(s * 0.35, -1, -0.25);
      A.x = s * 0.26;
      const pivot = smooth((t - 0.34) / 0.3);
      if (R) {
        A.y += 0.064 * pivot;
        A.x -= 0.134 * pivot;
        A.z += 0.077 * pivot;
        toe.set(
          0.17 * sin(0.98 * pivot),
          -0.065 * pivot,
          0.17 * cos(0.98 * pivot),
        );
      } else toe.x = 0.062;
      kPole.set(R ? 0.96 * pivot - 0.2 : 0.46, 0, 1);
    } else if (motion) {
      const limb = motion.limb(s, H, S);
      A = limb.A;
      K = limb.K;
      W = limb.W;
      E = limb.E;
      toe = limb.toe;
      kPole = limb.kPole || kPole;
      ePole = limb.ePole || ePole;
    } else if (is("cross", "side")) {
      const p = clamp((t < 0.5 ? t : 1 - t) * 2),
        f = R ? smooth(p * 2) : smooth(p * 2 - 1),
        delta = R ? min(1, 2 * p) : max(0, 2 * p - 1);
      A.set(
        -0.38 + s * 0.16 + 0.76 * f,
        0.075 + 0.135 * sin(PI * delta),
        is("cross") && R ? 0.26 * (t < 0.5 ? 1 : -1) * sin(PI * p) : 0,
      );
      if (is("side")) {
        A.x = -0.38 + s * 0.16 + 0.76 * (R ? smooth(p * 2 - 1) : smooth(p * 2));
        A.y = 0.075 + 0.14 * sin(PI * (R ? max(0, 2 * p - 1) : min(1, 2 * p)));
      }
      if (is("cross")) {
        A.x = -0.38 + s * 0.16 + 0.76 * f;
        A.z = R ? 0.29 * (t < 0.5 ? 1 : -1) * sin(PI * p) : 0;
      }
      W = add(S, s * 0.23, -0.32, 0.32);
    } else if (is("shift", "plate", "lunge")) {
      A.x = s * (is("shift") ? 0.39 : 0.495);
      W = add(S, -s * 0.11, -0.13, 0.26);
      kPole.x = s * 0.34;
      if (is("lunge", "plate") && R) kPole.set(-0.84, 0.1, 0.13);
      if (is("plate")) W = add(ballPos, s * 0.149, 0, 0);
    } else if (is("split", "barSplit", "hold", "bulgarian")) {
      A.z = R ? 0.325 : -0.436;
      if (!R) {
        A.y = is("bulgarian") ? 0.423 : 0.177;
        toe.set(
          0,
          is("bulgarian") ? -0.01 : -0.102,
          is("bulgarian") ? -0.17 : 0.136,
        );
      }
    } else if (is("step")) {
      if (R) A.set(-0.12, 0.4, 0.35);
      else A.set(0.12, 0.075 + 0.72 * fast, -0.19 + 0.86 * fast ** 2);
      W = add(S, 0, -0.39, s * (0.34 - 0.64 * fast));
    } else if (is("calf", "raise")) {
      A.y += hip.y - 0.95;
      toe.y = 0.075 - A.y;
      if (is("raise")) {
        rod(add(W, 0, 0, -0.14), add(W, 0, 0, 0.14), 0.024, steel);
        for (const i of [-1, 1]) dot(add(W, 0, 0, 0.115 * i), 0.075, orange);
      }
    } else if (is("toe")) toe.y = 0.13 * q;
    else if (is("single", "swing", "hip", "ankle", "balance")) {
      if (R) {
        if (is("single")) A = add(H, 0, -0.86 * cos(lean), -0.86 * sin(lean));
        if (is("swing"))
          A = add(H, 0, -0.86 * cos(0.84 * sin(u)), 0.86 * sin(0.84 * sin(u)));
        if (is("hip", "ankle", "balance")) {
          const bend = is("hip") ? 1.36 : 0.849,
            open = is("hip") ? q * 1.3 : 0;
          K = add(
            H,
            -0.445 * sin(bend) * sin(open),
            -0.445 * cos(bend),
            0.445 * sin(bend) * cos(open),
          );
          A = add(K, 0, -0.444, -0.0298);
          toe.set(-0.17 * sin(open), 0, 0.17 * cos(open));
          if (is("ankle")) toe.y = 0.22 * q - 0.11;
        }
      }
      if (is("balance") && R) {
        K = null;
        A = mix(V(-0.15, 0.075, 0), A, settle);
      }
      if (!is("single")) W = add(S, s * 0.53, -0.31, 0.03);
    } else if (is("wall", "drive")) {
      if (is("wall")) {
        S.z = 1.045 - sqrt(0.647 ** 2 - (1.35 - S.y) ** 2);
        W.set(S.x, 1.35, 1.045);
        E = mix(S, W, 0.5);
      }
      if (is("drive")) {
        A.z = R ? 0.58 : -0.18;
        S.z += 0.012 * settle;
      }
      W.set(S.x, 1.35, 1.045);
      ePole.x = s;
    } else if (is("twist")) {
      W = ballPos.clone().addScaledVector(across, s * 0.14);
      ePole.set(s, -0.7, -0.5);
    } else if (is("floor", "bug", "bridge")) {
      A.set(s * 0.16, 0.075, 0.65);
      kPole.set(0, 1, 0);
      toe.set(0, 0, 0.17);
      if (is("bridge") && R) {
        K = add(H, 0, 0.421, 0.144);
        A = add(K, 0, 0.022, 0.4444);
        toe.set(0, 0.159, 0.059);
      }
      W = add(S, s * 0.15, -0.081, 0.624);
      ePole.set(s, -0.04, 0);
      if (is("bug")) {
        const leg = R ? wave(min(1, t * 2)) : wave(max(0, t * 2 - 1)),
          arm = R ? wave(max(0, t * 2 - 1)) : wave(min(1, t * 2));
        K = add(H, 0, 0.44 * cos(leg * 1.22), 0.44 * sin(leg * 1.22));
        A = add(K, 0, -0.44 * sin(0.18 * leg), 0.44 * cos(0.18 * leg));
        W = add(S, 0, 0.64 * cos(arm * 1.41), -0.64 * sin(arm * 1.41));
      }
    } else if (is("bird")) {
      const f = R ? max(0, sin(u)) : max(0, -sin(u)),
        g = R ? max(0, -sin(u)) : max(0, sin(u));
      K = add(H, 0, -0.445 * cos((f * PI) / 2), -0.445 * sin((f * PI) / 2));
      A = add(K, 0, 0.016, -0.4447);
      toe.z = -0.17;
      W = add(S, 0, -0.614 * cos((g * PI) / 2), 0.614 * sin((g * PI) / 2));
      E = mix(S, W, 0.5);
    } else if (is("back", "ytw", "push")) {
      A.set(s * 0.13, 0.075, is("push") ? -0.76 : -0.87);
      toe.set(0, 0, -0.16);
      kPole.set(0, -1, 0);
      if (is("push")) {
        K = mix(H, A, 0.5);
        toe.set(0, 0, 0.17);
        W.set(s * 0.26, 0.39, 0.551);
        ePole.set(s * 0.42, 0, -1);
      }
      if (is("back")) {
        W = add(S, s * 0.095, -0.035, -0.636);
        ePole.set(s, 1, 0);
      }
      if (is("ytw")) {
        const f = smooth(t * 3 - 0.55),
          g = smooth(t * 3 - 1.6),
          a = 0.58 + f * 0.99 + g * 0.66;
        E = add(S, s * 0.32 * sin(a), 0.025, 0.32 * cos(a));
        const b = a * (1 - g) + 0.18 * g;
        W = add(E, s * 0.318 * sin(b), 0.03, 0.318 * cos(b));
      }
    } else if (is("plank", "rotate", "copen")) {
      A.set(0, is("copen") ? (R ? 0.281 : 0.654) : R ? 0.075 : 0.2, -0.796);
      toe.set(0.17, 0, 0);
      kPole.set(1, 0, 0);
      if (is("copen") && !R) {
        K = add(H, 0, 0.664 - H.y, -sqrt(0.445 ** 2 - (0.664 - H.y) ** 2));
        A = add(K, 0, 0, -0.445);
      }
      if (R) {
        E = V(S.x, 0.065, S.z);
        W = add(E, 0.325, 0, 0);
      } else {
        const turn = is("rotate") ? q * 2.88 : 0;
        const elbowDir = V(
          sin(turn),
          cos(turn),
          is("rotate") ? -0.35 * q : 0,
        ).normalize();
        const foreDir = V(
          sin(turn + q * (is("rotate") ? 1.43 : 0)),
          cos(turn + q * (is("rotate") ? 1.43 : 0)),
          is("rotate") ? -0.75 * q : 0,
        ).normalize();
        E = S.clone().addScaledVector(elbowDir, 0.325);
        W = E.clone().addScaledVector(foreDir, 0.325);
      }
    }
    if (gear) {
      W = add(gear, s * (is("floor") ? 0.363 : 0.286), 0, 0);
      if (is("front")) {
        S.z += 0.121;
        S.y -= 0.031;
        W.x = 0.203 * s;
        ePole.set(s * 0.151, 0.07, 1);
      }
      if (is("press")) ePole.set(s, -1, 0.28);
      if (is("squat", "barSplit")) ePole.set(s, -1, -0.45);
      if (is("floor")) ePole.set(s, -0.44, 0.65);
      if (is("pull")) ePole.set(s, 0.46, 0);
    }
    K ??= joint(H, A, kPole, 0.445);
    E ??= joint(S, W, ePole, 0.325);
    limbs(
      H,
      K,
      A,
      S,
      E,
      W,
      toe,
      s,
      !!gear || !!ballPos || is("soleus", "suitcase"),
    );
    audit.push({ H, K, A, S, E, W, toe });
  }
  if(is("gojoDomain")){
    const seal=smooth(t/.26)*(1-smooth((t-.78)/.22));
    const hand=audit[0]?.W;
    if(hand && seal>.1){
      const dir=V(.015,.095,.015), tip=hand.clone().add(dir);
      rod(hand.clone().add(V(-.012,.032,.008)),tip,.018,skinLight);
      rod(hand.clone().add(V(.015,.036,.004)),tip.clone().add(V(-.045,.036,.01)),.015,skinLight);
      const intensity=smooth((t-.25)/.14)*(1-smooth((t-.77)/.14));
      if(intensity>.005){
        for(let n=0;n<3;n++){
          const r=.24+(.15*n)+.18*intensity;
          const ring=mesh(auraRing,n===1?0x77dcff:0x796bff,add(hip,0,.58+.13*n,.06),r,r,r);
          ring.rotation.set(.27+n*.85, t*PI*2+n*.5, n*.7);
        }
        for(let n=0;n<14;n++){
          const a=n*2*PI/14+u;
          const r=.54+.12*sin(n*1.7+u*2);
          dot(add(hip,cos(a)*r,.46+.4*sin(n*2.31+u)*intensity,sin(a)*r),.018+.012*intensity,n%2?0x80d9ff:0xaaa0ff);
        }
      }
    }
  }
  if (measureOnly) return audit;
  shadows(hip, shoulder, audit, floor);
  for (let i = idx; i < pool.length; i++) pool[i].visible = false;
  if (is("jav", "shot", "chest", "over")) {
    extent = 3.18;
    center.y = 1.26;
  }
  if (wide.includes(id)) extent = max(extent, 2.85);
  if (is("press", "over", "shrug", "box", "high", "cmj")) center.y = 1.17;
  if (is("press")) extent = 2.8;
  if (is("step")) {
    center.y = 1.14;
    extent = 2.58;
  }
  if (is("shrug", "cmj")) {
    center.y = 1.205;
    extent = 2.76;
  }
  if (is("box", "high", "over")) {
    center.y = 1.36;
    extent = 3.13;
  }
  if (is("bound", "two", "three", "mini", "skip")) {
    center.y = 1.06;
    extent = 2.52;
  }
  if (is("cross", "side")) extent = 2.55;
  if (is("jav", "shot", "over", "chest"))
    center.z =
      (is("jav") ? -0.385 : 0.16) +
      (is("jav") ? 1.245 : 0.59) * smooth((t - 0.37) / 0.63);
  if (is("jav")) extent = 3.49;
  const w = host.clientWidth,
    h = host.clientHeight,
    aspect = w / h;
  if (!w || !h) return;
  if (
    renderer.domElement.style.width !== w+"px" ||
    renderer.domElement.style.height !== h+"px"
  )
    renderer.setSize(w, h);
  const a = [
      0,
      is("jav", "shot", "hurdle") ? -PI / 2 : PI / 2,
      PI,
      is("jav", "shot", "hurdle") ? -0.98 : is("high") ? 2.13 : 0.86,
    ][angle],
    elev = floor ? (is("ytw") ? 1.15 : 0.46) : close ? 0.136 : 0.247;
  const factor = decorate(scene, id, a, close);
  if(is("gojoIdle","gojoWalk","gojoJump","gojoDomain")){
    center.set(0,1.07,0);
  }
  if (!close && !floor && !id.startsWith("gojo")) center.set(0, 1.13 * factor, 0);
  if (!close && floor) center.y = 0.57;
  if (close && !floor) center.y += 0.17;
  const scale = close
    ? max(
        extent / 2 + (floor ? 0.04 : 0.215),
        (floor ? 1.43 : wide.includes(id) ? 1.5 : 1.08) / aspect,
      )
    : floor
      ? max(1.22, 1.68 / aspect)
      : max(id.startsWith("gojo") ? 1.52 : 1.73, 2.075 / aspect) * factor;
  camera.left = -scale * aspect;
  camera.right = scale * aspect;
  camera.top = scale;
  camera.bottom = -scale;
  camera.position.copy(
    add(center, 6 * sin(a) * cos(elev), 6 * sin(elev), 6 * cos(a) * cos(elev)),
  );
  camera.lookAt(center);
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  return audit;
}
function pressHeight(t) {
  return smooth((t - 0.265) / 0.32) * (1 - smooth((t - 0.683) / 0.31));
}
