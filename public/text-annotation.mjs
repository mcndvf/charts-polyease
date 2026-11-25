// The origin is the clicked pixel within the data bar. The resize handle is
// placed in screen space so zooming the market does not scale the lettering.
let measure
export function textBox(anchor, data) {
  const {label = '', fontSize = 16, offsetX = 0} = data
  measure ??= document.createElement('canvas').getContext('2d')
  measure.font = fontSize + 'px sans-serif'
  const width = Math.max(1, Math.ceil(measure.measureText(label).width))
  const x = anchor.x + offsetX, y = anchor.y
  return {x, y, width, size: fontSize, label, hx: x + width + 6, hy: y + fontSize + 6}
}
export function resizedFont(start, x, y) {
  const dx = (x - start.x) / Math.max(1, start.width), dy = (y - start.y) / start.size
  return Math.max(8, Math.min(96, Math.round(start.size * (1 + (Math.abs(dx) > Math.abs(dy) ? dx : dy)))))
}
export function registerTextAnnotation(k, palette) {
  k.registerOverlay({name:'simpleAnnotation', totalStep:2, needDefaultPointFigure:false,
    createPointFigures({coordinates,overlay}) {
      if (!coordinates[0]) return []
      const b = textBox(coordinates[0], overlay.extendData ?? {})
      const color = overlay.styles?.text?.color ?? palette().drawing
      const figures = [{type:'text', attrs:{x:b.x,y:b.y,text:b.label,width:b.width,align:'left',baseline:'top'},
        styles:{color,size:b.size,family:'sans-serif',weight:'normal',paddingLeft:0,paddingRight:0,paddingTop:0,paddingBottom:0,backgroundColor:'transparent',borderSize:0}}]
      if (!overlay.lock && !overlay.isDrawing()) figures.push({type:'rect',key:'resize-text',
        attrs:{x:b.hx-5,y:b.hy-5,width:10,height:10},styles:{style:'stroke_fill',borderColor:color,borderSize:1,color:color+'33'}})
      return figures
    }
  })
}
