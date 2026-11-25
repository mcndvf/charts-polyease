import{decodeSnapshot,selectAsOf,compare}from"./engine.mjs";
const $=id=>document.getElementById(id),snaps=new Map();
function localDate(ms){const d=new Date(ms);return new Date(ms-d.getTimezoneOffset()*60000).toISOString().slice(0,19)}
function text(el,s){el.textContent=s}
$("asof").value=localDate(Date.now());
$("files").onchange=async e=>{let errors=0;for(const f of e.target.files){try{if(f.size>5e6)throw Error("文件过大");const a=await decodeSnapshot(JSON.parse(await f.text()));snaps.set(a.hash,a)}catch{errors++}}text($("status"),"有效快照 "+snaps.size+" 个；拒绝 "+errors+" 个");run()};
function run(){const t=new Date($("asof").value).getTime(),a=selectAsOf([...snaps.values()],t);$("states").replaceChildren();$("members").replaceChildren();$("delta").textContent="";if(!a){text($("meta"),"该时点没有可用冻结快照，无法评估");return}const p=a.payload;text($("meta"),"冻结时间 "+new Date(p.available_from_ms).toISOString()+" | 源批次 "+new Date(p.source_run_ms).toISOString()+" | SHA-256 "+a.hash);for(const[k,v]of Object.entries(p.counts)){const el=document.createElement("span");text(el,k+" "+v);$("states").append(el)}const prev=selectAsOf([...snaps.values()],p.available_from_ms-1);if(prev){const r=compare(prev,a);text($("delta"),"与前一冻结快照比较：进入 "+r.entered.length+"，退出 "+r.exited.length+"，保留 "+r.retained.length)}for(const m of p.members){const tr=document.createElement("tr");for(const x of [m.wallet_id.slice(0,16)+"…",m.state,m.score??"—"]){const td=document.createElement("td");text(td,x);tr.append(td)}$("members").append(tr)}}
$("run").onclick=()=>{try{run()}catch(e){text($("meta"),e.message)}};run();

