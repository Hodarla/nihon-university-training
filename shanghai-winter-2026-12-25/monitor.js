// Coaching prompts only. Missing answers cannot produce a green signal.
const ratings = [
  ["quality", "睡眠品質", true],
  ["energy", "訓練意願", true],
  ["fatigue", "整體疲勞"],
  ["legs", "腿部痠痛"],
  ["shoulder", "肩膀疲勞"],
  ["ankle", "足踝不適"],
];
function readiness(v) {
  const reasons = [],
    watch = [];
  const hours = Number(v.sleep);
  let complete =
    v.alert === "no" &&
    v.sleep != null &&
    v.sleep !== "" &&
    Number.isFinite(hours) &&
    hours >= 0 &&
    hours <= 24 &&
    ["yes", "no"].includes(v.rested);
  if (v.rested === "no") watch.push("睡眠不足");
  if (v.sleep != null && v.sleep !== "" && hours === 0) reasons.push("未睡眠");
  for (const [k, label, positive] of ratings) {
    const n = Number(v[k]);
    if (!Number.isInteger(n) || n < 1 || n > 5) {
      complete = false;
      continue;
    }
    const severity = positive ? 6 - n : n;
    if (severity === 5) reasons.push(label);
    else if (severity === 4) watch.push(label);
  }
  let level =
    v.alert === "yes"
      ? "red"
      : reasons.length || watch.length >= 2
        ? "orange"
        : watch.length
          ? "yellow"
          : complete
            ? "green"
            : "pending";
  return { level, complete, reasons: reasons.concat(watch) };
}
function monitorHTML() {
  const pick = (k, label, choices) =>
    "<label>" +
    label +
    '<select data-k="' +
    k +
    '"><option value="">請選擇</option>' +
    choices
      .map(
        ([value, name]) =>
          '<option value="' +
          value +
          '" ' +
          (String(rec(k)) === String(value) ? "selected" : "") +
          ">" +
          name +
          "</option>",
      )
      .join("") +
    "</select></label>";
  const num = (k, label, max) =>
    "<label>" +
    label +
    '<input type="number" min="0" max="' +
    max +
    '" step="any" inputmode="decimal" data-k="' +
    k +
    '" value="' +
    esc(rec(k)) +
    '" placeholder="未填"></label>';
  return `<section class="panel wellness"><h2>每日運動科學監控</h2><div id="signal" role="status" aria-live="polite"></div>
 <details id="survey"><summary>填寫今日狀態 · 起床後或訓練前</summary>
 ${pick("alert", "有疼痛、暈眩、動作異常或其他警訊嗎？", [
   ["no", "沒有"],
   ["yes", "有，停止相關訓練"],
 ])}
 <div class="wellGrid">${num("sleep", "睡眠時數（0–24）", 24)}${pick(
   "rested",
   "睡眠是否足夠？",
   [
     ["yes", "足夠"],
     ["no", "不足"],
   ],
 )}</div>
 <div class="wellGrid">${ratings
   .map(([k, label, pos]) =>
     pick(
       k,
       label,
       (pos
         ? ["很差", "偏低", "普通", "良好", "很好"]
         : ["無", "輕微", "中等", "明顯", "嚴重"]
       ).map((x, i) => [i + 1, i + 1 + " · " + x]),
     ),
   )
   .join("")}</div>
 <details><summary>CMJ 反向跳 · 選填</summary><p>只記錄已測得的跳高。固定熱身、設備與擺臂方式，休息日和有不適時不加測。與個人平常範圍比較，不以固定降幅判燈。</p>
 <div class="wellGrid jumps">${[1, 2, 3].map((i) => num("cmj" + i, "第 " + i + " 次 (cm)", 200)).join("")}</div><p id="jumpStats"></p></details>
 <label>調整決定或需告知教練的狀況${input("decision", "例如取消跳箱、減輕負荷")}</label>
 <p class="privacy">只存於此瀏覽器，匯出檔包含這些資料。共用裝置請留意隱私。</p></details>
 <details><summary>燈號規則與近期紀錄</summary>
 <p>睡眠不足，或疲勞／痠痛／不適達 4、睡眠品質／意願為 2，任一項亮黃燈。兩項以上、整夜未睡或任一量表達最差一級，亮橘燈。自報警訊優先亮紅燈。資料填齊且未觸發提醒才亮綠燈。</p>
 <p>這是教練調整提示，不能代替診斷或參訓許可。燈號不會更改課表與完成紀錄。</p><div id="recent"></div></details></section>`;
}
const instructions = {
  pending: ["待填", "請先填寫睡眠、六項評分和警訊。"],
  green: ["綠燈 · 照計畫", "依熱身反應執行，維持動作品質。"],
  yellow: ["黃燈 · 減量", "先取消爆發配對、降低重量，容量跑不追加選做組。"],
  orange: [
    "橘燈 · 明顯疲勞",
    "先與教練確認。暫停高速跑和跳躍，視恢復只留輕量主動作，省略輔助站。",
  ],
  red: ["紅燈 · 停止", "停止相關訓練及測跳，告知教練並尋求專業評估。"],
};
function cmj(v) {
  const a = [1, 2, 3]
    .map((i) => Number(v["cmj" + i]))
    .filter((n) => n > 0 && n <= 200);
  return a.length === 3
    ? (a.reduce((x, y) => x + y, 0) / 3).toFixed(1) + " cm"
    : "";
}
function updateMonitor() {
  const v = store?.[current.date] || {},
    { level, reasons, complete } = readiness(v),
    [label, advice] = instructions[level];
  const rest = current.level === "休息",
    signal = $("signal");
  signal.dataset.level = level;
  signal.closest(".panel").tab.dataset.level = level;
  const tab = signal.closest(".panel").tab;
  tab.textContent =
    level === "red"
      ? "停訓"
      : level === "orange"
        ? "確認"
        : level === "yellow"
          ? "減量"
          : "監控";
  tab.setAttribute("aria-label", "每日監控 · " + label);
  signal.innerHTML =
    "<strong>" +
    label +
    "</strong><div>" +
    (rest ? "今天完全休息，不補課。" : "") +
    (rest && !["pending", "red"].includes(level) ? "" : advice) +
    "</div><small>" +
    [
      level === "red" ? "已回報警訊" : reasons.join("、"),
      !complete && ["yellow", "orange"].includes(level) ? "仍有未填項目" : "",
    ]
      .filter(Boolean)
      .join(" · ") +
    "</small>";
  $("jumpStats").textContent = cmj(v)
    ? "三次平均 " + cmj(v)
    : "填妥三次有效高度後顯示平均。";
  const recent = days
    .filter(
      (d) =>
        d.date < current.date &&
        store?.[d.date] &&
        [
          "alert",
          "sleep",
          "rested",
          "cmj1",
          "cmj2",
          "cmj3",
          "decision",
          ...ratings.map((x) => x[0]),
        ].some((k) => store[d.date][k]),
    )
    .reverse()
    .slice(0, 7);
  $("recent").replaceChildren(
    ...recent.map((d) => {
      const row = store[d.date],
        b = document.createElement("button");
      b.textContent = [
        d.date.slice(5),
        instructions[readiness(row).level][0].split(" ·")[0],
        row.sleep && row.sleep + " h",
        cmj(row) && "CMJ " + cmj(row),
      ]
        .filter(Boolean)
        .join(" · ");
      b.onclick = () => go(d);
      return b;
    }),
  );
  if (!recent.length) $("recent").textContent = "尚無較早的監控紀錄";
}
