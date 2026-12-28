// Squarified treemap (Bruls, Huizing, van Wijk). Pure geometry, no dependencies.
export function squarify(items,{x=0,y=0,w=0,h=0}={}){
 const out=[];let queue=items.filter(i=>i.weight>0).sort((a,b)=>b.weight-a.weight)
 const total=queue.reduce((n,i)=>n+i.weight,0)
 if(!total||!(w>0)||!(h>0))return out
 const scale=w*h/total;queue=queue.map(i=>({key:i.key,area:i.weight*scale}))
 let at=0
 while(at<queue.length){
  const side=Math.min(w,h),row=[];let sum=0,worst=Infinity
  while(at<queue.length){
   const next=queue[at],s=sum+next.area,largest=(row[0]??next).area
   const ratio=Math.max(side*side*largest/(s*s),s*s/(side*side*next.area))
   if(row.length&&ratio>worst)break
   row.push(next);sum=s;worst=ratio;at++
  }
  const depth=sum/side;let offset=0
  for(const item of row){
   const length=item.area/depth
   out.push(w>=h?{key:item.key,x,y:y+offset,w:depth,h:length}:{key:item.key,x:x+offset,y,w:length,h:depth})
   offset+=length
  }
  if(w>=h){x+=depth;w-=depth}else{y+=depth;h-=depth}
 }
 return out
}
// Keep small groups wide enough for their own heading.
export const MIN_GROUP_SHARE=.025
export function layoutMap(groups,width,height,{header=18,gap=2}={}){
 const total=groups.reduce((n,g)=>n+g.weight,0),floor=total*MIN_GROUP_SHARE
 const areas=squarify(groups.map(g=>({key:g.key,weight:Math.max(g.weight,floor)})),{x:0,y:0,w:width,h:height})
 const byKey=new Map(groups.map(g=>[g.key,g])),headings=[],tiles=[]
 for(const a of areas){
  const inner={x:a.x+gap,y:a.y+header,w:a.w-gap*2,h:a.h-header-gap}
  headings.push({key:a.key,x:a.x+gap,y:a.y,w:Math.max(0,a.w-gap*2),h:header})
  for(const t of squarify(byKey.get(a.key).items,inner))tiles.push({...t,group:a.key})
 }
 return {headings,tiles}
}
// What fits legibly. Tiles without a label stay reachable by name, hover and the list.
export function tileLabel(tile,ticker){
 const w=tile.w-2,h=tile.h-2
 if(w<26||h<14)return {ticker:false,change:false,size:0}
 const change=w>=40&&h>=28,size=Math.max(9,Math.min(22,w/(ticker.length*.74+.4),h/(change?2.6:1.3)))
 return ticker.length*size*.73>w?{ticker:false,change:false,size:0}:{ticker:true,change,size:Math.round(size*10)/10}
}
