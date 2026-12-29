// Cloud snapshots stay separate from unsent comments and progress.
const remoteDays = {}, timers = {}, queued = new Set();
let baseline;
function splitFields(day, fields) {
  const out = {};
  if (!day.run || day.historical) return out;
  for (let i=0;i<day.run.reps*day.run.sets;i++){
    const k='run'+i, v=fields?.[k];
    if (['string','number'].includes(typeof v) && /^\d+(\.\d+)?$/.test(v) && Number.isFinite(+v) && +v >= (day.run.dist===200?15:8) && +v<600 && /^\d{1,3}(\.\d{1,3})?$/.test(v)) out[k]=v;
  }
  return out;
}
function queueTimes(date){
  if(!privateMode || !loaded) return;
  queued.add(date);
  sessionStorage.setItem('seconds-'+date,'1');
  clearTimeout(timers[date]);
  timers[date]=setTimeout(()=>syncTimes(date),1700);
}
function clearQueue(date){
  queued.delete(date);
  clearTimeout(timers[date]);
  sessionStorage.removeItem('seconds-'+date);
}
function syncTimes(date){
  if(!queued.has(date)||busy.has(date))return;
  const day=days.find(d=>d.date===date);
  const times=splitFields(day,store[date]);
  const cloud=remoteDays[date]||{};
  if(!Object.keys(times).some(k=>times[k]!==cloud[k])){
    clearQueue(date);
    return say(date+' 無新增有效秒數。清空欄位須按「上傳當日」才會同步。');
  }
  return saveDay(date,{...cloud,...times});
}
addEventListener('online',()=>queued.forEach(syncTimes));
document.addEventListener('visibilitychange',()=>{if(document.hidden)queued.forEach(syncTimes)});
function exportTimes(){
  const records={};
  for(const day of days){
    const fields=splitFields(day,store?.[day.date]);
    if(Object.keys(fields).length)records[day.date]=fields;
  }
  if(!Object.keys(records).length)return alert('本機沒有 12/25 起的實跑秒數。12/24 請開啟歷史課表。');
  const link=document.createElement('a');
  link.download='winter-times.json';
  link.href=URL.createObjectURL(new Blob([JSON.stringify({format:'winter-times-1',records})],{type:'application/json'}));
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
async function importTimes(records){
  const additions=[];
  let skipped=0;
  for(const d of days){
    const date=d.date;
    for(const [k,v] of Object.entries(splitFields(d,records?.[date]))){
      if(busy.has(date)||pending.has(date)||store[date]?.[k] != null && store[date][k]!=='')skipped++;
      else additions.push([date,k,v]);
    }
  }
  if(!additions.length)return '沒有可新增的秒數。略過已有紀錄或草稿的 '+skipped+' 趟。';
  if(!confirm('將下列秒數加入雲端並公開到 GitHub，略過已有紀錄或草稿的 '+skipped+' 趟。\n'+additions.map(([date,k,v])=>date+' 第'+(+k.slice(3)+1)+'趟 '+v+' 秒').join('\n')))return '已取消';
  const dates=new Set();
  for(const [date,k,v] of additions){
    (store[date]??={})[k]=v;dates.add(date);
  }
  for(const date of dates){
    pending.add(date);
    sessionStorage.setItem('draft-'+date,JSON.stringify({fields:store[date],revision:versions[date]||0}));
    queueTimes(date);
  }
  render();
  await Promise.all([...dates].map(syncTimes));
  return '已帶入 '+additions.length+' 趟，略過 '+skipped+' 趟。'+([...dates].some(d=>pending.has(d))?'有草稿尚未同步，請檢查連線或版本。':'已同步。');
}
function comparisons(){
  const rows=[], previous={};
  for(const day of days){
    if(!day.run)continue;
    const times=day.historical ? (baseline?.runs||[]).filter(realTime).map(r=>+r.time) : Object.values(splitFields(day,remoteDays[day.date])).map(Number);
    if(!times.length)continue;
    const dist=day.run.dist, avg=times.reduce((a,b)=>a+b,0)/times.length, delta=avg-previous[dist];
    rows.push('<p><b>'+day.date.slice(5).replace('-','/')+' · '+dist+'m</b>　'+times.length+' 趟 · 平均 '+avg.toFixed(2)+' 秒'+(Number.isFinite(delta)?'（較上次同距離 '+(delta>0?'+':'')+delta.toFixed(2)+' 秒）':'')+'<br>最快 '+Math.min(...times).toFixed(2)+' 秒</p>');
    previous[dist]=avg;
  }
  return '<h3>雲端實跑比較</h3><small>只計已同步的有效秒數，請一併考量趟數與休息時間。</small>'+(rows.join('')||'<p>尚無有效秒數</p>')+(!baseline?'<p>12/24 原始紀錄尚未讀取</p>':'');
}
