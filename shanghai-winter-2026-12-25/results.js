var liveDownload = "results.csv";
let publishedRuns = {
  "2026-12-24": {
    "distance": 200,
    "groups": {
      "1": [
        40.44,
        37.94,
        37.02,
        36.99,
        36.69,
        37.34
      ],
      "2": [
        36.66,
        36.55,
        36.89,
        36.49,
        35.39,
        null
      ]
    }
  },
  "2026-12-25": {
    "distance": 100,
    "groups": {
      "1": [
        19.0,
        18.0,
        18.0,
        17.0,
        16.0,
        16.0,
        16.0,
        17.0,
        16.0,
        16.0,
        16.0,
        16.0
      ]
    }
  },
  "2026-12-28": {
    "distance": 200,
    "groups": {
      "1": [
        35.4,
        35.2,
        34.79,
        35.69,
        36.52,
        36.32
      ],
      "2": [
        35.64,
        36.0,
        36.39,
        36.07,
        37.8,
        35.84
      ]
    }
  }
};

// Published snapshots are read-only. Never seed browser drafts or cloud uploads.
function publicSplits(date) {
  return Object.entries(publishedRuns[date].groups).flatMap(([set,times]) =>
    times.map((time,i)=>({set:Number(set),rep:i+1,time})));
}
function publishedPanel(selected) {
  const average = values => {
    const valid = values.filter(Number.isFinite);
    if(!valid.length)return "—";
    return (valid.reduce((sum,n)=>sum+n,0)/valid.length).toFixed(2);
  };
  const previous = {};
  const rows = Object.entries(publishedRuns).map(([date,day])=>{
    const allTimes=Object.values(day.groups).flat();
    const count=allTimes.filter(Number.isFinite).length;
    if(!count)return "";
    const prior=previous[day.distance];
    previous[day.distance]={date,groups:day.groups};
    const pairs=prior?Object.entries(day.groups).flatMap(([set,ts])=>ts.map((n,i)=>[n,prior.groups[set]?.[i]])).filter(pair=>pair.every(Number.isFinite)):[];
    const diff=pairs.length ? pairs.reduce((sum,[n,old])=>sum+old-n,0)/pairs.length : 0;
    const comparison=pairs.length ? `<p>與 ${prior.date.slice(5).replace("-","/")} 同距離前後對應的 ${pairs.length} 趟相比，平均${Math.abs(diff)<0.005?"持平":(diff>0?"快 ":"慢 ")+Math.abs(diff).toFixed(2)+" 秒"}。請一併考量休息時間和課表目的。</p>` : "";
    const groups=Object.entries(day.groups).map(([group,times])=>
      `<p>第 ${group} 組 · 平均 ${average(times)} 秒</p>
       <div class="splits" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">${times.map((t,i)=>
         `<div>第 ${i+1} 趟<b>${t===null?"未記錄":t.toFixed(2)+" 秒"}</b></div>`).join("")}</div>`).join("");
    return `<details ${selected===date?"open":""} style="margin:12px 0"><summary style="cursor:pointer;padding:8px 0"><strong>${date.slice(5).replace("-","/")} · ${day.distance}m</strong>　${allTimes.filter(Number.isFinite).length} 趟 · 均 ${average(allTimes)} 秒</summary>${comparison}${groups}</details>`;
  }).join("");
  return `<div class="published-results" data-selected="${selected}"><h3>公開成績</h3><small>點日期查看逐趟秒數。未記錄的趟次不計入平均。</small>${rows}<a href="${liveDownload}" download="results.csv">下載全部逐趟成績 CSV</a></div>`;
}

