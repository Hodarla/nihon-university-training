const key = "shanghai-public-plan-20261225-v1";
let store = {};
try {
  store = privateMode ? {} : JSON.parse(localStorage.getItem(key) || "{}") || {};
} catch {
  store = null;
}
const $ = (id) => document.getElementById(id);
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
let current = days[0];
function save() {
  try {
    if (!store) throw Error();
    if(privateMode) return draft();
    localStorage.setItem(key, JSON.stringify(store));
    const s = $("status");
    if (s) s.textContent = "已儲存於此裝置";
    $("warning").hidden = true;
  } catch {
    const s = $("status");
    if (s) s.textContent = "本機儲存失敗，請匯出紀錄";
    $("warning").hidden = false;
  }
}
// Keep actual records from the pre-swap plan on their original date.
function recordField(k, day = current) {
  if(day.priorDrills && /^d[drn]\d+$/.test(k))return day.strengthRevision+"_"+k;
  return day.strengthRevision && /^(?:(?:s|kg|sr|speed)\d+-\d+|revision\d+)$/.test(k)
    ? day.strengthRevision + "_" + k
    : k;
}
function rec(k) {
  return store?.[current.date]?.[recordField(k)] ?? "";
}
function oldStrengthHistory(day) {
  if (!day.priorStrength) return "";
  const log = store?.[day.date] || {};
  const entries = day.priorStrength.flatMap((name,i) => {
    const oldTitle = log["revision"+i] === "winter3" ? name : (previousPairs[day.date]?.[i] || name);
    return [0,1,2].map(j => {
      const done=log["s"+i+"-"+j], load=log["kg"+i+"-"+j], rpe=log["sr"+i+"-"+j], speed=log["speed"+i+"-"+j];
      if (!done && [load,rpe,speed].every(v=>v==null||v==="")) return "";
      return "<p><strong>"+esc(oldTitle)+" · 第 "+(j+1)+" 輪／組</strong><br>"+esc([done?"已勾選":"未勾選","重量／完成量 "+(load??"—"),"RPE "+(rpe??"—"),speed?"速度／品質 "+speed:""].filter(Boolean).join(" · "))+"</p>";
    }).filter(Boolean);
  });
  for(const [i,name] of (day.priorDrills||[]).entries()){
    const fields=[log["dd"+i]?"已勾選":"",log["dr"+i],log["dn"+i]].filter(Boolean);
    if(fields.length)entries.push("<p>"+esc(name+" · "+fields.join(" / "))+"</p>");
  }
  return entries.length ? '<details class="note"><summary>調整前的原始紀錄（保留，不計新版進度）</summary>'+entries.join("")+"</details>" : "";
}
function input(k, ph, type = "text") {
  return (
    '<input aria-label="' +
    esc(ph) +
    '" data-k="' +
    k +
    '" type="' +
    type +
    '" ' +
    (type === "number" ? 'min="0" step="0.01"' : "") +
    ' placeholder="' +
    esc(ph) +
    '" value="' +
    esc(rec(k)) +
    '">'
  );
}
function check(k) {
  return (
    '<input aria-label="完成" type="checkbox" data-k="' +
    k +
    '" ' +
    (rec(k) === true ? "checked" : "") +
    ">"
  );
}
// Summarize only same-browser runs. Never infer a 200 m performance from 100 m.
function referenceRuns(d) {
  const summary = [];
  if(privateMode && baseline && d.run.dist===200) {
    const times=baseline.runs.filter(realTime).map(r=>+r.time);
    if(times.length)summary.push("12/24 · 200m 已記 "+times.length+" 趟，平均 "+(times.reduce((a,b)=>a+b,0)/times.length).toFixed(2)+" 秒");
  }
  for (const date of ["2026-12-25", "2026-12-28"]) {
    if (date >= d.date) continue;
    const row = store?.[date],
      run = days.find((day) => day.date === date)?.run;
    if (!row || !run || run.dist!==d.run.dist) continue;
    const times = Array.from({ length: run.reps * run.sets }, (_, i) =>
      Number(row["run" + i]),
    ).filter((t) => Number.isFinite(t) && t > 0);
    if (!times.length) continue;
    const mean = times.reduce((a, b) => a + b, 0) / times.length;
    summary.push(
      date.slice(5).replace("-", "/") +
        " · " +
        run.dist +
        "m 已記 " +
        times.length +
        " 趟，平均 " +
        mean.toFixed(2) +
        " 秒",
    );
  }
  return summary.length
    ? "<small>同距離實跑參考<br>" + summary.join("<br>") + "</small>"
    : "";
}
function render() {
  let d =
    days.find((x) => x.date === location.hash.slice(1)) || today || days.find(x => !x.historical);
  current = d;
  document
    .querySelectorAll(".session")
    .forEach((b) => b.classList.toggle("active", b.dataset.date === d.date));
  const companionRoot = $("trainingCompanion");
  if (companionRoot) companionRoot.style.display = d.historical ? "none" : "";
  const footer = document.querySelector("footer");
  if (footer) footer.style.display = d.historical ? "none" : "";
  if (d.historical) {
    $("choose").value = d.date;
    $("prev").disabled = d === days[0];
    $("next").disabled = d === days.at(-1);
    renderHistoricalDate(d);
    return;
  }
  let h =
    '<section class="hero"><div class="eyebrow">' +
    d.date +
    " 星期" +
    d.day +
    "｜" +
    d.level +
    "</div><h1>" +
    esc(d.title) +
    (d.level === "休息" || d.am.startsWith("排休")
      ? "</h1><p>上午｜"
      : "</h1><p>上午10:00｜") +
    esc(d.am) +
    "</p><p>" +
    (d.level === "休息"
      ? "今日不補課、不追加高強度。"
      : d.pm ? esc(d.pm)
      : d.run && d.drills ? "下午15:00｜熱身 → 小欄架 → 釘鞋 120m × 4 → 全身核心兩輪 → 收操"
      : d.capacityDay
        ? "下午15:00｜熱身 → 200m 容量間歇 → 恢復 → 視體力做徒手核心 → 收操"
        : d.strengthProfile === "C" ? "下午15:00｜熱身 → 小欄架節奏 → 輕重量熱身 → 重量 C 兩循環 → 收操"
        : "下午15:00｜熱身20分鐘 → 主課 → 收操10–15分鐘") +
    "</p><p><strong>今日重點：</strong>" +
    esc(d.goal || "") +
    "</p></section>";
  if (d.level !== "休息") {
    h +=
      '<section class="panel"><h2>課前與熱身</h2><p>' +
      (d.day === "一" || d.day === "五"
        ? "慢跑800m → 動態伸展5分鐘 → 雙腳連續小跳20m×2 → A-Skip 30m×2 → 跨步跳30m×2 → 直膝跑30m×2 → 高抬腿跑30m×2 → 直膝跑→小步跑→高抬腿跑60m×2 → 漸進加速60m×2。依當日恢復調整跨步跳；有安排釘鞋時，換鞋後漸進適應。"
        : "輕鬆跑、動態伸展、髖踝活動、跑步基本動作；逐步提高速度。") +
      (d.rounds ? "重量課先做輕負荷熱身組。" : "") +
      '</p><p class="note">尖銳疼痛、暈眩、跑姿或落地失控立即停止。疲勞明顯時減量，不補未完成組數。</p><label>課前狀態 ' +
      input("ready", "恢復感受／備註") +
      "</label></section>";
    if (d.drills) {
      h +=
        '<section class="panel"><h2>跑跳技術</h2>' +
        d.drills
          .map(
            (x, i) =>
              '<div class="item"><h3>' +
              esc(x[0]) +
              "</h3><p>" +
              esc(x[1]) +
              "｜" +
              esc(x[2]) +
              "</p>" +
              (d.run && d.drills ? '<button data-rest="'+[90,120][i]+'">趟間 '+["90 秒","2 分鐘"][i]+'</button>' : "") +
              '<div class="record">' +
              check("dd" + i) +
              input("dr" + i, "完成趟數", "number") +
              input("dn" + i, "動作品質") +
              "</div></div>",
          )
          .join("") +
        "</section>";
    }
    if (d.run) {
      let r = d.run;
      h +=
        '<section class="panel"><h2>跑步主課</h2><div class="metricgrid"><div class="metric"><small>距離與趟數</small><b>' +
        r.dist +
        "m × " +
        r.reps +
        " × " +
        r.sets +
        '組</b></div><div class="metric"><small>' +
        (d.capacityDay ? "總量上限" : "總量") +
        "</small><b>" +
        r.dist * r.reps * r.sets +
        'm</b></div><div class="metric"><small>配速</small><b>' +
        esc(r.pace) +
        '</b></div><div class="metric"><small>休息</small><b>' +
        esc(r.rest) +
        "</b></div></div><p>" +
        esc(r.shoe) +
        "｜" +
        esc(r.note) +
        "</p>";
      h += privateMode
        ? '<p class="note">實跑秒數會自動公開至 GitHub。RPE、勾選及備註只存私人日誌。</p>'
        : '<p class="note"><a href="'+privateURL+'#'+d.date+'">登入填寫並自動公開秒數 →</a>　下方輸入只存本機，公開實跑成績列在各組下方。</p>';
      const groupRest = r.groupRestMinutes ?? 5, repRest = r.repRestSeconds ?? 90;
      if (r.repTargets) {
        h += `<div class="clips"><button data-rest="${repRest}">趟間倒數 · ${repRest / 60} 分鐘</button></div>`;
        h += '<details class="note"><summary>配速怎麼估算？</summary><p>以 <a href="https://www.worldathletics.org/en/athletes/pei-hsuan-lin-15047616" target="_blank" rel="noopener noreferrer">200m 合法風速最佳 26.16 秒</a> 的平均速度取 80%，換算 120m 約 19.62 秒。12/25 的 100m 平均 16.75 秒，12/28 的 200m 平均 35.97 秒。距離、起跑和訓練量不同，今天以抬腿節奏和跑姿為先。</p></details>';
      }
      if (d.capacityDay) {
        h +=
          `<div class="clips"><button data-rest="${repRest}">趟間 ${repRest} 秒</button><button data-rest="${groupRest * 60}">組間 ${groupRest} 分鐘</button></div>`;
        h += r.plannedSets
          ? '<p class="note">配速依據 · 12/24 平均 37.13 秒（11 趟），12/28 平均 35.97 秒（12 趟）。12/28 第一組 35.65 秒、第二組 36.29 秒，這次先控制開局，兩組維持同一節奏。</p>'
          : referenceRuns(d);
      }
      for (let g = 0; g < r.sets; g++) {
        if (r.sets > 1)
          h +=
            '<div class="run-group"><h3>第' +
            (g + 1) +
            "組｜" +
            r.dist +
            "m × " +
            r.reps +
            "趟</h3><p><small>" +
            (d.capacityDay ? "建議每趟 " + esc(r.groupPace?.[g] || r.pace) + " · " : "") +
            "本組總量 " +
            r.dist * r.reps +
            "m</small></p>";
        for (let j = 0; j < r.reps; j++) {
          let i = g * r.reps + j;
          if (r.repTargets) h += `<small class="repTarget" style="display:block;margin-top:12px;color:#16645e;font-weight:700">第 ${i+1} 趟 · 目標 ${esc(r.repTargets[i])} 秒${i+1<r.repTargets.length ? "　過線後休 "+repRest/60+" 分鐘" : "　跑完換回訓練鞋"}</small>`;
          h +=
            '<div class="runrow"><b>' +
            (j + 1) +
            "趟</b>" +
            input("run" + i, r.plannedSets ? "目標 36.5 秒" : "實際秒數", "number") +
            input("rpe" + i, "RPE", "number") +
            check("rd" + i) +
            "</div>";
        }
        if (r.sets > 1) {
          h += "</div>";
          if (g < r.sets - 1) h += `<p class="note">組間休息 ${groupRest} 分鐘</p>`;
        }
      }
      h += publishedPanel(d.date) + "</section>";
    }
    if (d.strength) {
      h +=
        '<section class="panel"><h2>重量／全身素質</h2><p class="note">' +
        esc(d.strNote) +
        "</p>" +
        oldStrengthHistory(d) +
        d.strength
          .map(
            (x, i) =>
              '<div class="item"><h3>' +
              (i + 1) +
              ". " +
              esc(x[0]) +
              "</h3><p>" +
              esc(x[1]) +
              "｜" +
              esc(x[2]) +
              "</p>" +
              Array.from(
                { length: d.rounds ?? 2 },
                (_, j) =>
                  '<div class="record">' +
                  check("s" + i + "-" + j) +
                  input("kg" + i + "-" + j, "第" + (j + 1) + "組重量/完成") +
                  input("sr" + i + "-" + j, "RPE", "number") +
                  (d.rounds
                    ? '<div class="speed">' +
                      input(
                        "speed" + i + "-" + j,
                        "速度／品質（選填，如穩定、減速）",
                      ) +
                      "</div>"
                    : "") +
                  "</div>",
              ).join("") +
              "</div>",
          )
          .join("") +
        "</section>";
    }
  }
  h +=
    '<section class="panel"><h2>訓練紀錄</h2><label>實際分鐘 ' +
    input("minutes", "分鐘", "number") +
    "</label><label>課後RPE " +
    input("sessionRpe", "1–10", "number") +
    '</label><label>教練／選手備註<textarea data-k="notes" placeholder="完成狀況、調整、恢復">' +
    esc(rec("notes")) +
    '</textarea></label><p class="note">此處新增的紀錄只存本機。已公布的逐趟秒數另列於「公開成績」，要自動公開秒數，請先登入記錄。</p><button id="export">匯出本機 JSON</button> <button id="print">列印／PDF</button><div class="diary"><label>回看有紀錄的日期<select id="past"></select></label><a href="../">日本大學 A／B 週 · 歷史訓練紀錄 →</a></div></section><div class="savebar"><span id="status">本機紀錄</span><button id="save">儲存紀錄</button></div>';
  $("view").innerHTML = h;
  all("[data-rest]", $("view")).forEach(
    (b) =>
      (b.onclick = () => {
        if (!end) setTime(Number(b.dataset.rest));
        $("clock").click();
      }),
  );
  $("view")
    .querySelectorAll("[data-k]")
    .forEach((el) =>
      el.addEventListener("input", () => {
        if (!store) return save();
        store[d.date] ??= {};
        const station = /^(?:kg|sr|s)([0-6])-[01]$/.exec(el.dataset.k);
        if (station && d.rounds) {
          const i = station[1],
            log = store[d.date];
          log[recordField("revision" + i,d)] ??= [0, 1, 2].some((j) =>
            ["s", "kg", "sr"].some((k) => log[recordField(k + i + "-" + j,d)]),
          )
            ? "legacy"
            : "winter3";
        }
        store[d.date][recordField(el.dataset.k,d)] =
          el.type === "checkbox" ? el.checked : el.value;
        save();
        if (/^run[0-9]+$/.test(el.dataset.k)) queueTimes(d.date);
        refreshDates();
        progress(el.type === "checkbox" && el.checked);
      }),
    );
  const past = $("past");
  past.onchange = () => {
    if (past.value) location.hash = past.value;
  };
  past.onfocus = refreshDates;
  function refreshDates() {
    const recorded = days.filter((day) =>
      !day.historical && Object.values(store?.[day.date] || {}).some(Boolean),
    );
    past.replaceChildren(
      new Option(recorded.length ? "選擇日期" : "目前沒有紀錄", ""),
      ...recorded.map((day) => new Option(day.date, day.date)),
    );
  }
  refreshDates();
  enhance(d);
  $("save").onclick = save;
  connectJournal();
  $("print").onclick = () => print();
  $("export").onclick = () => {
    let a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(store, null, 2)], { type: "application/json" }),
    );
    a.download = "training-local-records.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
}
const dateNow = new Date(),
  today = days.find(
    (d) =>
      d.date ===
      [
        dateNow.getFullYear(),
        String(dateNow.getMonth() + 1).padStart(2, "0"),
        String(dateNow.getDate()).padStart(2, "0"),
      ].join("-"),
  );
