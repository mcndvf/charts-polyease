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
var Qe={"Std.greaterOrEqual":{stdName:"Std.greaterOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.lessOrEqual":{stdName:"Std.lessOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.equal":{stdName:"Std.equal",returnsBoolean:!0,supportsEpsilon:!0},"Std.greater":{stdName:"Std.greater",returnsBoolean:!0,supportsEpsilon:!0},"Std.less":{stdName:"Std.less",returnsBoolean:!0,supportsEpsilon:!0}},et={"Std.ge":{stdName:"Std.ge",returnsBoolean:!1},"Std.le":{stdName:"Std.le",returnsBoolean:!1},"Std.eq":{stdName:"Std.eq",returnsBoolean:!1},"Std.neq":{stdName:"Std.neq",returnsBoolean:!1},"Std.gt":{stdName:"Std.gt",returnsBoolean:!1},"Std.lt":{stdName:"Std.lt",returnsBoolean:!1}};({...Qe,...et});var tt={"math.abs":{jsName:"Math.abs",isMath:!0,argCount:1,description:"Absolute value"},"math.sign":{jsName:"Math.sign",isMath:!0,argCount:1,description:"Sign of number (-1, 0, 1)"},"math.floor":{jsName:"Math.floor",isMath:!0,argCount:1,description:"Round down to nearest integer"},"math.ceil":{jsName:"Math.ceil",isMath:!0,argCount:1,description:"Round up to nearest integer"},"math.round":{jsName:"Math.round",isMath:!0,argCount:1,description:"Round to nearest integer"},"math.round_to_mintick":{jsName:"_roundToMintick",isMath:!1,argCount:1,description:"Round to minimum tick size"}},nt={"math.pow":{jsName:"Math.pow",isMath:!0,argCount:2,description:"Base raised to power"},"math.sqrt":{jsName:"Math.sqrt",isMath:!0,argCount:1,description:"Square root"},"math.exp":{jsName:"Math.exp",isMath:!0,argCount:1,description:"e raised to power"},"math.log":{jsName:"Math.log",isMath:!0,argCount:1,description:"Natural logarithm"},"math.log10":{jsName:"Math.log10",isMath:!0,argCount:1,description:"Base 10 logarithm"}},rt={"math.sin":{jsName:"Math.sin",isMath:!0,argCount:1,description:"Sine (radians)"},"math.cos":{jsName:"Math.cos",isMath:!0,argCount:1,description:"Cosine (radians)"},"math.tan":{jsName:"Math.tan",isMath:!0,argCount:1,description:"Tangent (radians)"},"math.asin":{jsName:"Math.asin",isMath:!0,argCount:1,description:"Arcsine (returns radians)"},"math.acos":{jsName:"Math.acos",isMath:!0,argCount:1,description:"Arccosine (returns radians)"},"math.atan":{jsName:"Math.atan",isMath:!0,argCount:1,description:"Arctangent (returns radians)"},"math.todegrees":{jsName:"_toDegrees",isMath:!1,argCount:1,description:"Convert radians to degrees"},"math.toradians":{jsName:"_toRadians",isMath:!1,argCount:1,description:"Convert degrees to radians"}},st={"math.max":{jsName:"Math.max",isMath:!0,minArgs:2,description:"Maximum of values"},"math.min":{jsName:"Math.min",isMath:!0,minArgs:2,description:"Minimum of values"},"math.avg":{jsName:"_avg",isMath:!1,minArgs:2,description:"Average of values"},"math.sum":{jsName:"_pineSum",isMath:!1,minArgs:1,description:"Sum of values"}},it={"math.random":{jsName:"Math.random",isMath:!0,argCount:0,description:"Random number between 0 and 1"}},ze={...tt,...nt,...rt,...st,...it};var at={"ta.sma":{stdName:"Std.sma",needsSeries:!0,contextArg:!0,argCount:2,description:"Simple Moving Average"},"ta.ema":{stdName:"Std.ema",needsSeries:!0,contextArg:!0,argCount:2,description:"Exponential Moving Average"},"ta.wma":{stdName:"Std.wma",needsSeries:!0,contextArg:!0,argCount:2,description:"Weighted Moving Average"},"ta.rma":{stdName:"Std.rma",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Moving Average (used in RSI)"},"ta.vwma":{stdName:"Std.vwma",needsSeries:!0,contextArg:!0,argCount:2,description:"Volume-Weighted Moving Average"},"ta.swma":{stdName:"Std.swma",needsSeries:!0,contextArg:!0,argCount:1,description:"Symmetrically Weighted Moving Average (length 4)"},"ta.alma":{stdName:"Std.alma",needsSeries:!0,contextArg:!0,argCount:4,description:"Arnaud Legoux Moving Average (series, length, offset, sigma)"},"ta.hma":{stdName:"StdPlus.hma",needsSeries:!0,contextArg:!0,argCount:2,description:"Hull Moving Average"},"ta.linreg":{stdName:"Std.linreg",needsSeries:!0,contextArg:!0,argCount:3,description:"Linear Regression (series, length, offset)"},"ta.smma":{stdName:"Std.smma",needsSeries:!0,contextArg:!0,argCount:2,description:"Smoothed Moving Average (SMMA)"},"ta.sum":{stdName:"Std.sum",needsSeries:!0,contextArg:!0,argCount:2,description:"Sliding sum of last y values of x"}},ot={"ta.rsi":{stdName:"Std.rsi",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Strength Index"},"ta.stoch":{stdName:"Std.stoch",needsSeries:!1,contextArg:!0,argCount:4,description:"Stochastic (close, high, low, length)"},"ta.tsi":{stdName:"Std.tsi",needsSeries:!0,contextArg:!0,argCount:3,description:"True Strength Index (series, short, long)"},"ta.cci":{stdName:"Std.cci",needsSeries:!0,contextArg:!0,argCount:2,description:"Commodity Channel Index (source, length)"},"ta.mfi":{stdName:"Std.mfi",needsSeries:!1,contextArg:!0,argCount:2,description:"Money Flow Index (hlc3, length)"},"ta.roc":{stdName:"Std.roc",needsSeries:!0,contextArg:!0,argCount:2,description:"Rate of Change"},"ta.mom":{stdName:"StdPlus.mom",needsSeries:!0,contextArg:!0,argCount:2,description:"Momentum"},"ta.change":{stdName:"Std.change",needsSeries:!0,contextArg:!1,argCount:2,description:"Difference from n bars ago"},"ta.percentrank":{stdName:"Std.percentrank",needsSeries:!0,contextArg:!0,argCount:2,description:"Percent Rank"},"ta.wpr":{stdName:"StdPlus.wpr",needsSeries:!1,contextArg:!0,argCount:1,description:"Williams %R oscillator (-100 to 0 range)"},"ta.cmo":{stdName:"StdPlus.cmo",needsSeries:!0,contextArg:!0,argCount:2,description:"Chande Momentum Oscillator"},"ta.ao":{stdName:"StdPlus.ao",needsSeries:!1,contextArg:!0,argCount:0,description:"Awesome Oscillator (Bill Williams)"}},lt={"ta.atr":{stdName:"Std.atr",needsSeries:!1,contextArg:!0,argCount:1,description:"Average True Range"},"ta.tr":{stdName:"Std.tr",needsSeries:!1,contextArg:!0,argCount:0,description:"True Range"},"ta.stdev":{stdName:"Std.stdev",needsSeries:!0,contextArg:!0,argCount:2,description:"Standard Deviation"},"ta.variance":{stdName:"Std.variance",needsSeries:!0,contextArg:!0,argCount:2,description:"Variance"},"ta.dev":{stdName:"Std.dev",needsSeries:!0,contextArg:!0,argCount:2,description:"Deviation from SMA"}},ct={"ta.highest":{stdName:"Std.highest",needsSeries:!0,contextArg:!0,argCount:2,description:"Highest value over length bars"},"ta.lowest":{stdName:"Std.lowest",needsSeries:!0,contextArg:!0,argCount:2,description:"Lowest value over length bars"},"ta.highestbars":{stdName:"Std.highestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to highest bar"},"ta.lowestbars":{stdName:"Std.lowestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to lowest bar"},"ta.median":{stdName:"Std.median",needsSeries:!0,contextArg:!0,argCount:2,description:"Median value over length bars"},"ta.mode":{stdName:"Std.mode",needsSeries:!0,contextArg:!0,argCount:2,description:"Mode value over length bars"}},ut={"ta.adx":{stdName:"Std.adx",needsSeries:!1,contextArg:!0,argCount:2,description:"Average Directional Index (diLength, adxSmoothing)"},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, atrPeriod)"},"ta.sar":{stdName:"Std.sar",needsSeries:!1,contextArg:!0,argCount:3,description:"Parabolic SAR (start, inc, max)"},"ta.pivothigh":{stdName:"Std.pivothigh",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot High (series, leftbars, rightbars)"},"ta.pivotlow":{stdName:"Std.pivotlow",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot Low (series, leftbars, rightbars)"}},pt={"ta.cross":{stdName:"Std.cross",needsSeries:!1,contextArg:!0,argCount:2,description:"Two series crossed each other"},"ta.crossover":{stdName:"StdPlus.crossover",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed above second"},"ta.crossunder":{stdName:"StdPlus.crossunder",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed below second"},"ta.rising":{stdName:"Std.rising",needsSeries:!0,contextArg:!0,argCount:2,description:"Series rising for length bars"},"ta.falling":{stdName:"Std.falling",needsSeries:!0,contextArg:!0,argCount:2,description:"Series falling for length bars"}},dt={"ta.obv":{stdName:"Std.obv",needsSeries:!1,contextArg:!0,argCount:0,description:"On Balance Volume"},"ta.cum":{stdName:"Std.cum",needsSeries:!0,contextArg:!0,argCount:1,description:"Cumulative sum"},"ta.accdist":{stdName:"Std.accdist",needsSeries:!1,contextArg:!0,argCount:0,description:"Accumulation/Distribution Index"},"ta.vwap":{stdName:"StdPlus.vwap",needsSeries:!1,contextArg:!0,argCount:0,description:"Volume-Weighted Average Price"}},ht={"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)"},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)"},"ta.bbw":{stdName:"StdPlus.bbw",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands Width"},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)"},"ta.kcw":{stdName:"StdPlus.kcw",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels Width"},"ta.donchian":{stdName:"Std.donchian",needsSeries:!1,contextArg:!0,argCount:1,description:"Donchian Channels"}},mt={"ta.correlation":{stdName:"Std.correlation",needsSeries:!1,contextArg:!0,argCount:3,description:"Correlation coefficient (series1, series2, length)"},"ta.cov":{stdName:"Std.cov",needsSeries:!1,contextArg:!0,argCount:3,description:"Covariance (series1, series2, length)"}},ft={"ta.barssince":{stdName:"Std.barssince",needsSeries:!1,contextArg:!0,argCount:1,description:"Bars since condition was true"},"ta.valuewhen":{stdName:"Std.valuewhen",needsSeries:!1,contextArg:!0,argCount:3,description:"Value when condition was true (condition, source, occurrence)"}},We={"ta.macd":{stdName:"StdPlus.macd",needsSeries:!0,contextArg:!0,argCount:4,description:"MACD (series, fastLen, slowLen, signalLen)",outputCount:3,outputNames:["macdLine","signalLine","histogram"]},"ta.dmi":{stdName:"Std.dmi",needsSeries:!1,contextArg:!0,argCount:2,description:"Directional Movement Index (diLength, adxSmoothing)",outputCount:5,outputNames:["plusDI","minusDI","dx","adx","adxr"]},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, period)",outputCount:2,outputNames:["supertrend","direction"]}},je={...at,...ot,...lt,...ct,...ut,...pt,...dt,...ht,...mt,...ft},gt={year:{stdName:"Std.year",needsContext:!0,description:"Year of current bar in exchange timezone"},month:{stdName:"Std.month",needsContext:!0,description:"Month of current bar (1-12)"},weekofyear:{stdName:"Std.weekofyear",needsContext:!0,description:"Week number of year"},dayofmonth:{stdName:"Std.dayofmonth",needsContext:!0,description:"Day of month (1-31)"},dayofweek:{stdName:"Std.dayofweek",needsContext:!0,description:"Day of week (1=Sunday, 7=Saturday)"},hour:{stdName:"Std.hour",needsContext:!0,description:"Hour (0-23)"},minute:{stdName:"Std.minute",needsContext:!0,description:"Minute (0-59)"},second:{stdName:"Std.second",needsContext:!0,description:"Second (0-59)"}},yt={"timeframe.period":{stdName:"Std.period",needsContext:!0,description:'Current resolution string (e.g., "60", "D", "W")'},"timeframe.isdwm":{stdName:"Std.isdwm",needsContext:!0,description:"Is daily, weekly, or monthly timeframe"},"timeframe.isintraday":{stdName:"Std.isintraday",needsContext:!0,description:"Is intraday timeframe"},"timeframe.isdaily":{stdName:"Std.isdaily",needsContext:!0,description:"Is daily timeframe"},"timeframe.isweekly":{stdName:"Std.isweekly",needsContext:!0,description:"Is weekly timeframe"},"timeframe.ismonthly":{stdName:"Std.ismonthly",needsContext:!0,description:"Is monthly timeframe"},"timeframe.multiplier":{stdName:"Std.interval",needsContext:!0,description:"Timeframe multiplier"}},_t={time:{stdName:"Std.time",needsContext:!0,description:"UNIX time of current bar opening"},time_close:{stdName:"_getTimeClose",needsContext:!0,description:"UNIX time of current bar closing (calculated from bar open + timeframe)"},time_tradingday:{stdName:"_getTradingDayTime",needsContext:!0,description:"UNIX time of trading day start (midnight of the trading day)"}},bt={"session.ismarket":{stdName:"_isMarketSession",needsContext:!0,description:"Is regular market session"},"session.ispremarket":{stdName:"_isPremarket",needsContext:!0,description:"Is premarket session"},"session.ispostmarket":{stdName:"_isPostmarket",needsContext:!0,description:"Is postmarket session"}},qe={...gt,...yt,..._t,...bt},Nt={"array.new":{stdName:"_arrayNew",description:"Create new array (Pine v6 generic, type stripped by parser)"},"array.new_line":{stdName:"_arrayNewLine",description:"Create new line array"},"array.new_box":{stdName:"_arrayNewBox",description:"Create new box array"},"array.new_label":{stdName:"_arrayNewLabel",description:"Create new label array"},"array.new_table":{stdName:"_arrayNewTable",description:"Create new table array"},"array.new_color":{stdName:"_arrayNewAny",description:"Create new color array"},"array.new_map":{stdName:"_arrayNewAny",description:"Create new map array"},"array.new_matrix":{stdName:"_arrayNewAny",description:"Create new matrix array"},"array.new_float":{stdName:"_arrayNewFloat",description:"Create new float array"},"array.new_int":{stdName:"_arrayNewInt",description:"Create new int array"},"array.new_bool":{stdName:"_arrayNewBool",description:"Create new bool array"},"array.new_string":{stdName:"_arrayNewString",description:"Create new string array"},"array.push":{stdName:"_arrayPush",description:"Add element to end"},"array.unshift":{stdName:"_arrayUnshift",description:"Add element to start"},"array.pop":{stdName:"_arrayPop",description:"Remove and return last element"},"array.shift":{stdName:"_arrayShift",description:"Remove and return first element"},"array.remove":{stdName:"_arrayRemove",description:"Remove and return element at index"},"array.get":{stdName:"_arrayGet",description:"Get element at index"},"array.set":{stdName:"_arraySet",description:"Set element at index"},"array.size":{stdName:"_arraySize",description:"Get array size"},"array.avg":{stdName:"_arrayAvg",description:"Average of array elements"},"array.sum":{stdName:"_arraySum",description:"Sum of array elements"},"array.min":{stdName:"_arrayMin",description:"Minimum element"},"array.max":{stdName:"_arrayMax",description:"Maximum element"},"array.stdev":{stdName:"_arrayStdev",description:"Standard deviation of elements"},"array.variance":{stdName:"_arrayVariance",description:"Variance of elements"},"array.sort":{stdName:"_arraySort",description:"Sort array"},"array.reverse":{stdName:"_arrayReverse",description:"Reverse array"},"array.slice":{stdName:"_arraySlice",description:"Get array slice"},"array.concat":{stdName:"_arrayConcat",description:"Concatenate arrays"},"array.copy":{stdName:"_arrayCopy",description:"Copy array"},"array.clear":{stdName:"_arrayClear",description:"Clear array"},"array.includes":{stdName:"_arrayIncludes",description:"Check if array includes value"},"array.indexof":{stdName:"_arrayIndexOf",description:"Find index of value"},"array.lastindexof":{stdName:"_arrayLastIndexOf",description:"Find last index of value"},"array.join":{stdName:"_arrayJoin",description:"Join array to string"},"array.from":{stdName:"_arrayFrom",description:"Create array from argument list"}},vt=`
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
`,xt={"barstate.isfirst":{stdName:"(Std.n(context) === 0)",description:"Is first bar"},"barstate.islast":{stdName:"_isLastBar",description:"Is last bar"},"barstate.ishistory":{stdName:"_isHistoryBar",description:"Is historical bar (not realtime)"},"barstate.isrealtime":{stdName:"_isRealtimeBar",description:"Is realtime bar"},"barstate.isnew":{stdName:"_isNewBar",description:"Is new bar (first tick of bar)"},"barstate.isconfirmed":{stdName:"_isConfirmedBar",description:"Is bar confirmed (closed)"},"barstate.islastconfirmedhistory":{stdName:"_isLastConfirmedHistoryBar",description:"Is the last confirmed historical bar"}},St=`
// Bar state helpers
const _isLastBar = false; // Would need chart data to determine
const _isHistoryBar = true; // Assume history during replay
const _isRealtimeBar = false;
const _isNewBar = true; // Simplified
const _isConfirmedBar = true; // Simplified
const _isLastConfirmedHistoryBar = false; // Simplified
`,wt={"color.rgb":{stdName:"_colorRgb",description:"Create color from RGB values"},"color.new":{stdName:"_colorNew",description:"Create color with transparency"},"color.r":{stdName:"_colorR",description:"Extract red component"},"color.g":{stdName:"_colorG",description:"Extract green component"},"color.b":{stdName:"_colorB",description:"Extract blue component"},"color.t":{stdName:"_colorT",description:"Extract transparency"}},At=`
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
`,Et={"map.new":{stdName:"_mapNew",description:"Create new Map (Pine v6 generic, type stripped by parser)"},"map.put":{stdName:"_mapPut",description:"Set key/value (returns the map)"},"map.put_all":{stdName:"_mapPutAll",description:"Merge another map in"},"map.get":{stdName:"_mapGet",description:"Read value by key"},"map.contains":{stdName:"_mapContains",description:"Test for key presence"},"map.remove":{stdName:"_mapRemove",description:"Delete by key"},"map.size":{stdName:"_mapSize",description:"Number of entries"},"map.keys":{stdName:"_mapKeys",description:"All keys as an array"},"map.values":{stdName:"_mapValues",description:"All values as an array"},"map.clear":{stdName:"_mapClear",description:"Drop all entries"},"map.copy":{stdName:"_mapCopy",description:"Shallow copy"}};var kt={"matrix.new":{stdName:"_matrixNew",description:"Create a new matrix"},"matrix.rows":{stdName:"_matrixRows",description:"Get row count"},"matrix.columns":{stdName:"_matrixColumns",description:"Get column count"},"matrix.get":{stdName:"_matrixGet",description:"Read a matrix cell"},"matrix.set":{stdName:"_matrixSet",description:"Write a matrix cell"},"matrix.add_row":{stdName:"_matrixAddRow",description:"Insert a row"},"matrix.remove_row":{stdName:"_matrixRemoveRow",description:"Remove a row"}};var It={"str.length":{stdName:"_strLength",description:"String length"},"str.contains":{stdName:"_strContains",description:"Check if string contains substring"},"str.startswith":{stdName:"_strStartsWith",description:"Check if string starts with prefix"},"str.endswith":{stdName:"_strEndsWith",description:"Check if string ends with suffix"},"str.substring":{stdName:"_strSubstring",description:"Extract substring"},"str.replace":{stdName:"_strReplace",description:"Replace first occurrence"},"str.replace_all":{stdName:"_strReplaceAll",description:"Replace all occurrences"},"str.lower":{stdName:"_strLower",description:"Convert to lowercase"},"str.upper":{stdName:"_strUpper",description:"Convert to uppercase"},"str.split":{stdName:"_strSplit",description:"Split string"},"str.format":{stdName:"_strFormat",description:"Format string with placeholders"}},Ct=`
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
`,Mt={"syminfo.ticker":{stdName:"Std.ticker",description:'Symbol ticker (e.g., "AAPL")'},"syminfo.tickerid":{stdName:"Std.tickerid",description:'Full symbol ID (e.g., "NASDAQ:AAPL")'},"syminfo.prefix":{stdName:"Std.tickerid",description:'Exchange prefix (e.g., "NASDAQ")'},"syminfo.currency":{stdName:"Std.currencyCode",description:'Currency code (e.g., "USD")'},"syminfo.basecurrency":{stdName:"Std.currencyCode",description:"Base currency for forex pairs"},"syminfo.mintick":{stdName:"_mintick",description:"Minimum tick size"},"syminfo.pointvalue":{stdName:"_pointvalue",description:"Point value"},"syminfo.timezone":{stdName:"_timezone",description:"Symbol timezone"},"syminfo.type":{stdName:"_symboltype",description:"Symbol type (stock, forex, crypto, etc.)"}},Tt=`
// Symbol info helpers
const _mintick = context.symbol.minmov / context.symbol.pricescale;
const _pointvalue = context.symbol.pointvalue || 1;
const _timezone = context.symbol.timezone || 'Etc/UTC';
const _symboltype = context.symbol.type || 'stock';
`,$t={na:{stdName:"Std.na",description:"Check if value is NaN (returns 1 for true, 0 for false)"},nz:{stdName:"Std.nz",description:"Replace NaN with 0 or specified replacement value"},fixnan:{stdName:"Std.fixnan",description:"Replace NaN with last non-NaN value"}},Rt={ge:{stdName:"Std.ge",description:"Greater than or equal (>=)"},le:{stdName:"Std.le",description:"Less than or equal (<=)"},gt:{stdName:"Std.gt",description:"Greater than (>)"},lt:{stdName:"Std.lt",description:"Less than (<)"},eq:{stdName:"Std.eq",description:"Equal (==)"},neq:{stdName:"Std.neq",description:"Not equal (!=)"},iff:{stdName:"Std.iff",description:"Ternary if-then-else: iff(condition, thenValue, elseValue)"}},Bt={eps:{stdName:"Std.eps",description:"Machine epsilon (smallest difference)"},isZero:{stdName:"Std.isZero",description:"Check if value is zero or very close to zero"},toBool:{stdName:"Std.toBool",description:"Convert to boolean (0 = false, non-zero = true)"}},Lt={bool:{stdName:"Std.toBool",description:"Convert to boolean"},int:{stdName:"Math.floor",description:"Convert to integer (truncate)"},float:{stdName:"Number",description:"Convert to float"},"str.tostring":{stdName:"String",description:"Convert to string"}},Pt={"runtime.error":{stdName:"Std.error",description:"Display runtime error"}},Ot={plot:{stdName:"Std.plot",description:"Plot series on chart"},plotshape:{stdName:"Std.plotshape",description:"Plot shape on chart"},plotchar:{stdName:"Std.plotchar",description:"Plot char on chart"},plotarrow:{stdName:"Std.plotarrow",description:"Plot arrow on chart"},bgcolor:{stdName:"Std.bgcolor",description:"Fill background color"},fill:{stdName:"Std.fill",description:"Fill area between plots"}},on=`${Tt}
${St}
${At}
${Ct}
${vt}`,Ft={...$t,...Rt,...Bt,...Lt,...Mt,...xt,...wt,...It,...Nt,...Et,...kt,...Pt,...Ot};var Be=["left","top","right","bottom","border_color","border_width","border_style","extend","xloc","bgcolor","text","text_size","text_color","text_halign","text_valign","text_wrap","force_overlay","text_font_family"],Le=["x1","y1","x2","y2","xloc","extend","color","style","width","force_overlay"],Pe=["x","y","text","xloc","yloc","color","style","textcolor","size","textalign","tooltip","text_font_family","force_overlay","text_formatting"],Oe=["line1","line2","color"],Fe=["position","columns","rows","bgcolor","frame_color","frame_width","border_color","border_width","force_overlay"],De=["table_id","column","row","text","width","height","text_color","text_halign","text_valign","text_size","bgcolor","tooltip","text_font_family","text_formatting"],Dt={box:{name:"box",functions:{new:{canonicalArgs:Be,handleFields:{left:"left",top:"top",right:"right",bottom:"bottom",border_color:"border_color",border_width:"border_width",border_style:"border_style",extend:"extend",xloc:"xloc",bgcolor:"bgcolor",text:"text",text_size:"text_size",text_color:"text_color",text_halign:"text_halign",text_valign:"text_valign",text_wrap:"text_wrap",force_overlay:"force_overlay",text_font_family:"text_font_family"},visualEventArgs:Be},delete:{canonicalArgs:["id"]},set_left:{canonicalArgs:["id","left"]},set_right:{canonicalArgs:["id","right"]},set_top:{canonicalArgs:["id","top"]},set_bottom:{canonicalArgs:["id","bottom"]},set_extend:{canonicalArgs:["id","extend"]},set_bgcolor:{canonicalArgs:["id","color"]},set_border_color:{canonicalArgs:["id","color"]},set_border_width:{canonicalArgs:["id","width"]},set_text_color:{canonicalArgs:["id","color"]},get_left:{canonicalArgs:["id"]},get_right:{canonicalArgs:["id"]},get_top:{canonicalArgs:["id"]},get_bottom:{canonicalArgs:["id"]}},constants:[]},line:{name:"line",functions:{new:{canonicalArgs:Le,handleFields:{x1:"x1",y1:"y1",x2:"x2",y2:"y2",xloc:"xloc",extend:"extend",color:"color",style:"style",width:"width",force_overlay:"force_overlay"},visualEventArgs:Le},delete:{canonicalArgs:["id"]},set_x2:{canonicalArgs:["id","x2"]},set_xy1:{canonicalArgs:["id","x","y"]},set_xy2:{canonicalArgs:["id","x","y"]},set_color:{canonicalArgs:["id","color"]},get_x2:{canonicalArgs:["id"]},get_y1:{canonicalArgs:["id"]},get_y2:{canonicalArgs:["id"]}},constants:[{name:"style_solid",value:"solid"},{name:"style_dashed",value:"dashed"},{name:"style_dotted",value:"dotted"},{name:"style_arrow_left",value:"arrow_left"},{name:"style_arrow_right",value:"arrow_right"},{name:"style_arrow_both",value:"arrow_both"}]},label:{name:"label",functions:{new:{canonicalArgs:Pe,handleFields:{x:"x",y:"y",text:"text",xloc:"xloc",yloc:"yloc",color:"color",style:"style",textcolor:"textcolor",size:"size",textalign:"textalign",tooltip:"tooltip",text_font_family:"text_font_family",force_overlay:"force_overlay",text_formatting:"text_formatting"},visualEventArgs:Pe},delete:{canonicalArgs:["id"]},set_text:{canonicalArgs:["id","text"]},get_text:{canonicalArgs:["id"]},set_tooltip:{canonicalArgs:["id","tooltip"]},set_textcolor:{canonicalArgs:["id","color"]},set_style:{canonicalArgs:["id","style"]},set_xy:{canonicalArgs:["id","x","y"]},set_x:{canonicalArgs:["id","x"]},set_y:{canonicalArgs:["id","y"]},get_y:{canonicalArgs:["id"]}},constants:[{name:"style_none",value:"none"},{name:"style_xcross",value:"xcross"},{name:"style_cross",value:"cross"},{name:"style_triangleup",value:"triangleup"},{name:"style_triangledown",value:"triangledown"},{name:"style_flag",value:"flag"},{name:"style_circle",value:"circle"},{name:"style_arrowup",value:"arrowup"},{name:"style_arrowdown",value:"arrowdown"},{name:"style_square",value:"square"},{name:"style_diamond",value:"diamond"},{name:"style_label_up",value:"label_up"},{name:"style_label_down",value:"label_down"},{name:"style_label_left",value:"label_left"},{name:"style_label_right",value:"label_right"},{name:"style_label_lower_left",value:"label_lower_left"},{name:"style_label_lower_right",value:"label_lower_right"},{name:"style_label_upper_left",value:"label_upper_left"},{name:"style_label_upper_right",value:"label_upper_right"},{name:"style_label_center",value:"label_center"}]},linefill:{name:"linefill",functions:{new:{canonicalArgs:Oe,handleFields:{line1:"line1",line2:"line2",color:"color"},visualEventArgs:Oe},delete:{canonicalArgs:["id"]},set_color:{canonicalArgs:["id","color"]},get_line1:{canonicalArgs:["id"]},get_line2:{canonicalArgs:["id"]}},constants:[]},table:{name:"table",functions:{new:{canonicalArgs:Fe,handleFields:{position:"position",columns:"columns",rows:"rows",bgcolor:"bgcolor",frame_color:"frame_color",frame_width:"frame_width",border_color:"border_color",border_width:"border_width",force_overlay:"force_overlay"},visualEventArgs:Fe},cell:{canonicalArgs:De,visualEventArgs:De},clear:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]},merge_cells:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]}},constants:[]}};function Vt(e){return Dt[e]}function Ut(e,t){return Vt(e)?.functions[t]}var Ve=new Map;function zt(){let e=[je,ze,qe,Ft,We];for(let t of e)for(let[a,d]of Object.entries(t))Ve.has(a)||Ve.set(a,d)}zt();var Wt={"box.new":{colors:["border_color","bgcolor"],linewidth:"border_width"},"label.new":{colors:["color","textcolor"]},"line.new":{colors:["color"],linewidth:"width"},"linefill.new":{colors:["color"]},"table.cell":{colors:["text_color","bgcolor"]}};function jt(){let e={};for(let[t,a]of Object.entries(Wt)){let[d,v]=t.split("."),S=d&&v?Ut(d,v)?.visualEventArgs:void 0;if(!S)continue;let w=a.colors.map(T=>S.indexOf(T)).filter(T=>T>=0),B=a.linewidth===void 0?null:S.indexOf(a.linewidth);e[t]={colorIndices:w,linewidthIndex:typeof B=="number"&&B>=0?B:null}}return e}var qt=jt(),ln=`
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

const __DRAWING_VISUAL_STYLE_SLOTS = ${JSON.stringify(qt)};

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
`;var s=(function(e){return e.IDENTIFIER="IDENTIFIER",e.NUMBER="NUMBER",e.STRING="STRING",e.BOOLEAN="BOOLEAN",e.COLOR="COLOR",e.NA="NA",e.KEYWORD="KEYWORD",e.OPERATOR="OPERATOR",e.LPAREN="LPAREN",e.RPAREN="RPAREN",e.LBRACKET="LBRACKET",e.RBRACKET="RBRACKET",e.LBRACE="LBRACE",e.RBRACE="RBRACE",e.COMMA="COMMA",e.DOT="DOT",e.COLON="COLON",e.NEWLINE="NEWLINE",e.INDENT="INDENT",e.DEDENT="DEDENT",e.EOF="EOF",e})({}),Gt=new Set(["if","else","for","while","do","switch","var","varip","const","let","return","break","continue","export","import","type","method","in"]),Ge=["==","!=",">=","<=","=>",":=","+=","-=","*=","/=","%=","and","or","not","?",":","+","-","*","/","%",">","<","="],Ht=Ge.filter(e=>!/[a-z]/.test(e)).sort((e,t)=>t.length-e.length),Kt=class{constructor(e){this.pos=0,this.line=1,this.column=1,this.indentStack=[0],this.tokens=[],this.bracketDepth=0,this.code=e.replace(/\r\n/g,`
`)}tokenize(){for(;this.pos<this.code.length;){let e=this.code[this.pos];if(e===`
`){this.handleNewline();continue}if(/\s/.test(e)){this.advance();continue}if(e==="/"){if(this.peek()==="/"&&!this.code.slice(this.pos).startsWith("//version")){this.skipLineComment();continue}if(this.peek()==="*"){this.skipBlockComment();continue}}if(/\d/.test(e)||e==="."&&/\d/.test(this.peek())){this.readNumber();continue}if(e==='"'||e==="'"){this.readString(e);continue}if(/[a-zA-Z_]/.test(e)){this.readIdentifier();continue}if(e==="#"&&/[0-9A-Fa-f]/.test(this.peek())){this.readColor();continue}if(!this.handlePunctuation(e)&&!this.handleOperator())throw new Error(`Unexpected character: '${e}' at ${this.line}:${this.column}`)}for(;this.indentStack.length>1;)this.indentStack.pop(),this.addToken(s.DEDENT,"",0);return this.addToken(s.EOF,"",0),this.tokens}advance(e=1){for(let t=0;t<e;t++)this.code[this.pos]===`
`?(this.line++,this.column=1):this.column++,this.pos++}peek(e=1){return this.code[this.pos+e]||""}addToken(e,t,a){this.tokens.push({type:e,value:t,line:this.line,column:this.column,start:this.pos,end:this.pos+a})}lastTokenIsContinuationCue(){if(this.tokens.length===0)return!1;let e=this.tokens[this.tokens.length-1];return e.type===s.COMMA||e.type===s.COLON?!0:!(e.type!==s.OPERATOR||e.value==="=>")}nextLineStartsWithContinuationCue(){let e=this.pos+1;for(;e<this.code.length&&(this.code[e]===" "||this.code[e]==="	");)e++;if(e>=this.code.length||this.code[e]===`
`||this.code[e]==="/"&&this.code[e+1]==="/")return!1;let t=this.code[e];if(t==="+"||t==="*"||t==="/"||t==="%")return!0;if(this.code.startsWith("and",e)){let a=this.code[e+3]||"";return!/[a-zA-Z0-9_]/.test(a)}if(this.code.startsWith("or",e)){let a=this.code[e+2]||"";return!/[a-zA-Z0-9_]/.test(a)}return!1}handleNewline(){if(this.bracketDepth>0||this.lastTokenIsContinuationCue()||this.nextLineStartsWithContinuationCue()){for(this.advance();this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)this.advance();return}this.addToken(s.NEWLINE,`
`,1),this.advance();let e=0;for(;this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)e+=this.code[this.pos]==="	"?4:1,this.advance();if(this.pos>=this.code.length||this.code[this.pos]===`
`||this.code[this.pos]==="/"&&this.peek()==="/")return;let t=this.indentStack[this.indentStack.length-1];if(e>t)this.indentStack.push(e),this.addToken(s.INDENT,"",0);else if(e<t){for(;this.indentStack.length>1&&e<this.indentStack[this.indentStack.length-1];)this.indentStack.pop(),this.addToken(s.DEDENT,"",0);if(e!==this.indentStack[this.indentStack.length-1])throw new Error(`Indentation error at ${this.line}:${this.column}. Expected ${this.indentStack[this.indentStack.length-1]}, got ${e}`)}}skipLineComment(){for(;this.pos<this.code.length&&this.code[this.pos]!==`
`;)this.pos++}skipBlockComment(){this.advance(),this.advance();let e=1;for(;this.pos<this.code.length&&e>0;)this.code[this.pos]==="/"&&this.peek()==="*"?(e++,this.advance(),this.advance()):this.code[this.pos]==="*"&&this.peek()==="/"?(e--,this.advance(),this.advance()):this.code[this.pos]===`
`?(this.line++,this.column=1,this.pos++):this.advance();if(e>0)throw new Error(`Unterminated block comment at ${this.line}:${this.column}`)}readNumber(){let e="",t=!1,a=this.pos;for(;this.pos<this.code.length&&(/\d/.test(this.code[this.pos])||this.code[this.pos]===".");){if(this.code[this.pos]==="."){if(t)break;t=!0}e+=this.code[this.pos],this.advance()}if(this.code[this.pos]==="e"||this.code[this.pos]==="E")for(e+=this.code[this.pos],this.advance(),(this.code[this.pos]==="+"||this.code[this.pos]==="-")&&(e+=this.code[this.pos],this.advance());this.pos<this.code.length&&/\d/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:s.NUMBER,value:e,line:this.line,column:this.column-e.length,start:a,end:this.pos})}readString(e){let t="",a=this.pos,d=this.line,v=this.column;for(this.advance();this.pos<this.code.length&&this.code[this.pos]!==e;){if(this.code[this.pos]===`
`)throw new Error(`Unterminated string literal at ${d}:${v}. String contains unescaped newline.`);if(this.code[this.pos]==="\\"){if(this.advance(),this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${d}:${v}. Unexpected end of input after escape character.`);let S=this.code[this.pos];switch(S){case"n":t+=`
`;break;case"t":t+="	";break;case"r":t+="\r";break;case"\\":t+="\\";break;case'"':t+='"';break;case"'":t+="'";break;case"0":t+="\0";break;case"b":t+="\b";break;case"f":t+="\f";break;case"v":t+="\v";break;case"u":if(this.pos+4<this.code.length){let w=this.code.slice(this.pos+1,this.pos+5);/^[0-9A-Fa-f]{4}$/.test(w)?(t+=String.fromCharCode(Number.parseInt(w,16)),this.advance(),this.advance(),this.advance(),this.advance()):t+="\\u"}else t+="\\u";break;case"x":if(this.pos+2<this.code.length){let w=this.code.slice(this.pos+1,this.pos+3);/^[0-9A-Fa-f]{2}$/.test(w)?(t+=String.fromCharCode(Number.parseInt(w,16)),this.advance(),this.advance()):t+="\\x"}else t+="\\x";break;default:t+=S}}else t+=this.code[this.pos];this.advance()}if(this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${d}:${v}. Missing closing quote.`);this.advance(),this.tokens.push({type:s.STRING,value:t,line:this.line,column:this.column-t.length-2,start:a,end:this.pos})}readIdentifier(){let e="",t=this.pos;for(;this.pos<this.code.length&&/[a-zA-Z0-9_]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();if(e==="true"||e==="false")this.tokens.push({type:s.BOOLEAN,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos});else if(e==="na"){let a=this.pos;for(;a<this.code.length&&(this.code[a]===" "||this.code[a]==="	");)a++;let d=this.code[a]==="(";this.tokens.push({type:d?s.IDENTIFIER:s.NA,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}else Gt.has(e)||Ge.includes(e)?["and","or","not"].includes(e)?this.tokens.push({type:s.OPERATOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:s.KEYWORD,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:s.IDENTIFIER,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}readColor(){let e="#",t=this.pos;for(this.advance();this.pos<this.code.length&&/[0-9A-Fa-f]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:s.COLOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}handlePunctuation(e){if(e===":"&&this.peek()==="=")return!1;let t={"(":s.LPAREN,")":s.RPAREN,"[":s.LBRACKET,"]":s.RBRACKET,"{":s.LBRACE,"}":s.RBRACE,",":s.COMMA,":":s.COLON,".":s.DOT};return t[e]?(e==="("||e==="["||e==="{"?this.bracketDepth++:(e===")"||e==="]"||e==="}")&&this.bracketDepth>0&&this.bracketDepth--,this.addToken(t[e],e,1),this.advance(),!0):!1}handleOperator(){for(let e of Ht)if(this.code.slice(this.pos,this.pos+e.length)===e)return this.addToken(s.OPERATOR,e,e.length),this.advance(e.length),!0;return!1}},Ie=class extends Error{constructor(e,t,a,d){super(`[line ${t}:${a}] Error at '${d}': ${e}`),this.name="ParseError",this.line=t,this.column=a,this.tokenValue=d}},Yt=1e5,Ue=["int","float","bool","string","color","line","label","box","table","array","map","matrix"],Jt=class{constructor(e){if(this.current=0,this.errors=[],this.recursionDepth=0,e.length>1e5)throw new Error(`Input too large: ${e.length} tokens exceeds maximum of ${Yt}`);this.tokens=e}match(...e){for(let t of e)if(this.check(t))return this.advance(),!0;return!1}matchOperator(...e){return(this.check(s.OPERATOR)||this.check(s.KEYWORD))&&e.includes(this.peek().value)?(this.advance(),!0):!1}check(e){return this.isAtEnd()?!1:this.peek().type===e}advance(){return this.isAtEnd()||this.current++,this.previous()}isAtEnd(){return this.peek().type===s.EOF}peek(){return this.tokens[this.current]}peekNext(){return this.tokens[this.current+1]}previous(){return this.tokens[this.current-1]}consume(e,t){if(this.check(e))return this.advance();throw this.error(this.peek(),t)}error(e,t){return new Ie(t,e.line,e.column,e.value)}synchronize(){for(this.advance();!this.isAtEnd();){if(this.previous().type===s.NEWLINE)return;switch(this.peek().type){case s.KEYWORD:case s.RBRACE:case s.RPAREN:case s.RBRACKET:return}this.advance()}}checkTypeAnnotation(){if(!this.check(s.IDENTIFIER))return!1;let e=this.peek().value;return Ue.includes(e)}checkTypeAnnotationWithToken(e){return Ue.includes(e.value)}withLocation(e,t,a){let d=a||this.previous();return{...e,start:t.start,end:d.end,loc:{start:{line:t.line,column:t.column},end:{line:d.line,column:d.column}}}}},Zt=class extends Jt{parseExpression(){if(this.recursionDepth++,this.recursionDepth>500)throw this.error(this.peek(),"Maximum recursion depth (500) exceeded. Expression is too deeply nested.");try{return this.parseTernary()}finally{this.recursionDepth--}}parseTernary(){let e=this.parseLogicalOr();if(this.check(s.OPERATOR)&&this.peek().value==="?"){this.advance();let t=this.parseExpression();if(!this.match(s.COLON))throw this.error(this.peek(),"Expected : in ternary.");return{type:"ConditionalExpression",test:e,consequent:t,alternate:this.parseExpression()}}return e}parseLogicalOr(){let e=this.parseLogicalAnd();for(;this.matchOperator("or");){let a=this.parseLogicalAnd();e={type:"BinaryExpression",operator:"or",left:e,right:a}}return e}parseLogicalAnd(){let e=this.parseEquality();for(;this.matchOperator("and");){let a=this.parseEquality();e={type:"BinaryExpression",operator:"and",left:e,right:a}}return e}parseEquality(){let e=this.parseComparison();for(;this.matchOperator("==","!=");){let t=this.previous().value,a=this.parseComparison();e={type:"BinaryExpression",operator:t,left:e,right:a}}return e}parseComparison(){let e=this.parseTerm();for(;this.matchOperator(">","<",">=","<=");){let t=this.previous().value,a=this.parseTerm();e={type:"BinaryExpression",operator:t,left:e,right:a}}return e}parseTerm(){let e=this.parseFactor();for(;this.matchOperator("+","-");){let t=this.previous().value,a=this.parseFactor();e={type:"BinaryExpression",operator:t,left:e,right:a}}return e}parseFactor(){let e=this.parseUnary();for(;this.matchOperator("*","/","%");){let t=this.previous().value,a=this.parseUnary();e={type:"BinaryExpression",operator:t,left:e,right:a}}return e}parseUnary(){return this.matchOperator("not","-","+")?{type:"UnaryExpression",operator:this.previous().value,argument:this.parseUnary(),prefix:!0}:this.parseCallOrMember()}parseCallOrMember(){let e=this.parsePrimary();for(;;)if(this.match(s.LPAREN))e=this.finishCall(e);else if(this.match(s.DOT)){let t=this.consumeIdentifierLike("Expected property name after .");e={type:"MemberExpression",object:e,property:{type:"Identifier",name:t.value},computed:!1}}else if(this.match(s.LBRACKET)){let t=this.parseExpression();this.consume(s.RBRACKET,"Expected ]"),e={type:"MemberExpression",object:e,property:t,computed:!0}}else if(this.isGenericCallStart()){this.advance();let t=[];do t.push(this.parseTypeAnnotation());while(this.match(s.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.");if(this.check(s.LPAREN))this.advance(),e=this.finishCall(e,t);else throw this.error(this.peek(),"Expected ( after generic arguments.")}else break;return e}finishCall(e,t){let a=[];if(!this.check(s.RPAREN))do if((this.check(s.IDENTIFIER)||this.check(s.KEYWORD))&&this.peekNext()?.value==="="){let d=this.consumeIdentifierLike("Expected argument name.").value;this.advance();let v=this.parseExpression();a.push({type:"AssignmentExpression",operator:"=",left:{type:"Identifier",name:d},right:v})}else a.push(this.parseExpression());while(this.match(s.COMMA));return this.consume(s.RPAREN,"Expected ) after arguments."),{type:"CallExpression",callee:e,arguments:a,typeArguments:t}}consumeIdentifierLike(e){if(this.check(s.IDENTIFIER)||this.check(s.KEYWORD))return this.advance();throw this.error(this.peek(),e)}isGenericCallStart(){if(!(this.check(s.OPERATOR)&&this.peek().value==="<"))return!1;let e=this.current,t=0;for(;e<this.tokens.length;){let a=this.tokens[e];if(a.type===s.OPERATOR&&a.value==="<"){t++,e++;continue}if(a.type===s.OPERATOR&&a.value===">"){if(t--,t===0)return this.tokens[e+1]?.type===s.LPAREN;if(t<0)return!1;e++;continue}if(t>0&&!(a.type===s.IDENTIFIER||a.type===s.KEYWORD||a.type===s.COMMA||a.type===s.LBRACKET||a.type===s.RBRACKET))return!1;e++}return!1}},Xt=class extends Zt{parse(){return this.parseWithErrors().program}parseWithErrors(){this.errors=[];let e=[],t=5;for(;!this.isAtEnd();)if(!this.match(s.NEWLINE))try{let a=this.parseStatement();a&&e.push(a)}catch(a){if(a instanceof Ie)this.errors.push(a);else if(a instanceof Error){let d=this.peek();this.errors.push(new Ie(a.message,d.line,d.column,d.value))}this.synchronize()}return{program:{type:"Program",body:e,version:t},errors:this.errors,hasErrors:this.errors.length>0}}getErrors(){return[...this.errors]}parseStatement(){if(this.match(s.KEYWORD)){let t=this.previous().value;switch(t){case"if":return this.parseIfStatement();case"for":return this.parseForStatement();case"while":return this.parseWhileStatement();case"return":return this.parseReturnStatement();case"break":return{type:"BreakStatement"};case"continue":return{type:"ContinueStatement"};case"var":case"varip":case"const":case"let":return this.parseQualifiedDeclarationList(t);case"switch":return this.parseSwitchStatement();case"type":return this.parseTypeDefinition();case"import":return this.parseImportStatement();case"export":return this.parseExportDeclaration();case"method":return this.parseMethodDeclaration()}this.current--}if(this.check(s.IDENTIFIER)&&this.peekNext()?.type===s.LPAREN&&this.isFunctionDeclaration())return this.parseFunctionDeclaration();if(this.check(s.IDENTIFIER)||this.check(s.LBRACKET)||this.checkTypeAnnotation()){let t=this.current;try{let a=this.parseVariableOrAssignment();if(!this.check(s.COMMA))return a;let d=[a];for(;this.match(s.COMMA);)d.push(this.parseVariableOrAssignment());return{type:"BlockStatement",body:d}}catch(a){if(!(a instanceof Ie))throw a;this.current=t}}let e=this.parseExpression();if(this.check(s.COMMA)){let t=[{type:"ExpressionStatement",expression:e}];for(;this.match(s.COMMA);)t.push({type:"ExpressionStatement",expression:this.parseExpression()});if(this.match(s.NEWLINE)||this.check(s.DEDENT)||this.isAtEnd())return{type:"BlockStatement",body:t};throw this.error(this.peek(),"Expected newline after statement.")}if(this.match(s.NEWLINE)||this.check(s.DEDENT)||this.isAtEnd())return{type:"ExpressionStatement",expression:e};throw this.error(this.peek(),"Expected newline after statement.")}parseBlock(){for(;this.match(s.NEWLINE););this.consume(s.INDENT,"Expected indentation for block.");let e=[];for(;!this.check(s.DEDENT)&&!this.isAtEnd();){if(this.match(s.NEWLINE))continue;let t=this.parseStatement();t&&e.push(t)}return this.consume(s.DEDENT,"Expected end of block (dedent)."),{type:"BlockStatement",body:e}}parseIfStatement(){let e=this.parseExpression(),t;this.check(s.NEWLINE)?(this.advance(),t=this.parseBlock()):t=this.parseBlock();let a;return this.check(s.KEYWORD)&&this.peek().value==="else"&&(this.advance(),this.check(s.NEWLINE)?(this.advance(),a=this.parseBlock()):this.check(s.KEYWORD)&&this.peek().value==="if"?(this.advance(),a=this.parseIfStatement()):a=this.parseBlock()),{type:"IfStatement",test:e,consequent:t,alternate:a}}parseWhileStatement(){let e=this.parseExpression();return this.match(s.NEWLINE)?{type:"WhileStatement",test:e,body:this.parseBlock()}:{type:"WhileStatement",test:e,body:this.parseBlock()}}parseForStatement(){let e;if(this.match(s.LBRACKET)){let a=[];do{let S=this.consume(s.IDENTIFIER,"Expected identifier in tuple.").value;a.push({type:"Identifier",name:S})}while(this.match(s.COMMA));if(this.consume(s.RBRACKET,"Expected ]"),e=a,this.check(s.KEYWORD)&&this.peek().value==="in")this.advance();else throw this.error(this.peek(),'Expected "in" after tuple in for loop.');let d=this.parseExpression(),v;if(this.match(s.NEWLINE))v=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:e,right:d,body:v}}let t={type:"Identifier",name:this.consume(s.IDENTIFIER,"Expected variable name after for.").value};if(this.check(s.KEYWORD)&&this.peek().value==="in"){this.advance();let a=this.parseExpression(),d;if(this.match(s.NEWLINE))d=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:t,right:a,body:d}}if(this.check(s.OPERATOR)&&this.peek().value==="="){this.advance();let a=this.parseExpression(),d=this.consume(s.IDENTIFIER,'Expected "to" in for loop.');if(d.value!=="to")throw this.error(d,'Expected "to".');let v=this.parseExpression(),S;if(this.check(s.IDENTIFIER)&&this.peek().value==="by"&&(this.advance(),S=this.parseExpression()),this.match(s.NEWLINE)){let w=this.parseBlock();return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:t,right:a},test:{type:"BinaryExpression",operator:"<=",left:t,right:v},update:S,body:w}}throw this.error(this.peek(),"Expected newline before loop body.")}throw this.error(this.peek(),'Expected "=" or "in" in for loop.')}parseReturnStatement(){return this.check(s.NEWLINE)?{type:"ReturnStatement"}:{type:"ReturnStatement",argument:this.parseExpression()}}parseSwitchStatement(){let e;this.match(s.NEWLINE)||(e=this.parseExpression(),this.consume(s.NEWLINE,"Expected newline after switch discriminant.")),this.consume(s.INDENT,"Expected indentation for switch body.");let t=[];for(;!this.check(s.DEDENT)&&!this.isAtEnd();){if(this.match(s.NEWLINE))continue;let a=null;if(this.check(s.OPERATOR)&&this.peek().value==="=>")this.advance(),a=null;else{a=this.parseExpression();let v=this.consume(s.OPERATOR,"Expected => in switch case.");if(v.value!=="=>")throw this.error(v,"Expected =>")}let d;this.match(s.NEWLINE)?d=this.parseBlock():d=this.parseExpression(),t.push({type:"SwitchCase",test:a,consequent:d}),this.match(s.NEWLINE)}return this.consume(s.DEDENT,"Expected dedent after switch."),{type:"SwitchStatement",discriminant:e,cases:t}}parseTypeDefinition(){let e=this.consume(s.IDENTIFIER,"Expected type name.").value;this.consume(s.NEWLINE,"Expected newline after type name."),this.consume(s.INDENT,"Expected indentation for type fields.");let t=[];for(;!this.check(s.DEDENT)&&!this.isAtEnd();){if(this.match(s.NEWLINE))continue;let a;if(this.checkTypeAnnotation())a=this.parseTypeAnnotation();else if(this.isUserTypeFieldPrefix())for(this.advance();this.check(s.LBRACKET)&&this.peekNext()?.type===s.RBRACKET;)this.advance(),this.advance();let d=this.consume(s.IDENTIFIER,"Expected field name.").value,v=null;this.check(s.OPERATOR)&&this.peek().value==="="&&(this.advance(),v=this.parseExpression()),t.push({type:"VariableDeclaration",id:{type:"Identifier",name:d},init:v,kind:"let",typeAnnotation:a}),this.match(s.NEWLINE)}return this.consume(s.DEDENT,"Expected dedent after type definition."),{type:"TypeDefinition",name:e,fields:t}}parseFunctionDeclaration(){let e=this.consume(s.IDENTIFIER,"Expected function name.").value;this.consume(s.LPAREN,"Expected ( after function name.");let t=[];if(!this.check(s.RPAREN))do{let v;if(this.check(s.IDENTIFIER)){let w=this.peekNext();if((w?.type===s.IDENTIFIER||w?.value==="<"||this.checkTypeAnnotation())&&(this.checkTypeAnnotation()||w?.type===s.IDENTIFIER&&!["=",",",")"].includes(w.value)))try{let B=this.current;v=this.parseTypeAnnotation(),this.check(s.IDENTIFIER)||(this.current=B,v=void 0)}catch{v=void 0}}let S=this.consume(s.IDENTIFIER,"Expected parameter name.").value;t.push({type:"Identifier",name:S,typeAnnotation:v}),this.check(s.OPERATOR)&&this.peek().value==="="&&(this.advance(),this.parseExpression())}while(this.match(s.COMMA));this.consume(s.RPAREN,"Expected ) after parameters.");let a=this.consume(s.OPERATOR,"Expected =>");if(a.value!=="=>")throw this.error(a,"Expected => in function declaration.");let d;return this.match(s.NEWLINE)?d=this.parseBlock():d=this.parseExpression(),{type:"FunctionDeclaration",id:{type:"Identifier",name:e},params:t,body:d}}isUserTypeFieldPrefix(){if(!this.check(s.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===s.LBRACKET&&this.tokens[e+1]?.type===s.RBRACKET;)e+=2;return this.tokens[e]?.type===s.IDENTIFIER}isUserTypePrefix(){if(!this.check(s.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===s.LBRACKET&&this.tokens[e+1]?.type===s.RBRACKET;)e+=2;if(this.tokens[e]?.type!==s.IDENTIFIER)return!1;let t=this.tokens[e+1];return!t||t.type!==s.OPERATOR?!1:["=",":=","+=","-=","*=","/=","%="].includes(t.value)}parseVariableOrAssignment(){let e=this.tryParseLeadingTypeAnnotation(),t;if(this.match(s.LBRACKET)){let w=[];do{let B=this.consume(s.IDENTIFIER,"Expected identifier in tuple.").value;w.push({type:"Identifier",name:B})}while(this.match(s.COMMA));this.consume(s.RBRACKET,"Expected ]"),t=w}else{let w={type:"Identifier",name:this.consume(s.IDENTIFIER,"Expected identifier.").value};for(;this.match(s.DOT);){let B=this.consumeIdentifierLike("Expected property name after .").value;w={type:"MemberExpression",object:w,property:{type:"Identifier",name:B},computed:!1}}t=w}let a=this.consume(s.OPERATOR,"Expected = or :="),d=a.value,v=new Set(["+=","-=","*=","/=","%="]);if(d!=="="&&d!==":="&&!v.has(d))throw this.error(a,"Expected = or := in assignment.");let S=this.parseExpression();if(d===":="||v.has(d)||d==="="&&!Array.isArray(t)&&t.type==="MemberExpression")return{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:d===":="?":=":d==="="?"=":d,left:t,right:S}};if(!Array.isArray(t)&&t.type==="MemberExpression")throw this.error(this.peek(),"Invalid variable declaration with member expression.");return{type:"VariableDeclaration",id:t,init:S,kind:"let",typeAnnotation:e}}parseVariableDeclaration(e){let t=this.tryParseLeadingTypeAnnotation(),a=this.consume(s.IDENTIFIER,"Expected variable name.").value;this.consume(s.OPERATOR,"Expected =");let d=this.parseExpression();return{type:"VariableDeclaration",id:{type:"Identifier",name:a},init:d,kind:e,typeAnnotation:t}}parseQualifiedDeclarationList(e){let t=this.parseVariableDeclaration(e);if(!this.check(s.COMMA))return t;let a=[t];for(;this.match(s.COMMA);){let d=e;this.check(s.KEYWORD)&&["var","varip","const","let"].includes(this.peek().value)&&(d=this.advance().value),a.push(this.parseQualifiedListItem(d))}return{type:"BlockStatement",body:a}}parseQualifiedListItem(e){let t=this.tryParseLeadingTypeAnnotation(),a=this.consume(s.IDENTIFIER,"Expected variable name.").value,d=this.consume(s.OPERATOR,"Expected = or :="),v=d.value,S=new Set(["+=","-=","*=","/=","%="]);if(v!=="="&&v!==":="&&!S.has(v))throw this.error(d,"Expected = or := in assignment.");let w=this.parseExpression();return v===":="||S.has(v)?{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:v===":="?":=":v,left:{type:"Identifier",name:a},right:w}}:{type:"VariableDeclaration",id:{type:"Identifier",name:a},init:w,kind:e,typeAnnotation:t}}parseImportStatement(){let e=this.consume(s.STRING,"Expected library path string.").value,t;return(this.check(s.KEYWORD)||this.check(s.IDENTIFIER))&&this.peek().value==="as"&&(this.advance(),t=this.consume(s.IDENTIFIER,"Expected alias name.").value),{type:"ImportStatement",source:e,as:t}}parseExportDeclaration(){if(this.check(s.KEYWORD)){let e=this.peek().value;if(e==="type"){this.advance();let t=this.parseTypeDefinition();return t.export=!0,t}if(["var","varip","const","let"].includes(e)){this.advance();let t=this.parseVariableDeclaration(e);return t.export=!0,t}if(e==="method"){this.advance();let t=this.parseMethodDeclaration();return t.export=!0,t}}if(this.check(s.IDENTIFIER)&&this.peekNext()?.type===s.LPAREN&&this.isFunctionDeclaration()){let e=this.parseFunctionDeclaration();return e.export=!0,e}throw this.error(this.peek(),"Unexpected export target.")}parseMethodDeclaration(){let e=this.parseFunctionDeclaration();return e.isMethod=!0,e}parseTypeAnnotation(){let e=this.consume(s.IDENTIFIER,"Expected type name.").value,t;if(this.matchOperator("<")){t=[];do t.push(this.parseTypeAnnotation());while(this.match(s.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.")}for(;this.check(s.LBRACKET)&&this.peekNext()?.type===s.RBRACKET;)this.advance(),this.advance();return{type:"TypeAnnotation",name:e,arguments:t}}tryParseLeadingTypeAnnotation(){if(!this.checkTypeAnnotation()&&!this.isUserTypePrefix())return;let e=this.current;try{let t=this.parseTypeAnnotation();if(!this.check(s.IDENTIFIER)){this.current=e;return}return t}catch{this.current=e;return}}parsePrimary(){if(this.check(s.KEYWORD)&&this.peek().value==="if")return this.advance(),this.parseIfExpression();if(this.check(s.KEYWORD)&&this.peek().value==="switch"){this.advance();let e=this.parseSwitchStatement();return{type:"SwitchExpression",discriminant:e.discriminant,cases:e.cases}}if(this.match(s.NUMBER)){let e=this.previous();return this.withLocation({type:"Literal",value:Number(e.value),raw:e.value,kind:"number"},e)}if(this.match(s.STRING)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"string"},e)}if(this.match(s.BOOLEAN)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value==="true",raw:e.value,kind:"boolean"},e)}if(this.match(s.NA)){let e=this.previous();return this.withLocation({type:"Literal",value:null,raw:"na",kind:"na"},e)}if(this.match(s.COLOR)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"color"},e)}if(this.match(s.IDENTIFIER)){let e=this.previous();return this.withLocation({type:"Identifier",name:e.value},e)}if(this.match(s.LPAREN)){let e=this.parseExpression();return this.consume(s.RPAREN,"Expected ) after expression."),e}if(this.match(s.LBRACKET)){let e=this.previous(),t=[];if(!this.check(s.RBRACKET))do t.push(this.parseExpression());while(this.match(s.COMMA));return this.consume(s.RBRACKET,"Expected ] after array elements."),this.withLocation({type:"ArrayExpression",elements:t},e)}throw this.error(this.peek(),"Expect expression.")}parseIfExpression(){let e=[],t=this.parseExpression(),a=this.parseIfExpressionConsequent();for(e.push({type:"SwitchCase",test:t,consequent:a});this.check(s.KEYWORD)&&this.peek().value==="else";){if(this.advance(),this.check(s.KEYWORD)&&this.peek().value==="if"){this.advance();let v=this.parseExpression(),S=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:v,consequent:S});continue}let d=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:null,consequent:d});break}return{type:"SwitchExpression",discriminant:void 0,cases:e}}parseIfExpressionConsequent(){return this.match(s.NEWLINE)?this.parseBlock():this.parseExpression()}isFunctionDeclaration(){let e=this.current+1;if(this.tokens[e].type!==s.LPAREN)return!1;for(;e<this.tokens.length&&this.tokens[e].type!==s.RPAREN;)e++;return e>=this.tokens.length?!1:(e++,this.tokens[e]?.value==="=>")}};var He=1e6;function Ke(e){if(e.length>1e6)throw new Error(`Input too large: ${e.length} characters exceeds maximum of ${He}`)}function ve(e){return Ke(e),new Xt(new Kt(e).tokenize()).parse()}var Y=()=>{throw Error("Unsupported or invalid Pine subset syntax")},Qt=new Map([["or",1],["and",2],["==",3],["!=",3],[">",4],["<",4],[">=",4],["<=",4],["+",5],["-",5],["*",6],["/",6],["%",6]]),se=e=>({type:"Identifier",name:e}),Ce=(e,t)=>({type:"Literal",value:e,kind:t}),Re=/[ \t]+|\/\/[^\n]*|\n|[A-Za-z_][A-Za-z0-9_]*|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|"(?:[^"\\\n]|\\["\\])*"|'(?:[^'\\\n]|\\['\\])*'|=>|:=|==|!=|>=|<=|[()+*/%.,?=:<>\[\]-]/gy;function en(e){let t=0,a=!0,d=0,v=[];for(;t<e.length;){Re.lastIndex=t;let S=Re.exec(e);S||Y();let w=S[0];if(t=Re.lastIndex,/^[ \t]/.test(w)){a&&(d+=w.replace(/\t/g,"    ").length);continue}if(!w.startsWith("//")){if(w===`
`){v.push(w),a=!0,d=0;continue}a&&(d&&v.push("INDENT:"+d),a=!1),v.push(w),v.length>4096&&Y()}}return v}function tn(e){let t=en(e),a=[],d=0,v=0,S=()=>t[d],w=()=>t[d++],B=_=>S()===_&&(++d,!0),T=_=>{B(_)||Y()},q=_=>typeof _=="string"&&/^[A-Za-z_][A-Za-z0-9_]*$/.test(_)&&!["if","for","while","switch","var","varip","let","const","import","export","type","method","return","and","or","not","true","false","na"].includes(_);function ue(){let _=w();if(_==="("){let y=D();return T(")"),y}if(["not","+","-"].includes(_))return{type:"UnaryExpression",operator:_,argument:D(7),prefix:!0};if(_==="true"||_==="false")return Ce(_==="true","boolean");if(_==="na"&&S()!=="(")return Ce(null,"na");if(_==="na"&&S()==="(")return se(_);if(typeof _=="string"&&/^(?:\d|\.\d)/.test(_)){let y=Number(_);return Number.isFinite(y)||Y(),Ce(y,"number")}if(typeof _=="string"&&/^["']/.test(_))return Ce(_.slice(1,-1).replace(/\\(["'\\])/g,"$1"),"string");if(q(_))return se(_);Y()}function D(_=0){++v>40&&Y();let y=ue();for(;;){if(B(".")){let J=w();q(J)||Y(),y={type:"MemberExpression",object:y,property:se(J),computed:!1};continue}if(B("[")){let J=D();T("]"),y={type:"MemberExpression",object:y,property:J,computed:!0};continue}let F;if(y.type==="MemberExpression"&&!y.computed&&["array","matrix","map"].includes(y.object.name)&&y.property.name==="new"&&S()==="<"){w();let J=y.object.name==="map"?["string","float"]:["float"];for(let W=0;W<J.length;W++)W&&T(","),T(J[W]);T(">"),S()!=="("&&Y(),F=J.map(W=>({type:"TypeAnnotation",name:W}))}if(B("(")){let J=[];if(!B(")"))for(;;){if(q(S())&&t[d+1]==="="){let W=se(w());T("="),J.push({type:"AssignmentExpression",operator:"=",left:W,right:D()})}else J.push(D());if(B(")"))break;T(",")}y={type:"CallExpression",callee:y,arguments:J,...F?{typeArguments:F}:{}};continue}let O=S(),ie=Qt.get(O);if(ie===void 0||ie<_)break;w(),y={type:"BinaryExpression",operator:O,left:y,right:D(ie+1)}}if(_===0&&B("?")){let F=D();T(":"),y={type:"ConditionalExpression",test:y,consequent:F,alternate:D()}}return v--,y}function ee(){T(`
`),w()!=="INDENT:4"&&Y();let y;if(S()==="array"&&t[d+1]===".")y=D(),y.type!=="CallExpression"&&Y();else{let F=w();q(F)||Y(),T(":="),y={type:"AssignmentExpression",operator:":=",left:se(F),right:D()}}return{type:"BlockStatement",body:[{type:"ExpressionStatement",expression:y}]}}for(;d<t.length;)if(!B(`
`)){if(B("type")){let _=w();q(_)||Y();let y=[];for(;S()===`
`&&t[d+1]==="INDENT:4";){w(),w(),T("float");let F=w();q(F)||Y();let O=B("=")?D():null;y.push({type:"VariableDeclaration",id:se(F),init:O,kind:"let",typeAnnotation:{type:"TypeAnnotation",name:"float"}}),y.length>8&&Y()}y.length||Y(),a.push({type:"TypeDefinition",name:_,fields:y})}else if(B("method")){let _=w();q(_)||Y(),T("(");let y=w(),F=w();(!q(y)||!q(F))&&Y(),T(")"),T("=>"),T(`
`),T("INDENT:4");let O=D();a.push({type:"FunctionDeclaration",id:se(_),params:[{...se(F),typeAnnotation:{type:"TypeAnnotation",name:y}}],body:{type:"BlockStatement",body:[{type:"ExpressionStatement",expression:O}]},isMethod:!0})}else if(B("if")){let _=D(),y=ee(),F=null;S()===`
`&&t[d+1]==="else"&&(w(),w(),F=ee()),a.push({type:"IfStatement",test:_,consequent:y,...F?{alternate:F}:{}})}else if(B("for")){let _=w();q(_)||Y(),T("=");let y=D();T("to");let F=D(),O=B("by")?D():null;a.push({type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:se(_),right:y},test:{type:"BinaryExpression",operator:"<=",left:se(_),right:F},...O?{update:O}:{},body:ee()})}else if(B("[")){let _=[];do{let y=w();q(y)||Y(),_.push(se(y)),_.length>8&&Y()}while(B(","));T("]"),T("="),a.push({type:"VariableDeclaration",id:_,init:D(),kind:"let"})}else if(S()==="float"&&q(t[d+1])&&t[d+2]==="="){w();let _=w();T("="),a.push({type:"VariableDeclaration",id:se(_),init:D(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:"float"}})}else if(S()==="array"&&t[d+1]==="<"){w(),T("<"),T("float"),T(">");let _=w();q(_)||Y(),T("="),a.push({type:"VariableDeclaration",id:se(_),init:D(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:"float"}]}})}else if(B("var")){let _;["float","int"].includes(S())?_={type:"TypeAnnotation",name:w()}:B("array")&&(T("<"),T("float"),T(">"),_={type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:"float"}]});let y=w();q(y)||Y(),T("="),a.push({type:"VariableDeclaration",id:se(y),init:D(),kind:"var",..._?{typeAnnotation:_}:{}})}else if(q(S())&&t[d+1]===":="){let _=w();T(":="),a.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:":=",left:se(_),right:D()}})}else if(q(S())&&t[d+1]==="="){let _=w();T("="),a.push({type:"VariableDeclaration",id:se(_),init:D(),kind:"let"})}else{let _=D();B("=>")?((_.type!=="CallExpression"||_.callee.type!=="Identifier"||_.arguments.some(y=>y.type!=="Identifier")||_.arguments.length>8)&&Y(),a.push({type:"FunctionDeclaration",id:_.callee,params:_.arguments,body:D()})):a.push({type:"ExpressionStatement",expression:_})}d<t.length&&T(`
`),a.length>128&&Y()}return a}function Me(e,t){let a=v=>JSON.stringify(v,(S,w)=>["loc","start","end","raw"].includes(S)?void 0:w),d=v=>Array.isArray(v)?v.map(d):v&&typeof v=="object"?Object.fromEntries(Object.keys(v).filter(S=>!["loc","start","end","raw"].includes(S)).sort().map(S=>[S,d(v[S])])):v;a(d(tn(e)))!==a(d(t.body))&&Y()}var z=Number.isFinite,Te=["open","high","low","close","volume"],p=e=>{throw Error(e)},P=e=>e?.type==="Identifier"?e.name:null,_e=e=>e?.type==="MemberExpression"&&!e.computed?P(e.object)+"."+P(e.property):null,ce=e=>P(e)||_e(e),H=e=>e?.type==="Literal"?e.value:p("Literal argument required"),me=e=>z(e)?e:NaN,Q=(e,t)=>z(e)&&z(t),we={"+":(e,t)=>Q(e,t)?e+t:NaN,"-":(e,t)=>Q(e,t)?e-t:NaN,"*":(e,t)=>Q(e,t)?e*t:NaN,"/":(e,t)=>Q(e,t)&&t!==0?e/t:NaN,"%":(e,t)=>Q(e,t)&&t!==0?e%t:NaN,">":(e,t)=>Q(e,t)&&e>t,"<":(e,t)=>Q(e,t)&&e<t,">=":(e,t)=>Q(e,t)&&e>=t,"<=":(e,t)=>Q(e,t)&&e<=t,"==":(e,t)=>(Q(e,t)||typeof e=="boolean"&&typeof t=="boolean")&&e===t,"!=":(e,t)=>(Q(e,t)||typeof e=="boolean"&&typeof t=="boolean")&&e!==t,and:(e,t)=>he(e)&&he(t),or:(e,t)=>he(e)||he(t)};function he(e){return typeof e!="boolean"&&p("Boolean condition required"),e}function Ye(e){return(!Number.isInteger(e)||e<1||e>500)&&p("Length must be an integer between 1 and 500"),e}function ye(e,t,a){let d=[],v=[],S=NaN;for(let w of e){if(z(w)){if(v.push(w),v.length>t&&v.shift(),a==="ema"&&z(S))S+=2/(t+1)*(w-S);else if(a==="rma"&&z(S))S+=(w-S)/t;else if(v.length===t){let B=v.reduce((T,q)=>T+q,0)/t;["sma","rma","ema"].includes(a)&&(S=B),a==="wma"&&(S=v.reduce((T,q,ue)=>T+q*(ue+1),0)/(t*(t+1)/2)),a==="stdev"&&(S=Math.sqrt(v.reduce((T,q)=>T+(q-B)**2,0)/t))}}d.push(S)}return d}var nn=/^\/\/@version=(5|6)[ \t]*\n/;function xe(e,t,{interval:a,now:d=Date.now(),alertReplay:v=!1,contexts:S=[]}={}){(typeof e!="string"||e.length>16384||!Array.isArray(t)||t.length<1||t.length>2e3)&&p("Invalid input size");let w=e.replace(/\r\n?/g,`
`).trimStart(),B=nn.exec(w);(!B||/^\s*\/\/\s*@version\b/m.test(w.slice(B[0].length)))&&p("Pine v5 or v6 required");let T=ve(w);Me(w,T),(T?.type!=="Program"||!T.body?.length||T.body.length>128)&&p("Invalid program");let q=T.body[0]?.expression;(q?.type!=="CallExpression"||P(q.callee)!=="indicator"||typeof H(q.arguments[0])!="string")&&p("Only indicator declarations are supported");let ue=B[1]==="6",D=new Set;for(let r of q.arguments.slice(1)){let o=P(r.left);(r.type!=="AssignmentExpression"||r.operator!=="="||!["overlay","dynamic_requests"].includes(o)||D.has(o)||typeof H(r.right)!="boolean")&&p("Unsupported indicator option"),D.add(o),o==="dynamic_requests"&&(ue=H(r.right))}let ee=t.length,_=r=>Array(ee).fill(r),y=new Map;for(let r of Te)y.set(r,t.map(o=>me(o[r])));y.set("hl2",t.map(r=>(r.high+r.low)/2)),y.set("hlc3",t.map(r=>(r.high+r.low+r.close)/3)),y.set("ohlc4",t.map(r=>(r.open+r.high+r.low+r.close)/4)),y.set("bar_index",t.map((r,o)=>o));let F=r=>t.map((o,I)=>I?Math.max(o.high-o.low,Math.abs(o.high-t[I-1].close),Math.abs(o.low-t[I-1].close)):r?o.high-o.low:NaN),O=new Map,ie=[],J=[],W=new Map,ne=new Map,ae=new Map,te=new Map,X=new Map,be=new Map,oe=new Map,pe=0;function fe(r,o=0){(!r||o>24)&&p("Higher timeframe expression exceeds limit");let I=k=>fe(k,o+1);if(r.type==="Identifier"&&[...Te,"hl2","hlc3","ohlc4","bar_index"].includes(r.name))return r.name;if(r.type==="Literal"&&z(r.value)&&typeof r.value=="number")return String(r.value);if(r.type==="UnaryExpression"&&["+","-"].includes(r.operator))return"("+r.operator+I(r.argument)+")";if(r.type==="BinaryExpression"&&["+","-","*","/","%"].includes(r.operator))return"("+I(r.left)+r.operator+I(r.right)+")";if(r.type==="MemberExpression"&&r.computed&&Number.isInteger(H(r.property))&&r.property.value>=0&&r.property.value<=2e3)return"("+I(r.object)+")["+r.property.value+"]";if(r.type==="CallExpression"&&["ta.sma","ta.ema","ta.rma","ta.wma","ta.stdev","ta.rsi","ta.change","ta.atr","ta.roc","ta.cci","ta.highest","ta.lowest","ta.stoch","ta.vwma","ta.variance","ta.dev","ta.linreg","ta.mom","ta.cum","math.sum","math.abs","math.sqrt","math.log","math.min","math.max","math.avg","math.pow","nz"].includes(ce(r.callee)))return ce(r.callee)+"("+r.arguments.map(I).join(",")+")";p("Unsupported higher timeframe expression; use numeric OHLCV and supported TA")}function Ae(r,o){(!Number.isSafeInteger(a)||a<=0||r<=a||r%a||t.some((x,u)=>x.openTime%a||u&&x.openTime!==t[u-1].openTime+a))&&p("Higher timeframe requires aligned continuous base bars and a larger divisible interval");let I=fe(o),k=r+":"+I;if(O.has(k))return O.get(k);let R=null,b=[],M=[];for(let x of t){let u=x.openTime,f=Math.floor(u/r)*r;!R||R.openTime!==f?R={openTime:f,first:u,open:x.open,high:x.high,low:x.low,close:x.close,volume:x.volume}:(R.high=Math.max(R.high,x.high),R.low=Math.min(R.low,x.low),R.close=x.close,R.volume+=x.volume),R.first===f&&u+a===f+r&&u+a<=d&&b.push({...R}),M.push(b.length-1)}let m=b.length?xe("//@version="+B[1]+`
indicator("Higher context")
plot(`+I+")",b,{interval:r,now:d}).plots[0].points.map(x=>x.value===null?NaN:x.value):[],V=M.map(x=>x<0?NaN:m[x]);return O.set(k,V),V}function Ee(r,o,I){(!Number.isSafeInteger(a)||a<=0||o<a||o%a||t.some(f=>f.openTime%a))&&p("Unsupported external timeframe alignment");let k=S.filter(f=>f.symbol===r&&f.interval===o);k.length!==1&&p("External market context not supplied");let R=k[0].candles;(!Array.isArray(R)||!R.length||R.length>2e3||R.some((f,N)=>!Number.isSafeInteger(f.openTime)||f.openTime%o||N&&f.openTime!==R[N-1].openTime+o||Te.some(g=>!z(f[g]))))&&p("Invalid external market context");let b=fe(I),M="external:"+JSON.stringify([r,o,b]);if(O.has(M))return O.get(M);let m=R.filter(f=>f.openTime+o<=d),V=m.length?xe("//@version="+B[1]+`
indicator("External context")
plot(`+b+")",m,{interval:o,now:d}).plots[0].points.map(f=>f.value===null?NaN:f.value):[],x=-1,u=t.map(f=>{let N=Math.min(d,f.openTime+a);for(;x+1<m.length&&m[x+1].openTime+o<=N;)x++;return x<0||N>=m[x].openTime+2*o?NaN:V[x]});return O.set(M,u),u}function Z(r,o,I=0){if((I>12||!r)&&p("Context selector complexity exceeded"),o==="symbol"&&_e(r)==="syminfo.tickerid")return _(null);if(r.type==="Literal"&&typeof r.value=="string"&&r.value.length<=120&&r.value)return _(r.value);if(r.type==="Identifier"&&oe.has(r.name)){let k=oe.get(r.name);return k.kind!==o&&p("Wrong context input type"),_(k.value)}if(r.type==="ConditionalExpression"&&ue){let k=K(r.test,{stateful:!1}),R=Z(r.consequent,o,I+1),b=Z(r.alternate,o,I+1);return k.map((M,m)=>he(M)?R[m]:b[m])}p("Unsupported context selector")}let le=0;function K(r,{stateful:o=!0,depth:I=0,scope:k=y,funcs:R=W}={}){(!r||++le>512||I>32)&&p("Unsupported expression complexity");let b=(n,i=o)=>K(n,{stateful:i,depth:I+1,scope:k,funcs:R});if(r.type==="Literal"){if(r.kind==="na")return _(NaN);if(typeof r.value=="number"&&z(r.value)||typeof r.value=="boolean")return _(r.value);p("Unsupported literal")}if(r.type==="Identifier")return k.has(r.name)||p("Unknown identifier: "+r.name),k.get(r.name);if(r.type==="MemberExpression"&&!r.computed){let n=X.get(P(r.object));if(n&&k===y){let c=n.fields.get(P(r.property));return c||p("Unknown object field"),c}let i=k.get(P(r.object)+"."+P(r.property));if(i)return i}if(_e(r)==="ta.tr")return o||p("Conditionally evaluated TA unsupported"),F(!1);if(r.type==="MemberExpression"&&r.computed){let n=H(r.property);(!Number.isInteger(n)||n<0||n>2e3)&&p("Only literal history offsets supported");let i=b(r.object);return i.map((c,l)=>l>=n?i[l-n]:NaN)}if(r.type==="UnaryExpression"){let n=b(r.argument);if(r.operator==="-")return n.map(i=>-me(i));if(r.operator==="+")return n.map(me);if(r.operator==="not")return n.map(i=>!he(i));p("Unsupported unary operator")}if(r.type==="BinaryExpression"){Object.hasOwn(we,r.operator)||p("Unsupported operator");let n=b(r.left),i=b(r.right,!["and","or"].includes(r.operator)&&o);return n.map((c,l)=>we[r.operator](c,i[l]))}if(r.type==="ConditionalExpression"){let n=b(r.test),i=b(r.consequent,!1),c=b(r.alternate,!1);return n.map((l,h)=>he(l)?i[h]:c[h])}r.type!=="CallExpression"&&p("Unsupported expression "+r.type);let M=ce(r.callee),m=r.arguments;if(r.callee?.type==="MemberExpression"&&!r.callee.computed&&X.has(P(r.callee.object))){(k!==y||m.length)&&p("Unsupported object method arguments");let n=X.get(P(r.callee.object)),i=be.get(n.type+"."+P(r.callee.property));i||p("Unknown numeric object method");let c=new Map(i.scope);for(let[l,h]of n.fields)c.set(i.receiver+"."+l,h);return K(i.body,{stateful:o,depth:I+1,scope:c,funcs:i.funcs})}if(R.has(M)){let n=R.get(M);m.length!==n.params.length&&p("Function argument count mismatch");let i=m.map(l=>b(l)),c=new Map(n.scope);return n.params.forEach((l,h)=>c.set(l,i[h])),K(n.body,{stateful:o,depth:I+1,scope:c,funcs:n.funcs})}if(M==="request.security"){let n={1:6e4,5:3e5,15:9e5,30:18e5,60:36e5,240:144e5,D:864e5,"1D":864e5};(!o||k!==y||m.length!==3)&&p("Only explicit offline numeric contexts with default lookahead_off are supported");let i=Z(m[0],"symbol"),c=Z(m[1],"timeframe"),l=new Map;return i.map((h,A)=>{let C=c[A];Object.hasOwn(n,C)||p("Unsupported context timeframe");let $=JSON.stringify([h,C]);if(!l.has($)){l.size>=4&&p("Context selector exceeds four contexts");let j=n[C];l.set($,h===null?Ae(j,m[2]):Ee(h,j,m[2]))}return l.get($)[A]})}if(M?.startsWith("map.")||M?.startsWith("matrix.")){(!o||k!==y)&&p("Collection reads require unconditional top-level evaluation");let n=ae.get(P(m[0])),[i,c]=M.split(".");if((!n||n.ns!==i)&&p("Unknown collection"),i==="map"){if(c==="size"&&m.length===1)return n.snapshots.map(h=>h.size);(!["get","contains"].includes(c)||m.length!==2)&&p("Unsupported map read");let l=H(m[1]);return(typeof l!="string"||l.length>120)&&p("Map key must be a bounded string literal"),n.snapshots.map(h=>c==="contains"?h.has(l):h.get(l)??NaN)}if(c==="rows"&&m.length===1)return _(n.rows);if(c==="columns"&&m.length===1)return _(n.cols);if(c==="get"&&m.length===3){let l=b(m[1]),h=b(m[2]);return n.snapshots.map((A,C)=>{let $=l[C],j=h[C];return(!Number.isSafeInteger($)||!Number.isSafeInteger(j)||$<0||$>=n.rows||j<0||j>=n.cols)&&p("Matrix index out of bounds"),A[$*n.cols+j]})}if(["sum","avg","min","max"].includes(c)&&m.length===1)return n.snapshots.map(l=>{let h=l.filter(z);if(!h.length)return NaN;if(c==="min"||c==="max")return Math[c](...h);let A=h.reduce((C,$)=>C+$,0);return c==="avg"?A/h.length:A});p("Unsupported matrix read")}if(M?.startsWith("array.")){(!o||k!==y)&&p("Array reads require unconditional top-level evaluation");let n=ne.get(P(m[0])),i=M.slice(6);n||p("Unknown numeric array");let c=i==="get"&&m.length===2?b(m[1]):null;return!c&&(m.length!==1||!["size","sum","avg","min","max","first","last"].includes(i))&&p("Unsupported numeric array read"),n.map((l,h)=>{if(i==="size")return l.length;if(i==="get"){let C=c[h];return(!Number.isSafeInteger(C)||C<0||C>=l.length)&&p("Array index out of bounds"),l[C]}if(i==="first"||i==="last")return l.length||p("Empty array access"),i==="first"?l[0]:l.at(-1);let A=l.filter(z);if(!A.length)return NaN;if(i==="sum"||i==="avg"){let C=A.reduce(($,j)=>$+j,0);return i==="sum"?C:C/A.length}return i==="min"?Math.min(...A):Math.max(...A)})}if(M==="input.source"){let n=P(m[0]);if((![...Te,"hl2","hlc3","ohlc4"].includes(n)||m.length>2)&&p("Input source requires a built-in OHLCV source"),m.length===2){let c=m[1];typeof H(c.type==="AssignmentExpression"&&c.operator==="="&&P(c.left)==="title"?c.right:c)!="string"&&p("Invalid input source title")}return y.get(n)}if(["input.int","input.float","input.bool"].includes(M)){let n=H(m[0]);(M==="input.bool"?typeof n!="boolean":!z(n)||M==="input.int"&&!Number.isInteger(n))&&p("Invalid input default");let i=new Set;for(let c of m.slice(1)){if(c.type==="Literal"&&typeof c.value=="string"&&!i.has("title")){i.add("title");continue}(c.type!=="AssignmentExpression"||c.operator!=="=")&&p("Unsupported input option");let l=P(c.left),h=H(c.right);(i.has(l)||!["title","minval","maxval","step"].includes(l)||(l==="title"?typeof h!="string":!z(h)))&&p("Unsupported input option"),i.add(l),(l==="minval"&&n<h||l==="maxval"&&n>h||l==="step"&&h<=0)&&p("Invalid input range")}return _(n)}if(M==="na"&&m.length===1)return b(m[0]).map(n=>typeof n=="number"&&!z(n));if(M==="nz"&&(m.length===1||m.length===2)){let n=b(m[0]),i=m.length===2?b(m[1]):_(0);return n.map((c,l)=>z(c)?c:me(i[l]))}let V={abs:Math.abs,sqrt:Math.sqrt,log:Math.log,log10:Math.log10,exp:Math.exp,ceil:Math.ceil,floor:Math.floor,round:Math.round,sign:Math.sign,sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan};if(M?.startsWith("math.")&&Object.hasOwn(V,M.slice(5))&&m.length===1)return b(m[0]).map(n=>me(V[M.slice(5)](me(n))));if(["math.min","math.max","math.avg","math.pow"].includes(M)){(m.length<2||m.length>16||M==="math.pow"&&m.length!==2)&&p("Invalid math argument count");let n=m.map(i=>b(i));return Array.from({length:ee},(i,c)=>{let l=n.map(h=>me(h[c]));return l.every(z)?me(M==="math.avg"?l.reduce((h,A)=>h+A,0)/l.length:Math[M.slice(5)](...l)):NaN})}(!M?.startsWith("ta.")&&M!=="math.sum"||!o)&&p("Unsupported or conditionally evaluated call: "+M);let x=M.slice(M==="math.sum"?5:3);if(["cross","crossover","crossunder"].includes(x)&&m.length===2){let n=b(m[0]),i=b(m[1]);return n.map((c,l)=>l>0&&Q(c,i[l])&&Q(n[l-1],i[l-1])&&(x!=="crossunder"&&c>i[l]&&n[l-1]<=i[l-1]||x!=="crossover"&&c<i[l]&&n[l-1]>=i[l-1]))}if(x==="barssince"&&m.length===1){let n=NaN;return b(m[0]).map(i=>(n=he(i)?0:n+1,n))}if(x==="valuewhen"&&m.length===3){let n=H(m[2]);(!Number.isSafeInteger(n)||n<0||n>499)&&p("Valuewhen requires bounded literal occurrence");let i=b(m[0]),c=b(m[1]),l=[];return i.map((h,A)=>(he(h)&&(l.push(me(c[A])),l.length>n+1&&l.shift()),l.length>n?l[l.length-1-n]:NaN))}function u(n){let i=b(n),c=Ye(i[0]);return i.every(l=>l===c)||p("Dynamic length unsupported"),c}if(x==="atr"&&m.length===1)return ye(F(!0),u(m[0]),"rma");if(x==="tr"&&m.length===1){let n=H(m[0]);return typeof n!="boolean"&&p("True range requires literal boolean"),F(n)}if(x==="cum"&&m.length===1){let n=b(m[0]),i=0,c=n.findIndex(z);return c>=0&&n.slice(c).some(l=>!z(l))&&p("Cumulative source contains internal NA"),n.map(l=>z(l)?i+=l:NaN)}function f(n,i,c){let l=n.findIndex(z);return l>=0&&n.slice(l).some(h=>!z(h))&&p("Window source contains internal NA"),n.map((h,A)=>{if(A+1<i)return NaN;let C=n.slice(A+1-i,A+1);return C.every(z)?c(C,A):NaN})}if(x==="stoch"&&m.length===4){let n=b(m[0]),i=b(m[1]),c=b(m[2]),l=u(m[3]),h=f(i,l,C=>Math.max(...C)),A=f(c,l,C=>Math.min(...C));return n.some(C=>!z(C))&&p("Stochastic source contains NA"),n.map((C,$)=>Q(h[$],A[$])&&h[$]!==A[$]?100*(C-A[$])/(h[$]-A[$]):NaN)}if(x==="linreg"&&m.length===3){let n=b(m[0]),i=u(m[1]),c=H(m[2]);(i<2||!Number.isSafeInteger(c)||Math.abs(c)>500)&&p("Invalid linear regression length or offset");let l=(i-1)/2,h=i*(i*i-1)/12;return f(n,i,A=>{let C=A.reduce((j,de)=>j+de,0)/i,$=A.reduce((j,de,Ne)=>j+(Ne-l)*(de-C),0)/h;return C+$*(i-1-c-l)})}if(["highest","lowest"].includes(x)&&m.length===1)return f(y.get(x==="highest"?"high":"low"),u(m[0]),n=>x==="highest"?Math.max(...n):Math.min(...n));(!["sma","ema","rma","wma","stdev","rsi","change","roc","cci","highest","lowest","sum","variance","dev","vwma","mom"].includes(x)||m.length!==2||x==="sum"&&M!=="math.sum")&&p("Unsupported TA function: "+M);let N=b(m[0]),g=u(m[1]);if(x==="sum")return f(N,g,n=>n.reduce((i,c)=>i+c,0));if(x==="variance"||x==="dev")return f(N,g,n=>{let i=n.reduce((c,l)=>c+l,0)/g;return n.reduce((c,l)=>c+(x==="variance"?(l-i)**2:Math.abs(l-i)),0)/g});if(x==="vwma")return f(N,g,(n,i)=>{let c=t.slice(i+1-g,i+1).map(h=>h.volume),l=c.reduce((h,A)=>h+A,0);return l>0?n.reduce((h,A,C)=>h+A*c[C],0)/l:NaN});if(x==="mom")return N.map((n,i)=>i>=g&&Q(n,N[i-g])?n-N[i-g]:NaN);if(x==="change")return N.map((n,i)=>i>=g&&Q(n,N[i-g])?n-N[i-g]:NaN);if(x==="roc")return N.map((n,i)=>i>=g&&Q(n,N[i-g])&&N[i-g]!==0?100*(n/N[i-g]-1):NaN);if(x==="highest"||x==="lowest")return f(N,g,n=>x==="highest"?Math.max(...n):Math.min(...n));if(x==="cci")return f(N,g,n=>{let i=n.reduce((l,h)=>l+h,0)/g,c=n.reduce((l,h)=>l+Math.abs(h-i),0)/g;return c?(n.at(-1)-i)/(.015*c):NaN});if(x==="rsi"){let n=N.findIndex(z);n>=0&&N.slice(n).some(h=>!z(h))&&p("RSI source contains internal NA");let i=N.map((h,A)=>A&&Q(h,N[A-1])?h-N[A-1]:NaN),c=ye(i.map(h=>Math.max(h,0)),g,"rma"),l=ye(i.map(h=>Math.max(-h,0)),g,"rma");return c.map((h,A)=>Q(h,l[A])?l[A]===0?h===0?NaN:100:100-100/(1+h/l[A]):NaN)}return ye(N,g,x)}let ge=[],re=new Set(["indicator","strategy","plot","hline","color","alertcondition","na","nz","ta","math","input","request","syminfo","barmerge","array","map","matrix"]);function ke(r,o,I){let k=P(r.id),R=r.init.arguments,b=r.kind==="var";(!k||y.has(k)||W.has(k)||ne.has(k)||ae.has(k)||te.has(k)||X.has(k)||oe.has(k)||re.has(k)||r.typeAnnotation&&(r.typeAnnotation.name!=="array"||r.typeAnnotation.arguments?.length!==1||r.typeAnnotation.arguments[0].name!=="float")||ne.size>=4||R.length>2)&&p("Invalid numeric array declaration"),ce(r.init.callee)==="array.new"&&!(r.init.typeArguments?.length===1&&r.init.typeArguments[0].name==="float")&&p("Float array type required");let M=R.length?H(R[0]):0;(!Number.isSafeInteger(M)||M<0||M>512)&&p("Array initial size exceeds limit");let m=R.length===2?K(R[1]):_(NaN);m.some(N=>typeof N!="number")&&p("Float array requires numeric values");let V=[],x=I;for(;x+1<o.length;){let N=o[x+1],g=N.type==="IfStatement",n=g?N.consequent?.body?.[0]?.expression:N.expression,i=ce(n?.callee),c=n?.arguments??[];if(!i?.startsWith("array.")||P(c[0])!==k)break;let l=null;if(g){let $=N.test,j=$?.left;(N.alternate||N.consequent.body.length!==1||$?.type!=="BinaryExpression"||![">",">=","<","<=","==","!="].includes($.operator)||ce(j?.callee)!=="array.size"||j.arguments.length!==1||P(j.arguments[0])!==k)&&p("Unsupported array mutation condition");let de=K($.right);de.some(Ne=>!Number.isSafeInteger(Ne)||Ne<0||Ne>512)&&p("Array condition bound"),l=(Ne,Xe)=>we[$.operator](Ne.length,de[Xe])}let h=i.slice(6),A={push:2,unshift:2,pop:1,shift:1,clear:1,set:3,remove:2,insert:3,reverse:1};(!Object.hasOwn(A,h)||c.length!==A[h]||V.length>=16)&&p("Unsupported array mutation");let C=c.slice(1).map($=>K($));C.some($=>$.some(j=>typeof j!="number"))&&p("Float array requires numeric arguments"),V.push({kind:h,inputs:C,condition:l}),x++}let u=[],f=[];for(let N=0;N<ee;N++){(!b||N===0)&&(u=Array(M).fill(m[N]));for(let{kind:g,inputs:n,condition:i}of V){if(i&&!i(u,N))continue;let c=n[0]?.[N],l=n[1]?.[N];["set","remove","insert"].includes(g)&&(!Number.isSafeInteger(c)||c<0||c>u.length||g!=="insert"&&c===u.length)&&p("Array index out of bounds"),(g==="pop"||g==="shift")&&!u.length&&p("Empty array access"),g==="push"?u.push(c):g==="unshift"?u.unshift(c):g==="pop"?u.pop():g==="shift"?u.shift():g==="clear"?u.length=0:g==="set"?u[c]=l:g==="remove"?u.splice(c,1):g==="insert"?u.splice(c,0,l):g==="reverse"&&u.reverse(),u.length>512&&p("Array capacity exceeded")}pe+=u.length,pe>262144&&p("Array history budget exceeded"),f.push(u.slice())}return ne.set(k,f),x}function E(r,o,I){let k=P(r.id),R=r.init,b=ce(R.callee).split(".")[0],M=R.arguments,m=R.typeArguments?.map(i=>i.name).join(",");(!k||y.has(k)||W.has(k)||ne.has(k)||ae.has(k)||te.has(k)||X.has(k)||oe.has(k)||re.has(k)||r.typeAnnotation||ae.size>=4||m!==(b==="map"?"string,float":"float"))&&p("Unsupported collection declaration");let V=0,x=0,u=null;b==="map"?M.length&&p("Map constructor takes no arguments"):((M.length<2||M.length>3)&&p("Matrix constructor requires dimensions"),V=H(M[0]),x=H(M[1]),(![V,x].every(i=>Number.isSafeInteger(i)&&i>=1&&i<=32)||V*x>512)&&p("Matrix shape exceeds limit"),u=M.length===3?K(M[2]):_(NaN),u.some(i=>typeof i!="number")&&p("Matrix must be numeric"));let f=I,N=[];for(;f+1<o.length;){let i=o[f+1].expression,c=ce(i?.callee),l=i?.arguments??[];if(!c?.startsWith(b+".")||P(l[0])!==k)break;let h=c.slice(b.length+1),A=b==="map"?{put:3,remove:2,clear:1}:{set:4,fill:2};(!Object.hasOwn(A,h)||l.length!==A[h]||N.length>=16)&&p("Unsupported collection mutation");let C=null,$;b==="map"&&h!=="clear"?(C=H(l[1]),(typeof C!="string"||C.length>120)&&p("Map key must be a bounded string literal"),$=l.slice(2).map(j=>K(j))):$=l.slice(1).map(j=>K(j)),$.some(j=>j.some(de=>typeof de!="number"))&&p("Collection values must be numeric"),N.push({kind:h,key:C,inputs:$}),f++}let g,n=[];for(let i=0;i<ee;i++){(r.kind!=="var"||i===0)&&(g=b==="map"?new Map:Array(V*x).fill(u[i]));for(let{kind:c,key:l,inputs:h}of N){let A=h[0]?.[i],C=h[1]?.[i],$=h[2]?.[i];b==="map"?(c==="put"?g.set(l,A):c==="remove"?g.delete(l):g.clear(),g.size>512&&p("Map capacity exceeded")):c==="fill"?g.fill(A):((!Number.isSafeInteger(A)||!Number.isSafeInteger(C)||A<0||A>=V||C<0||C>=x)&&p("Matrix index out of bounds"),g[A*x+C]=$)}pe+=b==="map"?g.size:g.length,pe>262144&&p("Collection history budget exceeded"),n.push(b==="map"?new Map(g):g.slice())}return ae.set(k,{ns:b,rows:V,cols:x,snapshots:n}),f}function L(r){let o=r.id.map(P),I=r.init,k=ce(I?.callee),R=I?.arguments??[];(o.length!==3||new Set(o).size!==3||o.some(u=>!u||y.has(u)||W.has(u)||ne.has(u)||ae.has(u)||te.has(u)||X.has(u)||oe.has(u)||re.has(u)))&&p("Invalid tuple declaration"),(I.type!=="CallExpression"||!["ta.bb","ta.macd"].includes(k)||R.length!==(k==="ta.bb"?3:4))&&p("Unsupported tuple function");let b=K(R[0]),M=u=>{let f=K(u),N=Ye(f[0]);return f.some(g=>g!==N)&&p("Dynamic length unsupported"),N},m=M(R[1]),V=b.findIndex(z);V>=0&&b.slice(V).some(u=>!z(u))&&p("Tuple source contains internal NA");let x;if(k==="ta.bb"){let u=K(R[2]),f=u[0];(!z(f)||f<=0||f>100||u.some(n=>n!==f))&&p("Invalid Bollinger multiplier");let N=ye(b,m,"sma"),g=ye(b,m,"stdev");x=[N,N.map((n,i)=>n+f*g[i]),N.map((n,i)=>n-f*g[i])]}else{let u=M(R[2]),f=M(R[3]);u<=m&&p("MACD requires slow length above fast length");let N=ye(b,m,"ema"),g=ye(b,u,"ema"),n=N.map((c,l)=>c-g[l]),i=ye(n,f,"ema");x=[n,i,n.map((c,l)=>c-i[l])]}o.forEach((u,f)=>y.set(u,x[f]))}function U(r,o){let I=P(r.id),k=r.kind==="var",R=r.init?.kind==="na"&&k&&r.typeAnnotation?.name==="float",b=R?NaN:H(r.init);(!I||y.has(I)||W.has(I)||ne.has(I)||ae.has(I)||te.has(I)||X.has(I)||oe.has(I)||re.has(I)||!z(b)&&!R||r.typeAnnotation&&r.typeAnnotation.name!=="float")&&p("Invalid numeric accumulator");let M=0,m=null;if(o?.type==="ForStatement"){let n=P(o.init.left),i=H(o.init.right),c=H(o.test.right),l=o.update?H(o.update):1;(k||!n||n===I||y.has(n)||W.has(n)||re.has(n)||P(o.test.left)!==n||o.test.operator!=="<="||![i,c,l].every(Number.isSafeInteger)||i<0||c<i||c>499||l<1||l>500||Math.floor((c-i)/l)+1>128)&&p("Only bounded ascending literal loops on a per-bar accumulator supported"),m={variable:n,start:i,end:c,step:l}}function V(n,i=0){if((!n||++M>128||i>24)&&p("Accumulator expression exceeds limit"),n.type==="Identifier"&&n.name===I)return(c,l)=>l;if(n.type==="Identifier"&&n.name===m?.variable)return(c,l,h)=>h;if(n.type==="Identifier"&&y.has(n.name)){let c=y.get(n.name);return l=>c[l]}if(n.type==="Literal"&&(z(n.value)||typeof n.value=="boolean"))return()=>n.value;if(n.type==="Literal"&&n.kind==="na")return()=>NaN;if(n.type==="MemberExpression"&&n.computed){let c=P(n.object),l=m&&P(n.property)===m.variable,h=l?null:H(n.property);if(!l&&(!Number.isInteger(h)||h<0||h>2e3)&&p("Invalid accumulator history"),c===I)return(!k||l||h<1)&&p("Only positive literal persistent-state history supported"),(C,$,j,de)=>C>=h?de[C-h]:NaN;y.has(c)||p("Unknown history series");let A=y.get(c);return(C,$,j)=>{let de=l?j:h;return C>=de?A[C-de]:NaN}}if(n.type==="BinaryExpression"&&Object.hasOwn(we,n.operator)){let c=V(n.left,i+1),l=V(n.right,i+1);return(h,A,C,$)=>we[n.operator](c(h,A,C,$),l(h,A,C,$))}if(n.type==="ConditionalExpression"){let c=V(n.test,i+1),l=V(n.consequent,i+1),h=V(n.alternate,i+1);return(A,C,$,j)=>he(c(A,C,$,j))?l(A,C,$,j):h(A,C,$,j)}if(n.type==="UnaryExpression"&&["-","+","not"].includes(n.operator)){let c=V(n.argument,i+1);return(l,h,A,C)=>{let $=c(l,h,A,C);return n.operator==="not"?!he($):n.operator==="-"?-me($):me($)}}if(n.type==="CallExpression"&&P(n.callee)==="na"&&n.arguments.length===1){let c=V(n.arguments[0],i+1);return(l,h,A,C)=>{let $=c(l,h,A,C);return typeof $=="number"&&!z($)}}if(n.type==="CallExpression"&&P(n.callee)==="nz"&&[1,2].includes(n.arguments.length)){let c=V(n.arguments[0],i+1),l=n.arguments.length===2?V(n.arguments[1],i+1):()=>0;return(h,A,C,$)=>{let j=c(h,A,C,$);return z(j)?j:me(l(h,A,C,$))}}p("Unsupported accumulator expression")}function x(n){let i=n?.expression;return(i?.type!=="AssignmentExpression"||i.operator!==":="||P(i.left)!==I)&&p("Accumulator assignment must target its own variable"),V(i.right)}function u(n){return(n?.type!=="BlockStatement"||n.body.length!==1)&&p("Only one accumulator assignment per block supported"),x(n.body[0])}let f;if(m)f=u(o.body);else if(k&&o?.type==="IfStatement"){let n=V(o.test),i=u(o.consequent),c=o.alternate?u(o.alternate):(l,h)=>h;f=(l,h,A,C)=>he(n(l,h,A,C))?i(l,h,A,C):c(l,h,A,C)}else k?f=x(o):p("Ordinary accumulators require a bounded loop");let N=[],g=b;for(let n=0;n<ee;n++){if(m){g=b;for(let i=m.start;i<=m.end;i+=m.step)g=f(n,g,i,N)}else g=f(n,g,0,N);typeof g!="number"&&p("Accumulator must remain numeric"),N.push(g)}y.set(I,N)}for(let r=1;r<T.body.length;r++){let V=function(u){let f=_e(u)?.split(".");if(f?.[0]==="color"&&Object.hasOwn(m,f[1]))return m[f[1]];if(u.type==="CallExpression"&&ce(u.callee)==="color.new"&&u.arguments.length===2){let N=V(u.arguments[0]),g=H(u.arguments[1]);return(N.length!==7||!z(g)||g<0||g>100)&&p("Invalid plot transparency"),N+Math.round(255*(1-g/100)).toString(16).padStart(2,"0")}p("Unsupported static plot color")},o=T.body[r];if(o.type==="VariableDeclaration"&&["input.symbol","input.timeframe"].includes(ce(o.init?.callee))){let u=P(o.id),f=o.init.arguments,N=ce(o.init.callee).slice(6);(o.kind!=="let"||o.typeAnnotation||!u||y.has(u)||W.has(u)||ne.has(u)||ae.has(u)||te.has(u)||X.has(u)||oe.has(u)||re.has(u)||f.length<1||f.length>2)&&p("Unsupported context input declaration");let g=H(f[0]);if((typeof g!="string"||!g||g.length>120)&&p("Context input requires nonempty string default"),f.length===2){let n=f[1];typeof H(n.type==="AssignmentExpression"&&n.operator==="="&&P(n.left)==="title"?n.right:n)!="string"&&p("Invalid context input title")}oe.set(u,{kind:N,value:g});continue}if(o.type==="TypeDefinition"){let u=o.name;(!u||y.has(u)||W.has(u)||ne.has(u)||ae.has(u)||te.has(u)||X.has(u)||oe.has(u)||re.has(u)||te.size>=8)&&p("Invalid numeric object type");let f=new Map;for(let N of o.fields){let g=P(N.id),n=N.init===null?NaN:H(N.init);(!g||f.has(g)||N.typeAnnotation?.name!=="float"||N.init!==null&&!z(n)&&N.init.kind!=="na")&&p("Unsupported numeric object field"),f.set(g,N.init?.kind==="na"?NaN:n)}te.set(u,f);continue}if(o.type==="FunctionDeclaration"&&o.isMethod){let u=P(o.id),f=o.params[0],N=f?.typeAnnotation?.name,g=P(f),n=N+"."+u;(!u||!te.has(N)||!g||o.params.length!==1||be.has(n)||be.size>=16||o.body?.body?.length!==1)&&p("Unsupported numeric object method"),be.set(n,{receiver:g,body:o.body.body[0].expression,scope:new Map(y),funcs:new Map(W)});continue}if(o.type==="VariableDeclaration"&&o.init?.type==="CallExpression"&&o.init.callee?.type==="MemberExpression"&&te.has(P(o.init.callee.object))){let u=P(o.init.callee.object),f=P(o.id),N=te.get(u),g=o.init.arguments;(o.kind!=="let"||o.typeAnnotation||P(o.init.callee.property)!=="new"||!f||y.has(f)||W.has(f)||ne.has(f)||ae.has(f)||te.has(f)||X.has(f)||oe.has(f)||re.has(f)||X.size>=16||g.length>N.size)&&p("Unsupported numeric object instance");let n=0,i=new Map;for(let[c,l]of N){let h=n<g.length?K(g[n]):_(l);h.some(A=>typeof A!="number")&&p("Object field requires numeric input"),i.set(c,h),n++}X.set(f,{type:u,fields:i});continue}if(o.type==="VariableDeclaration"&&["var","let"].includes(o.kind)&&["map.new","matrix.new"].includes(ce(o.init?.callee))){r=E(o,T.body,r);continue}if(o.type==="VariableDeclaration"&&["var","let"].includes(o.kind)&&["array.new_float","array.new"].includes(ce(o.init?.callee))){r=ke(o,T.body,r);continue}if(o.type==="VariableDeclaration"&&(o.kind==="var"||o.kind==="let"&&T.body[r+1]?.type==="ForStatement")){U(o,T.body[++r]);continue}if(o.type==="FunctionDeclaration"){let u=P(o.id),f=o.params.map(P);(!u||y.has(u)||W.has(u)||ne.has(u)||ae.has(u)||te.has(u)||X.has(u)||oe.has(u)||re.has(u)||W.size>=16||f.length>8||new Set(f).size!==f.length||f.some(N=>!N||re.has(N)||W.has(N)))&&p("Unsupported function declaration"),W.set(u,{params:f,body:o.body,scope:new Map(y),funcs:new Map(W)});continue}if(o.type==="VariableDeclaration"&&o.kind==="let"&&(!o.typeAnnotation||o.typeAnnotation.name==="float")){if(Array.isArray(o.id)){o.typeAnnotation&&p("Typed tuple unsupported"),L(o);continue}let u=P(o.id);(!u||y.has(u)||W.has(u)||ne.has(u)||ae.has(u)||te.has(u)||X.has(u)||oe.has(u)||re.has(u))&&p("Unsupported or duplicate declaration");let f=K(o.init);o.typeAnnotation&&f.some(N=>typeof N!="number")&&p("Float declaration requires numeric series"),y.set(u,f);continue}let I=o.expression;if(v&&o.type==="ExpressionStatement"&&I?.type==="CallExpression"&&P(I.callee)==="alertcondition"){(I.arguments.length!==3||!Number.isSafeInteger(a)||t.some(c=>c.openTime+a>d))&&p("Historical alerts require three arguments and elapsed bars");let[u,f,N]=I.arguments,g=H(f),n=H(N);(typeof g!="string"||g.length>120||typeof n!="string"||n.length>2048)&&p("Invalid historical alert text");let i=K(u);J.push({id:"alert-"+r,title:g,message:n});for(let c=0;c<ee;c++)he(i[c])&&(ie.length>=1e4&&p("Too many historical alerts"),ie.push({type:"alertcondition",id:"alert-"+r,title:g,message:n,barIndex:c,barOpen:t[c].openTime,barEndExclusive:t[c].openTime+a}));continue}let k=P(I?.callee);(o.type!=="ExpressionStatement"||I?.type!=="CallExpression"||!["plot","hline"].includes(k)||I.arguments.length<1||I.arguments.length>5)&&p("Only numeric plots and bounded horizontal lines are supported");let R="Plot "+(ge.length+1),b={},M=new Set,m={aqua:"#00BCD4",black:"#363A45",blue:"#2196F3",fuchsia:"#E040FB",gray:"#787B86",green:"#4CAF50",lime:"#00E676",maroon:"#880E4F",navy:"#311B92",olive:"#808000",orange:"#FF9800",purple:"#9C27B0",red:"#F23645",silver:"#B2B5BE",teal:"#089981",white:"#FFFFFF",yellow:"#FFEB3B"};for(let[u,f]of I.arguments.slice(1).entries()){let N=f.type==="AssignmentExpression"&&f.operator==="=",g=N?P(f.left):u===0?"title":null,n=N?f.right:f;if((!g||M.has(g))&&p("Invalid plot option"),M.add(g),g==="title")R=H(n),(typeof R!="string"||R.length>120)&&p("Unsupported plot title");else if(g==="color")b.color=V(n);else if(g==="linewidth"){let i=H(n);(!Number.isSafeInteger(i)||i<1||i>4)&&p("Unsupported plot width"),b.size=i}else g==="style"&&k==="plot"&&_e(n)==="plot.style_line"?b.style="solid":g==="linestyle"&&k==="hline"&&["hline.style_solid","hline.style_dashed","hline.style_dotted"].includes(_e(n))?(b.style=_e(n)==="hline.style_solid"?"solid":"dashed",b.style==="dashed"&&(b.dashedValue=_e(n)==="hline.style_dotted"?[1,3]:[4,4])):p("Unsupported plot option")}ge.length>=12&&p("Too many plots");let x=K(I.arguments[0]);x.some(u=>typeof u!="number")&&p("Numeric plots only"),k==="hline"&&(!z(x[0])||x.some(u=>u!==x[0]))&&p("Horizontal line must be constant"),ge.push({title:R,...Object.keys(b).length?{visual:b}:{},points:x.map((u,f)=>({timestamp:t[f].openTime,value:z(u)?u:null}))})}return!ge.length&&!v&&p("No supported plots"),{version:Number(B[1]),plots:ge,compatibility:"mit_numeric_indicator_subset",externalParity:"unverified",...v?{alertReplay:{mode:"historical_all",delivery:"none",externalParity:"unverified",conditions:J,events:ie}}:{}}}var G=e=>{throw Error(e)},Se=(e,t,a=!1)=>{let d=Number(e);return(!Number.isFinite(d)||d>t||(a?d<0:d<=0))&&G("Invalid strategy configuration"),d};var rn=e=>e?.type==="Literal"?e.value:G("Literal required");function Je(e,t,{interval:a,now:d=Date.now(),tickSize:v,advanced:S=!1}={}){(typeof e!="string"||e.length>16384||!Number.isSafeInteger(a)||a<=0||t.some((E,L)=>E.openTime+a>d||E.low<=0||L&&E.openTime!==t[L-1].openTime+a))&&G("Strategies require continuous positive elapsed candles");let w=e.replace(/\r\n?/g,`
`).trimStart(),B=w.split(`
`),T=/^\/\/@version=(5|6)[ \t]*$/.exec(B.shift());(!T||B.some(E=>/^\s*\/\/\s*@version\b/.test(E)))&&G("Pine v5/v6 required");let q=B.shift(),ue=/^strategy\(\s*"[^"\\\n]*"\s*((?:,\s*[^(),]+)*)\s*\)$/.exec(q??"");ue||G("Unsupported strategy declaration");let D={initialCapital:1e6,qty:1,commission:0,slippage:0},ee=new Set;for(let E of ue[1].split(",").slice(1)){let L=/^\s*(initial_capital|default_qty_type|default_qty_value|commission_type|commission_value|slippage)\s*=\s*(.*?)\s*$/.exec(E);(!L||ee.has(L[1]))&&G("Unsupported or duplicate strategy configuration"),ee.add(L[1]);let[U,r,o]=L;if(r==="default_qty_type"||r==="commission_type"){o!==(r==="default_qty_type"?"strategy.fixed":"strategy.commission.percent")&&G("Only fixed sizing and percent commission supported");continue}/^\d+(?:\.\d+)?$/.test(o)||G("Numeric literal required"),r==="initial_capital"&&(D.initialCapital=Se(o,1e9)),r==="default_qty_value"&&(D.qty=Se(o,1e6)),r==="commission_value"&&(D.commission=Se(o,5,!0)),r==="slippage"&&(D.slippage=Se(o,1e3,!0),(!Number.isInteger(D.slippage)||D.slippage&&!Number.isFinite(v))&&G("Slippage requires explicit tickSize"))}let _="//@version="+T[1]+`
indicator("Strategy conditions")`,y=[],F=[],O=[],ie=!1;for(let E=0;E<B.length;E++){let R=function(b){let M={};for(let m of b.split(",").slice(1)){let V=/^\s*(qty|qty_percent|limit|stop)\s*=\s*(\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*)\s*$/.exec(m);(!V||Object.hasOwn(M,V[1]))&&G("Invalid or duplicate order option");let x=V[1],u=V[2];/^[A-Za-z_]/.test(u)?(S||G("Dynamic order arguments require advanced mode"),M[x]={series:u}):M[x]=Se(u,x==="qty_percent"?100:x==="qty"?1e6:1e12)}return M},L=B[E];if(/^[ \t]*(?:\/\/.*)?$/.test(L))continue;let U=/^if (.+)$/.exec(L);if(!U){(ie||!/^[A-Za-z_][A-Za-z0-9_]*\s*=[^=]/.test(L)||/\b(?:strategy|request|alert|var)\b/.test(L))&&G("Only immutable signal definitions before order blocks supported"),y.push(L);continue}ie=!0,O.length>=(S?12:2)&&G("Strategy order statement limit");let r=B[++E]??"",o=/^(?: {4}|\t)strategy\.entry\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*strategy\.(long|short)((?:\s*,\s*(?:qty|limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(r),I=/^(?: {4}|\t)strategy\.close\(\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:qty|qty_percent)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(r),k=/^(?: {4}|\t)strategy\.exit\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*from_entry\s*=\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(r);if(o){let b=R(o[3]);(b.limit&&b.stop||!S&&(b.limit||b.stop))&&G("Unsupported entry order type"),O.push({type:"entry",id:o[1],direction:o[2]==="long"?1:-1,qty:b.qty??D.qty,limit:b.limit,stop:b.stop})}else if(I){let b=R(I[2]);(b.qty&&b.qty_percent||!S&&Object.keys(b).length)&&G("Unsupported close quantity"),O.push({type:"close",id:I[1],qty:b.qty,qty_percent:b.qty_percent})}else if(k&&S){let b=R(k[3]);!b.limit&&!b.stop&&G("Bracket requires stop or limit"),O.push({type:"exit",id:k[1],from:k[2],limit:b.limit,stop:b.stop})}else G("Unsupported order statement");F.push("plot(("+U[1]+')?1:0,"Signal '+O.length+'")')}(O.length<2||O[0].type!=="entry"||O.slice(1).some(E=>E.type==="entry"||(E.from??E.id)!==O[0].id)||O.filter(E=>E.type==="exit").length>1||!S&&O.length!==2)&&G("Expected one entry followed by matching exits");let J=ve(w),W=J.body;(W.length!==1+y.length+O.length||W[0]?.expression?.callee?.name!=="strategy")&&G("Strategy parse mismatch");for(let E=0;E<O.length;E++){let L=W[1+y.length+E],U=L?.consequent?.body?.[0]?.expression;(L?.type!=="IfStatement"||L.alternate||L.consequent.body.length!==1||U?.callee?.object?.name!=="strategy"||U.callee.property?.name!==O[E].type||rn(U.arguments[0])!==O[E].id)&&G("Strategy block parse mismatch")}let ne=[...new Set(O.flatMap(E=>["qty","qty_percent","limit","stop"].map(L=>E[L]?.series).filter(Boolean)))];ne.length+F.length>12&&G("Strategy signal and dynamic series limit");let ae=xe([_,...y,...F,...ne.map(E=>"plot("+E+")")].join(`
`),t,{interval:a,now:d}),te=ve([_,...y,...F].join(`
`));Me([_,...y,...F].join(`
`),te);let X=E=>JSON.stringify(E,(L,U)=>["loc","start","end","raw"].includes(L)?void 0:U);for(let E=0;E<y.length;E++)X(W[E+1])!==X(te.body[E+1])&&G("Strategy variable parse mismatch");for(let E=0;E<O.length;E++)X(W[1+y.length+E].test)!==X(te.body[1+y.length+E].expression.arguments[0].test)&&G("Strategy condition parse mismatch");let be=ae.plots.map(E=>E.points.map(L=>L.value));function oe(E,L){let U={...E};for(let r of["qty","qty_percent","limit","stop"])if(E[r]?.series){let o=be[O.length+ne.indexOf(E[r].series)][L];o===null&&G("Order argument unavailable on signal bar"),U[r]=Se(o,r==="qty_percent"?100:r==="qty"?1e6:1e12)}return U}let pe=O[0],fe=D.slippage*(v??0),Ae=D.commission/100;D.slippage&&t.some(E=>["open","high","low","close"].some(L=>Math.abs(E[L]/v-Math.round(E[L]/v))>1e-6))&&G("Tick grid mismatch");let Ee=[],Z=null,le=null,K=null,ge=0;function re(E,L,U){if(U.limit!==void 0&&U.stop!==void 0){(L===1&&U.limit>=U.stop||L===-1&&U.limit<=U.stop)&&G("Invalid bracket geometry");let r=re(E,L,{limit:U.limit}),o=re(E,L,{stop:U.stop});return r?.atOpen?r:o?.atOpen?o:(r&&o&&G("Ambiguous same-bar stop and limit"),r??o)}if(U.limit!==void 0){let r=U.limit;return(L===1?E.open<=r:E.open>=r)?{price:E.open,atOpen:!0}:L===1?E.low<=r?{price:r}:null:E.high>=r?{price:r}:null}if(U.stop!==void 0){let r=U.stop;return(L===1?E.open>=r:E.open<=r)?{price:E.open+L*fe,atOpen:!0}:L===1?E.high>=r?{price:r+fe}:null:E.low<=r?{price:r-fe}:null}return{price:E.open+L*fe,atOpen:!0}}function ke(E,L,U){let r=Math.abs(Z.size),o=U.qty!==void 0?Math.min(U.qty,r):U.qty_percent!==void 0?r*U.qty_percent/100:r;(L<=0||o<=0)&&G("Invalid simulated exit");let I=(Z.entry_price+L)*o*Ae,k=(L-Z.entry_price)*o*pe.direction-I;Ee.push({...Z,size:o*pe.direction,exit_id:U.id,exit_time:E.openTime,exit_price:L,commission:I,profit:k}),ge+=k;let R=r-o;R<1e-10?(Z=null,K=null):Z={...Z,size:R*pe.direction}}for(let E=0;E<t.length;E++){let L=t[E];if(le?.type==="entry"){let o=re(L,pe.direction,le);if(o){let I=o.price;(I<=0||le.qty*I*(1+Ae)>D.initialCapital+ge)&&G("Insufficient simulated capital"),Z={entry_id:pe.id,entry_time:L.openTime,entry_price:I,size:pe.direction*le.qty},le=null}}else le?.type==="close"&&(ke(L,L.open-pe.direction*fe,le),le=null);if(Z&&K){let o=re(L,-pe.direction,K);o&&ke(L,o.price,K)}let U=O.filter((o,I)=>be[I][E]===1);if(U.length>1&&G("Ambiguous simultaneous signals"),!U.length)continue;let r=oe(U[0],E);r.type==="entry"&&!Z?le=r:r.type==="close"&&Z?(K&&G("Market close with active bracket is unsupported"),le=r):r.type==="exit"&&Z&&(K=r)}return{version:Number(T[1]),plots:[],compatibility:S?"mit_advanced_order_subset":"mit_fixed_market_strategy_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT numeric strategy subset",trades:Ee,openTrades:Z?[Z]:[],pending:[...le?[le]:[],...K?[K]:[]],netProfit:ge,positionSize:Z?.size??0,configuration:D,limitations:S?["Next-bar activation; literal or signal-bar numeric order arguments, one position, partial market closes and full bracket exit","Ambiguous intrabar fills rejected; no pyramiding, reversal, liquidation or external parity","No real orders"]:["Next observed open fills, fixed size, one position, full close","No liquidation, intrabar path, reversal, limit or stop orders","No external parity or real orders"]}}}var $e={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440},sn=async e=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e))),t=>t.toString(16).padStart(2,"0")).join("");function Ze(e){if(typeof e!="string"||e.length>524288||new TextEncoder().encode(e).length>524288)throw Error("OHLCV file exceeds 512 KiB");let t=JSON.parse(e),{datasetId:a,source:d,symbol:v,timeframe:S,rows:w,tickSize:B,contexts:T}=t??{};for(let _ of[a,d,v])if(typeof _!="string"||_.length>120||!_.trim()||/[\u0000-\u001f\u007f]/.test(_))throw Error("Invalid dataset identity");if(typeof S!="string"||!Object.hasOwn($e,S)||!Array.isArray(w)||!w.length||w.length>2e3)throw Error("Invalid timeframe or row count");if(B!==void 0&&(!Number.isFinite(B)||B<1e-8||B>1e6))throw Error("Invalid tickSize");let q=$e[S]*6e4,ue,D=w.map(_=>{let{timestamp:y,open:F,high:O,low:ie,close:J,volume:W}=_??{};if(!Number.isSafeInteger(y)||y<0||y+q>864e13||ue!==void 0&&y!==ue+q||![F,O,ie,J,W].every(Number.isFinite)||O<Math.max(F,J,ie)||ie>Math.min(F,J)||W<0)throw Error("Invalid or discontinuous OHLCV");return ue=y,{openTime:y,open:F,high:O,low:ie,close:J,volume:W}}),ee=[];if(T!==void 0){if(!Array.isArray(T)||T.length>4)throw Error("Up to four explicit external contexts supported");let _=new Set;for(let y of T){if(!y||Object.hasOwn(y,"contexts"))throw Error("Nested external contexts unsupported");let F=Ze(JSON.stringify(y)),O=JSON.stringify([F.identity.symbol,F.identity.timeframe]);if(_.has(O)||F.identity.symbol===v)throw Error("Duplicate or same-symbol external context");_.add(O),ee.push({symbol:F.identity.symbol,interval:$e[F.identity.timeframe]*6e4,candles:F.candles,identity:F.identity})}}return{identity:{datasetId:a,source:d,symbol:v,timeframe:S,...B===void 0?{}:{tickSize:B},...ee.length?{contexts:ee.map(_=>_.identity)}:{}},candles:D,contexts:ee}}async function an({source:e,dataset:t,mode:a},d=()=>{}){if(a!==void 0&&!["indicator","alert-replay","strategy","advanced-strategy"].includes(a))return{parse:"not run",execution:"unavailable",error:"Unsupported Pine execution mode."};let v;try{v=Ze(t)}catch(S){return{parse:"not run",execution:"not run",error:String(S.message).slice(0,500)}}try{let S={interval:$e[v.identity.timeframe]*6e4,tickSize:v.identity.tickSize,alertReplay:a==="alert-replay",advanced:a==="advanced-strategy",contexts:v.contexts},w=["strategy","advanced-strategy"].includes(a)?Je(e,v.candles,S):xe(e,v.candles,S);return d(),{...w,parse:"passed",execution:"passed",data:{...v.identity,sha256:await sn(t),rows:v.candles.length,firstOpen:v.candles[0].openTime,lastOpen:v.candles.at(-1).openTime}}}catch(S){return{parse:"failed",execution:"not run",error:String(S.message).slice(0,500)}}}if(typeof DedicatedWorkerGlobalScope<"u"&&globalThis instanceof DedicatedWorkerGlobalScope){for(let e of["fetch","XMLHttpRequest","WebSocket","WebSocketStream","EventSource","WebTransport","RTCPeerConnection","webkitRTCPeerConnection","importScripts","Worker","SharedWorker","BroadcastChannel","indexedDB","caches"])Object.defineProperty(globalThis,e,{value:void 0,writable:!1,configurable:!1});globalThis.addEventListener("message",async({data:e,ports:[t]})=>{if(t)try{let a=await an(e,()=>t.postMessage({type:"parsed"}));t.postMessage({type:"result",result:a})}finally{t.close()}},{once:!0})}export{Ze as parseMitDataset,an as runMitIndicator};
