import { portraitData } from "./gojo-face.js?v=gojo4";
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
  const lowSphere=new T.SphereGeometry(1,18,12),
    lowTube=new T.CylinderGeometry(1,1,1,12),
    lowRing=new T.TorusGeometry(1,0.016,5,36),
    lowIris=new T.TorusGeometry(1,0.065,5,20),
    light=V(-.36,.72,.59).normalize();
  const simplified=new Map([[ball,lowSphere],[tube,lowTube],[auraRing,lowRing],[irisRing,lowIris]]);
  const mvp=new T.Matrix4(),normalMatrix=new T.Matrix3();
  const normal=V(),normalB=V(),normalC=V(),point=V(),project=V();
  let width=0,height=0;
  const colorCache=new Map();
  function fillColor(material,shade,textureHex){
    const hex=textureHex??material.color.getHex(),level=Math.round(shade*32);
    const key=hex*64+level;
    if(!colorCache.has(key)){
      const k=level/32;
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
          normal.fromBufferAttribute(n,a).add(normalB.fromBufferAttribute(n,b)).add(normalC.fromBufferAttribute(n,c)).applyMatrix3(normalMatrix).normalize();
          const shade=.75+.25*max(0,normal.dot(light));
          let hex;
          const tex=mat.userData.pixels,uv=geom.attributes.uv;let mapping;
          if(tex&&uv){
            const u=(uv.getX(a)+uv.getX(b)+uv.getX(c))/3,v=(uv.getY(a)+uv.getY(b)+uv.getY(c))/3;
            const p=(Math.round((1-v)*(tex.height-1))*tex.width+Math.round(u*(tex.width-1)))*4;
            hex=(tex.data[p]<<16)|(tex.data[p+1]<<8)|tex.data[p+2];
            // At portrait scale, paste the high-resolution texture inside each
            // projected polygon instead of using one color for the entire face.
            if(Math.abs((bx-ax)*(cy-ay)-(by-ay)*(cx-ax))>3){
              const u0=uv.getX(a)*(tex.width-1),v0=(1-uv.getY(a))*(tex.height-1),
                du1=uv.getX(b)*(tex.width-1)-u0,dv1=(1-uv.getY(b))*(tex.height-1)-v0,
                du2=uv.getX(c)*(tex.width-1)-u0,dv2=(1-uv.getY(c))*(tex.height-1)-v0,det=du1*dv2-du2*dv1;
              if(Math.abs(det)>.0001){
                const A=((bx-ax)*dv2-(cx-ax)*dv1)/det,C=(du1*(cx-ax)-du2*(bx-ax))/det;
                const B=((by-ay)*dv2-(cy-ay)*dv1)/det,D=(du1*(cy-ay)-du2*(by-ay))/det;
                mapping={transform:[A,B,C,D,ax-A*u0-C*v0,ay-B*u0-D*v0],canvas:tex.canvas};
              }
            }
          }
          faces.push({ax,ay,bx,by,cx,cy,z:(coords[a*3+2]+coords[b*3+2]+coords[c*3+2])/3,color:fillColor(mat,shade,hex),mapping});
        }
      }
      faces.sort((a,b)=>b.z-a.z);
      for(const f of faces){
        ctx.fillStyle=f.color;ctx.strokeStyle=f.color;ctx.lineWidth=.85;
        ctx.beginPath();ctx.moveTo(f.ax,f.ay);ctx.lineTo(f.bx,f.by);ctx.lineTo(f.cx,f.cy);ctx.closePath();ctx.fill();ctx.stroke();
        if(f.mapping){ctx.save();ctx.clip();ctx.transform(...f.mapping.transform);ctx.drawImage(f.mapping.canvas,0,0);ctx.restore();}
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
// Smooth, human-proportioned character surface. The motion system remains independent.
// Each curved sleeve and trouser leg is a single connected, continuously deformed mesh.
const gojoEras=new Set(["student","teacher","unmasked"]);
let characterEra="unmasked";
export function setCharacter(era){characterEra=gojoEras.has(era)?era:"unmasked";return characterEra;}
const uniform=()=>characterEra==="student"?0x2c3145:0x282c3a;
const pants=()=>characterEra==="student"?0x292d3e:0x242936;
const flesh=0xf1d4c4, fleshDark=0xdbaea5, hairBase=0xe5e8f0, hairBright=0xf8fbff, hairShade=0xbec5d7;
function surface(rows,segments,position){
  const pos=[],indices=[],uv=[];
  for(let i=0;i<=rows;i++)for(let j=0;j<=segments;j++){pos.push(...position(i/rows,j/segments));uv.push(j/segments,i/rows);}
  for(let i=0;i<rows;i++)for(let j=0;j<segments;j++){
    const a=i*(segments+1)+j,b=a+segments+1;
    indices.push(a,b,a+1,a+1,b,b+1);
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
}
// Outward normals for the positively x-directed angle used in the face/head.
function reverse(g){const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const a=ix[i];ix[i]=ix[i+1];ix[i+1]=a;}g.computeVertexNormals();return g;}
function tableAt(table,y){
  let i=0;while(i<table.length-2&&y>table[i+1][0])i++;
  const a=table[i],b=table[i+1],t=clamp((y-a[0])/(b[0]-a[0]));
  return a.slice(1).map((v,k)=>v+(b[k+1]-v)*t);
}
const faceProfile=[
  [-.142,.002,.005,.006,-.005],[-.132,.035,.040,.040,-.003],[-.118,.060,.066,.065,-.003],
  [-.095,.085,.082,.085,-.005],[-.063,.103,.099,.102,-.010],[-.026,.111,.103,.111,-.013],
  [.015,.112,.101,.116,-.015],[.048,.110,.098,.119,-.016],[.087,.104,.091,.114,-.017],
  [.125,.084,.068,.091,-.020],[.149,.044,.039,.048,-.020],[.158,.002,.003,.003,-.020]
];
function frontSurface(x,y){
  const [w,f,b,offset]=tableAt(faceProfile,y);
  const c=sqrt(max(0,1-(x/max(.002,w))**2));
  const z=offset+f*c**.55;
  // Nose bridge and tip are part of the head, not separate spheres.
  return z+.013*Math.exp(-((x/.015)**2+((y+.014)/.057)**2))+
    .018*Math.exp(-((x/.021)**2+((y+.041)/.023)**2))+
    .004*Math.exp(-(((Math.abs(x)-.056)/.032)**2+((y+.052)/.034)**2));
}
const headGeometry=reverse(surface(42,70,(v,u)=>{
  const y=-.142+.3*v,[w,f,b,offset]=tableAt(faceProfile,y),a=u*PI*2,x=w*sin(a),z=cos(a)>0?frontSurface(x,y):offset+b*cos(a);
  return [x,y,z];
}));
// Use the generated high-detail facial portrait as an actual UV texture, fading
// into a matching skin tone on the temples and back of the sculpted head.
let portraitMaterial=null,portraitPromise,hairMaterials=null;
export function prepareCharacter(){
  if(portraitPromise)return portraitPromise;
  portraitPromise=new Promise(resolve=>{
    const image=new Image();
    image.onload=()=>{
      try{
        const source=document.createElement("canvas");source.width=source.height=768;
        const p=source.getContext("2d",{willReadFrequently:true});p.drawImage(image,0,0,768,768);
        const raw=p.getImageData(0,0,768,768).data;
        const atlas=document.createElement("canvas");atlas.width=768;atlas.height=384;
        const c=atlas.getContext("2d"),im=c.createImageData(atlas.width,atlas.height);
        const mapY=[[-.142,1195],[-.12,1135],[-.095,1032],[-.077,966],[-.041,824],[.012,548],[.048,453],[.087,260],[.125,165],[.158,130]];
        for(let y=0;y<atlas.height;y++){
          const py=.158-y/(atlas.height-1)*.3,[w]=tableAt(faceProfile,py),[iy0]=tableAt(mapY,py);
          for(let x=0;x<atlas.width;x++){
            const a=x/(atlas.width-1)*2*PI,x3=w*sin(a),k=(y*atlas.width+x)*4;
            const ix=Math.round((627+4380*x3)/1254*767),iy=Math.round(iy0/1254*767);
            const m=(max(0,min(767,iy))*768+max(0,min(767,ix)))*4;
            // Only the face front is projected; the UV seam is exactly on the frontal midline.
            const w0=smooth((cos(a)-.28)/.56)*raw[m+3]/255;
            const skin=[221,183,166];for(let channel=0;channel<3;channel++)im.data[k+channel]=Math.round(skin[channel]*(1-w0)+raw[m+channel]*w0);
            im.data[k+3]=255;
          }
        }
        c.putImageData(im,0,0);
        const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
        portraitMaterial=new T.MeshStandardMaterial({color:0xffffff,map,roughness:.84});
        portraitMaterial.userData.pixels={width:atlas.width,height:atlas.height,data:im.data,canvas:atlas};
        const hairs=document.createElement("canvas");hairs.width=128;hairs.height=256;
        const hc=hairs.getContext("2d");
        // Existing portrait hair fibers, in the direction of each sculpted strand.
        hc.fillStyle="#eff2f8";hc.fillRect(0,0,128,256);hc.drawImage(source,186,0,135,105,0,0,128,256);
        const ht=new T.CanvasTexture(hairs);ht.colorSpace=T.SRGBColorSpace;ht.anisotropy=4;
        hairMaterials=new Map([hairBase,hairBright,hairShade].map(color=>[color,new T.MeshStandardMaterial({color,map:ht,roughness:.64})]));
      }catch(e){console.warn("Character portrait fallback",e);}
      resolve();
    };
    image.onerror=()=>resolve();
    image.src=portraitData;
  });
  return portraitPromise;
}
function buildPatch(cx,cy,rx,top,bottom,slant,offset=.002){
  // Fine curved facial decals embedded on the sculpted front surface.
  return reverse(surface(8,18,(v,u)=>{
    const x=cx+(2*u-1)*rx,p=1-(2*u-1)**2,y=cy+slant*(2*u-1)+p*(-bottom+(top+bottom)*v);
    return [x,y,frontSurface(x,y)+offset];
  }));
}
function discAt(cx,cy,rx,ry,off){
  return surface(8,26,(v,u)=>{
    const a=u*2*PI,x=cx+rx*v*cos(a),y=cy+ry*v*sin(a);
    return [x,y,frontSurface(x,y)+off];
  });
}
function faceLine(points,width,off=.004){
  const curve=new T.CatmullRomCurve3(points.map(p=>V(...p,0)).map(p=>V(p.x,p.y,frontSurface(p.x,p.y)+off)));
  return new T.TubeGeometry(curve,16,width,6,false);
}
const eyeArt=[];
for(const s of [-1,1]){
  const x=s*.046,slant=s*.004;
  eyeArt.push([
    [buildPatch(x,.014,.035,.013,.008,slant,.0035),0x33323f],
    [buildPatch(x,.012,.031,.009,.006,slant,.0045),0xf8f9fa],
    [discAt(x+s*.003,.012,.012,.010,.0065),0x1b6096],
    [discAt(x+s*.003,.009,.010,.0075,.007),0x68c4f6],
    [discAt(x+s*.003,.013,.0045,.0068,.0085),0x112c51],
    [discAt(x+s*.003-.004,.017,.0032,.0028,.0095),0xffffff],
    [faceLine([[x-.034,.014-slant],[x-.015,.025],[x+.014,.026],[x+.034,.014+slant]],.002,.008),0x2c2d3b],
    [faceLine([[x-.031,.046-slant],[x-.006,.048],[x+.029,.049+slant]],.0021,.004),0xa3aebf],
  ]);
}
const lipMeshes=[
  [faceLine([[-.028,-.075],[-.013,-.078],[.009,-.077],[.027,-.071]],.0017,.006),0x8d6266],
  [faceLine([[-.014,-.083],[.004,-.084],[.021,-.08]],.0010,.0055),0xdbaba5],
  [discAt(-.010,-.055,.0038,.0017,.004),0xc18c87],
  [discAt(.010,-.055,.0038,.0017,.004),0xc18c87]
];
const capGeometry=surface(30,64,(v,u)=>{
  const a=PI*2*u,front=cos(a),end=front>0?1.40-.31*front:1.40-.54*front,ang=.007+(end-.007)*v;
  return [.124*sin(ang)*sin(a),.034+.153*cos(ang),-.026+.133*sin(ang)*cos(a)];
});
function hairLock(root,curve,tip,w,thick){
  const a=V(...root),b=V(...curve),c=V(...tip);
  // Tapered flowing strands: broad root, narrow sharp tip rather than inflated tufts.
  if(c.y>.13){c.x*=1.1;c.y=.145+(c.y-.145)*1.21;c.z-=.006;}
  else if(c.z>.045){c.y+=.013;c.z+=.004;}
  const path=new T.QuadraticBezierCurve3(a,b,c);
  return reverse(surface(10,12,(v,u)=>{
    const p=path.getPoint(v),dir=path.getTangent(v).normalize();
    let n=V(0,0,1).addScaledVector(dir,-dir.z).normalize();if(n.lengthSq()<.01)n=V(1,0,0);
    const across=n.clone().cross(dir).normalize(),angle=2*PI*u;
    const taper=(.76+.30*sin(PI*v))*(1-v)**.83+.003;
    return p.addScaledVector(across,cos(angle)*w*taper).addScaledVector(n,sin(angle)*thick*.66*taper).toArray();
  }));
}
const crown=[];
for(const [a,b,c,w,d,color] of [
  [[-.086,.091,-.071],[-.145,.15,-.092],[-.163,.134,-.124],.046,.037,hairBase],
  [[-.053,.13,-.11],[-.116,.213,-.13],[-.12,.212,-.175],.049,.035,hairBright],
  [[-.015,.15,-.108],[-.025,.235,-.16],[-.05,.24,-.16],.048,.036,hairBase],
  [[.036,.139,-.112],[.099,.22,-.13],[.104,.23,-.16],.049,.042,hairBright],
  [[.085,.105,-.074],[.16,.16,-.09],[.167,.13,-.13],.043,.037,hairBase],
  [[-.109,.049,-.064],[-.151,.072,-.10],[-.139,-.008,-.111],.04,.025,hairShade],
  [[.105,.055,-.065],[.158,.06,-.08],[.139,-.014,-.116],.043,.029,hairShade],
  [[-.04,.064,-.116],[-.065,.019,-.142],[-.055,-.063,-.12],.046,.027,hairShade],
  [[.035,.056,-.116],[.065,.013,-.139],[.055,-.06,-.126],.047,.028,hairBase]
])crown.push([hairLock(a,b,c,w,d),color]);
const fringes={unmasked:[],student:[],teacher:[]};
for(const name of ["unmasked","student"]){
  const young=name==="student";
  for(const [a,b,c,w,d,color] of [
    [[-.069,.149,.026],[-.14,.115,.102],[-.115,.029,.078],.047,.030,hairBase],
    [[-.046,.161,.023],[-.09,.135,.142],[-.094,.012,.105],.046,.032,hairBright],
    [[-.018,.17,.024],[-.061,.142,.146],[-.059,.051,.11],.046,.029,hairBase],
    [[.015,.179,.024],[-.035,.152,.147],[-.024,young?.031:.038,.123],.048,.032,hairBright],
    [[.045,.163,.023],[.019,.13,.148],[.018,.047,.117],.041,.029,hairBase],
    [[.065,.142,.025],[.09,.115,.135],[.071,.029,.109],.044,.028,hairBright],
    [[.087,.112,.014],[.125,.09,.104],[.112,.009,.059],.041,.025,hairBase],
  ])fringes[name].push([hairLock(a,b,c,w,d),color]);
}
for(const [a,b,c,w,d,color] of [
  [[-.085,.084,.045],[-.155,.145,.061],[-.164,.173,.037],.043,.032,hairShade],
  [[-.101,.111,.033],[-.135,.207,.048],[-.106,.226,.029],.049,.034,hairBright],
  [[-.060,.145,.051],[-.078,.232,.068],[-.05,.26,.014],.052,.040,hairBase],
  [[-.021,.15,.068],[-.042,.258,.055],[-.016,.275,.019],.052,.036,hairBright],
  [[.024,.149,.065],[.065,.235,.056],[.058,.263,.014],.049,.036,hairBase],
  [[.064,.128,.053],[.121,.189,.04],[.143,.211,.018],.047,.032,hairBright],
  [[.099,.092,.038],[.147,.134,.022],[.15,.165,-.027],.043,.025,hairBase]
])fringes.teacher.push([hairLock(a,b,c,w,d),color]);
// A blindfold follows the contour of the skull, not a ball placed on the face.
const blindfold=reverse(surface(9,48,(v,u)=>{
  const a=u*2*PI,y=-.011+.057*v,[w,f,b,offset]=tableAt(faceProfile,y);
  const x=(w+.006)*sin(a),z=cos(a)>0?frontSurface(w*sin(a),y)+.007:offset+(b+.008)*cos(a);
  return [x,y,z];
}));
const torsoSmooth=profile([[.001,-.14],[.154,-.125],[.181,-.06],[.184,.06],[.172,.22],[.169,.4],[.18,.64],[.201,.80],[.204,.93],[.192,1.0],[.145,1.065],[.083,1.11],[.001,1.125]]);
const limbBuffers=new Map();
function connectedLimb(id,pts,radii,depths,color){
  const n=20,rings=pts.length, key=id+"-"+rings;
  let geom=limbBuffers.get(key);
  if(!geom){
    geom=reverse(surface(rings-1,n,()=>[0,0,0]));
    limbBuffers.set(key,geom);
  }
  const a=geom.attributes.position;let side=null;
  for(let i=0;i<rings;i++){
    const t=pts[min(i+1,rings-1)].clone().sub(pts[max(0,i-1)]).normalize();
    if(t.lengthSq()<.001)t.copy(up);
    if(!side){side=V(1,0,0);if(Math.abs(t.x)>.86)side=V(0,0,1);}
    side.addScaledVector(t,-side.dot(t)).normalize();
    if(side.lengthSq()<.01)side=V(0,0,1).addScaledVector(t,-t.z).normalize();
    const nrm=t.clone().cross(side).normalize();
    for(let j=0;j<=n;j++){
      const theta=2*PI*j/n;
      const p=pts[i].clone().addScaledVector(side,cos(theta)*radii[i]).addScaledVector(nrm,sin(theta)*depths[i]);
      a.setXYZ(i*(n+1)+j,p.x,p.y,p.z);
    }
  }
  a.needsUpdate=true;geom.computeVertexNormals();geom.computeBoundingSphere();
  return mesh(geom,color,V(),1,1,1);
}
function athlete(hip,shoulder,across,pelvic,face,headAxis,id,t){
  const spine=shoulder.clone().sub(hip).normalize(),forward=across.clone().cross(spine).normalize();
  const cloth=uniform(),legColor=pants();
  // Natural overlap of jacket hem and trousers at the waist, no robot-like waist band.
  oriented(hip.clone().addScaledVector(spine,-.047),pelvic,spine,.181,.145,.126,legColor);
  sweep(torsoSmooth,hip,shoulder,cloth,across,1,.67);
  // Soft trapezius/shoulder drape fills the junction of the torso and sleeve.
  for(const side of [-1,1]){
    const inner=shoulder.clone().addScaledVector(across,side*.084).addScaledVector(spine,.031);
    const outer=shoulder.clone().addScaledVector(across,side*.203).addScaledVector(spine,-.008);
    capsule(inner,outer,.061,cloth,1.08);
  }
  // A seamless high collar and narrow neck, sized for an adult rather than a chibi.
  const neck=shoulder.clone().addScaledVector(headAxis,.105);
  rod(shoulder,neck,.056,flesh);
  const collarTop=shoulder.clone().addScaledVector(spine,.085);
  rod(shoulder.clone().addScaledVector(spine,.014),collarTop,.086,cloth);
  // Subtle opening of the tailored high-collar jacket.
  const y0=hip.clone().addScaledVector(forward,.121).addScaledVector(spine,-.03);
  const y1=collarTop.clone().addScaledVector(forward,.086);
  rod(y0,y1,.0036,0x353b4e);
  if(characterEra==="student"){
    for(const p of [.47,.72,.91])dot(mix(hip,shoulder,p).addScaledVector(forward,.13).addScaledVector(across,.045),.0105,0xb6a279);
  }
  const lying=["floor","bug","bridge","back","ytw"].includes(id);
  const scale=lying?.93:1;
  const head=shoulder.clone().addScaledVector(headAxis,.218).addScaledVector(face,.012);
  if(lying)head.y=max(.19,head.y);
  const axis=headAxis.clone().normalize(),z=face.clone().normalize(),x=axis.clone().cross(z).normalize();
  const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,axis,z));
  const at=(x,y,z)=>V(x*scale,y*scale,z*scale).applyQuaternion(q).add(head);
  const hmesh=(g,color)=>{const m=mesh(g,color,head,scale,scale,scale);m.quaternion.copy(q);if(hairMaterials?.has(color))m.material=hairMaterials.get(color);return m;};
  const oval=(x,y,z,w,h,d,c)=>oriented(at(x,y,z),across,headAxis,w*scale,h*scale,d*scale,c);
  const headMesh=hmesh(headGeometry,flesh);
  if(portraitMaterial)headMesh.material=portraitMaterial;
  for(const d of [-1,1]){
    oval(d*.106,-.012,-.025,.021,.035,.019,flesh);
    oval(d*.117,-.011,-.010,.008,.021,.009,fleshDark);
  }
  if(!portraitMaterial)for(const [g,c] of lipMeshes)hmesh(g,c);
  if(characterEra==="teacher")hmesh(blindfold,0x141721);
  else{
    if(!portraitMaterial)for(const group of eyeArt)for(const [g,c] of group)hmesh(g,c);
    if(characterEra==="student"){
      for(const d of [-1,1]){
        const cx=d*.049;
        oval(cx,.012,.107,.044,.040,.010,0x161c2b);
        oval(cx,.012,.115,.0385,.0345,.009,0x344454);
        const m=mesh(irisRing,0x151923,at(cx,.012,.124),.040*scale,.037*scale,.24*scale);
        m.quaternion.copy(q);
        rod(at(cx+d*.036,.015,.11),at(d*.117,.019,-.018),.003,0x242a36);
        rod(at(cx-.016,.028,.123),at(cx+.010,.033,.123),.0019,0x6b8394);
      }
      rod(at(-.008,.025,.116),at(.008,.025,.116),.0036,0x151923);
    }
  }
  hmesh(capGeometry,hairBase);
  for(const [g,c] of crown)hmesh(g,c);
  for(const [g,c] of fringes[characterEra])hmesh(g,c);
}
function limbs(H,K,A,S,E,W,toe,s,grip,across){
  const legDir=K.clone().sub(H).normalize(),foreLeg=A.clone().sub(K).normalize();
  // Ring lofts extend into the hip/shoulder, making their silhouettes read as one garment.
  connectedLimb("leg"+s,[H.clone().addScaledVector(legDir,-.083),H,mix(H,K,.23),mix(H,K,.52),mix(H,K,.83),K,K.clone().addScaledVector(foreLeg,.038),mix(K,A,.34),mix(K,A,.65),A.clone().addScaledVector(foreLeg,.016)],
    [.080,.107,.106,.096,.080,.077,.075,.082,.069,.053],
    [.086,.108,.108,.099,.081,.078,.078,.077,.062,.050],pants());
  const armDir=E.clone().sub(S).normalize(),fore=W.clone().sub(E).normalize();
  connectedLimb("arm"+s,[S.clone().addScaledVector(across,-s*.069),S.clone().addScaledVector(across,-s*.035),S,mix(S,E,.25),mix(S,E,.65),mix(S,E,.88),E,E.clone().addScaledVector(fore,.031),mix(E,W,.35),mix(E,W,.72),W.clone().addScaledVector(fore,.007)],
    [.052,.066,.075,.073,.062,.056,.056,.057,.059,.047,.039],
    [.048,.064,.074,.071,.061,.056,.057,.057,.056,.044,.038],uniform());
  // A single palm, tapered fingers that merge into it, and an understated thumb.
  const palm=W.clone().addScaledVector(fore,grip?.005:.047);
  const handLength=grip?.062:.081;
  const hand=rod(W.clone().addScaledVector(fore,-.013),W.clone().addScaledVector(fore,handLength+.032),.035,flesh,ball,.041);
  hand.scale.y*=.5;
  capsule(palm.clone().add(V(-s*.024,.006,0)),palm.clone().addScaledVector(fore,.028).add(V(-s*.031,.004,.003)),.015,flesh);
  const f=toe.clone().normalize(),lateral=V(1,0,0);
  if(Math.abs(f.x)>.84)lateral.set(0,0,-1);
  const vertical=f.clone().cross(lateral).normalize(),side=vertical.clone().cross(f);
  const shoeCenter=A.clone().addScaledVector(f,.061).addScaledVector(vertical,-.025);
  oriented(shoeCenter,side,vertical,.068,.052,.132,0x222631);
  oriented(shoeCenter.clone().addScaledVector(vertical,-.033),side,vertical,.069,.012,.137,s<0?0xff672b:0xffaa3e);
  oriented(A.clone().addScaledVector(f,.011),side,vertical,.056,.050,.071,0x222631);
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
export function frame(id, t, angle, measureOnly = false, close = false, portrait=false) {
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
    if(is("gojoIdle")) hip.y=.956+.004*sin(u);
    if(is("gojoWalk")) { hip.set(.19*sin(u),.881+.018*cos(2*u),0); yaw=.29; lean=.045; }
    if(is("gojoJump")) { const lift=sin(PI*t)**2; hip.y=.88+.47*lift; lean=.15*(1-lift); }
    if(is("gojoDomain")) { hip.y=.952+.004*sin(u); yaw=.13; }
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
      across,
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
    center.set(0,is("gojoJump")?1.19:1.02,0);
    extent=is("gojoJump")?2.55:2.03;
  }
  if (!close && !floor && !id.startsWith("gojo")) center.set(0, 1.13 * factor, 0);
  if (!close && floor) center.y = 0.57;
  if (close && !floor) center.y += 0.17;
  let scale = close
    ? max(
        extent / 2 + (floor ? 0.04 : 0.215),
        (floor ? 1.43 : wide.includes(id) ? 1.5 : 1.08) / aspect,
      )
    : floor
      ? max(1.22, 1.68 / aspect)
      : max(id.startsWith("gojo") ? 1.52 : 1.73, 2.075 / aspect) * factor;
  if(portrait&&id.startsWith("gojo")){center.set(hip.x,hip.y+.66,hip.z);scale=max(.42,.49/aspect);}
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