const all = (s, root = document) => Array.from(root.querySelectorAll(s));
function go(d) {
  if (d) location.hash = d.date;
}
days.forEach((d, i) => {
  let b = document.createElement("button");
  b.className = "session";
  b.dataset.date = d.date;
  b.innerHTML =
    "<b>" +
    d.date.slice(5).replace("-", "/") +
    "　週" +
    d.day +
    "</b><small>" +
    esc(d.title) +
    "</small>";
  b.onclick = () => go(d);
  $("nav").append(b);
  $("choose").add(
    new Option(
      d.date.slice(5).replace("-", "/") +
        " 週" +
        d.day +
        " · " +
        (d.historical ? "原始課表" : d.level === "休息" ? "休息" : "第 " + (i + 1) + " 天"),
      d.date,
    ),
  );
});
$("choose").onchange = (e) => (location.hash = e.target.value);
$("today").disabled = !today;
$("today").onclick = () => go(today);
$("prev").onclick = () => go(days[days.indexOf(current) - 1]);
$("next").onclick = () => go(days[days.indexOf(current) + 1]);
function clips(root, names) {
  const box = document.createElement("div");
  box.className = "clips";
  for (const id of names) {
    const b = document.createElement("button");
    b.dataset.move = id;
    b.textContent = moves[id][0];
    b.onclick = () => showMove(id);
    box.append(b);
  }
  root.after(box);
}
function enhance(d) {
  $("choose").value = d.date;
  $("prev").disabled = d === days[0];
  $("next").disabled = d === days.at(-1);
  const sections = all(".panel", $("view"));
  const runPanel = sections[d.drills ? 2 : 1];
  $("steps").replaceChildren();
  for (const s of sections) {
    const b = document.createElement("button");
    b.textContent = {
      課前與熱身: "熱身",
      跑步主課: "跑步",
      跑跳技術: "跑跳",
      "重量／全身素質": "肌力",
      訓練紀錄: "紀錄",
    }[s.firstChild.textContent];
    b.onclick = () => {
      s.scrollIntoView();
    };
    $("steps").append(b);
    s.tab = b;
  }
  if (d.strength) {
    const circuit = !d.rounds && d.strNote.includes("輪");
    if (d.rounds) {
      const panel = sections.at(-2);
      panel.querySelector("h2").textContent =
        "重量訓練 · " + d.rounds + " 循環";
      const guide = document.createElement("div");
      guide.className = "circuit";
      guide.innerHTML =
        "<strong>每輪 7 站，共 " +
        d.rounds +
        ' 輪</strong><p>每輪依序做第 1 至 7 站，次數為上限，明顯減速或姿勢變形就停。點下方輪次可跳到未完成的站。保留配對休息，動作品質下降就減量，不補做。</p><div id="rounds"></div>';
      if (d.capacityDay || d.strengthProfile)
        guide.insertAdjacentHTML(
          "beforeend",
          "<details><summary>主站選重與速度控制</summary><p>僅供有可靠 1RM 紀錄、技術熟練且經教練確認時參考。" +
            (d.strengthProfile === "A" || (d.day === "一" && d.date === "2026-12-28")
              ? "背蹲約 75–82.5%"
              : "前蹲約 70–80%") +
            "，地板推舉約 70–80%。先用輕重量熱身，以當日 RPE 與動作品質為先。若有測速器，教練可試用組內相對最快一次下降 10–15% 作為停組提醒。無儀器時記錄體感與姿勢，不估算百分比。</p></details>",
        );
      panel.querySelector(".note").after(guide);
      for (let round = 1; round <= d.rounds; round++) {
        const button = document.createElement("button");
        button.onclick = () => {
          const rows = all('[data-round="' + round + '"]', panel);
          const row =
            rows.find((r) => !r.querySelector("input").checked) || rows[0];
          all(".target").forEach((r) => r.classList.remove("target"));
          row.classList.add("target");
          row.closest(".item").scrollIntoView();
        };
        $("rounds").append(button);
      }
    }
    if (circuit) {
      const panel = sections.at(-2);
      if(d.date==="2027-01-04") panel.dataset.extra="1";
      panel.querySelector("h2").textContent = "全身素質 · 核心循環";
      const guide = document.createElement("div");
      guide.className = "circuit";
      guide.innerHTML =
        "<strong>" +
        (d.day === "六" || d.priorDrills || d.strengthRevision === "swap0101" ? "抗伸展與轉體控制" : "抗伸展與側向穩定") +
        "</strong><p>依序完成 " +
        d.strength.length +
        " 站，再做第 2 輪。站間可慢走換站，保留完整休息。若前一日疲勞未退，採用原量。腰背拱起或骨盆失穩就結束該組。</p>";
      panel.querySelector(".note").after(guide);
      for (const [label, n] of [
        ["站間 30 秒", 30],
        ["輪間 2 分", 120],
      ]) {
        const b = document.createElement("button");
        b.textContent = label;
        b.onclick = () => {
          if (!end) setTime(n);
          $("clock").click();
        };
        guide.append(b);
      }
    }
    sections[0].insertAdjacentHTML(
      "beforeend",
      "<small>勾選每趟跑步、每項技術或每組肌力，底部會更新進度。點時間調整倒數。" +
        (d.date==="2027-01-04" ? "「＋」為選做核心，跑完疲勞可直接收操。" : d.run?.sets === 2 && !d.run.plannedSets ? "「＋」另計選做，不必為了達標補做。" : "") +
        "</small>",
    );
    if (d.run)
      all(".runrow", runPanel).forEach(
        (row, i) =>
          (row.querySelector("[type=checkbox]").ariaLabel =
            "完成第" +
            (Math.floor(i / d.run.reps) + 1) +
            "組第" +
            ((i % d.run.reps) + 1) +
            "趟"),
      );
    if (d.drills)
      all(".item", sections[1]).forEach(
        (el, i) =>
          (el.querySelector("[type=checkbox]").ariaLabel =
            "完成" + d.drills[i][0]),
      );
    if (morning(d.am).length)
      clips(document.querySelector(".hero p"), morning(d.am));
    clips(
      sections[0].querySelector("p"),
      ["一", "五"].includes(d.day)
        ? [
            "jog",
            "swing",
            "pogo",
            "skip",
            "bound",
            "straight",
            "knees",
            "switchRun",
            "accel",
          ]
        : ["jog", "swing", "hip", "ankle", "skip"],
    );
    if (d.run)
      clips(runPanel.querySelector("p"), d.run.cues || [
        d.run.dist === 100
          ? "returnRun"
          : d.run.shoe === "釘鞋"
            ? "sprint"
            : "tempo",
      ]);
    if (d.drills)
      all(".item", sections[1]).forEach((el, i) =>
        clips(el.querySelector("p"), [drills[d.drills[i][0]]]),
      );
    all(".item", sections.at(-2)).forEach((el, i) => {
      const [title, amount] = d.strength[i];
      if (d.rounds)
        el.querySelector("p").textContent =
          (amount === d.rounds + "輪"
            ? "每輪 1 組"
            : amount.replace(/^\d+輪，/, "").replace(/^每側/, "每輪每側")) +
          "｜" +
          d.strength[i][2];
      const ids = strengthMoves(title);
      if ((d.capacityDay || d.strengthProfile) && ids[0] === "rdl") ids.push("slowRdl");
      clips(el.querySelector("p"), ids);
      if (d.day === "三" && !d.priorDrills && (i === 3 || i === 5)) {
        const alt = document.createElement("div");
        alt.innerHTML =
          "<p>" +
          (i === 3
            ? "教練選配 · 上午投擲量低且肩肘無不適時，可用輕藥球側拋每側 3 次取代轉體。"
            : "教練選配 · 可用單側負重站立每側 15 秒取代鳥狗式。") +
          "每組擇一，在完成量註明，不加組。</p>";
        clips(alt.firstChild, [i === 3 ? "sideToss" : "suitcase"]);
        el.querySelector(".clips").after(alt);
      }
      if (d.rounds) {
        const labels = previousPairs[d.date]?.[i];
        if (
          labels &&
          rec("revision" + i) !== "winter3" &&
          [0, 1, 2].some((j) =>
            ["s", "kg", "sr"].some((k) => rec(k + i + "-" + j)),
          )
        ) {
          const old = document.createElement("small");
          old.textContent =
            "修訂前此站為「" +
            labels +
            "」。原欄位沿用，舊紀錄依當時課表解讀。";
          el.querySelector("h3").after(old);
        }
      }
      if (d.rounds === 2) {
        const oldDone = rec("s" + i + "-2"),
          oldLoad = rec("kg" + i + "-2"),
          oldRpe = rec("sr" + i + "-2");
        if (oldDone || oldLoad || oldRpe) {
          const history = document.createElement("details");
          history.innerHTML =
            "<summary>歷史紀錄 · 第 3 輪（不計進度）</summary>";
          const detail = document.createElement("p");
          detail.textContent = [
            oldDone ? "已勾選" : "未勾選",
            "重量／完成量 " + (oldLoad || "—"),
            "RPE " + (oldRpe || "—"),
          ].join(" · ");
          history.append(detail);
          el.append(history);
        }
      }
      if (circuit) {
        const former = {
          單腳臀橋: "每側10次",
          牆面肩胛伏地挺身: "10次",
          側棒式: "每側30秒",
          側棒式轉體: "每側8次",
          死蟲式: d.day === "六" || d.priorDrills || d.strengthRevision === "swap0101" ? "每側10次" : "每側8次",
        }[title];
        if (former)
          el.querySelector("h3").insertAdjacentHTML(
            "afterend",
            '<small class="dose">原量 ' +
              former +
              "　→　" +
              amount +
              "／輪</small>",
          );
      }
      all(".record", el).forEach((row, j) => {
        if (circuit || d.rounds) {
          row.dataset.round = j + 1;
          const field = row.querySelector("[data-k^=kg]");
          field.placeholder = field.ariaLabel =
            "第" + (j + 1) + (d.rounds ? "輪重量／完成量" : "輪完成量");
          row.dataset.label = "第 " + (j + 1) + " 輪";
          row.classList.add("roundRecord");
        }
        row.querySelector("input").ariaLabel =
          "完成第" +
          (i + 1) +
          "站第" +
          (j + 1) +
          (circuit || d.rounds ? "輪" : "組");
      });
    });
    if (d.run?.sets === 2 && !d.run.plannedSets) {
      const group = all(".run-group")[1];
      group.dataset.extra = "1";
      group.querySelector("h3").append("（依疲勞調整）");
    }
  }
  if (!store) $("status").textContent = "讀取失敗，已保護原紀錄";
  if (!store) {
    $("export").disabled = true;
    $("warning").hidden = false;
  }
  progress();
  highlight();
}
function progress(checkedNow = false) {
  let list = all("#view [type=checkbox]"),
    base = list.filter((e) => !e.closest("[data-extra]")),
    done = base.filter((e) => e.checked).length,
    extra = list.filter((e) => e.checked).length - done;
  if (current.rounds || current.strNote?.includes("輪"))
    base.sort(
      (a, b) =>
        Number(a.closest(".record")?.dataset.round || 0) -
        Number(b.closest(".record")?.dataset.round || 0),
    );
  if (current.rounds)
    all("#rounds button").forEach((b, i) => {
      const count = all('[data-round="' + (i + 1) + '"] input:checked').length;
      b.textContent = "第 " + (i + 1) + " 輪 · " + count + "/7";
      b.classList.toggle("finished", count === current.strength.length);
    });
  $("progress").textContent = list.length
    ? done + " / " + base.length + (extra ? " +" + extra : "")
    : "休息日";
  $("progress").title = "基礎完成數／基礎總數 ＋ 選做完成數";
  $("bar").style.setProperty(
    "--done",
    (base.length ? (100 * done) / base.length : 0) + "%",
  );
  window.TrainingCompanion?.sync(current, base, list, checkedNow);
  $("resume").textContent = done === base.length ? "寫紀錄" : "下一項";
  $("resume").onclick = () => {
    const e = base.find((e) => !e.checked);
    all(".target").forEach((r) => r.classList.remove("target"));
    e?.closest(".runrow,.record")?.classList.add("target");
    (e?.closest(".runrow,.item") || all(".panel").at(-1)).scrollIntoView();
  };
}
function highlight() {
  let panels = all("#view .panel");
  let s =
    panels.filter((p) => p.getBoundingClientRect().top < 165).at(-1) ||
    panels[0];
  for (const p of panels) p.tab?.classList.toggle("on", s === p);
}
addEventListener("scroll", highlight, { passive: true });
let duration = 60000,
  left = duration,
  end = 0;
