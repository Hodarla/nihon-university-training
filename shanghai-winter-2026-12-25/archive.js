const warmTemplate = [
  ["慢跑", "800m"],
  ["動態伸展", "5分鐘"],
  ["雙腳連續小跳", "20m × 2"],
  ["A Skip", "30m × 2"],
  ["跨步跳 Bounding", "30m × 2"],
  ["A Skip → 小步跑 → 高抬腿", "60m × 2"],
  ["漸進加速跑", "60m × 2"],
];
const strengthTemplate = [
  ["單腳前傾支撐", "左右各10次"],
  ["單腳骨盆開合", "左右各10次"],
  ["後弓箭步接提膝", "左右各10次"],
  ["單腳提踵", "左右各15次"],
  ["伏地挺身", "15次"],
  ["俯臥 Y-T-W", "各8次"],
  ["推牆高抬腿", "20秒"],
  ["死蟲式核心訓練", "左右各10次"],
];
const journalOrigin = "https://shanghai-training-log.lyee1210.chatgpt.site";
const privateMode = location.origin === journalOrigin;
const privateURL = journalOrigin + "/winter.html";
const publicURL = "https://hodarla.github.io/nihon-university-training/";
const versions = {},
  pending = new Set(),
  busy = new Set();
let loaded = false;
const say = (msg) => {
  $("cloudInfo").hidden = false;
  $("cloudInfo").textContent = msg;
  if (privateMode && $("status")) $("status").textContent = msg;
};
function connectJournal() {
  if (!privateMode || current.historical) return;
  $("past").closest(".diary").querySelector("a").href = publicURL;
  $("export").previousElementSibling.textContent =
    "日期、距離、組趟及有效秒數會自動公開至 GitHub，其他資料留在私人日誌。其餘欄位及刪除請按「上傳當日」，草稿只保留於此分頁。";
  $("save").textContent = "上傳當日";
  $("save").onclick = upload;
  $("save").disabled = !loaded || busy.has(current.date);
  $("status").textContent = !loaded
    ? "等待雲端紀錄"
    : pending.has(current.date)
      ? "草稿未上傳"
      : versions[current.date]
        ? "已同步"
        : "尚無雲端紀錄";
  all("#view [data-k]").forEach((e) => (e.disabled = !loaded));
}
function draft() {
  const date = current.date;
  pending.add(date);
  $("status").textContent = "草稿未上傳";
  try {
    sessionStorage.setItem(
      "draft-" + date,
      JSON.stringify({ fields: store[date], revision: versions[date] || 0 }),
    );
  } catch {
    say("分頁草稿無法儲存，請先上傳或匯出。");
  }
}
function upload() {
  return saveDay(current.date);
}
async function saveDay(date, partial) {
  if (
    !loaded ||
    busy.has(date) ||
    !store[date] ||
    !Object.keys(store[date]).length
  )
    return say("請先填寫當日紀錄。");
  const fields=partial||{...store[date]};
  if(partial) {queued.delete(date); clearTimeout(timers[date]);}
  let saved=false;
  const snapshot = JSON.stringify(fields);
  busy.add(date);
  if ($("save") && date===current.date) $("save").disabled = true;
  say("正在上傳 " + date);
  try {
    const res = await fetch("/api/winter", {
      method: "PUT", keepalive: true,
      headers: { "Content-Type": "application/json", "X-Winter": "1" },
      body: JSON.stringify({
        date,
        revision: versions[date] || 0,
        fields,
      }),
    });
    if (res.status === 409) {
      clearQueue(date);
      return say(
        date +
          " 已有較新的雲端版本。請先匯出草稿，再到雲端紀錄重讀當日。此次沒有覆蓋雲端。",
      );
    }
    if (!res.ok) throw Error();
    const data = await res.json();
    if (!Number.isInteger(data.revision)) throw Error();
    versions[date] = data.revision;
    if(partial && !queued.has(date))clearQueue(date);
    remoteDays[date]=fields;
    saved=true;
    if(data.publication)reportPublication(data.publication);
    if($("compareTimes"))$("compareTimes").innerHTML=comparisons();
    if (snapshot === JSON.stringify(store[date]) || (Object.keys(fields).length===Object.keys(store[date]).length && Object.keys(fields).every(k=>fields[k]===store[date][k]))) {
      clearQueue(date);
      pending.delete(date);
      sessionStorage.removeItem("draft-" + date);
      say(date + " 已上傳至私人雲端" + (data.publication ? (["published","current"].includes(data.publication) ? " · 秒數已公開" : " · GitHub 尚未同步") : ""));
    } else {
      sessionStorage.setItem(
        "draft-" + date,
        JSON.stringify({ fields: store[date], revision: data.revision }),
      );
      say(partial ? date+" 秒數已同步，其他草稿請按「上傳當日」。":"仍有新修改，請再次上傳。");
    }
  } catch {
    if(partial)queued.add(date);
    say("無法確認上傳結果，請保留草稿並檢查登入與網路。");
  } finally {
    busy.delete(date);
    if(saved && queued.has(date))queueTimes(date);
    connectJournal();
  }
}
function planRows(rows) {
  return rows
    .map(
      (r) =>
        "<p>" +
        esc(r.name) +
        " · " +
        esc(r.plan) +
        (r.done ? " ✓" : "") +
        (r.rounds
          ? " ｜" + r.rounds.map((x) => (x ? "✓" : "—")).join(" ")
          : "") +
        " " +
        esc(r.actual) +
        " " +
        esc(r.note) +
        "</p>",
    )
    .join("");
}
// The original 12/24 records use a different schema. Read them without
// writing, merging or relabelling any historical values.
const originalSessionId = "2026-12-24-afternoon";
const originalCacheKey = "jumplab-shanghai-journal-v1";
const importedHistoryKey = "winter-original-1224-import-v1";
function validHistoryRecord(r) {
  return r && r.id === originalSessionId && r.date === "2026-12-24" &&
    Array.isArray(r.runs) && r.runs.length <= 300 && r.runs.every(x => x && typeof x === "object") &&
    Array.isArray(r.warm) && r.warm.length <= 100 && r.warm.every(x => x && typeof x === "object") &&
    Array.isArray(r.strength) && r.strength.length <= 100 && r.strength.every(x => x && typeof x === "object" && (x.rounds == null || Array.isArray(x.rounds)));
}
function historyFromCache(key) {
  try {
    const cache = JSON.parse(localStorage.getItem(key) || "null");
    const records = Array.isArray(cache?.records) ? cache.records : [cache];
    return records.find(validHistoryRecord) || null;
  } catch { return null; }
}
function realTime(r) {
  return Number.isFinite(Number(r?.time)) && Number(r.time) > 0;
}
function historyCount(record) {
  return record?.runs?.filter(realTime).length || 0;
}
async function readArchiveRecord() {
  const res = await fetch("/api/journal", {cache:"no-store"});
  if (!res.ok) throw Error("原始日誌無法讀取");
  const data = await res.json();
  return data.records?.find(validHistoryRecord) || null;
}
function archiveView(d, target = $("archiveBody"), options = {}) {
  const {source = "", unavailable = false, allowImport = true} = options;
  const runs = d?.runs || publicSplits("2026-12-24"), valid = runs.filter(realTime);
  const mean = rs => rs.length ? (rs.reduce((s,r)=>s+Number(r.time),0)/rs.length).toFixed(2)+" 秒" : "未記錄";
  const template = rows => rows.map(([name, plan])=>({name,plan}));
  const whole = (v, def, max) => Number.isInteger(Number(v)) && Number(v)>0 && Number(v)<=max ? Number(v) : def;
  const dist=whole(d?.distance,200,10000), reps=whole(d?.reps,6,30), sets=whole(d?.sets,2,10);
  const rest=whole(d?.repRest,90,3600), between=whole(d?.groupRest,300,7200);
  const strengthRounds=whole(d?.strengthRounds,3,8);
  let html='<section class="hero"><div class="eyebrow">2026 / 12 / 24　星期四 · 下午</div><h1>200m 容量間歇＋全身補強</h1><p>上海室內田徑場 · 心肺耐力 → 專項技術 → 全身補強</p><p>預計 '+esc(d?.planMinutes ?? 150)+' 分鐘 · 目標 RPE '+esc(d?.targetRpe || "7–8")+'</p></section>';
  html+=publishedPanel("2026-12-24");
  html+='<section class="panel"><h2>原始紀錄</h2><p class="note">'+(d ? '來源：'+esc(source || "原始日誌")+'。有效秒數 '+valid.length+' / '+reps*sets+' 趟，平均 '+mean(valid) : unavailable ? "未能讀取私人原始紀錄；下方保留原訂課表。" : "公開秒數見上方。此裝置沒有完整的私人日誌，下方顯示原訂課表。")+'</p>';
  if (allowImport) html+='<div data-history-sources></div><p>可讀取舊版日誌在此瀏覽器的原始紀錄。若是在其他網頁或瀏覽器填寫，請先在舊版按「備份全部 JSON」，再於此選取檔案；不覆蓋原始紀錄，也不會上傳到 GitHub。</p><label>匯入原版 JSON 備份 <input type="file" accept=".json,application/json" data-history-import></label><p role="status" data-history-status></p>';
  html+=privateMode ? '<p><a href="/journal.html">開啟原始日誌（完整紀錄與編輯）</a></p>' : '<p><a href="'+privateURL+'#2026-12-24">查看私人日誌的原始紀錄</a></p>';
  html+='</section><section class="panel"><h2>熱身 · '+esc(d?.warmMinutes ?? 20)+' 分鐘</h2>'+planRows(d?.warm || template(warmTemplate))+'</section>';
  html+='<section class="panel"><h2>心肺耐力 · '+esc(d?.runMinutes ?? 30)+' 分鐘</h2><p><strong>'+dist+'m × '+reps+' 趟 × '+sets+' 組 · 計畫 '+dist*reps*sets+'m</strong></p><p>趟間休 '+rest+' 秒，組間休 '+(between/60)+' 分鐘。</p>';
  for (let i=1;i<=sets;i++){
    const rs=runs.filter(r=>Number(r.set)===i);
    const pace=(i===1 ? d?.pace1 || "36–37" : d?.pace2 || "35–36");
    html+='<h3>第 '+i+' 組 · 目標 '+esc(pace)+' 秒</h3>';
    if(d)html+='<p>實跑平均 '+mean(rs.filter(realTime))+'</p>';
    html+='<div class="splits">'+Array.from({length:reps},(_,j)=>{
      const r=rs.find(row=>Number(row.rep)===j+1);
      return '<div>第 '+(j+1)+' 趟<b>'+(realTime(r)?Number(r.time).toFixed(2)+" 秒":"未記錄")+'</b>'+esc(r?[r.rpe && "RPE "+r.rpe,r.hr && r.hr+" bpm",r.rest && "休 "+r.rest+" 秒",r.note].filter(Boolean).join(" · "):"")+'</div>';
    }).join("")+'</div>';
    if(i<sets)html+='<p class="note">組間預定休息 '+between/60+' 分鐘'+(d?.["groupActual"+i]!==undefined && d?.["groupActual"+i]!=="" ? '｜實際 '+esc(d["groupActual"+i])+' 秒':'')+'</p>';
  }
  html+='</section><section class="panel"><h2>專項技術 · '+esc(d?.techMinutes ?? 45)+' 分鐘</h2><p>恢復補水 '+esc(d?.recoveryMinutes ?? 10)+' 分鐘</p><p>專項技術</p>'+(d?.techStatus?'<p>'+esc(d.techStatus)+'</p>':'')+'</section><section class="panel"><h2>全身補強 · '+esc(d?.strengthMinutes ?? 35)+' 分鐘</h2><p class="note">'+strengthRounds+' 輪 · 站間 '+esc(d?.strengthRest || "20–30秒")+'、輪間 '+esc(d?.roundRest || "2分鐘")+'</p>'+planRows(d?.strength || template(strengthTemplate))+'</section><section class="panel"><h2>收操 · '+esc(d?.coolMinutes ?? 10)+' 分鐘</h2>';
  if(d) {
    for(const [k,label] of Object.entries({actualMinutes:"實際分鐘",actualRpe:"課後 RPE",warmNote:"熱身",runNote:"跑步",recoveryNote:"恢復",techNote:"技術",strengthNote:"補強",coolNote:"收操",coachNote:"教練備註",next:"下次安排"}))
      if(d[k]!==undefined && d[k]!=="")html+="<p>"+label+" ｜ "+esc(d[k])+"</p>";
  }
  html+='<button type="button" data-history-print>列印／PDF</button></section>';
  target.innerHTML=html;
  target.querySelector("[data-history-print]").onclick=()=>print();
}
// Display local and cloud separately; never combine different records or overwrite
// an old journal's localStorage. Only the user-selected import is stored locally.
function showHistory(target, day = null) {
  let cloudRecord = null, cloudUnavailable = false, selected = "";
  const sources = () => [
    {key:"local",title:"此裝置原始日誌",record:historyFromCache(originalCacheKey)},
    {key:"import",title:"匯入的原始備份",record:historyFromCache(importedHistoryKey)},
    {key:"cloud",title:"私人雲端原始日誌",record:cloudRecord},
  ].filter(x => x.record);
  const stillVisible = () => day ? current.date===day.date && current.historical : $("book").open && $("book").querySelector("h2").textContent==="歷史課表";
  function draw(){
    if(!stillVisible())return;
    const entries=sources();
    const choice=entries.find(x=>x.key===selected) || entries.slice().sort((a,b)=>historyCount(b.record)-historyCount(a.record))[0];
    archiveView(choice?.record,target,{source:choice?.title,unavailable:cloudUnavailable});
    const host=target.querySelector("[data-history-sources]");
    if(entries.length>1){
      const label=document.createElement("label");label.textContent="切換來源（各自保留） ";
      const select=document.createElement("select");
      for(const entry of entries)select.add(new Option(entry.title+" · "+historyCount(entry.record)+" 趟有秒數",entry.key));
      select.value=choice.key;select.onchange=()=>{selected=select.value;draw();};
      label.append(select);host.append(label);
    }
    target.querySelector("[data-history-import]").onchange=async e=>{
      const file=e.target.files[0];if(!file)return;
      try{
        if(file.size>3000000)throw Error();
        const data=JSON.parse(await file.text());
        const rec=(Array.isArray(data.records)?data.records:[data]).find(validHistoryRecord);
        if(!rec)throw Error();
        const old=historyFromCache(importedHistoryKey);
        if(old&&JSON.stringify(old)!==JSON.stringify(rec)&&!confirm("更換先前匯入的備份？原始日誌與雲端資料不會被修改。"))return;
        localStorage.setItem(importedHistoryKey,JSON.stringify(rec));
        selected="import";draw();
        target.querySelector("[data-history-status]").textContent="已在此裝置讀入 "+historyCount(rec)+" 趟有效秒數。原始日誌未變更。";
      }catch{
        target.querySelector("[data-history-status]").textContent="無法讀入：請選擇原訓練日誌匯出的 JSON（包含 12/24 記錄）。";
      }
    };
    if(day){
      $("steps").replaceChildren();
      for(const section of target.querySelectorAll(".panel")){
        const button=document.createElement("button");button.textContent=section.querySelector("h2").textContent.split(" · ")[0];
        button.onclick=()=>section.scrollIntoView();$("steps").append(button);section.tab=button;
      }
      if(typeof highlight==="function")highlight();
    }
  }
  draw();
  if(privateMode)readArchiveRecord().then(record=>{cloudRecord=record;draw();}).catch(()=>{cloudUnavailable=true;draw();});
}
function renderHistoricalDate(day) {
  showHistory($("view"),day);
}
function openArchive() {
  $("book").querySelector("h2").textContent="歷史課表";
  if(!$("book").open)$("book").showModal();
  $("book").scrollTop=0;
  showHistory($("archiveBody"));
}

