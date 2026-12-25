function createJournal(state, days, esc, render) {
  const key = "nihon-university-history-v2";
  let book = { entries: {}, date: "" },
    blocked = false;
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (data) {
      if (!data.entries) throw Error();
      book = data;
    }
  } catch {
    blocked = true;
  }
  const tr = (zh, ja) => (state.lang === "ja" ? ja : zh);
  const dayOf = (date) =>
    "日一二三四五六"[new Date(date + "T12:00:00").getDay()];
  const id = () =>
    [
      book.date,
      state.week,
      state.day,
      state.day === "三" ? state.specialty : "",
    ].join("|");
  const row = () => (book.entries[id()] ??= { done: {}, fields: {} });
  const done = () => (book.date ? row().done : state.done);
  function save() {
    try {
      if (blocked) throw Error();
      localStorage.setItem(key, JSON.stringify(book));
    } catch {
      blocked = true;
      warn();
    }
  }
  function warn() {
    document.getElementById("journalError").hidden = false;
  }
  function shift(day) {
    if (!book.date) return;
    const d = new Date(book.date + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + days.indexOf(day) - days.indexOf(state.day));
    book.date = d.toISOString().slice(0, 10);
  }
  function field(k, label, type = "text", extra = "") {
    return (
      '<input data-log="' +
      esc(k) +
      '" type="' +
      type +
      '" ' +
      extra +
      ' aria-label="' +
      label +
      '" placeholder="' +
      label +
      '" value="' +
      esc(row().fields[k] || "") +
      '">'
    );
  }
  function exercise(k) {
    return (
      '<div class="pair">' +
      field(k, tr("實際次數／重量／秒數", "実績・回数／重量／秒数")) +
      field(k + "-rpe", "RPE 1–10", "number", 'min="1" max="10"') +
      "</div>"
    );
  }
  function list() {
    const select = document.getElementById("savedDays");
    select.replaceChildren(
      new Option(tr("回看已儲存紀錄", "保存した記録を見る"), ""),
    );
    for (const k of Object.keys(book.entries).sort().reverse()) {
      const e = book.entries[k],
        count = Object.values(e.done).filter(Boolean).length;
      if (!count && !Object.values(e.fields).some(Boolean)) continue;
      const [date, week, day, sport] = k.split("|");
      const label =
        {
          long: tr("跳遠／三級跳遠", "走幅跳・三段跳"),
          high: tr("跳高", "走高跳"),
          pole: tr("撐竿跳", "棒高跳"),
        }[sport] || "";
      select.add(
        new Option(
          [
            date || tr("未註日期", "日付なし"),
            week + "週",
            tr("週" + day, "月火水木金土日"[days.indexOf(day)] + "曜"),
            label,
            date ? "✓ " + count : "",
          ].join(" "),
          k,
        ),
      );
    }
  }
  function panel() {
    if (blocked) warn();
    const host = document.getElementById("journal");
    host.innerHTML =
      '<div class="journalTop"><strong>' +
      tr("歷史訓練紀錄", "トレーニング履歴") +
      '</strong><a href="./shanghai-winter-2026-12-25/">' +
      tr("上海冬訓 →", "上海冬季練習 →") +
      "</a></div><label>" +
      tr("訓練日期", "練習日") +
      '<input type="date" id="logDate" value="' +
      esc(book.date) +
      '"></label><select aria-label="' +
      tr("回看紀錄", "履歴") +
      '" id="savedDays"></select><button id="legacy">' +
      tr("查看未註日期的舊紀錄", "日付なしの旧記録を見る") +
      "</button><small>" +
      (book.date
        ? tr(
            "請依當日課表選 A 或 B 週。切換星期會一併調整日期。",
            "A・B週を選択してください。曜日を変えると日付も変わります。",
          )
        : tr(
            "目前顯示舊版勾選。選擇日期後另存新紀錄。",
            "旧チェックを表示中。日付を選ぶと別に保存します。",
          )) +
      "</small>";
    list();
    function open(date) {
      book.date = date;
      if (date) state.day = dayOf(date);
      save();
      render();
    }
    host.querySelector("#logDate").onchange = (e) => open(e.target.value);
    host.querySelector("#legacy").onclick = () => open("");
    host.querySelector("#savedDays").onchange = (e) => {
      if (!e.target.value) return;
      const [date, w, d, s] = e.target.value.split("|");
      state.week = w;
      state.day = d;
      if (s) state.specialty = s;
      open(date);
    };
    document.getElementById("resetAll").hidden = true;
    document.getElementById("resetCopy").textContent = tr(
      "只清除目前課表的勾選，保留填寫內容與其他日期。",
      "現在のチェックのみを解除します。入力内容と別の日付は残ります。",
    );
    document.getElementById("resetDay").textContent = tr(
      "清除本日勾選",
      "チェックを解除",
    );
  }
  function footer() {
    return (
      '<section class="journal"><strong>' +
      tr("訓練紀錄", "練習記録") +
      '</strong><div class="pair">' +
      field("minutes", tr("實際分鐘", "練習時間（分）"), "number", 'min="0"') +
      field("rpe", "RPE 1–10", "number", 'min="1" max="10"') +
      "</div><label>" +
      tr("教練／選手備註", "メモ") +
      '<textarea data-log="notes">' +
      esc(row().fields.notes || "") +
      "</textarea></label><small>" +
      tr(
        "自動儲存於此瀏覽器，換裝置前請匯出。",
        "このブラウザに自動保存します。端末変更前に書き出してください。",
      ) +
      '</small><button id="backup">' +
      tr("匯出本機紀錄 JSON", "記録を書き出す JSON") +
      "</button></section>"
    );
  }
  document.addEventListener("input", (e) => {
    const k = e.target.dataset.log;
    if (k) {
      row().fields[k] = e.target.value;
      save();
      list();
    }
  });
  document.addEventListener("click", (e) => {
    if (e.target.id === "backup") {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify({ state, book }, null, 2)], {
          type: "application/json",
        }),
      );
      a.download = "nihon-history.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
  });
  if (book.date) state.day = dayOf(book.date);
  return { save, done, shift, exercise, panel, footer, warn };
}
