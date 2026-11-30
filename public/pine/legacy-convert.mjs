// Converts TradingView Pine v1–v4 indicator/strategy source to Pine v5, so
// scripts copied from older TradingView publications can run without the user
// opening the TradingView converter first. The rewrite is token based: strings
// and comments are never touched, and names the script declares itself are
// never renamed. It returns null when the source is not a legacy script.
//
// Covered: //@version, study(), namespaced built-ins (ta./math./str./request./
// ticker.), legacy built-in variables (tr, vwap, obv, period, tickerid, ...),
// bare v1–v3 colour and plot-style constants, input(type=...), iff(), offset(),
// transp=, strategy.entry/order long=, and v1–v3 self-referencing variables.

const TA = new Set('accdist alma atr barssince bb bbw cci change cmo cog correlation cross crossover crossunder cum dev dmi ema falling highest highestbars hma kc kcw linreg lowest lowestbars macd median mfi mode mom percentile_linear_interpolation percentile_nearest_rank percentrank pivothigh pivotlow range rising rma roc rsi sar sma stdev stoch supertrend swma tr tsi valuewhen variance vwap vwma wma wpr'.split(' '))
const TA_VARS = new Set('accdist iii nvi obv pvi pvt tr vwap wad wvad'.split(' '))
const MATH = new Set('abs acos asin atan avg ceil cos exp floor log log10 max min pow random round sign sin sqrt sum tan todegrees toradians'.split(' '))
const CALL_RENAMES = {
  study: 'indicator', security: 'request.security', financial: 'request.financial', quandl: 'request.quandl',
  splits: 'request.splits', dividends: 'request.dividends', earnings: 'request.earnings',
  tostring: 'str.tostring', tonumber: 'str.tonumber', tickerid: 'ticker.new', heikinashi: 'ticker.heikinashi',
  renko: 'ticker.renko', linebreak: 'ticker.linebreak', kagi: 'ticker.kagi', pointfigure: 'ticker.pointfigure',
  'input.integer': 'input.int', 'input.resolution': 'input.timeframe',
}
const VAR_RENAMES = {
  period: 'timeframe.period', interval: 'timeframe.multiplier', isintraday: 'timeframe.isintraday',
  isdaily: 'timeframe.isdaily', isweekly: 'timeframe.isweekly', ismonthly: 'timeframe.ismonthly',
  isdwm: 'timeframe.isdwm', isminutes: 'timeframe.isminutes', isseconds: 'timeframe.isseconds',
  tickerid: 'syminfo.tickerid', ticker: 'syminfo.ticker', n: 'bar_index',
  'input.integer': 'input.int', 'input.resolution': 'input.timeframe',
}
const COLORS = new Set('aqua black blue fuchsia gray green lime maroon navy olive orange purple red silver teal white yellow'.split(' '))
const PLOT_STYLES = new Set('line stepline histogram cross area columns circles linebr areabr'.split(' '))
const HLINE_STYLES = new Set('dotted dashed solid'.split(' '))
const LEGACY_CONSTANTS = { 'label.style_labelup': 'label.style_label_up', 'label.style_labeldown': 'label.style_label_down' }
const INPUT_TYPES = {
  bool: 'bool', integer: 'int', int: 'int', timeframe: 'timeframe', float: 'float', string: 'string', source: 'source', resolution: 'timeframe',
  symbol: 'symbol', session: 'session', color: 'color', time: 'time', price: 'price',
}
// Position of the colour argument for calls that accepted transp=.
const COLOR_POS = { plot: 2, plotshape: 4, plotchar: 4, plotarrow: null, fill: 2, bgcolor: 0, plotcandle: 4, plotbar: 4 }

