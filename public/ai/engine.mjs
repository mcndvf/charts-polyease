export const OPERATIONS=Object.freeze(['latest','change','range','drawdown','volatility','trend']);
export function calculate(rows,op,n){
 if(!Array.isArray(rows)||!Number.isInteger(n)||n<2||n>250||!OPERATIONS.includes(op)||rows.length<1)throw Error('Invalid operation or observations');
 const data=rows.slice(-n);if(data.some((r,i)=>!Number.isFinite(r.value)||r.value<=0||typeof r.date!=='string'||(i&&data[i-1].date>=r.date)))throw Error('Invalid ordered observations');
 const first=data[0],last=data.at(-1);const result={op,count:data.length,requested:n,firstDate:first.date,lastDate:last.date};
 if(op==='latest')return {...result,value:last.rawValue,date:last.date};
 if(data.length<2)throw Error('Insufficient observations');
 if(op==='change')return {...result,first:first.rawValue,last:last.rawValue,absolute:last.value-first.value,percent:100*(last.value/first.value-1)};
 if(op==='drawdown'){
  let peak=data[0],worst=0,peakDate=peak.date,troughDate=peak.date;
  for(const row of data){
   if(row.value>peak.value)peak=row;
   const dd=1-row.value/peak.value;
   if(dd>worst){worst=dd;peakDate=peak.date;troughDate=row.date}
  }
  return {...result,maxDrawdownPct:100*worst,peakDate,troughDate,definition:'Peak-to-subsequent-trough drawdown of observations; excludes intrabar moves'};
 }
 if(op==='volatility'){
  if(data.length<3)throw Error('At least three observations required for sample volatility');
  const returns=data.slice(1).map((r,i)=>Math.log(r.value/data[i].value));
  const mean=returns.reduce((a,b)=>a+b,0)/returns.length;
  const sd=Math.sqrt(returns.reduce((a,b)=>a+(b-mean)**2,0)/(returns.length-1));
  return {...result,returnCount:returns.length,logReturnSampleVolatilityPct:100*sd,meanLogReturnPct:100*mean,definition:'Sample standard deviation per observation of log returns, not annualized'};
 }
 if(op==='trend'){
  const mean=data.reduce((a,b)=>a+b.value,0)/data.length;
  const mid=(data.length-1)/2;
  let xx=0,xy=0,yy=0;
  for(const [i,r] of data.entries()){const x=i-mid,y=r.value-mean;xx+=x*x;xy+=x*y;yy+=y*y}
  const slope=xy/xx;
  return {...result,mean,slopePerObservation:slope,slopePctOfMean:100*slope/mean,rSquared:yy===0?null:Math.min(1,xy*xy/(xx*yy)),definition:'Ordinary least squares on observation index; not a forecast'};
 }
 const max=data.reduce((a,b)=>a.value>=b.value?a:b),min=data.reduce((a,b)=>a.value<=b.value?a:b);
 return {...result,min:min.rawValue,minDate:min.date,max:max.rawValue,maxDate:max.date};
}