let refreshing=false, retryTimer, pendingPublish=false;
const latestCsv="https://raw.githubusercontent.com/Hodarla/nihon-university-training/main/shanghai-winter-2026-12-25/results.csv";
function parseResults(csv,sparse=false){
  const lines=csv.trim().split(/\r?\n/);
  if(lines.shift()!=="日期,距離（公尺）,組,趟,秒數")throw Error();
  const result={};
  for(const line of lines){
    const [date,m,g,i,t,...rest]=line.split(",");
    const run=days.find(d=>d.date===date)?.run;
    if(!run||rest.length||+m!==run.dist||!Number.isInteger(+g)||+g<1||+g>run.sets||!Number.isInteger(+i)||+i<1||+i>run.reps||!(t===""||/^\d{1,3}\.\d{2}$/.test(t)&&+t>0))throw Error();
    const day=result[date]??={distance:+m,groups:{}};
    const group=day.groups[+g]??=[];
    if(sparse){
      if(t===""||group[+i-1]!=null)throw Error();
      while(group.length<run.reps)group.push(null);
      group[+i-1]=+t;continue;
    }
    if(group.length!==+i-1)throw Error();
    group.push(t===""?null:+t);
  }
  if(!sparse)if(!result["2026-12-24"]||!result["2026-12-25"]||!result["2026-12-28"])throw Error();
  return Object.fromEntries(Object.entries(result).sort(([a],[b])=>a.localeCompare(b)));
}
let phoneCache;
function combineSplits(base,phone){
  let conflict=false;
  for(const [date,data] of Object.entries(phone)){
    const day=base[date]??={distance:data.distance,groups:{}};
    for(const [set,splits] of Object.entries(data.groups)){
      const group=day.groups[set]??=[];
      splits.forEach((t,i)=>{
        if(group[i]!=null&&t!=null&&group[i]!==t)conflict=true;
        group[i]??=t;
      });
    }
  }
  const next=Object.fromEntries(Object.entries(base).sort(([a],[b])=>a.localeCompare(b)));
  const lines=["日期,距離（公尺）,組,趟,秒數"];
  for(const [date,data] of Object.entries(next))
    for(const [set,splits] of Object.entries(data.groups))
      splits.forEach((t,i)=>lines.push([date,data.distance,set,i+1,t==null?"":t.toFixed(2)].join(",")));
  return {next,conflict,csv:lines.join("\n")+"\n"};
}
async function refreshResults(){
  if(refreshing||document.hidden)return;
  refreshing=true;
  try{
    let csv,next,source;
    for(const [url,label] of [[latestCsv,"GitHub"],["https://hodarla.github.io/nihon-university-training/shanghai-winter-2026-12-25/results.csv","Pages 備份"]]){
      try{
        const res=await fetch(url+"?t="+Math.floor(Date.now()/15000),{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(9000)});
        if(!res.ok)continue;
        csv=await res.text();next=parseResults(csv);source=label;break;
      }catch{}
    }
    if(!next)throw Error();
    let fresh=false;
    for(const url of [latestCsv.replace("/results.csv","/timer-results.csv"),"timer-results.csv"]){
      try{
        const r=await fetch(url+"?t="+Math.floor(Date.now()/15000),{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(7000)});
        if(!r.ok)continue;
        phoneCache=parseResults(await r.text(),true);fresh=true;break;
      }catch{}
    }
    const merged=combineSplits(next,phoneCache||{});
    next=merged.next;csv=merged.csv;
    if(!fresh)source+=" · 手機成績未更新";
    if(merged.conflict)source+=" · 同趟不同秒數，保留原課表紀錄";
    if(liveDownload==="results.csv"||JSON.stringify(next)!==JSON.stringify(publishedRuns)){
      publishedRuns=next;
      if(liveDownload.startsWith("blob:"))URL.revokeObjectURL(liveDownload);
      liveDownload=URL.createObjectURL(new Blob(["\uFEFF",csv],{type:"text/csv;charset=utf-8"}));
      for(const panel of document.querySelectorAll(".published-results")){
        const opened=[...panel.querySelectorAll("details[open]")].map(d=>d.querySelector("summary").innerText.slice(0,5));
        const tmp=document.createElement("div");tmp.innerHTML=publishedPanel(panel.dataset.selected);
        for(const d of tmp.querySelectorAll("details"))d.open=opened.includes(d.querySelector("summary").textContent.slice(0,5));
        panel.replaceWith(tmp.firstChild);
      }
    }
    if(!pendingPublish)$("resultsStatus").textContent="已查詢 "+source+" · "+new Date().toLocaleTimeString("zh-TW",{hour:"2-digit",minute:"2-digit"});
  }catch{if(!pendingPublish)$("resultsStatus").textContent="連線失敗，顯示上次取得的成績";}
  finally{refreshing=false;}
}
function reportPublication(status){
  pendingPublish=!["current","published"].includes(status);
  clearTimeout(retryTimer);
  try{if(pendingPublish)localStorage.setItem("winter-retry-public","1");else localStorage.removeItem("winter-retry-public");}catch{}
  $("resultsStatus").textContent=pendingPublish?"已存雲端 · GitHub 待重試":"秒數已公開到 GitHub";
  if(pendingPublish)retryTimer=setTimeout(retryPublication,60000);
  else setTimeout(refreshResults,1800);
}
async function retryPublication(){
  if(!privateMode||!loaded||!navigator.onLine)return;
  try{
    if(!pendingPublish&&!localStorage.getItem("winter-retry-public"))return;
    const res=await fetch("/api/winter",{method:"POST",headers:{"X-Winter":"1","Content-Type":"application/json"},body:"{}"});
    if(!res.ok)throw Error();
    reportPublication((await res.json()).publication);
  }catch{reportPublication("pending");}
}
function startResults(){
  $("showResults").onclick=()=>{
    $("book").querySelector("h2").textContent="歷史成績比較";
    $("archiveBody").innerHTML=publishedPanel(current.date in publishedRuns ? current.date : Object.keys(publishedRuns).at(-1));
    $("book").showModal();$("book").scrollTop=0;
    refreshResults();
  };
  addEventListener("online",()=>{refreshResults();retryPublication()});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshResults()});
  setInterval(refreshResults,60000);
  refreshResults();
}