function tokenize(src) {
  const out = []
  let i = 0
  const push = (type, text) => out.push({ type, text })
  while (i < src.length) {
    const c = src[i]
    if (c === '\n') { push('nl', c); i++; continue }
    if (c === ' ' || c === '\t' || c === '\r' || c === '﻿') { let j = i; while (j < src.length && ' \t\r﻿'.includes(src[j])) j++; push('ws', src.slice(i, j)); i = j; continue }
    if (c === '/' && src[i + 1] === '/') { let j = src.indexOf('\n', i); if (j < 0) j = src.length; push('comment', src.slice(i, j)); i = j; continue }
    if (c === '"' || c === "'") { let j = i + 1; while (j < src.length && src[j] !== c && src[j] !== '\n') { if (src[j] === '\\') j++; j++ } push('string', src.slice(i, j + 1)); i = j + 1; continue }
    if (c === '#' && /[0-9a-fA-F]/.test(src[i + 1] ?? '')) { let j = i + 1; while (/[0-9a-fA-F]/.test(src[j] ?? '')) j++; push('color', src.slice(i, j)); i = j; continue }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] ?? ''))) { const m = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(src.slice(i)); push('num', m[0]); i += m[0].length; continue }
    if (/[A-Za-z_]/.test(c)) { const m = /^[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*/.exec(src.slice(i)); push('id', m[0]); i += m[0].length; continue }
    const two = src.slice(i, i + 2)
    if ([':=', '==', '!=', '<=', '>=', '=>', '+=', '-=', '*=', '/=', '%='].includes(two)) { push('op', two); i += 2; continue }
    push('op', c); i++
  }
  return out
}
const text = ts => ts.map(t => t.text).join('')
const next = (ts, i) => { let j = i + 1; while (j < ts.length && ts[j].type === 'ws') j++; return j }
const prev = (ts, i) => { let j = i - 1; while (j >= 0 && ts[j].type === 'ws') j--; return j }

// Names the script declares (variables, functions, parameters, tuple members).
function declaredNames(src) {
  const names = new Set(), functions = new Set()
  names.functions = functions
  for (const line of src.split('\n')) {
    const code = line.replace(/\/\/.*$/, '')
    let m = /^\s*(?:var\s+|varip\s+)?(?:(?:float|int|bool|string|color|line|label|box|table)\s+)?([A-Za-z_]\w*)\s*(?::=|=(?![=>]))/.exec(code)
    if (m) names.add(m[1])
    m = /^\s*\[([^\]]+)\]\s*=/.exec(code)
    if (m) m[1].split(',').forEach(x => names.add(x.trim()))
    m = /^\s*([A-Za-z_]\w*)\s*\(([^)]*)\)\s*=>/.exec(code)
    if (m) { names.add(m[1]); functions.add(m[1]); m[2].split(',').forEach(p => { const n = p.trim().split(/\s+/).pop(); if (n) names.add(n.replace(/=.*/, '')) }) }
  }
  return names
}

function splitArgs(ts, open) {
  // ts[open] is '('; returns {close, args:[{start,end,name,valueStart}]}
  let depth = 0, start = open + 1
  const args = []
  for (let i = open; i < ts.length; i++) {
    const t = ts[i]
    if (t.type !== 'op') continue
    if ('([{'.includes(t.text)) depth++
    else if (')]}'.includes(t.text)) {
      depth--
      if (depth === 0) { if (i > start || args.length) args.push({ start, end: i }); return { close: i, args: args.map(a => kw(ts, a)).filter(a => text(ts.slice(a.start, a.end)).trim() !== '' || args.length > 1) } }
    } else if (t.text === ',' && depth === 1) { args.push({ start, end: i }); start = i + 1 }
  }
  return null
}
// A name assigned a string literal in a top-level declaration
// (`A = 'x'` or `A = 'x', B = 'y'`); used to type input(defval, options).
function stringConstant(ts, name) {
  if (!/^[A-Za-z_]\w*$/.test(name)) return false
  for (let i = 0; i < ts.length; i++) {
    if (ts[i].type !== 'id' || ts[i].text !== name) continue
    const p = prev(ts, i)
    if (p >= 0 && ts[p].type !== 'nl' && !(ts[p].type === 'op' && ts[p].text === ',')) continue
    if (p >= 0 && ts[p].type === 'nl' && i - p > 1) continue
    const e = next(ts, i), v = next(ts, e)
    if (ts[e]?.type === 'op' && ts[e].text === '=' && ts[v]?.type === 'string') return true
  }
  return false
}
// Arguments continued on a new line start with line breaks or comments.
const nextCode = (ts, i) => { let j = i + 1; while (j < ts.length && ['ws', 'nl', 'comment'].includes(ts[j].type)) j++; return j }
function kw(ts, a) {
  const f = nextCode(ts, a.start - 1)
  if (f < a.end && ts[f].type === 'id' && !ts[f].text.includes('.')) {
    const e = nextCode(ts, f)
    if (e < a.end && ts[e].type === 'op' && ts[e].text === '=') return { ...a, name: ts[f].text, valueStart: e + 1 }
  }
  return { ...a, name: null, valueStart: a.start }
}

