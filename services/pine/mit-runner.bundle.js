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
var Yt={"Std.greaterOrEqual":{stdName:"Std.greaterOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.lessOrEqual":{stdName:"Std.lessOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.equal":{stdName:"Std.equal",returnsBoolean:!0,supportsEpsilon:!0},"Std.greater":{stdName:"Std.greater",returnsBoolean:!0,supportsEpsilon:!0},"Std.less":{stdName:"Std.less",returnsBoolean:!0,supportsEpsilon:!0}},Zt={"Std.ge":{stdName:"Std.ge",returnsBoolean:!1},"Std.le":{stdName:"Std.le",returnsBoolean:!1},"Std.eq":{stdName:"Std.eq",returnsBoolean:!1},"Std.neq":{stdName:"Std.neq",returnsBoolean:!1},"Std.gt":{stdName:"Std.gt",returnsBoolean:!1},"Std.lt":{stdName:"Std.lt",returnsBoolean:!1}};({...Yt,...Zt});var Jt={"math.abs":{jsName:"Math.abs",isMath:!0,argCount:1,description:"Absolute value"},"math.sign":{jsName:"Math.sign",isMath:!0,argCount:1,description:"Sign of number (-1, 0, 1)"},"math.floor":{jsName:"Math.floor",isMath:!0,argCount:1,description:"Round down to nearest integer"},"math.ceil":{jsName:"Math.ceil",isMath:!0,argCount:1,description:"Round up to nearest integer"},"math.round":{jsName:"Math.round",isMath:!0,argCount:1,description:"Round to nearest integer"},"math.round_to_mintick":{jsName:"_roundToMintick",isMath:!1,argCount:1,description:"Round to minimum tick size"}},Xt={"math.pow":{jsName:"Math.pow",isMath:!0,argCount:2,description:"Base raised to power"},"math.sqrt":{jsName:"Math.sqrt",isMath:!0,argCount:1,description:"Square root"},"math.exp":{jsName:"Math.exp",isMath:!0,argCount:1,description:"e raised to power"},"math.log":{jsName:"Math.log",isMath:!0,argCount:1,description:"Natural logarithm"},"math.log10":{jsName:"Math.log10",isMath:!0,argCount:1,description:"Base 10 logarithm"}},Qt={"math.sin":{jsName:"Math.sin",isMath:!0,argCount:1,description:"Sine (radians)"},"math.cos":{jsName:"Math.cos",isMath:!0,argCount:1,description:"Cosine (radians)"},"math.tan":{jsName:"Math.tan",isMath:!0,argCount:1,description:"Tangent (radians)"},"math.asin":{jsName:"Math.asin",isMath:!0,argCount:1,description:"Arcsine (returns radians)"},"math.acos":{jsName:"Math.acos",isMath:!0,argCount:1,description:"Arccosine (returns radians)"},"math.atan":{jsName:"Math.atan",isMath:!0,argCount:1,description:"Arctangent (returns radians)"},"math.todegrees":{jsName:"_toDegrees",isMath:!1,argCount:1,description:"Convert radians to degrees"},"math.toradians":{jsName:"_toRadians",isMath:!1,argCount:1,description:"Convert degrees to radians"}},en={"math.max":{jsName:"Math.max",isMath:!0,minArgs:2,description:"Maximum of values"},"math.min":{jsName:"Math.min",isMath:!0,minArgs:2,description:"Minimum of values"},"math.avg":{jsName:"_avg",isMath:!1,minArgs:2,description:"Average of values"},"math.sum":{jsName:"_pineSum",isMath:!1,minArgs:1,description:"Sum of values"}},tn={"math.random":{jsName:"Math.random",isMath:!0,argCount:0,description:"Random number between 0 and 1"}},Bt={...Jt,...Xt,...Qt,...en,...tn};var nn={"ta.sma":{stdName:"Std.sma",needsSeries:!0,contextArg:!0,argCount:2,description:"Simple Moving Average"},"ta.ema":{stdName:"Std.ema",needsSeries:!0,contextArg:!0,argCount:2,description:"Exponential Moving Average"},"ta.wma":{stdName:"Std.wma",needsSeries:!0,contextArg:!0,argCount:2,description:"Weighted Moving Average"},"ta.rma":{stdName:"Std.rma",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Moving Average (used in RSI)"},"ta.vwma":{stdName:"Std.vwma",needsSeries:!0,contextArg:!0,argCount:2,description:"Volume-Weighted Moving Average"},"ta.swma":{stdName:"Std.swma",needsSeries:!0,contextArg:!0,argCount:1,description:"Symmetrically Weighted Moving Average (length 4)"},"ta.alma":{stdName:"Std.alma",needsSeries:!0,contextArg:!0,argCount:4,description:"Arnaud Legoux Moving Average (series, length, offset, sigma)"},"ta.hma":{stdName:"StdPlus.hma",needsSeries:!0,contextArg:!0,argCount:2,description:"Hull Moving Average"},"ta.linreg":{stdName:"Std.linreg",needsSeries:!0,contextArg:!0,argCount:3,description:"Linear Regression (series, length, offset)"},"ta.smma":{stdName:"Std.smma",needsSeries:!0,contextArg:!0,argCount:2,description:"Smoothed Moving Average (SMMA)"},"ta.sum":{stdName:"Std.sum",needsSeries:!0,contextArg:!0,argCount:2,description:"Sliding sum of last y values of x"}},rn={"ta.rsi":{stdName:"Std.rsi",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Strength Index"},"ta.stoch":{stdName:"Std.stoch",needsSeries:!1,contextArg:!0,argCount:4,description:"Stochastic (close, high, low, length)"},"ta.tsi":{stdName:"Std.tsi",needsSeries:!0,contextArg:!0,argCount:3,description:"True Strength Index (series, short, long)"},"ta.cci":{stdName:"Std.cci",needsSeries:!0,contextArg:!0,argCount:2,description:"Commodity Channel Index (source, length)"},"ta.mfi":{stdName:"Std.mfi",needsSeries:!1,contextArg:!0,argCount:2,description:"Money Flow Index (hlc3, length)"},"ta.roc":{stdName:"Std.roc",needsSeries:!0,contextArg:!0,argCount:2,description:"Rate of Change"},"ta.mom":{stdName:"StdPlus.mom",needsSeries:!0,contextArg:!0,argCount:2,description:"Momentum"},"ta.change":{stdName:"Std.change",needsSeries:!0,contextArg:!1,argCount:2,description:"Difference from n bars ago"},"ta.percentrank":{stdName:"Std.percentrank",needsSeries:!0,contextArg:!0,argCount:2,description:"Percent Rank"},"ta.wpr":{stdName:"StdPlus.wpr",needsSeries:!1,contextArg:!0,argCount:1,description:"Williams %R oscillator (-100 to 0 range)"},"ta.cmo":{stdName:"StdPlus.cmo",needsSeries:!0,contextArg:!0,argCount:2,description:"Chande Momentum Oscillator"},"ta.ao":{stdName:"StdPlus.ao",needsSeries:!1,contextArg:!0,argCount:0,description:"Awesome Oscillator (Bill Williams)"}},sn={"ta.atr":{stdName:"Std.atr",needsSeries:!1,contextArg:!0,argCount:1,description:"Average True Range"},"ta.tr":{stdName:"Std.tr",needsSeries:!1,contextArg:!0,argCount:0,description:"True Range"},"ta.stdev":{stdName:"Std.stdev",needsSeries:!0,contextArg:!0,argCount:2,description:"Standard Deviation"},"ta.variance":{stdName:"Std.variance",needsSeries:!0,contextArg:!0,argCount:2,description:"Variance"},"ta.dev":{stdName:"Std.dev",needsSeries:!0,contextArg:!0,argCount:2,description:"Deviation from SMA"}},an={"ta.highest":{stdName:"Std.highest",needsSeries:!0,contextArg:!0,argCount:2,description:"Highest value over length bars"},"ta.lowest":{stdName:"Std.lowest",needsSeries:!0,contextArg:!0,argCount:2,description:"Lowest value over length bars"},"ta.highestbars":{stdName:"Std.highestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to highest bar"},"ta.lowestbars":{stdName:"Std.lowestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to lowest bar"},"ta.median":{stdName:"Std.median",needsSeries:!0,contextArg:!0,argCount:2,description:"Median value over length bars"},"ta.mode":{stdName:"Std.mode",needsSeries:!0,contextArg:!0,argCount:2,description:"Mode value over length bars"}},on={"ta.adx":{stdName:"Std.adx",needsSeries:!1,contextArg:!0,argCount:2,description:"Average Directional Index (diLength, adxSmoothing)"},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, atrPeriod)"},"ta.sar":{stdName:"Std.sar",needsSeries:!1,contextArg:!0,argCount:3,description:"Parabolic SAR (start, inc, max)"},"ta.pivothigh":{stdName:"Std.pivothigh",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot High (series, leftbars, rightbars)"},"ta.pivotlow":{stdName:"Std.pivotlow",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot Low (series, leftbars, rightbars)"}},ln={"ta.cross":{stdName:"Std.cross",needsSeries:!1,contextArg:!0,argCount:2,description:"Two series crossed each other"},"ta.crossover":{stdName:"StdPlus.crossover",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed above second"},"ta.crossunder":{stdName:"StdPlus.crossunder",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed below second"},"ta.rising":{stdName:"Std.rising",needsSeries:!0,contextArg:!0,argCount:2,description:"Series rising for length bars"},"ta.falling":{stdName:"Std.falling",needsSeries:!0,contextArg:!0,argCount:2,description:"Series falling for length bars"}},cn={"ta.obv":{stdName:"Std.obv",needsSeries:!1,contextArg:!0,argCount:0,description:"On Balance Volume"},"ta.cum":{stdName:"Std.cum",needsSeries:!0,contextArg:!0,argCount:1,description:"Cumulative sum"},"ta.accdist":{stdName:"Std.accdist",needsSeries:!1,contextArg:!0,argCount:0,description:"Accumulation/Distribution Index"},"ta.vwap":{stdName:"StdPlus.vwap",needsSeries:!1,contextArg:!0,argCount:0,description:"Volume-Weighted Average Price"}},un={"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)"},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)"},"ta.bbw":{stdName:"StdPlus.bbw",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands Width"},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)"},"ta.kcw":{stdName:"StdPlus.kcw",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels Width"},"ta.donchian":{stdName:"Std.donchian",needsSeries:!1,contextArg:!0,argCount:1,description:"Donchian Channels"}},pn={"ta.correlation":{stdName:"Std.correlation",needsSeries:!1,contextArg:!0,argCount:3,description:"Correlation coefficient (series1, series2, length)"},"ta.cov":{stdName:"Std.cov",needsSeries:!1,contextArg:!0,argCount:3,description:"Covariance (series1, series2, length)"}},dn={"ta.barssince":{stdName:"Std.barssince",needsSeries:!1,contextArg:!0,argCount:1,description:"Bars since condition was true"},"ta.valuewhen":{stdName:"Std.valuewhen",needsSeries:!1,contextArg:!0,argCount:3,description:"Value when condition was true (condition, source, occurrence)"}},Ft={"ta.macd":{stdName:"StdPlus.macd",needsSeries:!0,contextArg:!0,argCount:4,description:"MACD (series, fastLen, slowLen, signalLen)",outputCount:3,outputNames:["macdLine","signalLine","histogram"]},"ta.dmi":{stdName:"Std.dmi",needsSeries:!1,contextArg:!0,argCount:2,description:"Directional Movement Index (diLength, adxSmoothing)",outputCount:5,outputNames:["plusDI","minusDI","dx","adx","adxr"]},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, period)",outputCount:2,outputNames:["supertrend","direction"]}},Dt={...nn,...rn,...sn,...an,...on,...ln,...cn,...un,...pn,...dn},fn={year:{stdName:"Std.year",needsContext:!0,description:"Year of current bar in exchange timezone"},month:{stdName:"Std.month",needsContext:!0,description:"Month of current bar (1-12)"},weekofyear:{stdName:"Std.weekofyear",needsContext:!0,description:"Week number of year"},dayofmonth:{stdName:"Std.dayofmonth",needsContext:!0,description:"Day of month (1-31)"},dayofweek:{stdName:"Std.dayofweek",needsContext:!0,description:"Day of week (1=Sunday, 7=Saturday)"},hour:{stdName:"Std.hour",needsContext:!0,description:"Hour (0-23)"},minute:{stdName:"Std.minute",needsContext:!0,description:"Minute (0-59)"},second:{stdName:"Std.second",needsContext:!0,description:"Second (0-59)"}},hn={"timeframe.period":{stdName:"Std.period",needsContext:!0,description:'Current resolution string (e.g., "60", "D", "W")'},"timeframe.isdwm":{stdName:"Std.isdwm",needsContext:!0,description:"Is daily, weekly, or monthly timeframe"},"timeframe.isintraday":{stdName:"Std.isintraday",needsContext:!0,description:"Is intraday timeframe"},"timeframe.isdaily":{stdName:"Std.isdaily",needsContext:!0,description:"Is daily timeframe"},"timeframe.isweekly":{stdName:"Std.isweekly",needsContext:!0,description:"Is weekly timeframe"},"timeframe.ismonthly":{stdName:"Std.ismonthly",needsContext:!0,description:"Is monthly timeframe"},"timeframe.multiplier":{stdName:"Std.interval",needsContext:!0,description:"Timeframe multiplier"}},mn={time:{stdName:"Std.time",needsContext:!0,description:"UNIX time of current bar opening"},time_close:{stdName:"_getTimeClose",needsContext:!0,description:"UNIX time of current bar closing (calculated from bar open + timeframe)"},time_tradingday:{stdName:"_getTradingDayTime",needsContext:!0,description:"UNIX time of trading day start (midnight of the trading day)"}},gn={"session.ismarket":{stdName:"_isMarketSession",needsContext:!0,description:"Is regular market session"},"session.ispremarket":{stdName:"_isPremarket",needsContext:!0,description:"Is premarket session"},"session.ispostmarket":{stdName:"_isPostmarket",needsContext:!0,description:"Is postmarket session"}},Vt={...fn,...hn,...mn,...gn},yn={"array.new":{stdName:"_arrayNew",description:"Create new array (Pine v6 generic, type stripped by parser)"},"array.new_line":{stdName:"_arrayNewLine",description:"Create new line array"},"array.new_box":{stdName:"_arrayNewBox",description:"Create new box array"},"array.new_label":{stdName:"_arrayNewLabel",description:"Create new label array"},"array.new_table":{stdName:"_arrayNewTable",description:"Create new table array"},"array.new_color":{stdName:"_arrayNewAny",description:"Create new color array"},"array.new_map":{stdName:"_arrayNewAny",description:"Create new map array"},"array.new_matrix":{stdName:"_arrayNewAny",description:"Create new matrix array"},"array.new_float":{stdName:"_arrayNewFloat",description:"Create new float array"},"array.new_int":{stdName:"_arrayNewInt",description:"Create new int array"},"array.new_bool":{stdName:"_arrayNewBool",description:"Create new bool array"},"array.new_string":{stdName:"_arrayNewString",description:"Create new string array"},"array.push":{stdName:"_arrayPush",description:"Add element to end"},"array.unshift":{stdName:"_arrayUnshift",description:"Add element to start"},"array.pop":{stdName:"_arrayPop",description:"Remove and return last element"},"array.shift":{stdName:"_arrayShift",description:"Remove and return first element"},"array.remove":{stdName:"_arrayRemove",description:"Remove and return element at index"},"array.get":{stdName:"_arrayGet",description:"Get element at index"},"array.set":{stdName:"_arraySet",description:"Set element at index"},"array.size":{stdName:"_arraySize",description:"Get array size"},"array.avg":{stdName:"_arrayAvg",description:"Average of array elements"},"array.sum":{stdName:"_arraySum",description:"Sum of array elements"},"array.min":{stdName:"_arrayMin",description:"Minimum element"},"array.max":{stdName:"_arrayMax",description:"Maximum element"},"array.stdev":{stdName:"_arrayStdev",description:"Standard deviation of elements"},"array.variance":{stdName:"_arrayVariance",description:"Variance of elements"},"array.sort":{stdName:"_arraySort",description:"Sort array"},"array.reverse":{stdName:"_arrayReverse",description:"Reverse array"},"array.slice":{stdName:"_arraySlice",description:"Get array slice"},"array.concat":{stdName:"_arrayConcat",description:"Concatenate arrays"},"array.copy":{stdName:"_arrayCopy",description:"Copy array"},"array.clear":{stdName:"_arrayClear",description:"Clear array"},"array.includes":{stdName:"_arrayIncludes",description:"Check if array includes value"},"array.indexof":{stdName:"_arrayIndexOf",description:"Find index of value"},"array.lastindexof":{stdName:"_arrayLastIndexOf",description:"Find last index of value"},"array.join":{stdName:"_arrayJoin",description:"Join array to string"},"array.from":{stdName:"_arrayFrom",description:"Create array from argument list"}},bn=`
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
`,_n={"barstate.isfirst":{stdName:"(Std.n(context) === 0)",description:"Is first bar"},"barstate.islast":{stdName:"_isLastBar",description:"Is last bar"},"barstate.ishistory":{stdName:"_isHistoryBar",description:"Is historical bar (not realtime)"},"barstate.isrealtime":{stdName:"_isRealtimeBar",description:"Is realtime bar"},"barstate.isnew":{stdName:"_isNewBar",description:"Is new bar (first tick of bar)"},"barstate.isconfirmed":{stdName:"_isConfirmedBar",description:"Is bar confirmed (closed)"},"barstate.islastconfirmedhistory":{stdName:"_isLastConfirmedHistoryBar",description:"Is the last confirmed historical bar"}},Nn=`
// Bar state helpers
const _isLastBar = false; // Would need chart data to determine
const _isHistoryBar = true; // Assume history during replay
const _isRealtimeBar = false;
const _isNewBar = true; // Simplified
const _isConfirmedBar = true; // Simplified
const _isLastConfirmedHistoryBar = false; // Simplified
`,vn={"color.rgb":{stdName:"_colorRgb",description:"Create color from RGB values"},"color.new":{stdName:"_colorNew",description:"Create color with transparency"},"color.r":{stdName:"_colorR",description:"Extract red component"},"color.g":{stdName:"_colorG",description:"Extract green component"},"color.b":{stdName:"_colorB",description:"Extract blue component"},"color.t":{stdName:"_colorT",description:"Extract transparency"}},xn=`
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
`,wn={"map.new":{stdName:"_mapNew",description:"Create new Map (Pine v6 generic, type stripped by parser)"},"map.put":{stdName:"_mapPut",description:"Set key/value (returns the map)"},"map.put_all":{stdName:"_mapPutAll",description:"Merge another map in"},"map.get":{stdName:"_mapGet",description:"Read value by key"},"map.contains":{stdName:"_mapContains",description:"Test for key presence"},"map.remove":{stdName:"_mapRemove",description:"Delete by key"},"map.size":{stdName:"_mapSize",description:"Number of entries"},"map.keys":{stdName:"_mapKeys",description:"All keys as an array"},"map.values":{stdName:"_mapValues",description:"All values as an array"},"map.clear":{stdName:"_mapClear",description:"Drop all entries"},"map.copy":{stdName:"_mapCopy",description:"Shallow copy"}};var Sn={"matrix.new":{stdName:"_matrixNew",description:"Create a new matrix"},"matrix.rows":{stdName:"_matrixRows",description:"Get row count"},"matrix.columns":{stdName:"_matrixColumns",description:"Get column count"},"matrix.get":{stdName:"_matrixGet",description:"Read a matrix cell"},"matrix.set":{stdName:"_matrixSet",description:"Write a matrix cell"},"matrix.add_row":{stdName:"_matrixAddRow",description:"Insert a row"},"matrix.remove_row":{stdName:"_matrixRemoveRow",description:"Remove a row"}};var An={"str.length":{stdName:"_strLength",description:"String length"},"str.contains":{stdName:"_strContains",description:"Check if string contains substring"},"str.startswith":{stdName:"_strStartsWith",description:"Check if string starts with prefix"},"str.endswith":{stdName:"_strEndsWith",description:"Check if string ends with suffix"},"str.substring":{stdName:"_strSubstring",description:"Extract substring"},"str.replace":{stdName:"_strReplace",description:"Replace first occurrence"},"str.replace_all":{stdName:"_strReplaceAll",description:"Replace all occurrences"},"str.lower":{stdName:"_strLower",description:"Convert to lowercase"},"str.upper":{stdName:"_strUpper",description:"Convert to uppercase"},"str.split":{stdName:"_strSplit",description:"Split string"},"str.format":{stdName:"_strFormat",description:"Format string with placeholders"}},En=`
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
`,kn={"syminfo.ticker":{stdName:"Std.ticker",description:'Symbol ticker (e.g., "AAPL")'},"syminfo.tickerid":{stdName:"Std.tickerid",description:'Full symbol ID (e.g., "NASDAQ:AAPL")'},"syminfo.prefix":{stdName:"Std.tickerid",description:'Exchange prefix (e.g., "NASDAQ")'},"syminfo.currency":{stdName:"Std.currencyCode",description:'Currency code (e.g., "USD")'},"syminfo.basecurrency":{stdName:"Std.currencyCode",description:"Base currency for forex pairs"},"syminfo.mintick":{stdName:"_mintick",description:"Minimum tick size"},"syminfo.pointvalue":{stdName:"_pointvalue",description:"Point value"},"syminfo.timezone":{stdName:"_timezone",description:"Symbol timezone"},"syminfo.type":{stdName:"_symboltype",description:"Symbol type (stock, forex, crypto, etc.)"}},In=`
// Symbol info helpers
const _mintick = context.symbol.minmov / context.symbol.pricescale;
const _pointvalue = context.symbol.pointvalue || 1;
const _timezone = context.symbol.timezone || 'Etc/UTC';
const _symboltype = context.symbol.type || 'stock';
`,Cn={na:{stdName:"Std.na",description:"Check if value is NaN (returns 1 for true, 0 for false)"},nz:{stdName:"Std.nz",description:"Replace NaN with 0 or specified replacement value"},fixnan:{stdName:"Std.fixnan",description:"Replace NaN with last non-NaN value"}},Mn={ge:{stdName:"Std.ge",description:"Greater than or equal (>=)"},le:{stdName:"Std.le",description:"Less than or equal (<=)"},gt:{stdName:"Std.gt",description:"Greater than (>)"},lt:{stdName:"Std.lt",description:"Less than (<)"},eq:{stdName:"Std.eq",description:"Equal (==)"},neq:{stdName:"Std.neq",description:"Not equal (!=)"},iff:{stdName:"Std.iff",description:"Ternary if-then-else: iff(condition, thenValue, elseValue)"}},Tn={eps:{stdName:"Std.eps",description:"Machine epsilon (smallest difference)"},isZero:{stdName:"Std.isZero",description:"Check if value is zero or very close to zero"},toBool:{stdName:"Std.toBool",description:"Convert to boolean (0 = false, non-zero = true)"}},$n={bool:{stdName:"Std.toBool",description:"Convert to boolean"},int:{stdName:"Math.floor",description:"Convert to integer (truncate)"},float:{stdName:"Number",description:"Convert to float"},"str.tostring":{stdName:"String",description:"Convert to string"}},Rn={"runtime.error":{stdName:"Std.error",description:"Display runtime error"}},On={plot:{stdName:"Std.plot",description:"Plot series on chart"},plotshape:{stdName:"Std.plotshape",description:"Plot shape on chart"},plotchar:{stdName:"Std.plotchar",description:"Plot char on chart"},plotarrow:{stdName:"Std.plotarrow",description:"Plot arrow on chart"},bgcolor:{stdName:"Std.bgcolor",description:"Fill background color"},fill:{stdName:"Std.fill",description:"Fill area between plots"}},or=`${In}
${Nn}
${xn}
${En}
${bn}`,Pn={...Cn,...Mn,...Tn,...$n,...kn,..._n,...vn,...An,...yn,...wn,...Sn,...Rn,...On};var Ct=["left","top","right","bottom","border_color","border_width","border_style","extend","xloc","bgcolor","text","text_size","text_color","text_halign","text_valign","text_wrap","force_overlay","text_font_family"],Mt=["x1","y1","x2","y2","xloc","extend","color","style","width","force_overlay"],Tt=["x","y","text","xloc","yloc","color","style","textcolor","size","textalign","tooltip","text_font_family","force_overlay","text_formatting"],$t=["line1","line2","color"],Rt=["position","columns","rows","bgcolor","frame_color","frame_width","border_color","border_width","force_overlay"],Ot=["table_id","column","row","text","width","height","text_color","text_halign","text_valign","text_size","bgcolor","tooltip","text_font_family","text_formatting"],Ln={box:{name:"box",functions:{new:{canonicalArgs:Ct,handleFields:{left:"left",top:"top",right:"right",bottom:"bottom",border_color:"border_color",border_width:"border_width",border_style:"border_style",extend:"extend",xloc:"xloc",bgcolor:"bgcolor",text:"text",text_size:"text_size",text_color:"text_color",text_halign:"text_halign",text_valign:"text_valign",text_wrap:"text_wrap",force_overlay:"force_overlay",text_font_family:"text_font_family"},visualEventArgs:Ct},delete:{canonicalArgs:["id"]},set_left:{canonicalArgs:["id","left"]},set_right:{canonicalArgs:["id","right"]},set_top:{canonicalArgs:["id","top"]},set_bottom:{canonicalArgs:["id","bottom"]},set_extend:{canonicalArgs:["id","extend"]},set_bgcolor:{canonicalArgs:["id","color"]},set_border_color:{canonicalArgs:["id","color"]},set_border_width:{canonicalArgs:["id","width"]},set_text_color:{canonicalArgs:["id","color"]},get_left:{canonicalArgs:["id"]},get_right:{canonicalArgs:["id"]},get_top:{canonicalArgs:["id"]},get_bottom:{canonicalArgs:["id"]}},constants:[]},line:{name:"line",functions:{new:{canonicalArgs:Mt,handleFields:{x1:"x1",y1:"y1",x2:"x2",y2:"y2",xloc:"xloc",extend:"extend",color:"color",style:"style",width:"width",force_overlay:"force_overlay"},visualEventArgs:Mt},delete:{canonicalArgs:["id"]},set_x2:{canonicalArgs:["id","x2"]},set_xy1:{canonicalArgs:["id","x","y"]},set_xy2:{canonicalArgs:["id","x","y"]},set_color:{canonicalArgs:["id","color"]},get_x2:{canonicalArgs:["id"]},get_y1:{canonicalArgs:["id"]},get_y2:{canonicalArgs:["id"]}},constants:[{name:"style_solid",value:"solid"},{name:"style_dashed",value:"dashed"},{name:"style_dotted",value:"dotted"},{name:"style_arrow_left",value:"arrow_left"},{name:"style_arrow_right",value:"arrow_right"},{name:"style_arrow_both",value:"arrow_both"}]},label:{name:"label",functions:{new:{canonicalArgs:Tt,handleFields:{x:"x",y:"y",text:"text",xloc:"xloc",yloc:"yloc",color:"color",style:"style",textcolor:"textcolor",size:"size",textalign:"textalign",tooltip:"tooltip",text_font_family:"text_font_family",force_overlay:"force_overlay",text_formatting:"text_formatting"},visualEventArgs:Tt},delete:{canonicalArgs:["id"]},set_text:{canonicalArgs:["id","text"]},get_text:{canonicalArgs:["id"]},set_tooltip:{canonicalArgs:["id","tooltip"]},set_textcolor:{canonicalArgs:["id","color"]},set_style:{canonicalArgs:["id","style"]},set_xy:{canonicalArgs:["id","x","y"]},set_x:{canonicalArgs:["id","x"]},set_y:{canonicalArgs:["id","y"]},get_y:{canonicalArgs:["id"]}},constants:[{name:"style_none",value:"none"},{name:"style_xcross",value:"xcross"},{name:"style_cross",value:"cross"},{name:"style_triangleup",value:"triangleup"},{name:"style_triangledown",value:"triangledown"},{name:"style_flag",value:"flag"},{name:"style_circle",value:"circle"},{name:"style_arrowup",value:"arrowup"},{name:"style_arrowdown",value:"arrowdown"},{name:"style_square",value:"square"},{name:"style_diamond",value:"diamond"},{name:"style_label_up",value:"label_up"},{name:"style_label_down",value:"label_down"},{name:"style_label_left",value:"label_left"},{name:"style_label_right",value:"label_right"},{name:"style_label_lower_left",value:"label_lower_left"},{name:"style_label_lower_right",value:"label_lower_right"},{name:"style_label_upper_left",value:"label_upper_left"},{name:"style_label_upper_right",value:"label_upper_right"},{name:"style_label_center",value:"label_center"}]},linefill:{name:"linefill",functions:{new:{canonicalArgs:$t,handleFields:{line1:"line1",line2:"line2",color:"color"},visualEventArgs:$t},delete:{canonicalArgs:["id"]},set_color:{canonicalArgs:["id","color"]},get_line1:{canonicalArgs:["id"]},get_line2:{canonicalArgs:["id"]}},constants:[]},table:{name:"table",functions:{new:{canonicalArgs:Rt,handleFields:{position:"position",columns:"columns",rows:"rows",bgcolor:"bgcolor",frame_color:"frame_color",frame_width:"frame_width",border_color:"border_color",border_width:"border_width",force_overlay:"force_overlay"},visualEventArgs:Rt},cell:{canonicalArgs:Ot,visualEventArgs:Ot},clear:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]},merge_cells:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]}},constants:[]}};function Bn(e){return Ln[e]}function Fn(e,t){return Bn(e)?.functions[t]}var Pt=new Map;function Dn(){let e=[Dt,Bt,Vt,Pn,Ft];for(let t of e)for(let[l,m]of Object.entries(t))Pt.has(l)||Pt.set(l,m)}Dn();var Vn={"box.new":{colors:["border_color","bgcolor"],linewidth:"border_width"},"label.new":{colors:["color","textcolor"]},"line.new":{colors:["color"],linewidth:"width"},"linefill.new":{colors:["color"]},"table.cell":{colors:["text_color","bgcolor"]}};function zn(){let e={};for(let[t,l]of Object.entries(Vn)){let[m,S]=t.split("."),x=m&&S?Fn(m,S)?.visualEventArgs:void 0;if(!x)continue;let w=l.colors.map(W=>x.indexOf(W)).filter(W=>W>=0),H=l.linewidth===void 0?null:x.indexOf(l.linewidth);e[t]={colorIndices:w,linewidthIndex:typeof H=="number"&&H>=0?H:null}}return e}var Un=zn(),lr=`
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

const __DRAWING_VISUAL_STYLE_SLOTS = ${JSON.stringify(Un)};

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
`;var c=(function(e){return e.IDENTIFIER="IDENTIFIER",e.NUMBER="NUMBER",e.STRING="STRING",e.BOOLEAN="BOOLEAN",e.COLOR="COLOR",e.NA="NA",e.KEYWORD="KEYWORD",e.OPERATOR="OPERATOR",e.LPAREN="LPAREN",e.RPAREN="RPAREN",e.LBRACKET="LBRACKET",e.RBRACKET="RBRACKET",e.LBRACE="LBRACE",e.RBRACE="RBRACE",e.COMMA="COMMA",e.DOT="DOT",e.COLON="COLON",e.NEWLINE="NEWLINE",e.INDENT="INDENT",e.DEDENT="DEDENT",e.EOF="EOF",e})({}),Wn=new Set(["if","else","for","while","do","switch","var","varip","const","let","return","break","continue","export","import","type","method","in"]),zt=["==","!=",">=","<=","=>",":=","+=","-=","*=","/=","%=","and","or","not","?",":","+","-","*","/","%",">","<","="],qn=zt.filter(e=>!/[a-z]/.test(e)).sort((e,t)=>t.length-e.length),jn=class{constructor(e){this.pos=0,this.line=1,this.column=1,this.indentStack=[0],this.tokens=[],this.bracketDepth=0,this.code=e.replace(/\r\n/g,`
`)}tokenize(){for(;this.pos<this.code.length;){let e=this.code[this.pos];if(e===`
`){this.handleNewline();continue}if(/\s/.test(e)){this.advance();continue}if(e==="/"){if(this.peek()==="/"&&!this.code.slice(this.pos).startsWith("//version")){this.skipLineComment();continue}if(this.peek()==="*"){this.skipBlockComment();continue}}if(/\d/.test(e)||e==="."&&/\d/.test(this.peek())){this.readNumber();continue}if(e==='"'||e==="'"){this.readString(e);continue}if(/[a-zA-Z_]/.test(e)){this.readIdentifier();continue}if(e==="#"&&/[0-9A-Fa-f]/.test(this.peek())){this.readColor();continue}if(!this.handlePunctuation(e)&&!this.handleOperator())throw new Error(`Unexpected character: '${e}' at ${this.line}:${this.column}`)}for(;this.indentStack.length>1;)this.indentStack.pop(),this.addToken(c.DEDENT,"",0);return this.addToken(c.EOF,"",0),this.tokens}advance(e=1){for(let t=0;t<e;t++)this.code[this.pos]===`
`?(this.line++,this.column=1):this.column++,this.pos++}peek(e=1){return this.code[this.pos+e]||""}addToken(e,t,l){this.tokens.push({type:e,value:t,line:this.line,column:this.column,start:this.pos,end:this.pos+l})}lastTokenIsContinuationCue(){if(this.tokens.length===0)return!1;let e=this.tokens[this.tokens.length-1];return e.type===c.COMMA||e.type===c.COLON?!0:!(e.type!==c.OPERATOR||e.value==="=>")}nextLineStartsWithContinuationCue(){let e=this.pos+1;for(;e<this.code.length&&(this.code[e]===" "||this.code[e]==="	");)e++;if(e>=this.code.length||this.code[e]===`
`||this.code[e]==="/"&&this.code[e+1]==="/")return!1;let t=this.code[e];if(t==="+"||t==="*"||t==="/"||t==="%")return!0;if(this.code.startsWith("and",e)){let l=this.code[e+3]||"";return!/[a-zA-Z0-9_]/.test(l)}if(this.code.startsWith("or",e)){let l=this.code[e+2]||"";return!/[a-zA-Z0-9_]/.test(l)}return!1}handleNewline(){if(this.bracketDepth>0||this.lastTokenIsContinuationCue()||this.nextLineStartsWithContinuationCue()){for(this.advance();this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)this.advance();return}this.addToken(c.NEWLINE,`
`,1),this.advance();let e=0;for(;this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)e+=this.code[this.pos]==="	"?4:1,this.advance();if(this.pos>=this.code.length||this.code[this.pos]===`
`||this.code[this.pos]==="/"&&this.peek()==="/")return;let t=this.indentStack[this.indentStack.length-1];if(e>t)this.indentStack.push(e),this.addToken(c.INDENT,"",0);else if(e<t){for(;this.indentStack.length>1&&e<this.indentStack[this.indentStack.length-1];)this.indentStack.pop(),this.addToken(c.DEDENT,"",0);if(e!==this.indentStack[this.indentStack.length-1])throw new Error(`Indentation error at ${this.line}:${this.column}. Expected ${this.indentStack[this.indentStack.length-1]}, got ${e}`)}}skipLineComment(){for(;this.pos<this.code.length&&this.code[this.pos]!==`
`;)this.pos++}skipBlockComment(){this.advance(),this.advance();let e=1;for(;this.pos<this.code.length&&e>0;)this.code[this.pos]==="/"&&this.peek()==="*"?(e++,this.advance(),this.advance()):this.code[this.pos]==="*"&&this.peek()==="/"?(e--,this.advance(),this.advance()):this.code[this.pos]===`
`?(this.line++,this.column=1,this.pos++):this.advance();if(e>0)throw new Error(`Unterminated block comment at ${this.line}:${this.column}`)}readNumber(){let e="",t=!1,l=this.pos;for(;this.pos<this.code.length&&(/\d/.test(this.code[this.pos])||this.code[this.pos]===".");){if(this.code[this.pos]==="."){if(t)break;t=!0}e+=this.code[this.pos],this.advance()}if(this.code[this.pos]==="e"||this.code[this.pos]==="E")for(e+=this.code[this.pos],this.advance(),(this.code[this.pos]==="+"||this.code[this.pos]==="-")&&(e+=this.code[this.pos],this.advance());this.pos<this.code.length&&/\d/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:c.NUMBER,value:e,line:this.line,column:this.column-e.length,start:l,end:this.pos})}readString(e){let t="",l=this.pos,m=this.line,S=this.column;for(this.advance();this.pos<this.code.length&&this.code[this.pos]!==e;){if(this.code[this.pos]===`
`)throw new Error(`Unterminated string literal at ${m}:${S}. String contains unescaped newline.`);if(this.code[this.pos]==="\\"){if(this.advance(),this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${m}:${S}. Unexpected end of input after escape character.`);let x=this.code[this.pos];switch(x){case"n":t+=`
`;break;case"t":t+="	";break;case"r":t+="\r";break;case"\\":t+="\\";break;case'"':t+='"';break;case"'":t+="'";break;case"0":t+="\0";break;case"b":t+="\b";break;case"f":t+="\f";break;case"v":t+="\v";break;case"u":if(this.pos+4<this.code.length){let w=this.code.slice(this.pos+1,this.pos+5);/^[0-9A-Fa-f]{4}$/.test(w)?(t+=String.fromCharCode(Number.parseInt(w,16)),this.advance(),this.advance(),this.advance(),this.advance()):t+="\\u"}else t+="\\u";break;case"x":if(this.pos+2<this.code.length){let w=this.code.slice(this.pos+1,this.pos+3);/^[0-9A-Fa-f]{2}$/.test(w)?(t+=String.fromCharCode(Number.parseInt(w,16)),this.advance(),this.advance()):t+="\\x"}else t+="\\x";break;default:t+=x}}else t+=this.code[this.pos];this.advance()}if(this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${m}:${S}. Missing closing quote.`);this.advance(),this.tokens.push({type:c.STRING,value:t,line:this.line,column:this.column-t.length-2,start:l,end:this.pos})}readIdentifier(){let e="",t=this.pos;for(;this.pos<this.code.length&&/[a-zA-Z0-9_]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();if(e==="true"||e==="false")this.tokens.push({type:c.BOOLEAN,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos});else if(e==="na"){let l=this.pos;for(;l<this.code.length&&(this.code[l]===" "||this.code[l]==="	");)l++;let m=this.code[l]==="(";this.tokens.push({type:m?c.IDENTIFIER:c.NA,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}else Wn.has(e)||zt.includes(e)?["and","or","not"].includes(e)?this.tokens.push({type:c.OPERATOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:c.KEYWORD,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:c.IDENTIFIER,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}readColor(){let e="#",t=this.pos;for(this.advance();this.pos<this.code.length&&/[0-9A-Fa-f]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:c.COLOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}handlePunctuation(e){if(e===":"&&this.peek()==="=")return!1;let t={"(":c.LPAREN,")":c.RPAREN,"[":c.LBRACKET,"]":c.RBRACKET,"{":c.LBRACE,"}":c.RBRACE,",":c.COMMA,":":c.COLON,".":c.DOT};return t[e]?(e==="("||e==="["||e==="{"?this.bracketDepth++:(e===")"||e==="]"||e==="}")&&this.bracketDepth>0&&this.bracketDepth--,this.addToken(t[e],e,1),this.advance(),!0):!1}handleOperator(){for(let e of qn)if(this.code.slice(this.pos,this.pos+e.length)===e)return this.addToken(c.OPERATOR,e,e.length),this.advance(e.length),!0;return!1}},_t=class extends Error{constructor(e,t,l,m){super(`[line ${t}:${l}] Error at '${m}': ${e}`),this.name="ParseError",this.line=t,this.column=l,this.tokenValue=m}},Gn=1e5,Lt=["int","float","bool","string","color","line","label","box","table","array","map","matrix"],Hn=class{constructor(e){if(this.current=0,this.errors=[],this.recursionDepth=0,e.length>1e5)throw new Error(`Input too large: ${e.length} tokens exceeds maximum of ${Gn}`);this.tokens=e}match(...e){for(let t of e)if(this.check(t))return this.advance(),!0;return!1}matchOperator(...e){return(this.check(c.OPERATOR)||this.check(c.KEYWORD))&&e.includes(this.peek().value)?(this.advance(),!0):!1}check(e){return this.isAtEnd()?!1:this.peek().type===e}advance(){return this.isAtEnd()||this.current++,this.previous()}isAtEnd(){return this.peek().type===c.EOF}peek(){return this.tokens[this.current]}peekNext(){return this.tokens[this.current+1]}previous(){return this.tokens[this.current-1]}consume(e,t){if(this.check(e))return this.advance();throw this.error(this.peek(),t)}error(e,t){return new _t(t,e.line,e.column,e.value)}synchronize(){for(this.advance();!this.isAtEnd();){if(this.previous().type===c.NEWLINE)return;switch(this.peek().type){case c.KEYWORD:case c.RBRACE:case c.RPAREN:case c.RBRACKET:return}this.advance()}}checkTypeAnnotation(){if(!this.check(c.IDENTIFIER))return!1;let e=this.peek().value;return Lt.includes(e)}checkTypeAnnotationWithToken(e){return Lt.includes(e.value)}withLocation(e,t,l){let m=l||this.previous();return{...e,start:t.start,end:m.end,loc:{start:{line:t.line,column:t.column},end:{line:m.line,column:m.column}}}}},Kn=class extends Hn{parseExpression(){if(this.recursionDepth++,this.recursionDepth>500)throw this.error(this.peek(),"Maximum recursion depth (500) exceeded. Expression is too deeply nested.");try{return this.parseTernary()}finally{this.recursionDepth--}}parseTernary(){let e=this.parseLogicalOr();if(this.check(c.OPERATOR)&&this.peek().value==="?"){this.advance();let t=this.parseExpression();if(!this.match(c.COLON))throw this.error(this.peek(),"Expected : in ternary.");return{type:"ConditionalExpression",test:e,consequent:t,alternate:this.parseExpression()}}return e}parseLogicalOr(){let e=this.parseLogicalAnd();for(;this.matchOperator("or");){let l=this.parseLogicalAnd();e={type:"BinaryExpression",operator:"or",left:e,right:l}}return e}parseLogicalAnd(){let e=this.parseEquality();for(;this.matchOperator("and");){let l=this.parseEquality();e={type:"BinaryExpression",operator:"and",left:e,right:l}}return e}parseEquality(){let e=this.parseComparison();for(;this.matchOperator("==","!=");){let t=this.previous().value,l=this.parseComparison();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseComparison(){let e=this.parseTerm();for(;this.matchOperator(">","<",">=","<=");){let t=this.previous().value,l=this.parseTerm();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseTerm(){let e=this.parseFactor();for(;this.matchOperator("+","-");){let t=this.previous().value,l=this.parseFactor();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseFactor(){let e=this.parseUnary();for(;this.matchOperator("*","/","%");){let t=this.previous().value,l=this.parseUnary();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseUnary(){return this.matchOperator("not","-","+")?{type:"UnaryExpression",operator:this.previous().value,argument:this.parseUnary(),prefix:!0}:this.parseCallOrMember()}parseCallOrMember(){let e=this.parsePrimary();for(;;)if(this.match(c.LPAREN))e=this.finishCall(e);else if(this.match(c.DOT)){let t=this.consumeIdentifierLike("Expected property name after .");e={type:"MemberExpression",object:e,property:{type:"Identifier",name:t.value},computed:!1}}else if(this.match(c.LBRACKET)){let t=this.parseExpression();this.consume(c.RBRACKET,"Expected ]"),e={type:"MemberExpression",object:e,property:t,computed:!0}}else if(this.isGenericCallStart()){this.advance();let t=[];do t.push(this.parseTypeAnnotation());while(this.match(c.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.");if(this.check(c.LPAREN))this.advance(),e=this.finishCall(e,t);else throw this.error(this.peek(),"Expected ( after generic arguments.")}else break;return e}finishCall(e,t){let l=[];if(!this.check(c.RPAREN))do if((this.check(c.IDENTIFIER)||this.check(c.KEYWORD))&&this.peekNext()?.value==="="){let m=this.consumeIdentifierLike("Expected argument name.").value;this.advance();let S=this.parseExpression();l.push({type:"AssignmentExpression",operator:"=",left:{type:"Identifier",name:m},right:S})}else l.push(this.parseExpression());while(this.match(c.COMMA));return this.consume(c.RPAREN,"Expected ) after arguments."),{type:"CallExpression",callee:e,arguments:l,typeArguments:t}}consumeIdentifierLike(e){if(this.check(c.IDENTIFIER)||this.check(c.KEYWORD))return this.advance();throw this.error(this.peek(),e)}isGenericCallStart(){if(!(this.check(c.OPERATOR)&&this.peek().value==="<"))return!1;let e=this.current,t=0;for(;e<this.tokens.length;){let l=this.tokens[e];if(l.type===c.OPERATOR&&l.value==="<"){t++,e++;continue}if(l.type===c.OPERATOR&&l.value===">"){if(t--,t===0)return this.tokens[e+1]?.type===c.LPAREN;if(t<0)return!1;e++;continue}if(t>0&&!(l.type===c.IDENTIFIER||l.type===c.KEYWORD||l.type===c.COMMA||l.type===c.LBRACKET||l.type===c.RBRACKET))return!1;e++}return!1}},Yn=class extends Kn{parse(){return this.parseWithErrors().program}parseWithErrors(){this.errors=[];let e=[],t=5;for(;!this.isAtEnd();)if(!this.match(c.NEWLINE))try{let l=this.parseStatement();l&&e.push(l)}catch(l){if(l instanceof _t)this.errors.push(l);else if(l instanceof Error){let m=this.peek();this.errors.push(new _t(l.message,m.line,m.column,m.value))}this.synchronize()}return{program:{type:"Program",body:e,version:t},errors:this.errors,hasErrors:this.errors.length>0}}getErrors(){return[...this.errors]}parseStatement(){if(this.match(c.KEYWORD)){let t=this.previous().value;switch(t){case"if":return this.parseIfStatement();case"for":return this.parseForStatement();case"while":return this.parseWhileStatement();case"return":return this.parseReturnStatement();case"break":return{type:"BreakStatement"};case"continue":return{type:"ContinueStatement"};case"var":case"varip":case"const":case"let":return this.parseQualifiedDeclarationList(t);case"switch":return this.parseSwitchStatement();case"type":return this.parseTypeDefinition();case"import":return this.parseImportStatement();case"export":return this.parseExportDeclaration();case"method":return this.parseMethodDeclaration()}this.current--}if(this.check(c.IDENTIFIER)&&this.peekNext()?.type===c.LPAREN&&this.isFunctionDeclaration())return this.parseFunctionDeclaration();if(this.check(c.IDENTIFIER)||this.check(c.LBRACKET)||this.checkTypeAnnotation()){let t=this.current;try{let l=this.parseVariableOrAssignment();if(!this.check(c.COMMA))return l;let m=[l];for(;this.match(c.COMMA);)m.push(this.parseVariableOrAssignment());return{type:"BlockStatement",body:m}}catch(l){if(!(l instanceof _t))throw l;this.current=t}}let e=this.parseExpression();if(this.check(c.COMMA)){let t=[{type:"ExpressionStatement",expression:e}];for(;this.match(c.COMMA);)t.push({type:"ExpressionStatement",expression:this.parseExpression()});if(this.match(c.NEWLINE)||this.check(c.DEDENT)||this.isAtEnd())return{type:"BlockStatement",body:t};throw this.error(this.peek(),"Expected newline after statement.")}if(this.match(c.NEWLINE)||this.check(c.DEDENT)||this.isAtEnd())return{type:"ExpressionStatement",expression:e};throw this.error(this.peek(),"Expected newline after statement.")}parseBlock(){for(;this.match(c.NEWLINE););this.consume(c.INDENT,"Expected indentation for block.");let e=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let t=this.parseStatement();t&&e.push(t)}return this.consume(c.DEDENT,"Expected end of block (dedent)."),{type:"BlockStatement",body:e}}parseIfStatement(){let e=this.parseExpression(),t;this.check(c.NEWLINE)?(this.advance(),t=this.parseBlock()):t=this.parseBlock();let l;return this.check(c.KEYWORD)&&this.peek().value==="else"&&(this.advance(),this.check(c.NEWLINE)?(this.advance(),l=this.parseBlock()):this.check(c.KEYWORD)&&this.peek().value==="if"?(this.advance(),l=this.parseIfStatement()):l=this.parseBlock()),{type:"IfStatement",test:e,consequent:t,alternate:l}}parseWhileStatement(){let e=this.parseExpression();return this.match(c.NEWLINE)?{type:"WhileStatement",test:e,body:this.parseBlock()}:{type:"WhileStatement",test:e,body:this.parseBlock()}}parseForStatement(){let e;if(this.match(c.LBRACKET)){let l=[];do{let x=this.consume(c.IDENTIFIER,"Expected identifier in tuple.").value;l.push({type:"Identifier",name:x})}while(this.match(c.COMMA));if(this.consume(c.RBRACKET,"Expected ]"),e=l,this.check(c.KEYWORD)&&this.peek().value==="in")this.advance();else throw this.error(this.peek(),'Expected "in" after tuple in for loop.');let m=this.parseExpression(),S;if(this.match(c.NEWLINE))S=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:e,right:m,body:S}}let t={type:"Identifier",name:this.consume(c.IDENTIFIER,"Expected variable name after for.").value};if(this.check(c.KEYWORD)&&this.peek().value==="in"){this.advance();let l=this.parseExpression(),m;if(this.match(c.NEWLINE))m=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:t,right:l,body:m}}if(this.check(c.OPERATOR)&&this.peek().value==="="){this.advance();let l=this.parseExpression(),m=this.consume(c.IDENTIFIER,'Expected "to" in for loop.');if(m.value!=="to")throw this.error(m,'Expected "to".');let S=this.parseExpression(),x;if(this.check(c.IDENTIFIER)&&this.peek().value==="by"&&(this.advance(),x=this.parseExpression()),this.match(c.NEWLINE)){let w=this.parseBlock();return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:t,right:l},test:{type:"BinaryExpression",operator:"<=",left:t,right:S},update:x,body:w}}throw this.error(this.peek(),"Expected newline before loop body.")}throw this.error(this.peek(),'Expected "=" or "in" in for loop.')}parseReturnStatement(){return this.check(c.NEWLINE)?{type:"ReturnStatement"}:{type:"ReturnStatement",argument:this.parseExpression()}}parseSwitchStatement(){let e;this.match(c.NEWLINE)||(e=this.parseExpression(),this.consume(c.NEWLINE,"Expected newline after switch discriminant.")),this.consume(c.INDENT,"Expected indentation for switch body.");let t=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let l=null;if(this.check(c.OPERATOR)&&this.peek().value==="=>")this.advance(),l=null;else{l=this.parseExpression();let S=this.consume(c.OPERATOR,"Expected => in switch case.");if(S.value!=="=>")throw this.error(S,"Expected =>")}let m;this.match(c.NEWLINE)?m=this.parseBlock():m=this.parseExpression(),t.push({type:"SwitchCase",test:l,consequent:m}),this.match(c.NEWLINE)}return this.consume(c.DEDENT,"Expected dedent after switch."),{type:"SwitchStatement",discriminant:e,cases:t}}parseTypeDefinition(){let e=this.consume(c.IDENTIFIER,"Expected type name.").value;this.consume(c.NEWLINE,"Expected newline after type name."),this.consume(c.INDENT,"Expected indentation for type fields.");let t=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let l;if(this.checkTypeAnnotation())l=this.parseTypeAnnotation();else if(this.isUserTypeFieldPrefix())for(this.advance();this.check(c.LBRACKET)&&this.peekNext()?.type===c.RBRACKET;)this.advance(),this.advance();let m=this.consume(c.IDENTIFIER,"Expected field name.").value,S=null;this.check(c.OPERATOR)&&this.peek().value==="="&&(this.advance(),S=this.parseExpression()),t.push({type:"VariableDeclaration",id:{type:"Identifier",name:m},init:S,kind:"let",typeAnnotation:l}),this.match(c.NEWLINE)}return this.consume(c.DEDENT,"Expected dedent after type definition."),{type:"TypeDefinition",name:e,fields:t}}parseFunctionDeclaration(){let e=this.consume(c.IDENTIFIER,"Expected function name.").value;this.consume(c.LPAREN,"Expected ( after function name.");let t=[];if(!this.check(c.RPAREN))do{let S;if(this.check(c.IDENTIFIER)){let w=this.peekNext();if((w?.type===c.IDENTIFIER||w?.value==="<"||this.checkTypeAnnotation())&&(this.checkTypeAnnotation()||w?.type===c.IDENTIFIER&&!["=",",",")"].includes(w.value)))try{let H=this.current;S=this.parseTypeAnnotation(),this.check(c.IDENTIFIER)||(this.current=H,S=void 0)}catch{S=void 0}}let x=this.consume(c.IDENTIFIER,"Expected parameter name.").value;t.push({type:"Identifier",name:x,typeAnnotation:S}),this.check(c.OPERATOR)&&this.peek().value==="="&&(this.advance(),this.parseExpression())}while(this.match(c.COMMA));this.consume(c.RPAREN,"Expected ) after parameters.");let l=this.consume(c.OPERATOR,"Expected =>");if(l.value!=="=>")throw this.error(l,"Expected => in function declaration.");let m;return this.match(c.NEWLINE)?m=this.parseBlock():m=this.parseExpression(),{type:"FunctionDeclaration",id:{type:"Identifier",name:e},params:t,body:m}}isUserTypeFieldPrefix(){if(!this.check(c.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===c.LBRACKET&&this.tokens[e+1]?.type===c.RBRACKET;)e+=2;return this.tokens[e]?.type===c.IDENTIFIER}isUserTypePrefix(){if(!this.check(c.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===c.LBRACKET&&this.tokens[e+1]?.type===c.RBRACKET;)e+=2;if(this.tokens[e]?.type!==c.IDENTIFIER)return!1;let t=this.tokens[e+1];return!t||t.type!==c.OPERATOR?!1:["=",":=","+=","-=","*=","/=","%="].includes(t.value)}parseVariableOrAssignment(){let e=this.tryParseLeadingTypeAnnotation(),t;if(this.match(c.LBRACKET)){let w=[];do{let H=this.consume(c.IDENTIFIER,"Expected identifier in tuple.").value;w.push({type:"Identifier",name:H})}while(this.match(c.COMMA));this.consume(c.RBRACKET,"Expected ]"),t=w}else{let w={type:"Identifier",name:this.consume(c.IDENTIFIER,"Expected identifier.").value};for(;this.match(c.DOT);){let H=this.consumeIdentifierLike("Expected property name after .").value;w={type:"MemberExpression",object:w,property:{type:"Identifier",name:H},computed:!1}}t=w}let l=this.consume(c.OPERATOR,"Expected = or :="),m=l.value,S=new Set(["+=","-=","*=","/=","%="]);if(m!=="="&&m!==":="&&!S.has(m))throw this.error(l,"Expected = or := in assignment.");let x=this.parseExpression();if(m===":="||S.has(m)||m==="="&&!Array.isArray(t)&&t.type==="MemberExpression")return{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:m===":="?":=":m==="="?"=":m,left:t,right:x}};if(!Array.isArray(t)&&t.type==="MemberExpression")throw this.error(this.peek(),"Invalid variable declaration with member expression.");return{type:"VariableDeclaration",id:t,init:x,kind:"let",typeAnnotation:e}}parseVariableDeclaration(e){let t=this.tryParseLeadingTypeAnnotation(),l=this.consume(c.IDENTIFIER,"Expected variable name.").value;this.consume(c.OPERATOR,"Expected =");let m=this.parseExpression();return{type:"VariableDeclaration",id:{type:"Identifier",name:l},init:m,kind:e,typeAnnotation:t}}parseQualifiedDeclarationList(e){let t=this.parseVariableDeclaration(e);if(!this.check(c.COMMA))return t;let l=[t];for(;this.match(c.COMMA);){let m=e;this.check(c.KEYWORD)&&["var","varip","const","let"].includes(this.peek().value)&&(m=this.advance().value),l.push(this.parseQualifiedListItem(m))}return{type:"BlockStatement",body:l}}parseQualifiedListItem(e){let t=this.tryParseLeadingTypeAnnotation(),l=this.consume(c.IDENTIFIER,"Expected variable name.").value,m=this.consume(c.OPERATOR,"Expected = or :="),S=m.value,x=new Set(["+=","-=","*=","/=","%="]);if(S!=="="&&S!==":="&&!x.has(S))throw this.error(m,"Expected = or := in assignment.");let w=this.parseExpression();return S===":="||x.has(S)?{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:S===":="?":=":S,left:{type:"Identifier",name:l},right:w}}:{type:"VariableDeclaration",id:{type:"Identifier",name:l},init:w,kind:e,typeAnnotation:t}}parseImportStatement(){let e=this.consume(c.STRING,"Expected library path string.").value,t;return(this.check(c.KEYWORD)||this.check(c.IDENTIFIER))&&this.peek().value==="as"&&(this.advance(),t=this.consume(c.IDENTIFIER,"Expected alias name.").value),{type:"ImportStatement",source:e,as:t}}parseExportDeclaration(){if(this.check(c.KEYWORD)){let e=this.peek().value;if(e==="type"){this.advance();let t=this.parseTypeDefinition();return t.export=!0,t}if(["var","varip","const","let"].includes(e)){this.advance();let t=this.parseVariableDeclaration(e);return t.export=!0,t}if(e==="method"){this.advance();let t=this.parseMethodDeclaration();return t.export=!0,t}}if(this.check(c.IDENTIFIER)&&this.peekNext()?.type===c.LPAREN&&this.isFunctionDeclaration()){let e=this.parseFunctionDeclaration();return e.export=!0,e}throw this.error(this.peek(),"Unexpected export target.")}parseMethodDeclaration(){let e=this.parseFunctionDeclaration();return e.isMethod=!0,e}parseTypeAnnotation(){let e=this.consume(c.IDENTIFIER,"Expected type name.").value,t;if(this.matchOperator("<")){t=[];do t.push(this.parseTypeAnnotation());while(this.match(c.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.")}for(;this.check(c.LBRACKET)&&this.peekNext()?.type===c.RBRACKET;)this.advance(),this.advance();return{type:"TypeAnnotation",name:e,arguments:t}}tryParseLeadingTypeAnnotation(){if(!this.checkTypeAnnotation()&&!this.isUserTypePrefix())return;let e=this.current;try{let t=this.parseTypeAnnotation();if(!this.check(c.IDENTIFIER)){this.current=e;return}return t}catch{this.current=e;return}}parsePrimary(){if(this.check(c.KEYWORD)&&this.peek().value==="if")return this.advance(),this.parseIfExpression();if(this.check(c.KEYWORD)&&this.peek().value==="switch"){this.advance();let e=this.parseSwitchStatement();return{type:"SwitchExpression",discriminant:e.discriminant,cases:e.cases}}if(this.match(c.NUMBER)){let e=this.previous();return this.withLocation({type:"Literal",value:Number(e.value),raw:e.value,kind:"number"},e)}if(this.match(c.STRING)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"string"},e)}if(this.match(c.BOOLEAN)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value==="true",raw:e.value,kind:"boolean"},e)}if(this.match(c.NA)){let e=this.previous();return this.withLocation({type:"Literal",value:null,raw:"na",kind:"na"},e)}if(this.match(c.COLOR)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"color"},e)}if(this.match(c.IDENTIFIER)){let e=this.previous();return this.withLocation({type:"Identifier",name:e.value},e)}if(this.match(c.LPAREN)){let e=this.parseExpression();return this.consume(c.RPAREN,"Expected ) after expression."),e}if(this.match(c.LBRACKET)){let e=this.previous(),t=[];if(!this.check(c.RBRACKET))do t.push(this.parseExpression());while(this.match(c.COMMA));return this.consume(c.RBRACKET,"Expected ] after array elements."),this.withLocation({type:"ArrayExpression",elements:t},e)}throw this.error(this.peek(),"Expect expression.")}parseIfExpression(){let e=[],t=this.parseExpression(),l=this.parseIfExpressionConsequent();for(e.push({type:"SwitchCase",test:t,consequent:l});this.check(c.KEYWORD)&&this.peek().value==="else";){if(this.advance(),this.check(c.KEYWORD)&&this.peek().value==="if"){this.advance();let S=this.parseExpression(),x=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:S,consequent:x});continue}let m=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:null,consequent:m});break}return{type:"SwitchExpression",discriminant:void 0,cases:e}}parseIfExpressionConsequent(){return this.match(c.NEWLINE)?this.parseBlock():this.parseExpression()}isFunctionDeclaration(){let e=this.current+1;if(this.tokens[e].type!==c.LPAREN)return!1;for(;e<this.tokens.length&&this.tokens[e].type!==c.RPAREN;)e++;return e>=this.tokens.length?!1:(e++,this.tokens[e]?.value==="=>")}};var Ut=1e6;function Wt(e){if(e.length>1e6)throw new Error(`Input too large: ${e.length} characters exceeds maximum of ${Ut}`)}function st(e){return Wt(e),new Yn(new jn(e).tokenize()).parse()}var ue=()=>{throw Error("Unsupported or invalid Pine subset syntax")},Zn=new Map([["or",1],["and",2],["==",3],["!=",3],[">",4],["<",4],[">=",4],["<=",4],["+",5],["-",5],["*",6],["/",6],["%",6]]),we=e=>({type:"Identifier",name:e}),gt=(e,t)=>({type:"Literal",value:e,kind:t}),St=/[ \t]+|\/\/[^\n]*|\n|[A-Za-z_][A-Za-z0-9_]*|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|"(?:[^"\\\n]|\\["\\])*"|'(?:[^'\\\n]|\\['\\])*'|#[0-9a-fA-F]{8}(?![0-9a-fA-F])|#[0-9a-fA-F]{6}(?![0-9a-fA-F])|=>|:=|\+=|-=|\*=|\/=|%=|==|!=|>=|<=|[()+*/%.,?=:<>\[\]-]/gy;function Jn(e){let t=0,l=!0,m=0,S=[];for(;t<e.length;){St.lastIndex=t;let x=St.exec(e);x||ue();let w=x[0];if(t=St.lastIndex,/^[ \t]/.test(w)){l&&(m+=w.replace(/\t/g,"    ").length);continue}if(!w.startsWith("//")){if(w===`
`){S.push(w),l=!0,m=0;continue}l&&(m&&S.push("INDENT:"+m),l=!1),S.push(w),S.length>4096&&ue()}}return S}function Xn(e){let t=Jn(e),l=[],m=0,S=0,x=()=>t[m],w=()=>t[m++],H=E=>x()===E&&(++m,!0),W=E=>{H(E)||ue()},be=[":=","+=","-=","*=","/=","%="],ee=E=>typeof E=="string"&&/^[A-Za-z_][A-Za-z0-9_]*$/.test(E)&&!["if","for","while","switch","var","varip","let","const","import","export","type","method","return","and","or","not","true","false","na"].includes(E);function ae(){let E=w();if(E==="("){let L=j();return W(")"),L}if(E==="["){let L=[];do L.push(j()),L.length>8&&ue();while(H(","));return W("]"),{type:"ArrayExpression",elements:L}}if(E==="switch"){let L=x()===`
`?null:j(),Z=[];for(;x()===`
`&&t[m+1]==="INDENT:4";){w(),w();let R=x()==="=>"?null:j();W("=>"),Z.push({type:"SwitchCase",test:R,consequent:j()}),Z.length>16&&ue()}return Z.length||ue(),{type:"SwitchExpression",...L?{discriminant:L}:{},cases:Z}}if(["not","+","-"].includes(E))return{type:"UnaryExpression",operator:E,argument:j(7),prefix:!0};if(typeof E=="string"&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(E))return gt(E,"color");if(E==="true"||E==="false")return gt(E==="true","boolean");if(E==="na"&&x()!=="(")return gt(null,"na");if(E==="na"&&x()==="(")return we(E);if(typeof E=="string"&&/^(?:\d|\.\d)/.test(E)){let L=Number(E);return Number.isFinite(L)||ue(),gt(L,"number")}if(typeof E=="string"&&/^["']/.test(E))return gt(E.slice(1,-1).replace(/\\(["'\\])/g,"$1"),"string");if(ee(E))return we(E);ue()}function j(E=0){++S>40&&ue();let L=ae();for(;;){if(H(".")){let O=w();ee(O)||ue(),L={type:"MemberExpression",object:L,property:we(O),computed:!1};continue}if(H("[")){let O=j();W("]"),L={type:"MemberExpression",object:L,property:O,computed:!0};continue}let Z;if(L.type==="MemberExpression"&&!L.computed&&["array","matrix","map"].includes(L.object.name)&&L.property.name==="new"&&x()==="<"){w();let O=[],F=L.object.name==="map"?2:1;for(let fe=0;fe<F;fe++){fe&&W(",");let K=w();["float","int","bool","string"].includes(K)||ue(),O.push(K)}W(">"),x()!=="("&&ue(),Z=O.map(fe=>({type:"TypeAnnotation",name:fe}))}if(H("(")){let O=[];if(!H(")"))for(;;){if(ee(x())&&t[m+1]==="="){let F=we(w());W("="),O.push({type:"AssignmentExpression",operator:"=",left:F,right:j()})}else O.push(j());if(H(")"))break;W(",")}L={type:"CallExpression",callee:L,arguments:O,...Z?{typeArguments:Z}:{}};continue}let R=x(),q=Zn.get(R);if(q===void 0||q<E)break;w(),L={type:"BinaryExpression",operator:R,left:L,right:j(q+1)}}if(E===0&&H("?")){let Z=j();W(":"),L={type:"ConditionalExpression",test:L,consequent:Z,alternate:j()}}return S--,L}function xe(E){if(E>16&&ue(),H("if")){let L=j(),Z=_e(E+4),R=null,q=m;return H(`
`)&&(E===0||H("INDENT:"+E))&&H("else")?R=_e(E+4):m=q,{type:"IfStatement",test:L,consequent:Z,...R?{alternate:R}:{}}}if(H("for")){let L;if(H("[")){let F=w();W(",");let fe=w();W("]"),(!ee(F)||!ee(fe)||F===fe)&&ue(),L=[we(F),we(fe)]}else{let F=w();ee(F)||ue(),L=we(F)}if(H("in"))return{type:"ForInStatement",left:L,right:j(),body:_e(E+4)};Array.isArray(L)&&ue();let Z=L.name;W("=");let R=j();W("to");let q=j(),O=H("by")?j():null;return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:we(Z),right:R},test:{type:"BinaryExpression",operator:"<=",left:we(Z),right:q},...O?{update:O}:{},body:_e(E+4)}}if(H("while"))return{type:"WhileStatement",test:j(),body:_e(E+4)};ue()}function _e(E,L=!1){E>16&&ue();let Z=[];for(;x()===`
`&&t[m+1]==="INDENT:"+E;){w(),w();let R;if(["if","for","while"].includes(x())&&!L)R=xe(E);else if(ee(x())&&be.includes(t[m+1])){let q=w();R={type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:w(),left:we(q),right:j()}}}else if(ee(x())&&t[m+1]==="="){let q=w();W("="),R={type:"VariableDeclaration",id:we(q),init:j(),kind:"let"}}else{let q=j();!L&&(q.type!=="CallExpression"||!["array","table","line","box","label","strategy","runtime"].includes(q.callee?.object?.name))&&ue(),R={type:"ExpressionStatement",expression:q}}Z.push(R),Z.length>16&&ue()}return Z.length||ue(),{type:"BlockStatement",body:Z}}for(;m<t.length;)if(!H(`
`)){if(H("type")){let E=w();ee(E)||ue();let L=[];for(;x()===`
`&&t[m+1]==="INDENT:4";){w(),w();let Z=w();["float","int","bool","string"].includes(Z)||ue();let R=w();ee(R)||ue();let q=H("=")?j():null;L.push({type:"VariableDeclaration",id:we(R),init:q,kind:"let",typeAnnotation:{type:"TypeAnnotation",name:Z}}),L.length>8&&ue()}L.length||ue(),l.push({type:"TypeDefinition",name:E,fields:L})}else if(H("method")){let E=w();ee(E)||ue(),W("(");let L=w(),Z=w();(!ee(L)||!ee(Z))&&ue(),W(")"),W("=>"),W(`
`),W("INDENT:4");let R=j();l.push({type:"FunctionDeclaration",id:we(E),params:[{...we(Z),typeAnnotation:{type:"TypeAnnotation",name:L}}],body:{type:"BlockStatement",body:[{type:"ExpressionStatement",expression:R}]},isMethod:!0})}else if(["if","for","while"].includes(x()))l.push(xe(0));else if(H("[")){let E=[];do{let L=w();ee(L)||ue(),E.push(we(L)),E.length>8&&ue()}while(H(","));W("]"),W("="),l.push({type:"VariableDeclaration",id:E,init:j(),kind:"let"})}else if(ee(x())&&ee(t[m+1])&&t[m+2]==="="){let E=w(),L=w();W("="),l.push({type:"VariableDeclaration",id:we(L),init:j(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:E}})}else if(x()==="array"&&t[m+1]==="<"){w(),W("<");let E=w();["float","int","bool","string"].includes(E)||ue(),W(">");let L=w();ee(L)||ue(),W("="),l.push({type:"VariableDeclaration",id:we(L),init:j(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:E}]}})}else if(["var","varip"].includes(x())){let E=w(),L;if(H("array")){W("<");let R=w();["float","int","bool","string"].includes(R)||ue(),W(">"),L={type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:R}]}}else ee(x())&&ee(t[m+1])&&(L={type:"TypeAnnotation",name:w()});let Z=w();ee(Z)||ue(),W("="),l.push({type:"VariableDeclaration",id:we(Z),init:j(),kind:E,...L?{typeAnnotation:L}:{}})}else if(ee(x())&&be.includes(t[m+1])){let E=w(),L=w();l.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:L,left:we(E),right:j()}})}else if(ee(x())&&t[m+1]==="="){let E=w();W("="),l.push({type:"VariableDeclaration",id:we(E),init:j(),kind:"let"})}else{let E=m,L=[],Z=null;if(ee(x())&&t[m+1]==="("){let R=w();w();let q=!0;if(!H(")"))for(;;){if(!ee(x())){q=!1;break}let O=w();if(ee(x())){if(!["float","int","bool","string"].includes(O)){q=!1;break}L.push({...we(w()),typeAnnotation:{type:"TypeAnnotation",name:O}})}else L.push(we(O));if(L.length>8){q=!1;break}if(H(")"))break;if(!H(",")){q=!1;break}}q&&H("=>")&&(Z={type:"FunctionDeclaration",id:we(R),params:L,body:x()===`
`?_e(4,!0):j()})}if(Z)l.push(Z);else{m=E;let R=j();H(":=")?((R.type!=="MemberExpression"||R.computed)&&ue(),l.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:":=",left:R,right:j()}})):H("=>")?((R.type!=="CallExpression"||R.callee.type!=="Identifier"||R.arguments.some(q=>q.type!=="Identifier")||R.arguments.length>8)&&ue(),l.push({type:"FunctionDeclaration",id:R.callee,params:R.arguments,body:x()===`
`?_e(4,!0):j()})):l.push({type:"ExpressionStatement",expression:R})}}m<t.length&&W(`
`),l.length>128&&ue()}return l}function pt(e,t){let l=S=>JSON.stringify(S,(x,w)=>["loc","start","end","raw"].includes(x)?void 0:w),m=S=>Array.isArray(S)?S.map(m):S&&typeof S=="object"?Object.fromEntries(Object.keys(S).filter(x=>!["loc","start","end","raw"].includes(x)).sort().map(x=>[x,m(S[x])])):S;l(m(Xn(e)))!==l(m(t.body))&&ue()}var Qn=/^[ \t]*\/\/[ \t]*@version[ \t]*=[ \t]*(\d+)[ \t]*$/gm;function Nt(e){return String(e??"").replace(/\r\n?/g,`
`).replace(Qn,"//@version=$1")}var qt=/^[A-Za-z_][A-Za-z0-9_]{0,63}\/[A-Za-z_][A-Za-z0-9_]{0,63}\/[1-9][0-9]{0,8}$/;function vt(e){return Array.isArray(e)&&e.length<=8&&new Set(e.map(t=>t?.id)).size===e.length&&e.every(t=>t&&typeof t=="object"&&Object.keys(t).length===2&&typeof t.id=="string"&&qt.test(t.id)&&typeof t.source=="string"&&t.source.length>0&&t.source.length<=16384)&&e.reduce((t,l)=>t+l.source.length,0)<=32768}function yt(e){if(typeof e!="string"||e.length>16384)throw Error("Invalid Pine source size");let t=e.replace(/\r\n?/g,`
`).split(`
`),l=[],m=new Set;return{code:t.map(x=>{if(!/^\s*import\b/.test(x))return x;let w=/^import\s+([A-Za-z_][A-Za-z0-9_]*\/[A-Za-z_][A-Za-z0-9_]*\/[1-9][0-9]*)(?:\s+as\s+([A-Za-z_][A-Za-z0-9_]*))?\s*(?:\/\/.*)?$/.exec(x);if(!w||!qt.test(w[1])||l.length>=8)throw Error("Invalid Pine import");let H=w[2]??w[1].split("/")[1];if(m.has(H))throw Error("Duplicate Pine library alias");return m.add(H),l.push({id:w[1],alias:H}),""}).join(`
`),imports:l}}function jt(e){let{code:t,imports:l}=yt(e.source.trimStart()),m=t.split(`
`);if(!/^\/\/@version=[56]\s*$/.test(m[0]))throw Error("Pine library version required");let S=m.findIndex((w,H)=>H>0&&!/^\s*(?:\/\/.*)?$/.test(w));if(S<0||!/^library\(\s*"[^"\\\n]{1,120}"\s*(?:,\s*overlay\s*=\s*(?:true|false)\s*)?\)\s*$/.test(m[S]))throw Error("Invalid Pine library declaration");m[S]='indicator("Library")';let x=new Set;for(let w=S+1;w<m.length;w++){if(!/^export\b/.test(m[w]))continue;let H=/^export\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(m[w]);if(!H||x.has(H[1]))throw Error("Invalid library export");x.add(H[1]),m[w]=m[w].replace(/^export\s+/,"")}if(!x.size)throw Error("Library has no supported exports");return{code:m.join(`
`),imports:l,exports:x}}var ie=Number.isFinite,bt=["open","high","low","close","volume"],o=e=>{throw Error(e)},z=e=>e?.type==="Identifier"?e.name:null,Le=e=>e?.type==="MemberExpression"&&!e.computed?z(e.object)+"."+z(e.property):null,Ie=e=>z(e)||Le(e),ye=e=>e?.type==="Literal"?e.value:o("Literal argument required"),Oe=e=>ie(e)?e:NaN,dt=["float","int","bool","string"],qe=(e,t)=>e==="float"?typeof t=="number":e==="int"?typeof t=="number"&&(Number.isNaN(t)||Number.isSafeInteger(t)):e==="bool"?typeof t=="boolean":e==="string"?typeof t=="string"&&t.length<=120:!1,Ce=(e,t)=>ie(e)&&ie(t),et={"+":(e,t)=>Ce(e,t)||typeof e=="string"&&typeof t=="string"&&(e+t).length<=120?e+t:NaN,"-":(e,t)=>Ce(e,t)?e-t:NaN,"*":(e,t)=>Ce(e,t)?e*t:NaN,"/":(e,t)=>Ce(e,t)&&t!==0?e/t:NaN,"%":(e,t)=>Ce(e,t)&&t!==0?e%t:NaN,">":(e,t)=>Ce(e,t)&&e>t,"<":(e,t)=>Ce(e,t)&&e<t,">=":(e,t)=>Ce(e,t)&&e>=t,"<=":(e,t)=>Ce(e,t)&&e<=t,"==":(e,t)=>(Ce(e,t)||typeof e=="boolean"&&typeof t=="boolean"||typeof e=="string"&&typeof t=="string")&&e===t,"!=":(e,t)=>(Ce(e,t)||typeof e=="boolean"&&typeof t=="boolean"||typeof e=="string"&&typeof t=="string")&&e!==t,and:(e,t)=>Ae(e)&&Ae(t),or:(e,t)=>Ae(e)||Ae(t)};function Ae(e){return typeof e!="boolean"&&o("Boolean condition required"),e}function Gt(e){return(!Number.isInteger(e)||e<1||e>500)&&o("Length must be an integer between 1 and 500"),e}function tt(e,t,l){let m=[],S=[],x=NaN;for(let w of e){if(ie(w)){if(S.push(w),S.length>t&&S.shift(),l==="ema"&&ie(x))x+=2/(t+1)*(w-x);else if(l==="rma"&&ie(x))x+=(w-x)/t;else if(S.length===t){let H=S.reduce((W,be)=>W+be,0)/t;["sma","rma","ema"].includes(l)&&(x=H),l==="wma"&&(x=S.reduce((W,be,ee)=>W+be*(ee+1),0)/(t*(t+1)/2)),l==="stdev"&&(x=Math.sqrt(S.reduce((W,be)=>W+(be-H)**2,0)/t))}}m.push(x)}return m}var er=/^\/\/@version=(5|6)[ \t]*\n/;function ot(e,t,{interval:l,now:m=Date.now(),alertReplay:S=!1,contexts:x=[],symbol:w,libraries:H=[]}={}){(typeof e!="string"||e.length>16384||!Array.isArray(t)||t.length<1||t.length>2e3)&&o("Invalid input size"),vt(H)||o("Invalid Pine library source pack");let W=Nt(e).trimStart().replace(/^(?:(?:[ \t]*\/\/(?![ \t]*@version\b)[^\n]*|[ \t]*)\n)+/,""),{code:be,imports:ee}=yt(W),ae=er.exec(be);(!ae||/^\s*\/\/\s*@version\b/m.test(be.slice(ae[0].length)))&&o("Pine v5 or v6 required");let j=st(be);pt(be,j),(j?.type!=="Program"||!j.body?.length||j.body.length>128)&&o("Invalid program");let xe=j.body[0]?.expression;(xe?.type!=="CallExpression"||z(xe.callee)!=="indicator")&&o("Only indicator declarations are supported");let _e=ae[1]==="6",E=null,L=new Set,Z={line:50,box:50,label:50},R=["title","shorttitle","overlay"];for(let[i,a]of xe.arguments.entries()){let P=a.type==="AssignmentExpression"&&a.operator==="=";!P&&i>=R.length&&o("Unsupported indicator option");let b=P?z(a.left):R[i];(!b||L.has(b))&&o("Unsupported indicator option");let k=ye(P?a.right:a),I=/^max_(lines|boxes|labels)_count$/.exec(b);I?((!Number.isSafeInteger(k)||k<1||k>500)&&o("Drawing count limit"),Z[{lines:"line",boxes:"box",labels:"label"}[I[1]]]=k):b==="title"||b==="shorttitle"?(typeof k!="string"||k.length>120)&&o("Unsupported indicator option"):b==="precision"?((!Number.isSafeInteger(k)||k<0||k>16)&&o("Unsupported indicator option"),E=k):(!["overlay","dynamic_requests"].includes(b)||typeof k!="boolean")&&o("Unsupported indicator option"),L.add(b),b==="dynamic_requests"&&(_e=k)}L.has("title")||o("Only indicator declarations are supported");let q=t.length,O=i=>Array(q).fill(i),F=new Map;for(let i of bt)F.set(i,t.map(a=>Oe(a[i])));F.set("hl2",t.map(i=>(i.high+i.low)/2)),F.set("hlc3",t.map(i=>(i.high+i.low+i.close)/3)),F.set("ohlc4",t.map(i=>(i.open+i.high+i.low+i.close)/4)),F.set("bar_index",t.map((i,a)=>a)),F.set("time",t.map(i=>i.openTime));let fe=i=>t.map((a,P)=>P?Math.max(a.high-a.low,Math.abs(a.high-t[P-1].close),Math.abs(a.low-t[P-1].close)):i?a.high-a.low:NaN),K=t.map(i=>Number.isSafeInteger(i.openTime)&&i.openTime%864e5===0);function U(i,a=K){let P=NaN,b=NaN,k=!1;return i.map((I,N)=>{let T=Oe(I),f=Oe(t[N].volume),C=a[N];if(Number.isNaN(T))return NaN;if(C===!0||typeof C=="number"&&ie(C)&&C!==0)P=T*f,b=f,k=!0;else if(k)P+=T*f,b+=f;else return NaN;return Oe(P/b)})}let ne=new Map,he=[],oe=[],G=new Map,X=new Map,me=new Map,Ne=new Map,ge=new Map,We=new Map,Ee=new Map,Ve=0,Ye=new Map;function Be(i,a=0,P={left:512}){(!i||a>24||--P.left<0)&&o("Context expression exceeds limit");let b=k=>Be(k,a+1,P);if(i.type==="Identifier"&&[...bt,"hl2","hlc3","ohlc4","bar_index"].includes(i.name))return i.name;if(i.type==="Identifier"&&Ye.has(i.name))return"("+b(Ye.get(i.name))+")";if(i.type==="Literal"&&ie(i.value)&&typeof i.value=="number")return String(i.value);if(i.type==="UnaryExpression"&&["+","-"].includes(i.operator))return"("+i.operator+b(i.argument)+")";if(i.type==="BinaryExpression"&&["+","-","*","/","%"].includes(i.operator))return"("+b(i.left)+i.operator+b(i.right)+")";if(i.type==="MemberExpression"&&i.computed&&Number.isInteger(ye(i.property))&&i.property.value>=0&&i.property.value<=2e3)return"("+b(i.object)+")["+i.property.value+"]";if(i.type==="CallExpression"&&["ta.sma","ta.ema","ta.rma","ta.wma","ta.stdev","ta.rsi","ta.change","ta.atr","ta.roc","ta.cci","ta.highest","ta.lowest","ta.stoch","ta.vwma","ta.variance","ta.dev","ta.linreg","ta.mom","ta.cum","math.sum","math.abs","math.sqrt","math.log","math.min","math.max","math.avg","math.pow","nz"].includes(Ie(i.callee)))return Ie(i.callee)+"("+i.arguments.map(b).join(",")+")";o("Unsupported higher timeframe expression; use numeric OHLCV and supported TA")}function Ze(i,a){(!Number.isSafeInteger(l)||l<=0||i<=l||i%l||t.some((C,B)=>C.openTime%l||B&&C.openTime!==t[B-1].openTime+l))&&o("Higher timeframe requires aligned continuous base bars and a larger divisible interval");let P=Be(a),b=i+":"+P;if(ne.has(b))return ne.get(b);let k=null,I=[],N=[];for(let C of t){let B=C.openTime,$=Math.floor(B/i)*i;!k||k.openTime!==$?k={openTime:$,first:B,open:C.open,high:C.high,low:C.low,close:C.close,volume:C.volume}:(k.high=Math.max(k.high,C.high),k.low=Math.min(k.low,C.low),k.close=C.close,k.volume+=C.volume),k.first===$&&B+l===$+i&&B+l<=m&&I.push({...k}),N.push(I.length-1)}let T=I.length?ot("//@version="+ae[1]+`
indicator("Higher context")
plot(`+P+")",I,{interval:i,now:m}).plots[0].points.map(C=>C.value===null?NaN:C.value):[],f=N.map(C=>C<0?NaN:T[C]);return ne.set(b,f),f}function lt(i,a,P){(!Number.isSafeInteger(l)||l<=0||a<l||a%l||t.some($=>$.openTime%l))&&o("Unsupported external timeframe alignment");let b=x.filter($=>$.symbol===i&&$.interval===a);b.length!==1&&o("External market context not supplied");let k=b[0].candles;(!Array.isArray(k)||!k.length||k.length>2e3||k.some(($,D)=>!Number.isSafeInteger($.openTime)||$.openTime%a||D&&$.openTime!==k[D-1].openTime+a||bt.some(r=>!ie($[r]))))&&o("Invalid external market context");let I=Be(P),N="external:"+JSON.stringify([i,a,I]);if(ne.has(N))return ne.get(N);let T=k.filter($=>$.openTime+a<=m),f=T.length?ot("//@version="+ae[1]+`
indicator("External context")
plot(`+I+")",T,{interval:a,now:m}).plots[0].points.map($=>$.value===null?NaN:$.value):[],C=-1,B=t.map($=>{let D=Math.min(m,$.openTime+l);for(;C+1<T.length&&T[C+1].openTime+a<=D;)C++;return C<0||D>=T[C].openTime+2*a?NaN:f[C]});return ne.set(N,B),B}function ht(i,a,P){(!Number.isSafeInteger(l)||!Number.isSafeInteger(a)||a>=l||l%a||t.some($=>$.openTime%l))&&o("Invalid lower timeframe alignment");let b=x.filter($=>$.symbol===i&&$.interval===a);b.length!==1&&o("Lower timeframe context not supplied");let k=b[0].candles;(!Array.isArray(k)||!k.length||k.length>2e3||k.some(($,D)=>!Number.isSafeInteger($.openTime)||$.openTime%a||D&&$.openTime!==k[D-1].openTime+a||bt.some(r=>!ie($[r]))))&&o("Invalid lower timeframe context");let I=Be(P),N="lower:"+JSON.stringify([i,a,I]);if(ne.has(N))return ne.get(N);let T=k.filter($=>$.openTime+a<=m),f=T.length?ot("//@version="+ae[1]+`
indicator("Lower context")
plot(`+I+")",T,{interval:a,now:m}).plots[0].points.map($=>$.value===null?NaN:$.value):[],C=0,B=t.map($=>{let D=Math.min(m,$.openTime+l),r=[];for(;C<T.length&&T[C].openTime<$.openTime;)C++;for(;C<T.length&&T[C].openTime+a<=D;)r.push(f[C++]),r.length>2e3&&o("Intrabar capacity exceeded");return r});return Ve+=B.reduce(($,D)=>$+D.length,0),Ve>262144&&o("Collection history budget exceeded"),ne.set(N,B),B}let Me={1:6e4,5:3e5,15:9e5,30:18e5,60:36e5,240:144e5,D:864e5,"1D":864e5};function Pe(i,a){i.length!==3&&o("Only explicit lower timeframe requests supported");let P=Te(i[0],"symbol"),b=Te(i[1],"timeframe"),k=new Map;return P.map((I,N)=>{let T=I??w,f=b[N],C=Me[f],B=JSON.stringify([T,C]);return(!T||!Object.hasOwn(Me,f))&&o("Unknown lower timeframe context"),k.has(B)||(k.size>=4&&o("Context selector exceeds four contexts"),k.set(B,ht(T,C,a))),k.get(B)[N]})}function Te(i,a,P=0){if((P>12||!i)&&o("Context selector complexity exceeded"),a==="symbol"&&Le(i)==="syminfo.tickerid")return O(null);if(i.type==="Literal"&&typeof i.value=="string"&&i.value.length<=120&&i.value)return O(i.value);if(i.type==="Identifier"&&Ee.has(i.name)){let b=Ee.get(i.name);return b.kind!==a&&o("Wrong context input type"),O(b.value)}if(i.type==="ConditionalExpression"&&_e){let b=pe(i.test,{stateful:!1}),k=Te(i.consequent,a,P+1),I=Te(i.alternate,a,P+1);return b.map((N,T)=>Ae(N)?k[T]:I[T])}o("Unsupported context selector")}let mt=0;function pe(i,{stateful:a=!0,depth:P=0,scope:b=F,funcs:k=G,active:I=null}={}){(!i||++mt>512||P>32)&&o("Unsupported expression complexity");let N=(n,s=a,u=I)=>pe(n,{stateful:s,depth:P+1,scope:b,funcs:k,active:u});if(i.type==="Literal"){if(i.kind==="na")return O(NaN);if(typeof i.value=="number"&&ie(i.value)||typeof i.value=="boolean"||typeof i.value=="string"&&i.value.length<=120)return O(i.value);o("Unsupported literal")}if(i.type==="Identifier")return b.has(i.name)||o("Unknown identifier: "+i.name),b.get(i.name);if(i.type==="MemberExpression"&&!i.computed){let n=ge.get(z(i.object));if(n&&b===F){let u=n.fields.get(z(i.property));return u||o("Unknown object field"),u}let s=b.get(z(i.object)+"."+z(i.property));if(s)return s}if(Le(i)==="ta.vwap")return a||o("Conditionally evaluated TA unsupported"),U(F.get("hlc3"));if(Le(i)==="ta.tr")return a||o("Conditionally evaluated TA unsupported"),fe(!1);if(i.type==="MemberExpression"&&i.computed){let n=ye(i.property);(!Number.isInteger(n)||n<0||n>2e3)&&o("Only literal history offsets supported");let s=N(i.object,a,null);return s.map((u,d)=>d>=n?s[d-n]:NaN)}if(i.type==="UnaryExpression"){let n=N(i.argument);if(i.operator==="-")return n.map(s=>-Oe(s));if(i.operator==="+")return n.map(Oe);if(i.operator==="not")return n.map((s,u)=>I&&!I[u]?!1:!Ae(s));o("Unsupported unary operator")}if(i.type==="BinaryExpression"){Object.hasOwn(et,i.operator)||o("Unsupported operator");let n=N(i.left),s=N(i.right,!["and","or"].includes(i.operator)&&a);return n.map((u,d)=>I&&!I[d]?NaN:et[i.operator](u,s[d]))}if(i.type==="SwitchExpression"){let n=i.discriminant?N(i.discriminant):null,s=i.cases;(!s.length||s.length>16||s.some((d,y)=>d.test===null&&y!==s.length-1))&&o("Invalid switch cases");let u=s.map(d=>({test:d.test?N(d.test,!1):null,value:N(d.consequent,!1)}));return Array.from({length:q},(d,y)=>{for(let A of u)if(!A.test||(n?et["=="](n[y],A.test[y]):Ae(A.test[y])))return A.value[y];return NaN})}if(i.type==="ConditionalExpression"){let n=N(i.test),s=n.map((A,Y)=>(!I||I[Y])&&Ae(A)),u=n.map((A,Y)=>(!I||I[Y])&&!Ae(A)),d=N(i.consequent,!1,s),y=N(i.alternate,!1,u);return n.map((A,Y)=>I&&!I[Y]?NaN:s[Y]?d[Y]:y[Y])}i.type!=="CallExpression"&&o("Unsupported expression "+i.type);let T=Ie(i.callee),f=i.arguments;if(i.callee?.type==="MemberExpression"&&!i.callee.computed&&ge.has(z(i.callee.object))){(b!==F||f.length)&&o("Unsupported object method arguments");let n=ge.get(z(i.callee.object)),s=We.get(n.type+"."+z(i.callee.property));s||o("Unknown numeric object method");let u=new Map(s.scope);for(let[d,y]of n.fields)u.set(s.receiver+"."+d,y);return pe(s.body,{stateful:a,depth:P+1,scope:u,funcs:s.funcs,active:I})}if(k.has(T))return M(k.get(T),f,{stateful:a,depth:P,scope:b,funcs:k,active:I},!1);if(T==="request.security"){let n=Me;(!a||b!==F||f.length!==3)&&o("Only explicit offline numeric contexts with default lookahead_off are supported");let s=Te(f[0],"symbol"),u=Te(f[1],"timeframe"),d=new Map;return s.map((y,A)=>{let Y=u[A];Object.hasOwn(n,Y)||o("Unsupported context timeframe");let v=JSON.stringify([y,Y]);if(!d.has(v)){d.size>=4&&o("Context selector exceeds four contexts");let _=n[Y];d.set(v,_<l?ht(y??w,_,f[2]).map(te=>te.length?te.at(-1):NaN):y===null||y===w?_===l?(Be(f[2]),N(f[2])):Ze(_,f[2]):lt(y,_,f[2]))}return d.get(v)[A]})}let C=z(i.callee?.object),B=z(i.callee?.property);if(C&&X.has(b===F?C:b.get("@ref:"+C))&&["size","get","sum","avg","min","max","first","last"].includes(B))return pe({type:"CallExpression",callee:{type:"MemberExpression",object:{type:"Identifier",name:"array"},property:{type:"Identifier",name:B},computed:!1},arguments:[{type:"Identifier",name:C},...f]},{stateful:a,depth:P+1,scope:b,funcs:k,active:I});if(T?.startsWith("map.")||T?.startsWith("matrix.")){a||o("Collection reads require unconditional evaluation");let n=me.get(b===F?z(f[0]):b.get("@ref:"+z(f[0]))),[s,u]=T.split(".");if((!n||n.ns!==s)&&o("Unknown collection"),s==="map"){if(u==="size"&&f.length===1)return n.snapshots.map(y=>y.size);(!["get","contains"].includes(u)||f.length!==2)&&o("Unsupported map read");let d=N(f[1]);return d.some(y=>!qe(n.keyType,y)||typeof y=="number"&&!ie(y))&&o("Invalid map key"),n.snapshots.map((y,A)=>{let Y=d[A];if(u==="contains")return y.has(Y);if(y.has(Y))return y.get(Y);if(["float","int"].includes(n.valueType))return NaN;if(n.valueType==="bool"&&ae[1]==="6")return!1;o("Missing nonnumeric map value")})}if(u==="rows"&&f.length===1)return O(n.rows);if(u==="columns"&&f.length===1)return O(n.cols);if(u==="get"&&f.length===3){let d=N(f[1]),y=N(f[2]);return n.snapshots.map((A,Y)=>{let v=d[Y],_=y[Y];return(!Number.isSafeInteger(v)||!Number.isSafeInteger(_)||v<0||v>=n.rows||_<0||_>=n.cols)&&o("Matrix index out of bounds"),A[v*n.cols+_]})}if(["sum","avg","min","max"].includes(u)&&f.length===1&&["float","int"].includes(n.valueType))return n.snapshots.map(d=>{let y=d.filter(ie);if(!y.length)return NaN;if(u==="min"||u==="max")return Math[u](...y);let A=y.reduce((Y,v)=>Y+v,0);return u==="avg"?A/y.length:A});o("Unsupported matrix read")}if(T?.startsWith("array.")){!a&&!I&&o("Array reads require a conditional mask or unconditional evaluation");let n=X.get(b===F?z(f[0]):b.get("@ref:"+z(f[0]))),s=T.slice(6);n||o("Unknown array");let{snapshots:u,type:d}=n,y=s==="get"&&f.length===2?N(f[1]):null;return!y&&(f.length!==1||!["size","sum","avg","min","max","first","last"].includes(s))&&o("Unsupported numeric array read"),u.map((A,Y)=>{if(I&&!I[Y])return NaN;if(s==="size")return A.length;if(s==="get"){let _=y[Y];return(!Number.isSafeInteger(_)||_<0||_>=A.length)&&o("Array index out of bounds"),A[_]}if(s==="first"||s==="last")return A.length||o("Empty array access"),s==="first"?A[0]:A.at(-1);["int","float"].includes(d)||o("Numeric array operation requires numeric elements");let v=A.filter(ie);if(!v.length)return NaN;if(s==="sum"||s==="avg"){let _=v.reduce((te,se)=>te+se,0);return s==="sum"?_:_/v.length}return s==="min"?Math.min(...v):Math.max(...v)})}if(T==="str.tostring"&&f.length===1)return N(f[0]).map(n=>typeof n=="number"?ie(n)?String(n):"NaN":String(n));if(T==="str.length"&&f.length===1)return N(f[0]).map((n,s)=>I&&!I[s]?NaN:(typeof n!="string"&&o("String required"),n.length));if(["int","float"].includes(T)&&f.length===1)return N(f[0]).map((n,s)=>I&&!I[s]?NaN:(typeof n!="number"&&o("Numeric cast requires number"),T==="int"?Math.trunc(n):n));if(T==="input.source"){let n=z(f[0]);if((![...bt,"hl2","hlc3","ohlc4"].includes(n)||f.length>2)&&o("Input source requires a built-in OHLCV source"),f.length===2){let u=f[1];typeof ye(u.type==="AssignmentExpression"&&u.operator==="="&&z(u.left)==="title"?u.right:u)!="string"&&o("Invalid input source title")}return F.get(n)}if(["input.int","input.float","input.bool"].includes(T)){let n=ye(f[0]);(T==="input.bool"?typeof n!="boolean":!ie(n)||T==="input.int"&&!Number.isInteger(n))&&o("Invalid input default");let s=new Set;for(let u of f.slice(1)){if(u.type==="Literal"&&typeof u.value=="string"&&!s.has("title")){s.add("title");continue}(u.type!=="AssignmentExpression"||u.operator!=="=")&&o("Unsupported input option");let d=z(u.left),y=ye(u.right);(s.has(d)||!["title","minval","maxval","step","group","inline","tooltip","confirm"].includes(d)||(d==="confirm"?typeof y!="boolean":["title","group","inline","tooltip"].includes(d)?typeof y!="string"||y.length>240:!ie(y)))&&o("Unsupported input option"),s.add(d),(d==="minval"&&n<y||d==="maxval"&&n>y||d==="step"&&y<=0)&&o("Invalid input range")}return O(n)}if(T==="na"&&f.length===1)return N(f[0]).map(n=>typeof n=="number"&&!ie(n));if(T==="nz"&&(f.length===1||f.length===2)){let n=N(f[0]),s=f.length===2?N(f[1]):O(0);return n.map((u,d)=>ie(u)?u:Oe(s[d]))}let $={abs:Math.abs,sqrt:Math.sqrt,log:Math.log,log10:Math.log10,exp:Math.exp,ceil:Math.ceil,floor:Math.floor,round:Math.round,sign:Math.sign,sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan};if(T?.startsWith("math.")&&Object.hasOwn($,T.slice(5))&&f.length===1)return N(f[0]).map(n=>Oe($[T.slice(5)](Oe(n))));if(["math.min","math.max","math.avg","math.pow"].includes(T)){(f.length<2||f.length>16||T==="math.pow"&&f.length!==2)&&o("Invalid math argument count");let n=f.map(s=>N(s));return Array.from({length:q},(s,u)=>{let d=n.map(y=>Oe(y[u]));return d.every(ie)?Oe(T==="math.avg"?d.reduce((y,A)=>y+A,0)/d.length:Math[T.slice(5)](...d)):NaN})}(!T?.startsWith("ta.")&&T!=="math.sum"||!a)&&o("Unsupported or conditionally evaluated call: "+T);let D=T.slice(T==="math.sum"?5:3);if(D==="vwap"&&(f.length===1||f.length===2)&&f.every(n=>n.type!=="AssignmentExpression"||["source","anchor"].includes(z(n.left)))){let n=d=>f.find(y=>y.type==="AssignmentExpression"&&z(y.left)===d)?.right,s=n("source")??f.find(d=>d.type!=="AssignmentExpression"),u=n("anchor")??(f.length===2&&f[1].type!=="AssignmentExpression"?f[1]:null);return(!s||f.length===2&&!u)&&o("Unsupported TA function: "+T),U(N(s),u?N(u):K)}if(["cross","crossover","crossunder"].includes(D)&&f.length===2){let n=N(f[0]),s=N(f[1]);return n.map((u,d)=>d>0&&Ce(u,s[d])&&Ce(n[d-1],s[d-1])&&(D!=="crossunder"&&u>s[d]&&n[d-1]<=s[d-1]||D!=="crossover"&&u<s[d]&&n[d-1]>=s[d-1]))}if(D==="barssince"&&f.length===1){let n=NaN;return N(f[0]).map(s=>(n=Ae(s)?0:n+1,n))}if(D==="valuewhen"&&f.length===3){let n=ye(f[2]);(!Number.isSafeInteger(n)||n<0||n>499)&&o("Valuewhen requires bounded literal occurrence");let s=N(f[0]),u=N(f[1]),d=[];return s.map((y,A)=>(Ae(y)&&(d.push(Oe(u[A])),d.length>n+1&&d.shift()),d.length>n?d[d.length-1-n]:NaN))}function r(n){let s=N(n),u=Gt(s[0]);return s.every(d=>d===u)||o("Dynamic length unsupported"),u}if(D==="atr"&&f.length===1)return tt(fe(!0),r(f[0]),"rma");if(D==="tr"&&f.length===1){let n=ye(f[0]);return typeof n!="boolean"&&o("True range requires literal boolean"),fe(n)}if(D==="change"&&f.length===1){let n=N(f[0]);return n.map((s,u)=>u&&Ce(s,n[u-1])?s-n[u-1]:NaN)}if(D==="cum"&&f.length===1){let n=N(f[0]),s=0,u=n.findIndex(ie);return u>=0&&n.slice(u).some(d=>!ie(d))&&o("Cumulative source contains internal NA"),n.map(d=>ie(d)?s+=d:NaN)}function h(n,s,u){let d=n.findIndex(ie);return d>=0&&n.slice(d).some(y=>!ie(y))&&o("Window source contains internal NA"),n.map((y,A)=>{if(A+1<s)return NaN;let Y=n.slice(A+1-s,A+1);return Y.every(ie)?u(Y,A):NaN})}if(D==="stoch"&&f.length===4){let n=N(f[0]),s=N(f[1]),u=N(f[2]),d=r(f[3]),y=h(s,d,Y=>Math.max(...Y)),A=h(u,d,Y=>Math.min(...Y));return n.some(Y=>!ie(Y))&&o("Stochastic source contains NA"),n.map((Y,v)=>Ce(y[v],A[v])&&y[v]!==A[v]?100*(Y-A[v])/(y[v]-A[v]):NaN)}if(D==="linreg"&&f.length===3){let n=N(f[0]),s=r(f[1]),u=ye(f[2]);(s<2||!Number.isSafeInteger(u)||Math.abs(u)>500)&&o("Invalid linear regression length or offset");let d=(s-1)/2,y=s*(s*s-1)/12;return h(n,s,A=>{let Y=A.reduce((_,te)=>_+te,0)/s,v=A.reduce((_,te,se)=>_+(se-d)*(te-Y),0)/y;return Y+v*(s-1-u-d)})}if(["highest","lowest"].includes(D)&&f.length===1)return h(F.get(D==="highest"?"high":"low"),r(f[0]),n=>D==="highest"?Math.max(...n):Math.min(...n));(!["sma","ema","rma","wma","stdev","rsi","change","roc","cci","highest","lowest","sum","variance","dev","vwma","mom"].includes(D)||f.length!==2||D==="sum"&&T!=="math.sum")&&o("Unsupported TA function: "+T);let p=N(f[0]),g=r(f[1]);if(D==="sum")return h(p,g,n=>n.reduce((s,u)=>s+u,0));if(D==="variance"||D==="dev")return h(p,g,n=>{let s=n.reduce((u,d)=>u+d,0)/g;return n.reduce((u,d)=>u+(D==="variance"?(d-s)**2:Math.abs(d-s)),0)/g});if(D==="vwma")return h(p,g,(n,s)=>{let u=t.slice(s+1-g,s+1).map(y=>y.volume),d=u.reduce((y,A)=>y+A,0);return d>0?n.reduce((y,A,Y)=>y+A*u[Y],0)/d:NaN});if(D==="mom")return p.map((n,s)=>s>=g&&Ce(n,p[s-g])?n-p[s-g]:NaN);if(D==="change")return p.map((n,s)=>s>=g&&Ce(n,p[s-g])?n-p[s-g]:NaN);if(D==="roc")return p.map((n,s)=>s>=g&&Ce(n,p[s-g])&&p[s-g]!==0?100*(n/p[s-g]-1):NaN);if(D==="highest"||D==="lowest")return h(p,g,n=>D==="highest"?Math.max(...n):Math.min(...n));if(D==="cci")return h(p,g,n=>{let s=n.reduce((d,y)=>d+y,0)/g,u=n.reduce((d,y)=>d+Math.abs(y-s),0)/g;return u?(n.at(-1)-s)/(.015*u):NaN});if(D==="rsi"){let n=p.findIndex(ie);n>=0&&p.slice(n).some(y=>!ie(y))&&o("RSI source contains internal NA");let s=p.map((y,A)=>A&&Ce(y,p[A-1])?y-p[A-1]:NaN),u=tt(s.map(y=>Math.max(y,0)),g,"rma"),d=tt(s.map(y=>Math.max(-y,0)),g,"rma");return u.map((y,A)=>Ce(y,d[A])?d[A]===0?y===0?NaN:100:100-100/(1+y/d[A]):NaN)}return tt(p,g,D)}let je=[];function M(i,a,P,b){a.length!==i.params.length&&o("Function argument count mismatch");let k=new Map(i.scope);i.params.forEach((f,C)=>{let B=a[C],$=z(B),D=P.scope.get("@ref:"+$)??(P.scope===F&&(X.has($)||me.has($))?$:null);if(D)i.paramTypes?.[C]&&o("Scalar parameter cannot receive reference"),k.delete(f),k.set("@ref:"+f,D);else{let r=pe(B,{...P,depth:P.depth+1});i.paramTypes?.[C]&&r.some(h=>!qe(i.paramTypes[C],h))&&o("Function argument type mismatch"),k.set(f,r)}});let I=new Set(i.params),N={stateful:P.stateful,depth:P.depth+1,scope:k,funcs:i.funcs,active:P.active},T=i.body;if(T.type==="BlockStatement"){let f=T.body;(!f.length||f.length>16)&&o("Function block limit");for(let C of f.slice(0,-1)){let B=z(C.id);(C.type!=="VariableDeclaration"||C.kind!=="let"||C.typeAnnotation||!B||I.has(B)||V.has(B))&&o("Only immutable local function declarations supported"),k.set(B,pe(C.init,N)),I.add(B)}f.at(-1).type!=="ExpressionStatement"&&o("Function requires final expression"),T=f.at(-1).expression}return T.type==="ArrayExpression"?((!b||T.elements.length<2||T.elements.length>8)&&o("Function tuple must be destructured"),T.elements.map(f=>pe(f,N))):(b&&o("Function did not return a tuple"),pe(T,N))}let V=new Set(["indicator","strategy","plot","hline","color","line","box","label","table","fill","position","barstate","runtime","str","int","float","alertcondition","na","nz","ta","math","input","request","syminfo","barmerge","array","map","matrix"]);function ce(i,a,P){let b=z(i.id),k=i.init.arguments,I=i.kind==="var",N=Ie(i.init.callee),T=N==="array.new"?i.init.typeArguments?.[0]?.name:N.slice(10);(!b||F.has(b)||G.has(b)||X.has(b)||me.has(b)||Ne.has(b)||ge.has(b)||Ee.has(b)||ke.has(b)||de.has(b)||V.has(b)||i.typeAnnotation&&(i.typeAnnotation.name!=="array"||i.typeAnnotation.arguments?.length!==1||i.typeAnnotation.arguments[0].name!==T)||X.size>=4||k.length>2)&&o("Invalid numeric array declaration"),(!dt.includes(T)||N==="array.new"&&i.init.typeArguments?.length!==1)&&o("Unsupported array element type");let f=k.length?ye(k[0]):0;(!Number.isSafeInteger(f)||f<0||f>512)&&o("Array initial size exceeds limit");let C=k.length===2?pe(k[1]):O(T==="bool"?!1:T==="string"?"":NaN);(C.some(p=>!qe(T,p))||f&&k.length<2&&["bool","string"].includes(T))&&o("Array initial value requires explicit supported type");let B=[],$=new Set([b]),D=P;for(;D+1<a.length;){let p=a[D+1],g=p.type==="IfStatement";if(p.type==="VariableDeclaration"&&p.kind==="let"&&!p.typeAnnotation&&$.has(z(p.init))){let v=z(p.id);(!v||$.has(v)||F.has(v)||G.has(v)||X.has(v)||me.has(v)||Ne.has(v)||ge.has(v)||Ee.has(v)||ke.has(v)||de.has(v)||V.has(v)||$.size>=8)&&o("Invalid array alias"),$.add(v),D++;continue}let n=g?p.consequent?.body?.[0]?.expression:p.expression,s=Ie(n?.callee),u=n?.arguments??[];if(!s?.startsWith("array.")||!$.has(z(u[0])))break;let d=null;if(g){let v=p.test,_=v?.left;(p.alternate||p.consequent.body.length!==1||v?.type!=="BinaryExpression"||![">",">=","<","<=","==","!="].includes(v.operator)||Ie(_?.callee)!=="array.size"||_.arguments.length!==1||!$.has(z(_.arguments[0])))&&o("Unsupported array mutation condition");let te=pe(v.right);te.some(se=>!Number.isSafeInteger(se)||se<0||se>512)&&o("Array condition bound"),d=(se,re)=>et[v.operator](se.length,te[re])}let y=s.slice(6),A={push:2,unshift:2,pop:1,shift:1,clear:1,set:3,remove:2,insert:3,reverse:1};(!Object.hasOwn(A,y)||u.length!==A[y]||B.length>=16)&&o("Unsupported array mutation");let Y=u.slice(1).map(v=>pe(v));Y.some((v,_)=>v.some(te=>!qe(["set","remove","insert"].includes(y)&&_===0?"int":T,te)))&&o("Invalid array argument type"),B.push({kind:y,inputs:Y,condition:d}),D++}let r=[],h=[];for(let p=0;p<q;p++){(!I||p===0)&&(r=Array(f).fill(C[p]));for(let{kind:g,inputs:n,condition:s}of B){if(s&&!s(r,p))continue;let u=n[0]?.[p],d=n[1]?.[p];["set","remove","insert"].includes(g)&&(!Number.isSafeInteger(u)||u<0||u>r.length||g!=="insert"&&u===r.length)&&o("Array index out of bounds"),(g==="pop"||g==="shift")&&!r.length&&o("Empty array access"),g==="push"?r.push(u):g==="unshift"?r.unshift(u):g==="pop"?r.pop():g==="shift"?r.shift():g==="clear"?r.length=0:g==="set"?r[u]=d:g==="remove"?r.splice(u,1):g==="insert"?r.splice(u,0,d):g==="reverse"&&r.reverse(),r.length>512&&o("Array capacity exceeded")}Ve+=r.length,Ve>262144&&o("Array history budget exceeded"),h.push(r.slice())}for(let p of $)X.set(p,{type:T,snapshots:h});return D}function J(i,a,P){let b=z(i.id),k=i.init,I=Ie(k.callee).split(".")[0],N=k.arguments,T=k.typeArguments?.map(n=>n.name)??[],f=I==="map"?T[0]:null,C=T.at(-1);(!b||F.has(b)||G.has(b)||X.has(b)||me.has(b)||Ne.has(b)||ge.has(b)||Ee.has(b)||ke.has(b)||de.has(b)||V.has(b)||i.typeAnnotation||me.size>=4||T.length!==(I==="map"?2:1)||!dt.includes(C)||I==="map"&&!["int","string"].includes(f))&&o("Unsupported collection declaration");let B=0,$=0,D=null;I==="map"?N.length&&o("Map constructor takes no arguments"):((N.length<2||N.length>3)&&o("Matrix constructor requires dimensions"),B=ye(N[0]),$=ye(N[1]),(![B,$].every(n=>Number.isSafeInteger(n)&&n>=1&&n<=32)||B*$>512)&&o("Matrix shape exceeds limit"),D=N.length===3?pe(N[2]):O(NaN),D.some(n=>!qe(C,n))&&o("Invalid matrix element type"));let r=P,h=[];for(;r+1<a.length;){let n=a[r+1].expression,s=Ie(n?.callee),u=n?.arguments??[];if(!s?.startsWith(I+".")||z(u[0])!==b)break;let d=s.slice(I.length+1),y=I==="map"?{put:3,remove:2,clear:1}:{set:4,fill:2};(!Object.hasOwn(y,d)||u.length!==y[d]||h.length>=16)&&o("Unsupported collection mutation");let A=null,Y;I==="map"&&d!=="clear"?(A=pe(u[1]),A.some(v=>!qe(f,v)||typeof v=="number"&&!ie(v))&&o("Invalid map key"),Y=u.slice(2).map(v=>pe(v))):Y=u.slice(1).map(v=>pe(v)),Y.some((v,_)=>v.some(te=>!qe(I==="matrix"&&d==="set"&&_<2?"int":C,te)))&&o("Invalid collection argument type"),h.push({kind:d,key:A,inputs:Y}),r++}let p,g=[];for(let n=0;n<q;n++){(i.kind!=="var"||n===0)&&(p=I==="map"?new Map:Array(B*$).fill(D[n]));for(let{kind:s,key:u,inputs:d}of h){let y=d[0]?.[n],A=d[1]?.[n],Y=d[2]?.[n];I==="map"?(s==="put"?p.set(u[n],y):s==="remove"?p.delete(u[n]):p.clear(),p.size>512&&o("Map capacity exceeded")):s==="fill"?p.fill(y):((!Number.isSafeInteger(y)||!Number.isSafeInteger(A)||y<0||y>=B||A<0||A>=$)&&o("Matrix index out of bounds"),p[y*$+A]=Y)}Ve+=I==="map"?p.size:p.length,Ve>262144&&o("Collection history budget exceeded"),g.push(I==="map"?new Map(p):p.slice())}return me.set(b,{ns:I,rows:B,cols:$,snapshots:g,keyType:f,valueType:C}),r}function le(i){let a=i.id.map(z),P=i.init,b=Ie(P?.callee),k=P?.arguments??[];if((a.length<2||a.length>8||new Set(a.filter(B=>B!=="_")).size!==a.filter(B=>B!=="_").length||a.some(B=>!B||B!=="_"&&(F.has(B)||G.has(B)||X.has(B)||me.has(B)||Ne.has(B)||ge.has(B)||Ee.has(B)||ke.has(B)||de.has(B)||V.has(B))))&&o("Invalid tuple declaration"),P.type==="CallExpression"&&G.has(b)){let B=M(G.get(b),k,{stateful:!0,depth:0,scope:F,funcs:G},!0);B.length!==a.length&&o("Tuple arity mismatch"),a.forEach(($,D)=>{$!=="_"&&F.set($,B[D])});return}(a.length!==3||P.type!=="CallExpression"||!["ta.bb","ta.macd"].includes(b)||k.length!==(b==="ta.bb"?3:4))&&o("Unsupported tuple function");let I=pe(k[0]),N=B=>{let $=pe(B),D=Gt($[0]);return $.some(r=>r!==D)&&o("Dynamic length unsupported"),D},T=N(k[1]),f=I.findIndex(ie);f>=0&&I.slice(f).some(B=>!ie(B))&&o("Tuple source contains internal NA");let C;if(b==="ta.bb"){let B=pe(k[2]),$=B[0];(!ie($)||$<=0||$>100||B.some(h=>h!==$))&&o("Invalid Bollinger multiplier");let D=tt(I,T,"sma"),r=tt(I,T,"stdev");C=[D,D.map((h,p)=>h+$*r[p]),D.map((h,p)=>h-$*r[p])]}else{let B=N(k[2]),$=N(k[3]);B<=T&&o("MACD requires slow length above fast length");let D=tt(I,T,"ema"),r=tt(I,B,"ema"),h=D.map((g,n)=>g-r[n]),p=tt(h,$,"ema");C=[h,p,h.map((g,n)=>g-p[n])]}a.forEach((B,$)=>{B!=="_"&&F.set(B,C[$])})}function Fe(i,a){let P=new Map;for(let r of i){let h=z(r.id),p=["var","varip"].includes(r.kind),g=r.init?.kind==="na"&&p&&r.typeAnnotation?.name==="float",n=g?NaN:ye(r.init);r.kind==="varip"&&(!Number.isSafeInteger(l)||t.some(s=>s.openTime+l>m))&&o("varip requires elapsed historical bars; intrabar state unavailable"),(!h||P.has(h)||F.has(h)||G.has(h)||X.has(h)||me.has(h)||Ne.has(h)||ge.has(h)||Ee.has(h)||ke.has(h)||de.has(h)||V.has(h)||!ie(n)&&!g||r.typeAnnotation&&!["float","int"].includes(r.typeAnnotation.name)||r.typeAnnotation?.name==="int"&&!Number.isSafeInteger(n))&&o("Invalid numeric accumulator"),P.set(h,{persistent:p,init:n,integer:r.typeAnnotation?.name==="int"})}let b=0,k=new Set,I=new Set;function N(r,h=0){if((!r||++b>128||h>24)&&o("Accumulator expression exceeds limit"),r.type==="Identifier"&&P.has(r.name))return(p,g)=>g.get(r.name);if(r.type==="Identifier"&&(k.has(r.name)||I.has(r.name)))return(p,g,n)=>n.get(r.name);if(r.type==="Identifier"&&F.has(r.name)){let p=F.get(r.name);return g=>p[g]}if(r.type==="Literal"&&(ie(r.value)||typeof r.value=="boolean"))return()=>r.value;if(r.type==="Literal"&&r.kind==="na")return()=>NaN;if(r.type==="MemberExpression"&&r.computed){let p=z(r.object),g=k.has(z(r.property)),n=g?null:ye(r.property);if(!g&&(!Number.isInteger(n)||n<0||n>2e3)&&o("Invalid accumulator history"),P.has(p))return(!P.get(p).persistent||g||n<1)&&o("Only positive literal persistent-state history supported"),(u,d,y,A)=>u>=n?A.get(p)[u-n]:NaN;F.has(p)||o("Unknown history series");let s=F.get(p);return(u,d,y)=>{let A=g?y.get(z(r.property)):n;return(!Number.isSafeInteger(A)||A<0||A>2e3)&&o("Invalid history offset"),u>=A?s[u-A]:NaN}}if(r.type==="BinaryExpression"&&Object.hasOwn(et,r.operator)){let p=N(r.left,h+1),g=N(r.right,h+1);return(n,s,u,d)=>et[r.operator](p(n,s,u,d),g(n,s,u,d))}if(r.type==="ConditionalExpression"){let p=N(r.test,h+1),g=N(r.consequent,h+1),n=N(r.alternate,h+1);return(s,u,d,y)=>Ae(p(s,u,d,y))?g(s,u,d,y):n(s,u,d,y)}if(r.type==="UnaryExpression"&&["-","+","not"].includes(r.operator)){let p=N(r.argument,h+1);return(g,n,s,u)=>{let d=p(g,n,s,u);return r.operator==="not"?!Ae(d):r.operator==="-"?-Oe(d):Oe(d)}}if(r.type==="CallExpression"&&z(r.callee)==="na"&&r.arguments.length===1){let p=N(r.arguments[0],h+1);return(g,n,s,u)=>{let d=p(g,n,s,u);return typeof d=="number"&&!ie(d)}}if(r.type==="CallExpression"&&z(r.callee)==="nz"&&[1,2].includes(r.arguments.length)){let p=N(r.arguments[0],h+1),g=r.arguments.length===2?N(r.arguments[1],h+1):()=>0;return(n,s,u,d)=>{let y=p(n,s,u,d);return ie(y)?y:Oe(g(n,s,u,d))}}o("Unsupported accumulator expression")}function T(r){let h=r?.expression,p=z(h?.left);(h?.type!=="AssignmentExpression"||![":=","+=","-=","*=","/=","%="].includes(h.operator)||!P.has(p))&&o("Accumulator assignment must target a declared state variable");let g=N(h.right);return(n,s,u,d)=>{let y=g(n,s,u,d),A=h.operator===":="?y:et[h.operator[0]](s.get(p),y);return(typeof A!="number"||P.get(p).integer&&!Number.isSafeInteger(A))&&o("Invalid accumulator value"),s.set(p,A),s}}function f(r,h){(r?.type!=="BlockStatement"||!r.body.length||r.body.length>16)&&o("Invalid accumulator block");let p=[],g=[];for(let n of r.body)if(n.type==="VariableDeclaration"){let s=z(n.id);(!s||P.has(s)||F.has(s)||k.has(s)||I.has(s)||V.has(s)||n.kind!=="let"||n.typeAnnotation)&&o("Unsupported local state binding");let u=N(n.init);I.add(s),p.push(s),g.push((d,y,A,Y)=>(A.set(s,u(d,y,A,Y)),y))}else g.push(C(n,h+1));return p.forEach(n=>I.delete(n)),(n,s,u,d,y)=>{for(let A of g)s=A(n,s,u,d,y);return p.forEach(A=>u.delete(A)),s}}function C(r,h=0){if((!r||h>4||++b>128)&&o("Accumulator control complexity exceeded"),r.type==="ExpressionStatement")return T(r);if(r.type==="IfStatement"){let p=N(r.test),g=f(r.consequent,h),n=r.alternate?f(r.alternate,h):(s,u)=>u;return(s,u,d,y,A)=>Ae(p(s,u,d,y))?g(s,u,d,y,A):n(s,u,d,y,A)}if(r.type==="ForInStatement"){let p=Array.isArray(r.left)?r.left.map(z):[z(r.left)],g=X.get(z(r.right));(!g||p.some(s=>!s||P.has(s)||F.has(s)||G.has(s)||V.has(s)||k.has(s)||I.has(s))||new Set(p).size!==p.length)&&o("Unsupported array traversal"),p.forEach(s=>k.add(s));let n=f(r.body,h);return p.forEach(s=>k.delete(s)),(s,u,d,y,A)=>{let Y=g.snapshots[s];for(let v=0;v<Y.length;v++)--A.left<0&&o("Loop iteration budget exceeded"),p.length===2&&d.set(p[0],v),d.set(p.at(-1),Y[v]),u=n(s,u,d,y,A);return p.forEach(v=>d.delete(v)),u}}if(r.type==="ForStatement"){let p=z(r.init.left),g=ye(r.init.right),n=ye(r.test.right),s=r.update?ye(r.update):1;(!p||P.has(p)||F.has(p)||G.has(p)||V.has(p)||k.has(p)||z(r.test.left)!==p||r.test.operator!=="<="||![g,n,s].every(Number.isSafeInteger)||g<0||n<0||Math.max(g,n)>499||s<1||s>500||Math.floor(Math.abs(n-g)/s)+1>128)&&o("Only bounded literal for loops supported"),k.add(p);let u=f(r.body,h);k.delete(p);let d=g<=n?1:-1;return(y,A,Y,v,_)=>{for(let te=g;d>0?te<=n:te>=n;te+=d*s)--_.left<0&&o("Loop iteration budget exceeded"),Y.set(p,te),A=u(y,A,Y,v,_);return Y.delete(p),A}}if(r.type==="WhileStatement"){let p=N(r.test),g=f(r.body,h);return(n,s,u,d,y)=>{for(;Ae(p(n,s,u,d));)--y.left<0&&o("Loop iteration budget exceeded"),s=g(n,s,u,d,y);return s}}o("Unsupported accumulator statement")}(!a.length||a.length>16)&&o("Accumulator requires assignments");let B=a.map(r=>C(r)),$=new Map([...P.keys()].map(r=>[r,[]])),D=new Map;for(let r=0;r<q;r++){for(let[g,n]of P)(r===0||!n.persistent)&&D.set(g,n.init);let h=new Map,p={left:128};for(let g of B)g(r,D,h,$,p);for(let[g,n]of $)n.push(D.get(g))}for(let[r,h]of $)F.set(r,h)}let Je={aqua:"#00BCD4",black:"#363A45",blue:"#2196F3",fuchsia:"#E040FB",gray:"#787B86",green:"#4CAF50",lime:"#00E676",maroon:"#880E4F",navy:"#311B92",olive:"#808000",orange:"#FF9800",purple:"#9C27B0",red:"#F23645",silver:"#B2B5BE",teal:"#089981",white:"#FFFFFF",yellow:"#FFEB3B"};function He(i){if(i?.kind==="color"&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(i.value))return i.value;let a=Le(i)?.split(".");if(a?.[0]==="color"&&Object.hasOwn(Je,a[1]))return Je[a[1]];if(i.type==="CallExpression"&&Ie(i.callee)==="color.new"&&i.arguments.length===2){let P=He(i.arguments[0]),b=ye(i.arguments[1]);return(P.length!==7||!ie(b)||b<0||b>100)&&o("Invalid plot transparency"),P+Math.round(255*(1-b/100)).toString(16).padStart(2,"0")}o("Unsupported static plot color")}function it(i){if(i.type==="ConditionalExpression"){let a=pe(i.test,{stateful:!1}),P=it(i.consequent),b=it(i.alternate);return a.map((k,I)=>Ae(k)?P[I]:b[I])}return i.kind==="na"?O(null):O(He(i))}let De=[],nt=[],de=new Map,ke=new Set,wt=new Map(H.map(i=>[i.id,i])),rt=new Map,Xe=new Set;function ct(i){if(rt.has(i))return rt.get(i);(Xe.has(i)||Xe.size>=8)&&o("Cyclic Pine library dependency");let a=wt.get(i);a||o("Pine library source missing: "+i),Xe.add(i);let{code:P,imports:b,exports:k}=jt(a),I=st(P);pt(P,I),(!I.body.length||I.body.length>17||I.body.slice(1).some(C=>C.type!=="FunctionDeclaration"||C.isMethod))&&o("Only pure function libraries supported");let N=new Map,T=new Set;for(let C of b){(V.has(C.alias)||F.has(C.alias)||T.has(C.alias))&&o("Reserved Pine library alias"),T.add(C.alias);for(let[B,$]of ct(C.id))N.set(C.alias+"."+B,$)}for(let C of I.body.slice(1)){let B=z(C.id),$=C.params.map(z),D=C.params.map(r=>r.typeAnnotation?.name??null);(!B||N.has(B)||T.has(B)||V.has(B)||F.has(B)||new Set($).size!==$.length||$.some(r=>!r||V.has(r)||T.has(r))||D.some(r=>r!==null&&!dt.includes(r)))&&o("Invalid library function"),N.set(B,{params:$,paramTypes:D,body:C.body,scope:new Map,funcs:new Map(N)})}let f=new Map;for(let C of k)N.has(C)||o("Missing library export"),f.set(C,N.get(C));return Xe.delete(i),rt.set(i,f),f}for(let i of ee){(V.has(i.alias)||F.has(i.alias))&&o("Reserved Pine library alias"),V.add(i.alias);for(let[a,P]of ct(i.id))G.set(i.alias+"."+a,P)}function At(i,a){let P=new Map;for(let b of i){let k=z(b.left);(b.type!=="AssignmentExpression"||b.operator!=="="||!a.includes(k)||P.has(k))&&o("Unsupported drawing option"),P.set(k,b.right)}return P}function Et(i,a,P,b,k=null){let I=Ie(i.callee).split(".")[0],N=i.arguments;if(a&&(ke.has(a)||F.has(a)||G.has(a)||X.has(a)||me.has(a)||Ne.has(a)||ge.has(a)||Ee.has(a)||de.has(a)||V.has(a))&&o("Duplicate drawing ID"),a&&ke.add(a),I==="table"){k&&o("Conditional table constructor unsupported"),(!a||!P||N.length!==3)&&o("Table requires named persistent constructor");let v=Le(N[0])?.split(".")[1],_=ye(N[1]),te=ye(N[2]);(Le(N[0])?.split(".")[0]!=="position"||!["top_left","top_center","top_right","middle_left","middle_center","middle_right","bottom_left","bottom_center","bottom_right"].includes(v)||![_,te].every(ve=>Number.isSafeInteger(ve)&&ve>=1&&ve<=8))&&o("Unsupported table shape or position");let se=j.body[b+1];(se?.type!=="IfStatement"||Le(se.test)!=="barstate.islast"||se.alternate)&&o("Table cells require final-bar block");let re=[],Se=[];for(let ve of se.consequent.body){let $e=ve.expression,Re=$e?.arguments??[],Ke=Ie($e?.callee);z(Re[0])!==a&&o("Unknown table handle");let ut=ze=>ze.map((Ge,Qe)=>{let Ue=ye(Ge);return(!Number.isSafeInteger(Ue)||Ue<0||Ue>=(Qe%2===0?_:te))&&o("Table index out of bounds"),Ue});if(Ke==="table.cell"&&Re.length>=4){let[ze,Ge]=ut(Re.slice(1,3)),Qe=pe(Re[3]).at(-1),Ue=At(Re.slice(4),["text_color","bgcolor"]);(typeof Qe!="string"||Qe.length>120)&&o("Invalid table text");let at={col:ze,row:Ge,text:Qe,color:Ue.has("text_color")?He(Ue.get("text_color")):"#FFFFFF",background:Ue.has("bgcolor")?He(Ue.get("bgcolor")):"#363A45"},kt=re.findIndex(It=>It.col===ze&&It.row===Ge);kt>=0?re[kt]=at:re.push(at)}else if(Ke==="table.merge_cells"&&Re.length===5){let[ze,Ge,Qe,Ue]=ut(Re.slice(1));(Qe<ze||Ue<Ge||Se.some(at=>!(Qe<at.col||ze>at.endCol||Ue<at.row||Ge>at.endRow)))&&o("Invalid table merge"),Se.push({col:ze,row:Ge,endCol:Qe,endRow:Ue})}else o("Unsupported table operation")}return De.filter(ve=>ve.kind==="table").length>=4&&o("Table count limit"),De.push({kind:I,position:v,cols:_,rows:te,cells:re,merges:Se}),b+1}let T=I==="label"?3:4;N.length<T&&o("Drawing requires explicit coordinates");let f=N.slice(0,I==="label"?2:4).map(v=>pe(v)),C=At(N.slice(T),I==="line"?["color","width","style","extend","xloc"]:I==="box"?["border_color","border_width","bgcolor","xloc"]:["color","textcolor","xloc"]),B=v=>{let _=C.has(v)?ye(C.get(v)):1;return(!Number.isInteger(_)||_<1||_>4)&&o("Invalid drawing width"),_},$=(v,_)=>C.has(v)?it(C.get(v)):O(_),D=C.has("extend")?Le(C.get("extend")):"extend.none",r=C.has("xloc")?Le(C.get("xloc")):"xloc.bar_index";(!["extend.none","extend.left","extend.right","extend.both"].includes(D)||!["xloc.bar_index","xloc.bar_time"].includes(r))&&o("Unsupported drawing coordinates");let h=C.has("style")?Le(C.get("style")):"line.style_solid";["line.style_solid","line.style_dashed","line.style_dotted"].includes(h)||o("Unsupported line style");let p=I==="label"?pe(N[2]):null;I==="label"&&p.some(v=>typeof v!="string"||v.length>120)&&o("Invalid label text");let g=[];for(;a&&b+1<j.body.length;){let v=j.body[b+1],_=v.type==="IfStatement",te=_?v.consequent?.body?.[0]?.expression:v.expression,se=Ie(te?.callee),re=te?.arguments??[],Se=se?.startsWith(a+"."),ve=se?.startsWith(I+".")&&z(re[0])===a;if(!Se&&!ve)break;_&&(v.alternate||v.consequent.body.length!==1)&&o("Unsupported conditional drawing operation");let $e=_?pe(v.test,{stateful:!1}).map(Ae):null,Re=se.split(".")[1],Ke=Se?re:re.slice(1),ut=I==="line"?{set_x1:[0],set_y1:[1],set_x2:[2],set_y2:[3],set_xy1:[0,1],set_xy2:[2,3]}:I==="box"?{set_left:[0],set_top:[1],set_right:[2],set_bottom:[3]}:{set_x:[0],set_y:[1],set_xy:[0,1]};if(Object.hasOwn(ut,Re)&&Ke.length===ut[Re].length)g.push({active:$e,fields:ut[Re],series:Ke.map(ze=>pe(ze))});else if(Re==="set_color"&&I!=="box"&&Ke.length===1)g.push({active:$e,color:it(Ke[0])});else if(Re==="set_text"&&I==="label"&&Ke.length===1){let ze=pe(Ke[0]);ze.some(Ge=>typeof Ge!="string"||Ge.length>120)&&o("Invalid label text"),g.push({active:$e,text:ze})}else Re==="delete"&&!Ke.length?g.push({active:$e,delete:!0}):o("Unsupported drawing operation");g.length>16&&o("Drawing operation limit"),b++}let n=Z[I],s=[],u=$(I==="box"?"border_color":"color","#2196F3"),d=$("bgcolor","#2196F333"),y=$("textcolor","#FFFFFF"),A;for(let v=0;v<q;v++)if(!(k&&!k[v])){(!P||v===0)&&(A={kind:I,createdBar:v,anchor:t[0].openTime,coords:f.map(_=>_[v]),xloc:r.slice(5),color:u[v],width:B(I==="box"?"border_width":"width"),...I==="box"?{background:d[v]}:I==="label"?{text:p[v],textColor:y[v]}:{extend:D.slice(7),dash:h==="line.style_dotted"?[1,3]:h==="line.style_dashed"?[4,4]:[]}});for(let _ of g)if(!(_.active&&!_.active[v])){if(_.delete){A.deleted=!0;continue}A.deleted&&o("Drawing update after deletion"),_.fields&&_.fields.forEach((te,se)=>A.coords[te]=_.series[se][v]),_.color&&(A.color=_.color[v]),_.text!==void 0&&(A.text=_.text[v])}(!P||v===q-1)&&!A.deleted&&A.coords.every(ie)&&(A.coords.some((_,te)=>te%2===0&&(!Number.isSafeInteger(_)||(r==="xloc.bar_time"?_<0||_>864e13:_<-1e4||_>v+500)))&&o("Drawing coordinate out of bounds"),s.push({...A,coords:A.coords.slice()}),s.length>n&&s.shift())}De.push(...s);let Y=De.filter(v=>v.kind===I).sort((v,_)=>v.createdBar-_.createdBar);for(let v of Y.slice(0,Math.max(0,Y.length-n)))De.splice(De.indexOf(v),1);return b}for(let i=1;i<j.body.length;i++){let a=j.body[i],P=a.type==="VariableDeclaration"?z(a.id):null,b=a.type==="VariableDeclaration"?a.init:a.expression,k=Ie(b?.callee);if(a.type==="IfStatement"&&!a.alternate&&a.consequent.body.length===1&&Ie(a.consequent.body[0].expression?.callee)==="runtime.error"){let r=a.consequent.body[0].expression.arguments;(r.length!==1||typeof ye(r[0])!="string"||r[0].value.length>120)&&o("Unsupported runtime error"),pe(a.test,{stateful:!1}).some(Ae)&&o(r[0].value);continue}if(a.type==="IfStatement"&&!a.alternate&&a.consequent.body.every(r=>["line.new","box.new","label.new"].includes(Ie(r.expression?.callee)))){S&&o("Drawing unavailable in alert replay");let r=pe(a.test,{stateful:!1}).map(Ae);for(let h of a.consequent.body)Et(h.expression,null,!1,i,r);continue}if(["line.new","box.new","label.new","table.new"].includes(k)){(S||a.type==="VariableDeclaration"&&(!P||a.typeAnnotation||!["var","let"].includes(a.kind)))&&o("Unsupported drawing declaration"),i=Et(b,P,a.kind==="var",i);continue}if(k==="fill"&&a.type==="ExpressionStatement"){(S||b.arguments.length!==3||nt.length>=12)&&o("Unsupported fill");let r=de.get(z(b.arguments[0])),h=de.get(z(b.arguments[1]));(r===void 0||h===void 0||r===h||je[r].plotKind!==je[h].plotKind)&&o("Fill requires matching plot handles"),nt.push({a:r,b:h,color:He(b.arguments[2])});continue}let I=null;if(a.type==="VariableDeclaration"&&["plot","hline"].includes(k)&&((!P||a.kind!=="let"||a.typeAnnotation||F.has(P)||G.has(P)||X.has(P)||me.has(P)||Ne.has(P)||ge.has(P)||Ee.has(P)||ke.has(P)||de.has(P)||V.has(P))&&o("Invalid plot handle"),I=P,a={type:"ExpressionStatement",expression:b}),a.type==="VariableDeclaration"&&k==="array.from"){let r=P,h=b.arguments;(!r||a.kind!=="let"||a.typeAnnotation||!h.length||h.length>512||F.has(r)||G.has(r)||X.has(r)||me.has(r)||Ne.has(r)||ge.has(r)||Ee.has(r)||ke.has(r)||de.has(r)||V.has(r))&&o("Invalid array.from declaration");let p=h.map(n=>pe(n)),g=dt.find(n=>p.every(s=>s.every(u=>qe(n,u))));g||o("Array values must share a supported scalar type"),Ve+=q*h.length,Ve>262144&&o("Collection history budget exceeded"),X.set(r,{type:g,snapshots:Array.from({length:q},(n,s)=>p.map(u=>u[s]))});continue}if(a.type==="VariableDeclaration"&&k==="request.security_lower_tf"){(a.kind!=="let"||b.arguments.length!==3)&&o("Lower timeframe arrays require ordinary declaration");let r=Array.isArray(a.id),h=r?a.id.map(z):[P],p=b.arguments[2],g=r&&p?.type==="ArrayExpression"?p.elements:[p];(h.length!==g.length||h.length>8||new Set(h).size!==h.length||a.typeAnnotation&&(a.typeAnnotation.name!=="array"||a.typeAnnotation.arguments?.[0]?.name!=="float"))&&o("Invalid lower timeframe array declaration");for(let n=0;n<h.length;n++){let s=h[n];(!s||F.has(s)||G.has(s)||X.has(s)||me.has(s)||Ne.has(s)||ge.has(s)||Ee.has(s)||ke.has(s)||de.has(s)||V.has(s))&&o("Duplicate lower timeframe array"),X.set(s,{type:"float",snapshots:Pe(b.arguments,g[n])})}continue}if(a.type==="VariableDeclaration"&&["input.symbol","input.timeframe"].includes(Ie(a.init?.callee))){let r=z(a.id),h=a.init.arguments,p=Ie(a.init.callee).slice(6);(a.kind!=="let"||a.typeAnnotation||!r||F.has(r)||G.has(r)||X.has(r)||me.has(r)||Ne.has(r)||ge.has(r)||Ee.has(r)||ke.has(r)||de.has(r)||V.has(r)||h.length<1||h.length>2)&&o("Unsupported context input declaration");let g=ye(h[0]);if((typeof g!="string"||!g||g.length>120)&&o("Context input requires nonempty string default"),h.length===2){let n=h[1];typeof ye(n.type==="AssignmentExpression"&&n.operator==="="&&z(n.left)==="title"?n.right:n)!="string"&&o("Invalid context input title")}Ee.set(r,{kind:p,value:g});continue}if(a.type==="TypeDefinition"){let r=a.name;(!r||F.has(r)||G.has(r)||X.has(r)||me.has(r)||Ne.has(r)||ge.has(r)||Ee.has(r)||ke.has(r)||de.has(r)||V.has(r)||Ne.size>=8)&&o("Invalid numeric object type");let h=new Map;for(let p of a.fields){let g=z(p.id),n=p.typeAnnotation?.name,s=p.init===null?["bool","string"].includes(n)?void 0:NaN:p.init.kind==="na"?NaN:ye(p.init);(!g||h.has(g)||!dt.includes(n)||s!==void 0&&!qe(n,s))&&o("Unsupported object field"),h.set(g,{kind:n,defaultValue:s})}Ne.set(r,h);continue}if(a.type==="FunctionDeclaration"&&a.isMethod){let r=z(a.id),h=a.params[0],p=h?.typeAnnotation?.name,g=z(h),n=p+"."+r;(!r||!Ne.has(p)||!g||a.params.length!==1||We.has(n)||We.size>=16||a.body?.body?.length!==1)&&o("Unsupported numeric object method"),We.set(n,{receiver:g,body:a.body.body[0].expression,scope:new Map(F),funcs:new Map(G)});continue}if(a.type==="VariableDeclaration"&&a.init?.type==="CallExpression"&&a.init.callee?.type==="MemberExpression"&&Ne.has(z(a.init.callee.object))){let Y=function(_,te=0){(!_||te>24||++A>128)&&o("Object mutation complexity");let se=re=>Y(re,te+1);if(_.type==="MemberExpression"&&!_.computed&&d.has(z(_.object))&&p.has(z(_.property))){let re=z(_.property);return(Se,ve)=>ve.get(re)}if(_.type==="Identifier"&&F.has(_.name)){let re=F.get(_.name);return Se=>re[Se]}if(_.type==="Literal"){let re=_.kind==="na"?NaN:_.value;return()=>re}if(_.type==="BinaryExpression"&&Object.hasOwn(et,_.operator)){let re=se(_.left),Se=se(_.right);return(ve,$e)=>et[_.operator](re(ve,$e),Se(ve,$e))}if(_.type==="ConditionalExpression"){let re=se(_.test),Se=se(_.consequent),ve=se(_.alternate);return($e,Re)=>Ae(re($e,Re))?Se($e,Re):ve($e,Re)}if(_.type==="UnaryExpression"&&["+","-","not"].includes(_.operator)){let re=se(_.argument);return(Se,ve)=>_.operator==="not"?!Ae(re(Se,ve)):_.operator==="-"?-Oe(re(Se,ve)):Oe(re(Se,ve))}if(_.type==="CallExpression"&&z(_.callee)==="na"&&_.arguments.length===1){let re=se(_.arguments[0]);return(Se,ve)=>typeof re(Se,ve)=="number"&&!ie(re(Se,ve))}if(_.type==="CallExpression"&&z(_.callee)==="nz"&&[1,2].includes(_.arguments.length)){let re=se(_.arguments[0]),Se=_.arguments.length===2?se(_.arguments[1]):()=>0;return(ve,$e)=>ie(re(ve,$e))?re(ve,$e):Oe(Se(ve,$e))}o("Unsupported object field mutation expression")},r=z(a.init.callee.object),h=z(a.id),p=Ne.get(r),g=a.init.arguments;(!["var","let"].includes(a.kind)||a.typeAnnotation&&a.typeAnnotation.name!==r||z(a.init.callee.property)!=="new"||!h||F.has(h)||G.has(h)||X.has(h)||me.has(h)||Ne.has(h)||ge.has(h)||Ee.has(h)||ke.has(h)||de.has(h)||V.has(h)||ge.size>=16||g.length>p.size)&&o("Unsupported object instance");let n=0,s=new Map,u=new Map,d=new Set([h]),y=[];for(let[_,te]of p){let se=n<g.length?pe(g[n]):O(te.defaultValue);se.some(re=>!qe(te.kind,re))&&o("Object field type mismatch"),s.set(_,se),u.set(_,[]),n++}let A=0;for(;i+1<j.body.length;){let _=j.body[i+1],te=_.expression;if(_.type==="VariableDeclaration"&&_.kind==="let"&&d.has(z(_.init))){let re=z(_.id);(!re||d.has(re)||F.has(re)||G.has(re)||X.has(re)||me.has(re)||Ne.has(re)||ge.has(re)||Ee.has(re)||ke.has(re)||de.has(re)||V.has(re)||d.size>=8||_.typeAnnotation&&_.typeAnnotation.name!==r)&&o("Invalid object alias"),d.add(re),i++;continue}if(te?.type!=="AssignmentExpression"||te.operator!==":="||te.left?.computed||!d.has(z(te.left?.object)))break;let se=z(te.left.property);(!p.has(se)||y.length>=16)&&o("Unknown field or object mutation limit"),y.push({key:se,read:Y(te.right)}),i++}let v=new Map;for(let _=0;_<q;_++){(_===0||a.kind==="let")&&(v=new Map([...s].map(([te,se])=>[te,se[_]])));for(let te of y){let se=te.read(_,v);qe(p.get(te.key).kind,se)||o("Object mutation type mismatch"),v.set(te.key,se)}for(let[te,se]of v)u.get(te).push(se)}for(let _ of d)ge.set(_,{type:r,fields:u});continue}if(a.type==="VariableDeclaration"&&["var","let"].includes(a.kind)&&["map.new","matrix.new"].includes(Ie(a.init?.callee))){i=J(a,j.body,i);continue}if(a.type==="VariableDeclaration"&&["var","let"].includes(a.kind)&&["array.new_float","array.new_int","array.new_bool","array.new_string","array.new"].includes(Ie(a.init?.callee))){i=ce(a,j.body,i);continue}if(a.type==="VariableDeclaration"&&(["var","varip"].includes(a.kind)||a.kind==="let"&&["ForStatement","ForInStatement","WhileStatement","IfStatement"].includes(j.body[i+1]?.type))){let n=function(s){return s?s.type==="ExpressionStatement"?s.expression?.type==="AssignmentExpression"&&g.has(z(s.expression.left)):s.type==="IfStatement"?n(s.consequent)||n(s.alternate):["ForStatement","ForInStatement","WhileStatement"].includes(s.type)?n(s.body):s.type==="BlockStatement"&&s.body.some(n):!1},r=[a],h=[],p=s=>s?.type==="VariableDeclaration"&&["var","varip"].includes(s.kind)&&s.init?.type==="Literal"&&["number","na"].includes(s.init.kind);for(;p(j.body[i+1])&&r.length<8;)r.push(j.body[++i]);let g=new Set(r.map(s=>z(s.id)));for(;n(j.body[i+1])&&h.length<16;)h.push(j.body[++i]);Fe(r,h);continue}if(a.type==="FunctionDeclaration"){let r=z(a.id),h=a.params.map(z);(!r||F.has(r)||G.has(r)||X.has(r)||me.has(r)||Ne.has(r)||ge.has(r)||Ee.has(r)||ke.has(r)||de.has(r)||V.has(r)||G.size>=16||h.length>8||new Set(h).size!==h.length||h.some(p=>!p||V.has(p)||G.has(p)))&&o("Unsupported function declaration"),G.set(r,{params:h,paramTypes:a.params.map(p=>p.typeAnnotation?.name??null),body:a.body,scope:new Map(F),funcs:new Map(G)});continue}if(a.type==="VariableDeclaration"&&a.kind==="let"&&(!a.typeAnnotation||dt.includes(a.typeAnnotation.name))){if(Array.isArray(a.id)){a.typeAnnotation&&o("Typed tuple unsupported"),le(a);continue}let r=z(a.id);(!r||F.has(r)||G.has(r)||X.has(r)||me.has(r)||Ne.has(r)||ge.has(r)||Ee.has(r)||ke.has(r)||de.has(r)||V.has(r))&&o("Unsupported or duplicate declaration");let h=pe(a.init);if(a.typeAnnotation&&h.some(p=>!qe(a.typeAnnotation.name,p))&&o("Declaration type mismatch"),F.set(r,h),h.every(p=>typeof p=="number")){let p=Ie(a.init?.callee);["input.int","input.float"].includes(p)?Ye.set(r,{type:"Literal",kind:"number",value:h[0]}):p==="input.source"?Ye.set(r,a.init.arguments[0]):Ye.set(r,a.init)}continue}let N=a.expression;if(S&&a.type==="ExpressionStatement"&&N?.type==="CallExpression"&&z(N.callee)==="alertcondition"){(N.arguments.length!==3||!Number.isSafeInteger(l)||t.some(u=>u.openTime+l>m))&&o("Historical alerts require three arguments and elapsed bars");let[r,h,p]=N.arguments,g=ye(h),n=ye(p);(typeof g!="string"||g.length>120||typeof n!="string"||n.length>2048)&&o("Invalid historical alert text");let s=pe(r);oe.push({id:"alert-"+i,title:g,message:n});for(let u=0;u<q;u++)Ae(s[u])&&(he.length>=1e4&&o("Too many historical alerts"),he.push({type:"alertcondition",id:"alert-"+i,title:g,message:n,barIndex:u,barOpen:t[u].openTime,barEndExclusive:t[u].openTime+l}));continue}let T=z(N?.callee);(a.type!=="ExpressionStatement"||N?.type!=="CallExpression"||!["plot","hline"].includes(T)||N.arguments.length<1||N.arguments.length>5)&&o("Only numeric plots and bounded horizontal lines are supported");let f="Plot "+(je.length+1),C=null,B={},$=new Set;for(let[r,h]of N.arguments.slice(1).entries()){let p=h.type==="AssignmentExpression"&&h.operator==="=",g=p?z(h.left):r===0?"title":null,n=p?h.right:h;if((!g||$.has(g))&&o("Invalid plot option"),$.add(g),g==="title")f=ye(n),(typeof f!="string"||f.length>120)&&o("Unsupported plot title");else if(g==="color"){let s=it(n);n.type!=="ConditionalExpression"&&s[0]!==null?B.color=s[0]:C=s}else if(g==="linewidth"){let s=ye(n);(!Number.isSafeInteger(s)||s<1||s>4)&&o("Unsupported plot width"),B.size=s}else if(g==="style"&&T==="plot"){let s=Le(n);s==="plot.style_line"?B.style="solid":["plot.style_histogram","plot.style_columns","plot.style_circles"].includes(s)?B.figure=s==="plot.style_circles"?"circle":"bar":o("Unsupported plot style")}else g==="linestyle"&&T==="hline"&&["hline.style_solid","hline.style_dashed","hline.style_dotted"].includes(Le(n))?(B.style=Le(n)==="hline.style_solid"?"solid":"dashed",B.style==="dashed"&&(B.dashedValue=Le(n)==="hline.style_dotted"?[1,3]:[4,4])):o("Unsupported plot option")}je.length>=12&&o("Too many plots");let D=pe(N.arguments[0]);D.some(r=>typeof r!="number")&&o("Numeric plots only"),T==="hline"&&(!ie(D[0])||D.some(r=>r!==D[0]))&&o("Horizontal line must be constant"),I!==null&&de.set(I,je.length),je.push({title:f,...I!==null?{plotKind:T}:{},...Object.keys(B).length?{visual:B}:{},points:D.map((r,h)=>({timestamp:t[h].openTime,value:ie(r)?r:null,...C?{color:C[h]}:{}}))})}return!je.length&&!De.length&&!S&&o("No supported plots"),{version:Number(ae[1]),plots:je,...E!==null?{precision:E}:{},...De.length?{drawings:De}:{},...nt.length?{fills:nt}:{},compatibility:"mit_numeric_indicator_subset",externalParity:"unverified",...S?{alertReplay:{mode:"historical_all",delivery:"none",externalParity:"unverified",conditions:oe,events:he}}:{}}}var Q=e=>{throw Error(e)},ft=(e,t,l=!1)=>{let m=Number(e);return(!Number.isFinite(m)||m>t||(l?m<0:m<=0))&&Q("Invalid strategy configuration"),m};var tr=e=>e?.type==="Literal"?e.value:Q("Literal required");function Ht(e,t,{interval:l,now:m=Date.now(),tickSize:S,advanced:x=!1,libraries:w=[],contexts:H=[],symbol:W}={}){(typeof e!="string"||e.length>16384||!Number.isSafeInteger(l)||l<=0||t.some((M,V)=>M.openTime+l>m||M.low<=0||V&&M.openTime!==t[V-1].openTime+l))&&Q("Strategies require continuous positive elapsed candles");let{code:be,imports:ee}=yt(Nt(e).trimStart());!x&&ee.length&&Q("Library imports require advanced strategy mode");let ae=be.split(`
`),j=/^\/\/@version=(5|6)[ \t]*$/.exec(ae.shift());for((!j||ae.some(M=>/^\s*\/\/\s*@version\b/.test(M)))&&Q("Pine v5/v6 required");ae.length&&/^\s*(?:\/\/.*)?$/.test(ae[0]);)ae.shift();let xe=ae.shift(),_e=/^strategy\(\s*"[^"\\\n]*"\s*((?:,\s*[^(),]+)*)\s*\)$/.exec(xe??"");_e||Q("Unsupported strategy declaration");let E={initialCapital:1e6,qty:1,commission:0,slippage:0,pyramiding:1},L=new Set;for(let M of _e[1].split(",").slice(1)){let V=/^\s*(initial_capital|default_qty_type|default_qty_value|commission_type|commission_value|slippage|pyramiding|overlay)\s*=\s*(.*?)\s*$/.exec(M);(!V||L.has(V[1]))&&Q("Unsupported or duplicate strategy configuration"),L.add(V[1]);let[ce,J,le]=V;if(J==="overlay"){["true","false"].includes(le)||Q("Invalid overlay option");continue}if(J==="default_qty_type"||J==="commission_type"){le!==(J==="default_qty_type"?"strategy.fixed":"strategy.commission.percent")&&Q("Only fixed sizing and percent commission supported");continue}/^\d+(?:\.\d+)?$/.test(le)||Q("Numeric literal required"),J==="initial_capital"&&(E.initialCapital=ft(le,1e9)),J==="default_qty_value"&&(E.qty=ft(le,1e6)),J==="commission_value"&&(E.commission=ft(le,5,!0)),J==="pyramiding"&&((!x||!Number.isSafeInteger(Number(le))||Number(le)>10)&&Q("Pyramiding requires advanced mode and integer 0\u201310"),E.pyramiding=Math.max(1,Number(le))),J==="slippage"&&(E.slippage=ft(le,1e3,!0),(!Number.isInteger(E.slippage)||E.slippage&&!Number.isFinite(S))&&Q("Slippage requires explicit tickSize"))}let Z="//@version="+j[1]+`
indicator("Strategy conditions")`,R=[],q=[],O=[],F=[],fe=!1;for(let M=0;M<ae.length;M++){let nt=function(de){let ke={};for(let wt of de.split(",").slice(1)){let rt=/^\s*(qty|qty_percent|limit|stop)\s*=\s*(\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*)\s*$/.exec(wt);(!rt||Object.hasOwn(ke,rt[1]))&&Q("Invalid or duplicate order option");let Xe=rt[1],ct=rt[2];/^[A-Za-z_]/.test(ct)?(x||Q("Dynamic order arguments require advanced mode"),ke[Xe]={series:ct}):ke[Xe]=ft(ct,Xe==="qty_percent"?100:Xe==="qty"?1e6:1e12)}return ke},V=ae[M];if(/^[ \t]*(?:\/\/.*)?$/.test(V))continue;if(x&&/^plot\(/.test(V)){F.push(V);continue}F.length&&Q("Strategy plots must follow order blocks");let ce=/^if (.+)$/.exec(V);if(!ce){(fe||!/^[A-Za-z_][A-Za-z0-9_]*\s*=[^=]/.test(V)||/\b(?:strategy|alert|var)\b/.test(V)||!x&&/\brequest\b/.test(V))&&Q("Only immutable signal definitions before order blocks supported"),R.push(V);continue}fe=!0,O.length>=(x?12:2)&&Q("Strategy order statement limit");let J=ae[++M]??"",le=/^(?: {4}|\t)strategy\.entry\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*strategy\.(long|short)((?:\s*,\s*(?:qty|limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(J),Fe=/^(?: {4}|\t)strategy\.close\(\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:qty|qty_percent)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(J),Je=/^(?: {4}|\t)strategy\.cancel\(\s*"([A-Za-z0-9_-]{1,64})"\s*\)$/.exec(J),He=/^(?: {4}|\t)strategy\.cancel_all\(\s*\)$/.exec(J),it=/^(?: {4}|\t)strategy\.close_all\(\s*\)$/.exec(J),De=/^(?: {4}|\t)strategy\.exit\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*from_entry\s*=\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(J);if(le){let de=nt(le[3]);!x&&(de.limit||de.stop)&&Q("Unsupported entry order type"),O.push({type:"entry",id:le[1],direction:le[2]==="long"?1:-1,qty:de.qty??E.qty,limit:de.limit,stop:de.stop})}else if(Fe){let de=nt(Fe[2]);(de.qty&&de.qty_percent||!x&&Object.keys(de).length)&&Q("Unsupported close quantity"),O.push({type:"close",id:Fe[1],qty:de.qty,qty_percent:de.qty_percent})}else if(x&&(Je||He))O.push(Je?{type:"cancel",id:Je[1]}:{type:"cancel_all"});else if(it&&x)O.push({type:"close_all"});else if(De&&x){let de=nt(De[3]);!de.limit&&!de.stop&&Q("Bracket requires stop or limit"),O.push({type:"exit",id:De[1],from:De[2],limit:de.limit,stop:de.stop})}else Q("Unsupported order statement");q.push("plot(("+ce[1]+')?1:0,"Signal '+O.length+'")')}let K=x&&(O.length===1||E.pyramiding>1||O.filter(M=>M.type==="entry").length>1||O.some(M=>M.type==="close_all"||M.type==="entry"&&M.limit!==void 0&&M.stop!==void 0)),U=K&&O.some(M=>M.type==="exit"||M.limit!==void 0||M.stop!==void 0),ne=new Set(O.filter(M=>M.type==="entry").map(M=>M.id));K?(!ne.size||O.some(M=>M.type==="close"&&!ne.has(M.id)||M.type==="exit"&&!ne.has(M.from)))&&Q("Orders require matching entry IDs"):(O.length<2||O[0].type!=="entry"||O.slice(1).some(M=>M.type==="entry"||!["cancel","cancel_all"].includes(M.type)&&(M.from??M.id)!==O[0].id)||O.filter(M=>M.type==="exit").length>1||!x&&O.length!==2)&&Q("Expected one entry followed by matching exits");let he=st(be),oe=he.body;(oe.length!==1+R.length+O.length+F.length||oe[0]?.expression?.callee?.name!=="strategy")&&Q("Strategy parse mismatch");for(let M=0;M<O.length;M++){let V=oe[1+R.length+M],ce=V?.consequent?.body?.[0]?.expression;(V?.type!=="IfStatement"||V.alternate||V.consequent.body.length!==1||ce?.callee?.object?.name!=="strategy"||ce.callee.property?.name!==O[M].type||(["close_all","cancel_all"].includes(O[M].type)?ce.arguments.length!==0:tr(ce.arguments[0])!==O[M].id))&&Q("Strategy block parse mismatch")}let G=[...new Set(O.flatMap(M=>["qty","qty_percent","limit","stop"].map(V=>M[V]?.series).filter(Boolean)))];G.length+q.length+F.length>12&&Q("Strategy signal and dynamic series limit");let X=ee.map(M=>"import "+M.id+" as "+M.alias),me=ot([Z,...X,...R,...q,...G.map(M=>"plot("+M+")"),...F].join(`
`),t,{interval:l,now:m,libraries:w,contexts:H,symbol:W}),Ne=st([Z,...R,...q].join(`
`));pt([Z,...R,...q].join(`
`),Ne);let ge=M=>JSON.stringify(M,(V,ce)=>["loc","start","end","raw"].includes(V)?void 0:ce);for(let M=0;M<R.length;M++)ge(oe[M+1])!==ge(Ne.body[M+1])&&Q("Strategy variable parse mismatch");for(let M=0;M<O.length;M++)ge(oe[1+R.length+M].test)!==ge(Ne.body[1+R.length+M].expression.arguments[0].test)&&Q("Strategy condition parse mismatch");let We=me.plots.slice(O.length+G.length);We.length!==F.length&&Q("Strategy plot parse mismatch");let Ee=st([Z,...F].join(`
`));pt([Z,...F].join(`
`),Ee);for(let M=0;M<F.length;M++)ge(oe[1+R.length+O.length+M])!==ge(Ee.body[1+M])&&Q("Strategy plot parse mismatch");let Ve=me.plots.map(M=>M.points.map(V=>V.value));function Ye(M,V){let ce={...M};for(let J of["qty","qty_percent","limit","stop"])if(M[J]?.series){let le=Ve[O.length+G.indexOf(M[J].series)][V];le===null&&Q("Order argument unavailable on signal bar"),ce[J]=ft(le,J==="qty_percent"?100:J==="qty"?1e6:1e12)}return ce}let Be=O[0],Ze=E.slippage*(S??0),lt=E.commission/100;if(E.slippage&&t.some(M=>["open","high","low","close"].some(V=>Math.abs(M[V]/S-Math.round(M[V]/S))>1e-6))&&Q("Tick grid mismatch"),U)return{...rr({orders:O,signalValues:Ve,resolveOrder:Ye,candles:t,cfg:E,slip:Ze,fee:lt,version:Number(j[1])}),plots:We};if(K)return{...nr({orders:O,signalValues:Ve,resolveOrder:Ye,candles:t,cfg:E,slip:Ze,fee:lt,version:Number(j[1])}),plots:We};let ht=[],Me=null,Pe=null,Te=null,mt=0;function pe(M,V,ce){if(ce.limit!==void 0&&ce.stop!==void 0){(V===1&&ce.limit>=ce.stop||V===-1&&ce.limit<=ce.stop)&&Q("Invalid bracket geometry");let J=pe(M,V,{limit:ce.limit}),le=pe(M,V,{stop:ce.stop});return J?.atOpen?J:le?.atOpen?le:(J&&le&&Q("Ambiguous same-bar stop and limit"),J??le)}if(ce.limit!==void 0){let J=ce.limit;return(V===1?M.open<=J:M.open>=J)?{price:M.open,atOpen:!0}:V===1?M.low<=J?{price:J}:null:M.high>=J?{price:J}:null}if(ce.stop!==void 0){let J=ce.stop;return(V===1?M.open>=J:M.open<=J)?{price:M.open+V*Ze,atOpen:!0}:V===1?M.high>=J?{price:J+Ze}:null:M.low<=J?{price:J-Ze}:null}return{price:M.open+V*Ze,atOpen:!0}}function je(M,V,ce){let J=Math.abs(Me.size),le=ce.qty!==void 0?Math.min(ce.qty,J):ce.qty_percent!==void 0?J*ce.qty_percent/100:J;(V<=0||le<=0)&&Q("Invalid simulated exit");let Fe=(Me.entry_price+V)*le*lt,Je=(V-Me.entry_price)*le*Be.direction-Fe;ht.push({...Me,size:le*Be.direction,exit_id:ce.id,exit_time:M.openTime,exit_price:V,commission:Fe,profit:Je}),mt+=Je;let He=J-le;He<1e-10?(Me=null,Te=null):Me={...Me,size:He*Be.direction}}for(let M=0;M<t.length;M++){let V=t[M];if(Pe?.type==="entry"){let le=pe(V,Be.direction,Pe);if(le){let Fe=le.price;(Fe<=0||Pe.qty*Fe*(1+lt)>E.initialCapital+mt)&&Q("Insufficient simulated capital"),Me={entry_id:Be.id,entry_time:V.openTime,entry_price:Fe,size:Be.direction*Pe.qty},Pe=null}}else Pe?.type==="close"&&(je(V,V.open-Be.direction*Ze,Pe),Pe=null);if(Me&&Te){let le=pe(V,-Be.direction,Te);le&&je(V,le.price,Te)}let ce=O.filter((le,Fe)=>Ve[Fe][M]===1);if(ce.length>1&&Q("Ambiguous simultaneous signals"),!ce.length)continue;let J=Ye(ce[0],M);J.type==="cancel_all"||J.type==="cancel"?(Pe&&(J.type==="cancel_all"||Pe.id===J.id)&&(Pe=null),Te&&(J.type==="cancel_all"||Te.id===J.id)&&(Te=null)):J.type==="entry"&&!Me?Pe=J:J.type==="close"&&Me?(Te&&Q("Market close with active bracket is unsupported"),Pe=J):J.type==="exit"&&Me&&(Te=J)}return{version:Number(j[1]),plots:We,compatibility:x?"mit_advanced_order_subset":"mit_fixed_market_strategy_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT numeric strategy subset",trades:ht,openTrades:Me?[Me]:[],pending:[...Pe?[Pe]:[],...Te?[Te]:[]],netProfit:mt,positionSize:Me?.size??0,configuration:E,limitations:x?["Next-bar activation; literal or signal-bar numeric order arguments, one position, partial market closes and full bracket exit","Ambiguous intrabar fills rejected; no pyramiding, reversal, liquidation or external parity","No real orders"]:["Next observed open fills, fixed size, one position, full close","No liquidation, intrabar path, reversal, limit or stop orders","No external parity or real orders"]}}}function nr({orders:e,signalValues:t,resolveOrder:l,candles:m,cfg:S,slip:x,fee:w,version:H}){let W=[],be=[],ee=null,ae=0,j=()=>Math.sign(W[0]?.size??0),xe=()=>W.reduce((E,L)=>E+Math.abs(L.size),0);function _e(E,L,Z,R){(R<=0||!Number.isFinite(R))&&Q("Invalid simulated exit price");for(let q=0;q<W.length&&L>1e-10;){let O=W[q],F=Math.abs(O.size),fe=Math.min(L,F),K=Math.sign(O.size),U=(O.entry_price+R)*fe*w,ne=(R-O.entry_price)*fe*K-U;be.push({...O,size:fe*K,exit_id:Z,exit_time:E.openTime,exit_price:R,commission:U,profit:ne}),ae+=ne,L-=fe,F-fe<1e-10?W.splice(q,1):(O.size=K*(F-fe),q++)}}for(let E=0;E<m.length;E++){let L=m[E];if(ee){let R=ee;if(ee=null,R.type==="entry"){let q=L.open+R.direction*x;if(q<=0&&Q("Invalid simulated entry price"),j()&&j()!==R.direction&&_e(L,xe(),R.id,q),W.length<S.pyramiding){let O=(xe()+R.qty)*q,F=W.reduce((fe,K)=>fe+(q-K.entry_price)*K.size-Math.abs(K.size)*K.entry_price*w,0);O+R.qty*q*w>S.initialCapital+ae+F&&Q("Insufficient simulated capital"),W.push({entry_id:R.id,entry_time:L.openTime,entry_price:q,size:R.direction*R.qty})}}else if(W.length){let q=R.type==="close_all"?xe():W.filter(F=>F.entry_id===R.id).reduce((F,fe)=>F+Math.abs(fe.size),0),O=Math.min(q,R.qty??q*(R.qty_percent??100)/100);O>0&&_e(L,O,R.id??"close_all",L.open-j()*x)}}let Z=e.map((R,q)=>t[q][E]===1?R:null).filter(Boolean);if(Z.length>1&&Q("Ambiguous simultaneous signals"),Z.length){let R=l(Z[0],E);(R.type==="entry"&&(j()!==R.direction||W.length<S.pyramiding)||R.type==="close_all"&&W.length||R.type==="close"&&W.some(q=>q.entry_id===R.id))&&(ee=R)}}return{version:H,plots:[],compatibility:"mit_advanced_market_multi_entry_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT multi-entry market subset",trades:be,openTrades:W,pending:ee?[ee]:[],netProfit:ae,positionSize:W.reduce((E,L)=>E+L.size,0),configuration:S,limitations:["Next-open market fills; bounded pyramiding, FIFO closes, direction reversal","No simultaneous signals, conditional multi-entry orders, liquidation or external parity","No real orders"]}}}function rr({orders:e,signalValues:t,resolveOrder:l,candles:m,cfg:S,slip:x,fee:w,version:H}){let W=[],be=[],ee=new Map,ae=new Map,j=0,xe=null,_e=()=>Math.sign(W[0]?.size??0),E=()=>W.reduce((K,U)=>K+Math.abs(U.size),0),L=K=>W.filter(U=>U.entry_id===K).reduce((U,ne)=>U+Math.abs(ne.size),0);function Z(K,U,ne){if(ne.limit!==void 0){let he=ne.limit;return(U>0?K.open<=he:K.open>=he)?{price:K.open,atOpen:!0}:(U>0?K.low<=he:K.high>=he)?{price:he,atOpen:!1}:null}if(ne.stop!==void 0){let he=ne.stop;return(U>0?K.open>=he:K.open<=he)?{price:K.open+U*x,atOpen:!0}:(U>0?K.high>=he:K.low<=he)?{price:he+U*x,atOpen:!1}:null}return{price:K.open+U*x,atOpen:!0}}function R(K,U){if(U.limit===void 0||U.stop===void 0)return Z(K,U.direction,U);if(U.activated)return Z(K,U.direction,{limit:U.limit});let ne=Z(K,U.direction,{stop:U.stop});return ne?(U.activated=!0,ne.atOpen?Z(K,U.direction,{limit:U.limit}):(U.direction>0?U.limit>=U.stop:U.limit<=U.stop)?{price:U.stop,atOpen:!1}:((U.direction>0?K.low<=U.limit:K.high>=U.limit)&&Q("Ambiguous intrabar stop-limit activation and fill"),null)):null}function q(K,U){let ne=-_e();if(U.limit===void 0||U.stop===void 0)return Z(K,ne,U);(ne>0&&U.limit>=U.stop||ne<0&&U.limit<=U.stop)&&Q("Invalid bracket geometry");let he=Z(K,ne,{limit:U.limit}),oe=Z(K,ne,{stop:U.stop});return he?.atOpen?he:oe?.atOpen?oe:(he&&oe&&Q("Ambiguous same-bar stop and limit"),he??oe)}function O(){for(let[K,U]of ae)L(U.from)||ae.delete(K)}function F(K,U,ne,he,oe=null){if((!Number.isFinite(he)||he<=0)&&Q("Invalid simulated exit price"),oe!==null){let G=U;for(let X of W){if(G<=1e-10)break;X.entry_id!==oe&&Q("Bracket conflicts with FIFO allocation"),G-=Math.abs(X.size)}}for(let G=0;G<W.length&&U>1e-10;){let X=W[G],me=Math.min(U,Math.abs(X.size)),Ne=Math.sign(X.size),ge=(X.entry_price+he)*me*w,We=(he-X.entry_price)*me*Ne-ge;be.push({...X,size:me*Ne,exit_id:ne,exit_time:K.openTime,exit_price:he,commission:ge,profit:We}),j+=We,U-=me,Math.abs(X.size)-me<1e-10?W.splice(G,1):(X.size-=me*Ne,G++)}O()}function fe(K,U,ne){(!Number.isFinite(ne)||ne<=0)&&Q("Invalid simulated entry price"),_e()&&_e()!==U.direction&&F(K,E(),U.id,ne),W.length>=S.pyramiding&&Q("Concurrent pending orders exceed pyramiding limit");let he=(E()+U.qty)*ne,oe=W.reduce((G,X)=>G+(ne-X.entry_price)*X.size-Math.abs(X.size)*X.entry_price*w,0);he+U.qty*ne*w>S.initialCapital+j+oe&&Q("Insufficient simulated capital"),W.push({entry_id:U.id,entry_time:K.openTime,entry_price:ne,size:U.qty*U.direction})}for(let K=0;K<m.length;K++){let U=m[K],ne=[];if(xe){let G=xe;xe=null;let X=G.type==="close_all"?E():L(G.id),me=Math.min(X,G.qty??X*(G.qty_percent??100)/100);me>0&&ne.push({o:G,price:U.open-_e()*x,atOpen:!0,qty:me})}for(let G of ee.values()){let X=R(U,G);X&&ne.push({o:G,...X})}for(let G of ae.values())if(L(G.from)){let X=q(U,G);X&&ne.push({o:G,...X,qty:L(G.from)})}if(ne.length>1&&Q("Ambiguous concurrent conditional fills"),ne.length){let{o:G,price:X,qty:me}=ne[0];G.type==="entry"?(fe(U,G,X),ee.delete(G.id)):(F(U,me,G.id??"close_all",X,G.type==="exit"?G.from:null),G.type==="exit"&&ae.delete(G.id))}let he=e.filter((G,X)=>t[X][K]===1);if(he.length>1&&Q("Ambiguous simultaneous signals"),!he.length)continue;let oe=l(he[0],K);oe.type==="cancel_all"?(ee.clear(),ae.clear(),xe=null):oe.type==="cancel"?(ee.delete(oe.id),ae.delete(oe.id),xe?.id===oe.id&&(xe=null)):oe.type==="entry"?(_e()!==oe.direction||W.length<S.pyramiding)&&ee.set(oe.id,{...oe,activated:!1}):oe.type==="exit"&&L(oe.from)?([...ae.values()].some(G=>G.id!==oe.id&&G.from===oe.from)&&Q("Overlapping exit reservations unsupported"),ae.set(oe.id,oe)):(oe.type==="close"&&L(oe.id)||oe.type==="close_all"&&W.length)&&(ae.size&&Q("Market close with active bracket is unsupported"),xe=oe)}return{version:H,plots:[],compatibility:"mit_advanced_conditional_multi_entry_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT conditional multi-entry subset",trades:be,openTrades:W,pending:[...ee.values(),...ae.values(),...xe?[xe]:[]],netProfit:j,positionSize:W.reduce((K,U)=>K+U.size,0),configuration:S,limitations:["Next-bar activation; bounded pending IDs, conditional entry and bracket exits","Conflicting intrabar fills, FIFO conflicts and overlapping reservations rejected","No real orders or external parity"]}}}var Kt={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440};function xt(e,{allowSameSymbolContexts:t=!1,allowObservedUpdates:l=!1,allowWeekly:m=!1}={}){let S=m?{...Kt,"1W":10080}:Kt;if(typeof e!="string"||e.length>524288||new TextEncoder().encode(e).length>524288)throw Error("OHLCV file exceeds 512 KiB");let x=JSON.parse(e);if(x?.updates!==void 0&&!l)throw Error("Recorded updates require observed replay mode");let{datasetId:w,source:H,symbol:W,timeframe:be,rows:ee,tickSize:ae,contexts:j,libraries:xe=[]}=x??{};if(!vt(xe))throw Error("Invalid Pine library source pack");for(let R of[w,H,W])if(typeof R!="string"||R.length>120||!R.trim()||/[\u0000-\u001f\u007f]/.test(R))throw Error("Invalid dataset identity");if(typeof be!="string"||!Object.hasOwn(S,be)||!Array.isArray(ee)||!ee.length||ee.length>2e3)throw Error("Invalid timeframe or row count");if(ae!==void 0&&(!Number.isFinite(ae)||ae<1e-8||ae>1e6))throw Error("Invalid tickSize");let _e=S[be]*6e4;if(be==="1W"&&ee.some(R=>(R.timestamp-3456e5)%_e!==0))throw Error("Weekly candles must open Monday UTC");let E,L=ee.map(R=>{let{timestamp:q,open:O,high:F,low:fe,close:K,volume:U}=R??{};if(!Number.isSafeInteger(q)||q<0||q+_e>864e13||E!==void 0&&q!==E+_e||![O,F,fe,K,U].every(Number.isFinite)||F<Math.max(O,K,fe)||fe>Math.min(O,K)||U<0)throw Error("Invalid or discontinuous OHLCV");return E=q,{openTime:q,open:O,high:F,low:fe,close:K,volume:U}}),Z=[];if(j!==void 0){if(!Array.isArray(j)||j.length>4)throw Error("Up to four explicit external contexts supported");let R=new Set;for(let q of j){if(!q||Object.hasOwn(q,"contexts")||Object.hasOwn(q,"libraries"))throw Error("Nested external contexts unsupported");let O=xt(JSON.stringify(q),{allowWeekly:m}),F=JSON.stringify([O.identity.symbol,O.identity.timeframe]);if(R.has(F)||O.identity.symbol===W&&(!t&&S[O.identity.timeframe]*6e4>=_e||S[O.identity.timeframe]*6e4===_e))throw Error("Duplicate or non-lower same-symbol external context");R.add(F),Z.push({symbol:O.identity.symbol,interval:S[O.identity.timeframe]*6e4,candles:O.candles,identity:O.identity})}}return{identity:{datasetId:w,source:H,symbol:W,timeframe:be,...ae===void 0?{}:{tickSize:ae},...Z.length?{contexts:Z.map(R=>R.identity)}:{}},candles:L,contexts:Z,libraries:xe}}var sr={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440},ir=async e=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e))),t=>t.toString(16).padStart(2,"0")).join("");async function ar({source:e,dataset:t,mode:l},m=()=>{}){if(l!==void 0&&!["indicator","alert-replay","strategy","advanced-strategy"].includes(l))return{parse:"not run",execution:"unavailable",error:"Unsupported Pine execution mode."};let S;try{S=xt(t)}catch(x){return{parse:"not run",execution:"not run",error:String(x.message).slice(0,500)}}try{let x={interval:sr[S.identity.timeframe]*6e4,tickSize:S.identity.tickSize,alertReplay:l==="alert-replay",advanced:l==="advanced-strategy",contexts:S.contexts,symbol:S.identity.symbol,libraries:S.libraries},w=["strategy","advanced-strategy"].includes(l)?Ht(e,S.candles,x):ot(e,S.candles,x);return m(),{...w,parse:"passed",execution:"passed",data:{...S.identity,sha256:await ir(t),rows:S.candles.length,firstOpen:S.candles[0].openTime,lastOpen:S.candles.at(-1).openTime}}}catch(x){return{parse:"failed",execution:"not run",error:String(x.message).slice(0,500)}}}if(typeof DedicatedWorkerGlobalScope<"u"&&globalThis instanceof DedicatedWorkerGlobalScope){for(let e of["fetch","XMLHttpRequest","WebSocket","WebSocketStream","EventSource","WebTransport","RTCPeerConnection","webkitRTCPeerConnection","importScripts","Worker","SharedWorker","BroadcastChannel","indexedDB","caches"])Object.defineProperty(globalThis,e,{value:void 0,writable:!1,configurable:!1});globalThis.addEventListener("message",async({data:e,ports:[t]})=>{if(t){t.postMessage({type:"loaded"});try{let l=await ar(e,()=>t.postMessage({type:"parsed"}));t.postMessage({type:"result",result:l})}finally{t.close()}}},{once:!0})}export{xt as parseMitDataset,ar as runMitIndicator};
