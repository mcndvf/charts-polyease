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
var Xt={"Std.greaterOrEqual":{stdName:"Std.greaterOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.lessOrEqual":{stdName:"Std.lessOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.equal":{stdName:"Std.equal",returnsBoolean:!0,supportsEpsilon:!0},"Std.greater":{stdName:"Std.greater",returnsBoolean:!0,supportsEpsilon:!0},"Std.less":{stdName:"Std.less",returnsBoolean:!0,supportsEpsilon:!0}},Qt={"Std.ge":{stdName:"Std.ge",returnsBoolean:!1},"Std.le":{stdName:"Std.le",returnsBoolean:!1},"Std.eq":{stdName:"Std.eq",returnsBoolean:!1},"Std.neq":{stdName:"Std.neq",returnsBoolean:!1},"Std.gt":{stdName:"Std.gt",returnsBoolean:!1},"Std.lt":{stdName:"Std.lt",returnsBoolean:!1}};({...Xt,...Qt});var en={"math.abs":{jsName:"Math.abs",isMath:!0,argCount:1,description:"Absolute value"},"math.sign":{jsName:"Math.sign",isMath:!0,argCount:1,description:"Sign of number (-1, 0, 1)"},"math.floor":{jsName:"Math.floor",isMath:!0,argCount:1,description:"Round down to nearest integer"},"math.ceil":{jsName:"Math.ceil",isMath:!0,argCount:1,description:"Round up to nearest integer"},"math.round":{jsName:"Math.round",isMath:!0,argCount:1,description:"Round to nearest integer"},"math.round_to_mintick":{jsName:"_roundToMintick",isMath:!1,argCount:1,description:"Round to minimum tick size"}},tn={"math.pow":{jsName:"Math.pow",isMath:!0,argCount:2,description:"Base raised to power"},"math.sqrt":{jsName:"Math.sqrt",isMath:!0,argCount:1,description:"Square root"},"math.exp":{jsName:"Math.exp",isMath:!0,argCount:1,description:"e raised to power"},"math.log":{jsName:"Math.log",isMath:!0,argCount:1,description:"Natural logarithm"},"math.log10":{jsName:"Math.log10",isMath:!0,argCount:1,description:"Base 10 logarithm"}},nn={"math.sin":{jsName:"Math.sin",isMath:!0,argCount:1,description:"Sine (radians)"},"math.cos":{jsName:"Math.cos",isMath:!0,argCount:1,description:"Cosine (radians)"},"math.tan":{jsName:"Math.tan",isMath:!0,argCount:1,description:"Tangent (radians)"},"math.asin":{jsName:"Math.asin",isMath:!0,argCount:1,description:"Arcsine (returns radians)"},"math.acos":{jsName:"Math.acos",isMath:!0,argCount:1,description:"Arccosine (returns radians)"},"math.atan":{jsName:"Math.atan",isMath:!0,argCount:1,description:"Arctangent (returns radians)"},"math.todegrees":{jsName:"_toDegrees",isMath:!1,argCount:1,description:"Convert radians to degrees"},"math.toradians":{jsName:"_toRadians",isMath:!1,argCount:1,description:"Convert degrees to radians"}},rn={"math.max":{jsName:"Math.max",isMath:!0,minArgs:2,description:"Maximum of values"},"math.min":{jsName:"Math.min",isMath:!0,minArgs:2,description:"Minimum of values"},"math.avg":{jsName:"_avg",isMath:!1,minArgs:2,description:"Average of values"},"math.sum":{jsName:"_pineSum",isMath:!1,minArgs:1,description:"Sum of values"}},sn={"math.random":{jsName:"Math.random",isMath:!0,argCount:0,description:"Random number between 0 and 1"}},Vt={...en,...tn,...nn,...rn,...sn};var an={"ta.sma":{stdName:"Std.sma",needsSeries:!0,contextArg:!0,argCount:2,description:"Simple Moving Average"},"ta.ema":{stdName:"Std.ema",needsSeries:!0,contextArg:!0,argCount:2,description:"Exponential Moving Average"},"ta.wma":{stdName:"Std.wma",needsSeries:!0,contextArg:!0,argCount:2,description:"Weighted Moving Average"},"ta.rma":{stdName:"Std.rma",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Moving Average (used in RSI)"},"ta.vwma":{stdName:"Std.vwma",needsSeries:!0,contextArg:!0,argCount:2,description:"Volume-Weighted Moving Average"},"ta.swma":{stdName:"Std.swma",needsSeries:!0,contextArg:!0,argCount:1,description:"Symmetrically Weighted Moving Average (length 4)"},"ta.alma":{stdName:"Std.alma",needsSeries:!0,contextArg:!0,argCount:4,description:"Arnaud Legoux Moving Average (series, length, offset, sigma)"},"ta.hma":{stdName:"StdPlus.hma",needsSeries:!0,contextArg:!0,argCount:2,description:"Hull Moving Average"},"ta.linreg":{stdName:"Std.linreg",needsSeries:!0,contextArg:!0,argCount:3,description:"Linear Regression (series, length, offset)"},"ta.smma":{stdName:"Std.smma",needsSeries:!0,contextArg:!0,argCount:2,description:"Smoothed Moving Average (SMMA)"},"ta.sum":{stdName:"Std.sum",needsSeries:!0,contextArg:!0,argCount:2,description:"Sliding sum of last y values of x"}},on={"ta.rsi":{stdName:"Std.rsi",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Strength Index"},"ta.stoch":{stdName:"Std.stoch",needsSeries:!1,contextArg:!0,argCount:4,description:"Stochastic (close, high, low, length)"},"ta.tsi":{stdName:"Std.tsi",needsSeries:!0,contextArg:!0,argCount:3,description:"True Strength Index (series, short, long)"},"ta.cci":{stdName:"Std.cci",needsSeries:!0,contextArg:!0,argCount:2,description:"Commodity Channel Index (source, length)"},"ta.mfi":{stdName:"Std.mfi",needsSeries:!1,contextArg:!0,argCount:2,description:"Money Flow Index (hlc3, length)"},"ta.roc":{stdName:"Std.roc",needsSeries:!0,contextArg:!0,argCount:2,description:"Rate of Change"},"ta.mom":{stdName:"StdPlus.mom",needsSeries:!0,contextArg:!0,argCount:2,description:"Momentum"},"ta.change":{stdName:"Std.change",needsSeries:!0,contextArg:!1,argCount:2,description:"Difference from n bars ago"},"ta.percentrank":{stdName:"Std.percentrank",needsSeries:!0,contextArg:!0,argCount:2,description:"Percent Rank"},"ta.wpr":{stdName:"StdPlus.wpr",needsSeries:!1,contextArg:!0,argCount:1,description:"Williams %R oscillator (-100 to 0 range)"},"ta.cmo":{stdName:"StdPlus.cmo",needsSeries:!0,contextArg:!0,argCount:2,description:"Chande Momentum Oscillator"},"ta.ao":{stdName:"StdPlus.ao",needsSeries:!1,contextArg:!0,argCount:0,description:"Awesome Oscillator (Bill Williams)"}},ln={"ta.atr":{stdName:"Std.atr",needsSeries:!1,contextArg:!0,argCount:1,description:"Average True Range"},"ta.tr":{stdName:"Std.tr",needsSeries:!1,contextArg:!0,argCount:0,description:"True Range"},"ta.stdev":{stdName:"Std.stdev",needsSeries:!0,contextArg:!0,argCount:2,description:"Standard Deviation"},"ta.variance":{stdName:"Std.variance",needsSeries:!0,contextArg:!0,argCount:2,description:"Variance"},"ta.dev":{stdName:"Std.dev",needsSeries:!0,contextArg:!0,argCount:2,description:"Deviation from SMA"}},cn={"ta.highest":{stdName:"Std.highest",needsSeries:!0,contextArg:!0,argCount:2,description:"Highest value over length bars"},"ta.lowest":{stdName:"Std.lowest",needsSeries:!0,contextArg:!0,argCount:2,description:"Lowest value over length bars"},"ta.highestbars":{stdName:"Std.highestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to highest bar"},"ta.lowestbars":{stdName:"Std.lowestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to lowest bar"},"ta.median":{stdName:"Std.median",needsSeries:!0,contextArg:!0,argCount:2,description:"Median value over length bars"},"ta.mode":{stdName:"Std.mode",needsSeries:!0,contextArg:!0,argCount:2,description:"Mode value over length bars"}},un={"ta.adx":{stdName:"Std.adx",needsSeries:!1,contextArg:!0,argCount:2,description:"Average Directional Index (diLength, adxSmoothing)"},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, atrPeriod)"},"ta.sar":{stdName:"Std.sar",needsSeries:!1,contextArg:!0,argCount:3,description:"Parabolic SAR (start, inc, max)"},"ta.pivothigh":{stdName:"Std.pivothigh",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot High (series, leftbars, rightbars)"},"ta.pivotlow":{stdName:"Std.pivotlow",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot Low (series, leftbars, rightbars)"}},pn={"ta.cross":{stdName:"Std.cross",needsSeries:!1,contextArg:!0,argCount:2,description:"Two series crossed each other"},"ta.crossover":{stdName:"StdPlus.crossover",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed above second"},"ta.crossunder":{stdName:"StdPlus.crossunder",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed below second"},"ta.rising":{stdName:"Std.rising",needsSeries:!0,contextArg:!0,argCount:2,description:"Series rising for length bars"},"ta.falling":{stdName:"Std.falling",needsSeries:!0,contextArg:!0,argCount:2,description:"Series falling for length bars"}},dn={"ta.obv":{stdName:"Std.obv",needsSeries:!1,contextArg:!0,argCount:0,description:"On Balance Volume"},"ta.cum":{stdName:"Std.cum",needsSeries:!0,contextArg:!0,argCount:1,description:"Cumulative sum"},"ta.accdist":{stdName:"Std.accdist",needsSeries:!1,contextArg:!0,argCount:0,description:"Accumulation/Distribution Index"},"ta.vwap":{stdName:"StdPlus.vwap",needsSeries:!1,contextArg:!0,argCount:0,description:"Volume-Weighted Average Price"}},fn={"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)"},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)"},"ta.bbw":{stdName:"StdPlus.bbw",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands Width"},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)"},"ta.kcw":{stdName:"StdPlus.kcw",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels Width"},"ta.donchian":{stdName:"Std.donchian",needsSeries:!1,contextArg:!0,argCount:1,description:"Donchian Channels"}},mn={"ta.correlation":{stdName:"Std.correlation",needsSeries:!1,contextArg:!0,argCount:3,description:"Correlation coefficient (series1, series2, length)"},"ta.cov":{stdName:"Std.cov",needsSeries:!1,contextArg:!0,argCount:3,description:"Covariance (series1, series2, length)"}},hn={"ta.barssince":{stdName:"Std.barssince",needsSeries:!1,contextArg:!0,argCount:1,description:"Bars since condition was true"},"ta.valuewhen":{stdName:"Std.valuewhen",needsSeries:!1,contextArg:!0,argCount:3,description:"Value when condition was true (condition, source, occurrence)"}},zt={"ta.macd":{stdName:"StdPlus.macd",needsSeries:!0,contextArg:!0,argCount:4,description:"MACD (series, fastLen, slowLen, signalLen)",outputCount:3,outputNames:["macdLine","signalLine","histogram"]},"ta.dmi":{stdName:"Std.dmi",needsSeries:!1,contextArg:!0,argCount:2,description:"Directional Movement Index (diLength, adxSmoothing)",outputCount:5,outputNames:["plusDI","minusDI","dx","adx","adxr"]},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, period)",outputCount:2,outputNames:["supertrend","direction"]}},Ut={...an,...on,...ln,...cn,...un,...pn,...dn,...fn,...mn,...hn},gn={year:{stdName:"Std.year",needsContext:!0,description:"Year of current bar in exchange timezone"},month:{stdName:"Std.month",needsContext:!0,description:"Month of current bar (1-12)"},weekofyear:{stdName:"Std.weekofyear",needsContext:!0,description:"Week number of year"},dayofmonth:{stdName:"Std.dayofmonth",needsContext:!0,description:"Day of month (1-31)"},dayofweek:{stdName:"Std.dayofweek",needsContext:!0,description:"Day of week (1=Sunday, 7=Saturday)"},hour:{stdName:"Std.hour",needsContext:!0,description:"Hour (0-23)"},minute:{stdName:"Std.minute",needsContext:!0,description:"Minute (0-59)"},second:{stdName:"Std.second",needsContext:!0,description:"Second (0-59)"}},yn={"timeframe.period":{stdName:"Std.period",needsContext:!0,description:'Current resolution string (e.g., "60", "D", "W")'},"timeframe.isdwm":{stdName:"Std.isdwm",needsContext:!0,description:"Is daily, weekly, or monthly timeframe"},"timeframe.isintraday":{stdName:"Std.isintraday",needsContext:!0,description:"Is intraday timeframe"},"timeframe.isdaily":{stdName:"Std.isdaily",needsContext:!0,description:"Is daily timeframe"},"timeframe.isweekly":{stdName:"Std.isweekly",needsContext:!0,description:"Is weekly timeframe"},"timeframe.ismonthly":{stdName:"Std.ismonthly",needsContext:!0,description:"Is monthly timeframe"},"timeframe.multiplier":{stdName:"Std.interval",needsContext:!0,description:"Timeframe multiplier"}},bn={time:{stdName:"Std.time",needsContext:!0,description:"UNIX time of current bar opening"},time_close:{stdName:"_getTimeClose",needsContext:!0,description:"UNIX time of current bar closing (calculated from bar open + timeframe)"},time_tradingday:{stdName:"_getTradingDayTime",needsContext:!0,description:"UNIX time of trading day start (midnight of the trading day)"}},_n={"session.ismarket":{stdName:"_isMarketSession",needsContext:!0,description:"Is regular market session"},"session.ispremarket":{stdName:"_isPremarket",needsContext:!0,description:"Is premarket session"},"session.ispostmarket":{stdName:"_isPostmarket",needsContext:!0,description:"Is postmarket session"}},Wt={...gn,...yn,...bn,..._n},Nn={"array.new":{stdName:"_arrayNew",description:"Create new array (Pine v6 generic, type stripped by parser)"},"array.new_line":{stdName:"_arrayNewLine",description:"Create new line array"},"array.new_box":{stdName:"_arrayNewBox",description:"Create new box array"},"array.new_label":{stdName:"_arrayNewLabel",description:"Create new label array"},"array.new_table":{stdName:"_arrayNewTable",description:"Create new table array"},"array.new_color":{stdName:"_arrayNewAny",description:"Create new color array"},"array.new_map":{stdName:"_arrayNewAny",description:"Create new map array"},"array.new_matrix":{stdName:"_arrayNewAny",description:"Create new matrix array"},"array.new_float":{stdName:"_arrayNewFloat",description:"Create new float array"},"array.new_int":{stdName:"_arrayNewInt",description:"Create new int array"},"array.new_bool":{stdName:"_arrayNewBool",description:"Create new bool array"},"array.new_string":{stdName:"_arrayNewString",description:"Create new string array"},"array.push":{stdName:"_arrayPush",description:"Add element to end"},"array.unshift":{stdName:"_arrayUnshift",description:"Add element to start"},"array.pop":{stdName:"_arrayPop",description:"Remove and return last element"},"array.shift":{stdName:"_arrayShift",description:"Remove and return first element"},"array.remove":{stdName:"_arrayRemove",description:"Remove and return element at index"},"array.get":{stdName:"_arrayGet",description:"Get element at index"},"array.set":{stdName:"_arraySet",description:"Set element at index"},"array.size":{stdName:"_arraySize",description:"Get array size"},"array.avg":{stdName:"_arrayAvg",description:"Average of array elements"},"array.sum":{stdName:"_arraySum",description:"Sum of array elements"},"array.min":{stdName:"_arrayMin",description:"Minimum element"},"array.max":{stdName:"_arrayMax",description:"Maximum element"},"array.stdev":{stdName:"_arrayStdev",description:"Standard deviation of elements"},"array.variance":{stdName:"_arrayVariance",description:"Variance of elements"},"array.sort":{stdName:"_arraySort",description:"Sort array"},"array.reverse":{stdName:"_arrayReverse",description:"Reverse array"},"array.slice":{stdName:"_arraySlice",description:"Get array slice"},"array.concat":{stdName:"_arrayConcat",description:"Concatenate arrays"},"array.copy":{stdName:"_arrayCopy",description:"Copy array"},"array.clear":{stdName:"_arrayClear",description:"Clear array"},"array.includes":{stdName:"_arrayIncludes",description:"Check if array includes value"},"array.indexof":{stdName:"_arrayIndexOf",description:"Find index of value"},"array.lastindexof":{stdName:"_arrayLastIndexOf",description:"Find last index of value"},"array.join":{stdName:"_arrayJoin",description:"Join array to string"},"array.from":{stdName:"_arrayFrom",description:"Create array from argument list"}},vn=`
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
`,xn={"barstate.isfirst":{stdName:"(Std.n(context) === 0)",description:"Is first bar"},"barstate.islast":{stdName:"_isLastBar",description:"Is last bar"},"barstate.ishistory":{stdName:"_isHistoryBar",description:"Is historical bar (not realtime)"},"barstate.isrealtime":{stdName:"_isRealtimeBar",description:"Is realtime bar"},"barstate.isnew":{stdName:"_isNewBar",description:"Is new bar (first tick of bar)"},"barstate.isconfirmed":{stdName:"_isConfirmedBar",description:"Is bar confirmed (closed)"},"barstate.islastconfirmedhistory":{stdName:"_isLastConfirmedHistoryBar",description:"Is the last confirmed historical bar"}},Sn=`
// Bar state helpers
const _isLastBar = false; // Would need chart data to determine
const _isHistoryBar = true; // Assume history during replay
const _isRealtimeBar = false;
const _isNewBar = true; // Simplified
const _isConfirmedBar = true; // Simplified
const _isLastConfirmedHistoryBar = false; // Simplified
`,wn={"color.rgb":{stdName:"_colorRgb",description:"Create color from RGB values"},"color.new":{stdName:"_colorNew",description:"Create color with transparency"},"color.r":{stdName:"_colorR",description:"Extract red component"},"color.g":{stdName:"_colorG",description:"Extract green component"},"color.b":{stdName:"_colorB",description:"Extract blue component"},"color.t":{stdName:"_colorT",description:"Extract transparency"}},An=`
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
`,En={"map.new":{stdName:"_mapNew",description:"Create new Map (Pine v6 generic, type stripped by parser)"},"map.put":{stdName:"_mapPut",description:"Set key/value (returns the map)"},"map.put_all":{stdName:"_mapPutAll",description:"Merge another map in"},"map.get":{stdName:"_mapGet",description:"Read value by key"},"map.contains":{stdName:"_mapContains",description:"Test for key presence"},"map.remove":{stdName:"_mapRemove",description:"Delete by key"},"map.size":{stdName:"_mapSize",description:"Number of entries"},"map.keys":{stdName:"_mapKeys",description:"All keys as an array"},"map.values":{stdName:"_mapValues",description:"All values as an array"},"map.clear":{stdName:"_mapClear",description:"Drop all entries"},"map.copy":{stdName:"_mapCopy",description:"Shallow copy"}};var kn={"matrix.new":{stdName:"_matrixNew",description:"Create a new matrix"},"matrix.rows":{stdName:"_matrixRows",description:"Get row count"},"matrix.columns":{stdName:"_matrixColumns",description:"Get column count"},"matrix.get":{stdName:"_matrixGet",description:"Read a matrix cell"},"matrix.set":{stdName:"_matrixSet",description:"Write a matrix cell"},"matrix.add_row":{stdName:"_matrixAddRow",description:"Insert a row"},"matrix.remove_row":{stdName:"_matrixRemoveRow",description:"Remove a row"}};var In={"str.length":{stdName:"_strLength",description:"String length"},"str.contains":{stdName:"_strContains",description:"Check if string contains substring"},"str.startswith":{stdName:"_strStartsWith",description:"Check if string starts with prefix"},"str.endswith":{stdName:"_strEndsWith",description:"Check if string ends with suffix"},"str.substring":{stdName:"_strSubstring",description:"Extract substring"},"str.replace":{stdName:"_strReplace",description:"Replace first occurrence"},"str.replace_all":{stdName:"_strReplaceAll",description:"Replace all occurrences"},"str.lower":{stdName:"_strLower",description:"Convert to lowercase"},"str.upper":{stdName:"_strUpper",description:"Convert to uppercase"},"str.split":{stdName:"_strSplit",description:"Split string"},"str.format":{stdName:"_strFormat",description:"Format string with placeholders"}},Cn=`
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
`,Mn={"syminfo.ticker":{stdName:"Std.ticker",description:'Symbol ticker (e.g., "AAPL")'},"syminfo.tickerid":{stdName:"Std.tickerid",description:'Full symbol ID (e.g., "NASDAQ:AAPL")'},"syminfo.prefix":{stdName:"Std.tickerid",description:'Exchange prefix (e.g., "NASDAQ")'},"syminfo.currency":{stdName:"Std.currencyCode",description:'Currency code (e.g., "USD")'},"syminfo.basecurrency":{stdName:"Std.currencyCode",description:"Base currency for forex pairs"},"syminfo.mintick":{stdName:"_mintick",description:"Minimum tick size"},"syminfo.pointvalue":{stdName:"_pointvalue",description:"Point value"},"syminfo.timezone":{stdName:"_timezone",description:"Symbol timezone"},"syminfo.type":{stdName:"_symboltype",description:"Symbol type (stock, forex, crypto, etc.)"}},Tn=`
// Symbol info helpers
const _mintick = context.symbol.minmov / context.symbol.pricescale;
const _pointvalue = context.symbol.pointvalue || 1;
const _timezone = context.symbol.timezone || 'Etc/UTC';
const _symboltype = context.symbol.type || 'stock';
`,$n={na:{stdName:"Std.na",description:"Check if value is NaN (returns 1 for true, 0 for false)"},nz:{stdName:"Std.nz",description:"Replace NaN with 0 or specified replacement value"},fixnan:{stdName:"Std.fixnan",description:"Replace NaN with last non-NaN value"}},Rn={ge:{stdName:"Std.ge",description:"Greater than or equal (>=)"},le:{stdName:"Std.le",description:"Less than or equal (<=)"},gt:{stdName:"Std.gt",description:"Greater than (>)"},lt:{stdName:"Std.lt",description:"Less than (<)"},eq:{stdName:"Std.eq",description:"Equal (==)"},neq:{stdName:"Std.neq",description:"Not equal (!=)"},iff:{stdName:"Std.iff",description:"Ternary if-then-else: iff(condition, thenValue, elseValue)"}},On={eps:{stdName:"Std.eps",description:"Machine epsilon (smallest difference)"},isZero:{stdName:"Std.isZero",description:"Check if value is zero or very close to zero"},toBool:{stdName:"Std.toBool",description:"Convert to boolean (0 = false, non-zero = true)"}},Pn={bool:{stdName:"Std.toBool",description:"Convert to boolean"},int:{stdName:"Math.floor",description:"Convert to integer (truncate)"},float:{stdName:"Number",description:"Convert to float"},"str.tostring":{stdName:"String",description:"Convert to string"}},Ln={"runtime.error":{stdName:"Std.error",description:"Display runtime error"}},Bn={plot:{stdName:"Std.plot",description:"Plot series on chart"},plotshape:{stdName:"Std.plotshape",description:"Plot shape on chart"},plotchar:{stdName:"Std.plotchar",description:"Plot char on chart"},plotarrow:{stdName:"Std.plotarrow",description:"Plot arrow on chart"},bgcolor:{stdName:"Std.bgcolor",description:"Fill background color"},fill:{stdName:"Std.fill",description:"Fill area between plots"}},dr=`${Tn}
${Sn}
${An}
${Cn}
${vn}`,Fn={...$n,...Rn,...On,...Pn,...Mn,...xn,...wn,...In,...Nn,...En,...kn,...Ln,...Bn};var $t=["left","top","right","bottom","border_color","border_width","border_style","extend","xloc","bgcolor","text","text_size","text_color","text_halign","text_valign","text_wrap","force_overlay","text_font_family"],Rt=["x1","y1","x2","y2","xloc","extend","color","style","width","force_overlay"],Ot=["x","y","text","xloc","yloc","color","style","textcolor","size","textalign","tooltip","text_font_family","force_overlay","text_formatting"],Pt=["line1","line2","color"],Lt=["position","columns","rows","bgcolor","frame_color","frame_width","border_color","border_width","force_overlay"],Bt=["table_id","column","row","text","width","height","text_color","text_halign","text_valign","text_size","bgcolor","tooltip","text_font_family","text_formatting"],Dn={box:{name:"box",functions:{new:{canonicalArgs:$t,handleFields:{left:"left",top:"top",right:"right",bottom:"bottom",border_color:"border_color",border_width:"border_width",border_style:"border_style",extend:"extend",xloc:"xloc",bgcolor:"bgcolor",text:"text",text_size:"text_size",text_color:"text_color",text_halign:"text_halign",text_valign:"text_valign",text_wrap:"text_wrap",force_overlay:"force_overlay",text_font_family:"text_font_family"},visualEventArgs:$t},delete:{canonicalArgs:["id"]},set_left:{canonicalArgs:["id","left"]},set_right:{canonicalArgs:["id","right"]},set_top:{canonicalArgs:["id","top"]},set_bottom:{canonicalArgs:["id","bottom"]},set_extend:{canonicalArgs:["id","extend"]},set_bgcolor:{canonicalArgs:["id","color"]},set_border_color:{canonicalArgs:["id","color"]},set_border_width:{canonicalArgs:["id","width"]},set_text_color:{canonicalArgs:["id","color"]},get_left:{canonicalArgs:["id"]},get_right:{canonicalArgs:["id"]},get_top:{canonicalArgs:["id"]},get_bottom:{canonicalArgs:["id"]}},constants:[]},line:{name:"line",functions:{new:{canonicalArgs:Rt,handleFields:{x1:"x1",y1:"y1",x2:"x2",y2:"y2",xloc:"xloc",extend:"extend",color:"color",style:"style",width:"width",force_overlay:"force_overlay"},visualEventArgs:Rt},delete:{canonicalArgs:["id"]},set_x2:{canonicalArgs:["id","x2"]},set_xy1:{canonicalArgs:["id","x","y"]},set_xy2:{canonicalArgs:["id","x","y"]},set_color:{canonicalArgs:["id","color"]},get_x2:{canonicalArgs:["id"]},get_y1:{canonicalArgs:["id"]},get_y2:{canonicalArgs:["id"]}},constants:[{name:"style_solid",value:"solid"},{name:"style_dashed",value:"dashed"},{name:"style_dotted",value:"dotted"},{name:"style_arrow_left",value:"arrow_left"},{name:"style_arrow_right",value:"arrow_right"},{name:"style_arrow_both",value:"arrow_both"}]},label:{name:"label",functions:{new:{canonicalArgs:Ot,handleFields:{x:"x",y:"y",text:"text",xloc:"xloc",yloc:"yloc",color:"color",style:"style",textcolor:"textcolor",size:"size",textalign:"textalign",tooltip:"tooltip",text_font_family:"text_font_family",force_overlay:"force_overlay",text_formatting:"text_formatting"},visualEventArgs:Ot},delete:{canonicalArgs:["id"]},set_text:{canonicalArgs:["id","text"]},get_text:{canonicalArgs:["id"]},set_tooltip:{canonicalArgs:["id","tooltip"]},set_textcolor:{canonicalArgs:["id","color"]},set_style:{canonicalArgs:["id","style"]},set_xy:{canonicalArgs:["id","x","y"]},set_x:{canonicalArgs:["id","x"]},set_y:{canonicalArgs:["id","y"]},get_y:{canonicalArgs:["id"]}},constants:[{name:"style_none",value:"none"},{name:"style_xcross",value:"xcross"},{name:"style_cross",value:"cross"},{name:"style_triangleup",value:"triangleup"},{name:"style_triangledown",value:"triangledown"},{name:"style_flag",value:"flag"},{name:"style_circle",value:"circle"},{name:"style_arrowup",value:"arrowup"},{name:"style_arrowdown",value:"arrowdown"},{name:"style_square",value:"square"},{name:"style_diamond",value:"diamond"},{name:"style_label_up",value:"label_up"},{name:"style_label_down",value:"label_down"},{name:"style_label_left",value:"label_left"},{name:"style_label_right",value:"label_right"},{name:"style_label_lower_left",value:"label_lower_left"},{name:"style_label_lower_right",value:"label_lower_right"},{name:"style_label_upper_left",value:"label_upper_left"},{name:"style_label_upper_right",value:"label_upper_right"},{name:"style_label_center",value:"label_center"}]},linefill:{name:"linefill",functions:{new:{canonicalArgs:Pt,handleFields:{line1:"line1",line2:"line2",color:"color"},visualEventArgs:Pt},delete:{canonicalArgs:["id"]},set_color:{canonicalArgs:["id","color"]},get_line1:{canonicalArgs:["id"]},get_line2:{canonicalArgs:["id"]}},constants:[]},table:{name:"table",functions:{new:{canonicalArgs:Lt,handleFields:{position:"position",columns:"columns",rows:"rows",bgcolor:"bgcolor",frame_color:"frame_color",frame_width:"frame_width",border_color:"border_color",border_width:"border_width",force_overlay:"force_overlay"},visualEventArgs:Lt},cell:{canonicalArgs:Bt,visualEventArgs:Bt},clear:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]},merge_cells:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]}},constants:[]}};function Vn(e){return Dn[e]}function zn(e,t){return Vn(e)?.functions[t]}var Ft=new Map;function Un(){let e=[Ut,Vt,Wt,Fn,zt];for(let t of e)for(let[l,h]of Object.entries(t))Ft.has(l)||Ft.set(l,h)}Un();var Wn={"box.new":{colors:["border_color","bgcolor"],linewidth:"border_width"},"label.new":{colors:["color","textcolor"]},"line.new":{colors:["color"],linewidth:"width"},"linefill.new":{colors:["color"]},"table.cell":{colors:["text_color","bgcolor"]}};function qn(){let e={};for(let[t,l]of Object.entries(Wn)){let[h,R]=t.split("."),N=h&&R?zn(h,R)?.visualEventArgs:void 0;if(!N)continue;let v=l.colors.map(z=>N.indexOf(z)).filter(z=>z>=0),W=l.linewidth===void 0?null:N.indexOf(l.linewidth);e[t]={colorIndices:v,linewidthIndex:typeof W=="number"&&W>=0?W:null}}return e}var jn=qn(),fr=`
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

const __DRAWING_VISUAL_STYLE_SLOTS = ${JSON.stringify(jn)};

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
`;var c=(function(e){return e.IDENTIFIER="IDENTIFIER",e.NUMBER="NUMBER",e.STRING="STRING",e.BOOLEAN="BOOLEAN",e.COLOR="COLOR",e.NA="NA",e.KEYWORD="KEYWORD",e.OPERATOR="OPERATOR",e.LPAREN="LPAREN",e.RPAREN="RPAREN",e.LBRACKET="LBRACKET",e.RBRACKET="RBRACKET",e.LBRACE="LBRACE",e.RBRACE="RBRACE",e.COMMA="COMMA",e.DOT="DOT",e.COLON="COLON",e.NEWLINE="NEWLINE",e.INDENT="INDENT",e.DEDENT="DEDENT",e.EOF="EOF",e})({}),Gn=new Set(["if","else","for","while","do","switch","var","varip","const","let","return","break","continue","export","import","type","method","in"]),qt=["==","!=",">=","<=","=>",":=","+=","-=","*=","/=","%=","and","or","not","?",":","+","-","*","/","%",">","<","="],Hn=qt.filter(e=>!/[a-z]/.test(e)).sort((e,t)=>t.length-e.length),Kn=class{constructor(e){this.pos=0,this.line=1,this.column=1,this.indentStack=[0],this.tokens=[],this.bracketDepth=0,this.code=e.replace(/\r\n/g,`
`)}tokenize(){for(;this.pos<this.code.length;){let e=this.code[this.pos];if(e===`
`){this.handleNewline();continue}if(/\s/.test(e)){this.advance();continue}if(e==="/"){if(this.peek()==="/"&&!this.code.slice(this.pos).startsWith("//version")){this.skipLineComment();continue}if(this.peek()==="*"){this.skipBlockComment();continue}}if(/\d/.test(e)||e==="."&&/\d/.test(this.peek())){this.readNumber();continue}if(e==='"'||e==="'"){this.readString(e);continue}if(/[a-zA-Z_]/.test(e)){this.readIdentifier();continue}if(e==="#"&&/[0-9A-Fa-f]/.test(this.peek())){this.readColor();continue}if(!this.handlePunctuation(e)&&!this.handleOperator())throw new Error(`Unexpected character: '${e}' at ${this.line}:${this.column}`)}for(;this.indentStack.length>1;)this.indentStack.pop(),this.addToken(c.DEDENT,"",0);return this.addToken(c.EOF,"",0),this.tokens}advance(e=1){for(let t=0;t<e;t++)this.code[this.pos]===`
`?(this.line++,this.column=1):this.column++,this.pos++}peek(e=1){return this.code[this.pos+e]||""}addToken(e,t,l){this.tokens.push({type:e,value:t,line:this.line,column:this.column,start:this.pos,end:this.pos+l})}lastTokenIsContinuationCue(){if(this.tokens.length===0)return!1;let e=this.tokens[this.tokens.length-1];return e.type===c.COMMA||e.type===c.COLON?!0:!(e.type!==c.OPERATOR||e.value==="=>")}nextLineStartsWithContinuationCue(){let e=this.pos+1;for(;e<this.code.length&&(this.code[e]===" "||this.code[e]==="	");)e++;if(e>=this.code.length||this.code[e]===`
`||this.code[e]==="/"&&this.code[e+1]==="/")return!1;let t=this.code[e];if(t==="+"||t==="*"||t==="/"||t==="%")return!0;if(this.code.startsWith("and",e)){let l=this.code[e+3]||"";return!/[a-zA-Z0-9_]/.test(l)}if(this.code.startsWith("or",e)){let l=this.code[e+2]||"";return!/[a-zA-Z0-9_]/.test(l)}return!1}handleNewline(){if(this.bracketDepth>0||this.lastTokenIsContinuationCue()||this.nextLineStartsWithContinuationCue()){for(this.advance();this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)this.advance();return}this.addToken(c.NEWLINE,`
`,1),this.advance();let e=0;for(;this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)e+=this.code[this.pos]==="	"?4:1,this.advance();if(this.pos>=this.code.length||this.code[this.pos]===`
`||this.code[this.pos]==="/"&&this.peek()==="/")return;let t=this.indentStack[this.indentStack.length-1];if(e>t)this.indentStack.push(e),this.addToken(c.INDENT,"",0);else if(e<t){for(;this.indentStack.length>1&&e<this.indentStack[this.indentStack.length-1];)this.indentStack.pop(),this.addToken(c.DEDENT,"",0);if(e!==this.indentStack[this.indentStack.length-1])throw new Error(`Indentation error at ${this.line}:${this.column}. Expected ${this.indentStack[this.indentStack.length-1]}, got ${e}`)}}skipLineComment(){for(;this.pos<this.code.length&&this.code[this.pos]!==`
`;)this.pos++}skipBlockComment(){this.advance(),this.advance();let e=1;for(;this.pos<this.code.length&&e>0;)this.code[this.pos]==="/"&&this.peek()==="*"?(e++,this.advance(),this.advance()):this.code[this.pos]==="*"&&this.peek()==="/"?(e--,this.advance(),this.advance()):this.code[this.pos]===`
`?(this.line++,this.column=1,this.pos++):this.advance();if(e>0)throw new Error(`Unterminated block comment at ${this.line}:${this.column}`)}readNumber(){let e="",t=!1,l=this.pos;for(;this.pos<this.code.length&&(/\d/.test(this.code[this.pos])||this.code[this.pos]===".");){if(this.code[this.pos]==="."){if(t)break;t=!0}e+=this.code[this.pos],this.advance()}if(this.code[this.pos]==="e"||this.code[this.pos]==="E")for(e+=this.code[this.pos],this.advance(),(this.code[this.pos]==="+"||this.code[this.pos]==="-")&&(e+=this.code[this.pos],this.advance());this.pos<this.code.length&&/\d/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:c.NUMBER,value:e,line:this.line,column:this.column-e.length,start:l,end:this.pos})}readString(e){let t="",l=this.pos,h=this.line,R=this.column;for(this.advance();this.pos<this.code.length&&this.code[this.pos]!==e;){if(this.code[this.pos]===`
`)throw new Error(`Unterminated string literal at ${h}:${R}. String contains unescaped newline.`);if(this.code[this.pos]==="\\"){if(this.advance(),this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${h}:${R}. Unexpected end of input after escape character.`);let N=this.code[this.pos];switch(N){case"n":t+=`
`;break;case"t":t+="	";break;case"r":t+="\r";break;case"\\":t+="\\";break;case'"':t+='"';break;case"'":t+="'";break;case"0":t+="\0";break;case"b":t+="\b";break;case"f":t+="\f";break;case"v":t+="\v";break;case"u":if(this.pos+4<this.code.length){let v=this.code.slice(this.pos+1,this.pos+5);/^[0-9A-Fa-f]{4}$/.test(v)?(t+=String.fromCharCode(Number.parseInt(v,16)),this.advance(),this.advance(),this.advance(),this.advance()):t+="\\u"}else t+="\\u";break;case"x":if(this.pos+2<this.code.length){let v=this.code.slice(this.pos+1,this.pos+3);/^[0-9A-Fa-f]{2}$/.test(v)?(t+=String.fromCharCode(Number.parseInt(v,16)),this.advance(),this.advance()):t+="\\x"}else t+="\\x";break;default:t+=N}}else t+=this.code[this.pos];this.advance()}if(this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${h}:${R}. Missing closing quote.`);this.advance(),this.tokens.push({type:c.STRING,value:t,line:this.line,column:this.column-t.length-2,start:l,end:this.pos})}readIdentifier(){let e="",t=this.pos;for(;this.pos<this.code.length&&/[a-zA-Z0-9_]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();if(e==="true"||e==="false")this.tokens.push({type:c.BOOLEAN,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos});else if(e==="na"){let l=this.pos;for(;l<this.code.length&&(this.code[l]===" "||this.code[l]==="	");)l++;let h=this.code[l]==="(";this.tokens.push({type:h?c.IDENTIFIER:c.NA,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}else Gn.has(e)||qt.includes(e)?["and","or","not"].includes(e)?this.tokens.push({type:c.OPERATOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:c.KEYWORD,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:c.IDENTIFIER,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}readColor(){let e="#",t=this.pos;for(this.advance();this.pos<this.code.length&&/[0-9A-Fa-f]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:c.COLOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}handlePunctuation(e){if(e===":"&&this.peek()==="=")return!1;let t={"(":c.LPAREN,")":c.RPAREN,"[":c.LBRACKET,"]":c.RBRACKET,"{":c.LBRACE,"}":c.RBRACE,",":c.COMMA,":":c.COLON,".":c.DOT};return t[e]?(e==="("||e==="["||e==="{"?this.bracketDepth++:(e===")"||e==="]"||e==="}")&&this.bracketDepth>0&&this.bracketDepth--,this.addToken(t[e],e,1),this.advance(),!0):!1}handleOperator(){for(let e of Hn)if(this.code.slice(this.pos,this.pos+e.length)===e)return this.addToken(c.OPERATOR,e,e.length),this.advance(e.length),!0;return!1}},vt=class extends Error{constructor(e,t,l,h){super(`[line ${t}:${l}] Error at '${h}': ${e}`),this.name="ParseError",this.line=t,this.column=l,this.tokenValue=h}},Yn=1e5,Dt=["int","float","bool","string","color","line","label","box","table","array","map","matrix"],Zn=class{constructor(e){if(this.current=0,this.errors=[],this.recursionDepth=0,e.length>1e5)throw new Error(`Input too large: ${e.length} tokens exceeds maximum of ${Yn}`);this.tokens=e}match(...e){for(let t of e)if(this.check(t))return this.advance(),!0;return!1}matchOperator(...e){return(this.check(c.OPERATOR)||this.check(c.KEYWORD))&&e.includes(this.peek().value)?(this.advance(),!0):!1}check(e){return this.isAtEnd()?!1:this.peek().type===e}advance(){return this.isAtEnd()||this.current++,this.previous()}isAtEnd(){return this.peek().type===c.EOF}peek(){return this.tokens[this.current]}peekNext(){return this.tokens[this.current+1]}previous(){return this.tokens[this.current-1]}consume(e,t){if(this.check(e))return this.advance();throw this.error(this.peek(),t)}error(e,t){return new vt(t,e.line,e.column,e.value)}synchronize(){for(this.advance();!this.isAtEnd();){if(this.previous().type===c.NEWLINE)return;switch(this.peek().type){case c.KEYWORD:case c.RBRACE:case c.RPAREN:case c.RBRACKET:return}this.advance()}}checkTypeAnnotation(){if(!this.check(c.IDENTIFIER))return!1;let e=this.peek().value;return Dt.includes(e)}checkTypeAnnotationWithToken(e){return Dt.includes(e.value)}withLocation(e,t,l){let h=l||this.previous();return{...e,start:t.start,end:h.end,loc:{start:{line:t.line,column:t.column},end:{line:h.line,column:h.column}}}}},Jn=class extends Zn{parseExpression(){if(this.recursionDepth++,this.recursionDepth>500)throw this.error(this.peek(),"Maximum recursion depth (500) exceeded. Expression is too deeply nested.");try{return this.parseTernary()}finally{this.recursionDepth--}}parseTernary(){let e=this.parseLogicalOr();if(this.check(c.OPERATOR)&&this.peek().value==="?"){this.advance();let t=this.parseExpression();if(!this.match(c.COLON))throw this.error(this.peek(),"Expected : in ternary.");return{type:"ConditionalExpression",test:e,consequent:t,alternate:this.parseExpression()}}return e}parseLogicalOr(){let e=this.parseLogicalAnd();for(;this.matchOperator("or");){let l=this.parseLogicalAnd();e={type:"BinaryExpression",operator:"or",left:e,right:l}}return e}parseLogicalAnd(){let e=this.parseEquality();for(;this.matchOperator("and");){let l=this.parseEquality();e={type:"BinaryExpression",operator:"and",left:e,right:l}}return e}parseEquality(){let e=this.parseComparison();for(;this.matchOperator("==","!=");){let t=this.previous().value,l=this.parseComparison();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseComparison(){let e=this.parseTerm();for(;this.matchOperator(">","<",">=","<=");){let t=this.previous().value,l=this.parseTerm();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseTerm(){let e=this.parseFactor();for(;this.matchOperator("+","-");){let t=this.previous().value,l=this.parseFactor();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseFactor(){let e=this.parseUnary();for(;this.matchOperator("*","/","%");){let t=this.previous().value,l=this.parseUnary();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseUnary(){return this.matchOperator("not","-","+")?{type:"UnaryExpression",operator:this.previous().value,argument:this.parseUnary(),prefix:!0}:this.parseCallOrMember()}parseCallOrMember(){let e=this.parsePrimary();for(;;)if(this.match(c.LPAREN))e=this.finishCall(e);else if(this.match(c.DOT)){let t=this.consumeIdentifierLike("Expected property name after .");e={type:"MemberExpression",object:e,property:{type:"Identifier",name:t.value},computed:!1}}else if(this.match(c.LBRACKET)){let t=this.parseExpression();this.consume(c.RBRACKET,"Expected ]"),e={type:"MemberExpression",object:e,property:t,computed:!0}}else if(this.isGenericCallStart()){this.advance();let t=[];do t.push(this.parseTypeAnnotation());while(this.match(c.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.");if(this.check(c.LPAREN))this.advance(),e=this.finishCall(e,t);else throw this.error(this.peek(),"Expected ( after generic arguments.")}else break;return e}finishCall(e,t){let l=[];if(!this.check(c.RPAREN))do if((this.check(c.IDENTIFIER)||this.check(c.KEYWORD))&&this.peekNext()?.value==="="){let h=this.consumeIdentifierLike("Expected argument name.").value;this.advance();let R=this.parseExpression();l.push({type:"AssignmentExpression",operator:"=",left:{type:"Identifier",name:h},right:R})}else l.push(this.parseExpression());while(this.match(c.COMMA));return this.consume(c.RPAREN,"Expected ) after arguments."),{type:"CallExpression",callee:e,arguments:l,typeArguments:t}}consumeIdentifierLike(e){if(this.check(c.IDENTIFIER)||this.check(c.KEYWORD))return this.advance();throw this.error(this.peek(),e)}isGenericCallStart(){if(!(this.check(c.OPERATOR)&&this.peek().value==="<"))return!1;let e=this.current,t=0;for(;e<this.tokens.length;){let l=this.tokens[e];if(l.type===c.OPERATOR&&l.value==="<"){t++,e++;continue}if(l.type===c.OPERATOR&&l.value===">"){if(t--,t===0)return this.tokens[e+1]?.type===c.LPAREN;if(t<0)return!1;e++;continue}if(t>0&&!(l.type===c.IDENTIFIER||l.type===c.KEYWORD||l.type===c.COMMA||l.type===c.LBRACKET||l.type===c.RBRACKET))return!1;e++}return!1}},Xn=class extends Jn{parse(){return this.parseWithErrors().program}parseWithErrors(){this.errors=[];let e=[],t=5;for(;!this.isAtEnd();)if(!this.match(c.NEWLINE))try{let l=this.parseStatement();l&&e.push(l)}catch(l){if(l instanceof vt)this.errors.push(l);else if(l instanceof Error){let h=this.peek();this.errors.push(new vt(l.message,h.line,h.column,h.value))}this.synchronize()}return{program:{type:"Program",body:e,version:t},errors:this.errors,hasErrors:this.errors.length>0}}getErrors(){return[...this.errors]}parseStatement(){if(this.match(c.KEYWORD)){let t=this.previous().value;switch(t){case"if":return this.parseIfStatement();case"for":return this.parseForStatement();case"while":return this.parseWhileStatement();case"return":return this.parseReturnStatement();case"break":return{type:"BreakStatement"};case"continue":return{type:"ContinueStatement"};case"var":case"varip":case"const":case"let":return this.parseQualifiedDeclarationList(t);case"switch":return this.parseSwitchStatement();case"type":return this.parseTypeDefinition();case"import":return this.parseImportStatement();case"export":return this.parseExportDeclaration();case"method":return this.parseMethodDeclaration()}this.current--}if(this.check(c.IDENTIFIER)&&this.peekNext()?.type===c.LPAREN&&this.isFunctionDeclaration())return this.parseFunctionDeclaration();if(this.check(c.IDENTIFIER)||this.check(c.LBRACKET)||this.checkTypeAnnotation()){let t=this.current;try{let l=this.parseVariableOrAssignment();if(!this.check(c.COMMA))return l;let h=[l];for(;this.match(c.COMMA);)h.push(this.parseVariableOrAssignment());return{type:"BlockStatement",body:h}}catch(l){if(!(l instanceof vt))throw l;this.current=t}}let e=this.parseExpression();if(this.check(c.COMMA)){let t=[{type:"ExpressionStatement",expression:e}];for(;this.match(c.COMMA);)t.push({type:"ExpressionStatement",expression:this.parseExpression()});if(this.match(c.NEWLINE)||this.check(c.DEDENT)||this.isAtEnd())return{type:"BlockStatement",body:t};throw this.error(this.peek(),"Expected newline after statement.")}if(this.match(c.NEWLINE)||this.check(c.DEDENT)||this.isAtEnd())return{type:"ExpressionStatement",expression:e};throw this.error(this.peek(),"Expected newline after statement.")}parseBlock(){for(;this.match(c.NEWLINE););this.consume(c.INDENT,"Expected indentation for block.");let e=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let t=this.parseStatement();t&&e.push(t)}return this.consume(c.DEDENT,"Expected end of block (dedent)."),{type:"BlockStatement",body:e}}parseIfStatement(){let e=this.parseExpression(),t;this.check(c.NEWLINE)?(this.advance(),t=this.parseBlock()):t=this.parseBlock();let l;return this.check(c.KEYWORD)&&this.peek().value==="else"&&(this.advance(),this.check(c.NEWLINE)?(this.advance(),l=this.parseBlock()):this.check(c.KEYWORD)&&this.peek().value==="if"?(this.advance(),l=this.parseIfStatement()):l=this.parseBlock()),{type:"IfStatement",test:e,consequent:t,alternate:l}}parseWhileStatement(){let e=this.parseExpression();return this.match(c.NEWLINE)?{type:"WhileStatement",test:e,body:this.parseBlock()}:{type:"WhileStatement",test:e,body:this.parseBlock()}}parseForStatement(){let e;if(this.match(c.LBRACKET)){let l=[];do{let N=this.consume(c.IDENTIFIER,"Expected identifier in tuple.").value;l.push({type:"Identifier",name:N})}while(this.match(c.COMMA));if(this.consume(c.RBRACKET,"Expected ]"),e=l,this.check(c.KEYWORD)&&this.peek().value==="in")this.advance();else throw this.error(this.peek(),'Expected "in" after tuple in for loop.');let h=this.parseExpression(),R;if(this.match(c.NEWLINE))R=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:e,right:h,body:R}}let t={type:"Identifier",name:this.consume(c.IDENTIFIER,"Expected variable name after for.").value};if(this.check(c.KEYWORD)&&this.peek().value==="in"){this.advance();let l=this.parseExpression(),h;if(this.match(c.NEWLINE))h=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:t,right:l,body:h}}if(this.check(c.OPERATOR)&&this.peek().value==="="){this.advance();let l=this.parseExpression(),h=this.consume(c.IDENTIFIER,'Expected "to" in for loop.');if(h.value!=="to")throw this.error(h,'Expected "to".');let R=this.parseExpression(),N;if(this.check(c.IDENTIFIER)&&this.peek().value==="by"&&(this.advance(),N=this.parseExpression()),this.match(c.NEWLINE)){let v=this.parseBlock();return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:t,right:l},test:{type:"BinaryExpression",operator:"<=",left:t,right:R},update:N,body:v}}throw this.error(this.peek(),"Expected newline before loop body.")}throw this.error(this.peek(),'Expected "=" or "in" in for loop.')}parseReturnStatement(){return this.check(c.NEWLINE)?{type:"ReturnStatement"}:{type:"ReturnStatement",argument:this.parseExpression()}}parseSwitchStatement(){let e;this.match(c.NEWLINE)||(e=this.parseExpression(),this.consume(c.NEWLINE,"Expected newline after switch discriminant.")),this.consume(c.INDENT,"Expected indentation for switch body.");let t=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let l=null;if(this.check(c.OPERATOR)&&this.peek().value==="=>")this.advance(),l=null;else{l=this.parseExpression();let R=this.consume(c.OPERATOR,"Expected => in switch case.");if(R.value!=="=>")throw this.error(R,"Expected =>")}let h;this.match(c.NEWLINE)?h=this.parseBlock():h=this.parseExpression(),t.push({type:"SwitchCase",test:l,consequent:h}),this.match(c.NEWLINE)}return this.consume(c.DEDENT,"Expected dedent after switch."),{type:"SwitchStatement",discriminant:e,cases:t}}parseTypeDefinition(){let e=this.consume(c.IDENTIFIER,"Expected type name.").value;this.consume(c.NEWLINE,"Expected newline after type name."),this.consume(c.INDENT,"Expected indentation for type fields.");let t=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let l;if(this.checkTypeAnnotation())l=this.parseTypeAnnotation();else if(this.isUserTypeFieldPrefix())for(this.advance();this.check(c.LBRACKET)&&this.peekNext()?.type===c.RBRACKET;)this.advance(),this.advance();let h=this.consume(c.IDENTIFIER,"Expected field name.").value,R=null;this.check(c.OPERATOR)&&this.peek().value==="="&&(this.advance(),R=this.parseExpression()),t.push({type:"VariableDeclaration",id:{type:"Identifier",name:h},init:R,kind:"let",typeAnnotation:l}),this.match(c.NEWLINE)}return this.consume(c.DEDENT,"Expected dedent after type definition."),{type:"TypeDefinition",name:e,fields:t}}parseFunctionDeclaration(){let e=this.consume(c.IDENTIFIER,"Expected function name.").value;this.consume(c.LPAREN,"Expected ( after function name.");let t=[];if(!this.check(c.RPAREN))do{let R;if(this.check(c.IDENTIFIER)){let v=this.peekNext();if((v?.type===c.IDENTIFIER||v?.value==="<"||this.checkTypeAnnotation())&&(this.checkTypeAnnotation()||v?.type===c.IDENTIFIER&&!["=",",",")"].includes(v.value)))try{let W=this.current;R=this.parseTypeAnnotation(),this.check(c.IDENTIFIER)||(this.current=W,R=void 0)}catch{R=void 0}}let N=this.consume(c.IDENTIFIER,"Expected parameter name.").value;t.push({type:"Identifier",name:N,typeAnnotation:R}),this.check(c.OPERATOR)&&this.peek().value==="="&&(this.advance(),this.parseExpression())}while(this.match(c.COMMA));this.consume(c.RPAREN,"Expected ) after parameters.");let l=this.consume(c.OPERATOR,"Expected =>");if(l.value!=="=>")throw this.error(l,"Expected => in function declaration.");let h;return this.match(c.NEWLINE)?h=this.parseBlock():h=this.parseExpression(),{type:"FunctionDeclaration",id:{type:"Identifier",name:e},params:t,body:h}}isUserTypeFieldPrefix(){if(!this.check(c.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===c.LBRACKET&&this.tokens[e+1]?.type===c.RBRACKET;)e+=2;return this.tokens[e]?.type===c.IDENTIFIER}isUserTypePrefix(){if(!this.check(c.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===c.LBRACKET&&this.tokens[e+1]?.type===c.RBRACKET;)e+=2;if(this.tokens[e]?.type!==c.IDENTIFIER)return!1;let t=this.tokens[e+1];return!t||t.type!==c.OPERATOR?!1:["=",":=","+=","-=","*=","/=","%="].includes(t.value)}parseVariableOrAssignment(){let e=this.tryParseLeadingTypeAnnotation(),t;if(this.match(c.LBRACKET)){let v=[];do{let W=this.consume(c.IDENTIFIER,"Expected identifier in tuple.").value;v.push({type:"Identifier",name:W})}while(this.match(c.COMMA));this.consume(c.RBRACKET,"Expected ]"),t=v}else{let v={type:"Identifier",name:this.consume(c.IDENTIFIER,"Expected identifier.").value};for(;this.match(c.DOT);){let W=this.consumeIdentifierLike("Expected property name after .").value;v={type:"MemberExpression",object:v,property:{type:"Identifier",name:W},computed:!1}}t=v}let l=this.consume(c.OPERATOR,"Expected = or :="),h=l.value,R=new Set(["+=","-=","*=","/=","%="]);if(h!=="="&&h!==":="&&!R.has(h))throw this.error(l,"Expected = or := in assignment.");let N=this.parseExpression();if(h===":="||R.has(h)||h==="="&&!Array.isArray(t)&&t.type==="MemberExpression")return{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:h===":="?":=":h==="="?"=":h,left:t,right:N}};if(!Array.isArray(t)&&t.type==="MemberExpression")throw this.error(this.peek(),"Invalid variable declaration with member expression.");return{type:"VariableDeclaration",id:t,init:N,kind:"let",typeAnnotation:e}}parseVariableDeclaration(e){let t=this.tryParseLeadingTypeAnnotation(),l=this.consume(c.IDENTIFIER,"Expected variable name.").value;this.consume(c.OPERATOR,"Expected =");let h=this.parseExpression();return{type:"VariableDeclaration",id:{type:"Identifier",name:l},init:h,kind:e,typeAnnotation:t}}parseQualifiedDeclarationList(e){let t=this.parseVariableDeclaration(e);if(!this.check(c.COMMA))return t;let l=[t];for(;this.match(c.COMMA);){let h=e;this.check(c.KEYWORD)&&["var","varip","const","let"].includes(this.peek().value)&&(h=this.advance().value),l.push(this.parseQualifiedListItem(h))}return{type:"BlockStatement",body:l}}parseQualifiedListItem(e){let t=this.tryParseLeadingTypeAnnotation(),l=this.consume(c.IDENTIFIER,"Expected variable name.").value,h=this.consume(c.OPERATOR,"Expected = or :="),R=h.value,N=new Set(["+=","-=","*=","/=","%="]);if(R!=="="&&R!==":="&&!N.has(R))throw this.error(h,"Expected = or := in assignment.");let v=this.parseExpression();return R===":="||N.has(R)?{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:R===":="?":=":R,left:{type:"Identifier",name:l},right:v}}:{type:"VariableDeclaration",id:{type:"Identifier",name:l},init:v,kind:e,typeAnnotation:t}}parseImportStatement(){let e=this.consume(c.STRING,"Expected library path string.").value,t;return(this.check(c.KEYWORD)||this.check(c.IDENTIFIER))&&this.peek().value==="as"&&(this.advance(),t=this.consume(c.IDENTIFIER,"Expected alias name.").value),{type:"ImportStatement",source:e,as:t}}parseExportDeclaration(){if(this.check(c.KEYWORD)){let e=this.peek().value;if(e==="type"){this.advance();let t=this.parseTypeDefinition();return t.export=!0,t}if(["var","varip","const","let"].includes(e)){this.advance();let t=this.parseVariableDeclaration(e);return t.export=!0,t}if(e==="method"){this.advance();let t=this.parseMethodDeclaration();return t.export=!0,t}}if(this.check(c.IDENTIFIER)&&this.peekNext()?.type===c.LPAREN&&this.isFunctionDeclaration()){let e=this.parseFunctionDeclaration();return e.export=!0,e}throw this.error(this.peek(),"Unexpected export target.")}parseMethodDeclaration(){let e=this.parseFunctionDeclaration();return e.isMethod=!0,e}parseTypeAnnotation(){let e=this.consume(c.IDENTIFIER,"Expected type name.").value,t;if(this.matchOperator("<")){t=[];do t.push(this.parseTypeAnnotation());while(this.match(c.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.")}for(;this.check(c.LBRACKET)&&this.peekNext()?.type===c.RBRACKET;)this.advance(),this.advance();return{type:"TypeAnnotation",name:e,arguments:t}}tryParseLeadingTypeAnnotation(){if(!this.checkTypeAnnotation()&&!this.isUserTypePrefix())return;let e=this.current;try{let t=this.parseTypeAnnotation();if(!this.check(c.IDENTIFIER)){this.current=e;return}return t}catch{this.current=e;return}}parsePrimary(){if(this.check(c.KEYWORD)&&this.peek().value==="if")return this.advance(),this.parseIfExpression();if(this.check(c.KEYWORD)&&this.peek().value==="switch"){this.advance();let e=this.parseSwitchStatement();return{type:"SwitchExpression",discriminant:e.discriminant,cases:e.cases}}if(this.match(c.NUMBER)){let e=this.previous();return this.withLocation({type:"Literal",value:Number(e.value),raw:e.value,kind:"number"},e)}if(this.match(c.STRING)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"string"},e)}if(this.match(c.BOOLEAN)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value==="true",raw:e.value,kind:"boolean"},e)}if(this.match(c.NA)){let e=this.previous();return this.withLocation({type:"Literal",value:null,raw:"na",kind:"na"},e)}if(this.match(c.COLOR)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"color"},e)}if(this.match(c.IDENTIFIER)){let e=this.previous();return this.withLocation({type:"Identifier",name:e.value},e)}if(this.match(c.LPAREN)){let e=this.parseExpression();return this.consume(c.RPAREN,"Expected ) after expression."),e}if(this.match(c.LBRACKET)){let e=this.previous(),t=[];if(!this.check(c.RBRACKET))do t.push(this.parseExpression());while(this.match(c.COMMA));return this.consume(c.RBRACKET,"Expected ] after array elements."),this.withLocation({type:"ArrayExpression",elements:t},e)}throw this.error(this.peek(),"Expect expression.")}parseIfExpression(){let e=[],t=this.parseExpression(),l=this.parseIfExpressionConsequent();for(e.push({type:"SwitchCase",test:t,consequent:l});this.check(c.KEYWORD)&&this.peek().value==="else";){if(this.advance(),this.check(c.KEYWORD)&&this.peek().value==="if"){this.advance();let R=this.parseExpression(),N=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:R,consequent:N});continue}let h=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:null,consequent:h});break}return{type:"SwitchExpression",discriminant:void 0,cases:e}}parseIfExpressionConsequent(){return this.match(c.NEWLINE)?this.parseBlock():this.parseExpression()}isFunctionDeclaration(){let e=this.current+1;if(this.tokens[e].type!==c.LPAREN)return!1;for(;e<this.tokens.length&&this.tokens[e].type!==c.RPAREN;)e++;return e>=this.tokens.length?!1:(e++,this.tokens[e]?.value==="=>")}};var jt=1e6;function Gt(e){if(e.length>1e6)throw new Error(`Input too large: ${e.length} characters exceeds maximum of ${jt}`)}function st(e){return Gt(e),new Xn(new Kn(e).tokenize()).parse()}var me=()=>{throw Error("Unsupported or invalid Pine subset syntax")},Qn=new Map([["or",1],["and",2],["==",3],["!=",3],[">",4],["<",4],[">=",4],["<=",4],["+",5],["-",5],["*",6],["/",6],["%",6]]),ke=e=>({type:"Identifier",name:e}),bt=(e,t)=>({type:"Literal",value:e,kind:t}),At=/[ \t]+|\/\/[^\n]*|\n|[A-Za-z_][A-Za-z0-9_]*|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|"(?:[^"\\\n]|\\["\\])*"|'(?:[^'\\\n]|\\['\\])*'|#[0-9a-fA-F]{8}(?![0-9a-fA-F])|#[0-9a-fA-F]{6}(?![0-9a-fA-F])|=>|:=|\+=|-=|\*=|\/=|%=|==|!=|>=|<=|[()+*/%.,?=:<>\[\]-]/gy;function er(e){let t=0,l=!0,h=0,R=[];for(;t<e.length;){At.lastIndex=t;let N=At.exec(e);N||me();let v=N[0];if(t=At.lastIndex,/^[ \t]/.test(v)){l&&(h+=v.replace(/\t/g,"    ").length);continue}if(!v.startsWith("//")){if(v===`
`){R.push(v),l=!0,h=0;continue}l&&(h&&R.push("INDENT:"+h),l=!1),R.push(v),R.length>4096&&me()}}return R}function tr(e){let t=er(e),l=[],h=0,R=0,N=()=>t[h],v=()=>t[h++],W=O=>N()===O&&(++h,!0),z=O=>{W(O)||me()},Se=[":=","+=","-=","*=","/=","%="],ne=O=>typeof O=="string"&&/^[A-Za-z_][A-Za-z0-9_]*$/.test(O)&&!["if","for","while","switch","var","varip","let","const","import","export","type","method","return","and","or","not","true","false","na"].includes(O);function _e(){let O=v();if(O==="("){let A=K();return z(")"),A}if(O==="["){let A=[];do A.push(K()),A.length>8&&me();while(W(","));return z("]"),{type:"ArrayExpression",elements:A}}if(O==="switch"){let A=N()===`
`?null:K(),Z=[];for(;N()===`
`&&t[h+1]==="INDENT:4";){v(),v();let F=N()==="=>"?null:K();z("=>"),Z.push({type:"SwitchCase",test:F,consequent:K()}),Z.length>16&&me()}return Z.length||me(),{type:"SwitchExpression",...A?{discriminant:A}:{},cases:Z}}if(["not","+","-"].includes(O))return{type:"UnaryExpression",operator:O,argument:K(7),prefix:!0};if(typeof O=="string"&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(O))return bt(O,"color");if(O==="true"||O==="false")return bt(O==="true","boolean");if(O==="na"&&N()!=="(")return bt(null,"na");if(O==="na"&&N()==="(")return ke(O);if(typeof O=="string"&&/^(?:\d|\.\d)/.test(O)){let A=Number(O);return Number.isFinite(A)||me(),bt(A,"number")}if(typeof O=="string"&&/^["']/.test(O))return bt(O.slice(1,-1).replace(/\\(["'\\])/g,"$1"),"string");if(ne(O))return ke(O);me()}function K(O=0){++R>40&&me();let A=_e();for(;;){if(W(".")){let re=v();ne(re)||me(),A={type:"MemberExpression",object:A,property:ke(re),computed:!1};continue}if(W("[")){let re=K();z("]"),A={type:"MemberExpression",object:A,property:re,computed:!0};continue}let Z;if(A.type==="MemberExpression"&&!A.computed&&["array","matrix","map"].includes(A.object.name)&&A.property.name==="new"&&N()==="<"){v();let re=[],U=A.object.name==="map"?2:1;for(let Q=0;Q<U;Q++){Q&&z(",");let x=v();["float","int","bool","string"].includes(x)||me(),re.push(x)}z(">"),N()!=="("&&me(),Z=re.map(Q=>({type:"TypeAnnotation",name:Q}))}if(W("(")){let re=[];if(!W(")"))for(;;){if(ne(N())&&t[h+1]==="="){let U=ke(v());z("="),re.push({type:"AssignmentExpression",operator:"=",left:U,right:K()})}else re.push(K());if(W(")"))break;z(",")}A={type:"CallExpression",callee:A,arguments:re,...Z?{typeArguments:Z}:{}};continue}let F=N(),q=Qn.get(F);if(q===void 0||q<O)break;v(),A={type:"BinaryExpression",operator:F,left:A,right:K(q+1)}}if(O===0&&W("?")){let Z=K();z(":"),A={type:"ConditionalExpression",test:A,consequent:Z,alternate:K()}}return R--,A}function fe(O){if(O>16&&me(),W("if")){let A=K(),Z=ae(O+4),F=null,q=h;return W(`
`)&&(O===0||W("INDENT:"+O))&&W("else")?F=ae(O+4):h=q,{type:"IfStatement",test:A,consequent:Z,...F?{alternate:F}:{}}}if(W("for")){let A;if(W("[")){let U=v();z(",");let Q=v();z("]"),(!ne(U)||!ne(Q)||U===Q)&&me(),A=[ke(U),ke(Q)]}else{let U=v();ne(U)||me(),A=ke(U)}if(W("in"))return{type:"ForInStatement",left:A,right:K(),body:ae(O+4)};Array.isArray(A)&&me();let Z=A.name;z("=");let F=K();z("to");let q=K(),re=W("by")?K():null;return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:ke(Z),right:F},test:{type:"BinaryExpression",operator:"<=",left:ke(Z),right:q},...re?{update:re}:{},body:ae(O+4)}}if(W("while"))return{type:"WhileStatement",test:K(),body:ae(O+4)};me()}function ae(O,A=!1){O>16&&me();let Z=[];for(;N()===`
`&&t[h+1]==="INDENT:"+O;){v(),v();let F;if(["if","for","while"].includes(N())&&!A)F=fe(O);else if(ne(N())&&Se.includes(t[h+1])){let q=v();F={type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:v(),left:ke(q),right:K()}}}else if(ne(N())&&t[h+1]==="="){let q=v();z("="),F={type:"VariableDeclaration",id:ke(q),init:K(),kind:"let"}}else{let q=K();!A&&(q.type!=="CallExpression"||!["array","table","line","box","label","strategy","runtime"].includes(q.callee?.object?.name))&&me(),F={type:"ExpressionStatement",expression:q}}Z.push(F),Z.length>16&&me()}return Z.length||me(),{type:"BlockStatement",body:Z}}for(;h<t.length;)if(!W(`
`)){if(W("type")){let O=v();ne(O)||me();let A=[];for(;N()===`
`&&t[h+1]==="INDENT:4";){v(),v();let Z=v();["float","int","bool","string"].includes(Z)||me();let F=v();ne(F)||me();let q=W("=")?K():null;A.push({type:"VariableDeclaration",id:ke(F),init:q,kind:"let",typeAnnotation:{type:"TypeAnnotation",name:Z}}),A.length>8&&me()}A.length||me(),l.push({type:"TypeDefinition",name:O,fields:A})}else if(W("method")){let O=v();ne(O)||me(),z("(");let A=v(),Z=v();(!ne(A)||!ne(Z))&&me(),z(")"),z("=>"),z(`
`),z("INDENT:4");let F=K();l.push({type:"FunctionDeclaration",id:ke(O),params:[{...ke(Z),typeAnnotation:{type:"TypeAnnotation",name:A}}],body:{type:"BlockStatement",body:[{type:"ExpressionStatement",expression:F}]},isMethod:!0})}else if(["if","for","while"].includes(N()))l.push(fe(0));else if(W("[")){let O=[];do{let A=v();ne(A)||me(),O.push(ke(A)),O.length>8&&me()}while(W(","));z("]"),z("="),l.push({type:"VariableDeclaration",id:O,init:K(),kind:"let"})}else if(ne(N())&&ne(t[h+1])&&t[h+2]==="="){let O=v(),A=v();z("="),l.push({type:"VariableDeclaration",id:ke(A),init:K(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:O}})}else if(N()==="array"&&t[h+1]==="<"){v(),z("<");let O=v();["float","int","bool","string"].includes(O)||me(),z(">");let A=v();ne(A)||me(),z("="),l.push({type:"VariableDeclaration",id:ke(A),init:K(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:O}]}})}else if(["var","varip"].includes(N())){let O=v(),A;if(W("array")){z("<");let F=v();["float","int","bool","string"].includes(F)||me(),z(">"),A={type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:F}]}}else ne(N())&&ne(t[h+1])&&(A={type:"TypeAnnotation",name:v()});let Z=v();ne(Z)||me(),z("="),l.push({type:"VariableDeclaration",id:ke(Z),init:K(),kind:O,...A?{typeAnnotation:A}:{}})}else if(ne(N())&&Se.includes(t[h+1])){let O=v(),A=v();l.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:A,left:ke(O),right:K()}})}else if(ne(N())&&t[h+1]==="="){let O=v();z("="),l.push({type:"VariableDeclaration",id:ke(O),init:K(),kind:"let"})}else{let O=h,A=[],Z=null;if(ne(N())&&t[h+1]==="("){let F=v();v();let q=!0;if(!W(")"))for(;;){if(!ne(N())){q=!1;break}let re=v();if(ne(N())){if(!["float","int","bool","string"].includes(re)){q=!1;break}A.push({...ke(v()),typeAnnotation:{type:"TypeAnnotation",name:re}})}else A.push(ke(re));if(A.length>8){q=!1;break}if(W(")"))break;if(!W(",")){q=!1;break}}q&&W("=>")&&(Z={type:"FunctionDeclaration",id:ke(F),params:A,body:N()===`
`?ae(4,!0):K()})}if(Z)l.push(Z);else{h=O;let F=K();W(":=")?((F.type!=="MemberExpression"||F.computed)&&me(),l.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:":=",left:F,right:K()}})):W("=>")?((F.type!=="CallExpression"||F.callee.type!=="Identifier"||F.arguments.some(q=>q.type!=="Identifier")||F.arguments.length>8)&&me(),l.push({type:"FunctionDeclaration",id:F.callee,params:F.arguments,body:N()===`
`?ae(4,!0):K()})):l.push({type:"ExpressionStatement",expression:F})}}h<t.length&&z(`
`),l.length>128&&me()}return l}function mt(e,t){let l=R=>JSON.stringify(R,(N,v)=>["loc","start","end","raw"].includes(N)?void 0:v),h=R=>Array.isArray(R)?R.map(h):R&&typeof R=="object"?Object.fromEntries(Object.keys(R).filter(N=>!["loc","start","end","raw"].includes(N)).sort().map(N=>[N,h(R[N])])):R;l(h(tr(e)))!==l(h(t.body))&&me()}var nr=/^[ \t]*\/\/[ \t]*@version[ \t]*=[ \t]*(\d+)[ \t]*$/gm;function xt(e){return String(e??"").replace(/\r\n?/g,`
`).replace(nr,"//@version=$1")}var Ht=/^[A-Za-z_][A-Za-z0-9_]{0,63}\/[A-Za-z_][A-Za-z0-9_]{0,63}\/[1-9][0-9]{0,8}$/;function St(e,{historical:t=!1}={}){return Array.isArray(e)&&e.length<=(t?32:8)&&new Set(e.map(l=>l?.id)).size===e.length&&e.every(l=>l&&typeof l=="object"&&Object.keys(l).length===2&&typeof l.id=="string"&&(t?/^[A-Za-z_][A-Za-z0-9_-]{0,63}\/[A-Za-z_][A-Za-z0-9_]{0,63}\/[1-9][0-9]{0,8}$/.test(l.id):Ht.test(l.id))&&typeof l.source=="string"&&l.source.length>0&&l.source.length<=(t?131072:16384))&&e.reduce((l,h)=>l+h.source.length,0)<=(t?524288:32768)}function _t(e){if(typeof e!="string"||e.length>16384)throw Error("Invalid Pine source size");let t=e.replace(/\r\n?/g,`
`).split(`
`),l=[],h=new Set;return{code:t.map(N=>{if(!/^\s*import\b/.test(N))return N;let v=/^import\s+([A-Za-z_][A-Za-z0-9_]*\/[A-Za-z_][A-Za-z0-9_]*\/[1-9][0-9]*)(?:\s+as\s+([A-Za-z_][A-Za-z0-9_]*))?\s*(?:\/\/.*)?$/.exec(N);if(!v||!Ht.test(v[1])||l.length>=8)throw Error("Invalid Pine import");let W=v[2]??v[1].split("/")[1];if(h.has(W))throw Error("Duplicate Pine library alias");return h.add(W),l.push({id:v[1],alias:W}),""}).join(`
`),imports:l}}function Kt(e){let{code:t,imports:l}=_t(e.source.trimStart()),h=t.split(`
`);if(!/^\/\/@version=[56]\s*$/.test(h[0]))throw Error("Pine library version required");let R=h.findIndex((v,W)=>W>0&&!/^\s*(?:\/\/.*)?$/.test(v));if(R<0||!/^library\(\s*"[^"\\\n]{1,120}"\s*(?:,\s*overlay\s*=\s*(?:true|false)\s*)?\)\s*$/.test(h[R]))throw Error("Invalid Pine library declaration");h[R]='indicator("Library")';let N=new Set;for(let v=R+1;v<h.length;v++){if(!/^export\b/.test(h[v]))continue;let W=/^export\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(h[v]);if(!W||N.has(W[1]))throw Error("Invalid library export");N.add(W[1]),h[v]=h[v].replace(/^export\s+/,"")}if(!N.size)throw Error("Library has no supported exports");return{code:h.join(`
`),imports:l,exports:N}}var le=Number.isFinite,ht=["open","high","low","close","volume"],o=e=>{throw Error(e)},V=e=>e?.type==="Identifier"?e.name:null,Fe=e=>e?.type==="MemberExpression"&&!e.computed?V(e.object)+"."+V(e.property):null,Me=e=>V(e)||Fe(e),be=e=>e?.type==="Literal"?e.value:o("Literal argument required"),Be=e=>le(e)?e:NaN,gt=["float","int","bool","string"],He=(e,t)=>e==="float"?typeof t=="number":e==="int"?typeof t=="number"&&(Number.isNaN(t)||Number.isSafeInteger(t)):e==="bool"?typeof t=="boolean":e==="string"?typeof t=="string"&&t.length<=120:!1,Te=(e,t)=>le(e)&&le(t),Qe={"+":(e,t)=>Te(e,t)||typeof e=="string"&&typeof t=="string"&&(e+t).length<=120?e+t:NaN,"-":(e,t)=>Te(e,t)?e-t:NaN,"*":(e,t)=>Te(e,t)?e*t:NaN,"/":(e,t)=>Te(e,t)&&t!==0?e/t:NaN,"%":(e,t)=>Te(e,t)&&t!==0?e%t:NaN,">":(e,t)=>Te(e,t)&&e>t,"<":(e,t)=>Te(e,t)&&e<t,">=":(e,t)=>Te(e,t)&&e>=t,"<=":(e,t)=>Te(e,t)&&e<=t,"==":(e,t)=>(Te(e,t)||typeof e=="boolean"&&typeof t=="boolean"||typeof e=="string"&&typeof t=="string")&&e===t,"!=":(e,t)=>(Te(e,t)||typeof e=="boolean"&&typeof t=="boolean"||typeof e=="string"&&typeof t=="string")&&e!==t,and:(e,t)=>Ce(e)&&Ce(t),or:(e,t)=>Ce(e)||Ce(t)};function Ce(e){return typeof e!="boolean"&&o("Boolean condition required"),e}function Yt(e){return(!Number.isInteger(e)||e<1||e>500)&&o("Length must be an integer between 1 and 500"),e}function et(e,t,l){let h=[],R=[],N=NaN;for(let v of e){if(le(v)){if(R.push(v),R.length>t&&R.shift(),l==="ema"&&le(N))N+=2/(t+1)*(v-N);else if(l==="rma"&&le(N))N+=(v-N)/t;else if(R.length===t){let W=R.reduce((z,Se)=>z+Se,0)/t;["sma","rma","ema"].includes(l)&&(N=W),l==="wma"&&(N=R.reduce((z,Se,ne)=>z+Se*(ne+1),0)/(t*(t+1)/2)),l==="stdev"&&(N=Math.sqrt(R.reduce((z,Se)=>z+(Se-W)**2,0)/t))}}h.push(N)}return h}var rr=/^\/\/@version=(5|6)[ \t]*\n/;function ct(e,t,{interval:l,now:h=Date.now(),alertReplay:R=!1,contexts:N=[],symbol:v,libraries:W=[],workspaceHistory:z=!1}={}){let Se=z?2e4:2e3;(typeof e!="string"||e.length>16384||!Array.isArray(t)||t.length<1||t.length>Se)&&o("Invalid input size"),St(W)||o("Invalid Pine library source pack");let ne=xt(e).trimStart().replace(/^(?:(?:[ \t]*\/\/(?![ \t]*@version\b)[^\n]*|[ \t]*)\n)+/,""),{code:_e,imports:K}=_t(ne),fe=rr.exec(_e);(!fe||/^\s*\/\/\s*@version\b/m.test(_e.slice(fe[0].length)))&&o("Pine v5 or v6 required");let ae=st(_e);mt(_e,ae),(ae?.type!=="Program"||!ae.body?.length||ae.body.length>128)&&o("Invalid program");let O=ae.body[0]?.expression;(O?.type!=="CallExpression"||V(O.callee)!=="indicator")&&o("Only indicator declarations are supported");let A=fe[1]==="6",Z=null,F=new Set,q={line:50,box:50,label:50},re=["title","shorttitle","overlay"];for(let[i,a]of O.arguments.entries()){let P=a.type==="AssignmentExpression"&&a.operator==="=";!P&&i>=re.length&&o("Unsupported indicator option");let b=P?V(a.left):re[i];(!b||F.has(b))&&o("Unsupported indicator option");let I=be(P?a.right:a),C=/^max_(lines|boxes|labels)_count$/.exec(b);C?((!Number.isSafeInteger(I)||I<1||I>500)&&o("Drawing count limit"),q[{lines:"line",boxes:"box",labels:"label"}[C[1]]]=I):b==="title"||b==="shorttitle"?(typeof I!="string"||I.length>120)&&o("Unsupported indicator option"):b==="precision"?((!Number.isSafeInteger(I)||I<0||I>16)&&o("Unsupported indicator option"),Z=I):(!["overlay","dynamic_requests"].includes(b)||typeof I!="boolean")&&o("Unsupported indicator option"),F.add(b),b==="dynamic_requests"&&(A=I)}F.has("title")||o("Only indicator declarations are supported");let U=t.length,Q=i=>Array(U).fill(i),x=new Map;for(let i of ht)x.set(i,t.map(a=>Be(a[i])));x.set("hl2",t.map(i=>(i.high+i.low)/2)),x.set("hlc3",t.map(i=>(i.high+i.low+i.close)/3)),x.set("ohlc4",t.map(i=>(i.open+i.high+i.low+i.close)/4)),x.set("bar_index",t.map((i,a)=>a)),x.set("time",t.map(i=>i.openTime));let B=i=>t.map((a,P)=>P?Math.max(a.high-a.low,Math.abs(a.high-t[P-1].close),Math.abs(a.low-t[P-1].close)):i?a.high-a.low:NaN),J=t.map(i=>Number.isSafeInteger(i.openTime)&&i.openTime%864e5===0);function ce(i,a=J){let P=NaN,b=NaN,I=!1;return i.map((C,S)=>{let $=Be(C),f=Be(t[S].volume),M=a[S];if(Number.isNaN($))return NaN;if(M===!0||typeof M=="number"&&le(M)&&M!==0)P=$*f,b=f,I=!0;else if(I)P+=$*f,b+=f;else return NaN;return Be(P/b)})}let se=new Map,ee=[],ue=[],pe=new Map,ge=new Map,ve=new Map,ye=new Map,xe=new Map,it=new Map,we=new Map,Ge=0,De=new Map;function ze(i,a=0,P={left:512}){(!i||a>24||--P.left<0)&&o("Context expression exceeds limit");let b=I=>ze(I,a+1,P);if(i.type==="Identifier"&&[...ht,"hl2","hlc3","ohlc4","bar_index"].includes(i.name))return i.name;if(i.type==="Identifier"&&De.has(i.name))return"("+b(De.get(i.name))+")";if(i.type==="Literal"&&le(i.value)&&typeof i.value=="number")return String(i.value);if(i.type==="UnaryExpression"&&["+","-"].includes(i.operator))return"("+i.operator+b(i.argument)+")";if(i.type==="BinaryExpression"&&["+","-","*","/","%"].includes(i.operator))return"("+b(i.left)+i.operator+b(i.right)+")";if(i.type==="MemberExpression"&&i.computed&&Number.isInteger(be(i.property))&&i.property.value>=0&&i.property.value<=2e3)return"("+b(i.object)+")["+i.property.value+"]";if(i.type==="CallExpression"&&["ta.sma","ta.ema","ta.rma","ta.wma","ta.stdev","ta.rsi","ta.change","ta.atr","ta.roc","ta.cci","ta.highest","ta.lowest","ta.stoch","ta.vwma","ta.variance","ta.dev","ta.linreg","ta.mom","ta.cum","math.sum","math.abs","math.sqrt","math.log","math.min","math.max","math.avg","math.pow","nz"].includes(Me(i.callee)))return Me(i.callee)+"("+i.arguments.map(b).join(",")+")";o("Unsupported higher timeframe expression; use numeric OHLCV and supported TA")}function ut(i,a){(!Number.isSafeInteger(l)||l<=0||i<=l||i%l||t.some((M,T)=>M.openTime%l||T&&M.openTime!==t[T-1].openTime+l))&&o("Higher timeframe requires aligned continuous base bars and a larger divisible interval");let P=ze(a),b=i+":"+P;if(se.has(b))return se.get(b);let I=null,C=[],S=[];for(let M of t){let T=M.openTime,D=Math.floor(T/i)*i;!I||I.openTime!==D?I={openTime:D,first:T,open:M.open,high:M.high,low:M.low,close:M.close,volume:M.volume}:(I.high=Math.max(I.high,M.high),I.low=Math.min(I.low,M.low),I.close=M.close,I.volume+=M.volume),I.first===D&&T+l===D+i&&T+l<=h&&C.push({...I}),S.push(C.length-1)}let $=C.length?ct("//@version="+fe[1]+`
indicator("Higher context")
plot(`+P+")",C,{interval:i,now:h}).plots[0].points.map(M=>M.value===null?NaN:M.value):[],f=S.map(M=>M<0?NaN:$[M]);return se.set(b,f),f}function Nt(i,a,P){(!Number.isSafeInteger(l)||l<=0||a<l||a%l||t.some(L=>L.openTime%l))&&o("Unsupported external timeframe alignment");let b=N.filter(L=>L.symbol===i&&L.interval===a);b.length!==1&&o("External market context not supplied");let I=b[0].candles,C=b[0].reference===!0&&i==="CBOE:VIX"&&a===864e5;(!Array.isArray(I)||!I.length||I.length>Se||I.some((L,r)=>!Number.isSafeInteger(L.openTime)||L.openTime%a||r&&(C?L.openTime<=I[r-1].openTime:L.openTime!==I[r-1].openTime+a)||(C?ht.filter(m=>m!=="volume"):ht).some(m=>!le(L[m]))))&&o("Invalid external market context");let S=ze(P),$="external:"+JSON.stringify([i,a,S]);if(se.has($))return se.get($);let f=I.filter(L=>L.openTime+a<=h),M=f.length?ct("//@version="+fe[1]+`
indicator("External context")
plot(`+S+")",f,{interval:a,now:h}).plots[0].points.map(L=>L.value===null?NaN:L.value):[],T=-1,D=t.map(L=>{let r=Math.min(h,L.openTime+l);for(;T+1<f.length&&f[T+1].openTime+a<=r;)T++;return T<0||!C&&r>=f[T].openTime+2*a?NaN:M[T]});return se.set($,D),D}function Re(i,a,P){(!Number.isSafeInteger(l)||!Number.isSafeInteger(a)||a>=l||l%a||t.some(D=>D.openTime%l))&&o("Invalid lower timeframe alignment");let b=N.filter(D=>D.symbol===i&&D.interval===a);b.length!==1&&o("Lower timeframe context not supplied");let I=b[0].candles;(!Array.isArray(I)||!I.length||I.length>Se||I.some((D,L)=>!Number.isSafeInteger(D.openTime)||D.openTime%a||L&&D.openTime!==I[L-1].openTime+a||ht.some(r=>!le(D[r]))))&&o("Invalid lower timeframe context");let C=ze(P),S="lower:"+JSON.stringify([i,a,C]);if(se.has(S))return se.get(S);let $=I.filter(D=>D.openTime+a<=h),f=$.length?ct("//@version="+fe[1]+`
indicator("Lower context")
plot(`+C+")",$,{interval:a,now:h}).plots[0].points.map(D=>D.value===null?NaN:D.value):[],M=0,T=t.map(D=>{let L=Math.min(h,D.openTime+l),r=[];for(;M<$.length&&$[M].openTime<D.openTime;)M++;for(;M<$.length&&$[M].openTime+a<=L;)r.push(f[M++]),r.length>2e3&&o("Intrabar capacity exceeded");return r});return Ge+=T.reduce((D,L)=>D+L.length,0),Ge>262144&&o("Collection history budget exceeded"),se.set(S,T),T}let $e={1:6e4,5:3e5,15:9e5,30:18e5,60:36e5,240:144e5,D:864e5,"1D":864e5};function Ue(i,a){i.length!==3&&o("Only explicit lower timeframe requests supported");let P=Ye(i[0],"symbol"),b=Ye(i[1],"timeframe"),I=new Map;return P.map((C,S)=>{let $=C??v,f=b[S],M=$e[f],T=JSON.stringify([$,M]);return(!$||!Object.hasOwn($e,f))&&o("Unknown lower timeframe context"),I.has(T)||(I.size>=4&&o("Context selector exceeds four contexts"),I.set(T,Re($,M,a))),I.get(T)[S]})}function Ye(i,a,P=0){if((P>12||!i)&&o("Context selector complexity exceeded"),a==="symbol"&&Fe(i)==="syminfo.tickerid")return Q(null);if(i.type==="Literal"&&typeof i.value=="string"&&i.value.length<=120&&i.value)return Q(i.value);if(i.type==="Identifier"&&we.has(i.name)){let b=we.get(i.name);return b.kind!==a&&o("Wrong context input type"),Q(b.value)}if(i.type==="ConditionalExpression"&&A){let b=he(i.test,{stateful:!1}),I=Ye(i.consequent,a,P+1),C=Ye(i.alternate,a,P+1);return b.map((S,$)=>Ce(S)?I[$]:C[$])}o("Unsupported context selector")}let pt=0;function he(i,{stateful:a=!0,depth:P=0,scope:b=x,funcs:I=pe,active:C=null}={}){(!i||++pt>512||P>32)&&o("Unsupported expression complexity");let S=(n,s=a,u=C)=>he(n,{stateful:s,depth:P+1,scope:b,funcs:I,active:u});if(i.type==="Literal"){if(i.kind==="na")return Q(NaN);if(typeof i.value=="number"&&le(i.value)||typeof i.value=="boolean"||typeof i.value=="string"&&i.value.length<=120)return Q(i.value);o("Unsupported literal")}if(i.type==="Identifier")return b.has(i.name)||o("Unknown identifier: "+i.name),b.get(i.name);if(i.type==="MemberExpression"&&!i.computed){let n=xe.get(V(i.object));if(n&&b===x){let u=n.fields.get(V(i.property));return u||o("Unknown object field"),u}let s=b.get(V(i.object)+"."+V(i.property));if(s)return s}if(Fe(i)==="ta.vwap")return a||o("Conditionally evaluated TA unsupported"),ce(x.get("hlc3"));if(Fe(i)==="ta.tr")return a||o("Conditionally evaluated TA unsupported"),B(!1);if(i.type==="MemberExpression"&&i.computed){let n=be(i.property);(!Number.isInteger(n)||n<0||n>2e3)&&o("Only literal history offsets supported");let s=S(i.object,a,null);return s.map((u,d)=>d>=n?s[d-n]:NaN)}if(i.type==="UnaryExpression"){let n=S(i.argument);if(i.operator==="-")return n.map(s=>-Be(s));if(i.operator==="+")return n.map(Be);if(i.operator==="not")return n.map((s,u)=>C&&!C[u]?!1:!Ce(s));o("Unsupported unary operator")}if(i.type==="BinaryExpression"){Object.hasOwn(Qe,i.operator)||o("Unsupported operator");let n=S(i.left),s=S(i.right,!["and","or"].includes(i.operator)&&a);return n.map((u,d)=>C&&!C[d]?NaN:Qe[i.operator](u,s[d]))}if(i.type==="SwitchExpression"){let n=i.discriminant?S(i.discriminant):null,s=i.cases;(!s.length||s.length>16||s.some((d,y)=>d.test===null&&y!==s.length-1))&&o("Invalid switch cases");let u=s.map(d=>({test:d.test?S(d.test,!1):null,value:S(d.consequent,!1)}));return Array.from({length:U},(d,y)=>{for(let E of u)if(!E.test||(n?Qe["=="](n[y],E.test[y]):Ce(E.test[y])))return E.value[y];return NaN})}if(i.type==="ConditionalExpression"){let n=S(i.test),s=n.map((E,j)=>(!C||C[j])&&Ce(E)),u=n.map((E,j)=>(!C||C[j])&&!Ce(E)),d=S(i.consequent,!1,s),y=S(i.alternate,!1,u);return n.map((E,j)=>C&&!C[j]?NaN:s[j]?d[j]:y[j])}i.type!=="CallExpression"&&o("Unsupported expression "+i.type);let $=Me(i.callee),f=i.arguments;if(i.callee?.type==="MemberExpression"&&!i.callee.computed&&xe.has(V(i.callee.object))){(b!==x||f.length)&&o("Unsupported object method arguments");let n=xe.get(V(i.callee.object)),s=it.get(n.type+"."+V(i.callee.property));s||o("Unknown numeric object method");let u=new Map(s.scope);for(let[d,y]of n.fields)u.set(s.receiver+"."+d,y);return he(s.body,{stateful:a,depth:P+1,scope:u,funcs:s.funcs,active:C})}if(I.has($))return Y(I.get($),f,{stateful:a,depth:P,scope:b,funcs:I,active:C},!1);if($==="request.security"){let n=$e;(!a||b!==x||f.length!==3)&&o("Only explicit offline numeric contexts with default lookahead_off are supported");let s=Ye(f[0],"symbol"),u=Ye(f[1],"timeframe"),d=new Map;return s.map((y,E)=>{let j=u[E];Object.hasOwn(n,j)||o("Unsupported context timeframe");let w=JSON.stringify([y,j]);if(!d.has(w)){d.size>=4&&o("Context selector exceeds four contexts");let _=n[j];d.set(w,_<l?Re(y??v,_,f[2]).map(te=>te.length?te.at(-1):NaN):y===null||y===v?_===l?(ze(f[2]),S(f[2])):ut(_,f[2]):Nt(y,_,f[2]))}return d.get(w)[E]})}let M=V(i.callee?.object),T=V(i.callee?.property);if(M&&ge.has(b===x?M:b.get("@ref:"+M))&&["size","get","sum","avg","min","max","first","last"].includes(T))return he({type:"CallExpression",callee:{type:"MemberExpression",object:{type:"Identifier",name:"array"},property:{type:"Identifier",name:T},computed:!1},arguments:[{type:"Identifier",name:M},...f]},{stateful:a,depth:P+1,scope:b,funcs:I,active:C});if($?.startsWith("map.")||$?.startsWith("matrix.")){a||o("Collection reads require unconditional evaluation");let n=ve.get(b===x?V(f[0]):b.get("@ref:"+V(f[0]))),[s,u]=$.split(".");if((!n||n.ns!==s)&&o("Unknown collection"),s==="map"){if(u==="size"&&f.length===1)return n.snapshots.map(y=>y.size);(!["get","contains"].includes(u)||f.length!==2)&&o("Unsupported map read");let d=S(f[1]);return d.some(y=>!He(n.keyType,y)||typeof y=="number"&&!le(y))&&o("Invalid map key"),n.snapshots.map((y,E)=>{let j=d[E];if(u==="contains")return y.has(j);if(y.has(j))return y.get(j);if(["float","int"].includes(n.valueType))return NaN;if(n.valueType==="bool"&&fe[1]==="6")return!1;o("Missing nonnumeric map value")})}if(u==="rows"&&f.length===1)return Q(n.rows);if(u==="columns"&&f.length===1)return Q(n.cols);if(u==="get"&&f.length===3){let d=S(f[1]),y=S(f[2]);return n.snapshots.map((E,j)=>{let w=d[j],_=y[j];return(!Number.isSafeInteger(w)||!Number.isSafeInteger(_)||w<0||w>=n.rows||_<0||_>=n.cols)&&o("Matrix index out of bounds"),E[w*n.cols+_]})}if(["sum","avg","min","max"].includes(u)&&f.length===1&&["float","int"].includes(n.valueType))return n.snapshots.map(d=>{let y=d.filter(le);if(!y.length)return NaN;if(u==="min"||u==="max")return Math[u](...y);let E=y.reduce((j,w)=>j+w,0);return u==="avg"?E/y.length:E});o("Unsupported matrix read")}if($?.startsWith("array.")){!a&&!C&&o("Array reads require a conditional mask or unconditional evaluation");let n=ge.get(b===x?V(f[0]):b.get("@ref:"+V(f[0]))),s=$.slice(6);n||o("Unknown array");let{snapshots:u,type:d}=n,y=s==="get"&&f.length===2?S(f[1]):null;return!y&&(f.length!==1||!["size","sum","avg","min","max","first","last"].includes(s))&&o("Unsupported numeric array read"),u.map((E,j)=>{if(C&&!C[j])return NaN;if(s==="size")return E.length;if(s==="get"){let _=y[j];return(!Number.isSafeInteger(_)||_<0||_>=E.length)&&o("Array index out of bounds"),E[_]}if(s==="first"||s==="last")return E.length||o("Empty array access"),s==="first"?E[0]:E.at(-1);["int","float"].includes(d)||o("Numeric array operation requires numeric elements");let w=E.filter(le);if(!w.length)return NaN;if(s==="sum"||s==="avg"){let _=w.reduce((te,oe)=>te+oe,0);return s==="sum"?_:_/w.length}return s==="min"?Math.min(...w):Math.max(...w)})}if($==="str.tostring"&&f.length===1)return S(f[0]).map(n=>typeof n=="number"?le(n)?String(n):"NaN":String(n));if($==="str.length"&&f.length===1)return S(f[0]).map((n,s)=>C&&!C[s]?NaN:(typeof n!="string"&&o("String required"),n.length));if(["int","float"].includes($)&&f.length===1)return S(f[0]).map((n,s)=>C&&!C[s]?NaN:(typeof n!="number"&&o("Numeric cast requires number"),$==="int"?Math.trunc(n):n));if($==="input.source"){let n=V(f[0]);if((![...ht,"hl2","hlc3","ohlc4"].includes(n)||f.length>2)&&o("Input source requires a built-in OHLCV source"),f.length===2){let u=f[1];typeof be(u.type==="AssignmentExpression"&&u.operator==="="&&V(u.left)==="title"?u.right:u)!="string"&&o("Invalid input source title")}return x.get(n)}if(["input.int","input.float","input.bool"].includes($)){let n=be(f[0]);($==="input.bool"?typeof n!="boolean":!le(n)||$==="input.int"&&!Number.isInteger(n))&&o("Invalid input default");let s=new Set;for(let u of f.slice(1)){if(u.type==="Literal"&&typeof u.value=="string"&&!s.has("title")){s.add("title");continue}(u.type!=="AssignmentExpression"||u.operator!=="=")&&o("Unsupported input option");let d=V(u.left),y=be(u.right);(s.has(d)||!["title","minval","maxval","step","group","inline","tooltip","confirm"].includes(d)||(d==="confirm"?typeof y!="boolean":["title","group","inline","tooltip"].includes(d)?typeof y!="string"||y.length>240:!le(y)))&&o("Unsupported input option"),s.add(d),(d==="minval"&&n<y||d==="maxval"&&n>y||d==="step"&&y<=0)&&o("Invalid input range")}return Q(n)}if($==="na"&&f.length===1)return S(f[0]).map(n=>typeof n=="number"&&!le(n));if($==="nz"&&(f.length===1||f.length===2)){let n=S(f[0]),s=f.length===2?S(f[1]):Q(0);return n.map((u,d)=>le(u)?u:Be(s[d]))}let D={abs:Math.abs,sqrt:Math.sqrt,log:Math.log,log10:Math.log10,exp:Math.exp,ceil:Math.ceil,floor:Math.floor,round:Math.round,sign:Math.sign,sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan};if($?.startsWith("math.")&&Object.hasOwn(D,$.slice(5))&&f.length===1)return S(f[0]).map(n=>Be(D[$.slice(5)](Be(n))));if(["math.min","math.max","math.avg","math.pow"].includes($)){(f.length<2||f.length>16||$==="math.pow"&&f.length!==2)&&o("Invalid math argument count");let n=f.map(s=>S(s));return Array.from({length:U},(s,u)=>{let d=n.map(y=>Be(y[u]));return d.every(le)?Be($==="math.avg"?d.reduce((y,E)=>y+E,0)/d.length:Math[$.slice(5)](...d)):NaN})}(!$?.startsWith("ta.")&&$!=="math.sum"||!a)&&o("Unsupported or conditionally evaluated call: "+$);let L=$.slice($==="math.sum"?5:3);if(L==="vwap"&&(f.length===1||f.length===2)&&f.every(n=>n.type!=="AssignmentExpression"||["source","anchor"].includes(V(n.left)))){let n=d=>f.find(y=>y.type==="AssignmentExpression"&&V(y.left)===d)?.right,s=n("source")??f.find(d=>d.type!=="AssignmentExpression"),u=n("anchor")??(f.length===2&&f[1].type!=="AssignmentExpression"?f[1]:null);return(!s||f.length===2&&!u)&&o("Unsupported TA function: "+$),ce(S(s),u?S(u):J)}if(["cross","crossover","crossunder"].includes(L)&&f.length===2){let n=S(f[0]),s=S(f[1]);return n.map((u,d)=>d>0&&Te(u,s[d])&&Te(n[d-1],s[d-1])&&(L!=="crossunder"&&u>s[d]&&n[d-1]<=s[d-1]||L!=="crossover"&&u<s[d]&&n[d-1]>=s[d-1]))}if(L==="barssince"&&f.length===1){let n=NaN;return S(f[0]).map(s=>(n=Ce(s)?0:n+1,n))}if(L==="valuewhen"&&f.length===3){let n=be(f[2]);(!Number.isSafeInteger(n)||n<0||n>499)&&o("Valuewhen requires bounded literal occurrence");let s=S(f[0]),u=S(f[1]),d=[];return s.map((y,E)=>(Ce(y)&&(d.push(Be(u[E])),d.length>n+1&&d.shift()),d.length>n?d[d.length-1-n]:NaN))}function r(n){let s=S(n),u=Yt(s[0]);return s.every(d=>d===u)||o("Dynamic length unsupported"),u}if(L==="atr"&&f.length===1)return et(B(!0),r(f[0]),"rma");if(L==="tr"&&f.length===1){let n=be(f[0]);return typeof n!="boolean"&&o("True range requires literal boolean"),B(n)}if(L==="change"&&f.length===1){let n=S(f[0]);return n.map((s,u)=>u&&Te(s,n[u-1])?s-n[u-1]:NaN)}if(L==="cum"&&f.length===1){let n=S(f[0]),s=0,u=n.findIndex(le);return u>=0&&n.slice(u).some(d=>!le(d))&&o("Cumulative source contains internal NA"),n.map(d=>le(d)?s+=d:NaN)}function m(n,s,u){let d=n.findIndex(le);return d>=0&&n.slice(d).some(y=>!le(y))&&o("Window source contains internal NA"),n.map((y,E)=>{if(E+1<s)return NaN;let j=n.slice(E+1-s,E+1);return j.every(le)?u(j,E):NaN})}if(L==="stoch"&&f.length===4){let n=S(f[0]),s=S(f[1]),u=S(f[2]),d=r(f[3]),y=m(s,d,j=>Math.max(...j)),E=m(u,d,j=>Math.min(...j));return n.some(j=>!le(j))&&o("Stochastic source contains NA"),n.map((j,w)=>Te(y[w],E[w])&&y[w]!==E[w]?100*(j-E[w])/(y[w]-E[w]):NaN)}if(L==="linreg"&&f.length===3){let n=S(f[0]),s=r(f[1]),u=be(f[2]);(s<2||!Number.isSafeInteger(u)||Math.abs(u)>500)&&o("Invalid linear regression length or offset");let d=(s-1)/2,y=s*(s*s-1)/12;return m(n,s,E=>{let j=E.reduce((_,te)=>_+te,0)/s,w=E.reduce((_,te,oe)=>_+(oe-d)*(te-j),0)/y;return j+w*(s-1-u-d)})}if(["highest","lowest"].includes(L)&&f.length===1)return m(x.get(L==="highest"?"high":"low"),r(f[0]),n=>L==="highest"?Math.max(...n):Math.min(...n));(!["sma","ema","rma","wma","stdev","rsi","change","roc","cci","highest","lowest","sum","variance","dev","vwma","mom"].includes(L)||f.length!==2||L==="sum"&&$!=="math.sum")&&o("Unsupported TA function: "+$);let p=S(f[0]),g=r(f[1]);if(L==="sum")return m(p,g,n=>n.reduce((s,u)=>s+u,0));if(L==="variance"||L==="dev")return m(p,g,n=>{let s=n.reduce((u,d)=>u+d,0)/g;return n.reduce((u,d)=>u+(L==="variance"?(d-s)**2:Math.abs(d-s)),0)/g});if(L==="vwma")return m(p,g,(n,s)=>{let u=t.slice(s+1-g,s+1).map(y=>y.volume),d=u.reduce((y,E)=>y+E,0);return d>0?n.reduce((y,E,j)=>y+E*u[j],0)/d:NaN});if(L==="mom")return p.map((n,s)=>s>=g&&Te(n,p[s-g])?n-p[s-g]:NaN);if(L==="change")return p.map((n,s)=>s>=g&&Te(n,p[s-g])?n-p[s-g]:NaN);if(L==="roc")return p.map((n,s)=>s>=g&&Te(n,p[s-g])&&p[s-g]!==0?100*(n/p[s-g]-1):NaN);if(L==="highest"||L==="lowest")return m(p,g,n=>L==="highest"?Math.max(...n):Math.min(...n));if(L==="cci")return m(p,g,n=>{let s=n.reduce((d,y)=>d+y,0)/g,u=n.reduce((d,y)=>d+Math.abs(y-s),0)/g;return u?(n.at(-1)-s)/(.015*u):NaN});if(L==="rsi"){let n=p.findIndex(le);n>=0&&p.slice(n).some(y=>!le(y))&&o("RSI source contains internal NA");let s=p.map((y,E)=>E&&Te(y,p[E-1])?y-p[E-1]:NaN),u=et(s.map(y=>Math.max(y,0)),g,"rma"),d=et(s.map(y=>Math.max(-y,0)),g,"rma");return u.map((y,E)=>Te(y,d[E])?d[E]===0?y===0?NaN:100:100-100/(1+y/d[E]):NaN)}return et(p,g,L)}let k=[];function Y(i,a,P,b){a.length!==i.params.length&&o("Function argument count mismatch");let I=new Map(i.scope);i.params.forEach((f,M)=>{let T=a[M],D=V(T),L=P.scope.get("@ref:"+D)??(P.scope===x&&(ge.has(D)||ve.has(D))?D:null);if(L)i.paramTypes?.[M]&&o("Scalar parameter cannot receive reference"),I.delete(f),I.set("@ref:"+f,L);else{let r=he(T,{...P,depth:P.depth+1});i.paramTypes?.[M]&&r.some(m=>!He(i.paramTypes[M],m))&&o("Function argument type mismatch"),I.set(f,r)}});let C=new Set(i.params),S={stateful:P.stateful,depth:P.depth+1,scope:I,funcs:i.funcs,active:P.active},$=i.body;if($.type==="BlockStatement"){let f=$.body;(!f.length||f.length>16)&&o("Function block limit");for(let M of f.slice(0,-1)){let T=V(M.id);(M.type!=="VariableDeclaration"||M.kind!=="let"||M.typeAnnotation||!T||C.has(T)||G.has(T))&&o("Only immutable local function declarations supported"),I.set(T,he(M.init,S)),C.add(T)}f.at(-1).type!=="ExpressionStatement"&&o("Function requires final expression"),$=f.at(-1).expression}return $.type==="ArrayExpression"?((!b||$.elements.length<2||$.elements.length>8)&&o("Function tuple must be destructured"),$.elements.map(f=>he(f,S))):(b&&o("Function did not return a tuple"),he($,S))}let G=new Set(["indicator","strategy","plot","hline","color","line","box","label","table","fill","position","barstate","runtime","str","int","float","alertcondition","na","nz","ta","math","input","request","syminfo","barmerge","array","map","matrix"]);function H(i,a,P){let b=V(i.id),I=i.init.arguments,C=i.kind==="var",S=Me(i.init.callee),$=S==="array.new"?i.init.typeArguments?.[0]?.name:S.slice(10);(!b||x.has(b)||pe.has(b)||ge.has(b)||ve.has(b)||ye.has(b)||xe.has(b)||we.has(b)||Oe.has(b)||Ee.has(b)||G.has(b)||i.typeAnnotation&&(i.typeAnnotation.name!=="array"||i.typeAnnotation.arguments?.length!==1||i.typeAnnotation.arguments[0].name!==$)||ge.size>=4||I.length>2)&&o("Invalid numeric array declaration"),(!gt.includes($)||S==="array.new"&&i.init.typeArguments?.length!==1)&&o("Unsupported array element type");let f=I.length?be(I[0]):0;(!Number.isSafeInteger(f)||f<0||f>512)&&o("Array initial size exceeds limit");let M=I.length===2?he(I[1]):Q($==="bool"?!1:$==="string"?"":NaN);(M.some(p=>!He($,p))||f&&I.length<2&&["bool","string"].includes($))&&o("Array initial value requires explicit supported type");let T=[],D=new Set([b]),L=P;for(;L+1<a.length;){let p=a[L+1],g=p.type==="IfStatement";if(p.type==="VariableDeclaration"&&p.kind==="let"&&!p.typeAnnotation&&D.has(V(p.init))){let w=V(p.id);(!w||D.has(w)||x.has(w)||pe.has(w)||ge.has(w)||ve.has(w)||ye.has(w)||xe.has(w)||we.has(w)||Oe.has(w)||Ee.has(w)||G.has(w)||D.size>=8)&&o("Invalid array alias"),D.add(w),L++;continue}let n=g?p.consequent?.body?.[0]?.expression:p.expression,s=Me(n?.callee),u=n?.arguments??[];if(!s?.startsWith("array.")||!D.has(V(u[0])))break;let d=null;if(g){let w=p.test,_=w?.left;(p.alternate||p.consequent.body.length!==1||w?.type!=="BinaryExpression"||![">",">=","<","<=","==","!="].includes(w.operator)||Me(_?.callee)!=="array.size"||_.arguments.length!==1||!D.has(V(_.arguments[0])))&&o("Unsupported array mutation condition");let te=he(w.right);te.some(oe=>!Number.isSafeInteger(oe)||oe<0||oe>512)&&o("Array condition bound"),d=(oe,ie)=>Qe[w.operator](oe.length,te[ie])}let y=s.slice(6),E={push:2,unshift:2,pop:1,shift:1,clear:1,set:3,remove:2,insert:3,reverse:1};(!Object.hasOwn(E,y)||u.length!==E[y]||T.length>=16)&&o("Unsupported array mutation");let j=u.slice(1).map(w=>he(w));j.some((w,_)=>w.some(te=>!He(["set","remove","insert"].includes(y)&&_===0?"int":$,te)))&&o("Invalid array argument type"),T.push({kind:y,inputs:j,condition:d}),L++}let r=[],m=[];for(let p=0;p<U;p++){(!C||p===0)&&(r=Array(f).fill(M[p]));for(let{kind:g,inputs:n,condition:s}of T){if(s&&!s(r,p))continue;let u=n[0]?.[p],d=n[1]?.[p];["set","remove","insert"].includes(g)&&(!Number.isSafeInteger(u)||u<0||u>r.length||g!=="insert"&&u===r.length)&&o("Array index out of bounds"),(g==="pop"||g==="shift")&&!r.length&&o("Empty array access"),g==="push"?r.push(u):g==="unshift"?r.unshift(u):g==="pop"?r.pop():g==="shift"?r.shift():g==="clear"?r.length=0:g==="set"?r[u]=d:g==="remove"?r.splice(u,1):g==="insert"?r.splice(u,0,d):g==="reverse"&&r.reverse(),r.length>512&&o("Array capacity exceeded")}Ge+=r.length,Ge>262144&&o("Array history budget exceeded"),m.push(r.slice())}for(let p of D)ge.set(p,{type:$,snapshots:m});return L}function de(i,a,P){let b=V(i.id),I=i.init,C=Me(I.callee).split(".")[0],S=I.arguments,$=I.typeArguments?.map(n=>n.name)??[],f=C==="map"?$[0]:null,M=$.at(-1);(!b||x.has(b)||pe.has(b)||ge.has(b)||ve.has(b)||ye.has(b)||xe.has(b)||we.has(b)||Oe.has(b)||Ee.has(b)||G.has(b)||i.typeAnnotation||ve.size>=4||$.length!==(C==="map"?2:1)||!gt.includes(M)||C==="map"&&!["int","string"].includes(f))&&o("Unsupported collection declaration");let T=0,D=0,L=null;C==="map"?S.length&&o("Map constructor takes no arguments"):((S.length<2||S.length>3)&&o("Matrix constructor requires dimensions"),T=be(S[0]),D=be(S[1]),(![T,D].every(n=>Number.isSafeInteger(n)&&n>=1&&n<=32)||T*D>512)&&o("Matrix shape exceeds limit"),L=S.length===3?he(S[2]):Q(NaN),L.some(n=>!He(M,n))&&o("Invalid matrix element type"));let r=P,m=[];for(;r+1<a.length;){let n=a[r+1].expression,s=Me(n?.callee),u=n?.arguments??[];if(!s?.startsWith(C+".")||V(u[0])!==b)break;let d=s.slice(C.length+1),y=C==="map"?{put:3,remove:2,clear:1}:{set:4,fill:2};(!Object.hasOwn(y,d)||u.length!==y[d]||m.length>=16)&&o("Unsupported collection mutation");let E=null,j;C==="map"&&d!=="clear"?(E=he(u[1]),E.some(w=>!He(f,w)||typeof w=="number"&&!le(w))&&o("Invalid map key"),j=u.slice(2).map(w=>he(w))):j=u.slice(1).map(w=>he(w)),j.some((w,_)=>w.some(te=>!He(C==="matrix"&&d==="set"&&_<2?"int":M,te)))&&o("Invalid collection argument type"),m.push({kind:d,key:E,inputs:j}),r++}let p,g=[];for(let n=0;n<U;n++){(i.kind!=="var"||n===0)&&(p=C==="map"?new Map:Array(T*D).fill(L[n]));for(let{kind:s,key:u,inputs:d}of m){let y=d[0]?.[n],E=d[1]?.[n],j=d[2]?.[n];C==="map"?(s==="put"?p.set(u[n],y):s==="remove"?p.delete(u[n]):p.clear(),p.size>512&&o("Map capacity exceeded")):s==="fill"?p.fill(y):((!Number.isSafeInteger(y)||!Number.isSafeInteger(E)||y<0||y>=T||E<0||E>=D)&&o("Matrix index out of bounds"),p[y*D+E]=j)}Ge+=C==="map"?p.size:p.length,Ge>262144&&o("Collection history budget exceeded"),g.push(C==="map"?new Map(p):p.slice())}return ve.set(b,{ns:C,rows:T,cols:D,snapshots:g,keyType:f,valueType:M}),r}function Ve(i){let a=i.id.map(V),P=i.init,b=Me(P?.callee),I=P?.arguments??[];if((a.length<2||a.length>8||new Set(a.filter(T=>T!=="_")).size!==a.filter(T=>T!=="_").length||a.some(T=>!T||T!=="_"&&(x.has(T)||pe.has(T)||ge.has(T)||ve.has(T)||ye.has(T)||xe.has(T)||we.has(T)||Oe.has(T)||Ee.has(T)||G.has(T))))&&o("Invalid tuple declaration"),P.type==="CallExpression"&&pe.has(b)){let T=Y(pe.get(b),I,{stateful:!0,depth:0,scope:x,funcs:pe},!0);T.length!==a.length&&o("Tuple arity mismatch"),a.forEach((D,L)=>{D!=="_"&&x.set(D,T[L])});return}(a.length!==3||P.type!=="CallExpression"||!["ta.bb","ta.macd"].includes(b)||I.length!==(b==="ta.bb"?3:4))&&o("Unsupported tuple function");let C=he(I[0]),S=T=>{let D=he(T),L=Yt(D[0]);return D.some(r=>r!==L)&&o("Dynamic length unsupported"),L},$=S(I[1]),f=C.findIndex(le);f>=0&&C.slice(f).some(T=>!le(T))&&o("Tuple source contains internal NA");let M;if(b==="ta.bb"){let T=he(I[2]),D=T[0];(!le(D)||D<=0||D>100||T.some(m=>m!==D))&&o("Invalid Bollinger multiplier");let L=et(C,$,"sma"),r=et(C,$,"stdev");M=[L,L.map((m,p)=>m+D*r[p]),L.map((m,p)=>m-D*r[p])]}else{let T=S(I[2]),D=S(I[3]);T<=$&&o("MACD requires slow length above fast length");let L=et(C,$,"ema"),r=et(C,T,"ema"),m=L.map((g,n)=>g-r[n]),p=et(m,D,"ema");M=[m,p,m.map((g,n)=>g-p[n])]}a.forEach((T,D)=>{T!=="_"&&x.set(T,M[D])})}function tt(i,a){let P=new Map;for(let r of i){let m=V(r.id),p=["var","varip"].includes(r.kind),g=r.init?.kind==="na"&&p&&r.typeAnnotation?.name==="float",n=g?NaN:be(r.init);r.kind==="varip"&&(!Number.isSafeInteger(l)||t.some(s=>s.openTime+l>h))&&o("varip requires elapsed historical bars; intrabar state unavailable"),(!m||P.has(m)||x.has(m)||pe.has(m)||ge.has(m)||ve.has(m)||ye.has(m)||xe.has(m)||we.has(m)||Oe.has(m)||Ee.has(m)||G.has(m)||!le(n)&&!g||r.typeAnnotation&&!["float","int"].includes(r.typeAnnotation.name)||r.typeAnnotation?.name==="int"&&!Number.isSafeInteger(n))&&o("Invalid numeric accumulator"),P.set(m,{persistent:p,init:n,integer:r.typeAnnotation?.name==="int"})}let b=0,I=new Set,C=new Set;function S(r,m=0){if((!r||++b>128||m>24)&&o("Accumulator expression exceeds limit"),r.type==="Identifier"&&P.has(r.name))return(p,g)=>g.get(r.name);if(r.type==="Identifier"&&(I.has(r.name)||C.has(r.name)))return(p,g,n)=>n.get(r.name);if(r.type==="Identifier"&&x.has(r.name)){let p=x.get(r.name);return g=>p[g]}if(r.type==="Literal"&&(le(r.value)||typeof r.value=="boolean"))return()=>r.value;if(r.type==="Literal"&&r.kind==="na")return()=>NaN;if(r.type==="MemberExpression"&&r.computed){let p=V(r.object),g=I.has(V(r.property)),n=g?null:be(r.property);if(!g&&(!Number.isInteger(n)||n<0||n>2e3)&&o("Invalid accumulator history"),P.has(p))return(!P.get(p).persistent||g||n<1)&&o("Only positive literal persistent-state history supported"),(u,d,y,E)=>u>=n?E.get(p)[u-n]:NaN;x.has(p)||o("Unknown history series");let s=x.get(p);return(u,d,y)=>{let E=g?y.get(V(r.property)):n;return(!Number.isSafeInteger(E)||E<0||E>2e3)&&o("Invalid history offset"),u>=E?s[u-E]:NaN}}if(r.type==="BinaryExpression"&&Object.hasOwn(Qe,r.operator)){let p=S(r.left,m+1),g=S(r.right,m+1);return(n,s,u,d)=>Qe[r.operator](p(n,s,u,d),g(n,s,u,d))}if(r.type==="ConditionalExpression"){let p=S(r.test,m+1),g=S(r.consequent,m+1),n=S(r.alternate,m+1);return(s,u,d,y)=>Ce(p(s,u,d,y))?g(s,u,d,y):n(s,u,d,y)}if(r.type==="UnaryExpression"&&["-","+","not"].includes(r.operator)){let p=S(r.argument,m+1);return(g,n,s,u)=>{let d=p(g,n,s,u);return r.operator==="not"?!Ce(d):r.operator==="-"?-Be(d):Be(d)}}if(r.type==="CallExpression"&&V(r.callee)==="na"&&r.arguments.length===1){let p=S(r.arguments[0],m+1);return(g,n,s,u)=>{let d=p(g,n,s,u);return typeof d=="number"&&!le(d)}}if(r.type==="CallExpression"&&V(r.callee)==="nz"&&[1,2].includes(r.arguments.length)){let p=S(r.arguments[0],m+1),g=r.arguments.length===2?S(r.arguments[1],m+1):()=>0;return(n,s,u,d)=>{let y=p(n,s,u,d);return le(y)?y:Be(g(n,s,u,d))}}o("Unsupported accumulator expression")}function $(r){let m=r?.expression,p=V(m?.left);(m?.type!=="AssignmentExpression"||![":=","+=","-=","*=","/=","%="].includes(m.operator)||!P.has(p))&&o("Accumulator assignment must target a declared state variable");let g=S(m.right);return(n,s,u,d)=>{let y=g(n,s,u,d),E=m.operator===":="?y:Qe[m.operator[0]](s.get(p),y);return(typeof E!="number"||P.get(p).integer&&!Number.isSafeInteger(E))&&o("Invalid accumulator value"),s.set(p,E),s}}function f(r,m){(r?.type!=="BlockStatement"||!r.body.length||r.body.length>16)&&o("Invalid accumulator block");let p=[],g=[];for(let n of r.body)if(n.type==="VariableDeclaration"){let s=V(n.id);(!s||P.has(s)||x.has(s)||I.has(s)||C.has(s)||G.has(s)||n.kind!=="let"||n.typeAnnotation)&&o("Unsupported local state binding");let u=S(n.init);C.add(s),p.push(s),g.push((d,y,E,j)=>(E.set(s,u(d,y,E,j)),y))}else g.push(M(n,m+1));return p.forEach(n=>C.delete(n)),(n,s,u,d,y)=>{for(let E of g)s=E(n,s,u,d,y);return p.forEach(E=>u.delete(E)),s}}function M(r,m=0){if((!r||m>4||++b>128)&&o("Accumulator control complexity exceeded"),r.type==="ExpressionStatement")return $(r);if(r.type==="IfStatement"){let p=S(r.test),g=f(r.consequent,m),n=r.alternate?f(r.alternate,m):(s,u)=>u;return(s,u,d,y,E)=>Ce(p(s,u,d,y))?g(s,u,d,y,E):n(s,u,d,y,E)}if(r.type==="ForInStatement"){let p=Array.isArray(r.left)?r.left.map(V):[V(r.left)],g=ge.get(V(r.right));(!g||p.some(s=>!s||P.has(s)||x.has(s)||pe.has(s)||G.has(s)||I.has(s)||C.has(s))||new Set(p).size!==p.length)&&o("Unsupported array traversal"),p.forEach(s=>I.add(s));let n=f(r.body,m);return p.forEach(s=>I.delete(s)),(s,u,d,y,E)=>{let j=g.snapshots[s];for(let w=0;w<j.length;w++)--E.left<0&&o("Loop iteration budget exceeded"),p.length===2&&d.set(p[0],w),d.set(p.at(-1),j[w]),u=n(s,u,d,y,E);return p.forEach(w=>d.delete(w)),u}}if(r.type==="ForStatement"){let p=V(r.init.left),g=be(r.init.right),n=be(r.test.right),s=r.update?be(r.update):1;(!p||P.has(p)||x.has(p)||pe.has(p)||G.has(p)||I.has(p)||V(r.test.left)!==p||r.test.operator!=="<="||![g,n,s].every(Number.isSafeInteger)||g<0||n<0||Math.max(g,n)>499||s<1||s>500||Math.floor(Math.abs(n-g)/s)+1>128)&&o("Only bounded literal for loops supported"),I.add(p);let u=f(r.body,m);I.delete(p);let d=g<=n?1:-1;return(y,E,j,w,_)=>{for(let te=g;d>0?te<=n:te>=n;te+=d*s)--_.left<0&&o("Loop iteration budget exceeded"),j.set(p,te),E=u(y,E,j,w,_);return j.delete(p),E}}if(r.type==="WhileStatement"){let p=S(r.test),g=f(r.body,m);return(n,s,u,d,y)=>{for(;Ce(p(n,s,u,d));)--y.left<0&&o("Loop iteration budget exceeded"),s=g(n,s,u,d,y);return s}}o("Unsupported accumulator statement")}(!a.length||a.length>16)&&o("Accumulator requires assignments");let T=a.map(r=>M(r)),D=new Map([...P.keys()].map(r=>[r,[]])),L=new Map;for(let r=0;r<U;r++){for(let[g,n]of P)(r===0||!n.persistent)&&L.set(g,n.init);let m=new Map,p={left:128};for(let g of T)g(r,L,m,D,p);for(let[g,n]of D)n.push(L.get(g))}for(let[r,m]of D)x.set(r,m)}let at={aqua:"#00BCD4",black:"#363A45",blue:"#2196F3",fuchsia:"#E040FB",gray:"#787B86",green:"#4CAF50",lime:"#00E676",maroon:"#880E4F",navy:"#311B92",olive:"#808000",orange:"#FF9800",purple:"#9C27B0",red:"#F23645",silver:"#B2B5BE",teal:"#089981",white:"#FFFFFF",yellow:"#FFEB3B"};function ot(i){if(i?.kind==="color"&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(i.value))return i.value;let a=Fe(i)?.split(".");if(a?.[0]==="color"&&Object.hasOwn(at,a[1]))return at[a[1]];if(i.type==="CallExpression"&&Me(i.callee)==="color.new"&&i.arguments.length===2){let P=ot(i.arguments[0]),b=be(i.arguments[1]);return(P.length!==7||!le(b)||b<0||b>100)&&o("Invalid plot transparency"),P+Math.round(255*(1-b/100)).toString(16).padStart(2,"0")}o("Unsupported static plot color")}function Ze(i){if(i.type==="ConditionalExpression"){let a=he(i.test,{stateful:!1}),P=Ze(i.consequent),b=Ze(i.alternate);return a.map((I,C)=>Ce(I)?P[C]:b[C])}return i.kind==="na"?Q(null):Q(ot(i))}let We=[],Ae=[],Ee=new Map,Oe=new Set,dt=new Map(W.map(i=>[i.id,i])),nt=new Map,rt=new Set;function kt(i){if(nt.has(i))return nt.get(i);(rt.has(i)||rt.size>=8)&&o("Cyclic Pine library dependency");let a=dt.get(i);a||o("Pine library source missing: "+i),rt.add(i);let{code:P,imports:b,exports:I}=Kt(a),C=st(P);mt(P,C),(!C.body.length||C.body.length>17||C.body.slice(1).some(M=>M.type!=="FunctionDeclaration"||M.isMethod))&&o("Only pure function libraries supported");let S=new Map,$=new Set;for(let M of b){(G.has(M.alias)||x.has(M.alias)||$.has(M.alias))&&o("Reserved Pine library alias"),$.add(M.alias);for(let[T,D]of kt(M.id))S.set(M.alias+"."+T,D)}for(let M of C.body.slice(1)){let T=V(M.id),D=M.params.map(V),L=M.params.map(r=>r.typeAnnotation?.name??null);(!T||S.has(T)||$.has(T)||G.has(T)||x.has(T)||new Set(D).size!==D.length||D.some(r=>!r||G.has(r)||$.has(r))||L.some(r=>r!==null&&!gt.includes(r)))&&o("Invalid library function"),S.set(T,{params:D,paramTypes:L,body:M.body,scope:new Map,funcs:new Map(S)})}let f=new Map;for(let M of I)S.has(M)||o("Missing library export"),f.set(M,S.get(M));return rt.delete(i),nt.set(i,f),f}for(let i of K){(G.has(i.alias)||x.has(i.alias))&&o("Reserved Pine library alias"),G.add(i.alias);for(let[a,P]of kt(i.id))pe.set(i.alias+"."+a,P)}function It(i,a){let P=new Map;for(let b of i){let I=V(b.left);(b.type!=="AssignmentExpression"||b.operator!=="="||!a.includes(I)||P.has(I))&&o("Unsupported drawing option"),P.set(I,b.right)}return P}function Ct(i,a,P,b,I=null){let C=Me(i.callee).split(".")[0],S=i.arguments;if(a&&(Oe.has(a)||x.has(a)||pe.has(a)||ge.has(a)||ve.has(a)||ye.has(a)||xe.has(a)||we.has(a)||Ee.has(a)||G.has(a))&&o("Duplicate drawing ID"),a&&Oe.add(a),C==="table"){I&&o("Conditional table constructor unsupported"),(!a||!P||S.length!==3)&&o("Table requires named persistent constructor");let w=Fe(S[0])?.split(".")[1],_=be(S[1]),te=be(S[2]);(Fe(S[0])?.split(".")[0]!=="position"||!["top_left","top_center","top_right","middle_left","middle_center","middle_right","bottom_left","bottom_center","bottom_right"].includes(w)||![_,te].every(Ne=>Number.isSafeInteger(Ne)&&Ne>=1&&Ne<=8))&&o("Unsupported table shape or position");let oe=ae.body[b+1];(oe?.type!=="IfStatement"||Fe(oe.test)!=="barstate.islast"||oe.alternate)&&o("Table cells require final-bar block");let ie=[],Ie=[];for(let Ne of oe.consequent.body){let Pe=Ne.expression,Le=Pe?.arguments??[],Je=Me(Pe?.callee);V(Le[0])!==a&&o("Unknown table handle");let ft=qe=>qe.map((Ke,Xe)=>{let je=be(Ke);return(!Number.isSafeInteger(je)||je<0||je>=(Xe%2===0?_:te))&&o("Table index out of bounds"),je});if(Je==="table.cell"&&Le.length>=4){let[qe,Ke]=ft(Le.slice(1,3)),Xe=he(Le[3]).at(-1),je=It(Le.slice(4),["text_color","bgcolor"]);(typeof Xe!="string"||Xe.length>120)&&o("Invalid table text");let lt={col:qe,row:Ke,text:Xe,color:je.has("text_color")?ot(je.get("text_color")):"#FFFFFF",background:je.has("bgcolor")?ot(je.get("bgcolor")):"#363A45"},Mt=ie.findIndex(Tt=>Tt.col===qe&&Tt.row===Ke);Mt>=0?ie[Mt]=lt:ie.push(lt)}else if(Je==="table.merge_cells"&&Le.length===5){let[qe,Ke,Xe,je]=ft(Le.slice(1));(Xe<qe||je<Ke||Ie.some(lt=>!(Xe<lt.col||qe>lt.endCol||je<lt.row||Ke>lt.endRow)))&&o("Invalid table merge"),Ie.push({col:qe,row:Ke,endCol:Xe,endRow:je})}else o("Unsupported table operation")}return We.filter(Ne=>Ne.kind==="table").length>=4&&o("Table count limit"),We.push({kind:C,position:w,cols:_,rows:te,cells:ie,merges:Ie}),b+1}let $=C==="label"?3:4;S.length<$&&o("Drawing requires explicit coordinates");let f=S.slice(0,C==="label"?2:4).map(w=>he(w)),M=It(S.slice($),C==="line"?["color","width","style","extend","xloc"]:C==="box"?["border_color","border_width","bgcolor","xloc"]:["color","textcolor","xloc"]),T=w=>{let _=M.has(w)?be(M.get(w)):1;return(!Number.isInteger(_)||_<1||_>4)&&o("Invalid drawing width"),_},D=(w,_)=>M.has(w)?Ze(M.get(w)):Q(_),L=M.has("extend")?Fe(M.get("extend")):"extend.none",r=M.has("xloc")?Fe(M.get("xloc")):"xloc.bar_index";(!["extend.none","extend.left","extend.right","extend.both"].includes(L)||!["xloc.bar_index","xloc.bar_time"].includes(r))&&o("Unsupported drawing coordinates");let m=M.has("style")?Fe(M.get("style")):"line.style_solid";["line.style_solid","line.style_dashed","line.style_dotted"].includes(m)||o("Unsupported line style");let p=C==="label"?he(S[2]):null;C==="label"&&p.some(w=>typeof w!="string"||w.length>120)&&o("Invalid label text");let g=[];for(;a&&b+1<ae.body.length;){let w=ae.body[b+1],_=w.type==="IfStatement",te=_?w.consequent?.body?.[0]?.expression:w.expression,oe=Me(te?.callee),ie=te?.arguments??[],Ie=oe?.startsWith(a+"."),Ne=oe?.startsWith(C+".")&&V(ie[0])===a;if(!Ie&&!Ne)break;_&&(w.alternate||w.consequent.body.length!==1)&&o("Unsupported conditional drawing operation");let Pe=_?he(w.test,{stateful:!1}).map(Ce):null,Le=oe.split(".")[1],Je=Ie?ie:ie.slice(1),ft=C==="line"?{set_x1:[0],set_y1:[1],set_x2:[2],set_y2:[3],set_xy1:[0,1],set_xy2:[2,3]}:C==="box"?{set_left:[0],set_top:[1],set_right:[2],set_bottom:[3]}:{set_x:[0],set_y:[1],set_xy:[0,1]};if(Object.hasOwn(ft,Le)&&Je.length===ft[Le].length)g.push({active:Pe,fields:ft[Le],series:Je.map(qe=>he(qe))});else if(Le==="set_color"&&C!=="box"&&Je.length===1)g.push({active:Pe,color:Ze(Je[0])});else if(Le==="set_text"&&C==="label"&&Je.length===1){let qe=he(Je[0]);qe.some(Ke=>typeof Ke!="string"||Ke.length>120)&&o("Invalid label text"),g.push({active:Pe,text:qe})}else Le==="delete"&&!Je.length?g.push({active:Pe,delete:!0}):o("Unsupported drawing operation");g.length>16&&o("Drawing operation limit"),b++}let n=q[C],s=[],u=D(C==="box"?"border_color":"color","#2196F3"),d=D("bgcolor","#2196F333"),y=D("textcolor","#FFFFFF"),E;for(let w=0;w<U;w++)if(!(I&&!I[w])){(!P||w===0)&&(E={kind:C,createdBar:w,anchor:t[0].openTime,coords:f.map(_=>_[w]),xloc:r.slice(5),color:u[w],width:T(C==="box"?"border_width":"width"),...C==="box"?{background:d[w]}:C==="label"?{text:p[w],textColor:y[w]}:{extend:L.slice(7),dash:m==="line.style_dotted"?[1,3]:m==="line.style_dashed"?[4,4]:[]}});for(let _ of g)if(!(_.active&&!_.active[w])){if(_.delete){E.deleted=!0;continue}E.deleted&&o("Drawing update after deletion"),_.fields&&_.fields.forEach((te,oe)=>E.coords[te]=_.series[oe][w]),_.color&&(E.color=_.color[w]),_.text!==void 0&&(E.text=_.text[w])}(!P||w===U-1)&&!E.deleted&&E.coords.every(le)&&(E.coords.some((_,te)=>te%2===0&&(!Number.isSafeInteger(_)||(r==="xloc.bar_time"?_<0||_>864e13:_<-1e4||_>w+500)))&&o("Drawing coordinate out of bounds"),s.push({...E,coords:E.coords.slice()}),s.length>n&&s.shift())}We.push(...s);let j=We.filter(w=>w.kind===C).sort((w,_)=>w.createdBar-_.createdBar);for(let w of j.slice(0,Math.max(0,j.length-n)))We.splice(We.indexOf(w),1);return b}for(let i=1;i<ae.body.length;i++){let a=ae.body[i],P=a.type==="VariableDeclaration"?V(a.id):null,b=a.type==="VariableDeclaration"?a.init:a.expression,I=Me(b?.callee);if(a.type==="IfStatement"&&!a.alternate&&a.consequent.body.length===1&&Me(a.consequent.body[0].expression?.callee)==="runtime.error"){let r=a.consequent.body[0].expression.arguments;(r.length!==1||typeof be(r[0])!="string"||r[0].value.length>120)&&o("Unsupported runtime error"),he(a.test,{stateful:!1}).some(Ce)&&o(r[0].value);continue}if(a.type==="IfStatement"&&!a.alternate&&a.consequent.body.every(r=>["line.new","box.new","label.new"].includes(Me(r.expression?.callee)))){R&&o("Drawing unavailable in alert replay");let r=he(a.test,{stateful:!1}).map(Ce);for(let m of a.consequent.body)Ct(m.expression,null,!1,i,r);continue}if(["line.new","box.new","label.new","table.new"].includes(I)){(R||a.type==="VariableDeclaration"&&(!P||a.typeAnnotation||!["var","let"].includes(a.kind)))&&o("Unsupported drawing declaration"),i=Ct(b,P,a.kind==="var",i);continue}if(I==="fill"&&a.type==="ExpressionStatement"){(R||b.arguments.length!==3||Ae.length>=12)&&o("Unsupported fill");let r=Ee.get(V(b.arguments[0])),m=Ee.get(V(b.arguments[1]));(r===void 0||m===void 0||r===m||k[r].plotKind!==k[m].plotKind)&&o("Fill requires matching plot handles"),Ae.push({a:r,b:m,color:ot(b.arguments[2])});continue}let C=null;if(a.type==="VariableDeclaration"&&["plot","hline"].includes(I)&&((!P||a.kind!=="let"||a.typeAnnotation||x.has(P)||pe.has(P)||ge.has(P)||ve.has(P)||ye.has(P)||xe.has(P)||we.has(P)||Oe.has(P)||Ee.has(P)||G.has(P))&&o("Invalid plot handle"),C=P,a={type:"ExpressionStatement",expression:b}),a.type==="VariableDeclaration"&&I==="array.from"){let r=P,m=b.arguments;(!r||a.kind!=="let"||a.typeAnnotation||!m.length||m.length>512||x.has(r)||pe.has(r)||ge.has(r)||ve.has(r)||ye.has(r)||xe.has(r)||we.has(r)||Oe.has(r)||Ee.has(r)||G.has(r))&&o("Invalid array.from declaration");let p=m.map(n=>he(n)),g=gt.find(n=>p.every(s=>s.every(u=>He(n,u))));g||o("Array values must share a supported scalar type"),Ge+=U*m.length,Ge>262144&&o("Collection history budget exceeded"),ge.set(r,{type:g,snapshots:Array.from({length:U},(n,s)=>p.map(u=>u[s]))});continue}if(a.type==="VariableDeclaration"&&I==="request.security_lower_tf"){(a.kind!=="let"||b.arguments.length!==3)&&o("Lower timeframe arrays require ordinary declaration");let r=Array.isArray(a.id),m=r?a.id.map(V):[P],p=b.arguments[2],g=r&&p?.type==="ArrayExpression"?p.elements:[p];(m.length!==g.length||m.length>8||new Set(m).size!==m.length||a.typeAnnotation&&(a.typeAnnotation.name!=="array"||a.typeAnnotation.arguments?.[0]?.name!=="float"))&&o("Invalid lower timeframe array declaration");for(let n=0;n<m.length;n++){let s=m[n];(!s||x.has(s)||pe.has(s)||ge.has(s)||ve.has(s)||ye.has(s)||xe.has(s)||we.has(s)||Oe.has(s)||Ee.has(s)||G.has(s))&&o("Duplicate lower timeframe array"),ge.set(s,{type:"float",snapshots:Ue(b.arguments,g[n])})}continue}if(a.type==="VariableDeclaration"&&["input.symbol","input.timeframe"].includes(Me(a.init?.callee))){let r=V(a.id),m=a.init.arguments,p=Me(a.init.callee).slice(6);(a.kind!=="let"||a.typeAnnotation||!r||x.has(r)||pe.has(r)||ge.has(r)||ve.has(r)||ye.has(r)||xe.has(r)||we.has(r)||Oe.has(r)||Ee.has(r)||G.has(r)||m.length<1||m.length>2)&&o("Unsupported context input declaration");let g=be(m[0]);if((typeof g!="string"||!g||g.length>120)&&o("Context input requires nonempty string default"),m.length===2){let n=m[1];typeof be(n.type==="AssignmentExpression"&&n.operator==="="&&V(n.left)==="title"?n.right:n)!="string"&&o("Invalid context input title")}we.set(r,{kind:p,value:g});continue}if(a.type==="TypeDefinition"){let r=a.name;(!r||x.has(r)||pe.has(r)||ge.has(r)||ve.has(r)||ye.has(r)||xe.has(r)||we.has(r)||Oe.has(r)||Ee.has(r)||G.has(r)||ye.size>=8)&&o("Invalid numeric object type");let m=new Map;for(let p of a.fields){let g=V(p.id),n=p.typeAnnotation?.name,s=p.init===null?["bool","string"].includes(n)?void 0:NaN:p.init.kind==="na"?NaN:be(p.init);(!g||m.has(g)||!gt.includes(n)||s!==void 0&&!He(n,s))&&o("Unsupported object field"),m.set(g,{kind:n,defaultValue:s})}ye.set(r,m);continue}if(a.type==="FunctionDeclaration"&&a.isMethod){let r=V(a.id),m=a.params[0],p=m?.typeAnnotation?.name,g=V(m),n=p+"."+r;(!r||!ye.has(p)||!g||a.params.length!==1||it.has(n)||it.size>=16||a.body?.body?.length!==1)&&o("Unsupported numeric object method"),it.set(n,{receiver:g,body:a.body.body[0].expression,scope:new Map(x),funcs:new Map(pe)});continue}if(a.type==="VariableDeclaration"&&a.init?.type==="CallExpression"&&a.init.callee?.type==="MemberExpression"&&ye.has(V(a.init.callee.object))){let j=function(_,te=0){(!_||te>24||++E>128)&&o("Object mutation complexity");let oe=ie=>j(ie,te+1);if(_.type==="MemberExpression"&&!_.computed&&d.has(V(_.object))&&p.has(V(_.property))){let ie=V(_.property);return(Ie,Ne)=>Ne.get(ie)}if(_.type==="Identifier"&&x.has(_.name)){let ie=x.get(_.name);return Ie=>ie[Ie]}if(_.type==="Literal"){let ie=_.kind==="na"?NaN:_.value;return()=>ie}if(_.type==="BinaryExpression"&&Object.hasOwn(Qe,_.operator)){let ie=oe(_.left),Ie=oe(_.right);return(Ne,Pe)=>Qe[_.operator](ie(Ne,Pe),Ie(Ne,Pe))}if(_.type==="ConditionalExpression"){let ie=oe(_.test),Ie=oe(_.consequent),Ne=oe(_.alternate);return(Pe,Le)=>Ce(ie(Pe,Le))?Ie(Pe,Le):Ne(Pe,Le)}if(_.type==="UnaryExpression"&&["+","-","not"].includes(_.operator)){let ie=oe(_.argument);return(Ie,Ne)=>_.operator==="not"?!Ce(ie(Ie,Ne)):_.operator==="-"?-Be(ie(Ie,Ne)):Be(ie(Ie,Ne))}if(_.type==="CallExpression"&&V(_.callee)==="na"&&_.arguments.length===1){let ie=oe(_.arguments[0]);return(Ie,Ne)=>typeof ie(Ie,Ne)=="number"&&!le(ie(Ie,Ne))}if(_.type==="CallExpression"&&V(_.callee)==="nz"&&[1,2].includes(_.arguments.length)){let ie=oe(_.arguments[0]),Ie=_.arguments.length===2?oe(_.arguments[1]):()=>0;return(Ne,Pe)=>le(ie(Ne,Pe))?ie(Ne,Pe):Be(Ie(Ne,Pe))}o("Unsupported object field mutation expression")},r=V(a.init.callee.object),m=V(a.id),p=ye.get(r),g=a.init.arguments;(!["var","let"].includes(a.kind)||a.typeAnnotation&&a.typeAnnotation.name!==r||V(a.init.callee.property)!=="new"||!m||x.has(m)||pe.has(m)||ge.has(m)||ve.has(m)||ye.has(m)||xe.has(m)||we.has(m)||Oe.has(m)||Ee.has(m)||G.has(m)||xe.size>=16||g.length>p.size)&&o("Unsupported object instance");let n=0,s=new Map,u=new Map,d=new Set([m]),y=[];for(let[_,te]of p){let oe=n<g.length?he(g[n]):Q(te.defaultValue);oe.some(ie=>!He(te.kind,ie))&&o("Object field type mismatch"),s.set(_,oe),u.set(_,[]),n++}let E=0;for(;i+1<ae.body.length;){let _=ae.body[i+1],te=_.expression;if(_.type==="VariableDeclaration"&&_.kind==="let"&&d.has(V(_.init))){let ie=V(_.id);(!ie||d.has(ie)||x.has(ie)||pe.has(ie)||ge.has(ie)||ve.has(ie)||ye.has(ie)||xe.has(ie)||we.has(ie)||Oe.has(ie)||Ee.has(ie)||G.has(ie)||d.size>=8||_.typeAnnotation&&_.typeAnnotation.name!==r)&&o("Invalid object alias"),d.add(ie),i++;continue}if(te?.type!=="AssignmentExpression"||te.operator!==":="||te.left?.computed||!d.has(V(te.left?.object)))break;let oe=V(te.left.property);(!p.has(oe)||y.length>=16)&&o("Unknown field or object mutation limit"),y.push({key:oe,read:j(te.right)}),i++}let w=new Map;for(let _=0;_<U;_++){(_===0||a.kind==="let")&&(w=new Map([...s].map(([te,oe])=>[te,oe[_]])));for(let te of y){let oe=te.read(_,w);He(p.get(te.key).kind,oe)||o("Object mutation type mismatch"),w.set(te.key,oe)}for(let[te,oe]of w)u.get(te).push(oe)}for(let _ of d)xe.set(_,{type:r,fields:u});continue}if(a.type==="VariableDeclaration"&&["var","let"].includes(a.kind)&&["map.new","matrix.new"].includes(Me(a.init?.callee))){i=de(a,ae.body,i);continue}if(a.type==="VariableDeclaration"&&["var","let"].includes(a.kind)&&["array.new_float","array.new_int","array.new_bool","array.new_string","array.new"].includes(Me(a.init?.callee))){i=H(a,ae.body,i);continue}if(a.type==="VariableDeclaration"&&(["var","varip"].includes(a.kind)||a.kind==="let"&&["ForStatement","ForInStatement","WhileStatement","IfStatement"].includes(ae.body[i+1]?.type))){let n=function(s){return s?s.type==="ExpressionStatement"?s.expression?.type==="AssignmentExpression"&&g.has(V(s.expression.left)):s.type==="IfStatement"?n(s.consequent)||n(s.alternate):["ForStatement","ForInStatement","WhileStatement"].includes(s.type)?n(s.body):s.type==="BlockStatement"&&s.body.some(n):!1},r=[a],m=[],p=s=>s?.type==="VariableDeclaration"&&["var","varip"].includes(s.kind)&&s.init?.type==="Literal"&&["number","na"].includes(s.init.kind);for(;p(ae.body[i+1])&&r.length<8;)r.push(ae.body[++i]);let g=new Set(r.map(s=>V(s.id)));for(;n(ae.body[i+1])&&m.length<16;)m.push(ae.body[++i]);tt(r,m);continue}if(a.type==="FunctionDeclaration"){let r=V(a.id),m=a.params.map(V);(!r||x.has(r)||pe.has(r)||ge.has(r)||ve.has(r)||ye.has(r)||xe.has(r)||we.has(r)||Oe.has(r)||Ee.has(r)||G.has(r)||pe.size>=16||m.length>8||new Set(m).size!==m.length||m.some(p=>!p||G.has(p)||pe.has(p)))&&o("Unsupported function declaration"),pe.set(r,{params:m,paramTypes:a.params.map(p=>p.typeAnnotation?.name??null),body:a.body,scope:new Map(x),funcs:new Map(pe)});continue}if(a.type==="VariableDeclaration"&&a.kind==="let"&&(!a.typeAnnotation||gt.includes(a.typeAnnotation.name))){if(Array.isArray(a.id)){a.typeAnnotation&&o("Typed tuple unsupported"),Ve(a);continue}let r=V(a.id);(!r||x.has(r)||pe.has(r)||ge.has(r)||ve.has(r)||ye.has(r)||xe.has(r)||we.has(r)||Oe.has(r)||Ee.has(r)||G.has(r))&&o("Unsupported or duplicate declaration");let m=he(a.init);if(a.typeAnnotation&&m.some(p=>!He(a.typeAnnotation.name,p))&&o("Declaration type mismatch"),x.set(r,m),m.every(p=>typeof p=="number")){let p=Me(a.init?.callee);["input.int","input.float"].includes(p)?De.set(r,{type:"Literal",kind:"number",value:m[0]}):p==="input.source"?De.set(r,a.init.arguments[0]):De.set(r,a.init)}continue}let S=a.expression;if(R&&a.type==="ExpressionStatement"&&S?.type==="CallExpression"&&V(S.callee)==="alertcondition"){(S.arguments.length!==3||!Number.isSafeInteger(l)||t.some(u=>u.openTime+l>h))&&o("Historical alerts require three arguments and elapsed bars");let[r,m,p]=S.arguments,g=be(m),n=be(p);(typeof g!="string"||g.length>120||typeof n!="string"||n.length>2048)&&o("Invalid historical alert text");let s=he(r);ue.push({id:"alert-"+i,title:g,message:n});for(let u=0;u<U;u++)Ce(s[u])&&(ee.length>=1e4&&o("Too many historical alerts"),ee.push({type:"alertcondition",id:"alert-"+i,title:g,message:n,barIndex:u,barOpen:t[u].openTime,barEndExclusive:t[u].openTime+l}));continue}let $=V(S?.callee);(a.type!=="ExpressionStatement"||S?.type!=="CallExpression"||!["plot","hline"].includes($)||S.arguments.length<1||S.arguments.length>5)&&o("Only numeric plots and bounded horizontal lines are supported");let f="Plot "+(k.length+1),M=null,T={},D=new Set;for(let[r,m]of S.arguments.slice(1).entries()){let p=m.type==="AssignmentExpression"&&m.operator==="=",g=p?V(m.left):r===0?"title":null,n=p?m.right:m;if((!g||D.has(g))&&o("Invalid plot option"),D.add(g),g==="title")f=be(n),(typeof f!="string"||f.length>120)&&o("Unsupported plot title");else if(g==="color"){let s=Ze(n);n.type!=="ConditionalExpression"&&s[0]!==null?T.color=s[0]:M=s}else if(g==="linewidth"){let s=be(n);(!Number.isSafeInteger(s)||s<1||s>4)&&o("Unsupported plot width"),T.size=s}else if(g==="style"&&$==="plot"){let s=Fe(n);s==="plot.style_line"?T.style="solid":["plot.style_histogram","plot.style_columns","plot.style_circles"].includes(s)?T.figure=s==="plot.style_circles"?"circle":"bar":o("Unsupported plot style")}else g==="linestyle"&&$==="hline"&&["hline.style_solid","hline.style_dashed","hline.style_dotted"].includes(Fe(n))?(T.style=Fe(n)==="hline.style_solid"?"solid":"dashed",T.style==="dashed"&&(T.dashedValue=Fe(n)==="hline.style_dotted"?[1,3]:[4,4])):o("Unsupported plot option")}k.length>=12&&o("Too many plots");let L=he(S.arguments[0]);L.some(r=>typeof r!="number")&&o("Numeric plots only"),$==="hline"&&(!le(L[0])||L.some(r=>r!==L[0]))&&o("Horizontal line must be constant"),C!==null&&Ee.set(C,k.length),k.push({title:f,...C!==null?{plotKind:$}:{},...Object.keys(T).length?{visual:T}:{},points:L.map((r,m)=>({timestamp:t[m].openTime,value:le(r)?r:null,...M?{color:M[m]}:{}}))})}return!k.length&&!We.length&&!R&&o("No supported plots"),{version:Number(fe[1]),plots:k,...Z!==null?{precision:Z}:{},...We.length?{drawings:We}:{},...Ae.length?{fills:Ae}:{},compatibility:"mit_numeric_indicator_subset",externalParity:"unverified",...R?{alertReplay:{mode:"historical_all",delivery:"none",externalParity:"unverified",conditions:ue,events:ee}}:{}}}var X=e=>{throw Error(e)},yt=(e,t,l=!1)=>{let h=Number(e);return(!Number.isFinite(h)||h>t||(l?h<0:h<=0))&&X("Invalid strategy configuration"),h};var sr=e=>e?.type==="Literal"?e.value:X("Literal required");function Zt(e,t,{interval:l,now:h=Date.now(),tickSize:R,advanced:N=!1,libraries:v=[],contexts:W=[],symbol:z,workspaceHistory:Se=!1}={}){(typeof e!="string"||e.length>16384||!Number.isSafeInteger(l)||l<=0||t.some((k,Y)=>k.openTime+l>h||k.low<=0||Y&&k.openTime!==t[Y-1].openTime+l))&&X("Strategies require continuous positive elapsed candles");let{code:ne,imports:_e}=_t(xt(e).trimStart());!N&&_e.length&&X("Library imports require advanced strategy mode");let K=ne.split(`
`),fe=/^\/\/@version=(5|6)[ \t]*$/.exec(K.shift());for((!fe||K.some(k=>/^\s*\/\/\s*@version\b/.test(k)))&&X("Pine v5/v6 required");K.length&&/^\s*(?:\/\/.*)?$/.test(K[0]);)K.shift();let ae=K.shift(),O=/^strategy\(\s*"[^"\\\n]*"\s*((?:,\s*[^(),]+)*)\s*\)$/.exec(ae??"");O||X("Unsupported strategy declaration");let A={initialCapital:1e6,qty:1,commission:0,slippage:0,pyramiding:1},Z=new Set;for(let k of O[1].split(",").slice(1)){let Y=/^\s*(initial_capital|default_qty_type|default_qty_value|commission_type|commission_value|slippage|pyramiding|overlay)\s*=\s*(.*?)\s*$/.exec(k);(!Y||Z.has(Y[1]))&&X("Unsupported or duplicate strategy configuration"),Z.add(Y[1]);let[G,H,de]=Y;if(H==="overlay"){["true","false"].includes(de)||X("Invalid overlay option");continue}if(H==="default_qty_type"||H==="commission_type"){de!==(H==="default_qty_type"?"strategy.fixed":"strategy.commission.percent")&&X("Only fixed sizing and percent commission supported");continue}/^\d+(?:\.\d+)?$/.test(de)||X("Numeric literal required"),H==="initial_capital"&&(A.initialCapital=yt(de,1e9)),H==="default_qty_value"&&(A.qty=yt(de,1e6)),H==="commission_value"&&(A.commission=yt(de,5,!0)),H==="pyramiding"&&((!N||!Number.isSafeInteger(Number(de))||Number(de)>10)&&X("Pyramiding requires advanced mode and integer 0\u201310"),A.pyramiding=Math.max(1,Number(de))),H==="slippage"&&(A.slippage=yt(de,1e3,!0),(!Number.isInteger(A.slippage)||A.slippage&&!Number.isFinite(R))&&X("Slippage requires explicit tickSize"))}let F="//@version="+fe[1]+`
indicator("Strategy conditions")`,q=[],re=[],U=[],Q=[],x=!1;for(let k=0;k<K.length;k++){let We=function(Ae){let Ee={};for(let Oe of Ae.split(",").slice(1)){let dt=/^\s*(qty|qty_percent|limit|stop)\s*=\s*(\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*)\s*$/.exec(Oe);(!dt||Object.hasOwn(Ee,dt[1]))&&X("Invalid or duplicate order option");let nt=dt[1],rt=dt[2];/^[A-Za-z_]/.test(rt)?(N||X("Dynamic order arguments require advanced mode"),Ee[nt]={series:rt}):Ee[nt]=yt(rt,nt==="qty_percent"?100:nt==="qty"?1e6:1e12)}return Ee},Y=K[k];if(/^[ \t]*(?:\/\/.*)?$/.test(Y))continue;if(N&&/^plot\(/.test(Y)){Q.push(Y);continue}Q.length&&X("Strategy plots must follow order blocks");let G=/^if (.+)$/.exec(Y);if(!G){(x||!/^[A-Za-z_][A-Za-z0-9_]*\s*=[^=]/.test(Y)||/\b(?:strategy|alert|var)\b/.test(Y)||!N&&/\brequest\b/.test(Y))&&X("Only immutable signal definitions before order blocks supported"),q.push(Y);continue}x=!0,U.length>=(N?12:2)&&X("Strategy order statement limit");let H=K[++k]??"",de=/^(?: {4}|\t)strategy\.entry\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*strategy\.(long|short)((?:\s*,\s*(?:qty|limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(H),Ve=/^(?: {4}|\t)strategy\.close\(\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:qty|qty_percent)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(H),tt=/^(?: {4}|\t)strategy\.cancel\(\s*"([A-Za-z0-9_-]{1,64})"\s*\)$/.exec(H),at=/^(?: {4}|\t)strategy\.cancel_all\(\s*\)$/.exec(H),ot=/^(?: {4}|\t)strategy\.close_all\(\s*\)$/.exec(H),Ze=/^(?: {4}|\t)strategy\.exit\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*from_entry\s*=\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(H);if(de){let Ae=We(de[3]);!N&&(Ae.limit||Ae.stop)&&X("Unsupported entry order type"),U.push({type:"entry",id:de[1],direction:de[2]==="long"?1:-1,qty:Ae.qty??A.qty,limit:Ae.limit,stop:Ae.stop})}else if(Ve){let Ae=We(Ve[2]);(Ae.qty&&Ae.qty_percent||!N&&Object.keys(Ae).length)&&X("Unsupported close quantity"),U.push({type:"close",id:Ve[1],qty:Ae.qty,qty_percent:Ae.qty_percent})}else if(N&&(tt||at))U.push(tt?{type:"cancel",id:tt[1]}:{type:"cancel_all"});else if(ot&&N)U.push({type:"close_all"});else if(Ze&&N){let Ae=We(Ze[3]);!Ae.limit&&!Ae.stop&&X("Bracket requires stop or limit"),U.push({type:"exit",id:Ze[1],from:Ze[2],limit:Ae.limit,stop:Ae.stop})}else X("Unsupported order statement");re.push("plot(("+G[1]+')?1:0,"Signal '+U.length+'")')}let B=N&&(U.length===1||A.pyramiding>1||U.filter(k=>k.type==="entry").length>1||U.some(k=>k.type==="close_all"||k.type==="entry"&&k.limit!==void 0&&k.stop!==void 0)),J=B&&U.some(k=>k.type==="exit"||k.limit!==void 0||k.stop!==void 0),ce=new Set(U.filter(k=>k.type==="entry").map(k=>k.id));B?(!ce.size||U.some(k=>k.type==="close"&&!ce.has(k.id)||k.type==="exit"&&!ce.has(k.from)))&&X("Orders require matching entry IDs"):(U.length<2||U[0].type!=="entry"||U.slice(1).some(k=>k.type==="entry"||!["cancel","cancel_all"].includes(k.type)&&(k.from??k.id)!==U[0].id)||U.filter(k=>k.type==="exit").length>1||!N&&U.length!==2)&&X("Expected one entry followed by matching exits");let se=st(ne),ee=se.body;(ee.length!==1+q.length+U.length+Q.length||ee[0]?.expression?.callee?.name!=="strategy")&&X("Strategy parse mismatch");for(let k=0;k<U.length;k++){let Y=ee[1+q.length+k],G=Y?.consequent?.body?.[0]?.expression;(Y?.type!=="IfStatement"||Y.alternate||Y.consequent.body.length!==1||G?.callee?.object?.name!=="strategy"||G.callee.property?.name!==U[k].type||(["close_all","cancel_all"].includes(U[k].type)?G.arguments.length!==0:sr(G.arguments[0])!==U[k].id))&&X("Strategy block parse mismatch")}let ue=[...new Set(U.flatMap(k=>["qty","qty_percent","limit","stop"].map(Y=>k[Y]?.series).filter(Boolean)))];ue.length+re.length+Q.length>12&&X("Strategy signal and dynamic series limit");let pe=_e.map(k=>"import "+k.id+" as "+k.alias),ge=ct([F,...pe,...q,...re,...ue.map(k=>"plot("+k+")"),...Q].join(`
`),t,{interval:l,now:h,libraries:v,contexts:W,symbol:z,workspaceHistory:Se}),ve=st([F,...q,...re].join(`
`));mt([F,...q,...re].join(`
`),ve);let ye=k=>JSON.stringify(k,(Y,G)=>["loc","start","end","raw"].includes(Y)?void 0:G);for(let k=0;k<q.length;k++)ye(ee[k+1])!==ye(ve.body[k+1])&&X("Strategy variable parse mismatch");for(let k=0;k<U.length;k++)ye(ee[1+q.length+k].test)!==ye(ve.body[1+q.length+k].expression.arguments[0].test)&&X("Strategy condition parse mismatch");let xe=ge.plots.slice(U.length+ue.length);xe.length!==Q.length&&X("Strategy plot parse mismatch");let it=st([F,...Q].join(`
`));mt([F,...Q].join(`
`),it);for(let k=0;k<Q.length;k++)ye(ee[1+q.length+U.length+k])!==ye(it.body[1+k])&&X("Strategy plot parse mismatch");let we=ge.plots.map(k=>k.points.map(Y=>Y.value));function Ge(k,Y){let G={...k};for(let H of["qty","qty_percent","limit","stop"])if(k[H]?.series){let de=we[U.length+ue.indexOf(k[H].series)][Y];de===null&&X("Order argument unavailable on signal bar"),G[H]=yt(de,H==="qty_percent"?100:H==="qty"?1e6:1e12)}return G}let De=U[0],ze=A.slippage*(R??0),ut=A.commission/100;if(A.slippage&&t.some(k=>["open","high","low","close"].some(Y=>Math.abs(k[Y]/R-Math.round(k[Y]/R))>1e-6))&&X("Tick grid mismatch"),J)return{...ar({orders:U,signalValues:we,resolveOrder:Ge,candles:t,cfg:A,slip:ze,fee:ut,version:Number(fe[1])}),plots:xe};if(B)return{...ir({orders:U,signalValues:we,resolveOrder:Ge,candles:t,cfg:A,slip:ze,fee:ut,version:Number(fe[1])}),plots:xe};let Nt=[],Re=null,$e=null,Ue=null,Ye=0;function pt(k,Y,G){if(G.limit!==void 0&&G.stop!==void 0){(Y===1&&G.limit>=G.stop||Y===-1&&G.limit<=G.stop)&&X("Invalid bracket geometry");let H=pt(k,Y,{limit:G.limit}),de=pt(k,Y,{stop:G.stop});return H?.atOpen?H:de?.atOpen?de:(H&&de&&X("Ambiguous same-bar stop and limit"),H??de)}if(G.limit!==void 0){let H=G.limit;return(Y===1?k.open<=H:k.open>=H)?{price:k.open,atOpen:!0}:Y===1?k.low<=H?{price:H}:null:k.high>=H?{price:H}:null}if(G.stop!==void 0){let H=G.stop;return(Y===1?k.open>=H:k.open<=H)?{price:k.open+Y*ze,atOpen:!0}:Y===1?k.high>=H?{price:H+ze}:null:k.low<=H?{price:H-ze}:null}return{price:k.open+Y*ze,atOpen:!0}}function he(k,Y,G){let H=Math.abs(Re.size),de=G.qty!==void 0?Math.min(G.qty,H):G.qty_percent!==void 0?H*G.qty_percent/100:H;(Y<=0||de<=0)&&X("Invalid simulated exit");let Ve=(Re.entry_price+Y)*de*ut,tt=(Y-Re.entry_price)*de*De.direction-Ve;Nt.push({...Re,size:de*De.direction,exit_id:G.id,exit_time:k.openTime,exit_price:Y,commission:Ve,profit:tt}),Ye+=tt;let at=H-de;at<1e-10?(Re=null,Ue=null):Re={...Re,size:at*De.direction}}for(let k=0;k<t.length;k++){let Y=t[k];if($e?.type==="entry"){let de=pt(Y,De.direction,$e);if(de){let Ve=de.price;(Ve<=0||$e.qty*Ve*(1+ut)>A.initialCapital+Ye)&&X("Insufficient simulated capital"),Re={entry_id:De.id,entry_time:Y.openTime,entry_price:Ve,size:De.direction*$e.qty},$e=null}}else $e?.type==="close"&&(he(Y,Y.open-De.direction*ze,$e),$e=null);if(Re&&Ue){let de=pt(Y,-De.direction,Ue);de&&he(Y,de.price,Ue)}let G=U.filter((de,Ve)=>we[Ve][k]===1);if(G.length>1&&X("Ambiguous simultaneous signals"),!G.length)continue;let H=Ge(G[0],k);H.type==="cancel_all"||H.type==="cancel"?($e&&(H.type==="cancel_all"||$e.id===H.id)&&($e=null),Ue&&(H.type==="cancel_all"||Ue.id===H.id)&&(Ue=null)):H.type==="entry"&&!Re?$e=H:H.type==="close"&&Re?(Ue&&X("Market close with active bracket is unsupported"),$e=H):H.type==="exit"&&Re&&(Ue=H)}return{version:Number(fe[1]),plots:xe,compatibility:N?"mit_advanced_order_subset":"mit_fixed_market_strategy_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT numeric strategy subset",trades:Nt,openTrades:Re?[Re]:[],pending:[...$e?[$e]:[],...Ue?[Ue]:[]],netProfit:Ye,positionSize:Re?.size??0,configuration:A,limitations:N?["Next-bar activation; literal or signal-bar numeric order arguments, one position, partial market closes and full bracket exit","Ambiguous intrabar fills rejected; no pyramiding, reversal, liquidation or external parity","No real orders"]:["Next observed open fills, fixed size, one position, full close","No liquidation, intrabar path, reversal, limit or stop orders","No external parity or real orders"]}}}function ir({orders:e,signalValues:t,resolveOrder:l,candles:h,cfg:R,slip:N,fee:v,version:W}){let z=[],Se=[],ne=null,_e=0,K=()=>Math.sign(z[0]?.size??0),fe=()=>z.reduce((O,A)=>O+Math.abs(A.size),0);function ae(O,A,Z,F){(F<=0||!Number.isFinite(F))&&X("Invalid simulated exit price");for(let q=0;q<z.length&&A>1e-10;){let re=z[q],U=Math.abs(re.size),Q=Math.min(A,U),x=Math.sign(re.size),B=(re.entry_price+F)*Q*v,J=(F-re.entry_price)*Q*x-B;Se.push({...re,size:Q*x,exit_id:Z,exit_time:O.openTime,exit_price:F,commission:B,profit:J}),_e+=J,A-=Q,U-Q<1e-10?z.splice(q,1):(re.size=x*(U-Q),q++)}}for(let O=0;O<h.length;O++){let A=h[O];if(ne){let F=ne;if(ne=null,F.type==="entry"){let q=A.open+F.direction*N;if(q<=0&&X("Invalid simulated entry price"),K()&&K()!==F.direction&&ae(A,fe(),F.id,q),z.length<R.pyramiding){let re=(fe()+F.qty)*q,U=z.reduce((Q,x)=>Q+(q-x.entry_price)*x.size-Math.abs(x.size)*x.entry_price*v,0);re+F.qty*q*v>R.initialCapital+_e+U&&X("Insufficient simulated capital"),z.push({entry_id:F.id,entry_time:A.openTime,entry_price:q,size:F.direction*F.qty})}}else if(z.length){let q=F.type==="close_all"?fe():z.filter(U=>U.entry_id===F.id).reduce((U,Q)=>U+Math.abs(Q.size),0),re=Math.min(q,F.qty??q*(F.qty_percent??100)/100);re>0&&ae(A,re,F.id??"close_all",A.open-K()*N)}}let Z=e.map((F,q)=>t[q][O]===1?F:null).filter(Boolean);if(Z.length>1&&X("Ambiguous simultaneous signals"),Z.length){let F=l(Z[0],O);(F.type==="entry"&&(K()!==F.direction||z.length<R.pyramiding)||F.type==="close_all"&&z.length||F.type==="close"&&z.some(q=>q.entry_id===F.id))&&(ne=F)}}return{version:W,plots:[],compatibility:"mit_advanced_market_multi_entry_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT multi-entry market subset",trades:Se,openTrades:z,pending:ne?[ne]:[],netProfit:_e,positionSize:z.reduce((O,A)=>O+A.size,0),configuration:R,limitations:["Next-open market fills; bounded pyramiding, FIFO closes, direction reversal","No simultaneous signals, conditional multi-entry orders, liquidation or external parity","No real orders"]}}}function ar({orders:e,signalValues:t,resolveOrder:l,candles:h,cfg:R,slip:N,fee:v,version:W}){let z=[],Se=[],ne=new Map,_e=new Map,K=0,fe=null,ae=()=>Math.sign(z[0]?.size??0),O=()=>z.reduce((x,B)=>x+Math.abs(B.size),0),A=x=>z.filter(B=>B.entry_id===x).reduce((B,J)=>B+Math.abs(J.size),0);function Z(x,B,J){if(J.limit!==void 0){let ce=J.limit;return(B>0?x.open<=ce:x.open>=ce)?{price:x.open,atOpen:!0}:(B>0?x.low<=ce:x.high>=ce)?{price:ce,atOpen:!1}:null}if(J.stop!==void 0){let ce=J.stop;return(B>0?x.open>=ce:x.open<=ce)?{price:x.open+B*N,atOpen:!0}:(B>0?x.high>=ce:x.low<=ce)?{price:ce+B*N,atOpen:!1}:null}return{price:x.open+B*N,atOpen:!0}}function F(x,B){if(B.limit===void 0||B.stop===void 0)return Z(x,B.direction,B);if(B.activated)return Z(x,B.direction,{limit:B.limit});let J=Z(x,B.direction,{stop:B.stop});return J?(B.activated=!0,J.atOpen?Z(x,B.direction,{limit:B.limit}):(B.direction>0?B.limit>=B.stop:B.limit<=B.stop)?{price:B.stop,atOpen:!1}:((B.direction>0?x.low<=B.limit:x.high>=B.limit)&&X("Ambiguous intrabar stop-limit activation and fill"),null)):null}function q(x,B){let J=-ae();if(B.limit===void 0||B.stop===void 0)return Z(x,J,B);(J>0&&B.limit>=B.stop||J<0&&B.limit<=B.stop)&&X("Invalid bracket geometry");let ce=Z(x,J,{limit:B.limit}),se=Z(x,J,{stop:B.stop});return ce?.atOpen?ce:se?.atOpen?se:(ce&&se&&X("Ambiguous same-bar stop and limit"),ce??se)}function re(){for(let[x,B]of _e)A(B.from)||_e.delete(x)}function U(x,B,J,ce,se=null){if((!Number.isFinite(ce)||ce<=0)&&X("Invalid simulated exit price"),se!==null){let ee=B;for(let ue of z){if(ee<=1e-10)break;ue.entry_id!==se&&X("Bracket conflicts with FIFO allocation"),ee-=Math.abs(ue.size)}}for(let ee=0;ee<z.length&&B>1e-10;){let ue=z[ee],pe=Math.min(B,Math.abs(ue.size)),ge=Math.sign(ue.size),ve=(ue.entry_price+ce)*pe*v,ye=(ce-ue.entry_price)*pe*ge-ve;Se.push({...ue,size:pe*ge,exit_id:J,exit_time:x.openTime,exit_price:ce,commission:ve,profit:ye}),K+=ye,B-=pe,Math.abs(ue.size)-pe<1e-10?z.splice(ee,1):(ue.size-=pe*ge,ee++)}re()}function Q(x,B,J){(!Number.isFinite(J)||J<=0)&&X("Invalid simulated entry price"),ae()&&ae()!==B.direction&&U(x,O(),B.id,J),z.length>=R.pyramiding&&X("Concurrent pending orders exceed pyramiding limit");let ce=(O()+B.qty)*J,se=z.reduce((ee,ue)=>ee+(J-ue.entry_price)*ue.size-Math.abs(ue.size)*ue.entry_price*v,0);ce+B.qty*J*v>R.initialCapital+K+se&&X("Insufficient simulated capital"),z.push({entry_id:B.id,entry_time:x.openTime,entry_price:J,size:B.qty*B.direction})}for(let x=0;x<h.length;x++){let B=h[x],J=[];if(fe){let ee=fe;fe=null;let ue=ee.type==="close_all"?O():A(ee.id),pe=Math.min(ue,ee.qty??ue*(ee.qty_percent??100)/100);pe>0&&J.push({o:ee,price:B.open-ae()*N,atOpen:!0,qty:pe})}for(let ee of ne.values()){let ue=F(B,ee);ue&&J.push({o:ee,...ue})}for(let ee of _e.values())if(A(ee.from)){let ue=q(B,ee);ue&&J.push({o:ee,...ue,qty:A(ee.from)})}if(J.length>1&&X("Ambiguous concurrent conditional fills"),J.length){let{o:ee,price:ue,qty:pe}=J[0];ee.type==="entry"?(Q(B,ee,ue),ne.delete(ee.id)):(U(B,pe,ee.id??"close_all",ue,ee.type==="exit"?ee.from:null),ee.type==="exit"&&_e.delete(ee.id))}let ce=e.filter((ee,ue)=>t[ue][x]===1);if(ce.length>1&&X("Ambiguous simultaneous signals"),!ce.length)continue;let se=l(ce[0],x);se.type==="cancel_all"?(ne.clear(),_e.clear(),fe=null):se.type==="cancel"?(ne.delete(se.id),_e.delete(se.id),fe?.id===se.id&&(fe=null)):se.type==="entry"?(ae()!==se.direction||z.length<R.pyramiding)&&ne.set(se.id,{...se,activated:!1}):se.type==="exit"&&A(se.from)?([..._e.values()].some(ee=>ee.id!==se.id&&ee.from===se.from)&&X("Overlapping exit reservations unsupported"),_e.set(se.id,se)):(se.type==="close"&&A(se.id)||se.type==="close_all"&&z.length)&&(_e.size&&X("Market close with active bracket is unsupported"),fe=se)}return{version:W,plots:[],compatibility:"mit_advanced_conditional_multi_entry_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT conditional multi-entry subset",trades:Se,openTrades:z,pending:[...ne.values(),..._e.values(),...fe?[fe]:[]],netProfit:K,positionSize:z.reduce((x,B)=>x+B.size,0),configuration:R,limitations:["Next-bar activation; bounded pending IDs, conditional entry and bracket exits","Conflicting intrabar fills, FIFO conflicts and overlapping reservations rejected","No real orders or external parity"]}}}var Jt={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440};function wt(e,{allowSameSymbolContexts:t=!1,allowObservedUpdates:l=!1,allowWeekly:h=!1,workspaceHistory:R=!1,historicalLibraries:N=!1}={}){let v=h?{...Jt,"1W":10080}:Jt,W=R?16777216:N?2*1024*1024:524288,z=R?2e4:2e3;if(typeof e!="string"||e.length>W||new TextEncoder().encode(e).length>W)throw Error(R?"OHLCV workspace data exceeds 16 MiB":"OHLCV file exceeds 512 KiB");let Se=JSON.parse(e);if(Se?.updates!==void 0&&!l)throw Error("Recorded updates require observed replay mode");let{datasetId:ne,source:_e,symbol:K,timeframe:fe,rows:ae,tickSize:O,contexts:A,libraries:Z=[]}=Se??{};if(!St(Z,{historical:N}))throw Error("Invalid Pine library source pack");for(let x of[ne,_e,K])if(typeof x!="string"||x.length>120||!x.trim()||/[\u0000-\u001f\u007f]/.test(x))throw Error("Invalid dataset identity");if(typeof fe!="string"||!Object.hasOwn(v,fe)||!Array.isArray(ae)||!ae.length||ae.length>z)throw Error("Invalid timeframe or row count");if(O!==void 0&&(!Number.isFinite(O)||O<1e-8||O>1e6))throw Error("Invalid tickSize");let F=v[fe]*6e4,q=K==="CBOE:VIX"&&_e==="CBOE daily historical index (UTC day-end availability approximation; volume unavailable)"&&fe==="1D";if(fe==="1W"&&ae.some(x=>(x.timestamp-3456e5)%F!==0))throw Error("Weekly candles must open Monday UTC");let re,U=ae.map(x=>{let{timestamp:B,open:J,high:ce,low:se,close:ee,volume:ue}=x??{};if(!Number.isSafeInteger(B)||B<0||B+F>864e13||(q?B%F!==0||re!==void 0&&B<=re||ue!==null:re!==void 0&&B!==re+F)||![J,ce,se,ee].every(Number.isFinite)||!q&&!Number.isFinite(ue)||ce<Math.max(J,ee,se)||se>Math.min(J,ee)||ue<0)throw Error("Invalid or discontinuous OHLCV");return re=B,{openTime:B,open:J,high:ce,low:se,close:ee,volume:q?NaN:ue}}),Q=[];if(A!==void 0){if(!Array.isArray(A)||A.length>4)throw Error("Up to four explicit external contexts supported");let x=new Set;for(let B of A){if(!B||Object.hasOwn(B,"contexts")||Object.hasOwn(B,"libraries"))throw Error("Nested external contexts unsupported");let J=wt(JSON.stringify(B),{allowWeekly:h,workspaceHistory:R}),ce=JSON.stringify([J.identity.symbol,J.identity.timeframe]);if(x.has(ce)||J.identity.symbol===K&&(!t&&v[J.identity.timeframe]*6e4>=F||v[J.identity.timeframe]*6e4===F))throw Error("Duplicate or non-lower same-symbol external context");x.add(ce),Q.push({symbol:J.identity.symbol,reference:J.reference,interval:v[J.identity.timeframe]*6e4,candles:J.candles,identity:J.identity})}}return{identity:{datasetId:ne,source:_e,symbol:K,timeframe:fe,...O===void 0?{}:{tickSize:O},...Q.length?{contexts:Q.map(x=>x.identity)}:{}},candles:U,contexts:Q,libraries:Z,reference:q}}var lr={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440},cr=async e=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e))),t=>t.toString(16).padStart(2,"0")).join("");async function ur({source:e,dataset:t,mode:l,workspaceHistory:h=!1},R=()=>{}){if(l!==void 0&&!["indicator","alert-replay","strategy","advanced-strategy"].includes(l))return{parse:"not run",execution:"unavailable",error:"Unsupported Pine execution mode."};let N;try{N=wt(t,{workspaceHistory:h===!0})}catch(v){return{parse:"not run",execution:"not run",error:String(v.message).slice(0,500)}}try{if((N.reference||N.contexts.some(z=>z.reference))&&l!=="indicator"&&l!==void 0)throw Error("Financial history supports standard indicators only");let v={interval:lr[N.identity.timeframe]*6e4,tickSize:N.identity.tickSize,alertReplay:l==="alert-replay",advanced:l==="advanced-strategy",contexts:N.contexts,symbol:N.identity.symbol,libraries:N.libraries,workspaceHistory:h===!0},W=["strategy","advanced-strategy"].includes(l)?Zt(e,N.candles,v):ct(e,N.candles,v);return R(),{...W,parse:"passed",execution:"passed",data:{...N.identity,sha256:await cr(t),rows:N.candles.length,firstOpen:N.candles[0].openTime,lastOpen:N.candles.at(-1).openTime}}}catch(v){return{parse:"failed",execution:"not run",error:String(v.message).slice(0,500)}}}if(typeof DedicatedWorkerGlobalScope<"u"&&globalThis instanceof DedicatedWorkerGlobalScope){for(let e of["fetch","XMLHttpRequest","WebSocket","WebSocketStream","EventSource","WebTransport","RTCPeerConnection","webkitRTCPeerConnection","importScripts","Worker","SharedWorker","BroadcastChannel","indexedDB","caches"])Object.defineProperty(globalThis,e,{value:void 0,writable:!1,configurable:!1});globalThis.addEventListener("message",async({data:e,ports:[t]})=>{if(t){t.postMessage({type:"loaded"});try{let l=await ur(e,()=>t.postMessage({type:"parsed"}));t.postMessage({type:"result",result:l})}finally{t.close()}}},{once:!0})}export{wt as parseMitDataset,ur as runMitIndicator};