export function legacyPineVersion(source) {
  const src = String(source ?? '').replace(/\r\n?/g, '\n')
  const m = /^[ \t]*\/\/[ \t]*@version[ \t]*=[ \t]*(\d+)[ \t]*$/m.exec(src)
  if (m) {
    if (/^[1-4]$/.test(m[1])) return Number(m[1])
    // A v5/v6 label on a study() script whose body uses no v5 namespaces is v4 code.
    return /^[56]$/.test(m[1]) && !/^(?:indicator|strategy|library)[ \t]*\(/m.test(src) && /^[ \t]*study[ \t]*\(/m.test(src) && !/\b(?:ta|math|request|str)\.[a-z]/.test(src) ? 4 : null
  }
  // TradingView treats a script without //@version as v1.
  return /^[ \t]*(study|strategy)[ \t]*\(/m.test(src) && !/\b(?:ta|math|request|str)\.[a-z]/.test(src) ? 1 : null
}

export function convertLegacyPine(source) {
  const version = legacyPineVersion(source)
  if (!version) return null
  let src = String(source).replace(/\r\n?/g, '\n').replace(/^﻿/, '')
  const declared = declaredNames(src)
  const notes = new Set()
  if (version <= 3) src = splitSelfReferences(src, declared, notes)
  const ts = tokenize(src)
  const out = rewrite(ts, 0, ts.length, declared, version, notes)
  let result = out.replace(/^[ \t]*\/\/[ \t]*@version[ \t]*=[ \t]*\d+[ \t]*$/m, '//@version=5')
  if (!/^\/\/@version=5$/m.test(result)) result = '//@version=5\n' + result
  return { source: result, from: version, notes: [...notes] }
}

function rewrite(ts, from, to, declared, version, notes, ctx = null) {
  let out = ''
  for (let i = from; i < to; i++) {
    const t = ts[i]
    if (t.type !== 'id') { out += t.text; continue }
    const p = prev(ts, i)
    if (p >= 0 && ts[p].type === 'op' && ts[p].text === '.') { out += t.text; continue }
    const n = next(ts, i)
    const isCall = n < to && ts[n].type === 'op' && ts[n].text === '('
    const isKwName = n < to && ts[n].type === 'op' && ts[n].text === '=' && p >= 0 && ts[p].type === 'op' && (ts[p].text === '(' || ts[p].text === ',')
    const name = t.text
    if (isKwName) { out += name; continue }
    if (isCall && !declared.functions.has(name)) {
      const call = splitArgs(ts, n)
      if (call) {
        const res = rewriteCall(ts, name, n, call, declared, version, notes)
        if (res !== null) { out += res; i = call.close; continue }
      }
    }
    out += renameIdentifier(name, isCall, declared, ts, i, ctx)
  }
  return out
}

function renameIdentifier(name, isCall, declared, ts, i, ctx) {
  if (LEGACY_CONSTANTS[name]) return LEGACY_CONSTANTS[name]
  if (isCall) {
    if (declared.functions.has(name)) return name
    if (CALL_RENAMES[name]) return CALL_RENAMES[name]
    if (TA.has(name)) return 'ta.' + name
    if (MATH.has(name)) return 'math.' + name
    return name
  }
  if (declared.has(name)) return name
  if (TA_VARS.has(name)) return 'ta.' + name
  if (VAR_RENAMES[name]) return VAR_RENAMES[name]
  if (COLORS.has(name)) return 'color.' + name
  if (ctx?.styleValue && PLOT_STYLES.has(name)) return 'plot.style_' + name
  if (ctx?.lineStyleValue && HLINE_STYLES.has(name)) return 'hline.style_' + name
  return name
}

function argText(ts, a, declared, version, notes, ctx) {
  return rewrite(ts, a.valueStart, a.end, declared, version, notes, ctx).trim()
}

function rewriteCall(ts, name, open, call, declared, version, notes) {
  const { args } = call
  const arg = (a, ctx) => argText(ts, a, declared, version, notes, { inArgs: true, ...ctx })
  const render = (fn, list) => fn + '(' + list.map(a => (a.name ? a.name + ' = ' : '') + a.value).join(', ') + ')'
  const plain = () => args.map(a => ({ name: a.name, value: arg(a, { styleValue: a.name === 'style', lineStyleValue: a.name === 'linestyle' || a.name === 'style' }) }))
  if (name === 'iff' && args.length === 3 && args.every(a => !a.name)) {
    const [c, x, y] = args.map(a => arg(a))
    return '(' + c + ' ? ' + x + ' : ' + y + ')'
  }
  if (name === 'offset' && args.length === 2 && args.every(a => !a.name)) {
    const [s, k] = args.map(a => arg(a))
    return '(' + s + ')[' + k + ']'
  }
  if (name === 'input') {
    let list = plain()
    let type = list.find(a => a.name === 'type')
    const positional = list.filter(a => !a.name)
    if (!type && positional.length >= 3 && INPUT_TYPES[positional[2].value.replace(/^input\./, '')]) type = positional[2]
    let kind = type ? INPUT_TYPES[type.value.replace(/^input\./, '')] : null
    if (type && !kind) return render('input', list)
    list = list.filter(a => a !== type)
    if (!kind && list.some(a => a.name === 'options' || a.name === 'minval' || a.name === 'maxval' || a.name === 'step')) {
      const d = (list.find(a => a.name === 'defval') ?? list.find(a => !a.name))?.value ?? ''
      kind = /^["']/.test(d) || stringConstant(ts, d) ? 'string' : /^-?\d+$/.test(d) ? 'int' : /^-?(\d+\.\d*|\.\d+)/.test(d) ? 'float' : /^(true|false)$/.test(d) ? 'bool' : null
      if (!kind) return render('input', list)
    }
    return render(kind ? 'input.' + kind : 'input', list)
  }
  if (name === 'study') {
    const list = plain().map(a => a.name === 'resolution' ? { ...a, name: 'timeframe' } : a.name === 'resolution_gaps' ? { ...a, name: 'timeframe_gaps' } : a)
    return render('indicator', list)
  }
  if ((name === 'strategy.entry' || name === 'strategy.order')) {
    const list = plain().map((a, k) => {
      const dir = v => v === 'true' ? 'strategy.long' : v === 'false' ? 'strategy.short' : v
      if (a.name === 'long') return { name: 'direction', value: dir(a.value) }
      if (!a.name && k === 1) return { ...a, value: dir(a.value) }
      return a
    })
    return render(name, list)
  }
  if (name === 'hline') return render(name, plain())
  if (name in COLOR_POS) {
    const list = plain()
    const transp = list.find(a => a.name === 'transp')
    if (!transp) return render(name, list)
    notes.add('transp')
    const rest = list.filter(a => a !== transp)
    let target = rest.find(a => a.name === 'color')
    if (!target && COLOR_POS[name] !== null) {
      const positional = rest.filter(a => !a.name)
      if (positional.length > COLOR_POS[name]) target = positional[COLOR_POS[name]]
    }
    const t = transp.value
    if (target) target.value = /^(?:na|color\.new\(.*\))$/.test(target.value) ? target.value : 'color.new(' + target.value + ', ' + t + ')'
    else if (name !== 'bgcolor') rest.push({ name: 'color', value: 'color.new(color.blue, ' + t + ')' })
    return render(name, rest)
  }
  return null
}

// Pine v1–v3 allowed "x = nz(x[1]) + 1"; v4+ needs a declaration and :=.
function splitSelfReferences(src, declaredAll, notes) {
  const seen = new Set()
  const lines = src.split('\n')
  const out = []
  for (const line of lines) {
    const m = /^(\s*)([A-Za-z_]\w*)\s*=(?![=>])(.*)$/.exec(line)
    if (m && !seen.has(m[2])) {
      const [, indent, name, rhs] = m
      const code = rhs.replace(/\/\/.*$/, '')
      if (new RegExp('(^|[^\\w.])' + name + '\\s*\\[').test(code)) {
        const boolish = /\b(true|false)\b/.test(code) && !/[0-9]/.test(code.replace(new RegExp(name + '\\s*\\[\\s*\\d+\\s*\\]', 'g'), ''))
        out.push(indent + name + ' = ' + (boolish ? 'false' : '0.0'))
        out.push(indent + name + ' :=' + rhs)
        seen.add(name); notes.add('self-reference')
        continue
      }
    }
    if (m) seen.add(m[2])
    out.push(line)
  }
  return out.join('\n')
}
