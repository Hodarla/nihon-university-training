// Each sheet contains six rows of six independently drawn animation frames.
window.Cel = (() => {
  const cache = new Map();
  const scenes = {student:"高專庭院", teacher:"任教操場", unmasked:"夕照天台"};
  async function image(src) {
    const im = new Image();
    im.src = src + "?v=cels1";
    await im.decode();
    return im;
  }
  let background;
  function load(id, era) {
    const key = id + "-" + era;
    if (cache.has(key)) return cache.get(key);
    background ??= image("chapters.webp").catch(e=>{background=null;throw e});
    const item = Promise.all([background,image("cels/"+key+".webp")])
      .then(([bg,sheet])=>({bg,sheet,row:Object.keys(scenes).indexOf(era)}))
      .catch(e=>{if(cache.get(key)===item)cache.delete(key);throw e});
    cache.set(key,item);
    if(cache.size>3) cache.delete(cache.keys().next().value);
    return item;
  }
  function paint(canvas,{bg,sheet,row},t) {
    const c=canvas.getContext("2d"), w=canvas.width,h=canvas.height;
    const sw=Math.min(bg.width,508*w/h),sh=sw*h/w;
    c.drawImage(bg,(bg.width-sw)/2,row*512+(512-sh)/2,sw,sh,0,0,w,h);
    const f=Math.max(0,Math.min(35,Math.round(t*35))), n=sheet.width/6,d=Math.min(w,h);
    c.drawImage(sheet,(f%6)*n+1,Math.floor(f/6)*n+1,n-2,n-2,(w-d)/2,(h-d)*.8,d,d);
  }
  return {load,paint,scenes};
})();
