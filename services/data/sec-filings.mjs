// Only official filing metadata, never treat a filing as a news article or infer sentiment.
const forms=new Set(['8-K','8-K/A','10-K','10-K/A','10-Q','10-Q/A','6-K','6-K/A','20-F','20-F/A','40-F','40-F/A','S-1','S-1/A','F-1','F-1/A'])
export function normalizeSecFilings(doc,cik,now=Date.now()){
 if(!/^\d{10}$/.test(cik)||Number(cik)<=0||String(doc?.cik).padStart(10,'0')!==cik||typeof doc.name!=='string'||!doc.name.trim())throw Error('Invalid SEC submission identity')
 const r=doc.filings?.recent,keys=['form','accessionNumber','filingDate'];
 if(!r||keys.some(k=>!Array.isArray(r[k])||r[k].length!==r.form.length)||r.form.length>5000)throw Error('Invalid SEC filing records')
 const today=new Date(now).toISOString().slice(0,10),rows=[],seen=new Set()
 for(let i=0;i<r.form.length;i++){
  const form=r.form[i],accession=r.accessionNumber[i],date=r.filingDate[i]
  if(!forms.has(form)||typeof accession!=='string'||!/^\d{10}-\d{2}-\d{6}$/.test(accession)||typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||date>today||seen.has(accession))continue
  const items=typeof r.items?.[i]==='string'?[...new Set(r.items[i].split(',').map(x=>x.trim()).filter(x=>/^\d{1,2}\.\d{2}$/.test(x)))].slice(0,20):[];const accepted=Date.parse(r.acceptanceDateTime?.[i]);seen.add(accession);rows.push({form,date,accession,items,...(Number.isFinite(accepted)&&accepted<=now?{time:accepted}:{}),url:'https://www.sec.gov/Archives/edgar/data/'+Number(cik)+'/'+accession.replaceAll('-','')+'/'+accession+'-index.htm'})
 }
 rows.sort((a,b)=>b.date.localeCompare(a.date)||b.accession.localeCompare(a.accession))
 return {source:'SEC EDGAR',cik,name:doc.name,retrievedAt:now,rows:rows.slice(0,12)}
}
