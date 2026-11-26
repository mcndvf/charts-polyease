import {readFile,writeFile} from 'node:fs/promises'
const upstream=new URL('../node_modules/klinecharts/dist/umd/klinecharts.min.js',import.meta.url),dest=new URL('../public/vendor/klinecharts.min.js',import.meta.url)
let source=await readFile(upstream,'utf8')
function replaceOnce(from,to){if(source.split(from).length!==2)throw Error('Unexpected KLineChart 9.8.12 source');source=source.replace(from,to)}
// A second tap far from the first is an independent tap, not a discarded double tap.
// During an active drawing, a genuine double tap also commits the next anchor.
replaceOnce('this._mouseTouchMoveWithDownInfo(this._getCoordinate(e),this._tapCoordinate).manhattanDistance<30&&!this._cancelTap&&this._processEvent(i,this._handler.doubleTapEvent),this._resetTapTimeout();else this._cancelTap||','!this._cancelTap&&(this._mouseTouchMoveWithDownInfo(this._getCoordinate(e),this._tapCoordinate).manhattanDistance<30?this._processEvent(i,this._handler.doubleTapEvent):this._processEvent(i,this._handler.tapEvent)),this._resetTapTimeout();else this._cancelTap||')
replaceOnce('t.prototype.doubleTapEvent=function(t){return this.mouseDoubleClickEvent(t)}','t.prototype.doubleTapEvent=function(t){var p=this._chart.getChartStore().getOverlayStore().getProgressInstanceInfo();return p&&p.instance.isDrawing()?this.tapEvent(t):this.mouseDoubleClickEvent(t)}')
// Native candle renderer, not a second overlay candle. Scope the color
// map to this exact chart instance and its main candle pane.
replaceOnce('m[2]=y.noChangeWickColor);var _=u.convertToPixel(d)', 'm[2]=y.noChangeWickColor);var pe=o&&i.getWidget().getPane().getChart().pePineBarColors?.get(c.timestamp);if(pe)m=[pe,pe,pe];var _=u.convertToPixel(d)')
source='/* PolyEase: touch tap dispatch fix; upstream Apache-2.0 notice retained. See tools/patch-kline-touch.mjs. */\n'+source
if(process.argv.includes('--check')){if(await readFile(dest,'utf8')!==source)throw Error('Stale KLineChart touch patch')}
else await writeFile(dest,source)
