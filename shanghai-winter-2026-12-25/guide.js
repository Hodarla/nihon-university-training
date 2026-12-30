/* The coach demonstrates the selected exercise, separately from character celebration. */
(() => {
  "use strict";
  const $g=id=>document.getElementById(id);
  const data=window.GOJO_GUIDES||{};
  const eraNames={student:"學生時期・墨鏡",teacher:"成年時期・眼罩",unmasked:"成年時期・無眼罩"};
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  let era="unmasked";try{era=localStorage.getItem("winter-character-era-v1")||era;}catch{}
  if(!(era in eraNames))era="unmasked";
  let nextIds=[],chosen=null,specialFx=false,currentId=null,currentInfo=null,legacyCallback=null,selectedStep=0,lastDay=null;
  const imageCache=new Map();
  const getImage=url=>{
    if(!imageCache.has(url)){
      const image=new Image();image.decoding="async";
      const p=new Promise((resolve,reject)=>{image.onload=()=>resolve(image);image.onerror=()=>reject(Error("動畫讀取失敗"));});
      image.src="./"+url+"?v=coach1";imageCache.set(url,p);p.catch(()=>imageCache.delete(url));
    }
    return imageCache.get(url);
  };
  function resolve(id){
    const entry=data[id];if(!entry)return null;
    const actual=entry.variants?.[era]?era:null;
    return actual?{id,actual,entry,url:entry.variants[actual]}:null;
  }
  function variantText(r){
    if(!r){const available=Object.keys(data[currentId]?.variants||{}).map(k=>eraNames[k]).filter(Boolean);return available.length?"所選時期尚未完成逐格版；可切換："+available.join("、"):"逐格動漫尚未完成・技術步驟可先查看";}
    return eraNames[r.actual]+(era!==r.actual?"（所選時期尚未補齊）":"")+(r.entry.note?"｜"+r.entry.note:"");
  }
  class GuidePlayer {
    constructor(canvas,update){this.canvas=canvas;this.ctx=canvas.getContext("2d");this.updateUI=update;this.img=null;this.src=null;this.frame=0;this.t=0;this.last=0;this.token=0;this.paused=reduced;this.slow=false;this.ready=false;this.failed=false;}
    set(source,force=false) {
      if(!force&&this.src?.url===source?.url&&this.src?.id===source?.id)return;
      this.src=source;this.img=null;this.ready=false;this.failed=false;this.frame=0;this.t=0;this.last=0;this.token++;
      this.canvas.setAttribute("aria-label",source?eraNames[source.actual]+" "+(moves[source.id]?.[0]||"動作示範"):"本動作動漫尚未完成");
      this.paint();this.updateUI?.();
      if(!source)return;
      const tok=this.token;
      getImage(source.url).then(img=>{if(tok!==this.token)return;this.img=img;this.ready=true;this.paint();this.updateUI?.();}).catch(()=>{if(tok!==this.token)return;this.failed=true;this.paint();this.updateUI?.();});
    }
    paint(){
      if(!this.ctx)return;
      const c=this.ctx;c.fillStyle="#adb7d2";c.fillRect(0,0,312,312);
      if(!this.img){
        c.fillStyle="#34435d";c.textAlign="center";c.font="bold 15px sans-serif";
        c.fillText(this.failed?"動畫載入失敗":this.src?"讀取示範中…":"示範製作中",156,156);
        return;
      }
      const w=this.img.width/4,h=this.img.height/4,f=this.frame;
      c.drawImage(this.img,(f%4)*w,Math.floor(f/4)*h,w,h,0,0,312,312);
    }
    tick(now){
      if(!this.ready||this.canvas.hidden||!this.canvas.offsetWidth||this.paused){this.last=0;return;}
      if(this.last)this.t+=Math.min(100,now-this.last)*(this.slow?.5:1);
      this.last=now;
      const ms=this.src.entry.ms||130;
      const f=Math.floor(this.t/ms)%16;
      if(f!==this.frame){this.frame=f;this.paint();this.updateUI?.();}
    }
    pause(p){this.paused=p;this.last=0;this.updateUI?.();}
    seek(frame){this.frame=Math.min(15,Math.max(0,Math.round(Number(frame)||0)));this.t=this.frame*(this.src?.entry.ms||130);this.last=0;this.paint();this.updateUI?.();}
    replay(){this.seek(0);this.pause(false);}
  }
  const main=new GuidePlayer($g("coachCanvas"));
  const demo=new GuidePlayer($g("animeMoveCanvas"),()=>syncPlayer());
  function stepsFor(id){
    const entry=data[id];if(entry?.steps?.length)return entry.steps;
    const labels=lessons[id]?.[2]?.split("|")||[];
    const tips=checkpoints[id]?.split("|")||[];
    return labels.map((mark,i)=>({title:mark.split(" ").slice(1).join(" "),cue:tips[i]||moves[id]?.[1]||""}));
  }
  function setPhase(index,seekFlag=false){
    const steps=stepsFor(currentId);
    if(!steps.length)return;
    selectedStep=Math.max(0,Math.min(steps.length-1,index));
    const step=steps[selectedStep];
    $g("guidePhaseCue").textContent=step.cue;
    for(const [i,b] of Array.from($g("guidePhases").children).entries())b.setAttribute("aria-pressed",String(i===selectedStep));
    if(seekFlag&&demo.ready&&Number.isInteger(step.frame)){
      demo.pause(true);demo.seek(step.frame);
    }
  }
  function buildPhases(){
    $g("guidePhases").replaceChildren();
    const steps=stepsFor(currentId);
    if(!steps.length){$g("guidePhaseCue").textContent=currentInfo?.[1]||"";return;}
    for(const [i,s] of steps.entries()){
      const b=document.createElement("button");b.type="button";b.textContent=s.title;
      b.onclick=()=>setPhase(i,true);
      if(Number.isInteger(s.frame))b.title="停格查看此階段";
      $g("guidePhases").append(b);
    }
    setPhase(0,false);
  }
  function syncPlayer(){
    if(!currentId)return;
    $g("guideTimeline").hidden=!demo.src;
    $g("guideSeek").value=demo.frame;
    $g("guideFrameText").textContent=(demo.frame+1)+" / 16";
    $g("animeMovePlay").textContent=demo.paused?"播放":"暫停";
    $g("guideSlow").setAttribute("aria-pressed",String(demo.slow));
    for(const id of ["guideBack","guideForward","guideSeek","guideReplay","guideSlow","animeMovePlay"])$g(id).disabled=!demo.ready;
    if(demo.failed){$g("guideEmpty").hidden=false;$g("animeMoveCanvas").hidden=true;$g("guideEmpty").querySelector("strong").textContent="此示範暫時載入失敗";return;}
    if(demo.src){
      const steps=stepsFor(currentId);
      if(steps.length&&steps.every(s=>Number.isInteger(s.frame))){
        let index=0;
        for(let i=0;i<steps.length;i++)if(steps[i].frame<=demo.frame)index=i;
        if(index!==selectedStep)setPhase(index,false);
      }
    }
  }
  function updateDialog(reset=false){
    const source=resolve(currentId);
    $g("guideEra").value=era;$g("animeMoveLabel").textContent=variantText(source);
    $g("guideEmpty").querySelector("strong").textContent=Object.keys(data[currentId]?.variants||{}).length?"此時期的逐格動漫尚未完成，請切換上方角色":"此動作的逐格動漫正在製作";
    $g("guideEmpty").hidden=Boolean(source);
    $g("animeMoveCanvas").hidden=!source;
    demo.set(source,reset);
    if(reset){demo.slow=false;demo.pause(reduced);}
    syncPlayer();
  }
  function show(id,info,legacy){
    currentId=id;currentInfo=info;legacyCallback=legacy;
    $g("animeMoveName").textContent=info[0];
    $g("animeMoveCue").textContent=info[1];$g("animeMoveSafe").textContent=info[2];
    $g("animeMoveDemo").showModal();$g("animeMoveDemo").scrollTop=0;
    buildPhases();updateDialog(true);
    $g("animeMoveLegacy").hidden=!legacyCallback;
  }
  $g("guideEra").onchange=e=>{
    const next=e.target.value;
    window.TrainingCompanion.setEra(next);
  };
  $g("guideBack").onclick=()=>{demo.pause(true);demo.seek(Math.max(0,demo.frame-1));};
  $g("guideForward").onclick=()=>{demo.pause(true);demo.seek(Math.min(15,demo.frame+1));};
  $g("guideSeek").oninput=e=>{demo.pause(true);demo.seek(e.target.value);};
  $g("animeMovePlay").onclick=()=>demo.pause(!demo.paused);
  $g("guideSlow").onclick=()=>{demo.slow=!demo.slow;demo.last=0;syncPlayer();};
  $g("guideReplay").onclick=()=>demo.replay();
  $g("animeMoveLegacy").onclick=()=>{$g("animeMoveDemo").close();legacyCallback?.();};
  $g("animeMoveDemo").onclose=()=>{demo.pause(true);demo.last=0;};
  function candidates(day,base){
    const el=base.find(e=>!e.checked);const k=el?.dataset.k||"";
    if(/^rd\d+$/.test(k)&&day.run)return day.run.cues || [day.run.dist===100?"returnRun":day.run.shoe==="釘鞋"?"sprint":"tempo"];
    if(/^dd\d+$/.test(k)&&day.drills)return [drills[day.drills[+k.slice(2)]?.[0]]].filter(Boolean);
    if(/^s\d+-\d+$/.test(k)&&day.strength){
      const i=+k.slice(1).split("-")[0];const ids=strengthMoves(day.strength[i]?.[0]||"");
      if((day.capacityDay||day.strengthProfile)&&ids[0]==="rdl")ids.push("slowRdl");
      return ids.filter(id=>moves[id]);
    }
    return [];
  }
  let previewKey="",previewPaused=reduced,previewReady=false;
  function drawPreview(now){
    if(!chosen||!main.src||specialFx||document.querySelector("dialog[open]")){main.last=0;return;}
    if(!main.ready){if(main.failed)$g("coachVisualText").textContent="動畫讀取失敗，請開啟分解教學";return;}
    if(!previewReady){previewReady=true;applyVisual();}
    if(main.paused!==previewPaused)main.pause(previewPaused);
    main.tick(now);
  }
  function setMain(){
    $g("coachTitle").textContent=chosen?moves[chosen][0]:(lastDay?.level==="休息"?"今日恢復":"當日基礎課表已完成");
    $g("coachCue").textContent=chosen?moves[chosen][1]:"需要複習時，可從示範清單選擇動作。";
    $g("coachVariant").textContent=chosen?eraNames[era]+(resolve(chosen)?" · 逐格動漫動作示範":" · 此時期逐格版尚未完成"):"";
    $g("coachOpen").disabled=!chosen;
    $g("coachChoices").replaceChildren();
    if(nextIds.length>1) for(const id of nextIds){
      const b=document.createElement("button");b.type="button";b.textContent=moves[id][0];b.setAttribute("aria-pressed",String(id===chosen));
      b.onclick=()=>{chosen=id;setMain();};$g("coachChoices").append(b);
    }
    if(previewKey!==chosen+":"+era){
      previewKey=chosen+":"+era;previewReady=false;
      main.set(chosen?resolve(chosen):null,true);
      main.pause(previewPaused);
    }
    applyVisual();
  }
  function applyVisual(){
    const has=Boolean(chosen&&previewReady);
    $g("companionCanvas").hidden=!specialFx;
    $g("coachCanvas").hidden=specialFx||!has;
    $g("coachVisualText").hidden=specialFx||has;
    $g("coachVisualText").textContent=chosen?(resolve(chosen)?"讀取逐格示範中…":"請開啟教學並切換已完成的角色"):"選擇動作\n開始複習";
  }
  function syncNext(day,base){
    lastDay=day;
    const ids=candidates(day,base);const same=ids.join("|")===nextIds.join("|");
    nextIds=ids;if(!same||!ids.includes(chosen))chosen=ids[0]||null;
    setMain();
    for(const b of document.querySelectorAll("[data-move]")){
      const ready=!!lessons[b.dataset.move];
      b.dataset.guideReady=String(ready);
      b.title=ready?"查看逐格動漫與動作分解":"查看教學重點";
    }
  }
  function openNext(){
    if(chosen)window.showMove?window.showMove(chosen):showMove(chosen);
    else openList();
  }
  function setEra(e){if(!(e in eraNames))return;era=e;setMain();if($g("animeMoveDemo").open)updateDialog(true);if($g("guideList").open)renderList();}
  function allMovements(){
    const result=[];const seen=new Set();
    for(const day of days){
      if(day.level==="休息")continue;
      const m=[...morning(day.am),...((["一","五"].includes(day.day))?["jog","swing","pogo","skip","bound","straight","knees","switchRun","accel"]:["jog","swing","hip","ankle","skip"])];
      if(day.run?.cues)m.push(...day.run.cues);
      else if(day.run)m.push(day.run.dist===100?"returnRun":day.run.shoe==="釘鞋"?"sprint":"tempo");
      if(day.drills)m.push(...day.drills.map(d=>drills[d[0]]));
      if(day.strength)day.strength.forEach((s,i)=>{const ids=strengthMoves(s[0]);m.push(...ids);if((day.capacityDay||day.strengthProfile)&&ids[0]==="rdl")m.push("slowRdl");if(day.day==="三"&&!day.priorDrills&&(i===3||i===5))m.push(i===3?"sideToss":"suitcase");});
      const newly=[...new Set(m.filter(id=>id&&moves[id]&&!seen.has(id)))];
      newly.forEach(id=>seen.add(id));if(newly.length)result.push({day,ids:newly});
    }
    return result;
  }
  function renderList(){
    const groups=allMovements(),ids=groups.flatMap(g=>g.ids);
    const count=ids.filter(id=>Object.keys(data[id]?.variants||{}).length>0).length;
    $g("guideCoverage").textContent="逐格動漫 "+count+"／"+ids.length+" 項｜"+eraNames[era]+" "+ids.filter(id=>resolve(id)).length+" 項";
    $g("guideListBody").replaceChildren();
    const extra=Object.keys(moves).filter(id=>!ids.includes(id)&&lessons[id]&&checkpoints[id]);
    if(extra.length)groups.push({day:null,ids:extra});
    for(const group of groups){
      const h=document.createElement("h3");h.textContent=group.day?group.day.date+"｜首次出現":"延伸動作 · 不計入課表";$g("guideListBody").append(h);
      for(const id of group.ids){
        const row=document.createElement("div");row.className="guide-list-item";
        const r=resolve(id);
        if(lessons[id])row.classList.add("ready");
        const b=document.createElement("button");b.type="button";b.dataset.exercise=id;b.textContent=moves[id][0];b.onclick=()=>{$g("guideList").close();showMove(id);};
        const label=document.createElement("span");label.textContent=r?"逐格動漫已完成":Object.keys(data[id]?.variants||{}).length?"可切換其他時期":"逐格動漫待完成";
        row.append(b,label);$g("guideListBody").append(row);
      }
    }
  }
  function openList(){renderList();$g("guideList").showModal();$g("guideList").scrollTop=0;}
  $g("coachOpen").onclick=openNext;$g("guideListOpen").onclick=openList;
  const animate=now=>{if(!document.hidden){drawPreview(now);if($g("animeMoveDemo").open)demo.tick(now);}requestAnimationFrame(animate);};
  window.TrainingGuide={show,syncNext,setEra,openNext,special:value=>{specialFx=Boolean(value);applyVisual();},pauseMain:value=>{previewPaused=value},miniSource:()=>previewReady?main.canvas:null,miniLabel:()=>chosen?"指導： "+moves[chosen][0]:"動作指導清單"};
  requestAnimationFrame(animate);
})();
