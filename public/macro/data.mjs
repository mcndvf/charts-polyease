export const SOURCE = "ECB statistics";
export const CURRENCIES = Object.freeze(["USD","CAD","GBP","JPY","CHF","AUD","CNY"]);
export const SERIES = Object.freeze(Object.fromEntries(CURRENCIES.map(c=>[c,"D."+c+".EUR.SP00.A"])));
export function parseCSV(text){
  const rows=[];let row=[],field="",quoted=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(quoted){if(c==='"'&&text[i+1]==='"'){field+='"';i++}else if(c==='"')quoted=false;else field+=c}
    else if(c==='"'&&field==="")quoted=true;
    else if(c===","){row.push(field);field=""}
    else if(c==="\n"){row.push(field.replace(/\r$/,""));rows.push(row);row=[];field=""}
    else field+=c;
  }
  if(quoted)throw Error("CSV quote not closed");
  if(field||row.length){row.push(field.replace(/\r$/,""));rows.push(row)}
  if(!rows.length)throw Error("Empty CSV");
  const headers=rows.shift();headers[0]=headers[0].replace(/^\uFEFF/,"");
  if(new Set(headers).size!==headers.length)throw Error("Duplicate headers");
  return rows.filter(r=>r.some(Boolean)).map(r=>{if(r.length!==headers.length)throw Error("CSV row width mismatch");return Object.fromEntries(headers.map((h,i)=>[h,r[i]]))});
}
export function observations(text,currency){
  if(!SERIES[currency])throw Error("Unsupported currency");
  const rows=parseCSV(text);const seen=new Set(); const out=[];
  for(const r of rows){
    if(r.KEY!=="EXR."+SERIES[currency]||r.CURRENCY!==currency||r.CURRENCY_DENOM!=="EUR"||r.FREQ!=="D")throw Error("Unexpected data identity");
    if(!/^\d{4}-\d{2}-\d{2}$/.test(r.TIME_PERIOD)||Number.isNaN(Date.parse(r.TIME_PERIOD)))throw Error("Invalid observation date");
    if(seen.has(r.TIME_PERIOD))throw Error("Duplicate observation");seen.add(r.TIME_PERIOD);
    if(r.OBS_CONF&&r.OBS_CONF!=="F")throw Error("Observation not marked public");
    if(r.OBS_VALUE==="")continue;
    const value=Number(r.OBS_VALUE);if(!Number.isFinite(value)||value<=0)throw Error("Invalid rate");
    out.push({date:r.TIME_PERIOD,value,rawValue:r.OBS_VALUE,status:r.OBS_STATUS,metadata:r});
  }
  if(!out.length)throw Error("No public observations");
  return out.sort((a,b)=>a.date.localeCompare(b.date));
}
export function endpoint(currency,n=250){
  if(!SERIES[currency]||!Number.isInteger(n)||n<1||n>365)throw Error("Invalid request");
  return "https://data-api.ecb.europa.eu/service/data/EXR/"+SERIES[currency]+"?format=csvdata&lastNObservations="+n;
}

