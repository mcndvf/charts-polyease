/*! MIT License

Copyright (c) 2026 Opus Aether AI

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
 */
var on=Object.freeze([Object.freeze({id:"CBOE:VIX",ticker:"VIX",names:Object.freeze(["CBOE Volatility Index","\u6050\u614C\u6307\u6570","\u6050\u614C\u6307\u6578"]),category:"index",source:"CBOE",unit:"index points",nativePeriod:"1d",periods:Object.freeze(["1d","1w","1M"]),tradable:!1,realtime:!1})]),_r=new Map(on.map(e=>[e.id,e]));var Qe=864e5,ht=7*Qe,Dt=4*Qe,Mt=31*Qe;function vt(e,t){if(t==="1d")return Math.floor(e/Qe)*Qe;if(t==="1w")return Math.floor((e-Dt)/ht)*ht+Dt;if(t==="1M"){let l=new Date(e);return Date.UTC(l.getUTCFullYear(),l.getUTCMonth(),1)}throw Error("Unsupported financial period")}function St(e,t){let l=vt(e,t);if(t==="1M"){let h=new Date(l);return Date.UTC(h.getUTCFullYear(),h.getUTCMonth()+1,1)}return l+(t==="1w"?ht:Qe)}var At=e=>e===Qe?"1d":e===ht?"1w":e===Mt?"1M":null,Tt=e=>({D:Qe,"1D":Qe,W:ht,"1W":ht,M:Mt,"1M":Mt})[e];var ln={"Std.greaterOrEqual":{stdName:"Std.greaterOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.lessOrEqual":{stdName:"Std.lessOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.equal":{stdName:"Std.equal",returnsBoolean:!0,supportsEpsilon:!0},"Std.greater":{stdName:"Std.greater",returnsBoolean:!0,supportsEpsilon:!0},"Std.less":{stdName:"Std.less",returnsBoolean:!0,supportsEpsilon:!0}},cn={"Std.ge":{stdName:"Std.ge",returnsBoolean:!1},"Std.le":{stdName:"Std.le",returnsBoolean:!1},"Std.eq":{stdName:"Std.eq",returnsBoolean:!1},"Std.neq":{stdName:"Std.neq",returnsBoolean:!1},"Std.gt":{stdName:"Std.gt",returnsBoolean:!1},"Std.lt":{stdName:"Std.lt",returnsBoolean:!1}};({...ln,...cn});var un={"math.abs":{jsName:"Math.abs",isMath:!0,argCount:1,description:"Absolute value"},"math.sign":{jsName:"Math.sign",isMath:!0,argCount:1,description:"Sign of number (-1, 0, 1)"},"math.floor":{jsName:"Math.floor",isMath:!0,argCount:1,description:"Round down to nearest integer"},"math.ceil":{jsName:"Math.ceil",isMath:!0,argCount:1,description:"Round up to nearest integer"},"math.round":{jsName:"Math.round",isMath:!0,argCount:1,description:"Round to nearest integer"},"math.round_to_mintick":{jsName:"_roundToMintick",isMath:!1,argCount:1,description:"Round to minimum tick size"}},pn={"math.pow":{jsName:"Math.pow",isMath:!0,argCount:2,description:"Base raised to power"},"math.sqrt":{jsName:"Math.sqrt",isMath:!0,argCount:1,description:"Square root"},"math.exp":{jsName:"Math.exp",isMath:!0,argCount:1,description:"e raised to power"},"math.log":{jsName:"Math.log",isMath:!0,argCount:1,description:"Natural logarithm"},"math.log10":{jsName:"Math.log10",isMath:!0,argCount:1,description:"Base 10 logarithm"}},dn={"math.sin":{jsName:"Math.sin",isMath:!0,argCount:1,description:"Sine (radians)"},"math.cos":{jsName:"Math.cos",isMath:!0,argCount:1,description:"Cosine (radians)"},"math.tan":{jsName:"Math.tan",isMath:!0,argCount:1,description:"Tangent (radians)"},"math.asin":{jsName:"Math.asin",isMath:!0,argCount:1,description:"Arcsine (returns radians)"},"math.acos":{jsName:"Math.acos",isMath:!0,argCount:1,description:"Arccosine (returns radians)"},"math.atan":{jsName:"Math.atan",isMath:!0,argCount:1,description:"Arctangent (returns radians)"},"math.todegrees":{jsName:"_toDegrees",isMath:!1,argCount:1,description:"Convert radians to degrees"},"math.toradians":{jsName:"_toRadians",isMath:!1,argCount:1,description:"Convert degrees to radians"}},fn={"math.max":{jsName:"Math.max",isMath:!0,minArgs:2,description:"Maximum of values"},"math.min":{jsName:"Math.min",isMath:!0,minArgs:2,description:"Minimum of values"},"math.avg":{jsName:"_avg",isMath:!1,minArgs:2,description:"Average of values"},"math.sum":{jsName:"_pineSum",isMath:!1,minArgs:1,description:"Sum of values"}},mn={"math.random":{jsName:"Math.random",isMath:!0,argCount:0,description:"Random number between 0 and 1"}},Kt={...un,...pn,...dn,...fn,...mn};var hn={"ta.sma":{stdName:"Std.sma",needsSeries:!0,contextArg:!0,argCount:2,description:"Simple Moving Average"},"ta.ema":{stdName:"Std.ema",needsSeries:!0,contextArg:!0,argCount:2,description:"Exponential Moving Average"},"ta.wma":{stdName:"Std.wma",needsSeries:!0,contextArg:!0,argCount:2,description:"Weighted Moving Average"},"ta.rma":{stdName:"Std.rma",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Moving Average (used in RSI)"},"ta.vwma":{stdName:"Std.vwma",needsSeries:!0,contextArg:!0,argCount:2,description:"Volume-Weighted Moving Average"},"ta.swma":{stdName:"Std.swma",needsSeries:!0,contextArg:!0,argCount:1,description:"Symmetrically Weighted Moving Average (length 4)"},"ta.alma":{stdName:"Std.alma",needsSeries:!0,contextArg:!0,argCount:4,description:"Arnaud Legoux Moving Average (series, length, offset, sigma)"},"ta.hma":{stdName:"StdPlus.hma",needsSeries:!0,contextArg:!0,argCount:2,description:"Hull Moving Average"},"ta.linreg":{stdName:"Std.linreg",needsSeries:!0,contextArg:!0,argCount:3,description:"Linear Regression (series, length, offset)"},"ta.smma":{stdName:"Std.smma",needsSeries:!0,contextArg:!0,argCount:2,description:"Smoothed Moving Average (SMMA)"},"ta.sum":{stdName:"Std.sum",needsSeries:!0,contextArg:!0,argCount:2,description:"Sliding sum of last y values of x"}},gn={"ta.rsi":{stdName:"Std.rsi",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Strength Index"},"ta.stoch":{stdName:"Std.stoch",needsSeries:!1,contextArg:!0,argCount:4,description:"Stochastic (close, high, low, length)"},"ta.tsi":{stdName:"Std.tsi",needsSeries:!0,contextArg:!0,argCount:3,description:"True Strength Index (series, short, long)"},"ta.cci":{stdName:"Std.cci",needsSeries:!0,contextArg:!0,argCount:2,description:"Commodity Channel Index (source, length)"},"ta.mfi":{stdName:"Std.mfi",needsSeries:!1,contextArg:!0,argCount:2,description:"Money Flow Index (hlc3, length)"},"ta.roc":{stdName:"Std.roc",needsSeries:!0,contextArg:!0,argCount:2,description:"Rate of Change"},"ta.mom":{stdName:"StdPlus.mom",needsSeries:!0,contextArg:!0,argCount:2,description:"Momentum"},"ta.change":{stdName:"Std.change",needsSeries:!0,contextArg:!1,argCount:2,description:"Difference from n bars ago"},"ta.percentrank":{stdName:"Std.percentrank",needsSeries:!0,contextArg:!0,argCount:2,description:"Percent Rank"},"ta.wpr":{stdName:"StdPlus.wpr",needsSeries:!1,contextArg:!0,argCount:1,description:"Williams %R oscillator (-100 to 0 range)"},"ta.cmo":{stdName:"StdPlus.cmo",needsSeries:!0,contextArg:!0,argCount:2,description:"Chande Momentum Oscillator"},"ta.ao":{stdName:"StdPlus.ao",needsSeries:!1,contextArg:!0,argCount:0,description:"Awesome Oscillator (Bill Williams)"}},yn={"ta.atr":{stdName:"Std.atr",needsSeries:!1,contextArg:!0,argCount:1,description:"Average True Range"},"ta.tr":{stdName:"Std.tr",needsSeries:!1,contextArg:!0,argCount:0,description:"True Range"},"ta.stdev":{stdName:"Std.stdev",needsSeries:!0,contextArg:!0,argCount:2,description:"Standard Deviation"},"ta.variance":{stdName:"Std.variance",needsSeries:!0,contextArg:!0,argCount:2,description:"Variance"},"ta.dev":{stdName:"Std.dev",needsSeries:!0,contextArg:!0,argCount:2,description:"Deviation from SMA"}},bn={"ta.highest":{stdName:"Std.highest",needsSeries:!0,contextArg:!0,argCount:2,description:"Highest value over length bars"},"ta.lowest":{stdName:"Std.lowest",needsSeries:!0,contextArg:!0,argCount:2,description:"Lowest value over length bars"},"ta.highestbars":{stdName:"Std.highestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to highest bar"},"ta.lowestbars":{stdName:"Std.lowestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to lowest bar"},"ta.median":{stdName:"Std.median",needsSeries:!0,contextArg:!0,argCount:2,description:"Median value over length bars"},"ta.mode":{stdName:"Std.mode",needsSeries:!0,contextArg:!0,argCount:2,description:"Mode value over length bars"}},_n={"ta.adx":{stdName:"Std.adx",needsSeries:!1,contextArg:!0,argCount:2,description:"Average Directional Index (diLength, adxSmoothing)"},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, atrPeriod)"},"ta.sar":{stdName:"Std.sar",needsSeries:!1,contextArg:!0,argCount:3,description:"Parabolic SAR (start, inc, max)"},"ta.pivothigh":{stdName:"Std.pivothigh",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot High (series, leftbars, rightbars)"},"ta.pivotlow":{stdName:"Std.pivotlow",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot Low (series, leftbars, rightbars)"}},Nn={"ta.cross":{stdName:"Std.cross",needsSeries:!1,contextArg:!0,argCount:2,description:"Two series crossed each other"},"ta.crossover":{stdName:"StdPlus.crossover",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed above second"},"ta.crossunder":{stdName:"StdPlus.crossunder",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed below second"},"ta.rising":{stdName:"Std.rising",needsSeries:!0,contextArg:!0,argCount:2,description:"Series rising for length bars"},"ta.falling":{stdName:"Std.falling",needsSeries:!0,contextArg:!0,argCount:2,description:"Series falling for length bars"}},vn={"ta.obv":{stdName:"Std.obv",needsSeries:!1,contextArg:!0,argCount:0,description:"On Balance Volume"},"ta.cum":{stdName:"Std.cum",needsSeries:!0,contextArg:!0,argCount:1,description:"Cumulative sum"},"ta.accdist":{stdName:"Std.accdist",needsSeries:!1,contextArg:!0,argCount:0,description:"Accumulation/Distribution Index"},"ta.vwap":{stdName:"StdPlus.vwap",needsSeries:!1,contextArg:!0,argCount:0,description:"Volume-Weighted Average Price"}},xn={"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)"},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)"},"ta.bbw":{stdName:"StdPlus.bbw",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands Width"},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)"},"ta.kcw":{stdName:"StdPlus.kcw",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels Width"},"ta.donchian":{stdName:"Std.donchian",needsSeries:!1,contextArg:!0,argCount:1,description:"Donchian Channels"}},wn={"ta.correlation":{stdName:"Std.correlation",needsSeries:!1,contextArg:!0,argCount:3,description:"Correlation coefficient (series1, series2, length)"},"ta.cov":{stdName:"Std.cov",needsSeries:!1,contextArg:!0,argCount:3,description:"Covariance (series1, series2, length)"}},Sn={"ta.barssince":{stdName:"Std.barssince",needsSeries:!1,contextArg:!0,argCount:1,description:"Bars since condition was true"},"ta.valuewhen":{stdName:"Std.valuewhen",needsSeries:!1,contextArg:!0,argCount:3,description:"Value when condition was true (condition, source, occurrence)"}},Yt={"ta.macd":{stdName:"StdPlus.macd",needsSeries:!0,contextArg:!0,argCount:4,description:"MACD (series, fastLen, slowLen, signalLen)",outputCount:3,outputNames:["macdLine","signalLine","histogram"]},"ta.dmi":{stdName:"Std.dmi",needsSeries:!1,contextArg:!0,argCount:2,description:"Directional Movement Index (diLength, adxSmoothing)",outputCount:5,outputNames:["plusDI","minusDI","dx","adx","adxr"]},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, period)",outputCount:2,outputNames:["supertrend","direction"]}},Zt={...hn,...gn,...yn,...bn,..._n,...Nn,...vn,...xn,...wn,...Sn},An={year:{stdName:"Std.year",needsContext:!0,description:"Year of current bar in exchange timezone"},month:{stdName:"Std.month",needsContext:!0,description:"Month of current bar (1-12)"},weekofyear:{stdName:"Std.weekofyear",needsContext:!0,description:"Week number of year"},dayofmonth:{stdName:"Std.dayofmonth",needsContext:!0,description:"Day of month (1-31)"},dayofweek:{stdName:"Std.dayofweek",needsContext:!0,description:"Day of week (1=Sunday, 7=Saturday)"},hour:{stdName:"Std.hour",needsContext:!0,description:"Hour (0-23)"},minute:{stdName:"Std.minute",needsContext:!0,description:"Minute (0-59)"},second:{stdName:"Std.second",needsContext:!0,description:"Second (0-59)"}},En={"timeframe.period":{stdName:"Std.period",needsContext:!0,description:'Current resolution string (e.g., "60", "D", "W")'},"timeframe.isdwm":{stdName:"Std.isdwm",needsContext:!0,description:"Is daily, weekly, or monthly timeframe"},"timeframe.isintraday":{stdName:"Std.isintraday",needsContext:!0,description:"Is intraday timeframe"},"timeframe.isdaily":{stdName:"Std.isdaily",needsContext:!0,description:"Is daily timeframe"},"timeframe.isweekly":{stdName:"Std.isweekly",needsContext:!0,description:"Is weekly timeframe"},"timeframe.ismonthly":{stdName:"Std.ismonthly",needsContext:!0,description:"Is monthly timeframe"},"timeframe.multiplier":{stdName:"Std.interval",needsContext:!0,description:"Timeframe multiplier"}},kn={time:{stdName:"Std.time",needsContext:!0,description:"UNIX time of current bar opening"},time_close:{stdName:"_getTimeClose",needsContext:!0,description:"UNIX time of current bar closing (calculated from bar open + timeframe)"},time_tradingday:{stdName:"_getTradingDayTime",needsContext:!0,description:"UNIX time of trading day start (midnight of the trading day)"}},In={"session.ismarket":{stdName:"_isMarketSession",needsContext:!0,description:"Is regular market session"},"session.ispremarket":{stdName:"_isPremarket",needsContext:!0,description:"Is premarket session"},"session.ispostmarket":{stdName:"_isPostmarket",needsContext:!0,description:"Is postmarket session"}},Jt={...An,...En,...kn,...In},Cn={"array.new":{stdName:"_arrayNew",description:"Create new array (Pine v6 generic, type stripped by parser)"},"array.new_line":{stdName:"_arrayNewLine",description:"Create new line array"},"array.new_box":{stdName:"_arrayNewBox",description:"Create new box array"},"array.new_label":{stdName:"_arrayNewLabel",description:"Create new label array"},"array.new_table":{stdName:"_arrayNewTable",description:"Create new table array"},"array.new_color":{stdName:"_arrayNewAny",description:"Create new color array"},"array.new_map":{stdName:"_arrayNewAny",description:"Create new map array"},"array.new_matrix":{stdName:"_arrayNewAny",description:"Create new matrix array"},"array.new_float":{stdName:"_arrayNewFloat",description:"Create new float array"},"array.new_int":{stdName:"_arrayNewInt",description:"Create new int array"},"array.new_bool":{stdName:"_arrayNewBool",description:"Create new bool array"},"array.new_string":{stdName:"_arrayNewString",description:"Create new string array"},"array.push":{stdName:"_arrayPush",description:"Add element to end"},"array.unshift":{stdName:"_arrayUnshift",description:"Add element to start"},"array.pop":{stdName:"_arrayPop",description:"Remove and return last element"},"array.shift":{stdName:"_arrayShift",description:"Remove and return first element"},"array.remove":{stdName:"_arrayRemove",description:"Remove and return element at index"},"array.get":{stdName:"_arrayGet",description:"Get element at index"},"array.set":{stdName:"_arraySet",description:"Set element at index"},"array.size":{stdName:"_arraySize",description:"Get array size"},"array.avg":{stdName:"_arrayAvg",description:"Average of array elements"},"array.sum":{stdName:"_arraySum",description:"Sum of array elements"},"array.min":{stdName:"_arrayMin",description:"Minimum element"},"array.max":{stdName:"_arrayMax",description:"Maximum element"},"array.stdev":{stdName:"_arrayStdev",description:"Standard deviation of elements"},"array.variance":{stdName:"_arrayVariance",description:"Variance of elements"},"array.sort":{stdName:"_arraySort",description:"Sort array"},"array.reverse":{stdName:"_arrayReverse",description:"Reverse array"},"array.slice":{stdName:"_arraySlice",description:"Get array slice"},"array.concat":{stdName:"_arrayConcat",description:"Concatenate arrays"},"array.copy":{stdName:"_arrayCopy",description:"Copy array"},"array.clear":{stdName:"_arrayClear",description:"Clear array"},"array.includes":{stdName:"_arrayIncludes",description:"Check if array includes value"},"array.indexof":{stdName:"_arrayIndexOf",description:"Find index of value"},"array.lastindexof":{stdName:"_arrayLastIndexOf",description:"Find last index of value"},"array.join":{stdName:"_arrayJoin",description:"Join array to string"},"array.from":{stdName:"_arrayFrom",description:"Create array from argument list"}},Mn=`
// Array helpers
const _arraySafeSize = (size) => {
  const n = Number(size);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(100000, Math.floor(n));
};
const _arrayMissingDrawingHandle = new Proxy({}, {
  get: (_target, prop) => {
    if (prop === Symbol.toPrimitive) return () => NaN;
    if (prop === 'valueOf') return () => NaN;
    if (prop === 'toString') return () => 'na';
    if (typeof prop === 'string' && prop.startsWith('get_')) {
      return () => NaN;
    }
    // set_* / delete / unknown handle members become no-ops.
    return () => undefined;
  },
});
const _arrayDrawingKinds = new Set(['line', 'box', 'label', 'table']);
const _arrayMarkKind = (arr, kind) => {
  if (!Array.isArray(arr)) return arr;
  if (typeof kind === 'string' && kind) {
    Object.defineProperty(arr, '__pineKind', {
      value: kind,
      enumerable: false,
      configurable: true,
      writable: true,
    });
  }
  return arr;
};
const _arrayEnsurePineMethods = (arr) => {
  if (!Array.isArray(arr)) return arr;
  if (typeof arr.size !== 'function') {
    Object.defineProperty(arr, 'size', {
      value: function() { return this.length; },
      enumerable: false,
    });
  }
  if (typeof arr.get !== 'function') {
    Object.defineProperty(arr, 'get', {
      value: function(i) {
        const idx = Math.floor(Number(i));
        if (Number.isFinite(idx) && idx >= 0 && idx < this.length) {
          return this[idx];
        }
        const kind = this.__pineKind;
        if (typeof kind === 'string' && _arrayDrawingKinds.has(kind)) {
          return _arrayMissingDrawingHandle;
        }
        return NaN;
      },
      enumerable: false,
    });
  }
  if (typeof arr.set !== 'function') {
    Object.defineProperty(arr, 'set', {
      value: function(i, v) { this[i] = v; return this; },
      enumerable: false,
    });
  }
  if (typeof arr.remove !== 'function') {
    Object.defineProperty(arr, 'remove', {
      value: function(i) {
        const idx = Math.floor(Number(i));
        if (!Number.isFinite(idx) || idx < 0 || idx >= this.length) return NaN;
        const removed = this.splice(idx, 1);
        return removed.length > 0 ? removed[0] : NaN;
      },
      enumerable: false,
    });
  }
  if (typeof arr.clear !== 'function') {
    Object.defineProperty(arr, 'clear', {
      value: function() { this.length = 0; return this; },
      enumerable: false,
    });
  }
  if (typeof arr.first !== 'function') {
    Object.defineProperty(arr, 'first', {
      value: function() {
        return this.length > 0 ? this[0] : NaN;
      },
      enumerable: false,
    });
  }
  if (typeof arr.last !== 'function') {
    Object.defineProperty(arr, 'last', {
      value: function() {
        return this.length > 0 ? this[this.length - 1] : NaN;
      },
      enumerable: false,
    });
  }
  return arr;
};
const _arrayAsArray = (arr) => Array.isArray(arr) ? arr : [];
const _arrayNumeric = (arr) => _arrayAsArray(arr).filter((v) => typeof v === 'number' && Number.isFinite(v));
const _arrayNew = (size = 0, val = NaN) => _arrayEnsurePineMethods(Array(_arraySafeSize(size)).fill(val));
const _arrayNewAny = (size = 0, val = NaN) => _arrayNew(size, val);
const _arrayNewLine = (size = 0, val = NaN) => _arrayMarkKind(_arrayNewAny(size, val), 'line');
const _arrayNewBox = (size = 0, val = NaN) => _arrayMarkKind(_arrayNewAny(size, val), 'box');
const _arrayNewLabel = (size = 0, val = NaN) => _arrayMarkKind(_arrayNewAny(size, val), 'label');
const _arrayNewTable = (size = 0, val = NaN) => _arrayMarkKind(_arrayNewAny(size, val), 'table');
const _arrayNewFloat = (size = 0, val = NaN) => _arrayNew(size, val);
const _arrayNewInt = (size = 0, val = 0) => _arrayNew(size, val);
const _arrayNewBool = (size = 0, val = false) => _arrayNew(size, val);
const _arrayNewString = (size = 0, val = '') => _arrayNew(size, val);
const _arrayFrom = (...values) => _arrayEnsurePineMethods([...values]);
const _arrayPush = (arr, val) => {
  if (Array.isArray(arr)) arr.push(val);
  return arr;
};
const _arrayUnshift = (arr, val) => {
  if (Array.isArray(arr)) arr.unshift(val);
  return arr;
};
const _arrayPop = (arr) => (Array.isArray(arr) ? arr.pop() : NaN);
const _arrayShift = (arr) => (Array.isArray(arr) ? arr.shift() : NaN);
const _arrayRemove = (arr, i) => {
  if (!Array.isArray(arr)) return NaN;
  const idx = Math.floor(Number(i));
  if (!Number.isFinite(idx) || idx < 0 || idx >= arr.length) return NaN;
  const removed = arr.splice(idx, 1);
  return removed.length > 0 ? removed[0] : NaN;
};
const _arrayGet = (arr, i) => {
  if (!Array.isArray(arr)) return NaN;
  if (typeof arr.get === 'function') return arr.get(i);
  const idx = Math.floor(Number(i));
  return Number.isFinite(idx) ? arr[idx] : NaN;
};
const _arraySet = (arr, i, val) => {
  if (Array.isArray(arr)) arr[i] = val;
  return arr;
};
const _arraySize = (arr) => {
  if (Array.isArray(arr)) return arr.length;
  if (arr && typeof arr.size === 'function') return Number(arr.size()) || 0;
  return 0;
};
const _arrayAvg = (arr) => {
  const xs = _arrayNumeric(arr);
  if (xs.length === 0) return NaN;
  return xs.reduce((a, b) => a + b, 0) / xs.length;
};
const _arraySum = (arr) => _arrayNumeric(arr).reduce((a, b) => a + b, 0);
const _arrayMin = (arr) => {
  const xs = _arrayNumeric(arr);
  return xs.length === 0 ? NaN : Math.min(...xs);
};
const _arrayMax = (arr) => {
  const xs = _arrayNumeric(arr);
  return xs.length === 0 ? NaN : Math.max(...xs);
};
const _arrayStdev = (arr) => {
  const avg = _arrayAvg(arr);
  if (isNaN(avg)) return NaN;
  const xs = _arrayNumeric(arr);
  const sqDiffs = xs.map(v => Math.pow(v - avg, 2));
  return Math.sqrt(_arrayAvg(sqDiffs));
};
const _arrayVariance = (arr) => {
  const avg = _arrayAvg(arr);
  if (isNaN(avg)) return NaN;
  const xs = _arrayNumeric(arr);
  const sqDiffs = xs.map(v => Math.pow(v - avg, 2));
  return _arrayAvg(sqDiffs);
};
const _arraySort = (arr, asc = true) => {
  if (!Array.isArray(arr)) return arr;
  arr.sort((a, b) => asc ? a - b : b - a);
  return arr;
};
const _arrayReverse = (arr) => {
  if (!Array.isArray(arr)) return arr;
  arr.reverse();
  return arr;
};
const _arraySlice = (arr, start, end) => _arrayEnsurePineMethods(_arrayAsArray(arr).slice(start, end));
const _arrayConcat = (arr1, arr2) => _arrayEnsurePineMethods(_arrayAsArray(arr1).concat(_arrayAsArray(arr2)));
const _arrayCopy = (arr) => _arrayEnsurePineMethods([..._arrayAsArray(arr)]);
const _arrayClear = (arr) => {
  if (Array.isArray(arr)) arr.length = 0;
  return arr;
};
const _arrayIncludes = (arr, val) => _arrayAsArray(arr).includes(val);
const _arrayIndexOf = (arr, val) => _arrayAsArray(arr).indexOf(val);
const _arrayLastIndexOf = (arr, val) => _arrayAsArray(arr).lastIndexOf(val);
const _arrayJoin = (arr, sep = ',') => _arrayAsArray(arr).join(sep);
`,Tn={"barstate.isfirst":{stdName:"(Std.n(context) === 0)",description:"Is first bar"},"barstate.islast":{stdName:"_isLastBar",description:"Is last bar"},"barstate.ishistory":{stdName:"_isHistoryBar",description:"Is historical bar (not realtime)"},"barstate.isrealtime":{stdName:"_isRealtimeBar",description:"Is realtime bar"},"barstate.isnew":{stdName:"_isNewBar",description:"Is new bar (first tick of bar)"},"barstate.isconfirmed":{stdName:"_isConfirmedBar",description:"Is bar confirmed (closed)"},"barstate.islastconfirmedhistory":{stdName:"_isLastConfirmedHistoryBar",description:"Is the last confirmed historical bar"}},Rn=`
// Bar state helpers
const _isLastBar = false; // Would need chart data to determine
const _isHistoryBar = true; // Assume history during replay
const _isRealtimeBar = false;
const _isNewBar = true; // Simplified
const _isConfirmedBar = true; // Simplified
const _isLastConfirmedHistoryBar = false; // Simplified
`,$n={"color.rgb":{stdName:"_colorRgb",description:"Create color from RGB values"},"color.new":{stdName:"_colorNew",description:"Create color with transparency"},"color.r":{stdName:"_colorR",description:"Extract red component"},"color.g":{stdName:"_colorG",description:"Extract green component"},"color.b":{stdName:"_colorB",description:"Extract blue component"},"color.t":{stdName:"_colorT",description:"Extract transparency"}},On=`
// Color helpers
const __colorClampByte = (value) => Math.max(0, Math.min(255, Math.round(Number(value) || 0)));
const __colorClampTransparency = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, n));
};
const __colorRoundAlpha = (value) => Number(Math.max(0, Math.min(1, value)).toFixed(4));
const __colorFormatRgba = (r, g, b, a) => \`rgba(\${r}, \${g}, \${b}, \${__colorRoundAlpha(a)})\`;
const __colorParse = (color) => {
  if (typeof color !== 'string') return null;
  const token = color.trim();
  const hex = token.match(/^#([0-9a-fA-F]{6})$/);
  if (hex) {
    const digits = hex[1];
    return {
      r: parseInt(digits.slice(0, 2), 16),
      g: parseInt(digits.slice(2, 4), 16),
      b: parseInt(digits.slice(4, 6), 16),
      a: null,
    };
  }
  const rgba = token.match(/^rgba?\\(([^)]+)\\)$/i);
  if (!rgba) return null;
  const parts = rgba[1]
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  if (parts.length !== 3 && parts.length !== 4) return null;
  const r = Number(parts[0]);
  const g = Number(parts[1]);
  const b = Number(parts[2]);
  if (![r, g, b].every(Number.isFinite)) return null;
  const parsed = {
    r: __colorClampByte(r),
    g: __colorClampByte(g),
    b: __colorClampByte(b),
    a: null,
  };
  if (parts.length === 3) return parsed;
  const alpha = Number(parts[3]);
  if (!Number.isFinite(alpha)) return null;
  parsed.a = __colorRoundAlpha(alpha);
  return parsed;
};
const _colorRgb = (r, g, b, t = 0) => __colorFormatRgba(
  __colorClampByte(r),
  __colorClampByte(g),
  __colorClampByte(b),
  1 - __colorClampTransparency(t) / 100,
);
const _colorNew = (color, t) => {
  const parsed = __colorParse(color);
  if (!parsed) return color;
  return __colorFormatRgba(
    parsed.r,
    parsed.g,
    parsed.b,
    1 - __colorClampTransparency(t) / 100,
  );
};
const _colorR = (color) => {
  const parsed = __colorParse(color);
  return parsed ? parsed.r : Number.NaN;
};
const _colorG = (color) => {
  const parsed = __colorParse(color);
  return parsed ? parsed.g : Number.NaN;
};
const _colorB = (color) => {
  const parsed = __colorParse(color);
  return parsed ? parsed.b : Number.NaN;
};
const _colorT = (color) => {
  const parsed = __colorParse(color);
  if (!parsed) return 0;
  return Math.round((1 - (parsed.a === null ? 1 : parsed.a)) * 100);
};
`,Pn={"map.new":{stdName:"_mapNew",description:"Create new Map (Pine v6 generic, type stripped by parser)"},"map.put":{stdName:"_mapPut",description:"Set key/value (returns the map)"},"map.put_all":{stdName:"_mapPutAll",description:"Merge another map in"},"map.get":{stdName:"_mapGet",description:"Read value by key"},"map.contains":{stdName:"_mapContains",description:"Test for key presence"},"map.remove":{stdName:"_mapRemove",description:"Delete by key"},"map.size":{stdName:"_mapSize",description:"Number of entries"},"map.keys":{stdName:"_mapKeys",description:"All keys as an array"},"map.values":{stdName:"_mapValues",description:"All values as an array"},"map.clear":{stdName:"_mapClear",description:"Drop all entries"},"map.copy":{stdName:"_mapCopy",description:"Shallow copy"}};var Bn={"matrix.new":{stdName:"_matrixNew",description:"Create a new matrix"},"matrix.rows":{stdName:"_matrixRows",description:"Get row count"},"matrix.columns":{stdName:"_matrixColumns",description:"Get column count"},"matrix.get":{stdName:"_matrixGet",description:"Read a matrix cell"},"matrix.set":{stdName:"_matrixSet",description:"Write a matrix cell"},"matrix.add_row":{stdName:"_matrixAddRow",description:"Insert a row"},"matrix.remove_row":{stdName:"_matrixRemoveRow",description:"Remove a row"}};var Ln={"str.length":{stdName:"_strLength",description:"String length"},"str.contains":{stdName:"_strContains",description:"Check if string contains substring"},"str.startswith":{stdName:"_strStartsWith",description:"Check if string starts with prefix"},"str.endswith":{stdName:"_strEndsWith",description:"Check if string ends with suffix"},"str.substring":{stdName:"_strSubstring",description:"Extract substring"},"str.replace":{stdName:"_strReplace",description:"Replace first occurrence"},"str.replace_all":{stdName:"_strReplaceAll",description:"Replace all occurrences"},"str.lower":{stdName:"_strLower",description:"Convert to lowercase"},"str.upper":{stdName:"_strUpper",description:"Convert to uppercase"},"str.split":{stdName:"_strSplit",description:"Split string"},"str.format":{stdName:"_strFormat",description:"Format string with placeholders"}},Fn=`
// String helpers
const _strCoerce = (s) => (s == null ? '' : String(s));
const _strLength = (s) => _strCoerce(s).length;
const _strContains = (s, sub) => _strCoerce(s).includes(_strCoerce(sub));
const _strStartsWith = (s, prefix) => _strCoerce(s).startsWith(_strCoerce(prefix));
const _strEndsWith = (s, suffix) => _strCoerce(s).endsWith(_strCoerce(suffix));
const _strSubstring = (s, start, end) => _strCoerce(s).substring(start, end);
const _strReplace = (s, old, rep) => _strCoerce(s).replace(_strCoerce(old), _strCoerce(rep));
const _strReplaceAll = (s, old, rep) => _strCoerce(s).replaceAll(_strCoerce(old), _strCoerce(rep));
const _strLower = (s) => _strCoerce(s).toLowerCase();
const _strUpper = (s) => _strCoerce(s).toUpperCase();
const _strSplit = (s, sep) => _strCoerce(s).split(_strCoerce(sep));
const _strFormat = (fmt, ...args) => _strCoerce(fmt).replace(/{(\\d+)}/g, (m, i) => args[i] ?? m);
`,Dn={"syminfo.ticker":{stdName:"Std.ticker",description:'Symbol ticker (e.g., "AAPL")'},"syminfo.tickerid":{stdName:"Std.tickerid",description:'Full symbol ID (e.g., "NASDAQ:AAPL")'},"syminfo.prefix":{stdName:"Std.tickerid",description:'Exchange prefix (e.g., "NASDAQ")'},"syminfo.currency":{stdName:"Std.currencyCode",description:'Currency code (e.g., "USD")'},"syminfo.basecurrency":{stdName:"Std.currencyCode",description:"Base currency for forex pairs"},"syminfo.mintick":{stdName:"_mintick",description:"Minimum tick size"},"syminfo.pointvalue":{stdName:"_pointvalue",description:"Point value"},"syminfo.timezone":{stdName:"_timezone",description:"Symbol timezone"},"syminfo.type":{stdName:"_symboltype",description:"Symbol type (stock, forex, crypto, etc.)"}},Vn=`
// Symbol info helpers
const _mintick = context.symbol.minmov / context.symbol.pricescale;
const _pointvalue = context.symbol.pointvalue || 1;
const _timezone = context.symbol.timezone || 'Etc/UTC';
const _symboltype = context.symbol.type || 'stock';
`,zn={na:{stdName:"Std.na",description:"Check if value is NaN (returns 1 for true, 0 for false)"},nz:{stdName:"Std.nz",description:"Replace NaN with 0 or specified replacement value"},fixnan:{stdName:"Std.fixnan",description:"Replace NaN with last non-NaN value"}},Un={ge:{stdName:"Std.ge",description:"Greater than or equal (>=)"},le:{stdName:"Std.le",description:"Less than or equal (<=)"},gt:{stdName:"Std.gt",description:"Greater than (>)"},lt:{stdName:"Std.lt",description:"Less than (<)"},eq:{stdName:"Std.eq",description:"Equal (==)"},neq:{stdName:"Std.neq",description:"Not equal (!=)"},iff:{stdName:"Std.iff",description:"Ternary if-then-else: iff(condition, thenValue, elseValue)"}},Wn={eps:{stdName:"Std.eps",description:"Machine epsilon (smallest difference)"},isZero:{stdName:"Std.isZero",description:"Check if value is zero or very close to zero"},toBool:{stdName:"Std.toBool",description:"Convert to boolean (0 = false, non-zero = true)"}},qn={bool:{stdName:"Std.toBool",description:"Convert to boolean"},int:{stdName:"Math.floor",description:"Convert to integer (truncate)"},float:{stdName:"Number",description:"Convert to float"},"str.tostring":{stdName:"String",description:"Convert to string"}},jn={"runtime.error":{stdName:"Std.error",description:"Display runtime error"}},Gn={plot:{stdName:"Std.plot",description:"Plot series on chart"},plotshape:{stdName:"Std.plotshape",description:"Plot shape on chart"},plotchar:{stdName:"Std.plotchar",description:"Plot char on chart"},plotarrow:{stdName:"Std.plotarrow",description:"Plot arrow on chart"},bgcolor:{stdName:"Std.bgcolor",description:"Fill background color"},fill:{stdName:"Std.fill",description:"Fill area between plots"}},xr=`${Vn}
${Rn}
${On}
${Fn}
${Mn}`,Hn={...zn,...Un,...Wn,...qn,...Dn,...Tn,...$n,...Ln,...Cn,...Pn,...Bn,...jn,...Gn};var Vt=["left","top","right","bottom","border_color","border_width","border_style","extend","xloc","bgcolor","text","text_size","text_color","text_halign","text_valign","text_wrap","force_overlay","text_font_family"],zt=["x1","y1","x2","y2","xloc","extend","color","style","width","force_overlay"],Ut=["x","y","text","xloc","yloc","color","style","textcolor","size","textalign","tooltip","text_font_family","force_overlay","text_formatting"],Wt=["line1","line2","color"],qt=["position","columns","rows","bgcolor","frame_color","frame_width","border_color","border_width","force_overlay"],jt=["table_id","column","row","text","width","height","text_color","text_halign","text_valign","text_size","bgcolor","tooltip","text_font_family","text_formatting"],Kn={box:{name:"box",functions:{new:{canonicalArgs:Vt,handleFields:{left:"left",top:"top",right:"right",bottom:"bottom",border_color:"border_color",border_width:"border_width",border_style:"border_style",extend:"extend",xloc:"xloc",bgcolor:"bgcolor",text:"text",text_size:"text_size",text_color:"text_color",text_halign:"text_halign",text_valign:"text_valign",text_wrap:"text_wrap",force_overlay:"force_overlay",text_font_family:"text_font_family"},visualEventArgs:Vt},delete:{canonicalArgs:["id"]},set_left:{canonicalArgs:["id","left"]},set_right:{canonicalArgs:["id","right"]},set_top:{canonicalArgs:["id","top"]},set_bottom:{canonicalArgs:["id","bottom"]},set_extend:{canonicalArgs:["id","extend"]},set_bgcolor:{canonicalArgs:["id","color"]},set_border_color:{canonicalArgs:["id","color"]},set_border_width:{canonicalArgs:["id","width"]},set_text_color:{canonicalArgs:["id","color"]},get_left:{canonicalArgs:["id"]},get_right:{canonicalArgs:["id"]},get_top:{canonicalArgs:["id"]},get_bottom:{canonicalArgs:["id"]}},constants:[]},line:{name:"line",functions:{new:{canonicalArgs:zt,handleFields:{x1:"x1",y1:"y1",x2:"x2",y2:"y2",xloc:"xloc",extend:"extend",color:"color",style:"style",width:"width",force_overlay:"force_overlay"},visualEventArgs:zt},delete:{canonicalArgs:["id"]},set_x2:{canonicalArgs:["id","x2"]},set_xy1:{canonicalArgs:["id","x","y"]},set_xy2:{canonicalArgs:["id","x","y"]},set_color:{canonicalArgs:["id","color"]},get_x2:{canonicalArgs:["id"]},get_y1:{canonicalArgs:["id"]},get_y2:{canonicalArgs:["id"]}},constants:[{name:"style_solid",value:"solid"},{name:"style_dashed",value:"dashed"},{name:"style_dotted",value:"dotted"},{name:"style_arrow_left",value:"arrow_left"},{name:"style_arrow_right",value:"arrow_right"},{name:"style_arrow_both",value:"arrow_both"}]},label:{name:"label",functions:{new:{canonicalArgs:Ut,handleFields:{x:"x",y:"y",text:"text",xloc:"xloc",yloc:"yloc",color:"color",style:"style",textcolor:"textcolor",size:"size",textalign:"textalign",tooltip:"tooltip",text_font_family:"text_font_family",force_overlay:"force_overlay",text_formatting:"text_formatting"},visualEventArgs:Ut},delete:{canonicalArgs:["id"]},set_text:{canonicalArgs:["id","text"]},get_text:{canonicalArgs:["id"]},set_tooltip:{canonicalArgs:["id","tooltip"]},set_textcolor:{canonicalArgs:["id","color"]},set_style:{canonicalArgs:["id","style"]},set_xy:{canonicalArgs:["id","x","y"]},set_x:{canonicalArgs:["id","x"]},set_y:{canonicalArgs:["id","y"]},get_y:{canonicalArgs:["id"]}},constants:[{name:"style_none",value:"none"},{name:"style_xcross",value:"xcross"},{name:"style_cross",value:"cross"},{name:"style_triangleup",value:"triangleup"},{name:"style_triangledown",value:"triangledown"},{name:"style_flag",value:"flag"},{name:"style_circle",value:"circle"},{name:"style_arrowup",value:"arrowup"},{name:"style_arrowdown",value:"arrowdown"},{name:"style_square",value:"square"},{name:"style_diamond",value:"diamond"},{name:"style_label_up",value:"label_up"},{name:"style_label_down",value:"label_down"},{name:"style_label_left",value:"label_left"},{name:"style_label_right",value:"label_right"},{name:"style_label_lower_left",value:"label_lower_left"},{name:"style_label_lower_right",value:"label_lower_right"},{name:"style_label_upper_left",value:"label_upper_left"},{name:"style_label_upper_right",value:"label_upper_right"},{name:"style_label_center",value:"label_center"}]},linefill:{name:"linefill",functions:{new:{canonicalArgs:Wt,handleFields:{line1:"line1",line2:"line2",color:"color"},visualEventArgs:Wt},delete:{canonicalArgs:["id"]},set_color:{canonicalArgs:["id","color"]},get_line1:{canonicalArgs:["id"]},get_line2:{canonicalArgs:["id"]}},constants:[]},table:{name:"table",functions:{new:{canonicalArgs:qt,handleFields:{position:"position",columns:"columns",rows:"rows",bgcolor:"bgcolor",frame_color:"frame_color",frame_width:"frame_width",border_color:"border_color",border_width:"border_width",force_overlay:"force_overlay"},visualEventArgs:qt},cell:{canonicalArgs:jt,visualEventArgs:jt},clear:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]},merge_cells:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]}},constants:[]}};function Yn(e){return Kn[e]}function Zn(e,t){return Yn(e)?.functions[t]}var Gt=new Map;function Jn(){let e=[Zt,Kt,Jt,Hn,Yt];for(let t of e)for(let[l,h]of Object.entries(t))Gt.has(l)||Gt.set(l,h)}Jn();var Xn={"box.new":{colors:["border_color","bgcolor"],linewidth:"border_width"},"label.new":{colors:["color","textcolor"]},"line.new":{colors:["color"],linewidth:"width"},"linefill.new":{colors:["color"]},"table.cell":{colors:["text_color","bgcolor"]}};function Qn(){let e={};for(let[t,l]of Object.entries(Xn)){let[h,R]=t.split("."),_=h&&R?Zn(h,R)?.visualEventArgs:void 0;if(!_)continue;let x=l.colors.map(z=>_.indexOf(z)).filter(z=>z>=0),W=l.linewidth===void 0?null:_.indexOf(l.linewidth);e[t]={colorIndices:x,linewidthIndex:typeof W=="number"&&W>=0?W:null}}return e}var er=Qn(),wr=`
function __toNumber(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : (fallback === undefined ? Number.NaN : fallback);
}

function __toInteger(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : (fallback === undefined ? 0 : fallback);
}

function __coercePlotValue(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : Number.NaN;
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (value && typeof value === 'object' && Object.prototype.hasOwnProperty.call(value, 'value')) {
    return __coercePlotValue(value.value);
  }
  if (typeof value === 'string') {
    const n = Number(value);
    return Number.isFinite(n) ? n : Number.NaN;
  }
  return Number.NaN;
}

function __coerceShapePlotValue(value) {
  if (typeof value === 'boolean') return value ? 1 : Number.NaN;
  const n = __coercePlotValue(value);
  if (!Number.isFinite(n)) return Number.NaN;
  return n === 0 ? Number.NaN : n;
}

function __createStrNamespace() {
  const c = (v) => (v == null ? '' : String(v));
  const two = (n) => String(Math.trunc(Number(n))).padStart(2, '0');
  const formatTime = (timestamp, fmt, timezone) => {
    const tsNum = Number(timestamp);
    if (!Number.isFinite(tsNum)) return '';
    const formatStr = c(fmt) || 'yyyy-MM-dd HH:mm:ss';
    const clock = __readClockAt(tsNum, timezone);
    const year = Number(clock.year);
    const month = Number(clock.month);
    const day = Number(clock.dayOfMonth);
    const hour = Number(clock.hour);
    const minute = Number(clock.minute);
    const second = Number(clock.second);
    const twelveHour = ((hour + 11) % 12) + 1;
    return formatStr
      .replace(/yyyy/g, String(year))
      .replace(/yy/g, String(year % 100).padStart(2, '0'))
      .replace(/MM/g, two(month))
      .replace(/dd/g, two(day))
      .replace(/HH/g, two(hour))
      .replace(/hh/g, two(twelveHour))
      .replace(/mm/g, two(minute))
      .replace(/ss/g, two(second));
  };
  return {
    tostring: (v) => c(v),
    tonumber: (v) => {
      const n = Number(c(v));
      return Number.isFinite(n) ? n : Number.NaN;
    },
    length: (v) => c(v).length,
    contains: (s, sub) => c(s).includes(c(sub)),
    startswith: (s, prefix) => c(s).startsWith(c(prefix)),
    endswith: (s, suffix) => c(s).endsWith(c(suffix)),
    upper: (s) => c(s).toUpperCase(),
    lower: (s) => c(s).toLowerCase(),
    replace_all: (s, target, replacement) => c(s).split(c(target)).join(c(replacement)),
    trim: (s) => c(s).trim(),
    split: (s, sep) => c(s).split(c(sep)),
    pos: (s, sub) => c(s).indexOf(c(sub)),
    substring: (s, start, end) => {
      const str = c(s);
      const startIdx = typeof start === 'number' ? start : 0;
      const endIdx = typeof end === 'number' ? end : str.length;
      return str.substring(startIdx, endIdx);
    },
    format: (fmt, ...args) => c(fmt).replace(/{(\\d+)}/g, (m, i) => c(args[Number(i)] ?? m)),
    format_time: (timestamp, fmt, timezone) => formatTime(timestamp, fmt, timezone),
  };
}

function __createStubNamespaces() {
  return Object.assign({}, __createDrawingStubNamespaces(), {
    str: __createStrNamespace(),
  });
}

function __extractHandleId(value) {
  if (typeof value !== 'object' || value === null) return undefined;
  const id = value.__id;
  return typeof id === 'number' ? id : undefined;
}

function __unwrapVisualValue(value) {
  if (
    typeof value === 'object' &&
    value !== null &&
    Object.prototype.hasOwnProperty.call(value, 'value')
  ) {
    return __unwrapVisualValue(value.value);
  }
  return value;
}

function __readVisualNumber(value) {
  const raw = __unwrapVisualValue(value);
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  if (typeof raw === 'string') {
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function __readVisualDisplay(value) {
  const raw = __unwrapVisualValue(value);
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    return trimmed ? trimmed : null;
  }
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  return null;
}

function __readVisualColor(value) {
  const raw = __unwrapVisualValue(value);
  if (typeof raw !== 'string') return null;
  const token = raw.trim();
  if (!token) return null;
  if (/^#[0-9a-fA-F]{3,8}$/.test(token)) return token;
  if (/^(?:rgb|hsl)a?\\(/i.test(token)) return token.replace(/\\s+/g, ' ');
  if (/^color[.]/.test(token)) return token;
  return null;
}

function __readTranspFromColor(color) {
  if (!color) return null;
  const rgba = color.match(/^rgba\\(([^)]+)\\)$/i);
  if (!rgba) return null;
  const parts = rgba[1]
    .split(',')
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  if (parts.length < 4) return null;
  const alpha = Number(parts[3]);
  if (!Number.isFinite(alpha)) return null;
  const clamped = Math.min(1, Math.max(0, alpha));
  return Math.round((1 - clamped) * 100);
}

const __DRAWING_VISUAL_STYLE_SLOTS = ${JSON.stringify(er)};

function __normalizeVisualStyle(call, args) {
  const colors = [];
  for (const arg of args) {
    const c = __readVisualColor(arg);
    if (c) colors.push(c);
  }

  const colorAt = (index) => {
    const c = __readVisualColor(args[index]);
    if (c) colors.push(c);
  };
  const numberAt = (index) => __readVisualNumber(args[index]);
  const displayAt = (index) => __readVisualDisplay(args[index]);

  let transp = null;
  let linewidth = null;
  let offset = null;
  let display = null;

  const normalizedCall =
    typeof call === 'string' && call.startsWith('Std.')
      ? call.slice(4)
      : String(call || '');

  switch (normalizedCall) {
    case 'plot':
      colorAt(2);
      linewidth = numberAt(3);
      transp = numberAt(4) ?? numberAt(6);
      offset = numberAt(5) ?? numberAt(7);
      display = displayAt(6) ?? displayAt(9) ?? displayAt(8);
      break;
    case 'plotshape':
      colorAt(4);
      transp = numberAt(6) ?? numberAt(7);
      offset = numberAt(7) ?? numberAt(8);
      display = displayAt(8) ?? displayAt(11) ?? displayAt(10) ?? displayAt(9);
      break;
    case 'plotchar':
      colorAt(4);
      transp = numberAt(5) ?? numberAt(6);
      offset = numberAt(6) ?? numberAt(7);
      display = displayAt(7) ?? displayAt(10) ?? displayAt(9) ?? displayAt(8);
      break;
    case 'plotarrow':
      colorAt(1);
      transp = numberAt(3);
      offset = numberAt(4);
      display = displayAt(7) ?? displayAt(6);
      break;
    case 'hline':
      colorAt(2);
      linewidth = numberAt(4);
      display = displayAt(6) ?? displayAt(5);
      break;
    case 'bgcolor':
      colorAt(0);
      transp = numberAt(1);
      display = displayAt(2) ?? displayAt(4) ?? displayAt(3);
      break;
    case 'fill':
      colorAt(2);
      transp = numberAt(3);
      display = displayAt(6) ?? displayAt(5);
      break;
    case 'barcolor':
      colorAt(0);
      transp = numberAt(1);
      display = displayAt(2) ?? displayAt(4) ?? displayAt(3);
      break;
    default: {
      if (
        normalizedCall.endsWith('.set_width') ||
        normalizedCall.endsWith('.set_border_width')
      ) {
        linewidth = numberAt(1);
      }
      if (
        normalizedCall.endsWith('.set_color') ||
        normalizedCall.endsWith('.set_textcolor') ||
        normalizedCall.endsWith('.set_bgcolor') ||
        normalizedCall.endsWith('.set_border_color')
      ) {
        colorAt(1);
      }
      const drawingStyleSlots = __DRAWING_VISUAL_STYLE_SLOTS[normalizedCall];
      if (drawingStyleSlots) {
        for (const index of drawingStyleSlots.colorIndices) {
          colorAt(index);
        }
        if (drawingStyleSlots.linewidthIndex !== null) {
          linewidth = numberAt(drawingStyleSlots.linewidthIndex);
        }
      }
      break;
    }
  }

  const normalizedColors = [...new Set(colors)].sort((a, b) =>
    String(a).localeCompare(String(b)),
  );

  if (transp === null) {
    for (const color of normalizedColors) {
      const derived = __readTranspFromColor(color);
      if (derived !== null) {
        transp = derived;
        break;
      }
    }
  }

  if (
    normalizedColors.length === 0 &&
    transp === null &&
    linewidth === null &&
    offset === null &&
    display === null
  ) {
    return null;
  }

  return {
    colors: normalizedColors,
    transp,
    linewidth,
    offset,
    display,
  };
}

function __wrapVisualHandle(namespace, handle, ctx, isLiveHandle) {
  if (typeof handle !== 'object' || handle === null) return handle;
  const handleId = __extractHandleId(handle);
  return new Proxy(handle, {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver);
      if (typeof prop !== 'string') return value;
      if (typeof value !== 'function') return value;
      return (...args) => {
        const shouldEmit =
          handleId !== undefined &&
          (typeof isLiveHandle === 'function'
            ? Boolean(isLiveHandle(target))
            : true);
        if (shouldEmit) {
          ctx.pushEvent({
            call: namespace + '.' + prop,
            args,
            barIndex: ctx.barIndex,
            pineHandleId: handleId,
          });
        }
        return value.apply(target, args);
      };
    },
  });
}

function __createVisualNamespaceProxy(namespace, ns, ctx) {
  return new Proxy(ns, {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver);
      if (typeof prop !== 'string') return value;
      if (typeof value !== 'function') return value;
      return (...args) => {
        const hasLiveHandle =
          typeof target.__hasHandle === 'function'
            ? (valueToCheck) => Boolean(target.__hasHandle(valueToCheck))
            : undefined;
        const pendingHandle =
          prop === 'new' ? undefined : __extractHandleId(args[0]);
        const shouldEmit =
          prop === 'new'
            ? false
            : pendingHandle !== undefined &&
              (typeof hasLiveHandle === 'function'
                ? hasLiveHandle(args[0])
                : true);
        const result = value.apply(target, args);
        const handleId =
          prop === 'new' ? __extractHandleId(result) : __extractHandleId(args[0]);
        if ((prop === 'new' && handleId !== undefined) || shouldEmit) {
          ctx.pushEvent({
            call: namespace + '.' + prop,
            args,
            barIndex: ctx.barIndex,
            pineHandleId: handleId,
          });
        }
        if (prop === 'new') {
          return __wrapVisualHandle(namespace, result, ctx, hasLiveHandle);
        }
        return result;
      };
    },
  });
}

function __createVisualStubs(raw, ctx) {
  return {
    ...raw,
    line: __createVisualNamespaceProxy('line', raw.line, ctx),
    linefill: __createVisualNamespaceProxy('linefill', raw.linefill, ctx),
    box: __createVisualNamespaceProxy('box', raw.box, ctx),
    label: __createVisualNamespaceProxy('label', raw.label, ctx),
    table: __createVisualNamespaceProxy('table', raw.table, ctx),
  };
}

const __visualStdCalls = new Set([
  'plot',
  'plotshape',
  'plotchar',
  'plotarrow',
  'hline',
  'bgcolor',
  'fill',
  'barcolor',
]);

function __createVisualStdProxy(std, ctx, options) {
  return new Proxy(std, {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver);
      if (typeof prop !== 'string') return value;
      if (!__visualStdCalls.has(prop)) return value;
      return (...args) => {
        ctx.pushEvent({
          call: 'Std.' + prop,
          args,
          barIndex: ctx.barIndex,
        });
        if (options && typeof options.pushPlotValue === 'function') {
          if (prop === 'plot' || prop === 'plotarrow') {
            options.pushPlotValue(__coercePlotValue(args[0]));
          } else if (prop === 'plotshape' || prop === 'plotchar') {
            options.pushPlotValue(__coerceShapePlotValue(args[0]));
          } else if (prop === 'hline') {
            options.pushPlotValue(Number.NaN);
          }
        }
        if (typeof value === 'function') {
          return value.apply(target, args);
        }
        return undefined;
      };
    },
  });
}

function __createInput(inputCallback, Std, context) {
  let inputIndex = 0;
  const coerce = (defval, raw) => {
    if (typeof defval === 'string') return typeof raw === 'string' ? raw : defval;
    if (typeof defval === 'boolean') {
      if (typeof raw === 'boolean') return raw;
      if (typeof raw === 'number') return raw !== 0;
      if (typeof raw === 'string') {
        const s = raw.trim().toLowerCase();
        if (s === 'true') return true;
        if (s === 'false') return false;
      }
      return defval;
    }
    if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
    if (typeof raw === 'string') {
      const parsed = Number(raw);
      if (Number.isFinite(parsed)) return parsed;
    }
    return defval;
  };
  const baseInput = (defval) => {
    const raw = inputCallback(inputIndex++);
    return coerce(defval, raw);
  };
  const input = baseInput;
  input.int = baseInput;
  input.float = baseInput;
  input.bool = baseInput;
  input.string = baseInput;
  input.time = baseInput;
  input.symbol = baseInput;
  input.color = baseInput;
  input.timeframe = baseInput;
  input.session = baseInput;
  input.text_area = baseInput;
  input.price = baseInput;
  input.source = () => {
    const val = inputCallback(inputIndex++);
    if (val === 'close') return Std.close(context);
    if (val === 'open') return Std.open(context);
    if (val === 'high') return Std.high(context);
    if (val === 'low') return Std.low(context);
    if (val === 'volume') return Std.volume(context);
    if (val === 'hl2') return Std.hl2(context);
    if (val === 'hlc3') return Std.hlc3(context);
    if (val === 'ohlc4') return Std.ohlc4(context);
    return Std.close(context);
  };
  return input;
}

function __timeframeToSeconds(raw, fallbackPeriod) {
  const source = raw === undefined || raw === null || raw === '' ? fallbackPeriod : raw;
  const tf = String(source == null ? '' : source).trim();
  if (!tf) return 60;
  const upper = tf.toUpperCase();
  const m = upper.match(/^(\\d+)?([SMHDWMY])?$/);
  if (!m) return 60;
  const num = Number(m[1] || 1);
  if (!Number.isFinite(num) || num <= 0) return 60;
  const unit = m[2] || '';
  if (!unit) return num * 60;
  if (unit === 'S') return num;
  if (unit === 'H') return num * 3600;
  if (unit === 'D') return num * 86400;
  if (unit === 'W') return num * 604800;
  if (unit === 'M') return num * 2592000;
  if (unit === 'Y') return num * 31536000;
  return 60;
}

function __parseTimezoneOffsetMinutes(raw) {
  const normalized = String(raw || '').trim().toUpperCase();
  if (!normalized || normalized === 'GMT' || normalized === 'UTC' || normalized === 'GMT+0' || normalized === 'GMT-0') {
    return 0;
  }
  const m = normalized.match(/^(?:GMT|UTC)([+-])(\\d{1,2})(?::?(\\d{2}))?$/);
  if (!m) return null;
  const sign = m[1] === '-' ? -1 : 1;
  const hours = Number(m[2]);
  const minutes = Number(m[3] || 0);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes) || hours > 14 || minutes > 59) {
    return null;
  }
  return sign * (hours * 60 + minutes);
}

function __weekdayToPine(weekday) {
  const upper = String(weekday || '').slice(0, 3).toUpperCase();
  if (upper === 'SUN') return 1;
  if (upper === 'MON') return 2;
  if (upper === 'TUE') return 3;
  if (upper === 'WED') return 4;
  if (upper === 'THU') return 5;
  if (upper === 'FRI') return 6;
  if (upper === 'SAT') return 7;
  return null;
}

function __readClockAt(timestamp, timezone) {
  if (typeof timezone === 'string' && timezone.trim()) {
    const offset = __parseTimezoneOffsetMinutes(timezone);
    if (offset !== null) {
      const shifted = new Date(timestamp + offset * 60000);
      return {
        year: shifted.getUTCFullYear(),
        month: shifted.getUTCMonth() + 1,
        dayOfMonth: shifted.getUTCDate(),
        hour: shifted.getUTCHours(),
        minute: shifted.getUTCMinutes(),
        second: shifted.getUTCSeconds(),
        dayOfWeek: shifted.getUTCDay() + 1,
      };
    }
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        hour12: false,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        weekday: 'short',
      }).formatToParts(new Date(timestamp));
      const year = Number((parts.find((p) => p.type === 'year') || {}).value);
      const month = Number((parts.find((p) => p.type === 'month') || {}).value);
      const dayOfMonth = Number((parts.find((p) => p.type === 'day') || {}).value);
      const hour = Number((parts.find((p) => p.type === 'hour') || {}).value);
      const minute = Number((parts.find((p) => p.type === 'minute') || {}).value);
      const second = Number((parts.find((p) => p.type === 'second') || {}).value);
      const dayOfWeek = __weekdayToPine((parts.find((p) => p.type === 'weekday') || {}).value || '');
      if (
        Number.isFinite(year) &&
        Number.isFinite(month) &&
        Number.isFinite(dayOfMonth) &&
        Number.isFinite(hour) &&
        Number.isFinite(minute) &&
        Number.isFinite(second) &&
        dayOfWeek !== null
      ) {
        return { year, month, dayOfMonth, hour, minute, second, dayOfWeek };
      }
    } catch {
      // Fall through to UTC below.
    }
  }
  const d = new Date(timestamp);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    dayOfMonth: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    second: d.getUTCSeconds(),
    dayOfWeek: d.getUTCDay() + 1,
  };
}

function __isInSessionAt(timestamp, sessionRaw, timezone) {
  const parts = String(sessionRaw || '').split(':');
  const timeRangeRaw = parts[0] || '';
  const daysRaw = parts[1] || '1234567';
  const rangeParts = timeRangeRaw.split('-');
  if (rangeParts.length !== 2) return false;
  const startRaw = rangeParts[0] || '';
  const endRaw = rangeParts[1] || '';
  if (startRaw.length < 4 || endRaw.length < 4) return false;
  const startHour = Number(startRaw.slice(0, 2));
  const startMinute = Number(startRaw.slice(2, 4));
  const endHour = Number(endRaw.slice(0, 2));
  const endMinute = Number(endRaw.slice(2, 4));
  if (!Number.isFinite(startHour) || !Number.isFinite(startMinute) || !Number.isFinite(endHour) || !Number.isFinite(endMinute)) {
    return false;
  }
  const clock = __readClockAt(timestamp, timezone);
  const dayToken = String(clock.dayOfWeek);
  const current = clock.hour * 60 + clock.minute;
  const start = startHour * 60 + startMinute;
  const end = endHour * 60 + endMinute;
  const normalizedDays = String(daysRaw || '1234567');
  if (start <= end) {
    if (normalizedDays && !normalizedDays.includes(dayToken)) return false;
    return current >= start && current < end;
  }
  // Overnight sessions are anchored to the day the session starts.
  // Example: "2200-0200:2" includes Monday 23:00 and Tuesday 01:00.
  if (current >= start) {
    if (normalizedDays && !normalizedDays.includes(dayToken)) return false;
    return true;
  }
  if (current < end) {
    const prevDayToken = String(clock.dayOfWeek === 1 ? 7 : clock.dayOfWeek - 1);
    if (normalizedDays && !normalizedDays.includes(prevDayToken)) return false;
    return true;
  }
  return false;
}

function __compatTime(currentBarTime, priorProcessedBars, chartPeriod, timeframeArg, sessionArg, timezoneArg, barsBackArg) {
  let tzArg = timezoneArg;
  let backArg = barsBackArg;
  if (backArg === undefined && typeof tzArg === 'number' && Number.isFinite(tzArg)) {
    backArg = tzArg;
    tzArg = undefined;
  }
  const backRaw = Number(backArg == null ? 0 : backArg);
  const barsBack = Number.isFinite(backRaw) && backRaw > 0 ? Math.trunc(backRaw) : 0;
  if (barsBack > priorProcessedBars) return Number.NaN;
  const timeframeSeconds = __timeframeToSeconds(timeframeArg, chartPeriod);
  const timestamp = currentBarTime - barsBack * timeframeSeconds * 1000;
  if (!Number.isFinite(timestamp)) return Number.NaN;
  const sessionStr = typeof sessionArg === 'string' ? sessionArg.trim() : '';
  if (!sessionStr) return timestamp;
  return __isInSessionAt(timestamp, sessionStr, tzArg) ? timestamp : Number.NaN;
}

function __compatDatePart(part, currentBarTime, args, hostFn) {
  const first = args[0];
  if (first !== undefined && typeof first !== 'object') {
    const ts = __toNumber(first, currentBarTime);
    const timezone = args[1];
    const clock = __readClockAt(ts, timezone);
    return clock[part];
  }
  try {
    if (typeof hostFn === 'function') {
      const raw = hostFn(...args);
      const n = Number(raw);
      if (Number.isFinite(n)) return n;
    }
  } catch {
    // fall through
  }
  const timezone = args.length > 1 ? args[1] : args[0];
  const clock = __readClockAt(currentBarTime, timezone);
  return clock[part];
}

function __createTimeframe(Std, context) {
  const period = typeof Std.period === 'function' ? String(Std.period(context) || '1') : '1';
  return {
    period,
    isdwm: typeof Std.isdwm === 'function' ? Boolean(Std.isdwm(context)) : false,
    isintraday: typeof Std.isintraday === 'function' ? Boolean(Std.isintraday(context)) : true,
    isdaily: typeof Std.isdaily === 'function' ? Boolean(Std.isdaily(context)) : false,
    isweekly: typeof Std.isweekly === 'function' ? Boolean(Std.isweekly(context)) : false,
    ismonthly: typeof Std.ismonthly === 'function' ? Boolean(Std.ismonthly(context)) : false,
    multiplier: typeof Std.interval === 'function' ? Number(Std.interval(context) || 1) : 1,
    change: () => false,
    in_seconds: (tf) => __timeframeToSeconds(tf, period),
  };
}

function __createBarstate(context, currentTime, previousTime) {
  const totalBars = typeof context.totalBars === 'number' ? context.totalBars : undefined;
  const barIndex = typeof context.barIndex === 'number' ? context.barIndex : undefined;
  const isRealtime = typeof context.isRealtime === 'boolean' ? context.isRealtime : false;
  return {
    get islast() {
      if (typeof totalBars === 'number' && typeof barIndex === 'number') {
        return barIndex === totalBars - 1;
      }
      return true;
    },
    get isfirst() {
      return typeof barIndex === 'number' ? barIndex === 0 : false;
    },
    get ishistory() {
      return !isRealtime;
    },
    get isrealtime() {
      return isRealtime;
    },
    get isnew() {
      return currentTime !== previousTime && Number.isFinite(currentTime);
    },
    get isconfirmed() {
      return !isRealtime;
    },
    get islastconfirmedhistory() {
      if (typeof totalBars === 'number' && typeof barIndex === 'number') {
        if (isRealtime) return barIndex === totalBars - 2;
        return barIndex === totalBars - 1;
      }
      return false;
    },
  };
}

function __createSyminfo(context) {
  const symbol = context && typeof context === 'object' ? context.symbol || {} : {};
  const minmov = Number(symbol.minmov);
  const pricescale = Number(symbol.pricescale);
  const safeMinmov = Number.isFinite(minmov) && minmov > 0 ? minmov : 1;
  const safePricescale = Number.isFinite(pricescale) && pricescale > 0 ? pricescale : 100;
  return {
    ticker: typeof symbol.tickerid === 'string' ? symbol.tickerid : 'TICKER',
    tickerid: typeof symbol.tickerid === 'string' ? symbol.tickerid : 'EXCHANGE:TICKER',
    description: 'Description',
    type: typeof symbol.type === 'string' ? symbol.type : 'stock',
    pointvalue: 1,
    mintick: safeMinmov / safePricescale,
    root: 'TICKER',
    session: typeof symbol.session === 'string' ? symbol.session : '0930-1600',
    timezone: typeof symbol.timezone === 'string' ? symbol.timezone : 'America/New_York',
  };
}

function __createMathNamespace() {
  return Object.assign({}, Math, {
    sum: (...args) => args.reduce((a, b) => Number(a) + Number(b), 0),
    avg: (...args) => {
      if (args.length === 0) return Number.NaN;
      return args.reduce((a, b) => Number(a) + Number(b), 0) / args.length;
    },
    todegrees: (r) => (Number(r) * 180) / Math.PI,
    toradians: (d) => (Number(d) * Math.PI) / 180,
  });
}

function __callableNamespace(label) {
  return new Proxy(function passthrough(arg) { return arg; }, {
    get(_target, prop) {
      if (typeof prop !== 'string') return undefined;
      return function passthrough(arg) {
        if (arg !== undefined) return arg;
        return label + '.' + String(prop);
      };
    },
  });
}

function __createArrayNamespace() {
  const ensure = (arr) => {
    if (!Array.isArray(arr)) return arr;
    if (typeof arr.size !== 'function') Object.defineProperty(arr, 'size', { value: function() { return this.length; }, enumerable: false });
    if (typeof arr.get !== 'function') Object.defineProperty(arr, 'get', { value: function(i) { const idx = Math.trunc(Number(i)); return Number.isFinite(idx) && idx >= 0 && idx < this.length ? this[idx] : Number.NaN; }, enumerable: false });
    if (typeof arr.set !== 'function') Object.defineProperty(arr, 'set', { value: function(i, v) { this[Math.trunc(Number(i))] = v; return this; }, enumerable: false });
    if (typeof arr.min !== 'function') Object.defineProperty(arr, 'min', { value: function() { const xs = this.map((v) => Number(v)).filter((n) => Number.isFinite(n)); return xs.length ? Math.min(...xs) : Number.NaN; }, enumerable: false });
    if (typeof arr.max !== 'function') Object.defineProperty(arr, 'max', { value: function() { const xs = this.map((v) => Number(v)).filter((n) => Number.isFinite(n)); return xs.length ? Math.max(...xs) : Number.NaN; }, enumerable: false });
    if (typeof arr.avg !== 'function') Object.defineProperty(arr, 'avg', { value: function() { const xs = this.map((v) => Number(v)).filter((n) => Number.isFinite(n)); if (!xs.length) return Number.NaN; return xs.reduce((a, b) => a + b, 0) / xs.length; }, enumerable: false });
    return arr;
  };
  const make = () => ensure([]);
  return {
    new: make,
    new_line: make,
    new_box: make,
    new_label: make,
    new_table: make,
    new_float: make,
    new_int: make,
    new_bool: make,
    new_string: make,
    unshift: (arr, value) => arr.unshift(value),
    push: (arr, value) => arr.push(value),
    pop: (arr) => arr.pop(),
    get: (arr, i) => arr[i],
    set: (arr, i, value) => {
      arr[i] = value;
      return arr;
    },
    size: (arr) => arr.length,
    clear: (arr) => {
      arr.length = 0;
      return arr;
    },
  };
}
`;var c=(function(e){return e.IDENTIFIER="IDENTIFIER",e.NUMBER="NUMBER",e.STRING="STRING",e.BOOLEAN="BOOLEAN",e.COLOR="COLOR",e.NA="NA",e.KEYWORD="KEYWORD",e.OPERATOR="OPERATOR",e.LPAREN="LPAREN",e.RPAREN="RPAREN",e.LBRACKET="LBRACKET",e.RBRACKET="RBRACKET",e.LBRACE="LBRACE",e.RBRACE="RBRACE",e.COMMA="COMMA",e.DOT="DOT",e.COLON="COLON",e.NEWLINE="NEWLINE",e.INDENT="INDENT",e.DEDENT="DEDENT",e.EOF="EOF",e})({}),tr=new Set(["if","else","for","while","do","switch","var","varip","const","let","return","break","continue","export","import","type","method","in"]),Xt=["==","!=",">=","<=","=>",":=","+=","-=","*=","/=","%=","and","or","not","?",":","+","-","*","/","%",">","<","="],nr=Xt.filter(e=>!/[a-z]/.test(e)).sort((e,t)=>t.length-e.length),rr=class{constructor(e){this.pos=0,this.line=1,this.column=1,this.indentStack=[0],this.tokens=[],this.bracketDepth=0,this.code=e.replace(/\r\n/g,`
`)}tokenize(){for(;this.pos<this.code.length;){let e=this.code[this.pos];if(e===`
`){this.handleNewline();continue}if(/\s/.test(e)){this.advance();continue}if(e==="/"){if(this.peek()==="/"&&!this.code.slice(this.pos).startsWith("//version")){this.skipLineComment();continue}if(this.peek()==="*"){this.skipBlockComment();continue}}if(/\d/.test(e)||e==="."&&/\d/.test(this.peek())){this.readNumber();continue}if(e==='"'||e==="'"){this.readString(e);continue}if(/[a-zA-Z_]/.test(e)){this.readIdentifier();continue}if(e==="#"&&/[0-9A-Fa-f]/.test(this.peek())){this.readColor();continue}if(!this.handlePunctuation(e)&&!this.handleOperator())throw new Error(`Unexpected character: '${e}' at ${this.line}:${this.column}`)}for(;this.indentStack.length>1;)this.indentStack.pop(),this.addToken(c.DEDENT,"",0);return this.addToken(c.EOF,"",0),this.tokens}advance(e=1){for(let t=0;t<e;t++)this.code[this.pos]===`
`?(this.line++,this.column=1):this.column++,this.pos++}peek(e=1){return this.code[this.pos+e]||""}addToken(e,t,l){this.tokens.push({type:e,value:t,line:this.line,column:this.column,start:this.pos,end:this.pos+l})}lastTokenIsContinuationCue(){if(this.tokens.length===0)return!1;let e=this.tokens[this.tokens.length-1];return e.type===c.COMMA||e.type===c.COLON?!0:!(e.type!==c.OPERATOR||e.value==="=>")}nextLineStartsWithContinuationCue(){let e=this.pos+1;for(;e<this.code.length&&(this.code[e]===" "||this.code[e]==="	");)e++;if(e>=this.code.length||this.code[e]===`
`||this.code[e]==="/"&&this.code[e+1]==="/")return!1;let t=this.code[e];if(t==="+"||t==="*"||t==="/"||t==="%")return!0;if(this.code.startsWith("and",e)){let l=this.code[e+3]||"";return!/[a-zA-Z0-9_]/.test(l)}if(this.code.startsWith("or",e)){let l=this.code[e+2]||"";return!/[a-zA-Z0-9_]/.test(l)}return!1}handleNewline(){if(this.bracketDepth>0||this.lastTokenIsContinuationCue()||this.nextLineStartsWithContinuationCue()){for(this.advance();this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)this.advance();return}this.addToken(c.NEWLINE,`
`,1),this.advance();let e=0;for(;this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)e+=this.code[this.pos]==="	"?4:1,this.advance();if(this.pos>=this.code.length||this.code[this.pos]===`
`||this.code[this.pos]==="/"&&this.peek()==="/")return;let t=this.indentStack[this.indentStack.length-1];if(e>t)this.indentStack.push(e),this.addToken(c.INDENT,"",0);else if(e<t){for(;this.indentStack.length>1&&e<this.indentStack[this.indentStack.length-1];)this.indentStack.pop(),this.addToken(c.DEDENT,"",0);if(e!==this.indentStack[this.indentStack.length-1])throw new Error(`Indentation error at ${this.line}:${this.column}. Expected ${this.indentStack[this.indentStack.length-1]}, got ${e}`)}}skipLineComment(){for(;this.pos<this.code.length&&this.code[this.pos]!==`
`;)this.pos++}skipBlockComment(){this.advance(),this.advance();let e=1;for(;this.pos<this.code.length&&e>0;)this.code[this.pos]==="/"&&this.peek()==="*"?(e++,this.advance(),this.advance()):this.code[this.pos]==="*"&&this.peek()==="/"?(e--,this.advance(),this.advance()):this.code[this.pos]===`
`?(this.line++,this.column=1,this.pos++):this.advance();if(e>0)throw new Error(`Unterminated block comment at ${this.line}:${this.column}`)}readNumber(){let e="",t=!1,l=this.pos;for(;this.pos<this.code.length&&(/\d/.test(this.code[this.pos])||this.code[this.pos]===".");){if(this.code[this.pos]==="."){if(t)break;t=!0}e+=this.code[this.pos],this.advance()}if(this.code[this.pos]==="e"||this.code[this.pos]==="E")for(e+=this.code[this.pos],this.advance(),(this.code[this.pos]==="+"||this.code[this.pos]==="-")&&(e+=this.code[this.pos],this.advance());this.pos<this.code.length&&/\d/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:c.NUMBER,value:e,line:this.line,column:this.column-e.length,start:l,end:this.pos})}readString(e){let t="",l=this.pos,h=this.line,R=this.column;for(this.advance();this.pos<this.code.length&&this.code[this.pos]!==e;){if(this.code[this.pos]===`
`)throw new Error(`Unterminated string literal at ${h}:${R}. String contains unescaped newline.`);if(this.code[this.pos]==="\\"){if(this.advance(),this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${h}:${R}. Unexpected end of input after escape character.`);let _=this.code[this.pos];switch(_){case"n":t+=`
`;break;case"t":t+="	";break;case"r":t+="\r";break;case"\\":t+="\\";break;case'"':t+='"';break;case"'":t+="'";break;case"0":t+="\0";break;case"b":t+="\b";break;case"f":t+="\f";break;case"v":t+="\v";break;case"u":if(this.pos+4<this.code.length){let x=this.code.slice(this.pos+1,this.pos+5);/^[0-9A-Fa-f]{4}$/.test(x)?(t+=String.fromCharCode(Number.parseInt(x,16)),this.advance(),this.advance(),this.advance(),this.advance()):t+="\\u"}else t+="\\u";break;case"x":if(this.pos+2<this.code.length){let x=this.code.slice(this.pos+1,this.pos+3);/^[0-9A-Fa-f]{2}$/.test(x)?(t+=String.fromCharCode(Number.parseInt(x,16)),this.advance(),this.advance()):t+="\\x"}else t+="\\x";break;default:t+=_}}else t+=this.code[this.pos];this.advance()}if(this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${h}:${R}. Missing closing quote.`);this.advance(),this.tokens.push({type:c.STRING,value:t,line:this.line,column:this.column-t.length-2,start:l,end:this.pos})}readIdentifier(){let e="",t=this.pos;for(;this.pos<this.code.length&&/[a-zA-Z0-9_]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();if(e==="true"||e==="false")this.tokens.push({type:c.BOOLEAN,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos});else if(e==="na"){let l=this.pos;for(;l<this.code.length&&(this.code[l]===" "||this.code[l]==="	");)l++;let h=this.code[l]==="(";this.tokens.push({type:h?c.IDENTIFIER:c.NA,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}else tr.has(e)||Xt.includes(e)?["and","or","not"].includes(e)?this.tokens.push({type:c.OPERATOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:c.KEYWORD,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:c.IDENTIFIER,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}readColor(){let e="#",t=this.pos;for(this.advance();this.pos<this.code.length&&/[0-9A-Fa-f]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:c.COLOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}handlePunctuation(e){if(e===":"&&this.peek()==="=")return!1;let t={"(":c.LPAREN,")":c.RPAREN,"[":c.LBRACKET,"]":c.RBRACKET,"{":c.LBRACE,"}":c.RBRACE,",":c.COMMA,":":c.COLON,".":c.DOT};return t[e]?(e==="("||e==="["||e==="{"?this.bracketDepth++:(e===")"||e==="]"||e==="}")&&this.bracketDepth>0&&this.bracketDepth--,this.addToken(t[e],e,1),this.advance(),!0):!1}handleOperator(){for(let e of nr)if(this.code.slice(this.pos,this.pos+e.length)===e)return this.addToken(c.OPERATOR,e,e.length),this.advance(e.length),!0;return!1}},Et=class extends Error{constructor(e,t,l,h){super(`[line ${t}:${l}] Error at '${h}': ${e}`),this.name="ParseError",this.line=t,this.column=l,this.tokenValue=h}},sr=1e5,Ht=["int","float","bool","string","color","line","label","box","table","array","map","matrix"],ir=class{constructor(e){if(this.current=0,this.errors=[],this.recursionDepth=0,e.length>1e5)throw new Error(`Input too large: ${e.length} tokens exceeds maximum of ${sr}`);this.tokens=e}match(...e){for(let t of e)if(this.check(t))return this.advance(),!0;return!1}matchOperator(...e){return(this.check(c.OPERATOR)||this.check(c.KEYWORD))&&e.includes(this.peek().value)?(this.advance(),!0):!1}check(e){return this.isAtEnd()?!1:this.peek().type===e}advance(){return this.isAtEnd()||this.current++,this.previous()}isAtEnd(){return this.peek().type===c.EOF}peek(){return this.tokens[this.current]}peekNext(){return this.tokens[this.current+1]}previous(){return this.tokens[this.current-1]}consume(e,t){if(this.check(e))return this.advance();throw this.error(this.peek(),t)}error(e,t){return new Et(t,e.line,e.column,e.value)}synchronize(){for(this.advance();!this.isAtEnd();){if(this.previous().type===c.NEWLINE)return;switch(this.peek().type){case c.KEYWORD:case c.RBRACE:case c.RPAREN:case c.RBRACKET:return}this.advance()}}checkTypeAnnotation(){if(!this.check(c.IDENTIFIER))return!1;let e=this.peek().value;return Ht.includes(e)}checkTypeAnnotationWithToken(e){return Ht.includes(e.value)}withLocation(e,t,l){let h=l||this.previous();return{...e,start:t.start,end:h.end,loc:{start:{line:t.line,column:t.column},end:{line:h.line,column:h.column}}}}},ar=class extends ir{parseExpression(){if(this.recursionDepth++,this.recursionDepth>500)throw this.error(this.peek(),"Maximum recursion depth (500) exceeded. Expression is too deeply nested.");try{return this.parseTernary()}finally{this.recursionDepth--}}parseTernary(){let e=this.parseLogicalOr();if(this.check(c.OPERATOR)&&this.peek().value==="?"){this.advance();let t=this.parseExpression();if(!this.match(c.COLON))throw this.error(this.peek(),"Expected : in ternary.");return{type:"ConditionalExpression",test:e,consequent:t,alternate:this.parseExpression()}}return e}parseLogicalOr(){let e=this.parseLogicalAnd();for(;this.matchOperator("or");){let l=this.parseLogicalAnd();e={type:"BinaryExpression",operator:"or",left:e,right:l}}return e}parseLogicalAnd(){let e=this.parseEquality();for(;this.matchOperator("and");){let l=this.parseEquality();e={type:"BinaryExpression",operator:"and",left:e,right:l}}return e}parseEquality(){let e=this.parseComparison();for(;this.matchOperator("==","!=");){let t=this.previous().value,l=this.parseComparison();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseComparison(){let e=this.parseTerm();for(;this.matchOperator(">","<",">=","<=");){let t=this.previous().value,l=this.parseTerm();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseTerm(){let e=this.parseFactor();for(;this.matchOperator("+","-");){let t=this.previous().value,l=this.parseFactor();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseFactor(){let e=this.parseUnary();for(;this.matchOperator("*","/","%");){let t=this.previous().value,l=this.parseUnary();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseUnary(){return this.matchOperator("not","-","+")?{type:"UnaryExpression",operator:this.previous().value,argument:this.parseUnary(),prefix:!0}:this.parseCallOrMember()}parseCallOrMember(){let e=this.parsePrimary();for(;;)if(this.match(c.LPAREN))e=this.finishCall(e);else if(this.match(c.DOT)){let t=this.consumeIdentifierLike("Expected property name after .");e={type:"MemberExpression",object:e,property:{type:"Identifier",name:t.value},computed:!1}}else if(this.match(c.LBRACKET)){let t=this.parseExpression();this.consume(c.RBRACKET,"Expected ]"),e={type:"MemberExpression",object:e,property:t,computed:!0}}else if(this.isGenericCallStart()){this.advance();let t=[];do t.push(this.parseTypeAnnotation());while(this.match(c.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.");if(this.check(c.LPAREN))this.advance(),e=this.finishCall(e,t);else throw this.error(this.peek(),"Expected ( after generic arguments.")}else break;return e}finishCall(e,t){let l=[];if(!this.check(c.RPAREN))do if((this.check(c.IDENTIFIER)||this.check(c.KEYWORD))&&this.peekNext()?.value==="="){let h=this.consumeIdentifierLike("Expected argument name.").value;this.advance();let R=this.parseExpression();l.push({type:"AssignmentExpression",operator:"=",left:{type:"Identifier",name:h},right:R})}else l.push(this.parseExpression());while(this.match(c.COMMA));return this.consume(c.RPAREN,"Expected ) after arguments."),{type:"CallExpression",callee:e,arguments:l,typeArguments:t}}consumeIdentifierLike(e){if(this.check(c.IDENTIFIER)||this.check(c.KEYWORD))return this.advance();throw this.error(this.peek(),e)}isGenericCallStart(){if(!(this.check(c.OPERATOR)&&this.peek().value==="<"))return!1;let e=this.current,t=0;for(;e<this.tokens.length;){let l=this.tokens[e];if(l.type===c.OPERATOR&&l.value==="<"){t++,e++;continue}if(l.type===c.OPERATOR&&l.value===">"){if(t--,t===0)return this.tokens[e+1]?.type===c.LPAREN;if(t<0)return!1;e++;continue}if(t>0&&!(l.type===c.IDENTIFIER||l.type===c.KEYWORD||l.type===c.COMMA||l.type===c.LBRACKET||l.type===c.RBRACKET))return!1;e++}return!1}},or=class extends ar{parse(){return this.parseWithErrors().program}parseWithErrors(){this.errors=[];let e=[],t=5;for(;!this.isAtEnd();)if(!this.match(c.NEWLINE))try{let l=this.parseStatement();l&&e.push(l)}catch(l){if(l instanceof Et)this.errors.push(l);else if(l instanceof Error){let h=this.peek();this.errors.push(new Et(l.message,h.line,h.column,h.value))}this.synchronize()}return{program:{type:"Program",body:e,version:t},errors:this.errors,hasErrors:this.errors.length>0}}getErrors(){return[...this.errors]}parseStatement(){if(this.match(c.KEYWORD)){let t=this.previous().value;switch(t){case"if":return this.parseIfStatement();case"for":return this.parseForStatement();case"while":return this.parseWhileStatement();case"return":return this.parseReturnStatement();case"break":return{type:"BreakStatement"};case"continue":return{type:"ContinueStatement"};case"var":case"varip":case"const":case"let":return this.parseQualifiedDeclarationList(t);case"switch":return this.parseSwitchStatement();case"type":return this.parseTypeDefinition();case"import":return this.parseImportStatement();case"export":return this.parseExportDeclaration();case"method":return this.parseMethodDeclaration()}this.current--}if(this.check(c.IDENTIFIER)&&this.peekNext()?.type===c.LPAREN&&this.isFunctionDeclaration())return this.parseFunctionDeclaration();if(this.check(c.IDENTIFIER)||this.check(c.LBRACKET)||this.checkTypeAnnotation()){let t=this.current;try{let l=this.parseVariableOrAssignment();if(!this.check(c.COMMA))return l;let h=[l];for(;this.match(c.COMMA);)h.push(this.parseVariableOrAssignment());return{type:"BlockStatement",body:h}}catch(l){if(!(l instanceof Et))throw l;this.current=t}}let e=this.parseExpression();if(this.check(c.COMMA)){let t=[{type:"ExpressionStatement",expression:e}];for(;this.match(c.COMMA);)t.push({type:"ExpressionStatement",expression:this.parseExpression()});if(this.match(c.NEWLINE)||this.check(c.DEDENT)||this.isAtEnd())return{type:"BlockStatement",body:t};throw this.error(this.peek(),"Expected newline after statement.")}if(this.match(c.NEWLINE)||this.check(c.DEDENT)||this.isAtEnd())return{type:"ExpressionStatement",expression:e};throw this.error(this.peek(),"Expected newline after statement.")}parseBlock(){for(;this.match(c.NEWLINE););this.consume(c.INDENT,"Expected indentation for block.");let e=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let t=this.parseStatement();t&&e.push(t)}return this.consume(c.DEDENT,"Expected end of block (dedent)."),{type:"BlockStatement",body:e}}parseIfStatement(){let e=this.parseExpression(),t;this.check(c.NEWLINE)?(this.advance(),t=this.parseBlock()):t=this.parseBlock();let l;return this.check(c.KEYWORD)&&this.peek().value==="else"&&(this.advance(),this.check(c.NEWLINE)?(this.advance(),l=this.parseBlock()):this.check(c.KEYWORD)&&this.peek().value==="if"?(this.advance(),l=this.parseIfStatement()):l=this.parseBlock()),{type:"IfStatement",test:e,consequent:t,alternate:l}}parseWhileStatement(){let e=this.parseExpression();return this.match(c.NEWLINE)?{type:"WhileStatement",test:e,body:this.parseBlock()}:{type:"WhileStatement",test:e,body:this.parseBlock()}}parseForStatement(){let e;if(this.match(c.LBRACKET)){let l=[];do{let _=this.consume(c.IDENTIFIER,"Expected identifier in tuple.").value;l.push({type:"Identifier",name:_})}while(this.match(c.COMMA));if(this.consume(c.RBRACKET,"Expected ]"),e=l,this.check(c.KEYWORD)&&this.peek().value==="in")this.advance();else throw this.error(this.peek(),'Expected "in" after tuple in for loop.');let h=this.parseExpression(),R;if(this.match(c.NEWLINE))R=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:e,right:h,body:R}}let t={type:"Identifier",name:this.consume(c.IDENTIFIER,"Expected variable name after for.").value};if(this.check(c.KEYWORD)&&this.peek().value==="in"){this.advance();let l=this.parseExpression(),h;if(this.match(c.NEWLINE))h=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:t,right:l,body:h}}if(this.check(c.OPERATOR)&&this.peek().value==="="){this.advance();let l=this.parseExpression(),h=this.consume(c.IDENTIFIER,'Expected "to" in for loop.');if(h.value!=="to")throw this.error(h,'Expected "to".');let R=this.parseExpression(),_;if(this.check(c.IDENTIFIER)&&this.peek().value==="by"&&(this.advance(),_=this.parseExpression()),this.match(c.NEWLINE)){let x=this.parseBlock();return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:t,right:l},test:{type:"BinaryExpression",operator:"<=",left:t,right:R},update:_,body:x}}throw this.error(this.peek(),"Expected newline before loop body.")}throw this.error(this.peek(),'Expected "=" or "in" in for loop.')}parseReturnStatement(){return this.check(c.NEWLINE)?{type:"ReturnStatement"}:{type:"ReturnStatement",argument:this.parseExpression()}}parseSwitchStatement(){let e;this.match(c.NEWLINE)||(e=this.parseExpression(),this.consume(c.NEWLINE,"Expected newline after switch discriminant.")),this.consume(c.INDENT,"Expected indentation for switch body.");let t=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let l=null;if(this.check(c.OPERATOR)&&this.peek().value==="=>")this.advance(),l=null;else{l=this.parseExpression();let R=this.consume(c.OPERATOR,"Expected => in switch case.");if(R.value!=="=>")throw this.error(R,"Expected =>")}let h;this.match(c.NEWLINE)?h=this.parseBlock():h=this.parseExpression(),t.push({type:"SwitchCase",test:l,consequent:h}),this.match(c.NEWLINE)}return this.consume(c.DEDENT,"Expected dedent after switch."),{type:"SwitchStatement",discriminant:e,cases:t}}parseTypeDefinition(){let e=this.consume(c.IDENTIFIER,"Expected type name.").value;this.consume(c.NEWLINE,"Expected newline after type name."),this.consume(c.INDENT,"Expected indentation for type fields.");let t=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let l;if(this.checkTypeAnnotation())l=this.parseTypeAnnotation();else if(this.isUserTypeFieldPrefix())for(this.advance();this.check(c.LBRACKET)&&this.peekNext()?.type===c.RBRACKET;)this.advance(),this.advance();let h=this.consume(c.IDENTIFIER,"Expected field name.").value,R=null;this.check(c.OPERATOR)&&this.peek().value==="="&&(this.advance(),R=this.parseExpression()),t.push({type:"VariableDeclaration",id:{type:"Identifier",name:h},init:R,kind:"let",typeAnnotation:l}),this.match(c.NEWLINE)}return this.consume(c.DEDENT,"Expected dedent after type definition."),{type:"TypeDefinition",name:e,fields:t}}parseFunctionDeclaration(){let e=this.consume(c.IDENTIFIER,"Expected function name.").value;this.consume(c.LPAREN,"Expected ( after function name.");let t=[];if(!this.check(c.RPAREN))do{let R;if(this.check(c.IDENTIFIER)){let x=this.peekNext();if((x?.type===c.IDENTIFIER||x?.value==="<"||this.checkTypeAnnotation())&&(this.checkTypeAnnotation()||x?.type===c.IDENTIFIER&&!["=",",",")"].includes(x.value)))try{let W=this.current;R=this.parseTypeAnnotation(),this.check(c.IDENTIFIER)||(this.current=W,R=void 0)}catch{R=void 0}}let _=this.consume(c.IDENTIFIER,"Expected parameter name.").value;t.push({type:"Identifier",name:_,typeAnnotation:R}),this.check(c.OPERATOR)&&this.peek().value==="="&&(this.advance(),this.parseExpression())}while(this.match(c.COMMA));this.consume(c.RPAREN,"Expected ) after parameters.");let l=this.consume(c.OPERATOR,"Expected =>");if(l.value!=="=>")throw this.error(l,"Expected => in function declaration.");let h;return this.match(c.NEWLINE)?h=this.parseBlock():h=this.parseExpression(),{type:"FunctionDeclaration",id:{type:"Identifier",name:e},params:t,body:h}}isUserTypeFieldPrefix(){if(!this.check(c.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===c.LBRACKET&&this.tokens[e+1]?.type===c.RBRACKET;)e+=2;return this.tokens[e]?.type===c.IDENTIFIER}isUserTypePrefix(){if(!this.check(c.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===c.LBRACKET&&this.tokens[e+1]?.type===c.RBRACKET;)e+=2;if(this.tokens[e]?.type!==c.IDENTIFIER)return!1;let t=this.tokens[e+1];return!t||t.type!==c.OPERATOR?!1:["=",":=","+=","-=","*=","/=","%="].includes(t.value)}parseVariableOrAssignment(){let e=this.tryParseLeadingTypeAnnotation(),t;if(this.match(c.LBRACKET)){let x=[];do{let W=this.consume(c.IDENTIFIER,"Expected identifier in tuple.").value;x.push({type:"Identifier",name:W})}while(this.match(c.COMMA));this.consume(c.RBRACKET,"Expected ]"),t=x}else{let x={type:"Identifier",name:this.consume(c.IDENTIFIER,"Expected identifier.").value};for(;this.match(c.DOT);){let W=this.consumeIdentifierLike("Expected property name after .").value;x={type:"MemberExpression",object:x,property:{type:"Identifier",name:W},computed:!1}}t=x}let l=this.consume(c.OPERATOR,"Expected = or :="),h=l.value,R=new Set(["+=","-=","*=","/=","%="]);if(h!=="="&&h!==":="&&!R.has(h))throw this.error(l,"Expected = or := in assignment.");let _=this.parseExpression();if(h===":="||R.has(h)||h==="="&&!Array.isArray(t)&&t.type==="MemberExpression")return{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:h===":="?":=":h==="="?"=":h,left:t,right:_}};if(!Array.isArray(t)&&t.type==="MemberExpression")throw this.error(this.peek(),"Invalid variable declaration with member expression.");return{type:"VariableDeclaration",id:t,init:_,kind:"let",typeAnnotation:e}}parseVariableDeclaration(e){let t=this.tryParseLeadingTypeAnnotation(),l=this.consume(c.IDENTIFIER,"Expected variable name.").value;this.consume(c.OPERATOR,"Expected =");let h=this.parseExpression();return{type:"VariableDeclaration",id:{type:"Identifier",name:l},init:h,kind:e,typeAnnotation:t}}parseQualifiedDeclarationList(e){let t=this.parseVariableDeclaration(e);if(!this.check(c.COMMA))return t;let l=[t];for(;this.match(c.COMMA);){let h=e;this.check(c.KEYWORD)&&["var","varip","const","let"].includes(this.peek().value)&&(h=this.advance().value),l.push(this.parseQualifiedListItem(h))}return{type:"BlockStatement",body:l}}parseQualifiedListItem(e){let t=this.tryParseLeadingTypeAnnotation(),l=this.consume(c.IDENTIFIER,"Expected variable name.").value,h=this.consume(c.OPERATOR,"Expected = or :="),R=h.value,_=new Set(["+=","-=","*=","/=","%="]);if(R!=="="&&R!==":="&&!_.has(R))throw this.error(h,"Expected = or := in assignment.");let x=this.parseExpression();return R===":="||_.has(R)?{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:R===":="?":=":R,left:{type:"Identifier",name:l},right:x}}:{type:"VariableDeclaration",id:{type:"Identifier",name:l},init:x,kind:e,typeAnnotation:t}}parseImportStatement(){let e=this.consume(c.STRING,"Expected library path string.").value,t;return(this.check(c.KEYWORD)||this.check(c.IDENTIFIER))&&this.peek().value==="as"&&(this.advance(),t=this.consume(c.IDENTIFIER,"Expected alias name.").value),{type:"ImportStatement",source:e,as:t}}parseExportDeclaration(){if(this.check(c.KEYWORD)){let e=this.peek().value;if(e==="type"){this.advance();let t=this.parseTypeDefinition();return t.export=!0,t}if(["var","varip","const","let"].includes(e)){this.advance();let t=this.parseVariableDeclaration(e);return t.export=!0,t}if(e==="method"){this.advance();let t=this.parseMethodDeclaration();return t.export=!0,t}}if(this.check(c.IDENTIFIER)&&this.peekNext()?.type===c.LPAREN&&this.isFunctionDeclaration()){let e=this.parseFunctionDeclaration();return e.export=!0,e}throw this.error(this.peek(),"Unexpected export target.")}parseMethodDeclaration(){let e=this.parseFunctionDeclaration();return e.isMethod=!0,e}parseTypeAnnotation(){let e=this.consume(c.IDENTIFIER,"Expected type name.").value,t;if(this.matchOperator("<")){t=[];do t.push(this.parseTypeAnnotation());while(this.match(c.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.")}for(;this.check(c.LBRACKET)&&this.peekNext()?.type===c.RBRACKET;)this.advance(),this.advance();return{type:"TypeAnnotation",name:e,arguments:t}}tryParseLeadingTypeAnnotation(){if(!this.checkTypeAnnotation()&&!this.isUserTypePrefix())return;let e=this.current;try{let t=this.parseTypeAnnotation();if(!this.check(c.IDENTIFIER)){this.current=e;return}return t}catch{this.current=e;return}}parsePrimary(){if(this.check(c.KEYWORD)&&this.peek().value==="if")return this.advance(),this.parseIfExpression();if(this.check(c.KEYWORD)&&this.peek().value==="switch"){this.advance();let e=this.parseSwitchStatement();return{type:"SwitchExpression",discriminant:e.discriminant,cases:e.cases}}if(this.match(c.NUMBER)){let e=this.previous();return this.withLocation({type:"Literal",value:Number(e.value),raw:e.value,kind:"number"},e)}if(this.match(c.STRING)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"string"},e)}if(this.match(c.BOOLEAN)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value==="true",raw:e.value,kind:"boolean"},e)}if(this.match(c.NA)){let e=this.previous();return this.withLocation({type:"Literal",value:null,raw:"na",kind:"na"},e)}if(this.match(c.COLOR)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"color"},e)}if(this.match(c.IDENTIFIER)){let e=this.previous();return this.withLocation({type:"Identifier",name:e.value},e)}if(this.match(c.LPAREN)){let e=this.parseExpression();return this.consume(c.RPAREN,"Expected ) after expression."),e}if(this.match(c.LBRACKET)){let e=this.previous(),t=[];if(!this.check(c.RBRACKET))do t.push(this.parseExpression());while(this.match(c.COMMA));return this.consume(c.RBRACKET,"Expected ] after array elements."),this.withLocation({type:"ArrayExpression",elements:t},e)}throw this.error(this.peek(),"Expect expression.")}parseIfExpression(){let e=[],t=this.parseExpression(),l=this.parseIfExpressionConsequent();for(e.push({type:"SwitchCase",test:t,consequent:l});this.check(c.KEYWORD)&&this.peek().value==="else";){if(this.advance(),this.check(c.KEYWORD)&&this.peek().value==="if"){this.advance();let R=this.parseExpression(),_=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:R,consequent:_});continue}let h=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:null,consequent:h});break}return{type:"SwitchExpression",discriminant:void 0,cases:e}}parseIfExpressionConsequent(){return this.match(c.NEWLINE)?this.parseBlock():this.parseExpression()}isFunctionDeclaration(){let e=this.current+1;if(this.tokens[e].type!==c.LPAREN)return!1;for(;e<this.tokens.length&&this.tokens[e].type!==c.RPAREN;)e++;return e>=this.tokens.length?!1:(e++,this.tokens[e]?.value==="=>")}};var Qt=1e6;function en(e){if(e.length>1e6)throw new Error(`Input too large: ${e.length} characters exceeds maximum of ${Qt}`)}function it(e){return en(e),new or(new rr(e).tokenize()).parse()}var me=()=>{throw Error("Unsupported or invalid Pine subset syntax")},lr=new Map([["or",1],["and",2],["==",3],["!=",3],[">",4],["<",4],[">=",4],["<=",4],["+",5],["-",5],["*",6],["/",6],["%",6]]),ke=e=>({type:"Identifier",name:e}),xt=(e,t)=>({type:"Literal",value:e,kind:t}),Rt=/[ \t]+|\/\/[^\n]*|\n|[A-Za-z_][A-Za-z0-9_]*|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|"(?:[^"\\\n]|\\["\\])*"|'(?:[^'\\\n]|\\['\\])*'|#[0-9a-fA-F]{8}(?![0-9a-fA-F])|#[0-9a-fA-F]{6}(?![0-9a-fA-F])|=>|:=|\+=|-=|\*=|\/=|%=|==|!=|>=|<=|[()+*/%.,?=:<>\[\]-]/gy;function cr(e){let t=0,l=!0,h=0,R=[];for(;t<e.length;){Rt.lastIndex=t;let _=Rt.exec(e);_||me();let x=_[0];if(t=Rt.lastIndex,/^[ \t]/.test(x)){l&&(h+=x.replace(/\t/g,"    ").length);continue}if(!x.startsWith("//")){if(x===`
`){R.push(x),l=!0,h=0;continue}l&&(h&&R.push("INDENT:"+h),l=!1),R.push(x),R.length>4096&&me()}}return R}function ur(e){let t=cr(e),l=[],h=0,R=0,_=()=>t[h],x=()=>t[h++],W=$=>_()===$&&(++h,!0),z=$=>{W($)||me()},we=[":=","+=","-=","*=","/=","%="],se=$=>typeof $=="string"&&/^[A-Za-z_][A-Za-z0-9_]*$/.test($)&&!["if","for","while","switch","var","varip","let","const","import","export","type","method","return","and","or","not","true","false","na"].includes($);function _e(){let $=x();if($==="("){let S=Y();return z(")"),S}if($==="["){let S=[];do S.push(Y()),S.length>8&&me();while(W(","));return z("]"),{type:"ArrayExpression",elements:S}}if($==="switch"){let S=_()===`
`?null:Y(),J=[];for(;_()===`
`&&t[h+1]==="INDENT:4";){x(),x();let B=_()==="=>"?null:Y();z("=>"),J.push({type:"SwitchCase",test:B,consequent:Y()}),J.length>16&&me()}return J.length||me(),{type:"SwitchExpression",...S?{discriminant:S}:{},cases:J}}if(["not","+","-"].includes($))return{type:"UnaryExpression",operator:$,argument:Y(7),prefix:!0};if(typeof $=="string"&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test($))return xt($,"color");if($==="true"||$==="false")return xt($==="true","boolean");if($==="na"&&_()!=="(")return xt(null,"na");if($==="na"&&_()==="(")return ke($);if(typeof $=="string"&&/^(?:\d|\.\d)/.test($)){let S=Number($);return Number.isFinite(S)||me(),xt(S,"number")}if(typeof $=="string"&&/^["']/.test($))return xt($.slice(1,-1).replace(/\\(["'\\])/g,"$1"),"string");if(se($))return ke($);me()}function Y($=0){++R>40&&me();let S=_e();for(;;){if(W(".")){let ie=x();se(ie)||me(),S={type:"MemberExpression",object:S,property:ke(ie),computed:!1};continue}if(W("[")){let ie=Y();z("]"),S={type:"MemberExpression",object:S,property:ie,computed:!0};continue}let J;if(S.type==="MemberExpression"&&!S.computed&&["array","matrix","map"].includes(S.object.name)&&S.property.name==="new"&&_()==="<"){x();let ie=[],U=S.object.name==="map"?2:1;for(let Q=0;Q<U;Q++){Q&&z(",");let E=x();["float","int","bool","string"].includes(E)||me(),ie.push(E)}z(">"),_()!=="("&&me(),J=ie.map(Q=>({type:"TypeAnnotation",name:Q}))}if(W("(")){let ie=[];if(!W(")"))for(;;){if(se(_())&&t[h+1]==="="){let U=ke(x());z("="),ie.push({type:"AssignmentExpression",operator:"=",left:U,right:Y()})}else ie.push(Y());if(W(")"))break;z(",")}S={type:"CallExpression",callee:S,arguments:ie,...J?{typeArguments:J}:{}};continue}let B=_(),j=lr.get(B);if(j===void 0||j<$)break;x(),S={type:"BinaryExpression",operator:B,left:S,right:Y(j+1)}}if($===0&&W("?")){let J=Y();z(":"),S={type:"ConditionalExpression",test:S,consequent:J,alternate:Y()}}return R--,S}function fe($){if($>16&&me(),W("if")){let S=Y(),J=ce($+4),B=null,j=h;return W(`
`)&&($===0||W("INDENT:"+$))&&W("else")?B=ce($+4):h=j,{type:"IfStatement",test:S,consequent:J,...B?{alternate:B}:{}}}if(W("for")){let S;if(W("[")){let U=x();z(",");let Q=x();z("]"),(!se(U)||!se(Q)||U===Q)&&me(),S=[ke(U),ke(Q)]}else{let U=x();se(U)||me(),S=ke(U)}if(W("in"))return{type:"ForInStatement",left:S,right:Y(),body:ce($+4)};Array.isArray(S)&&me();let J=S.name;z("=");let B=Y();z("to");let j=Y(),ie=W("by")?Y():null;return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:ke(J),right:B},test:{type:"BinaryExpression",operator:"<=",left:ke(J),right:j},...ie?{update:ie}:{},body:ce($+4)}}if(W("while"))return{type:"WhileStatement",test:Y(),body:ce($+4)};me()}function ce($,S=!1){$>16&&me();let J=[];for(;_()===`
`&&t[h+1]==="INDENT:"+$;){x(),x();let B;if(["if","for","while"].includes(_())&&!S)B=fe($);else if(se(_())&&we.includes(t[h+1])){let j=x();B={type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:x(),left:ke(j),right:Y()}}}else if(se(_())&&t[h+1]==="="){let j=x();z("="),B={type:"VariableDeclaration",id:ke(j),init:Y(),kind:"let"}}else{let j=Y();!S&&(j.type!=="CallExpression"||!["array","table","line","box","label","strategy","runtime"].includes(j.callee?.object?.name))&&me(),B={type:"ExpressionStatement",expression:j}}J.push(B),J.length>16&&me()}return J.length||me(),{type:"BlockStatement",body:J}}for(;h<t.length;)if(!W(`
`)){if(W("type")){let $=x();se($)||me();let S=[];for(;_()===`
`&&t[h+1]==="INDENT:4";){x(),x();let J=x();["float","int","bool","string"].includes(J)||me();let B=x();se(B)||me();let j=W("=")?Y():null;S.push({type:"VariableDeclaration",id:ke(B),init:j,kind:"let",typeAnnotation:{type:"TypeAnnotation",name:J}}),S.length>8&&me()}S.length||me(),l.push({type:"TypeDefinition",name:$,fields:S})}else if(W("method")){let $=x();se($)||me(),z("(");let S=x(),J=x();(!se(S)||!se(J))&&me(),z(")"),z("=>"),z(`
`),z("INDENT:4");let B=Y();l.push({type:"FunctionDeclaration",id:ke($),params:[{...ke(J),typeAnnotation:{type:"TypeAnnotation",name:S}}],body:{type:"BlockStatement",body:[{type:"ExpressionStatement",expression:B}]},isMethod:!0})}else if(["if","for","while"].includes(_()))l.push(fe(0));else if(W("[")){let $=[];do{let S=x();se(S)||me(),$.push(ke(S)),$.length>8&&me()}while(W(","));z("]"),z("="),l.push({type:"VariableDeclaration",id:$,init:Y(),kind:"let"})}else if(se(_())&&se(t[h+1])&&t[h+2]==="="){let $=x(),S=x();z("="),l.push({type:"VariableDeclaration",id:ke(S),init:Y(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:$}})}else if(_()==="array"&&t[h+1]==="<"){x(),z("<");let $=x();["float","int","bool","string"].includes($)||me(),z(">");let S=x();se(S)||me(),z("="),l.push({type:"VariableDeclaration",id:ke(S),init:Y(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:$}]}})}else if(["var","varip"].includes(_())){let $=x(),S;if(W("array")){z("<");let B=x();["float","int","bool","string"].includes(B)||me(),z(">"),S={type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:B}]}}else se(_())&&se(t[h+1])&&(S={type:"TypeAnnotation",name:x()});let J=x();se(J)||me(),z("="),l.push({type:"VariableDeclaration",id:ke(J),init:Y(),kind:$,...S?{typeAnnotation:S}:{}})}else if(se(_())&&we.includes(t[h+1])){let $=x(),S=x();l.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:S,left:ke($),right:Y()}})}else if(se(_())&&t[h+1]==="="){let $=x();z("="),l.push({type:"VariableDeclaration",id:ke($),init:Y(),kind:"let"})}else{let $=h,S=[],J=null;if(se(_())&&t[h+1]==="("){let B=x();x();let j=!0;if(!W(")"))for(;;){if(!se(_())){j=!1;break}let ie=x();if(se(_())){if(!["float","int","bool","string"].includes(ie)){j=!1;break}S.push({...ke(x()),typeAnnotation:{type:"TypeAnnotation",name:ie}})}else S.push(ke(ie));if(S.length>8){j=!1;break}if(W(")"))break;if(!W(",")){j=!1;break}}j&&W("=>")&&(J={type:"FunctionDeclaration",id:ke(B),params:S,body:_()===`
`?ce(4,!0):Y()})}if(J)l.push(J);else{h=$;let B=Y();W(":=")?((B.type!=="MemberExpression"||B.computed)&&me(),l.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:":=",left:B,right:Y()}})):W("=>")?((B.type!=="CallExpression"||B.callee.type!=="Identifier"||B.arguments.some(j=>j.type!=="Identifier")||B.arguments.length>8)&&me(),l.push({type:"FunctionDeclaration",id:B.callee,params:B.arguments,body:_()===`
`?ce(4,!0):Y()})):l.push({type:"ExpressionStatement",expression:B})}}h<t.length&&z(`
`),l.length>128&&me()}return l}function gt(e,t){let l=R=>JSON.stringify(R,(_,x)=>["loc","start","end","raw"].includes(_)?void 0:x),h=R=>Array.isArray(R)?R.map(h):R&&typeof R=="object"?Object.fromEntries(Object.keys(R).filter(_=>!["loc","start","end","raw"].includes(_)).sort().map(_=>[_,h(R[_])])):R;l(h(ur(e)))!==l(h(t.body))&&me()}var pr=/^[ \t]*\/\/[ \t]*@version[ \t]*=[ \t]*(\d+)[ \t]*$/gm;function kt(e){return String(e??"").replace(/\r\n?/g,`
`).replace(pr,"//@version=$1")}var tn=/^[A-Za-z_][A-Za-z0-9_]{0,63}\/[A-Za-z_][A-Za-z0-9_]{0,63}\/[1-9][0-9]{0,8}$/;function It(e,{historical:t=!1}={}){return Array.isArray(e)&&e.length<=(t?32:8)&&new Set(e.map(l=>l?.id)).size===e.length&&e.every(l=>l&&typeof l=="object"&&Object.keys(l).length===2&&typeof l.id=="string"&&(t?/^[A-Za-z_][A-Za-z0-9_-]{0,63}\/[A-Za-z_][A-Za-z0-9_]{0,63}\/[1-9][0-9]{0,8}$/.test(l.id):tn.test(l.id))&&typeof l.source=="string"&&l.source.length>0&&l.source.length<=(t?131072:16384))&&e.reduce((l,h)=>l+h.source.length,0)<=(t?524288:32768)}function wt(e){if(typeof e!="string"||e.length>16384)throw Error("Invalid Pine source size");let t=e.replace(/\r\n?/g,`
`).split(`
`),l=[],h=new Set;return{code:t.map(_=>{if(!/^\s*import\b/.test(_))return _;let x=/^import\s+([A-Za-z_][A-Za-z0-9_]*\/[A-Za-z_][A-Za-z0-9_]*\/[1-9][0-9]*)(?:\s+as\s+([A-Za-z_][A-Za-z0-9_]*))?\s*(?:\/\/.*)?$/.exec(_);if(!x||!tn.test(x[1])||l.length>=8)throw Error("Invalid Pine import");let W=x[2]??x[1].split("/")[1];if(h.has(W))throw Error("Duplicate Pine library alias");return h.add(W),l.push({id:x[1],alias:W}),""}).join(`
`),imports:l}}function nn(e){let{code:t,imports:l}=wt(e.source.trimStart()),h=t.split(`
`);if(!/^\/\/@version=[56]\s*$/.test(h[0]))throw Error("Pine library version required");let R=h.findIndex((x,W)=>W>0&&!/^\s*(?:\/\/.*)?$/.test(x));if(R<0||!/^library\(\s*"[^"\\\n]{1,120}"\s*(?:,\s*overlay\s*=\s*(?:true|false)\s*)?\)\s*$/.test(h[R]))throw Error("Invalid Pine library declaration");h[R]='indicator("Library")';let _=new Set;for(let x=R+1;x<h.length;x++){if(!/^export\b/.test(h[x]))continue;let W=/^export\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(h[x]);if(!W||_.has(W[1]))throw Error("Invalid library export");_.add(W[1]),h[x]=h[x].replace(/^export\s+/,"")}if(!_.size)throw Error("Library has no supported exports");return{code:h.join(`
`),imports:l,exports:_}}var ue=Number.isFinite,yt=["open","high","low","close","volume"],o=e=>{throw Error(e)},V=e=>e?.type==="Identifier"?e.name:null,Fe=e=>e?.type==="MemberExpression"&&!e.computed?V(e.object)+"."+V(e.property):null,Me=e=>V(e)||Fe(e),be=e=>e?.type==="Literal"?e.value:o("Literal argument required"),Le=e=>ue(e)?e:NaN,bt=["float","int","bool","string"],He=(e,t)=>e==="float"?typeof t=="number":e==="int"?typeof t=="number"&&(Number.isNaN(t)||Number.isSafeInteger(t)):e==="bool"?typeof t=="boolean":e==="string"?typeof t=="string"&&t.length<=120:!1,Te=(e,t)=>ue(e)&&ue(t),et={"+":(e,t)=>Te(e,t)||typeof e=="string"&&typeof t=="string"&&(e+t).length<=120?e+t:NaN,"-":(e,t)=>Te(e,t)?e-t:NaN,"*":(e,t)=>Te(e,t)?e*t:NaN,"/":(e,t)=>Te(e,t)&&t!==0?e/t:NaN,"%":(e,t)=>Te(e,t)&&t!==0?e%t:NaN,">":(e,t)=>Te(e,t)&&e>t,"<":(e,t)=>Te(e,t)&&e<t,">=":(e,t)=>Te(e,t)&&e>=t,"<=":(e,t)=>Te(e,t)&&e<=t,"==":(e,t)=>(Te(e,t)||typeof e=="boolean"&&typeof t=="boolean"||typeof e=="string"&&typeof t=="string")&&e===t,"!=":(e,t)=>(Te(e,t)||typeof e=="boolean"&&typeof t=="boolean"||typeof e=="string"&&typeof t=="string")&&e!==t,and:(e,t)=>Ce(e)&&Ce(t),or:(e,t)=>Ce(e)||Ce(t)};function Ce(e){return typeof e!="boolean"&&o("Boolean condition required"),e}function rn(e){return(!Number.isInteger(e)||e<1||e>500)&&o("Length must be an integer between 1 and 500"),e}function tt(e,t,l){let h=[],R=[],_=NaN;for(let x of e){if(ue(x)){if(R.push(x),R.length>t&&R.shift(),l==="ema"&&ue(_))_+=2/(t+1)*(x-_);else if(l==="rma"&&ue(_))_+=(x-_)/t;else if(R.length===t){let W=R.reduce((z,we)=>z+we,0)/t;["sma","rma","ema"].includes(l)&&(_=W),l==="wma"&&(_=R.reduce((z,we,se)=>z+we*(se+1),0)/(t*(t+1)/2)),l==="stdev"&&(_=Math.sqrt(R.reduce((z,we)=>z+(we-W)**2,0)/t))}}h.push(_)}return h}var dr=/^\/\/@version=(5|6)[ \t]*\n/;function ut(e,t,{interval:l,now:h=Date.now(),alertReplay:R=!1,contexts:_=[],symbol:x,libraries:W=[],workspaceHistory:z=!1}={}){let we=z?2e4:2e3;(typeof e!="string"||e.length>16384||!Array.isArray(t)||t.length<1||t.length>we)&&o("Invalid input size"),It(W)||o("Invalid Pine library source pack");let se=kt(e).trimStart().replace(/^(?:(?:[ \t]*\/\/(?![ \t]*@version\b)[^\n]*|[ \t]*)\n)+/,""),{code:_e,imports:Y}=wt(se),fe=dr.exec(_e);(!fe||/^\s*\/\/\s*@version\b/m.test(_e.slice(fe[0].length)))&&o("Pine v5 or v6 required");let ce=it(_e);gt(_e,ce),(ce?.type!=="Program"||!ce.body?.length||ce.body.length>128)&&o("Invalid program");let $=ce.body[0]?.expression;($?.type!=="CallExpression"||V($.callee)!=="indicator")&&o("Only indicator declarations are supported");let S=fe[1]==="6",J=null,B=new Set,j={line:50,box:50,label:50},ie=["title","shorttitle","overlay"];for(let[i,a]of $.arguments.entries()){let P=a.type==="AssignmentExpression"&&a.operator==="=";!P&&i>=ie.length&&o("Unsupported indicator option");let b=P?V(a.left):ie[i];(!b||B.has(b))&&o("Unsupported indicator option");let I=be(P?a.right:a),C=/^max_(lines|boxes|labels)_count$/.exec(b);C?((!Number.isSafeInteger(I)||I<1||I>500)&&o("Drawing count limit"),j[{lines:"line",boxes:"box",labels:"label"}[C[1]]]=I):b==="title"||b==="shorttitle"?(typeof I!="string"||I.length>120)&&o("Unsupported indicator option"):b==="precision"?((!Number.isSafeInteger(I)||I<0||I>16)&&o("Unsupported indicator option"),J=I):(!["overlay","dynamic_requests"].includes(b)||typeof I!="boolean")&&o("Unsupported indicator option"),B.add(b),b==="dynamic_requests"&&(S=I)}B.has("title")||o("Only indicator declarations are supported");let U=t.length,Q=i=>Array(U).fill(i),E=new Map;for(let i of yt)E.set(i,t.map(a=>Le(a[i])));E.set("hl2",t.map(i=>(i.high+i.low)/2)),E.set("hlc3",t.map(i=>(i.high+i.low+i.close)/3)),E.set("ohlc4",t.map(i=>(i.open+i.high+i.low+i.close)/4)),E.set("bar_index",t.map((i,a)=>a)),E.set("time",t.map(i=>i.openTime));let D=i=>t.map((a,P)=>P?Math.max(a.high-a.low,Math.abs(a.high-t[P-1].close),Math.abs(a.low-t[P-1].close)):i?a.high-a.low:NaN),ee=t.map(i=>Number.isSafeInteger(i.openTime)&&i.openTime%864e5===0);function re(i,a=ee){let P=NaN,b=NaN,I=!1;return i.map((C,v)=>{let O=Le(C),m=Le(t[v].volume),M=a[v];if(Number.isNaN(O))return NaN;if(M===!0||typeof M=="number"&&ue(M)&&M!==0)P=O*m,b=m,I=!0;else if(I)P+=O*m,b+=m;else return NaN;return Le(P/b)})}let H=new Map,te=[],pe=[],oe=new Map,he=new Map,ve=new Map,ye=new Map,xe=new Map,at=new Map,Se=new Map,Ge=0,De=new Map;function ze(i,a=0,P={left:512}){(!i||a>24||--P.left<0)&&o("Context expression exceeds limit");let b=I=>ze(I,a+1,P);if(i.type==="Identifier"&&[...yt,"hl2","hlc3","ohlc4","bar_index"].includes(i.name))return i.name;if(i.type==="Identifier"&&De.has(i.name))return"("+b(De.get(i.name))+")";if(i.type==="Literal"&&ue(i.value)&&typeof i.value=="number")return String(i.value);if(i.type==="UnaryExpression"&&["+","-"].includes(i.operator))return"("+i.operator+b(i.argument)+")";if(i.type==="BinaryExpression"&&["+","-","*","/","%"].includes(i.operator))return"("+b(i.left)+i.operator+b(i.right)+")";if(i.type==="MemberExpression"&&i.computed&&Number.isInteger(be(i.property))&&i.property.value>=0&&i.property.value<=2e3)return"("+b(i.object)+")["+i.property.value+"]";if(i.type==="CallExpression"&&["ta.sma","ta.ema","ta.rma","ta.wma","ta.stdev","ta.rsi","ta.change","ta.atr","ta.roc","ta.cci","ta.highest","ta.lowest","ta.stoch","ta.vwma","ta.variance","ta.dev","ta.linreg","ta.mom","ta.cum","math.sum","math.abs","math.sqrt","math.log","math.min","math.max","math.avg","math.pow","nz"].includes(Me(i.callee)))return Me(i.callee)+"("+i.arguments.map(b).join(",")+")";o("Unsupported higher timeframe expression; use numeric OHLCV and supported TA")}function pt(i,a){(!Number.isSafeInteger(l)||l<=0||i<=l||i%l||t.some((M,T)=>M.openTime%l||T&&M.openTime!==t[T-1].openTime+l))&&o("Higher timeframe requires aligned continuous base bars and a larger divisible interval");let P=ze(a),b=i+":"+P;if(H.has(b))return H.get(b);let I=null,C=[],v=[];for(let M of t){let T=M.openTime,L=Math.floor(T/i)*i;!I||I.openTime!==L?I={openTime:L,first:T,open:M.open,high:M.high,low:M.low,close:M.close,volume:M.volume}:(I.high=Math.max(I.high,M.high),I.low=Math.min(I.low,M.low),I.close=M.close,I.volume+=M.volume),I.first===L&&T+l===L+i&&T+l<=h&&C.push({...I}),v.push(C.length-1)}let O=C.length?ut("//@version="+fe[1]+`
indicator("Higher context")
plot(`+P+")",C,{interval:i,now:h}).plots[0].points.map(M=>M.value===null?NaN:M.value):[],m=v.map(M=>M<0?NaN:O[M]);return H.set(b,m),m}function Nt(i,a,P){let b=_.filter(d=>d.symbol===i&&d.interval===a);b.length!==1&&o("External market context not supplied");let I=b[0].candles,C=At(a),v=b[0].reference===!0&&i==="CBOE:VIX"&&!!C;(!Number.isSafeInteger(l)||l<=0||!v&&(a<l||a%l||t.some(d=>d.openTime%l)))&&o("Unsupported external timeframe alignment"),(!Array.isArray(I)||!I.length||I.length>we||I.some((d,u)=>!Number.isSafeInteger(d.openTime)||(v?vt(d.openTime,C)!==d.openTime:d.openTime%a)||u&&(v?d.openTime<=I[u-1].openTime:d.openTime!==I[u-1].openTime+a)||(v?yt.filter(g=>g!=="volume"):yt).some(g=>!ue(d[g]))))&&o("Invalid external market context");let O=ze(P),m="external:"+JSON.stringify([i,a,O]);if(H.has(m))return H.get(m);let M=d=>v?St(d.openTime,C):d.openTime+a,T=I.filter(d=>M(d)<=h),L=T.length?ut("//@version="+fe[1]+`
indicator("External context")
plot(`+O+")",T,{interval:a,now:h}).plots[0].points.map(d=>d.value===null?NaN:d.value):[],F=-1,r=t.map(d=>{let u=Math.min(h,d.endExclusive??d.openTime+l);for(;F+1<T.length&&M(T[F+1])<=u;)F++;return F<0||!v&&u>=T[F].openTime+2*a?NaN:L[F]});return H.set(m,r),r}function $e(i,a,P){(!Number.isSafeInteger(l)||!Number.isSafeInteger(a)||a>=l||l%a||t.some(L=>L.openTime%l))&&o("Invalid lower timeframe alignment");let b=_.filter(L=>L.symbol===i&&L.interval===a);b.length!==1&&o("Lower timeframe context not supplied");let I=b[0].candles;(!Array.isArray(I)||!I.length||I.length>we||I.some((L,F)=>!Number.isSafeInteger(L.openTime)||L.openTime%a||F&&L.openTime!==I[F-1].openTime+a||yt.some(r=>!ue(L[r]))))&&o("Invalid lower timeframe context");let C=ze(P),v="lower:"+JSON.stringify([i,a,C]);if(H.has(v))return H.get(v);let O=I.filter(L=>L.openTime+a<=h),m=O.length?ut("//@version="+fe[1]+`
indicator("Lower context")
plot(`+C+")",O,{interval:a,now:h}).plots[0].points.map(L=>L.value===null?NaN:L.value):[],M=0,T=t.map(L=>{let F=Math.min(h,L.openTime+l),r=[];for(;M<O.length&&O[M].openTime<L.openTime;)M++;for(;M<O.length&&O[M].openTime+a<=F;)r.push(m[M++]),r.length>2e3&&o("Intrabar capacity exceeded");return r});return Ge+=T.reduce((L,F)=>L+F.length,0),Ge>262144&&o("Collection history budget exceeded"),H.set(v,T),T}let Re={1:6e4,5:3e5,15:9e5,30:18e5,60:36e5,240:144e5,D:864e5,"1D":864e5};function Ue(i,a){i.length!==3&&o("Only explicit lower timeframe requests supported");let P=Ye(i[0],"symbol"),b=Ye(i[1],"timeframe"),I=new Map;return P.map((C,v)=>{let O=C??x,m=b[v],M=Re[m],T=JSON.stringify([O,M]);return(!O||!Object.hasOwn(Re,m))&&o("Unknown lower timeframe context"),I.has(T)||(I.size>=4&&o("Context selector exceeds four contexts"),I.set(T,$e(O,M,a))),I.get(T)[v]})}function Ye(i,a,P=0){if((P>12||!i)&&o("Context selector complexity exceeded"),a==="symbol"&&Fe(i)==="syminfo.tickerid")return Q(null);if(i.type==="Literal"&&typeof i.value=="string"&&i.value.length<=120&&i.value)return Q(i.value);if(i.type==="Identifier"&&Se.has(i.name)){let b=Se.get(i.name);return b.kind!==a&&o("Wrong context input type"),Q(b.value)}if(i.type==="ConditionalExpression"&&S){let b=ge(i.test,{stateful:!1}),I=Ye(i.consequent,a,P+1),C=Ye(i.alternate,a,P+1);return b.map((v,O)=>Ce(v)?I[O]:C[O])}o("Unsupported context selector")}let dt=0;function ge(i,{stateful:a=!0,depth:P=0,scope:b=E,funcs:I=oe,active:C=null}={}){(!i||++dt>512||P>32)&&o("Unsupported expression complexity");let v=(n,s=a,p=C)=>ge(n,{stateful:s,depth:P+1,scope:b,funcs:I,active:p});if(i.type==="Literal"){if(i.kind==="na")return Q(NaN);if(typeof i.value=="number"&&ue(i.value)||typeof i.value=="boolean"||typeof i.value=="string"&&i.value.length<=120)return Q(i.value);o("Unsupported literal")}if(i.type==="Identifier")return b.has(i.name)||o("Unknown identifier: "+i.name),b.get(i.name);if(i.type==="MemberExpression"&&!i.computed){let n=xe.get(V(i.object));if(n&&b===E){let p=n.fields.get(V(i.property));return p||o("Unknown object field"),p}let s=b.get(V(i.object)+"."+V(i.property));if(s)return s}if(Fe(i)==="ta.vwap")return a||o("Conditionally evaluated TA unsupported"),re(E.get("hlc3"));if(Fe(i)==="ta.tr")return a||o("Conditionally evaluated TA unsupported"),D(!1);if(i.type==="MemberExpression"&&i.computed){let n=be(i.property);(!Number.isInteger(n)||n<0||n>2e3)&&o("Only literal history offsets supported");let s=v(i.object,a,null);return s.map((p,f)=>f>=n?s[f-n]:NaN)}if(i.type==="UnaryExpression"){let n=v(i.argument);if(i.operator==="-")return n.map(s=>-Le(s));if(i.operator==="+")return n.map(Le);if(i.operator==="not")return n.map((s,p)=>C&&!C[p]?!1:!Ce(s));o("Unsupported unary operator")}if(i.type==="BinaryExpression"){Object.hasOwn(et,i.operator)||o("Unsupported operator");let n=v(i.left),s=v(i.right,!["and","or"].includes(i.operator)&&a);return n.map((p,f)=>C&&!C[f]?NaN:et[i.operator](p,s[f]))}if(i.type==="SwitchExpression"){let n=i.discriminant?v(i.discriminant):null,s=i.cases;(!s.length||s.length>16||s.some((f,y)=>f.test===null&&y!==s.length-1))&&o("Invalid switch cases");let p=s.map(f=>({test:f.test?v(f.test,!1):null,value:v(f.consequent,!1)}));return Array.from({length:U},(f,y)=>{for(let A of p)if(!A.test||(n?et["=="](n[y],A.test[y]):Ce(A.test[y])))return A.value[y];return NaN})}if(i.type==="ConditionalExpression"){let n=v(i.test),s=n.map((A,q)=>(!C||C[q])&&Ce(A)),p=n.map((A,q)=>(!C||C[q])&&!Ce(A)),f=v(i.consequent,!1,s),y=v(i.alternate,!1,p);return n.map((A,q)=>C&&!C[q]?NaN:s[q]?f[q]:y[q])}i.type!=="CallExpression"&&o("Unsupported expression "+i.type);let O=Me(i.callee),m=i.arguments;if(i.callee?.type==="MemberExpression"&&!i.callee.computed&&xe.has(V(i.callee.object))){(b!==E||m.length)&&o("Unsupported object method arguments");let n=xe.get(V(i.callee.object)),s=at.get(n.type+"."+V(i.callee.property));s||o("Unknown numeric object method");let p=new Map(s.scope);for(let[f,y]of n.fields)p.set(s.receiver+"."+f,y);return ge(s.body,{stateful:a,depth:P+1,scope:p,funcs:s.funcs,active:C})}if(I.has(O))return Z(I.get(O),m,{stateful:a,depth:P,scope:b,funcs:I,active:C},!1);if(O==="request.security"){let n=Re;(!a||b!==E||m.length!==3)&&o("Only explicit offline numeric contexts with default lookahead_off are supported");let s=Ye(m[0],"symbol"),p=Ye(m[1],"timeframe"),f=new Map;return s.map((y,A)=>{let q=p[A],w=y??x;!Object.hasOwn(n,q)&&!(w==="CBOE:VIX"&&Tt(q))&&o("Unsupported context timeframe");let N=JSON.stringify([y,q]);if(!f.has(N)){f.size>=4&&o("Context selector exceeds four contexts");let X=w==="CBOE:VIX"?Tt(q):n[q];w==="CBOE:VIX"&&X!==l||w==="CBOE:VIX"&&w!==x?f.set(N,Nt(w,X,m[2])):f.set(N,X<l?$e(y??x,X,m[2]).map(le=>le.length?le.at(-1):NaN):y===null||y===x?X===l?(ze(m[2]),v(m[2])):pt(X,m[2]):Nt(y,X,m[2]))}return f.get(N)[A]})}let M=V(i.callee?.object),T=V(i.callee?.property);if(M&&he.has(b===E?M:b.get("@ref:"+M))&&["size","get","sum","avg","min","max","first","last"].includes(T))return ge({type:"CallExpression",callee:{type:"MemberExpression",object:{type:"Identifier",name:"array"},property:{type:"Identifier",name:T},computed:!1},arguments:[{type:"Identifier",name:M},...m]},{stateful:a,depth:P+1,scope:b,funcs:I,active:C});if(O?.startsWith("map.")||O?.startsWith("matrix.")){a||o("Collection reads require unconditional evaluation");let n=ve.get(b===E?V(m[0]):b.get("@ref:"+V(m[0]))),[s,p]=O.split(".");if((!n||n.ns!==s)&&o("Unknown collection"),s==="map"){if(p==="size"&&m.length===1)return n.snapshots.map(y=>y.size);(!["get","contains"].includes(p)||m.length!==2)&&o("Unsupported map read");let f=v(m[1]);return f.some(y=>!He(n.keyType,y)||typeof y=="number"&&!ue(y))&&o("Invalid map key"),n.snapshots.map((y,A)=>{let q=f[A];if(p==="contains")return y.has(q);if(y.has(q))return y.get(q);if(["float","int"].includes(n.valueType))return NaN;if(n.valueType==="bool"&&fe[1]==="6")return!1;o("Missing nonnumeric map value")})}if(p==="rows"&&m.length===1)return Q(n.rows);if(p==="columns"&&m.length===1)return Q(n.cols);if(p==="get"&&m.length===3){let f=v(m[1]),y=v(m[2]);return n.snapshots.map((A,q)=>{let w=f[q],N=y[q];return(!Number.isSafeInteger(w)||!Number.isSafeInteger(N)||w<0||w>=n.rows||N<0||N>=n.cols)&&o("Matrix index out of bounds"),A[w*n.cols+N]})}if(["sum","avg","min","max"].includes(p)&&m.length===1&&["float","int"].includes(n.valueType))return n.snapshots.map(f=>{let y=f.filter(ue);if(!y.length)return NaN;if(p==="min"||p==="max")return Math[p](...y);let A=y.reduce((q,w)=>q+w,0);return p==="avg"?A/y.length:A});o("Unsupported matrix read")}if(O?.startsWith("array.")){!a&&!C&&o("Array reads require a conditional mask or unconditional evaluation");let n=he.get(b===E?V(m[0]):b.get("@ref:"+V(m[0]))),s=O.slice(6);n||o("Unknown array");let{snapshots:p,type:f}=n,y=s==="get"&&m.length===2?v(m[1]):null;return!y&&(m.length!==1||!["size","sum","avg","min","max","first","last"].includes(s))&&o("Unsupported numeric array read"),p.map((A,q)=>{if(C&&!C[q])return NaN;if(s==="size")return A.length;if(s==="get"){let N=y[q];return(!Number.isSafeInteger(N)||N<0||N>=A.length)&&o("Array index out of bounds"),A[N]}if(s==="first"||s==="last")return A.length||o("Empty array access"),s==="first"?A[0]:A.at(-1);["int","float"].includes(f)||o("Numeric array operation requires numeric elements");let w=A.filter(ue);if(!w.length)return NaN;if(s==="sum"||s==="avg"){let N=w.reduce((X,le)=>X+le,0);return s==="sum"?N:N/w.length}return s==="min"?Math.min(...w):Math.max(...w)})}if(O==="str.tostring"&&m.length===1)return v(m[0]).map(n=>typeof n=="number"?ue(n)?String(n):"NaN":String(n));if(O==="str.length"&&m.length===1)return v(m[0]).map((n,s)=>C&&!C[s]?NaN:(typeof n!="string"&&o("String required"),n.length));if(["int","float"].includes(O)&&m.length===1)return v(m[0]).map((n,s)=>C&&!C[s]?NaN:(typeof n!="number"&&o("Numeric cast requires number"),O==="int"?Math.trunc(n):n));if(O==="input.source"){let n=V(m[0]);if((![...yt,"hl2","hlc3","ohlc4"].includes(n)||m.length>2)&&o("Input source requires a built-in OHLCV source"),m.length===2){let p=m[1];typeof be(p.type==="AssignmentExpression"&&p.operator==="="&&V(p.left)==="title"?p.right:p)!="string"&&o("Invalid input source title")}return E.get(n)}if(["input.int","input.float","input.bool"].includes(O)){let n=be(m[0]);(O==="input.bool"?typeof n!="boolean":!ue(n)||O==="input.int"&&!Number.isInteger(n))&&o("Invalid input default");let s=new Set;for(let p of m.slice(1)){if(p.type==="Literal"&&typeof p.value=="string"&&!s.has("title")){s.add("title");continue}(p.type!=="AssignmentExpression"||p.operator!=="=")&&o("Unsupported input option");let f=V(p.left),y=be(p.right);(s.has(f)||!["title","minval","maxval","step","group","inline","tooltip","confirm"].includes(f)||(f==="confirm"?typeof y!="boolean":["title","group","inline","tooltip"].includes(f)?typeof y!="string"||y.length>240:!ue(y)))&&o("Unsupported input option"),s.add(f),(f==="minval"&&n<y||f==="maxval"&&n>y||f==="step"&&y<=0)&&o("Invalid input range")}return Q(n)}if(O==="na"&&m.length===1)return v(m[0]).map(n=>typeof n=="number"&&!ue(n));if(O==="nz"&&(m.length===1||m.length===2)){let n=v(m[0]),s=m.length===2?v(m[1]):Q(0);return n.map((p,f)=>ue(p)?p:Le(s[f]))}let L={abs:Math.abs,sqrt:Math.sqrt,log:Math.log,log10:Math.log10,exp:Math.exp,ceil:Math.ceil,floor:Math.floor,round:Math.round,sign:Math.sign,sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan};if(O?.startsWith("math.")&&Object.hasOwn(L,O.slice(5))&&m.length===1)return v(m[0]).map(n=>Le(L[O.slice(5)](Le(n))));if(["math.min","math.max","math.avg","math.pow"].includes(O)){(m.length<2||m.length>16||O==="math.pow"&&m.length!==2)&&o("Invalid math argument count");let n=m.map(s=>v(s));return Array.from({length:U},(s,p)=>{let f=n.map(y=>Le(y[p]));return f.every(ue)?Le(O==="math.avg"?f.reduce((y,A)=>y+A,0)/f.length:Math[O.slice(5)](...f)):NaN})}(!O?.startsWith("ta.")&&O!=="math.sum"||!a)&&o("Unsupported or conditionally evaluated call: "+O);let F=O.slice(O==="math.sum"?5:3);if(F==="vwap"&&(m.length===1||m.length===2)&&m.every(n=>n.type!=="AssignmentExpression"||["source","anchor"].includes(V(n.left)))){let n=f=>m.find(y=>y.type==="AssignmentExpression"&&V(y.left)===f)?.right,s=n("source")??m.find(f=>f.type!=="AssignmentExpression"),p=n("anchor")??(m.length===2&&m[1].type!=="AssignmentExpression"?m[1]:null);return(!s||m.length===2&&!p)&&o("Unsupported TA function: "+O),re(v(s),p?v(p):ee)}if(["cross","crossover","crossunder"].includes(F)&&m.length===2){let n=v(m[0]),s=v(m[1]);return n.map((p,f)=>f>0&&Te(p,s[f])&&Te(n[f-1],s[f-1])&&(F!=="crossunder"&&p>s[f]&&n[f-1]<=s[f-1]||F!=="crossover"&&p<s[f]&&n[f-1]>=s[f-1]))}if(F==="barssince"&&m.length===1){let n=NaN;return v(m[0]).map(s=>(n=Ce(s)?0:n+1,n))}if(F==="valuewhen"&&m.length===3){let n=be(m[2]);(!Number.isSafeInteger(n)||n<0||n>499)&&o("Valuewhen requires bounded literal occurrence");let s=v(m[0]),p=v(m[1]),f=[];return s.map((y,A)=>(Ce(y)&&(f.push(Le(p[A])),f.length>n+1&&f.shift()),f.length>n?f[f.length-1-n]:NaN))}function r(n){let s=v(n),p=rn(s[0]);return s.every(f=>f===p)||o("Dynamic length unsupported"),p}if(F==="atr"&&m.length===1)return tt(D(!0),r(m[0]),"rma");if(F==="tr"&&m.length===1){let n=be(m[0]);return typeof n!="boolean"&&o("True range requires literal boolean"),D(n)}if(F==="change"&&m.length===1){let n=v(m[0]);return n.map((s,p)=>p&&Te(s,n[p-1])?s-n[p-1]:NaN)}if(F==="cum"&&m.length===1){let n=v(m[0]),s=0,p=n.findIndex(ue);return p>=0&&n.slice(p).some(f=>!ue(f))&&o("Cumulative source contains internal NA"),n.map(f=>ue(f)?s+=f:NaN)}function d(n,s,p){let f=n.findIndex(ue);return f>=0&&n.slice(f).some(y=>!ue(y))&&o("Window source contains internal NA"),n.map((y,A)=>{if(A+1<s)return NaN;let q=n.slice(A+1-s,A+1);return q.every(ue)?p(q,A):NaN})}if(F==="stoch"&&m.length===4){let n=v(m[0]),s=v(m[1]),p=v(m[2]),f=r(m[3]),y=d(s,f,q=>Math.max(...q)),A=d(p,f,q=>Math.min(...q));return n.some(q=>!ue(q))&&o("Stochastic source contains NA"),n.map((q,w)=>Te(y[w],A[w])&&y[w]!==A[w]?100*(q-A[w])/(y[w]-A[w]):NaN)}if(F==="linreg"&&m.length===3){let n=v(m[0]),s=r(m[1]),p=be(m[2]);(s<2||!Number.isSafeInteger(p)||Math.abs(p)>500)&&o("Invalid linear regression length or offset");let f=(s-1)/2,y=s*(s*s-1)/12;return d(n,s,A=>{let q=A.reduce((N,X)=>N+X,0)/s,w=A.reduce((N,X,le)=>N+(le-f)*(X-q),0)/y;return q+w*(s-1-p-f)})}if(["highest","lowest"].includes(F)&&m.length===1)return d(E.get(F==="highest"?"high":"low"),r(m[0]),n=>F==="highest"?Math.max(...n):Math.min(...n));(!["sma","ema","rma","wma","stdev","rsi","change","roc","cci","highest","lowest","sum","variance","dev","vwma","mom"].includes(F)||m.length!==2||F==="sum"&&O!=="math.sum")&&o("Unsupported TA function: "+O);let u=v(m[0]),g=r(m[1]);if(F==="sum")return d(u,g,n=>n.reduce((s,p)=>s+p,0));if(F==="variance"||F==="dev")return d(u,g,n=>{let s=n.reduce((p,f)=>p+f,0)/g;return n.reduce((p,f)=>p+(F==="variance"?(f-s)**2:Math.abs(f-s)),0)/g});if(F==="vwma")return d(u,g,(n,s)=>{let p=t.slice(s+1-g,s+1).map(y=>y.volume),f=p.reduce((y,A)=>y+A,0);return f>0?n.reduce((y,A,q)=>y+A*p[q],0)/f:NaN});if(F==="mom")return u.map((n,s)=>s>=g&&Te(n,u[s-g])?n-u[s-g]:NaN);if(F==="change")return u.map((n,s)=>s>=g&&Te(n,u[s-g])?n-u[s-g]:NaN);if(F==="roc")return u.map((n,s)=>s>=g&&Te(n,u[s-g])&&u[s-g]!==0?100*(n/u[s-g]-1):NaN);if(F==="highest"||F==="lowest")return d(u,g,n=>F==="highest"?Math.max(...n):Math.min(...n));if(F==="cci")return d(u,g,n=>{let s=n.reduce((f,y)=>f+y,0)/g,p=n.reduce((f,y)=>f+Math.abs(y-s),0)/g;return p?(n.at(-1)-s)/(.015*p):NaN});if(F==="rsi"){let n=u.findIndex(ue);n>=0&&u.slice(n).some(y=>!ue(y))&&o("RSI source contains internal NA");let s=u.map((y,A)=>A&&Te(y,u[A-1])?y-u[A-1]:NaN),p=tt(s.map(y=>Math.max(y,0)),g,"rma"),f=tt(s.map(y=>Math.max(-y,0)),g,"rma");return p.map((y,A)=>Te(y,f[A])?f[A]===0?y===0?NaN:100:100-100/(1+y/f[A]):NaN)}return tt(u,g,F)}let k=[];function Z(i,a,P,b){a.length!==i.params.length&&o("Function argument count mismatch");let I=new Map(i.scope);i.params.forEach((m,M)=>{let T=a[M],L=V(T),F=P.scope.get("@ref:"+L)??(P.scope===E&&(he.has(L)||ve.has(L))?L:null);if(F)i.paramTypes?.[M]&&o("Scalar parameter cannot receive reference"),I.delete(m),I.set("@ref:"+m,F);else{let r=ge(T,{...P,depth:P.depth+1});i.paramTypes?.[M]&&r.some(d=>!He(i.paramTypes[M],d))&&o("Function argument type mismatch"),I.set(m,r)}});let C=new Set(i.params),v={stateful:P.stateful,depth:P.depth+1,scope:I,funcs:i.funcs,active:P.active},O=i.body;if(O.type==="BlockStatement"){let m=O.body;(!m.length||m.length>16)&&o("Function block limit");for(let M of m.slice(0,-1)){let T=V(M.id);(M.type!=="VariableDeclaration"||M.kind!=="let"||M.typeAnnotation||!T||C.has(T)||G.has(T))&&o("Only immutable local function declarations supported"),I.set(T,ge(M.init,v)),C.add(T)}m.at(-1).type!=="ExpressionStatement"&&o("Function requires final expression"),O=m.at(-1).expression}return O.type==="ArrayExpression"?((!b||O.elements.length<2||O.elements.length>8)&&o("Function tuple must be destructured"),O.elements.map(m=>ge(m,v))):(b&&o("Function did not return a tuple"),ge(O,v))}let G=new Set(["indicator","strategy","plot","hline","color","line","box","label","table","fill","position","barstate","runtime","str","int","float","alertcondition","na","nz","ta","math","input","request","syminfo","barmerge","array","map","matrix"]);function K(i,a,P){let b=V(i.id),I=i.init.arguments,C=i.kind==="var",v=Me(i.init.callee),O=v==="array.new"?i.init.typeArguments?.[0]?.name:v.slice(10);(!b||E.has(b)||oe.has(b)||he.has(b)||ve.has(b)||ye.has(b)||xe.has(b)||Se.has(b)||Oe.has(b)||Ee.has(b)||G.has(b)||i.typeAnnotation&&(i.typeAnnotation.name!=="array"||i.typeAnnotation.arguments?.length!==1||i.typeAnnotation.arguments[0].name!==O)||he.size>=4||I.length>2)&&o("Invalid numeric array declaration"),(!bt.includes(O)||v==="array.new"&&i.init.typeArguments?.length!==1)&&o("Unsupported array element type");let m=I.length?be(I[0]):0;(!Number.isSafeInteger(m)||m<0||m>512)&&o("Array initial size exceeds limit");let M=I.length===2?ge(I[1]):Q(O==="bool"?!1:O==="string"?"":NaN);(M.some(u=>!He(O,u))||m&&I.length<2&&["bool","string"].includes(O))&&o("Array initial value requires explicit supported type");let T=[],L=new Set([b]),F=P;for(;F+1<a.length;){let u=a[F+1],g=u.type==="IfStatement";if(u.type==="VariableDeclaration"&&u.kind==="let"&&!u.typeAnnotation&&L.has(V(u.init))){let w=V(u.id);(!w||L.has(w)||E.has(w)||oe.has(w)||he.has(w)||ve.has(w)||ye.has(w)||xe.has(w)||Se.has(w)||Oe.has(w)||Ee.has(w)||G.has(w)||L.size>=8)&&o("Invalid array alias"),L.add(w),F++;continue}let n=g?u.consequent?.body?.[0]?.expression:u.expression,s=Me(n?.callee),p=n?.arguments??[];if(!s?.startsWith("array.")||!L.has(V(p[0])))break;let f=null;if(g){let w=u.test,N=w?.left;(u.alternate||u.consequent.body.length!==1||w?.type!=="BinaryExpression"||![">",">=","<","<=","==","!="].includes(w.operator)||Me(N?.callee)!=="array.size"||N.arguments.length!==1||!L.has(V(N.arguments[0])))&&o("Unsupported array mutation condition");let X=ge(w.right);X.some(le=>!Number.isSafeInteger(le)||le<0||le>512)&&o("Array condition bound"),f=(le,ae)=>et[w.operator](le.length,X[ae])}let y=s.slice(6),A={push:2,unshift:2,pop:1,shift:1,clear:1,set:3,remove:2,insert:3,reverse:1};(!Object.hasOwn(A,y)||p.length!==A[y]||T.length>=16)&&o("Unsupported array mutation");let q=p.slice(1).map(w=>ge(w));q.some((w,N)=>w.some(X=>!He(["set","remove","insert"].includes(y)&&N===0?"int":O,X)))&&o("Invalid array argument type"),T.push({kind:y,inputs:q,condition:f}),F++}let r=[],d=[];for(let u=0;u<U;u++){(!C||u===0)&&(r=Array(m).fill(M[u]));for(let{kind:g,inputs:n,condition:s}of T){if(s&&!s(r,u))continue;let p=n[0]?.[u],f=n[1]?.[u];["set","remove","insert"].includes(g)&&(!Number.isSafeInteger(p)||p<0||p>r.length||g!=="insert"&&p===r.length)&&o("Array index out of bounds"),(g==="pop"||g==="shift")&&!r.length&&o("Empty array access"),g==="push"?r.push(p):g==="unshift"?r.unshift(p):g==="pop"?r.pop():g==="shift"?r.shift():g==="clear"?r.length=0:g==="set"?r[p]=f:g==="remove"?r.splice(p,1):g==="insert"?r.splice(p,0,f):g==="reverse"&&r.reverse(),r.length>512&&o("Array capacity exceeded")}Ge+=r.length,Ge>262144&&o("Array history budget exceeded"),d.push(r.slice())}for(let u of L)he.set(u,{type:O,snapshots:d});return F}function de(i,a,P){let b=V(i.id),I=i.init,C=Me(I.callee).split(".")[0],v=I.arguments,O=I.typeArguments?.map(n=>n.name)??[],m=C==="map"?O[0]:null,M=O.at(-1);(!b||E.has(b)||oe.has(b)||he.has(b)||ve.has(b)||ye.has(b)||xe.has(b)||Se.has(b)||Oe.has(b)||Ee.has(b)||G.has(b)||i.typeAnnotation||ve.size>=4||O.length!==(C==="map"?2:1)||!bt.includes(M)||C==="map"&&!["int","string"].includes(m))&&o("Unsupported collection declaration");let T=0,L=0,F=null;C==="map"?v.length&&o("Map constructor takes no arguments"):((v.length<2||v.length>3)&&o("Matrix constructor requires dimensions"),T=be(v[0]),L=be(v[1]),(![T,L].every(n=>Number.isSafeInteger(n)&&n>=1&&n<=32)||T*L>512)&&o("Matrix shape exceeds limit"),F=v.length===3?ge(v[2]):Q(NaN),F.some(n=>!He(M,n))&&o("Invalid matrix element type"));let r=P,d=[];for(;r+1<a.length;){let n=a[r+1].expression,s=Me(n?.callee),p=n?.arguments??[];if(!s?.startsWith(C+".")||V(p[0])!==b)break;let f=s.slice(C.length+1),y=C==="map"?{put:3,remove:2,clear:1}:{set:4,fill:2};(!Object.hasOwn(y,f)||p.length!==y[f]||d.length>=16)&&o("Unsupported collection mutation");let A=null,q;C==="map"&&f!=="clear"?(A=ge(p[1]),A.some(w=>!He(m,w)||typeof w=="number"&&!ue(w))&&o("Invalid map key"),q=p.slice(2).map(w=>ge(w))):q=p.slice(1).map(w=>ge(w)),q.some((w,N)=>w.some(X=>!He(C==="matrix"&&f==="set"&&N<2?"int":M,X)))&&o("Invalid collection argument type"),d.push({kind:f,key:A,inputs:q}),r++}let u,g=[];for(let n=0;n<U;n++){(i.kind!=="var"||n===0)&&(u=C==="map"?new Map:Array(T*L).fill(F[n]));for(let{kind:s,key:p,inputs:f}of d){let y=f[0]?.[n],A=f[1]?.[n],q=f[2]?.[n];C==="map"?(s==="put"?u.set(p[n],y):s==="remove"?u.delete(p[n]):u.clear(),u.size>512&&o("Map capacity exceeded")):s==="fill"?u.fill(y):((!Number.isSafeInteger(y)||!Number.isSafeInteger(A)||y<0||y>=T||A<0||A>=L)&&o("Matrix index out of bounds"),u[y*L+A]=q)}Ge+=C==="map"?u.size:u.length,Ge>262144&&o("Collection history budget exceeded"),g.push(C==="map"?new Map(u):u.slice())}return ve.set(b,{ns:C,rows:T,cols:L,snapshots:g,keyType:m,valueType:M}),r}function Ve(i){let a=i.id.map(V),P=i.init,b=Me(P?.callee),I=P?.arguments??[];if((a.length<2||a.length>8||new Set(a.filter(T=>T!=="_")).size!==a.filter(T=>T!=="_").length||a.some(T=>!T||T!=="_"&&(E.has(T)||oe.has(T)||he.has(T)||ve.has(T)||ye.has(T)||xe.has(T)||Se.has(T)||Oe.has(T)||Ee.has(T)||G.has(T))))&&o("Invalid tuple declaration"),P.type==="CallExpression"&&oe.has(b)){let T=Z(oe.get(b),I,{stateful:!0,depth:0,scope:E,funcs:oe},!0);T.length!==a.length&&o("Tuple arity mismatch"),a.forEach((L,F)=>{L!=="_"&&E.set(L,T[F])});return}(a.length!==3||P.type!=="CallExpression"||!["ta.bb","ta.macd"].includes(b)||I.length!==(b==="ta.bb"?3:4))&&o("Unsupported tuple function");let C=ge(I[0]),v=T=>{let L=ge(T),F=rn(L[0]);return L.some(r=>r!==F)&&o("Dynamic length unsupported"),F},O=v(I[1]),m=C.findIndex(ue);m>=0&&C.slice(m).some(T=>!ue(T))&&o("Tuple source contains internal NA");let M;if(b==="ta.bb"){let T=ge(I[2]),L=T[0];(!ue(L)||L<=0||L>100||T.some(d=>d!==L))&&o("Invalid Bollinger multiplier");let F=tt(C,O,"sma"),r=tt(C,O,"stdev");M=[F,F.map((d,u)=>d+L*r[u]),F.map((d,u)=>d-L*r[u])]}else{let T=v(I[2]),L=v(I[3]);T<=O&&o("MACD requires slow length above fast length");let F=tt(C,O,"ema"),r=tt(C,T,"ema"),d=F.map((g,n)=>g-r[n]),u=tt(d,L,"ema");M=[d,u,d.map((g,n)=>g-u[n])]}a.forEach((T,L)=>{T!=="_"&&E.set(T,M[L])})}function nt(i,a){let P=new Map;for(let r of i){let d=V(r.id),u=["var","varip"].includes(r.kind),g=r.init?.kind==="na"&&u&&r.typeAnnotation?.name==="float",n=g?NaN:be(r.init);r.kind==="varip"&&(!Number.isSafeInteger(l)||t.some(s=>s.openTime+l>h))&&o("varip requires elapsed historical bars; intrabar state unavailable"),(!d||P.has(d)||E.has(d)||oe.has(d)||he.has(d)||ve.has(d)||ye.has(d)||xe.has(d)||Se.has(d)||Oe.has(d)||Ee.has(d)||G.has(d)||!ue(n)&&!g||r.typeAnnotation&&!["float","int"].includes(r.typeAnnotation.name)||r.typeAnnotation?.name==="int"&&!Number.isSafeInteger(n))&&o("Invalid numeric accumulator"),P.set(d,{persistent:u,init:n,integer:r.typeAnnotation?.name==="int"})}let b=0,I=new Set,C=new Set;function v(r,d=0){if((!r||++b>128||d>24)&&o("Accumulator expression exceeds limit"),r.type==="Identifier"&&P.has(r.name))return(u,g)=>g.get(r.name);if(r.type==="Identifier"&&(I.has(r.name)||C.has(r.name)))return(u,g,n)=>n.get(r.name);if(r.type==="Identifier"&&E.has(r.name)){let u=E.get(r.name);return g=>u[g]}if(r.type==="Literal"&&(ue(r.value)||typeof r.value=="boolean"))return()=>r.value;if(r.type==="Literal"&&r.kind==="na")return()=>NaN;if(r.type==="MemberExpression"&&r.computed){let u=V(r.object),g=I.has(V(r.property)),n=g?null:be(r.property);if(!g&&(!Number.isInteger(n)||n<0||n>2e3)&&o("Invalid accumulator history"),P.has(u))return(!P.get(u).persistent||g||n<1)&&o("Only positive literal persistent-state history supported"),(p,f,y,A)=>p>=n?A.get(u)[p-n]:NaN;E.has(u)||o("Unknown history series");let s=E.get(u);return(p,f,y)=>{let A=g?y.get(V(r.property)):n;return(!Number.isSafeInteger(A)||A<0||A>2e3)&&o("Invalid history offset"),p>=A?s[p-A]:NaN}}if(r.type==="BinaryExpression"&&Object.hasOwn(et,r.operator)){let u=v(r.left,d+1),g=v(r.right,d+1);return(n,s,p,f)=>et[r.operator](u(n,s,p,f),g(n,s,p,f))}if(r.type==="ConditionalExpression"){let u=v(r.test,d+1),g=v(r.consequent,d+1),n=v(r.alternate,d+1);return(s,p,f,y)=>Ce(u(s,p,f,y))?g(s,p,f,y):n(s,p,f,y)}if(r.type==="UnaryExpression"&&["-","+","not"].includes(r.operator)){let u=v(r.argument,d+1);return(g,n,s,p)=>{let f=u(g,n,s,p);return r.operator==="not"?!Ce(f):r.operator==="-"?-Le(f):Le(f)}}if(r.type==="CallExpression"&&V(r.callee)==="na"&&r.arguments.length===1){let u=v(r.arguments[0],d+1);return(g,n,s,p)=>{let f=u(g,n,s,p);return typeof f=="number"&&!ue(f)}}if(r.type==="CallExpression"&&V(r.callee)==="nz"&&[1,2].includes(r.arguments.length)){let u=v(r.arguments[0],d+1),g=r.arguments.length===2?v(r.arguments[1],d+1):()=>0;return(n,s,p,f)=>{let y=u(n,s,p,f);return ue(y)?y:Le(g(n,s,p,f))}}o("Unsupported accumulator expression")}function O(r){let d=r?.expression,u=V(d?.left);(d?.type!=="AssignmentExpression"||![":=","+=","-=","*=","/=","%="].includes(d.operator)||!P.has(u))&&o("Accumulator assignment must target a declared state variable");let g=v(d.right);return(n,s,p,f)=>{let y=g(n,s,p,f),A=d.operator===":="?y:et[d.operator[0]](s.get(u),y);return(typeof A!="number"||P.get(u).integer&&!Number.isSafeInteger(A))&&o("Invalid accumulator value"),s.set(u,A),s}}function m(r,d){(r?.type!=="BlockStatement"||!r.body.length||r.body.length>16)&&o("Invalid accumulator block");let u=[],g=[];for(let n of r.body)if(n.type==="VariableDeclaration"){let s=V(n.id);(!s||P.has(s)||E.has(s)||I.has(s)||C.has(s)||G.has(s)||n.kind!=="let"||n.typeAnnotation)&&o("Unsupported local state binding");let p=v(n.init);C.add(s),u.push(s),g.push((f,y,A,q)=>(A.set(s,p(f,y,A,q)),y))}else g.push(M(n,d+1));return u.forEach(n=>C.delete(n)),(n,s,p,f,y)=>{for(let A of g)s=A(n,s,p,f,y);return u.forEach(A=>p.delete(A)),s}}function M(r,d=0){if((!r||d>4||++b>128)&&o("Accumulator control complexity exceeded"),r.type==="ExpressionStatement")return O(r);if(r.type==="IfStatement"){let u=v(r.test),g=m(r.consequent,d),n=r.alternate?m(r.alternate,d):(s,p)=>p;return(s,p,f,y,A)=>Ce(u(s,p,f,y))?g(s,p,f,y,A):n(s,p,f,y,A)}if(r.type==="ForInStatement"){let u=Array.isArray(r.left)?r.left.map(V):[V(r.left)],g=he.get(V(r.right));(!g||u.some(s=>!s||P.has(s)||E.has(s)||oe.has(s)||G.has(s)||I.has(s)||C.has(s))||new Set(u).size!==u.length)&&o("Unsupported array traversal"),u.forEach(s=>I.add(s));let n=m(r.body,d);return u.forEach(s=>I.delete(s)),(s,p,f,y,A)=>{let q=g.snapshots[s];for(let w=0;w<q.length;w++)--A.left<0&&o("Loop iteration budget exceeded"),u.length===2&&f.set(u[0],w),f.set(u.at(-1),q[w]),p=n(s,p,f,y,A);return u.forEach(w=>f.delete(w)),p}}if(r.type==="ForStatement"){let u=V(r.init.left),g=be(r.init.right),n=be(r.test.right),s=r.update?be(r.update):1;(!u||P.has(u)||E.has(u)||oe.has(u)||G.has(u)||I.has(u)||V(r.test.left)!==u||r.test.operator!=="<="||![g,n,s].every(Number.isSafeInteger)||g<0||n<0||Math.max(g,n)>499||s<1||s>500||Math.floor(Math.abs(n-g)/s)+1>128)&&o("Only bounded literal for loops supported"),I.add(u);let p=m(r.body,d);I.delete(u);let f=g<=n?1:-1;return(y,A,q,w,N)=>{for(let X=g;f>0?X<=n:X>=n;X+=f*s)--N.left<0&&o("Loop iteration budget exceeded"),q.set(u,X),A=p(y,A,q,w,N);return q.delete(u),A}}if(r.type==="WhileStatement"){let u=v(r.test),g=m(r.body,d);return(n,s,p,f,y)=>{for(;Ce(u(n,s,p,f));)--y.left<0&&o("Loop iteration budget exceeded"),s=g(n,s,p,f,y);return s}}o("Unsupported accumulator statement")}(!a.length||a.length>16)&&o("Accumulator requires assignments");let T=a.map(r=>M(r)),L=new Map([...P.keys()].map(r=>[r,[]])),F=new Map;for(let r=0;r<U;r++){for(let[g,n]of P)(r===0||!n.persistent)&&F.set(g,n.init);let d=new Map,u={left:128};for(let g of T)g(r,F,d,L,u);for(let[g,n]of L)n.push(F.get(g))}for(let[r,d]of L)E.set(r,d)}let ot={aqua:"#00BCD4",black:"#363A45",blue:"#2196F3",fuchsia:"#E040FB",gray:"#787B86",green:"#4CAF50",lime:"#00E676",maroon:"#880E4F",navy:"#311B92",olive:"#808000",orange:"#FF9800",purple:"#9C27B0",red:"#F23645",silver:"#B2B5BE",teal:"#089981",white:"#FFFFFF",yellow:"#FFEB3B"};function lt(i){if(i?.kind==="color"&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(i.value))return i.value;let a=Fe(i)?.split(".");if(a?.[0]==="color"&&Object.hasOwn(ot,a[1]))return ot[a[1]];if(i.type==="CallExpression"&&Me(i.callee)==="color.new"&&i.arguments.length===2){let P=lt(i.arguments[0]),b=be(i.arguments[1]);return(P.length!==7||!ue(b)||b<0||b>100)&&o("Invalid plot transparency"),P+Math.round(255*(1-b/100)).toString(16).padStart(2,"0")}o("Unsupported static plot color")}function Ze(i){if(i.type==="ConditionalExpression"){let a=ge(i.test,{stateful:!1}),P=Ze(i.consequent),b=Ze(i.alternate);return a.map((I,C)=>Ce(I)?P[C]:b[C])}return i.kind==="na"?Q(null):Q(lt(i))}let We=[],Ae=[],Ee=new Map,Oe=new Set,ft=new Map(W.map(i=>[i.id,i])),rt=new Map,st=new Set;function Ot(i){if(rt.has(i))return rt.get(i);(st.has(i)||st.size>=8)&&o("Cyclic Pine library dependency");let a=ft.get(i);a||o("Pine library source missing: "+i),st.add(i);let{code:P,imports:b,exports:I}=nn(a),C=it(P);gt(P,C),(!C.body.length||C.body.length>17||C.body.slice(1).some(M=>M.type!=="FunctionDeclaration"||M.isMethod))&&o("Only pure function libraries supported");let v=new Map,O=new Set;for(let M of b){(G.has(M.alias)||E.has(M.alias)||O.has(M.alias))&&o("Reserved Pine library alias"),O.add(M.alias);for(let[T,L]of Ot(M.id))v.set(M.alias+"."+T,L)}for(let M of C.body.slice(1)){let T=V(M.id),L=M.params.map(V),F=M.params.map(r=>r.typeAnnotation?.name??null);(!T||v.has(T)||O.has(T)||G.has(T)||E.has(T)||new Set(L).size!==L.length||L.some(r=>!r||G.has(r)||O.has(r))||F.some(r=>r!==null&&!bt.includes(r)))&&o("Invalid library function"),v.set(T,{params:L,paramTypes:F,body:M.body,scope:new Map,funcs:new Map(v)})}let m=new Map;for(let M of I)v.has(M)||o("Missing library export"),m.set(M,v.get(M));return st.delete(i),rt.set(i,m),m}for(let i of Y){(G.has(i.alias)||E.has(i.alias))&&o("Reserved Pine library alias"),G.add(i.alias);for(let[a,P]of Ot(i.id))oe.set(i.alias+"."+a,P)}function Pt(i,a){let P=new Map;for(let b of i){let I=V(b.left);(b.type!=="AssignmentExpression"||b.operator!=="="||!a.includes(I)||P.has(I))&&o("Unsupported drawing option"),P.set(I,b.right)}return P}function Bt(i,a,P,b,I=null){let C=Me(i.callee).split(".")[0],v=i.arguments;if(a&&(Oe.has(a)||E.has(a)||oe.has(a)||he.has(a)||ve.has(a)||ye.has(a)||xe.has(a)||Se.has(a)||Ee.has(a)||G.has(a))&&o("Duplicate drawing ID"),a&&Oe.add(a),C==="table"){I&&o("Conditional table constructor unsupported"),(!a||!P||v.length!==3)&&o("Table requires named persistent constructor");let w=Fe(v[0])?.split(".")[1],N=be(v[1]),X=be(v[2]);(Fe(v[0])?.split(".")[0]!=="position"||!["top_left","top_center","top_right","middle_left","middle_center","middle_right","bottom_left","bottom_center","bottom_right"].includes(w)||![N,X].every(Ne=>Number.isSafeInteger(Ne)&&Ne>=1&&Ne<=8))&&o("Unsupported table shape or position");let le=ce.body[b+1];(le?.type!=="IfStatement"||Fe(le.test)!=="barstate.islast"||le.alternate)&&o("Table cells require final-bar block");let ae=[],Ie=[];for(let Ne of le.consequent.body){let Pe=Ne.expression,Be=Pe?.arguments??[],Je=Me(Pe?.callee);V(Be[0])!==a&&o("Unknown table handle");let mt=qe=>qe.map((Ke,Xe)=>{let je=be(Ke);return(!Number.isSafeInteger(je)||je<0||je>=(Xe%2===0?N:X))&&o("Table index out of bounds"),je});if(Je==="table.cell"&&Be.length>=4){let[qe,Ke]=mt(Be.slice(1,3)),Xe=ge(Be[3]).at(-1),je=Pt(Be.slice(4),["text_color","bgcolor"]);(typeof Xe!="string"||Xe.length>120)&&o("Invalid table text");let ct={col:qe,row:Ke,text:Xe,color:je.has("text_color")?lt(je.get("text_color")):"#FFFFFF",background:je.has("bgcolor")?lt(je.get("bgcolor")):"#363A45"},Lt=ae.findIndex(Ft=>Ft.col===qe&&Ft.row===Ke);Lt>=0?ae[Lt]=ct:ae.push(ct)}else if(Je==="table.merge_cells"&&Be.length===5){let[qe,Ke,Xe,je]=mt(Be.slice(1));(Xe<qe||je<Ke||Ie.some(ct=>!(Xe<ct.col||qe>ct.endCol||je<ct.row||Ke>ct.endRow)))&&o("Invalid table merge"),Ie.push({col:qe,row:Ke,endCol:Xe,endRow:je})}else o("Unsupported table operation")}return We.filter(Ne=>Ne.kind==="table").length>=4&&o("Table count limit"),We.push({kind:C,position:w,cols:N,rows:X,cells:ae,merges:Ie}),b+1}let O=C==="label"?3:4;v.length<O&&o("Drawing requires explicit coordinates");let m=v.slice(0,C==="label"?2:4).map(w=>ge(w)),M=Pt(v.slice(O),C==="line"?["color","width","style","extend","xloc"]:C==="box"?["border_color","border_width","bgcolor","xloc"]:["color","textcolor","xloc"]),T=w=>{let N=M.has(w)?be(M.get(w)):1;return(!Number.isInteger(N)||N<1||N>4)&&o("Invalid drawing width"),N},L=(w,N)=>M.has(w)?Ze(M.get(w)):Q(N),F=M.has("extend")?Fe(M.get("extend")):"extend.none",r=M.has("xloc")?Fe(M.get("xloc")):"xloc.bar_index";(!["extend.none","extend.left","extend.right","extend.both"].includes(F)||!["xloc.bar_index","xloc.bar_time"].includes(r))&&o("Unsupported drawing coordinates");let d=M.has("style")?Fe(M.get("style")):"line.style_solid";["line.style_solid","line.style_dashed","line.style_dotted"].includes(d)||o("Unsupported line style");let u=C==="label"?ge(v[2]):null;C==="label"&&u.some(w=>typeof w!="string"||w.length>120)&&o("Invalid label text");let g=[];for(;a&&b+1<ce.body.length;){let w=ce.body[b+1],N=w.type==="IfStatement",X=N?w.consequent?.body?.[0]?.expression:w.expression,le=Me(X?.callee),ae=X?.arguments??[],Ie=le?.startsWith(a+"."),Ne=le?.startsWith(C+".")&&V(ae[0])===a;if(!Ie&&!Ne)break;N&&(w.alternate||w.consequent.body.length!==1)&&o("Unsupported conditional drawing operation");let Pe=N?ge(w.test,{stateful:!1}).map(Ce):null,Be=le.split(".")[1],Je=Ie?ae:ae.slice(1),mt=C==="line"?{set_x1:[0],set_y1:[1],set_x2:[2],set_y2:[3],set_xy1:[0,1],set_xy2:[2,3]}:C==="box"?{set_left:[0],set_top:[1],set_right:[2],set_bottom:[3]}:{set_x:[0],set_y:[1],set_xy:[0,1]};if(Object.hasOwn(mt,Be)&&Je.length===mt[Be].length)g.push({active:Pe,fields:mt[Be],series:Je.map(qe=>ge(qe))});else if(Be==="set_color"&&C!=="box"&&Je.length===1)g.push({active:Pe,color:Ze(Je[0])});else if(Be==="set_text"&&C==="label"&&Je.length===1){let qe=ge(Je[0]);qe.some(Ke=>typeof Ke!="string"||Ke.length>120)&&o("Invalid label text"),g.push({active:Pe,text:qe})}else Be==="delete"&&!Je.length?g.push({active:Pe,delete:!0}):o("Unsupported drawing operation");g.length>16&&o("Drawing operation limit"),b++}let n=j[C],s=[],p=L(C==="box"?"border_color":"color","#2196F3"),f=L("bgcolor","#2196F333"),y=L("textcolor","#FFFFFF"),A;for(let w=0;w<U;w++)if(!(I&&!I[w])){(!P||w===0)&&(A={kind:C,createdBar:w,anchor:t[0].openTime,coords:m.map(N=>N[w]),xloc:r.slice(5),color:p[w],width:T(C==="box"?"border_width":"width"),...C==="box"?{background:f[w]}:C==="label"?{text:u[w],textColor:y[w]}:{extend:F.slice(7),dash:d==="line.style_dotted"?[1,3]:d==="line.style_dashed"?[4,4]:[]}});for(let N of g)if(!(N.active&&!N.active[w])){if(N.delete){A.deleted=!0;continue}A.deleted&&o("Drawing update after deletion"),N.fields&&N.fields.forEach((X,le)=>A.coords[X]=N.series[le][w]),N.color&&(A.color=N.color[w]),N.text!==void 0&&(A.text=N.text[w])}(!P||w===U-1)&&!A.deleted&&A.coords.every(ue)&&(A.coords.some((N,X)=>X%2===0&&(!Number.isSafeInteger(N)||(r==="xloc.bar_time"?N<0||N>864e13:N<-1e4||N>w+500)))&&o("Drawing coordinate out of bounds"),s.push({...A,coords:A.coords.slice()}),s.length>n&&s.shift())}We.push(...s);let q=We.filter(w=>w.kind===C).sort((w,N)=>w.createdBar-N.createdBar);for(let w of q.slice(0,Math.max(0,q.length-n)))We.splice(We.indexOf(w),1);return b}for(let i=1;i<ce.body.length;i++){let a=ce.body[i],P=a.type==="VariableDeclaration"?V(a.id):null,b=a.type==="VariableDeclaration"?a.init:a.expression,I=Me(b?.callee);if(a.type==="IfStatement"&&!a.alternate&&a.consequent.body.length===1&&Me(a.consequent.body[0].expression?.callee)==="runtime.error"){let r=a.consequent.body[0].expression.arguments;(r.length!==1||typeof be(r[0])!="string"||r[0].value.length>120)&&o("Unsupported runtime error"),ge(a.test,{stateful:!1}).some(Ce)&&o(r[0].value);continue}if(a.type==="IfStatement"&&!a.alternate&&a.consequent.body.every(r=>["line.new","box.new","label.new"].includes(Me(r.expression?.callee)))){R&&o("Drawing unavailable in alert replay");let r=ge(a.test,{stateful:!1}).map(Ce);for(let d of a.consequent.body)Bt(d.expression,null,!1,i,r);continue}if(["line.new","box.new","label.new","table.new"].includes(I)){(R||a.type==="VariableDeclaration"&&(!P||a.typeAnnotation||!["var","let"].includes(a.kind)))&&o("Unsupported drawing declaration"),i=Bt(b,P,a.kind==="var",i);continue}if(I==="fill"&&a.type==="ExpressionStatement"){(R||b.arguments.length!==3||Ae.length>=12)&&o("Unsupported fill");let r=Ee.get(V(b.arguments[0])),d=Ee.get(V(b.arguments[1]));(r===void 0||d===void 0||r===d||k[r].plotKind!==k[d].plotKind)&&o("Fill requires matching plot handles"),Ae.push({a:r,b:d,color:lt(b.arguments[2])});continue}let C=null;if(a.type==="VariableDeclaration"&&["plot","hline"].includes(I)&&((!P||a.kind!=="let"||a.typeAnnotation||E.has(P)||oe.has(P)||he.has(P)||ve.has(P)||ye.has(P)||xe.has(P)||Se.has(P)||Oe.has(P)||Ee.has(P)||G.has(P))&&o("Invalid plot handle"),C=P,a={type:"ExpressionStatement",expression:b}),a.type==="VariableDeclaration"&&I==="array.from"){let r=P,d=b.arguments;(!r||a.kind!=="let"||a.typeAnnotation||!d.length||d.length>512||E.has(r)||oe.has(r)||he.has(r)||ve.has(r)||ye.has(r)||xe.has(r)||Se.has(r)||Oe.has(r)||Ee.has(r)||G.has(r))&&o("Invalid array.from declaration");let u=d.map(n=>ge(n)),g=bt.find(n=>u.every(s=>s.every(p=>He(n,p))));g||o("Array values must share a supported scalar type"),Ge+=U*d.length,Ge>262144&&o("Collection history budget exceeded"),he.set(r,{type:g,snapshots:Array.from({length:U},(n,s)=>u.map(p=>p[s]))});continue}if(a.type==="VariableDeclaration"&&I==="request.security_lower_tf"){(a.kind!=="let"||b.arguments.length!==3)&&o("Lower timeframe arrays require ordinary declaration");let r=Array.isArray(a.id),d=r?a.id.map(V):[P],u=b.arguments[2],g=r&&u?.type==="ArrayExpression"?u.elements:[u];(d.length!==g.length||d.length>8||new Set(d).size!==d.length||a.typeAnnotation&&(a.typeAnnotation.name!=="array"||a.typeAnnotation.arguments?.[0]?.name!=="float"))&&o("Invalid lower timeframe array declaration");for(let n=0;n<d.length;n++){let s=d[n];(!s||E.has(s)||oe.has(s)||he.has(s)||ve.has(s)||ye.has(s)||xe.has(s)||Se.has(s)||Oe.has(s)||Ee.has(s)||G.has(s))&&o("Duplicate lower timeframe array"),he.set(s,{type:"float",snapshots:Ue(b.arguments,g[n])})}continue}if(a.type==="VariableDeclaration"&&["input.symbol","input.timeframe"].includes(Me(a.init?.callee))){let r=V(a.id),d=a.init.arguments,u=Me(a.init.callee).slice(6);(a.kind!=="let"||a.typeAnnotation||!r||E.has(r)||oe.has(r)||he.has(r)||ve.has(r)||ye.has(r)||xe.has(r)||Se.has(r)||Oe.has(r)||Ee.has(r)||G.has(r)||d.length<1||d.length>2)&&o("Unsupported context input declaration");let g=be(d[0]);if((typeof g!="string"||!g||g.length>120)&&o("Context input requires nonempty string default"),d.length===2){let n=d[1];typeof be(n.type==="AssignmentExpression"&&n.operator==="="&&V(n.left)==="title"?n.right:n)!="string"&&o("Invalid context input title")}Se.set(r,{kind:u,value:g});continue}if(a.type==="TypeDefinition"){let r=a.name;(!r||E.has(r)||oe.has(r)||he.has(r)||ve.has(r)||ye.has(r)||xe.has(r)||Se.has(r)||Oe.has(r)||Ee.has(r)||G.has(r)||ye.size>=8)&&o("Invalid numeric object type");let d=new Map;for(let u of a.fields){let g=V(u.id),n=u.typeAnnotation?.name,s=u.init===null?["bool","string"].includes(n)?void 0:NaN:u.init.kind==="na"?NaN:be(u.init);(!g||d.has(g)||!bt.includes(n)||s!==void 0&&!He(n,s))&&o("Unsupported object field"),d.set(g,{kind:n,defaultValue:s})}ye.set(r,d);continue}if(a.type==="FunctionDeclaration"&&a.isMethod){let r=V(a.id),d=a.params[0],u=d?.typeAnnotation?.name,g=V(d),n=u+"."+r;(!r||!ye.has(u)||!g||a.params.length!==1||at.has(n)||at.size>=16||a.body?.body?.length!==1)&&o("Unsupported numeric object method"),at.set(n,{receiver:g,body:a.body.body[0].expression,scope:new Map(E),funcs:new Map(oe)});continue}if(a.type==="VariableDeclaration"&&a.init?.type==="CallExpression"&&a.init.callee?.type==="MemberExpression"&&ye.has(V(a.init.callee.object))){let q=function(N,X=0){(!N||X>24||++A>128)&&o("Object mutation complexity");let le=ae=>q(ae,X+1);if(N.type==="MemberExpression"&&!N.computed&&f.has(V(N.object))&&u.has(V(N.property))){let ae=V(N.property);return(Ie,Ne)=>Ne.get(ae)}if(N.type==="Identifier"&&E.has(N.name)){let ae=E.get(N.name);return Ie=>ae[Ie]}if(N.type==="Literal"){let ae=N.kind==="na"?NaN:N.value;return()=>ae}if(N.type==="BinaryExpression"&&Object.hasOwn(et,N.operator)){let ae=le(N.left),Ie=le(N.right);return(Ne,Pe)=>et[N.operator](ae(Ne,Pe),Ie(Ne,Pe))}if(N.type==="ConditionalExpression"){let ae=le(N.test),Ie=le(N.consequent),Ne=le(N.alternate);return(Pe,Be)=>Ce(ae(Pe,Be))?Ie(Pe,Be):Ne(Pe,Be)}if(N.type==="UnaryExpression"&&["+","-","not"].includes(N.operator)){let ae=le(N.argument);return(Ie,Ne)=>N.operator==="not"?!Ce(ae(Ie,Ne)):N.operator==="-"?-Le(ae(Ie,Ne)):Le(ae(Ie,Ne))}if(N.type==="CallExpression"&&V(N.callee)==="na"&&N.arguments.length===1){let ae=le(N.arguments[0]);return(Ie,Ne)=>typeof ae(Ie,Ne)=="number"&&!ue(ae(Ie,Ne))}if(N.type==="CallExpression"&&V(N.callee)==="nz"&&[1,2].includes(N.arguments.length)){let ae=le(N.arguments[0]),Ie=N.arguments.length===2?le(N.arguments[1]):()=>0;return(Ne,Pe)=>ue(ae(Ne,Pe))?ae(Ne,Pe):Le(Ie(Ne,Pe))}o("Unsupported object field mutation expression")},r=V(a.init.callee.object),d=V(a.id),u=ye.get(r),g=a.init.arguments;(!["var","let"].includes(a.kind)||a.typeAnnotation&&a.typeAnnotation.name!==r||V(a.init.callee.property)!=="new"||!d||E.has(d)||oe.has(d)||he.has(d)||ve.has(d)||ye.has(d)||xe.has(d)||Se.has(d)||Oe.has(d)||Ee.has(d)||G.has(d)||xe.size>=16||g.length>u.size)&&o("Unsupported object instance");let n=0,s=new Map,p=new Map,f=new Set([d]),y=[];for(let[N,X]of u){let le=n<g.length?ge(g[n]):Q(X.defaultValue);le.some(ae=>!He(X.kind,ae))&&o("Object field type mismatch"),s.set(N,le),p.set(N,[]),n++}let A=0;for(;i+1<ce.body.length;){let N=ce.body[i+1],X=N.expression;if(N.type==="VariableDeclaration"&&N.kind==="let"&&f.has(V(N.init))){let ae=V(N.id);(!ae||f.has(ae)||E.has(ae)||oe.has(ae)||he.has(ae)||ve.has(ae)||ye.has(ae)||xe.has(ae)||Se.has(ae)||Oe.has(ae)||Ee.has(ae)||G.has(ae)||f.size>=8||N.typeAnnotation&&N.typeAnnotation.name!==r)&&o("Invalid object alias"),f.add(ae),i++;continue}if(X?.type!=="AssignmentExpression"||X.operator!==":="||X.left?.computed||!f.has(V(X.left?.object)))break;let le=V(X.left.property);(!u.has(le)||y.length>=16)&&o("Unknown field or object mutation limit"),y.push({key:le,read:q(X.right)}),i++}let w=new Map;for(let N=0;N<U;N++){(N===0||a.kind==="let")&&(w=new Map([...s].map(([X,le])=>[X,le[N]])));for(let X of y){let le=X.read(N,w);He(u.get(X.key).kind,le)||o("Object mutation type mismatch"),w.set(X.key,le)}for(let[X,le]of w)p.get(X).push(le)}for(let N of f)xe.set(N,{type:r,fields:p});continue}if(a.type==="VariableDeclaration"&&["var","let"].includes(a.kind)&&["map.new","matrix.new"].includes(Me(a.init?.callee))){i=de(a,ce.body,i);continue}if(a.type==="VariableDeclaration"&&["var","let"].includes(a.kind)&&["array.new_float","array.new_int","array.new_bool","array.new_string","array.new"].includes(Me(a.init?.callee))){i=K(a,ce.body,i);continue}if(a.type==="VariableDeclaration"&&(["var","varip"].includes(a.kind)||a.kind==="let"&&["ForStatement","ForInStatement","WhileStatement","IfStatement"].includes(ce.body[i+1]?.type))){let n=function(s){return s?s.type==="ExpressionStatement"?s.expression?.type==="AssignmentExpression"&&g.has(V(s.expression.left)):s.type==="IfStatement"?n(s.consequent)||n(s.alternate):["ForStatement","ForInStatement","WhileStatement"].includes(s.type)?n(s.body):s.type==="BlockStatement"&&s.body.some(n):!1},r=[a],d=[],u=s=>s?.type==="VariableDeclaration"&&["var","varip"].includes(s.kind)&&s.init?.type==="Literal"&&["number","na"].includes(s.init.kind);for(;u(ce.body[i+1])&&r.length<8;)r.push(ce.body[++i]);let g=new Set(r.map(s=>V(s.id)));for(;n(ce.body[i+1])&&d.length<16;)d.push(ce.body[++i]);nt(r,d);continue}if(a.type==="FunctionDeclaration"){let r=V(a.id),d=a.params.map(V);(!r||E.has(r)||oe.has(r)||he.has(r)||ve.has(r)||ye.has(r)||xe.has(r)||Se.has(r)||Oe.has(r)||Ee.has(r)||G.has(r)||oe.size>=16||d.length>8||new Set(d).size!==d.length||d.some(u=>!u||G.has(u)||oe.has(u)))&&o("Unsupported function declaration"),oe.set(r,{params:d,paramTypes:a.params.map(u=>u.typeAnnotation?.name??null),body:a.body,scope:new Map(E),funcs:new Map(oe)});continue}if(a.type==="VariableDeclaration"&&a.kind==="let"&&(!a.typeAnnotation||bt.includes(a.typeAnnotation.name))){if(Array.isArray(a.id)){a.typeAnnotation&&o("Typed tuple unsupported"),Ve(a);continue}let r=V(a.id);(!r||E.has(r)||oe.has(r)||he.has(r)||ve.has(r)||ye.has(r)||xe.has(r)||Se.has(r)||Oe.has(r)||Ee.has(r)||G.has(r))&&o("Unsupported or duplicate declaration");let d=ge(a.init);if(a.typeAnnotation&&d.some(u=>!He(a.typeAnnotation.name,u))&&o("Declaration type mismatch"),E.set(r,d),d.every(u=>typeof u=="number")){let u=Me(a.init?.callee);["input.int","input.float"].includes(u)?De.set(r,{type:"Literal",kind:"number",value:d[0]}):u==="input.source"?De.set(r,a.init.arguments[0]):De.set(r,a.init)}continue}let v=a.expression;if(R&&a.type==="ExpressionStatement"&&v?.type==="CallExpression"&&V(v.callee)==="alertcondition"){(v.arguments.length!==3||!Number.isSafeInteger(l)||t.some(p=>p.openTime+l>h))&&o("Historical alerts require three arguments and elapsed bars");let[r,d,u]=v.arguments,g=be(d),n=be(u);(typeof g!="string"||g.length>120||typeof n!="string"||n.length>2048)&&o("Invalid historical alert text");let s=ge(r);pe.push({id:"alert-"+i,title:g,message:n});for(let p=0;p<U;p++)Ce(s[p])&&(te.length>=1e4&&o("Too many historical alerts"),te.push({type:"alertcondition",id:"alert-"+i,title:g,message:n,barIndex:p,barOpen:t[p].openTime,barEndExclusive:t[p].openTime+l}));continue}let O=V(v?.callee);(a.type!=="ExpressionStatement"||v?.type!=="CallExpression"||!["plot","hline"].includes(O)||v.arguments.length<1||v.arguments.length>5)&&o("Only numeric plots and bounded horizontal lines are supported");let m="Plot "+(k.length+1),M=null,T={},L=new Set;for(let[r,d]of v.arguments.slice(1).entries()){let u=d.type==="AssignmentExpression"&&d.operator==="=",g=u?V(d.left):r===0?"title":null,n=u?d.right:d;if((!g||L.has(g))&&o("Invalid plot option"),L.add(g),g==="title")m=be(n),(typeof m!="string"||m.length>120)&&o("Unsupported plot title");else if(g==="color"){let s=Ze(n);n.type!=="ConditionalExpression"&&s[0]!==null?T.color=s[0]:M=s}else if(g==="linewidth"){let s=be(n);(!Number.isSafeInteger(s)||s<1||s>4)&&o("Unsupported plot width"),T.size=s}else if(g==="style"&&O==="plot"){let s=Fe(n);s==="plot.style_line"?T.style="solid":["plot.style_histogram","plot.style_columns","plot.style_circles"].includes(s)?T.figure=s==="plot.style_circles"?"circle":"bar":o("Unsupported plot style")}else g==="linestyle"&&O==="hline"&&["hline.style_solid","hline.style_dashed","hline.style_dotted"].includes(Fe(n))?(T.style=Fe(n)==="hline.style_solid"?"solid":"dashed",T.style==="dashed"&&(T.dashedValue=Fe(n)==="hline.style_dotted"?[1,3]:[4,4])):o("Unsupported plot option")}k.length>=12&&o("Too many plots");let F=ge(v.arguments[0]);F.some(r=>typeof r!="number")&&o("Numeric plots only"),O==="hline"&&(!ue(F[0])||F.some(r=>r!==F[0]))&&o("Horizontal line must be constant"),C!==null&&Ee.set(C,k.length),k.push({title:m,...C!==null?{plotKind:O}:{},...Object.keys(T).length?{visual:T}:{},points:F.map((r,d)=>({timestamp:t[d].openTime,value:ue(r)?r:null,...M?{color:M[d]}:{}}))})}return!k.length&&!We.length&&!R&&o("No supported plots"),{version:Number(fe[1]),plots:k,...J!==null?{precision:J}:{},...We.length?{drawings:We}:{},...Ae.length?{fills:Ae}:{},compatibility:"mit_numeric_indicator_subset",externalParity:"unverified",...R?{alertReplay:{mode:"historical_all",delivery:"none",externalParity:"unverified",conditions:pe,events:te}}:{}}}var ne=e=>{throw Error(e)},_t=(e,t,l=!1)=>{let h=Number(e);return(!Number.isFinite(h)||h>t||(l?h<0:h<=0))&&ne("Invalid strategy configuration"),h};var fr=e=>e?.type==="Literal"?e.value:ne("Literal required");function sn(e,t,{interval:l,now:h=Date.now(),tickSize:R,advanced:_=!1,libraries:x=[],contexts:W=[],symbol:z,workspaceHistory:we=!1}={}){(typeof e!="string"||e.length>16384||!Number.isSafeInteger(l)||l<=0||t.some((k,Z)=>k.openTime+l>h||k.low<=0||Z&&k.openTime!==t[Z-1].openTime+l))&&ne("Strategies require continuous positive elapsed candles");let{code:se,imports:_e}=wt(kt(e).trimStart());!_&&_e.length&&ne("Library imports require advanced strategy mode");let Y=se.split(`
`),fe=/^\/\/@version=(5|6)[ \t]*$/.exec(Y.shift());for((!fe||Y.some(k=>/^\s*\/\/\s*@version\b/.test(k)))&&ne("Pine v5/v6 required");Y.length&&/^\s*(?:\/\/.*)?$/.test(Y[0]);)Y.shift();let ce=Y.shift(),$=/^strategy\(\s*"[^"\\\n]*"\s*((?:,\s*[^(),]+)*)\s*\)$/.exec(ce??"");$||ne("Unsupported strategy declaration");let S={initialCapital:1e6,qty:1,commission:0,slippage:0,pyramiding:1},J=new Set;for(let k of $[1].split(",").slice(1)){let Z=/^\s*(initial_capital|default_qty_type|default_qty_value|commission_type|commission_value|slippage|pyramiding|overlay)\s*=\s*(.*?)\s*$/.exec(k);(!Z||J.has(Z[1]))&&ne("Unsupported or duplicate strategy configuration"),J.add(Z[1]);let[G,K,de]=Z;if(K==="overlay"){["true","false"].includes(de)||ne("Invalid overlay option");continue}if(K==="default_qty_type"||K==="commission_type"){de!==(K==="default_qty_type"?"strategy.fixed":"strategy.commission.percent")&&ne("Only fixed sizing and percent commission supported");continue}/^\d+(?:\.\d+)?$/.test(de)||ne("Numeric literal required"),K==="initial_capital"&&(S.initialCapital=_t(de,1e9)),K==="default_qty_value"&&(S.qty=_t(de,1e6)),K==="commission_value"&&(S.commission=_t(de,5,!0)),K==="pyramiding"&&((!_||!Number.isSafeInteger(Number(de))||Number(de)>10)&&ne("Pyramiding requires advanced mode and integer 0\u201310"),S.pyramiding=Math.max(1,Number(de))),K==="slippage"&&(S.slippage=_t(de,1e3,!0),(!Number.isInteger(S.slippage)||S.slippage&&!Number.isFinite(R))&&ne("Slippage requires explicit tickSize"))}let B="//@version="+fe[1]+`
indicator("Strategy conditions")`,j=[],ie=[],U=[],Q=[],E=!1;for(let k=0;k<Y.length;k++){let We=function(Ae){let Ee={};for(let Oe of Ae.split(",").slice(1)){let ft=/^\s*(qty|qty_percent|limit|stop)\s*=\s*(\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*)\s*$/.exec(Oe);(!ft||Object.hasOwn(Ee,ft[1]))&&ne("Invalid or duplicate order option");let rt=ft[1],st=ft[2];/^[A-Za-z_]/.test(st)?(_||ne("Dynamic order arguments require advanced mode"),Ee[rt]={series:st}):Ee[rt]=_t(st,rt==="qty_percent"?100:rt==="qty"?1e6:1e12)}return Ee},Z=Y[k];if(/^[ \t]*(?:\/\/.*)?$/.test(Z))continue;if(_&&/^plot\(/.test(Z)){Q.push(Z);continue}Q.length&&ne("Strategy plots must follow order blocks");let G=/^if (.+)$/.exec(Z);if(!G){(E||!/^[A-Za-z_][A-Za-z0-9_]*\s*=[^=]/.test(Z)||/\b(?:strategy|alert|var)\b/.test(Z)||!_&&/\brequest\b/.test(Z))&&ne("Only immutable signal definitions before order blocks supported"),j.push(Z);continue}E=!0,U.length>=(_?12:2)&&ne("Strategy order statement limit");let K=Y[++k]??"",de=/^(?: {4}|\t)strategy\.entry\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*strategy\.(long|short)((?:\s*,\s*(?:qty|limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(K),Ve=/^(?: {4}|\t)strategy\.close\(\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:qty|qty_percent)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(K),nt=/^(?: {4}|\t)strategy\.cancel\(\s*"([A-Za-z0-9_-]{1,64})"\s*\)$/.exec(K),ot=/^(?: {4}|\t)strategy\.cancel_all\(\s*\)$/.exec(K),lt=/^(?: {4}|\t)strategy\.close_all\(\s*\)$/.exec(K),Ze=/^(?: {4}|\t)strategy\.exit\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*from_entry\s*=\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(K);if(de){let Ae=We(de[3]);!_&&(Ae.limit||Ae.stop)&&ne("Unsupported entry order type"),U.push({type:"entry",id:de[1],direction:de[2]==="long"?1:-1,qty:Ae.qty??S.qty,limit:Ae.limit,stop:Ae.stop})}else if(Ve){let Ae=We(Ve[2]);(Ae.qty&&Ae.qty_percent||!_&&Object.keys(Ae).length)&&ne("Unsupported close quantity"),U.push({type:"close",id:Ve[1],qty:Ae.qty,qty_percent:Ae.qty_percent})}else if(_&&(nt||ot))U.push(nt?{type:"cancel",id:nt[1]}:{type:"cancel_all"});else if(lt&&_)U.push({type:"close_all"});else if(Ze&&_){let Ae=We(Ze[3]);!Ae.limit&&!Ae.stop&&ne("Bracket requires stop or limit"),U.push({type:"exit",id:Ze[1],from:Ze[2],limit:Ae.limit,stop:Ae.stop})}else ne("Unsupported order statement");ie.push("plot(("+G[1]+')?1:0,"Signal '+U.length+'")')}let D=_&&(U.length===1||S.pyramiding>1||U.filter(k=>k.type==="entry").length>1||U.some(k=>k.type==="close_all"||k.type==="entry"&&k.limit!==void 0&&k.stop!==void 0)),ee=D&&U.some(k=>k.type==="exit"||k.limit!==void 0||k.stop!==void 0),re=new Set(U.filter(k=>k.type==="entry").map(k=>k.id));D?(!re.size||U.some(k=>k.type==="close"&&!re.has(k.id)||k.type==="exit"&&!re.has(k.from)))&&ne("Orders require matching entry IDs"):(U.length<2||U[0].type!=="entry"||U.slice(1).some(k=>k.type==="entry"||!["cancel","cancel_all"].includes(k.type)&&(k.from??k.id)!==U[0].id)||U.filter(k=>k.type==="exit").length>1||!_&&U.length!==2)&&ne("Expected one entry followed by matching exits");let H=it(se),te=H.body;(te.length!==1+j.length+U.length+Q.length||te[0]?.expression?.callee?.name!=="strategy")&&ne("Strategy parse mismatch");for(let k=0;k<U.length;k++){let Z=te[1+j.length+k],G=Z?.consequent?.body?.[0]?.expression;(Z?.type!=="IfStatement"||Z.alternate||Z.consequent.body.length!==1||G?.callee?.object?.name!=="strategy"||G.callee.property?.name!==U[k].type||(["close_all","cancel_all"].includes(U[k].type)?G.arguments.length!==0:fr(G.arguments[0])!==U[k].id))&&ne("Strategy block parse mismatch")}let pe=[...new Set(U.flatMap(k=>["qty","qty_percent","limit","stop"].map(Z=>k[Z]?.series).filter(Boolean)))];pe.length+ie.length+Q.length>12&&ne("Strategy signal and dynamic series limit");let oe=_e.map(k=>"import "+k.id+" as "+k.alias),he=ut([B,...oe,...j,...ie,...pe.map(k=>"plot("+k+")"),...Q].join(`
`),t,{interval:l,now:h,libraries:x,contexts:W,symbol:z,workspaceHistory:we}),ve=it([B,...j,...ie].join(`
`));gt([B,...j,...ie].join(`
`),ve);let ye=k=>JSON.stringify(k,(Z,G)=>["loc","start","end","raw"].includes(Z)?void 0:G);for(let k=0;k<j.length;k++)ye(te[k+1])!==ye(ve.body[k+1])&&ne("Strategy variable parse mismatch");for(let k=0;k<U.length;k++)ye(te[1+j.length+k].test)!==ye(ve.body[1+j.length+k].expression.arguments[0].test)&&ne("Strategy condition parse mismatch");let xe=he.plots.slice(U.length+pe.length);xe.length!==Q.length&&ne("Strategy plot parse mismatch");let at=it([B,...Q].join(`
`));gt([B,...Q].join(`
`),at);for(let k=0;k<Q.length;k++)ye(te[1+j.length+U.length+k])!==ye(at.body[1+k])&&ne("Strategy plot parse mismatch");let Se=he.plots.map(k=>k.points.map(Z=>Z.value));function Ge(k,Z){let G={...k};for(let K of["qty","qty_percent","limit","stop"])if(k[K]?.series){let de=Se[U.length+pe.indexOf(k[K].series)][Z];de===null&&ne("Order argument unavailable on signal bar"),G[K]=_t(de,K==="qty_percent"?100:K==="qty"?1e6:1e12)}return G}let De=U[0],ze=S.slippage*(R??0),pt=S.commission/100;if(S.slippage&&t.some(k=>["open","high","low","close"].some(Z=>Math.abs(k[Z]/R-Math.round(k[Z]/R))>1e-6))&&ne("Tick grid mismatch"),ee)return{...hr({orders:U,signalValues:Se,resolveOrder:Ge,candles:t,cfg:S,slip:ze,fee:pt,version:Number(fe[1])}),plots:xe};if(D)return{...mr({orders:U,signalValues:Se,resolveOrder:Ge,candles:t,cfg:S,slip:ze,fee:pt,version:Number(fe[1])}),plots:xe};let Nt=[],$e=null,Re=null,Ue=null,Ye=0;function dt(k,Z,G){if(G.limit!==void 0&&G.stop!==void 0){(Z===1&&G.limit>=G.stop||Z===-1&&G.limit<=G.stop)&&ne("Invalid bracket geometry");let K=dt(k,Z,{limit:G.limit}),de=dt(k,Z,{stop:G.stop});return K?.atOpen?K:de?.atOpen?de:(K&&de&&ne("Ambiguous same-bar stop and limit"),K??de)}if(G.limit!==void 0){let K=G.limit;return(Z===1?k.open<=K:k.open>=K)?{price:k.open,atOpen:!0}:Z===1?k.low<=K?{price:K}:null:k.high>=K?{price:K}:null}if(G.stop!==void 0){let K=G.stop;return(Z===1?k.open>=K:k.open<=K)?{price:k.open+Z*ze,atOpen:!0}:Z===1?k.high>=K?{price:K+ze}:null:k.low<=K?{price:K-ze}:null}return{price:k.open+Z*ze,atOpen:!0}}function ge(k,Z,G){let K=Math.abs($e.size),de=G.qty!==void 0?Math.min(G.qty,K):G.qty_percent!==void 0?K*G.qty_percent/100:K;(Z<=0||de<=0)&&ne("Invalid simulated exit");let Ve=($e.entry_price+Z)*de*pt,nt=(Z-$e.entry_price)*de*De.direction-Ve;Nt.push({...$e,size:de*De.direction,exit_id:G.id,exit_time:k.openTime,exit_price:Z,commission:Ve,profit:nt}),Ye+=nt;let ot=K-de;ot<1e-10?($e=null,Ue=null):$e={...$e,size:ot*De.direction}}for(let k=0;k<t.length;k++){let Z=t[k];if(Re?.type==="entry"){let de=dt(Z,De.direction,Re);if(de){let Ve=de.price;(Ve<=0||Re.qty*Ve*(1+pt)>S.initialCapital+Ye)&&ne("Insufficient simulated capital"),$e={entry_id:De.id,entry_time:Z.openTime,entry_price:Ve,size:De.direction*Re.qty},Re=null}}else Re?.type==="close"&&(ge(Z,Z.open-De.direction*ze,Re),Re=null);if($e&&Ue){let de=dt(Z,-De.direction,Ue);de&&ge(Z,de.price,Ue)}let G=U.filter((de,Ve)=>Se[Ve][k]===1);if(G.length>1&&ne("Ambiguous simultaneous signals"),!G.length)continue;let K=Ge(G[0],k);K.type==="cancel_all"||K.type==="cancel"?(Re&&(K.type==="cancel_all"||Re.id===K.id)&&(Re=null),Ue&&(K.type==="cancel_all"||Ue.id===K.id)&&(Ue=null)):K.type==="entry"&&!$e?Re=K:K.type==="close"&&$e?(Ue&&ne("Market close with active bracket is unsupported"),Re=K):K.type==="exit"&&$e&&(Ue=K)}return{version:Number(fe[1]),plots:xe,compatibility:_?"mit_advanced_order_subset":"mit_fixed_market_strategy_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT numeric strategy subset",trades:Nt,openTrades:$e?[$e]:[],pending:[...Re?[Re]:[],...Ue?[Ue]:[]],netProfit:Ye,positionSize:$e?.size??0,configuration:S,limitations:_?["Next-bar activation; literal or signal-bar numeric order arguments, one position, partial market closes and full bracket exit","Ambiguous intrabar fills rejected; no pyramiding, reversal, liquidation or external parity","No real orders"]:["Next observed open fills, fixed size, one position, full close","No liquidation, intrabar path, reversal, limit or stop orders","No external parity or real orders"]}}}function mr({orders:e,signalValues:t,resolveOrder:l,candles:h,cfg:R,slip:_,fee:x,version:W}){let z=[],we=[],se=null,_e=0,Y=()=>Math.sign(z[0]?.size??0),fe=()=>z.reduce(($,S)=>$+Math.abs(S.size),0);function ce($,S,J,B){(B<=0||!Number.isFinite(B))&&ne("Invalid simulated exit price");for(let j=0;j<z.length&&S>1e-10;){let ie=z[j],U=Math.abs(ie.size),Q=Math.min(S,U),E=Math.sign(ie.size),D=(ie.entry_price+B)*Q*x,ee=(B-ie.entry_price)*Q*E-D;we.push({...ie,size:Q*E,exit_id:J,exit_time:$.openTime,exit_price:B,commission:D,profit:ee}),_e+=ee,S-=Q,U-Q<1e-10?z.splice(j,1):(ie.size=E*(U-Q),j++)}}for(let $=0;$<h.length;$++){let S=h[$];if(se){let B=se;if(se=null,B.type==="entry"){let j=S.open+B.direction*_;if(j<=0&&ne("Invalid simulated entry price"),Y()&&Y()!==B.direction&&ce(S,fe(),B.id,j),z.length<R.pyramiding){let ie=(fe()+B.qty)*j,U=z.reduce((Q,E)=>Q+(j-E.entry_price)*E.size-Math.abs(E.size)*E.entry_price*x,0);ie+B.qty*j*x>R.initialCapital+_e+U&&ne("Insufficient simulated capital"),z.push({entry_id:B.id,entry_time:S.openTime,entry_price:j,size:B.direction*B.qty})}}else if(z.length){let j=B.type==="close_all"?fe():z.filter(U=>U.entry_id===B.id).reduce((U,Q)=>U+Math.abs(Q.size),0),ie=Math.min(j,B.qty??j*(B.qty_percent??100)/100);ie>0&&ce(S,ie,B.id??"close_all",S.open-Y()*_)}}let J=e.map((B,j)=>t[j][$]===1?B:null).filter(Boolean);if(J.length>1&&ne("Ambiguous simultaneous signals"),J.length){let B=l(J[0],$);(B.type==="entry"&&(Y()!==B.direction||z.length<R.pyramiding)||B.type==="close_all"&&z.length||B.type==="close"&&z.some(j=>j.entry_id===B.id))&&(se=B)}}return{version:W,plots:[],compatibility:"mit_advanced_market_multi_entry_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT multi-entry market subset",trades:we,openTrades:z,pending:se?[se]:[],netProfit:_e,positionSize:z.reduce(($,S)=>$+S.size,0),configuration:R,limitations:["Next-open market fills; bounded pyramiding, FIFO closes, direction reversal","No simultaneous signals, conditional multi-entry orders, liquidation or external parity","No real orders"]}}}function hr({orders:e,signalValues:t,resolveOrder:l,candles:h,cfg:R,slip:_,fee:x,version:W}){let z=[],we=[],se=new Map,_e=new Map,Y=0,fe=null,ce=()=>Math.sign(z[0]?.size??0),$=()=>z.reduce((E,D)=>E+Math.abs(D.size),0),S=E=>z.filter(D=>D.entry_id===E).reduce((D,ee)=>D+Math.abs(ee.size),0);function J(E,D,ee){if(ee.limit!==void 0){let re=ee.limit;return(D>0?E.open<=re:E.open>=re)?{price:E.open,atOpen:!0}:(D>0?E.low<=re:E.high>=re)?{price:re,atOpen:!1}:null}if(ee.stop!==void 0){let re=ee.stop;return(D>0?E.open>=re:E.open<=re)?{price:E.open+D*_,atOpen:!0}:(D>0?E.high>=re:E.low<=re)?{price:re+D*_,atOpen:!1}:null}return{price:E.open+D*_,atOpen:!0}}function B(E,D){if(D.limit===void 0||D.stop===void 0)return J(E,D.direction,D);if(D.activated)return J(E,D.direction,{limit:D.limit});let ee=J(E,D.direction,{stop:D.stop});return ee?(D.activated=!0,ee.atOpen?J(E,D.direction,{limit:D.limit}):(D.direction>0?D.limit>=D.stop:D.limit<=D.stop)?{price:D.stop,atOpen:!1}:((D.direction>0?E.low<=D.limit:E.high>=D.limit)&&ne("Ambiguous intrabar stop-limit activation and fill"),null)):null}function j(E,D){let ee=-ce();if(D.limit===void 0||D.stop===void 0)return J(E,ee,D);(ee>0&&D.limit>=D.stop||ee<0&&D.limit<=D.stop)&&ne("Invalid bracket geometry");let re=J(E,ee,{limit:D.limit}),H=J(E,ee,{stop:D.stop});return re?.atOpen?re:H?.atOpen?H:(re&&H&&ne("Ambiguous same-bar stop and limit"),re??H)}function ie(){for(let[E,D]of _e)S(D.from)||_e.delete(E)}function U(E,D,ee,re,H=null){if((!Number.isFinite(re)||re<=0)&&ne("Invalid simulated exit price"),H!==null){let te=D;for(let pe of z){if(te<=1e-10)break;pe.entry_id!==H&&ne("Bracket conflicts with FIFO allocation"),te-=Math.abs(pe.size)}}for(let te=0;te<z.length&&D>1e-10;){let pe=z[te],oe=Math.min(D,Math.abs(pe.size)),he=Math.sign(pe.size),ve=(pe.entry_price+re)*oe*x,ye=(re-pe.entry_price)*oe*he-ve;we.push({...pe,size:oe*he,exit_id:ee,exit_time:E.openTime,exit_price:re,commission:ve,profit:ye}),Y+=ye,D-=oe,Math.abs(pe.size)-oe<1e-10?z.splice(te,1):(pe.size-=oe*he,te++)}ie()}function Q(E,D,ee){(!Number.isFinite(ee)||ee<=0)&&ne("Invalid simulated entry price"),ce()&&ce()!==D.direction&&U(E,$(),D.id,ee),z.length>=R.pyramiding&&ne("Concurrent pending orders exceed pyramiding limit");let re=($()+D.qty)*ee,H=z.reduce((te,pe)=>te+(ee-pe.entry_price)*pe.size-Math.abs(pe.size)*pe.entry_price*x,0);re+D.qty*ee*x>R.initialCapital+Y+H&&ne("Insufficient simulated capital"),z.push({entry_id:D.id,entry_time:E.openTime,entry_price:ee,size:D.qty*D.direction})}for(let E=0;E<h.length;E++){let D=h[E],ee=[];if(fe){let te=fe;fe=null;let pe=te.type==="close_all"?$():S(te.id),oe=Math.min(pe,te.qty??pe*(te.qty_percent??100)/100);oe>0&&ee.push({o:te,price:D.open-ce()*_,atOpen:!0,qty:oe})}for(let te of se.values()){let pe=B(D,te);pe&&ee.push({o:te,...pe})}for(let te of _e.values())if(S(te.from)){let pe=j(D,te);pe&&ee.push({o:te,...pe,qty:S(te.from)})}if(ee.length>1&&ne("Ambiguous concurrent conditional fills"),ee.length){let{o:te,price:pe,qty:oe}=ee[0];te.type==="entry"?(Q(D,te,pe),se.delete(te.id)):(U(D,oe,te.id??"close_all",pe,te.type==="exit"?te.from:null),te.type==="exit"&&_e.delete(te.id))}let re=e.filter((te,pe)=>t[pe][E]===1);if(re.length>1&&ne("Ambiguous simultaneous signals"),!re.length)continue;let H=l(re[0],E);H.type==="cancel_all"?(se.clear(),_e.clear(),fe=null):H.type==="cancel"?(se.delete(H.id),_e.delete(H.id),fe?.id===H.id&&(fe=null)):H.type==="entry"?(ce()!==H.direction||z.length<R.pyramiding)&&se.set(H.id,{...H,activated:!1}):H.type==="exit"&&S(H.from)?([..._e.values()].some(te=>te.id!==H.id&&te.from===H.from)&&ne("Overlapping exit reservations unsupported"),_e.set(H.id,H)):(H.type==="close"&&S(H.id)||H.type==="close_all"&&z.length)&&(_e.size&&ne("Market close with active bracket is unsupported"),fe=H)}return{version:W,plots:[],compatibility:"mit_advanced_conditional_multi_entry_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT conditional multi-entry subset",trades:we,openTrades:z,pending:[...se.values(),..._e.values(),...fe?[fe]:[]],netProfit:Y,positionSize:z.reduce((E,D)=>E+D.size,0),configuration:R,limitations:["Next-bar activation; bounded pending IDs, conditional entry and bracket exits","Conflicting intrabar fills, FIFO conflicts and overlapping reservations rejected","No real orders or external parity"]}}}var an={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440};function Ct(e,{allowSameSymbolContexts:t=!1,allowObservedUpdates:l=!1,allowWeekly:h=!1,workspaceHistory:R=!1,historicalLibraries:_=!1}={}){let x=h?{...an,"1W":10080}:an,W=R?16777216:_?2*1024*1024:524288,z=R?2e4:2e3;if(typeof e!="string"||e.length>W||new TextEncoder().encode(e).length>W)throw Error(R?"OHLCV workspace data exceeds 16 MiB":"OHLCV file exceeds 512 KiB");let we=JSON.parse(e);if(we?.updates!==void 0&&!l)throw Error("Recorded updates require observed replay mode");let{datasetId:se,source:_e,symbol:Y,timeframe:fe,rows:ce,tickSize:$,contexts:S,libraries:J=[]}=we??{};if(!It(J,{historical:_}))throw Error("Invalid Pine library source pack");for(let ee of[se,_e,Y])if(typeof ee!="string"||ee.length>120||!ee.trim()||/[\u0000-\u001f\u007f]/.test(ee))throw Error("Invalid dataset identity");let B=Y==="CBOE:VIX"&&_e==="CBOE daily historical index (UTC day-end availability approximation; volume unavailable)"&&["1D","1W","1M"].includes(fe),j=B?{...x,"1W":10080,"1M":44640}:x;if(typeof fe!="string"||!Object.hasOwn(j,fe)||!Array.isArray(ce)||!ce.length||ce.length>z)throw Error("Invalid timeframe or row count");if($!==void 0&&(!Number.isFinite($)||$<1e-8||$>1e6))throw Error("Invalid tickSize");let ie=j[fe]*6e4,U=B?At(ie):null;if(fe==="1W"&&ce.some(ee=>(ee.timestamp-3456e5)%ie!==0))throw Error("Weekly candles must open Monday UTC");let Q,E=ce.map(ee=>{let{timestamp:re,open:H,high:te,low:pe,close:oe,volume:he}=ee??{};if(!Number.isSafeInteger(re)||re<0||re+ie>864e13||(B?vt(re,U)!==re||Q!==void 0&&re<=Q||he!==null:Q!==void 0&&re!==Q+ie)||![H,te,pe,oe].every(Number.isFinite)||!B&&!Number.isFinite(he)||te<Math.max(H,oe,pe)||pe>Math.min(H,oe)||he<0)throw Error("Invalid or discontinuous OHLCV");return Q=re,{openTime:re,open:H,high:te,low:pe,close:oe,volume:B?NaN:he,...B?{endExclusive:St(re,U)}:{}}}),D=[];if(S!==void 0){if(!Array.isArray(S)||S.length>4)throw Error("Up to four explicit external contexts supported");let ee=new Set;for(let re of S){if(!re||Object.hasOwn(re,"contexts")||Object.hasOwn(re,"libraries"))throw Error("Nested external contexts unsupported");let H=Ct(JSON.stringify(re),{allowWeekly:h,workspaceHistory:R}),te=JSON.stringify([H.identity.symbol,H.identity.timeframe]);if(ee.has(te)||H.identity.symbol===Y&&(!(B&&H.reference&&H.identity.timeframe!==fe)&&!t&&H.interval>=ie||H.interval===ie))throw Error("Duplicate or non-lower same-symbol external context");ee.add(te),D.push({symbol:H.identity.symbol,reference:H.reference,interval:H.interval,candles:H.candles,identity:H.identity})}}return{identity:{datasetId:se,source:_e,symbol:Y,timeframe:fe,...$===void 0?{}:{tickSize:$},...D.length?{contexts:D.map(ee=>ee.identity)}:{}},candles:E,contexts:D,libraries:J,reference:B,interval:ie}}var yr=async e=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e))),t=>t.toString(16).padStart(2,"0")).join("");async function br({source:e,dataset:t,mode:l,workspaceHistory:h=!1},R=()=>{}){if(l!==void 0&&!["indicator","alert-replay","strategy","advanced-strategy"].includes(l))return{parse:"not run",execution:"unavailable",error:"Unsupported Pine execution mode."};let _;try{_=Ct(t,{workspaceHistory:h===!0})}catch(x){return{parse:"not run",execution:"not run",error:String(x.message).slice(0,500)}}try{if((_.reference||_.contexts.some(z=>z.reference))&&l!=="indicator"&&l!==void 0)throw Error("Financial history supports standard indicators only");let x={interval:_.interval,tickSize:_.identity.tickSize,alertReplay:l==="alert-replay",advanced:l==="advanced-strategy",contexts:_.contexts,symbol:_.identity.symbol,libraries:_.libraries,workspaceHistory:h===!0},W=["strategy","advanced-strategy"].includes(l)?sn(e,_.candles,x):ut(e,_.candles,x);return R(),{...W,parse:"passed",execution:"passed",data:{..._.identity,sha256:await yr(t),rows:_.candles.length,firstOpen:_.candles[0].openTime,lastOpen:_.candles.at(-1).openTime}}}catch(x){return{parse:"failed",execution:"not run",error:String(x.message).slice(0,500)}}}if(typeof DedicatedWorkerGlobalScope<"u"&&globalThis instanceof DedicatedWorkerGlobalScope){for(let e of["fetch","XMLHttpRequest","WebSocket","WebSocketStream","EventSource","WebTransport","RTCPeerConnection","webkitRTCPeerConnection","importScripts","Worker","SharedWorker","BroadcastChannel","indexedDB","caches"])Object.defineProperty(globalThis,e,{value:void 0,writable:!1,configurable:!1});globalThis.addEventListener("message",async({data:e,ports:[t]})=>{if(t){t.postMessage({type:"loaded"});try{let l=await br(e,()=>t.postMessage({type:"parsed"}));t.postMessage({type:"result",result:l})}finally{t.close()}}},{once:!0})}export{Ct as parseMitDataset,br as runMitIndicator};
