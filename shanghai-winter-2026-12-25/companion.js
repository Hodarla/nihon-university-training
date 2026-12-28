/* Whole-body frame animation, independent of every training record and timer. */
(() => {
  "use strict";
  const by = id => document.getElementById(id);
  const eras = {student:"學生時期・墨鏡",teacher:"成年時期・眼罩",unmasked:"成年時期・無眼罩"};
  const actions = {idle:"待機",run:"自然跑步",squat:"徒手深蹲",blue:"術式順轉「蒼」",red:"術式反轉「赫」",purple:"虛式「茈」",domain:"領域展開「無量空處」"};
  const frameMs = {idle:110,run:60,squat:110,purple:100,domain:115};
  const erasKey = "winter-character-era-v1", autoKey = "winter-companion-auto-v1", encourageKey="winter-encouragement-v1";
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
  const main=new Player(by("companionCanvas")), preview=new Player(by("characterCanvas"));
  const encouragementPlayer=new Player(by("encourageCanvas"));
  const mini=by("companionMiniCanvas").getContext("2d");
  let miniVisible=false,previewAction="idle";
  let encouragementEnabled=read(encourageKey,"1")!=="0", encouragementTimer=0, activeEncouragement=null, encouragementDate=null;
  const seenMilestones=new Map();
  // Original training encouragement, not dialogue from the series.
  const encouragementLines={
    student:{
      run:["漂亮啊，沛萱！先把呼吸穩下來，下一組等恢復好再決定。","不錯嘛！跑得有節奏才是真的厲害。先休息，別急著衝。"],
      drills:["這個節奏有進步的空間，也有值得肯定的地方。下一次把每一步做得更穩！","幹得漂亮！把剛才的動作感覺記住，技術比急著加速更重要。"],
      strength:["一輪搞定！先休息一下，下一輪一樣講究動作品質。","很可以啊，沛萱！穩穩做完，比硬撐多幾次更帥。"],
      day:["今天收工！每一點努力都算數。好好恢復，明天再變強。","辛苦啦，沛萱！今天的課表完成了。記下感受，安心休息吧。"]
    },
    teacher:{
      run:["做得好，沛萱。先恢復呼吸與體力，再依教練的判斷決定下一步。","一組完成。能穩定控制節奏，才是長期進步的基礎。好好休息。"],
      drills:["技術課完成。回想剛才最穩定的一個動作，下次把它保留下來。","做得很好。真正的進步是讓正確的動作變得自然，不急著追速度。"],
      strength:["一輪完成。把每一次控制都當成累積，給身體足夠的恢復。","很好，沛萱。穩定完成比力竭更重要；下一輪依今天的狀態調整。"],
      day:["辛苦了，沛萱。今天的努力已經累積下來，收操、補充水分，然後好好休息。","課表完成。今天不是終點，而是下一次進步的起點。也別忘了照顧自己。"]
    },
    unmasked:{
      run:["沛萱，做得漂亮。掌控自己的節奏，才有下一次突破的底氣。先充分恢復。","這一組完成了。別急著證明自己；把力量留給下一個高品質動作。"],
      drills:["每一次穩定的起跳與落地，都是進步。把這份專注留到下一次。","做得好，沛萱。讓技術成為你的武器，速度自然會跟上。"],
      strength:["又前進了一步。力量不只是數字，更是控制與穩定。先休息，再出發。","這一輪完成了。真正的強大，是知道何時發力，也知道何時收手。"],
      day:["沛萱，今天辛苦了。一步一步累積的力量，終有一天會在賽場上展現。現在，安心恢復。","今日訓練完成。你不需要每一天都突破紀錄，只需要把每一天的努力變成自己的力量。"]
    }
  };
  function syncEncouragementSetting(){
    by("encourageToggle").textContent="勉勵訊息："+(encouragementEnabled?"開":"關");
    by("encourageToggle").setAttribute("aria-pressed",String(encouragementEnabled));
  }
  function closeEncouragement(){
    clearTimeout(encouragementTimer);
    activeEncouragement=null;by("encouragePopup").hidden=true;
  }
  function scheduleEncouragementClose(){
    clearTimeout(encouragementTimer);
    if(activeEncouragement)encouragementTimer=setTimeout(closeEncouragement,10000);
  }
  function renderEncouragement(){
    if(!activeEncouragement)return;
    const m=activeEncouragement,choices=encouragementLines[era][m.kind];
    let hash=0;for(const ch of m.seed)hash=(hash*31+ch.charCodeAt(0))>>>0;
    const action=m.kind==="day"?"domain":m.kind==="drills"?"blue":"purple";
    by("encouragePopup").dataset.kind=m.kind;
    by("encourageEra").textContent="五條悟 · "+eras[era];
    by("encourageTitle").textContent=m.title;
    by("encourageMessage").textContent=choices[hash%choices.length];
    by("encourageSpell").textContent=actions[action];
    encouragementPlayer.set(era,action,true);encouragementPlayer.pause(paused||reduced);
  }
  function showEncouragement(m){
    activeEncouragement=m;by("encouragePopup").hidden=false;
    renderEncouragement();scheduleEncouragementClose();
  }
  // Derive milestones only from the required checkboxes, without modifying
  // records. Initial loads, date changes and imported records are silent.
  function completedMilestones(day,base,list){
    const groups=new Map();
    const add=(id,kind,title,el)=>{
      if(!groups.has(id))groups.set(id,{id,kind,title,seed:day.date+id,checks:[]});
      groups.get(id).checks.push(el.checked);
    };
    // A completed optional run set is a valid milestone, but it never
    // becomes a requirement for completing the day's base programme.
    const extras=list.filter(el=>!base.includes(el)&&/^rd\d+$/.test(el.dataset.k||""));
    for(const el of [...base,...extras]){
      const k=el.dataset.k||"";
      if(/^rd\d+$/.test(k)&&day.run?.reps){
        const n=Math.floor(+k.slice(2)/day.run.reps)+1;
        add("run-"+n,"run",day.run.dist+" m · 第 "+n+" 組完成",el);
      }else if(/^dd\d+$/.test(k)){
        add("drills","drills","跑跳技術區段完成",el);
      }else if(/^s\d+-\d+$/.test(k)){
        const n=+k.split("-")[1]+1;
        const label=day.rounds?"重量訓練": "全身補強";
        const unit=day.rounds||day.strNote?.includes("輪")?"輪":"組";
        add("strength-"+n,"strength",label+" · 第 "+n+" "+unit+"完成",el);
      }
    }
    const complete=[...groups.values()].filter(m=>m.checks.length&&m.checks.every(Boolean));
    if(base.length&&base.every(el=>el.checked))complete.push({id:"day",kind:"day",title:"今日基礎課表完成！",seed:day.date+"day"});
    return complete;
  }
  function syncEncouragement(day,base,list,checkedNow){
    if(encouragementDate!==day.date){closeEncouragement();encouragementDate=day.date;}
    const completed=completedMilestones(day,base,list);
    let seen=seenMilestones.get(day.date);
    if(!seen){seen=new Set(completed.map(m=>m.id));seenMilestones.set(day.date,seen);return;}
    const fresh=completed.filter(m=>!seen.has(m.id));
    completed.forEach(m=>seen.add(m.id));
    if(checkedNow&&encouragementEnabled&&fresh.length){
      // The full session wins over the final set, so one check never spams.
      showEncouragement(fresh.find(m=>m.kind==="day")||fresh[fresh.length-1]);
    }
  }
  function status() {
    if(!auto)return {action:"idle",label:"待機・自動切換已關閉"};
    if(reward)return reward;
    if(rest)return {action:restAction,label:"組間休息・"+actions[restAction]};
    return {action:baseAction,label:baseLabel};
  }
  function refresh(force=false) {
    const s=status();
    main.set(era,s.action,force);main.pause(paused);
    window.TrainingGuide?.special(auto && Boolean(reward||rest));
    window.TrainingGuide?.pauseMain(paused);
    by("companionStatus").textContent=s.label;
    by("miniStatus").textContent=s.label;
    by("companionAuto").textContent="術式獎勵："+(auto?"開":"關");
    by("companionAuto").setAttribute("aria-pressed",String(auto));
    by("companionPause").textContent=paused?"播放":"暫停";
    by("companionEra").value=era;by("characterEra").value=era;by("demoEra").value=era;
  }
  function setEra(e) {
    if(!Object.hasOwn(eras,e))return;
    const changed=e!==era;
    era=e;write(erasKey,e);refresh(changed);
    if(by("characterDemo").open) {preview.set(era,previewAction,changed);previewSync();}
    window.TrainingGuide?.setEra(era);
    if(activeEncouragement)renderEncouragement();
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
    syncEncouragement(day,base,list,checkedNow);
    const complete=base.length>0&&base.every(e=>e.checked), groups=groupState(day,list);
    const next=base.find(e=>!e.checked)?.dataset.k||"";
    baseAction=/^rd\d+$/.test(next)?"run":"idle";
    baseLabel=complete?"基礎課表已完成・辛苦了！":day.level==="休息"?"恢復日・待機":baseAction==="run"?"心肺耐力・跑姿指導":/^s\d+/.test(next)?"全身補強・動作指導":/^dd\d+/.test(next)?"專項技術・動作指導":"準備訓練・查看動作";
    window.TrainingGuide?.syncNext(day,base);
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
  by("companionPause").onclick=()=>{paused=!paused;refresh();encouragementPlayer.pause(paused||reduced);};
  by("encourageToggle").onclick=()=>{
    encouragementEnabled=!encouragementEnabled;write(encourageKey,encouragementEnabled?"1":"0");
    syncEncouragementSetting();if(!encouragementEnabled)closeEncouragement();
  };
  by("encouragePreview").onclick=()=>showEncouragement({kind:"run",title:"勉勵訊息預覽",seed:"preview"});
  by("encourageClose").onclick=closeEncouragement;
  by("encouragePopup").onpointerenter=()=>clearTimeout(encouragementTimer);
  by("encouragePopup").onpointerleave=scheduleEncouragementClose;
  by("encouragePopup").onfocusin=()=>clearTimeout(encouragementTimer);
  by("encouragePopup").onfocusout=scheduleEncouragementClose;
  by("openCharacter").onclick=open;
  by("companionPreview").onclick=()=>{window.TrainingGuide?.openNext();};
  by("companionMini").onclick=()=>{window.TrainingGuide?.openNext();};
  by("characterPlay").onclick=()=>{preview.pause(!preview.paused);previewSync();};
  by("characterZoom").onclick=()=>{preview.zoom=!preview.zoom;preview.paint();previewSync();};
  document.querySelectorAll("[data-character-action]").forEach(b=>b.onclick=()=>{
    const a=b.dataset.characterAction;if(!(a in actions))return;
    previewAction=a;preview.set(era,a,true);preview.pause(false);previewSync();
  });
  function showMove(id,info,legacy) {
    window.TrainingGuide.show(id,info,legacy);
  }
  const dock=(visible)=>{
    miniVisible=visible;by("companionFooter").hidden=!visible;
    document.body.classList.toggle("companion-docked",visible);
  };
  if("IntersectionObserver" in window) {
    new IntersectionObserver(([entry])=>dock(!entry.isIntersecting),{threshold:0.06}).observe(by("trainingCompanion"));
  }
  document.addEventListener("visibilitychange",()=>{main.last=preview.last=encouragementPlayer.last=0;});
  const frame=now=>{
    if(!document.hidden){
      main.update(now);
      if(activeEncouragement)encouragementPlayer.update(now);
      if(by("characterDemo").open)preview.update(now);
      if(miniVisible&&mini){
        const src=(auto&&(rest||reward))?main.canvas:window.TrainingGuide?.miniSource();
        by("companionMiniCanvas").hidden=!src;
        if(src){mini.clearRect(0,0,312,312);mini.drawImage(src,0,0);}
        if(!(auto&&(rest||reward)))by("miniStatus").textContent=window.TrainingGuide?.miniLabel()||"訓練動作指導";
      }
    }
    requestAnimationFrame(frame);
  };
  window.TrainingCompanion={setEra,sync,setRest,showMove};
  syncEncouragementSetting();refresh(true);setEra(era);requestAnimationFrame(frame);
})();