function format(ms) {
  let n = Math.ceil(ms / 1000);
  return [Math.floor(n / 60), n % 60]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
}
function tick() {
  if (end) {
    left = Math.max(0, end - Date.now());
    if (!left) {
      end = 0;
      navigator.vibrate?.([200, 100, 200]);
    }
  }
  window.TrainingCompanion?.setRest(Boolean(end));
  $("clock").textContent = left ? "◷ " + format(left) : "時間到";
  $("big").textContent = format(left);
  $("toggle").textContent = $("start").textContent = end
    ? "暫停"
    : left === 0
      ? "重來"
      : left === duration
        ? "開始"
        : "繼續";
}
function setTime(n) {
  duration = left = n * 1000;
  end = 0;
  $("seconds").value = n;
  all("#times button").forEach((b) =>
    b.classList.toggle("on", b.dataset.time == n),
  );
  tick();
}
for (const n of [20, 30, 35, 45, 60, 78, 90, 120, 180, 240, 300, 360, 480]) {
  let b = document.createElement("button");
  b.textContent = n < 100 ? n + " 秒" : n / 60 + " 分";
  b.dataset.time = n;
  b.onclick = () => setTime(n);
  $("times").append(b);
}
$("seconds").onchange = (e) =>
  setTime(Math.min(5999, Math.max(1, Math.round(+e.target.value) || 1)));
