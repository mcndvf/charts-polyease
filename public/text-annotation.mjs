// Screen-space annotation geometry: the original clicked point is the pivot.
let measure
export const normalizeAngle=degrees=>((Math.round(degrees)%360+540)%360)-180
export function rotatePoint(x,y,degrees){
  const a=degrees*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
  return {x:x*c-y*s,y:x*s+y*c}
}
export const touchAnnotationMode=()=>typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches
export function textBox(anchor, data={}, touch=touchAnnotationMode()) {
  const {label = '', fontSize = 16, offsetX = 0, rotation = 0} = data
  measure ??= document.createElement('canvas').getContext('2d')
  measure.font = fontSize + 'px sans-serif'
  const width = Math.max(1, Math.ceil(measure.measureText(label).width))
  const x = anchor.x + offsetX, y = anchor.y
  const point=(dx,dy)=>{const p=rotatePoint(dx,dy,rotation);return {x:x+p.x,y:y+p.y}}
  const h=point(width+(touch?10:6),fontSize+(touch?10:6)),r=point(Math.max(16,width/2),touch?-30:-22),stem=point(Math.max(16,width/2),-7)
  return {x,y,width,size:fontSize,label,rotation,touch,hx:h.x,hy:h.y,rx:r.x,ry:r.y,sx:stem.x,sy:stem.y}
}
export function resizedFont(start,x,y) {
  const delta=rotatePoint(x-start.x,y-start.y,-(start.rotation??0))
  const dx=delta.x/Math.max(1,start.width),dy=delta.y/start.size
  return Math.max(8,Math.min(96,Math.round(start.size*(1+(Math.abs(dx)>Math.abs(dy)?dx:dy)))))
}
export function rotatedAngle(start,x,y){
  if(Math.hypot(x-start.pivotX,y-start.pivotY)<4)return start.rotation
  const a=Math.atan2(y-start.pivotY,x-start.pivotX),b=Math.atan2(start.y-start.pivotY,start.x-start.pivotX)
  return normalizeAngle(start.rotation+(a-b)*180/Math.PI)
}
export function textContains(b,x,y){
  const p=rotatePoint(x-b.x,y-b.y,-b.rotation)
  return p.x>=-2&&p.x<=b.width+2&&p.y>=-2&&p.y<=b.size+2
}
export function paintAnnotation(ctx,b,color){
  ctx.save()
  ctx.translate(b.x,b.y);ctx.rotate(b.rotation*Math.PI/180);ctx.translate(-b.x,-b.y)
  ctx.fillStyle=color;ctx.textAlign='left';ctx.textBaseline='top';ctx.font=b.size+'px sans-serif'
  ctx.fillText(b.label,b.x,b.y);ctx.restore()
}
// Visible grip and its hit area are separate: finger input gets a 36px target.
export function textHandleHit(p,h){
  return h.kind==='rotate'?Math.hypot(p.x-h.x,p.y-h.y)<=h.hit:Math.abs(p.x-h.x)<=h.hit&&Math.abs(p.y-h.y)<=h.hit
}
export function textHandles(b){
  return [{kind:'resize',x:b.hx,y:b.hy,half:b.touch?8:5,hit:b.touch?18:5},
    {kind:'rotate',x:b.rx,y:b.ry,half:b.touch?10:7,hit:b.touch?18:7}]
}
export function paintTextHandle(ctx,h,color){
  ctx.save();ctx.strokeStyle=color;ctx.fillStyle=color+'33';ctx.lineWidth=1.5
  ctx.beginPath()
  if(h.kind==='rotate')ctx.arc(h.x,h.y,h.half,0,Math.PI*2)
  else ctx.rect(h.x-h.half,h.y-h.half,h.half*2,h.half*2)
  ctx.fill();ctx.stroke();ctx.restore()
}
export function registerTextAnnotation(k,palette) {
  // The native price tag draws its horizontal line with ignoreEvent=true
  // and no point handle; retain its axis label but make the line selectable.
  const Tag=k.getOverlayClass('simpleTag')
  if(Tag){
    const tag=new Tag()
    k.registerOverlay({name:'simpleTag',totalStep:tag.totalStep,styles:tag.styles,needDefaultPointFigure:true,
      createPointFigures(args){const figure=tag.createPointFigures(args);return {...figure,ignoreEvent:false}},
      createYAxisFigures:tag.createYAxisFigures})
  }
  k.registerFigure({name:'PE_RotatedAnnotation',
    checkEventOn:(p,b)=>textContains(b,p.x,p.y),
    draw:(ctx,b,styles)=>paintAnnotation(ctx,b,styles.color)})
  k.registerFigure({name:'PE_TextHandle',checkEventOn:textHandleHit,draw:(ctx,h,styles)=>paintTextHandle(ctx,h,styles.color)})
  k.registerOverlay({name:'simpleAnnotation', totalStep:2, needDefaultPointFigure:false,
    createPointFigures({coordinates,overlay}) {
      if (!coordinates[0]) return []
      const b = textBox(coordinates[0], overlay.extendData ?? {})
      const color = overlay.styles?.text?.color ?? palette().drawing
      const figures = [{type:'PE_RotatedAnnotation',attrs:b,styles:{color}}]
      if (!overlay.lock && !overlay.isDrawing()){
        figures.push({type:'line',ignoreEvent:true,attrs:{coordinates:[{x:b.sx,y:b.sy},{x:b.rx,y:b.ry}]},styles:{color,size:1}})
        for(const h of textHandles(b))figures.push({type:'PE_TextHandle',key:h.kind+'-text',attrs:h,styles:{color}})
      }
      return figures
    }
  })
}
