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
  if (!privateMode) return;
  $("past").closest(".diary").querySelector("a").href = publicURL;
  $("export").previousElementSibling.textContent =
    "私人紀錄只供獲授權的帳號共用。編輯後按「上傳當日」儲存至雲端，草稿僅保留在此分頁。";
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
async function upload() {
  const date = current.date;
  if (
    !loaded ||
    busy.has(date) ||
    !store[date] ||
    !Object.keys(store[date]).length
  )
    return say("請先填寫當日紀錄。");
  const snapshot = JSON.stringify(store[date]);
  busy.add(date);
  $("save").disabled = true;
  say("正在上傳 " + date);
  try {
    const res = await fetch("/api/winter", {
      method: "PUT",
      headers: { "Content-Type": "application/json", "X-Winter": "1" },
      body: JSON.stringify({
        date,
        revision: versions[date] || 0,
        fields: store[date],
      }),
    });
    if (res.status === 409)
      return say(
        date +
          " 已有較新的雲端版本。請先匯出草稿，再到雲端紀錄重讀當日。此次沒有覆蓋雲端。",
      );
    if (!res.ok) throw Error();
    const data = await res.json();
    if (!Number.isInteger(data.revision)) throw Error();
    versions[date] = data.revision;
    if (snapshot === JSON.stringify(store[date])) {
      pending.delete(date);
      sessionStorage.removeItem("draft-" + date);
      say(date + " 已上傳至私人雲端");
    } else {
      sessionStorage.setItem(
        "draft-" + date,
        JSON.stringify({ fields: store[date], revision: data.revision }),
      );
      say("仍有新修改，請再次上傳。");
    }
  } catch {
    say("無法確認上傳結果，請保留草稿並檢查登入與網路。");
  } finally {
    busy.delete(date);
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
function archiveView(d) {
  const runs = d?.runs || [],
    valid = runs.filter((r) => Number(r.time) > 0);
  const mean = (rs) =>
    rs.length
      ? (rs.reduce((s, r) => s + Number(r.time), 0) / rs.length).toFixed(2) +
        " 秒"
      : "未記錄";
  const template = (rows) => rows.map(([name, plan]) => ({ name, plan }));
  let html =
    '<section class="hero"><strong>2026 / 12 / 24　週四 · 下午</strong><h2>200m 容量間歇與全身補強</h2><p>上海室內場 · 預計 150 分鐘</p>' +
    (d
      ? "<p>有效秒數 " +
        valid.length +
        " / " +
        runs.length +
        " 趟　平均 " +
        mean(valid) +
        "</p>"
      : "<p>公開版僅顯示原訂課表</p>") +
    "</section>";
  if (!privateMode)
    html += '<a href="' + privateURL + '?history=1">登入查看逐趟實績</a>';
  html +=
    "<details><summary>熱身 · 20 分鐘</summary>" +
    planRows(d?.warm || template(warmTemplate)) +
    "</details><h3>200m × 6 趟 × 2 組 · 30 分鐘</h3><p>預定趟休 90 秒，組休 5 分鐘</p>";
  for (let i = 1; i <= 2; i++) {
    const rs = runs.filter((r) => r.set === i);
    html +=
      "<h3>第 " +
      i +
      " 組 · 目標 " +
      (i === 1 ? "36–37" : "35–36") +
      " 秒</h3>";
    if (d)
      html +=
        "<p>實跑平均 " +
        mean(rs.filter((r) => Number(r.time) > 0)) +
        '</p><div class="splits">' +
        rs
          .map(
            (r) =>
              "<div>第 " +
              esc(r.rep) +
              " 趟<b>" +
              (Number(r.time) > 0
                ? Number(r.time).toFixed(2) + " 秒"
                : "未記錄") +
              "</b>" +
              esc(
                [
                  r.rpe && "RPE " + r.rpe,
                  r.hr && r.hr + " bpm",
                  r.rest && "休 " + r.rest + " 秒",
                  r.note,
                ]
                  .filter(Boolean)
                  .join(" · "),
              ) +
              "</div>",
          )
          .join("") +
        "</div>";
  }
  html +=
    "<p>恢復補水 10 分鐘 · 專項技術 45 分鐘</p><details><summary>全身補強 · 35 分鐘 · 3 輪</summary><p>站間休息 20–30 秒，輪間 2 分鐘</p>" +
    planRows(d?.strength || template(strengthTemplate)) +
    "</details><p>收操 10 分鐘</p>";
  if (d) {
    for (const [k, label] of Object.entries({
      actualMinutes: "實際分鐘",
      actualRpe: "課後 RPE",
      warmNote: "熱身",
      runNote: "跑步",
      recoveryNote: "恢復",
      techNote: "技術",
      strengthNote: "補強",
      coolNote: "收操",
      coachNote: "教練備註",
      next: "下次安排",
    }))
      if (d[k]) html += "<p>" + label + " ｜ " + esc(d[k]) + "</p>";
    html += '<a href="/journal.html">查看完整原始紀錄及編輯</a>';
  }
  html +=
    '<h3>其他歷史課表</h3><a href="' + publicURL + '">日本大學 A／B 週</a>';
  $("archiveBody").innerHTML = html;
}
async function openArchive() {
  $("book").querySelector("h2").textContent = "歷史課表";
  $("archiveBody").textContent = "讀取中…";
  if (!$("book").open) $("book").showModal();
  $("book").scrollTop = 0;
  if (!privateMode) return archiveView();
  try {
    const res = await fetch("/api/journal", { cache: "no-store" });
    if (!res.ok) throw Error();
    const d = (await res.json()).records.find(
      (r) => r.id === "2026-12-24-afternoon",
    );
    if (!d) throw Error();
    if ($("book").querySelector("h2").textContent === "歷史課表")
      archiveView(d);
  } catch {
    $("archiveBody").textContent =
      "無法讀取 12/24 原始紀錄，請確認登入及連線後重試。";
  }
}
function manage() {
  $("book").querySelector("h2").textContent = "私人紀錄";
  $("archiveBody").innerHTML = privateMode
    ? '<p>目前只向指定帳號開放。每次編輯後，請按「上傳當日」。重新整理可取得另一台裝置上傳的版本。</p><button id="sendDay">上傳當日</button><button id="reloadCloud">重新整理</button><h3>帶入舊裝置紀錄</h3><p>選取從公開版匯出的 JSON。只帶入尚無資料的日期，核對後逐日上傳。</p><button id="pickLog">選取本機 JSON</button><input hidden type="file" id="fileLog" accept=".json,application/json"><p id="fileStatus" role="status"></p><div id="pending"></div>'
    : '<p>公開課表的輸入只存在這台裝置。登入私人版後，選手與教練可用相同課表上傳及查看成績。</p><a href="' +
      privateURL +
      "#" +
      current.date +
      '">登入私人版</a><h3>移轉這台裝置的舊紀錄</h3><p>先匯出檔案，再到私人版的「雲端紀錄」選取本機 JSON。檔案含私人紀錄，請妥善保管。</p><button id="backup">匯出本機 JSON</button>';
  $("book").showModal();
  $("book").scrollTop = 0;
  if (!privateMode) {
    $("backup").onclick = () => $("export").click();
    return;
  }
  $("sendDay").disabled = !loaded || busy.has(current.date);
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
      let count = 0;
      for (const { date } of days) {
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
  $("archive").onclick = openArchive;
  $("cloud").onclick = manage;
  if (location.hash === "#history" || location.search === "?history=1")
    openArchive();
  if (!privateMode) return;
  $("cloud").textContent = "雲端紀錄";
  say("正在讀取私人紀錄…");
  try {
    const res = await fetch("/api/winter", { cache: "no-store" });
    if (!res.ok) throw Error();
    for (const r of await res.json()) {
      store[r.date] = r.fields;
      versions[r.date] = r.revision;
    }
    for (const { date } of days) {
      const local = JSON.parse(
        sessionStorage.getItem("draft-" + date) || "null",
      );
      if (!local) continue;
      store[date] = local.fields;
      versions[date] = local.revision;
      pending.add(date);
    }
    loaded = true;
    render();
    say(
      pending.size
        ? "已恢復分頁草稿，請核對後上傳。"
        : "私人版 · 編輯後按「上傳當日」與授權帳號共用",
    );
  } catch {
    say("無法讀取雲端，已暫停編輯。請確認登入並重新整理。");
  }
}
