// Screen-space annotation geometry: the original clicked point is the pivot.
let measure
export const normalizeAngle=degrees=>((Math.round(degrees)%360+540)%360)-180
export function rotatePoint(x,y,degrees){
  const a=degrees*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
  return {x:x*c-y*s,y:x*s+y*c}
}
export function textBox(anchor, data={}) {
  const {label = '', fontSize = 16, offsetX = 0, rotation = 0} = data
  measure ??= document.createElement('canvas').getContext('2d')
  measure.font = fontSize + 'px sans-serif'
  const width = Math.max(1, Math.ceil(measure.measureText(label).width))
  const x = anchor.x + offsetX, y = anchor.y
  const point=(dx,dy)=>{const p=rotatePoint(dx,dy,rotation);return {x:x+p.x,y:y+p.y}}
  const h=point(width+6,fontSize+6),r=point(Math.max(16,width/2),-22),stem=point(Math.max(16,width/2),-7)
  return {x,y,width,size:fontSize,label,rotation,hx:h.x,hy:h.y,rx:r.x,ry:r.y,sx:stem.x,sy:stem.y}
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
export function registerTextAnnotation(k,palette) {
  k.registerFigure({name:'PE_RotatedAnnotation',
    checkEventOn:(p,b)=>textContains(b,p.x,p.y),
    draw:(ctx,b,styles)=>paintAnnotation(ctx,b,styles.color)})
  k.registerOverlay({name:'simpleAnnotation', totalStep:2, needDefaultPointFigure:false,
    createPointFigures({coordinates,overlay}) {
      if (!coordinates[0]) return []
      const b = textBox(coordinates[0], overlay.extendData ?? {})
      const color = overlay.styles?.text?.color ?? palette().drawing
      const figures = [{type:'PE_RotatedAnnotation',attrs:b,styles:{color}}]
      if (!overlay.lock && !overlay.isDrawing()){
        figures.push({type:'line',ignoreEvent:true,attrs:{coordinates:[{x:b.sx,y:b.sy},{x:b.rx,y:b.ry}]},styles:{color,size:1}})
        figures.push({type:'rect',key:'resize-text',attrs:{x:b.hx-5,y:b.hy-5,width:10,height:10},styles:{style:'stroke_fill',borderColor:color,borderSize:1,color:color+'33'}})
        figures.push({type:'circle',key:'rotate-text',attrs:{x:b.rx,y:b.ry,r:7},styles:{style:'stroke_fill',borderColor:color,borderSize:1,color:color+'33'}})
      }
      return figures
    }
  })
}
