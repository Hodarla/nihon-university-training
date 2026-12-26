/* Whole-body frame animation, independent of every training record and timer. */
(() => {
  "use strict";
  const by = id => document.getElementById(id);
  const eras = {student:"學生時期・墨鏡",teacher:"成年時期・眼罩",unmasked:"成年時期・無眼罩"};
  const actions = {idle:"待機",run:"自然跑步",squat:"徒手深蹲",blue:"術式順轉「蒼」",red:"術式反轉「赫」",purple:"虛式「茈」",domain:"領域展開「無量空處」"};
  const frameMs = {idle:110,run:60,squat:110,purple:100,domain:115};
  const erasKey = "winter-character-era-v1", autoKey = "winter-companion-auto-v1";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const read = (key, fallback) => {try {return localStorage.getItem(key) ?? fallback;} catch {return fallback;}};
  const write = (key,value) => {try {localStorage.setItem(key,value);} catch {}};
  let era=read(erasKey,"unmasked"); if(!Object.hasOwn(eras,era)) era="unmasked";
  let auto=read(autoKey,"1")!=="0", baseAction="idle", baseLabel="待機", rest=false, restAction="blue",
      reward=null, rewardTimer=0, paused=reduced, lastState=null;
  const atlases = new Map();
  function loadAtlas(e,a) {
    const key=e+"/"+a;
    if(!atlases.has(key)) {
      const img=new Image(); img.decoding="async";
      const ready=new Promise((resolve,reject)=>{img.onload=()=>resolve(img);img.onerror=()=>reject(new Error("無法載入角色動畫"));});
      img.src="./gojo-anime/"+e+"-"+a+".webp?v=1";
      atlases.set(key,ready);
      ready.catch(()=>atlases.delete(key));
    }
    return atlases.get(key);
  }
  const restingFrames=[0,1,2,3,4,4,4,4,4,4,3,2,1,0,0,0];
  class Player {
    constructor(canvas) {
      this.canvas=canvas; this.ctx=canvas.getContext("2d"); this.era=era; this.action="idle";
      this.token=0; this.t=0; this.last=0; this.frame=-1; this.paused=reduced; this.zoom=false;
      this.img=null; this.error=false;
    }
    set(e,a,force=false) {
      if(!force && this.era===e && this.action===a && (this.img||this.loading)) return;
      this.era=e;this.action=a;this.t=0;this.last=0;this.frame=-1;this.img=null;this.error=false;this.loading=true;
      const token=++this.token;
      this.canvas.setAttribute("aria-label",eras[e]+" "+actions[a]);
      this.paint();
      const core=a==="blue"||a==="red"?"domain":a;
      loadAtlas(e,core).then(img=>{
        if(token!==this.token)return;
        this.img=img;this.loading=false;this.paint();
      }).catch(()=>{
        if(token!==this.token)return;
        this.loading=false;this.error=true;this.paint();
      });
    }
    pause(value) {if(this.paused===value)return;this.paused=value;this.last=0;this.paint();}
    update(now) {
      if(!this.img || this.canvas.offsetWidth===0) {this.last=0;return;}
      if(!this.paused && this.last) this.t+=Math.min(80,now-this.last);
      this.last=now;
      const core=this.action==="red"||this.action==="blue"?"domain":this.action;
      const f=Math.floor(this.t/(frameMs[core]||100))%16;
      if(this.frame!==f){this.frame=f;this.paint();}
    }
    paint() {
      const c=this.ctx;if(!c)return;
      c.setTransform(1,0,0,1,0,0);
      c.fillStyle="#adb7d2";c.fillRect(0,0,312,312);
      if(!this.img){
        c.fillStyle="#26354e";c.font="bold 15px sans-serif";c.textAlign="center";
        c.fillText(this.error?"動畫載入失敗，請再試一次":"角色載入中…",156,157);return;
      }
      const magic=this.action==="blue"||this.action==="red";
      const index=Math.max(0,this.frame),f=magic?restingFrames[index]:index;
      const w=this.img.width/4,h=this.img.height/4;
      const sx=(f%4)*w,sy=Math.floor(f/4)*h;
      if(this.zoom) c.drawImage(this.img,sx+w*.19,sy,w*.62,h*.62,0,0,312,312);
      else c.drawImage(this.img,sx,sy,w,h,0,0,312,312);
      if(magic) this.magic(index);
    }
    magic(index) {
      // Original light animation over the full-body drawn gesture, not a 3D rig.
      const amount=Math.max(0,Math.sin(Math.PI*(index-1)/13));
      if(amount<.03)return;
      const c=this.ctx, blue=this.action==="blue";
      let x=195,y=108;if(this.zoom){x=(x-312*.19)/.62;y=y/.62;}
      const r=13+21*amount, tint=blue?"74,165,255":"255,56,92";
      c.save();c.globalCompositeOperation="screen";
      const g=c.createRadialGradient(x,y,1,x,y,r*1.8);
      g.addColorStop(0,"rgba(255,255,255,"+amount+")");
      g.addColorStop(.18,"rgba("+tint+","+.95*amount+")");
      g.addColorStop(.54,"rgba("+tint+","+.44*amount+")");
      g.addColorStop(1,"rgba("+tint+",0)");
      c.fillStyle=g;c.beginPath();c.arc(x,y,r*1.8,0,2*Math.PI);c.fill();
      c.translate(x,y);c.rotate(index*.48);
      for(let k=0;k<3;k++){
        c.strokeStyle="rgba("+tint+","+(amount*.7)+")";c.lineWidth=1.5+k*.3;
        c.beginPath();c.ellipse(0,0,r*(1+k*.32),r*(.45+k*.18),k*.9,.2,Math.PI*1.6);c.stroke();
      }
      c.restore();
    }
  }
  const main=new Player(by("companionCanvas")), preview=new Player(by("characterCanvas")), move=new Player(by("animeMoveCanvas"));
  const mini=by("companionMiniCanvas").getContext("2d");
  let miniVisible=false,previewAction="idle",moveAction="idle";
  function status() {
    if(!auto)return {action:"idle",label:"待機・自動切換已關閉"};
    if(reward)return reward;
    if(rest)return {action:restAction,label:"組間休息・"+actions[restAction]};
    return {action:baseAction,label:baseLabel};
  }
  function refresh(force=false) {
    const s=status();
    main.set(era,s.action,force);main.pause(paused);
    by("companionStatus").textContent=s.label;
    by("miniStatus").textContent=s.label;
    by("companionAuto").textContent="跟隨訓練："+(auto?"開":"關");
    by("companionAuto").setAttribute("aria-pressed",String(auto));
    by("companionPause").textContent=paused?"播放":"暫停";
    by("companionEra").value=era;by("characterEra").value=era;by("demoEra").value=era;
  }
  function setEra(e) {
    if(!Object.hasOwn(eras,e))return;
    const changed=e!==era;
    era=e;write(erasKey,e);refresh(changed);
    if(by("characterDemo").open) {preview.set(era,previewAction,changed);previewSync();}
    if(by("animeMoveDemo").open)move.set(era,moveAction,changed);
    if(changed){document.dispatchEvent(new CustomEvent("companion-era",{detail:e}));}
    // Warm only the selected era after initial visual is available.
    for(const a of ["idle","run","purple","domain","squat"])loadAtlas(era,a).catch(()=>{});
  }
  function previewSync() {
    by("characterCaption").textContent=eras[era]+" · "+actions[previewAction];
    by("characterEra").value=era;
    document.querySelectorAll("[data-character-action]").forEach(b=>{
      const on=previewAction===b.dataset.characterAction;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on));
    });
    by("characterPlay").textContent=preview.paused?"播放":"暫停";
    by("characterZoom").textContent=preview.zoom?"全身視角":"近看五官";
  }
  function open() {
    if(!by("characterDemo").open)by("characterDemo").showModal();
    previewAction=status().action;
    preview.zoom=false;preview.set(era,previewAction,true);preview.pause(paused);
    previewSync();
  }
  function celebrate(action,label) {
    if(!auto)return;
    clearTimeout(rewardTimer);
    reward={action,label};
    refresh(true);
    rewardTimer=setTimeout(()=>{reward=null;refresh(true);},action==="domain"?3800:3300);
  }
  function groupState(day,list) {
    const g=new Map();
    function add(k,el){const a=g.get(k)||[];a.push(el.checked);g.set(k,a);}
    for(const el of list) {
      const key=el.dataset.k||"";
      if(/^rd\d+$/.test(key)&&day.run?.reps) add("跑步第 "+(Math.floor(+key.slice(2)/day.run.reps)+1)+" 組",el);
      else if(/^s\d+-\d+$/.test(key)) add(day.rounds?"重量第 "+(+key.split("-")[1]+1)+" 輪":"補強第 "+(+key.split("-")[1]+1)+" 組",el);
      else if(/^dd\d+$/.test(key))add("專項技術",el);
    }
    return new Set([...g].filter(([,v])=>v.length&&v.every(Boolean)).map(([k])=>k));
  }
  function sync(day,base,list,checkedNow=false) {
    const complete=base.length>0&&base.every(e=>e.checked), groups=groupState(day,list);
    const next=base.find(e=>!e.checked)?.dataset.k||"";
    baseAction=/^rd\d+$/.test(next)?"run":"idle";
    baseLabel=complete?"基礎課表已完成・辛苦了！":day.level==="休息"?"恢復日・待機":baseAction==="run"?"心肺耐力・自然跑步":/^s\d+/.test(next)?"全身補強・陪伴待機":/^dd\d+/.test(next)?"專項技術・陪伴待機":"待機・準備訓練";
    const old=lastState;lastState={date:day.date,complete,groups};
    if(old?.date!==day.date){reward=null;clearTimeout(rewardTimer);refresh();return;}
    if(checkedNow && !old.complete && complete) celebrate("domain","基礎課表完成・無量空處！");
    else if(checkedNow) {
      const newGroup=[...groups].find(g=>!old.groups.has(g));
      if(newGroup)celebrate("purple",newGroup+"完成・虛式「茈」！");
      else refresh();
    }else refresh();
  }
  function setRest(value) {
    if(rest===value)return;
    rest=value;
    if(rest)restAction=Math.random()<.5?"blue":"red";
    refresh(true);
  }
  by("companionEra").onchange=e=>setEra(e.target.value);
  by("characterEra").onchange=e=>setEra(e.target.value);
  by("companionAuto").onclick=()=>{
    auto=!auto;write(autoKey,auto?"1":"0");
    if(!auto){clearTimeout(rewardTimer);reward=null;}
    refresh(true);
  };
  by("companionPause").onclick=()=>{paused=!paused;refresh();};
  by("openCharacter").onclick=open;
  by("companionPreview").onclick=open;
  by("companionMini").onclick=open;
  by("characterPlay").onclick=()=>{preview.pause(!preview.paused);previewSync();};
  by("characterZoom").onclick=()=>{preview.zoom=!preview.zoom;preview.paint();previewSync();};
  document.querySelectorAll("[data-character-action]").forEach(b=>b.onclick=()=>{
    const a=b.dataset.characterAction;if(!(a in actions))return;
    previewAction=a;preview.set(era,a,true);preview.pause(false);previewSync();
  });
  function showMove(id,info,legacy) {
    by("animeMoveName").textContent=info[0];by("animeMoveCue").textContent=info[1];by("animeMoveSafe").textContent=info[2];
    moveAction=["jog","tempo","returnRun"].includes(id)?"run":"idle";
    by("animeMoveLabel").textContent=moveAction==="run"?"動漫輕跑參考（非配速或折返技術示範）":"五條悟陪伴・請依文字提示與教練示範";
    by("animeMoveDemo").showModal();
    move.set(era,moveAction,true);move.pause(reduced);
    by("animeMovePlay").textContent=move.paused?"播放":"暫停";
    by("animeMovePlay").onclick=()=>{move.pause(!move.paused);by("animeMovePlay").textContent=move.paused?"播放":"暫停";};
    by("animeMoveLegacy").onclick=()=>{by("animeMoveDemo").close();legacy();};
  }
  const dock=(visible)=>{
    miniVisible=visible;by("companionFooter").hidden=!visible;
    document.body.classList.toggle("companion-docked",visible);
  };
  if("IntersectionObserver" in window) {
    new IntersectionObserver(([entry])=>dock(!entry.isIntersecting),{threshold:0.06}).observe(by("trainingCompanion"));
  }
  document.addEventListener("visibilitychange",()=>{main.last=preview.last=move.last=0;});
  const frame=now=>{
    if(!document.hidden){
      main.update(now);
      if(by("characterDemo").open)preview.update(now);
      if(by("animeMoveDemo").open)move.update(now);
      if(miniVisible&&mini){mini.clearRect(0,0,312,312);mini.drawImage(main.canvas,0,0);}
    }
    requestAnimationFrame(frame);
  };
  window.TrainingCompanion={setEra,sync,setRest,showMove};
  refresh(true);setEra(era);requestAnimationFrame(frame);
})();
