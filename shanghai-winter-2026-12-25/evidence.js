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
  // Separate sampled segments from the original lesson and research citations.
  const review = {
    dead: ["站直後先後送髖，槓過膝再屈膝放回。下放比起拉多留一點時間。", "https://www.youtube.com/watch?v=yPqv3ejnZvc&t=3s", "英文搜尋｜槓沿腿下降 · 0:03"],
    floor: ["雙手握距固定，底端手腕在肘上方。輕觸地面，短暫停穩後再推。", "https://www.youtube.com/watch?v=87xV_FAGzsk&t=11s", "英文搜尋｜上臂觸地與推起 · 0:11"],
    squat: ["看髖胸一起上升。動畫放慢下降，低點保持全腳掌支撐，深度依活動度。", "https://www.youtube.com/watch?v=i7J5h7BJ07g&t=3s", "英文搜尋｜背蹲起身 · 0:03"],
    front: ["觀察肘向前、胸口穩定，髖和膝一起伸展。別讓槓往手腕滾。", "https://www.youtube.com/watch?v=uYumuL_G_V0&t=12s", "英文搜尋｜前架與起身 · 0:12"],
    rdl: ["膝微彎，槓貼腿移動。下放時後送髖，到背部仍能穩定的位置就回升。", "https://www.youtube.com/watch?v=xgusDooVfKU&t=8s", "英文搜尋｜髖部回伸 · 0:08"],
    slowRdl: ["放慢下放中段的速度變化。正常播放約三秒到底，影片只對照槓路。", "https://www.youtube.com/watch?v=GR7xpdjRs50&t=6s", "英文搜尋｜離心槓路 · 0:06"],
    press: ["軀幹接近直立，短促屈膝後先蹬腿，再把槓推到肩膀上方，穩住後回架。", "https://www.youtube.com/watch?v=HKx22sWywxc&t=3s", "英文搜尋｜預蹲接推舉 · 0:03"],
    pull: ["髖膝先伸展，肘稍晚向外上帶。看先後順序，不追求拉得更高。", "https://www.youtube.com/watch?v=trIBxRceVD8&t=2s", "日文搜尋｜伸髖與提肘 · 0:02"],
    barSplit: ["前後腳位置固定，後膝往下，前腳全掌支撐。控制下降再推地。", "https://www.youtube.com/watch?v=QS-kZv3XB6c&t=5s", "日文搜尋｜分腿下蹲 · 0:05"],
    row: ["軀幹維持俯身角度，肘往後收，槓靠近腹部。回放比拉起慢，避免挺腰甩槓。", "https://www.youtube.com/watch?v=bm0_q9bR_HA&t=7s", "英文搜尋｜收肘與槓路 · 0:07"],
    copen: ["上腿近膝處壓凳，前臂支撐，抬髖後保持呼吸。只看支點，另一腿和上手位置可不同。", "https://www.youtube.com/watch?v=XrUfFnixxBA&t=0s", "英文搜尋｜短槓桿支撐 · 0:00"],
    bird: ["手和對側腿伸到軀幹延長線附近，短暫穩住，手膝回到地面才換邊。", "https://www.youtube.com/watch?v=HtMI17DGuTk&t=8s", "英文搜尋｜對側伸展 · 0:08"],
    bug: ["膝先在髖上方，吐氣時對側手腳伸遠。下背若開始拱起就縮短行程。", "https://www.youtube.com/watch?v=o4GKiEoYClI&t=11s", "英文搜尋｜對側下放 · 0:11"],
    rotate: ["支撐肘留在肩下，胸口先轉，上手跟著穿過身下，再打開回正。", "https://www.youtube.com/watch?v=--uzn3b_gOc&t=3s", "日文搜尋｜胸廓轉動 · 0:03"],
    bridge: ["支撐腳不滑動，骨盆上抬到肩髖膝接近一直線後停穩。不要靠過伸腰部追高。", "https://www.youtube.com/watch?v=RFvHgM9Ffqo&t=4s", "日文搜尋｜單腳抬髖 · 0:04"],
    plank: ["肩在肘上方，骨盆保持抬起。影片上手扶髖，動畫上手向上，對照支撐側即可。", "https://www.youtube.com/watch?v=44ND4bOB-T0&t=2s", "英文搜尋｜前臂側撐 · 0:02"],
    ytw: ["先伸成 Y，再水平打開成 T，最後屈肘成 W。停穩再轉換，不聳肩。", "https://www.youtube.com/watch?v=X-b1S-rQc9k&t=10s", "英文搜尋｜肩胛控制 · 0:10"],
    back: ["骨盆留地，頭胸一起微抬後控制回落。只看軀幹，手臂位置依課表。", "https://www.youtube.com/watch?v=SkT5OukWfEs&t=7s", "英文搜尋｜小幅抬胸 · 0:07"],
    twist: ["只看由高往低的回程路徑。課表用輕槓片，從髖旁起，髖胸同轉，後腳隨轉。", "https://www.youtube.com/watch?v=NwwLEWzpZB0&t=24s", "英文搜尋｜斜向回程 · 0:24"],
    suitcase: ["重物靠近身側，肩膀不往上提，身體不偏向一側。片段只看站姿，實做每側十五秒。", "https://www.youtube.com/watch?v=Kh3P8jmBaHc&t=2s", "英文搜尋｜單側持重 · 0:02"],
    bulgarian: ["前腳全掌穩住，後膝向下移動，控制下降後靠前腳推起。凳高依個人調整。", "https://www.youtube.com/watch?v=3fxmRoIE_fk&t=5s", "英文搜尋｜後腳架高 · 0:05"],
    step: ["先讓台上腳承重，蹬台後對側提膝，再慢慢回地。影片只看提膝與平衡。", "https://www.youtube.com/watch?v=rH6JEbdVFuY&t=7s", "日文搜尋｜登階提膝 · 0:07"],
    plate: ["槓片靠胸，跨步腳不必抬得太高。踩穩後坐髖，再從支撐腳推回。", "https://www.youtube.com/watch?v=Q59urxO-fx8&t=2s", "英文搜尋｜抱片側移 · 0:02"],
    calf: ["前腳掌留地，腳跟上抬後穩住，再緩降。保持時間依課表。", "https://www.youtube.com/watch?v=yp_sC7Mvo3g&t=2s", "英文搜尋｜直膝提踵 · 0:02"],
    toe: ["腳跟固定，只抬前腳掌，緩慢放回。影片背靠牆，徒手版可扶穩固支點。", "https://www.youtube.com/watch?v=Cc3IcJ--pMw&t=1s", "英文搜尋｜腳跟支撐 · 0:01"],
    raise: ["啞鈴垂在兩側，兩腳同步上提，頂端短暫停留後緩降，不彈跳。", "https://www.youtube.com/watch?v=ufg377G-Cws&t=6s", "日文搜尋｜負重提踵 · 0:06"],
    soleus: ["看屈膝時的足踝動作。動畫採扶架站姿，保持膝彎，實做依課表停留三十秒。", "https://www.youtube.com/watch?v=678vzZJXNEw&t=7s", "日文搜尋｜屈膝踝伸 · 0:07"],
    single: ["髖往後移，後腿隨身體前傾而伸長。先穩住骨盆再回正，不追求手碰地。", "https://www.youtube.com/watch?v=ZOfYxhq2svM&t=13s", "日文搜尋｜單腳髖折疊 · 0:13"],
    hold: ["後膝向下，前腳全掌承重。在穩定高度保持呼吸，影片長度不代表維持秒數。", "https://www.youtube.com/watch?v=jKtW2gBFy_o&t=0s", "英文搜尋｜分腿定住 · 0:00"],
    split: ["雙腳位置固定，後膝向下再向上，不跨步、不跳換腳。", "https://www.youtube.com/watch?v=Hedz5y3yOd4&t=6s", "日文搜尋｜前後站距 · 0:06"],
    lunge: ["只看單側屈髖屈膝。動畫採寬站，向一側坐髖後推回中間，雙腳不離地。", "https://www.youtube.com/watch?v=tmhESsZcpDY&t=6s", "英文搜尋｜側向承重 · 0:06"],
    wall: ["手固定在牆上，手肘維持伸直。胸口略靠牆後再將身體推離。", "https://www.youtube.com/watch?v=8G9F4OZD19U&t=3s", "英文搜尋｜肩胛滑動 · 0:03"],
    drive: ["只看身體前傾和手掌支點。本課前後腳都接地，後腳前掌持續向下推。", "https://www.youtube.com/watch?v=3tdfp5J1L-E&t=0s", "日文搜尋｜扶牆角度 · 0:00"],
    ankle: ["影片坐姿只看腳踝。動畫採單腳站立，抬起的膝蓋穩住，再勾腳、下壓。", "https://www.youtube.com/watch?v=XjirCZjEfQ4&t=5s", "日文搜尋｜踝部勾伸 · 0:05"],
    hip: ["提膝後從髖向外打開，再循原路回正。對照外開段，不跟著轉動整個身體。", "https://www.youtube.com/watch?v=bQ6KcM549_Q&t=1s", "英文搜尋｜屈髖外開 · 0:01"],
    balance: ["用斜側視角看游離腳離地。先移重心，再抬腳，骨盆不向外翻。", "https://www.youtube.com/watch?v=kwCPhiwAlvY&t=1s", "英文搜尋｜單腳站穩 · 0:01"],
    shift: ["髖部往承重腳移，兩腳保持接地。只看左右轉移，深度依課表。", "https://www.youtube.com/watch?v=eMsMvK517lE&t=1s", "英文搜尋｜左右換重心 · 0:01"],
    side: ["領先腳先跨，另一腳跟進。降低離地幅度，回程不交叉雙腿。", "https://www.youtube.com/watch?v=kt4EY5H9TUg&t=5s", "日文搜尋｜側跨與回程 · 0:05"],
    snap: ["只對照髖向後折的位置。課表快速伸髖後站穩，再控制回到預備位。", "https://www.youtube.com/watch?v=e3bJ56AgCss&t=0s", "英文搜尋｜徒手屈髖 · 0:00"],
    over: ["雙手由胸前舉球過頭，蹬地伸髖後向前送球。雙手同步放球，再屈膝回穩。這是輔助訓練，影片中的牆面回彈與接球不在課表內。", "https://www.youtube.com/watch?v=F8zJzCcbngs&t=10s", "Bullett Performance｜站姿過頭前拋 · 0:10"],
    chest: ["球從胸前向前推出，減少向上拋的角度。影片有牆面回彈，課表不要求接反彈球。", "https://www.youtube.com/watch?v=V5Stj1U_Cfw&t=0s", "英文搜尋｜胸前推球 · 0:00"],
    sideToss: ["觀察髖先轉、雙手跟著送出。後腳以前掌為支點轉動，方向與器材依課表。", "https://www.youtube.com/watch?v=PVw76wB_RfQ&t=8s", "日文搜尋｜髖轉與送球 · 0:08"],
    box: ["雙腳完整落在箱上，髖膝一起緩衝。站穩後走下，不反跳下箱。", "https://www.youtube.com/watch?v=k7dmYdknbac&t=1s", "英文搜尋｜上箱承重 · 0:01"],
    broad: ["腳向前送，接地後屈髖屈膝。分解按鈕的著地時間對準腳跟接地。", "https://www.youtube.com/watch?v=uhz-ia-2UcM&t=1s", "英文搜尋｜落地緩衝 · 0:01"],
    cmj: ["只看下蹲接蹬伸的節奏。課表採低幅擺臂跳，落地後屈膝吸收衝擊。", "https://www.youtube.com/watch?v=x12CADwqO3g&t=9s", "日文搜尋｜反向與落地 · 0:09"],
    jog: ["只看正面擺臂與換腳。放鬆肩膀，縮小擺臂與步幅，速度依課表。", "https://www.youtube.com/watch?v=btKgKarX5CY&t=24s", "英文搜尋｜慢跑擺臂 · 0:24"],
    swing: ["穩住支撐腳，從髖部前後擺腿，不用腰部甩腿。需要時扶穩固定物。", "https://www.youtube.com/watch?v=_SWkEtQyfa4&t=3s", "日文搜尋｜前後擺腿 · 0:03"],
    pogo: ["以前掌短暫接地，腳跟順勢下降，髖膝只微彎，保持低幅連跳。", "https://www.youtube.com/watch?v=6a5ne2zmfH8&t=2s", "日文搜尋｜足踝回彈 · 0:02"],
    skip: ["看同腳連續支撐後再換邊。動畫延長回踩時間，避免只看到懸空提膝。", "https://www.youtube.com/watch?v=rWZdDUGFjoI&t=0s", "英文搜尋｜同腳跳接換側 · 0:00"],
    bound: ["對側膝帶向前，髖向前推進，落地後換腳。不要只往上跳。", "https://www.youtube.com/watch?v=bFdvlTvfQAo&t=5s", "日文搜尋｜跨步騰空 · 0:05"],
    straight: ["從髖前擺再下扒，左右腳輪流接地，膝保持自然伸展。", "https://www.youtube.com/watch?v=K9gBexLglHc&t=1s", "英文搜尋｜直膝交替 · 0:01"],
    knees: ["支撐側腳跟順勢抬起，另一膝抬高後向下踩，身體不後仰。", "https://www.youtube.com/watch?v=bHyqOk3YYm0&t=7s", "英文搜尋｜提膝回踩 · 0:07"],
    accel: ["對照跑進後的逐漸抬身。動畫從跑動開始，沒有起跑器階段。", "https://www.youtube.com/watch?v=dFm0nUq3pdw&t=8s", "日文搜尋｜漸進抬身 · 0:08"],
    returnRun: ["只看單趟跑姿。動畫提早收小步幅，過線後逐漸放慢再走回，不急停折返。", "https://www.youtube.com/watch?v=-2J1RpyfV0o&t=25s", "英文搜尋｜單趟跑進 · 0:25"],
    sprint: ["支撐時保持軀幹穩定，減少腰部前折。只看途中跑，勿照搬速度。", "https://www.youtube.com/watch?v=TOzj49VSl4Y&t=24s", "英文搜尋｜途中跑 · 0:24"],
    cross: ["側移時依序前交叉、打開、後交叉。減少前後繞行，避免兩腳互絆。", "https://www.youtube.com/watch?v=HAcT4wJ8NmY&t=2s", "日文搜尋｜前後交叉 · 0:02"],
    mini: ["軀幹保持較直，手臂配合換腳。只看連續步點，欄高和間距依現場安排。", "https://www.youtube.com/watch?v=Tl-Q-WUUBzQ&t=12s", "英文搜尋｜欄間節奏 · 0:12"],
    three: ["右腳著地後數左、右、左，再由右腿越欄。縮短前伸距離，欄距依課表。", "https://www.youtube.com/watch?v=909t-DpWcSw&t=9s", "英文搜尋｜三步節奏 · 0:09"],
    hurdle: ["右膝先領，小腿再展開。右腳下壓時左膝仍屈曲外展，接地後再向前接跑。正面片看後腿，側面片看過欄與下踩。", "https://www.youtube.com/watch?v=tqCkXXAG61Q&t=36s", "Outperform｜後腿折疊 · 0:36"],
    approach: ["觀察最後幾步的節奏。減少倒數第二步的下沉幅度，不伸腳找板。", "https://www.youtube.com/watch?v=3XyYjwInaJc&t=2s", "英文搜尋｜近板跑進 · 0:02"],
    high: ["左腳承重時髖向前移動，右膝和雙臂接續上擺。教學片使用墊高練習，只看擺膝與擺臂。課表在平地起跳，示範止於騰空。", "https://www.youtube.com/watch?v=uJ0VqHBC_o8&t=23s", "High Jump Help｜雙臂帶動 · 0:23"],
    jav: ["以右手投擲為例。左腳建立支撐後，髖先轉、胸口跟上，右肘領手送槍。站姿片看投擲臂，比賽片看支撐與收步。", "https://www.youtube.com/watch?v=yQC5nGtNEN8&t=14s", "Athletics New Zealand｜持槍立投 · 0:14"],
    shot: ["右腿開始蹬轉時球仍貼頸，髖轉後胸口再打開，最後向前上方推球。動畫採原地不換腳，賽事只對照最後用力。", "https://www.youtube.com/watch?v=Lueo0uQYees&t=34s", "throwBIGthrowFAR｜立投蹬轉 · 0:34"]
  };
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
  const extraClips = {
    "hurdle": [
      [
        "https://www.youtube.com/watch?v=2lgL2ONrMZU&t=9s",
        "奧勒岡 2022｜女子七項全能正面 · 0:09"
      ],
      [
        "https://www.youtube.com/watch?v=664vtU8LSPU&t=8s",
        "東京 2025｜女子七項全能側面 · 0:08"
      ]
    ],
    "high": [
      [
        "https://www.youtube.com/watch?v=664vtU8LSPU&t=41s",
        "東京 2025｜Anna Hall 起跳 · 0:41"
      ]
    ],
    "jav": [
      [
        "https://www.youtube.com/watch?v=aqGYVqIvuTY&t=25s",
        "Teach PE｜前腿支撐 · 0:25"
      ],
      [
        "https://www.youtube.com/watch?v=664vtU8LSPU&t=130s",
        "東京 2025｜Anna Hall 標槍 · 2:10"
      ],
      [
        "https://www.youtube.com/watch?v=2lgL2ONrMZU&t=68s",
        "奧勒岡 2022｜Nafi Thiam 標槍 · 1:08"
      ]
    ],
    "shot": [
      [
        "https://www.youtube.com/watch?v=Lueo0uQYees&t=18s",
        "分解教學｜貼頸預備 · 0:18"
      ],
      [
        "https://www.youtube.com/watch?v=664vtU8LSPU&t=63s",
        "東京 2025｜Anna Hall 鉛球 · 1:03"
      ],
      [
        "https://www.youtube.com/watch?v=2lgL2ONrMZU&t=17s",
        "奧勒岡 2022｜Nafi Thiam 鉛球 · 0:17"
      ]
    ],
    "over": [
      [
        "https://www.youtube.com/watch?v=ECpvalRhGTg&t=7s",
        "高松南整形外科｜頭上持球 · 0:07"
      ]
    ]
  };
  for (const [id, [note, url, label]] of Object.entries(review)) {
    const [, ...links] = sources[id];
    const clips = [[url, label], ...(extraClips[id] || [])];
    const videos = new Set(clips.map(([href]) => href.split("&")[0]));
    sources[id] = [note, ...clips, ...links.filter(([href]) => !href || !videos.has(href.split("&")[0]))];
  }
  Object.assign(limits, {
    ankle: "坐姿片只看踝部，課表採站姿",
    twist: "只看斜向回程，課表用輕槓片",
    returnRun: "只看跑進，過線後放慢再走回",
    drive: "只看扶牆角度，課表雙腳接地",
    jav: "立投看出手，比賽看左腳支撐與收步",
    hurdle: "右腿先過，左膝回收後接跑",
    high: "平地起跳，影片的墊高練習只看擺動",
    shot: "原地不換腳，只對照最後推球段",
    copen: "用膝附近支撐，勿直接改為腳撐",
    calf: "看頂端支撐，維持秒數依課表",
    hold: "動畫壓縮停留時間，實做依課表",
    three: "只看三步節奏，左右腳可鏡像",
    over: "雙手向前拋，不後拋、不接回彈",
    slowRdl: "影片看槓路，動畫原速約三秒下放",
    swing: "擺幅以能穩定骨盆為限，不穩時請扶穩",
    jog: "只看擺臂與換腳，配速依課表"
  });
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
    if (review[id]) {
      const caption = document.createElement("small");
      caption.textContent = extraClips[id] ? "影片已連到對照片段。點上方分解按鈕可停格查看動作。" : "第一支影片只對照上方說明的片段。其餘連結供延伸參考。";
      box.append(caption);
    }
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