$("clock").onclick = () => {
  $("hint").textContent =
    current.level === "休息"
      ? "今天完全休息。"
      : (current.run?.repTargets ? "三步跑休 90 秒、兩步跳休 2 分鐘、120m 趟間休 4 分鐘" : current.run?.rest || current.drills.map((x) => x[1]).join("、")) +
        "。" +
        current.strNote;
  $("timer").showModal();
};
$("reset").onclick = () => setTime(duration / 1000);
$("toggle").onclick = $("start").onclick = () => {
  tick();
  end = end ? 0 : Date.now() + (left || duration);
  tick();
};
function dayTimer() {
  setTime(
    current.run?.repTargets ? current.run.repRestSeconds : current.run?.shoe === "釘鞋"
      ? 360
      : current.capacityDay || current.run?.rest === "90秒"
        ? current.run?.repRestSeconds ?? 90
        : current.drills?.[0][1].includes("90秒")
          ? 90
          : 60,
  );
}
setInterval(tick, 200);
document.addEventListener("visibilitychange", tick);
addEventListener("hashchange", () => {
  render();
  scrollTo(0, 0);
  dayTimer();
});
addEventListener("storage", (e) => {
  if (!privateMode && e.key === key && e.newValue) {
    try {
      store = JSON.parse(e.newValue);
      render();
    } catch {}
  }
});
render();
dayTimer();
startJournal();
let
  request,
  serial = 0;
