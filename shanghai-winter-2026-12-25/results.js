const publishedRuns = {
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
    return (valid.reduce((sum,n)=>sum+n,0)/valid.length).toFixed(2);
  };
  const rows = Object.entries(publishedRuns).map(([date,day])=>{
    const allTimes=Object.values(day.groups).flat();
    const groups=Object.entries(day.groups).map(([group,times])=>
      `<p>第 ${group} 組 · 平均 ${average(times)} 秒</p>
       <div class="splits" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">${times.map((t,i)=>
         `<div>第 ${i+1} 趟<b>${t===null?"未記錄":t.toFixed(2)+" 秒"}</b></div>`).join("")}</div>`).join("");
    return `<details ${selected===date?"open":""} style="margin:12px 0"><summary style="cursor:pointer;padding:8px 0"><strong>${date.slice(5).replace("-","/")} · ${day.distance}m</strong>　${allTimes.filter(Number.isFinite).length} 趟 · 均 ${average(allTimes)} 秒</summary>${groups}</details>`;
  }).join("");
  return `<div class="published-results" id="published-${selected}"><h3>公開成績</h3><small>點日期查看逐趟秒數。未記錄的趟次不計入平均。</small>${rows}<a href="results.csv" download>下載全部逐趟成績 CSV</a></div>`;
}
