export function configuredNotifier(env=process.env,fetcher=fetch){
 const webhook=env.CHARTS_ALERT_WEBHOOK_URL;const token=env.CHARTS_ALERT_TELEGRAM_TOKEN,chat=env.CHARTS_ALERT_TELEGRAM_CHAT_ID;
 if(webhook&&(token||chat))throw Error("Select exactly one alert transport");
 if((token&&!chat)||(!token&&chat))throw Error("Telegram token and chat ID both required");
 if(webhook){const url=new URL(webhook);if(url.protocol!=="https:"||url.username||url.password)throw Error("HTTPS webhook required");return {name:"webhook",send:async event=>{let r;try{r=await fetcher(url,{method:"POST",redirect:"error",headers:{"Content-Type":"application/json","Idempotency-Key":event.id},body:JSON.stringify({id:event.id,evidence:event.evidence}),signal:AbortSignal.timeout(10000)})}catch{throw Error("Webhook request failed")}if(!r.ok)throw Error("Webhook HTTP "+r.status)}}}
 if(token&&chat){if(!/^\d+:[A-Za-z0-9_-]+$/.test(token))throw Error("Invalid Telegram token format");return {name:"Telegram",send:async event=>{let r;const x=event.evidence;const msg=[x.sourceIdentity,x.rule.period+" "+x.rule.indicator+" "+x.rule.op+" "+x.rule.threshold,"触发值 "+x.value,new Date(x.closedAt).toISOString(),x.late?"延迟补发":"收盘条件","事件 "+event.id].join("\n");try{r=await fetcher("https://api.telegram.org/bot"+token+"/sendMessage",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:chat,text:msg}),signal:AbortSignal.timeout(10000)})}catch{throw Error("Telegram request failed")}if(!r.ok)throw Error("Telegram HTTP "+r.status);if(!(await r.json()).ok)throw Error("Telegram rejected delivery")}}}
 return {name:"local outbox only",send:null}
}

