// Competition clips are linked, never embedded. The training log stays on this origin.
(() => {
  const tokyo = "https://www.youtube.com/watch?v=664vtU8LSPU&t=";
  const budapest = "https://www.youtube.com/watch?v=1iVs40pb9Sg&t=";
  const wa = "https://images.worldathletics.org/image/private/fl_attachment/prd/";
  const sprint = [
    "先看著地後髖部如何通過支撐腳，再看腳跟回收與對側膝前擺。轉播是 200 公尺比賽，動畫放慢了動作。",
    [tokyo + "96s", "東京 2025 · 200 m · 1:36"],
    [budapest + "55s", "布達佩斯 2023 · 200 m · 0:55"],
    [wa + "ssjsmptvaqnkqhwx0mut.pdf", "倫敦 2017 · 女子 100 m 支撐時間"]
  ];
  const sources = {
    sprint,
    accel: ["觀察加速後逐漸抬身與換腳。此處只借用途中跑的擺動順序，沒有重建起跑器動作。", ...sprint.slice(1)],
    tempo: ["僅參考支撐與回收的順序。容量間歇依課表配速，勿模仿決賽速度。", ...sprint.slice(1)],
    returnRun: ["只參考跑進的換腳順序。過線後減速是課表練習，請預留緩衝距離。", ...sprint.slice(1)],
    hurdle: [
      "看前導膝帶動小腿、後腿屈膝外展及下欄接跑。研究的前後距離比例是群體觀察，練習欄高與步點由教練決定。",
      [tokyo + "8s", "東京 2025 · 100 m 欄 · 0:08"],
      ["https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2021.704308/full", "世界級男女跨欄選手的過欄分析"]
    ],
    approach: [
      "觀察倒數第二步接最後一步的節奏。動畫只示範近板助跑，勿照搬其他選手的步幅。",
      [tokyo + "117s", "東京 2025 · Hall 跳遠 · 1:57"],
      [wa + "cvpxurpbelipcf9uwrgn.pdf", "柏林 2009 · 七項全能跳遠末三步"]
    ],
    high: [
      "留意起跳腳落地、承重微屈再伸展，配合擺膝、雙臂上帶。示範採雙臂擺動，僅呈現起跳段。",
      [tokyo + "42s", "東京 2025 · Hall 跳高 · 0:42"],
      [budapest + "27s", "布達佩斯 2023 · Johnson-Thompson 跳高 · 0:27"],
      [null, "研究｜倫敦 2017 · 女子跳高報告表 10，起跳腿膝角"],
      ["https://www.worldathletics.org/en/organisation/documents/research-centre", "世界田總研究中心 · 報告目錄"]
    ],
    jav: [
      "先觀察左腳建立支撐，再看髖胸轉動、肘領手及出手後收步。槍身傾角與飛行方向分開呈現。",
      [tokyo + "130s", "東京 2025 · Hall 標槍 · 2:10"],
      [null, "研究｜倫敦 2017 · 女子標槍報告第 27 頁，出手方向與槍身角度"],
      ["https://www.worldathletics.org/en/organisation/documents/research-centre", "世界田總研究中心 · 報告目錄"]
    ],
    shot: [
      "保持球靠頸，先蹬轉再伸臂。影片包含完整比賽技術，示範僅取最後推球段，省略滑步與換腳。",
      [tokyo + "64s", "東京 2025 · Hall 鉛球 · 1:04"],
      [budapest + "37s", "布達佩斯 2023 · Johnson-Thompson 鉛球 · 0:37"],
      [wa + "yjnthqslvuuxsjxqgnbe.pdf", "伯明罕 2018 · 室內女子鉛球出手分析"]
    ]
  };
  const drills = window.drillSources || {};
  Object.assign(sources, drills);
  window.renderEvidence = (id) => {
    const box = document.getElementById("evidence");
    box.open = false;
    box.hidden = !sources[id];
    box.replaceChildren();
    if (box.hidden) return;
    const [note, ...links] = sources[id];
    const summary = document.createElement("summary");
    summary.textContent = drills[id] ? "教學影片與研究依據" : "比賽片段與研究依據";
    const text = document.createElement("p");
    text.textContent = note;
    box.append(summary, text);
    for (const [href, label] of links) {
      if (!href) {
        const citation = document.createElement("p");
        citation.textContent = label;
        box.append(citation);
        continue;
      }
      const a = document.createElement("a");
      a.href = href;
      a.rel = "noopener noreferrer";
      a.target = "_blank";
      a.textContent = label + " ↗";
      box.append(a);
    }
    const small = document.createElement("small");
    small.textContent = drills[id] ? "動畫為動作示意。影片取樣用於對照姿勢和順序，研究可能採用不同族群與器材。重量與次數依課表。": "轉播用於比對動作先後。研究來自不同賽事，數值不代表個人目標。";
    box.append(small);
  };
})();
