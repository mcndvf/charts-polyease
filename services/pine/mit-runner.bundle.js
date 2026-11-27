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
var Yt={"Std.greaterOrEqual":{stdName:"Std.greaterOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.lessOrEqual":{stdName:"Std.lessOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.equal":{stdName:"Std.equal",returnsBoolean:!0,supportsEpsilon:!0},"Std.greater":{stdName:"Std.greater",returnsBoolean:!0,supportsEpsilon:!0},"Std.less":{stdName:"Std.less",returnsBoolean:!0,supportsEpsilon:!0}},Zt={"Std.ge":{stdName:"Std.ge",returnsBoolean:!1},"Std.le":{stdName:"Std.le",returnsBoolean:!1},"Std.eq":{stdName:"Std.eq",returnsBoolean:!1},"Std.neq":{stdName:"Std.neq",returnsBoolean:!1},"Std.gt":{stdName:"Std.gt",returnsBoolean:!1},"Std.lt":{stdName:"Std.lt",returnsBoolean:!1}};({...Yt,...Zt});var Jt={"math.abs":{jsName:"Math.abs",isMath:!0,argCount:1,description:"Absolute value"},"math.sign":{jsName:"Math.sign",isMath:!0,argCount:1,description:"Sign of number (-1, 0, 1)"},"math.floor":{jsName:"Math.floor",isMath:!0,argCount:1,description:"Round down to nearest integer"},"math.ceil":{jsName:"Math.ceil",isMath:!0,argCount:1,description:"Round up to nearest integer"},"math.round":{jsName:"Math.round",isMath:!0,argCount:1,description:"Round to nearest integer"},"math.round_to_mintick":{jsName:"_roundToMintick",isMath:!1,argCount:1,description:"Round to minimum tick size"}},Xt={"math.pow":{jsName:"Math.pow",isMath:!0,argCount:2,description:"Base raised to power"},"math.sqrt":{jsName:"Math.sqrt",isMath:!0,argCount:1,description:"Square root"},"math.exp":{jsName:"Math.exp",isMath:!0,argCount:1,description:"e raised to power"},"math.log":{jsName:"Math.log",isMath:!0,argCount:1,description:"Natural logarithm"},"math.log10":{jsName:"Math.log10",isMath:!0,argCount:1,description:"Base 10 logarithm"}},Qt={"math.sin":{jsName:"Math.sin",isMath:!0,argCount:1,description:"Sine (radians)"},"math.cos":{jsName:"Math.cos",isMath:!0,argCount:1,description:"Cosine (radians)"},"math.tan":{jsName:"Math.tan",isMath:!0,argCount:1,description:"Tangent (radians)"},"math.asin":{jsName:"Math.asin",isMath:!0,argCount:1,description:"Arcsine (returns radians)"},"math.acos":{jsName:"Math.acos",isMath:!0,argCount:1,description:"Arccosine (returns radians)"},"math.atan":{jsName:"Math.atan",isMath:!0,argCount:1,description:"Arctangent (returns radians)"},"math.todegrees":{jsName:"_toDegrees",isMath:!1,argCount:1,description:"Convert radians to degrees"},"math.toradians":{jsName:"_toRadians",isMath:!1,argCount:1,description:"Convert degrees to radians"}},en={"math.max":{jsName:"Math.max",isMath:!0,minArgs:2,description:"Maximum of values"},"math.min":{jsName:"Math.min",isMath:!0,minArgs:2,description:"Minimum of values"},"math.avg":{jsName:"_avg",isMath:!1,minArgs:2,description:"Average of values"},"math.sum":{jsName:"_pineSum",isMath:!1,minArgs:1,description:"Sum of values"}},tn={"math.random":{jsName:"Math.random",isMath:!0,argCount:0,description:"Random number between 0 and 1"}},Ft={...Jt,...Xt,...Qt,...en,...tn};var nn={"ta.sma":{stdName:"Std.sma",needsSeries:!0,contextArg:!0,argCount:2,description:"Simple Moving Average"},"ta.ema":{stdName:"Std.ema",needsSeries:!0,contextArg:!0,argCount:2,description:"Exponential Moving Average"},"ta.wma":{stdName:"Std.wma",needsSeries:!0,contextArg:!0,argCount:2,description:"Weighted Moving Average"},"ta.rma":{stdName:"Std.rma",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Moving Average (used in RSI)"},"ta.vwma":{stdName:"Std.vwma",needsSeries:!0,contextArg:!0,argCount:2,description:"Volume-Weighted Moving Average"},"ta.swma":{stdName:"Std.swma",needsSeries:!0,contextArg:!0,argCount:1,description:"Symmetrically Weighted Moving Average (length 4)"},"ta.alma":{stdName:"Std.alma",needsSeries:!0,contextArg:!0,argCount:4,description:"Arnaud Legoux Moving Average (series, length, offset, sigma)"},"ta.hma":{stdName:"StdPlus.hma",needsSeries:!0,contextArg:!0,argCount:2,description:"Hull Moving Average"},"ta.linreg":{stdName:"Std.linreg",needsSeries:!0,contextArg:!0,argCount:3,description:"Linear Regression (series, length, offset)"},"ta.smma":{stdName:"Std.smma",needsSeries:!0,contextArg:!0,argCount:2,description:"Smoothed Moving Average (SMMA)"},"ta.sum":{stdName:"Std.sum",needsSeries:!0,contextArg:!0,argCount:2,description:"Sliding sum of last y values of x"}},rn={"ta.rsi":{stdName:"Std.rsi",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Strength Index"},"ta.stoch":{stdName:"Std.stoch",needsSeries:!1,contextArg:!0,argCount:4,description:"Stochastic (close, high, low, length)"},"ta.tsi":{stdName:"Std.tsi",needsSeries:!0,contextArg:!0,argCount:3,description:"True Strength Index (series, short, long)"},"ta.cci":{stdName:"Std.cci",needsSeries:!0,contextArg:!0,argCount:2,description:"Commodity Channel Index (source, length)"},"ta.mfi":{stdName:"Std.mfi",needsSeries:!1,contextArg:!0,argCount:2,description:"Money Flow Index (hlc3, length)"},"ta.roc":{stdName:"Std.roc",needsSeries:!0,contextArg:!0,argCount:2,description:"Rate of Change"},"ta.mom":{stdName:"StdPlus.mom",needsSeries:!0,contextArg:!0,argCount:2,description:"Momentum"},"ta.change":{stdName:"Std.change",needsSeries:!0,contextArg:!1,argCount:2,description:"Difference from n bars ago"},"ta.percentrank":{stdName:"Std.percentrank",needsSeries:!0,contextArg:!0,argCount:2,description:"Percent Rank"},"ta.wpr":{stdName:"StdPlus.wpr",needsSeries:!1,contextArg:!0,argCount:1,description:"Williams %R oscillator (-100 to 0 range)"},"ta.cmo":{stdName:"StdPlus.cmo",needsSeries:!0,contextArg:!0,argCount:2,description:"Chande Momentum Oscillator"},"ta.ao":{stdName:"StdPlus.ao",needsSeries:!1,contextArg:!0,argCount:0,description:"Awesome Oscillator (Bill Williams)"}},sn={"ta.atr":{stdName:"Std.atr",needsSeries:!1,contextArg:!0,argCount:1,description:"Average True Range"},"ta.tr":{stdName:"Std.tr",needsSeries:!1,contextArg:!0,argCount:0,description:"True Range"},"ta.stdev":{stdName:"Std.stdev",needsSeries:!0,contextArg:!0,argCount:2,description:"Standard Deviation"},"ta.variance":{stdName:"Std.variance",needsSeries:!0,contextArg:!0,argCount:2,description:"Variance"},"ta.dev":{stdName:"Std.dev",needsSeries:!0,contextArg:!0,argCount:2,description:"Deviation from SMA"}},an={"ta.highest":{stdName:"Std.highest",needsSeries:!0,contextArg:!0,argCount:2,description:"Highest value over length bars"},"ta.lowest":{stdName:"Std.lowest",needsSeries:!0,contextArg:!0,argCount:2,description:"Lowest value over length bars"},"ta.highestbars":{stdName:"Std.highestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to highest bar"},"ta.lowestbars":{stdName:"Std.lowestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to lowest bar"},"ta.median":{stdName:"Std.median",needsSeries:!0,contextArg:!0,argCount:2,description:"Median value over length bars"},"ta.mode":{stdName:"Std.mode",needsSeries:!0,contextArg:!0,argCount:2,description:"Mode value over length bars"}},on={"ta.adx":{stdName:"Std.adx",needsSeries:!1,contextArg:!0,argCount:2,description:"Average Directional Index (diLength, adxSmoothing)"},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, atrPeriod)"},"ta.sar":{stdName:"Std.sar",needsSeries:!1,contextArg:!0,argCount:3,description:"Parabolic SAR (start, inc, max)"},"ta.pivothigh":{stdName:"Std.pivothigh",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot High (series, leftbars, rightbars)"},"ta.pivotlow":{stdName:"Std.pivotlow",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot Low (series, leftbars, rightbars)"}},ln={"ta.cross":{stdName:"Std.cross",needsSeries:!1,contextArg:!0,argCount:2,description:"Two series crossed each other"},"ta.crossover":{stdName:"StdPlus.crossover",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed above second"},"ta.crossunder":{stdName:"StdPlus.crossunder",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed below second"},"ta.rising":{stdName:"Std.rising",needsSeries:!0,contextArg:!0,argCount:2,description:"Series rising for length bars"},"ta.falling":{stdName:"Std.falling",needsSeries:!0,contextArg:!0,argCount:2,description:"Series falling for length bars"}},cn={"ta.obv":{stdName:"Std.obv",needsSeries:!1,contextArg:!0,argCount:0,description:"On Balance Volume"},"ta.cum":{stdName:"Std.cum",needsSeries:!0,contextArg:!0,argCount:1,description:"Cumulative sum"},"ta.accdist":{stdName:"Std.accdist",needsSeries:!1,contextArg:!0,argCount:0,description:"Accumulation/Distribution Index"},"ta.vwap":{stdName:"StdPlus.vwap",needsSeries:!1,contextArg:!0,argCount:0,description:"Volume-Weighted Average Price"}},un={"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)"},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)"},"ta.bbw":{stdName:"StdPlus.bbw",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands Width"},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)"},"ta.kcw":{stdName:"StdPlus.kcw",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels Width"},"ta.donchian":{stdName:"Std.donchian",needsSeries:!1,contextArg:!0,argCount:1,description:"Donchian Channels"}},pn={"ta.correlation":{stdName:"Std.correlation",needsSeries:!1,contextArg:!0,argCount:3,description:"Correlation coefficient (series1, series2, length)"},"ta.cov":{stdName:"Std.cov",needsSeries:!1,contextArg:!0,argCount:3,description:"Covariance (series1, series2, length)"}},dn={"ta.barssince":{stdName:"Std.barssince",needsSeries:!1,contextArg:!0,argCount:1,description:"Bars since condition was true"},"ta.valuewhen":{stdName:"Std.valuewhen",needsSeries:!1,contextArg:!0,argCount:3,description:"Value when condition was true (condition, source, occurrence)"}},Dt={"ta.macd":{stdName:"StdPlus.macd",needsSeries:!0,contextArg:!0,argCount:4,description:"MACD (series, fastLen, slowLen, signalLen)",outputCount:3,outputNames:["macdLine","signalLine","histogram"]},"ta.dmi":{stdName:"Std.dmi",needsSeries:!1,contextArg:!0,argCount:2,description:"Directional Movement Index (diLength, adxSmoothing)",outputCount:5,outputNames:["plusDI","minusDI","dx","adx","adxr"]},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, period)",outputCount:2,outputNames:["supertrend","direction"]}},Vt={...nn,...rn,...sn,...an,...on,...ln,...cn,...un,...pn,...dn},fn={year:{stdName:"Std.year",needsContext:!0,description:"Year of current bar in exchange timezone"},month:{stdName:"Std.month",needsContext:!0,description:"Month of current bar (1-12)"},weekofyear:{stdName:"Std.weekofyear",needsContext:!0,description:"Week number of year"},dayofmonth:{stdName:"Std.dayofmonth",needsContext:!0,description:"Day of month (1-31)"},dayofweek:{stdName:"Std.dayofweek",needsContext:!0,description:"Day of week (1=Sunday, 7=Saturday)"},hour:{stdName:"Std.hour",needsContext:!0,description:"Hour (0-23)"},minute:{stdName:"Std.minute",needsContext:!0,description:"Minute (0-59)"},second:{stdName:"Std.second",needsContext:!0,description:"Second (0-59)"}},hn={"timeframe.period":{stdName:"Std.period",needsContext:!0,description:'Current resolution string (e.g., "60", "D", "W")'},"timeframe.isdwm":{stdName:"Std.isdwm",needsContext:!0,description:"Is daily, weekly, or monthly timeframe"},"timeframe.isintraday":{stdName:"Std.isintraday",needsContext:!0,description:"Is intraday timeframe"},"timeframe.isdaily":{stdName:"Std.isdaily",needsContext:!0,description:"Is daily timeframe"},"timeframe.isweekly":{stdName:"Std.isweekly",needsContext:!0,description:"Is weekly timeframe"},"timeframe.ismonthly":{stdName:"Std.ismonthly",needsContext:!0,description:"Is monthly timeframe"},"timeframe.multiplier":{stdName:"Std.interval",needsContext:!0,description:"Timeframe multiplier"}},mn={time:{stdName:"Std.time",needsContext:!0,description:"UNIX time of current bar opening"},time_close:{stdName:"_getTimeClose",needsContext:!0,description:"UNIX time of current bar closing (calculated from bar open + timeframe)"},time_tradingday:{stdName:"_getTradingDayTime",needsContext:!0,description:"UNIX time of trading day start (midnight of the trading day)"}},gn={"session.ismarket":{stdName:"_isMarketSession",needsContext:!0,description:"Is regular market session"},"session.ispremarket":{stdName:"_isPremarket",needsContext:!0,description:"Is premarket session"},"session.ispostmarket":{stdName:"_isPostmarket",needsContext:!0,description:"Is postmarket session"}},zt={...fn,...hn,...mn,...gn},yn={"array.new":{stdName:"_arrayNew",description:"Create new array (Pine v6 generic, type stripped by parser)"},"array.new_line":{stdName:"_arrayNewLine",description:"Create new line array"},"array.new_box":{stdName:"_arrayNewBox",description:"Create new box array"},"array.new_label":{stdName:"_arrayNewLabel",description:"Create new label array"},"array.new_table":{stdName:"_arrayNewTable",description:"Create new table array"},"array.new_color":{stdName:"_arrayNewAny",description:"Create new color array"},"array.new_map":{stdName:"_arrayNewAny",description:"Create new map array"},"array.new_matrix":{stdName:"_arrayNewAny",description:"Create new matrix array"},"array.new_float":{stdName:"_arrayNewFloat",description:"Create new float array"},"array.new_int":{stdName:"_arrayNewInt",description:"Create new int array"},"array.new_bool":{stdName:"_arrayNewBool",description:"Create new bool array"},"array.new_string":{stdName:"_arrayNewString",description:"Create new string array"},"array.push":{stdName:"_arrayPush",description:"Add element to end"},"array.unshift":{stdName:"_arrayUnshift",description:"Add element to start"},"array.pop":{stdName:"_arrayPop",description:"Remove and return last element"},"array.shift":{stdName:"_arrayShift",description:"Remove and return first element"},"array.remove":{stdName:"_arrayRemove",description:"Remove and return element at index"},"array.get":{stdName:"_arrayGet",description:"Get element at index"},"array.set":{stdName:"_arraySet",description:"Set element at index"},"array.size":{stdName:"_arraySize",description:"Get array size"},"array.avg":{stdName:"_arrayAvg",description:"Average of array elements"},"array.sum":{stdName:"_arraySum",description:"Sum of array elements"},"array.min":{stdName:"_arrayMin",description:"Minimum element"},"array.max":{stdName:"_arrayMax",description:"Maximum element"},"array.stdev":{stdName:"_arrayStdev",description:"Standard deviation of elements"},"array.variance":{stdName:"_arrayVariance",description:"Variance of elements"},"array.sort":{stdName:"_arraySort",description:"Sort array"},"array.reverse":{stdName:"_arrayReverse",description:"Reverse array"},"array.slice":{stdName:"_arraySlice",description:"Get array slice"},"array.concat":{stdName:"_arrayConcat",description:"Concatenate arrays"},"array.copy":{stdName:"_arrayCopy",description:"Copy array"},"array.clear":{stdName:"_arrayClear",description:"Clear array"},"array.includes":{stdName:"_arrayIncludes",description:"Check if array includes value"},"array.indexof":{stdName:"_arrayIndexOf",description:"Find index of value"},"array.lastindexof":{stdName:"_arrayLastIndexOf",description:"Find last index of value"},"array.join":{stdName:"_arrayJoin",description:"Join array to string"},"array.from":{stdName:"_arrayFrom",description:"Create array from argument list"}},bn=`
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
${bn}`,Pn={...Cn,...Mn,...Tn,...$n,...kn,..._n,...vn,...An,...yn,...wn,...Sn,...Rn,...On};var Mt=["left","top","right","bottom","border_color","border_width","border_style","extend","xloc","bgcolor","text","text_size","text_color","text_halign","text_valign","text_wrap","force_overlay","text_font_family"],Tt=["x1","y1","x2","y2","xloc","extend","color","style","width","force_overlay"],$t=["x","y","text","xloc","yloc","color","style","textcolor","size","textalign","tooltip","text_font_family","force_overlay","text_formatting"],Rt=["line1","line2","color"],Ot=["position","columns","rows","bgcolor","frame_color","frame_width","border_color","border_width","force_overlay"],Pt=["table_id","column","row","text","width","height","text_color","text_halign","text_valign","text_size","bgcolor","tooltip","text_font_family","text_formatting"],Ln={box:{name:"box",functions:{new:{canonicalArgs:Mt,handleFields:{left:"left",top:"top",right:"right",bottom:"bottom",border_color:"border_color",border_width:"border_width",border_style:"border_style",extend:"extend",xloc:"xloc",bgcolor:"bgcolor",text:"text",text_size:"text_size",text_color:"text_color",text_halign:"text_halign",text_valign:"text_valign",text_wrap:"text_wrap",force_overlay:"force_overlay",text_font_family:"text_font_family"},visualEventArgs:Mt},delete:{canonicalArgs:["id"]},set_left:{canonicalArgs:["id","left"]},set_right:{canonicalArgs:["id","right"]},set_top:{canonicalArgs:["id","top"]},set_bottom:{canonicalArgs:["id","bottom"]},set_extend:{canonicalArgs:["id","extend"]},set_bgcolor:{canonicalArgs:["id","color"]},set_border_color:{canonicalArgs:["id","color"]},set_border_width:{canonicalArgs:["id","width"]},set_text_color:{canonicalArgs:["id","color"]},get_left:{canonicalArgs:["id"]},get_right:{canonicalArgs:["id"]},get_top:{canonicalArgs:["id"]},get_bottom:{canonicalArgs:["id"]}},constants:[]},line:{name:"line",functions:{new:{canonicalArgs:Tt,handleFields:{x1:"x1",y1:"y1",x2:"x2",y2:"y2",xloc:"xloc",extend:"extend",color:"color",style:"style",width:"width",force_overlay:"force_overlay"},visualEventArgs:Tt},delete:{canonicalArgs:["id"]},set_x2:{canonicalArgs:["id","x2"]},set_xy1:{canonicalArgs:["id","x","y"]},set_xy2:{canonicalArgs:["id","x","y"]},set_color:{canonicalArgs:["id","color"]},get_x2:{canonicalArgs:["id"]},get_y1:{canonicalArgs:["id"]},get_y2:{canonicalArgs:["id"]}},constants:[{name:"style_solid",value:"solid"},{name:"style_dashed",value:"dashed"},{name:"style_dotted",value:"dotted"},{name:"style_arrow_left",value:"arrow_left"},{name:"style_arrow_right",value:"arrow_right"},{name:"style_arrow_both",value:"arrow_both"}]},label:{name:"label",functions:{new:{canonicalArgs:$t,handleFields:{x:"x",y:"y",text:"text",xloc:"xloc",yloc:"yloc",color:"color",style:"style",textcolor:"textcolor",size:"size",textalign:"textalign",tooltip:"tooltip",text_font_family:"text_font_family",force_overlay:"force_overlay",text_formatting:"text_formatting"},visualEventArgs:$t},delete:{canonicalArgs:["id"]},set_text:{canonicalArgs:["id","text"]},get_text:{canonicalArgs:["id"]},set_tooltip:{canonicalArgs:["id","tooltip"]},set_textcolor:{canonicalArgs:["id","color"]},set_style:{canonicalArgs:["id","style"]},set_xy:{canonicalArgs:["id","x","y"]},set_x:{canonicalArgs:["id","x"]},set_y:{canonicalArgs:["id","y"]},get_y:{canonicalArgs:["id"]}},constants:[{name:"style_none",value:"none"},{name:"style_xcross",value:"xcross"},{name:"style_cross",value:"cross"},{name:"style_triangleup",value:"triangleup"},{name:"style_triangledown",value:"triangledown"},{name:"style_flag",value:"flag"},{name:"style_circle",value:"circle"},{name:"style_arrowup",value:"arrowup"},{name:"style_arrowdown",value:"arrowdown"},{name:"style_square",value:"square"},{name:"style_diamond",value:"diamond"},{name:"style_label_up",value:"label_up"},{name:"style_label_down",value:"label_down"},{name:"style_label_left",value:"label_left"},{name:"style_label_right",value:"label_right"},{name:"style_label_lower_left",value:"label_lower_left"},{name:"style_label_lower_right",value:"label_lower_right"},{name:"style_label_upper_left",value:"label_upper_left"},{name:"style_label_upper_right",value:"label_upper_right"},{name:"style_label_center",value:"label_center"}]},linefill:{name:"linefill",functions:{new:{canonicalArgs:Rt,handleFields:{line1:"line1",line2:"line2",color:"color"},visualEventArgs:Rt},delete:{canonicalArgs:["id"]},set_color:{canonicalArgs:["id","color"]},get_line1:{canonicalArgs:["id"]},get_line2:{canonicalArgs:["id"]}},constants:[]},table:{name:"table",functions:{new:{canonicalArgs:Ot,handleFields:{position:"position",columns:"columns",rows:"rows",bgcolor:"bgcolor",frame_color:"frame_color",frame_width:"frame_width",border_color:"border_color",border_width:"border_width",force_overlay:"force_overlay"},visualEventArgs:Ot},cell:{canonicalArgs:Pt,visualEventArgs:Pt},clear:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]},merge_cells:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]}},constants:[]}};function Bn(e){return Ln[e]}function Fn(e,t){return Bn(e)?.functions[t]}var Lt=new Map;function Dn(){let e=[Vt,Ft,zt,Pn,Dt];for(let t of e)for(let[l,m]of Object.entries(t))Lt.has(l)||Lt.set(l,m)}Dn();var Vn={"box.new":{colors:["border_color","bgcolor"],linewidth:"border_width"},"label.new":{colors:["color","textcolor"]},"line.new":{colors:["color"],linewidth:"width"},"linefill.new":{colors:["color"]},"table.cell":{colors:["text_color","bgcolor"]}};function zn(){let e={};for(let[t,l]of Object.entries(Vn)){let[m,I]=t.split("."),x=m&&I?Fn(m,I)?.visualEventArgs:void 0;if(!x)continue;let w=l.colors.map(U=>x.indexOf(U)).filter(U=>U>=0),H=l.linewidth===void 0?null:x.indexOf(l.linewidth);e[t]={colorIndices:w,linewidthIndex:typeof H=="number"&&H>=0?H:null}}return e}var Un=zn(),lr=`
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
`;var c=(function(e){return e.IDENTIFIER="IDENTIFIER",e.NUMBER="NUMBER",e.STRING="STRING",e.BOOLEAN="BOOLEAN",e.COLOR="COLOR",e.NA="NA",e.KEYWORD="KEYWORD",e.OPERATOR="OPERATOR",e.LPAREN="LPAREN",e.RPAREN="RPAREN",e.LBRACKET="LBRACKET",e.RBRACKET="RBRACKET",e.LBRACE="LBRACE",e.RBRACE="RBRACE",e.COMMA="COMMA",e.DOT="DOT",e.COLON="COLON",e.NEWLINE="NEWLINE",e.INDENT="INDENT",e.DEDENT="DEDENT",e.EOF="EOF",e})({}),Wn=new Set(["if","else","for","while","do","switch","var","varip","const","let","return","break","continue","export","import","type","method","in"]),Ut=["==","!=",">=","<=","=>",":=","+=","-=","*=","/=","%=","and","or","not","?",":","+","-","*","/","%",">","<","="],qn=Ut.filter(e=>!/[a-z]/.test(e)).sort((e,t)=>t.length-e.length),jn=class{constructor(e){this.pos=0,this.line=1,this.column=1,this.indentStack=[0],this.tokens=[],this.bracketDepth=0,this.code=e.replace(/\r\n/g,`
`)}tokenize(){for(;this.pos<this.code.length;){let e=this.code[this.pos];if(e===`
`){this.handleNewline();continue}if(/\s/.test(e)){this.advance();continue}if(e==="/"){if(this.peek()==="/"&&!this.code.slice(this.pos).startsWith("//version")){this.skipLineComment();continue}if(this.peek()==="*"){this.skipBlockComment();continue}}if(/\d/.test(e)||e==="."&&/\d/.test(this.peek())){this.readNumber();continue}if(e==='"'||e==="'"){this.readString(e);continue}if(/[a-zA-Z_]/.test(e)){this.readIdentifier();continue}if(e==="#"&&/[0-9A-Fa-f]/.test(this.peek())){this.readColor();continue}if(!this.handlePunctuation(e)&&!this.handleOperator())throw new Error(`Unexpected character: '${e}' at ${this.line}:${this.column}`)}for(;this.indentStack.length>1;)this.indentStack.pop(),this.addToken(c.DEDENT,"",0);return this.addToken(c.EOF,"",0),this.tokens}advance(e=1){for(let t=0;t<e;t++)this.code[this.pos]===`
`?(this.line++,this.column=1):this.column++,this.pos++}peek(e=1){return this.code[this.pos+e]||""}addToken(e,t,l){this.tokens.push({type:e,value:t,line:this.line,column:this.column,start:this.pos,end:this.pos+l})}lastTokenIsContinuationCue(){if(this.tokens.length===0)return!1;let e=this.tokens[this.tokens.length-1];return e.type===c.COMMA||e.type===c.COLON?!0:!(e.type!==c.OPERATOR||e.value==="=>")}nextLineStartsWithContinuationCue(){let e=this.pos+1;for(;e<this.code.length&&(this.code[e]===" "||this.code[e]==="	");)e++;if(e>=this.code.length||this.code[e]===`
`||this.code[e]==="/"&&this.code[e+1]==="/")return!1;let t=this.code[e];if(t==="+"||t==="*"||t==="/"||t==="%")return!0;if(this.code.startsWith("and",e)){let l=this.code[e+3]||"";return!/[a-zA-Z0-9_]/.test(l)}if(this.code.startsWith("or",e)){let l=this.code[e+2]||"";return!/[a-zA-Z0-9_]/.test(l)}return!1}handleNewline(){if(this.bracketDepth>0||this.lastTokenIsContinuationCue()||this.nextLineStartsWithContinuationCue()){for(this.advance();this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)this.advance();return}this.addToken(c.NEWLINE,`
`,1),this.advance();let e=0;for(;this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)e+=this.code[this.pos]==="	"?4:1,this.advance();if(this.pos>=this.code.length||this.code[this.pos]===`
`||this.code[this.pos]==="/"&&this.peek()==="/")return;let t=this.indentStack[this.indentStack.length-1];if(e>t)this.indentStack.push(e),this.addToken(c.INDENT,"",0);else if(e<t){for(;this.indentStack.length>1&&e<this.indentStack[this.indentStack.length-1];)this.indentStack.pop(),this.addToken(c.DEDENT,"",0);if(e!==this.indentStack[this.indentStack.length-1])throw new Error(`Indentation error at ${this.line}:${this.column}. Expected ${this.indentStack[this.indentStack.length-1]}, got ${e}`)}}skipLineComment(){for(;this.pos<this.code.length&&this.code[this.pos]!==`
`;)this.pos++}skipBlockComment(){this.advance(),this.advance();let e=1;for(;this.pos<this.code.length&&e>0;)this.code[this.pos]==="/"&&this.peek()==="*"?(e++,this.advance(),this.advance()):this.code[this.pos]==="*"&&this.peek()==="/"?(e--,this.advance(),this.advance()):this.code[this.pos]===`
`?(this.line++,this.column=1,this.pos++):this.advance();if(e>0)throw new Error(`Unterminated block comment at ${this.line}:${this.column}`)}readNumber(){let e="",t=!1,l=this.pos;for(;this.pos<this.code.length&&(/\d/.test(this.code[this.pos])||this.code[this.pos]===".");){if(this.code[this.pos]==="."){if(t)break;t=!0}e+=this.code[this.pos],this.advance()}if(this.code[this.pos]==="e"||this.code[this.pos]==="E")for(e+=this.code[this.pos],this.advance(),(this.code[this.pos]==="+"||this.code[this.pos]==="-")&&(e+=this.code[this.pos],this.advance());this.pos<this.code.length&&/\d/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:c.NUMBER,value:e,line:this.line,column:this.column-e.length,start:l,end:this.pos})}readString(e){let t="",l=this.pos,m=this.line,I=this.column;for(this.advance();this.pos<this.code.length&&this.code[this.pos]!==e;){if(this.code[this.pos]===`
`)throw new Error(`Unterminated string literal at ${m}:${I}. String contains unescaped newline.`);if(this.code[this.pos]==="\\"){if(this.advance(),this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${m}:${I}. Unexpected end of input after escape character.`);let x=this.code[this.pos];switch(x){case"n":t+=`
`;break;case"t":t+="	";break;case"r":t+="\r";break;case"\\":t+="\\";break;case'"':t+='"';break;case"'":t+="'";break;case"0":t+="\0";break;case"b":t+="\b";break;case"f":t+="\f";break;case"v":t+="\v";break;case"u":if(this.pos+4<this.code.length){let w=this.code.slice(this.pos+1,this.pos+5);/^[0-9A-Fa-f]{4}$/.test(w)?(t+=String.fromCharCode(Number.parseInt(w,16)),this.advance(),this.advance(),this.advance(),this.advance()):t+="\\u"}else t+="\\u";break;case"x":if(this.pos+2<this.code.length){let w=this.code.slice(this.pos+1,this.pos+3);/^[0-9A-Fa-f]{2}$/.test(w)?(t+=String.fromCharCode(Number.parseInt(w,16)),this.advance(),this.advance()):t+="\\x"}else t+="\\x";break;default:t+=x}}else t+=this.code[this.pos];this.advance()}if(this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${m}:${I}. Missing closing quote.`);this.advance(),this.tokens.push({type:c.STRING,value:t,line:this.line,column:this.column-t.length-2,start:l,end:this.pos})}readIdentifier(){let e="",t=this.pos;for(;this.pos<this.code.length&&/[a-zA-Z0-9_]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();if(e==="true"||e==="false")this.tokens.push({type:c.BOOLEAN,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos});else if(e==="na"){let l=this.pos;for(;l<this.code.length&&(this.code[l]===" "||this.code[l]==="	");)l++;let m=this.code[l]==="(";this.tokens.push({type:m?c.IDENTIFIER:c.NA,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}else Wn.has(e)||Ut.includes(e)?["and","or","not"].includes(e)?this.tokens.push({type:c.OPERATOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:c.KEYWORD,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:c.IDENTIFIER,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}readColor(){let e="#",t=this.pos;for(this.advance();this.pos<this.code.length&&/[0-9A-Fa-f]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:c.COLOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}handlePunctuation(e){if(e===":"&&this.peek()==="=")return!1;let t={"(":c.LPAREN,")":c.RPAREN,"[":c.LBRACKET,"]":c.RBRACKET,"{":c.LBRACE,"}":c.RBRACE,",":c.COMMA,":":c.COLON,".":c.DOT};return t[e]?(e==="("||e==="["||e==="{"?this.bracketDepth++:(e===")"||e==="]"||e==="}")&&this.bracketDepth>0&&this.bracketDepth--,this.addToken(t[e],e,1),this.advance(),!0):!1}handleOperator(){for(let e of qn)if(this.code.slice(this.pos,this.pos+e.length)===e)return this.addToken(c.OPERATOR,e,e.length),this.advance(e.length),!0;return!1}},Nt=class extends Error{constructor(e,t,l,m){super(`[line ${t}:${l}] Error at '${m}': ${e}`),this.name="ParseError",this.line=t,this.column=l,this.tokenValue=m}},Gn=1e5,Bt=["int","float","bool","string","color","line","label","box","table","array","map","matrix"],Hn=class{constructor(e){if(this.current=0,this.errors=[],this.recursionDepth=0,e.length>1e5)throw new Error(`Input too large: ${e.length} tokens exceeds maximum of ${Gn}`);this.tokens=e}match(...e){for(let t of e)if(this.check(t))return this.advance(),!0;return!1}matchOperator(...e){return(this.check(c.OPERATOR)||this.check(c.KEYWORD))&&e.includes(this.peek().value)?(this.advance(),!0):!1}check(e){return this.isAtEnd()?!1:this.peek().type===e}advance(){return this.isAtEnd()||this.current++,this.previous()}isAtEnd(){return this.peek().type===c.EOF}peek(){return this.tokens[this.current]}peekNext(){return this.tokens[this.current+1]}previous(){return this.tokens[this.current-1]}consume(e,t){if(this.check(e))return this.advance();throw this.error(this.peek(),t)}error(e,t){return new Nt(t,e.line,e.column,e.value)}synchronize(){for(this.advance();!this.isAtEnd();){if(this.previous().type===c.NEWLINE)return;switch(this.peek().type){case c.KEYWORD:case c.RBRACE:case c.RPAREN:case c.RBRACKET:return}this.advance()}}checkTypeAnnotation(){if(!this.check(c.IDENTIFIER))return!1;let e=this.peek().value;return Bt.includes(e)}checkTypeAnnotationWithToken(e){return Bt.includes(e.value)}withLocation(e,t,l){let m=l||this.previous();return{...e,start:t.start,end:m.end,loc:{start:{line:t.line,column:t.column},end:{line:m.line,column:m.column}}}}},Kn=class extends Hn{parseExpression(){if(this.recursionDepth++,this.recursionDepth>500)throw this.error(this.peek(),"Maximum recursion depth (500) exceeded. Expression is too deeply nested.");try{return this.parseTernary()}finally{this.recursionDepth--}}parseTernary(){let e=this.parseLogicalOr();if(this.check(c.OPERATOR)&&this.peek().value==="?"){this.advance();let t=this.parseExpression();if(!this.match(c.COLON))throw this.error(this.peek(),"Expected : in ternary.");return{type:"ConditionalExpression",test:e,consequent:t,alternate:this.parseExpression()}}return e}parseLogicalOr(){let e=this.parseLogicalAnd();for(;this.matchOperator("or");){let l=this.parseLogicalAnd();e={type:"BinaryExpression",operator:"or",left:e,right:l}}return e}parseLogicalAnd(){let e=this.parseEquality();for(;this.matchOperator("and");){let l=this.parseEquality();e={type:"BinaryExpression",operator:"and",left:e,right:l}}return e}parseEquality(){let e=this.parseComparison();for(;this.matchOperator("==","!=");){let t=this.previous().value,l=this.parseComparison();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseComparison(){let e=this.parseTerm();for(;this.matchOperator(">","<",">=","<=");){let t=this.previous().value,l=this.parseTerm();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseTerm(){let e=this.parseFactor();for(;this.matchOperator("+","-");){let t=this.previous().value,l=this.parseFactor();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseFactor(){let e=this.parseUnary();for(;this.matchOperator("*","/","%");){let t=this.previous().value,l=this.parseUnary();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseUnary(){return this.matchOperator("not","-","+")?{type:"UnaryExpression",operator:this.previous().value,argument:this.parseUnary(),prefix:!0}:this.parseCallOrMember()}parseCallOrMember(){let e=this.parsePrimary();for(;;)if(this.match(c.LPAREN))e=this.finishCall(e);else if(this.match(c.DOT)){let t=this.consumeIdentifierLike("Expected property name after .");e={type:"MemberExpression",object:e,property:{type:"Identifier",name:t.value},computed:!1}}else if(this.match(c.LBRACKET)){let t=this.parseExpression();this.consume(c.RBRACKET,"Expected ]"),e={type:"MemberExpression",object:e,property:t,computed:!0}}else if(this.isGenericCallStart()){this.advance();let t=[];do t.push(this.parseTypeAnnotation());while(this.match(c.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.");if(this.check(c.LPAREN))this.advance(),e=this.finishCall(e,t);else throw this.error(this.peek(),"Expected ( after generic arguments.")}else break;return e}finishCall(e,t){let l=[];if(!this.check(c.RPAREN))do if((this.check(c.IDENTIFIER)||this.check(c.KEYWORD))&&this.peekNext()?.value==="="){let m=this.consumeIdentifierLike("Expected argument name.").value;this.advance();let I=this.parseExpression();l.push({type:"AssignmentExpression",operator:"=",left:{type:"Identifier",name:m},right:I})}else l.push(this.parseExpression());while(this.match(c.COMMA));return this.consume(c.RPAREN,"Expected ) after arguments."),{type:"CallExpression",callee:e,arguments:l,typeArguments:t}}consumeIdentifierLike(e){if(this.check(c.IDENTIFIER)||this.check(c.KEYWORD))return this.advance();throw this.error(this.peek(),e)}isGenericCallStart(){if(!(this.check(c.OPERATOR)&&this.peek().value==="<"))return!1;let e=this.current,t=0;for(;e<this.tokens.length;){let l=this.tokens[e];if(l.type===c.OPERATOR&&l.value==="<"){t++,e++;continue}if(l.type===c.OPERATOR&&l.value===">"){if(t--,t===0)return this.tokens[e+1]?.type===c.LPAREN;if(t<0)return!1;e++;continue}if(t>0&&!(l.type===c.IDENTIFIER||l.type===c.KEYWORD||l.type===c.COMMA||l.type===c.LBRACKET||l.type===c.RBRACKET))return!1;e++}return!1}},Yn=class extends Kn{parse(){return this.parseWithErrors().program}parseWithErrors(){this.errors=[];let e=[],t=5;for(;!this.isAtEnd();)if(!this.match(c.NEWLINE))try{let l=this.parseStatement();l&&e.push(l)}catch(l){if(l instanceof Nt)this.errors.push(l);else if(l instanceof Error){let m=this.peek();this.errors.push(new Nt(l.message,m.line,m.column,m.value))}this.synchronize()}return{program:{type:"Program",body:e,version:t},errors:this.errors,hasErrors:this.errors.length>0}}getErrors(){return[...this.errors]}parseStatement(){if(this.match(c.KEYWORD)){let t=this.previous().value;switch(t){case"if":return this.parseIfStatement();case"for":return this.parseForStatement();case"while":return this.parseWhileStatement();case"return":return this.parseReturnStatement();case"break":return{type:"BreakStatement"};case"continue":return{type:"ContinueStatement"};case"var":case"varip":case"const":case"let":return this.parseQualifiedDeclarationList(t);case"switch":return this.parseSwitchStatement();case"type":return this.parseTypeDefinition();case"import":return this.parseImportStatement();case"export":return this.parseExportDeclaration();case"method":return this.parseMethodDeclaration()}this.current--}if(this.check(c.IDENTIFIER)&&this.peekNext()?.type===c.LPAREN&&this.isFunctionDeclaration())return this.parseFunctionDeclaration();if(this.check(c.IDENTIFIER)||this.check(c.LBRACKET)||this.checkTypeAnnotation()){let t=this.current;try{let l=this.parseVariableOrAssignment();if(!this.check(c.COMMA))return l;let m=[l];for(;this.match(c.COMMA);)m.push(this.parseVariableOrAssignment());return{type:"BlockStatement",body:m}}catch(l){if(!(l instanceof Nt))throw l;this.current=t}}let e=this.parseExpression();if(this.check(c.COMMA)){let t=[{type:"ExpressionStatement",expression:e}];for(;this.match(c.COMMA);)t.push({type:"ExpressionStatement",expression:this.parseExpression()});if(this.match(c.NEWLINE)||this.check(c.DEDENT)||this.isAtEnd())return{type:"BlockStatement",body:t};throw this.error(this.peek(),"Expected newline after statement.")}if(this.match(c.NEWLINE)||this.check(c.DEDENT)||this.isAtEnd())return{type:"ExpressionStatement",expression:e};throw this.error(this.peek(),"Expected newline after statement.")}parseBlock(){for(;this.match(c.NEWLINE););this.consume(c.INDENT,"Expected indentation for block.");let e=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let t=this.parseStatement();t&&e.push(t)}return this.consume(c.DEDENT,"Expected end of block (dedent)."),{type:"BlockStatement",body:e}}parseIfStatement(){let e=this.parseExpression(),t;this.check(c.NEWLINE)?(this.advance(),t=this.parseBlock()):t=this.parseBlock();let l;return this.check(c.KEYWORD)&&this.peek().value==="else"&&(this.advance(),this.check(c.NEWLINE)?(this.advance(),l=this.parseBlock()):this.check(c.KEYWORD)&&this.peek().value==="if"?(this.advance(),l=this.parseIfStatement()):l=this.parseBlock()),{type:"IfStatement",test:e,consequent:t,alternate:l}}parseWhileStatement(){let e=this.parseExpression();return this.match(c.NEWLINE)?{type:"WhileStatement",test:e,body:this.parseBlock()}:{type:"WhileStatement",test:e,body:this.parseBlock()}}parseForStatement(){let e;if(this.match(c.LBRACKET)){let l=[];do{let x=this.consume(c.IDENTIFIER,"Expected identifier in tuple.").value;l.push({type:"Identifier",name:x})}while(this.match(c.COMMA));if(this.consume(c.RBRACKET,"Expected ]"),e=l,this.check(c.KEYWORD)&&this.peek().value==="in")this.advance();else throw this.error(this.peek(),'Expected "in" after tuple in for loop.');let m=this.parseExpression(),I;if(this.match(c.NEWLINE))I=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:e,right:m,body:I}}let t={type:"Identifier",name:this.consume(c.IDENTIFIER,"Expected variable name after for.").value};if(this.check(c.KEYWORD)&&this.peek().value==="in"){this.advance();let l=this.parseExpression(),m;if(this.match(c.NEWLINE))m=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:t,right:l,body:m}}if(this.check(c.OPERATOR)&&this.peek().value==="="){this.advance();let l=this.parseExpression(),m=this.consume(c.IDENTIFIER,'Expected "to" in for loop.');if(m.value!=="to")throw this.error(m,'Expected "to".');let I=this.parseExpression(),x;if(this.check(c.IDENTIFIER)&&this.peek().value==="by"&&(this.advance(),x=this.parseExpression()),this.match(c.NEWLINE)){let w=this.parseBlock();return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:t,right:l},test:{type:"BinaryExpression",operator:"<=",left:t,right:I},update:x,body:w}}throw this.error(this.peek(),"Expected newline before loop body.")}throw this.error(this.peek(),'Expected "=" or "in" in for loop.')}parseReturnStatement(){return this.check(c.NEWLINE)?{type:"ReturnStatement"}:{type:"ReturnStatement",argument:this.parseExpression()}}parseSwitchStatement(){let e;this.match(c.NEWLINE)||(e=this.parseExpression(),this.consume(c.NEWLINE,"Expected newline after switch discriminant.")),this.consume(c.INDENT,"Expected indentation for switch body.");let t=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let l=null;if(this.check(c.OPERATOR)&&this.peek().value==="=>")this.advance(),l=null;else{l=this.parseExpression();let I=this.consume(c.OPERATOR,"Expected => in switch case.");if(I.value!=="=>")throw this.error(I,"Expected =>")}let m;this.match(c.NEWLINE)?m=this.parseBlock():m=this.parseExpression(),t.push({type:"SwitchCase",test:l,consequent:m}),this.match(c.NEWLINE)}return this.consume(c.DEDENT,"Expected dedent after switch."),{type:"SwitchStatement",discriminant:e,cases:t}}parseTypeDefinition(){let e=this.consume(c.IDENTIFIER,"Expected type name.").value;this.consume(c.NEWLINE,"Expected newline after type name."),this.consume(c.INDENT,"Expected indentation for type fields.");let t=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let l;if(this.checkTypeAnnotation())l=this.parseTypeAnnotation();else if(this.isUserTypeFieldPrefix())for(this.advance();this.check(c.LBRACKET)&&this.peekNext()?.type===c.RBRACKET;)this.advance(),this.advance();let m=this.consume(c.IDENTIFIER,"Expected field name.").value,I=null;this.check(c.OPERATOR)&&this.peek().value==="="&&(this.advance(),I=this.parseExpression()),t.push({type:"VariableDeclaration",id:{type:"Identifier",name:m},init:I,kind:"let",typeAnnotation:l}),this.match(c.NEWLINE)}return this.consume(c.DEDENT,"Expected dedent after type definition."),{type:"TypeDefinition",name:e,fields:t}}parseFunctionDeclaration(){let e=this.consume(c.IDENTIFIER,"Expected function name.").value;this.consume(c.LPAREN,"Expected ( after function name.");let t=[];if(!this.check(c.RPAREN))do{let I;if(this.check(c.IDENTIFIER)){let w=this.peekNext();if((w?.type===c.IDENTIFIER||w?.value==="<"||this.checkTypeAnnotation())&&(this.checkTypeAnnotation()||w?.type===c.IDENTIFIER&&!["=",",",")"].includes(w.value)))try{let H=this.current;I=this.parseTypeAnnotation(),this.check(c.IDENTIFIER)||(this.current=H,I=void 0)}catch{I=void 0}}let x=this.consume(c.IDENTIFIER,"Expected parameter name.").value;t.push({type:"Identifier",name:x,typeAnnotation:I}),this.check(c.OPERATOR)&&this.peek().value==="="&&(this.advance(),this.parseExpression())}while(this.match(c.COMMA));this.consume(c.RPAREN,"Expected ) after parameters.");let l=this.consume(c.OPERATOR,"Expected =>");if(l.value!=="=>")throw this.error(l,"Expected => in function declaration.");let m;return this.match(c.NEWLINE)?m=this.parseBlock():m=this.parseExpression(),{type:"FunctionDeclaration",id:{type:"Identifier",name:e},params:t,body:m}}isUserTypeFieldPrefix(){if(!this.check(c.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===c.LBRACKET&&this.tokens[e+1]?.type===c.RBRACKET;)e+=2;return this.tokens[e]?.type===c.IDENTIFIER}isUserTypePrefix(){if(!this.check(c.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===c.LBRACKET&&this.tokens[e+1]?.type===c.RBRACKET;)e+=2;if(this.tokens[e]?.type!==c.IDENTIFIER)return!1;let t=this.tokens[e+1];return!t||t.type!==c.OPERATOR?!1:["=",":=","+=","-=","*=","/=","%="].includes(t.value)}parseVariableOrAssignment(){let e=this.tryParseLeadingTypeAnnotation(),t;if(this.match(c.LBRACKET)){let w=[];do{let H=this.consume(c.IDENTIFIER,"Expected identifier in tuple.").value;w.push({type:"Identifier",name:H})}while(this.match(c.COMMA));this.consume(c.RBRACKET,"Expected ]"),t=w}else{let w={type:"Identifier",name:this.consume(c.IDENTIFIER,"Expected identifier.").value};for(;this.match(c.DOT);){let H=this.consumeIdentifierLike("Expected property name after .").value;w={type:"MemberExpression",object:w,property:{type:"Identifier",name:H},computed:!1}}t=w}let l=this.consume(c.OPERATOR,"Expected = or :="),m=l.value,I=new Set(["+=","-=","*=","/=","%="]);if(m!=="="&&m!==":="&&!I.has(m))throw this.error(l,"Expected = or := in assignment.");let x=this.parseExpression();if(m===":="||I.has(m)||m==="="&&!Array.isArray(t)&&t.type==="MemberExpression")return{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:m===":="?":=":m==="="?"=":m,left:t,right:x}};if(!Array.isArray(t)&&t.type==="MemberExpression")throw this.error(this.peek(),"Invalid variable declaration with member expression.");return{type:"VariableDeclaration",id:t,init:x,kind:"let",typeAnnotation:e}}parseVariableDeclaration(e){let t=this.tryParseLeadingTypeAnnotation(),l=this.consume(c.IDENTIFIER,"Expected variable name.").value;this.consume(c.OPERATOR,"Expected =");let m=this.parseExpression();return{type:"VariableDeclaration",id:{type:"Identifier",name:l},init:m,kind:e,typeAnnotation:t}}parseQualifiedDeclarationList(e){let t=this.parseVariableDeclaration(e);if(!this.check(c.COMMA))return t;let l=[t];for(;this.match(c.COMMA);){let m=e;this.check(c.KEYWORD)&&["var","varip","const","let"].includes(this.peek().value)&&(m=this.advance().value),l.push(this.parseQualifiedListItem(m))}return{type:"BlockStatement",body:l}}parseQualifiedListItem(e){let t=this.tryParseLeadingTypeAnnotation(),l=this.consume(c.IDENTIFIER,"Expected variable name.").value,m=this.consume(c.OPERATOR,"Expected = or :="),I=m.value,x=new Set(["+=","-=","*=","/=","%="]);if(I!=="="&&I!==":="&&!x.has(I))throw this.error(m,"Expected = or := in assignment.");let w=this.parseExpression();return I===":="||x.has(I)?{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:I===":="?":=":I,left:{type:"Identifier",name:l},right:w}}:{type:"VariableDeclaration",id:{type:"Identifier",name:l},init:w,kind:e,typeAnnotation:t}}parseImportStatement(){let e=this.consume(c.STRING,"Expected library path string.").value,t;return(this.check(c.KEYWORD)||this.check(c.IDENTIFIER))&&this.peek().value==="as"&&(this.advance(),t=this.consume(c.IDENTIFIER,"Expected alias name.").value),{type:"ImportStatement",source:e,as:t}}parseExportDeclaration(){if(this.check(c.KEYWORD)){let e=this.peek().value;if(e==="type"){this.advance();let t=this.parseTypeDefinition();return t.export=!0,t}if(["var","varip","const","let"].includes(e)){this.advance();let t=this.parseVariableDeclaration(e);return t.export=!0,t}if(e==="method"){this.advance();let t=this.parseMethodDeclaration();return t.export=!0,t}}if(this.check(c.IDENTIFIER)&&this.peekNext()?.type===c.LPAREN&&this.isFunctionDeclaration()){let e=this.parseFunctionDeclaration();return e.export=!0,e}throw this.error(this.peek(),"Unexpected export target.")}parseMethodDeclaration(){let e=this.parseFunctionDeclaration();return e.isMethod=!0,e}parseTypeAnnotation(){let e=this.consume(c.IDENTIFIER,"Expected type name.").value,t;if(this.matchOperator("<")){t=[];do t.push(this.parseTypeAnnotation());while(this.match(c.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.")}for(;this.check(c.LBRACKET)&&this.peekNext()?.type===c.RBRACKET;)this.advance(),this.advance();return{type:"TypeAnnotation",name:e,arguments:t}}tryParseLeadingTypeAnnotation(){if(!this.checkTypeAnnotation()&&!this.isUserTypePrefix())return;let e=this.current;try{let t=this.parseTypeAnnotation();if(!this.check(c.IDENTIFIER)){this.current=e;return}return t}catch{this.current=e;return}}parsePrimary(){if(this.check(c.KEYWORD)&&this.peek().value==="if")return this.advance(),this.parseIfExpression();if(this.check(c.KEYWORD)&&this.peek().value==="switch"){this.advance();let e=this.parseSwitchStatement();return{type:"SwitchExpression",discriminant:e.discriminant,cases:e.cases}}if(this.match(c.NUMBER)){let e=this.previous();return this.withLocation({type:"Literal",value:Number(e.value),raw:e.value,kind:"number"},e)}if(this.match(c.STRING)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"string"},e)}if(this.match(c.BOOLEAN)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value==="true",raw:e.value,kind:"boolean"},e)}if(this.match(c.NA)){let e=this.previous();return this.withLocation({type:"Literal",value:null,raw:"na",kind:"na"},e)}if(this.match(c.COLOR)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"color"},e)}if(this.match(c.IDENTIFIER)){let e=this.previous();return this.withLocation({type:"Identifier",name:e.value},e)}if(this.match(c.LPAREN)){let e=this.parseExpression();return this.consume(c.RPAREN,"Expected ) after expression."),e}if(this.match(c.LBRACKET)){let e=this.previous(),t=[];if(!this.check(c.RBRACKET))do t.push(this.parseExpression());while(this.match(c.COMMA));return this.consume(c.RBRACKET,"Expected ] after array elements."),this.withLocation({type:"ArrayExpression",elements:t},e)}throw this.error(this.peek(),"Expect expression.")}parseIfExpression(){let e=[],t=this.parseExpression(),l=this.parseIfExpressionConsequent();for(e.push({type:"SwitchCase",test:t,consequent:l});this.check(c.KEYWORD)&&this.peek().value==="else";){if(this.advance(),this.check(c.KEYWORD)&&this.peek().value==="if"){this.advance();let I=this.parseExpression(),x=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:I,consequent:x});continue}let m=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:null,consequent:m});break}return{type:"SwitchExpression",discriminant:void 0,cases:e}}parseIfExpressionConsequent(){return this.match(c.NEWLINE)?this.parseBlock():this.parseExpression()}isFunctionDeclaration(){let e=this.current+1;if(this.tokens[e].type!==c.LPAREN)return!1;for(;e<this.tokens.length&&this.tokens[e].type!==c.RPAREN;)e++;return e>=this.tokens.length?!1:(e++,this.tokens[e]?.value==="=>")}};var Wt=1e6;function qt(e){if(e.length>1e6)throw new Error(`Input too large: ${e.length} characters exceeds maximum of ${Wt}`)}function st(e){return qt(e),new Yn(new jn(e).tokenize()).parse()}var ue=()=>{throw Error("Unsupported or invalid Pine subset syntax")},Zn=new Map([["or",1],["and",2],["==",3],["!=",3],[">",4],["<",4],[">=",4],["<=",4],["+",5],["-",5],["*",6],["/",6],["%",6]]),we=e=>({type:"Identifier",name:e}),gt=(e,t)=>({type:"Literal",value:e,kind:t}),At=/[ \t]+|\/\/[^\n]*|\n|[A-Za-z_][A-Za-z0-9_]*|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|"(?:[^"\\\n]|\\["\\])*"|'(?:[^'\\\n]|\\['\\])*'|#[0-9a-fA-F]{8}(?![0-9a-fA-F])|#[0-9a-fA-F]{6}(?![0-9a-fA-F])|=>|:=|\+=|-=|\*=|\/=|%=|==|!=|>=|<=|[()+*/%.,?=:<>\[\]-]/gy;function Jn(e){let t=0,l=!0,m=0,I=[];for(;t<e.length;){At.lastIndex=t;let x=At.exec(e);x||ue();let w=x[0];if(t=At.lastIndex,/^[ \t]/.test(w)){l&&(m+=w.replace(/\t/g,"    ").length);continue}if(!w.startsWith("//")){if(w===`
`){I.push(w),l=!0,m=0;continue}l&&(m&&I.push("INDENT:"+m),l=!1),I.push(w),I.length>4096&&ue()}}return I}function Xn(e){let t=Jn(e),l=[],m=0,I=0,x=()=>t[m],w=()=>t[m++],H=S=>x()===S&&(++m,!0),U=S=>{H(S)||ue()},be=[":=","+=","-=","*=","/=","%="],ee=S=>typeof S=="string"&&/^[A-Za-z_][A-Za-z0-9_]*$/.test(S)&&!["if","for","while","switch","var","varip","let","const","import","export","type","method","return","and","or","not","true","false","na"].includes(S);function le(){let S=w();if(S==="("){let C=q();return U(")"),C}if(S==="["){let C=[];do C.push(q()),C.length>8&&ue();while(H(","));return U("]"),{type:"ArrayExpression",elements:C}}if(S==="switch"){let C=x()===`
`?null:q(),K=[];for(;x()===`
`&&t[m+1]==="INDENT:4";){w(),w();let O=x()==="=>"?null:q();U("=>"),K.push({type:"SwitchCase",test:O,consequent:q()}),K.length>16&&ue()}return K.length||ue(),{type:"SwitchExpression",...C?{discriminant:C}:{},cases:K}}if(["not","+","-"].includes(S))return{type:"UnaryExpression",operator:S,argument:q(7),prefix:!0};if(typeof S=="string"&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(S))return gt(S,"color");if(S==="true"||S==="false")return gt(S==="true","boolean");if(S==="na"&&x()!=="(")return gt(null,"na");if(S==="na"&&x()==="(")return we(S);if(typeof S=="string"&&/^(?:\d|\.\d)/.test(S)){let C=Number(S);return Number.isFinite(C)||ue(),gt(C,"number")}if(typeof S=="string"&&/^["']/.test(S))return gt(S.slice(1,-1).replace(/\\(["'\\])/g,"$1"),"string");if(ee(S))return we(S);ue()}function q(S=0){++I>40&&ue();let C=le();for(;;){if(H(".")){let F=w();ee(F)||ue(),C={type:"MemberExpression",object:C,property:we(F),computed:!1};continue}if(H("[")){let F=q();U("]"),C={type:"MemberExpression",object:C,property:F,computed:!0};continue}let K;if(C.type==="MemberExpression"&&!C.computed&&["array","matrix","map"].includes(C.object.name)&&C.property.name==="new"&&x()==="<"){w();let F=[],B=C.object.name==="map"?2:1;for(let me=0;me<B;me++){me&&U(",");let J=w();["float","int","bool","string"].includes(J)||ue(),F.push(J)}U(">"),x()!=="("&&ue(),K=F.map(me=>({type:"TypeAnnotation",name:me}))}if(H("(")){let F=[];if(!H(")"))for(;;){if(ee(x())&&t[m+1]==="="){let B=we(w());U("="),F.push({type:"AssignmentExpression",operator:"=",left:B,right:q()})}else F.push(q());if(H(")"))break;U(",")}C={type:"CallExpression",callee:C,arguments:F,...K?{typeArguments:K}:{}};continue}let O=x(),j=Zn.get(O);if(j===void 0||j<S)break;w(),C={type:"BinaryExpression",operator:O,left:C,right:q(j+1)}}if(S===0&&H("?")){let K=q();U(":"),C={type:"ConditionalExpression",test:C,consequent:K,alternate:q()}}return I--,C}function ve(S){if(S>16&&ue(),H("if")){let C=q(),K=xe(S+4),O=null,j=m;return H(`
`)&&(S===0||H("INDENT:"+S))&&H("else")?O=xe(S+4):m=j,{type:"IfStatement",test:C,consequent:K,...O?{alternate:O}:{}}}if(H("for")){let C;if(H("[")){let B=w();U(",");let me=w();U("]"),(!ee(B)||!ee(me)||B===me)&&ue(),C=[we(B),we(me)]}else{let B=w();ee(B)||ue(),C=we(B)}if(H("in"))return{type:"ForInStatement",left:C,right:q(),body:xe(S+4)};Array.isArray(C)&&ue();let K=C.name;U("=");let O=q();U("to");let j=q(),F=H("by")?q():null;return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:we(K),right:O},test:{type:"BinaryExpression",operator:"<=",left:we(K),right:j},...F?{update:F}:{},body:xe(S+4)}}if(H("while"))return{type:"WhileStatement",test:q(),body:xe(S+4)};ue()}function xe(S,C=!1){S>16&&ue();let K=[];for(;x()===`
`&&t[m+1]==="INDENT:"+S;){w(),w();let O;if(["if","for","while"].includes(x())&&!C)O=ve(S);else if(ee(x())&&be.includes(t[m+1])){let j=w();O={type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:w(),left:we(j),right:q()}}}else if(ee(x())&&t[m+1]==="="){let j=w();U("="),O={type:"VariableDeclaration",id:we(j),init:q(),kind:"let"}}else{let j=q();!C&&(j.type!=="CallExpression"||!["array","table","line","box","label","strategy","runtime"].includes(j.callee?.object?.name))&&ue(),O={type:"ExpressionStatement",expression:j}}K.push(O),K.length>16&&ue()}return K.length||ue(),{type:"BlockStatement",body:K}}for(;m<t.length;)if(!H(`
`)){if(H("type")){let S=w();ee(S)||ue();let C=[];for(;x()===`
`&&t[m+1]==="INDENT:4";){w(),w();let K=w();["float","int","bool","string"].includes(K)||ue();let O=w();ee(O)||ue();let j=H("=")?q():null;C.push({type:"VariableDeclaration",id:we(O),init:j,kind:"let",typeAnnotation:{type:"TypeAnnotation",name:K}}),C.length>8&&ue()}C.length||ue(),l.push({type:"TypeDefinition",name:S,fields:C})}else if(H("method")){let S=w();ee(S)||ue(),U("(");let C=w(),K=w();(!ee(C)||!ee(K))&&ue(),U(")"),U("=>"),U(`
`),U("INDENT:4");let O=q();l.push({type:"FunctionDeclaration",id:we(S),params:[{...we(K),typeAnnotation:{type:"TypeAnnotation",name:C}}],body:{type:"BlockStatement",body:[{type:"ExpressionStatement",expression:O}]},isMethod:!0})}else if(["if","for","while"].includes(x()))l.push(ve(0));else if(H("[")){let S=[];do{let C=w();ee(C)||ue(),S.push(we(C)),S.length>8&&ue()}while(H(","));U("]"),U("="),l.push({type:"VariableDeclaration",id:S,init:q(),kind:"let"})}else if(ee(x())&&ee(t[m+1])&&t[m+2]==="="){let S=w(),C=w();U("="),l.push({type:"VariableDeclaration",id:we(C),init:q(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:S}})}else if(x()==="array"&&t[m+1]==="<"){w(),U("<");let S=w();["float","int","bool","string"].includes(S)||ue(),U(">");let C=w();ee(C)||ue(),U("="),l.push({type:"VariableDeclaration",id:we(C),init:q(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:S}]}})}else if(["var","varip"].includes(x())){let S=w(),C;if(H("array")){U("<");let O=w();["float","int","bool","string"].includes(O)||ue(),U(">"),C={type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:O}]}}else ee(x())&&ee(t[m+1])&&(C={type:"TypeAnnotation",name:w()});let K=w();ee(K)||ue(),U("="),l.push({type:"VariableDeclaration",id:we(K),init:q(),kind:S,...C?{typeAnnotation:C}:{}})}else if(ee(x())&&be.includes(t[m+1])){let S=w(),C=w();l.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:C,left:we(S),right:q()}})}else if(ee(x())&&t[m+1]==="="){let S=w();U("="),l.push({type:"VariableDeclaration",id:we(S),init:q(),kind:"let"})}else{let S=m,C=[],K=null;if(ee(x())&&t[m+1]==="("){let O=w();w();let j=!0;if(!H(")"))for(;;){if(!ee(x())){j=!1;break}let F=w();if(ee(x())){if(!["float","int","bool","string"].includes(F)){j=!1;break}C.push({...we(w()),typeAnnotation:{type:"TypeAnnotation",name:F}})}else C.push(we(F));if(C.length>8){j=!1;break}if(H(")"))break;if(!H(",")){j=!1;break}}j&&H("=>")&&(K={type:"FunctionDeclaration",id:we(O),params:C,body:x()===`
`?xe(4,!0):q()})}if(K)l.push(K);else{m=S;let O=q();H(":=")?((O.type!=="MemberExpression"||O.computed)&&ue(),l.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:":=",left:O,right:q()}})):H("=>")?((O.type!=="CallExpression"||O.callee.type!=="Identifier"||O.arguments.some(j=>j.type!=="Identifier")||O.arguments.length>8)&&ue(),l.push({type:"FunctionDeclaration",id:O.callee,params:O.arguments,body:x()===`
`?xe(4,!0):q()})):l.push({type:"ExpressionStatement",expression:O})}}m<t.length&&U(`
`),l.length>128&&ue()}return l}function pt(e,t){let l=I=>JSON.stringify(I,(x,w)=>["loc","start","end","raw"].includes(x)?void 0:w),m=I=>Array.isArray(I)?I.map(m):I&&typeof I=="object"?Object.fromEntries(Object.keys(I).filter(x=>!["loc","start","end","raw"].includes(x)).sort().map(x=>[x,m(I[x])])):I;l(m(Xn(e)))!==l(m(t.body))&&ue()}var Qn=/^[ \t]*\/\/[ \t]*@version[ \t]*=[ \t]*(\d+)[ \t]*$/gm;function vt(e){return String(e??"").replace(/\r\n?/g,`
`).replace(Qn,"//@version=$1")}var jt=/^[A-Za-z_][A-Za-z0-9_]{0,63}\/[A-Za-z_][A-Za-z0-9_]{0,63}\/[1-9][0-9]{0,8}$/;function xt(e){return Array.isArray(e)&&e.length<=8&&new Set(e.map(t=>t?.id)).size===e.length&&e.every(t=>t&&typeof t=="object"&&Object.keys(t).length===2&&typeof t.id=="string"&&jt.test(t.id)&&typeof t.source=="string"&&t.source.length>0&&t.source.length<=16384)&&e.reduce((t,l)=>t+l.source.length,0)<=32768}function yt(e){if(typeof e!="string"||e.length>16384)throw Error("Invalid Pine source size");let t=e.replace(/\r\n?/g,`
`).split(`
`),l=[],m=new Set;return{code:t.map(x=>{if(!/^\s*import\b/.test(x))return x;let w=/^import\s+([A-Za-z_][A-Za-z0-9_]*\/[A-Za-z_][A-Za-z0-9_]*\/[1-9][0-9]*)(?:\s+as\s+([A-Za-z_][A-Za-z0-9_]*))?\s*(?:\/\/.*)?$/.exec(x);if(!w||!jt.test(w[1])||l.length>=8)throw Error("Invalid Pine import");let H=w[2]??w[1].split("/")[1];if(m.has(H))throw Error("Duplicate Pine library alias");return m.add(H),l.push({id:w[1],alias:H}),""}).join(`
`),imports:l}}function Gt(e){let{code:t,imports:l}=yt(e.source.trimStart()),m=t.split(`
`);if(!/^\/\/@version=[56]\s*$/.test(m[0]))throw Error("Pine library version required");let I=m.findIndex((w,H)=>H>0&&!/^\s*(?:\/\/.*)?$/.test(w));if(I<0||!/^library\(\s*"[^"\\\n]{1,120}"\s*(?:,\s*overlay\s*=\s*(?:true|false)\s*)?\)\s*$/.test(m[I]))throw Error("Invalid Pine library declaration");m[I]='indicator("Library")';let x=new Set;for(let w=I+1;w<m.length;w++){if(!/^export\b/.test(m[w]))continue;let H=/^export\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(m[w]);if(!H||x.has(H[1]))throw Error("Invalid library export");x.add(H[1]),m[w]=m[w].replace(/^export\s+/,"")}if(!x.size)throw Error("Library has no supported exports");return{code:m.join(`
`),imports:l,exports:x}}var ie=Number.isFinite,bt=["open","high","low","close","volume"],o=e=>{throw Error(e)},z=e=>e?.type==="Identifier"?e.name:null,Le=e=>e?.type==="MemberExpression"&&!e.computed?z(e.object)+"."+z(e.property):null,Ie=e=>z(e)||Le(e),ye=e=>e?.type==="Literal"?e.value:o("Literal argument required"),Oe=e=>ie(e)?e:NaN,dt=["float","int","bool","string"],qe=(e,t)=>e==="float"?typeof t=="number":e==="int"?typeof t=="number"&&(Number.isNaN(t)||Number.isSafeInteger(t)):e==="bool"?typeof t=="boolean":e==="string"?typeof t=="string"&&t.length<=120:!1,Ce=(e,t)=>ie(e)&&ie(t),et={"+":(e,t)=>Ce(e,t)||typeof e=="string"&&typeof t=="string"&&(e+t).length<=120?e+t:NaN,"-":(e,t)=>Ce(e,t)?e-t:NaN,"*":(e,t)=>Ce(e,t)?e*t:NaN,"/":(e,t)=>Ce(e,t)&&t!==0?e/t:NaN,"%":(e,t)=>Ce(e,t)&&t!==0?e%t:NaN,">":(e,t)=>Ce(e,t)&&e>t,"<":(e,t)=>Ce(e,t)&&e<t,">=":(e,t)=>Ce(e,t)&&e>=t,"<=":(e,t)=>Ce(e,t)&&e<=t,"==":(e,t)=>(Ce(e,t)||typeof e=="boolean"&&typeof t=="boolean"||typeof e=="string"&&typeof t=="string")&&e===t,"!=":(e,t)=>(Ce(e,t)||typeof e=="boolean"&&typeof t=="boolean"||typeof e=="string"&&typeof t=="string")&&e!==t,and:(e,t)=>Ae(e)&&Ae(t),or:(e,t)=>Ae(e)||Ae(t)};function Ae(e){return typeof e!="boolean"&&o("Boolean condition required"),e}function Ht(e){return(!Number.isInteger(e)||e<1||e>500)&&o("Length must be an integer between 1 and 500"),e}function tt(e,t,l){let m=[],I=[],x=NaN;for(let w of e){if(ie(w)){if(I.push(w),I.length>t&&I.shift(),l==="ema"&&ie(x))x+=2/(t+1)*(w-x);else if(l==="rma"&&ie(x))x+=(w-x)/t;else if(I.length===t){let H=I.reduce((U,be)=>U+be,0)/t;["sma","rma","ema"].includes(l)&&(x=H),l==="wma"&&(x=I.reduce((U,be,ee)=>U+be*(ee+1),0)/(t*(t+1)/2)),l==="stdev"&&(x=Math.sqrt(I.reduce((U,be)=>U+(be-H)**2,0)/t))}}m.push(x)}return m}var er=/^\/\/@version=(5|6)[ \t]*\n/;function ot(e,t,{interval:l,now:m=Date.now(),alertReplay:I=!1,contexts:x=[],symbol:w,libraries:H=[]}={}){(typeof e!="string"||e.length>16384||!Array.isArray(t)||t.length<1||t.length>2e3)&&o("Invalid input size"),xt(H)||o("Invalid Pine library source pack");let U=vt(e).trimStart().replace(/^(?:(?:[ \t]*\/\/(?![ \t]*@version\b)[^\n]*|[ \t]*)\n)+/,""),{code:be,imports:ee}=yt(U),le=er.exec(be);(!le||/^\s*\/\/\s*@version\b/m.test(be.slice(le[0].length)))&&o("Pine v5 or v6 required");let q=st(be);pt(be,q),(q?.type!=="Program"||!q.body?.length||q.body.length>128)&&o("Invalid program");let ve=q.body[0]?.expression;(ve?.type!=="CallExpression"||z(ve.callee)!=="indicator")&&o("Only indicator declarations are supported");let xe=le[1]==="6",S=null,C=new Set,K={line:50,box:50,label:50},O=["title","shorttitle","overlay"];for(let[i,a]of ve.arguments.entries()){let P=a.type==="AssignmentExpression"&&a.operator==="=";!P&&i>=O.length&&o("Unsupported indicator option");let b=P?z(a.left):O[i];(!b||C.has(b))&&o("Unsupported indicator option");let E=ye(P?a.right:a),k=/^max_(lines|boxes|labels)_count$/.exec(b);k?((!Number.isSafeInteger(E)||E<1||E>500)&&o("Drawing count limit"),K[{lines:"line",boxes:"box",labels:"label"}[k[1]]]=E):b==="title"||b==="shorttitle"?(typeof E!="string"||E.length>120)&&o("Unsupported indicator option"):b==="precision"?((!Number.isSafeInteger(E)||E<0||E>16)&&o("Unsupported indicator option"),S=E):(!["overlay","dynamic_requests"].includes(b)||typeof E!="boolean")&&o("Unsupported indicator option"),C.add(b),b==="dynamic_requests"&&(xe=E)}C.has("title")||o("Only indicator declarations are supported");let j=t.length,F=i=>Array(j).fill(i),B=new Map;for(let i of bt)B.set(i,t.map(a=>Oe(a[i])));B.set("hl2",t.map(i=>(i.high+i.low)/2)),B.set("hlc3",t.map(i=>(i.high+i.low+i.close)/3)),B.set("ohlc4",t.map(i=>(i.open+i.high+i.low+i.close)/4)),B.set("bar_index",t.map((i,a)=>a)),B.set("time",t.map(i=>i.openTime));let me=i=>t.map((a,P)=>P?Math.max(a.high-a.low,Math.abs(a.high-t[P-1].close),Math.abs(a.low-t[P-1].close)):i?a.high-a.low:NaN),J=t.map(i=>Number.isSafeInteger(i.openTime)&&i.openTime%864e5===0);function W(i,a=J){let P=NaN,b=NaN,E=!1;return i.map((k,N)=>{let $=Oe(k),f=Oe(t[N].volume),M=a[N];if(Number.isNaN($))return NaN;if(M===!0||typeof M=="number"&&ie(M)&&M!==0)P=$*f,b=f,E=!0;else if(E)P+=$*f,b+=f;else return NaN;return Oe(P/b)})}let ne=new Map,fe=[],ae=[],G=new Map,X=new Map,he=new Map,_e=new Map,ge=new Map,We=new Map,Ee=new Map,Ve=0,Ye=new Map;function Be(i,a=0,P={left:512}){(!i||a>24||--P.left<0)&&o("Context expression exceeds limit");let b=E=>Be(E,a+1,P);if(i.type==="Identifier"&&[...bt,"hl2","hlc3","ohlc4","bar_index"].includes(i.name))return i.name;if(i.type==="Identifier"&&Ye.has(i.name))return"("+b(Ye.get(i.name))+")";if(i.type==="Literal"&&ie(i.value)&&typeof i.value=="number")return String(i.value);if(i.type==="UnaryExpression"&&["+","-"].includes(i.operator))return"("+i.operator+b(i.argument)+")";if(i.type==="BinaryExpression"&&["+","-","*","/","%"].includes(i.operator))return"("+b(i.left)+i.operator+b(i.right)+")";if(i.type==="MemberExpression"&&i.computed&&Number.isInteger(ye(i.property))&&i.property.value>=0&&i.property.value<=2e3)return"("+b(i.object)+")["+i.property.value+"]";if(i.type==="CallExpression"&&["ta.sma","ta.ema","ta.rma","ta.wma","ta.stdev","ta.rsi","ta.change","ta.atr","ta.roc","ta.cci","ta.highest","ta.lowest","ta.stoch","ta.vwma","ta.variance","ta.dev","ta.linreg","ta.mom","ta.cum","math.sum","math.abs","math.sqrt","math.log","math.min","math.max","math.avg","math.pow","nz"].includes(Ie(i.callee)))return Ie(i.callee)+"("+i.arguments.map(b).join(",")+")";o("Unsupported higher timeframe expression; use numeric OHLCV and supported TA")}function Ze(i,a){(!Number.isSafeInteger(l)||l<=0||i<=l||i%l||t.some((M,L)=>M.openTime%l||L&&M.openTime!==t[L-1].openTime+l))&&o("Higher timeframe requires aligned continuous base bars and a larger divisible interval");let P=Be(a),b=i+":"+P;if(ne.has(b))return ne.get(b);let E=null,k=[],N=[];for(let M of t){let L=M.openTime,R=Math.floor(L/i)*i;!E||E.openTime!==R?E={openTime:R,first:L,open:M.open,high:M.high,low:M.low,close:M.close,volume:M.volume}:(E.high=Math.max(E.high,M.high),E.low=Math.min(E.low,M.low),E.close=M.close,E.volume+=M.volume),E.first===R&&L+l===R+i&&L+l<=m&&k.push({...E}),N.push(k.length-1)}let $=k.length?ot("//@version="+le[1]+`
indicator("Higher context")
plot(`+P+")",k,{interval:i,now:m}).plots[0].points.map(M=>M.value===null?NaN:M.value):[],f=N.map(M=>M<0?NaN:$[M]);return ne.set(b,f),f}function lt(i,a,P){(!Number.isSafeInteger(l)||l<=0||a<l||a%l||t.some(R=>R.openTime%l))&&o("Unsupported external timeframe alignment");let b=x.filter(R=>R.symbol===i&&R.interval===a);b.length!==1&&o("External market context not supplied");let E=b[0].candles;(!Array.isArray(E)||!E.length||E.length>2e3||E.some((R,D)=>!Number.isSafeInteger(R.openTime)||R.openTime%a||D&&R.openTime!==E[D-1].openTime+a||bt.some(r=>!ie(R[r]))))&&o("Invalid external market context");let k=Be(P),N="external:"+JSON.stringify([i,a,k]);if(ne.has(N))return ne.get(N);let $=E.filter(R=>R.openTime+a<=m),f=$.length?ot("//@version="+le[1]+`
indicator("External context")
plot(`+k+")",$,{interval:a,now:m}).plots[0].points.map(R=>R.value===null?NaN:R.value):[],M=-1,L=t.map(R=>{let D=Math.min(m,R.openTime+l);for(;M+1<$.length&&$[M+1].openTime+a<=D;)M++;return M<0||D>=$[M].openTime+2*a?NaN:f[M]});return ne.set(N,L),L}function ht(i,a,P){(!Number.isSafeInteger(l)||!Number.isSafeInteger(a)||a>=l||l%a||t.some(R=>R.openTime%l))&&o("Invalid lower timeframe alignment");let b=x.filter(R=>R.symbol===i&&R.interval===a);b.length!==1&&o("Lower timeframe context not supplied");let E=b[0].candles;(!Array.isArray(E)||!E.length||E.length>2e3||E.some((R,D)=>!Number.isSafeInteger(R.openTime)||R.openTime%a||D&&R.openTime!==E[D-1].openTime+a||bt.some(r=>!ie(R[r]))))&&o("Invalid lower timeframe context");let k=Be(P),N="lower:"+JSON.stringify([i,a,k]);if(ne.has(N))return ne.get(N);let $=E.filter(R=>R.openTime+a<=m),f=$.length?ot("//@version="+le[1]+`
indicator("Lower context")
plot(`+k+")",$,{interval:a,now:m}).plots[0].points.map(R=>R.value===null?NaN:R.value):[],M=0,L=t.map(R=>{let D=Math.min(m,R.openTime+l),r=[];for(;M<$.length&&$[M].openTime<R.openTime;)M++;for(;M<$.length&&$[M].openTime+a<=D;)r.push(f[M++]),r.length>2e3&&o("Intrabar capacity exceeded");return r});return Ve+=L.reduce((R,D)=>R+D.length,0),Ve>262144&&o("Collection history budget exceeded"),ne.set(N,L),L}let Me={1:6e4,5:3e5,15:9e5,30:18e5,60:36e5,240:144e5,D:864e5,"1D":864e5};function Pe(i,a){i.length!==3&&o("Only explicit lower timeframe requests supported");let P=Te(i[0],"symbol"),b=Te(i[1],"timeframe"),E=new Map;return P.map((k,N)=>{let $=k??w,f=b[N],M=Me[f],L=JSON.stringify([$,M]);return(!$||!Object.hasOwn(Me,f))&&o("Unknown lower timeframe context"),E.has(L)||(E.size>=4&&o("Context selector exceeds four contexts"),E.set(L,ht($,M,a))),E.get(L)[N]})}function Te(i,a,P=0){if((P>12||!i)&&o("Context selector complexity exceeded"),a==="symbol"&&Le(i)==="syminfo.tickerid")return F(null);if(i.type==="Literal"&&typeof i.value=="string"&&i.value.length<=120&&i.value)return F(i.value);if(i.type==="Identifier"&&Ee.has(i.name)){let b=Ee.get(i.name);return b.kind!==a&&o("Wrong context input type"),F(b.value)}if(i.type==="ConditionalExpression"&&xe){let b=pe(i.test,{stateful:!1}),E=Te(i.consequent,a,P+1),k=Te(i.alternate,a,P+1);return b.map((N,$)=>Ae(N)?E[$]:k[$])}o("Unsupported context selector")}let mt=0;function pe(i,{stateful:a=!0,depth:P=0,scope:b=B,funcs:E=G,active:k=null}={}){(!i||++mt>512||P>32)&&o("Unsupported expression complexity");let N=(n,s=a,u=k)=>pe(n,{stateful:s,depth:P+1,scope:b,funcs:E,active:u});if(i.type==="Literal"){if(i.kind==="na")return F(NaN);if(typeof i.value=="number"&&ie(i.value)||typeof i.value=="boolean"||typeof i.value=="string"&&i.value.length<=120)return F(i.value);o("Unsupported literal")}if(i.type==="Identifier")return b.has(i.name)||o("Unknown identifier: "+i.name),b.get(i.name);if(i.type==="MemberExpression"&&!i.computed){let n=ge.get(z(i.object));if(n&&b===B){let u=n.fields.get(z(i.property));return u||o("Unknown object field"),u}let s=b.get(z(i.object)+"."+z(i.property));if(s)return s}if(Le(i)==="ta.vwap")return a||o("Conditionally evaluated TA unsupported"),W(B.get("hlc3"));if(Le(i)==="ta.tr")return a||o("Conditionally evaluated TA unsupported"),me(!1);if(i.type==="MemberExpression"&&i.computed){let n=ye(i.property);(!Number.isInteger(n)||n<0||n>2e3)&&o("Only literal history offsets supported");let s=N(i.object,a,null);return s.map((u,d)=>d>=n?s[d-n]:NaN)}if(i.type==="UnaryExpression"){let n=N(i.argument);if(i.operator==="-")return n.map(s=>-Oe(s));if(i.operator==="+")return n.map(Oe);if(i.operator==="not")return n.map((s,u)=>k&&!k[u]?!1:!Ae(s));o("Unsupported unary operator")}if(i.type==="BinaryExpression"){Object.hasOwn(et,i.operator)||o("Unsupported operator");let n=N(i.left),s=N(i.right,!["and","or"].includes(i.operator)&&a);return n.map((u,d)=>k&&!k[d]?NaN:et[i.operator](u,s[d]))}if(i.type==="SwitchExpression"){let n=i.discriminant?N(i.discriminant):null,s=i.cases;(!s.length||s.length>16||s.some((d,y)=>d.test===null&&y!==s.length-1))&&o("Invalid switch cases");let u=s.map(d=>({test:d.test?N(d.test,!1):null,value:N(d.consequent,!1)}));return Array.from({length:j},(d,y)=>{for(let A of u)if(!A.test||(n?et["=="](n[y],A.test[y]):Ae(A.test[y])))return A.value[y];return NaN})}if(i.type==="ConditionalExpression"){let n=N(i.test),s=n.map((A,Y)=>(!k||k[Y])&&Ae(A)),u=n.map((A,Y)=>(!k||k[Y])&&!Ae(A)),d=N(i.consequent,!1,s),y=N(i.alternate,!1,u);return n.map((A,Y)=>k&&!k[Y]?NaN:s[Y]?d[Y]:y[Y])}i.type!=="CallExpression"&&o("Unsupported expression "+i.type);let $=Ie(i.callee),f=i.arguments;if(i.callee?.type==="MemberExpression"&&!i.callee.computed&&ge.has(z(i.callee.object))){(b!==B||f.length)&&o("Unsupported object method arguments");let n=ge.get(z(i.callee.object)),s=We.get(n.type+"."+z(i.callee.property));s||o("Unknown numeric object method");let u=new Map(s.scope);for(let[d,y]of n.fields)u.set(s.receiver+"."+d,y);return pe(s.body,{stateful:a,depth:P+1,scope:u,funcs:s.funcs,active:k})}if(E.has($))return T(E.get($),f,{stateful:a,depth:P,scope:b,funcs:E,active:k},!1);if($==="request.security"){let n=Me;(!a||b!==B||f.length!==3)&&o("Only explicit offline numeric contexts with default lookahead_off are supported");let s=Te(f[0],"symbol"),u=Te(f[1],"timeframe"),d=new Map;return s.map((y,A)=>{let Y=u[A];Object.hasOwn(n,Y)||o("Unsupported context timeframe");let v=JSON.stringify([y,Y]);if(!d.has(v)){d.size>=4&&o("Context selector exceeds four contexts");let _=n[Y];d.set(v,_<l?ht(y??w,_,f[2]).map(te=>te.length?te.at(-1):NaN):y===null||y===w?_===l?(Be(f[2]),N(f[2])):Ze(_,f[2]):lt(y,_,f[2]))}return d.get(v)[A]})}let M=z(i.callee?.object),L=z(i.callee?.property);if(M&&X.has(b===B?M:b.get("@ref:"+M))&&["size","get","sum","avg","min","max","first","last"].includes(L))return pe({type:"CallExpression",callee:{type:"MemberExpression",object:{type:"Identifier",name:"array"},property:{type:"Identifier",name:L},computed:!1},arguments:[{type:"Identifier",name:M},...f]},{stateful:a,depth:P+1,scope:b,funcs:E,active:k});if($?.startsWith("map.")||$?.startsWith("matrix.")){a||o("Collection reads require unconditional evaluation");let n=he.get(b===B?z(f[0]):b.get("@ref:"+z(f[0]))),[s,u]=$.split(".");if((!n||n.ns!==s)&&o("Unknown collection"),s==="map"){if(u==="size"&&f.length===1)return n.snapshots.map(y=>y.size);(!["get","contains"].includes(u)||f.length!==2)&&o("Unsupported map read");let d=N(f[1]);return d.some(y=>!qe(n.keyType,y)||typeof y=="number"&&!ie(y))&&o("Invalid map key"),n.snapshots.map((y,A)=>{let Y=d[A];if(u==="contains")return y.has(Y);if(y.has(Y))return y.get(Y);if(["float","int"].includes(n.valueType))return NaN;if(n.valueType==="bool"&&le[1]==="6")return!1;o("Missing nonnumeric map value")})}if(u==="rows"&&f.length===1)return F(n.rows);if(u==="columns"&&f.length===1)return F(n.cols);if(u==="get"&&f.length===3){let d=N(f[1]),y=N(f[2]);return n.snapshots.map((A,Y)=>{let v=d[Y],_=y[Y];return(!Number.isSafeInteger(v)||!Number.isSafeInteger(_)||v<0||v>=n.rows||_<0||_>=n.cols)&&o("Matrix index out of bounds"),A[v*n.cols+_]})}if(["sum","avg","min","max"].includes(u)&&f.length===1&&["float","int"].includes(n.valueType))return n.snapshots.map(d=>{let y=d.filter(ie);if(!y.length)return NaN;if(u==="min"||u==="max")return Math[u](...y);let A=y.reduce((Y,v)=>Y+v,0);return u==="avg"?A/y.length:A});o("Unsupported matrix read")}if($?.startsWith("array.")){!a&&!k&&o("Array reads require a conditional mask or unconditional evaluation");let n=X.get(b===B?z(f[0]):b.get("@ref:"+z(f[0]))),s=$.slice(6);n||o("Unknown array");let{snapshots:u,type:d}=n,y=s==="get"&&f.length===2?N(f[1]):null;return!y&&(f.length!==1||!["size","sum","avg","min","max","first","last"].includes(s))&&o("Unsupported numeric array read"),u.map((A,Y)=>{if(k&&!k[Y])return NaN;if(s==="size")return A.length;if(s==="get"){let _=y[Y];return(!Number.isSafeInteger(_)||_<0||_>=A.length)&&o("Array index out of bounds"),A[_]}if(s==="first"||s==="last")return A.length||o("Empty array access"),s==="first"?A[0]:A.at(-1);["int","float"].includes(d)||o("Numeric array operation requires numeric elements");let v=A.filter(ie);if(!v.length)return NaN;if(s==="sum"||s==="avg"){let _=v.reduce((te,se)=>te+se,0);return s==="sum"?_:_/v.length}return s==="min"?Math.min(...v):Math.max(...v)})}if($==="str.tostring"&&f.length===1)return N(f[0]).map(n=>typeof n=="number"?ie(n)?String(n):"NaN":String(n));if($==="str.length"&&f.length===1)return N(f[0]).map((n,s)=>k&&!k[s]?NaN:(typeof n!="string"&&o("String required"),n.length));if(["int","float"].includes($)&&f.length===1)return N(f[0]).map((n,s)=>k&&!k[s]?NaN:(typeof n!="number"&&o("Numeric cast requires number"),$==="int"?Math.trunc(n):n));if($==="input.source"){let n=z(f[0]);if((![...bt,"hl2","hlc3","ohlc4"].includes(n)||f.length>2)&&o("Input source requires a built-in OHLCV source"),f.length===2){let u=f[1];typeof ye(u.type==="AssignmentExpression"&&u.operator==="="&&z(u.left)==="title"?u.right:u)!="string"&&o("Invalid input source title")}return B.get(n)}if(["input.int","input.float","input.bool"].includes($)){let n=ye(f[0]);($==="input.bool"?typeof n!="boolean":!ie(n)||$==="input.int"&&!Number.isInteger(n))&&o("Invalid input default");let s=new Set;for(let u of f.slice(1)){if(u.type==="Literal"&&typeof u.value=="string"&&!s.has("title")){s.add("title");continue}(u.type!=="AssignmentExpression"||u.operator!=="=")&&o("Unsupported input option");let d=z(u.left),y=ye(u.right);(s.has(d)||!["title","minval","maxval","step","group","inline","tooltip","confirm"].includes(d)||(d==="confirm"?typeof y!="boolean":["title","group","inline","tooltip"].includes(d)?typeof y!="string"||y.length>240:!ie(y)))&&o("Unsupported input option"),s.add(d),(d==="minval"&&n<y||d==="maxval"&&n>y||d==="step"&&y<=0)&&o("Invalid input range")}return F(n)}if($==="na"&&f.length===1)return N(f[0]).map(n=>typeof n=="number"&&!ie(n));if($==="nz"&&(f.length===1||f.length===2)){let n=N(f[0]),s=f.length===2?N(f[1]):F(0);return n.map((u,d)=>ie(u)?u:Oe(s[d]))}let R={abs:Math.abs,sqrt:Math.sqrt,log:Math.log,log10:Math.log10,exp:Math.exp,ceil:Math.ceil,floor:Math.floor,round:Math.round,sign:Math.sign,sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan};if($?.startsWith("math.")&&Object.hasOwn(R,$.slice(5))&&f.length===1)return N(f[0]).map(n=>Oe(R[$.slice(5)](Oe(n))));if(["math.min","math.max","math.avg","math.pow"].includes($)){(f.length<2||f.length>16||$==="math.pow"&&f.length!==2)&&o("Invalid math argument count");let n=f.map(s=>N(s));return Array.from({length:j},(s,u)=>{let d=n.map(y=>Oe(y[u]));return d.every(ie)?Oe($==="math.avg"?d.reduce((y,A)=>y+A,0)/d.length:Math[$.slice(5)](...d)):NaN})}(!$?.startsWith("ta.")&&$!=="math.sum"||!a)&&o("Unsupported or conditionally evaluated call: "+$);let D=$.slice($==="math.sum"?5:3);if(D==="vwap"&&(f.length===1||f.length===2)&&f.every(n=>n.type!=="AssignmentExpression"||["source","anchor"].includes(z(n.left)))){let n=d=>f.find(y=>y.type==="AssignmentExpression"&&z(y.left)===d)?.right,s=n("source")??f.find(d=>d.type!=="AssignmentExpression"),u=n("anchor")??(f.length===2&&f[1].type!=="AssignmentExpression"?f[1]:null);return(!s||f.length===2&&!u)&&o("Unsupported TA function: "+$),W(N(s),u?N(u):J)}if(["cross","crossover","crossunder"].includes(D)&&f.length===2){let n=N(f[0]),s=N(f[1]);return n.map((u,d)=>d>0&&Ce(u,s[d])&&Ce(n[d-1],s[d-1])&&(D!=="crossunder"&&u>s[d]&&n[d-1]<=s[d-1]||D!=="crossover"&&u<s[d]&&n[d-1]>=s[d-1]))}if(D==="barssince"&&f.length===1){let n=NaN;return N(f[0]).map(s=>(n=Ae(s)?0:n+1,n))}if(D==="valuewhen"&&f.length===3){let n=ye(f[2]);(!Number.isSafeInteger(n)||n<0||n>499)&&o("Valuewhen requires bounded literal occurrence");let s=N(f[0]),u=N(f[1]),d=[];return s.map((y,A)=>(Ae(y)&&(d.push(Oe(u[A])),d.length>n+1&&d.shift()),d.length>n?d[d.length-1-n]:NaN))}function r(n){let s=N(n),u=Ht(s[0]);return s.every(d=>d===u)||o("Dynamic length unsupported"),u}if(D==="atr"&&f.length===1)return tt(me(!0),r(f[0]),"rma");if(D==="tr"&&f.length===1){let n=ye(f[0]);return typeof n!="boolean"&&o("True range requires literal boolean"),me(n)}if(D==="change"&&f.length===1){let n=N(f[0]);return n.map((s,u)=>u&&Ce(s,n[u-1])?s-n[u-1]:NaN)}if(D==="cum"&&f.length===1){let n=N(f[0]),s=0,u=n.findIndex(ie);return u>=0&&n.slice(u).some(d=>!ie(d))&&o("Cumulative source contains internal NA"),n.map(d=>ie(d)?s+=d:NaN)}function h(n,s,u){let d=n.findIndex(ie);return d>=0&&n.slice(d).some(y=>!ie(y))&&o("Window source contains internal NA"),n.map((y,A)=>{if(A+1<s)return NaN;let Y=n.slice(A+1-s,A+1);return Y.every(ie)?u(Y,A):NaN})}if(D==="stoch"&&f.length===4){let n=N(f[0]),s=N(f[1]),u=N(f[2]),d=r(f[3]),y=h(s,d,Y=>Math.max(...Y)),A=h(u,d,Y=>Math.min(...Y));return n.some(Y=>!ie(Y))&&o("Stochastic source contains NA"),n.map((Y,v)=>Ce(y[v],A[v])&&y[v]!==A[v]?100*(Y-A[v])/(y[v]-A[v]):NaN)}if(D==="linreg"&&f.length===3){let n=N(f[0]),s=r(f[1]),u=ye(f[2]);(s<2||!Number.isSafeInteger(u)||Math.abs(u)>500)&&o("Invalid linear regression length or offset");let d=(s-1)/2,y=s*(s*s-1)/12;return h(n,s,A=>{let Y=A.reduce((_,te)=>_+te,0)/s,v=A.reduce((_,te,se)=>_+(se-d)*(te-Y),0)/y;return Y+v*(s-1-u-d)})}if(["highest","lowest"].includes(D)&&f.length===1)return h(B.get(D==="highest"?"high":"low"),r(f[0]),n=>D==="highest"?Math.max(...n):Math.min(...n));(!["sma","ema","rma","wma","stdev","rsi","change","roc","cci","highest","lowest","sum","variance","dev","vwma","mom"].includes(D)||f.length!==2||D==="sum"&&$!=="math.sum")&&o("Unsupported TA function: "+$);let p=N(f[0]),g=r(f[1]);if(D==="sum")return h(p,g,n=>n.reduce((s,u)=>s+u,0));if(D==="variance"||D==="dev")return h(p,g,n=>{let s=n.reduce((u,d)=>u+d,0)/g;return n.reduce((u,d)=>u+(D==="variance"?(d-s)**2:Math.abs(d-s)),0)/g});if(D==="vwma")return h(p,g,(n,s)=>{let u=t.slice(s+1-g,s+1).map(y=>y.volume),d=u.reduce((y,A)=>y+A,0);return d>0?n.reduce((y,A,Y)=>y+A*u[Y],0)/d:NaN});if(D==="mom")return p.map((n,s)=>s>=g&&Ce(n,p[s-g])?n-p[s-g]:NaN);if(D==="change")return p.map((n,s)=>s>=g&&Ce(n,p[s-g])?n-p[s-g]:NaN);if(D==="roc")return p.map((n,s)=>s>=g&&Ce(n,p[s-g])&&p[s-g]!==0?100*(n/p[s-g]-1):NaN);if(D==="highest"||D==="lowest")return h(p,g,n=>D==="highest"?Math.max(...n):Math.min(...n));if(D==="cci")return h(p,g,n=>{let s=n.reduce((d,y)=>d+y,0)/g,u=n.reduce((d,y)=>d+Math.abs(y-s),0)/g;return u?(n.at(-1)-s)/(.015*u):NaN});if(D==="rsi"){let n=p.findIndex(ie);n>=0&&p.slice(n).some(y=>!ie(y))&&o("RSI source contains internal NA");let s=p.map((y,A)=>A&&Ce(y,p[A-1])?y-p[A-1]:NaN),u=tt(s.map(y=>Math.max(y,0)),g,"rma"),d=tt(s.map(y=>Math.max(-y,0)),g,"rma");return u.map((y,A)=>Ce(y,d[A])?d[A]===0?y===0?NaN:100:100-100/(1+y/d[A]):NaN)}return tt(p,g,D)}let je=[];function T(i,a,P,b){a.length!==i.params.length&&o("Function argument count mismatch");let E=new Map(i.scope);i.params.forEach((f,M)=>{let L=a[M],R=z(L),D=P.scope.get("@ref:"+R)??(P.scope===B&&(X.has(R)||he.has(R))?R:null);if(D)i.paramTypes?.[M]&&o("Scalar parameter cannot receive reference"),E.delete(f),E.set("@ref:"+f,D);else{let r=pe(L,{...P,depth:P.depth+1});i.paramTypes?.[M]&&r.some(h=>!qe(i.paramTypes[M],h))&&o("Function argument type mismatch"),E.set(f,r)}});let k=new Set(i.params),N={stateful:P.stateful,depth:P.depth+1,scope:E,funcs:i.funcs,active:P.active},$=i.body;if($.type==="BlockStatement"){let f=$.body;(!f.length||f.length>16)&&o("Function block limit");for(let M of f.slice(0,-1)){let L=z(M.id);(M.type!=="VariableDeclaration"||M.kind!=="let"||M.typeAnnotation||!L||k.has(L)||V.has(L))&&o("Only immutable local function declarations supported"),E.set(L,pe(M.init,N)),k.add(L)}f.at(-1).type!=="ExpressionStatement"&&o("Function requires final expression"),$=f.at(-1).expression}return $.type==="ArrayExpression"?((!b||$.elements.length<2||$.elements.length>8)&&o("Function tuple must be destructured"),$.elements.map(f=>pe(f,N))):(b&&o("Function did not return a tuple"),pe($,N))}let V=new Set(["indicator","strategy","plot","hline","color","line","box","label","table","fill","position","barstate","runtime","str","int","float","alertcondition","na","nz","ta","math","input","request","syminfo","barmerge","array","map","matrix"]);function ce(i,a,P){let b=z(i.id),E=i.init.arguments,k=i.kind==="var",N=Ie(i.init.callee),$=N==="array.new"?i.init.typeArguments?.[0]?.name:N.slice(10);(!b||B.has(b)||G.has(b)||X.has(b)||he.has(b)||_e.has(b)||ge.has(b)||Ee.has(b)||ke.has(b)||de.has(b)||V.has(b)||i.typeAnnotation&&(i.typeAnnotation.name!=="array"||i.typeAnnotation.arguments?.length!==1||i.typeAnnotation.arguments[0].name!==$)||X.size>=4||E.length>2)&&o("Invalid numeric array declaration"),(!dt.includes($)||N==="array.new"&&i.init.typeArguments?.length!==1)&&o("Unsupported array element type");let f=E.length?ye(E[0]):0;(!Number.isSafeInteger(f)||f<0||f>512)&&o("Array initial size exceeds limit");let M=E.length===2?pe(E[1]):F($==="bool"?!1:$==="string"?"":NaN);(M.some(p=>!qe($,p))||f&&E.length<2&&["bool","string"].includes($))&&o("Array initial value requires explicit supported type");let L=[],R=new Set([b]),D=P;for(;D+1<a.length;){let p=a[D+1],g=p.type==="IfStatement";if(p.type==="VariableDeclaration"&&p.kind==="let"&&!p.typeAnnotation&&R.has(z(p.init))){let v=z(p.id);(!v||R.has(v)||B.has(v)||G.has(v)||X.has(v)||he.has(v)||_e.has(v)||ge.has(v)||Ee.has(v)||ke.has(v)||de.has(v)||V.has(v)||R.size>=8)&&o("Invalid array alias"),R.add(v),D++;continue}let n=g?p.consequent?.body?.[0]?.expression:p.expression,s=Ie(n?.callee),u=n?.arguments??[];if(!s?.startsWith("array.")||!R.has(z(u[0])))break;let d=null;if(g){let v=p.test,_=v?.left;(p.alternate||p.consequent.body.length!==1||v?.type!=="BinaryExpression"||![">",">=","<","<=","==","!="].includes(v.operator)||Ie(_?.callee)!=="array.size"||_.arguments.length!==1||!R.has(z(_.arguments[0])))&&o("Unsupported array mutation condition");let te=pe(v.right);te.some(se=>!Number.isSafeInteger(se)||se<0||se>512)&&o("Array condition bound"),d=(se,re)=>et[v.operator](se.length,te[re])}let y=s.slice(6),A={push:2,unshift:2,pop:1,shift:1,clear:1,set:3,remove:2,insert:3,reverse:1};(!Object.hasOwn(A,y)||u.length!==A[y]||L.length>=16)&&o("Unsupported array mutation");let Y=u.slice(1).map(v=>pe(v));Y.some((v,_)=>v.some(te=>!qe(["set","remove","insert"].includes(y)&&_===0?"int":$,te)))&&o("Invalid array argument type"),L.push({kind:y,inputs:Y,condition:d}),D++}let r=[],h=[];for(let p=0;p<j;p++){(!k||p===0)&&(r=Array(f).fill(M[p]));for(let{kind:g,inputs:n,condition:s}of L){if(s&&!s(r,p))continue;let u=n[0]?.[p],d=n[1]?.[p];["set","remove","insert"].includes(g)&&(!Number.isSafeInteger(u)||u<0||u>r.length||g!=="insert"&&u===r.length)&&o("Array index out of bounds"),(g==="pop"||g==="shift")&&!r.length&&o("Empty array access"),g==="push"?r.push(u):g==="unshift"?r.unshift(u):g==="pop"?r.pop():g==="shift"?r.shift():g==="clear"?r.length=0:g==="set"?r[u]=d:g==="remove"?r.splice(u,1):g==="insert"?r.splice(u,0,d):g==="reverse"&&r.reverse(),r.length>512&&o("Array capacity exceeded")}Ve+=r.length,Ve>262144&&o("Array history budget exceeded"),h.push(r.slice())}for(let p of R)X.set(p,{type:$,snapshots:h});return D}function Z(i,a,P){let b=z(i.id),E=i.init,k=Ie(E.callee).split(".")[0],N=E.arguments,$=E.typeArguments?.map(n=>n.name)??[],f=k==="map"?$[0]:null,M=$.at(-1);(!b||B.has(b)||G.has(b)||X.has(b)||he.has(b)||_e.has(b)||ge.has(b)||Ee.has(b)||ke.has(b)||de.has(b)||V.has(b)||i.typeAnnotation||he.size>=4||$.length!==(k==="map"?2:1)||!dt.includes(M)||k==="map"&&!["int","string"].includes(f))&&o("Unsupported collection declaration");let L=0,R=0,D=null;k==="map"?N.length&&o("Map constructor takes no arguments"):((N.length<2||N.length>3)&&o("Matrix constructor requires dimensions"),L=ye(N[0]),R=ye(N[1]),(![L,R].every(n=>Number.isSafeInteger(n)&&n>=1&&n<=32)||L*R>512)&&o("Matrix shape exceeds limit"),D=N.length===3?pe(N[2]):F(NaN),D.some(n=>!qe(M,n))&&o("Invalid matrix element type"));let r=P,h=[];for(;r+1<a.length;){let n=a[r+1].expression,s=Ie(n?.callee),u=n?.arguments??[];if(!s?.startsWith(k+".")||z(u[0])!==b)break;let d=s.slice(k.length+1),y=k==="map"?{put:3,remove:2,clear:1}:{set:4,fill:2};(!Object.hasOwn(y,d)||u.length!==y[d]||h.length>=16)&&o("Unsupported collection mutation");let A=null,Y;k==="map"&&d!=="clear"?(A=pe(u[1]),A.some(v=>!qe(f,v)||typeof v=="number"&&!ie(v))&&o("Invalid map key"),Y=u.slice(2).map(v=>pe(v))):Y=u.slice(1).map(v=>pe(v)),Y.some((v,_)=>v.some(te=>!qe(k==="matrix"&&d==="set"&&_<2?"int":M,te)))&&o("Invalid collection argument type"),h.push({kind:d,key:A,inputs:Y}),r++}let p,g=[];for(let n=0;n<j;n++){(i.kind!=="var"||n===0)&&(p=k==="map"?new Map:Array(L*R).fill(D[n]));for(let{kind:s,key:u,inputs:d}of h){let y=d[0]?.[n],A=d[1]?.[n],Y=d[2]?.[n];k==="map"?(s==="put"?p.set(u[n],y):s==="remove"?p.delete(u[n]):p.clear(),p.size>512&&o("Map capacity exceeded")):s==="fill"?p.fill(y):((!Number.isSafeInteger(y)||!Number.isSafeInteger(A)||y<0||y>=L||A<0||A>=R)&&o("Matrix index out of bounds"),p[y*R+A]=Y)}Ve+=k==="map"?p.size:p.length,Ve>262144&&o("Collection history budget exceeded"),g.push(k==="map"?new Map(p):p.slice())}return he.set(b,{ns:k,rows:L,cols:R,snapshots:g,keyType:f,valueType:M}),r}function oe(i){let a=i.id.map(z),P=i.init,b=Ie(P?.callee),E=P?.arguments??[];if((a.length<2||a.length>8||new Set(a.filter(L=>L!=="_")).size!==a.filter(L=>L!=="_").length||a.some(L=>!L||L!=="_"&&(B.has(L)||G.has(L)||X.has(L)||he.has(L)||_e.has(L)||ge.has(L)||Ee.has(L)||ke.has(L)||de.has(L)||V.has(L))))&&o("Invalid tuple declaration"),P.type==="CallExpression"&&G.has(b)){let L=T(G.get(b),E,{stateful:!0,depth:0,scope:B,funcs:G},!0);L.length!==a.length&&o("Tuple arity mismatch"),a.forEach((R,D)=>{R!=="_"&&B.set(R,L[D])});return}(a.length!==3||P.type!=="CallExpression"||!["ta.bb","ta.macd"].includes(b)||E.length!==(b==="ta.bb"?3:4))&&o("Unsupported tuple function");let k=pe(E[0]),N=L=>{let R=pe(L),D=Ht(R[0]);return R.some(r=>r!==D)&&o("Dynamic length unsupported"),D},$=N(E[1]),f=k.findIndex(ie);f>=0&&k.slice(f).some(L=>!ie(L))&&o("Tuple source contains internal NA");let M;if(b==="ta.bb"){let L=pe(E[2]),R=L[0];(!ie(R)||R<=0||R>100||L.some(h=>h!==R))&&o("Invalid Bollinger multiplier");let D=tt(k,$,"sma"),r=tt(k,$,"stdev");M=[D,D.map((h,p)=>h+R*r[p]),D.map((h,p)=>h-R*r[p])]}else{let L=N(E[2]),R=N(E[3]);L<=$&&o("MACD requires slow length above fast length");let D=tt(k,$,"ema"),r=tt(k,L,"ema"),h=D.map((g,n)=>g-r[n]),p=tt(h,R,"ema");M=[h,p,h.map((g,n)=>g-p[n])]}a.forEach((L,R)=>{L!=="_"&&B.set(L,M[R])})}function Fe(i,a){let P=new Map;for(let r of i){let h=z(r.id),p=["var","varip"].includes(r.kind),g=r.init?.kind==="na"&&p&&r.typeAnnotation?.name==="float",n=g?NaN:ye(r.init);r.kind==="varip"&&(!Number.isSafeInteger(l)||t.some(s=>s.openTime+l>m))&&o("varip requires elapsed historical bars; intrabar state unavailable"),(!h||P.has(h)||B.has(h)||G.has(h)||X.has(h)||he.has(h)||_e.has(h)||ge.has(h)||Ee.has(h)||ke.has(h)||de.has(h)||V.has(h)||!ie(n)&&!g||r.typeAnnotation&&!["float","int"].includes(r.typeAnnotation.name)||r.typeAnnotation?.name==="int"&&!Number.isSafeInteger(n))&&o("Invalid numeric accumulator"),P.set(h,{persistent:p,init:n,integer:r.typeAnnotation?.name==="int"})}let b=0,E=new Set,k=new Set;function N(r,h=0){if((!r||++b>128||h>24)&&o("Accumulator expression exceeds limit"),r.type==="Identifier"&&P.has(r.name))return(p,g)=>g.get(r.name);if(r.type==="Identifier"&&(E.has(r.name)||k.has(r.name)))return(p,g,n)=>n.get(r.name);if(r.type==="Identifier"&&B.has(r.name)){let p=B.get(r.name);return g=>p[g]}if(r.type==="Literal"&&(ie(r.value)||typeof r.value=="boolean"))return()=>r.value;if(r.type==="Literal"&&r.kind==="na")return()=>NaN;if(r.type==="MemberExpression"&&r.computed){let p=z(r.object),g=E.has(z(r.property)),n=g?null:ye(r.property);if(!g&&(!Number.isInteger(n)||n<0||n>2e3)&&o("Invalid accumulator history"),P.has(p))return(!P.get(p).persistent||g||n<1)&&o("Only positive literal persistent-state history supported"),(u,d,y,A)=>u>=n?A.get(p)[u-n]:NaN;B.has(p)||o("Unknown history series");let s=B.get(p);return(u,d,y)=>{let A=g?y.get(z(r.property)):n;return(!Number.isSafeInteger(A)||A<0||A>2e3)&&o("Invalid history offset"),u>=A?s[u-A]:NaN}}if(r.type==="BinaryExpression"&&Object.hasOwn(et,r.operator)){let p=N(r.left,h+1),g=N(r.right,h+1);return(n,s,u,d)=>et[r.operator](p(n,s,u,d),g(n,s,u,d))}if(r.type==="ConditionalExpression"){let p=N(r.test,h+1),g=N(r.consequent,h+1),n=N(r.alternate,h+1);return(s,u,d,y)=>Ae(p(s,u,d,y))?g(s,u,d,y):n(s,u,d,y)}if(r.type==="UnaryExpression"&&["-","+","not"].includes(r.operator)){let p=N(r.argument,h+1);return(g,n,s,u)=>{let d=p(g,n,s,u);return r.operator==="not"?!Ae(d):r.operator==="-"?-Oe(d):Oe(d)}}if(r.type==="CallExpression"&&z(r.callee)==="na"&&r.arguments.length===1){let p=N(r.arguments[0],h+1);return(g,n,s,u)=>{let d=p(g,n,s,u);return typeof d=="number"&&!ie(d)}}if(r.type==="CallExpression"&&z(r.callee)==="nz"&&[1,2].includes(r.arguments.length)){let p=N(r.arguments[0],h+1),g=r.arguments.length===2?N(r.arguments[1],h+1):()=>0;return(n,s,u,d)=>{let y=p(n,s,u,d);return ie(y)?y:Oe(g(n,s,u,d))}}o("Unsupported accumulator expression")}function $(r){let h=r?.expression,p=z(h?.left);(h?.type!=="AssignmentExpression"||![":=","+=","-=","*=","/=","%="].includes(h.operator)||!P.has(p))&&o("Accumulator assignment must target a declared state variable");let g=N(h.right);return(n,s,u,d)=>{let y=g(n,s,u,d),A=h.operator===":="?y:et[h.operator[0]](s.get(p),y);return(typeof A!="number"||P.get(p).integer&&!Number.isSafeInteger(A))&&o("Invalid accumulator value"),s.set(p,A),s}}function f(r,h){(r?.type!=="BlockStatement"||!r.body.length||r.body.length>16)&&o("Invalid accumulator block");let p=[],g=[];for(let n of r.body)if(n.type==="VariableDeclaration"){let s=z(n.id);(!s||P.has(s)||B.has(s)||E.has(s)||k.has(s)||V.has(s)||n.kind!=="let"||n.typeAnnotation)&&o("Unsupported local state binding");let u=N(n.init);k.add(s),p.push(s),g.push((d,y,A,Y)=>(A.set(s,u(d,y,A,Y)),y))}else g.push(M(n,h+1));return p.forEach(n=>k.delete(n)),(n,s,u,d,y)=>{for(let A of g)s=A(n,s,u,d,y);return p.forEach(A=>u.delete(A)),s}}function M(r,h=0){if((!r||h>4||++b>128)&&o("Accumulator control complexity exceeded"),r.type==="ExpressionStatement")return $(r);if(r.type==="IfStatement"){let p=N(r.test),g=f(r.consequent,h),n=r.alternate?f(r.alternate,h):(s,u)=>u;return(s,u,d,y,A)=>Ae(p(s,u,d,y))?g(s,u,d,y,A):n(s,u,d,y,A)}if(r.type==="ForInStatement"){let p=Array.isArray(r.left)?r.left.map(z):[z(r.left)],g=X.get(z(r.right));(!g||p.some(s=>!s||P.has(s)||B.has(s)||G.has(s)||V.has(s)||E.has(s)||k.has(s))||new Set(p).size!==p.length)&&o("Unsupported array traversal"),p.forEach(s=>E.add(s));let n=f(r.body,h);return p.forEach(s=>E.delete(s)),(s,u,d,y,A)=>{let Y=g.snapshots[s];for(let v=0;v<Y.length;v++)--A.left<0&&o("Loop iteration budget exceeded"),p.length===2&&d.set(p[0],v),d.set(p.at(-1),Y[v]),u=n(s,u,d,y,A);return p.forEach(v=>d.delete(v)),u}}if(r.type==="ForStatement"){let p=z(r.init.left),g=ye(r.init.right),n=ye(r.test.right),s=r.update?ye(r.update):1;(!p||P.has(p)||B.has(p)||G.has(p)||V.has(p)||E.has(p)||z(r.test.left)!==p||r.test.operator!=="<="||![g,n,s].every(Number.isSafeInteger)||g<0||n<0||Math.max(g,n)>499||s<1||s>500||Math.floor(Math.abs(n-g)/s)+1>128)&&o("Only bounded literal for loops supported"),E.add(p);let u=f(r.body,h);E.delete(p);let d=g<=n?1:-1;return(y,A,Y,v,_)=>{for(let te=g;d>0?te<=n:te>=n;te+=d*s)--_.left<0&&o("Loop iteration budget exceeded"),Y.set(p,te),A=u(y,A,Y,v,_);return Y.delete(p),A}}if(r.type==="WhileStatement"){let p=N(r.test),g=f(r.body,h);return(n,s,u,d,y)=>{for(;Ae(p(n,s,u,d));)--y.left<0&&o("Loop iteration budget exceeded"),s=g(n,s,u,d,y);return s}}o("Unsupported accumulator statement")}(!a.length||a.length>16)&&o("Accumulator requires assignments");let L=a.map(r=>M(r)),R=new Map([...P.keys()].map(r=>[r,[]])),D=new Map;for(let r=0;r<j;r++){for(let[g,n]of P)(r===0||!n.persistent)&&D.set(g,n.init);let h=new Map,p={left:128};for(let g of L)g(r,D,h,R,p);for(let[g,n]of R)n.push(D.get(g))}for(let[r,h]of R)B.set(r,h)}let Je={aqua:"#00BCD4",black:"#363A45",blue:"#2196F3",fuchsia:"#E040FB",gray:"#787B86",green:"#4CAF50",lime:"#00E676",maroon:"#880E4F",navy:"#311B92",olive:"#808000",orange:"#FF9800",purple:"#9C27B0",red:"#F23645",silver:"#B2B5BE",teal:"#089981",white:"#FFFFFF",yellow:"#FFEB3B"};function He(i){if(i?.kind==="color"&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(i.value))return i.value;let a=Le(i)?.split(".");if(a?.[0]==="color"&&Object.hasOwn(Je,a[1]))return Je[a[1]];if(i.type==="CallExpression"&&Ie(i.callee)==="color.new"&&i.arguments.length===2){let P=He(i.arguments[0]),b=ye(i.arguments[1]);return(P.length!==7||!ie(b)||b<0||b>100)&&o("Invalid plot transparency"),P+Math.round(255*(1-b/100)).toString(16).padStart(2,"0")}o("Unsupported static plot color")}function it(i){if(i.type==="ConditionalExpression"){let a=pe(i.test,{stateful:!1}),P=it(i.consequent),b=it(i.alternate);return a.map((E,k)=>Ae(E)?P[k]:b[k])}return i.kind==="na"?F(null):F(He(i))}let De=[],nt=[],de=new Map,ke=new Set,St=new Map(H.map(i=>[i.id,i])),rt=new Map,Xe=new Set;function ct(i){if(rt.has(i))return rt.get(i);(Xe.has(i)||Xe.size>=8)&&o("Cyclic Pine library dependency");let a=St.get(i);a||o("Pine library source missing: "+i),Xe.add(i);let{code:P,imports:b,exports:E}=Gt(a),k=st(P);pt(P,k),(!k.body.length||k.body.length>17||k.body.slice(1).some(M=>M.type!=="FunctionDeclaration"||M.isMethod))&&o("Only pure function libraries supported");let N=new Map,$=new Set;for(let M of b){(V.has(M.alias)||B.has(M.alias)||$.has(M.alias))&&o("Reserved Pine library alias"),$.add(M.alias);for(let[L,R]of ct(M.id))N.set(M.alias+"."+L,R)}for(let M of k.body.slice(1)){let L=z(M.id),R=M.params.map(z),D=M.params.map(r=>r.typeAnnotation?.name??null);(!L||N.has(L)||$.has(L)||V.has(L)||B.has(L)||new Set(R).size!==R.length||R.some(r=>!r||V.has(r)||$.has(r))||D.some(r=>r!==null&&!dt.includes(r)))&&o("Invalid library function"),N.set(L,{params:R,paramTypes:D,body:M.body,scope:new Map,funcs:new Map(N)})}let f=new Map;for(let M of E)N.has(M)||o("Missing library export"),f.set(M,N.get(M));return Xe.delete(i),rt.set(i,f),f}for(let i of ee){(V.has(i.alias)||B.has(i.alias))&&o("Reserved Pine library alias"),V.add(i.alias);for(let[a,P]of ct(i.id))G.set(i.alias+"."+a,P)}function Et(i,a){let P=new Map;for(let b of i){let E=z(b.left);(b.type!=="AssignmentExpression"||b.operator!=="="||!a.includes(E)||P.has(E))&&o("Unsupported drawing option"),P.set(E,b.right)}return P}function kt(i,a,P,b,E=null){let k=Ie(i.callee).split(".")[0],N=i.arguments;if(a&&(ke.has(a)||B.has(a)||G.has(a)||X.has(a)||he.has(a)||_e.has(a)||ge.has(a)||Ee.has(a)||de.has(a)||V.has(a))&&o("Duplicate drawing ID"),a&&ke.add(a),k==="table"){E&&o("Conditional table constructor unsupported"),(!a||!P||N.length!==3)&&o("Table requires named persistent constructor");let v=Le(N[0])?.split(".")[1],_=ye(N[1]),te=ye(N[2]);(Le(N[0])?.split(".")[0]!=="position"||!["top_left","top_center","top_right","middle_left","middle_center","middle_right","bottom_left","bottom_center","bottom_right"].includes(v)||![_,te].every(Ne=>Number.isSafeInteger(Ne)&&Ne>=1&&Ne<=8))&&o("Unsupported table shape or position");let se=q.body[b+1];(se?.type!=="IfStatement"||Le(se.test)!=="barstate.islast"||se.alternate)&&o("Table cells require final-bar block");let re=[],Se=[];for(let Ne of se.consequent.body){let $e=Ne.expression,Re=$e?.arguments??[],Ke=Ie($e?.callee);z(Re[0])!==a&&o("Unknown table handle");let ut=ze=>ze.map((Ge,Qe)=>{let Ue=ye(Ge);return(!Number.isSafeInteger(Ue)||Ue<0||Ue>=(Qe%2===0?_:te))&&o("Table index out of bounds"),Ue});if(Ke==="table.cell"&&Re.length>=4){let[ze,Ge]=ut(Re.slice(1,3)),Qe=pe(Re[3]).at(-1),Ue=Et(Re.slice(4),["text_color","bgcolor"]);(typeof Qe!="string"||Qe.length>120)&&o("Invalid table text");let at={col:ze,row:Ge,text:Qe,color:Ue.has("text_color")?He(Ue.get("text_color")):"#FFFFFF",background:Ue.has("bgcolor")?He(Ue.get("bgcolor")):"#363A45"},It=re.findIndex(Ct=>Ct.col===ze&&Ct.row===Ge);It>=0?re[It]=at:re.push(at)}else if(Ke==="table.merge_cells"&&Re.length===5){let[ze,Ge,Qe,Ue]=ut(Re.slice(1));(Qe<ze||Ue<Ge||Se.some(at=>!(Qe<at.col||ze>at.endCol||Ue<at.row||Ge>at.endRow)))&&o("Invalid table merge"),Se.push({col:ze,row:Ge,endCol:Qe,endRow:Ue})}else o("Unsupported table operation")}return De.filter(Ne=>Ne.kind==="table").length>=4&&o("Table count limit"),De.push({kind:k,position:v,cols:_,rows:te,cells:re,merges:Se}),b+1}let $=k==="label"?3:4;N.length<$&&o("Drawing requires explicit coordinates");let f=N.slice(0,k==="label"?2:4).map(v=>pe(v)),M=Et(N.slice($),k==="line"?["color","width","style","extend","xloc"]:k==="box"?["border_color","border_width","bgcolor","xloc"]:["color","textcolor","xloc"]),L=v=>{let _=M.has(v)?ye(M.get(v)):1;return(!Number.isInteger(_)||_<1||_>4)&&o("Invalid drawing width"),_},R=(v,_)=>M.has(v)?it(M.get(v)):F(_),D=M.has("extend")?Le(M.get("extend")):"extend.none",r=M.has("xloc")?Le(M.get("xloc")):"xloc.bar_index";(!["extend.none","extend.left","extend.right","extend.both"].includes(D)||!["xloc.bar_index","xloc.bar_time"].includes(r))&&o("Unsupported drawing coordinates");let h=M.has("style")?Le(M.get("style")):"line.style_solid";["line.style_solid","line.style_dashed","line.style_dotted"].includes(h)||o("Unsupported line style");let p=k==="label"?pe(N[2]):null;k==="label"&&p.some(v=>typeof v!="string"||v.length>120)&&o("Invalid label text");let g=[];for(;a&&b+1<q.body.length;){let v=q.body[b+1],_=v.type==="IfStatement",te=_?v.consequent?.body?.[0]?.expression:v.expression,se=Ie(te?.callee),re=te?.arguments??[],Se=se?.startsWith(a+"."),Ne=se?.startsWith(k+".")&&z(re[0])===a;if(!Se&&!Ne)break;_&&(v.alternate||v.consequent.body.length!==1)&&o("Unsupported conditional drawing operation");let $e=_?pe(v.test,{stateful:!1}).map(Ae):null,Re=se.split(".")[1],Ke=Se?re:re.slice(1),ut=k==="line"?{set_x1:[0],set_y1:[1],set_x2:[2],set_y2:[3],set_xy1:[0,1],set_xy2:[2,3]}:k==="box"?{set_left:[0],set_top:[1],set_right:[2],set_bottom:[3]}:{set_x:[0],set_y:[1],set_xy:[0,1]};if(Object.hasOwn(ut,Re)&&Ke.length===ut[Re].length)g.push({active:$e,fields:ut[Re],series:Ke.map(ze=>pe(ze))});else if(Re==="set_color"&&k!=="box"&&Ke.length===1)g.push({active:$e,color:it(Ke[0])});else if(Re==="set_text"&&k==="label"&&Ke.length===1){let ze=pe(Ke[0]);ze.some(Ge=>typeof Ge!="string"||Ge.length>120)&&o("Invalid label text"),g.push({active:$e,text:ze})}else Re==="delete"&&!Ke.length?g.push({active:$e,delete:!0}):o("Unsupported drawing operation");g.length>16&&o("Drawing operation limit"),b++}let n=K[k],s=[],u=R(k==="box"?"border_color":"color","#2196F3"),d=R("bgcolor","#2196F333"),y=R("textcolor","#FFFFFF"),A;for(let v=0;v<j;v++)if(!(E&&!E[v])){(!P||v===0)&&(A={kind:k,createdBar:v,anchor:t[0].openTime,coords:f.map(_=>_[v]),xloc:r.slice(5),color:u[v],width:L(k==="box"?"border_width":"width"),...k==="box"?{background:d[v]}:k==="label"?{text:p[v],textColor:y[v]}:{extend:D.slice(7),dash:h==="line.style_dotted"?[1,3]:h==="line.style_dashed"?[4,4]:[]}});for(let _ of g)if(!(_.active&&!_.active[v])){if(_.delete){A.deleted=!0;continue}A.deleted&&o("Drawing update after deletion"),_.fields&&_.fields.forEach((te,se)=>A.coords[te]=_.series[se][v]),_.color&&(A.color=_.color[v]),_.text!==void 0&&(A.text=_.text[v])}(!P||v===j-1)&&!A.deleted&&A.coords.every(ie)&&(A.coords.some((_,te)=>te%2===0&&(!Number.isSafeInteger(_)||(r==="xloc.bar_time"?_<0||_>864e13:_<-1e4||_>v+500)))&&o("Drawing coordinate out of bounds"),s.push({...A,coords:A.coords.slice()}),s.length>n&&s.shift())}De.push(...s);let Y=De.filter(v=>v.kind===k).sort((v,_)=>v.createdBar-_.createdBar);for(let v of Y.slice(0,Math.max(0,Y.length-n)))De.splice(De.indexOf(v),1);return b}for(let i=1;i<q.body.length;i++){let a=q.body[i],P=a.type==="VariableDeclaration"?z(a.id):null,b=a.type==="VariableDeclaration"?a.init:a.expression,E=Ie(b?.callee);if(a.type==="IfStatement"&&!a.alternate&&a.consequent.body.length===1&&Ie(a.consequent.body[0].expression?.callee)==="runtime.error"){let r=a.consequent.body[0].expression.arguments;(r.length!==1||typeof ye(r[0])!="string"||r[0].value.length>120)&&o("Unsupported runtime error"),pe(a.test,{stateful:!1}).some(Ae)&&o(r[0].value);continue}if(a.type==="IfStatement"&&!a.alternate&&a.consequent.body.every(r=>["line.new","box.new","label.new"].includes(Ie(r.expression?.callee)))){I&&o("Drawing unavailable in alert replay");let r=pe(a.test,{stateful:!1}).map(Ae);for(let h of a.consequent.body)kt(h.expression,null,!1,i,r);continue}if(["line.new","box.new","label.new","table.new"].includes(E)){(I||a.type==="VariableDeclaration"&&(!P||a.typeAnnotation||!["var","let"].includes(a.kind)))&&o("Unsupported drawing declaration"),i=kt(b,P,a.kind==="var",i);continue}if(E==="fill"&&a.type==="ExpressionStatement"){(I||b.arguments.length!==3||nt.length>=12)&&o("Unsupported fill");let r=de.get(z(b.arguments[0])),h=de.get(z(b.arguments[1]));(r===void 0||h===void 0||r===h||je[r].plotKind!==je[h].plotKind)&&o("Fill requires matching plot handles"),nt.push({a:r,b:h,color:He(b.arguments[2])});continue}let k=null;if(a.type==="VariableDeclaration"&&["plot","hline"].includes(E)&&((!P||a.kind!=="let"||a.typeAnnotation||B.has(P)||G.has(P)||X.has(P)||he.has(P)||_e.has(P)||ge.has(P)||Ee.has(P)||ke.has(P)||de.has(P)||V.has(P))&&o("Invalid plot handle"),k=P,a={type:"ExpressionStatement",expression:b}),a.type==="VariableDeclaration"&&E==="array.from"){let r=P,h=b.arguments;(!r||a.kind!=="let"||a.typeAnnotation||!h.length||h.length>512||B.has(r)||G.has(r)||X.has(r)||he.has(r)||_e.has(r)||ge.has(r)||Ee.has(r)||ke.has(r)||de.has(r)||V.has(r))&&o("Invalid array.from declaration");let p=h.map(n=>pe(n)),g=dt.find(n=>p.every(s=>s.every(u=>qe(n,u))));g||o("Array values must share a supported scalar type"),Ve+=j*h.length,Ve>262144&&o("Collection history budget exceeded"),X.set(r,{type:g,snapshots:Array.from({length:j},(n,s)=>p.map(u=>u[s]))});continue}if(a.type==="VariableDeclaration"&&E==="request.security_lower_tf"){(a.kind!=="let"||b.arguments.length!==3)&&o("Lower timeframe arrays require ordinary declaration");let r=Array.isArray(a.id),h=r?a.id.map(z):[P],p=b.arguments[2],g=r&&p?.type==="ArrayExpression"?p.elements:[p];(h.length!==g.length||h.length>8||new Set(h).size!==h.length||a.typeAnnotation&&(a.typeAnnotation.name!=="array"||a.typeAnnotation.arguments?.[0]?.name!=="float"))&&o("Invalid lower timeframe array declaration");for(let n=0;n<h.length;n++){let s=h[n];(!s||B.has(s)||G.has(s)||X.has(s)||he.has(s)||_e.has(s)||ge.has(s)||Ee.has(s)||ke.has(s)||de.has(s)||V.has(s))&&o("Duplicate lower timeframe array"),X.set(s,{type:"float",snapshots:Pe(b.arguments,g[n])})}continue}if(a.type==="VariableDeclaration"&&["input.symbol","input.timeframe"].includes(Ie(a.init?.callee))){let r=z(a.id),h=a.init.arguments,p=Ie(a.init.callee).slice(6);(a.kind!=="let"||a.typeAnnotation||!r||B.has(r)||G.has(r)||X.has(r)||he.has(r)||_e.has(r)||ge.has(r)||Ee.has(r)||ke.has(r)||de.has(r)||V.has(r)||h.length<1||h.length>2)&&o("Unsupported context input declaration");let g=ye(h[0]);if((typeof g!="string"||!g||g.length>120)&&o("Context input requires nonempty string default"),h.length===2){let n=h[1];typeof ye(n.type==="AssignmentExpression"&&n.operator==="="&&z(n.left)==="title"?n.right:n)!="string"&&o("Invalid context input title")}Ee.set(r,{kind:p,value:g});continue}if(a.type==="TypeDefinition"){let r=a.name;(!r||B.has(r)||G.has(r)||X.has(r)||he.has(r)||_e.has(r)||ge.has(r)||Ee.has(r)||ke.has(r)||de.has(r)||V.has(r)||_e.size>=8)&&o("Invalid numeric object type");let h=new Map;for(let p of a.fields){let g=z(p.id),n=p.typeAnnotation?.name,s=p.init===null?["bool","string"].includes(n)?void 0:NaN:p.init.kind==="na"?NaN:ye(p.init);(!g||h.has(g)||!dt.includes(n)||s!==void 0&&!qe(n,s))&&o("Unsupported object field"),h.set(g,{kind:n,defaultValue:s})}_e.set(r,h);continue}if(a.type==="FunctionDeclaration"&&a.isMethod){let r=z(a.id),h=a.params[0],p=h?.typeAnnotation?.name,g=z(h),n=p+"."+r;(!r||!_e.has(p)||!g||a.params.length!==1||We.has(n)||We.size>=16||a.body?.body?.length!==1)&&o("Unsupported numeric object method"),We.set(n,{receiver:g,body:a.body.body[0].expression,scope:new Map(B),funcs:new Map(G)});continue}if(a.type==="VariableDeclaration"&&a.init?.type==="CallExpression"&&a.init.callee?.type==="MemberExpression"&&_e.has(z(a.init.callee.object))){let Y=function(_,te=0){(!_||te>24||++A>128)&&o("Object mutation complexity");let se=re=>Y(re,te+1);if(_.type==="MemberExpression"&&!_.computed&&d.has(z(_.object))&&p.has(z(_.property))){let re=z(_.property);return(Se,Ne)=>Ne.get(re)}if(_.type==="Identifier"&&B.has(_.name)){let re=B.get(_.name);return Se=>re[Se]}if(_.type==="Literal"){let re=_.kind==="na"?NaN:_.value;return()=>re}if(_.type==="BinaryExpression"&&Object.hasOwn(et,_.operator)){let re=se(_.left),Se=se(_.right);return(Ne,$e)=>et[_.operator](re(Ne,$e),Se(Ne,$e))}if(_.type==="ConditionalExpression"){let re=se(_.test),Se=se(_.consequent),Ne=se(_.alternate);return($e,Re)=>Ae(re($e,Re))?Se($e,Re):Ne($e,Re)}if(_.type==="UnaryExpression"&&["+","-","not"].includes(_.operator)){let re=se(_.argument);return(Se,Ne)=>_.operator==="not"?!Ae(re(Se,Ne)):_.operator==="-"?-Oe(re(Se,Ne)):Oe(re(Se,Ne))}if(_.type==="CallExpression"&&z(_.callee)==="na"&&_.arguments.length===1){let re=se(_.arguments[0]);return(Se,Ne)=>typeof re(Se,Ne)=="number"&&!ie(re(Se,Ne))}if(_.type==="CallExpression"&&z(_.callee)==="nz"&&[1,2].includes(_.arguments.length)){let re=se(_.arguments[0]),Se=_.arguments.length===2?se(_.arguments[1]):()=>0;return(Ne,$e)=>ie(re(Ne,$e))?re(Ne,$e):Oe(Se(Ne,$e))}o("Unsupported object field mutation expression")},r=z(a.init.callee.object),h=z(a.id),p=_e.get(r),g=a.init.arguments;(!["var","let"].includes(a.kind)||a.typeAnnotation&&a.typeAnnotation.name!==r||z(a.init.callee.property)!=="new"||!h||B.has(h)||G.has(h)||X.has(h)||he.has(h)||_e.has(h)||ge.has(h)||Ee.has(h)||ke.has(h)||de.has(h)||V.has(h)||ge.size>=16||g.length>p.size)&&o("Unsupported object instance");let n=0,s=new Map,u=new Map,d=new Set([h]),y=[];for(let[_,te]of p){let se=n<g.length?pe(g[n]):F(te.defaultValue);se.some(re=>!qe(te.kind,re))&&o("Object field type mismatch"),s.set(_,se),u.set(_,[]),n++}let A=0;for(;i+1<q.body.length;){let _=q.body[i+1],te=_.expression;if(_.type==="VariableDeclaration"&&_.kind==="let"&&d.has(z(_.init))){let re=z(_.id);(!re||d.has(re)||B.has(re)||G.has(re)||X.has(re)||he.has(re)||_e.has(re)||ge.has(re)||Ee.has(re)||ke.has(re)||de.has(re)||V.has(re)||d.size>=8||_.typeAnnotation&&_.typeAnnotation.name!==r)&&o("Invalid object alias"),d.add(re),i++;continue}if(te?.type!=="AssignmentExpression"||te.operator!==":="||te.left?.computed||!d.has(z(te.left?.object)))break;let se=z(te.left.property);(!p.has(se)||y.length>=16)&&o("Unknown field or object mutation limit"),y.push({key:se,read:Y(te.right)}),i++}let v=new Map;for(let _=0;_<j;_++){(_===0||a.kind==="let")&&(v=new Map([...s].map(([te,se])=>[te,se[_]])));for(let te of y){let se=te.read(_,v);qe(p.get(te.key).kind,se)||o("Object mutation type mismatch"),v.set(te.key,se)}for(let[te,se]of v)u.get(te).push(se)}for(let _ of d)ge.set(_,{type:r,fields:u});continue}if(a.type==="VariableDeclaration"&&["var","let"].includes(a.kind)&&["map.new","matrix.new"].includes(Ie(a.init?.callee))){i=Z(a,q.body,i);continue}if(a.type==="VariableDeclaration"&&["var","let"].includes(a.kind)&&["array.new_float","array.new_int","array.new_bool","array.new_string","array.new"].includes(Ie(a.init?.callee))){i=ce(a,q.body,i);continue}if(a.type==="VariableDeclaration"&&(["var","varip"].includes(a.kind)||a.kind==="let"&&["ForStatement","ForInStatement","WhileStatement","IfStatement"].includes(q.body[i+1]?.type))){let n=function(s){return s?s.type==="ExpressionStatement"?s.expression?.type==="AssignmentExpression"&&g.has(z(s.expression.left)):s.type==="IfStatement"?n(s.consequent)||n(s.alternate):["ForStatement","ForInStatement","WhileStatement"].includes(s.type)?n(s.body):s.type==="BlockStatement"&&s.body.some(n):!1},r=[a],h=[],p=s=>s?.type==="VariableDeclaration"&&["var","varip"].includes(s.kind)&&s.init?.type==="Literal"&&["number","na"].includes(s.init.kind);for(;p(q.body[i+1])&&r.length<8;)r.push(q.body[++i]);let g=new Set(r.map(s=>z(s.id)));for(;n(q.body[i+1])&&h.length<16;)h.push(q.body[++i]);Fe(r,h);continue}if(a.type==="FunctionDeclaration"){let r=z(a.id),h=a.params.map(z);(!r||B.has(r)||G.has(r)||X.has(r)||he.has(r)||_e.has(r)||ge.has(r)||Ee.has(r)||ke.has(r)||de.has(r)||V.has(r)||G.size>=16||h.length>8||new Set(h).size!==h.length||h.some(p=>!p||V.has(p)||G.has(p)))&&o("Unsupported function declaration"),G.set(r,{params:h,paramTypes:a.params.map(p=>p.typeAnnotation?.name??null),body:a.body,scope:new Map(B),funcs:new Map(G)});continue}if(a.type==="VariableDeclaration"&&a.kind==="let"&&(!a.typeAnnotation||dt.includes(a.typeAnnotation.name))){if(Array.isArray(a.id)){a.typeAnnotation&&o("Typed tuple unsupported"),oe(a);continue}let r=z(a.id);(!r||B.has(r)||G.has(r)||X.has(r)||he.has(r)||_e.has(r)||ge.has(r)||Ee.has(r)||ke.has(r)||de.has(r)||V.has(r))&&o("Unsupported or duplicate declaration");let h=pe(a.init);if(a.typeAnnotation&&h.some(p=>!qe(a.typeAnnotation.name,p))&&o("Declaration type mismatch"),B.set(r,h),h.every(p=>typeof p=="number")){let p=Ie(a.init?.callee);["input.int","input.float"].includes(p)?Ye.set(r,{type:"Literal",kind:"number",value:h[0]}):p==="input.source"?Ye.set(r,a.init.arguments[0]):Ye.set(r,a.init)}continue}let N=a.expression;if(I&&a.type==="ExpressionStatement"&&N?.type==="CallExpression"&&z(N.callee)==="alertcondition"){(N.arguments.length!==3||!Number.isSafeInteger(l)||t.some(u=>u.openTime+l>m))&&o("Historical alerts require three arguments and elapsed bars");let[r,h,p]=N.arguments,g=ye(h),n=ye(p);(typeof g!="string"||g.length>120||typeof n!="string"||n.length>2048)&&o("Invalid historical alert text");let s=pe(r);ae.push({id:"alert-"+i,title:g,message:n});for(let u=0;u<j;u++)Ae(s[u])&&(fe.length>=1e4&&o("Too many historical alerts"),fe.push({type:"alertcondition",id:"alert-"+i,title:g,message:n,barIndex:u,barOpen:t[u].openTime,barEndExclusive:t[u].openTime+l}));continue}let $=z(N?.callee);(a.type!=="ExpressionStatement"||N?.type!=="CallExpression"||!["plot","hline"].includes($)||N.arguments.length<1||N.arguments.length>5)&&o("Only numeric plots and bounded horizontal lines are supported");let f="Plot "+(je.length+1),M=null,L={},R=new Set;for(let[r,h]of N.arguments.slice(1).entries()){let p=h.type==="AssignmentExpression"&&h.operator==="=",g=p?z(h.left):r===0?"title":null,n=p?h.right:h;if((!g||R.has(g))&&o("Invalid plot option"),R.add(g),g==="title")f=ye(n),(typeof f!="string"||f.length>120)&&o("Unsupported plot title");else if(g==="color"){let s=it(n);n.type!=="ConditionalExpression"&&s[0]!==null?L.color=s[0]:M=s}else if(g==="linewidth"){let s=ye(n);(!Number.isSafeInteger(s)||s<1||s>4)&&o("Unsupported plot width"),L.size=s}else if(g==="style"&&$==="plot"){let s=Le(n);s==="plot.style_line"?L.style="solid":["plot.style_histogram","plot.style_columns","plot.style_circles"].includes(s)?L.figure=s==="plot.style_circles"?"circle":"bar":o("Unsupported plot style")}else g==="linestyle"&&$==="hline"&&["hline.style_solid","hline.style_dashed","hline.style_dotted"].includes(Le(n))?(L.style=Le(n)==="hline.style_solid"?"solid":"dashed",L.style==="dashed"&&(L.dashedValue=Le(n)==="hline.style_dotted"?[1,3]:[4,4])):o("Unsupported plot option")}je.length>=12&&o("Too many plots");let D=pe(N.arguments[0]);D.some(r=>typeof r!="number")&&o("Numeric plots only"),$==="hline"&&(!ie(D[0])||D.some(r=>r!==D[0]))&&o("Horizontal line must be constant"),k!==null&&de.set(k,je.length),je.push({title:f,...k!==null?{plotKind:$}:{},...Object.keys(L).length?{visual:L}:{},points:D.map((r,h)=>({timestamp:t[h].openTime,value:ie(r)?r:null,...M?{color:M[h]}:{}}))})}return!je.length&&!De.length&&!I&&o("No supported plots"),{version:Number(le[1]),plots:je,...S!==null?{precision:S}:{},...De.length?{drawings:De}:{},...nt.length?{fills:nt}:{},compatibility:"mit_numeric_indicator_subset",externalParity:"unverified",...I?{alertReplay:{mode:"historical_all",delivery:"none",externalParity:"unverified",conditions:ae,events:fe}}:{}}}var Q=e=>{throw Error(e)},ft=(e,t,l=!1)=>{let m=Number(e);return(!Number.isFinite(m)||m>t||(l?m<0:m<=0))&&Q("Invalid strategy configuration"),m};var tr=e=>e?.type==="Literal"?e.value:Q("Literal required");function Kt(e,t,{interval:l,now:m=Date.now(),tickSize:I,advanced:x=!1,libraries:w=[],contexts:H=[],symbol:U}={}){(typeof e!="string"||e.length>16384||!Number.isSafeInteger(l)||l<=0||t.some((T,V)=>T.openTime+l>m||T.low<=0||V&&T.openTime!==t[V-1].openTime+l))&&Q("Strategies require continuous positive elapsed candles");let{code:be,imports:ee}=yt(vt(e).trimStart());!x&&ee.length&&Q("Library imports require advanced strategy mode");let le=be.split(`
`),q=/^\/\/@version=(5|6)[ \t]*$/.exec(le.shift());for((!q||le.some(T=>/^\s*\/\/\s*@version\b/.test(T)))&&Q("Pine v5/v6 required");le.length&&/^\s*(?:\/\/.*)?$/.test(le[0]);)le.shift();let ve=le.shift(),xe=/^strategy\(\s*"[^"\\\n]*"\s*((?:,\s*[^(),]+)*)\s*\)$/.exec(ve??"");xe||Q("Unsupported strategy declaration");let S={initialCapital:1e6,qty:1,commission:0,slippage:0,pyramiding:1},C=new Set;for(let T of xe[1].split(",").slice(1)){let V=/^\s*(initial_capital|default_qty_type|default_qty_value|commission_type|commission_value|slippage|pyramiding|overlay)\s*=\s*(.*?)\s*$/.exec(T);(!V||C.has(V[1]))&&Q("Unsupported or duplicate strategy configuration"),C.add(V[1]);let[ce,Z,oe]=V;if(Z==="overlay"){["true","false"].includes(oe)||Q("Invalid overlay option");continue}if(Z==="default_qty_type"||Z==="commission_type"){oe!==(Z==="default_qty_type"?"strategy.fixed":"strategy.commission.percent")&&Q("Only fixed sizing and percent commission supported");continue}/^\d+(?:\.\d+)?$/.test(oe)||Q("Numeric literal required"),Z==="initial_capital"&&(S.initialCapital=ft(oe,1e9)),Z==="default_qty_value"&&(S.qty=ft(oe,1e6)),Z==="commission_value"&&(S.commission=ft(oe,5,!0)),Z==="pyramiding"&&((!x||!Number.isSafeInteger(Number(oe))||Number(oe)>10)&&Q("Pyramiding requires advanced mode and integer 0\u201310"),S.pyramiding=Math.max(1,Number(oe))),Z==="slippage"&&(S.slippage=ft(oe,1e3,!0),(!Number.isInteger(S.slippage)||S.slippage&&!Number.isFinite(I))&&Q("Slippage requires explicit tickSize"))}let K="//@version="+q[1]+`
indicator("Strategy conditions")`,O=[],j=[],F=[],B=[],me=!1;for(let T=0;T<le.length;T++){let nt=function(de){let ke={};for(let St of de.split(",").slice(1)){let rt=/^\s*(qty|qty_percent|limit|stop)\s*=\s*(\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*)\s*$/.exec(St);(!rt||Object.hasOwn(ke,rt[1]))&&Q("Invalid or duplicate order option");let Xe=rt[1],ct=rt[2];/^[A-Za-z_]/.test(ct)?(x||Q("Dynamic order arguments require advanced mode"),ke[Xe]={series:ct}):ke[Xe]=ft(ct,Xe==="qty_percent"?100:Xe==="qty"?1e6:1e12)}return ke},V=le[T];if(/^[ \t]*(?:\/\/.*)?$/.test(V))continue;if(x&&/^plot\(/.test(V)){B.push(V);continue}B.length&&Q("Strategy plots must follow order blocks");let ce=/^if (.+)$/.exec(V);if(!ce){(me||!/^[A-Za-z_][A-Za-z0-9_]*\s*=[^=]/.test(V)||/\b(?:strategy|alert|var)\b/.test(V)||!x&&/\brequest\b/.test(V))&&Q("Only immutable signal definitions before order blocks supported"),O.push(V);continue}me=!0,F.length>=(x?12:2)&&Q("Strategy order statement limit");let Z=le[++T]??"",oe=/^(?: {4}|\t)strategy\.entry\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*strategy\.(long|short)((?:\s*,\s*(?:qty|limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(Z),Fe=/^(?: {4}|\t)strategy\.close\(\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:qty|qty_percent)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(Z),Je=/^(?: {4}|\t)strategy\.cancel\(\s*"([A-Za-z0-9_-]{1,64})"\s*\)$/.exec(Z),He=/^(?: {4}|\t)strategy\.cancel_all\(\s*\)$/.exec(Z),it=/^(?: {4}|\t)strategy\.close_all\(\s*\)$/.exec(Z),De=/^(?: {4}|\t)strategy\.exit\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*from_entry\s*=\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(Z);if(oe){let de=nt(oe[3]);!x&&(de.limit||de.stop)&&Q("Unsupported entry order type"),F.push({type:"entry",id:oe[1],direction:oe[2]==="long"?1:-1,qty:de.qty??S.qty,limit:de.limit,stop:de.stop})}else if(Fe){let de=nt(Fe[2]);(de.qty&&de.qty_percent||!x&&Object.keys(de).length)&&Q("Unsupported close quantity"),F.push({type:"close",id:Fe[1],qty:de.qty,qty_percent:de.qty_percent})}else if(x&&(Je||He))F.push(Je?{type:"cancel",id:Je[1]}:{type:"cancel_all"});else if(it&&x)F.push({type:"close_all"});else if(De&&x){let de=nt(De[3]);!de.limit&&!de.stop&&Q("Bracket requires stop or limit"),F.push({type:"exit",id:De[1],from:De[2],limit:de.limit,stop:de.stop})}else Q("Unsupported order statement");j.push("plot(("+ce[1]+')?1:0,"Signal '+F.length+'")')}let J=x&&(F.length===1||S.pyramiding>1||F.filter(T=>T.type==="entry").length>1||F.some(T=>T.type==="close_all"||T.type==="entry"&&T.limit!==void 0&&T.stop!==void 0)),W=J&&F.some(T=>T.type==="exit"||T.limit!==void 0||T.stop!==void 0),ne=new Set(F.filter(T=>T.type==="entry").map(T=>T.id));J?(!ne.size||F.some(T=>T.type==="close"&&!ne.has(T.id)||T.type==="exit"&&!ne.has(T.from)))&&Q("Orders require matching entry IDs"):(F.length<2||F[0].type!=="entry"||F.slice(1).some(T=>T.type==="entry"||!["cancel","cancel_all"].includes(T.type)&&(T.from??T.id)!==F[0].id)||F.filter(T=>T.type==="exit").length>1||!x&&F.length!==2)&&Q("Expected one entry followed by matching exits");let fe=st(be),ae=fe.body;(ae.length!==1+O.length+F.length+B.length||ae[0]?.expression?.callee?.name!=="strategy")&&Q("Strategy parse mismatch");for(let T=0;T<F.length;T++){let V=ae[1+O.length+T],ce=V?.consequent?.body?.[0]?.expression;(V?.type!=="IfStatement"||V.alternate||V.consequent.body.length!==1||ce?.callee?.object?.name!=="strategy"||ce.callee.property?.name!==F[T].type||(["close_all","cancel_all"].includes(F[T].type)?ce.arguments.length!==0:tr(ce.arguments[0])!==F[T].id))&&Q("Strategy block parse mismatch")}let G=[...new Set(F.flatMap(T=>["qty","qty_percent","limit","stop"].map(V=>T[V]?.series).filter(Boolean)))];G.length+j.length+B.length>12&&Q("Strategy signal and dynamic series limit");let X=ee.map(T=>"import "+T.id+" as "+T.alias),he=ot([K,...X,...O,...j,...G.map(T=>"plot("+T+")"),...B].join(`
`),t,{interval:l,now:m,libraries:w,contexts:H,symbol:U}),_e=st([K,...O,...j].join(`
`));pt([K,...O,...j].join(`
`),_e);let ge=T=>JSON.stringify(T,(V,ce)=>["loc","start","end","raw"].includes(V)?void 0:ce);for(let T=0;T<O.length;T++)ge(ae[T+1])!==ge(_e.body[T+1])&&Q("Strategy variable parse mismatch");for(let T=0;T<F.length;T++)ge(ae[1+O.length+T].test)!==ge(_e.body[1+O.length+T].expression.arguments[0].test)&&Q("Strategy condition parse mismatch");let We=he.plots.slice(F.length+G.length);We.length!==B.length&&Q("Strategy plot parse mismatch");let Ee=st([K,...B].join(`
`));pt([K,...B].join(`
`),Ee);for(let T=0;T<B.length;T++)ge(ae[1+O.length+F.length+T])!==ge(Ee.body[1+T])&&Q("Strategy plot parse mismatch");let Ve=he.plots.map(T=>T.points.map(V=>V.value));function Ye(T,V){let ce={...T};for(let Z of["qty","qty_percent","limit","stop"])if(T[Z]?.series){let oe=Ve[F.length+G.indexOf(T[Z].series)][V];oe===null&&Q("Order argument unavailable on signal bar"),ce[Z]=ft(oe,Z==="qty_percent"?100:Z==="qty"?1e6:1e12)}return ce}let Be=F[0],Ze=S.slippage*(I??0),lt=S.commission/100;if(S.slippage&&t.some(T=>["open","high","low","close"].some(V=>Math.abs(T[V]/I-Math.round(T[V]/I))>1e-6))&&Q("Tick grid mismatch"),W)return{...rr({orders:F,signalValues:Ve,resolveOrder:Ye,candles:t,cfg:S,slip:Ze,fee:lt,version:Number(q[1])}),plots:We};if(J)return{...nr({orders:F,signalValues:Ve,resolveOrder:Ye,candles:t,cfg:S,slip:Ze,fee:lt,version:Number(q[1])}),plots:We};let ht=[],Me=null,Pe=null,Te=null,mt=0;function pe(T,V,ce){if(ce.limit!==void 0&&ce.stop!==void 0){(V===1&&ce.limit>=ce.stop||V===-1&&ce.limit<=ce.stop)&&Q("Invalid bracket geometry");let Z=pe(T,V,{limit:ce.limit}),oe=pe(T,V,{stop:ce.stop});return Z?.atOpen?Z:oe?.atOpen?oe:(Z&&oe&&Q("Ambiguous same-bar stop and limit"),Z??oe)}if(ce.limit!==void 0){let Z=ce.limit;return(V===1?T.open<=Z:T.open>=Z)?{price:T.open,atOpen:!0}:V===1?T.low<=Z?{price:Z}:null:T.high>=Z?{price:Z}:null}if(ce.stop!==void 0){let Z=ce.stop;return(V===1?T.open>=Z:T.open<=Z)?{price:T.open+V*Ze,atOpen:!0}:V===1?T.high>=Z?{price:Z+Ze}:null:T.low<=Z?{price:Z-Ze}:null}return{price:T.open+V*Ze,atOpen:!0}}function je(T,V,ce){let Z=Math.abs(Me.size),oe=ce.qty!==void 0?Math.min(ce.qty,Z):ce.qty_percent!==void 0?Z*ce.qty_percent/100:Z;(V<=0||oe<=0)&&Q("Invalid simulated exit");let Fe=(Me.entry_price+V)*oe*lt,Je=(V-Me.entry_price)*oe*Be.direction-Fe;ht.push({...Me,size:oe*Be.direction,exit_id:ce.id,exit_time:T.openTime,exit_price:V,commission:Fe,profit:Je}),mt+=Je;let He=Z-oe;He<1e-10?(Me=null,Te=null):Me={...Me,size:He*Be.direction}}for(let T=0;T<t.length;T++){let V=t[T];if(Pe?.type==="entry"){let oe=pe(V,Be.direction,Pe);if(oe){let Fe=oe.price;(Fe<=0||Pe.qty*Fe*(1+lt)>S.initialCapital+mt)&&Q("Insufficient simulated capital"),Me={entry_id:Be.id,entry_time:V.openTime,entry_price:Fe,size:Be.direction*Pe.qty},Pe=null}}else Pe?.type==="close"&&(je(V,V.open-Be.direction*Ze,Pe),Pe=null);if(Me&&Te){let oe=pe(V,-Be.direction,Te);oe&&je(V,oe.price,Te)}let ce=F.filter((oe,Fe)=>Ve[Fe][T]===1);if(ce.length>1&&Q("Ambiguous simultaneous signals"),!ce.length)continue;let Z=Ye(ce[0],T);Z.type==="cancel_all"||Z.type==="cancel"?(Pe&&(Z.type==="cancel_all"||Pe.id===Z.id)&&(Pe=null),Te&&(Z.type==="cancel_all"||Te.id===Z.id)&&(Te=null)):Z.type==="entry"&&!Me?Pe=Z:Z.type==="close"&&Me?(Te&&Q("Market close with active bracket is unsupported"),Pe=Z):Z.type==="exit"&&Me&&(Te=Z)}return{version:Number(q[1]),plots:We,compatibility:x?"mit_advanced_order_subset":"mit_fixed_market_strategy_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT numeric strategy subset",trades:ht,openTrades:Me?[Me]:[],pending:[...Pe?[Pe]:[],...Te?[Te]:[]],netProfit:mt,positionSize:Me?.size??0,configuration:S,limitations:x?["Next-bar activation; literal or signal-bar numeric order arguments, one position, partial market closes and full bracket exit","Ambiguous intrabar fills rejected; no pyramiding, reversal, liquidation or external parity","No real orders"]:["Next observed open fills, fixed size, one position, full close","No liquidation, intrabar path, reversal, limit or stop orders","No external parity or real orders"]}}}function nr({orders:e,signalValues:t,resolveOrder:l,candles:m,cfg:I,slip:x,fee:w,version:H}){let U=[],be=[],ee=null,le=0,q=()=>Math.sign(U[0]?.size??0),ve=()=>U.reduce((S,C)=>S+Math.abs(C.size),0);function xe(S,C,K,O){(O<=0||!Number.isFinite(O))&&Q("Invalid simulated exit price");for(let j=0;j<U.length&&C>1e-10;){let F=U[j],B=Math.abs(F.size),me=Math.min(C,B),J=Math.sign(F.size),W=(F.entry_price+O)*me*w,ne=(O-F.entry_price)*me*J-W;be.push({...F,size:me*J,exit_id:K,exit_time:S.openTime,exit_price:O,commission:W,profit:ne}),le+=ne,C-=me,B-me<1e-10?U.splice(j,1):(F.size=J*(B-me),j++)}}for(let S=0;S<m.length;S++){let C=m[S];if(ee){let O=ee;if(ee=null,O.type==="entry"){let j=C.open+O.direction*x;if(j<=0&&Q("Invalid simulated entry price"),q()&&q()!==O.direction&&xe(C,ve(),O.id,j),U.length<I.pyramiding){let F=(ve()+O.qty)*j,B=U.reduce((me,J)=>me+(j-J.entry_price)*J.size-Math.abs(J.size)*J.entry_price*w,0);F+O.qty*j*w>I.initialCapital+le+B&&Q("Insufficient simulated capital"),U.push({entry_id:O.id,entry_time:C.openTime,entry_price:j,size:O.direction*O.qty})}}else if(U.length){let j=O.type==="close_all"?ve():U.filter(B=>B.entry_id===O.id).reduce((B,me)=>B+Math.abs(me.size),0),F=Math.min(j,O.qty??j*(O.qty_percent??100)/100);F>0&&xe(C,F,O.id??"close_all",C.open-q()*x)}}let K=e.map((O,j)=>t[j][S]===1?O:null).filter(Boolean);if(K.length>1&&Q("Ambiguous simultaneous signals"),K.length){let O=l(K[0],S);(O.type==="entry"&&(q()!==O.direction||U.length<I.pyramiding)||O.type==="close_all"&&U.length||O.type==="close"&&U.some(j=>j.entry_id===O.id))&&(ee=O)}}return{version:H,plots:[],compatibility:"mit_advanced_market_multi_entry_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT multi-entry market subset",trades:be,openTrades:U,pending:ee?[ee]:[],netProfit:le,positionSize:U.reduce((S,C)=>S+C.size,0),configuration:I,limitations:["Next-open market fills; bounded pyramiding, FIFO closes, direction reversal","No simultaneous signals, conditional multi-entry orders, liquidation or external parity","No real orders"]}}}function rr({orders:e,signalValues:t,resolveOrder:l,candles:m,cfg:I,slip:x,fee:w,version:H}){let U=[],be=[],ee=new Map,le=new Map,q=0,ve=null,xe=()=>Math.sign(U[0]?.size??0),S=()=>U.reduce((J,W)=>J+Math.abs(W.size),0),C=J=>U.filter(W=>W.entry_id===J).reduce((W,ne)=>W+Math.abs(ne.size),0);function K(J,W,ne){if(ne.limit!==void 0){let fe=ne.limit;return(W>0?J.open<=fe:J.open>=fe)?{price:J.open,atOpen:!0}:(W>0?J.low<=fe:J.high>=fe)?{price:fe,atOpen:!1}:null}if(ne.stop!==void 0){let fe=ne.stop;return(W>0?J.open>=fe:J.open<=fe)?{price:J.open+W*x,atOpen:!0}:(W>0?J.high>=fe:J.low<=fe)?{price:fe+W*x,atOpen:!1}:null}return{price:J.open+W*x,atOpen:!0}}function O(J,W){if(W.limit===void 0||W.stop===void 0)return K(J,W.direction,W);if(W.activated)return K(J,W.direction,{limit:W.limit});let ne=K(J,W.direction,{stop:W.stop});return ne?(W.activated=!0,ne.atOpen?K(J,W.direction,{limit:W.limit}):(W.direction>0?W.limit>=W.stop:W.limit<=W.stop)?{price:W.stop,atOpen:!1}:((W.direction>0?J.low<=W.limit:J.high>=W.limit)&&Q("Ambiguous intrabar stop-limit activation and fill"),null)):null}function j(J,W){let ne=-xe();if(W.limit===void 0||W.stop===void 0)return K(J,ne,W);(ne>0&&W.limit>=W.stop||ne<0&&W.limit<=W.stop)&&Q("Invalid bracket geometry");let fe=K(J,ne,{limit:W.limit}),ae=K(J,ne,{stop:W.stop});return fe?.atOpen?fe:ae?.atOpen?ae:(fe&&ae&&Q("Ambiguous same-bar stop and limit"),fe??ae)}function F(){for(let[J,W]of le)C(W.from)||le.delete(J)}function B(J,W,ne,fe,ae=null){if((!Number.isFinite(fe)||fe<=0)&&Q("Invalid simulated exit price"),ae!==null){let G=W;for(let X of U){if(G<=1e-10)break;X.entry_id!==ae&&Q("Bracket conflicts with FIFO allocation"),G-=Math.abs(X.size)}}for(let G=0;G<U.length&&W>1e-10;){let X=U[G],he=Math.min(W,Math.abs(X.size)),_e=Math.sign(X.size),ge=(X.entry_price+fe)*he*w,We=(fe-X.entry_price)*he*_e-ge;be.push({...X,size:he*_e,exit_id:ne,exit_time:J.openTime,exit_price:fe,commission:ge,profit:We}),q+=We,W-=he,Math.abs(X.size)-he<1e-10?U.splice(G,1):(X.size-=he*_e,G++)}F()}function me(J,W,ne){(!Number.isFinite(ne)||ne<=0)&&Q("Invalid simulated entry price"),xe()&&xe()!==W.direction&&B(J,S(),W.id,ne),U.length>=I.pyramiding&&Q("Concurrent pending orders exceed pyramiding limit");let fe=(S()+W.qty)*ne,ae=U.reduce((G,X)=>G+(ne-X.entry_price)*X.size-Math.abs(X.size)*X.entry_price*w,0);fe+W.qty*ne*w>I.initialCapital+q+ae&&Q("Insufficient simulated capital"),U.push({entry_id:W.id,entry_time:J.openTime,entry_price:ne,size:W.qty*W.direction})}for(let J=0;J<m.length;J++){let W=m[J],ne=[];if(ve){let G=ve;ve=null;let X=G.type==="close_all"?S():C(G.id),he=Math.min(X,G.qty??X*(G.qty_percent??100)/100);he>0&&ne.push({o:G,price:W.open-xe()*x,atOpen:!0,qty:he})}for(let G of ee.values()){let X=O(W,G);X&&ne.push({o:G,...X})}for(let G of le.values())if(C(G.from)){let X=j(W,G);X&&ne.push({o:G,...X,qty:C(G.from)})}if(ne.length>1&&Q("Ambiguous concurrent conditional fills"),ne.length){let{o:G,price:X,qty:he}=ne[0];G.type==="entry"?(me(W,G,X),ee.delete(G.id)):(B(W,he,G.id??"close_all",X,G.type==="exit"?G.from:null),G.type==="exit"&&le.delete(G.id))}let fe=e.filter((G,X)=>t[X][J]===1);if(fe.length>1&&Q("Ambiguous simultaneous signals"),!fe.length)continue;let ae=l(fe[0],J);ae.type==="cancel_all"?(ee.clear(),le.clear(),ve=null):ae.type==="cancel"?(ee.delete(ae.id),le.delete(ae.id),ve?.id===ae.id&&(ve=null)):ae.type==="entry"?(xe()!==ae.direction||U.length<I.pyramiding)&&ee.set(ae.id,{...ae,activated:!1}):ae.type==="exit"&&C(ae.from)?([...le.values()].some(G=>G.id!==ae.id&&G.from===ae.from)&&Q("Overlapping exit reservations unsupported"),le.set(ae.id,ae)):(ae.type==="close"&&C(ae.id)||ae.type==="close_all"&&U.length)&&(le.size&&Q("Market close with active bracket is unsupported"),ve=ae)}return{version:H,plots:[],compatibility:"mit_advanced_conditional_multi_entry_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT conditional multi-entry subset",trades:be,openTrades:U,pending:[...ee.values(),...le.values(),...ve?[ve]:[]],netProfit:q,positionSize:U.reduce((J,W)=>J+W.size,0),configuration:I,limitations:["Next-bar activation; bounded pending IDs, conditional entry and bracket exits","Conflicting intrabar fills, FIFO conflicts and overlapping reservations rejected","No real orders or external parity"]}}}var _t={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440};function wt(e,{allowSameSymbolContexts:t=!1,allowObservedUpdates:l=!1}={}){if(typeof e!="string"||e.length>524288||new TextEncoder().encode(e).length>524288)throw Error("OHLCV file exceeds 512 KiB");let m=JSON.parse(e);if(m?.updates!==void 0&&!l)throw Error("Recorded updates require observed replay mode");let{datasetId:I,source:x,symbol:w,timeframe:H,rows:U,tickSize:be,contexts:ee,libraries:le=[]}=m??{};if(!xt(le))throw Error("Invalid Pine library source pack");for(let C of[I,x,w])if(typeof C!="string"||C.length>120||!C.trim()||/[\u0000-\u001f\u007f]/.test(C))throw Error("Invalid dataset identity");if(typeof H!="string"||!Object.hasOwn(_t,H)||!Array.isArray(U)||!U.length||U.length>2e3)throw Error("Invalid timeframe or row count");if(be!==void 0&&(!Number.isFinite(be)||be<1e-8||be>1e6))throw Error("Invalid tickSize");let q=_t[H]*6e4,ve,xe=U.map(C=>{let{timestamp:K,open:O,high:j,low:F,close:B,volume:me}=C??{};if(!Number.isSafeInteger(K)||K<0||K+q>864e13||ve!==void 0&&K!==ve+q||![O,j,F,B,me].every(Number.isFinite)||j<Math.max(O,B,F)||F>Math.min(O,B)||me<0)throw Error("Invalid or discontinuous OHLCV");return ve=K,{openTime:K,open:O,high:j,low:F,close:B,volume:me}}),S=[];if(ee!==void 0){if(!Array.isArray(ee)||ee.length>4)throw Error("Up to four explicit external contexts supported");let C=new Set;for(let K of ee){if(!K||Object.hasOwn(K,"contexts")||Object.hasOwn(K,"libraries"))throw Error("Nested external contexts unsupported");let O=wt(JSON.stringify(K)),j=JSON.stringify([O.identity.symbol,O.identity.timeframe]);if(C.has(j)||O.identity.symbol===w&&(!t&&_t[O.identity.timeframe]*6e4>=q||_t[O.identity.timeframe]*6e4===q))throw Error("Duplicate or non-lower same-symbol external context");C.add(j),S.push({symbol:O.identity.symbol,interval:_t[O.identity.timeframe]*6e4,candles:O.candles,identity:O.identity})}}return{identity:{datasetId:I,source:x,symbol:w,timeframe:H,...be===void 0?{}:{tickSize:be},...S.length?{contexts:S.map(C=>C.identity)}:{}},candles:xe,contexts:S,libraries:le}}var sr={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440},ir=async e=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e))),t=>t.toString(16).padStart(2,"0")).join("");async function ar({source:e,dataset:t,mode:l},m=()=>{}){if(l!==void 0&&!["indicator","alert-replay","strategy","advanced-strategy"].includes(l))return{parse:"not run",execution:"unavailable",error:"Unsupported Pine execution mode."};let I;try{I=wt(t)}catch(x){return{parse:"not run",execution:"not run",error:String(x.message).slice(0,500)}}try{let x={interval:sr[I.identity.timeframe]*6e4,tickSize:I.identity.tickSize,alertReplay:l==="alert-replay",advanced:l==="advanced-strategy",contexts:I.contexts,symbol:I.identity.symbol,libraries:I.libraries},w=["strategy","advanced-strategy"].includes(l)?Kt(e,I.candles,x):ot(e,I.candles,x);return m(),{...w,parse:"passed",execution:"passed",data:{...I.identity,sha256:await ir(t),rows:I.candles.length,firstOpen:I.candles[0].openTime,lastOpen:I.candles.at(-1).openTime}}}catch(x){return{parse:"failed",execution:"not run",error:String(x.message).slice(0,500)}}}if(typeof DedicatedWorkerGlobalScope<"u"&&globalThis instanceof DedicatedWorkerGlobalScope){for(let e of["fetch","XMLHttpRequest","WebSocket","WebSocketStream","EventSource","WebTransport","RTCPeerConnection","webkitRTCPeerConnection","importScripts","Worker","SharedWorker","BroadcastChannel","indexedDB","caches"])Object.defineProperty(globalThis,e,{value:void 0,writable:!1,configurable:!1});globalThis.addEventListener("message",async({data:e,ports:[t]})=>{if(t){t.postMessage({type:"loaded"});try{let l=await ar(e,()=>t.postMessage({type:"parsed"}));t.postMessage({type:"result",result:l})}finally{t.close()}}},{once:!0})}export{wt as parseMitDataset,ar as runMitIndicator};
