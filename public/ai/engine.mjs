export function calculate(rows,op,n){
 if(!Array.isArray(rows)||!Number.isInteger(n)||n<2||n>250||!['latest','change','range'].includes(op)||rows.length<1)throw Error('Invalid operation or observations');
 const data=rows.slice(-n);if(data.some((r,i)=>!Number.isFinite(r.value)||r.value<=0||typeof r.date!=='string'||(i&&data[i-1].date>=r.date)))throw Error('Invalid ordered observations');
 const first=data[0],last=data.at(-1);const result={op,count:data.length,requested:n,firstDate:first.date,lastDate:last.date};
 if(op==='latest')return {...result,value:last.rawValue,date:last.date};
 if(data.length<2)throw Error('Insufficient observations');
 if(op==='change')return {...result,first:first.rawValue,last:last.rawValue,absolute:last.value-first.value,percent:100*(last.value/first.value-1)};
 const max=data.reduce((a,b)=>a.value>=b.value?a:b),min=data.reduce((a,b)=>a.value<=b.value?a:b);
 return {...result,min:min.rawValue,minDate:min.date,max:max.rawValue,maxDate:max.date};
}

