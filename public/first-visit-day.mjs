// The UTC day this browser first used Charts. Browsers that visited before this key existed
// keep their real first day from the acquisition first-touch record, so returning visitors
// are not treated as new.
export const FIRST_VISIT_KEY='charts.first-visit-day'
const DAY=/^\d{4}-\d{2}-\d{2}$/
export function firstVisitDay(storage,now=Date.now()){
 let day=storage.getItem(FIRST_VISIT_KEY)
 if(DAY.test(day??''))return day
 try{const at=JSON.parse(storage.getItem('charts.acquisition.first.v1')??'null')?.at;if(Number.isFinite(at)&&at>0&&at<=now)day=new Date(at).toISOString().slice(0,10)}catch{}
 if(!DAY.test(day??''))day=new Date(now).toISOString().slice(0,10)
 storage.setItem(FIRST_VISIT_KEY,day)
 return day
}
