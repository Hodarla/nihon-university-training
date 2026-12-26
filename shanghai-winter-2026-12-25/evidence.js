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
  const trackClips = {
  "accel": [
    "看支撐腳向後推、對側手向前擺。動畫從跑動開始，逐步抬身，不示範預備起跑姿勢。",
    [
      "https://www.youtube.com/watch?v=GzZjzBm-56k&t=12s",
      "起跑後加速 · 0:12"
    ]
  ],
  "approach": [
    "看倒數第二步髖位略降，最後一步快速踩下。已減少接近板前的前傾，無須重新起跑加速。",
    [
      "https://www.youtube.com/watch?v=xZP2FNoAL8w&t=18s",
      "近板最後兩步 · 0:18"
    ]
  ],
  "high": [
    "看支撐腿由屈到伸、擺動膝上提。影片為跑跳分解，雙臂時序另看下方比賽片段。動畫只到起跳騰空。",
    [
      "https://www.youtube.com/watch?v=TIue1jR51j8&t=213s",
      "起跳支撐與擺膝 · 3:33"
    ]
  ],
  "hurdle": [
    "先看前導膝越欄，再看後腿屈膝外展與前擺。已調整過欄手臂彎曲程度。欄高與步點由教練決定。",
    [
      "https://www.youtube.com/watch?v=RSTkcaqKuzw&t=128s",
      "女子跨欄技術分析 · 2:08"
    ]
  ],
  "jav": [
    "觀察前腳支撐後，髖先轉、手仍留在後方，肘再領手向前。示範保留收步，未包含完整助跑。",
    [
      "https://www.youtube.com/watch?v=MS2QJtM1cRE&t=315s",
      "原地投擲出手 · 5:15"
    ]
  ],
  "returnRun": [
    "只看跑過白線前繼續換腳。課表不做壓線，過線後逐步縮短步幅，再走回反向起點。影片未呈現完整往返。",
    [
      "https://www.youtube.com/watch?v=2cduuswNVjQ&t=17s",
      "跑過終點 · 0:17"
    ]
  ],
  "shot": [
    "後腿推地，髖轉向前，球留在頸側至最後推伸。動畫保留雙腳支撐，不模仿競賽換腳。",
    [
      "https://www.youtube.com/watch?v=7xNgqJ0kt-Y&t=103s",
      "原地推鉛球 · 1:43"
    ]
  ],
  "sprint": [
    "只看抬身後的高速跑段，注意髖通過支撐腳與對側膝前擺。動畫不指定步長與速度。",
    [
      "https://www.youtube.com/watch?v=29xcEcWtlvI&t=3s",
      "加速後途中跑 · 0:03"
    ]
  ],
  "tempo": [
    "看彎道跑進時的放鬆擺臂與穩定軀幹。動畫減少前傾和腳跟回收高度。影片不代表本課表配速，秒數與休息依當日安排。",
    [
      "https://www.youtube.com/watch?v=Rk5kPHCrF5I&t=14s",
      "日文｜田徑場節奏跑 · 0:14"
    ]
  ]
};
  for (const [id, [note, video]] of Object.entries(trackClips)) {
    sources[id] = [note, video, ...sources[id].slice(1)];
  }
  const limits = {
  "switchRun": "三段分開看，依課表順序銜接",
  "two": "分段示意，左一步、右二步起跳，左腳落地",
  "returnRun": "影片只到過線，放慢後再走回",
  "ankle": "看站姿與勾腳，略過繞圈",
  "shrug": "本課徒手，持槓片只看聳肩時機",
  "twist": "只看斜向回升，從髖旁開始",
  "fastrow": "看槓路，快拉慢放依課表",
  "high": "只看起跳，擺臂另見比賽片段",
  "jav": "只看出手段，步法依教練指示",
  "shot": "只看推球段，不做換腳",
  "approach": "只看近板最後兩步",
  "accel": "從跑動開始看，不含起跑預備",
  "push": "雙手留在台面，推回速度依課表",
  "tempo": "只看跑姿，配速依課表",
  "quick": "第一段看向前小步，第二段只看換腳",
  "swing": "影片扶牆，站不穩時請扶固定物",
  "plank": "影片上手扶髖，動畫上手伸直",
  "jog": "只看跑姿，不套用跑步機設定",
  "slowRdl": "只對照三秒下放，停頓依課表",
  "suitcase": "只示範站穩後的持重段",
  "snap": "只對照髖折疊，站起速度依課表",
  "box": "站穩後走下箱，再做下一次",
  "three": "只看三步節奏，欄距依課表",
  "side": "只看側蹬與跟步，動畫縮短移動距離",
  "soleus": "動畫縮短停留，實做維持 30 秒",
  "sprint": "只看途中跑，不模仿影片強度"
};
  window.renderEvidence = (id) => {
    const tip = document.getElementById("compareTip");
    tip.textContent = limits[id] ? "影片對照｜" + limits[id] : "";
    tip.hidden = !limits[id];
    const box = document.getElementById("evidence");
    box.open = false;
    box.hidden = !sources[id];
    box.replaceChildren();
    if (box.hidden) return;
    const [note, ...links] = sources[id];
    const summary = document.createElement("summary");
    summary.textContent = drills[id] ? "教學影片與研究依據" : "教學影片、比賽與研究";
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
      a.referrerPolicy = "no-referrer";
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
