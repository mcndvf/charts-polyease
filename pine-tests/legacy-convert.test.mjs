// node --test pine-tests/legacy-convert.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import {convertLegacyPine, legacyPineVersion} from '../public/pine/legacy-convert.mjs'

const conv = s => convertLegacyPine(s)?.source

test('detects legacy versions and leaves v5/v6 alone', () => {
  assert.equal(legacyPineVersion('//@version=4\nstudy("x")\nplot(close)'), 4)
  assert.equal(legacyPineVersion('study("x")\nplot(sma(close,2))'), 1)
  assert.equal(legacyPineVersion('//@version=5\nindicator("x")\nplot(close)'), null)
  assert.equal(convertLegacyPine('//@version=6\nindicator("x")\nplot(close)'), null)
})

test('v4 squeeze-style script: namespaces, iff, input type, study', () => {
  const out = conv(`//@version=4
study(shorttitle = "SQZ", title="Squeeze", overlay=false)
useTR = input(true, title="Use TR", type=input.bool)
len = input(20, type=input.integer)
basis = sma(close, len)
range = useTR ? tr : (high - low)
val = linreg(close - avg(avg(highest(high, len), lowest(low, len)), sma(close, len)), len, 0)
bcolor = iff(val > 0, iff(val > nz(val[1]), color.lime, color.green), color.red)
plot(val, color=bcolor, style=plot.style_histogram, linewidth=4)`)
  assert.match(out, /^\/\/@version=5$/m)
  assert.match(out, /indicator\(shorttitle = "SQZ"/)
  assert.match(out, /useTR = input\.bool\(true, title = "Use TR"\)/)
  assert.match(out, /len = input\.int\(20\)/)
  assert.match(out, /basis = ta\.sma\(close, len\)/)
  assert.match(out, /range = useTR \? ta\.tr : \(high - low\)/)
  assert.match(out, /ta\.linreg\(close - math\.avg\(math\.avg\(ta\.highest/)
  assert.match(out, /bcolor = \(val > 0 \? \(val > nz\(val\[1\]\) \? color\.lime : color\.green\) : color\.red\)/)
})

test('v3 bare colours, styles, transp, hline styles and legacy variables', () => {
  const out = conv(`//@version=3
study("t", overlay=true)
len = input(14, title="L", type=integer, options=[7,14,21])
src = input(close, "Src", source)
mode = input("EMA", options=["EMA","SMA"])
hline(0, linestyle=dotted, color=gray)
plot(ema(src, len), color=lime, style=line, transp=40)
plot(security(tickerid, period, close))
label.new(n, high, "x", style=label.style_labeldown)`)
  assert.match(out, /len = input\.int\(14, title = "L", options = \[7,14,21\]\)/)
  assert.match(out, /src = input\.source\(close, "Src"\)/)
  assert.match(out, /mode = input\.string\("EMA"/)
  assert.match(out, /hline\(0, linestyle = hline\.style_dotted, color = color\.gray\)/)
  assert.match(out, /plot\(ta\.ema\(src, len\), color = color\.new\(color\.lime, 40\), style = plot\.style_line\)/)
  assert.match(out, /request\.security\(syminfo\.tickerid, timeframe\.period, close\)/)
  assert.match(out, /label\.new\(bar_index, high, "x", style=label\.style_label_down\)/)
})

test('names the script declares are never renamed', () => {
  const out = conv(`//@version=4
study("t")
atr = atr(14)
red = 3
period = input(10)
f(n) => n * 2
plot(atr + red + f(period))`)
  assert.match(out, /atr = ta\.atr\(14\)/)       // the call is the built-in
  assert.match(out, /plot\(atr \+ red \+ f\(period\)\)/) // the variables stay
})

test('v1-v3 self-referencing variables become a declaration plus :=', () => {
  const out = conv(`//@version=2
study("t")
x = nz(x[1]) + 1
plot(x)`)
  assert.match(out, /^x = 0\.0\nx := nz\(x\[1\]\) \+ 1$/m)
})

test('strings and comments are untouched; strategy long= becomes direction=', () => {
  const out = conv(`//@version=4
strategy("s") // sma(close) in a comment
t = "sma(close) in a string"
strategy.entry("L", long=true, when=crossover(close, sma(close, 9)))`)
  assert.match(out, /\/\/ sma\(close\) in a comment/)
  assert.match(out, /"sma\(close\) in a string"/)
  assert.match(out, /strategy\.entry\("L", direction = strategy\.long, when = ta\.crossover\(close, ta\.sma\(close, 9\)\)\)/)
})