function manage() {
  $("book").querySelector("h2").textContent = "私人紀錄";
  $("archiveBody").innerHTML = privateMode
    ? '<p>有效秒數會自動公開到 GitHub。備註、其餘欄位或刪除請按「上傳當日」。重新整理可取得另一台裝置上傳的版本。</p><button id="sendDay">上傳當日</button><button id="reloadCloud">重新整理</button><h3>帶入舊裝置紀錄</h3><p>選取從公開版匯出的 JSON。秒數檔只補空白趟次，確認後同步。完整備份只帶入空白日期，需逐日上傳。</p><button id="pickLog">選取本機 JSON</button><input hidden type="file" id="fileLog" accept=".json,application/json"><p id="fileStatus" role="status"></p><div id="pending"></div>'
    : '<p>公開課表的輸入只存在這台裝置。登入私人版後，選手與教練可用相同課表上傳及查看成績。</p><a href="' +
      privateURL +
      "#" +
      current.date +
      '">登入私人版</a><h3>移轉這台裝置的舊紀錄</h3><p>先匯出檔案，再到私人版的「雲端紀錄」選取本機 JSON。檔案含私人紀錄，請妥善保管。</p><button id="timesBackup">只匯出秒數</button><button id="backup">匯出本機 JSON</button>';
  $("book").showModal();
  $("book").scrollTop = 0;
  if (!privateMode) {
    $("timesBackup").onclick=exportTimes;
    $("backup").onclick = () => current.historical ? alert("請先選擇 12/25 以後的日期再匯出完整備份。") : $("export").click();
    return;
  }
  $("archiveBody").insertAdjacentHTML("afterbegin",'<div id="compareTimes">'+comparisons()+"</div>");
  $("sendDay").disabled = current.historical || !loaded || busy.has(current.date);
  $("sendDay").onclick = () => {
    $("book").close();
    upload();
  };
  $("reloadCloud").onclick = () => location.reload();
  if (pending.has(current.date) && !busy.has(current.date)) {
    const restore = document.createElement("button");
    restore.textContent = "捨棄當日草稿並重讀雲端";
    restore.onclick = () => {
      if (
        !confirm(
          "確定捨棄 " + current.date + " 的分頁草稿？尚未上傳的內容會消失。",
        )
      )
        return;
      clearQueue(current.date);
      sessionStorage.removeItem("draft-" + current.date);
      location.reload();
    };
    $("reloadCloud").after(restore);
  }
  $("pickLog").disabled = !loaded;
  $("pickLog").onclick = () => $("fileLog").click();
  const list = () => {
    $("pending").replaceChildren();
    for (const date of pending) {
      const b = document.createElement("button");
      b.textContent = date + " 草稿";
      b.onclick = () => {
        $("book").close();
        location.hash = date;
      };
      $("pending").append(b);
    }
  };
  list();
  $("fileLog").onchange = async (e) => {
    try {
      const f = e.target.files[0];
      if (!f || f.size > 3000000) throw Error();
      const data = JSON.parse(await f.text());
      if(data.format==="winter-times-1"){
        $("fileStatus").textContent=await importTimes(data.records);
        list();return;
      }
      let count = 0;
      for (const { date, historical } of days) {
        if (historical) continue;
        const fields = data[date];
        if (
          !fields ||
          store[date] ||
          typeof fields !== "object" ||
          Array.isArray(fields) ||
          !Object.keys(fields).length ||
          Object.entries(fields).some(
            ([k, v]) =>
              !/^[a-zA-Z][\w-]{0,64}$/.test(k) ||
              ["constructor", "prototype"].includes(k) ||
              !["string", "boolean", "number"].includes(typeof v),
          )
        )
          continue;
        sessionStorage.setItem(
          "draft-" + date,
          JSON.stringify({ fields, revision: 0 }),
        );
        store[date] = fields;
        pending.add(date);
        count++;
      }
      render();
      list();
      $("fileStatus").textContent =
        "已帶入 " + count + " 天草稿，既有日期未覆蓋。";
    } catch {
      $("fileStatus").textContent =
        "請確認檔案格式及儲存空間，僅接受冬訓 JSON。";
    }
  };
}
async function startJournal() {
  startResults();
  $("archive").onclick = openArchive;
  $("cloud").onclick = manage;
  if (location.hash === "#history" || location.search === "?history=1")
    openArchive();
  if (!privateMode) {
    $("cloudInfo").hidden=false;
    $("cloudInfo").innerHTML='公開版只供本機輸入 · <a style="color:inherit;font-weight:bold" href="'+privateURL+'">登入記錄，秒數自動公開至 GitHub →</a>';
    const link=$("cloudInfo").querySelector("a");
    link.onclick=()=>{link.href=privateURL+"#"+current.date};
    return;
  }
  $("cloud").textContent = "雲端紀錄";
  say("正在讀取私人紀錄…");
  try {
    const res = await fetch("/api/winter", { cache: "no-store" });
    if (!res.ok) throw Error();
    baseline=await readArchiveRecord().catch(()=>null);
    for (const r of await res.json()) {
      remoteDays[r.date]={...r.fields};
      store[r.date] = r.fields;
      versions[r.date] = r.revision;
    }
    for (const { date, historical } of days) {
        if (historical) continue;
      const local = JSON.parse(
        sessionStorage.getItem("draft-" + date) || "null",
      );
      if (!local) continue;
      store[date] = local.fields;
      versions[date] = local.revision;
      pending.add(date);
    }
    loaded = true;
    retryPublication();
    if (!current.historical) render();
    say(
      pending.size
        ? "已恢復分頁草稿，請核對後上傳。"
        : "已登入 · 輸入秒數會自動公開到 GitHub，其他欄位僅限私人日誌。",
    );
    for(const date of pending)if(sessionStorage.getItem("seconds-"+date))queueTimes(date);
  } catch {
    say("無法讀取雲端，已暫停編輯。請確認登入並重新整理。");
  }
}

