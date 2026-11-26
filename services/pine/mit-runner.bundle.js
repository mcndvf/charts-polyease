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
var Vt={"Std.greaterOrEqual":{stdName:"Std.greaterOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.lessOrEqual":{stdName:"Std.lessOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.equal":{stdName:"Std.equal",returnsBoolean:!0,supportsEpsilon:!0},"Std.greater":{stdName:"Std.greater",returnsBoolean:!0,supportsEpsilon:!0},"Std.less":{stdName:"Std.less",returnsBoolean:!0,supportsEpsilon:!0}},zt={"Std.ge":{stdName:"Std.ge",returnsBoolean:!1},"Std.le":{stdName:"Std.le",returnsBoolean:!1},"Std.eq":{stdName:"Std.eq",returnsBoolean:!1},"Std.neq":{stdName:"Std.neq",returnsBoolean:!1},"Std.gt":{stdName:"Std.gt",returnsBoolean:!1},"Std.lt":{stdName:"Std.lt",returnsBoolean:!1}};({...Vt,...zt});var Ut={"math.abs":{jsName:"Math.abs",isMath:!0,argCount:1,description:"Absolute value"},"math.sign":{jsName:"Math.sign",isMath:!0,argCount:1,description:"Sign of number (-1, 0, 1)"},"math.floor":{jsName:"Math.floor",isMath:!0,argCount:1,description:"Round down to nearest integer"},"math.ceil":{jsName:"Math.ceil",isMath:!0,argCount:1,description:"Round up to nearest integer"},"math.round":{jsName:"Math.round",isMath:!0,argCount:1,description:"Round to nearest integer"},"math.round_to_mintick":{jsName:"_roundToMintick",isMath:!1,argCount:1,description:"Round to minimum tick size"}},Wt={"math.pow":{jsName:"Math.pow",isMath:!0,argCount:2,description:"Base raised to power"},"math.sqrt":{jsName:"Math.sqrt",isMath:!0,argCount:1,description:"Square root"},"math.exp":{jsName:"Math.exp",isMath:!0,argCount:1,description:"e raised to power"},"math.log":{jsName:"Math.log",isMath:!0,argCount:1,description:"Natural logarithm"},"math.log10":{jsName:"Math.log10",isMath:!0,argCount:1,description:"Base 10 logarithm"}},qt={"math.sin":{jsName:"Math.sin",isMath:!0,argCount:1,description:"Sine (radians)"},"math.cos":{jsName:"Math.cos",isMath:!0,argCount:1,description:"Cosine (radians)"},"math.tan":{jsName:"Math.tan",isMath:!0,argCount:1,description:"Tangent (radians)"},"math.asin":{jsName:"Math.asin",isMath:!0,argCount:1,description:"Arcsine (returns radians)"},"math.acos":{jsName:"Math.acos",isMath:!0,argCount:1,description:"Arccosine (returns radians)"},"math.atan":{jsName:"Math.atan",isMath:!0,argCount:1,description:"Arctangent (returns radians)"},"math.todegrees":{jsName:"_toDegrees",isMath:!1,argCount:1,description:"Convert radians to degrees"},"math.toradians":{jsName:"_toRadians",isMath:!1,argCount:1,description:"Convert degrees to radians"}},jt={"math.max":{jsName:"Math.max",isMath:!0,minArgs:2,description:"Maximum of values"},"math.min":{jsName:"Math.min",isMath:!0,minArgs:2,description:"Minimum of values"},"math.avg":{jsName:"_avg",isMath:!1,minArgs:2,description:"Average of values"},"math.sum":{jsName:"_pineSum",isMath:!1,minArgs:1,description:"Sum of values"}},Gt={"math.random":{jsName:"Math.random",isMath:!0,argCount:0,description:"Random number between 0 and 1"}},It={...Ut,...Wt,...qt,...jt,...Gt};var Ht={"ta.sma":{stdName:"Std.sma",needsSeries:!0,contextArg:!0,argCount:2,description:"Simple Moving Average"},"ta.ema":{stdName:"Std.ema",needsSeries:!0,contextArg:!0,argCount:2,description:"Exponential Moving Average"},"ta.wma":{stdName:"Std.wma",needsSeries:!0,contextArg:!0,argCount:2,description:"Weighted Moving Average"},"ta.rma":{stdName:"Std.rma",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Moving Average (used in RSI)"},"ta.vwma":{stdName:"Std.vwma",needsSeries:!0,contextArg:!0,argCount:2,description:"Volume-Weighted Moving Average"},"ta.swma":{stdName:"Std.swma",needsSeries:!0,contextArg:!0,argCount:1,description:"Symmetrically Weighted Moving Average (length 4)"},"ta.alma":{stdName:"Std.alma",needsSeries:!0,contextArg:!0,argCount:4,description:"Arnaud Legoux Moving Average (series, length, offset, sigma)"},"ta.hma":{stdName:"StdPlus.hma",needsSeries:!0,contextArg:!0,argCount:2,description:"Hull Moving Average"},"ta.linreg":{stdName:"Std.linreg",needsSeries:!0,contextArg:!0,argCount:3,description:"Linear Regression (series, length, offset)"},"ta.smma":{stdName:"Std.smma",needsSeries:!0,contextArg:!0,argCount:2,description:"Smoothed Moving Average (SMMA)"},"ta.sum":{stdName:"Std.sum",needsSeries:!0,contextArg:!0,argCount:2,description:"Sliding sum of last y values of x"}},Kt={"ta.rsi":{stdName:"Std.rsi",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Strength Index"},"ta.stoch":{stdName:"Std.stoch",needsSeries:!1,contextArg:!0,argCount:4,description:"Stochastic (close, high, low, length)"},"ta.tsi":{stdName:"Std.tsi",needsSeries:!0,contextArg:!0,argCount:3,description:"True Strength Index (series, short, long)"},"ta.cci":{stdName:"Std.cci",needsSeries:!0,contextArg:!0,argCount:2,description:"Commodity Channel Index (source, length)"},"ta.mfi":{stdName:"Std.mfi",needsSeries:!1,contextArg:!0,argCount:2,description:"Money Flow Index (hlc3, length)"},"ta.roc":{stdName:"Std.roc",needsSeries:!0,contextArg:!0,argCount:2,description:"Rate of Change"},"ta.mom":{stdName:"StdPlus.mom",needsSeries:!0,contextArg:!0,argCount:2,description:"Momentum"},"ta.change":{stdName:"Std.change",needsSeries:!0,contextArg:!1,argCount:2,description:"Difference from n bars ago"},"ta.percentrank":{stdName:"Std.percentrank",needsSeries:!0,contextArg:!0,argCount:2,description:"Percent Rank"},"ta.wpr":{stdName:"StdPlus.wpr",needsSeries:!1,contextArg:!0,argCount:1,description:"Williams %R oscillator (-100 to 0 range)"},"ta.cmo":{stdName:"StdPlus.cmo",needsSeries:!0,contextArg:!0,argCount:2,description:"Chande Momentum Oscillator"},"ta.ao":{stdName:"StdPlus.ao",needsSeries:!1,contextArg:!0,argCount:0,description:"Awesome Oscillator (Bill Williams)"}},Yt={"ta.atr":{stdName:"Std.atr",needsSeries:!1,contextArg:!0,argCount:1,description:"Average True Range"},"ta.tr":{stdName:"Std.tr",needsSeries:!1,contextArg:!0,argCount:0,description:"True Range"},"ta.stdev":{stdName:"Std.stdev",needsSeries:!0,contextArg:!0,argCount:2,description:"Standard Deviation"},"ta.variance":{stdName:"Std.variance",needsSeries:!0,contextArg:!0,argCount:2,description:"Variance"},"ta.dev":{stdName:"Std.dev",needsSeries:!0,contextArg:!0,argCount:2,description:"Deviation from SMA"}},Zt={"ta.highest":{stdName:"Std.highest",needsSeries:!0,contextArg:!0,argCount:2,description:"Highest value over length bars"},"ta.lowest":{stdName:"Std.lowest",needsSeries:!0,contextArg:!0,argCount:2,description:"Lowest value over length bars"},"ta.highestbars":{stdName:"Std.highestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to highest bar"},"ta.lowestbars":{stdName:"Std.lowestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to lowest bar"},"ta.median":{stdName:"Std.median",needsSeries:!0,contextArg:!0,argCount:2,description:"Median value over length bars"},"ta.mode":{stdName:"Std.mode",needsSeries:!0,contextArg:!0,argCount:2,description:"Mode value over length bars"}},Jt={"ta.adx":{stdName:"Std.adx",needsSeries:!1,contextArg:!0,argCount:2,description:"Average Directional Index (diLength, adxSmoothing)"},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, atrPeriod)"},"ta.sar":{stdName:"Std.sar",needsSeries:!1,contextArg:!0,argCount:3,description:"Parabolic SAR (start, inc, max)"},"ta.pivothigh":{stdName:"Std.pivothigh",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot High (series, leftbars, rightbars)"},"ta.pivotlow":{stdName:"Std.pivotlow",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot Low (series, leftbars, rightbars)"}},Xt={"ta.cross":{stdName:"Std.cross",needsSeries:!1,contextArg:!0,argCount:2,description:"Two series crossed each other"},"ta.crossover":{stdName:"StdPlus.crossover",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed above second"},"ta.crossunder":{stdName:"StdPlus.crossunder",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed below second"},"ta.rising":{stdName:"Std.rising",needsSeries:!0,contextArg:!0,argCount:2,description:"Series rising for length bars"},"ta.falling":{stdName:"Std.falling",needsSeries:!0,contextArg:!0,argCount:2,description:"Series falling for length bars"}},Qt={"ta.obv":{stdName:"Std.obv",needsSeries:!1,contextArg:!0,argCount:0,description:"On Balance Volume"},"ta.cum":{stdName:"Std.cum",needsSeries:!0,contextArg:!0,argCount:1,description:"Cumulative sum"},"ta.accdist":{stdName:"Std.accdist",needsSeries:!1,contextArg:!0,argCount:0,description:"Accumulation/Distribution Index"},"ta.vwap":{stdName:"StdPlus.vwap",needsSeries:!1,contextArg:!0,argCount:0,description:"Volume-Weighted Average Price"}},en={"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)"},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)"},"ta.bbw":{stdName:"StdPlus.bbw",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands Width"},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)"},"ta.kcw":{stdName:"StdPlus.kcw",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels Width"},"ta.donchian":{stdName:"Std.donchian",needsSeries:!1,contextArg:!0,argCount:1,description:"Donchian Channels"}},tn={"ta.correlation":{stdName:"Std.correlation",needsSeries:!1,contextArg:!0,argCount:3,description:"Correlation coefficient (series1, series2, length)"},"ta.cov":{stdName:"Std.cov",needsSeries:!1,contextArg:!0,argCount:3,description:"Covariance (series1, series2, length)"}},nn={"ta.barssince":{stdName:"Std.barssince",needsSeries:!1,contextArg:!0,argCount:1,description:"Bars since condition was true"},"ta.valuewhen":{stdName:"Std.valuewhen",needsSeries:!1,contextArg:!0,argCount:3,description:"Value when condition was true (condition, source, occurrence)"}},Ct={"ta.macd":{stdName:"StdPlus.macd",needsSeries:!0,contextArg:!0,argCount:4,description:"MACD (series, fastLen, slowLen, signalLen)",outputCount:3,outputNames:["macdLine","signalLine","histogram"]},"ta.dmi":{stdName:"Std.dmi",needsSeries:!1,contextArg:!0,argCount:2,description:"Directional Movement Index (diLength, adxSmoothing)",outputCount:5,outputNames:["plusDI","minusDI","dx","adx","adxr"]},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, period)",outputCount:2,outputNames:["supertrend","direction"]}},Mt={...Ht,...Kt,...Yt,...Zt,...Jt,...Xt,...Qt,...en,...tn,...nn},rn={year:{stdName:"Std.year",needsContext:!0,description:"Year of current bar in exchange timezone"},month:{stdName:"Std.month",needsContext:!0,description:"Month of current bar (1-12)"},weekofyear:{stdName:"Std.weekofyear",needsContext:!0,description:"Week number of year"},dayofmonth:{stdName:"Std.dayofmonth",needsContext:!0,description:"Day of month (1-31)"},dayofweek:{stdName:"Std.dayofweek",needsContext:!0,description:"Day of week (1=Sunday, 7=Saturday)"},hour:{stdName:"Std.hour",needsContext:!0,description:"Hour (0-23)"},minute:{stdName:"Std.minute",needsContext:!0,description:"Minute (0-59)"},second:{stdName:"Std.second",needsContext:!0,description:"Second (0-59)"}},sn={"timeframe.period":{stdName:"Std.period",needsContext:!0,description:'Current resolution string (e.g., "60", "D", "W")'},"timeframe.isdwm":{stdName:"Std.isdwm",needsContext:!0,description:"Is daily, weekly, or monthly timeframe"},"timeframe.isintraday":{stdName:"Std.isintraday",needsContext:!0,description:"Is intraday timeframe"},"timeframe.isdaily":{stdName:"Std.isdaily",needsContext:!0,description:"Is daily timeframe"},"timeframe.isweekly":{stdName:"Std.isweekly",needsContext:!0,description:"Is weekly timeframe"},"timeframe.ismonthly":{stdName:"Std.ismonthly",needsContext:!0,description:"Is monthly timeframe"},"timeframe.multiplier":{stdName:"Std.interval",needsContext:!0,description:"Timeframe multiplier"}},an={time:{stdName:"Std.time",needsContext:!0,description:"UNIX time of current bar opening"},time_close:{stdName:"_getTimeClose",needsContext:!0,description:"UNIX time of current bar closing (calculated from bar open + timeframe)"},time_tradingday:{stdName:"_getTradingDayTime",needsContext:!0,description:"UNIX time of trading day start (midnight of the trading day)"}},on={"session.ismarket":{stdName:"_isMarketSession",needsContext:!0,description:"Is regular market session"},"session.ispremarket":{stdName:"_isPremarket",needsContext:!0,description:"Is premarket session"},"session.ispostmarket":{stdName:"_isPostmarket",needsContext:!0,description:"Is postmarket session"}},Tt={...rn,...sn,...an,...on},ln={"array.new":{stdName:"_arrayNew",description:"Create new array (Pine v6 generic, type stripped by parser)"},"array.new_line":{stdName:"_arrayNewLine",description:"Create new line array"},"array.new_box":{stdName:"_arrayNewBox",description:"Create new box array"},"array.new_label":{stdName:"_arrayNewLabel",description:"Create new label array"},"array.new_table":{stdName:"_arrayNewTable",description:"Create new table array"},"array.new_color":{stdName:"_arrayNewAny",description:"Create new color array"},"array.new_map":{stdName:"_arrayNewAny",description:"Create new map array"},"array.new_matrix":{stdName:"_arrayNewAny",description:"Create new matrix array"},"array.new_float":{stdName:"_arrayNewFloat",description:"Create new float array"},"array.new_int":{stdName:"_arrayNewInt",description:"Create new int array"},"array.new_bool":{stdName:"_arrayNewBool",description:"Create new bool array"},"array.new_string":{stdName:"_arrayNewString",description:"Create new string array"},"array.push":{stdName:"_arrayPush",description:"Add element to end"},"array.unshift":{stdName:"_arrayUnshift",description:"Add element to start"},"array.pop":{stdName:"_arrayPop",description:"Remove and return last element"},"array.shift":{stdName:"_arrayShift",description:"Remove and return first element"},"array.remove":{stdName:"_arrayRemove",description:"Remove and return element at index"},"array.get":{stdName:"_arrayGet",description:"Get element at index"},"array.set":{stdName:"_arraySet",description:"Set element at index"},"array.size":{stdName:"_arraySize",description:"Get array size"},"array.avg":{stdName:"_arrayAvg",description:"Average of array elements"},"array.sum":{stdName:"_arraySum",description:"Sum of array elements"},"array.min":{stdName:"_arrayMin",description:"Minimum element"},"array.max":{stdName:"_arrayMax",description:"Maximum element"},"array.stdev":{stdName:"_arrayStdev",description:"Standard deviation of elements"},"array.variance":{stdName:"_arrayVariance",description:"Variance of elements"},"array.sort":{stdName:"_arraySort",description:"Sort array"},"array.reverse":{stdName:"_arrayReverse",description:"Reverse array"},"array.slice":{stdName:"_arraySlice",description:"Get array slice"},"array.concat":{stdName:"_arrayConcat",description:"Concatenate arrays"},"array.copy":{stdName:"_arrayCopy",description:"Copy array"},"array.clear":{stdName:"_arrayClear",description:"Clear array"},"array.includes":{stdName:"_arrayIncludes",description:"Check if array includes value"},"array.indexof":{stdName:"_arrayIndexOf",description:"Find index of value"},"array.lastindexof":{stdName:"_arrayLastIndexOf",description:"Find last index of value"},"array.join":{stdName:"_arrayJoin",description:"Join array to string"},"array.from":{stdName:"_arrayFrom",description:"Create array from argument list"}},cn=`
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
`,un={"barstate.isfirst":{stdName:"(Std.n(context) === 0)",description:"Is first bar"},"barstate.islast":{stdName:"_isLastBar",description:"Is last bar"},"barstate.ishistory":{stdName:"_isHistoryBar",description:"Is historical bar (not realtime)"},"barstate.isrealtime":{stdName:"_isRealtimeBar",description:"Is realtime bar"},"barstate.isnew":{stdName:"_isNewBar",description:"Is new bar (first tick of bar)"},"barstate.isconfirmed":{stdName:"_isConfirmedBar",description:"Is bar confirmed (closed)"},"barstate.islastconfirmedhistory":{stdName:"_isLastConfirmedHistoryBar",description:"Is the last confirmed historical bar"}},pn=`
// Bar state helpers
const _isLastBar = false; // Would need chart data to determine
const _isHistoryBar = true; // Assume history during replay
const _isRealtimeBar = false;
const _isNewBar = true; // Simplified
const _isConfirmedBar = true; // Simplified
const _isLastConfirmedHistoryBar = false; // Simplified
`,dn={"color.rgb":{stdName:"_colorRgb",description:"Create color from RGB values"},"color.new":{stdName:"_colorNew",description:"Create color with transparency"},"color.r":{stdName:"_colorR",description:"Extract red component"},"color.g":{stdName:"_colorG",description:"Extract green component"},"color.b":{stdName:"_colorB",description:"Extract blue component"},"color.t":{stdName:"_colorT",description:"Extract transparency"}},fn=`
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
`,hn={"map.new":{stdName:"_mapNew",description:"Create new Map (Pine v6 generic, type stripped by parser)"},"map.put":{stdName:"_mapPut",description:"Set key/value (returns the map)"},"map.put_all":{stdName:"_mapPutAll",description:"Merge another map in"},"map.get":{stdName:"_mapGet",description:"Read value by key"},"map.contains":{stdName:"_mapContains",description:"Test for key presence"},"map.remove":{stdName:"_mapRemove",description:"Delete by key"},"map.size":{stdName:"_mapSize",description:"Number of entries"},"map.keys":{stdName:"_mapKeys",description:"All keys as an array"},"map.values":{stdName:"_mapValues",description:"All values as an array"},"map.clear":{stdName:"_mapClear",description:"Drop all entries"},"map.copy":{stdName:"_mapCopy",description:"Shallow copy"}};var mn={"matrix.new":{stdName:"_matrixNew",description:"Create a new matrix"},"matrix.rows":{stdName:"_matrixRows",description:"Get row count"},"matrix.columns":{stdName:"_matrixColumns",description:"Get column count"},"matrix.get":{stdName:"_matrixGet",description:"Read a matrix cell"},"matrix.set":{stdName:"_matrixSet",description:"Write a matrix cell"},"matrix.add_row":{stdName:"_matrixAddRow",description:"Insert a row"},"matrix.remove_row":{stdName:"_matrixRemoveRow",description:"Remove a row"}};var gn={"str.length":{stdName:"_strLength",description:"String length"},"str.contains":{stdName:"_strContains",description:"Check if string contains substring"},"str.startswith":{stdName:"_strStartsWith",description:"Check if string starts with prefix"},"str.endswith":{stdName:"_strEndsWith",description:"Check if string ends with suffix"},"str.substring":{stdName:"_strSubstring",description:"Extract substring"},"str.replace":{stdName:"_strReplace",description:"Replace first occurrence"},"str.replace_all":{stdName:"_strReplaceAll",description:"Replace all occurrences"},"str.lower":{stdName:"_strLower",description:"Convert to lowercase"},"str.upper":{stdName:"_strUpper",description:"Convert to uppercase"},"str.split":{stdName:"_strSplit",description:"Split string"},"str.format":{stdName:"_strFormat",description:"Format string with placeholders"}},yn=`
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
`,bn={"syminfo.ticker":{stdName:"Std.ticker",description:'Symbol ticker (e.g., "AAPL")'},"syminfo.tickerid":{stdName:"Std.tickerid",description:'Full symbol ID (e.g., "NASDAQ:AAPL")'},"syminfo.prefix":{stdName:"Std.tickerid",description:'Exchange prefix (e.g., "NASDAQ")'},"syminfo.currency":{stdName:"Std.currencyCode",description:'Currency code (e.g., "USD")'},"syminfo.basecurrency":{stdName:"Std.currencyCode",description:"Base currency for forex pairs"},"syminfo.mintick":{stdName:"_mintick",description:"Minimum tick size"},"syminfo.pointvalue":{stdName:"_pointvalue",description:"Point value"},"syminfo.timezone":{stdName:"_timezone",description:"Symbol timezone"},"syminfo.type":{stdName:"_symboltype",description:"Symbol type (stock, forex, crypto, etc.)"}},_n=`
// Symbol info helpers
const _mintick = context.symbol.minmov / context.symbol.pricescale;
const _pointvalue = context.symbol.pointvalue || 1;
const _timezone = context.symbol.timezone || 'Etc/UTC';
const _symboltype = context.symbol.type || 'stock';
`,Nn={na:{stdName:"Std.na",description:"Check if value is NaN (returns 1 for true, 0 for false)"},nz:{stdName:"Std.nz",description:"Replace NaN with 0 or specified replacement value"},fixnan:{stdName:"Std.fixnan",description:"Replace NaN with last non-NaN value"}},vn={ge:{stdName:"Std.ge",description:"Greater than or equal (>=)"},le:{stdName:"Std.le",description:"Less than or equal (<=)"},gt:{stdName:"Std.gt",description:"Greater than (>)"},lt:{stdName:"Std.lt",description:"Less than (<)"},eq:{stdName:"Std.eq",description:"Equal (==)"},neq:{stdName:"Std.neq",description:"Not equal (!=)"},iff:{stdName:"Std.iff",description:"Ternary if-then-else: iff(condition, thenValue, elseValue)"}},xn={eps:{stdName:"Std.eps",description:"Machine epsilon (smallest difference)"},isZero:{stdName:"Std.isZero",description:"Check if value is zero or very close to zero"},toBool:{stdName:"Std.toBool",description:"Convert to boolean (0 = false, non-zero = true)"}},Sn={bool:{stdName:"Std.toBool",description:"Convert to boolean"},int:{stdName:"Math.floor",description:"Convert to integer (truncate)"},float:{stdName:"Number",description:"Convert to float"},"str.tostring":{stdName:"String",description:"Convert to string"}},wn={"runtime.error":{stdName:"Std.error",description:"Display runtime error"}},An={plot:{stdName:"Std.plot",description:"Plot series on chart"},plotshape:{stdName:"Std.plotshape",description:"Plot shape on chart"},plotchar:{stdName:"Std.plotchar",description:"Plot char on chart"},plotarrow:{stdName:"Std.plotarrow",description:"Plot arrow on chart"},bgcolor:{stdName:"Std.bgcolor",description:"Fill background color"},fill:{stdName:"Std.fill",description:"Fill area between plots"}},Zn=`${_n}
${pn}
${fn}
${yn}
${cn}`,En={...Nn,...vn,...xn,...Sn,...bn,...un,...dn,...gn,...ln,...hn,...mn,...wn,...An};var Nt=["left","top","right","bottom","border_color","border_width","border_style","extend","xloc","bgcolor","text","text_size","text_color","text_halign","text_valign","text_wrap","force_overlay","text_font_family"],vt=["x1","y1","x2","y2","xloc","extend","color","style","width","force_overlay"],xt=["x","y","text","xloc","yloc","color","style","textcolor","size","textalign","tooltip","text_font_family","force_overlay","text_formatting"],St=["line1","line2","color"],wt=["position","columns","rows","bgcolor","frame_color","frame_width","border_color","border_width","force_overlay"],At=["table_id","column","row","text","width","height","text_color","text_halign","text_valign","text_size","bgcolor","tooltip","text_font_family","text_formatting"],kn={box:{name:"box",functions:{new:{canonicalArgs:Nt,handleFields:{left:"left",top:"top",right:"right",bottom:"bottom",border_color:"border_color",border_width:"border_width",border_style:"border_style",extend:"extend",xloc:"xloc",bgcolor:"bgcolor",text:"text",text_size:"text_size",text_color:"text_color",text_halign:"text_halign",text_valign:"text_valign",text_wrap:"text_wrap",force_overlay:"force_overlay",text_font_family:"text_font_family"},visualEventArgs:Nt},delete:{canonicalArgs:["id"]},set_left:{canonicalArgs:["id","left"]},set_right:{canonicalArgs:["id","right"]},set_top:{canonicalArgs:["id","top"]},set_bottom:{canonicalArgs:["id","bottom"]},set_extend:{canonicalArgs:["id","extend"]},set_bgcolor:{canonicalArgs:["id","color"]},set_border_color:{canonicalArgs:["id","color"]},set_border_width:{canonicalArgs:["id","width"]},set_text_color:{canonicalArgs:["id","color"]},get_left:{canonicalArgs:["id"]},get_right:{canonicalArgs:["id"]},get_top:{canonicalArgs:["id"]},get_bottom:{canonicalArgs:["id"]}},constants:[]},line:{name:"line",functions:{new:{canonicalArgs:vt,handleFields:{x1:"x1",y1:"y1",x2:"x2",y2:"y2",xloc:"xloc",extend:"extend",color:"color",style:"style",width:"width",force_overlay:"force_overlay"},visualEventArgs:vt},delete:{canonicalArgs:["id"]},set_x2:{canonicalArgs:["id","x2"]},set_xy1:{canonicalArgs:["id","x","y"]},set_xy2:{canonicalArgs:["id","x","y"]},set_color:{canonicalArgs:["id","color"]},get_x2:{canonicalArgs:["id"]},get_y1:{canonicalArgs:["id"]},get_y2:{canonicalArgs:["id"]}},constants:[{name:"style_solid",value:"solid"},{name:"style_dashed",value:"dashed"},{name:"style_dotted",value:"dotted"},{name:"style_arrow_left",value:"arrow_left"},{name:"style_arrow_right",value:"arrow_right"},{name:"style_arrow_both",value:"arrow_both"}]},label:{name:"label",functions:{new:{canonicalArgs:xt,handleFields:{x:"x",y:"y",text:"text",xloc:"xloc",yloc:"yloc",color:"color",style:"style",textcolor:"textcolor",size:"size",textalign:"textalign",tooltip:"tooltip",text_font_family:"text_font_family",force_overlay:"force_overlay",text_formatting:"text_formatting"},visualEventArgs:xt},delete:{canonicalArgs:["id"]},set_text:{canonicalArgs:["id","text"]},get_text:{canonicalArgs:["id"]},set_tooltip:{canonicalArgs:["id","tooltip"]},set_textcolor:{canonicalArgs:["id","color"]},set_style:{canonicalArgs:["id","style"]},set_xy:{canonicalArgs:["id","x","y"]},set_x:{canonicalArgs:["id","x"]},set_y:{canonicalArgs:["id","y"]},get_y:{canonicalArgs:["id"]}},constants:[{name:"style_none",value:"none"},{name:"style_xcross",value:"xcross"},{name:"style_cross",value:"cross"},{name:"style_triangleup",value:"triangleup"},{name:"style_triangledown",value:"triangledown"},{name:"style_flag",value:"flag"},{name:"style_circle",value:"circle"},{name:"style_arrowup",value:"arrowup"},{name:"style_arrowdown",value:"arrowdown"},{name:"style_square",value:"square"},{name:"style_diamond",value:"diamond"},{name:"style_label_up",value:"label_up"},{name:"style_label_down",value:"label_down"},{name:"style_label_left",value:"label_left"},{name:"style_label_right",value:"label_right"},{name:"style_label_lower_left",value:"label_lower_left"},{name:"style_label_lower_right",value:"label_lower_right"},{name:"style_label_upper_left",value:"label_upper_left"},{name:"style_label_upper_right",value:"label_upper_right"},{name:"style_label_center",value:"label_center"}]},linefill:{name:"linefill",functions:{new:{canonicalArgs:St,handleFields:{line1:"line1",line2:"line2",color:"color"},visualEventArgs:St},delete:{canonicalArgs:["id"]},set_color:{canonicalArgs:["id","color"]},get_line1:{canonicalArgs:["id"]},get_line2:{canonicalArgs:["id"]}},constants:[]},table:{name:"table",functions:{new:{canonicalArgs:wt,handleFields:{position:"position",columns:"columns",rows:"rows",bgcolor:"bgcolor",frame_color:"frame_color",frame_width:"frame_width",border_color:"border_color",border_width:"border_width",force_overlay:"force_overlay"},visualEventArgs:wt},cell:{canonicalArgs:At,visualEventArgs:At},clear:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]},merge_cells:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]}},constants:[]}};function In(e){return kn[e]}function Cn(e,t){return In(e)?.functions[t]}var Et=new Map;function Mn(){let e=[Mt,It,Tt,En,Ct];for(let t of e)for(let[d,f]of Object.entries(t))Et.has(d)||Et.set(d,f)}Mn();var Tn={"box.new":{colors:["border_color","bgcolor"],linewidth:"border_width"},"label.new":{colors:["color","textcolor"]},"line.new":{colors:["color"],linewidth:"width"},"linefill.new":{colors:["color"]},"table.cell":{colors:["text_color","bgcolor"]}};function $n(){let e={};for(let[t,d]of Object.entries(Tn)){let[f,v]=t.split("."),y=f&&v?Cn(f,v)?.visualEventArgs:void 0;if(!y)continue;let N=d.colors.map(L=>y.indexOf(L)).filter(L=>L>=0),q=d.linewidth===void 0?null:y.indexOf(d.linewidth);e[t]={colorIndices:N,linewidthIndex:typeof q=="number"&&q>=0?q:null}}return e}var Rn=$n(),Jn=`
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

const __DRAWING_VISUAL_STYLE_SLOTS = ${JSON.stringify(Rn)};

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
`;var p=(function(e){return e.IDENTIFIER="IDENTIFIER",e.NUMBER="NUMBER",e.STRING="STRING",e.BOOLEAN="BOOLEAN",e.COLOR="COLOR",e.NA="NA",e.KEYWORD="KEYWORD",e.OPERATOR="OPERATOR",e.LPAREN="LPAREN",e.RPAREN="RPAREN",e.LBRACKET="LBRACKET",e.RBRACKET="RBRACKET",e.LBRACE="LBRACE",e.RBRACE="RBRACE",e.COMMA="COMMA",e.DOT="DOT",e.COLON="COLON",e.NEWLINE="NEWLINE",e.INDENT="INDENT",e.DEDENT="DEDENT",e.EOF="EOF",e})({}),Pn=new Set(["if","else","for","while","do","switch","var","varip","const","let","return","break","continue","export","import","type","method","in"]),$t=["==","!=",">=","<=","=>",":=","+=","-=","*=","/=","%=","and","or","not","?",":","+","-","*","/","%",">","<","="],On=$t.filter(e=>!/[a-z]/.test(e)).sort((e,t)=>t.length-e.length),Ln=class{constructor(e){this.pos=0,this.line=1,this.column=1,this.indentStack=[0],this.tokens=[],this.bracketDepth=0,this.code=e.replace(/\r\n/g,`
`)}tokenize(){for(;this.pos<this.code.length;){let e=this.code[this.pos];if(e===`
`){this.handleNewline();continue}if(/\s/.test(e)){this.advance();continue}if(e==="/"){if(this.peek()==="/"&&!this.code.slice(this.pos).startsWith("//version")){this.skipLineComment();continue}if(this.peek()==="*"){this.skipBlockComment();continue}}if(/\d/.test(e)||e==="."&&/\d/.test(this.peek())){this.readNumber();continue}if(e==='"'||e==="'"){this.readString(e);continue}if(/[a-zA-Z_]/.test(e)){this.readIdentifier();continue}if(e==="#"&&/[0-9A-Fa-f]/.test(this.peek())){this.readColor();continue}if(!this.handlePunctuation(e)&&!this.handleOperator())throw new Error(`Unexpected character: '${e}' at ${this.line}:${this.column}`)}for(;this.indentStack.length>1;)this.indentStack.pop(),this.addToken(p.DEDENT,"",0);return this.addToken(p.EOF,"",0),this.tokens}advance(e=1){for(let t=0;t<e;t++)this.code[this.pos]===`
`?(this.line++,this.column=1):this.column++,this.pos++}peek(e=1){return this.code[this.pos+e]||""}addToken(e,t,d){this.tokens.push({type:e,value:t,line:this.line,column:this.column,start:this.pos,end:this.pos+d})}lastTokenIsContinuationCue(){if(this.tokens.length===0)return!1;let e=this.tokens[this.tokens.length-1];return e.type===p.COMMA||e.type===p.COLON?!0:!(e.type!==p.OPERATOR||e.value==="=>")}nextLineStartsWithContinuationCue(){let e=this.pos+1;for(;e<this.code.length&&(this.code[e]===" "||this.code[e]==="	");)e++;if(e>=this.code.length||this.code[e]===`
`||this.code[e]==="/"&&this.code[e+1]==="/")return!1;let t=this.code[e];if(t==="+"||t==="*"||t==="/"||t==="%")return!0;if(this.code.startsWith("and",e)){let d=this.code[e+3]||"";return!/[a-zA-Z0-9_]/.test(d)}if(this.code.startsWith("or",e)){let d=this.code[e+2]||"";return!/[a-zA-Z0-9_]/.test(d)}return!1}handleNewline(){if(this.bracketDepth>0||this.lastTokenIsContinuationCue()||this.nextLineStartsWithContinuationCue()){for(this.advance();this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)this.advance();return}this.addToken(p.NEWLINE,`
`,1),this.advance();let e=0;for(;this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)e+=this.code[this.pos]==="	"?4:1,this.advance();if(this.pos>=this.code.length||this.code[this.pos]===`
`||this.code[this.pos]==="/"&&this.peek()==="/")return;let t=this.indentStack[this.indentStack.length-1];if(e>t)this.indentStack.push(e),this.addToken(p.INDENT,"",0);else if(e<t){for(;this.indentStack.length>1&&e<this.indentStack[this.indentStack.length-1];)this.indentStack.pop(),this.addToken(p.DEDENT,"",0);if(e!==this.indentStack[this.indentStack.length-1])throw new Error(`Indentation error at ${this.line}:${this.column}. Expected ${this.indentStack[this.indentStack.length-1]}, got ${e}`)}}skipLineComment(){for(;this.pos<this.code.length&&this.code[this.pos]!==`
`;)this.pos++}skipBlockComment(){this.advance(),this.advance();let e=1;for(;this.pos<this.code.length&&e>0;)this.code[this.pos]==="/"&&this.peek()==="*"?(e++,this.advance(),this.advance()):this.code[this.pos]==="*"&&this.peek()==="/"?(e--,this.advance(),this.advance()):this.code[this.pos]===`
`?(this.line++,this.column=1,this.pos++):this.advance();if(e>0)throw new Error(`Unterminated block comment at ${this.line}:${this.column}`)}readNumber(){let e="",t=!1,d=this.pos;for(;this.pos<this.code.length&&(/\d/.test(this.code[this.pos])||this.code[this.pos]===".");){if(this.code[this.pos]==="."){if(t)break;t=!0}e+=this.code[this.pos],this.advance()}if(this.code[this.pos]==="e"||this.code[this.pos]==="E")for(e+=this.code[this.pos],this.advance(),(this.code[this.pos]==="+"||this.code[this.pos]==="-")&&(e+=this.code[this.pos],this.advance());this.pos<this.code.length&&/\d/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:p.NUMBER,value:e,line:this.line,column:this.column-e.length,start:d,end:this.pos})}readString(e){let t="",d=this.pos,f=this.line,v=this.column;for(this.advance();this.pos<this.code.length&&this.code[this.pos]!==e;){if(this.code[this.pos]===`
`)throw new Error(`Unterminated string literal at ${f}:${v}. String contains unescaped newline.`);if(this.code[this.pos]==="\\"){if(this.advance(),this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${f}:${v}. Unexpected end of input after escape character.`);let y=this.code[this.pos];switch(y){case"n":t+=`
`;break;case"t":t+="	";break;case"r":t+="\r";break;case"\\":t+="\\";break;case'"':t+='"';break;case"'":t+="'";break;case"0":t+="\0";break;case"b":t+="\b";break;case"f":t+="\f";break;case"v":t+="\v";break;case"u":if(this.pos+4<this.code.length){let N=this.code.slice(this.pos+1,this.pos+5);/^[0-9A-Fa-f]{4}$/.test(N)?(t+=String.fromCharCode(Number.parseInt(N,16)),this.advance(),this.advance(),this.advance(),this.advance()):t+="\\u"}else t+="\\u";break;case"x":if(this.pos+2<this.code.length){let N=this.code.slice(this.pos+1,this.pos+3);/^[0-9A-Fa-f]{2}$/.test(N)?(t+=String.fromCharCode(Number.parseInt(N,16)),this.advance(),this.advance()):t+="\\x"}else t+="\\x";break;default:t+=y}}else t+=this.code[this.pos];this.advance()}if(this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${f}:${v}. Missing closing quote.`);this.advance(),this.tokens.push({type:p.STRING,value:t,line:this.line,column:this.column-t.length-2,start:d,end:this.pos})}readIdentifier(){let e="",t=this.pos;for(;this.pos<this.code.length&&/[a-zA-Z0-9_]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();if(e==="true"||e==="false")this.tokens.push({type:p.BOOLEAN,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos});else if(e==="na"){let d=this.pos;for(;d<this.code.length&&(this.code[d]===" "||this.code[d]==="	");)d++;let f=this.code[d]==="(";this.tokens.push({type:f?p.IDENTIFIER:p.NA,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}else Pn.has(e)||$t.includes(e)?["and","or","not"].includes(e)?this.tokens.push({type:p.OPERATOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:p.KEYWORD,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:p.IDENTIFIER,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}readColor(){let e="#",t=this.pos;for(this.advance();this.pos<this.code.length&&/[0-9A-Fa-f]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:p.COLOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}handlePunctuation(e){if(e===":"&&this.peek()==="=")return!1;let t={"(":p.LPAREN,")":p.RPAREN,"[":p.LBRACKET,"]":p.RBRACKET,"{":p.LBRACE,"}":p.RBRACE,",":p.COMMA,":":p.COLON,".":p.DOT};return t[e]?(e==="("||e==="["||e==="{"?this.bracketDepth++:(e===")"||e==="]"||e==="}")&&this.bracketDepth>0&&this.bracketDepth--,this.addToken(t[e],e,1),this.advance(),!0):!1}handleOperator(){for(let e of On)if(this.code.slice(this.pos,this.pos+e.length)===e)return this.addToken(p.OPERATOR,e,e.length),this.advance(e.length),!0;return!1}},ft=class extends Error{constructor(e,t,d,f){super(`[line ${t}:${d}] Error at '${f}': ${e}`),this.name="ParseError",this.line=t,this.column=d,this.tokenValue=f}},Bn=1e5,kt=["int","float","bool","string","color","line","label","box","table","array","map","matrix"],Fn=class{constructor(e){if(this.current=0,this.errors=[],this.recursionDepth=0,e.length>1e5)throw new Error(`Input too large: ${e.length} tokens exceeds maximum of ${Bn}`);this.tokens=e}match(...e){for(let t of e)if(this.check(t))return this.advance(),!0;return!1}matchOperator(...e){return(this.check(p.OPERATOR)||this.check(p.KEYWORD))&&e.includes(this.peek().value)?(this.advance(),!0):!1}check(e){return this.isAtEnd()?!1:this.peek().type===e}advance(){return this.isAtEnd()||this.current++,this.previous()}isAtEnd(){return this.peek().type===p.EOF}peek(){return this.tokens[this.current]}peekNext(){return this.tokens[this.current+1]}previous(){return this.tokens[this.current-1]}consume(e,t){if(this.check(e))return this.advance();throw this.error(this.peek(),t)}error(e,t){return new ft(t,e.line,e.column,e.value)}synchronize(){for(this.advance();!this.isAtEnd();){if(this.previous().type===p.NEWLINE)return;switch(this.peek().type){case p.KEYWORD:case p.RBRACE:case p.RPAREN:case p.RBRACKET:return}this.advance()}}checkTypeAnnotation(){if(!this.check(p.IDENTIFIER))return!1;let e=this.peek().value;return kt.includes(e)}checkTypeAnnotationWithToken(e){return kt.includes(e.value)}withLocation(e,t,d){let f=d||this.previous();return{...e,start:t.start,end:f.end,loc:{start:{line:t.line,column:t.column},end:{line:f.line,column:f.column}}}}},Dn=class extends Fn{parseExpression(){if(this.recursionDepth++,this.recursionDepth>500)throw this.error(this.peek(),"Maximum recursion depth (500) exceeded. Expression is too deeply nested.");try{return this.parseTernary()}finally{this.recursionDepth--}}parseTernary(){let e=this.parseLogicalOr();if(this.check(p.OPERATOR)&&this.peek().value==="?"){this.advance();let t=this.parseExpression();if(!this.match(p.COLON))throw this.error(this.peek(),"Expected : in ternary.");return{type:"ConditionalExpression",test:e,consequent:t,alternate:this.parseExpression()}}return e}parseLogicalOr(){let e=this.parseLogicalAnd();for(;this.matchOperator("or");){let d=this.parseLogicalAnd();e={type:"BinaryExpression",operator:"or",left:e,right:d}}return e}parseLogicalAnd(){let e=this.parseEquality();for(;this.matchOperator("and");){let d=this.parseEquality();e={type:"BinaryExpression",operator:"and",left:e,right:d}}return e}parseEquality(){let e=this.parseComparison();for(;this.matchOperator("==","!=");){let t=this.previous().value,d=this.parseComparison();e={type:"BinaryExpression",operator:t,left:e,right:d}}return e}parseComparison(){let e=this.parseTerm();for(;this.matchOperator(">","<",">=","<=");){let t=this.previous().value,d=this.parseTerm();e={type:"BinaryExpression",operator:t,left:e,right:d}}return e}parseTerm(){let e=this.parseFactor();for(;this.matchOperator("+","-");){let t=this.previous().value,d=this.parseFactor();e={type:"BinaryExpression",operator:t,left:e,right:d}}return e}parseFactor(){let e=this.parseUnary();for(;this.matchOperator("*","/","%");){let t=this.previous().value,d=this.parseUnary();e={type:"BinaryExpression",operator:t,left:e,right:d}}return e}parseUnary(){return this.matchOperator("not","-","+")?{type:"UnaryExpression",operator:this.previous().value,argument:this.parseUnary(),prefix:!0}:this.parseCallOrMember()}parseCallOrMember(){let e=this.parsePrimary();for(;;)if(this.match(p.LPAREN))e=this.finishCall(e);else if(this.match(p.DOT)){let t=this.consumeIdentifierLike("Expected property name after .");e={type:"MemberExpression",object:e,property:{type:"Identifier",name:t.value},computed:!1}}else if(this.match(p.LBRACKET)){let t=this.parseExpression();this.consume(p.RBRACKET,"Expected ]"),e={type:"MemberExpression",object:e,property:t,computed:!0}}else if(this.isGenericCallStart()){this.advance();let t=[];do t.push(this.parseTypeAnnotation());while(this.match(p.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.");if(this.check(p.LPAREN))this.advance(),e=this.finishCall(e,t);else throw this.error(this.peek(),"Expected ( after generic arguments.")}else break;return e}finishCall(e,t){let d=[];if(!this.check(p.RPAREN))do if((this.check(p.IDENTIFIER)||this.check(p.KEYWORD))&&this.peekNext()?.value==="="){let f=this.consumeIdentifierLike("Expected argument name.").value;this.advance();let v=this.parseExpression();d.push({type:"AssignmentExpression",operator:"=",left:{type:"Identifier",name:f},right:v})}else d.push(this.parseExpression());while(this.match(p.COMMA));return this.consume(p.RPAREN,"Expected ) after arguments."),{type:"CallExpression",callee:e,arguments:d,typeArguments:t}}consumeIdentifierLike(e){if(this.check(p.IDENTIFIER)||this.check(p.KEYWORD))return this.advance();throw this.error(this.peek(),e)}isGenericCallStart(){if(!(this.check(p.OPERATOR)&&this.peek().value==="<"))return!1;let e=this.current,t=0;for(;e<this.tokens.length;){let d=this.tokens[e];if(d.type===p.OPERATOR&&d.value==="<"){t++,e++;continue}if(d.type===p.OPERATOR&&d.value===">"){if(t--,t===0)return this.tokens[e+1]?.type===p.LPAREN;if(t<0)return!1;e++;continue}if(t>0&&!(d.type===p.IDENTIFIER||d.type===p.KEYWORD||d.type===p.COMMA||d.type===p.LBRACKET||d.type===p.RBRACKET))return!1;e++}return!1}},Vn=class extends Dn{parse(){return this.parseWithErrors().program}parseWithErrors(){this.errors=[];let e=[],t=5;for(;!this.isAtEnd();)if(!this.match(p.NEWLINE))try{let d=this.parseStatement();d&&e.push(d)}catch(d){if(d instanceof ft)this.errors.push(d);else if(d instanceof Error){let f=this.peek();this.errors.push(new ft(d.message,f.line,f.column,f.value))}this.synchronize()}return{program:{type:"Program",body:e,version:t},errors:this.errors,hasErrors:this.errors.length>0}}getErrors(){return[...this.errors]}parseStatement(){if(this.match(p.KEYWORD)){let t=this.previous().value;switch(t){case"if":return this.parseIfStatement();case"for":return this.parseForStatement();case"while":return this.parseWhileStatement();case"return":return this.parseReturnStatement();case"break":return{type:"BreakStatement"};case"continue":return{type:"ContinueStatement"};case"var":case"varip":case"const":case"let":return this.parseQualifiedDeclarationList(t);case"switch":return this.parseSwitchStatement();case"type":return this.parseTypeDefinition();case"import":return this.parseImportStatement();case"export":return this.parseExportDeclaration();case"method":return this.parseMethodDeclaration()}this.current--}if(this.check(p.IDENTIFIER)&&this.peekNext()?.type===p.LPAREN&&this.isFunctionDeclaration())return this.parseFunctionDeclaration();if(this.check(p.IDENTIFIER)||this.check(p.LBRACKET)||this.checkTypeAnnotation()){let t=this.current;try{let d=this.parseVariableOrAssignment();if(!this.check(p.COMMA))return d;let f=[d];for(;this.match(p.COMMA);)f.push(this.parseVariableOrAssignment());return{type:"BlockStatement",body:f}}catch(d){if(!(d instanceof ft))throw d;this.current=t}}let e=this.parseExpression();if(this.check(p.COMMA)){let t=[{type:"ExpressionStatement",expression:e}];for(;this.match(p.COMMA);)t.push({type:"ExpressionStatement",expression:this.parseExpression()});if(this.match(p.NEWLINE)||this.check(p.DEDENT)||this.isAtEnd())return{type:"BlockStatement",body:t};throw this.error(this.peek(),"Expected newline after statement.")}if(this.match(p.NEWLINE)||this.check(p.DEDENT)||this.isAtEnd())return{type:"ExpressionStatement",expression:e};throw this.error(this.peek(),"Expected newline after statement.")}parseBlock(){for(;this.match(p.NEWLINE););this.consume(p.INDENT,"Expected indentation for block.");let e=[];for(;!this.check(p.DEDENT)&&!this.isAtEnd();){if(this.match(p.NEWLINE))continue;let t=this.parseStatement();t&&e.push(t)}return this.consume(p.DEDENT,"Expected end of block (dedent)."),{type:"BlockStatement",body:e}}parseIfStatement(){let e=this.parseExpression(),t;this.check(p.NEWLINE)?(this.advance(),t=this.parseBlock()):t=this.parseBlock();let d;return this.check(p.KEYWORD)&&this.peek().value==="else"&&(this.advance(),this.check(p.NEWLINE)?(this.advance(),d=this.parseBlock()):this.check(p.KEYWORD)&&this.peek().value==="if"?(this.advance(),d=this.parseIfStatement()):d=this.parseBlock()),{type:"IfStatement",test:e,consequent:t,alternate:d}}parseWhileStatement(){let e=this.parseExpression();return this.match(p.NEWLINE)?{type:"WhileStatement",test:e,body:this.parseBlock()}:{type:"WhileStatement",test:e,body:this.parseBlock()}}parseForStatement(){let e;if(this.match(p.LBRACKET)){let d=[];do{let y=this.consume(p.IDENTIFIER,"Expected identifier in tuple.").value;d.push({type:"Identifier",name:y})}while(this.match(p.COMMA));if(this.consume(p.RBRACKET,"Expected ]"),e=d,this.check(p.KEYWORD)&&this.peek().value==="in")this.advance();else throw this.error(this.peek(),'Expected "in" after tuple in for loop.');let f=this.parseExpression(),v;if(this.match(p.NEWLINE))v=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:e,right:f,body:v}}let t={type:"Identifier",name:this.consume(p.IDENTIFIER,"Expected variable name after for.").value};if(this.check(p.KEYWORD)&&this.peek().value==="in"){this.advance();let d=this.parseExpression(),f;if(this.match(p.NEWLINE))f=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:t,right:d,body:f}}if(this.check(p.OPERATOR)&&this.peek().value==="="){this.advance();let d=this.parseExpression(),f=this.consume(p.IDENTIFIER,'Expected "to" in for loop.');if(f.value!=="to")throw this.error(f,'Expected "to".');let v=this.parseExpression(),y;if(this.check(p.IDENTIFIER)&&this.peek().value==="by"&&(this.advance(),y=this.parseExpression()),this.match(p.NEWLINE)){let N=this.parseBlock();return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:t,right:d},test:{type:"BinaryExpression",operator:"<=",left:t,right:v},update:y,body:N}}throw this.error(this.peek(),"Expected newline before loop body.")}throw this.error(this.peek(),'Expected "=" or "in" in for loop.')}parseReturnStatement(){return this.check(p.NEWLINE)?{type:"ReturnStatement"}:{type:"ReturnStatement",argument:this.parseExpression()}}parseSwitchStatement(){let e;this.match(p.NEWLINE)||(e=this.parseExpression(),this.consume(p.NEWLINE,"Expected newline after switch discriminant.")),this.consume(p.INDENT,"Expected indentation for switch body.");let t=[];for(;!this.check(p.DEDENT)&&!this.isAtEnd();){if(this.match(p.NEWLINE))continue;let d=null;if(this.check(p.OPERATOR)&&this.peek().value==="=>")this.advance(),d=null;else{d=this.parseExpression();let v=this.consume(p.OPERATOR,"Expected => in switch case.");if(v.value!=="=>")throw this.error(v,"Expected =>")}let f;this.match(p.NEWLINE)?f=this.parseBlock():f=this.parseExpression(),t.push({type:"SwitchCase",test:d,consequent:f}),this.match(p.NEWLINE)}return this.consume(p.DEDENT,"Expected dedent after switch."),{type:"SwitchStatement",discriminant:e,cases:t}}parseTypeDefinition(){let e=this.consume(p.IDENTIFIER,"Expected type name.").value;this.consume(p.NEWLINE,"Expected newline after type name."),this.consume(p.INDENT,"Expected indentation for type fields.");let t=[];for(;!this.check(p.DEDENT)&&!this.isAtEnd();){if(this.match(p.NEWLINE))continue;let d;if(this.checkTypeAnnotation())d=this.parseTypeAnnotation();else if(this.isUserTypeFieldPrefix())for(this.advance();this.check(p.LBRACKET)&&this.peekNext()?.type===p.RBRACKET;)this.advance(),this.advance();let f=this.consume(p.IDENTIFIER,"Expected field name.").value,v=null;this.check(p.OPERATOR)&&this.peek().value==="="&&(this.advance(),v=this.parseExpression()),t.push({type:"VariableDeclaration",id:{type:"Identifier",name:f},init:v,kind:"let",typeAnnotation:d}),this.match(p.NEWLINE)}return this.consume(p.DEDENT,"Expected dedent after type definition."),{type:"TypeDefinition",name:e,fields:t}}parseFunctionDeclaration(){let e=this.consume(p.IDENTIFIER,"Expected function name.").value;this.consume(p.LPAREN,"Expected ( after function name.");let t=[];if(!this.check(p.RPAREN))do{let v;if(this.check(p.IDENTIFIER)){let N=this.peekNext();if((N?.type===p.IDENTIFIER||N?.value==="<"||this.checkTypeAnnotation())&&(this.checkTypeAnnotation()||N?.type===p.IDENTIFIER&&!["=",",",")"].includes(N.value)))try{let q=this.current;v=this.parseTypeAnnotation(),this.check(p.IDENTIFIER)||(this.current=q,v=void 0)}catch{v=void 0}}let y=this.consume(p.IDENTIFIER,"Expected parameter name.").value;t.push({type:"Identifier",name:y,typeAnnotation:v}),this.check(p.OPERATOR)&&this.peek().value==="="&&(this.advance(),this.parseExpression())}while(this.match(p.COMMA));this.consume(p.RPAREN,"Expected ) after parameters.");let d=this.consume(p.OPERATOR,"Expected =>");if(d.value!=="=>")throw this.error(d,"Expected => in function declaration.");let f;return this.match(p.NEWLINE)?f=this.parseBlock():f=this.parseExpression(),{type:"FunctionDeclaration",id:{type:"Identifier",name:e},params:t,body:f}}isUserTypeFieldPrefix(){if(!this.check(p.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===p.LBRACKET&&this.tokens[e+1]?.type===p.RBRACKET;)e+=2;return this.tokens[e]?.type===p.IDENTIFIER}isUserTypePrefix(){if(!this.check(p.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===p.LBRACKET&&this.tokens[e+1]?.type===p.RBRACKET;)e+=2;if(this.tokens[e]?.type!==p.IDENTIFIER)return!1;let t=this.tokens[e+1];return!t||t.type!==p.OPERATOR?!1:["=",":=","+=","-=","*=","/=","%="].includes(t.value)}parseVariableOrAssignment(){let e=this.tryParseLeadingTypeAnnotation(),t;if(this.match(p.LBRACKET)){let N=[];do{let q=this.consume(p.IDENTIFIER,"Expected identifier in tuple.").value;N.push({type:"Identifier",name:q})}while(this.match(p.COMMA));this.consume(p.RBRACKET,"Expected ]"),t=N}else{let N={type:"Identifier",name:this.consume(p.IDENTIFIER,"Expected identifier.").value};for(;this.match(p.DOT);){let q=this.consumeIdentifierLike("Expected property name after .").value;N={type:"MemberExpression",object:N,property:{type:"Identifier",name:q},computed:!1}}t=N}let d=this.consume(p.OPERATOR,"Expected = or :="),f=d.value,v=new Set(["+=","-=","*=","/=","%="]);if(f!=="="&&f!==":="&&!v.has(f))throw this.error(d,"Expected = or := in assignment.");let y=this.parseExpression();if(f===":="||v.has(f)||f==="="&&!Array.isArray(t)&&t.type==="MemberExpression")return{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:f===":="?":=":f==="="?"=":f,left:t,right:y}};if(!Array.isArray(t)&&t.type==="MemberExpression")throw this.error(this.peek(),"Invalid variable declaration with member expression.");return{type:"VariableDeclaration",id:t,init:y,kind:"let",typeAnnotation:e}}parseVariableDeclaration(e){let t=this.tryParseLeadingTypeAnnotation(),d=this.consume(p.IDENTIFIER,"Expected variable name.").value;this.consume(p.OPERATOR,"Expected =");let f=this.parseExpression();return{type:"VariableDeclaration",id:{type:"Identifier",name:d},init:f,kind:e,typeAnnotation:t}}parseQualifiedDeclarationList(e){let t=this.parseVariableDeclaration(e);if(!this.check(p.COMMA))return t;let d=[t];for(;this.match(p.COMMA);){let f=e;this.check(p.KEYWORD)&&["var","varip","const","let"].includes(this.peek().value)&&(f=this.advance().value),d.push(this.parseQualifiedListItem(f))}return{type:"BlockStatement",body:d}}parseQualifiedListItem(e){let t=this.tryParseLeadingTypeAnnotation(),d=this.consume(p.IDENTIFIER,"Expected variable name.").value,f=this.consume(p.OPERATOR,"Expected = or :="),v=f.value,y=new Set(["+=","-=","*=","/=","%="]);if(v!=="="&&v!==":="&&!y.has(v))throw this.error(f,"Expected = or := in assignment.");let N=this.parseExpression();return v===":="||y.has(v)?{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:v===":="?":=":v,left:{type:"Identifier",name:d},right:N}}:{type:"VariableDeclaration",id:{type:"Identifier",name:d},init:N,kind:e,typeAnnotation:t}}parseImportStatement(){let e=this.consume(p.STRING,"Expected library path string.").value,t;return(this.check(p.KEYWORD)||this.check(p.IDENTIFIER))&&this.peek().value==="as"&&(this.advance(),t=this.consume(p.IDENTIFIER,"Expected alias name.").value),{type:"ImportStatement",source:e,as:t}}parseExportDeclaration(){if(this.check(p.KEYWORD)){let e=this.peek().value;if(e==="type"){this.advance();let t=this.parseTypeDefinition();return t.export=!0,t}if(["var","varip","const","let"].includes(e)){this.advance();let t=this.parseVariableDeclaration(e);return t.export=!0,t}if(e==="method"){this.advance();let t=this.parseMethodDeclaration();return t.export=!0,t}}if(this.check(p.IDENTIFIER)&&this.peekNext()?.type===p.LPAREN&&this.isFunctionDeclaration()){let e=this.parseFunctionDeclaration();return e.export=!0,e}throw this.error(this.peek(),"Unexpected export target.")}parseMethodDeclaration(){let e=this.parseFunctionDeclaration();return e.isMethod=!0,e}parseTypeAnnotation(){let e=this.consume(p.IDENTIFIER,"Expected type name.").value,t;if(this.matchOperator("<")){t=[];do t.push(this.parseTypeAnnotation());while(this.match(p.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.")}for(;this.check(p.LBRACKET)&&this.peekNext()?.type===p.RBRACKET;)this.advance(),this.advance();return{type:"TypeAnnotation",name:e,arguments:t}}tryParseLeadingTypeAnnotation(){if(!this.checkTypeAnnotation()&&!this.isUserTypePrefix())return;let e=this.current;try{let t=this.parseTypeAnnotation();if(!this.check(p.IDENTIFIER)){this.current=e;return}return t}catch{this.current=e;return}}parsePrimary(){if(this.check(p.KEYWORD)&&this.peek().value==="if")return this.advance(),this.parseIfExpression();if(this.check(p.KEYWORD)&&this.peek().value==="switch"){this.advance();let e=this.parseSwitchStatement();return{type:"SwitchExpression",discriminant:e.discriminant,cases:e.cases}}if(this.match(p.NUMBER)){let e=this.previous();return this.withLocation({type:"Literal",value:Number(e.value),raw:e.value,kind:"number"},e)}if(this.match(p.STRING)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"string"},e)}if(this.match(p.BOOLEAN)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value==="true",raw:e.value,kind:"boolean"},e)}if(this.match(p.NA)){let e=this.previous();return this.withLocation({type:"Literal",value:null,raw:"na",kind:"na"},e)}if(this.match(p.COLOR)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"color"},e)}if(this.match(p.IDENTIFIER)){let e=this.previous();return this.withLocation({type:"Identifier",name:e.value},e)}if(this.match(p.LPAREN)){let e=this.parseExpression();return this.consume(p.RPAREN,"Expected ) after expression."),e}if(this.match(p.LBRACKET)){let e=this.previous(),t=[];if(!this.check(p.RBRACKET))do t.push(this.parseExpression());while(this.match(p.COMMA));return this.consume(p.RBRACKET,"Expected ] after array elements."),this.withLocation({type:"ArrayExpression",elements:t},e)}throw this.error(this.peek(),"Expect expression.")}parseIfExpression(){let e=[],t=this.parseExpression(),d=this.parseIfExpressionConsequent();for(e.push({type:"SwitchCase",test:t,consequent:d});this.check(p.KEYWORD)&&this.peek().value==="else";){if(this.advance(),this.check(p.KEYWORD)&&this.peek().value==="if"){this.advance();let v=this.parseExpression(),y=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:v,consequent:y});continue}let f=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:null,consequent:f});break}return{type:"SwitchExpression",discriminant:void 0,cases:e}}parseIfExpressionConsequent(){return this.match(p.NEWLINE)?this.parseBlock():this.parseExpression()}isFunctionDeclaration(){let e=this.current+1;if(this.tokens[e].type!==p.LPAREN)return!1;for(;e<this.tokens.length&&this.tokens[e].type!==p.RPAREN;)e++;return e>=this.tokens.length?!1:(e++,this.tokens[e]?.value==="=>")}};var Rt=1e6;function Pt(e){if(e.length>1e6)throw new Error(`Input too large: ${e.length} characters exceeds maximum of ${Rt}`)}function Ze(e){return Pt(e),new Vn(new Ln(e).tokenize()).parse()}var ue=()=>{throw Error("Unsupported or invalid Pine subset syntax")},zn=new Map([["or",1],["and",2],["==",3],["!=",3],[">",4],["<",4],[">=",4],["<=",4],["+",5],["-",5],["*",6],["/",6],["%",6]]),Se=e=>({type:"Identifier",name:e}),lt=(e,t)=>({type:"Literal",value:e,kind:t}),yt=/[ \t]+|\/\/[^\n]*|\n|[A-Za-z_][A-Za-z0-9_]*|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|"(?:[^"\\\n]|\\["\\])*"|'(?:[^'\\\n]|\\['\\])*'|#[0-9a-fA-F]{8}(?![0-9a-fA-F])|#[0-9a-fA-F]{6}(?![0-9a-fA-F])|=>|:=|\+=|-=|\*=|\/=|%=|==|!=|>=|<=|[()+*/%.,?=:<>\[\]-]/gy;function Un(e){let t=0,d=!0,f=0,v=[];for(;t<e.length;){yt.lastIndex=t;let y=yt.exec(e);y||ue();let N=y[0];if(t=yt.lastIndex,/^[ \t]/.test(N)){d&&(f+=N.replace(/\t/g,"    ").length);continue}if(!N.startsWith("//")){if(N===`
`){v.push(N),d=!0,f=0;continue}d&&(f&&v.push("INDENT:"+f),d=!1),v.push(N),v.length>4096&&ue()}}return v}function Wn(e){let t=Un(e),d=[],f=0,v=0,y=()=>t[f],N=()=>t[f++],q=g=>y()===g&&(++f,!0),L=g=>{q(g)||ue()},be=[":=","+=","-=","*=","/=","%="],Q=g=>typeof g=="string"&&/^[A-Za-z_][A-Za-z0-9_]*$/.test(g)&&!["if","for","while","switch","var","varip","let","const","import","export","type","method","return","and","or","not","true","false","na"].includes(g);function le(){let g=N();if(g==="("){let w=W();return L(")"),w}if(g==="["){let w=[];do w.push(W()),w.length>8&&ue();while(q(","));return L("]"),{type:"ArrayExpression",elements:w}}if(g==="switch"){let w=y()===`
`?null:W(),U=[];for(;y()===`
`&&t[f+1]==="INDENT:4";){N(),N();let k=y()==="=>"?null:W();L("=>"),U.push({type:"SwitchCase",test:k,consequent:W()}),U.length>16&&ue()}return U.length||ue(),{type:"SwitchExpression",...w?{discriminant:w}:{},cases:U}}if(["not","+","-"].includes(g))return{type:"UnaryExpression",operator:g,argument:W(7),prefix:!0};if(typeof g=="string"&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(g))return lt(g,"color");if(g==="true"||g==="false")return lt(g==="true","boolean");if(g==="na"&&y()!=="(")return lt(null,"na");if(g==="na"&&y()==="(")return Se(g);if(typeof g=="string"&&/^(?:\d|\.\d)/.test(g)){let w=Number(g);return Number.isFinite(w)||ue(),lt(w,"number")}if(typeof g=="string"&&/^["']/.test(g))return lt(g.slice(1,-1).replace(/\\(["'\\])/g,"$1"),"string");if(Q(g))return Se(g);ue()}function W(g=0){++v>40&&ue();let w=le();for(;;){if(q(".")){let V=N();Q(V)||ue(),w={type:"MemberExpression",object:w,property:Se(V),computed:!1};continue}if(q("[")){let V=W();L("]"),w={type:"MemberExpression",object:w,property:V,computed:!0};continue}let U;if(w.type==="MemberExpression"&&!w.computed&&["array","matrix","map"].includes(w.object.name)&&w.property.name==="new"&&y()==="<"){N();let V=[],de=w.object.name==="map"?2:1;for(let _e=0;_e<de;_e++){_e&&L(",");let H=N();["float","int","bool","string"].includes(H)||ue(),V.push(H)}L(">"),y()!=="("&&ue(),U=V.map(_e=>({type:"TypeAnnotation",name:_e}))}if(q("(")){let V=[];if(!q(")"))for(;;){if(Q(y())&&t[f+1]==="="){let de=Se(N());L("="),V.push({type:"AssignmentExpression",operator:"=",left:de,right:W()})}else V.push(W());if(q(")"))break;L(",")}w={type:"CallExpression",callee:w,arguments:V,...U?{typeArguments:U}:{}};continue}let k=y(),A=zn.get(k);if(A===void 0||A<g)break;N(),w={type:"BinaryExpression",operator:k,left:w,right:W(A+1)}}if(g===0&&q("?")){let U=W();L(":"),w={type:"ConditionalExpression",test:w,consequent:U,alternate:W()}}return v--,w}function me(g){if(g>16&&ue(),q("if")){let w=W(),U=pe(g+4),k=null,A=f;return q(`
`)&&(g===0||q("INDENT:"+g))&&q("else")?k=pe(g+4):f=A,{type:"IfStatement",test:w,consequent:U,...k?{alternate:k}:{}}}if(q("for")){let w=N();Q(w)||ue(),L("=");let U=W();L("to");let k=W(),A=q("by")?W():null;return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:Se(w),right:U},test:{type:"BinaryExpression",operator:"<=",left:Se(w),right:k},...A?{update:A}:{},body:pe(g+4)}}if(q("while"))return{type:"WhileStatement",test:W(),body:pe(g+4)};ue()}function pe(g,w=!1){g>16&&ue();let U=[];for(;y()===`
`&&t[f+1]==="INDENT:"+g;){N(),N();let k;if(["if","for","while"].includes(y())&&!w)k=me(g);else if(Q(y())&&be.includes(t[f+1])){let A=N();k={type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:N(),left:Se(A),right:W()}}}else if(Q(y())&&t[f+1]==="="){let A=N();L("="),k={type:"VariableDeclaration",id:Se(A),init:W(),kind:"let"}}else{let A=W();!w&&(A.type!=="CallExpression"||!["array","table","line","box","label","strategy","runtime"].includes(A.callee?.object?.name))&&ue(),k={type:"ExpressionStatement",expression:A}}U.push(k),U.length>16&&ue()}return U.length||ue(),{type:"BlockStatement",body:U}}for(;f<t.length;)if(!q(`
`)){if(q("type")){let g=N();Q(g)||ue();let w=[];for(;y()===`
`&&t[f+1]==="INDENT:4";){N(),N();let U=N();["float","int","bool","string"].includes(U)||ue();let k=N();Q(k)||ue();let A=q("=")?W():null;w.push({type:"VariableDeclaration",id:Se(k),init:A,kind:"let",typeAnnotation:{type:"TypeAnnotation",name:U}}),w.length>8&&ue()}w.length||ue(),d.push({type:"TypeDefinition",name:g,fields:w})}else if(q("method")){let g=N();Q(g)||ue(),L("(");let w=N(),U=N();(!Q(w)||!Q(U))&&ue(),L(")"),L("=>"),L(`
`),L("INDENT:4");let k=W();d.push({type:"FunctionDeclaration",id:Se(g),params:[{...Se(U),typeAnnotation:{type:"TypeAnnotation",name:w}}],body:{type:"BlockStatement",body:[{type:"ExpressionStatement",expression:k}]},isMethod:!0})}else if(["if","for","while"].includes(y()))d.push(me(0));else if(q("[")){let g=[];do{let w=N();Q(w)||ue(),g.push(Se(w)),g.length>8&&ue()}while(q(","));L("]"),L("="),d.push({type:"VariableDeclaration",id:g,init:W(),kind:"let"})}else if(Q(y())&&Q(t[f+1])&&t[f+2]==="="){let g=N(),w=N();L("="),d.push({type:"VariableDeclaration",id:Se(w),init:W(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:g}})}else if(y()==="array"&&t[f+1]==="<"){N(),L("<");let g=N();["float","int","bool","string"].includes(g)||ue(),L(">");let w=N();Q(w)||ue(),L("="),d.push({type:"VariableDeclaration",id:Se(w),init:W(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:g}]}})}else if(["var","varip"].includes(y())){let g=N(),w;if(q("array")){L("<");let k=N();["float","int","bool","string"].includes(k)||ue(),L(">"),w={type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:k}]}}else Q(y())&&Q(t[f+1])&&(w={type:"TypeAnnotation",name:N()});let U=N();Q(U)||ue(),L("="),d.push({type:"VariableDeclaration",id:Se(U),init:W(),kind:g,...w?{typeAnnotation:w}:{}})}else if(Q(y())&&be.includes(t[f+1])){let g=N(),w=N();d.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:w,left:Se(g),right:W()}})}else if(Q(y())&&t[f+1]==="="){let g=N();L("="),d.push({type:"VariableDeclaration",id:Se(g),init:W(),kind:"let"})}else{let g=f,w=[],U=null;if(Q(y())&&t[f+1]==="("){let k=N();N();let A=!0;if(!q(")"))for(;;){if(!Q(y())){A=!1;break}let V=N();if(Q(y())){if(!["float","int","bool","string"].includes(V)){A=!1;break}w.push({...Se(N()),typeAnnotation:{type:"TypeAnnotation",name:V}})}else w.push(Se(V));if(w.length>8){A=!1;break}if(q(")"))break;if(!q(",")){A=!1;break}}A&&q("=>")&&(U={type:"FunctionDeclaration",id:Se(k),params:w,body:y()===`
`?pe(4,!0):W()})}if(U)d.push(U);else{f=g;let k=W();q(":=")?((k.type!=="MemberExpression"||k.computed)&&ue(),d.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:":=",left:k,right:W()}})):q("=>")?((k.type!=="CallExpression"||k.callee.type!=="Identifier"||k.arguments.some(A=>A.type!=="Identifier")||k.arguments.length>8)&&ue(),d.push({type:"FunctionDeclaration",id:k.callee,params:k.arguments,body:y()===`
`?pe(4,!0):W()})):d.push({type:"ExpressionStatement",expression:k})}}f<t.length&&L(`
`),d.length>128&&ue()}return d}function rt(e,t){let d=v=>JSON.stringify(v,(y,N)=>["loc","start","end","raw"].includes(y)?void 0:N),f=v=>Array.isArray(v)?v.map(f):v&&typeof v=="object"?Object.fromEntries(Object.keys(v).filter(y=>!["loc","start","end","raw"].includes(y)).sort().map(y=>[y,f(v[y])])):v;d(f(Wn(e)))!==d(f(t.body))&&ue()}var Ot=/^[A-Za-z_][A-Za-z0-9_]{0,63}\/[A-Za-z_][A-Za-z0-9_]{0,63}\/[1-9][0-9]{0,8}$/;function ht(e){return Array.isArray(e)&&e.length<=8&&new Set(e.map(t=>t?.id)).size===e.length&&e.every(t=>t&&typeof t=="object"&&Object.keys(t).length===2&&typeof t.id=="string"&&Ot.test(t.id)&&typeof t.source=="string"&&t.source.length>0&&t.source.length<=16384)&&e.reduce((t,d)=>t+d.source.length,0)<=32768}function ct(e){if(typeof e!="string"||e.length>16384)throw Error("Invalid Pine source size");let t=e.replace(/\r\n?/g,`
`).split(`
`),d=[],f=new Set;return{code:t.map(y=>{if(!/^\s*import\b/.test(y))return y;let N=/^import\s+([A-Za-z_][A-Za-z0-9_]*\/[A-Za-z_][A-Za-z0-9_]*\/[1-9][0-9]*)(?:\s+as\s+([A-Za-z_][A-Za-z0-9_]*))?\s*(?:\/\/.*)?$/.exec(y);if(!N||!Ot.test(N[1])||d.length>=8)throw Error("Invalid Pine import");let q=N[2]??N[1].split("/")[1];if(f.has(q))throw Error("Duplicate Pine library alias");return f.add(q),d.push({id:N[1],alias:q}),""}).join(`
`),imports:d}}function Lt(e){let{code:t,imports:d}=ct(e.source.trimStart()),f=t.split(`
`);if(!/^\/\/@version=[56]\s*$/.test(f[0]))throw Error("Pine library version required");let v=f.findIndex((N,q)=>q>0&&!/^\s*(?:\/\/.*)?$/.test(N));if(v<0||!/^library\(\s*"[^"\\\n]{1,120}"\s*(?:,\s*overlay\s*=\s*(?:true|false)\s*)?\)\s*$/.test(f[v]))throw Error("Invalid Pine library declaration");f[v]='indicator("Library")';let y=new Set;for(let N=v+1;N<f.length;N++){if(!/^export\b/.test(f[N]))continue;let q=/^export\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(f[N]);if(!q||y.has(q[1]))throw Error("Invalid library export");y.add(q[1]),f[N]=f[N].replace(/^export\s+/,"")}if(!y.size)throw Error("Library has no supported exports");return{code:f.join(`
`),imports:d,exports:y}}var ie=Number.isFinite,mt=["open","high","low","close","volume"],l=e=>{throw Error(e)},D=e=>e?.type==="Identifier"?e.name:null,Pe=e=>e?.type==="MemberExpression"&&!e.computed?D(e.object)+"."+D(e.property):null,we=e=>D(e)||Pe(e),he=e=>e?.type==="Literal"?e.value:l("Literal argument required"),Te=e=>ie(e)?e:NaN,ut=["float","int","bool","string"],Ve=(e,t)=>e==="float"?typeof t=="number":e==="int"?typeof t=="number"&&(Number.isNaN(t)||Number.isSafeInteger(t)):e==="bool"?typeof t=="boolean":e==="string"?typeof t=="string"&&t.length<=120:!1,Ae=(e,t)=>ie(e)&&ie(t),He={"+":(e,t)=>Ae(e,t)||typeof e=="string"&&typeof t=="string"&&(e+t).length<=120?e+t:NaN,"-":(e,t)=>Ae(e,t)?e-t:NaN,"*":(e,t)=>Ae(e,t)?e*t:NaN,"/":(e,t)=>Ae(e,t)&&t!==0?e/t:NaN,"%":(e,t)=>Ae(e,t)&&t!==0?e%t:NaN,">":(e,t)=>Ae(e,t)&&e>t,"<":(e,t)=>Ae(e,t)&&e<t,">=":(e,t)=>Ae(e,t)&&e>=t,"<=":(e,t)=>Ae(e,t)&&e<=t,"==":(e,t)=>(Ae(e,t)||typeof e=="boolean"&&typeof t=="boolean"||typeof e=="string"&&typeof t=="string")&&e===t,"!=":(e,t)=>(Ae(e,t)||typeof e=="boolean"&&typeof t=="boolean"||typeof e=="string"&&typeof t=="string")&&e!==t,and:(e,t)=>xe(e)&&xe(t),or:(e,t)=>xe(e)||xe(t)};function xe(e){return typeof e!="boolean"&&l("Boolean condition required"),e}function Bt(e){return(!Number.isInteger(e)||e<1||e>500)&&l("Length must be an integer between 1 and 500"),e}function Ke(e,t,d){let f=[],v=[],y=NaN;for(let N of e){if(ie(N)){if(v.push(N),v.length>t&&v.shift(),d==="ema"&&ie(y))y+=2/(t+1)*(N-y);else if(d==="rma"&&ie(y))y+=(N-y)/t;else if(v.length===t){let q=v.reduce((L,be)=>L+be,0)/t;["sma","rma","ema"].includes(d)&&(y=q),d==="wma"&&(y=v.reduce((L,be,Q)=>L+be*(Q+1),0)/(t*(t+1)/2)),d==="stdev"&&(y=Math.sqrt(v.reduce((L,be)=>L+(be-q)**2,0)/t))}}f.push(y)}return f}var qn=/^\/\/@version=(5|6)[ \t]*\n/;function st(e,t,{interval:d,now:f=Date.now(),alertReplay:v=!1,contexts:y=[],symbol:N,libraries:q=[]}={}){(typeof e!="string"||e.length>16384||!Array.isArray(t)||t.length<1||t.length>2e3)&&l("Invalid input size"),ht(q)||l("Invalid Pine library source pack");let L=e.replace(/\r\n?/g,`
`).trimStart().replace(/^(?:(?:[ \t]*\/\/(?![ \t]*@version\b)[^\n]*|[ \t]*)\n)+/,""),{code:be,imports:Q}=ct(L),le=qn.exec(be);(!le||/^\s*\/\/\s*@version\b/m.test(be.slice(le[0].length)))&&l("Pine v5 or v6 required");let W=Ze(be);rt(be,W),(W?.type!=="Program"||!W.body?.length||W.body.length>128)&&l("Invalid program");let me=W.body[0]?.expression;(me?.type!=="CallExpression"||D(me.callee)!=="indicator"||typeof he(me.arguments[0])!="string")&&l("Only indicator declarations are supported");let pe=le[1]==="6",g=new Set,w={line:50,box:50,label:50};for(let[s,o]of me.arguments.slice(1).entries()){if(o.type==="Literal"&&s===0&&typeof o.value=="string"){g.add("shorttitle");continue}if(o.type==="Literal"&&s===1&&typeof o.value=="boolean"){g.add("overlay");continue}let M=D(o.left);(o.type!=="AssignmentExpression"||o.operator!=="="||g.has(M))&&l("Unsupported indicator option");let S=he(o.right),O=/^max_(lines|boxes|labels)_count$/.exec(M);O?((!Number.isSafeInteger(S)||S<1||S>500)&&l("Drawing count limit"),w[{lines:"line",boxes:"box",labels:"label"}[O[1]]]=S):(!["overlay","dynamic_requests"].includes(M)||typeof S!="boolean")&&l("Unsupported indicator option"),g.add(M),M==="dynamic_requests"&&(pe=S)}let U=t.length,k=s=>Array(U).fill(s),A=new Map;for(let s of mt)A.set(s,t.map(o=>Te(o[s])));A.set("hl2",t.map(s=>(s.high+s.low)/2)),A.set("hlc3",t.map(s=>(s.high+s.low+s.close)/3)),A.set("ohlc4",t.map(s=>(s.open+s.high+s.low+s.close)/4)),A.set("bar_index",t.map((s,o)=>o)),A.set("time",t.map(s=>s.openTime));let V=s=>t.map((o,M)=>M?Math.max(o.high-o.low,Math.abs(o.high-t[M-1].close),Math.abs(o.low-t[M-1].close)):s?o.high-o.low:NaN),de=new Map,_e=[],H=[],C=new Map,Y=new Map,ee=new Map,Z=new Map,K=new Map,ce=new Map,fe=new Map,Fe=0;function $e(s,o=0){(!s||o>24)&&l("Higher timeframe expression exceeds limit");let M=S=>$e(S,o+1);if(s.type==="Identifier"&&[...mt,"hl2","hlc3","ohlc4","bar_index"].includes(s.name))return s.name;if(s.type==="Literal"&&ie(s.value)&&typeof s.value=="number")return String(s.value);if(s.type==="UnaryExpression"&&["+","-"].includes(s.operator))return"("+s.operator+M(s.argument)+")";if(s.type==="BinaryExpression"&&["+","-","*","/","%"].includes(s.operator))return"("+M(s.left)+s.operator+M(s.right)+")";if(s.type==="MemberExpression"&&s.computed&&Number.isInteger(he(s.property))&&s.property.value>=0&&s.property.value<=2e3)return"("+M(s.object)+")["+s.property.value+"]";if(s.type==="CallExpression"&&["ta.sma","ta.ema","ta.rma","ta.wma","ta.stdev","ta.rsi","ta.change","ta.atr","ta.roc","ta.cci","ta.highest","ta.lowest","ta.stoch","ta.vwma","ta.variance","ta.dev","ta.linreg","ta.mom","ta.cum","math.sum","math.abs","math.sqrt","math.log","math.min","math.max","math.avg","math.pow","nz"].includes(we(s.callee)))return we(s.callee)+"("+s.arguments.map(M).join(",")+")";l("Unsupported higher timeframe expression; use numeric OHLCV and supported TA")}function We(s,o){(!Number.isSafeInteger(d)||d<=0||s<=d||s%d||t.some((_,T)=>_.openTime%d||T&&_.openTime!==t[T-1].openTime+d))&&l("Higher timeframe requires aligned continuous base bars and a larger divisible interval");let M=$e(o),S=s+":"+M;if(de.has(S))return de.get(S);let O=null,b=[],E=[];for(let _ of t){let T=_.openTime,P=Math.floor(T/s)*s;!O||O.openTime!==P?O={openTime:P,first:T,open:_.open,high:_.high,low:_.low,close:_.close,volume:_.volume}:(O.high=Math.max(O.high,_.high),O.low=Math.min(O.low,_.low),O.close=_.close,O.volume+=_.volume),O.first===P&&T+d===P+s&&T+d<=f&&b.push({...O}),E.push(b.length-1)}let h=b.length?st("//@version="+le[1]+`
indicator("Higher context")
plot(`+M+")",b,{interval:s,now:f}).plots[0].points.map(_=>_.value===null?NaN:_.value):[],te=E.map(_=>_<0?NaN:h[_]);return de.set(S,te),te}function pt(s,o,M){(!Number.isSafeInteger(d)||d<=0||o<d||o%d||t.some(P=>P.openTime%d))&&l("Unsupported external timeframe alignment");let S=y.filter(P=>P.symbol===s&&P.interval===o);S.length!==1&&l("External market context not supplied");let O=S[0].candles;(!Array.isArray(O)||!O.length||O.length>2e3||O.some((P,j)=>!Number.isSafeInteger(P.openTime)||P.openTime%o||j&&P.openTime!==O[j-1].openTime+o||mt.some(r=>!ie(P[r]))))&&l("Invalid external market context");let b=$e(M),E="external:"+JSON.stringify([s,o,b]);if(de.has(E))return de.get(E);let h=O.filter(P=>P.openTime+o<=f),te=h.length?st("//@version="+le[1]+`
indicator("External context")
plot(`+b+")",h,{interval:o,now:f}).plots[0].points.map(P=>P.value===null?NaN:P.value):[],_=-1,T=t.map(P=>{let j=Math.min(f,P.openTime+d);for(;_+1<h.length&&h[_+1].openTime+o<=j;)_++;return _<0||j>=h[_].openTime+2*o?NaN:te[_]});return de.set(E,T),T}function qe(s,o,M=0){if((M>12||!s)&&l("Context selector complexity exceeded"),o==="symbol"&&Pe(s)==="syminfo.tickerid")return k(null);if(s.type==="Literal"&&typeof s.value=="string"&&s.value.length<=120&&s.value)return k(s.value);if(s.type==="Identifier"&&fe.has(s.name)){let S=fe.get(s.name);return S.kind!==o&&l("Wrong context input type"),k(S.value)}if(s.type==="ConditionalExpression"&&pe){let S=ae(s.test,{stateful:!1}),O=qe(s.consequent,o,M+1),b=qe(s.alternate,o,M+1);return S.map((E,h)=>xe(E)?O[h]:b[h])}l("Unsupported context selector")}let at=0;function ae(s,{stateful:o=!0,depth:M=0,scope:S=A,funcs:O=C}={}){(!s||++at>512||M>32)&&l("Unsupported expression complexity");let b=(n,i=o)=>ae(n,{stateful:i,depth:M+1,scope:S,funcs:O});if(s.type==="Literal"){if(s.kind==="na")return k(NaN);if(typeof s.value=="number"&&ie(s.value)||typeof s.value=="boolean"||typeof s.value=="string"&&s.value.length<=120)return k(s.value);l("Unsupported literal")}if(s.type==="Identifier")return S.has(s.name)||l("Unknown identifier: "+s.name),S.get(s.name);if(s.type==="MemberExpression"&&!s.computed){let n=K.get(D(s.object));if(n&&S===A){let u=n.fields.get(D(s.property));return u||l("Unknown object field"),u}let i=S.get(D(s.object)+"."+D(s.property));if(i)return i}if(Pe(s)==="ta.tr")return o||l("Conditionally evaluated TA unsupported"),V(!1);if(s.type==="MemberExpression"&&s.computed){let n=he(s.property);(!Number.isInteger(n)||n<0||n>2e3)&&l("Only literal history offsets supported");let i=b(s.object);return i.map((u,a)=>a>=n?i[a-n]:NaN)}if(s.type==="UnaryExpression"){let n=b(s.argument);if(s.operator==="-")return n.map(i=>-Te(i));if(s.operator==="+")return n.map(Te);if(s.operator==="not")return n.map(i=>!xe(i));l("Unsupported unary operator")}if(s.type==="BinaryExpression"){Object.hasOwn(He,s.operator)||l("Unsupported operator");let n=b(s.left),i=b(s.right,!["and","or"].includes(s.operator)&&o);return n.map((u,a)=>He[s.operator](u,i[a]))}if(s.type==="SwitchExpression"){let n=s.discriminant?b(s.discriminant):null,i=s.cases;(!i.length||i.length>16||i.some((a,c)=>a.test===null&&c!==i.length-1))&&l("Invalid switch cases");let u=i.map(a=>({test:a.test?b(a.test,!1):null,value:b(a.consequent,!1)}));return Array.from({length:U},(a,c)=>{for(let m of u)if(!m.test||(n?He["=="](n[c],m.test[c]):xe(m.test[c])))return m.value[c];return NaN})}if(s.type==="ConditionalExpression"){let n=b(s.test),i=b(s.consequent,!1),u=b(s.alternate,!1);return n.map((a,c)=>xe(a)?i[c]:u[c])}s.type!=="CallExpression"&&l("Unsupported expression "+s.type);let E=we(s.callee),h=s.arguments;if(s.callee?.type==="MemberExpression"&&!s.callee.computed&&K.has(D(s.callee.object))){(S!==A||h.length)&&l("Unsupported object method arguments");let n=K.get(D(s.callee.object)),i=ce.get(n.type+"."+D(s.callee.property));i||l("Unknown numeric object method");let u=new Map(i.scope);for(let[a,c]of n.fields)u.set(i.receiver+"."+a,c);return ae(i.body,{stateful:o,depth:M+1,scope:u,funcs:i.funcs})}if(O.has(E))return Je(O.get(E),h,{stateful:o,depth:M,scope:S,funcs:O},!1);if(E==="request.security"){let n={1:6e4,5:3e5,15:9e5,30:18e5,60:36e5,240:144e5,D:864e5,"1D":864e5};(!o||S!==A||h.length!==3)&&l("Only explicit offline numeric contexts with default lookahead_off are supported");let i=qe(h[0],"symbol"),u=qe(h[1],"timeframe"),a=new Map;return i.map((c,m)=>{let $=u[m];Object.hasOwn(n,$)||l("Unsupported context timeframe");let F=JSON.stringify([c,$]);if(!a.has(F)){a.size>=4&&l("Context selector exceeds four contexts");let z=n[$];a.set(F,c===null||c===N?z===d?($e(h[2]),b(h[2])):We(z,h[2]):pt(c,z,h[2]))}return a.get(F)[m]})}if(E?.startsWith("map.")||E?.startsWith("matrix.")){o||l("Collection reads require unconditional evaluation");let n=ee.get(S===A?D(h[0]):S.get("@ref:"+D(h[0]))),[i,u]=E.split(".");if((!n||n.ns!==i)&&l("Unknown collection"),i==="map"){if(u==="size"&&h.length===1)return n.snapshots.map(c=>c.size);(!["get","contains"].includes(u)||h.length!==2)&&l("Unsupported map read");let a=b(h[1]);return a.some(c=>!Ve(n.keyType,c)||typeof c=="number"&&!ie(c))&&l("Invalid map key"),n.snapshots.map((c,m)=>{let $=a[m];if(u==="contains")return c.has($);if(c.has($))return c.get($);if(["float","int"].includes(n.valueType))return NaN;if(n.valueType==="bool"&&le[1]==="6")return!1;l("Missing nonnumeric map value")})}if(u==="rows"&&h.length===1)return k(n.rows);if(u==="columns"&&h.length===1)return k(n.cols);if(u==="get"&&h.length===3){let a=b(h[1]),c=b(h[2]);return n.snapshots.map((m,$)=>{let F=a[$],z=c[$];return(!Number.isSafeInteger(F)||!Number.isSafeInteger(z)||F<0||F>=n.rows||z<0||z>=n.cols)&&l("Matrix index out of bounds"),m[F*n.cols+z]})}if(["sum","avg","min","max"].includes(u)&&h.length===1&&["float","int"].includes(n.valueType))return n.snapshots.map(a=>{let c=a.filter(ie);if(!c.length)return NaN;if(u==="min"||u==="max")return Math[u](...c);let m=c.reduce(($,F)=>$+F,0);return u==="avg"?m/c.length:m});l("Unsupported matrix read")}if(E?.startsWith("array.")){o||l("Array reads require unconditional evaluation");let n=Y.get(S===A?D(h[0]):S.get("@ref:"+D(h[0]))),i=E.slice(6);n||l("Unknown array");let{snapshots:u,type:a}=n,c=i==="get"&&h.length===2?b(h[1]):null;return!c&&(h.length!==1||!["size","sum","avg","min","max","first","last"].includes(i))&&l("Unsupported numeric array read"),u.map((m,$)=>{if(i==="size")return m.length;if(i==="get"){let z=c[$];return(!Number.isSafeInteger(z)||z<0||z>=m.length)&&l("Array index out of bounds"),m[z]}if(i==="first"||i==="last")return m.length||l("Empty array access"),i==="first"?m[0]:m.at(-1);["int","float"].includes(a)||l("Numeric array operation requires numeric elements");let F=m.filter(ie);if(!F.length)return NaN;if(i==="sum"||i==="avg"){let z=F.reduce((ge,R)=>ge+R,0);return i==="sum"?z:z/F.length}return i==="min"?Math.min(...F):Math.max(...F)})}if(E==="str.tostring"&&h.length===1)return b(h[0]).map(n=>typeof n=="number"?ie(n)?String(n):"NaN":String(n));if(E==="str.length"&&h.length===1)return b(h[0]).map(n=>(typeof n!="string"&&l("String required"),n.length));if(["int","float"].includes(E)&&h.length===1)return b(h[0]).map(n=>(typeof n!="number"&&l("Numeric cast requires number"),E==="int"?Math.trunc(n):n));if(E==="input.source"){let n=D(h[0]);if((![...mt,"hl2","hlc3","ohlc4"].includes(n)||h.length>2)&&l("Input source requires a built-in OHLCV source"),h.length===2){let u=h[1];typeof he(u.type==="AssignmentExpression"&&u.operator==="="&&D(u.left)==="title"?u.right:u)!="string"&&l("Invalid input source title")}return A.get(n)}if(["input.int","input.float","input.bool"].includes(E)){let n=he(h[0]);(E==="input.bool"?typeof n!="boolean":!ie(n)||E==="input.int"&&!Number.isInteger(n))&&l("Invalid input default");let i=new Set;for(let u of h.slice(1)){if(u.type==="Literal"&&typeof u.value=="string"&&!i.has("title")){i.add("title");continue}(u.type!=="AssignmentExpression"||u.operator!=="=")&&l("Unsupported input option");let a=D(u.left),c=he(u.right);(i.has(a)||!["title","minval","maxval","step"].includes(a)||(a==="title"?typeof c!="string":!ie(c)))&&l("Unsupported input option"),i.add(a),(a==="minval"&&n<c||a==="maxval"&&n>c||a==="step"&&c<=0)&&l("Invalid input range")}return k(n)}if(E==="na"&&h.length===1)return b(h[0]).map(n=>typeof n=="number"&&!ie(n));if(E==="nz"&&(h.length===1||h.length===2)){let n=b(h[0]),i=h.length===2?b(h[1]):k(0);return n.map((u,a)=>ie(u)?u:Te(i[a]))}let te={abs:Math.abs,sqrt:Math.sqrt,log:Math.log,log10:Math.log10,exp:Math.exp,ceil:Math.ceil,floor:Math.floor,round:Math.round,sign:Math.sign,sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan};if(E?.startsWith("math.")&&Object.hasOwn(te,E.slice(5))&&h.length===1)return b(h[0]).map(n=>Te(te[E.slice(5)](Te(n))));if(["math.min","math.max","math.avg","math.pow"].includes(E)){(h.length<2||h.length>16||E==="math.pow"&&h.length!==2)&&l("Invalid math argument count");let n=h.map(i=>b(i));return Array.from({length:U},(i,u)=>{let a=n.map(c=>Te(c[u]));return a.every(ie)?Te(E==="math.avg"?a.reduce((c,m)=>c+m,0)/a.length:Math[E.slice(5)](...a)):NaN})}(!E?.startsWith("ta.")&&E!=="math.sum"||!o)&&l("Unsupported or conditionally evaluated call: "+E);let _=E.slice(E==="math.sum"?5:3);if(["cross","crossover","crossunder"].includes(_)&&h.length===2){let n=b(h[0]),i=b(h[1]);return n.map((u,a)=>a>0&&Ae(u,i[a])&&Ae(n[a-1],i[a-1])&&(_!=="crossunder"&&u>i[a]&&n[a-1]<=i[a-1]||_!=="crossover"&&u<i[a]&&n[a-1]>=i[a-1]))}if(_==="barssince"&&h.length===1){let n=NaN;return b(h[0]).map(i=>(n=xe(i)?0:n+1,n))}if(_==="valuewhen"&&h.length===3){let n=he(h[2]);(!Number.isSafeInteger(n)||n<0||n>499)&&l("Valuewhen requires bounded literal occurrence");let i=b(h[0]),u=b(h[1]),a=[];return i.map((c,m)=>(xe(c)&&(a.push(Te(u[m])),a.length>n+1&&a.shift()),a.length>n?a[a.length-1-n]:NaN))}function T(n){let i=b(n),u=Bt(i[0]);return i.every(a=>a===u)||l("Dynamic length unsupported"),u}if(_==="atr"&&h.length===1)return Ke(V(!0),T(h[0]),"rma");if(_==="tr"&&h.length===1){let n=he(h[0]);return typeof n!="boolean"&&l("True range requires literal boolean"),V(n)}if(_==="cum"&&h.length===1){let n=b(h[0]),i=0,u=n.findIndex(ie);return u>=0&&n.slice(u).some(a=>!ie(a))&&l("Cumulative source contains internal NA"),n.map(a=>ie(a)?i+=a:NaN)}function P(n,i,u){let a=n.findIndex(ie);return a>=0&&n.slice(a).some(c=>!ie(c))&&l("Window source contains internal NA"),n.map((c,m)=>{if(m+1<i)return NaN;let $=n.slice(m+1-i,m+1);return $.every(ie)?u($,m):NaN})}if(_==="stoch"&&h.length===4){let n=b(h[0]),i=b(h[1]),u=b(h[2]),a=T(h[3]),c=P(i,a,$=>Math.max(...$)),m=P(u,a,$=>Math.min(...$));return n.some($=>!ie($))&&l("Stochastic source contains NA"),n.map(($,F)=>Ae(c[F],m[F])&&c[F]!==m[F]?100*($-m[F])/(c[F]-m[F]):NaN)}if(_==="linreg"&&h.length===3){let n=b(h[0]),i=T(h[1]),u=he(h[2]);(i<2||!Number.isSafeInteger(u)||Math.abs(u)>500)&&l("Invalid linear regression length or offset");let a=(i-1)/2,c=i*(i*i-1)/12;return P(n,i,m=>{let $=m.reduce((z,ge)=>z+ge,0)/i,F=m.reduce((z,ge,R)=>z+(R-a)*(ge-$),0)/c;return $+F*(i-1-u-a)})}if(["highest","lowest"].includes(_)&&h.length===1)return P(A.get(_==="highest"?"high":"low"),T(h[0]),n=>_==="highest"?Math.max(...n):Math.min(...n));(!["sma","ema","rma","wma","stdev","rsi","change","roc","cci","highest","lowest","sum","variance","dev","vwma","mom"].includes(_)||h.length!==2||_==="sum"&&E!=="math.sum")&&l("Unsupported TA function: "+E);let j=b(h[0]),r=T(h[1]);if(_==="sum")return P(j,r,n=>n.reduce((i,u)=>i+u,0));if(_==="variance"||_==="dev")return P(j,r,n=>{let i=n.reduce((u,a)=>u+a,0)/r;return n.reduce((u,a)=>u+(_==="variance"?(a-i)**2:Math.abs(a-i)),0)/r});if(_==="vwma")return P(j,r,(n,i)=>{let u=t.slice(i+1-r,i+1).map(c=>c.volume),a=u.reduce((c,m)=>c+m,0);return a>0?n.reduce((c,m,$)=>c+m*u[$],0)/a:NaN});if(_==="mom")return j.map((n,i)=>i>=r&&Ae(n,j[i-r])?n-j[i-r]:NaN);if(_==="change")return j.map((n,i)=>i>=r&&Ae(n,j[i-r])?n-j[i-r]:NaN);if(_==="roc")return j.map((n,i)=>i>=r&&Ae(n,j[i-r])&&j[i-r]!==0?100*(n/j[i-r]-1):NaN);if(_==="highest"||_==="lowest")return P(j,r,n=>_==="highest"?Math.max(...n):Math.min(...n));if(_==="cci")return P(j,r,n=>{let i=n.reduce((a,c)=>a+c,0)/r,u=n.reduce((a,c)=>a+Math.abs(c-i),0)/r;return u?(n.at(-1)-i)/(.015*u):NaN});if(_==="rsi"){let n=j.findIndex(ie);n>=0&&j.slice(n).some(c=>!ie(c))&&l("RSI source contains internal NA");let i=j.map((c,m)=>m&&Ae(c,j[m-1])?c-j[m-1]:NaN),u=Ke(i.map(c=>Math.max(c,0)),r,"rma"),a=Ke(i.map(c=>Math.max(-c,0)),r,"rma");return u.map((c,m)=>Ae(c,a[m])?a[m]===0?c===0?NaN:100:100-100/(1+c/a[m]):NaN)}return Ke(j,r,_)}let Me=[];function Je(s,o,M,S){o.length!==s.params.length&&l("Function argument count mismatch");let O=new Map(s.scope);s.params.forEach((te,_)=>{let T=o[_],P=D(T),j=M.scope.get("@ref:"+P)??(M.scope===A&&(Y.has(P)||ee.has(P))?P:null);if(j)s.paramTypes?.[_]&&l("Scalar parameter cannot receive reference"),O.delete(te),O.set("@ref:"+te,j);else{let r=ae(T,{...M,depth:M.depth+1});s.paramTypes?.[_]&&r.some(n=>!Ve(s.paramTypes[_],n))&&l("Function argument type mismatch"),O.set(te,r)}});let b=new Set(s.params),E={stateful:M.stateful,depth:M.depth+1,scope:O,funcs:s.funcs},h=s.body;if(h.type==="BlockStatement"){let te=h.body;(!te.length||te.length>16)&&l("Function block limit");for(let _ of te.slice(0,-1)){let T=D(_.id);(_.type!=="VariableDeclaration"||_.kind!=="let"||_.typeAnnotation||!T||b.has(T)||Ne.has(T))&&l("Only immutable local function declarations supported"),O.set(T,ae(_.init,E)),b.add(T)}te.at(-1).type!=="ExpressionStatement"&&l("Function requires final expression"),h=te.at(-1).expression}return h.type==="ArrayExpression"?((!S||h.elements.length<2||h.elements.length>8)&&l("Function tuple must be destructured"),h.elements.map(te=>ae(te,E))):(S&&l("Function did not return a tuple"),ae(h,E))}let Ne=new Set(["indicator","strategy","plot","hline","color","line","box","label","table","fill","position","barstate","runtime","str","int","float","alertcondition","na","nz","ta","math","input","request","syminfo","barmerge","array","map","matrix"]);function Ie(s,o,M){let S=D(s.id),O=s.init.arguments,b=s.kind==="var",E=we(s.init.callee),h=E==="array.new"?s.init.typeArguments?.[0]?.name:E.slice(10);(!S||A.has(S)||C.has(S)||Y.has(S)||ee.has(S)||Z.has(S)||K.has(S)||fe.has(S)||X.has(S)||B.has(S)||Ne.has(S)||s.typeAnnotation&&(s.typeAnnotation.name!=="array"||s.typeAnnotation.arguments?.length!==1||s.typeAnnotation.arguments[0].name!==h)||Y.size>=4||O.length>2)&&l("Invalid numeric array declaration"),(!ut.includes(h)||E==="array.new"&&s.init.typeArguments?.length!==1)&&l("Unsupported array element type");let te=O.length?he(O[0]):0;(!Number.isSafeInteger(te)||te<0||te>512)&&l("Array initial size exceeds limit");let _=O.length===2?ae(O[1]):k(h==="bool"?!1:h==="string"?"":NaN);(_.some(i=>!Ve(h,i))||te&&O.length<2&&["bool","string"].includes(h))&&l("Array initial value requires explicit supported type");let T=[],P=new Set([S]),j=M;for(;j+1<o.length;){let i=o[j+1],u=i.type==="IfStatement";if(i.type==="VariableDeclaration"&&i.kind==="let"&&!i.typeAnnotation&&P.has(D(i.init))){let R=D(i.id);(!R||P.has(R)||A.has(R)||C.has(R)||Y.has(R)||ee.has(R)||Z.has(R)||K.has(R)||fe.has(R)||X.has(R)||B.has(R)||Ne.has(R)||P.size>=8)&&l("Invalid array alias"),P.add(R),j++;continue}let a=u?i.consequent?.body?.[0]?.expression:i.expression,c=we(a?.callee),m=a?.arguments??[];if(!c?.startsWith("array.")||!P.has(D(m[0])))break;let $=null;if(u){let R=i.test,I=R?.left;(i.alternate||i.consequent.body.length!==1||R?.type!=="BinaryExpression"||![">",">=","<","<=","==","!="].includes(R.operator)||we(I?.callee)!=="array.size"||I.arguments.length!==1||!P.has(D(I.arguments[0])))&&l("Unsupported array mutation condition");let re=ae(R.right);re.some(oe=>!Number.isSafeInteger(oe)||oe<0||oe>512)&&l("Array condition bound"),$=(oe,ne)=>He[R.operator](oe.length,re[ne])}let F=c.slice(6),z={push:2,unshift:2,pop:1,shift:1,clear:1,set:3,remove:2,insert:3,reverse:1};(!Object.hasOwn(z,F)||m.length!==z[F]||T.length>=16)&&l("Unsupported array mutation");let ge=m.slice(1).map(R=>ae(R));ge.some((R,I)=>R.some(re=>!Ve(["set","remove","insert"].includes(F)&&I===0?"int":h,re)))&&l("Invalid array argument type"),T.push({kind:F,inputs:ge,condition:$}),j++}let r=[],n=[];for(let i=0;i<U;i++){(!b||i===0)&&(r=Array(te).fill(_[i]));for(let{kind:u,inputs:a,condition:c}of T){if(c&&!c(r,i))continue;let m=a[0]?.[i],$=a[1]?.[i];["set","remove","insert"].includes(u)&&(!Number.isSafeInteger(m)||m<0||m>r.length||u!=="insert"&&m===r.length)&&l("Array index out of bounds"),(u==="pop"||u==="shift")&&!r.length&&l("Empty array access"),u==="push"?r.push(m):u==="unshift"?r.unshift(m):u==="pop"?r.pop():u==="shift"?r.shift():u==="clear"?r.length=0:u==="set"?r[m]=$:u==="remove"?r.splice(m,1):u==="insert"?r.splice(m,0,$):u==="reverse"&&r.reverse(),r.length>512&&l("Array capacity exceeded")}Fe+=r.length,Fe>262144&&l("Array history budget exceeded"),n.push(r.slice())}for(let i of P)Y.set(i,{type:h,snapshots:n});return j}function Ce(s,o,M){let S=D(s.id),O=s.init,b=we(O.callee).split(".")[0],E=O.arguments,h=O.typeArguments?.map(a=>a.name)??[],te=b==="map"?h[0]:null,_=h.at(-1);(!S||A.has(S)||C.has(S)||Y.has(S)||ee.has(S)||Z.has(S)||K.has(S)||fe.has(S)||X.has(S)||B.has(S)||Ne.has(S)||s.typeAnnotation||ee.size>=4||h.length!==(b==="map"?2:1)||!ut.includes(_)||b==="map"&&!["int","string"].includes(te))&&l("Unsupported collection declaration");let T=0,P=0,j=null;b==="map"?E.length&&l("Map constructor takes no arguments"):((E.length<2||E.length>3)&&l("Matrix constructor requires dimensions"),T=he(E[0]),P=he(E[1]),(![T,P].every(a=>Number.isSafeInteger(a)&&a>=1&&a<=32)||T*P>512)&&l("Matrix shape exceeds limit"),j=E.length===3?ae(E[2]):k(NaN),j.some(a=>!Ve(_,a))&&l("Invalid matrix element type"));let r=M,n=[];for(;r+1<o.length;){let a=o[r+1].expression,c=we(a?.callee),m=a?.arguments??[];if(!c?.startsWith(b+".")||D(m[0])!==S)break;let $=c.slice(b.length+1),F=b==="map"?{put:3,remove:2,clear:1}:{set:4,fill:2};(!Object.hasOwn(F,$)||m.length!==F[$]||n.length>=16)&&l("Unsupported collection mutation");let z=null,ge;b==="map"&&$!=="clear"?(z=ae(m[1]),z.some(R=>!Ve(te,R)||typeof R=="number"&&!ie(R))&&l("Invalid map key"),ge=m.slice(2).map(R=>ae(R))):ge=m.slice(1).map(R=>ae(R)),ge.some((R,I)=>R.some(re=>!Ve(b==="matrix"&&$==="set"&&I<2?"int":_,re)))&&l("Invalid collection argument type"),n.push({kind:$,key:z,inputs:ge}),r++}let i,u=[];for(let a=0;a<U;a++){(s.kind!=="var"||a===0)&&(i=b==="map"?new Map:Array(T*P).fill(j[a]));for(let{kind:c,key:m,inputs:$}of n){let F=$[0]?.[a],z=$[1]?.[a],ge=$[2]?.[a];b==="map"?(c==="put"?i.set(m[a],F):c==="remove"?i.delete(m[a]):i.clear(),i.size>512&&l("Map capacity exceeded")):c==="fill"?i.fill(F):((!Number.isSafeInteger(F)||!Number.isSafeInteger(z)||F<0||F>=T||z<0||z>=P)&&l("Matrix index out of bounds"),i[F*P+z]=ge)}Fe+=b==="map"?i.size:i.length,Fe>262144&&l("Collection history budget exceeded"),u.push(b==="map"?new Map(i):i.slice())}return ee.set(S,{ns:b,rows:T,cols:P,snapshots:u,keyType:te,valueType:_}),r}function Oe(s){let o=s.id.map(D),M=s.init,S=we(M?.callee),O=M?.arguments??[];if((o.length<2||o.length>8||new Set(o.filter(T=>T!=="_")).size!==o.filter(T=>T!=="_").length||o.some(T=>!T||T!=="_"&&(A.has(T)||C.has(T)||Y.has(T)||ee.has(T)||Z.has(T)||K.has(T)||fe.has(T)||X.has(T)||B.has(T)||Ne.has(T))))&&l("Invalid tuple declaration"),M.type==="CallExpression"&&C.has(S)){let T=Je(C.get(S),O,{stateful:!0,depth:0,scope:A,funcs:C},!0);T.length!==o.length&&l("Tuple arity mismatch"),o.forEach((P,j)=>{P!=="_"&&A.set(P,T[j])});return}(o.length!==3||M.type!=="CallExpression"||!["ta.bb","ta.macd"].includes(S)||O.length!==(S==="ta.bb"?3:4))&&l("Unsupported tuple function");let b=ae(O[0]),E=T=>{let P=ae(T),j=Bt(P[0]);return P.some(r=>r!==j)&&l("Dynamic length unsupported"),j},h=E(O[1]),te=b.findIndex(ie);te>=0&&b.slice(te).some(T=>!ie(T))&&l("Tuple source contains internal NA");let _;if(S==="ta.bb"){let T=ae(O[2]),P=T[0];(!ie(P)||P<=0||P>100||T.some(n=>n!==P))&&l("Invalid Bollinger multiplier");let j=Ke(b,h,"sma"),r=Ke(b,h,"stdev");_=[j,j.map((n,i)=>n+P*r[i]),j.map((n,i)=>n-P*r[i])]}else{let T=E(O[2]),P=E(O[3]);T<=h&&l("MACD requires slow length above fast length");let j=Ke(b,h,"ema"),r=Ke(b,T,"ema"),n=j.map((u,a)=>u-r[a]),i=Ke(n,P,"ema");_=[n,i,n.map((u,a)=>u-i[a])]}o.forEach((T,P)=>{T!=="_"&&A.set(T,_[P])})}function ot(s,o){let M=new Map;for(let r of s){let n=D(r.id),i=["var","varip"].includes(r.kind),u=r.init?.kind==="na"&&i&&r.typeAnnotation?.name==="float",a=u?NaN:he(r.init);r.kind==="varip"&&(!Number.isSafeInteger(d)||t.some(c=>c.openTime+d>f))&&l("varip requires elapsed historical bars; intrabar state unavailable"),(!n||M.has(n)||A.has(n)||C.has(n)||Y.has(n)||ee.has(n)||Z.has(n)||K.has(n)||fe.has(n)||X.has(n)||B.has(n)||Ne.has(n)||!ie(a)&&!u||r.typeAnnotation&&!["float","int"].includes(r.typeAnnotation.name)||r.typeAnnotation?.name==="int"&&!Number.isSafeInteger(a))&&l("Invalid numeric accumulator"),M.set(n,{persistent:i,init:a,integer:r.typeAnnotation?.name==="int"})}let S=0,O=new Set,b=new Set;function E(r,n=0){if((!r||++S>128||n>24)&&l("Accumulator expression exceeds limit"),r.type==="Identifier"&&M.has(r.name))return(i,u)=>u.get(r.name);if(r.type==="Identifier"&&(O.has(r.name)||b.has(r.name)))return(i,u,a)=>a.get(r.name);if(r.type==="Identifier"&&A.has(r.name)){let i=A.get(r.name);return u=>i[u]}if(r.type==="Literal"&&(ie(r.value)||typeof r.value=="boolean"))return()=>r.value;if(r.type==="Literal"&&r.kind==="na")return()=>NaN;if(r.type==="MemberExpression"&&r.computed){let i=D(r.object),u=O.has(D(r.property)),a=u?null:he(r.property);if(!u&&(!Number.isInteger(a)||a<0||a>2e3)&&l("Invalid accumulator history"),M.has(i))return(!M.get(i).persistent||u||a<1)&&l("Only positive literal persistent-state history supported"),(m,$,F,z)=>m>=a?z.get(i)[m-a]:NaN;A.has(i)||l("Unknown history series");let c=A.get(i);return(m,$,F)=>{let z=u?F.get(D(r.property)):a;return(!Number.isSafeInteger(z)||z<0||z>2e3)&&l("Invalid history offset"),m>=z?c[m-z]:NaN}}if(r.type==="BinaryExpression"&&Object.hasOwn(He,r.operator)){let i=E(r.left,n+1),u=E(r.right,n+1);return(a,c,m,$)=>He[r.operator](i(a,c,m,$),u(a,c,m,$))}if(r.type==="ConditionalExpression"){let i=E(r.test,n+1),u=E(r.consequent,n+1),a=E(r.alternate,n+1);return(c,m,$,F)=>xe(i(c,m,$,F))?u(c,m,$,F):a(c,m,$,F)}if(r.type==="UnaryExpression"&&["-","+","not"].includes(r.operator)){let i=E(r.argument,n+1);return(u,a,c,m)=>{let $=i(u,a,c,m);return r.operator==="not"?!xe($):r.operator==="-"?-Te($):Te($)}}if(r.type==="CallExpression"&&D(r.callee)==="na"&&r.arguments.length===1){let i=E(r.arguments[0],n+1);return(u,a,c,m)=>{let $=i(u,a,c,m);return typeof $=="number"&&!ie($)}}if(r.type==="CallExpression"&&D(r.callee)==="nz"&&[1,2].includes(r.arguments.length)){let i=E(r.arguments[0],n+1),u=r.arguments.length===2?E(r.arguments[1],n+1):()=>0;return(a,c,m,$)=>{let F=i(a,c,m,$);return ie(F)?F:Te(u(a,c,m,$))}}l("Unsupported accumulator expression")}function h(r){let n=r?.expression,i=D(n?.left);(n?.type!=="AssignmentExpression"||![":=","+=","-=","*=","/=","%="].includes(n.operator)||!M.has(i))&&l("Accumulator assignment must target a declared state variable");let u=E(n.right);return(a,c,m,$)=>{let F=u(a,c,m,$),z=n.operator===":="?F:He[n.operator[0]](c.get(i),F);return(typeof z!="number"||M.get(i).integer&&!Number.isSafeInteger(z))&&l("Invalid accumulator value"),c.set(i,z),c}}function te(r,n){(r?.type!=="BlockStatement"||!r.body.length||r.body.length>16)&&l("Invalid accumulator block");let i=[],u=[];for(let a of r.body)if(a.type==="VariableDeclaration"){let c=D(a.id);(!c||M.has(c)||A.has(c)||O.has(c)||b.has(c)||Ne.has(c)||a.kind!=="let"||a.typeAnnotation)&&l("Unsupported local state binding");let m=E(a.init);b.add(c),i.push(c),u.push(($,F,z,ge)=>(z.set(c,m($,F,z,ge)),F))}else u.push(_(a,n+1));return i.forEach(a=>b.delete(a)),(a,c,m,$,F)=>{for(let z of u)c=z(a,c,m,$,F);return i.forEach(z=>m.delete(z)),c}}function _(r,n=0){if((!r||n>4||++S>128)&&l("Accumulator control complexity exceeded"),r.type==="ExpressionStatement")return h(r);if(r.type==="IfStatement"){let i=E(r.test),u=te(r.consequent,n),a=r.alternate?te(r.alternate,n):(c,m)=>m;return(c,m,$,F,z)=>xe(i(c,m,$,F))?u(c,m,$,F,z):a(c,m,$,F,z)}if(r.type==="ForStatement"){let i=D(r.init.left),u=he(r.init.right),a=he(r.test.right),c=r.update?he(r.update):1;(!i||M.has(i)||A.has(i)||C.has(i)||Ne.has(i)||O.has(i)||D(r.test.left)!==i||r.test.operator!=="<="||![u,a,c].every(Number.isSafeInteger)||u<0||a<0||Math.max(u,a)>499||c<1||c>500||Math.floor(Math.abs(a-u)/c)+1>128)&&l("Only bounded literal for loops supported"),O.add(i);let m=te(r.body,n);O.delete(i);let $=u<=a?1:-1;return(F,z,ge,R,I)=>{for(let re=u;$>0?re<=a:re>=a;re+=$*c)--I.left<0&&l("Loop iteration budget exceeded"),ge.set(i,re),z=m(F,z,ge,R,I);return ge.delete(i),z}}if(r.type==="WhileStatement"){let i=E(r.test),u=te(r.body,n);return(a,c,m,$,F)=>{for(;xe(i(a,c,m,$));)--F.left<0&&l("Loop iteration budget exceeded"),c=u(a,c,m,$,F);return c}}l("Unsupported accumulator statement")}(!o.length||o.length>16)&&l("Accumulator requires assignments");let T=o.map(r=>_(r)),P=new Map([...M.keys()].map(r=>[r,[]])),j=new Map;for(let r=0;r<U;r++){for(let[u,a]of M)(r===0||!a.persistent)&&j.set(u,a.init);let n=new Map,i={left:128};for(let u of T)u(r,j,n,P,i);for(let[u,a]of P)a.push(j.get(u))}for(let[r,n]of P)A.set(r,n)}let Xe={aqua:"#00BCD4",black:"#363A45",blue:"#2196F3",fuchsia:"#E040FB",gray:"#787B86",green:"#4CAF50",lime:"#00E676",maroon:"#880E4F",navy:"#311B92",olive:"#808000",orange:"#FF9800",purple:"#9C27B0",red:"#F23645",silver:"#B2B5BE",teal:"#089981",white:"#FFFFFF",yellow:"#FFEB3B"};function Ye(s){if(s?.kind==="color"&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(s.value))return s.value;let o=Pe(s)?.split(".");if(o?.[0]==="color"&&Object.hasOwn(Xe,o[1]))return Xe[o[1]];if(s.type==="CallExpression"&&we(s.callee)==="color.new"&&s.arguments.length===2){let M=Ye(s.arguments[0]),S=he(s.arguments[1]);return(M.length!==7||!ie(S)||S<0||S>100)&&l("Invalid plot transparency"),M+Math.round(255*(1-S/100)).toString(16).padStart(2,"0")}l("Unsupported static plot color")}function x(s){if(s.type==="ConditionalExpression"){let o=ae(s.test,{stateful:!1}),M=x(s.consequent),S=x(s.alternate);return o.map((O,b)=>xe(O)?M[b]:S[b])}return s.kind==="na"?k(null):k(Ye(s))}let G=[],se=[],B=new Map,X=new Set,Re=new Map(q.map(s=>[s.id,s])),ze=new Map,je=new Set;function dt(s){if(ze.has(s))return ze.get(s);(je.has(s)||je.size>=8)&&l("Cyclic Pine library dependency");let o=Re.get(s);o||l("Pine library source missing: "+s),je.add(s);let{code:M,imports:S,exports:O}=Lt(o),b=Ze(M);rt(M,b),(!b.body.length||b.body.length>17||b.body.slice(1).some(_=>_.type!=="FunctionDeclaration"||_.isMethod))&&l("Only pure function libraries supported");let E=new Map,h=new Set;for(let _ of S){(Ne.has(_.alias)||A.has(_.alias)||h.has(_.alias))&&l("Reserved Pine library alias"),h.add(_.alias);for(let[T,P]of dt(_.id))E.set(_.alias+"."+T,P)}for(let _ of b.body.slice(1)){let T=D(_.id),P=_.params.map(D),j=_.params.map(r=>r.typeAnnotation?.name??null);(!T||E.has(T)||h.has(T)||Ne.has(T)||A.has(T)||new Set(P).size!==P.length||P.some(r=>!r||Ne.has(r)||h.has(r))||j.some(r=>r!==null&&!ut.includes(r)))&&l("Invalid library function"),E.set(T,{params:P,paramTypes:j,body:_.body,scope:new Map,funcs:new Map(E)})}let te=new Map;for(let _ of O)E.has(_)||l("Missing library export"),te.set(_,E.get(_));return je.delete(s),ze.set(s,te),te}for(let s of Q){(Ne.has(s.alias)||A.has(s.alias))&&l("Reserved Pine library alias"),Ne.add(s.alias);for(let[o,M]of dt(s.id))C.set(s.alias+"."+o,M)}function Qe(s,o){let M=new Map;for(let S of s){let O=D(S.left);(S.type!=="AssignmentExpression"||S.operator!=="="||!o.includes(O)||M.has(O))&&l("Unsupported drawing option"),M.set(O,S.right)}return M}function tt(s,o,M,S,O=null){let b=we(s.callee).split(".")[0],E=s.arguments;if(o&&(X.has(o)||A.has(o)||C.has(o)||Y.has(o)||ee.has(o)||Z.has(o)||K.has(o)||fe.has(o)||B.has(o)||Ne.has(o))&&l("Duplicate drawing ID"),o&&X.add(o),b==="table"){O&&l("Conditional table constructor unsupported"),(!o||!M||E.length!==3)&&l("Table requires named persistent constructor");let R=Pe(E[0])?.split(".")[1],I=he(E[1]),re=he(E[2]);(Pe(E[0])?.split(".")[0]!=="position"||!["top_left","top_center","top_right","middle_left","middle_center","middle_right","bottom_left","bottom_center","bottom_right"].includes(R)||![I,re].every(ye=>Number.isSafeInteger(ye)&&ye>=1&&ye<=8))&&l("Unsupported table shape or position");let oe=W.body[S+1];(oe?.type!=="IfStatement"||Pe(oe.test)!=="barstate.islast"||oe.alternate)&&l("Table cells require final-bar block");let ne=[],ve=[];for(let ye of oe.consequent.body){let Ee=ye.expression,ke=Ee?.arguments??[],Ue=we(Ee?.callee);D(ke[0])!==o&&l("Unknown table handle");let nt=Le=>Le.map((De,Ge)=>{let Be=he(De);return(!Number.isSafeInteger(Be)||Be<0||Be>=(Ge%2===0?I:re))&&l("Table index out of bounds"),Be});if(Ue==="table.cell"&&ke.length>=4){let[Le,De]=nt(ke.slice(1,3)),Ge=ae(ke[3]).at(-1),Be=Qe(ke.slice(4),["text_color","bgcolor"]);(typeof Ge!="string"||Ge.length>120)&&l("Invalid table text");let et={col:Le,row:De,text:Ge,color:Be.has("text_color")?Ye(Be.get("text_color")):"#FFFFFF",background:Be.has("bgcolor")?Ye(Be.get("bgcolor")):"#363A45"},bt=ne.findIndex(_t=>_t.col===Le&&_t.row===De);bt>=0?ne[bt]=et:ne.push(et)}else if(Ue==="table.merge_cells"&&ke.length===5){let[Le,De,Ge,Be]=nt(ke.slice(1));(Ge<Le||Be<De||ve.some(et=>!(Ge<et.col||Le>et.endCol||Be<et.row||De>et.endRow)))&&l("Invalid table merge"),ve.push({col:Le,row:De,endCol:Ge,endRow:Be})}else l("Unsupported table operation")}return G.filter(ye=>ye.kind==="table").length>=4&&l("Table count limit"),G.push({kind:b,position:R,cols:I,rows:re,cells:ne,merges:ve}),S+1}let h=b==="label"?3:4;E.length<h&&l("Drawing requires explicit coordinates");let te=E.slice(0,b==="label"?2:4).map(R=>ae(R)),_=Qe(E.slice(h),b==="line"?["color","width","style","extend","xloc"]:b==="box"?["border_color","border_width","bgcolor","xloc"]:["color","textcolor","xloc"]),T=R=>{let I=_.has(R)?he(_.get(R)):1;return(!Number.isInteger(I)||I<1||I>4)&&l("Invalid drawing width"),I},P=(R,I)=>_.has(R)?x(_.get(R)):k(I),j=_.has("extend")?Pe(_.get("extend")):"extend.none",r=_.has("xloc")?Pe(_.get("xloc")):"xloc.bar_index";(!["extend.none","extend.left","extend.right","extend.both"].includes(j)||!["xloc.bar_index","xloc.bar_time"].includes(r))&&l("Unsupported drawing coordinates");let n=_.has("style")?Pe(_.get("style")):"line.style_solid";["line.style_solid","line.style_dashed","line.style_dotted"].includes(n)||l("Unsupported line style");let i=b==="label"?ae(E[2]):null;b==="label"&&i.some(R=>typeof R!="string"||R.length>120)&&l("Invalid label text");let u=[];for(;o&&S+1<W.body.length;){let R=W.body[S+1],I=R.type==="IfStatement",re=I?R.consequent?.body?.[0]?.expression:R.expression,oe=we(re?.callee),ne=re?.arguments??[],ve=oe?.startsWith(o+"."),ye=oe?.startsWith(b+".")&&D(ne[0])===o;if(!ve&&!ye)break;I&&(R.alternate||R.consequent.body.length!==1)&&l("Unsupported conditional drawing operation");let Ee=I?ae(R.test,{stateful:!1}).map(xe):null,ke=oe.split(".")[1],Ue=ve?ne:ne.slice(1),nt=b==="line"?{set_x1:[0],set_y1:[1],set_x2:[2],set_y2:[3],set_xy1:[0,1],set_xy2:[2,3]}:b==="box"?{set_left:[0],set_top:[1],set_right:[2],set_bottom:[3]}:{set_x:[0],set_y:[1],set_xy:[0,1]};if(Object.hasOwn(nt,ke)&&Ue.length===nt[ke].length)u.push({active:Ee,fields:nt[ke],series:Ue.map(Le=>ae(Le))});else if(ke==="set_color"&&b!=="box"&&Ue.length===1)u.push({active:Ee,color:x(Ue[0])});else if(ke==="set_text"&&b==="label"&&Ue.length===1){let Le=ae(Ue[0]);Le.some(De=>typeof De!="string"||De.length>120)&&l("Invalid label text"),u.push({active:Ee,text:Le})}else ke==="delete"&&!Ue.length?u.push({active:Ee,delete:!0}):l("Unsupported drawing operation");u.length>16&&l("Drawing operation limit"),S++}let a=w[b],c=[],m=P(b==="box"?"border_color":"color","#2196F3"),$=P("bgcolor","#2196F333"),F=P("textcolor","#FFFFFF"),z;for(let R=0;R<U;R++)if(!(O&&!O[R])){(!M||R===0)&&(z={kind:b,createdBar:R,anchor:t[0].openTime,coords:te.map(I=>I[R]),xloc:r.slice(5),color:m[R],width:T(b==="box"?"border_width":"width"),...b==="box"?{background:$[R]}:b==="label"?{text:i[R],textColor:F[R]}:{extend:j.slice(7),dash:n==="line.style_dotted"?[1,3]:n==="line.style_dashed"?[4,4]:[]}});for(let I of u)if(!(I.active&&!I.active[R])){if(I.delete){z.deleted=!0;continue}z.deleted&&l("Drawing update after deletion"),I.fields&&I.fields.forEach((re,oe)=>z.coords[re]=I.series[oe][R]),I.color&&(z.color=I.color[R]),I.text!==void 0&&(z.text=I.text[R])}(!M||R===U-1)&&!z.deleted&&z.coords.every(ie)&&(z.coords.some((I,re)=>re%2===0&&(!Number.isSafeInteger(I)||(r==="xloc.bar_time"?I<0||I>864e13:I<-1e4||I>R+500)))&&l("Drawing coordinate out of bounds"),c.push({...z,coords:z.coords.slice()}),c.length>a&&c.shift())}G.push(...c);let ge=G.filter(R=>R.kind===b).sort((R,I)=>R.createdBar-I.createdBar);for(let R of ge.slice(0,Math.max(0,ge.length-a)))G.splice(G.indexOf(R),1);return S}for(let s=1;s<W.body.length;s++){let o=W.body[s],M=o.type==="VariableDeclaration"?D(o.id):null,S=o.type==="VariableDeclaration"?o.init:o.expression,O=we(S?.callee);if(o.type==="IfStatement"&&!o.alternate&&o.consequent.body.length===1&&we(o.consequent.body[0].expression?.callee)==="runtime.error"){let r=o.consequent.body[0].expression.arguments;(r.length!==1||typeof he(r[0])!="string"||r[0].value.length>120)&&l("Unsupported runtime error"),ae(o.test,{stateful:!1}).some(xe)&&l(r[0].value);continue}if(o.type==="IfStatement"&&!o.alternate&&o.consequent.body.every(r=>["line.new","box.new","label.new"].includes(we(r.expression?.callee)))){v&&l("Drawing unavailable in alert replay");let r=ae(o.test,{stateful:!1}).map(xe);for(let n of o.consequent.body)tt(n.expression,null,!1,s,r);continue}if(["line.new","box.new","label.new","table.new"].includes(O)){(v||o.type==="VariableDeclaration"&&(!M||o.typeAnnotation||!["var","let"].includes(o.kind)))&&l("Unsupported drawing declaration"),s=tt(S,M,o.kind==="var",s);continue}if(O==="fill"&&o.type==="ExpressionStatement"){(v||S.arguments.length!==3||se.length>=12)&&l("Unsupported fill");let r=B.get(D(S.arguments[0])),n=B.get(D(S.arguments[1]));(r===void 0||n===void 0||r===n||Me[r].plotKind!==Me[n].plotKind)&&l("Fill requires matching plot handles"),se.push({a:r,b:n,color:Ye(S.arguments[2])});continue}let b=null;if(o.type==="VariableDeclaration"&&["plot","hline"].includes(O)&&((!M||o.kind!=="let"||o.typeAnnotation||A.has(M)||C.has(M)||Y.has(M)||ee.has(M)||Z.has(M)||K.has(M)||fe.has(M)||X.has(M)||B.has(M)||Ne.has(M))&&l("Invalid plot handle"),b=M,o={type:"ExpressionStatement",expression:S}),o.type==="VariableDeclaration"&&["input.symbol","input.timeframe"].includes(we(o.init?.callee))){let r=D(o.id),n=o.init.arguments,i=we(o.init.callee).slice(6);(o.kind!=="let"||o.typeAnnotation||!r||A.has(r)||C.has(r)||Y.has(r)||ee.has(r)||Z.has(r)||K.has(r)||fe.has(r)||X.has(r)||B.has(r)||Ne.has(r)||n.length<1||n.length>2)&&l("Unsupported context input declaration");let u=he(n[0]);if((typeof u!="string"||!u||u.length>120)&&l("Context input requires nonempty string default"),n.length===2){let a=n[1];typeof he(a.type==="AssignmentExpression"&&a.operator==="="&&D(a.left)==="title"?a.right:a)!="string"&&l("Invalid context input title")}fe.set(r,{kind:i,value:u});continue}if(o.type==="TypeDefinition"){let r=o.name;(!r||A.has(r)||C.has(r)||Y.has(r)||ee.has(r)||Z.has(r)||K.has(r)||fe.has(r)||X.has(r)||B.has(r)||Ne.has(r)||Z.size>=8)&&l("Invalid numeric object type");let n=new Map;for(let i of o.fields){let u=D(i.id),a=i.typeAnnotation?.name,c=i.init===null?["bool","string"].includes(a)?void 0:NaN:i.init.kind==="na"?NaN:he(i.init);(!u||n.has(u)||!ut.includes(a)||c!==void 0&&!Ve(a,c))&&l("Unsupported object field"),n.set(u,{kind:a,defaultValue:c})}Z.set(r,n);continue}if(o.type==="FunctionDeclaration"&&o.isMethod){let r=D(o.id),n=o.params[0],i=n?.typeAnnotation?.name,u=D(n),a=i+"."+r;(!r||!Z.has(i)||!u||o.params.length!==1||ce.has(a)||ce.size>=16||o.body?.body?.length!==1)&&l("Unsupported numeric object method"),ce.set(a,{receiver:u,body:o.body.body[0].expression,scope:new Map(A),funcs:new Map(C)});continue}if(o.type==="VariableDeclaration"&&o.init?.type==="CallExpression"&&o.init.callee?.type==="MemberExpression"&&Z.has(D(o.init.callee.object))){let ge=function(I,re=0){(!I||re>24||++z>128)&&l("Object mutation complexity");let oe=ne=>ge(ne,re+1);if(I.type==="MemberExpression"&&!I.computed&&$.has(D(I.object))&&i.has(D(I.property))){let ne=D(I.property);return(ve,ye)=>ye.get(ne)}if(I.type==="Identifier"&&A.has(I.name)){let ne=A.get(I.name);return ve=>ne[ve]}if(I.type==="Literal"){let ne=I.kind==="na"?NaN:I.value;return()=>ne}if(I.type==="BinaryExpression"&&Object.hasOwn(He,I.operator)){let ne=oe(I.left),ve=oe(I.right);return(ye,Ee)=>He[I.operator](ne(ye,Ee),ve(ye,Ee))}if(I.type==="ConditionalExpression"){let ne=oe(I.test),ve=oe(I.consequent),ye=oe(I.alternate);return(Ee,ke)=>xe(ne(Ee,ke))?ve(Ee,ke):ye(Ee,ke)}if(I.type==="UnaryExpression"&&["+","-","not"].includes(I.operator)){let ne=oe(I.argument);return(ve,ye)=>I.operator==="not"?!xe(ne(ve,ye)):I.operator==="-"?-Te(ne(ve,ye)):Te(ne(ve,ye))}if(I.type==="CallExpression"&&D(I.callee)==="na"&&I.arguments.length===1){let ne=oe(I.arguments[0]);return(ve,ye)=>typeof ne(ve,ye)=="number"&&!ie(ne(ve,ye))}if(I.type==="CallExpression"&&D(I.callee)==="nz"&&[1,2].includes(I.arguments.length)){let ne=oe(I.arguments[0]),ve=I.arguments.length===2?oe(I.arguments[1]):()=>0;return(ye,Ee)=>ie(ne(ye,Ee))?ne(ye,Ee):Te(ve(ye,Ee))}l("Unsupported object field mutation expression")},r=D(o.init.callee.object),n=D(o.id),i=Z.get(r),u=o.init.arguments;(!["var","let"].includes(o.kind)||o.typeAnnotation&&o.typeAnnotation.name!==r||D(o.init.callee.property)!=="new"||!n||A.has(n)||C.has(n)||Y.has(n)||ee.has(n)||Z.has(n)||K.has(n)||fe.has(n)||X.has(n)||B.has(n)||Ne.has(n)||K.size>=16||u.length>i.size)&&l("Unsupported object instance");let a=0,c=new Map,m=new Map,$=new Set([n]),F=[];for(let[I,re]of i){let oe=a<u.length?ae(u[a]):k(re.defaultValue);oe.some(ne=>!Ve(re.kind,ne))&&l("Object field type mismatch"),c.set(I,oe),m.set(I,[]),a++}let z=0;for(;s+1<W.body.length;){let I=W.body[s+1],re=I.expression;if(I.type==="VariableDeclaration"&&I.kind==="let"&&$.has(D(I.init))){let ne=D(I.id);(!ne||$.has(ne)||A.has(ne)||C.has(ne)||Y.has(ne)||ee.has(ne)||Z.has(ne)||K.has(ne)||fe.has(ne)||X.has(ne)||B.has(ne)||Ne.has(ne)||$.size>=8||I.typeAnnotation&&I.typeAnnotation.name!==r)&&l("Invalid object alias"),$.add(ne),s++;continue}if(re?.type!=="AssignmentExpression"||re.operator!==":="||re.left?.computed||!$.has(D(re.left?.object)))break;let oe=D(re.left.property);(!i.has(oe)||F.length>=16)&&l("Unknown field or object mutation limit"),F.push({key:oe,read:ge(re.right)}),s++}let R=new Map;for(let I=0;I<U;I++){(I===0||o.kind==="let")&&(R=new Map([...c].map(([re,oe])=>[re,oe[I]])));for(let re of F){let oe=re.read(I,R);Ve(i.get(re.key).kind,oe)||l("Object mutation type mismatch"),R.set(re.key,oe)}for(let[re,oe]of R)m.get(re).push(oe)}for(let I of $)K.set(I,{type:r,fields:m});continue}if(o.type==="VariableDeclaration"&&["var","let"].includes(o.kind)&&["map.new","matrix.new"].includes(we(o.init?.callee))){s=Ce(o,W.body,s);continue}if(o.type==="VariableDeclaration"&&["var","let"].includes(o.kind)&&["array.new_float","array.new_int","array.new_bool","array.new_string","array.new"].includes(we(o.init?.callee))){s=Ie(o,W.body,s);continue}if(o.type==="VariableDeclaration"&&(["var","varip"].includes(o.kind)||o.kind==="let"&&["ForStatement","WhileStatement","IfStatement"].includes(W.body[s+1]?.type))){let a=function(c){return c?c.type==="ExpressionStatement"?c.expression?.type==="AssignmentExpression"&&u.has(D(c.expression.left)):c.type==="IfStatement"?a(c.consequent)||a(c.alternate):["ForStatement","WhileStatement"].includes(c.type)?a(c.body):c.type==="BlockStatement"&&c.body.some(a):!1},r=[o],n=[],i=c=>c?.type==="VariableDeclaration"&&["var","varip"].includes(c.kind)&&c.init?.type==="Literal"&&["number","na"].includes(c.init.kind);for(;i(W.body[s+1])&&r.length<8;)r.push(W.body[++s]);let u=new Set(r.map(c=>D(c.id)));for(;a(W.body[s+1])&&n.length<16;)n.push(W.body[++s]);ot(r,n);continue}if(o.type==="FunctionDeclaration"){let r=D(o.id),n=o.params.map(D);(!r||A.has(r)||C.has(r)||Y.has(r)||ee.has(r)||Z.has(r)||K.has(r)||fe.has(r)||X.has(r)||B.has(r)||Ne.has(r)||C.size>=16||n.length>8||new Set(n).size!==n.length||n.some(i=>!i||Ne.has(i)||C.has(i)))&&l("Unsupported function declaration"),C.set(r,{params:n,paramTypes:o.params.map(i=>i.typeAnnotation?.name??null),body:o.body,scope:new Map(A),funcs:new Map(C)});continue}if(o.type==="VariableDeclaration"&&o.kind==="let"&&(!o.typeAnnotation||ut.includes(o.typeAnnotation.name))){if(Array.isArray(o.id)){o.typeAnnotation&&l("Typed tuple unsupported"),Oe(o);continue}let r=D(o.id);(!r||A.has(r)||C.has(r)||Y.has(r)||ee.has(r)||Z.has(r)||K.has(r)||fe.has(r)||X.has(r)||B.has(r)||Ne.has(r))&&l("Unsupported or duplicate declaration");let n=ae(o.init);o.typeAnnotation&&n.some(i=>!Ve(o.typeAnnotation.name,i))&&l("Declaration type mismatch"),A.set(r,n);continue}let E=o.expression;if(v&&o.type==="ExpressionStatement"&&E?.type==="CallExpression"&&D(E.callee)==="alertcondition"){(E.arguments.length!==3||!Number.isSafeInteger(d)||t.some(m=>m.openTime+d>f))&&l("Historical alerts require three arguments and elapsed bars");let[r,n,i]=E.arguments,u=he(n),a=he(i);(typeof u!="string"||u.length>120||typeof a!="string"||a.length>2048)&&l("Invalid historical alert text");let c=ae(r);H.push({id:"alert-"+s,title:u,message:a});for(let m=0;m<U;m++)xe(c[m])&&(_e.length>=1e4&&l("Too many historical alerts"),_e.push({type:"alertcondition",id:"alert-"+s,title:u,message:a,barIndex:m,barOpen:t[m].openTime,barEndExclusive:t[m].openTime+d}));continue}let h=D(E?.callee);(o.type!=="ExpressionStatement"||E?.type!=="CallExpression"||!["plot","hline"].includes(h)||E.arguments.length<1||E.arguments.length>5)&&l("Only numeric plots and bounded horizontal lines are supported");let te="Plot "+(Me.length+1),_=null,T={},P=new Set;for(let[r,n]of E.arguments.slice(1).entries()){let i=n.type==="AssignmentExpression"&&n.operator==="=",u=i?D(n.left):r===0?"title":null,a=i?n.right:n;if((!u||P.has(u))&&l("Invalid plot option"),P.add(u),u==="title")te=he(a),(typeof te!="string"||te.length>120)&&l("Unsupported plot title");else if(u==="color"){let c=x(a);a.type!=="ConditionalExpression"&&c[0]!==null?T.color=c[0]:_=c}else if(u==="linewidth"){let c=he(a);(!Number.isSafeInteger(c)||c<1||c>4)&&l("Unsupported plot width"),T.size=c}else if(u==="style"&&h==="plot"){let c=Pe(a);c==="plot.style_line"?T.style="solid":["plot.style_histogram","plot.style_columns","plot.style_circles"].includes(c)?T.figure=c==="plot.style_circles"?"circle":"bar":l("Unsupported plot style")}else u==="linestyle"&&h==="hline"&&["hline.style_solid","hline.style_dashed","hline.style_dotted"].includes(Pe(a))?(T.style=Pe(a)==="hline.style_solid"?"solid":"dashed",T.style==="dashed"&&(T.dashedValue=Pe(a)==="hline.style_dotted"?[1,3]:[4,4])):l("Unsupported plot option")}Me.length>=12&&l("Too many plots");let j=ae(E.arguments[0]);j.some(r=>typeof r!="number")&&l("Numeric plots only"),h==="hline"&&(!ie(j[0])||j.some(r=>r!==j[0]))&&l("Horizontal line must be constant"),b!==null&&B.set(b,Me.length),Me.push({title:te,...b!==null?{plotKind:h}:{},...Object.keys(T).length?{visual:T}:{},points:j.map((r,n)=>({timestamp:t[n].openTime,value:ie(r)?r:null,..._?{color:_[n]}:{}}))})}return!Me.length&&!G.length&&!v&&l("No supported plots"),{version:Number(le[1]),plots:Me,...G.length?{drawings:G}:{},...se.length?{fills:se}:{},compatibility:"mit_numeric_indicator_subset",externalParity:"unverified",...v?{alertReplay:{mode:"historical_all",delivery:"none",externalParity:"unverified",conditions:H,events:_e}}:{}}}var J=e=>{throw Error(e)},it=(e,t,d=!1)=>{let f=Number(e);return(!Number.isFinite(f)||f>t||(d?f<0:f<=0))&&J("Invalid strategy configuration"),f};var jn=e=>e?.type==="Literal"?e.value:J("Literal required");function Ft(e,t,{interval:d,now:f=Date.now(),tickSize:v,advanced:y=!1,libraries:N=[],contexts:q=[],symbol:L}={}){(typeof e!="string"||e.length>16384||!Number.isSafeInteger(d)||d<=0||t.some((x,G)=>x.openTime+d>f||x.low<=0||G&&x.openTime!==t[G-1].openTime+d))&&J("Strategies require continuous positive elapsed candles");let{code:be,imports:Q}=ct(e.trimStart());!y&&Q.length&&J("Library imports require advanced strategy mode");let le=be.split(`
`),W=/^\/\/@version=(5|6)[ \t]*$/.exec(le.shift());for((!W||le.some(x=>/^\s*\/\/\s*@version\b/.test(x)))&&J("Pine v5/v6 required");le.length&&/^\s*(?:\/\/.*)?$/.test(le[0]);)le.shift();let me=le.shift(),pe=/^strategy\(\s*"[^"\\\n]*"\s*((?:,\s*[^(),]+)*)\s*\)$/.exec(me??"");pe||J("Unsupported strategy declaration");let g={initialCapital:1e6,qty:1,commission:0,slippage:0,pyramiding:1},w=new Set;for(let x of pe[1].split(",").slice(1)){let G=/^\s*(initial_capital|default_qty_type|default_qty_value|commission_type|commission_value|slippage|pyramiding|overlay)\s*=\s*(.*?)\s*$/.exec(x);(!G||w.has(G[1]))&&J("Unsupported or duplicate strategy configuration"),w.add(G[1]);let[se,B,X]=G;if(B==="overlay"){["true","false"].includes(X)||J("Invalid overlay option");continue}if(B==="default_qty_type"||B==="commission_type"){X!==(B==="default_qty_type"?"strategy.fixed":"strategy.commission.percent")&&J("Only fixed sizing and percent commission supported");continue}/^\d+(?:\.\d+)?$/.test(X)||J("Numeric literal required"),B==="initial_capital"&&(g.initialCapital=it(X,1e9)),B==="default_qty_value"&&(g.qty=it(X,1e6)),B==="commission_value"&&(g.commission=it(X,5,!0)),B==="pyramiding"&&((!y||!Number.isSafeInteger(Number(X))||Number(X)>10)&&J("Pyramiding requires advanced mode and integer 0\u201310"),g.pyramiding=Math.max(1,Number(X))),B==="slippage"&&(g.slippage=it(X,1e3,!0),(!Number.isInteger(g.slippage)||g.slippage&&!Number.isFinite(v))&&J("Slippage requires explicit tickSize"))}let U="//@version="+W[1]+`
indicator("Strategy conditions")`,k=[],A=[],V=[],de=[],_e=!1;for(let x=0;x<le.length;x++){let tt=function(s){let o={};for(let M of s.split(",").slice(1)){let S=/^\s*(qty|qty_percent|limit|stop)\s*=\s*(\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*)\s*$/.exec(M);(!S||Object.hasOwn(o,S[1]))&&J("Invalid or duplicate order option");let O=S[1],b=S[2];/^[A-Za-z_]/.test(b)?(y||J("Dynamic order arguments require advanced mode"),o[O]={series:b}):o[O]=it(b,O==="qty_percent"?100:O==="qty"?1e6:1e12)}return o},G=le[x];if(/^[ \t]*(?:\/\/.*)?$/.test(G))continue;if(y&&/^plot\(/.test(G)){de.push(G);continue}de.length&&J("Strategy plots must follow order blocks");let se=/^if (.+)$/.exec(G);if(!se){(_e||!/^[A-Za-z_][A-Za-z0-9_]*\s*=[^=]/.test(G)||/\b(?:strategy|alert|var)\b/.test(G)||!y&&/\brequest\b/.test(G))&&J("Only immutable signal definitions before order blocks supported"),k.push(G);continue}_e=!0,V.length>=(y?12:2)&&J("Strategy order statement limit");let B=le[++x]??"",X=/^(?: {4}|\t)strategy\.entry\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*strategy\.(long|short)((?:\s*,\s*(?:qty|limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(B),Re=/^(?: {4}|\t)strategy\.close\(\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:qty|qty_percent)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(B),ze=/^(?: {4}|\t)strategy\.cancel\(\s*"([A-Za-z0-9_-]{1,64})"\s*\)$/.exec(B),je=/^(?: {4}|\t)strategy\.cancel_all\(\s*\)$/.exec(B),dt=/^(?: {4}|\t)strategy\.close_all\(\s*\)$/.exec(B),Qe=/^(?: {4}|\t)strategy\.exit\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*from_entry\s*=\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(B);if(X){let s=tt(X[3]);!y&&(s.limit||s.stop)&&J("Unsupported entry order type"),V.push({type:"entry",id:X[1],direction:X[2]==="long"?1:-1,qty:s.qty??g.qty,limit:s.limit,stop:s.stop})}else if(Re){let s=tt(Re[2]);(s.qty&&s.qty_percent||!y&&Object.keys(s).length)&&J("Unsupported close quantity"),V.push({type:"close",id:Re[1],qty:s.qty,qty_percent:s.qty_percent})}else if(y&&(ze||je))V.push(ze?{type:"cancel",id:ze[1]}:{type:"cancel_all"});else if(dt&&y)V.push({type:"close_all"});else if(Qe&&y){let s=tt(Qe[3]);!s.limit&&!s.stop&&J("Bracket requires stop or limit"),V.push({type:"exit",id:Qe[1],from:Qe[2],limit:s.limit,stop:s.stop})}else J("Unsupported order statement");A.push("plot(("+se[1]+')?1:0,"Signal '+V.length+'")')}let H=y&&(V.length===1||g.pyramiding>1||V.filter(x=>x.type==="entry").length>1||V.some(x=>x.type==="close_all"||x.type==="entry"&&x.limit!==void 0&&x.stop!==void 0)),C=H&&V.some(x=>x.type==="exit"||x.limit!==void 0||x.stop!==void 0),Y=new Set(V.filter(x=>x.type==="entry").map(x=>x.id));H?(!Y.size||V.some(x=>x.type==="close"&&!Y.has(x.id)||x.type==="exit"&&!Y.has(x.from)))&&J("Orders require matching entry IDs"):(V.length<2||V[0].type!=="entry"||V.slice(1).some(x=>x.type==="entry"||!["cancel","cancel_all"].includes(x.type)&&(x.from??x.id)!==V[0].id)||V.filter(x=>x.type==="exit").length>1||!y&&V.length!==2)&&J("Expected one entry followed by matching exits");let ee=Ze(be),Z=ee.body;(Z.length!==1+k.length+V.length+de.length||Z[0]?.expression?.callee?.name!=="strategy")&&J("Strategy parse mismatch");for(let x=0;x<V.length;x++){let G=Z[1+k.length+x],se=G?.consequent?.body?.[0]?.expression;(G?.type!=="IfStatement"||G.alternate||G.consequent.body.length!==1||se?.callee?.object?.name!=="strategy"||se.callee.property?.name!==V[x].type||(["close_all","cancel_all"].includes(V[x].type)?se.arguments.length!==0:jn(se.arguments[0])!==V[x].id))&&J("Strategy block parse mismatch")}let K=[...new Set(V.flatMap(x=>["qty","qty_percent","limit","stop"].map(G=>x[G]?.series).filter(Boolean)))];K.length+A.length+de.length>12&&J("Strategy signal and dynamic series limit");let ce=Q.map(x=>"import "+x.id+" as "+x.alias),fe=st([U,...ce,...k,...A,...K.map(x=>"plot("+x+")"),...de].join(`
`),t,{interval:d,now:f,libraries:N,contexts:q,symbol:L}),Fe=Ze([U,...k,...A].join(`
`));rt([U,...k,...A].join(`
`),Fe);let $e=x=>JSON.stringify(x,(G,se)=>["loc","start","end","raw"].includes(G)?void 0:se);for(let x=0;x<k.length;x++)$e(Z[x+1])!==$e(Fe.body[x+1])&&J("Strategy variable parse mismatch");for(let x=0;x<V.length;x++)$e(Z[1+k.length+x].test)!==$e(Fe.body[1+k.length+x].expression.arguments[0].test)&&J("Strategy condition parse mismatch");let We=fe.plots.slice(V.length+K.length);We.length!==de.length&&J("Strategy plot parse mismatch");let pt=Ze([U,...de].join(`
`));rt([U,...de].join(`
`),pt);for(let x=0;x<de.length;x++)$e(Z[1+k.length+V.length+x])!==$e(pt.body[1+x])&&J("Strategy plot parse mismatch");let qe=fe.plots.map(x=>x.points.map(G=>G.value));function at(x,G){let se={...x};for(let B of["qty","qty_percent","limit","stop"])if(x[B]?.series){let X=qe[V.length+K.indexOf(x[B].series)][G];X===null&&J("Order argument unavailable on signal bar"),se[B]=it(X,B==="qty_percent"?100:B==="qty"?1e6:1e12)}return se}let ae=V[0],Me=g.slippage*(v??0),Je=g.commission/100;if(g.slippage&&t.some(x=>["open","high","low","close"].some(G=>Math.abs(x[G]/v-Math.round(x[G]/v))>1e-6))&&J("Tick grid mismatch"),C)return{...Hn({orders:V,signalValues:qe,resolveOrder:at,candles:t,cfg:g,slip:Me,fee:Je,version:Number(W[1])}),plots:We};if(H)return{...Gn({orders:V,signalValues:qe,resolveOrder:at,candles:t,cfg:g,slip:Me,fee:Je,version:Number(W[1])}),plots:We};let Ne=[],Ie=null,Ce=null,Oe=null,ot=0;function Xe(x,G,se){if(se.limit!==void 0&&se.stop!==void 0){(G===1&&se.limit>=se.stop||G===-1&&se.limit<=se.stop)&&J("Invalid bracket geometry");let B=Xe(x,G,{limit:se.limit}),X=Xe(x,G,{stop:se.stop});return B?.atOpen?B:X?.atOpen?X:(B&&X&&J("Ambiguous same-bar stop and limit"),B??X)}if(se.limit!==void 0){let B=se.limit;return(G===1?x.open<=B:x.open>=B)?{price:x.open,atOpen:!0}:G===1?x.low<=B?{price:B}:null:x.high>=B?{price:B}:null}if(se.stop!==void 0){let B=se.stop;return(G===1?x.open>=B:x.open<=B)?{price:x.open+G*Me,atOpen:!0}:G===1?x.high>=B?{price:B+Me}:null:x.low<=B?{price:B-Me}:null}return{price:x.open+G*Me,atOpen:!0}}function Ye(x,G,se){let B=Math.abs(Ie.size),X=se.qty!==void 0?Math.min(se.qty,B):se.qty_percent!==void 0?B*se.qty_percent/100:B;(G<=0||X<=0)&&J("Invalid simulated exit");let Re=(Ie.entry_price+G)*X*Je,ze=(G-Ie.entry_price)*X*ae.direction-Re;Ne.push({...Ie,size:X*ae.direction,exit_id:se.id,exit_time:x.openTime,exit_price:G,commission:Re,profit:ze}),ot+=ze;let je=B-X;je<1e-10?(Ie=null,Oe=null):Ie={...Ie,size:je*ae.direction}}for(let x=0;x<t.length;x++){let G=t[x];if(Ce?.type==="entry"){let X=Xe(G,ae.direction,Ce);if(X){let Re=X.price;(Re<=0||Ce.qty*Re*(1+Je)>g.initialCapital+ot)&&J("Insufficient simulated capital"),Ie={entry_id:ae.id,entry_time:G.openTime,entry_price:Re,size:ae.direction*Ce.qty},Ce=null}}else Ce?.type==="close"&&(Ye(G,G.open-ae.direction*Me,Ce),Ce=null);if(Ie&&Oe){let X=Xe(G,-ae.direction,Oe);X&&Ye(G,X.price,Oe)}let se=V.filter((X,Re)=>qe[Re][x]===1);if(se.length>1&&J("Ambiguous simultaneous signals"),!se.length)continue;let B=at(se[0],x);B.type==="cancel_all"||B.type==="cancel"?(Ce&&(B.type==="cancel_all"||Ce.id===B.id)&&(Ce=null),Oe&&(B.type==="cancel_all"||Oe.id===B.id)&&(Oe=null)):B.type==="entry"&&!Ie?Ce=B:B.type==="close"&&Ie?(Oe&&J("Market close with active bracket is unsupported"),Ce=B):B.type==="exit"&&Ie&&(Oe=B)}return{version:Number(W[1]),plots:We,compatibility:y?"mit_advanced_order_subset":"mit_fixed_market_strategy_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT numeric strategy subset",trades:Ne,openTrades:Ie?[Ie]:[],pending:[...Ce?[Ce]:[],...Oe?[Oe]:[]],netProfit:ot,positionSize:Ie?.size??0,configuration:g,limitations:y?["Next-bar activation; literal or signal-bar numeric order arguments, one position, partial market closes and full bracket exit","Ambiguous intrabar fills rejected; no pyramiding, reversal, liquidation or external parity","No real orders"]:["Next observed open fills, fixed size, one position, full close","No liquidation, intrabar path, reversal, limit or stop orders","No external parity or real orders"]}}}function Gn({orders:e,signalValues:t,resolveOrder:d,candles:f,cfg:v,slip:y,fee:N,version:q}){let L=[],be=[],Q=null,le=0,W=()=>Math.sign(L[0]?.size??0),me=()=>L.reduce((g,w)=>g+Math.abs(w.size),0);function pe(g,w,U,k){(k<=0||!Number.isFinite(k))&&J("Invalid simulated exit price");for(let A=0;A<L.length&&w>1e-10;){let V=L[A],de=Math.abs(V.size),_e=Math.min(w,de),H=Math.sign(V.size),C=(V.entry_price+k)*_e*N,Y=(k-V.entry_price)*_e*H-C;be.push({...V,size:_e*H,exit_id:U,exit_time:g.openTime,exit_price:k,commission:C,profit:Y}),le+=Y,w-=_e,de-_e<1e-10?L.splice(A,1):(V.size=H*(de-_e),A++)}}for(let g=0;g<f.length;g++){let w=f[g];if(Q){let k=Q;if(Q=null,k.type==="entry"){let A=w.open+k.direction*y;if(A<=0&&J("Invalid simulated entry price"),W()&&W()!==k.direction&&pe(w,me(),k.id,A),L.length<v.pyramiding){let V=(me()+k.qty)*A,de=L.reduce((_e,H)=>_e+(A-H.entry_price)*H.size-Math.abs(H.size)*H.entry_price*N,0);V+k.qty*A*N>v.initialCapital+le+de&&J("Insufficient simulated capital"),L.push({entry_id:k.id,entry_time:w.openTime,entry_price:A,size:k.direction*k.qty})}}else if(L.length){let A=k.type==="close_all"?me():L.filter(de=>de.entry_id===k.id).reduce((de,_e)=>de+Math.abs(_e.size),0),V=Math.min(A,k.qty??A*(k.qty_percent??100)/100);V>0&&pe(w,V,k.id??"close_all",w.open-W()*y)}}let U=e.map((k,A)=>t[A][g]===1?k:null).filter(Boolean);if(U.length>1&&J("Ambiguous simultaneous signals"),U.length){let k=d(U[0],g);(k.type==="entry"&&(W()!==k.direction||L.length<v.pyramiding)||k.type==="close_all"&&L.length||k.type==="close"&&L.some(A=>A.entry_id===k.id))&&(Q=k)}}return{version:q,plots:[],compatibility:"mit_advanced_market_multi_entry_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT multi-entry market subset",trades:be,openTrades:L,pending:Q?[Q]:[],netProfit:le,positionSize:L.reduce((g,w)=>g+w.size,0),configuration:v,limitations:["Next-open market fills; bounded pyramiding, FIFO closes, direction reversal","No simultaneous signals, conditional multi-entry orders, liquidation or external parity","No real orders"]}}}function Hn({orders:e,signalValues:t,resolveOrder:d,candles:f,cfg:v,slip:y,fee:N,version:q}){let L=[],be=[],Q=new Map,le=new Map,W=0,me=null,pe=()=>Math.sign(L[0]?.size??0),g=()=>L.reduce((H,C)=>H+Math.abs(C.size),0),w=H=>L.filter(C=>C.entry_id===H).reduce((C,Y)=>C+Math.abs(Y.size),0);function U(H,C,Y){if(Y.limit!==void 0){let ee=Y.limit;return(C>0?H.open<=ee:H.open>=ee)?{price:H.open,atOpen:!0}:(C>0?H.low<=ee:H.high>=ee)?{price:ee,atOpen:!1}:null}if(Y.stop!==void 0){let ee=Y.stop;return(C>0?H.open>=ee:H.open<=ee)?{price:H.open+C*y,atOpen:!0}:(C>0?H.high>=ee:H.low<=ee)?{price:ee+C*y,atOpen:!1}:null}return{price:H.open+C*y,atOpen:!0}}function k(H,C){if(C.limit===void 0||C.stop===void 0)return U(H,C.direction,C);if(C.activated)return U(H,C.direction,{limit:C.limit});let Y=U(H,C.direction,{stop:C.stop});return Y?(C.activated=!0,Y.atOpen?U(H,C.direction,{limit:C.limit}):(C.direction>0?C.limit>=C.stop:C.limit<=C.stop)?{price:C.stop,atOpen:!1}:((C.direction>0?H.low<=C.limit:H.high>=C.limit)&&J("Ambiguous intrabar stop-limit activation and fill"),null)):null}function A(H,C){let Y=-pe();if(C.limit===void 0||C.stop===void 0)return U(H,Y,C);(Y>0&&C.limit>=C.stop||Y<0&&C.limit<=C.stop)&&J("Invalid bracket geometry");let ee=U(H,Y,{limit:C.limit}),Z=U(H,Y,{stop:C.stop});return ee?.atOpen?ee:Z?.atOpen?Z:(ee&&Z&&J("Ambiguous same-bar stop and limit"),ee??Z)}function V(){for(let[H,C]of le)w(C.from)||le.delete(H)}function de(H,C,Y,ee,Z=null){if((!Number.isFinite(ee)||ee<=0)&&J("Invalid simulated exit price"),Z!==null){let K=C;for(let ce of L){if(K<=1e-10)break;ce.entry_id!==Z&&J("Bracket conflicts with FIFO allocation"),K-=Math.abs(ce.size)}}for(let K=0;K<L.length&&C>1e-10;){let ce=L[K],fe=Math.min(C,Math.abs(ce.size)),Fe=Math.sign(ce.size),$e=(ce.entry_price+ee)*fe*N,We=(ee-ce.entry_price)*fe*Fe-$e;be.push({...ce,size:fe*Fe,exit_id:Y,exit_time:H.openTime,exit_price:ee,commission:$e,profit:We}),W+=We,C-=fe,Math.abs(ce.size)-fe<1e-10?L.splice(K,1):(ce.size-=fe*Fe,K++)}V()}function _e(H,C,Y){(!Number.isFinite(Y)||Y<=0)&&J("Invalid simulated entry price"),pe()&&pe()!==C.direction&&de(H,g(),C.id,Y),L.length>=v.pyramiding&&J("Concurrent pending orders exceed pyramiding limit");let ee=(g()+C.qty)*Y,Z=L.reduce((K,ce)=>K+(Y-ce.entry_price)*ce.size-Math.abs(ce.size)*ce.entry_price*N,0);ee+C.qty*Y*N>v.initialCapital+W+Z&&J("Insufficient simulated capital"),L.push({entry_id:C.id,entry_time:H.openTime,entry_price:Y,size:C.qty*C.direction})}for(let H=0;H<f.length;H++){let C=f[H],Y=[];if(me){let K=me;me=null;let ce=K.type==="close_all"?g():w(K.id),fe=Math.min(ce,K.qty??ce*(K.qty_percent??100)/100);fe>0&&Y.push({o:K,price:C.open-pe()*y,atOpen:!0,qty:fe})}for(let K of Q.values()){let ce=k(C,K);ce&&Y.push({o:K,...ce})}for(let K of le.values())if(w(K.from)){let ce=A(C,K);ce&&Y.push({o:K,...ce,qty:w(K.from)})}if(Y.length>1&&J("Ambiguous concurrent conditional fills"),Y.length){let{o:K,price:ce,qty:fe}=Y[0];K.type==="entry"?(_e(C,K,ce),Q.delete(K.id)):(de(C,fe,K.id??"close_all",ce,K.type==="exit"?K.from:null),K.type==="exit"&&le.delete(K.id))}let ee=e.filter((K,ce)=>t[ce][H]===1);if(ee.length>1&&J("Ambiguous simultaneous signals"),!ee.length)continue;let Z=d(ee[0],H);Z.type==="cancel_all"?(Q.clear(),le.clear(),me=null):Z.type==="cancel"?(Q.delete(Z.id),le.delete(Z.id),me?.id===Z.id&&(me=null)):Z.type==="entry"?(pe()!==Z.direction||L.length<v.pyramiding)&&Q.set(Z.id,{...Z,activated:!1}):Z.type==="exit"&&w(Z.from)?([...le.values()].some(K=>K.id!==Z.id&&K.from===Z.from)&&J("Overlapping exit reservations unsupported"),le.set(Z.id,Z)):(Z.type==="close"&&w(Z.id)||Z.type==="close_all"&&L.length)&&(le.size&&J("Market close with active bracket is unsupported"),me=Z)}return{version:q,plots:[],compatibility:"mit_advanced_conditional_multi_entry_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT conditional multi-entry subset",trades:be,openTrades:L,pending:[...Q.values(),...le.values(),...me?[me]:[]],netProfit:W,positionSize:L.reduce((H,C)=>H+C.size,0),configuration:v,limitations:["Next-bar activation; bounded pending IDs, conditional entry and bracket exits","Conflicting intrabar fills, FIFO conflicts and overlapping reservations rejected","No real orders or external parity"]}}}var gt={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440},Kn=async e=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e))),t=>t.toString(16).padStart(2,"0")).join("");function Dt(e){if(typeof e!="string"||e.length>524288||new TextEncoder().encode(e).length>524288)throw Error("OHLCV file exceeds 512 KiB");let t=JSON.parse(e),{datasetId:d,source:f,symbol:v,timeframe:y,rows:N,tickSize:q,contexts:L,libraries:be=[]}=t??{};if(!ht(be))throw Error("Invalid Pine library source pack");for(let pe of[d,f,v])if(typeof pe!="string"||pe.length>120||!pe.trim()||/[\u0000-\u001f\u007f]/.test(pe))throw Error("Invalid dataset identity");if(typeof y!="string"||!Object.hasOwn(gt,y)||!Array.isArray(N)||!N.length||N.length>2e3)throw Error("Invalid timeframe or row count");if(q!==void 0&&(!Number.isFinite(q)||q<1e-8||q>1e6))throw Error("Invalid tickSize");let Q=gt[y]*6e4,le,W=N.map(pe=>{let{timestamp:g,open:w,high:U,low:k,close:A,volume:V}=pe??{};if(!Number.isSafeInteger(g)||g<0||g+Q>864e13||le!==void 0&&g!==le+Q||![w,U,k,A,V].every(Number.isFinite)||U<Math.max(w,A,k)||k>Math.min(w,A)||V<0)throw Error("Invalid or discontinuous OHLCV");return le=g,{openTime:g,open:w,high:U,low:k,close:A,volume:V}}),me=[];if(L!==void 0){if(!Array.isArray(L)||L.length>4)throw Error("Up to four explicit external contexts supported");let pe=new Set;for(let g of L){if(!g||Object.hasOwn(g,"contexts")||Object.hasOwn(g,"libraries"))throw Error("Nested external contexts unsupported");let w=Dt(JSON.stringify(g)),U=JSON.stringify([w.identity.symbol,w.identity.timeframe]);if(pe.has(U)||w.identity.symbol===v)throw Error("Duplicate or same-symbol external context");pe.add(U),me.push({symbol:w.identity.symbol,interval:gt[w.identity.timeframe]*6e4,candles:w.candles,identity:w.identity})}}return{identity:{datasetId:d,source:f,symbol:v,timeframe:y,...q===void 0?{}:{tickSize:q},...me.length?{contexts:me.map(pe=>pe.identity)}:{}},candles:W,contexts:me,libraries:be}}async function Yn({source:e,dataset:t,mode:d},f=()=>{}){if(d!==void 0&&!["indicator","alert-replay","strategy","advanced-strategy"].includes(d))return{parse:"not run",execution:"unavailable",error:"Unsupported Pine execution mode."};let v;try{v=Dt(t)}catch(y){return{parse:"not run",execution:"not run",error:String(y.message).slice(0,500)}}try{let y={interval:gt[v.identity.timeframe]*6e4,tickSize:v.identity.tickSize,alertReplay:d==="alert-replay",advanced:d==="advanced-strategy",contexts:v.contexts,symbol:v.identity.symbol,libraries:v.libraries},N=["strategy","advanced-strategy"].includes(d)?Ft(e,v.candles,y):st(e,v.candles,y);return f(),{...N,parse:"passed",execution:"passed",data:{...v.identity,sha256:await Kn(t),rows:v.candles.length,firstOpen:v.candles[0].openTime,lastOpen:v.candles.at(-1).openTime}}}catch(y){return{parse:"failed",execution:"not run",error:String(y.message).slice(0,500)}}}if(typeof DedicatedWorkerGlobalScope<"u"&&globalThis instanceof DedicatedWorkerGlobalScope){for(let e of["fetch","XMLHttpRequest","WebSocket","WebSocketStream","EventSource","WebTransport","RTCPeerConnection","webkitRTCPeerConnection","importScripts","Worker","SharedWorker","BroadcastChannel","indexedDB","caches"])Object.defineProperty(globalThis,e,{value:void 0,writable:!1,configurable:!1});globalThis.addEventListener("message",async({data:e,ports:[t]})=>{if(t)try{let d=await Yn(e,()=>t.postMessage({type:"parsed"}));t.postMessage({type:"result",result:d})}finally{t.close()}},{once:!0})}export{Dt as parseMitDataset,Yn as runMitIndicator};
