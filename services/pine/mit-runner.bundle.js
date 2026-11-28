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
var Xt={"Std.greaterOrEqual":{stdName:"Std.greaterOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.lessOrEqual":{stdName:"Std.lessOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.equal":{stdName:"Std.equal",returnsBoolean:!0,supportsEpsilon:!0},"Std.greater":{stdName:"Std.greater",returnsBoolean:!0,supportsEpsilon:!0},"Std.less":{stdName:"Std.less",returnsBoolean:!0,supportsEpsilon:!0}},Qt={"Std.ge":{stdName:"Std.ge",returnsBoolean:!1},"Std.le":{stdName:"Std.le",returnsBoolean:!1},"Std.eq":{stdName:"Std.eq",returnsBoolean:!1},"Std.neq":{stdName:"Std.neq",returnsBoolean:!1},"Std.gt":{stdName:"Std.gt",returnsBoolean:!1},"Std.lt":{stdName:"Std.lt",returnsBoolean:!1}};({...Xt,...Qt});var en={"math.abs":{jsName:"Math.abs",isMath:!0,argCount:1,description:"Absolute value"},"math.sign":{jsName:"Math.sign",isMath:!0,argCount:1,description:"Sign of number (-1, 0, 1)"},"math.floor":{jsName:"Math.floor",isMath:!0,argCount:1,description:"Round down to nearest integer"},"math.ceil":{jsName:"Math.ceil",isMath:!0,argCount:1,description:"Round up to nearest integer"},"math.round":{jsName:"Math.round",isMath:!0,argCount:1,description:"Round to nearest integer"},"math.round_to_mintick":{jsName:"_roundToMintick",isMath:!1,argCount:1,description:"Round to minimum tick size"}},tn={"math.pow":{jsName:"Math.pow",isMath:!0,argCount:2,description:"Base raised to power"},"math.sqrt":{jsName:"Math.sqrt",isMath:!0,argCount:1,description:"Square root"},"math.exp":{jsName:"Math.exp",isMath:!0,argCount:1,description:"e raised to power"},"math.log":{jsName:"Math.log",isMath:!0,argCount:1,description:"Natural logarithm"},"math.log10":{jsName:"Math.log10",isMath:!0,argCount:1,description:"Base 10 logarithm"}},nn={"math.sin":{jsName:"Math.sin",isMath:!0,argCount:1,description:"Sine (radians)"},"math.cos":{jsName:"Math.cos",isMath:!0,argCount:1,description:"Cosine (radians)"},"math.tan":{jsName:"Math.tan",isMath:!0,argCount:1,description:"Tangent (radians)"},"math.asin":{jsName:"Math.asin",isMath:!0,argCount:1,description:"Arcsine (returns radians)"},"math.acos":{jsName:"Math.acos",isMath:!0,argCount:1,description:"Arccosine (returns radians)"},"math.atan":{jsName:"Math.atan",isMath:!0,argCount:1,description:"Arctangent (returns radians)"},"math.todegrees":{jsName:"_toDegrees",isMath:!1,argCount:1,description:"Convert radians to degrees"},"math.toradians":{jsName:"_toRadians",isMath:!1,argCount:1,description:"Convert degrees to radians"}},rn={"math.max":{jsName:"Math.max",isMath:!0,minArgs:2,description:"Maximum of values"},"math.min":{jsName:"Math.min",isMath:!0,minArgs:2,description:"Minimum of values"},"math.avg":{jsName:"_avg",isMath:!1,minArgs:2,description:"Average of values"},"math.sum":{jsName:"_pineSum",isMath:!1,minArgs:1,description:"Sum of values"}},sn={"math.random":{jsName:"Math.random",isMath:!0,argCount:0,description:"Random number between 0 and 1"}},Vt={...en,...tn,...nn,...rn,...sn};var an={"ta.sma":{stdName:"Std.sma",needsSeries:!0,contextArg:!0,argCount:2,description:"Simple Moving Average"},"ta.ema":{stdName:"Std.ema",needsSeries:!0,contextArg:!0,argCount:2,description:"Exponential Moving Average"},"ta.wma":{stdName:"Std.wma",needsSeries:!0,contextArg:!0,argCount:2,description:"Weighted Moving Average"},"ta.rma":{stdName:"Std.rma",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Moving Average (used in RSI)"},"ta.vwma":{stdName:"Std.vwma",needsSeries:!0,contextArg:!0,argCount:2,description:"Volume-Weighted Moving Average"},"ta.swma":{stdName:"Std.swma",needsSeries:!0,contextArg:!0,argCount:1,description:"Symmetrically Weighted Moving Average (length 4)"},"ta.alma":{stdName:"Std.alma",needsSeries:!0,contextArg:!0,argCount:4,description:"Arnaud Legoux Moving Average (series, length, offset, sigma)"},"ta.hma":{stdName:"StdPlus.hma",needsSeries:!0,contextArg:!0,argCount:2,description:"Hull Moving Average"},"ta.linreg":{stdName:"Std.linreg",needsSeries:!0,contextArg:!0,argCount:3,description:"Linear Regression (series, length, offset)"},"ta.smma":{stdName:"Std.smma",needsSeries:!0,contextArg:!0,argCount:2,description:"Smoothed Moving Average (SMMA)"},"ta.sum":{stdName:"Std.sum",needsSeries:!0,contextArg:!0,argCount:2,description:"Sliding sum of last y values of x"}},on={"ta.rsi":{stdName:"Std.rsi",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Strength Index"},"ta.stoch":{stdName:"Std.stoch",needsSeries:!1,contextArg:!0,argCount:4,description:"Stochastic (close, high, low, length)"},"ta.tsi":{stdName:"Std.tsi",needsSeries:!0,contextArg:!0,argCount:3,description:"True Strength Index (series, short, long)"},"ta.cci":{stdName:"Std.cci",needsSeries:!0,contextArg:!0,argCount:2,description:"Commodity Channel Index (source, length)"},"ta.mfi":{stdName:"Std.mfi",needsSeries:!1,contextArg:!0,argCount:2,description:"Money Flow Index (hlc3, length)"},"ta.roc":{stdName:"Std.roc",needsSeries:!0,contextArg:!0,argCount:2,description:"Rate of Change"},"ta.mom":{stdName:"StdPlus.mom",needsSeries:!0,contextArg:!0,argCount:2,description:"Momentum"},"ta.change":{stdName:"Std.change",needsSeries:!0,contextArg:!1,argCount:2,description:"Difference from n bars ago"},"ta.percentrank":{stdName:"Std.percentrank",needsSeries:!0,contextArg:!0,argCount:2,description:"Percent Rank"},"ta.wpr":{stdName:"StdPlus.wpr",needsSeries:!1,contextArg:!0,argCount:1,description:"Williams %R oscillator (-100 to 0 range)"},"ta.cmo":{stdName:"StdPlus.cmo",needsSeries:!0,contextArg:!0,argCount:2,description:"Chande Momentum Oscillator"},"ta.ao":{stdName:"StdPlus.ao",needsSeries:!1,contextArg:!0,argCount:0,description:"Awesome Oscillator (Bill Williams)"}},ln={"ta.atr":{stdName:"Std.atr",needsSeries:!1,contextArg:!0,argCount:1,description:"Average True Range"},"ta.tr":{stdName:"Std.tr",needsSeries:!1,contextArg:!0,argCount:0,description:"True Range"},"ta.stdev":{stdName:"Std.stdev",needsSeries:!0,contextArg:!0,argCount:2,description:"Standard Deviation"},"ta.variance":{stdName:"Std.variance",needsSeries:!0,contextArg:!0,argCount:2,description:"Variance"},"ta.dev":{stdName:"Std.dev",needsSeries:!0,contextArg:!0,argCount:2,description:"Deviation from SMA"}},cn={"ta.highest":{stdName:"Std.highest",needsSeries:!0,contextArg:!0,argCount:2,description:"Highest value over length bars"},"ta.lowest":{stdName:"Std.lowest",needsSeries:!0,contextArg:!0,argCount:2,description:"Lowest value over length bars"},"ta.highestbars":{stdName:"Std.highestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to highest bar"},"ta.lowestbars":{stdName:"Std.lowestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to lowest bar"},"ta.median":{stdName:"Std.median",needsSeries:!0,contextArg:!0,argCount:2,description:"Median value over length bars"},"ta.mode":{stdName:"Std.mode",needsSeries:!0,contextArg:!0,argCount:2,description:"Mode value over length bars"}},un={"ta.adx":{stdName:"Std.adx",needsSeries:!1,contextArg:!0,argCount:2,description:"Average Directional Index (diLength, adxSmoothing)"},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, atrPeriod)"},"ta.sar":{stdName:"Std.sar",needsSeries:!1,contextArg:!0,argCount:3,description:"Parabolic SAR (start, inc, max)"},"ta.pivothigh":{stdName:"Std.pivothigh",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot High (series, leftbars, rightbars)"},"ta.pivotlow":{stdName:"Std.pivotlow",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot Low (series, leftbars, rightbars)"}},pn={"ta.cross":{stdName:"Std.cross",needsSeries:!1,contextArg:!0,argCount:2,description:"Two series crossed each other"},"ta.crossover":{stdName:"StdPlus.crossover",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed above second"},"ta.crossunder":{stdName:"StdPlus.crossunder",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed below second"},"ta.rising":{stdName:"Std.rising",needsSeries:!0,contextArg:!0,argCount:2,description:"Series rising for length bars"},"ta.falling":{stdName:"Std.falling",needsSeries:!0,contextArg:!0,argCount:2,description:"Series falling for length bars"}},dn={"ta.obv":{stdName:"Std.obv",needsSeries:!1,contextArg:!0,argCount:0,description:"On Balance Volume"},"ta.cum":{stdName:"Std.cum",needsSeries:!0,contextArg:!0,argCount:1,description:"Cumulative sum"},"ta.accdist":{stdName:"Std.accdist",needsSeries:!1,contextArg:!0,argCount:0,description:"Accumulation/Distribution Index"},"ta.vwap":{stdName:"StdPlus.vwap",needsSeries:!1,contextArg:!0,argCount:0,description:"Volume-Weighted Average Price"}},fn={"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)"},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)"},"ta.bbw":{stdName:"StdPlus.bbw",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands Width"},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)"},"ta.kcw":{stdName:"StdPlus.kcw",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels Width"},"ta.donchian":{stdName:"Std.donchian",needsSeries:!1,contextArg:!0,argCount:1,description:"Donchian Channels"}},hn={"ta.correlation":{stdName:"Std.correlation",needsSeries:!1,contextArg:!0,argCount:3,description:"Correlation coefficient (series1, series2, length)"},"ta.cov":{stdName:"Std.cov",needsSeries:!1,contextArg:!0,argCount:3,description:"Covariance (series1, series2, length)"}},mn={"ta.barssince":{stdName:"Std.barssince",needsSeries:!1,contextArg:!0,argCount:1,description:"Bars since condition was true"},"ta.valuewhen":{stdName:"Std.valuewhen",needsSeries:!1,contextArg:!0,argCount:3,description:"Value when condition was true (condition, source, occurrence)"}},zt={"ta.macd":{stdName:"StdPlus.macd",needsSeries:!0,contextArg:!0,argCount:4,description:"MACD (series, fastLen, slowLen, signalLen)",outputCount:3,outputNames:["macdLine","signalLine","histogram"]},"ta.dmi":{stdName:"Std.dmi",needsSeries:!1,contextArg:!0,argCount:2,description:"Directional Movement Index (diLength, adxSmoothing)",outputCount:5,outputNames:["plusDI","minusDI","dx","adx","adxr"]},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, period)",outputCount:2,outputNames:["supertrend","direction"]}},Ut={...an,...on,...ln,...cn,...un,...pn,...dn,...fn,...hn,...mn},gn={year:{stdName:"Std.year",needsContext:!0,description:"Year of current bar in exchange timezone"},month:{stdName:"Std.month",needsContext:!0,description:"Month of current bar (1-12)"},weekofyear:{stdName:"Std.weekofyear",needsContext:!0,description:"Week number of year"},dayofmonth:{stdName:"Std.dayofmonth",needsContext:!0,description:"Day of month (1-31)"},dayofweek:{stdName:"Std.dayofweek",needsContext:!0,description:"Day of week (1=Sunday, 7=Saturday)"},hour:{stdName:"Std.hour",needsContext:!0,description:"Hour (0-23)"},minute:{stdName:"Std.minute",needsContext:!0,description:"Minute (0-59)"},second:{stdName:"Std.second",needsContext:!0,description:"Second (0-59)"}},yn={"timeframe.period":{stdName:"Std.period",needsContext:!0,description:'Current resolution string (e.g., "60", "D", "W")'},"timeframe.isdwm":{stdName:"Std.isdwm",needsContext:!0,description:"Is daily, weekly, or monthly timeframe"},"timeframe.isintraday":{stdName:"Std.isintraday",needsContext:!0,description:"Is intraday timeframe"},"timeframe.isdaily":{stdName:"Std.isdaily",needsContext:!0,description:"Is daily timeframe"},"timeframe.isweekly":{stdName:"Std.isweekly",needsContext:!0,description:"Is weekly timeframe"},"timeframe.ismonthly":{stdName:"Std.ismonthly",needsContext:!0,description:"Is monthly timeframe"},"timeframe.multiplier":{stdName:"Std.interval",needsContext:!0,description:"Timeframe multiplier"}},bn={time:{stdName:"Std.time",needsContext:!0,description:"UNIX time of current bar opening"},time_close:{stdName:"_getTimeClose",needsContext:!0,description:"UNIX time of current bar closing (calculated from bar open + timeframe)"},time_tradingday:{stdName:"_getTradingDayTime",needsContext:!0,description:"UNIX time of trading day start (midnight of the trading day)"}},_n={"session.ismarket":{stdName:"_isMarketSession",needsContext:!0,description:"Is regular market session"},"session.ispremarket":{stdName:"_isPremarket",needsContext:!0,description:"Is premarket session"},"session.ispostmarket":{stdName:"_isPostmarket",needsContext:!0,description:"Is postmarket session"}},Wt={...gn,...yn,...bn,..._n},Nn={"array.new":{stdName:"_arrayNew",description:"Create new array (Pine v6 generic, type stripped by parser)"},"array.new_line":{stdName:"_arrayNewLine",description:"Create new line array"},"array.new_box":{stdName:"_arrayNewBox",description:"Create new box array"},"array.new_label":{stdName:"_arrayNewLabel",description:"Create new label array"},"array.new_table":{stdName:"_arrayNewTable",description:"Create new table array"},"array.new_color":{stdName:"_arrayNewAny",description:"Create new color array"},"array.new_map":{stdName:"_arrayNewAny",description:"Create new map array"},"array.new_matrix":{stdName:"_arrayNewAny",description:"Create new matrix array"},"array.new_float":{stdName:"_arrayNewFloat",description:"Create new float array"},"array.new_int":{stdName:"_arrayNewInt",description:"Create new int array"},"array.new_bool":{stdName:"_arrayNewBool",description:"Create new bool array"},"array.new_string":{stdName:"_arrayNewString",description:"Create new string array"},"array.push":{stdName:"_arrayPush",description:"Add element to end"},"array.unshift":{stdName:"_arrayUnshift",description:"Add element to start"},"array.pop":{stdName:"_arrayPop",description:"Remove and return last element"},"array.shift":{stdName:"_arrayShift",description:"Remove and return first element"},"array.remove":{stdName:"_arrayRemove",description:"Remove and return element at index"},"array.get":{stdName:"_arrayGet",description:"Get element at index"},"array.set":{stdName:"_arraySet",description:"Set element at index"},"array.size":{stdName:"_arraySize",description:"Get array size"},"array.avg":{stdName:"_arrayAvg",description:"Average of array elements"},"array.sum":{stdName:"_arraySum",description:"Sum of array elements"},"array.min":{stdName:"_arrayMin",description:"Minimum element"},"array.max":{stdName:"_arrayMax",description:"Maximum element"},"array.stdev":{stdName:"_arrayStdev",description:"Standard deviation of elements"},"array.variance":{stdName:"_arrayVariance",description:"Variance of elements"},"array.sort":{stdName:"_arraySort",description:"Sort array"},"array.reverse":{stdName:"_arrayReverse",description:"Reverse array"},"array.slice":{stdName:"_arraySlice",description:"Get array slice"},"array.concat":{stdName:"_arrayConcat",description:"Concatenate arrays"},"array.copy":{stdName:"_arrayCopy",description:"Copy array"},"array.clear":{stdName:"_arrayClear",description:"Clear array"},"array.includes":{stdName:"_arrayIncludes",description:"Check if array includes value"},"array.indexof":{stdName:"_arrayIndexOf",description:"Find index of value"},"array.lastindexof":{stdName:"_arrayLastIndexOf",description:"Find last index of value"},"array.join":{stdName:"_arrayJoin",description:"Join array to string"},"array.from":{stdName:"_arrayFrom",description:"Create array from argument list"}},vn=`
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
${vn}`,Fn={...$n,...Rn,...On,...Pn,...Mn,...xn,...wn,...In,...Nn,...En,...kn,...Ln,...Bn};var $t=["left","top","right","bottom","border_color","border_width","border_style","extend","xloc","bgcolor","text","text_size","text_color","text_halign","text_valign","text_wrap","force_overlay","text_font_family"],Rt=["x1","y1","x2","y2","xloc","extend","color","style","width","force_overlay"],Ot=["x","y","text","xloc","yloc","color","style","textcolor","size","textalign","tooltip","text_font_family","force_overlay","text_formatting"],Pt=["line1","line2","color"],Lt=["position","columns","rows","bgcolor","frame_color","frame_width","border_color","border_width","force_overlay"],Bt=["table_id","column","row","text","width","height","text_color","text_halign","text_valign","text_size","bgcolor","tooltip","text_font_family","text_formatting"],Dn={box:{name:"box",functions:{new:{canonicalArgs:$t,handleFields:{left:"left",top:"top",right:"right",bottom:"bottom",border_color:"border_color",border_width:"border_width",border_style:"border_style",extend:"extend",xloc:"xloc",bgcolor:"bgcolor",text:"text",text_size:"text_size",text_color:"text_color",text_halign:"text_halign",text_valign:"text_valign",text_wrap:"text_wrap",force_overlay:"force_overlay",text_font_family:"text_font_family"},visualEventArgs:$t},delete:{canonicalArgs:["id"]},set_left:{canonicalArgs:["id","left"]},set_right:{canonicalArgs:["id","right"]},set_top:{canonicalArgs:["id","top"]},set_bottom:{canonicalArgs:["id","bottom"]},set_extend:{canonicalArgs:["id","extend"]},set_bgcolor:{canonicalArgs:["id","color"]},set_border_color:{canonicalArgs:["id","color"]},set_border_width:{canonicalArgs:["id","width"]},set_text_color:{canonicalArgs:["id","color"]},get_left:{canonicalArgs:["id"]},get_right:{canonicalArgs:["id"]},get_top:{canonicalArgs:["id"]},get_bottom:{canonicalArgs:["id"]}},constants:[]},line:{name:"line",functions:{new:{canonicalArgs:Rt,handleFields:{x1:"x1",y1:"y1",x2:"x2",y2:"y2",xloc:"xloc",extend:"extend",color:"color",style:"style",width:"width",force_overlay:"force_overlay"},visualEventArgs:Rt},delete:{canonicalArgs:["id"]},set_x2:{canonicalArgs:["id","x2"]},set_xy1:{canonicalArgs:["id","x","y"]},set_xy2:{canonicalArgs:["id","x","y"]},set_color:{canonicalArgs:["id","color"]},get_x2:{canonicalArgs:["id"]},get_y1:{canonicalArgs:["id"]},get_y2:{canonicalArgs:["id"]}},constants:[{name:"style_solid",value:"solid"},{name:"style_dashed",value:"dashed"},{name:"style_dotted",value:"dotted"},{name:"style_arrow_left",value:"arrow_left"},{name:"style_arrow_right",value:"arrow_right"},{name:"style_arrow_both",value:"arrow_both"}]},label:{name:"label",functions:{new:{canonicalArgs:Ot,handleFields:{x:"x",y:"y",text:"text",xloc:"xloc",yloc:"yloc",color:"color",style:"style",textcolor:"textcolor",size:"size",textalign:"textalign",tooltip:"tooltip",text_font_family:"text_font_family",force_overlay:"force_overlay",text_formatting:"text_formatting"},visualEventArgs:Ot},delete:{canonicalArgs:["id"]},set_text:{canonicalArgs:["id","text"]},get_text:{canonicalArgs:["id"]},set_tooltip:{canonicalArgs:["id","tooltip"]},set_textcolor:{canonicalArgs:["id","color"]},set_style:{canonicalArgs:["id","style"]},set_xy:{canonicalArgs:["id","x","y"]},set_x:{canonicalArgs:["id","x"]},set_y:{canonicalArgs:["id","y"]},get_y:{canonicalArgs:["id"]}},constants:[{name:"style_none",value:"none"},{name:"style_xcross",value:"xcross"},{name:"style_cross",value:"cross"},{name:"style_triangleup",value:"triangleup"},{name:"style_triangledown",value:"triangledown"},{name:"style_flag",value:"flag"},{name:"style_circle",value:"circle"},{name:"style_arrowup",value:"arrowup"},{name:"style_arrowdown",value:"arrowdown"},{name:"style_square",value:"square"},{name:"style_diamond",value:"diamond"},{name:"style_label_up",value:"label_up"},{name:"style_label_down",value:"label_down"},{name:"style_label_left",value:"label_left"},{name:"style_label_right",value:"label_right"},{name:"style_label_lower_left",value:"label_lower_left"},{name:"style_label_lower_right",value:"label_lower_right"},{name:"style_label_upper_left",value:"label_upper_left"},{name:"style_label_upper_right",value:"label_upper_right"},{name:"style_label_center",value:"label_center"}]},linefill:{name:"linefill",functions:{new:{canonicalArgs:Pt,handleFields:{line1:"line1",line2:"line2",color:"color"},visualEventArgs:Pt},delete:{canonicalArgs:["id"]},set_color:{canonicalArgs:["id","color"]},get_line1:{canonicalArgs:["id"]},get_line2:{canonicalArgs:["id"]}},constants:[]},table:{name:"table",functions:{new:{canonicalArgs:Lt,handleFields:{position:"position",columns:"columns",rows:"rows",bgcolor:"bgcolor",frame_color:"frame_color",frame_width:"frame_width",border_color:"border_color",border_width:"border_width",force_overlay:"force_overlay"},visualEventArgs:Lt},cell:{canonicalArgs:Bt,visualEventArgs:Bt},clear:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]},merge_cells:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]}},constants:[]}};function Vn(e){return Dn[e]}function zn(e,t){return Vn(e)?.functions[t]}var Ft=new Map;function Un(){let e=[Ut,Vt,Wt,Fn,zt];for(let t of e)for(let[l,m]of Object.entries(t))Ft.has(l)||Ft.set(l,m)}Un();var Wn={"box.new":{colors:["border_color","bgcolor"],linewidth:"border_width"},"label.new":{colors:["color","textcolor"]},"line.new":{colors:["color"],linewidth:"width"},"linefill.new":{colors:["color"]},"table.cell":{colors:["text_color","bgcolor"]}};function qn(){let e={};for(let[t,l]of Object.entries(Wn)){let[m,R]=t.split("."),b=m&&R?zn(m,R)?.visualEventArgs:void 0;if(!b)continue;let x=l.colors.map(U=>b.indexOf(U)).filter(U=>U>=0),W=l.linewidth===void 0?null:b.indexOf(l.linewidth);e[t]={colorIndices:x,linewidthIndex:typeof W=="number"&&W>=0?W:null}}return e}var jn=qn(),fr=`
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
`?(this.line++,this.column=1,this.pos++):this.advance();if(e>0)throw new Error(`Unterminated block comment at ${this.line}:${this.column}`)}readNumber(){let e="",t=!1,l=this.pos;for(;this.pos<this.code.length&&(/\d/.test(this.code[this.pos])||this.code[this.pos]===".");){if(this.code[this.pos]==="."){if(t)break;t=!0}e+=this.code[this.pos],this.advance()}if(this.code[this.pos]==="e"||this.code[this.pos]==="E")for(e+=this.code[this.pos],this.advance(),(this.code[this.pos]==="+"||this.code[this.pos]==="-")&&(e+=this.code[this.pos],this.advance());this.pos<this.code.length&&/\d/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:c.NUMBER,value:e,line:this.line,column:this.column-e.length,start:l,end:this.pos})}readString(e){let t="",l=this.pos,m=this.line,R=this.column;for(this.advance();this.pos<this.code.length&&this.code[this.pos]!==e;){if(this.code[this.pos]===`
`)throw new Error(`Unterminated string literal at ${m}:${R}. String contains unescaped newline.`);if(this.code[this.pos]==="\\"){if(this.advance(),this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${m}:${R}. Unexpected end of input after escape character.`);let b=this.code[this.pos];switch(b){case"n":t+=`
`;break;case"t":t+="	";break;case"r":t+="\r";break;case"\\":t+="\\";break;case'"':t+='"';break;case"'":t+="'";break;case"0":t+="\0";break;case"b":t+="\b";break;case"f":t+="\f";break;case"v":t+="\v";break;case"u":if(this.pos+4<this.code.length){let x=this.code.slice(this.pos+1,this.pos+5);/^[0-9A-Fa-f]{4}$/.test(x)?(t+=String.fromCharCode(Number.parseInt(x,16)),this.advance(),this.advance(),this.advance(),this.advance()):t+="\\u"}else t+="\\u";break;case"x":if(this.pos+2<this.code.length){let x=this.code.slice(this.pos+1,this.pos+3);/^[0-9A-Fa-f]{2}$/.test(x)?(t+=String.fromCharCode(Number.parseInt(x,16)),this.advance(),this.advance()):t+="\\x"}else t+="\\x";break;default:t+=b}}else t+=this.code[this.pos];this.advance()}if(this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${m}:${R}. Missing closing quote.`);this.advance(),this.tokens.push({type:c.STRING,value:t,line:this.line,column:this.column-t.length-2,start:l,end:this.pos})}readIdentifier(){let e="",t=this.pos;for(;this.pos<this.code.length&&/[a-zA-Z0-9_]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();if(e==="true"||e==="false")this.tokens.push({type:c.BOOLEAN,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos});else if(e==="na"){let l=this.pos;for(;l<this.code.length&&(this.code[l]===" "||this.code[l]==="	");)l++;let m=this.code[l]==="(";this.tokens.push({type:m?c.IDENTIFIER:c.NA,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}else Gn.has(e)||qt.includes(e)?["and","or","not"].includes(e)?this.tokens.push({type:c.OPERATOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:c.KEYWORD,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:c.IDENTIFIER,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}readColor(){let e="#",t=this.pos;for(this.advance();this.pos<this.code.length&&/[0-9A-Fa-f]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:c.COLOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}handlePunctuation(e){if(e===":"&&this.peek()==="=")return!1;let t={"(":c.LPAREN,")":c.RPAREN,"[":c.LBRACKET,"]":c.RBRACKET,"{":c.LBRACE,"}":c.RBRACE,",":c.COMMA,":":c.COLON,".":c.DOT};return t[e]?(e==="("||e==="["||e==="{"?this.bracketDepth++:(e===")"||e==="]"||e==="}")&&this.bracketDepth>0&&this.bracketDepth--,this.addToken(t[e],e,1),this.advance(),!0):!1}handleOperator(){for(let e of Hn)if(this.code.slice(this.pos,this.pos+e.length)===e)return this.addToken(c.OPERATOR,e,e.length),this.advance(e.length),!0;return!1}},vt=class extends Error{constructor(e,t,l,m){super(`[line ${t}:${l}] Error at '${m}': ${e}`),this.name="ParseError",this.line=t,this.column=l,this.tokenValue=m}},Yn=1e5,Dt=["int","float","bool","string","color","line","label","box","table","array","map","matrix"],Zn=class{constructor(e){if(this.current=0,this.errors=[],this.recursionDepth=0,e.length>1e5)throw new Error(`Input too large: ${e.length} tokens exceeds maximum of ${Yn}`);this.tokens=e}match(...e){for(let t of e)if(this.check(t))return this.advance(),!0;return!1}matchOperator(...e){return(this.check(c.OPERATOR)||this.check(c.KEYWORD))&&e.includes(this.peek().value)?(this.advance(),!0):!1}check(e){return this.isAtEnd()?!1:this.peek().type===e}advance(){return this.isAtEnd()||this.current++,this.previous()}isAtEnd(){return this.peek().type===c.EOF}peek(){return this.tokens[this.current]}peekNext(){return this.tokens[this.current+1]}previous(){return this.tokens[this.current-1]}consume(e,t){if(this.check(e))return this.advance();throw this.error(this.peek(),t)}error(e,t){return new vt(t,e.line,e.column,e.value)}synchronize(){for(this.advance();!this.isAtEnd();){if(this.previous().type===c.NEWLINE)return;switch(this.peek().type){case c.KEYWORD:case c.RBRACE:case c.RPAREN:case c.RBRACKET:return}this.advance()}}checkTypeAnnotation(){if(!this.check(c.IDENTIFIER))return!1;let e=this.peek().value;return Dt.includes(e)}checkTypeAnnotationWithToken(e){return Dt.includes(e.value)}withLocation(e,t,l){let m=l||this.previous();return{...e,start:t.start,end:m.end,loc:{start:{line:t.line,column:t.column},end:{line:m.line,column:m.column}}}}},Jn=class extends Zn{parseExpression(){if(this.recursionDepth++,this.recursionDepth>500)throw this.error(this.peek(),"Maximum recursion depth (500) exceeded. Expression is too deeply nested.");try{return this.parseTernary()}finally{this.recursionDepth--}}parseTernary(){let e=this.parseLogicalOr();if(this.check(c.OPERATOR)&&this.peek().value==="?"){this.advance();let t=this.parseExpression();if(!this.match(c.COLON))throw this.error(this.peek(),"Expected : in ternary.");return{type:"ConditionalExpression",test:e,consequent:t,alternate:this.parseExpression()}}return e}parseLogicalOr(){let e=this.parseLogicalAnd();for(;this.matchOperator("or");){let l=this.parseLogicalAnd();e={type:"BinaryExpression",operator:"or",left:e,right:l}}return e}parseLogicalAnd(){let e=this.parseEquality();for(;this.matchOperator("and");){let l=this.parseEquality();e={type:"BinaryExpression",operator:"and",left:e,right:l}}return e}parseEquality(){let e=this.parseComparison();for(;this.matchOperator("==","!=");){let t=this.previous().value,l=this.parseComparison();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseComparison(){let e=this.parseTerm();for(;this.matchOperator(">","<",">=","<=");){let t=this.previous().value,l=this.parseTerm();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseTerm(){let e=this.parseFactor();for(;this.matchOperator("+","-");){let t=this.previous().value,l=this.parseFactor();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseFactor(){let e=this.parseUnary();for(;this.matchOperator("*","/","%");){let t=this.previous().value,l=this.parseUnary();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseUnary(){return this.matchOperator("not","-","+")?{type:"UnaryExpression",operator:this.previous().value,argument:this.parseUnary(),prefix:!0}:this.parseCallOrMember()}parseCallOrMember(){let e=this.parsePrimary();for(;;)if(this.match(c.LPAREN))e=this.finishCall(e);else if(this.match(c.DOT)){let t=this.consumeIdentifierLike("Expected property name after .");e={type:"MemberExpression",object:e,property:{type:"Identifier",name:t.value},computed:!1}}else if(this.match(c.LBRACKET)){let t=this.parseExpression();this.consume(c.RBRACKET,"Expected ]"),e={type:"MemberExpression",object:e,property:t,computed:!0}}else if(this.isGenericCallStart()){this.advance();let t=[];do t.push(this.parseTypeAnnotation());while(this.match(c.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.");if(this.check(c.LPAREN))this.advance(),e=this.finishCall(e,t);else throw this.error(this.peek(),"Expected ( after generic arguments.")}else break;return e}finishCall(e,t){let l=[];if(!this.check(c.RPAREN))do if((this.check(c.IDENTIFIER)||this.check(c.KEYWORD))&&this.peekNext()?.value==="="){let m=this.consumeIdentifierLike("Expected argument name.").value;this.advance();let R=this.parseExpression();l.push({type:"AssignmentExpression",operator:"=",left:{type:"Identifier",name:m},right:R})}else l.push(this.parseExpression());while(this.match(c.COMMA));return this.consume(c.RPAREN,"Expected ) after arguments."),{type:"CallExpression",callee:e,arguments:l,typeArguments:t}}consumeIdentifierLike(e){if(this.check(c.IDENTIFIER)||this.check(c.KEYWORD))return this.advance();throw this.error(this.peek(),e)}isGenericCallStart(){if(!(this.check(c.OPERATOR)&&this.peek().value==="<"))return!1;let e=this.current,t=0;for(;e<this.tokens.length;){let l=this.tokens[e];if(l.type===c.OPERATOR&&l.value==="<"){t++,e++;continue}if(l.type===c.OPERATOR&&l.value===">"){if(t--,t===0)return this.tokens[e+1]?.type===c.LPAREN;if(t<0)return!1;e++;continue}if(t>0&&!(l.type===c.IDENTIFIER||l.type===c.KEYWORD||l.type===c.COMMA||l.type===c.LBRACKET||l.type===c.RBRACKET))return!1;e++}return!1}},Xn=class extends Jn{parse(){return this.parseWithErrors().program}parseWithErrors(){this.errors=[];let e=[],t=5;for(;!this.isAtEnd();)if(!this.match(c.NEWLINE))try{let l=this.parseStatement();l&&e.push(l)}catch(l){if(l instanceof vt)this.errors.push(l);else if(l instanceof Error){let m=this.peek();this.errors.push(new vt(l.message,m.line,m.column,m.value))}this.synchronize()}return{program:{type:"Program",body:e,version:t},errors:this.errors,hasErrors:this.errors.length>0}}getErrors(){return[...this.errors]}parseStatement(){if(this.match(c.KEYWORD)){let t=this.previous().value;switch(t){case"if":return this.parseIfStatement();case"for":return this.parseForStatement();case"while":return this.parseWhileStatement();case"return":return this.parseReturnStatement();case"break":return{type:"BreakStatement"};case"continue":return{type:"ContinueStatement"};case"var":case"varip":case"const":case"let":return this.parseQualifiedDeclarationList(t);case"switch":return this.parseSwitchStatement();case"type":return this.parseTypeDefinition();case"import":return this.parseImportStatement();case"export":return this.parseExportDeclaration();case"method":return this.parseMethodDeclaration()}this.current--}if(this.check(c.IDENTIFIER)&&this.peekNext()?.type===c.LPAREN&&this.isFunctionDeclaration())return this.parseFunctionDeclaration();if(this.check(c.IDENTIFIER)||this.check(c.LBRACKET)||this.checkTypeAnnotation()){let t=this.current;try{let l=this.parseVariableOrAssignment();if(!this.check(c.COMMA))return l;let m=[l];for(;this.match(c.COMMA);)m.push(this.parseVariableOrAssignment());return{type:"BlockStatement",body:m}}catch(l){if(!(l instanceof vt))throw l;this.current=t}}let e=this.parseExpression();if(this.check(c.COMMA)){let t=[{type:"ExpressionStatement",expression:e}];for(;this.match(c.COMMA);)t.push({type:"ExpressionStatement",expression:this.parseExpression()});if(this.match(c.NEWLINE)||this.check(c.DEDENT)||this.isAtEnd())return{type:"BlockStatement",body:t};throw this.error(this.peek(),"Expected newline after statement.")}if(this.match(c.NEWLINE)||this.check(c.DEDENT)||this.isAtEnd())return{type:"ExpressionStatement",expression:e};throw this.error(this.peek(),"Expected newline after statement.")}parseBlock(){for(;this.match(c.NEWLINE););this.consume(c.INDENT,"Expected indentation for block.");let e=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let t=this.parseStatement();t&&e.push(t)}return this.consume(c.DEDENT,"Expected end of block (dedent)."),{type:"BlockStatement",body:e}}parseIfStatement(){let e=this.parseExpression(),t;this.check(c.NEWLINE)?(this.advance(),t=this.parseBlock()):t=this.parseBlock();let l;return this.check(c.KEYWORD)&&this.peek().value==="else"&&(this.advance(),this.check(c.NEWLINE)?(this.advance(),l=this.parseBlock()):this.check(c.KEYWORD)&&this.peek().value==="if"?(this.advance(),l=this.parseIfStatement()):l=this.parseBlock()),{type:"IfStatement",test:e,consequent:t,alternate:l}}parseWhileStatement(){let e=this.parseExpression();return this.match(c.NEWLINE)?{type:"WhileStatement",test:e,body:this.parseBlock()}:{type:"WhileStatement",test:e,body:this.parseBlock()}}parseForStatement(){let e;if(this.match(c.LBRACKET)){let l=[];do{let b=this.consume(c.IDENTIFIER,"Expected identifier in tuple.").value;l.push({type:"Identifier",name:b})}while(this.match(c.COMMA));if(this.consume(c.RBRACKET,"Expected ]"),e=l,this.check(c.KEYWORD)&&this.peek().value==="in")this.advance();else throw this.error(this.peek(),'Expected "in" after tuple in for loop.');let m=this.parseExpression(),R;if(this.match(c.NEWLINE))R=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:e,right:m,body:R}}let t={type:"Identifier",name:this.consume(c.IDENTIFIER,"Expected variable name after for.").value};if(this.check(c.KEYWORD)&&this.peek().value==="in"){this.advance();let l=this.parseExpression(),m;if(this.match(c.NEWLINE))m=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:t,right:l,body:m}}if(this.check(c.OPERATOR)&&this.peek().value==="="){this.advance();let l=this.parseExpression(),m=this.consume(c.IDENTIFIER,'Expected "to" in for loop.');if(m.value!=="to")throw this.error(m,'Expected "to".');let R=this.parseExpression(),b;if(this.check(c.IDENTIFIER)&&this.peek().value==="by"&&(this.advance(),b=this.parseExpression()),this.match(c.NEWLINE)){let x=this.parseBlock();return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:t,right:l},test:{type:"BinaryExpression",operator:"<=",left:t,right:R},update:b,body:x}}throw this.error(this.peek(),"Expected newline before loop body.")}throw this.error(this.peek(),'Expected "=" or "in" in for loop.')}parseReturnStatement(){return this.check(c.NEWLINE)?{type:"ReturnStatement"}:{type:"ReturnStatement",argument:this.parseExpression()}}parseSwitchStatement(){let e;this.match(c.NEWLINE)||(e=this.parseExpression(),this.consume(c.NEWLINE,"Expected newline after switch discriminant.")),this.consume(c.INDENT,"Expected indentation for switch body.");let t=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let l=null;if(this.check(c.OPERATOR)&&this.peek().value==="=>")this.advance(),l=null;else{l=this.parseExpression();let R=this.consume(c.OPERATOR,"Expected => in switch case.");if(R.value!=="=>")throw this.error(R,"Expected =>")}let m;this.match(c.NEWLINE)?m=this.parseBlock():m=this.parseExpression(),t.push({type:"SwitchCase",test:l,consequent:m}),this.match(c.NEWLINE)}return this.consume(c.DEDENT,"Expected dedent after switch."),{type:"SwitchStatement",discriminant:e,cases:t}}parseTypeDefinition(){let e=this.consume(c.IDENTIFIER,"Expected type name.").value;this.consume(c.NEWLINE,"Expected newline after type name."),this.consume(c.INDENT,"Expected indentation for type fields.");let t=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let l;if(this.checkTypeAnnotation())l=this.parseTypeAnnotation();else if(this.isUserTypeFieldPrefix())for(this.advance();this.check(c.LBRACKET)&&this.peekNext()?.type===c.RBRACKET;)this.advance(),this.advance();let m=this.consume(c.IDENTIFIER,"Expected field name.").value,R=null;this.check(c.OPERATOR)&&this.peek().value==="="&&(this.advance(),R=this.parseExpression()),t.push({type:"VariableDeclaration",id:{type:"Identifier",name:m},init:R,kind:"let",typeAnnotation:l}),this.match(c.NEWLINE)}return this.consume(c.DEDENT,"Expected dedent after type definition."),{type:"TypeDefinition",name:e,fields:t}}parseFunctionDeclaration(){let e=this.consume(c.IDENTIFIER,"Expected function name.").value;this.consume(c.LPAREN,"Expected ( after function name.");let t=[];if(!this.check(c.RPAREN))do{let R;if(this.check(c.IDENTIFIER)){let x=this.peekNext();if((x?.type===c.IDENTIFIER||x?.value==="<"||this.checkTypeAnnotation())&&(this.checkTypeAnnotation()||x?.type===c.IDENTIFIER&&!["=",",",")"].includes(x.value)))try{let W=this.current;R=this.parseTypeAnnotation(),this.check(c.IDENTIFIER)||(this.current=W,R=void 0)}catch{R=void 0}}let b=this.consume(c.IDENTIFIER,"Expected parameter name.").value;t.push({type:"Identifier",name:b,typeAnnotation:R}),this.check(c.OPERATOR)&&this.peek().value==="="&&(this.advance(),this.parseExpression())}while(this.match(c.COMMA));this.consume(c.RPAREN,"Expected ) after parameters.");let l=this.consume(c.OPERATOR,"Expected =>");if(l.value!=="=>")throw this.error(l,"Expected => in function declaration.");let m;return this.match(c.NEWLINE)?m=this.parseBlock():m=this.parseExpression(),{type:"FunctionDeclaration",id:{type:"Identifier",name:e},params:t,body:m}}isUserTypeFieldPrefix(){if(!this.check(c.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===c.LBRACKET&&this.tokens[e+1]?.type===c.RBRACKET;)e+=2;return this.tokens[e]?.type===c.IDENTIFIER}isUserTypePrefix(){if(!this.check(c.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===c.LBRACKET&&this.tokens[e+1]?.type===c.RBRACKET;)e+=2;if(this.tokens[e]?.type!==c.IDENTIFIER)return!1;let t=this.tokens[e+1];return!t||t.type!==c.OPERATOR?!1:["=",":=","+=","-=","*=","/=","%="].includes(t.value)}parseVariableOrAssignment(){let e=this.tryParseLeadingTypeAnnotation(),t;if(this.match(c.LBRACKET)){let x=[];do{let W=this.consume(c.IDENTIFIER,"Expected identifier in tuple.").value;x.push({type:"Identifier",name:W})}while(this.match(c.COMMA));this.consume(c.RBRACKET,"Expected ]"),t=x}else{let x={type:"Identifier",name:this.consume(c.IDENTIFIER,"Expected identifier.").value};for(;this.match(c.DOT);){let W=this.consumeIdentifierLike("Expected property name after .").value;x={type:"MemberExpression",object:x,property:{type:"Identifier",name:W},computed:!1}}t=x}let l=this.consume(c.OPERATOR,"Expected = or :="),m=l.value,R=new Set(["+=","-=","*=","/=","%="]);if(m!=="="&&m!==":="&&!R.has(m))throw this.error(l,"Expected = or := in assignment.");let b=this.parseExpression();if(m===":="||R.has(m)||m==="="&&!Array.isArray(t)&&t.type==="MemberExpression")return{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:m===":="?":=":m==="="?"=":m,left:t,right:b}};if(!Array.isArray(t)&&t.type==="MemberExpression")throw this.error(this.peek(),"Invalid variable declaration with member expression.");return{type:"VariableDeclaration",id:t,init:b,kind:"let",typeAnnotation:e}}parseVariableDeclaration(e){let t=this.tryParseLeadingTypeAnnotation(),l=this.consume(c.IDENTIFIER,"Expected variable name.").value;this.consume(c.OPERATOR,"Expected =");let m=this.parseExpression();return{type:"VariableDeclaration",id:{type:"Identifier",name:l},init:m,kind:e,typeAnnotation:t}}parseQualifiedDeclarationList(e){let t=this.parseVariableDeclaration(e);if(!this.check(c.COMMA))return t;let l=[t];for(;this.match(c.COMMA);){let m=e;this.check(c.KEYWORD)&&["var","varip","const","let"].includes(this.peek().value)&&(m=this.advance().value),l.push(this.parseQualifiedListItem(m))}return{type:"BlockStatement",body:l}}parseQualifiedListItem(e){let t=this.tryParseLeadingTypeAnnotation(),l=this.consume(c.IDENTIFIER,"Expected variable name.").value,m=this.consume(c.OPERATOR,"Expected = or :="),R=m.value,b=new Set(["+=","-=","*=","/=","%="]);if(R!=="="&&R!==":="&&!b.has(R))throw this.error(m,"Expected = or := in assignment.");let x=this.parseExpression();return R===":="||b.has(R)?{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:R===":="?":=":R,left:{type:"Identifier",name:l},right:x}}:{type:"VariableDeclaration",id:{type:"Identifier",name:l},init:x,kind:e,typeAnnotation:t}}parseImportStatement(){let e=this.consume(c.STRING,"Expected library path string.").value,t;return(this.check(c.KEYWORD)||this.check(c.IDENTIFIER))&&this.peek().value==="as"&&(this.advance(),t=this.consume(c.IDENTIFIER,"Expected alias name.").value),{type:"ImportStatement",source:e,as:t}}parseExportDeclaration(){if(this.check(c.KEYWORD)){let e=this.peek().value;if(e==="type"){this.advance();let t=this.parseTypeDefinition();return t.export=!0,t}if(["var","varip","const","let"].includes(e)){this.advance();let t=this.parseVariableDeclaration(e);return t.export=!0,t}if(e==="method"){this.advance();let t=this.parseMethodDeclaration();return t.export=!0,t}}if(this.check(c.IDENTIFIER)&&this.peekNext()?.type===c.LPAREN&&this.isFunctionDeclaration()){let e=this.parseFunctionDeclaration();return e.export=!0,e}throw this.error(this.peek(),"Unexpected export target.")}parseMethodDeclaration(){let e=this.parseFunctionDeclaration();return e.isMethod=!0,e}parseTypeAnnotation(){let e=this.consume(c.IDENTIFIER,"Expected type name.").value,t;if(this.matchOperator("<")){t=[];do t.push(this.parseTypeAnnotation());while(this.match(c.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.")}for(;this.check(c.LBRACKET)&&this.peekNext()?.type===c.RBRACKET;)this.advance(),this.advance();return{type:"TypeAnnotation",name:e,arguments:t}}tryParseLeadingTypeAnnotation(){if(!this.checkTypeAnnotation()&&!this.isUserTypePrefix())return;let e=this.current;try{let t=this.parseTypeAnnotation();if(!this.check(c.IDENTIFIER)){this.current=e;return}return t}catch{this.current=e;return}}parsePrimary(){if(this.check(c.KEYWORD)&&this.peek().value==="if")return this.advance(),this.parseIfExpression();if(this.check(c.KEYWORD)&&this.peek().value==="switch"){this.advance();let e=this.parseSwitchStatement();return{type:"SwitchExpression",discriminant:e.discriminant,cases:e.cases}}if(this.match(c.NUMBER)){let e=this.previous();return this.withLocation({type:"Literal",value:Number(e.value),raw:e.value,kind:"number"},e)}if(this.match(c.STRING)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"string"},e)}if(this.match(c.BOOLEAN)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value==="true",raw:e.value,kind:"boolean"},e)}if(this.match(c.NA)){let e=this.previous();return this.withLocation({type:"Literal",value:null,raw:"na",kind:"na"},e)}if(this.match(c.COLOR)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"color"},e)}if(this.match(c.IDENTIFIER)){let e=this.previous();return this.withLocation({type:"Identifier",name:e.value},e)}if(this.match(c.LPAREN)){let e=this.parseExpression();return this.consume(c.RPAREN,"Expected ) after expression."),e}if(this.match(c.LBRACKET)){let e=this.previous(),t=[];if(!this.check(c.RBRACKET))do t.push(this.parseExpression());while(this.match(c.COMMA));return this.consume(c.RBRACKET,"Expected ] after array elements."),this.withLocation({type:"ArrayExpression",elements:t},e)}throw this.error(this.peek(),"Expect expression.")}parseIfExpression(){let e=[],t=this.parseExpression(),l=this.parseIfExpressionConsequent();for(e.push({type:"SwitchCase",test:t,consequent:l});this.check(c.KEYWORD)&&this.peek().value==="else";){if(this.advance(),this.check(c.KEYWORD)&&this.peek().value==="if"){this.advance();let R=this.parseExpression(),b=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:R,consequent:b});continue}let m=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:null,consequent:m});break}return{type:"SwitchExpression",discriminant:void 0,cases:e}}parseIfExpressionConsequent(){return this.match(c.NEWLINE)?this.parseBlock():this.parseExpression()}isFunctionDeclaration(){let e=this.current+1;if(this.tokens[e].type!==c.LPAREN)return!1;for(;e<this.tokens.length&&this.tokens[e].type!==c.RPAREN;)e++;return e>=this.tokens.length?!1:(e++,this.tokens[e]?.value==="=>")}};var jt=1e6;function Gt(e){if(e.length>1e6)throw new Error(`Input too large: ${e.length} characters exceeds maximum of ${jt}`)}function st(e){return Gt(e),new Xn(new Kn(e).tokenize()).parse()}var de=()=>{throw Error("Unsupported or invalid Pine subset syntax")},Qn=new Map([["or",1],["and",2],["==",3],["!=",3],[">",4],["<",4],[">=",4],["<=",4],["+",5],["-",5],["*",6],["/",6],["%",6]]),ke=e=>({type:"Identifier",name:e}),yt=(e,t)=>({type:"Literal",value:e,kind:t}),At=/[ \t]+|\/\/[^\n]*|\n|[A-Za-z_][A-Za-z0-9_]*|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|"(?:[^"\\\n]|\\["\\])*"|'(?:[^'\\\n]|\\['\\])*'|#[0-9a-fA-F]{8}(?![0-9a-fA-F])|#[0-9a-fA-F]{6}(?![0-9a-fA-F])|=>|:=|\+=|-=|\*=|\/=|%=|==|!=|>=|<=|[()+*/%.,?=:<>\[\]-]/gy;function er(e){let t=0,l=!0,m=0,R=[];for(;t<e.length;){At.lastIndex=t;let b=At.exec(e);b||de();let x=b[0];if(t=At.lastIndex,/^[ \t]/.test(x)){l&&(m+=x.replace(/\t/g,"    ").length);continue}if(!x.startsWith("//")){if(x===`
`){R.push(x),l=!0,m=0;continue}l&&(m&&R.push("INDENT:"+m),l=!1),R.push(x),R.length>4096&&de()}}return R}function tr(e){let t=er(e),l=[],m=0,R=0,b=()=>t[m],x=()=>t[m++],W=P=>b()===P&&(++m,!0),U=P=>{W(P)||de()},Se=[":=","+=","-=","*=","/=","%="],ee=P=>typeof P=="string"&&/^[A-Za-z_][A-Za-z0-9_]*$/.test(P)&&!["if","for","while","switch","var","varip","let","const","import","export","type","method","return","and","or","not","true","false","na"].includes(P);function _e(){let P=x();if(P==="("){let A=K();return U(")"),A}if(P==="["){let A=[];do A.push(K()),A.length>8&&de();while(W(","));return U("]"),{type:"ArrayExpression",elements:A}}if(P==="switch"){let A=b()===`
`?null:K(),Y=[];for(;b()===`
`&&t[m+1]==="INDENT:4";){x(),x();let F=b()==="=>"?null:K();U("=>"),Y.push({type:"SwitchCase",test:F,consequent:K()}),Y.length>16&&de()}return Y.length||de(),{type:"SwitchExpression",...A?{discriminant:A}:{},cases:Y}}if(["not","+","-"].includes(P))return{type:"UnaryExpression",operator:P,argument:K(7),prefix:!0};if(typeof P=="string"&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(P))return yt(P,"color");if(P==="true"||P==="false")return yt(P==="true","boolean");if(P==="na"&&b()!=="(")return yt(null,"na");if(P==="na"&&b()==="(")return ke(P);if(typeof P=="string"&&/^(?:\d|\.\d)/.test(P)){let A=Number(P);return Number.isFinite(A)||de(),yt(A,"number")}if(typeof P=="string"&&/^["']/.test(P))return yt(P.slice(1,-1).replace(/\\(["'\\])/g,"$1"),"string");if(ee(P))return ke(P);de()}function K(P=0){++R>40&&de();let A=_e();for(;;){if(W(".")){let ne=x();ee(ne)||de(),A={type:"MemberExpression",object:A,property:ke(ne),computed:!1};continue}if(W("[")){let ne=K();U("]"),A={type:"MemberExpression",object:A,property:ne,computed:!0};continue}let Y;if(A.type==="MemberExpression"&&!A.computed&&["array","matrix","map"].includes(A.object.name)&&A.property.name==="new"&&b()==="<"){x();let ne=[],D=A.object.name==="map"?2:1;for(let Z=0;Z<D;Z++){Z&&U(",");let v=x();["float","int","bool","string"].includes(v)||de(),ne.push(v)}U(">"),b()!=="("&&de(),Y=ne.map(Z=>({type:"TypeAnnotation",name:Z}))}if(W("(")){let ne=[];if(!W(")"))for(;;){if(ee(b())&&t[m+1]==="="){let D=ke(x());U("="),ne.push({type:"AssignmentExpression",operator:"=",left:D,right:K()})}else ne.push(K());if(W(")"))break;U(",")}A={type:"CallExpression",callee:A,arguments:ne,...Y?{typeArguments:Y}:{}};continue}let F=b(),j=Qn.get(F);if(j===void 0||j<P)break;x(),A={type:"BinaryExpression",operator:F,left:A,right:K(j+1)}}if(P===0&&W("?")){let Y=K();U(":"),A={type:"ConditionalExpression",test:A,consequent:Y,alternate:K()}}return R--,A}function fe(P){if(P>16&&de(),W("if")){let A=K(),Y=ie(P+4),F=null,j=m;return W(`
`)&&(P===0||W("INDENT:"+P))&&W("else")?F=ie(P+4):m=j,{type:"IfStatement",test:A,consequent:Y,...F?{alternate:F}:{}}}if(W("for")){let A;if(W("[")){let D=x();U(",");let Z=x();U("]"),(!ee(D)||!ee(Z)||D===Z)&&de(),A=[ke(D),ke(Z)]}else{let D=x();ee(D)||de(),A=ke(D)}if(W("in"))return{type:"ForInStatement",left:A,right:K(),body:ie(P+4)};Array.isArray(A)&&de();let Y=A.name;U("=");let F=K();U("to");let j=K(),ne=W("by")?K():null;return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:ke(Y),right:F},test:{type:"BinaryExpression",operator:"<=",left:ke(Y),right:j},...ne?{update:ne}:{},body:ie(P+4)}}if(W("while"))return{type:"WhileStatement",test:K(),body:ie(P+4)};de()}function ie(P,A=!1){P>16&&de();let Y=[];for(;b()===`
`&&t[m+1]==="INDENT:"+P;){x(),x();let F;if(["if","for","while"].includes(b())&&!A)F=fe(P);else if(ee(b())&&Se.includes(t[m+1])){let j=x();F={type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:x(),left:ke(j),right:K()}}}else if(ee(b())&&t[m+1]==="="){let j=x();U("="),F={type:"VariableDeclaration",id:ke(j),init:K(),kind:"let"}}else{let j=K();!A&&(j.type!=="CallExpression"||!["array","table","line","box","label","strategy","runtime"].includes(j.callee?.object?.name))&&de(),F={type:"ExpressionStatement",expression:j}}Y.push(F),Y.length>16&&de()}return Y.length||de(),{type:"BlockStatement",body:Y}}for(;m<t.length;)if(!W(`
`)){if(W("type")){let P=x();ee(P)||de();let A=[];for(;b()===`
`&&t[m+1]==="INDENT:4";){x(),x();let Y=x();["float","int","bool","string"].includes(Y)||de();let F=x();ee(F)||de();let j=W("=")?K():null;A.push({type:"VariableDeclaration",id:ke(F),init:j,kind:"let",typeAnnotation:{type:"TypeAnnotation",name:Y}}),A.length>8&&de()}A.length||de(),l.push({type:"TypeDefinition",name:P,fields:A})}else if(W("method")){let P=x();ee(P)||de(),U("(");let A=x(),Y=x();(!ee(A)||!ee(Y))&&de(),U(")"),U("=>"),U(`
`),U("INDENT:4");let F=K();l.push({type:"FunctionDeclaration",id:ke(P),params:[{...ke(Y),typeAnnotation:{type:"TypeAnnotation",name:A}}],body:{type:"BlockStatement",body:[{type:"ExpressionStatement",expression:F}]},isMethod:!0})}else if(["if","for","while"].includes(b()))l.push(fe(0));else if(W("[")){let P=[];do{let A=x();ee(A)||de(),P.push(ke(A)),P.length>8&&de()}while(W(","));U("]"),U("="),l.push({type:"VariableDeclaration",id:P,init:K(),kind:"let"})}else if(ee(b())&&ee(t[m+1])&&t[m+2]==="="){let P=x(),A=x();U("="),l.push({type:"VariableDeclaration",id:ke(A),init:K(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:P}})}else if(b()==="array"&&t[m+1]==="<"){x(),U("<");let P=x();["float","int","bool","string"].includes(P)||de(),U(">");let A=x();ee(A)||de(),U("="),l.push({type:"VariableDeclaration",id:ke(A),init:K(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:P}]}})}else if(["var","varip"].includes(b())){let P=x(),A;if(W("array")){U("<");let F=x();["float","int","bool","string"].includes(F)||de(),U(">"),A={type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:F}]}}else ee(b())&&ee(t[m+1])&&(A={type:"TypeAnnotation",name:x()});let Y=x();ee(Y)||de(),U("="),l.push({type:"VariableDeclaration",id:ke(Y),init:K(),kind:P,...A?{typeAnnotation:A}:{}})}else if(ee(b())&&Se.includes(t[m+1])){let P=x(),A=x();l.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:A,left:ke(P),right:K()}})}else if(ee(b())&&t[m+1]==="="){let P=x();U("="),l.push({type:"VariableDeclaration",id:ke(P),init:K(),kind:"let"})}else{let P=m,A=[],Y=null;if(ee(b())&&t[m+1]==="("){let F=x();x();let j=!0;if(!W(")"))for(;;){if(!ee(b())){j=!1;break}let ne=x();if(ee(b())){if(!["float","int","bool","string"].includes(ne)){j=!1;break}A.push({...ke(x()),typeAnnotation:{type:"TypeAnnotation",name:ne}})}else A.push(ke(ne));if(A.length>8){j=!1;break}if(W(")"))break;if(!W(",")){j=!1;break}}j&&W("=>")&&(Y={type:"FunctionDeclaration",id:ke(F),params:A,body:b()===`
`?ie(4,!0):K()})}if(Y)l.push(Y);else{m=P;let F=K();W(":=")?((F.type!=="MemberExpression"||F.computed)&&de(),l.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:":=",left:F,right:K()}})):W("=>")?((F.type!=="CallExpression"||F.callee.type!=="Identifier"||F.arguments.some(j=>j.type!=="Identifier")||F.arguments.length>8)&&de(),l.push({type:"FunctionDeclaration",id:F.callee,params:F.arguments,body:b()===`
`?ie(4,!0):K()})):l.push({type:"ExpressionStatement",expression:F})}}m<t.length&&U(`
`),l.length>128&&de()}return l}function ht(e,t){let l=R=>JSON.stringify(R,(b,x)=>["loc","start","end","raw"].includes(b)?void 0:x),m=R=>Array.isArray(R)?R.map(m):R&&typeof R=="object"?Object.fromEntries(Object.keys(R).filter(b=>!["loc","start","end","raw"].includes(b)).sort().map(b=>[b,m(R[b])])):R;l(m(tr(e)))!==l(m(t.body))&&de()}var nr=/^[ \t]*\/\/[ \t]*@version[ \t]*=[ \t]*(\d+)[ \t]*$/gm;function xt(e){return String(e??"").replace(/\r\n?/g,`
`).replace(nr,"//@version=$1")}var Ht=/^[A-Za-z_][A-Za-z0-9_]{0,63}\/[A-Za-z_][A-Za-z0-9_]{0,63}\/[1-9][0-9]{0,8}$/;function St(e){return Array.isArray(e)&&e.length<=8&&new Set(e.map(t=>t?.id)).size===e.length&&e.every(t=>t&&typeof t=="object"&&Object.keys(t).length===2&&typeof t.id=="string"&&Ht.test(t.id)&&typeof t.source=="string"&&t.source.length>0&&t.source.length<=16384)&&e.reduce((t,l)=>t+l.source.length,0)<=32768}function bt(e){if(typeof e!="string"||e.length>16384)throw Error("Invalid Pine source size");let t=e.replace(/\r\n?/g,`
`).split(`
`),l=[],m=new Set;return{code:t.map(b=>{if(!/^\s*import\b/.test(b))return b;let x=/^import\s+([A-Za-z_][A-Za-z0-9_]*\/[A-Za-z_][A-Za-z0-9_]*\/[1-9][0-9]*)(?:\s+as\s+([A-Za-z_][A-Za-z0-9_]*))?\s*(?:\/\/.*)?$/.exec(b);if(!x||!Ht.test(x[1])||l.length>=8)throw Error("Invalid Pine import");let W=x[2]??x[1].split("/")[1];if(m.has(W))throw Error("Duplicate Pine library alias");return m.add(W),l.push({id:x[1],alias:W}),""}).join(`
`),imports:l}}function Kt(e){let{code:t,imports:l}=bt(e.source.trimStart()),m=t.split(`
`);if(!/^\/\/@version=[56]\s*$/.test(m[0]))throw Error("Pine library version required");let R=m.findIndex((x,W)=>W>0&&!/^\s*(?:\/\/.*)?$/.test(x));if(R<0||!/^library\(\s*"[^"\\\n]{1,120}"\s*(?:,\s*overlay\s*=\s*(?:true|false)\s*)?\)\s*$/.test(m[R]))throw Error("Invalid Pine library declaration");m[R]='indicator("Library")';let b=new Set;for(let x=R+1;x<m.length;x++){if(!/^export\b/.test(m[x]))continue;let W=/^export\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(m[x]);if(!W||b.has(W[1]))throw Error("Invalid library export");b.add(W[1]),m[x]=m[x].replace(/^export\s+/,"")}if(!b.size)throw Error("Library has no supported exports");return{code:m.join(`
`),imports:l,exports:b}}var le=Number.isFinite,_t=["open","high","low","close","volume"],o=e=>{throw Error(e)},z=e=>e?.type==="Identifier"?e.name:null,Fe=e=>e?.type==="MemberExpression"&&!e.computed?z(e.object)+"."+z(e.property):null,Me=e=>z(e)||Fe(e),be=e=>e?.type==="Literal"?e.value:o("Literal argument required"),Be=e=>le(e)?e:NaN,mt=["float","int","bool","string"],He=(e,t)=>e==="float"?typeof t=="number":e==="int"?typeof t=="number"&&(Number.isNaN(t)||Number.isSafeInteger(t)):e==="bool"?typeof t=="boolean":e==="string"?typeof t=="string"&&t.length<=120:!1,Te=(e,t)=>le(e)&&le(t),Qe={"+":(e,t)=>Te(e,t)||typeof e=="string"&&typeof t=="string"&&(e+t).length<=120?e+t:NaN,"-":(e,t)=>Te(e,t)?e-t:NaN,"*":(e,t)=>Te(e,t)?e*t:NaN,"/":(e,t)=>Te(e,t)&&t!==0?e/t:NaN,"%":(e,t)=>Te(e,t)&&t!==0?e%t:NaN,">":(e,t)=>Te(e,t)&&e>t,"<":(e,t)=>Te(e,t)&&e<t,">=":(e,t)=>Te(e,t)&&e>=t,"<=":(e,t)=>Te(e,t)&&e<=t,"==":(e,t)=>(Te(e,t)||typeof e=="boolean"&&typeof t=="boolean"||typeof e=="string"&&typeof t=="string")&&e===t,"!=":(e,t)=>(Te(e,t)||typeof e=="boolean"&&typeof t=="boolean"||typeof e=="string"&&typeof t=="string")&&e!==t,and:(e,t)=>Ce(e)&&Ce(t),or:(e,t)=>Ce(e)||Ce(t)};function Ce(e){return typeof e!="boolean"&&o("Boolean condition required"),e}function Yt(e){return(!Number.isInteger(e)||e<1||e>500)&&o("Length must be an integer between 1 and 500"),e}function et(e,t,l){let m=[],R=[],b=NaN;for(let x of e){if(le(x)){if(R.push(x),R.length>t&&R.shift(),l==="ema"&&le(b))b+=2/(t+1)*(x-b);else if(l==="rma"&&le(b))b+=(x-b)/t;else if(R.length===t){let W=R.reduce((U,Se)=>U+Se,0)/t;["sma","rma","ema"].includes(l)&&(b=W),l==="wma"&&(b=R.reduce((U,Se,ee)=>U+Se*(ee+1),0)/(t*(t+1)/2)),l==="stdev"&&(b=Math.sqrt(R.reduce((U,Se)=>U+(Se-W)**2,0)/t))}}m.push(b)}return m}var rr=/^\/\/@version=(5|6)[ \t]*\n/;function ct(e,t,{interval:l,now:m=Date.now(),alertReplay:R=!1,contexts:b=[],symbol:x,libraries:W=[],workspaceHistory:U=!1}={}){let Se=U?2e4:2e3;(typeof e!="string"||e.length>16384||!Array.isArray(t)||t.length<1||t.length>Se)&&o("Invalid input size"),St(W)||o("Invalid Pine library source pack");let ee=xt(e).trimStart().replace(/^(?:(?:[ \t]*\/\/(?![ \t]*@version\b)[^\n]*|[ \t]*)\n)+/,""),{code:_e,imports:K}=bt(ee),fe=rr.exec(_e);(!fe||/^\s*\/\/\s*@version\b/m.test(_e.slice(fe[0].length)))&&o("Pine v5 or v6 required");let ie=st(_e);ht(_e,ie),(ie?.type!=="Program"||!ie.body?.length||ie.body.length>128)&&o("Invalid program");let P=ie.body[0]?.expression;(P?.type!=="CallExpression"||z(P.callee)!=="indicator")&&o("Only indicator declarations are supported");let A=fe[1]==="6",Y=null,F=new Set,j={line:50,box:50,label:50},ne=["title","shorttitle","overlay"];for(let[i,a]of P.arguments.entries()){let O=a.type==="AssignmentExpression"&&a.operator==="=";!O&&i>=ne.length&&o("Unsupported indicator option");let _=O?z(a.left):ne[i];(!_||F.has(_))&&o("Unsupported indicator option");let I=be(O?a.right:a),C=/^max_(lines|boxes|labels)_count$/.exec(_);C?((!Number.isSafeInteger(I)||I<1||I>500)&&o("Drawing count limit"),j[{lines:"line",boxes:"box",labels:"label"}[C[1]]]=I):_==="title"||_==="shorttitle"?(typeof I!="string"||I.length>120)&&o("Unsupported indicator option"):_==="precision"?((!Number.isSafeInteger(I)||I<0||I>16)&&o("Unsupported indicator option"),Y=I):(!["overlay","dynamic_requests"].includes(_)||typeof I!="boolean")&&o("Unsupported indicator option"),F.add(_),_==="dynamic_requests"&&(A=I)}F.has("title")||o("Only indicator declarations are supported");let D=t.length,Z=i=>Array(D).fill(i),v=new Map;for(let i of _t)v.set(i,t.map(a=>Be(a[i])));v.set("hl2",t.map(i=>(i.high+i.low)/2)),v.set("hlc3",t.map(i=>(i.high+i.low+i.close)/3)),v.set("ohlc4",t.map(i=>(i.open+i.high+i.low+i.close)/4)),v.set("bar_index",t.map((i,a)=>a)),v.set("time",t.map(i=>i.openTime));let B=i=>t.map((a,O)=>O?Math.max(a.high-a.low,Math.abs(a.high-t[O-1].close),Math.abs(a.low-t[O-1].close)):i?a.high-a.low:NaN),ae=t.map(i=>Number.isSafeInteger(i.openTime)&&i.openTime%864e5===0);function ue(i,a=ae){let O=NaN,_=NaN,I=!1;return i.map((C,S)=>{let T=Be(C),f=Be(t[S].volume),M=a[S];if(Number.isNaN(T))return NaN;if(M===!0||typeof M=="number"&&le(M)&&M!==0)O=T*f,_=f,I=!0;else if(I)O+=T*f,_+=f;else return NaN;return Be(O/_)})}let re=new Map,se=[],he=[],ce=new Map,ge=new Map,ve=new Map,ye=new Map,xe=new Map,it=new Map,we=new Map,Ge=0,De=new Map;function ze(i,a=0,O={left:512}){(!i||a>24||--O.left<0)&&o("Context expression exceeds limit");let _=I=>ze(I,a+1,O);if(i.type==="Identifier"&&[..._t,"hl2","hlc3","ohlc4","bar_index"].includes(i.name))return i.name;if(i.type==="Identifier"&&De.has(i.name))return"("+_(De.get(i.name))+")";if(i.type==="Literal"&&le(i.value)&&typeof i.value=="number")return String(i.value);if(i.type==="UnaryExpression"&&["+","-"].includes(i.operator))return"("+i.operator+_(i.argument)+")";if(i.type==="BinaryExpression"&&["+","-","*","/","%"].includes(i.operator))return"("+_(i.left)+i.operator+_(i.right)+")";if(i.type==="MemberExpression"&&i.computed&&Number.isInteger(be(i.property))&&i.property.value>=0&&i.property.value<=2e3)return"("+_(i.object)+")["+i.property.value+"]";if(i.type==="CallExpression"&&["ta.sma","ta.ema","ta.rma","ta.wma","ta.stdev","ta.rsi","ta.change","ta.atr","ta.roc","ta.cci","ta.highest","ta.lowest","ta.stoch","ta.vwma","ta.variance","ta.dev","ta.linreg","ta.mom","ta.cum","math.sum","math.abs","math.sqrt","math.log","math.min","math.max","math.avg","math.pow","nz"].includes(Me(i.callee)))return Me(i.callee)+"("+i.arguments.map(_).join(",")+")";o("Unsupported higher timeframe expression; use numeric OHLCV and supported TA")}function ut(i,a){(!Number.isSafeInteger(l)||l<=0||i<=l||i%l||t.some((M,L)=>M.openTime%l||L&&M.openTime!==t[L-1].openTime+l))&&o("Higher timeframe requires aligned continuous base bars and a larger divisible interval");let O=ze(a),_=i+":"+O;if(re.has(_))return re.get(_);let I=null,C=[],S=[];for(let M of t){let L=M.openTime,$=Math.floor(L/i)*i;!I||I.openTime!==$?I={openTime:$,first:L,open:M.open,high:M.high,low:M.low,close:M.close,volume:M.volume}:(I.high=Math.max(I.high,M.high),I.low=Math.min(I.low,M.low),I.close=M.close,I.volume+=M.volume),I.first===$&&L+l===$+i&&L+l<=m&&C.push({...I}),S.push(C.length-1)}let T=C.length?ct("//@version="+fe[1]+`
indicator("Higher context")
plot(`+O+")",C,{interval:i,now:m}).plots[0].points.map(M=>M.value===null?NaN:M.value):[],f=S.map(M=>M<0?NaN:T[M]);return re.set(_,f),f}function Nt(i,a,O){(!Number.isSafeInteger(l)||l<=0||a<l||a%l||t.some($=>$.openTime%l))&&o("Unsupported external timeframe alignment");let _=b.filter($=>$.symbol===i&&$.interval===a);_.length!==1&&o("External market context not supplied");let I=_[0].candles;(!Array.isArray(I)||!I.length||I.length>Se||I.some(($,V)=>!Number.isSafeInteger($.openTime)||$.openTime%a||V&&$.openTime!==I[V-1].openTime+a||_t.some(r=>!le($[r]))))&&o("Invalid external market context");let C=ze(O),S="external:"+JSON.stringify([i,a,C]);if(re.has(S))return re.get(S);let T=I.filter($=>$.openTime+a<=m),f=T.length?ct("//@version="+fe[1]+`
indicator("External context")
plot(`+C+")",T,{interval:a,now:m}).plots[0].points.map($=>$.value===null?NaN:$.value):[],M=-1,L=t.map($=>{let V=Math.min(m,$.openTime+l);for(;M+1<T.length&&T[M+1].openTime+a<=V;)M++;return M<0||V>=T[M].openTime+2*a?NaN:f[M]});return re.set(S,L),L}function Re(i,a,O){(!Number.isSafeInteger(l)||!Number.isSafeInteger(a)||a>=l||l%a||t.some($=>$.openTime%l))&&o("Invalid lower timeframe alignment");let _=b.filter($=>$.symbol===i&&$.interval===a);_.length!==1&&o("Lower timeframe context not supplied");let I=_[0].candles;(!Array.isArray(I)||!I.length||I.length>Se||I.some(($,V)=>!Number.isSafeInteger($.openTime)||$.openTime%a||V&&$.openTime!==I[V-1].openTime+a||_t.some(r=>!le($[r]))))&&o("Invalid lower timeframe context");let C=ze(O),S="lower:"+JSON.stringify([i,a,C]);if(re.has(S))return re.get(S);let T=I.filter($=>$.openTime+a<=m),f=T.length?ct("//@version="+fe[1]+`
indicator("Lower context")
plot(`+C+")",T,{interval:a,now:m}).plots[0].points.map($=>$.value===null?NaN:$.value):[],M=0,L=t.map($=>{let V=Math.min(m,$.openTime+l),r=[];for(;M<T.length&&T[M].openTime<$.openTime;)M++;for(;M<T.length&&T[M].openTime+a<=V;)r.push(f[M++]),r.length>2e3&&o("Intrabar capacity exceeded");return r});return Ge+=L.reduce(($,V)=>$+V.length,0),Ge>262144&&o("Collection history budget exceeded"),re.set(S,L),L}let $e={1:6e4,5:3e5,15:9e5,30:18e5,60:36e5,240:144e5,D:864e5,"1D":864e5};function Ue(i,a){i.length!==3&&o("Only explicit lower timeframe requests supported");let O=Ye(i[0],"symbol"),_=Ye(i[1],"timeframe"),I=new Map;return O.map((C,S)=>{let T=C??x,f=_[S],M=$e[f],L=JSON.stringify([T,M]);return(!T||!Object.hasOwn($e,f))&&o("Unknown lower timeframe context"),I.has(L)||(I.size>=4&&o("Context selector exceeds four contexts"),I.set(L,Re(T,M,a))),I.get(L)[S]})}function Ye(i,a,O=0){if((O>12||!i)&&o("Context selector complexity exceeded"),a==="symbol"&&Fe(i)==="syminfo.tickerid")return Z(null);if(i.type==="Literal"&&typeof i.value=="string"&&i.value.length<=120&&i.value)return Z(i.value);if(i.type==="Identifier"&&we.has(i.name)){let _=we.get(i.name);return _.kind!==a&&o("Wrong context input type"),Z(_.value)}if(i.type==="ConditionalExpression"&&A){let _=me(i.test,{stateful:!1}),I=Ye(i.consequent,a,O+1),C=Ye(i.alternate,a,O+1);return _.map((S,T)=>Ce(S)?I[T]:C[T])}o("Unsupported context selector")}let pt=0;function me(i,{stateful:a=!0,depth:O=0,scope:_=v,funcs:I=ce,active:C=null}={}){(!i||++pt>512||O>32)&&o("Unsupported expression complexity");let S=(n,s=a,u=C)=>me(n,{stateful:s,depth:O+1,scope:_,funcs:I,active:u});if(i.type==="Literal"){if(i.kind==="na")return Z(NaN);if(typeof i.value=="number"&&le(i.value)||typeof i.value=="boolean"||typeof i.value=="string"&&i.value.length<=120)return Z(i.value);o("Unsupported literal")}if(i.type==="Identifier")return _.has(i.name)||o("Unknown identifier: "+i.name),_.get(i.name);if(i.type==="MemberExpression"&&!i.computed){let n=xe.get(z(i.object));if(n&&_===v){let u=n.fields.get(z(i.property));return u||o("Unknown object field"),u}let s=_.get(z(i.object)+"."+z(i.property));if(s)return s}if(Fe(i)==="ta.vwap")return a||o("Conditionally evaluated TA unsupported"),ue(v.get("hlc3"));if(Fe(i)==="ta.tr")return a||o("Conditionally evaluated TA unsupported"),B(!1);if(i.type==="MemberExpression"&&i.computed){let n=be(i.property);(!Number.isInteger(n)||n<0||n>2e3)&&o("Only literal history offsets supported");let s=S(i.object,a,null);return s.map((u,d)=>d>=n?s[d-n]:NaN)}if(i.type==="UnaryExpression"){let n=S(i.argument);if(i.operator==="-")return n.map(s=>-Be(s));if(i.operator==="+")return n.map(Be);if(i.operator==="not")return n.map((s,u)=>C&&!C[u]?!1:!Ce(s));o("Unsupported unary operator")}if(i.type==="BinaryExpression"){Object.hasOwn(Qe,i.operator)||o("Unsupported operator");let n=S(i.left),s=S(i.right,!["and","or"].includes(i.operator)&&a);return n.map((u,d)=>C&&!C[d]?NaN:Qe[i.operator](u,s[d]))}if(i.type==="SwitchExpression"){let n=i.discriminant?S(i.discriminant):null,s=i.cases;(!s.length||s.length>16||s.some((d,y)=>d.test===null&&y!==s.length-1))&&o("Invalid switch cases");let u=s.map(d=>({test:d.test?S(d.test,!1):null,value:S(d.consequent,!1)}));return Array.from({length:D},(d,y)=>{for(let E of u)if(!E.test||(n?Qe["=="](n[y],E.test[y]):Ce(E.test[y])))return E.value[y];return NaN})}if(i.type==="ConditionalExpression"){let n=S(i.test),s=n.map((E,q)=>(!C||C[q])&&Ce(E)),u=n.map((E,q)=>(!C||C[q])&&!Ce(E)),d=S(i.consequent,!1,s),y=S(i.alternate,!1,u);return n.map((E,q)=>C&&!C[q]?NaN:s[q]?d[q]:y[q])}i.type!=="CallExpression"&&o("Unsupported expression "+i.type);let T=Me(i.callee),f=i.arguments;if(i.callee?.type==="MemberExpression"&&!i.callee.computed&&xe.has(z(i.callee.object))){(_!==v||f.length)&&o("Unsupported object method arguments");let n=xe.get(z(i.callee.object)),s=it.get(n.type+"."+z(i.callee.property));s||o("Unknown numeric object method");let u=new Map(s.scope);for(let[d,y]of n.fields)u.set(s.receiver+"."+d,y);return me(s.body,{stateful:a,depth:O+1,scope:u,funcs:s.funcs,active:C})}if(I.has(T))return J(I.get(T),f,{stateful:a,depth:O,scope:_,funcs:I,active:C},!1);if(T==="request.security"){let n=$e;(!a||_!==v||f.length!==3)&&o("Only explicit offline numeric contexts with default lookahead_off are supported");let s=Ye(f[0],"symbol"),u=Ye(f[1],"timeframe"),d=new Map;return s.map((y,E)=>{let q=u[E];Object.hasOwn(n,q)||o("Unsupported context timeframe");let w=JSON.stringify([y,q]);if(!d.has(w)){d.size>=4&&o("Context selector exceeds four contexts");let N=n[q];d.set(w,N<l?Re(y??x,N,f[2]).map(Q=>Q.length?Q.at(-1):NaN):y===null||y===x?N===l?(ze(f[2]),S(f[2])):ut(N,f[2]):Nt(y,N,f[2]))}return d.get(w)[E]})}let M=z(i.callee?.object),L=z(i.callee?.property);if(M&&ge.has(_===v?M:_.get("@ref:"+M))&&["size","get","sum","avg","min","max","first","last"].includes(L))return me({type:"CallExpression",callee:{type:"MemberExpression",object:{type:"Identifier",name:"array"},property:{type:"Identifier",name:L},computed:!1},arguments:[{type:"Identifier",name:M},...f]},{stateful:a,depth:O+1,scope:_,funcs:I,active:C});if(T?.startsWith("map.")||T?.startsWith("matrix.")){a||o("Collection reads require unconditional evaluation");let n=ve.get(_===v?z(f[0]):_.get("@ref:"+z(f[0]))),[s,u]=T.split(".");if((!n||n.ns!==s)&&o("Unknown collection"),s==="map"){if(u==="size"&&f.length===1)return n.snapshots.map(y=>y.size);(!["get","contains"].includes(u)||f.length!==2)&&o("Unsupported map read");let d=S(f[1]);return d.some(y=>!He(n.keyType,y)||typeof y=="number"&&!le(y))&&o("Invalid map key"),n.snapshots.map((y,E)=>{let q=d[E];if(u==="contains")return y.has(q);if(y.has(q))return y.get(q);if(["float","int"].includes(n.valueType))return NaN;if(n.valueType==="bool"&&fe[1]==="6")return!1;o("Missing nonnumeric map value")})}if(u==="rows"&&f.length===1)return Z(n.rows);if(u==="columns"&&f.length===1)return Z(n.cols);if(u==="get"&&f.length===3){let d=S(f[1]),y=S(f[2]);return n.snapshots.map((E,q)=>{let w=d[q],N=y[q];return(!Number.isSafeInteger(w)||!Number.isSafeInteger(N)||w<0||w>=n.rows||N<0||N>=n.cols)&&o("Matrix index out of bounds"),E[w*n.cols+N]})}if(["sum","avg","min","max"].includes(u)&&f.length===1&&["float","int"].includes(n.valueType))return n.snapshots.map(d=>{let y=d.filter(le);if(!y.length)return NaN;if(u==="min"||u==="max")return Math[u](...y);let E=y.reduce((q,w)=>q+w,0);return u==="avg"?E/y.length:E});o("Unsupported matrix read")}if(T?.startsWith("array.")){!a&&!C&&o("Array reads require a conditional mask or unconditional evaluation");let n=ge.get(_===v?z(f[0]):_.get("@ref:"+z(f[0]))),s=T.slice(6);n||o("Unknown array");let{snapshots:u,type:d}=n,y=s==="get"&&f.length===2?S(f[1]):null;return!y&&(f.length!==1||!["size","sum","avg","min","max","first","last"].includes(s))&&o("Unsupported numeric array read"),u.map((E,q)=>{if(C&&!C[q])return NaN;if(s==="size")return E.length;if(s==="get"){let N=y[q];return(!Number.isSafeInteger(N)||N<0||N>=E.length)&&o("Array index out of bounds"),E[N]}if(s==="first"||s==="last")return E.length||o("Empty array access"),s==="first"?E[0]:E.at(-1);["int","float"].includes(d)||o("Numeric array operation requires numeric elements");let w=E.filter(le);if(!w.length)return NaN;if(s==="sum"||s==="avg"){let N=w.reduce((Q,oe)=>Q+oe,0);return s==="sum"?N:N/w.length}return s==="min"?Math.min(...w):Math.max(...w)})}if(T==="str.tostring"&&f.length===1)return S(f[0]).map(n=>typeof n=="number"?le(n)?String(n):"NaN":String(n));if(T==="str.length"&&f.length===1)return S(f[0]).map((n,s)=>C&&!C[s]?NaN:(typeof n!="string"&&o("String required"),n.length));if(["int","float"].includes(T)&&f.length===1)return S(f[0]).map((n,s)=>C&&!C[s]?NaN:(typeof n!="number"&&o("Numeric cast requires number"),T==="int"?Math.trunc(n):n));if(T==="input.source"){let n=z(f[0]);if((![..._t,"hl2","hlc3","ohlc4"].includes(n)||f.length>2)&&o("Input source requires a built-in OHLCV source"),f.length===2){let u=f[1];typeof be(u.type==="AssignmentExpression"&&u.operator==="="&&z(u.left)==="title"?u.right:u)!="string"&&o("Invalid input source title")}return v.get(n)}if(["input.int","input.float","input.bool"].includes(T)){let n=be(f[0]);(T==="input.bool"?typeof n!="boolean":!le(n)||T==="input.int"&&!Number.isInteger(n))&&o("Invalid input default");let s=new Set;for(let u of f.slice(1)){if(u.type==="Literal"&&typeof u.value=="string"&&!s.has("title")){s.add("title");continue}(u.type!=="AssignmentExpression"||u.operator!=="=")&&o("Unsupported input option");let d=z(u.left),y=be(u.right);(s.has(d)||!["title","minval","maxval","step","group","inline","tooltip","confirm"].includes(d)||(d==="confirm"?typeof y!="boolean":["title","group","inline","tooltip"].includes(d)?typeof y!="string"||y.length>240:!le(y)))&&o("Unsupported input option"),s.add(d),(d==="minval"&&n<y||d==="maxval"&&n>y||d==="step"&&y<=0)&&o("Invalid input range")}return Z(n)}if(T==="na"&&f.length===1)return S(f[0]).map(n=>typeof n=="number"&&!le(n));if(T==="nz"&&(f.length===1||f.length===2)){let n=S(f[0]),s=f.length===2?S(f[1]):Z(0);return n.map((u,d)=>le(u)?u:Be(s[d]))}let $={abs:Math.abs,sqrt:Math.sqrt,log:Math.log,log10:Math.log10,exp:Math.exp,ceil:Math.ceil,floor:Math.floor,round:Math.round,sign:Math.sign,sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan};if(T?.startsWith("math.")&&Object.hasOwn($,T.slice(5))&&f.length===1)return S(f[0]).map(n=>Be($[T.slice(5)](Be(n))));if(["math.min","math.max","math.avg","math.pow"].includes(T)){(f.length<2||f.length>16||T==="math.pow"&&f.length!==2)&&o("Invalid math argument count");let n=f.map(s=>S(s));return Array.from({length:D},(s,u)=>{let d=n.map(y=>Be(y[u]));return d.every(le)?Be(T==="math.avg"?d.reduce((y,E)=>y+E,0)/d.length:Math[T.slice(5)](...d)):NaN})}(!T?.startsWith("ta.")&&T!=="math.sum"||!a)&&o("Unsupported or conditionally evaluated call: "+T);let V=T.slice(T==="math.sum"?5:3);if(V==="vwap"&&(f.length===1||f.length===2)&&f.every(n=>n.type!=="AssignmentExpression"||["source","anchor"].includes(z(n.left)))){let n=d=>f.find(y=>y.type==="AssignmentExpression"&&z(y.left)===d)?.right,s=n("source")??f.find(d=>d.type!=="AssignmentExpression"),u=n("anchor")??(f.length===2&&f[1].type!=="AssignmentExpression"?f[1]:null);return(!s||f.length===2&&!u)&&o("Unsupported TA function: "+T),ue(S(s),u?S(u):ae)}if(["cross","crossover","crossunder"].includes(V)&&f.length===2){let n=S(f[0]),s=S(f[1]);return n.map((u,d)=>d>0&&Te(u,s[d])&&Te(n[d-1],s[d-1])&&(V!=="crossunder"&&u>s[d]&&n[d-1]<=s[d-1]||V!=="crossover"&&u<s[d]&&n[d-1]>=s[d-1]))}if(V==="barssince"&&f.length===1){let n=NaN;return S(f[0]).map(s=>(n=Ce(s)?0:n+1,n))}if(V==="valuewhen"&&f.length===3){let n=be(f[2]);(!Number.isSafeInteger(n)||n<0||n>499)&&o("Valuewhen requires bounded literal occurrence");let s=S(f[0]),u=S(f[1]),d=[];return s.map((y,E)=>(Ce(y)&&(d.push(Be(u[E])),d.length>n+1&&d.shift()),d.length>n?d[d.length-1-n]:NaN))}function r(n){let s=S(n),u=Yt(s[0]);return s.every(d=>d===u)||o("Dynamic length unsupported"),u}if(V==="atr"&&f.length===1)return et(B(!0),r(f[0]),"rma");if(V==="tr"&&f.length===1){let n=be(f[0]);return typeof n!="boolean"&&o("True range requires literal boolean"),B(n)}if(V==="change"&&f.length===1){let n=S(f[0]);return n.map((s,u)=>u&&Te(s,n[u-1])?s-n[u-1]:NaN)}if(V==="cum"&&f.length===1){let n=S(f[0]),s=0,u=n.findIndex(le);return u>=0&&n.slice(u).some(d=>!le(d))&&o("Cumulative source contains internal NA"),n.map(d=>le(d)?s+=d:NaN)}function h(n,s,u){let d=n.findIndex(le);return d>=0&&n.slice(d).some(y=>!le(y))&&o("Window source contains internal NA"),n.map((y,E)=>{if(E+1<s)return NaN;let q=n.slice(E+1-s,E+1);return q.every(le)?u(q,E):NaN})}if(V==="stoch"&&f.length===4){let n=S(f[0]),s=S(f[1]),u=S(f[2]),d=r(f[3]),y=h(s,d,q=>Math.max(...q)),E=h(u,d,q=>Math.min(...q));return n.some(q=>!le(q))&&o("Stochastic source contains NA"),n.map((q,w)=>Te(y[w],E[w])&&y[w]!==E[w]?100*(q-E[w])/(y[w]-E[w]):NaN)}if(V==="linreg"&&f.length===3){let n=S(f[0]),s=r(f[1]),u=be(f[2]);(s<2||!Number.isSafeInteger(u)||Math.abs(u)>500)&&o("Invalid linear regression length or offset");let d=(s-1)/2,y=s*(s*s-1)/12;return h(n,s,E=>{let q=E.reduce((N,Q)=>N+Q,0)/s,w=E.reduce((N,Q,oe)=>N+(oe-d)*(Q-q),0)/y;return q+w*(s-1-u-d)})}if(["highest","lowest"].includes(V)&&f.length===1)return h(v.get(V==="highest"?"high":"low"),r(f[0]),n=>V==="highest"?Math.max(...n):Math.min(...n));(!["sma","ema","rma","wma","stdev","rsi","change","roc","cci","highest","lowest","sum","variance","dev","vwma","mom"].includes(V)||f.length!==2||V==="sum"&&T!=="math.sum")&&o("Unsupported TA function: "+T);let p=S(f[0]),g=r(f[1]);if(V==="sum")return h(p,g,n=>n.reduce((s,u)=>s+u,0));if(V==="variance"||V==="dev")return h(p,g,n=>{let s=n.reduce((u,d)=>u+d,0)/g;return n.reduce((u,d)=>u+(V==="variance"?(d-s)**2:Math.abs(d-s)),0)/g});if(V==="vwma")return h(p,g,(n,s)=>{let u=t.slice(s+1-g,s+1).map(y=>y.volume),d=u.reduce((y,E)=>y+E,0);return d>0?n.reduce((y,E,q)=>y+E*u[q],0)/d:NaN});if(V==="mom")return p.map((n,s)=>s>=g&&Te(n,p[s-g])?n-p[s-g]:NaN);if(V==="change")return p.map((n,s)=>s>=g&&Te(n,p[s-g])?n-p[s-g]:NaN);if(V==="roc")return p.map((n,s)=>s>=g&&Te(n,p[s-g])&&p[s-g]!==0?100*(n/p[s-g]-1):NaN);if(V==="highest"||V==="lowest")return h(p,g,n=>V==="highest"?Math.max(...n):Math.min(...n));if(V==="cci")return h(p,g,n=>{let s=n.reduce((d,y)=>d+y,0)/g,u=n.reduce((d,y)=>d+Math.abs(y-s),0)/g;return u?(n.at(-1)-s)/(.015*u):NaN});if(V==="rsi"){let n=p.findIndex(le);n>=0&&p.slice(n).some(y=>!le(y))&&o("RSI source contains internal NA");let s=p.map((y,E)=>E&&Te(y,p[E-1])?y-p[E-1]:NaN),u=et(s.map(y=>Math.max(y,0)),g,"rma"),d=et(s.map(y=>Math.max(-y,0)),g,"rma");return u.map((y,E)=>Te(y,d[E])?d[E]===0?y===0?NaN:100:100-100/(1+y/d[E]):NaN)}return et(p,g,V)}let k=[];function J(i,a,O,_){a.length!==i.params.length&&o("Function argument count mismatch");let I=new Map(i.scope);i.params.forEach((f,M)=>{let L=a[M],$=z(L),V=O.scope.get("@ref:"+$)??(O.scope===v&&(ge.has($)||ve.has($))?$:null);if(V)i.paramTypes?.[M]&&o("Scalar parameter cannot receive reference"),I.delete(f),I.set("@ref:"+f,V);else{let r=me(L,{...O,depth:O.depth+1});i.paramTypes?.[M]&&r.some(h=>!He(i.paramTypes[M],h))&&o("Function argument type mismatch"),I.set(f,r)}});let C=new Set(i.params),S={stateful:O.stateful,depth:O.depth+1,scope:I,funcs:i.funcs,active:O.active},T=i.body;if(T.type==="BlockStatement"){let f=T.body;(!f.length||f.length>16)&&o("Function block limit");for(let M of f.slice(0,-1)){let L=z(M.id);(M.type!=="VariableDeclaration"||M.kind!=="let"||M.typeAnnotation||!L||C.has(L)||G.has(L))&&o("Only immutable local function declarations supported"),I.set(L,me(M.init,S)),C.add(L)}f.at(-1).type!=="ExpressionStatement"&&o("Function requires final expression"),T=f.at(-1).expression}return T.type==="ArrayExpression"?((!_||T.elements.length<2||T.elements.length>8)&&o("Function tuple must be destructured"),T.elements.map(f=>me(f,S))):(_&&o("Function did not return a tuple"),me(T,S))}let G=new Set(["indicator","strategy","plot","hline","color","line","box","label","table","fill","position","barstate","runtime","str","int","float","alertcondition","na","nz","ta","math","input","request","syminfo","barmerge","array","map","matrix"]);function H(i,a,O){let _=z(i.id),I=i.init.arguments,C=i.kind==="var",S=Me(i.init.callee),T=S==="array.new"?i.init.typeArguments?.[0]?.name:S.slice(10);(!_||v.has(_)||ce.has(_)||ge.has(_)||ve.has(_)||ye.has(_)||xe.has(_)||we.has(_)||Oe.has(_)||Ee.has(_)||G.has(_)||i.typeAnnotation&&(i.typeAnnotation.name!=="array"||i.typeAnnotation.arguments?.length!==1||i.typeAnnotation.arguments[0].name!==T)||ge.size>=4||I.length>2)&&o("Invalid numeric array declaration"),(!mt.includes(T)||S==="array.new"&&i.init.typeArguments?.length!==1)&&o("Unsupported array element type");let f=I.length?be(I[0]):0;(!Number.isSafeInteger(f)||f<0||f>512)&&o("Array initial size exceeds limit");let M=I.length===2?me(I[1]):Z(T==="bool"?!1:T==="string"?"":NaN);(M.some(p=>!He(T,p))||f&&I.length<2&&["bool","string"].includes(T))&&o("Array initial value requires explicit supported type");let L=[],$=new Set([_]),V=O;for(;V+1<a.length;){let p=a[V+1],g=p.type==="IfStatement";if(p.type==="VariableDeclaration"&&p.kind==="let"&&!p.typeAnnotation&&$.has(z(p.init))){let w=z(p.id);(!w||$.has(w)||v.has(w)||ce.has(w)||ge.has(w)||ve.has(w)||ye.has(w)||xe.has(w)||we.has(w)||Oe.has(w)||Ee.has(w)||G.has(w)||$.size>=8)&&o("Invalid array alias"),$.add(w),V++;continue}let n=g?p.consequent?.body?.[0]?.expression:p.expression,s=Me(n?.callee),u=n?.arguments??[];if(!s?.startsWith("array.")||!$.has(z(u[0])))break;let d=null;if(g){let w=p.test,N=w?.left;(p.alternate||p.consequent.body.length!==1||w?.type!=="BinaryExpression"||![">",">=","<","<=","==","!="].includes(w.operator)||Me(N?.callee)!=="array.size"||N.arguments.length!==1||!$.has(z(N.arguments[0])))&&o("Unsupported array mutation condition");let Q=me(w.right);Q.some(oe=>!Number.isSafeInteger(oe)||oe<0||oe>512)&&o("Array condition bound"),d=(oe,te)=>Qe[w.operator](oe.length,Q[te])}let y=s.slice(6),E={push:2,unshift:2,pop:1,shift:1,clear:1,set:3,remove:2,insert:3,reverse:1};(!Object.hasOwn(E,y)||u.length!==E[y]||L.length>=16)&&o("Unsupported array mutation");let q=u.slice(1).map(w=>me(w));q.some((w,N)=>w.some(Q=>!He(["set","remove","insert"].includes(y)&&N===0?"int":T,Q)))&&o("Invalid array argument type"),L.push({kind:y,inputs:q,condition:d}),V++}let r=[],h=[];for(let p=0;p<D;p++){(!C||p===0)&&(r=Array(f).fill(M[p]));for(let{kind:g,inputs:n,condition:s}of L){if(s&&!s(r,p))continue;let u=n[0]?.[p],d=n[1]?.[p];["set","remove","insert"].includes(g)&&(!Number.isSafeInteger(u)||u<0||u>r.length||g!=="insert"&&u===r.length)&&o("Array index out of bounds"),(g==="pop"||g==="shift")&&!r.length&&o("Empty array access"),g==="push"?r.push(u):g==="unshift"?r.unshift(u):g==="pop"?r.pop():g==="shift"?r.shift():g==="clear"?r.length=0:g==="set"?r[u]=d:g==="remove"?r.splice(u,1):g==="insert"?r.splice(u,0,d):g==="reverse"&&r.reverse(),r.length>512&&o("Array capacity exceeded")}Ge+=r.length,Ge>262144&&o("Array history budget exceeded"),h.push(r.slice())}for(let p of $)ge.set(p,{type:T,snapshots:h});return V}function pe(i,a,O){let _=z(i.id),I=i.init,C=Me(I.callee).split(".")[0],S=I.arguments,T=I.typeArguments?.map(n=>n.name)??[],f=C==="map"?T[0]:null,M=T.at(-1);(!_||v.has(_)||ce.has(_)||ge.has(_)||ve.has(_)||ye.has(_)||xe.has(_)||we.has(_)||Oe.has(_)||Ee.has(_)||G.has(_)||i.typeAnnotation||ve.size>=4||T.length!==(C==="map"?2:1)||!mt.includes(M)||C==="map"&&!["int","string"].includes(f))&&o("Unsupported collection declaration");let L=0,$=0,V=null;C==="map"?S.length&&o("Map constructor takes no arguments"):((S.length<2||S.length>3)&&o("Matrix constructor requires dimensions"),L=be(S[0]),$=be(S[1]),(![L,$].every(n=>Number.isSafeInteger(n)&&n>=1&&n<=32)||L*$>512)&&o("Matrix shape exceeds limit"),V=S.length===3?me(S[2]):Z(NaN),V.some(n=>!He(M,n))&&o("Invalid matrix element type"));let r=O,h=[];for(;r+1<a.length;){let n=a[r+1].expression,s=Me(n?.callee),u=n?.arguments??[];if(!s?.startsWith(C+".")||z(u[0])!==_)break;let d=s.slice(C.length+1),y=C==="map"?{put:3,remove:2,clear:1}:{set:4,fill:2};(!Object.hasOwn(y,d)||u.length!==y[d]||h.length>=16)&&o("Unsupported collection mutation");let E=null,q;C==="map"&&d!=="clear"?(E=me(u[1]),E.some(w=>!He(f,w)||typeof w=="number"&&!le(w))&&o("Invalid map key"),q=u.slice(2).map(w=>me(w))):q=u.slice(1).map(w=>me(w)),q.some((w,N)=>w.some(Q=>!He(C==="matrix"&&d==="set"&&N<2?"int":M,Q)))&&o("Invalid collection argument type"),h.push({kind:d,key:E,inputs:q}),r++}let p,g=[];for(let n=0;n<D;n++){(i.kind!=="var"||n===0)&&(p=C==="map"?new Map:Array(L*$).fill(V[n]));for(let{kind:s,key:u,inputs:d}of h){let y=d[0]?.[n],E=d[1]?.[n],q=d[2]?.[n];C==="map"?(s==="put"?p.set(u[n],y):s==="remove"?p.delete(u[n]):p.clear(),p.size>512&&o("Map capacity exceeded")):s==="fill"?p.fill(y):((!Number.isSafeInteger(y)||!Number.isSafeInteger(E)||y<0||y>=L||E<0||E>=$)&&o("Matrix index out of bounds"),p[y*$+E]=q)}Ge+=C==="map"?p.size:p.length,Ge>262144&&o("Collection history budget exceeded"),g.push(C==="map"?new Map(p):p.slice())}return ve.set(_,{ns:C,rows:L,cols:$,snapshots:g,keyType:f,valueType:M}),r}function Ve(i){let a=i.id.map(z),O=i.init,_=Me(O?.callee),I=O?.arguments??[];if((a.length<2||a.length>8||new Set(a.filter(L=>L!=="_")).size!==a.filter(L=>L!=="_").length||a.some(L=>!L||L!=="_"&&(v.has(L)||ce.has(L)||ge.has(L)||ve.has(L)||ye.has(L)||xe.has(L)||we.has(L)||Oe.has(L)||Ee.has(L)||G.has(L))))&&o("Invalid tuple declaration"),O.type==="CallExpression"&&ce.has(_)){let L=J(ce.get(_),I,{stateful:!0,depth:0,scope:v,funcs:ce},!0);L.length!==a.length&&o("Tuple arity mismatch"),a.forEach(($,V)=>{$!=="_"&&v.set($,L[V])});return}(a.length!==3||O.type!=="CallExpression"||!["ta.bb","ta.macd"].includes(_)||I.length!==(_==="ta.bb"?3:4))&&o("Unsupported tuple function");let C=me(I[0]),S=L=>{let $=me(L),V=Yt($[0]);return $.some(r=>r!==V)&&o("Dynamic length unsupported"),V},T=S(I[1]),f=C.findIndex(le);f>=0&&C.slice(f).some(L=>!le(L))&&o("Tuple source contains internal NA");let M;if(_==="ta.bb"){let L=me(I[2]),$=L[0];(!le($)||$<=0||$>100||L.some(h=>h!==$))&&o("Invalid Bollinger multiplier");let V=et(C,T,"sma"),r=et(C,T,"stdev");M=[V,V.map((h,p)=>h+$*r[p]),V.map((h,p)=>h-$*r[p])]}else{let L=S(I[2]),$=S(I[3]);L<=T&&o("MACD requires slow length above fast length");let V=et(C,T,"ema"),r=et(C,L,"ema"),h=V.map((g,n)=>g-r[n]),p=et(h,$,"ema");M=[h,p,h.map((g,n)=>g-p[n])]}a.forEach((L,$)=>{L!=="_"&&v.set(L,M[$])})}function tt(i,a){let O=new Map;for(let r of i){let h=z(r.id),p=["var","varip"].includes(r.kind),g=r.init?.kind==="na"&&p&&r.typeAnnotation?.name==="float",n=g?NaN:be(r.init);r.kind==="varip"&&(!Number.isSafeInteger(l)||t.some(s=>s.openTime+l>m))&&o("varip requires elapsed historical bars; intrabar state unavailable"),(!h||O.has(h)||v.has(h)||ce.has(h)||ge.has(h)||ve.has(h)||ye.has(h)||xe.has(h)||we.has(h)||Oe.has(h)||Ee.has(h)||G.has(h)||!le(n)&&!g||r.typeAnnotation&&!["float","int"].includes(r.typeAnnotation.name)||r.typeAnnotation?.name==="int"&&!Number.isSafeInteger(n))&&o("Invalid numeric accumulator"),O.set(h,{persistent:p,init:n,integer:r.typeAnnotation?.name==="int"})}let _=0,I=new Set,C=new Set;function S(r,h=0){if((!r||++_>128||h>24)&&o("Accumulator expression exceeds limit"),r.type==="Identifier"&&O.has(r.name))return(p,g)=>g.get(r.name);if(r.type==="Identifier"&&(I.has(r.name)||C.has(r.name)))return(p,g,n)=>n.get(r.name);if(r.type==="Identifier"&&v.has(r.name)){let p=v.get(r.name);return g=>p[g]}if(r.type==="Literal"&&(le(r.value)||typeof r.value=="boolean"))return()=>r.value;if(r.type==="Literal"&&r.kind==="na")return()=>NaN;if(r.type==="MemberExpression"&&r.computed){let p=z(r.object),g=I.has(z(r.property)),n=g?null:be(r.property);if(!g&&(!Number.isInteger(n)||n<0||n>2e3)&&o("Invalid accumulator history"),O.has(p))return(!O.get(p).persistent||g||n<1)&&o("Only positive literal persistent-state history supported"),(u,d,y,E)=>u>=n?E.get(p)[u-n]:NaN;v.has(p)||o("Unknown history series");let s=v.get(p);return(u,d,y)=>{let E=g?y.get(z(r.property)):n;return(!Number.isSafeInteger(E)||E<0||E>2e3)&&o("Invalid history offset"),u>=E?s[u-E]:NaN}}if(r.type==="BinaryExpression"&&Object.hasOwn(Qe,r.operator)){let p=S(r.left,h+1),g=S(r.right,h+1);return(n,s,u,d)=>Qe[r.operator](p(n,s,u,d),g(n,s,u,d))}if(r.type==="ConditionalExpression"){let p=S(r.test,h+1),g=S(r.consequent,h+1),n=S(r.alternate,h+1);return(s,u,d,y)=>Ce(p(s,u,d,y))?g(s,u,d,y):n(s,u,d,y)}if(r.type==="UnaryExpression"&&["-","+","not"].includes(r.operator)){let p=S(r.argument,h+1);return(g,n,s,u)=>{let d=p(g,n,s,u);return r.operator==="not"?!Ce(d):r.operator==="-"?-Be(d):Be(d)}}if(r.type==="CallExpression"&&z(r.callee)==="na"&&r.arguments.length===1){let p=S(r.arguments[0],h+1);return(g,n,s,u)=>{let d=p(g,n,s,u);return typeof d=="number"&&!le(d)}}if(r.type==="CallExpression"&&z(r.callee)==="nz"&&[1,2].includes(r.arguments.length)){let p=S(r.arguments[0],h+1),g=r.arguments.length===2?S(r.arguments[1],h+1):()=>0;return(n,s,u,d)=>{let y=p(n,s,u,d);return le(y)?y:Be(g(n,s,u,d))}}o("Unsupported accumulator expression")}function T(r){let h=r?.expression,p=z(h?.left);(h?.type!=="AssignmentExpression"||![":=","+=","-=","*=","/=","%="].includes(h.operator)||!O.has(p))&&o("Accumulator assignment must target a declared state variable");let g=S(h.right);return(n,s,u,d)=>{let y=g(n,s,u,d),E=h.operator===":="?y:Qe[h.operator[0]](s.get(p),y);return(typeof E!="number"||O.get(p).integer&&!Number.isSafeInteger(E))&&o("Invalid accumulator value"),s.set(p,E),s}}function f(r,h){(r?.type!=="BlockStatement"||!r.body.length||r.body.length>16)&&o("Invalid accumulator block");let p=[],g=[];for(let n of r.body)if(n.type==="VariableDeclaration"){let s=z(n.id);(!s||O.has(s)||v.has(s)||I.has(s)||C.has(s)||G.has(s)||n.kind!=="let"||n.typeAnnotation)&&o("Unsupported local state binding");let u=S(n.init);C.add(s),p.push(s),g.push((d,y,E,q)=>(E.set(s,u(d,y,E,q)),y))}else g.push(M(n,h+1));return p.forEach(n=>C.delete(n)),(n,s,u,d,y)=>{for(let E of g)s=E(n,s,u,d,y);return p.forEach(E=>u.delete(E)),s}}function M(r,h=0){if((!r||h>4||++_>128)&&o("Accumulator control complexity exceeded"),r.type==="ExpressionStatement")return T(r);if(r.type==="IfStatement"){let p=S(r.test),g=f(r.consequent,h),n=r.alternate?f(r.alternate,h):(s,u)=>u;return(s,u,d,y,E)=>Ce(p(s,u,d,y))?g(s,u,d,y,E):n(s,u,d,y,E)}if(r.type==="ForInStatement"){let p=Array.isArray(r.left)?r.left.map(z):[z(r.left)],g=ge.get(z(r.right));(!g||p.some(s=>!s||O.has(s)||v.has(s)||ce.has(s)||G.has(s)||I.has(s)||C.has(s))||new Set(p).size!==p.length)&&o("Unsupported array traversal"),p.forEach(s=>I.add(s));let n=f(r.body,h);return p.forEach(s=>I.delete(s)),(s,u,d,y,E)=>{let q=g.snapshots[s];for(let w=0;w<q.length;w++)--E.left<0&&o("Loop iteration budget exceeded"),p.length===2&&d.set(p[0],w),d.set(p.at(-1),q[w]),u=n(s,u,d,y,E);return p.forEach(w=>d.delete(w)),u}}if(r.type==="ForStatement"){let p=z(r.init.left),g=be(r.init.right),n=be(r.test.right),s=r.update?be(r.update):1;(!p||O.has(p)||v.has(p)||ce.has(p)||G.has(p)||I.has(p)||z(r.test.left)!==p||r.test.operator!=="<="||![g,n,s].every(Number.isSafeInteger)||g<0||n<0||Math.max(g,n)>499||s<1||s>500||Math.floor(Math.abs(n-g)/s)+1>128)&&o("Only bounded literal for loops supported"),I.add(p);let u=f(r.body,h);I.delete(p);let d=g<=n?1:-1;return(y,E,q,w,N)=>{for(let Q=g;d>0?Q<=n:Q>=n;Q+=d*s)--N.left<0&&o("Loop iteration budget exceeded"),q.set(p,Q),E=u(y,E,q,w,N);return q.delete(p),E}}if(r.type==="WhileStatement"){let p=S(r.test),g=f(r.body,h);return(n,s,u,d,y)=>{for(;Ce(p(n,s,u,d));)--y.left<0&&o("Loop iteration budget exceeded"),s=g(n,s,u,d,y);return s}}o("Unsupported accumulator statement")}(!a.length||a.length>16)&&o("Accumulator requires assignments");let L=a.map(r=>M(r)),$=new Map([...O.keys()].map(r=>[r,[]])),V=new Map;for(let r=0;r<D;r++){for(let[g,n]of O)(r===0||!n.persistent)&&V.set(g,n.init);let h=new Map,p={left:128};for(let g of L)g(r,V,h,$,p);for(let[g,n]of $)n.push(V.get(g))}for(let[r,h]of $)v.set(r,h)}let at={aqua:"#00BCD4",black:"#363A45",blue:"#2196F3",fuchsia:"#E040FB",gray:"#787B86",green:"#4CAF50",lime:"#00E676",maroon:"#880E4F",navy:"#311B92",olive:"#808000",orange:"#FF9800",purple:"#9C27B0",red:"#F23645",silver:"#B2B5BE",teal:"#089981",white:"#FFFFFF",yellow:"#FFEB3B"};function ot(i){if(i?.kind==="color"&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(i.value))return i.value;let a=Fe(i)?.split(".");if(a?.[0]==="color"&&Object.hasOwn(at,a[1]))return at[a[1]];if(i.type==="CallExpression"&&Me(i.callee)==="color.new"&&i.arguments.length===2){let O=ot(i.arguments[0]),_=be(i.arguments[1]);return(O.length!==7||!le(_)||_<0||_>100)&&o("Invalid plot transparency"),O+Math.round(255*(1-_/100)).toString(16).padStart(2,"0")}o("Unsupported static plot color")}function Ze(i){if(i.type==="ConditionalExpression"){let a=me(i.test,{stateful:!1}),O=Ze(i.consequent),_=Ze(i.alternate);return a.map((I,C)=>Ce(I)?O[C]:_[C])}return i.kind==="na"?Z(null):Z(ot(i))}let We=[],Ae=[],Ee=new Map,Oe=new Set,dt=new Map(W.map(i=>[i.id,i])),nt=new Map,rt=new Set;function kt(i){if(nt.has(i))return nt.get(i);(rt.has(i)||rt.size>=8)&&o("Cyclic Pine library dependency");let a=dt.get(i);a||o("Pine library source missing: "+i),rt.add(i);let{code:O,imports:_,exports:I}=Kt(a),C=st(O);ht(O,C),(!C.body.length||C.body.length>17||C.body.slice(1).some(M=>M.type!=="FunctionDeclaration"||M.isMethod))&&o("Only pure function libraries supported");let S=new Map,T=new Set;for(let M of _){(G.has(M.alias)||v.has(M.alias)||T.has(M.alias))&&o("Reserved Pine library alias"),T.add(M.alias);for(let[L,$]of kt(M.id))S.set(M.alias+"."+L,$)}for(let M of C.body.slice(1)){let L=z(M.id),$=M.params.map(z),V=M.params.map(r=>r.typeAnnotation?.name??null);(!L||S.has(L)||T.has(L)||G.has(L)||v.has(L)||new Set($).size!==$.length||$.some(r=>!r||G.has(r)||T.has(r))||V.some(r=>r!==null&&!mt.includes(r)))&&o("Invalid library function"),S.set(L,{params:$,paramTypes:V,body:M.body,scope:new Map,funcs:new Map(S)})}let f=new Map;for(let M of I)S.has(M)||o("Missing library export"),f.set(M,S.get(M));return rt.delete(i),nt.set(i,f),f}for(let i of K){(G.has(i.alias)||v.has(i.alias))&&o("Reserved Pine library alias"),G.add(i.alias);for(let[a,O]of kt(i.id))ce.set(i.alias+"."+a,O)}function It(i,a){let O=new Map;for(let _ of i){let I=z(_.left);(_.type!=="AssignmentExpression"||_.operator!=="="||!a.includes(I)||O.has(I))&&o("Unsupported drawing option"),O.set(I,_.right)}return O}function Ct(i,a,O,_,I=null){let C=Me(i.callee).split(".")[0],S=i.arguments;if(a&&(Oe.has(a)||v.has(a)||ce.has(a)||ge.has(a)||ve.has(a)||ye.has(a)||xe.has(a)||we.has(a)||Ee.has(a)||G.has(a))&&o("Duplicate drawing ID"),a&&Oe.add(a),C==="table"){I&&o("Conditional table constructor unsupported"),(!a||!O||S.length!==3)&&o("Table requires named persistent constructor");let w=Fe(S[0])?.split(".")[1],N=be(S[1]),Q=be(S[2]);(Fe(S[0])?.split(".")[0]!=="position"||!["top_left","top_center","top_right","middle_left","middle_center","middle_right","bottom_left","bottom_center","bottom_right"].includes(w)||![N,Q].every(Ne=>Number.isSafeInteger(Ne)&&Ne>=1&&Ne<=8))&&o("Unsupported table shape or position");let oe=ie.body[_+1];(oe?.type!=="IfStatement"||Fe(oe.test)!=="barstate.islast"||oe.alternate)&&o("Table cells require final-bar block");let te=[],Ie=[];for(let Ne of oe.consequent.body){let Pe=Ne.expression,Le=Pe?.arguments??[],Je=Me(Pe?.callee);z(Le[0])!==a&&o("Unknown table handle");let ft=qe=>qe.map((Ke,Xe)=>{let je=be(Ke);return(!Number.isSafeInteger(je)||je<0||je>=(Xe%2===0?N:Q))&&o("Table index out of bounds"),je});if(Je==="table.cell"&&Le.length>=4){let[qe,Ke]=ft(Le.slice(1,3)),Xe=me(Le[3]).at(-1),je=It(Le.slice(4),["text_color","bgcolor"]);(typeof Xe!="string"||Xe.length>120)&&o("Invalid table text");let lt={col:qe,row:Ke,text:Xe,color:je.has("text_color")?ot(je.get("text_color")):"#FFFFFF",background:je.has("bgcolor")?ot(je.get("bgcolor")):"#363A45"},Mt=te.findIndex(Tt=>Tt.col===qe&&Tt.row===Ke);Mt>=0?te[Mt]=lt:te.push(lt)}else if(Je==="table.merge_cells"&&Le.length===5){let[qe,Ke,Xe,je]=ft(Le.slice(1));(Xe<qe||je<Ke||Ie.some(lt=>!(Xe<lt.col||qe>lt.endCol||je<lt.row||Ke>lt.endRow)))&&o("Invalid table merge"),Ie.push({col:qe,row:Ke,endCol:Xe,endRow:je})}else o("Unsupported table operation")}return We.filter(Ne=>Ne.kind==="table").length>=4&&o("Table count limit"),We.push({kind:C,position:w,cols:N,rows:Q,cells:te,merges:Ie}),_+1}let T=C==="label"?3:4;S.length<T&&o("Drawing requires explicit coordinates");let f=S.slice(0,C==="label"?2:4).map(w=>me(w)),M=It(S.slice(T),C==="line"?["color","width","style","extend","xloc"]:C==="box"?["border_color","border_width","bgcolor","xloc"]:["color","textcolor","xloc"]),L=w=>{let N=M.has(w)?be(M.get(w)):1;return(!Number.isInteger(N)||N<1||N>4)&&o("Invalid drawing width"),N},$=(w,N)=>M.has(w)?Ze(M.get(w)):Z(N),V=M.has("extend")?Fe(M.get("extend")):"extend.none",r=M.has("xloc")?Fe(M.get("xloc")):"xloc.bar_index";(!["extend.none","extend.left","extend.right","extend.both"].includes(V)||!["xloc.bar_index","xloc.bar_time"].includes(r))&&o("Unsupported drawing coordinates");let h=M.has("style")?Fe(M.get("style")):"line.style_solid";["line.style_solid","line.style_dashed","line.style_dotted"].includes(h)||o("Unsupported line style");let p=C==="label"?me(S[2]):null;C==="label"&&p.some(w=>typeof w!="string"||w.length>120)&&o("Invalid label text");let g=[];for(;a&&_+1<ie.body.length;){let w=ie.body[_+1],N=w.type==="IfStatement",Q=N?w.consequent?.body?.[0]?.expression:w.expression,oe=Me(Q?.callee),te=Q?.arguments??[],Ie=oe?.startsWith(a+"."),Ne=oe?.startsWith(C+".")&&z(te[0])===a;if(!Ie&&!Ne)break;N&&(w.alternate||w.consequent.body.length!==1)&&o("Unsupported conditional drawing operation");let Pe=N?me(w.test,{stateful:!1}).map(Ce):null,Le=oe.split(".")[1],Je=Ie?te:te.slice(1),ft=C==="line"?{set_x1:[0],set_y1:[1],set_x2:[2],set_y2:[3],set_xy1:[0,1],set_xy2:[2,3]}:C==="box"?{set_left:[0],set_top:[1],set_right:[2],set_bottom:[3]}:{set_x:[0],set_y:[1],set_xy:[0,1]};if(Object.hasOwn(ft,Le)&&Je.length===ft[Le].length)g.push({active:Pe,fields:ft[Le],series:Je.map(qe=>me(qe))});else if(Le==="set_color"&&C!=="box"&&Je.length===1)g.push({active:Pe,color:Ze(Je[0])});else if(Le==="set_text"&&C==="label"&&Je.length===1){let qe=me(Je[0]);qe.some(Ke=>typeof Ke!="string"||Ke.length>120)&&o("Invalid label text"),g.push({active:Pe,text:qe})}else Le==="delete"&&!Je.length?g.push({active:Pe,delete:!0}):o("Unsupported drawing operation");g.length>16&&o("Drawing operation limit"),_++}let n=j[C],s=[],u=$(C==="box"?"border_color":"color","#2196F3"),d=$("bgcolor","#2196F333"),y=$("textcolor","#FFFFFF"),E;for(let w=0;w<D;w++)if(!(I&&!I[w])){(!O||w===0)&&(E={kind:C,createdBar:w,anchor:t[0].openTime,coords:f.map(N=>N[w]),xloc:r.slice(5),color:u[w],width:L(C==="box"?"border_width":"width"),...C==="box"?{background:d[w]}:C==="label"?{text:p[w],textColor:y[w]}:{extend:V.slice(7),dash:h==="line.style_dotted"?[1,3]:h==="line.style_dashed"?[4,4]:[]}});for(let N of g)if(!(N.active&&!N.active[w])){if(N.delete){E.deleted=!0;continue}E.deleted&&o("Drawing update after deletion"),N.fields&&N.fields.forEach((Q,oe)=>E.coords[Q]=N.series[oe][w]),N.color&&(E.color=N.color[w]),N.text!==void 0&&(E.text=N.text[w])}(!O||w===D-1)&&!E.deleted&&E.coords.every(le)&&(E.coords.some((N,Q)=>Q%2===0&&(!Number.isSafeInteger(N)||(r==="xloc.bar_time"?N<0||N>864e13:N<-1e4||N>w+500)))&&o("Drawing coordinate out of bounds"),s.push({...E,coords:E.coords.slice()}),s.length>n&&s.shift())}We.push(...s);let q=We.filter(w=>w.kind===C).sort((w,N)=>w.createdBar-N.createdBar);for(let w of q.slice(0,Math.max(0,q.length-n)))We.splice(We.indexOf(w),1);return _}for(let i=1;i<ie.body.length;i++){let a=ie.body[i],O=a.type==="VariableDeclaration"?z(a.id):null,_=a.type==="VariableDeclaration"?a.init:a.expression,I=Me(_?.callee);if(a.type==="IfStatement"&&!a.alternate&&a.consequent.body.length===1&&Me(a.consequent.body[0].expression?.callee)==="runtime.error"){let r=a.consequent.body[0].expression.arguments;(r.length!==1||typeof be(r[0])!="string"||r[0].value.length>120)&&o("Unsupported runtime error"),me(a.test,{stateful:!1}).some(Ce)&&o(r[0].value);continue}if(a.type==="IfStatement"&&!a.alternate&&a.consequent.body.every(r=>["line.new","box.new","label.new"].includes(Me(r.expression?.callee)))){R&&o("Drawing unavailable in alert replay");let r=me(a.test,{stateful:!1}).map(Ce);for(let h of a.consequent.body)Ct(h.expression,null,!1,i,r);continue}if(["line.new","box.new","label.new","table.new"].includes(I)){(R||a.type==="VariableDeclaration"&&(!O||a.typeAnnotation||!["var","let"].includes(a.kind)))&&o("Unsupported drawing declaration"),i=Ct(_,O,a.kind==="var",i);continue}if(I==="fill"&&a.type==="ExpressionStatement"){(R||_.arguments.length!==3||Ae.length>=12)&&o("Unsupported fill");let r=Ee.get(z(_.arguments[0])),h=Ee.get(z(_.arguments[1]));(r===void 0||h===void 0||r===h||k[r].plotKind!==k[h].plotKind)&&o("Fill requires matching plot handles"),Ae.push({a:r,b:h,color:ot(_.arguments[2])});continue}let C=null;if(a.type==="VariableDeclaration"&&["plot","hline"].includes(I)&&((!O||a.kind!=="let"||a.typeAnnotation||v.has(O)||ce.has(O)||ge.has(O)||ve.has(O)||ye.has(O)||xe.has(O)||we.has(O)||Oe.has(O)||Ee.has(O)||G.has(O))&&o("Invalid plot handle"),C=O,a={type:"ExpressionStatement",expression:_}),a.type==="VariableDeclaration"&&I==="array.from"){let r=O,h=_.arguments;(!r||a.kind!=="let"||a.typeAnnotation||!h.length||h.length>512||v.has(r)||ce.has(r)||ge.has(r)||ve.has(r)||ye.has(r)||xe.has(r)||we.has(r)||Oe.has(r)||Ee.has(r)||G.has(r))&&o("Invalid array.from declaration");let p=h.map(n=>me(n)),g=mt.find(n=>p.every(s=>s.every(u=>He(n,u))));g||o("Array values must share a supported scalar type"),Ge+=D*h.length,Ge>262144&&o("Collection history budget exceeded"),ge.set(r,{type:g,snapshots:Array.from({length:D},(n,s)=>p.map(u=>u[s]))});continue}if(a.type==="VariableDeclaration"&&I==="request.security_lower_tf"){(a.kind!=="let"||_.arguments.length!==3)&&o("Lower timeframe arrays require ordinary declaration");let r=Array.isArray(a.id),h=r?a.id.map(z):[O],p=_.arguments[2],g=r&&p?.type==="ArrayExpression"?p.elements:[p];(h.length!==g.length||h.length>8||new Set(h).size!==h.length||a.typeAnnotation&&(a.typeAnnotation.name!=="array"||a.typeAnnotation.arguments?.[0]?.name!=="float"))&&o("Invalid lower timeframe array declaration");for(let n=0;n<h.length;n++){let s=h[n];(!s||v.has(s)||ce.has(s)||ge.has(s)||ve.has(s)||ye.has(s)||xe.has(s)||we.has(s)||Oe.has(s)||Ee.has(s)||G.has(s))&&o("Duplicate lower timeframe array"),ge.set(s,{type:"float",snapshots:Ue(_.arguments,g[n])})}continue}if(a.type==="VariableDeclaration"&&["input.symbol","input.timeframe"].includes(Me(a.init?.callee))){let r=z(a.id),h=a.init.arguments,p=Me(a.init.callee).slice(6);(a.kind!=="let"||a.typeAnnotation||!r||v.has(r)||ce.has(r)||ge.has(r)||ve.has(r)||ye.has(r)||xe.has(r)||we.has(r)||Oe.has(r)||Ee.has(r)||G.has(r)||h.length<1||h.length>2)&&o("Unsupported context input declaration");let g=be(h[0]);if((typeof g!="string"||!g||g.length>120)&&o("Context input requires nonempty string default"),h.length===2){let n=h[1];typeof be(n.type==="AssignmentExpression"&&n.operator==="="&&z(n.left)==="title"?n.right:n)!="string"&&o("Invalid context input title")}we.set(r,{kind:p,value:g});continue}if(a.type==="TypeDefinition"){let r=a.name;(!r||v.has(r)||ce.has(r)||ge.has(r)||ve.has(r)||ye.has(r)||xe.has(r)||we.has(r)||Oe.has(r)||Ee.has(r)||G.has(r)||ye.size>=8)&&o("Invalid numeric object type");let h=new Map;for(let p of a.fields){let g=z(p.id),n=p.typeAnnotation?.name,s=p.init===null?["bool","string"].includes(n)?void 0:NaN:p.init.kind==="na"?NaN:be(p.init);(!g||h.has(g)||!mt.includes(n)||s!==void 0&&!He(n,s))&&o("Unsupported object field"),h.set(g,{kind:n,defaultValue:s})}ye.set(r,h);continue}if(a.type==="FunctionDeclaration"&&a.isMethod){let r=z(a.id),h=a.params[0],p=h?.typeAnnotation?.name,g=z(h),n=p+"."+r;(!r||!ye.has(p)||!g||a.params.length!==1||it.has(n)||it.size>=16||a.body?.body?.length!==1)&&o("Unsupported numeric object method"),it.set(n,{receiver:g,body:a.body.body[0].expression,scope:new Map(v),funcs:new Map(ce)});continue}if(a.type==="VariableDeclaration"&&a.init?.type==="CallExpression"&&a.init.callee?.type==="MemberExpression"&&ye.has(z(a.init.callee.object))){let q=function(N,Q=0){(!N||Q>24||++E>128)&&o("Object mutation complexity");let oe=te=>q(te,Q+1);if(N.type==="MemberExpression"&&!N.computed&&d.has(z(N.object))&&p.has(z(N.property))){let te=z(N.property);return(Ie,Ne)=>Ne.get(te)}if(N.type==="Identifier"&&v.has(N.name)){let te=v.get(N.name);return Ie=>te[Ie]}if(N.type==="Literal"){let te=N.kind==="na"?NaN:N.value;return()=>te}if(N.type==="BinaryExpression"&&Object.hasOwn(Qe,N.operator)){let te=oe(N.left),Ie=oe(N.right);return(Ne,Pe)=>Qe[N.operator](te(Ne,Pe),Ie(Ne,Pe))}if(N.type==="ConditionalExpression"){let te=oe(N.test),Ie=oe(N.consequent),Ne=oe(N.alternate);return(Pe,Le)=>Ce(te(Pe,Le))?Ie(Pe,Le):Ne(Pe,Le)}if(N.type==="UnaryExpression"&&["+","-","not"].includes(N.operator)){let te=oe(N.argument);return(Ie,Ne)=>N.operator==="not"?!Ce(te(Ie,Ne)):N.operator==="-"?-Be(te(Ie,Ne)):Be(te(Ie,Ne))}if(N.type==="CallExpression"&&z(N.callee)==="na"&&N.arguments.length===1){let te=oe(N.arguments[0]);return(Ie,Ne)=>typeof te(Ie,Ne)=="number"&&!le(te(Ie,Ne))}if(N.type==="CallExpression"&&z(N.callee)==="nz"&&[1,2].includes(N.arguments.length)){let te=oe(N.arguments[0]),Ie=N.arguments.length===2?oe(N.arguments[1]):()=>0;return(Ne,Pe)=>le(te(Ne,Pe))?te(Ne,Pe):Be(Ie(Ne,Pe))}o("Unsupported object field mutation expression")},r=z(a.init.callee.object),h=z(a.id),p=ye.get(r),g=a.init.arguments;(!["var","let"].includes(a.kind)||a.typeAnnotation&&a.typeAnnotation.name!==r||z(a.init.callee.property)!=="new"||!h||v.has(h)||ce.has(h)||ge.has(h)||ve.has(h)||ye.has(h)||xe.has(h)||we.has(h)||Oe.has(h)||Ee.has(h)||G.has(h)||xe.size>=16||g.length>p.size)&&o("Unsupported object instance");let n=0,s=new Map,u=new Map,d=new Set([h]),y=[];for(let[N,Q]of p){let oe=n<g.length?me(g[n]):Z(Q.defaultValue);oe.some(te=>!He(Q.kind,te))&&o("Object field type mismatch"),s.set(N,oe),u.set(N,[]),n++}let E=0;for(;i+1<ie.body.length;){let N=ie.body[i+1],Q=N.expression;if(N.type==="VariableDeclaration"&&N.kind==="let"&&d.has(z(N.init))){let te=z(N.id);(!te||d.has(te)||v.has(te)||ce.has(te)||ge.has(te)||ve.has(te)||ye.has(te)||xe.has(te)||we.has(te)||Oe.has(te)||Ee.has(te)||G.has(te)||d.size>=8||N.typeAnnotation&&N.typeAnnotation.name!==r)&&o("Invalid object alias"),d.add(te),i++;continue}if(Q?.type!=="AssignmentExpression"||Q.operator!==":="||Q.left?.computed||!d.has(z(Q.left?.object)))break;let oe=z(Q.left.property);(!p.has(oe)||y.length>=16)&&o("Unknown field or object mutation limit"),y.push({key:oe,read:q(Q.right)}),i++}let w=new Map;for(let N=0;N<D;N++){(N===0||a.kind==="let")&&(w=new Map([...s].map(([Q,oe])=>[Q,oe[N]])));for(let Q of y){let oe=Q.read(N,w);He(p.get(Q.key).kind,oe)||o("Object mutation type mismatch"),w.set(Q.key,oe)}for(let[Q,oe]of w)u.get(Q).push(oe)}for(let N of d)xe.set(N,{type:r,fields:u});continue}if(a.type==="VariableDeclaration"&&["var","let"].includes(a.kind)&&["map.new","matrix.new"].includes(Me(a.init?.callee))){i=pe(a,ie.body,i);continue}if(a.type==="VariableDeclaration"&&["var","let"].includes(a.kind)&&["array.new_float","array.new_int","array.new_bool","array.new_string","array.new"].includes(Me(a.init?.callee))){i=H(a,ie.body,i);continue}if(a.type==="VariableDeclaration"&&(["var","varip"].includes(a.kind)||a.kind==="let"&&["ForStatement","ForInStatement","WhileStatement","IfStatement"].includes(ie.body[i+1]?.type))){let n=function(s){return s?s.type==="ExpressionStatement"?s.expression?.type==="AssignmentExpression"&&g.has(z(s.expression.left)):s.type==="IfStatement"?n(s.consequent)||n(s.alternate):["ForStatement","ForInStatement","WhileStatement"].includes(s.type)?n(s.body):s.type==="BlockStatement"&&s.body.some(n):!1},r=[a],h=[],p=s=>s?.type==="VariableDeclaration"&&["var","varip"].includes(s.kind)&&s.init?.type==="Literal"&&["number","na"].includes(s.init.kind);for(;p(ie.body[i+1])&&r.length<8;)r.push(ie.body[++i]);let g=new Set(r.map(s=>z(s.id)));for(;n(ie.body[i+1])&&h.length<16;)h.push(ie.body[++i]);tt(r,h);continue}if(a.type==="FunctionDeclaration"){let r=z(a.id),h=a.params.map(z);(!r||v.has(r)||ce.has(r)||ge.has(r)||ve.has(r)||ye.has(r)||xe.has(r)||we.has(r)||Oe.has(r)||Ee.has(r)||G.has(r)||ce.size>=16||h.length>8||new Set(h).size!==h.length||h.some(p=>!p||G.has(p)||ce.has(p)))&&o("Unsupported function declaration"),ce.set(r,{params:h,paramTypes:a.params.map(p=>p.typeAnnotation?.name??null),body:a.body,scope:new Map(v),funcs:new Map(ce)});continue}if(a.type==="VariableDeclaration"&&a.kind==="let"&&(!a.typeAnnotation||mt.includes(a.typeAnnotation.name))){if(Array.isArray(a.id)){a.typeAnnotation&&o("Typed tuple unsupported"),Ve(a);continue}let r=z(a.id);(!r||v.has(r)||ce.has(r)||ge.has(r)||ve.has(r)||ye.has(r)||xe.has(r)||we.has(r)||Oe.has(r)||Ee.has(r)||G.has(r))&&o("Unsupported or duplicate declaration");let h=me(a.init);if(a.typeAnnotation&&h.some(p=>!He(a.typeAnnotation.name,p))&&o("Declaration type mismatch"),v.set(r,h),h.every(p=>typeof p=="number")){let p=Me(a.init?.callee);["input.int","input.float"].includes(p)?De.set(r,{type:"Literal",kind:"number",value:h[0]}):p==="input.source"?De.set(r,a.init.arguments[0]):De.set(r,a.init)}continue}let S=a.expression;if(R&&a.type==="ExpressionStatement"&&S?.type==="CallExpression"&&z(S.callee)==="alertcondition"){(S.arguments.length!==3||!Number.isSafeInteger(l)||t.some(u=>u.openTime+l>m))&&o("Historical alerts require three arguments and elapsed bars");let[r,h,p]=S.arguments,g=be(h),n=be(p);(typeof g!="string"||g.length>120||typeof n!="string"||n.length>2048)&&o("Invalid historical alert text");let s=me(r);he.push({id:"alert-"+i,title:g,message:n});for(let u=0;u<D;u++)Ce(s[u])&&(se.length>=1e4&&o("Too many historical alerts"),se.push({type:"alertcondition",id:"alert-"+i,title:g,message:n,barIndex:u,barOpen:t[u].openTime,barEndExclusive:t[u].openTime+l}));continue}let T=z(S?.callee);(a.type!=="ExpressionStatement"||S?.type!=="CallExpression"||!["plot","hline"].includes(T)||S.arguments.length<1||S.arguments.length>5)&&o("Only numeric plots and bounded horizontal lines are supported");let f="Plot "+(k.length+1),M=null,L={},$=new Set;for(let[r,h]of S.arguments.slice(1).entries()){let p=h.type==="AssignmentExpression"&&h.operator==="=",g=p?z(h.left):r===0?"title":null,n=p?h.right:h;if((!g||$.has(g))&&o("Invalid plot option"),$.add(g),g==="title")f=be(n),(typeof f!="string"||f.length>120)&&o("Unsupported plot title");else if(g==="color"){let s=Ze(n);n.type!=="ConditionalExpression"&&s[0]!==null?L.color=s[0]:M=s}else if(g==="linewidth"){let s=be(n);(!Number.isSafeInteger(s)||s<1||s>4)&&o("Unsupported plot width"),L.size=s}else if(g==="style"&&T==="plot"){let s=Fe(n);s==="plot.style_line"?L.style="solid":["plot.style_histogram","plot.style_columns","plot.style_circles"].includes(s)?L.figure=s==="plot.style_circles"?"circle":"bar":o("Unsupported plot style")}else g==="linestyle"&&T==="hline"&&["hline.style_solid","hline.style_dashed","hline.style_dotted"].includes(Fe(n))?(L.style=Fe(n)==="hline.style_solid"?"solid":"dashed",L.style==="dashed"&&(L.dashedValue=Fe(n)==="hline.style_dotted"?[1,3]:[4,4])):o("Unsupported plot option")}k.length>=12&&o("Too many plots");let V=me(S.arguments[0]);V.some(r=>typeof r!="number")&&o("Numeric plots only"),T==="hline"&&(!le(V[0])||V.some(r=>r!==V[0]))&&o("Horizontal line must be constant"),C!==null&&Ee.set(C,k.length),k.push({title:f,...C!==null?{plotKind:T}:{},...Object.keys(L).length?{visual:L}:{},points:V.map((r,h)=>({timestamp:t[h].openTime,value:le(r)?r:null,...M?{color:M[h]}:{}}))})}return!k.length&&!We.length&&!R&&o("No supported plots"),{version:Number(fe[1]),plots:k,...Y!==null?{precision:Y}:{},...We.length?{drawings:We}:{},...Ae.length?{fills:Ae}:{},compatibility:"mit_numeric_indicator_subset",externalParity:"unverified",...R?{alertReplay:{mode:"historical_all",delivery:"none",externalParity:"unverified",conditions:he,events:se}}:{}}}var X=e=>{throw Error(e)},gt=(e,t,l=!1)=>{let m=Number(e);return(!Number.isFinite(m)||m>t||(l?m<0:m<=0))&&X("Invalid strategy configuration"),m};var sr=e=>e?.type==="Literal"?e.value:X("Literal required");function Zt(e,t,{interval:l,now:m=Date.now(),tickSize:R,advanced:b=!1,libraries:x=[],contexts:W=[],symbol:U,workspaceHistory:Se=!1}={}){(typeof e!="string"||e.length>16384||!Number.isSafeInteger(l)||l<=0||t.some((k,J)=>k.openTime+l>m||k.low<=0||J&&k.openTime!==t[J-1].openTime+l))&&X("Strategies require continuous positive elapsed candles");let{code:ee,imports:_e}=bt(xt(e).trimStart());!b&&_e.length&&X("Library imports require advanced strategy mode");let K=ee.split(`
`),fe=/^\/\/@version=(5|6)[ \t]*$/.exec(K.shift());for((!fe||K.some(k=>/^\s*\/\/\s*@version\b/.test(k)))&&X("Pine v5/v6 required");K.length&&/^\s*(?:\/\/.*)?$/.test(K[0]);)K.shift();let ie=K.shift(),P=/^strategy\(\s*"[^"\\\n]*"\s*((?:,\s*[^(),]+)*)\s*\)$/.exec(ie??"");P||X("Unsupported strategy declaration");let A={initialCapital:1e6,qty:1,commission:0,slippage:0,pyramiding:1},Y=new Set;for(let k of P[1].split(",").slice(1)){let J=/^\s*(initial_capital|default_qty_type|default_qty_value|commission_type|commission_value|slippage|pyramiding|overlay)\s*=\s*(.*?)\s*$/.exec(k);(!J||Y.has(J[1]))&&X("Unsupported or duplicate strategy configuration"),Y.add(J[1]);let[G,H,pe]=J;if(H==="overlay"){["true","false"].includes(pe)||X("Invalid overlay option");continue}if(H==="default_qty_type"||H==="commission_type"){pe!==(H==="default_qty_type"?"strategy.fixed":"strategy.commission.percent")&&X("Only fixed sizing and percent commission supported");continue}/^\d+(?:\.\d+)?$/.test(pe)||X("Numeric literal required"),H==="initial_capital"&&(A.initialCapital=gt(pe,1e9)),H==="default_qty_value"&&(A.qty=gt(pe,1e6)),H==="commission_value"&&(A.commission=gt(pe,5,!0)),H==="pyramiding"&&((!b||!Number.isSafeInteger(Number(pe))||Number(pe)>10)&&X("Pyramiding requires advanced mode and integer 0\u201310"),A.pyramiding=Math.max(1,Number(pe))),H==="slippage"&&(A.slippage=gt(pe,1e3,!0),(!Number.isInteger(A.slippage)||A.slippage&&!Number.isFinite(R))&&X("Slippage requires explicit tickSize"))}let F="//@version="+fe[1]+`
indicator("Strategy conditions")`,j=[],ne=[],D=[],Z=[],v=!1;for(let k=0;k<K.length;k++){let We=function(Ae){let Ee={};for(let Oe of Ae.split(",").slice(1)){let dt=/^\s*(qty|qty_percent|limit|stop)\s*=\s*(\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*)\s*$/.exec(Oe);(!dt||Object.hasOwn(Ee,dt[1]))&&X("Invalid or duplicate order option");let nt=dt[1],rt=dt[2];/^[A-Za-z_]/.test(rt)?(b||X("Dynamic order arguments require advanced mode"),Ee[nt]={series:rt}):Ee[nt]=gt(rt,nt==="qty_percent"?100:nt==="qty"?1e6:1e12)}return Ee},J=K[k];if(/^[ \t]*(?:\/\/.*)?$/.test(J))continue;if(b&&/^plot\(/.test(J)){Z.push(J);continue}Z.length&&X("Strategy plots must follow order blocks");let G=/^if (.+)$/.exec(J);if(!G){(v||!/^[A-Za-z_][A-Za-z0-9_]*\s*=[^=]/.test(J)||/\b(?:strategy|alert|var)\b/.test(J)||!b&&/\brequest\b/.test(J))&&X("Only immutable signal definitions before order blocks supported"),j.push(J);continue}v=!0,D.length>=(b?12:2)&&X("Strategy order statement limit");let H=K[++k]??"",pe=/^(?: {4}|\t)strategy\.entry\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*strategy\.(long|short)((?:\s*,\s*(?:qty|limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(H),Ve=/^(?: {4}|\t)strategy\.close\(\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:qty|qty_percent)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(H),tt=/^(?: {4}|\t)strategy\.cancel\(\s*"([A-Za-z0-9_-]{1,64})"\s*\)$/.exec(H),at=/^(?: {4}|\t)strategy\.cancel_all\(\s*\)$/.exec(H),ot=/^(?: {4}|\t)strategy\.close_all\(\s*\)$/.exec(H),Ze=/^(?: {4}|\t)strategy\.exit\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*from_entry\s*=\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(H);if(pe){let Ae=We(pe[3]);!b&&(Ae.limit||Ae.stop)&&X("Unsupported entry order type"),D.push({type:"entry",id:pe[1],direction:pe[2]==="long"?1:-1,qty:Ae.qty??A.qty,limit:Ae.limit,stop:Ae.stop})}else if(Ve){let Ae=We(Ve[2]);(Ae.qty&&Ae.qty_percent||!b&&Object.keys(Ae).length)&&X("Unsupported close quantity"),D.push({type:"close",id:Ve[1],qty:Ae.qty,qty_percent:Ae.qty_percent})}else if(b&&(tt||at))D.push(tt?{type:"cancel",id:tt[1]}:{type:"cancel_all"});else if(ot&&b)D.push({type:"close_all"});else if(Ze&&b){let Ae=We(Ze[3]);!Ae.limit&&!Ae.stop&&X("Bracket requires stop or limit"),D.push({type:"exit",id:Ze[1],from:Ze[2],limit:Ae.limit,stop:Ae.stop})}else X("Unsupported order statement");ne.push("plot(("+G[1]+')?1:0,"Signal '+D.length+'")')}let B=b&&(D.length===1||A.pyramiding>1||D.filter(k=>k.type==="entry").length>1||D.some(k=>k.type==="close_all"||k.type==="entry"&&k.limit!==void 0&&k.stop!==void 0)),ae=B&&D.some(k=>k.type==="exit"||k.limit!==void 0||k.stop!==void 0),ue=new Set(D.filter(k=>k.type==="entry").map(k=>k.id));B?(!ue.size||D.some(k=>k.type==="close"&&!ue.has(k.id)||k.type==="exit"&&!ue.has(k.from)))&&X("Orders require matching entry IDs"):(D.length<2||D[0].type!=="entry"||D.slice(1).some(k=>k.type==="entry"||!["cancel","cancel_all"].includes(k.type)&&(k.from??k.id)!==D[0].id)||D.filter(k=>k.type==="exit").length>1||!b&&D.length!==2)&&X("Expected one entry followed by matching exits");let re=st(ee),se=re.body;(se.length!==1+j.length+D.length+Z.length||se[0]?.expression?.callee?.name!=="strategy")&&X("Strategy parse mismatch");for(let k=0;k<D.length;k++){let J=se[1+j.length+k],G=J?.consequent?.body?.[0]?.expression;(J?.type!=="IfStatement"||J.alternate||J.consequent.body.length!==1||G?.callee?.object?.name!=="strategy"||G.callee.property?.name!==D[k].type||(["close_all","cancel_all"].includes(D[k].type)?G.arguments.length!==0:sr(G.arguments[0])!==D[k].id))&&X("Strategy block parse mismatch")}let he=[...new Set(D.flatMap(k=>["qty","qty_percent","limit","stop"].map(J=>k[J]?.series).filter(Boolean)))];he.length+ne.length+Z.length>12&&X("Strategy signal and dynamic series limit");let ce=_e.map(k=>"import "+k.id+" as "+k.alias),ge=ct([F,...ce,...j,...ne,...he.map(k=>"plot("+k+")"),...Z].join(`
`),t,{interval:l,now:m,libraries:x,contexts:W,symbol:U,workspaceHistory:Se}),ve=st([F,...j,...ne].join(`
`));ht([F,...j,...ne].join(`
`),ve);let ye=k=>JSON.stringify(k,(J,G)=>["loc","start","end","raw"].includes(J)?void 0:G);for(let k=0;k<j.length;k++)ye(se[k+1])!==ye(ve.body[k+1])&&X("Strategy variable parse mismatch");for(let k=0;k<D.length;k++)ye(se[1+j.length+k].test)!==ye(ve.body[1+j.length+k].expression.arguments[0].test)&&X("Strategy condition parse mismatch");let xe=ge.plots.slice(D.length+he.length);xe.length!==Z.length&&X("Strategy plot parse mismatch");let it=st([F,...Z].join(`
`));ht([F,...Z].join(`
`),it);for(let k=0;k<Z.length;k++)ye(se[1+j.length+D.length+k])!==ye(it.body[1+k])&&X("Strategy plot parse mismatch");let we=ge.plots.map(k=>k.points.map(J=>J.value));function Ge(k,J){let G={...k};for(let H of["qty","qty_percent","limit","stop"])if(k[H]?.series){let pe=we[D.length+he.indexOf(k[H].series)][J];pe===null&&X("Order argument unavailable on signal bar"),G[H]=gt(pe,H==="qty_percent"?100:H==="qty"?1e6:1e12)}return G}let De=D[0],ze=A.slippage*(R??0),ut=A.commission/100;if(A.slippage&&t.some(k=>["open","high","low","close"].some(J=>Math.abs(k[J]/R-Math.round(k[J]/R))>1e-6))&&X("Tick grid mismatch"),ae)return{...ar({orders:D,signalValues:we,resolveOrder:Ge,candles:t,cfg:A,slip:ze,fee:ut,version:Number(fe[1])}),plots:xe};if(B)return{...ir({orders:D,signalValues:we,resolveOrder:Ge,candles:t,cfg:A,slip:ze,fee:ut,version:Number(fe[1])}),plots:xe};let Nt=[],Re=null,$e=null,Ue=null,Ye=0;function pt(k,J,G){if(G.limit!==void 0&&G.stop!==void 0){(J===1&&G.limit>=G.stop||J===-1&&G.limit<=G.stop)&&X("Invalid bracket geometry");let H=pt(k,J,{limit:G.limit}),pe=pt(k,J,{stop:G.stop});return H?.atOpen?H:pe?.atOpen?pe:(H&&pe&&X("Ambiguous same-bar stop and limit"),H??pe)}if(G.limit!==void 0){let H=G.limit;return(J===1?k.open<=H:k.open>=H)?{price:k.open,atOpen:!0}:J===1?k.low<=H?{price:H}:null:k.high>=H?{price:H}:null}if(G.stop!==void 0){let H=G.stop;return(J===1?k.open>=H:k.open<=H)?{price:k.open+J*ze,atOpen:!0}:J===1?k.high>=H?{price:H+ze}:null:k.low<=H?{price:H-ze}:null}return{price:k.open+J*ze,atOpen:!0}}function me(k,J,G){let H=Math.abs(Re.size),pe=G.qty!==void 0?Math.min(G.qty,H):G.qty_percent!==void 0?H*G.qty_percent/100:H;(J<=0||pe<=0)&&X("Invalid simulated exit");let Ve=(Re.entry_price+J)*pe*ut,tt=(J-Re.entry_price)*pe*De.direction-Ve;Nt.push({...Re,size:pe*De.direction,exit_id:G.id,exit_time:k.openTime,exit_price:J,commission:Ve,profit:tt}),Ye+=tt;let at=H-pe;at<1e-10?(Re=null,Ue=null):Re={...Re,size:at*De.direction}}for(let k=0;k<t.length;k++){let J=t[k];if($e?.type==="entry"){let pe=pt(J,De.direction,$e);if(pe){let Ve=pe.price;(Ve<=0||$e.qty*Ve*(1+ut)>A.initialCapital+Ye)&&X("Insufficient simulated capital"),Re={entry_id:De.id,entry_time:J.openTime,entry_price:Ve,size:De.direction*$e.qty},$e=null}}else $e?.type==="close"&&(me(J,J.open-De.direction*ze,$e),$e=null);if(Re&&Ue){let pe=pt(J,-De.direction,Ue);pe&&me(J,pe.price,Ue)}let G=D.filter((pe,Ve)=>we[Ve][k]===1);if(G.length>1&&X("Ambiguous simultaneous signals"),!G.length)continue;let H=Ge(G[0],k);H.type==="cancel_all"||H.type==="cancel"?($e&&(H.type==="cancel_all"||$e.id===H.id)&&($e=null),Ue&&(H.type==="cancel_all"||Ue.id===H.id)&&(Ue=null)):H.type==="entry"&&!Re?$e=H:H.type==="close"&&Re?(Ue&&X("Market close with active bracket is unsupported"),$e=H):H.type==="exit"&&Re&&(Ue=H)}return{version:Number(fe[1]),plots:xe,compatibility:b?"mit_advanced_order_subset":"mit_fixed_market_strategy_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT numeric strategy subset",trades:Nt,openTrades:Re?[Re]:[],pending:[...$e?[$e]:[],...Ue?[Ue]:[]],netProfit:Ye,positionSize:Re?.size??0,configuration:A,limitations:b?["Next-bar activation; literal or signal-bar numeric order arguments, one position, partial market closes and full bracket exit","Ambiguous intrabar fills rejected; no pyramiding, reversal, liquidation or external parity","No real orders"]:["Next observed open fills, fixed size, one position, full close","No liquidation, intrabar path, reversal, limit or stop orders","No external parity or real orders"]}}}function ir({orders:e,signalValues:t,resolveOrder:l,candles:m,cfg:R,slip:b,fee:x,version:W}){let U=[],Se=[],ee=null,_e=0,K=()=>Math.sign(U[0]?.size??0),fe=()=>U.reduce((P,A)=>P+Math.abs(A.size),0);function ie(P,A,Y,F){(F<=0||!Number.isFinite(F))&&X("Invalid simulated exit price");for(let j=0;j<U.length&&A>1e-10;){let ne=U[j],D=Math.abs(ne.size),Z=Math.min(A,D),v=Math.sign(ne.size),B=(ne.entry_price+F)*Z*x,ae=(F-ne.entry_price)*Z*v-B;Se.push({...ne,size:Z*v,exit_id:Y,exit_time:P.openTime,exit_price:F,commission:B,profit:ae}),_e+=ae,A-=Z,D-Z<1e-10?U.splice(j,1):(ne.size=v*(D-Z),j++)}}for(let P=0;P<m.length;P++){let A=m[P];if(ee){let F=ee;if(ee=null,F.type==="entry"){let j=A.open+F.direction*b;if(j<=0&&X("Invalid simulated entry price"),K()&&K()!==F.direction&&ie(A,fe(),F.id,j),U.length<R.pyramiding){let ne=(fe()+F.qty)*j,D=U.reduce((Z,v)=>Z+(j-v.entry_price)*v.size-Math.abs(v.size)*v.entry_price*x,0);ne+F.qty*j*x>R.initialCapital+_e+D&&X("Insufficient simulated capital"),U.push({entry_id:F.id,entry_time:A.openTime,entry_price:j,size:F.direction*F.qty})}}else if(U.length){let j=F.type==="close_all"?fe():U.filter(D=>D.entry_id===F.id).reduce((D,Z)=>D+Math.abs(Z.size),0),ne=Math.min(j,F.qty??j*(F.qty_percent??100)/100);ne>0&&ie(A,ne,F.id??"close_all",A.open-K()*b)}}let Y=e.map((F,j)=>t[j][P]===1?F:null).filter(Boolean);if(Y.length>1&&X("Ambiguous simultaneous signals"),Y.length){let F=l(Y[0],P);(F.type==="entry"&&(K()!==F.direction||U.length<R.pyramiding)||F.type==="close_all"&&U.length||F.type==="close"&&U.some(j=>j.entry_id===F.id))&&(ee=F)}}return{version:W,plots:[],compatibility:"mit_advanced_market_multi_entry_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT multi-entry market subset",trades:Se,openTrades:U,pending:ee?[ee]:[],netProfit:_e,positionSize:U.reduce((P,A)=>P+A.size,0),configuration:R,limitations:["Next-open market fills; bounded pyramiding, FIFO closes, direction reversal","No simultaneous signals, conditional multi-entry orders, liquidation or external parity","No real orders"]}}}function ar({orders:e,signalValues:t,resolveOrder:l,candles:m,cfg:R,slip:b,fee:x,version:W}){let U=[],Se=[],ee=new Map,_e=new Map,K=0,fe=null,ie=()=>Math.sign(U[0]?.size??0),P=()=>U.reduce((v,B)=>v+Math.abs(B.size),0),A=v=>U.filter(B=>B.entry_id===v).reduce((B,ae)=>B+Math.abs(ae.size),0);function Y(v,B,ae){if(ae.limit!==void 0){let ue=ae.limit;return(B>0?v.open<=ue:v.open>=ue)?{price:v.open,atOpen:!0}:(B>0?v.low<=ue:v.high>=ue)?{price:ue,atOpen:!1}:null}if(ae.stop!==void 0){let ue=ae.stop;return(B>0?v.open>=ue:v.open<=ue)?{price:v.open+B*b,atOpen:!0}:(B>0?v.high>=ue:v.low<=ue)?{price:ue+B*b,atOpen:!1}:null}return{price:v.open+B*b,atOpen:!0}}function F(v,B){if(B.limit===void 0||B.stop===void 0)return Y(v,B.direction,B);if(B.activated)return Y(v,B.direction,{limit:B.limit});let ae=Y(v,B.direction,{stop:B.stop});return ae?(B.activated=!0,ae.atOpen?Y(v,B.direction,{limit:B.limit}):(B.direction>0?B.limit>=B.stop:B.limit<=B.stop)?{price:B.stop,atOpen:!1}:((B.direction>0?v.low<=B.limit:v.high>=B.limit)&&X("Ambiguous intrabar stop-limit activation and fill"),null)):null}function j(v,B){let ae=-ie();if(B.limit===void 0||B.stop===void 0)return Y(v,ae,B);(ae>0&&B.limit>=B.stop||ae<0&&B.limit<=B.stop)&&X("Invalid bracket geometry");let ue=Y(v,ae,{limit:B.limit}),re=Y(v,ae,{stop:B.stop});return ue?.atOpen?ue:re?.atOpen?re:(ue&&re&&X("Ambiguous same-bar stop and limit"),ue??re)}function ne(){for(let[v,B]of _e)A(B.from)||_e.delete(v)}function D(v,B,ae,ue,re=null){if((!Number.isFinite(ue)||ue<=0)&&X("Invalid simulated exit price"),re!==null){let se=B;for(let he of U){if(se<=1e-10)break;he.entry_id!==re&&X("Bracket conflicts with FIFO allocation"),se-=Math.abs(he.size)}}for(let se=0;se<U.length&&B>1e-10;){let he=U[se],ce=Math.min(B,Math.abs(he.size)),ge=Math.sign(he.size),ve=(he.entry_price+ue)*ce*x,ye=(ue-he.entry_price)*ce*ge-ve;Se.push({...he,size:ce*ge,exit_id:ae,exit_time:v.openTime,exit_price:ue,commission:ve,profit:ye}),K+=ye,B-=ce,Math.abs(he.size)-ce<1e-10?U.splice(se,1):(he.size-=ce*ge,se++)}ne()}function Z(v,B,ae){(!Number.isFinite(ae)||ae<=0)&&X("Invalid simulated entry price"),ie()&&ie()!==B.direction&&D(v,P(),B.id,ae),U.length>=R.pyramiding&&X("Concurrent pending orders exceed pyramiding limit");let ue=(P()+B.qty)*ae,re=U.reduce((se,he)=>se+(ae-he.entry_price)*he.size-Math.abs(he.size)*he.entry_price*x,0);ue+B.qty*ae*x>R.initialCapital+K+re&&X("Insufficient simulated capital"),U.push({entry_id:B.id,entry_time:v.openTime,entry_price:ae,size:B.qty*B.direction})}for(let v=0;v<m.length;v++){let B=m[v],ae=[];if(fe){let se=fe;fe=null;let he=se.type==="close_all"?P():A(se.id),ce=Math.min(he,se.qty??he*(se.qty_percent??100)/100);ce>0&&ae.push({o:se,price:B.open-ie()*b,atOpen:!0,qty:ce})}for(let se of ee.values()){let he=F(B,se);he&&ae.push({o:se,...he})}for(let se of _e.values())if(A(se.from)){let he=j(B,se);he&&ae.push({o:se,...he,qty:A(se.from)})}if(ae.length>1&&X("Ambiguous concurrent conditional fills"),ae.length){let{o:se,price:he,qty:ce}=ae[0];se.type==="entry"?(Z(B,se,he),ee.delete(se.id)):(D(B,ce,se.id??"close_all",he,se.type==="exit"?se.from:null),se.type==="exit"&&_e.delete(se.id))}let ue=e.filter((se,he)=>t[he][v]===1);if(ue.length>1&&X("Ambiguous simultaneous signals"),!ue.length)continue;let re=l(ue[0],v);re.type==="cancel_all"?(ee.clear(),_e.clear(),fe=null):re.type==="cancel"?(ee.delete(re.id),_e.delete(re.id),fe?.id===re.id&&(fe=null)):re.type==="entry"?(ie()!==re.direction||U.length<R.pyramiding)&&ee.set(re.id,{...re,activated:!1}):re.type==="exit"&&A(re.from)?([..._e.values()].some(se=>se.id!==re.id&&se.from===re.from)&&X("Overlapping exit reservations unsupported"),_e.set(re.id,re)):(re.type==="close"&&A(re.id)||re.type==="close_all"&&U.length)&&(_e.size&&X("Market close with active bracket is unsupported"),fe=re)}return{version:W,plots:[],compatibility:"mit_advanced_conditional_multi_entry_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT conditional multi-entry subset",trades:Se,openTrades:U,pending:[...ee.values(),..._e.values(),...fe?[fe]:[]],netProfit:K,positionSize:U.reduce((v,B)=>v+B.size,0),configuration:R,limitations:["Next-bar activation; bounded pending IDs, conditional entry and bracket exits","Conflicting intrabar fills, FIFO conflicts and overlapping reservations rejected","No real orders or external parity"]}}}var Jt={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440};function wt(e,{allowSameSymbolContexts:t=!1,allowObservedUpdates:l=!1,allowWeekly:m=!1,workspaceHistory:R=!1}={}){let b=m?{...Jt,"1W":10080}:Jt,x=R?16777216:524288,W=R?2e4:2e3;if(typeof e!="string"||e.length>x||new TextEncoder().encode(e).length>x)throw Error(R?"OHLCV workspace data exceeds 16 MiB":"OHLCV file exceeds 512 KiB");let U=JSON.parse(e);if(U?.updates!==void 0&&!l)throw Error("Recorded updates require observed replay mode");let{datasetId:Se,source:ee,symbol:_e,timeframe:K,rows:fe,tickSize:ie,contexts:P,libraries:A=[]}=U??{};if(!St(A))throw Error("Invalid Pine library source pack");for(let D of[Se,ee,_e])if(typeof D!="string"||D.length>120||!D.trim()||/[\u0000-\u001f\u007f]/.test(D))throw Error("Invalid dataset identity");if(typeof K!="string"||!Object.hasOwn(b,K)||!Array.isArray(fe)||!fe.length||fe.length>W)throw Error("Invalid timeframe or row count");if(ie!==void 0&&(!Number.isFinite(ie)||ie<1e-8||ie>1e6))throw Error("Invalid tickSize");let Y=b[K]*6e4;if(K==="1W"&&fe.some(D=>(D.timestamp-3456e5)%Y!==0))throw Error("Weekly candles must open Monday UTC");let F,j=fe.map(D=>{let{timestamp:Z,open:v,high:B,low:ae,close:ue,volume:re}=D??{};if(!Number.isSafeInteger(Z)||Z<0||Z+Y>864e13||F!==void 0&&Z!==F+Y||![v,B,ae,ue,re].every(Number.isFinite)||B<Math.max(v,ue,ae)||ae>Math.min(v,ue)||re<0)throw Error("Invalid or discontinuous OHLCV");return F=Z,{openTime:Z,open:v,high:B,low:ae,close:ue,volume:re}}),ne=[];if(P!==void 0){if(!Array.isArray(P)||P.length>4)throw Error("Up to four explicit external contexts supported");let D=new Set;for(let Z of P){if(!Z||Object.hasOwn(Z,"contexts")||Object.hasOwn(Z,"libraries"))throw Error("Nested external contexts unsupported");let v=wt(JSON.stringify(Z),{allowWeekly:m,workspaceHistory:R}),B=JSON.stringify([v.identity.symbol,v.identity.timeframe]);if(D.has(B)||v.identity.symbol===_e&&(!t&&b[v.identity.timeframe]*6e4>=Y||b[v.identity.timeframe]*6e4===Y))throw Error("Duplicate or non-lower same-symbol external context");D.add(B),ne.push({symbol:v.identity.symbol,interval:b[v.identity.timeframe]*6e4,candles:v.candles,identity:v.identity})}}return{identity:{datasetId:Se,source:ee,symbol:_e,timeframe:K,...ie===void 0?{}:{tickSize:ie},...ne.length?{contexts:ne.map(D=>D.identity)}:{}},candles:j,contexts:ne,libraries:A}}var lr={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440},cr=async e=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e))),t=>t.toString(16).padStart(2,"0")).join("");async function ur({source:e,dataset:t,mode:l,workspaceHistory:m=!1},R=()=>{}){if(l!==void 0&&!["indicator","alert-replay","strategy","advanced-strategy"].includes(l))return{parse:"not run",execution:"unavailable",error:"Unsupported Pine execution mode."};let b;try{b=wt(t,{workspaceHistory:m===!0})}catch(x){return{parse:"not run",execution:"not run",error:String(x.message).slice(0,500)}}try{let x={interval:lr[b.identity.timeframe]*6e4,tickSize:b.identity.tickSize,alertReplay:l==="alert-replay",advanced:l==="advanced-strategy",contexts:b.contexts,symbol:b.identity.symbol,libraries:b.libraries,workspaceHistory:m===!0},W=["strategy","advanced-strategy"].includes(l)?Zt(e,b.candles,x):ct(e,b.candles,x);return R(),{...W,parse:"passed",execution:"passed",data:{...b.identity,sha256:await cr(t),rows:b.candles.length,firstOpen:b.candles[0].openTime,lastOpen:b.candles.at(-1).openTime}}}catch(x){return{parse:"failed",execution:"not run",error:String(x.message).slice(0,500)}}}if(typeof DedicatedWorkerGlobalScope<"u"&&globalThis instanceof DedicatedWorkerGlobalScope){for(let e of["fetch","XMLHttpRequest","WebSocket","WebSocketStream","EventSource","WebTransport","RTCPeerConnection","webkitRTCPeerConnection","importScripts","Worker","SharedWorker","BroadcastChannel","indexedDB","caches"])Object.defineProperty(globalThis,e,{value:void 0,writable:!1,configurable:!1});globalThis.addEventListener("message",async({data:e,ports:[t]})=>{if(t){t.postMessage({type:"loaded"});try{let l=await ur(e,()=>t.postMessage({type:"parsed"}));t.postMessage({type:"result",result:l})}finally{t.close()}}},{once:!0})}export{wt as parseMitDataset,ur as runMitIndicator};