const characterKey="winter-character-era-v1";
const eraNames={student:"學生時期・墨鏡",teacher:"成年時期・眼罩",unmasked:"成年時期・無眼罩"};
let selectedEra="unmasked";
try {const saved=localStorage.getItem(characterKey); if(saved in eraNames) selectedEra=saved;}catch{}
function setEra(era){
  if(!(era in eraNames)) return;
  selectedEra=era;
  try{localStorage.setItem(characterKey,era)}catch{}
  $("demoEra").value=era;
  window.TrainingCompanion?.setEra(era);

}
setEra(selectedEra);
$("demo").onclose = () => {
  if($("demo").open)return;
  serial++;
  cancelAnimationFrame(request);
  window.onresize=null;
};
function showMove(id) {
  if(moves[id]&&window.TrainingCompanion?.showMove)return window.TrainingCompanion.showMove(id,moves[id],()=>openMotion(id));
  return openMotion(id);
}
async function openMotion(id) {
  const token = ++serial;
  const [name, cue, safe] = moves[id];
  $("name").textContent = name;
  $("cue").textContent = cue;
  $("safe").textContent = safe;
  window.renderEvidence?.(id);
  const syncEra=()=>{
    for(const b of all("#eraTabs button"))b.setAttribute("aria-pressed",String(b.dataset.era===selectedEra));
    const flat=$("flatGuide");
    flat.hidden=!window.GOJO_GUIDES?.[id]?.variants?.[selectedEra];
    flat.onclick=()=>{$("demo").close();window.TrainingCompanion.showMove(id,moves[id],()=>openMotion(id))};
  };
  let ready=false,film,version=0,lastFrame=-1;
  const changeEra=e=>{setEra(e);syncEra();loadFilm()};
  $("demoEra").onchange=()=>changeEra($("demoEra").value);
  for(const b of all("#eraTabs button"))b.onclick=()=>changeEra(b.dataset.era);
  syncEra();
  $("demo").showModal();
  $("demo").scrollTop = 0;
  $("stage").setAttribute("role","img");
  const canvas=$("movie");
  $("shoeKey").hidden = true;
  let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches,
    slow = false,
    loop = true,

    t = playing ? 0 : 0.4,
    last = performance.now();

  const [, seconds, marks] = lessons[id];
  const stops = marks.split("|").map((mark) => {
    let [n, label] = mark.split(" ");
    return { time: Number(n) / 100, label };
  });
  const tips = checkpoints[id].split("|");
  const poses = $("poses");
  poses.replaceChildren();
  let currentPose = -1;
  for (const { time, label } of stops) {
    const button = document.createElement("button");
    button.textContent = label;
    button.title = "停格查看「" + label + "」";
    button.onclick = () => {
      playing = false;
      t = time;
      draw();
      sync();
    };
    poses.append(button);
  }
  $("moment").textContent = "";
  $("focusCue").textContent = "點選下方階段即可停格";
  function updatePose() {
    let active = 0;
    const duration = { pogo: 1 / 3, quick: 0.5, mini: 0.5 }[id] || 1;
    const clock = t % duration;
    const position = duration === 1 ? t : clock;
    for (let i = 1; i < stops.length; i++)
      if (position >= (stops[i - 1].time + stops[i].time) / 2) active = i;
    if (active !== currentPose) {
      currentPose = active;
      $("focusCue").textContent = tips[active];
      Array.from(poses.children).forEach((b, i) =>
        b.setAttribute("aria-pressed", String(i === active)),
      );
    }
    const caption = (playing ? "" : "停格 · ") + stops[active].label;
    if ($("moment").textContent !== caption) $("moment").textContent = caption;
  }
  function sync() {
    updatePose();
    $("play").textContent = playing ? "暫停" : t >= 1 ? "重播" : "播放";
    $("slow").classList.toggle("on", slow);
    $("loop").classList.toggle("on", loop);
    $("slow").setAttribute("aria-pressed",slow);
    $("loop").setAttribute("aria-pressed",loop);
  }
  const draw = () => {
    if(!ready)return;
    const f=t;
    if(lastFrame!==f){
      Cel.paint(canvas,film,t);
      lastFrame=f;
    }
    updatePose();
    $("seek").value = t * 1000;
  };
  let holdUntil = 0;
  const resetClip = [
    "jav",
    "shot",
    "chest",
    "over",
    "high",
    "broad",
    "box",
    "hurdle",
    "three",
    "two",
    "sideToss",
    "approach",
    "returnRun",
    "accel",
    "switchRun",
    "ytw",
    "press",
  ].includes(id);
  const animate = (now) => {
    if (token !== serial || !$("demo").open) return;
    if (ready && playing && now >= holdUntil) {
      if (t === 1 && loop) {
        t = 0;
        holdUntil = 0;
      }
      t += (Math.min(0.1, (now - last) / 1000) * (slow ? 0.5 : 1)) / seconds;
      if (t >= 1) {
        if (loop) {
          if (resetClip) {
            t = 1;
            holdUntil = now + 550;
          } else t %= 1;
        } else {
          playing = false;
          t = 1;
          sync();
        }
      }
      draw();
    }
    last = now;
    request = requestAnimationFrame(animate);
  };
  const controls = all("#demo .controls button,#seek,#poses button");
  async function loadFilm(){
    const v=++version;
    ready=false;
    canvas.hidden=true;
    $("movieStatus").textContent="載入動畫中…";
    $("chapter").textContent=Cel.scenes[selectedEra];
    $("shoeKey").hidden=true;
    controls.forEach(b=>b.disabled=true);
    try{
      const clip=await Cel.load(id,selectedEra);
      if(v!==version||serial!==token||!$("demo").open)return;
      film=clip;
      ready=true;
      $("stage").setAttribute("aria-label",eraNames[selectedEra]+" · "+name+" · "+Cel.scenes[selectedEra]);
      $("movieStatus").textContent="";
      $("shoeKey").hidden=canvas.hidden=false;
      controls.forEach(b=>b.disabled=false);
      resize();
      last=performance.now();
    }catch{
      if(v===version&&serial===token)$("movieStatus").textContent="無法載入動畫，請點選造型重試。";
    }
  }
  function resize(){
    if(!ready||token!==serial||!$("demo").open)return;
    canvas.width=Math.round(640*$("stage").clientWidth/$("stage").clientHeight);
    canvas.height=640;lastFrame=-1;draw();
  }
  $("play").onclick = () => {
    holdUntil = 0;
    if (t >= 1 && !playing) t = 0;
    playing = !playing;
    sync();
  };
  $("slow").onclick = () => {
    slow = !slow;
    sync();
  };
  $("loop").onclick = () => {
    loop = !loop;
    sync();
  };
  $("seek").oninput = (e) => {
    playing = false;
    holdUntil = 0;
    t = e.target.value / 1000;
    draw();
    sync();
  };
  for(const step of [-1,1]) $(step<0?"prevFrame":"nextFrame").onclick=()=>{
    t=Math.max(0,Math.min(film.steps,Math.round(t*film.steps)+step))/film.steps;
    playing=false;holdUntil=0;draw();sync();
  };
  window.onresize=resize;
  sync();
  request = requestAnimationFrame(animate);
  await loadFilm();
}

// Keep the exercise viewer and the character selector on the same era.
document.addEventListener("companion-era", (event) => {
  selectedEra=event.detail;
  $("demoEra").value=selectedEra;

});

