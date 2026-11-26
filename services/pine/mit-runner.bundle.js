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
var bt={"Std.greaterOrEqual":{stdName:"Std.greaterOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.lessOrEqual":{stdName:"Std.lessOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.equal":{stdName:"Std.equal",returnsBoolean:!0,supportsEpsilon:!0},"Std.greater":{stdName:"Std.greater",returnsBoolean:!0,supportsEpsilon:!0},"Std.less":{stdName:"Std.less",returnsBoolean:!0,supportsEpsilon:!0}},Nt={"Std.ge":{stdName:"Std.ge",returnsBoolean:!1},"Std.le":{stdName:"Std.le",returnsBoolean:!1},"Std.eq":{stdName:"Std.eq",returnsBoolean:!1},"Std.neq":{stdName:"Std.neq",returnsBoolean:!1},"Std.gt":{stdName:"Std.gt",returnsBoolean:!1},"Std.lt":{stdName:"Std.lt",returnsBoolean:!1}};({...bt,...Nt});var vt={"math.abs":{jsName:"Math.abs",isMath:!0,argCount:1,description:"Absolute value"},"math.sign":{jsName:"Math.sign",isMath:!0,argCount:1,description:"Sign of number (-1, 0, 1)"},"math.floor":{jsName:"Math.floor",isMath:!0,argCount:1,description:"Round down to nearest integer"},"math.ceil":{jsName:"Math.ceil",isMath:!0,argCount:1,description:"Round up to nearest integer"},"math.round":{jsName:"Math.round",isMath:!0,argCount:1,description:"Round to nearest integer"},"math.round_to_mintick":{jsName:"_roundToMintick",isMath:!1,argCount:1,description:"Round to minimum tick size"}},xt={"math.pow":{jsName:"Math.pow",isMath:!0,argCount:2,description:"Base raised to power"},"math.sqrt":{jsName:"Math.sqrt",isMath:!0,argCount:1,description:"Square root"},"math.exp":{jsName:"Math.exp",isMath:!0,argCount:1,description:"e raised to power"},"math.log":{jsName:"Math.log",isMath:!0,argCount:1,description:"Natural logarithm"},"math.log10":{jsName:"Math.log10",isMath:!0,argCount:1,description:"Base 10 logarithm"}},St={"math.sin":{jsName:"Math.sin",isMath:!0,argCount:1,description:"Sine (radians)"},"math.cos":{jsName:"Math.cos",isMath:!0,argCount:1,description:"Cosine (radians)"},"math.tan":{jsName:"Math.tan",isMath:!0,argCount:1,description:"Tangent (radians)"},"math.asin":{jsName:"Math.asin",isMath:!0,argCount:1,description:"Arcsine (returns radians)"},"math.acos":{jsName:"Math.acos",isMath:!0,argCount:1,description:"Arccosine (returns radians)"},"math.atan":{jsName:"Math.atan",isMath:!0,argCount:1,description:"Arctangent (returns radians)"},"math.todegrees":{jsName:"_toDegrees",isMath:!1,argCount:1,description:"Convert radians to degrees"},"math.toradians":{jsName:"_toRadians",isMath:!1,argCount:1,description:"Convert degrees to radians"}},wt={"math.max":{jsName:"Math.max",isMath:!0,minArgs:2,description:"Maximum of values"},"math.min":{jsName:"Math.min",isMath:!0,minArgs:2,description:"Minimum of values"},"math.avg":{jsName:"_avg",isMath:!1,minArgs:2,description:"Average of values"},"math.sum":{jsName:"_pineSum",isMath:!1,minArgs:1,description:"Sum of values"}},At={"math.random":{jsName:"Math.random",isMath:!0,argCount:0,description:"Random number between 0 and 1"}},ct={...vt,...xt,...St,...wt,...At};var Et={"ta.sma":{stdName:"Std.sma",needsSeries:!0,contextArg:!0,argCount:2,description:"Simple Moving Average"},"ta.ema":{stdName:"Std.ema",needsSeries:!0,contextArg:!0,argCount:2,description:"Exponential Moving Average"},"ta.wma":{stdName:"Std.wma",needsSeries:!0,contextArg:!0,argCount:2,description:"Weighted Moving Average"},"ta.rma":{stdName:"Std.rma",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Moving Average (used in RSI)"},"ta.vwma":{stdName:"Std.vwma",needsSeries:!0,contextArg:!0,argCount:2,description:"Volume-Weighted Moving Average"},"ta.swma":{stdName:"Std.swma",needsSeries:!0,contextArg:!0,argCount:1,description:"Symmetrically Weighted Moving Average (length 4)"},"ta.alma":{stdName:"Std.alma",needsSeries:!0,contextArg:!0,argCount:4,description:"Arnaud Legoux Moving Average (series, length, offset, sigma)"},"ta.hma":{stdName:"StdPlus.hma",needsSeries:!0,contextArg:!0,argCount:2,description:"Hull Moving Average"},"ta.linreg":{stdName:"Std.linreg",needsSeries:!0,contextArg:!0,argCount:3,description:"Linear Regression (series, length, offset)"},"ta.smma":{stdName:"Std.smma",needsSeries:!0,contextArg:!0,argCount:2,description:"Smoothed Moving Average (SMMA)"},"ta.sum":{stdName:"Std.sum",needsSeries:!0,contextArg:!0,argCount:2,description:"Sliding sum of last y values of x"}},kt={"ta.rsi":{stdName:"Std.rsi",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Strength Index"},"ta.stoch":{stdName:"Std.stoch",needsSeries:!1,contextArg:!0,argCount:4,description:"Stochastic (close, high, low, length)"},"ta.tsi":{stdName:"Std.tsi",needsSeries:!0,contextArg:!0,argCount:3,description:"True Strength Index (series, short, long)"},"ta.cci":{stdName:"Std.cci",needsSeries:!0,contextArg:!0,argCount:2,description:"Commodity Channel Index (source, length)"},"ta.mfi":{stdName:"Std.mfi",needsSeries:!1,contextArg:!0,argCount:2,description:"Money Flow Index (hlc3, length)"},"ta.roc":{stdName:"Std.roc",needsSeries:!0,contextArg:!0,argCount:2,description:"Rate of Change"},"ta.mom":{stdName:"StdPlus.mom",needsSeries:!0,contextArg:!0,argCount:2,description:"Momentum"},"ta.change":{stdName:"Std.change",needsSeries:!0,contextArg:!1,argCount:2,description:"Difference from n bars ago"},"ta.percentrank":{stdName:"Std.percentrank",needsSeries:!0,contextArg:!0,argCount:2,description:"Percent Rank"},"ta.wpr":{stdName:"StdPlus.wpr",needsSeries:!1,contextArg:!0,argCount:1,description:"Williams %R oscillator (-100 to 0 range)"},"ta.cmo":{stdName:"StdPlus.cmo",needsSeries:!0,contextArg:!0,argCount:2,description:"Chande Momentum Oscillator"},"ta.ao":{stdName:"StdPlus.ao",needsSeries:!1,contextArg:!0,argCount:0,description:"Awesome Oscillator (Bill Williams)"}},It={"ta.atr":{stdName:"Std.atr",needsSeries:!1,contextArg:!0,argCount:1,description:"Average True Range"},"ta.tr":{stdName:"Std.tr",needsSeries:!1,contextArg:!0,argCount:0,description:"True Range"},"ta.stdev":{stdName:"Std.stdev",needsSeries:!0,contextArg:!0,argCount:2,description:"Standard Deviation"},"ta.variance":{stdName:"Std.variance",needsSeries:!0,contextArg:!0,argCount:2,description:"Variance"},"ta.dev":{stdName:"Std.dev",needsSeries:!0,contextArg:!0,argCount:2,description:"Deviation from SMA"}},Ct={"ta.highest":{stdName:"Std.highest",needsSeries:!0,contextArg:!0,argCount:2,description:"Highest value over length bars"},"ta.lowest":{stdName:"Std.lowest",needsSeries:!0,contextArg:!0,argCount:2,description:"Lowest value over length bars"},"ta.highestbars":{stdName:"Std.highestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to highest bar"},"ta.lowestbars":{stdName:"Std.lowestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to lowest bar"},"ta.median":{stdName:"Std.median",needsSeries:!0,contextArg:!0,argCount:2,description:"Median value over length bars"},"ta.mode":{stdName:"Std.mode",needsSeries:!0,contextArg:!0,argCount:2,description:"Mode value over length bars"}},Mt={"ta.adx":{stdName:"Std.adx",needsSeries:!1,contextArg:!0,argCount:2,description:"Average Directional Index (diLength, adxSmoothing)"},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, atrPeriod)"},"ta.sar":{stdName:"Std.sar",needsSeries:!1,contextArg:!0,argCount:3,description:"Parabolic SAR (start, inc, max)"},"ta.pivothigh":{stdName:"Std.pivothigh",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot High (series, leftbars, rightbars)"},"ta.pivotlow":{stdName:"Std.pivotlow",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot Low (series, leftbars, rightbars)"}},Tt={"ta.cross":{stdName:"Std.cross",needsSeries:!1,contextArg:!0,argCount:2,description:"Two series crossed each other"},"ta.crossover":{stdName:"StdPlus.crossover",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed above second"},"ta.crossunder":{stdName:"StdPlus.crossunder",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed below second"},"ta.rising":{stdName:"Std.rising",needsSeries:!0,contextArg:!0,argCount:2,description:"Series rising for length bars"},"ta.falling":{stdName:"Std.falling",needsSeries:!0,contextArg:!0,argCount:2,description:"Series falling for length bars"}},$t={"ta.obv":{stdName:"Std.obv",needsSeries:!1,contextArg:!0,argCount:0,description:"On Balance Volume"},"ta.cum":{stdName:"Std.cum",needsSeries:!0,contextArg:!0,argCount:1,description:"Cumulative sum"},"ta.accdist":{stdName:"Std.accdist",needsSeries:!1,contextArg:!0,argCount:0,description:"Accumulation/Distribution Index"},"ta.vwap":{stdName:"StdPlus.vwap",needsSeries:!1,contextArg:!0,argCount:0,description:"Volume-Weighted Average Price"}},Rt={"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)"},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)"},"ta.bbw":{stdName:"StdPlus.bbw",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands Width"},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)"},"ta.kcw":{stdName:"StdPlus.kcw",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels Width"},"ta.donchian":{stdName:"Std.donchian",needsSeries:!1,contextArg:!0,argCount:1,description:"Donchian Channels"}},Bt={"ta.correlation":{stdName:"Std.correlation",needsSeries:!1,contextArg:!0,argCount:3,description:"Correlation coefficient (series1, series2, length)"},"ta.cov":{stdName:"Std.cov",needsSeries:!1,contextArg:!0,argCount:3,description:"Covariance (series1, series2, length)"}},Lt={"ta.barssince":{stdName:"Std.barssince",needsSeries:!1,contextArg:!0,argCount:1,description:"Bars since condition was true"},"ta.valuewhen":{stdName:"Std.valuewhen",needsSeries:!1,contextArg:!0,argCount:3,description:"Value when condition was true (condition, source, occurrence)"}},ut={"ta.macd":{stdName:"StdPlus.macd",needsSeries:!0,contextArg:!0,argCount:4,description:"MACD (series, fastLen, slowLen, signalLen)",outputCount:3,outputNames:["macdLine","signalLine","histogram"]},"ta.dmi":{stdName:"Std.dmi",needsSeries:!1,contextArg:!0,argCount:2,description:"Directional Movement Index (diLength, adxSmoothing)",outputCount:5,outputNames:["plusDI","minusDI","dx","adx","adxr"]},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, period)",outputCount:2,outputNames:["supertrend","direction"]}},pt={...Et,...kt,...It,...Ct,...Mt,...Tt,...$t,...Rt,...Bt,...Lt},Pt={year:{stdName:"Std.year",needsContext:!0,description:"Year of current bar in exchange timezone"},month:{stdName:"Std.month",needsContext:!0,description:"Month of current bar (1-12)"},weekofyear:{stdName:"Std.weekofyear",needsContext:!0,description:"Week number of year"},dayofmonth:{stdName:"Std.dayofmonth",needsContext:!0,description:"Day of month (1-31)"},dayofweek:{stdName:"Std.dayofweek",needsContext:!0,description:"Day of week (1=Sunday, 7=Saturday)"},hour:{stdName:"Std.hour",needsContext:!0,description:"Hour (0-23)"},minute:{stdName:"Std.minute",needsContext:!0,description:"Minute (0-59)"},second:{stdName:"Std.second",needsContext:!0,description:"Second (0-59)"}},Ot={"timeframe.period":{stdName:"Std.period",needsContext:!0,description:'Current resolution string (e.g., "60", "D", "W")'},"timeframe.isdwm":{stdName:"Std.isdwm",needsContext:!0,description:"Is daily, weekly, or monthly timeframe"},"timeframe.isintraday":{stdName:"Std.isintraday",needsContext:!0,description:"Is intraday timeframe"},"timeframe.isdaily":{stdName:"Std.isdaily",needsContext:!0,description:"Is daily timeframe"},"timeframe.isweekly":{stdName:"Std.isweekly",needsContext:!0,description:"Is weekly timeframe"},"timeframe.ismonthly":{stdName:"Std.ismonthly",needsContext:!0,description:"Is monthly timeframe"},"timeframe.multiplier":{stdName:"Std.interval",needsContext:!0,description:"Timeframe multiplier"}},Ft={time:{stdName:"Std.time",needsContext:!0,description:"UNIX time of current bar opening"},time_close:{stdName:"_getTimeClose",needsContext:!0,description:"UNIX time of current bar closing (calculated from bar open + timeframe)"},time_tradingday:{stdName:"_getTradingDayTime",needsContext:!0,description:"UNIX time of trading day start (midnight of the trading day)"}},Dt={"session.ismarket":{stdName:"_isMarketSession",needsContext:!0,description:"Is regular market session"},"session.ispremarket":{stdName:"_isPremarket",needsContext:!0,description:"Is premarket session"},"session.ispostmarket":{stdName:"_isPostmarket",needsContext:!0,description:"Is postmarket session"}},dt={...Pt,...Ot,...Ft,...Dt},Vt={"array.new":{stdName:"_arrayNew",description:"Create new array (Pine v6 generic, type stripped by parser)"},"array.new_line":{stdName:"_arrayNewLine",description:"Create new line array"},"array.new_box":{stdName:"_arrayNewBox",description:"Create new box array"},"array.new_label":{stdName:"_arrayNewLabel",description:"Create new label array"},"array.new_table":{stdName:"_arrayNewTable",description:"Create new table array"},"array.new_color":{stdName:"_arrayNewAny",description:"Create new color array"},"array.new_map":{stdName:"_arrayNewAny",description:"Create new map array"},"array.new_matrix":{stdName:"_arrayNewAny",description:"Create new matrix array"},"array.new_float":{stdName:"_arrayNewFloat",description:"Create new float array"},"array.new_int":{stdName:"_arrayNewInt",description:"Create new int array"},"array.new_bool":{stdName:"_arrayNewBool",description:"Create new bool array"},"array.new_string":{stdName:"_arrayNewString",description:"Create new string array"},"array.push":{stdName:"_arrayPush",description:"Add element to end"},"array.unshift":{stdName:"_arrayUnshift",description:"Add element to start"},"array.pop":{stdName:"_arrayPop",description:"Remove and return last element"},"array.shift":{stdName:"_arrayShift",description:"Remove and return first element"},"array.remove":{stdName:"_arrayRemove",description:"Remove and return element at index"},"array.get":{stdName:"_arrayGet",description:"Get element at index"},"array.set":{stdName:"_arraySet",description:"Set element at index"},"array.size":{stdName:"_arraySize",description:"Get array size"},"array.avg":{stdName:"_arrayAvg",description:"Average of array elements"},"array.sum":{stdName:"_arraySum",description:"Sum of array elements"},"array.min":{stdName:"_arrayMin",description:"Minimum element"},"array.max":{stdName:"_arrayMax",description:"Maximum element"},"array.stdev":{stdName:"_arrayStdev",description:"Standard deviation of elements"},"array.variance":{stdName:"_arrayVariance",description:"Variance of elements"},"array.sort":{stdName:"_arraySort",description:"Sort array"},"array.reverse":{stdName:"_arrayReverse",description:"Reverse array"},"array.slice":{stdName:"_arraySlice",description:"Get array slice"},"array.concat":{stdName:"_arrayConcat",description:"Concatenate arrays"},"array.copy":{stdName:"_arrayCopy",description:"Copy array"},"array.clear":{stdName:"_arrayClear",description:"Clear array"},"array.includes":{stdName:"_arrayIncludes",description:"Check if array includes value"},"array.indexof":{stdName:"_arrayIndexOf",description:"Find index of value"},"array.lastindexof":{stdName:"_arrayLastIndexOf",description:"Find last index of value"},"array.join":{stdName:"_arrayJoin",description:"Join array to string"},"array.from":{stdName:"_arrayFrom",description:"Create array from argument list"}},Ut=`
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
`,zt={"barstate.isfirst":{stdName:"(Std.n(context) === 0)",description:"Is first bar"},"barstate.islast":{stdName:"_isLastBar",description:"Is last bar"},"barstate.ishistory":{stdName:"_isHistoryBar",description:"Is historical bar (not realtime)"},"barstate.isrealtime":{stdName:"_isRealtimeBar",description:"Is realtime bar"},"barstate.isnew":{stdName:"_isNewBar",description:"Is new bar (first tick of bar)"},"barstate.isconfirmed":{stdName:"_isConfirmedBar",description:"Is bar confirmed (closed)"},"barstate.islastconfirmedhistory":{stdName:"_isLastConfirmedHistoryBar",description:"Is the last confirmed historical bar"}},Wt=`
// Bar state helpers
const _isLastBar = false; // Would need chart data to determine
const _isHistoryBar = true; // Assume history during replay
const _isRealtimeBar = false;
const _isNewBar = true; // Simplified
const _isConfirmedBar = true; // Simplified
const _isLastConfirmedHistoryBar = false; // Simplified
`,qt={"color.rgb":{stdName:"_colorRgb",description:"Create color from RGB values"},"color.new":{stdName:"_colorNew",description:"Create color with transparency"},"color.r":{stdName:"_colorR",description:"Extract red component"},"color.g":{stdName:"_colorG",description:"Extract green component"},"color.b":{stdName:"_colorB",description:"Extract blue component"},"color.t":{stdName:"_colorT",description:"Extract transparency"}},jt=`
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
`,Gt={"map.new":{stdName:"_mapNew",description:"Create new Map (Pine v6 generic, type stripped by parser)"},"map.put":{stdName:"_mapPut",description:"Set key/value (returns the map)"},"map.put_all":{stdName:"_mapPutAll",description:"Merge another map in"},"map.get":{stdName:"_mapGet",description:"Read value by key"},"map.contains":{stdName:"_mapContains",description:"Test for key presence"},"map.remove":{stdName:"_mapRemove",description:"Delete by key"},"map.size":{stdName:"_mapSize",description:"Number of entries"},"map.keys":{stdName:"_mapKeys",description:"All keys as an array"},"map.values":{stdName:"_mapValues",description:"All values as an array"},"map.clear":{stdName:"_mapClear",description:"Drop all entries"},"map.copy":{stdName:"_mapCopy",description:"Shallow copy"}};var Ht={"matrix.new":{stdName:"_matrixNew",description:"Create a new matrix"},"matrix.rows":{stdName:"_matrixRows",description:"Get row count"},"matrix.columns":{stdName:"_matrixColumns",description:"Get column count"},"matrix.get":{stdName:"_matrixGet",description:"Read a matrix cell"},"matrix.set":{stdName:"_matrixSet",description:"Write a matrix cell"},"matrix.add_row":{stdName:"_matrixAddRow",description:"Insert a row"},"matrix.remove_row":{stdName:"_matrixRemoveRow",description:"Remove a row"}};var Kt={"str.length":{stdName:"_strLength",description:"String length"},"str.contains":{stdName:"_strContains",description:"Check if string contains substring"},"str.startswith":{stdName:"_strStartsWith",description:"Check if string starts with prefix"},"str.endswith":{stdName:"_strEndsWith",description:"Check if string ends with suffix"},"str.substring":{stdName:"_strSubstring",description:"Extract substring"},"str.replace":{stdName:"_strReplace",description:"Replace first occurrence"},"str.replace_all":{stdName:"_strReplaceAll",description:"Replace all occurrences"},"str.lower":{stdName:"_strLower",description:"Convert to lowercase"},"str.upper":{stdName:"_strUpper",description:"Convert to uppercase"},"str.split":{stdName:"_strSplit",description:"Split string"},"str.format":{stdName:"_strFormat",description:"Format string with placeholders"}},Yt=`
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
`,Jt={"syminfo.ticker":{stdName:"Std.ticker",description:'Symbol ticker (e.g., "AAPL")'},"syminfo.tickerid":{stdName:"Std.tickerid",description:'Full symbol ID (e.g., "NASDAQ:AAPL")'},"syminfo.prefix":{stdName:"Std.tickerid",description:'Exchange prefix (e.g., "NASDAQ")'},"syminfo.currency":{stdName:"Std.currencyCode",description:'Currency code (e.g., "USD")'},"syminfo.basecurrency":{stdName:"Std.currencyCode",description:"Base currency for forex pairs"},"syminfo.mintick":{stdName:"_mintick",description:"Minimum tick size"},"syminfo.pointvalue":{stdName:"_pointvalue",description:"Point value"},"syminfo.timezone":{stdName:"_timezone",description:"Symbol timezone"},"syminfo.type":{stdName:"_symboltype",description:"Symbol type (stock, forex, crypto, etc.)"}},Zt=`
// Symbol info helpers
const _mintick = context.symbol.minmov / context.symbol.pricescale;
const _pointvalue = context.symbol.pointvalue || 1;
const _timezone = context.symbol.timezone || 'Etc/UTC';
const _symboltype = context.symbol.type || 'stock';
`,Xt={na:{stdName:"Std.na",description:"Check if value is NaN (returns 1 for true, 0 for false)"},nz:{stdName:"Std.nz",description:"Replace NaN with 0 or specified replacement value"},fixnan:{stdName:"Std.fixnan",description:"Replace NaN with last non-NaN value"}},Qt={ge:{stdName:"Std.ge",description:"Greater than or equal (>=)"},le:{stdName:"Std.le",description:"Less than or equal (<=)"},gt:{stdName:"Std.gt",description:"Greater than (>)"},lt:{stdName:"Std.lt",description:"Less than (<)"},eq:{stdName:"Std.eq",description:"Equal (==)"},neq:{stdName:"Std.neq",description:"Not equal (!=)"},iff:{stdName:"Std.iff",description:"Ternary if-then-else: iff(condition, thenValue, elseValue)"}},en={eps:{stdName:"Std.eps",description:"Machine epsilon (smallest difference)"},isZero:{stdName:"Std.isZero",description:"Check if value is zero or very close to zero"},toBool:{stdName:"Std.toBool",description:"Convert to boolean (0 = false, non-zero = true)"}},tn={bool:{stdName:"Std.toBool",description:"Convert to boolean"},int:{stdName:"Math.floor",description:"Convert to integer (truncate)"},float:{stdName:"Number",description:"Convert to float"},"str.tostring":{stdName:"String",description:"Convert to string"}},nn={"runtime.error":{stdName:"Std.error",description:"Display runtime error"}},rn={plot:{stdName:"Std.plot",description:"Plot series on chart"},plotshape:{stdName:"Std.plotshape",description:"Plot shape on chart"},plotchar:{stdName:"Std.plotchar",description:"Plot char on chart"},plotarrow:{stdName:"Std.plotarrow",description:"Plot arrow on chart"},bgcolor:{stdName:"Std.bgcolor",description:"Fill background color"},fill:{stdName:"Std.fill",description:"Fill area between plots"}},In=`${Zt}
${Wt}
${jt}
${Yt}
${Ut}`,sn={...Xt,...Qt,...en,...tn,...Jt,...zt,...qt,...Kt,...Vt,...Gt,...Ht,...nn,...rn};var tt=["left","top","right","bottom","border_color","border_width","border_style","extend","xloc","bgcolor","text","text_size","text_color","text_halign","text_valign","text_wrap","force_overlay","text_font_family"],nt=["x1","y1","x2","y2","xloc","extend","color","style","width","force_overlay"],rt=["x","y","text","xloc","yloc","color","style","textcolor","size","textalign","tooltip","text_font_family","force_overlay","text_formatting"],st=["line1","line2","color"],it=["position","columns","rows","bgcolor","frame_color","frame_width","border_color","border_width","force_overlay"],at=["table_id","column","row","text","width","height","text_color","text_halign","text_valign","text_size","bgcolor","tooltip","text_font_family","text_formatting"],an={box:{name:"box",functions:{new:{canonicalArgs:tt,handleFields:{left:"left",top:"top",right:"right",bottom:"bottom",border_color:"border_color",border_width:"border_width",border_style:"border_style",extend:"extend",xloc:"xloc",bgcolor:"bgcolor",text:"text",text_size:"text_size",text_color:"text_color",text_halign:"text_halign",text_valign:"text_valign",text_wrap:"text_wrap",force_overlay:"force_overlay",text_font_family:"text_font_family"},visualEventArgs:tt},delete:{canonicalArgs:["id"]},set_left:{canonicalArgs:["id","left"]},set_right:{canonicalArgs:["id","right"]},set_top:{canonicalArgs:["id","top"]},set_bottom:{canonicalArgs:["id","bottom"]},set_extend:{canonicalArgs:["id","extend"]},set_bgcolor:{canonicalArgs:["id","color"]},set_border_color:{canonicalArgs:["id","color"]},set_border_width:{canonicalArgs:["id","width"]},set_text_color:{canonicalArgs:["id","color"]},get_left:{canonicalArgs:["id"]},get_right:{canonicalArgs:["id"]},get_top:{canonicalArgs:["id"]},get_bottom:{canonicalArgs:["id"]}},constants:[]},line:{name:"line",functions:{new:{canonicalArgs:nt,handleFields:{x1:"x1",y1:"y1",x2:"x2",y2:"y2",xloc:"xloc",extend:"extend",color:"color",style:"style",width:"width",force_overlay:"force_overlay"},visualEventArgs:nt},delete:{canonicalArgs:["id"]},set_x2:{canonicalArgs:["id","x2"]},set_xy1:{canonicalArgs:["id","x","y"]},set_xy2:{canonicalArgs:["id","x","y"]},set_color:{canonicalArgs:["id","color"]},get_x2:{canonicalArgs:["id"]},get_y1:{canonicalArgs:["id"]},get_y2:{canonicalArgs:["id"]}},constants:[{name:"style_solid",value:"solid"},{name:"style_dashed",value:"dashed"},{name:"style_dotted",value:"dotted"},{name:"style_arrow_left",value:"arrow_left"},{name:"style_arrow_right",value:"arrow_right"},{name:"style_arrow_both",value:"arrow_both"}]},label:{name:"label",functions:{new:{canonicalArgs:rt,handleFields:{x:"x",y:"y",text:"text",xloc:"xloc",yloc:"yloc",color:"color",style:"style",textcolor:"textcolor",size:"size",textalign:"textalign",tooltip:"tooltip",text_font_family:"text_font_family",force_overlay:"force_overlay",text_formatting:"text_formatting"},visualEventArgs:rt},delete:{canonicalArgs:["id"]},set_text:{canonicalArgs:["id","text"]},get_text:{canonicalArgs:["id"]},set_tooltip:{canonicalArgs:["id","tooltip"]},set_textcolor:{canonicalArgs:["id","color"]},set_style:{canonicalArgs:["id","style"]},set_xy:{canonicalArgs:["id","x","y"]},set_x:{canonicalArgs:["id","x"]},set_y:{canonicalArgs:["id","y"]},get_y:{canonicalArgs:["id"]}},constants:[{name:"style_none",value:"none"},{name:"style_xcross",value:"xcross"},{name:"style_cross",value:"cross"},{name:"style_triangleup",value:"triangleup"},{name:"style_triangledown",value:"triangledown"},{name:"style_flag",value:"flag"},{name:"style_circle",value:"circle"},{name:"style_arrowup",value:"arrowup"},{name:"style_arrowdown",value:"arrowdown"},{name:"style_square",value:"square"},{name:"style_diamond",value:"diamond"},{name:"style_label_up",value:"label_up"},{name:"style_label_down",value:"label_down"},{name:"style_label_left",value:"label_left"},{name:"style_label_right",value:"label_right"},{name:"style_label_lower_left",value:"label_lower_left"},{name:"style_label_lower_right",value:"label_lower_right"},{name:"style_label_upper_left",value:"label_upper_left"},{name:"style_label_upper_right",value:"label_upper_right"},{name:"style_label_center",value:"label_center"}]},linefill:{name:"linefill",functions:{new:{canonicalArgs:st,handleFields:{line1:"line1",line2:"line2",color:"color"},visualEventArgs:st},delete:{canonicalArgs:["id"]},set_color:{canonicalArgs:["id","color"]},get_line1:{canonicalArgs:["id"]},get_line2:{canonicalArgs:["id"]}},constants:[]},table:{name:"table",functions:{new:{canonicalArgs:it,handleFields:{position:"position",columns:"columns",rows:"rows",bgcolor:"bgcolor",frame_color:"frame_color",frame_width:"frame_width",border_color:"border_color",border_width:"border_width",force_overlay:"force_overlay"},visualEventArgs:it},cell:{canonicalArgs:at,visualEventArgs:at},clear:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]},merge_cells:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]}},constants:[]}};function on(e){return an[e]}function ln(e,t){return on(e)?.functions[t]}var ot=new Map;function cn(){let e=[pt,ct,dt,sn,ut];for(let t of e)for(let[l,g]of Object.entries(t))ot.has(l)||ot.set(l,g)}cn();var un={"box.new":{colors:["border_color","bgcolor"],linewidth:"border_width"},"label.new":{colors:["color","textcolor"]},"line.new":{colors:["color"],linewidth:"width"},"linefill.new":{colors:["color"]},"table.cell":{colors:["text_color","bgcolor"]}};function pn(){let e={};for(let[t,l]of Object.entries(un)){let[g,v]=t.split("."),x=g&&v?ln(g,v)?.visualEventArgs:void 0;if(!x)continue;let I=l.colors.map(C=>x.indexOf(C)).filter(C=>C>=0),P=l.linewidth===void 0?null:x.indexOf(l.linewidth);e[t]={colorIndices:I,linewidthIndex:typeof P=="number"&&P>=0?P:null}}return e}var dn=pn(),Cn=`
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

const __DRAWING_VISUAL_STYLE_SLOTS = ${JSON.stringify(dn)};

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
`;var s=(function(e){return e.IDENTIFIER="IDENTIFIER",e.NUMBER="NUMBER",e.STRING="STRING",e.BOOLEAN="BOOLEAN",e.COLOR="COLOR",e.NA="NA",e.KEYWORD="KEYWORD",e.OPERATOR="OPERATOR",e.LPAREN="LPAREN",e.RPAREN="RPAREN",e.LBRACKET="LBRACKET",e.RBRACKET="RBRACKET",e.LBRACE="LBRACE",e.RBRACE="RBRACE",e.COMMA="COMMA",e.DOT="DOT",e.COLON="COLON",e.NEWLINE="NEWLINE",e.INDENT="INDENT",e.DEDENT="DEDENT",e.EOF="EOF",e})({}),hn=new Set(["if","else","for","while","do","switch","var","varip","const","let","return","break","continue","export","import","type","method","in"]),ht=["==","!=",">=","<=","=>",":=","+=","-=","*=","/=","%=","and","or","not","?",":","+","-","*","/","%",">","<","="],fn=ht.filter(e=>!/[a-z]/.test(e)).sort((e,t)=>t.length-e.length),mn=class{constructor(e){this.pos=0,this.line=1,this.column=1,this.indentStack=[0],this.tokens=[],this.bracketDepth=0,this.code=e.replace(/\r\n/g,`
`)}tokenize(){for(;this.pos<this.code.length;){let e=this.code[this.pos];if(e===`
`){this.handleNewline();continue}if(/\s/.test(e)){this.advance();continue}if(e==="/"){if(this.peek()==="/"&&!this.code.slice(this.pos).startsWith("//version")){this.skipLineComment();continue}if(this.peek()==="*"){this.skipBlockComment();continue}}if(/\d/.test(e)||e==="."&&/\d/.test(this.peek())){this.readNumber();continue}if(e==='"'||e==="'"){this.readString(e);continue}if(/[a-zA-Z_]/.test(e)){this.readIdentifier();continue}if(e==="#"&&/[0-9A-Fa-f]/.test(this.peek())){this.readColor();continue}if(!this.handlePunctuation(e)&&!this.handleOperator())throw new Error(`Unexpected character: '${e}' at ${this.line}:${this.column}`)}for(;this.indentStack.length>1;)this.indentStack.pop(),this.addToken(s.DEDENT,"",0);return this.addToken(s.EOF,"",0),this.tokens}advance(e=1){for(let t=0;t<e;t++)this.code[this.pos]===`
`?(this.line++,this.column=1):this.column++,this.pos++}peek(e=1){return this.code[this.pos+e]||""}addToken(e,t,l){this.tokens.push({type:e,value:t,line:this.line,column:this.column,start:this.pos,end:this.pos+l})}lastTokenIsContinuationCue(){if(this.tokens.length===0)return!1;let e=this.tokens[this.tokens.length-1];return e.type===s.COMMA||e.type===s.COLON?!0:!(e.type!==s.OPERATOR||e.value==="=>")}nextLineStartsWithContinuationCue(){let e=this.pos+1;for(;e<this.code.length&&(this.code[e]===" "||this.code[e]==="	");)e++;if(e>=this.code.length||this.code[e]===`
`||this.code[e]==="/"&&this.code[e+1]==="/")return!1;let t=this.code[e];if(t==="+"||t==="*"||t==="/"||t==="%")return!0;if(this.code.startsWith("and",e)){let l=this.code[e+3]||"";return!/[a-zA-Z0-9_]/.test(l)}if(this.code.startsWith("or",e)){let l=this.code[e+2]||"";return!/[a-zA-Z0-9_]/.test(l)}return!1}handleNewline(){if(this.bracketDepth>0||this.lastTokenIsContinuationCue()||this.nextLineStartsWithContinuationCue()){for(this.advance();this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)this.advance();return}this.addToken(s.NEWLINE,`
`,1),this.advance();let e=0;for(;this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)e+=this.code[this.pos]==="	"?4:1,this.advance();if(this.pos>=this.code.length||this.code[this.pos]===`
`||this.code[this.pos]==="/"&&this.peek()==="/")return;let t=this.indentStack[this.indentStack.length-1];if(e>t)this.indentStack.push(e),this.addToken(s.INDENT,"",0);else if(e<t){for(;this.indentStack.length>1&&e<this.indentStack[this.indentStack.length-1];)this.indentStack.pop(),this.addToken(s.DEDENT,"",0);if(e!==this.indentStack[this.indentStack.length-1])throw new Error(`Indentation error at ${this.line}:${this.column}. Expected ${this.indentStack[this.indentStack.length-1]}, got ${e}`)}}skipLineComment(){for(;this.pos<this.code.length&&this.code[this.pos]!==`
`;)this.pos++}skipBlockComment(){this.advance(),this.advance();let e=1;for(;this.pos<this.code.length&&e>0;)this.code[this.pos]==="/"&&this.peek()==="*"?(e++,this.advance(),this.advance()):this.code[this.pos]==="*"&&this.peek()==="/"?(e--,this.advance(),this.advance()):this.code[this.pos]===`
`?(this.line++,this.column=1,this.pos++):this.advance();if(e>0)throw new Error(`Unterminated block comment at ${this.line}:${this.column}`)}readNumber(){let e="",t=!1,l=this.pos;for(;this.pos<this.code.length&&(/\d/.test(this.code[this.pos])||this.code[this.pos]===".");){if(this.code[this.pos]==="."){if(t)break;t=!0}e+=this.code[this.pos],this.advance()}if(this.code[this.pos]==="e"||this.code[this.pos]==="E")for(e+=this.code[this.pos],this.advance(),(this.code[this.pos]==="+"||this.code[this.pos]==="-")&&(e+=this.code[this.pos],this.advance());this.pos<this.code.length&&/\d/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:s.NUMBER,value:e,line:this.line,column:this.column-e.length,start:l,end:this.pos})}readString(e){let t="",l=this.pos,g=this.line,v=this.column;for(this.advance();this.pos<this.code.length&&this.code[this.pos]!==e;){if(this.code[this.pos]===`
`)throw new Error(`Unterminated string literal at ${g}:${v}. String contains unescaped newline.`);if(this.code[this.pos]==="\\"){if(this.advance(),this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${g}:${v}. Unexpected end of input after escape character.`);let x=this.code[this.pos];switch(x){case"n":t+=`
`;break;case"t":t+="	";break;case"r":t+="\r";break;case"\\":t+="\\";break;case'"':t+='"';break;case"'":t+="'";break;case"0":t+="\0";break;case"b":t+="\b";break;case"f":t+="\f";break;case"v":t+="\v";break;case"u":if(this.pos+4<this.code.length){let I=this.code.slice(this.pos+1,this.pos+5);/^[0-9A-Fa-f]{4}$/.test(I)?(t+=String.fromCharCode(Number.parseInt(I,16)),this.advance(),this.advance(),this.advance(),this.advance()):t+="\\u"}else t+="\\u";break;case"x":if(this.pos+2<this.code.length){let I=this.code.slice(this.pos+1,this.pos+3);/^[0-9A-Fa-f]{2}$/.test(I)?(t+=String.fromCharCode(Number.parseInt(I,16)),this.advance(),this.advance()):t+="\\x"}else t+="\\x";break;default:t+=x}}else t+=this.code[this.pos];this.advance()}if(this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${g}:${v}. Missing closing quote.`);this.advance(),this.tokens.push({type:s.STRING,value:t,line:this.line,column:this.column-t.length-2,start:l,end:this.pos})}readIdentifier(){let e="",t=this.pos;for(;this.pos<this.code.length&&/[a-zA-Z0-9_]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();if(e==="true"||e==="false")this.tokens.push({type:s.BOOLEAN,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos});else if(e==="na"){let l=this.pos;for(;l<this.code.length&&(this.code[l]===" "||this.code[l]==="	");)l++;let g=this.code[l]==="(";this.tokens.push({type:g?s.IDENTIFIER:s.NA,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}else hn.has(e)||ht.includes(e)?["and","or","not"].includes(e)?this.tokens.push({type:s.OPERATOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:s.KEYWORD,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:s.IDENTIFIER,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}readColor(){let e="#",t=this.pos;for(this.advance();this.pos<this.code.length&&/[0-9A-Fa-f]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:s.COLOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}handlePunctuation(e){if(e===":"&&this.peek()==="=")return!1;let t={"(":s.LPAREN,")":s.RPAREN,"[":s.LBRACKET,"]":s.RBRACKET,"{":s.LBRACE,"}":s.RBRACE,",":s.COMMA,":":s.COLON,".":s.DOT};return t[e]?(e==="("||e==="["||e==="{"?this.bracketDepth++:(e===")"||e==="]"||e==="}")&&this.bracketDepth>0&&this.bracketDepth--,this.addToken(t[e],e,1),this.advance(),!0):!1}handleOperator(){for(let e of fn)if(this.code.slice(this.pos,this.pos+e.length)===e)return this.addToken(s.OPERATOR,e,e.length),this.advance(e.length),!0;return!1}},He=class extends Error{constructor(e,t,l,g){super(`[line ${t}:${l}] Error at '${g}': ${e}`),this.name="ParseError",this.line=t,this.column=l,this.tokenValue=g}},gn=1e5,lt=["int","float","bool","string","color","line","label","box","table","array","map","matrix"],yn=class{constructor(e){if(this.current=0,this.errors=[],this.recursionDepth=0,e.length>1e5)throw new Error(`Input too large: ${e.length} tokens exceeds maximum of ${gn}`);this.tokens=e}match(...e){for(let t of e)if(this.check(t))return this.advance(),!0;return!1}matchOperator(...e){return(this.check(s.OPERATOR)||this.check(s.KEYWORD))&&e.includes(this.peek().value)?(this.advance(),!0):!1}check(e){return this.isAtEnd()?!1:this.peek().type===e}advance(){return this.isAtEnd()||this.current++,this.previous()}isAtEnd(){return this.peek().type===s.EOF}peek(){return this.tokens[this.current]}peekNext(){return this.tokens[this.current+1]}previous(){return this.tokens[this.current-1]}consume(e,t){if(this.check(e))return this.advance();throw this.error(this.peek(),t)}error(e,t){return new He(t,e.line,e.column,e.value)}synchronize(){for(this.advance();!this.isAtEnd();){if(this.previous().type===s.NEWLINE)return;switch(this.peek().type){case s.KEYWORD:case s.RBRACE:case s.RPAREN:case s.RBRACKET:return}this.advance()}}checkTypeAnnotation(){if(!this.check(s.IDENTIFIER))return!1;let e=this.peek().value;return lt.includes(e)}checkTypeAnnotationWithToken(e){return lt.includes(e.value)}withLocation(e,t,l){let g=l||this.previous();return{...e,start:t.start,end:g.end,loc:{start:{line:t.line,column:t.column},end:{line:g.line,column:g.column}}}}},_n=class extends yn{parseExpression(){if(this.recursionDepth++,this.recursionDepth>500)throw this.error(this.peek(),"Maximum recursion depth (500) exceeded. Expression is too deeply nested.");try{return this.parseTernary()}finally{this.recursionDepth--}}parseTernary(){let e=this.parseLogicalOr();if(this.check(s.OPERATOR)&&this.peek().value==="?"){this.advance();let t=this.parseExpression();if(!this.match(s.COLON))throw this.error(this.peek(),"Expected : in ternary.");return{type:"ConditionalExpression",test:e,consequent:t,alternate:this.parseExpression()}}return e}parseLogicalOr(){let e=this.parseLogicalAnd();for(;this.matchOperator("or");){let l=this.parseLogicalAnd();e={type:"BinaryExpression",operator:"or",left:e,right:l}}return e}parseLogicalAnd(){let e=this.parseEquality();for(;this.matchOperator("and");){let l=this.parseEquality();e={type:"BinaryExpression",operator:"and",left:e,right:l}}return e}parseEquality(){let e=this.parseComparison();for(;this.matchOperator("==","!=");){let t=this.previous().value,l=this.parseComparison();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseComparison(){let e=this.parseTerm();for(;this.matchOperator(">","<",">=","<=");){let t=this.previous().value,l=this.parseTerm();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseTerm(){let e=this.parseFactor();for(;this.matchOperator("+","-");){let t=this.previous().value,l=this.parseFactor();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseFactor(){let e=this.parseUnary();for(;this.matchOperator("*","/","%");){let t=this.previous().value,l=this.parseUnary();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseUnary(){return this.matchOperator("not","-","+")?{type:"UnaryExpression",operator:this.previous().value,argument:this.parseUnary(),prefix:!0}:this.parseCallOrMember()}parseCallOrMember(){let e=this.parsePrimary();for(;;)if(this.match(s.LPAREN))e=this.finishCall(e);else if(this.match(s.DOT)){let t=this.consumeIdentifierLike("Expected property name after .");e={type:"MemberExpression",object:e,property:{type:"Identifier",name:t.value},computed:!1}}else if(this.match(s.LBRACKET)){let t=this.parseExpression();this.consume(s.RBRACKET,"Expected ]"),e={type:"MemberExpression",object:e,property:t,computed:!0}}else if(this.isGenericCallStart()){this.advance();let t=[];do t.push(this.parseTypeAnnotation());while(this.match(s.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.");if(this.check(s.LPAREN))this.advance(),e=this.finishCall(e,t);else throw this.error(this.peek(),"Expected ( after generic arguments.")}else break;return e}finishCall(e,t){let l=[];if(!this.check(s.RPAREN))do if((this.check(s.IDENTIFIER)||this.check(s.KEYWORD))&&this.peekNext()?.value==="="){let g=this.consumeIdentifierLike("Expected argument name.").value;this.advance();let v=this.parseExpression();l.push({type:"AssignmentExpression",operator:"=",left:{type:"Identifier",name:g},right:v})}else l.push(this.parseExpression());while(this.match(s.COMMA));return this.consume(s.RPAREN,"Expected ) after arguments."),{type:"CallExpression",callee:e,arguments:l,typeArguments:t}}consumeIdentifierLike(e){if(this.check(s.IDENTIFIER)||this.check(s.KEYWORD))return this.advance();throw this.error(this.peek(),e)}isGenericCallStart(){if(!(this.check(s.OPERATOR)&&this.peek().value==="<"))return!1;let e=this.current,t=0;for(;e<this.tokens.length;){let l=this.tokens[e];if(l.type===s.OPERATOR&&l.value==="<"){t++,e++;continue}if(l.type===s.OPERATOR&&l.value===">"){if(t--,t===0)return this.tokens[e+1]?.type===s.LPAREN;if(t<0)return!1;e++;continue}if(t>0&&!(l.type===s.IDENTIFIER||l.type===s.KEYWORD||l.type===s.COMMA||l.type===s.LBRACKET||l.type===s.RBRACKET))return!1;e++}return!1}},bn=class extends _n{parse(){return this.parseWithErrors().program}parseWithErrors(){this.errors=[];let e=[],t=5;for(;!this.isAtEnd();)if(!this.match(s.NEWLINE))try{let l=this.parseStatement();l&&e.push(l)}catch(l){if(l instanceof He)this.errors.push(l);else if(l instanceof Error){let g=this.peek();this.errors.push(new He(l.message,g.line,g.column,g.value))}this.synchronize()}return{program:{type:"Program",body:e,version:t},errors:this.errors,hasErrors:this.errors.length>0}}getErrors(){return[...this.errors]}parseStatement(){if(this.match(s.KEYWORD)){let t=this.previous().value;switch(t){case"if":return this.parseIfStatement();case"for":return this.parseForStatement();case"while":return this.parseWhileStatement();case"return":return this.parseReturnStatement();case"break":return{type:"BreakStatement"};case"continue":return{type:"ContinueStatement"};case"var":case"varip":case"const":case"let":return this.parseQualifiedDeclarationList(t);case"switch":return this.parseSwitchStatement();case"type":return this.parseTypeDefinition();case"import":return this.parseImportStatement();case"export":return this.parseExportDeclaration();case"method":return this.parseMethodDeclaration()}this.current--}if(this.check(s.IDENTIFIER)&&this.peekNext()?.type===s.LPAREN&&this.isFunctionDeclaration())return this.parseFunctionDeclaration();if(this.check(s.IDENTIFIER)||this.check(s.LBRACKET)||this.checkTypeAnnotation()){let t=this.current;try{let l=this.parseVariableOrAssignment();if(!this.check(s.COMMA))return l;let g=[l];for(;this.match(s.COMMA);)g.push(this.parseVariableOrAssignment());return{type:"BlockStatement",body:g}}catch(l){if(!(l instanceof He))throw l;this.current=t}}let e=this.parseExpression();if(this.check(s.COMMA)){let t=[{type:"ExpressionStatement",expression:e}];for(;this.match(s.COMMA);)t.push({type:"ExpressionStatement",expression:this.parseExpression()});if(this.match(s.NEWLINE)||this.check(s.DEDENT)||this.isAtEnd())return{type:"BlockStatement",body:t};throw this.error(this.peek(),"Expected newline after statement.")}if(this.match(s.NEWLINE)||this.check(s.DEDENT)||this.isAtEnd())return{type:"ExpressionStatement",expression:e};throw this.error(this.peek(),"Expected newline after statement.")}parseBlock(){for(;this.match(s.NEWLINE););this.consume(s.INDENT,"Expected indentation for block.");let e=[];for(;!this.check(s.DEDENT)&&!this.isAtEnd();){if(this.match(s.NEWLINE))continue;let t=this.parseStatement();t&&e.push(t)}return this.consume(s.DEDENT,"Expected end of block (dedent)."),{type:"BlockStatement",body:e}}parseIfStatement(){let e=this.parseExpression(),t;this.check(s.NEWLINE)?(this.advance(),t=this.parseBlock()):t=this.parseBlock();let l;return this.check(s.KEYWORD)&&this.peek().value==="else"&&(this.advance(),this.check(s.NEWLINE)?(this.advance(),l=this.parseBlock()):this.check(s.KEYWORD)&&this.peek().value==="if"?(this.advance(),l=this.parseIfStatement()):l=this.parseBlock()),{type:"IfStatement",test:e,consequent:t,alternate:l}}parseWhileStatement(){let e=this.parseExpression();return this.match(s.NEWLINE)?{type:"WhileStatement",test:e,body:this.parseBlock()}:{type:"WhileStatement",test:e,body:this.parseBlock()}}parseForStatement(){let e;if(this.match(s.LBRACKET)){let l=[];do{let x=this.consume(s.IDENTIFIER,"Expected identifier in tuple.").value;l.push({type:"Identifier",name:x})}while(this.match(s.COMMA));if(this.consume(s.RBRACKET,"Expected ]"),e=l,this.check(s.KEYWORD)&&this.peek().value==="in")this.advance();else throw this.error(this.peek(),'Expected "in" after tuple in for loop.');let g=this.parseExpression(),v;if(this.match(s.NEWLINE))v=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:e,right:g,body:v}}let t={type:"Identifier",name:this.consume(s.IDENTIFIER,"Expected variable name after for.").value};if(this.check(s.KEYWORD)&&this.peek().value==="in"){this.advance();let l=this.parseExpression(),g;if(this.match(s.NEWLINE))g=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:t,right:l,body:g}}if(this.check(s.OPERATOR)&&this.peek().value==="="){this.advance();let l=this.parseExpression(),g=this.consume(s.IDENTIFIER,'Expected "to" in for loop.');if(g.value!=="to")throw this.error(g,'Expected "to".');let v=this.parseExpression(),x;if(this.check(s.IDENTIFIER)&&this.peek().value==="by"&&(this.advance(),x=this.parseExpression()),this.match(s.NEWLINE)){let I=this.parseBlock();return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:t,right:l},test:{type:"BinaryExpression",operator:"<=",left:t,right:v},update:x,body:I}}throw this.error(this.peek(),"Expected newline before loop body.")}throw this.error(this.peek(),'Expected "=" or "in" in for loop.')}parseReturnStatement(){return this.check(s.NEWLINE)?{type:"ReturnStatement"}:{type:"ReturnStatement",argument:this.parseExpression()}}parseSwitchStatement(){let e;this.match(s.NEWLINE)||(e=this.parseExpression(),this.consume(s.NEWLINE,"Expected newline after switch discriminant.")),this.consume(s.INDENT,"Expected indentation for switch body.");let t=[];for(;!this.check(s.DEDENT)&&!this.isAtEnd();){if(this.match(s.NEWLINE))continue;let l=null;if(this.check(s.OPERATOR)&&this.peek().value==="=>")this.advance(),l=null;else{l=this.parseExpression();let v=this.consume(s.OPERATOR,"Expected => in switch case.");if(v.value!=="=>")throw this.error(v,"Expected =>")}let g;this.match(s.NEWLINE)?g=this.parseBlock():g=this.parseExpression(),t.push({type:"SwitchCase",test:l,consequent:g}),this.match(s.NEWLINE)}return this.consume(s.DEDENT,"Expected dedent after switch."),{type:"SwitchStatement",discriminant:e,cases:t}}parseTypeDefinition(){let e=this.consume(s.IDENTIFIER,"Expected type name.").value;this.consume(s.NEWLINE,"Expected newline after type name."),this.consume(s.INDENT,"Expected indentation for type fields.");let t=[];for(;!this.check(s.DEDENT)&&!this.isAtEnd();){if(this.match(s.NEWLINE))continue;let l;if(this.checkTypeAnnotation())l=this.parseTypeAnnotation();else if(this.isUserTypeFieldPrefix())for(this.advance();this.check(s.LBRACKET)&&this.peekNext()?.type===s.RBRACKET;)this.advance(),this.advance();let g=this.consume(s.IDENTIFIER,"Expected field name.").value,v=null;this.check(s.OPERATOR)&&this.peek().value==="="&&(this.advance(),v=this.parseExpression()),t.push({type:"VariableDeclaration",id:{type:"Identifier",name:g},init:v,kind:"let",typeAnnotation:l}),this.match(s.NEWLINE)}return this.consume(s.DEDENT,"Expected dedent after type definition."),{type:"TypeDefinition",name:e,fields:t}}parseFunctionDeclaration(){let e=this.consume(s.IDENTIFIER,"Expected function name.").value;this.consume(s.LPAREN,"Expected ( after function name.");let t=[];if(!this.check(s.RPAREN))do{let v;if(this.check(s.IDENTIFIER)){let I=this.peekNext();if((I?.type===s.IDENTIFIER||I?.value==="<"||this.checkTypeAnnotation())&&(this.checkTypeAnnotation()||I?.type===s.IDENTIFIER&&!["=",",",")"].includes(I.value)))try{let P=this.current;v=this.parseTypeAnnotation(),this.check(s.IDENTIFIER)||(this.current=P,v=void 0)}catch{v=void 0}}let x=this.consume(s.IDENTIFIER,"Expected parameter name.").value;t.push({type:"Identifier",name:x,typeAnnotation:v}),this.check(s.OPERATOR)&&this.peek().value==="="&&(this.advance(),this.parseExpression())}while(this.match(s.COMMA));this.consume(s.RPAREN,"Expected ) after parameters.");let l=this.consume(s.OPERATOR,"Expected =>");if(l.value!=="=>")throw this.error(l,"Expected => in function declaration.");let g;return this.match(s.NEWLINE)?g=this.parseBlock():g=this.parseExpression(),{type:"FunctionDeclaration",id:{type:"Identifier",name:e},params:t,body:g}}isUserTypeFieldPrefix(){if(!this.check(s.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===s.LBRACKET&&this.tokens[e+1]?.type===s.RBRACKET;)e+=2;return this.tokens[e]?.type===s.IDENTIFIER}isUserTypePrefix(){if(!this.check(s.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===s.LBRACKET&&this.tokens[e+1]?.type===s.RBRACKET;)e+=2;if(this.tokens[e]?.type!==s.IDENTIFIER)return!1;let t=this.tokens[e+1];return!t||t.type!==s.OPERATOR?!1:["=",":=","+=","-=","*=","/=","%="].includes(t.value)}parseVariableOrAssignment(){let e=this.tryParseLeadingTypeAnnotation(),t;if(this.match(s.LBRACKET)){let I=[];do{let P=this.consume(s.IDENTIFIER,"Expected identifier in tuple.").value;I.push({type:"Identifier",name:P})}while(this.match(s.COMMA));this.consume(s.RBRACKET,"Expected ]"),t=I}else{let I={type:"Identifier",name:this.consume(s.IDENTIFIER,"Expected identifier.").value};for(;this.match(s.DOT);){let P=this.consumeIdentifierLike("Expected property name after .").value;I={type:"MemberExpression",object:I,property:{type:"Identifier",name:P},computed:!1}}t=I}let l=this.consume(s.OPERATOR,"Expected = or :="),g=l.value,v=new Set(["+=","-=","*=","/=","%="]);if(g!=="="&&g!==":="&&!v.has(g))throw this.error(l,"Expected = or := in assignment.");let x=this.parseExpression();if(g===":="||v.has(g)||g==="="&&!Array.isArray(t)&&t.type==="MemberExpression")return{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:g===":="?":=":g==="="?"=":g,left:t,right:x}};if(!Array.isArray(t)&&t.type==="MemberExpression")throw this.error(this.peek(),"Invalid variable declaration with member expression.");return{type:"VariableDeclaration",id:t,init:x,kind:"let",typeAnnotation:e}}parseVariableDeclaration(e){let t=this.tryParseLeadingTypeAnnotation(),l=this.consume(s.IDENTIFIER,"Expected variable name.").value;this.consume(s.OPERATOR,"Expected =");let g=this.parseExpression();return{type:"VariableDeclaration",id:{type:"Identifier",name:l},init:g,kind:e,typeAnnotation:t}}parseQualifiedDeclarationList(e){let t=this.parseVariableDeclaration(e);if(!this.check(s.COMMA))return t;let l=[t];for(;this.match(s.COMMA);){let g=e;this.check(s.KEYWORD)&&["var","varip","const","let"].includes(this.peek().value)&&(g=this.advance().value),l.push(this.parseQualifiedListItem(g))}return{type:"BlockStatement",body:l}}parseQualifiedListItem(e){let t=this.tryParseLeadingTypeAnnotation(),l=this.consume(s.IDENTIFIER,"Expected variable name.").value,g=this.consume(s.OPERATOR,"Expected = or :="),v=g.value,x=new Set(["+=","-=","*=","/=","%="]);if(v!=="="&&v!==":="&&!x.has(v))throw this.error(g,"Expected = or := in assignment.");let I=this.parseExpression();return v===":="||x.has(v)?{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:v===":="?":=":v,left:{type:"Identifier",name:l},right:I}}:{type:"VariableDeclaration",id:{type:"Identifier",name:l},init:I,kind:e,typeAnnotation:t}}parseImportStatement(){let e=this.consume(s.STRING,"Expected library path string.").value,t;return(this.check(s.KEYWORD)||this.check(s.IDENTIFIER))&&this.peek().value==="as"&&(this.advance(),t=this.consume(s.IDENTIFIER,"Expected alias name.").value),{type:"ImportStatement",source:e,as:t}}parseExportDeclaration(){if(this.check(s.KEYWORD)){let e=this.peek().value;if(e==="type"){this.advance();let t=this.parseTypeDefinition();return t.export=!0,t}if(["var","varip","const","let"].includes(e)){this.advance();let t=this.parseVariableDeclaration(e);return t.export=!0,t}if(e==="method"){this.advance();let t=this.parseMethodDeclaration();return t.export=!0,t}}if(this.check(s.IDENTIFIER)&&this.peekNext()?.type===s.LPAREN&&this.isFunctionDeclaration()){let e=this.parseFunctionDeclaration();return e.export=!0,e}throw this.error(this.peek(),"Unexpected export target.")}parseMethodDeclaration(){let e=this.parseFunctionDeclaration();return e.isMethod=!0,e}parseTypeAnnotation(){let e=this.consume(s.IDENTIFIER,"Expected type name.").value,t;if(this.matchOperator("<")){t=[];do t.push(this.parseTypeAnnotation());while(this.match(s.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.")}for(;this.check(s.LBRACKET)&&this.peekNext()?.type===s.RBRACKET;)this.advance(),this.advance();return{type:"TypeAnnotation",name:e,arguments:t}}tryParseLeadingTypeAnnotation(){if(!this.checkTypeAnnotation()&&!this.isUserTypePrefix())return;let e=this.current;try{let t=this.parseTypeAnnotation();if(!this.check(s.IDENTIFIER)){this.current=e;return}return t}catch{this.current=e;return}}parsePrimary(){if(this.check(s.KEYWORD)&&this.peek().value==="if")return this.advance(),this.parseIfExpression();if(this.check(s.KEYWORD)&&this.peek().value==="switch"){this.advance();let e=this.parseSwitchStatement();return{type:"SwitchExpression",discriminant:e.discriminant,cases:e.cases}}if(this.match(s.NUMBER)){let e=this.previous();return this.withLocation({type:"Literal",value:Number(e.value),raw:e.value,kind:"number"},e)}if(this.match(s.STRING)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"string"},e)}if(this.match(s.BOOLEAN)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value==="true",raw:e.value,kind:"boolean"},e)}if(this.match(s.NA)){let e=this.previous();return this.withLocation({type:"Literal",value:null,raw:"na",kind:"na"},e)}if(this.match(s.COLOR)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"color"},e)}if(this.match(s.IDENTIFIER)){let e=this.previous();return this.withLocation({type:"Identifier",name:e.value},e)}if(this.match(s.LPAREN)){let e=this.parseExpression();return this.consume(s.RPAREN,"Expected ) after expression."),e}if(this.match(s.LBRACKET)){let e=this.previous(),t=[];if(!this.check(s.RBRACKET))do t.push(this.parseExpression());while(this.match(s.COMMA));return this.consume(s.RBRACKET,"Expected ] after array elements."),this.withLocation({type:"ArrayExpression",elements:t},e)}throw this.error(this.peek(),"Expect expression.")}parseIfExpression(){let e=[],t=this.parseExpression(),l=this.parseIfExpressionConsequent();for(e.push({type:"SwitchCase",test:t,consequent:l});this.check(s.KEYWORD)&&this.peek().value==="else";){if(this.advance(),this.check(s.KEYWORD)&&this.peek().value==="if"){this.advance();let v=this.parseExpression(),x=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:v,consequent:x});continue}let g=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:null,consequent:g});break}return{type:"SwitchExpression",discriminant:void 0,cases:e}}parseIfExpressionConsequent(){return this.match(s.NEWLINE)?this.parseBlock():this.parseExpression()}isFunctionDeclaration(){let e=this.current+1;if(this.tokens[e].type!==s.LPAREN)return!1;for(;e<this.tokens.length&&this.tokens[e].type!==s.RPAREN;)e++;return e>=this.tokens.length?!1:(e++,this.tokens[e]?.value==="=>")}};var ft=1e6;function mt(e){if(e.length>1e6)throw new Error(`Input too large: ${e.length} characters exceeds maximum of ${ft}`)}function De(e){return mt(e),new bn(new mn(e).tokenize()).parse()}var ne=()=>{throw Error("Unsupported or invalid Pine subset syntax")},Nn=new Map([["or",1],["and",2],["==",3],["!=",3],[">",4],["<",4],[">=",4],["<=",4],["+",5],["-",5],["*",6],["/",6],["%",6]]),ye=e=>({type:"Identifier",name:e}),Ke=(e,t)=>({type:"Literal",value:e,kind:t}),Xe=/[ \t]+|\/\/[^\n]*|\n|[A-Za-z_][A-Za-z0-9_]*|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|"(?:[^"\\\n]|\\["\\])*"|'(?:[^'\\\n]|\\['\\])*'|=>|:=|==|!=|>=|<=|[()+*/%.,?=:<>\[\]-]/gy;function vn(e){let t=0,l=!0,g=0,v=[];for(;t<e.length;){Xe.lastIndex=t;let x=Xe.exec(e);x||ne();let I=x[0];if(t=Xe.lastIndex,/^[ \t]/.test(I)){l&&(g+=I.replace(/\t/g,"    ").length);continue}if(!I.startsWith("//")){if(I===`
`){v.push(I),l=!0,g=0;continue}l&&(g&&v.push("INDENT:"+g),l=!1),v.push(I),v.length>4096&&ne()}}return v}function xn(e){let t=vn(e),l=[],g=0,v=0,x=()=>t[g],I=()=>t[g++],P=y=>x()===y&&(++g,!0),C=y=>{P(y)||ne()},Q=y=>typeof y=="string"&&/^[A-Za-z_][A-Za-z0-9_]*$/.test(y)&&!["if","for","while","switch","var","varip","let","const","import","export","type","method","return","and","or","not","true","false","na"].includes(y);function le(){let y=I();if(y==="("){let f=D();return C(")"),f}if(y==="["){let f=[];do f.push(D()),f.length>8&&ne();while(P(","));return C("]"),{type:"ArrayExpression",elements:f}}if(y==="switch"){let f=x()===`
`?null:D(),$=[];for(;x()===`
`&&t[g+1]==="INDENT:4";){I(),I();let j=x()==="=>"?null:D();C("=>"),$.push({type:"SwitchCase",test:j,consequent:D()}),$.length>16&&ne()}return $.length||ne(),{type:"SwitchExpression",...f?{discriminant:f}:{},cases:$}}if(["not","+","-"].includes(y))return{type:"UnaryExpression",operator:y,argument:D(7),prefix:!0};if(y==="true"||y==="false")return Ke(y==="true","boolean");if(y==="na"&&x()!=="(")return Ke(null,"na");if(y==="na"&&x()==="(")return ye(y);if(typeof y=="string"&&/^(?:\d|\.\d)/.test(y)){let f=Number(y);return Number.isFinite(f)||ne(),Ke(f,"number")}if(typeof y=="string"&&/^["']/.test(y))return Ke(y.slice(1,-1).replace(/\\(["'\\])/g,"$1"),"string");if(Q(y))return ye(y);ne()}function D(y=0){++v>40&&ne();let f=le();for(;;){if(P(".")){let G=I();Q(G)||ne(),f={type:"MemberExpression",object:f,property:ye(G),computed:!1};continue}if(P("[")){let G=D();C("]"),f={type:"MemberExpression",object:f,property:G,computed:!0};continue}let $;if(f.type==="MemberExpression"&&!f.computed&&["array","matrix","map"].includes(f.object.name)&&f.property.name==="new"&&x()==="<"){I();let G=f.object.name==="map"?["string","float"]:["float"];for(let q=0;q<G.length;q++)q&&C(","),C(G[q]);C(">"),x()!=="("&&ne(),$=G.map(q=>({type:"TypeAnnotation",name:q}))}if(P("(")){let G=[];if(!P(")"))for(;;){if(Q(x())&&t[g+1]==="="){let q=ye(I());C("="),G.push({type:"AssignmentExpression",operator:"=",left:q,right:D()})}else G.push(D());if(P(")"))break;C(",")}f={type:"CallExpression",callee:f,arguments:G,...$?{typeArguments:$}:{}};continue}let j=x(),F=Nn.get(j);if(F===void 0||F<y)break;I(),f={type:"BinaryExpression",operator:j,left:f,right:D(F+1)}}if(y===0&&P("?")){let $=D();C(":"),f={type:"ConditionalExpression",test:f,consequent:$,alternate:D()}}return v--,f}function he(y){if(y>16&&ne(),P("if")){let f=D(),$=ee(y+4),j=null,F=g;return P(`
`)&&(y===0||P("INDENT:"+y))&&P("else")?j=ee(y+4):g=F,{type:"IfStatement",test:f,consequent:$,...j?{alternate:j}:{}}}if(P("for")){let f=I();Q(f)||ne(),C("=");let $=D();C("to");let j=D(),F=P("by")?D():null;return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:ye(f),right:$},test:{type:"BinaryExpression",operator:"<=",left:ye(f),right:j},...F?{update:F}:{},body:ee(y+4)}}if(P("while"))return{type:"WhileStatement",test:D(),body:ee(y+4)};ne()}function ee(y,f=!1){y>16&&ne();let $=[];for(;x()===`
`&&t[g+1]==="INDENT:"+y;){I(),I();let j;if(["if","for","while"].includes(x())&&!f)j=he(y);else if(Q(x())&&t[g+1]===":="){let F=I();C(":="),j={type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:":=",left:ye(F),right:D()}}}else if(f&&Q(x())&&t[g+1]==="="){let F=I();C("="),j={type:"VariableDeclaration",id:ye(F),init:D(),kind:"let"}}else{let F=D();!f&&(F.type!=="CallExpression"||!["array","table"].includes(F.callee?.object?.name))&&ne(),j={type:"ExpressionStatement",expression:F}}$.push(j),$.length>16&&ne()}return $.length||ne(),{type:"BlockStatement",body:$}}for(;g<t.length;)if(!P(`
`)){if(P("type")){let y=I();Q(y)||ne();let f=[];for(;x()===`
`&&t[g+1]==="INDENT:4";){I(),I(),C("float");let $=I();Q($)||ne();let j=P("=")?D():null;f.push({type:"VariableDeclaration",id:ye($),init:j,kind:"let",typeAnnotation:{type:"TypeAnnotation",name:"float"}}),f.length>8&&ne()}f.length||ne(),l.push({type:"TypeDefinition",name:y,fields:f})}else if(P("method")){let y=I();Q(y)||ne(),C("(");let f=I(),$=I();(!Q(f)||!Q($))&&ne(),C(")"),C("=>"),C(`
`),C("INDENT:4");let j=D();l.push({type:"FunctionDeclaration",id:ye(y),params:[{...ye($),typeAnnotation:{type:"TypeAnnotation",name:f}}],body:{type:"BlockStatement",body:[{type:"ExpressionStatement",expression:j}]},isMethod:!0})}else if(["if","for","while"].includes(x()))l.push(he(0));else if(P("[")){let y=[];do{let f=I();Q(f)||ne(),y.push(ye(f)),y.length>8&&ne()}while(P(","));C("]"),C("="),l.push({type:"VariableDeclaration",id:y,init:D(),kind:"let"})}else if(x()==="float"&&Q(t[g+1])&&t[g+2]==="="){I();let y=I();C("="),l.push({type:"VariableDeclaration",id:ye(y),init:D(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:"float"}})}else if(x()==="array"&&t[g+1]==="<"){I(),C("<"),C("float"),C(">");let y=I();Q(y)||ne(),C("="),l.push({type:"VariableDeclaration",id:ye(y),init:D(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:"float"}]}})}else if(P("var")){let y;["float","int"].includes(x())?y={type:"TypeAnnotation",name:I()}:P("array")&&(C("<"),C("float"),C(">"),y={type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:"float"}]});let f=I();Q(f)||ne(),C("="),l.push({type:"VariableDeclaration",id:ye(f),init:D(),kind:"var",...y?{typeAnnotation:y}:{}})}else if(Q(x())&&t[g+1]===":="){let y=I();C(":="),l.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:":=",left:ye(y),right:D()}})}else if(Q(x())&&t[g+1]==="="){let y=I();C("="),l.push({type:"VariableDeclaration",id:ye(y),init:D(),kind:"let"})}else{let y=D();P("=>")?((y.type!=="CallExpression"||y.callee.type!=="Identifier"||y.arguments.some(f=>f.type!=="Identifier")||y.arguments.length>8)&&ne(),l.push({type:"FunctionDeclaration",id:y.callee,params:y.arguments,body:x()===`
`?ee(4,!0):D()})):l.push({type:"ExpressionStatement",expression:y})}g<t.length&&C(`
`),l.length>128&&ne()}return l}function Ye(e,t){let l=v=>JSON.stringify(v,(x,I)=>["loc","start","end","raw"].includes(x)?void 0:I),g=v=>Array.isArray(v)?v.map(g):v&&typeof v=="object"?Object.fromEntries(Object.keys(v).filter(x=>!["loc","start","end","raw"].includes(x)).sort().map(x=>[x,g(v[x])])):v;l(g(xn(e)))!==l(g(t.body))&&ne()}var Z=Number.isFinite,Je=["open","high","low","close","volume"],u=e=>{throw Error(e)},z=e=>e?.type==="Identifier"?e.name:null,Ae=e=>e?.type==="MemberExpression"&&!e.computed?z(e.object)+"."+z(e.property):null,me=e=>z(e)||Ae(e),te=e=>e?.type==="Literal"?e.value:u("Literal argument required"),we=e=>Z(e)?e:NaN,de=(e,t)=>Z(e)&&Z(t),Ve={"+":(e,t)=>de(e,t)?e+t:NaN,"-":(e,t)=>de(e,t)?e-t:NaN,"*":(e,t)=>de(e,t)?e*t:NaN,"/":(e,t)=>de(e,t)&&t!==0?e/t:NaN,"%":(e,t)=>de(e,t)&&t!==0?e%t:NaN,">":(e,t)=>de(e,t)&&e>t,"<":(e,t)=>de(e,t)&&e<t,">=":(e,t)=>de(e,t)&&e>=t,"<=":(e,t)=>de(e,t)&&e<=t,"==":(e,t)=>(de(e,t)||typeof e=="boolean"&&typeof t=="boolean")&&e===t,"!=":(e,t)=>(de(e,t)||typeof e=="boolean"&&typeof t=="boolean")&&e!==t,and:(e,t)=>_e(e)&&_e(t),or:(e,t)=>_e(e)||_e(t)};function _e(e){return typeof e!="boolean"&&u("Boolean condition required"),e}function gt(e){return(!Number.isInteger(e)||e<1||e>500)&&u("Length must be an integer between 1 and 500"),e}function Ce(e,t,l){let g=[],v=[],x=NaN;for(let I of e){if(Z(I)){if(v.push(I),v.length>t&&v.shift(),l==="ema"&&Z(x))x+=2/(t+1)*(I-x);else if(l==="rma"&&Z(x))x+=(I-x)/t;else if(v.length===t){let P=v.reduce((C,Q)=>C+Q,0)/t;["sma","rma","ema"].includes(l)&&(x=P),l==="wma"&&(x=v.reduce((C,Q,le)=>C+Q*(le+1),0)/(t*(t+1)/2)),l==="stdev"&&(x=Math.sqrt(v.reduce((C,Q)=>C+(Q-P)**2,0)/t))}}g.push(x)}return g}var Sn=/^\/\/@version=(5|6)[ \t]*\n/;function Ue(e,t,{interval:l,now:g=Date.now(),alertReplay:v=!1,contexts:x=[]}={}){(typeof e!="string"||e.length>16384||!Array.isArray(t)||t.length<1||t.length>2e3)&&u("Invalid input size");let I=e.replace(/\r\n?/g,`
`).trimStart(),P=Sn.exec(I);(!P||/^\s*\/\/\s*@version\b/m.test(I.slice(P[0].length)))&&u("Pine v5 or v6 required");let C=De(I);Ye(I,C),(C?.type!=="Program"||!C.body?.length||C.body.length>128)&&u("Invalid program");let Q=C.body[0]?.expression;(Q?.type!=="CallExpression"||z(Q.callee)!=="indicator"||typeof te(Q.arguments[0])!="string")&&u("Only indicator declarations are supported");let le=P[1]==="6",D=new Set,he={line:50,box:50,label:50};for(let r of Q.arguments.slice(1)){let c=z(r.left);(r.type!=="AssignmentExpression"||r.operator!=="="||D.has(c))&&u("Unsupported indicator option");let E=te(r.right),b=/^max_(lines|boxes|labels)_count$/.exec(c);b?((!Number.isSafeInteger(E)||E<1||E>500)&&u("Drawing count limit"),he[{lines:"line",boxes:"box",labels:"label"}[b[1]]]=E):(!["overlay","dynamic_requests"].includes(c)||typeof E!="boolean")&&u("Unsupported indicator option"),D.add(c),c==="dynamic_requests"&&(le=E)}let ee=t.length,y=r=>Array(ee).fill(r),f=new Map;for(let r of Je)f.set(r,t.map(c=>we(c[r])));f.set("hl2",t.map(r=>(r.high+r.low)/2)),f.set("hlc3",t.map(r=>(r.high+r.low+r.close)/3)),f.set("ohlc4",t.map(r=>(r.open+r.high+r.low+r.close)/4)),f.set("bar_index",t.map((r,c)=>c));let $=r=>t.map((c,E)=>E?Math.max(c.high-c.low,Math.abs(c.high-t[E-1].close),Math.abs(c.low-t[E-1].close)):r?c.high-c.low:NaN),j=new Map,F=[],G=[],q=new Map,re=new Map,se=new Map,ie=new Map,ae=new Map,ve=new Map,fe=new Map,Re=0;function xe(r,c=0){(!r||c>24)&&u("Higher timeframe expression exceeds limit");let E=b=>xe(b,c+1);if(r.type==="Identifier"&&[...Je,"hl2","hlc3","ohlc4","bar_index"].includes(r.name))return r.name;if(r.type==="Literal"&&Z(r.value)&&typeof r.value=="number")return String(r.value);if(r.type==="UnaryExpression"&&["+","-"].includes(r.operator))return"("+r.operator+E(r.argument)+")";if(r.type==="BinaryExpression"&&["+","-","*","/","%"].includes(r.operator))return"("+E(r.left)+r.operator+E(r.right)+")";if(r.type==="MemberExpression"&&r.computed&&Number.isInteger(te(r.property))&&r.property.value>=0&&r.property.value<=2e3)return"("+E(r.object)+")["+r.property.value+"]";if(r.type==="CallExpression"&&["ta.sma","ta.ema","ta.rma","ta.wma","ta.stdev","ta.rsi","ta.change","ta.atr","ta.roc","ta.cci","ta.highest","ta.lowest","ta.stoch","ta.vwma","ta.variance","ta.dev","ta.linreg","ta.mom","ta.cum","math.sum","math.abs","math.sqrt","math.log","math.min","math.max","math.avg","math.pow","nz"].includes(me(r.callee)))return me(r.callee)+"("+r.arguments.map(E).join(",")+")";u("Unsupported higher timeframe expression; use numeric OHLCV and supported TA")}function Me(r,c){(!Number.isSafeInteger(l)||l<=0||r<=l||r%l||t.some((N,w)=>N.openTime%l||w&&N.openTime!==t[w-1].openTime+l))&&u("Higher timeframe requires aligned continuous base bars and a larger divisible interval");let E=xe(c),b=r+":"+E;if(j.has(b))return j.get(b);let T=null,k=[],B=[];for(let N of t){let w=N.openTime,R=Math.floor(w/r)*r;!T||T.openTime!==R?T={openTime:R,first:w,open:N.open,high:N.high,low:N.low,close:N.close,volume:N.volume}:(T.high=Math.max(T.high,N.high),T.low=Math.min(T.low,N.low),T.close=N.close,T.volume+=N.volume),T.first===R&&w+l===R+r&&w+l<=g&&k.push({...T}),B.push(k.length-1)}let _=k.length?Ue("//@version="+P[1]+`
indicator("Higher context")
plot(`+E+")",k,{interval:r,now:g}).plots[0].points.map(N=>N.value===null?NaN:N.value):[],V=B.map(N=>N<0?NaN:_[N]);return j.set(b,V),V}function We(r,c,E){(!Number.isSafeInteger(l)||l<=0||c<l||c%l||t.some(R=>R.openTime%l))&&u("Unsupported external timeframe alignment");let b=x.filter(R=>R.symbol===r&&R.interval===c);b.length!==1&&u("External market context not supplied");let T=b[0].candles;(!Array.isArray(T)||!T.length||T.length>2e3||T.some((R,d)=>!Number.isSafeInteger(R.openTime)||R.openTime%c||d&&R.openTime!==T[d-1].openTime+c||Je.some(m=>!Z(R[m]))))&&u("Invalid external market context");let k=xe(E),B="external:"+JSON.stringify([r,c,k]);if(j.has(B))return j.get(B);let _=T.filter(R=>R.openTime+c<=g),V=_.length?Ue("//@version="+P[1]+`
indicator("External context")
plot(`+k+")",_,{interval:c,now:g}).plots[0].points.map(R=>R.value===null?NaN:R.value):[],N=-1,w=t.map(R=>{let d=Math.min(g,R.openTime+l);for(;N+1<_.length&&_[N+1].openTime+c<=d;)N++;return N<0||d>=_[N].openTime+2*c?NaN:V[N]});return j.set(B,w),w}function Be(r,c,E=0){if((E>12||!r)&&u("Context selector complexity exceeded"),c==="symbol"&&Ae(r)==="syminfo.tickerid")return y(null);if(r.type==="Literal"&&typeof r.value=="string"&&r.value.length<=120&&r.value)return y(r.value);if(r.type==="Identifier"&&fe.has(r.name)){let b=fe.get(r.name);return b.kind!==c&&u("Wrong context input type"),y(b.value)}if(r.type==="ConditionalExpression"&&le){let b=Y(r.test,{stateful:!1}),T=Be(r.consequent,c,E+1),k=Be(r.alternate,c,E+1);return b.map((B,_)=>_e(B)?T[_]:k[_])}u("Unsupported context selector")}let ge=0;function Y(r,{stateful:c=!0,depth:E=0,scope:b=f,funcs:T=q}={}){(!r||++ge>512||E>32)&&u("Unsupported expression complexity");let k=(i,n=c)=>Y(i,{stateful:n,depth:E+1,scope:b,funcs:T});if(r.type==="Literal"){if(r.kind==="na")return y(NaN);if(typeof r.value=="number"&&Z(r.value)||typeof r.value=="boolean")return y(r.value);u("Unsupported literal")}if(r.type==="Identifier")return b.has(r.name)||u("Unknown identifier: "+r.name),b.get(r.name);if(r.type==="MemberExpression"&&!r.computed){let i=ae.get(z(r.object));if(i&&b===f){let a=i.fields.get(z(r.property));return a||u("Unknown object field"),a}let n=b.get(z(r.object)+"."+z(r.property));if(n)return n}if(Ae(r)==="ta.tr")return c||u("Conditionally evaluated TA unsupported"),$(!1);if(r.type==="MemberExpression"&&r.computed){let i=te(r.property);(!Number.isInteger(i)||i<0||i>2e3)&&u("Only literal history offsets supported");let n=k(r.object);return n.map((a,o)=>o>=i?n[o-i]:NaN)}if(r.type==="UnaryExpression"){let i=k(r.argument);if(r.operator==="-")return i.map(n=>-we(n));if(r.operator==="+")return i.map(we);if(r.operator==="not")return i.map(n=>!_e(n));u("Unsupported unary operator")}if(r.type==="BinaryExpression"){Object.hasOwn(Ve,r.operator)||u("Unsupported operator");let i=k(r.left),n=k(r.right,!["and","or"].includes(r.operator)&&c);return i.map((a,o)=>Ve[r.operator](a,n[o]))}if(r.type==="SwitchExpression"){let i=r.discriminant?k(r.discriminant):null,n=r.cases;(!n.length||n.length>16||n.some((o,p)=>o.test===null&&p!==n.length-1))&&u("Invalid switch cases");let a=n.map(o=>({test:o.test?k(o.test,!1):null,value:k(o.consequent,!1)}));return Array.from({length:ee},(o,p)=>{for(let h of a)if(!h.test||(i?Ve["=="](i[p],h.test[p]):_e(h.test[p])))return h.value[p];return NaN})}if(r.type==="ConditionalExpression"){let i=k(r.test),n=k(r.consequent,!1),a=k(r.alternate,!1);return i.map((o,p)=>_e(o)?n[p]:a[p])}r.type!=="CallExpression"&&u("Unsupported expression "+r.type);let B=me(r.callee),_=r.arguments;if(r.callee?.type==="MemberExpression"&&!r.callee.computed&&ae.has(z(r.callee.object))){(b!==f||_.length)&&u("Unsupported object method arguments");let i=ae.get(z(r.callee.object)),n=ve.get(i.type+"."+z(r.callee.property));n||u("Unknown numeric object method");let a=new Map(n.scope);for(let[o,p]of i.fields)a.set(n.receiver+"."+o,p);return Y(n.body,{stateful:c,depth:E+1,scope:a,funcs:n.funcs})}if(T.has(B))return Fe(T.get(B),_,{stateful:c,depth:E,scope:b,funcs:T},!1);if(B==="request.security"){let i={1:6e4,5:3e5,15:9e5,30:18e5,60:36e5,240:144e5,D:864e5,"1D":864e5};(!c||b!==f||_.length!==3)&&u("Only explicit offline numeric contexts with default lookahead_off are supported");let n=Be(_[0],"symbol"),a=Be(_[1],"timeframe"),o=new Map;return n.map((p,h)=>{let S=a[h];Object.hasOwn(i,S)||u("Unsupported context timeframe");let M=JSON.stringify([p,S]);if(!o.has(M)){o.size>=4&&u("Context selector exceeds four contexts");let L=i[S];o.set(M,p===null?Me(L,_[2]):We(p,L,_[2]))}return o.get(M)[h]})}if(B?.startsWith("map.")||B?.startsWith("matrix.")){(!c||b!==f)&&u("Collection reads require unconditional top-level evaluation");let i=se.get(z(_[0])),[n,a]=B.split(".");if((!i||i.ns!==n)&&u("Unknown collection"),n==="map"){if(a==="size"&&_.length===1)return i.snapshots.map(p=>p.size);(!["get","contains"].includes(a)||_.length!==2)&&u("Unsupported map read");let o=te(_[1]);return(typeof o!="string"||o.length>120)&&u("Map key must be a bounded string literal"),i.snapshots.map(p=>a==="contains"?p.has(o):p.get(o)??NaN)}if(a==="rows"&&_.length===1)return y(i.rows);if(a==="columns"&&_.length===1)return y(i.cols);if(a==="get"&&_.length===3){let o=k(_[1]),p=k(_[2]);return i.snapshots.map((h,S)=>{let M=o[S],L=p[S];return(!Number.isSafeInteger(M)||!Number.isSafeInteger(L)||M<0||M>=i.rows||L<0||L>=i.cols)&&u("Matrix index out of bounds"),h[M*i.cols+L]})}if(["sum","avg","min","max"].includes(a)&&_.length===1)return i.snapshots.map(o=>{let p=o.filter(Z);if(!p.length)return NaN;if(a==="min"||a==="max")return Math[a](...p);let h=p.reduce((S,M)=>S+M,0);return a==="avg"?h/p.length:h});u("Unsupported matrix read")}if(B?.startsWith("array.")){(!c||b!==f)&&u("Array reads require unconditional top-level evaluation");let i=re.get(z(_[0])),n=B.slice(6);i||u("Unknown numeric array");let a=n==="get"&&_.length===2?k(_[1]):null;return!a&&(_.length!==1||!["size","sum","avg","min","max","first","last"].includes(n))&&u("Unsupported numeric array read"),i.map((o,p)=>{if(n==="size")return o.length;if(n==="get"){let S=a[p];return(!Number.isSafeInteger(S)||S<0||S>=o.length)&&u("Array index out of bounds"),o[S]}if(n==="first"||n==="last")return o.length||u("Empty array access"),n==="first"?o[0]:o.at(-1);let h=o.filter(Z);if(!h.length)return NaN;if(n==="sum"||n==="avg"){let S=h.reduce((M,L)=>M+L,0);return n==="sum"?S:S/h.length}return n==="min"?Math.min(...h):Math.max(...h)})}if(B==="input.source"){let i=z(_[0]);if((![...Je,"hl2","hlc3","ohlc4"].includes(i)||_.length>2)&&u("Input source requires a built-in OHLCV source"),_.length===2){let a=_[1];typeof te(a.type==="AssignmentExpression"&&a.operator==="="&&z(a.left)==="title"?a.right:a)!="string"&&u("Invalid input source title")}return f.get(i)}if(["input.int","input.float","input.bool"].includes(B)){let i=te(_[0]);(B==="input.bool"?typeof i!="boolean":!Z(i)||B==="input.int"&&!Number.isInteger(i))&&u("Invalid input default");let n=new Set;for(let a of _.slice(1)){if(a.type==="Literal"&&typeof a.value=="string"&&!n.has("title")){n.add("title");continue}(a.type!=="AssignmentExpression"||a.operator!=="=")&&u("Unsupported input option");let o=z(a.left),p=te(a.right);(n.has(o)||!["title","minval","maxval","step"].includes(o)||(o==="title"?typeof p!="string":!Z(p)))&&u("Unsupported input option"),n.add(o),(o==="minval"&&i<p||o==="maxval"&&i>p||o==="step"&&p<=0)&&u("Invalid input range")}return y(i)}if(B==="na"&&_.length===1)return k(_[0]).map(i=>typeof i=="number"&&!Z(i));if(B==="nz"&&(_.length===1||_.length===2)){let i=k(_[0]),n=_.length===2?k(_[1]):y(0);return i.map((a,o)=>Z(a)?a:we(n[o]))}let V={abs:Math.abs,sqrt:Math.sqrt,log:Math.log,log10:Math.log10,exp:Math.exp,ceil:Math.ceil,floor:Math.floor,round:Math.round,sign:Math.sign,sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan};if(B?.startsWith("math.")&&Object.hasOwn(V,B.slice(5))&&_.length===1)return k(_[0]).map(i=>we(V[B.slice(5)](we(i))));if(["math.min","math.max","math.avg","math.pow"].includes(B)){(_.length<2||_.length>16||B==="math.pow"&&_.length!==2)&&u("Invalid math argument count");let i=_.map(n=>k(n));return Array.from({length:ee},(n,a)=>{let o=i.map(p=>we(p[a]));return o.every(Z)?we(B==="math.avg"?o.reduce((p,h)=>p+h,0)/o.length:Math[B.slice(5)](...o)):NaN})}(!B?.startsWith("ta.")&&B!=="math.sum"||!c)&&u("Unsupported or conditionally evaluated call: "+B);let N=B.slice(B==="math.sum"?5:3);if(["cross","crossover","crossunder"].includes(N)&&_.length===2){let i=k(_[0]),n=k(_[1]);return i.map((a,o)=>o>0&&de(a,n[o])&&de(i[o-1],n[o-1])&&(N!=="crossunder"&&a>n[o]&&i[o-1]<=n[o-1]||N!=="crossover"&&a<n[o]&&i[o-1]>=n[o-1]))}if(N==="barssince"&&_.length===1){let i=NaN;return k(_[0]).map(n=>(i=_e(n)?0:i+1,i))}if(N==="valuewhen"&&_.length===3){let i=te(_[2]);(!Number.isSafeInteger(i)||i<0||i>499)&&u("Valuewhen requires bounded literal occurrence");let n=k(_[0]),a=k(_[1]),o=[];return n.map((p,h)=>(_e(p)&&(o.push(we(a[h])),o.length>i+1&&o.shift()),o.length>i?o[o.length-1-i]:NaN))}function w(i){let n=k(i),a=gt(n[0]);return n.every(o=>o===a)||u("Dynamic length unsupported"),a}if(N==="atr"&&_.length===1)return Ce($(!0),w(_[0]),"rma");if(N==="tr"&&_.length===1){let i=te(_[0]);return typeof i!="boolean"&&u("True range requires literal boolean"),$(i)}if(N==="cum"&&_.length===1){let i=k(_[0]),n=0,a=i.findIndex(Z);return a>=0&&i.slice(a).some(o=>!Z(o))&&u("Cumulative source contains internal NA"),i.map(o=>Z(o)?n+=o:NaN)}function R(i,n,a){let o=i.findIndex(Z);return o>=0&&i.slice(o).some(p=>!Z(p))&&u("Window source contains internal NA"),i.map((p,h)=>{if(h+1<n)return NaN;let S=i.slice(h+1-n,h+1);return S.every(Z)?a(S,h):NaN})}if(N==="stoch"&&_.length===4){let i=k(_[0]),n=k(_[1]),a=k(_[2]),o=w(_[3]),p=R(n,o,S=>Math.max(...S)),h=R(a,o,S=>Math.min(...S));return i.some(S=>!Z(S))&&u("Stochastic source contains NA"),i.map((S,M)=>de(p[M],h[M])&&p[M]!==h[M]?100*(S-h[M])/(p[M]-h[M]):NaN)}if(N==="linreg"&&_.length===3){let i=k(_[0]),n=w(_[1]),a=te(_[2]);(n<2||!Number.isSafeInteger(a)||Math.abs(a)>500)&&u("Invalid linear regression length or offset");let o=(n-1)/2,p=n*(n*n-1)/12;return R(i,n,h=>{let S=h.reduce((L,H)=>L+H,0)/n,M=h.reduce((L,H,K)=>L+(K-o)*(H-S),0)/p;return S+M*(n-1-a-o)})}if(["highest","lowest"].includes(N)&&_.length===1)return R(f.get(N==="highest"?"high":"low"),w(_[0]),i=>N==="highest"?Math.max(...i):Math.min(...i));(!["sma","ema","rma","wma","stdev","rsi","change","roc","cci","highest","lowest","sum","variance","dev","vwma","mom"].includes(N)||_.length!==2||N==="sum"&&B!=="math.sum")&&u("Unsupported TA function: "+B);let d=k(_[0]),m=w(_[1]);if(N==="sum")return R(d,m,i=>i.reduce((n,a)=>n+a,0));if(N==="variance"||N==="dev")return R(d,m,i=>{let n=i.reduce((a,o)=>a+o,0)/m;return i.reduce((a,o)=>a+(N==="variance"?(o-n)**2:Math.abs(o-n)),0)/m});if(N==="vwma")return R(d,m,(i,n)=>{let a=t.slice(n+1-m,n+1).map(p=>p.volume),o=a.reduce((p,h)=>p+h,0);return o>0?i.reduce((p,h,S)=>p+h*a[S],0)/o:NaN});if(N==="mom")return d.map((i,n)=>n>=m&&de(i,d[n-m])?i-d[n-m]:NaN);if(N==="change")return d.map((i,n)=>n>=m&&de(i,d[n-m])?i-d[n-m]:NaN);if(N==="roc")return d.map((i,n)=>n>=m&&de(i,d[n-m])&&d[n-m]!==0?100*(i/d[n-m]-1):NaN);if(N==="highest"||N==="lowest")return R(d,m,i=>N==="highest"?Math.max(...i):Math.min(...i));if(N==="cci")return R(d,m,i=>{let n=i.reduce((o,p)=>o+p,0)/m,a=i.reduce((o,p)=>o+Math.abs(p-n),0)/m;return a?(i.at(-1)-n)/(.015*a):NaN});if(N==="rsi"){let i=d.findIndex(Z);i>=0&&d.slice(i).some(p=>!Z(p))&&u("RSI source contains internal NA");let n=d.map((p,h)=>h&&de(p,d[h-1])?p-d[h-1]:NaN),a=Ce(n.map(p=>Math.max(p,0)),m,"rma"),o=Ce(n.map(p=>Math.max(-p,0)),m,"rma");return a.map((p,h)=>de(p,o[h])?o[h]===0?p===0?NaN:100:100-100/(1+p/o[h]):NaN)}return Ce(d,m,N)}let ce=[];function Fe(r,c,E,b){c.length!==r.params.length&&u("Function argument count mismatch");let T=c.map(N=>Y(N,{...E,depth:E.depth+1})),k=new Map(r.scope);r.params.forEach((N,w)=>k.set(N,T[w]));let B=new Set(r.params),_={stateful:E.stateful,depth:E.depth+1,scope:k,funcs:r.funcs},V=r.body;if(V.type==="BlockStatement"){let N=V.body;(!N.length||N.length>16)&&u("Function block limit");for(let w of N.slice(0,-1)){let R=z(w.id);(w.type!=="VariableDeclaration"||w.kind!=="let"||w.typeAnnotation||!R||B.has(R)||ue.has(R))&&u("Only immutable local function declarations supported"),k.set(R,Y(w.init,_)),B.add(R)}N.at(-1).type!=="ExpressionStatement"&&u("Function requires final expression"),V=N.at(-1).expression}return V.type==="ArrayExpression"?((!b||V.elements.length<2||V.elements.length>8)&&u("Function tuple must be destructured"),V.elements.map(N=>Y(N,_))):(b&&u("Function did not return a tuple"),Y(V,_))}let ue=new Set(["indicator","strategy","plot","hline","color","line","box","label","table","fill","position","barstate","alertcondition","na","nz","ta","math","input","request","syminfo","barmerge","array","map","matrix"]);function Ge(r,c,E){let b=z(r.id),T=r.init.arguments,k=r.kind==="var";(!b||f.has(b)||q.has(b)||re.has(b)||se.has(b)||ie.has(b)||ae.has(b)||fe.has(b)||be.has(b)||pe.has(b)||ue.has(b)||r.typeAnnotation&&(r.typeAnnotation.name!=="array"||r.typeAnnotation.arguments?.length!==1||r.typeAnnotation.arguments[0].name!=="float")||re.size>=4||T.length>2)&&u("Invalid numeric array declaration"),me(r.init.callee)==="array.new"&&!(r.init.typeArguments?.length===1&&r.init.typeArguments[0].name==="float")&&u("Float array type required");let B=T.length?te(T[0]):0;(!Number.isSafeInteger(B)||B<0||B>512)&&u("Array initial size exceeds limit");let _=T.length===2?Y(T[1]):y(NaN);_.some(d=>typeof d!="number")&&u("Float array requires numeric values");let V=[],N=E;for(;N+1<c.length;){let d=c[N+1],m=d.type==="IfStatement",i=m?d.consequent?.body?.[0]?.expression:d.expression,n=me(i?.callee),a=i?.arguments??[];if(!n?.startsWith("array.")||z(a[0])!==b)break;let o=null;if(m){let M=d.test,L=M?.left;(d.alternate||d.consequent.body.length!==1||M?.type!=="BinaryExpression"||![">",">=","<","<=","==","!="].includes(M.operator)||me(L?.callee)!=="array.size"||L.arguments.length!==1||z(L.arguments[0])!==b)&&u("Unsupported array mutation condition");let H=Y(M.right);H.some(K=>!Number.isSafeInteger(K)||K<0||K>512)&&u("Array condition bound"),o=(K,Se)=>Ve[M.operator](K.length,H[Se])}let p=n.slice(6),h={push:2,unshift:2,pop:1,shift:1,clear:1,set:3,remove:2,insert:3,reverse:1};(!Object.hasOwn(h,p)||a.length!==h[p]||V.length>=16)&&u("Unsupported array mutation");let S=a.slice(1).map(M=>Y(M));S.some(M=>M.some(L=>typeof L!="number"))&&u("Float array requires numeric arguments"),V.push({kind:p,inputs:S,condition:o}),N++}let w=[],R=[];for(let d=0;d<ee;d++){(!k||d===0)&&(w=Array(B).fill(_[d]));for(let{kind:m,inputs:i,condition:n}of V){if(n&&!n(w,d))continue;let a=i[0]?.[d],o=i[1]?.[d];["set","remove","insert"].includes(m)&&(!Number.isSafeInteger(a)||a<0||a>w.length||m!=="insert"&&a===w.length)&&u("Array index out of bounds"),(m==="pop"||m==="shift")&&!w.length&&u("Empty array access"),m==="push"?w.push(a):m==="unshift"?w.unshift(a):m==="pop"?w.pop():m==="shift"?w.shift():m==="clear"?w.length=0:m==="set"?w[a]=o:m==="remove"?w.splice(a,1):m==="insert"?w.splice(a,0,o):m==="reverse"&&w.reverse(),w.length>512&&u("Array capacity exceeded")}Re+=w.length,Re>262144&&u("Array history budget exceeded"),R.push(w.slice())}return re.set(b,R),N}function A(r,c,E){let b=z(r.id),T=r.init,k=me(T.callee).split(".")[0],B=T.arguments,_=T.typeArguments?.map(n=>n.name).join(",");(!b||f.has(b)||q.has(b)||re.has(b)||se.has(b)||ie.has(b)||ae.has(b)||fe.has(b)||be.has(b)||pe.has(b)||ue.has(b)||r.typeAnnotation||se.size>=4||_!==(k==="map"?"string,float":"float"))&&u("Unsupported collection declaration");let V=0,N=0,w=null;k==="map"?B.length&&u("Map constructor takes no arguments"):((B.length<2||B.length>3)&&u("Matrix constructor requires dimensions"),V=te(B[0]),N=te(B[1]),(![V,N].every(n=>Number.isSafeInteger(n)&&n>=1&&n<=32)||V*N>512)&&u("Matrix shape exceeds limit"),w=B.length===3?Y(B[2]):y(NaN),w.some(n=>typeof n!="number")&&u("Matrix must be numeric"));let R=E,d=[];for(;R+1<c.length;){let n=c[R+1].expression,a=me(n?.callee),o=n?.arguments??[];if(!a?.startsWith(k+".")||z(o[0])!==b)break;let p=a.slice(k.length+1),h=k==="map"?{put:3,remove:2,clear:1}:{set:4,fill:2};(!Object.hasOwn(h,p)||o.length!==h[p]||d.length>=16)&&u("Unsupported collection mutation");let S=null,M;k==="map"&&p!=="clear"?(S=te(o[1]),(typeof S!="string"||S.length>120)&&u("Map key must be a bounded string literal"),M=o.slice(2).map(L=>Y(L))):M=o.slice(1).map(L=>Y(L)),M.some(L=>L.some(H=>typeof H!="number"))&&u("Collection values must be numeric"),d.push({kind:p,key:S,inputs:M}),R++}let m,i=[];for(let n=0;n<ee;n++){(r.kind!=="var"||n===0)&&(m=k==="map"?new Map:Array(V*N).fill(w[n]));for(let{kind:a,key:o,inputs:p}of d){let h=p[0]?.[n],S=p[1]?.[n],M=p[2]?.[n];k==="map"?(a==="put"?m.set(o,h):a==="remove"?m.delete(o):m.clear(),m.size>512&&u("Map capacity exceeded")):a==="fill"?m.fill(h):((!Number.isSafeInteger(h)||!Number.isSafeInteger(S)||h<0||h>=V||S<0||S>=N)&&u("Matrix index out of bounds"),m[h*N+S]=M)}Re+=k==="map"?m.size:m.length,Re>262144&&u("Collection history budget exceeded"),i.push(k==="map"?new Map(m):m.slice())}return se.set(b,{ns:k,rows:V,cols:N,snapshots:i}),R}function U(r){let c=r.id.map(z),E=r.init,b=me(E?.callee),T=E?.arguments??[];if((c.length<2||c.length>8||new Set(c.filter(w=>w!=="_")).size!==c.filter(w=>w!=="_").length||c.some(w=>!w||w!=="_"&&(f.has(w)||q.has(w)||re.has(w)||se.has(w)||ie.has(w)||ae.has(w)||fe.has(w)||be.has(w)||pe.has(w)||ue.has(w))))&&u("Invalid tuple declaration"),E.type==="CallExpression"&&q.has(b)){let w=Fe(q.get(b),T,{stateful:!0,depth:0,scope:f,funcs:q},!0);w.length!==c.length&&u("Tuple arity mismatch"),c.forEach((R,d)=>{R!=="_"&&f.set(R,w[d])});return}(c.length!==3||E.type!=="CallExpression"||!["ta.bb","ta.macd"].includes(b)||T.length!==(b==="ta.bb"?3:4))&&u("Unsupported tuple function");let k=Y(T[0]),B=w=>{let R=Y(w),d=gt(R[0]);return R.some(m=>m!==d)&&u("Dynamic length unsupported"),d},_=B(T[1]),V=k.findIndex(Z);V>=0&&k.slice(V).some(w=>!Z(w))&&u("Tuple source contains internal NA");let N;if(b==="ta.bb"){let w=Y(T[2]),R=w[0];(!Z(R)||R<=0||R>100||w.some(i=>i!==R))&&u("Invalid Bollinger multiplier");let d=Ce(k,_,"sma"),m=Ce(k,_,"stdev");N=[d,d.map((i,n)=>i+R*m[n]),d.map((i,n)=>i-R*m[n])]}else{let w=B(T[2]),R=B(T[3]);w<=_&&u("MACD requires slow length above fast length");let d=Ce(k,_,"ema"),m=Ce(k,w,"ema"),i=d.map((a,o)=>a-m[o]),n=Ce(i,R,"ema");N=[i,n,i.map((a,o)=>a-n[o])]}c.forEach((w,R)=>{w!=="_"&&f.set(w,N[R])})}function J(r,c){let E=z(r.id),b=r.kind==="var",T=r.init?.kind==="na"&&b&&r.typeAnnotation?.name==="float",k=T?NaN:te(r.init);(!E||f.has(E)||q.has(E)||re.has(E)||se.has(E)||ie.has(E)||ae.has(E)||fe.has(E)||be.has(E)||pe.has(E)||ue.has(E)||!Z(k)&&!T||r.typeAnnotation&&r.typeAnnotation.name!=="float")&&u("Invalid numeric accumulator");let B=0,_=new Set;function V(n,a=0){if((!n||++B>128||a>24)&&u("Accumulator expression exceeds limit"),n.type==="Identifier"&&n.name===E)return(o,p)=>p;if(n.type==="Identifier"&&_.has(n.name))return(o,p,h)=>h.get(n.name);if(n.type==="Identifier"&&f.has(n.name)){let o=f.get(n.name);return p=>o[p]}if(n.type==="Literal"&&(Z(n.value)||typeof n.value=="boolean"))return()=>n.value;if(n.type==="Literal"&&n.kind==="na")return()=>NaN;if(n.type==="MemberExpression"&&n.computed){let o=z(n.object),p=_.has(z(n.property)),h=p?null:te(n.property);if(!p&&(!Number.isInteger(h)||h<0||h>2e3)&&u("Invalid accumulator history"),o===E)return(!b||p||h<1)&&u("Only positive literal persistent-state history supported"),(M,L,H,K)=>M>=h?K[M-h]:NaN;f.has(o)||u("Unknown history series");let S=f.get(o);return(M,L,H)=>{let K=p?H.get(z(n.property)):h;return(!Number.isSafeInteger(K)||K<0||K>2e3)&&u("Invalid history offset"),M>=K?S[M-K]:NaN}}if(n.type==="BinaryExpression"&&Object.hasOwn(Ve,n.operator)){let o=V(n.left,a+1),p=V(n.right,a+1);return(h,S,M,L)=>Ve[n.operator](o(h,S,M,L),p(h,S,M,L))}if(n.type==="ConditionalExpression"){let o=V(n.test,a+1),p=V(n.consequent,a+1),h=V(n.alternate,a+1);return(S,M,L,H)=>_e(o(S,M,L,H))?p(S,M,L,H):h(S,M,L,H)}if(n.type==="UnaryExpression"&&["-","+","not"].includes(n.operator)){let o=V(n.argument,a+1);return(p,h,S,M)=>{let L=o(p,h,S,M);return n.operator==="not"?!_e(L):n.operator==="-"?-we(L):we(L)}}if(n.type==="CallExpression"&&z(n.callee)==="na"&&n.arguments.length===1){let o=V(n.arguments[0],a+1);return(p,h,S,M)=>{let L=o(p,h,S,M);return typeof L=="number"&&!Z(L)}}if(n.type==="CallExpression"&&z(n.callee)==="nz"&&[1,2].includes(n.arguments.length)){let o=V(n.arguments[0],a+1),p=n.arguments.length===2?V(n.arguments[1],a+1):()=>0;return(h,S,M,L)=>{let H=o(h,S,M,L);return Z(H)?H:we(p(h,S,M,L))}}u("Unsupported accumulator expression")}function N(n){let a=n?.expression;return(a?.type!=="AssignmentExpression"||a.operator!==":="||z(a.left)!==E)&&u("Accumulator assignment must target its own variable"),V(a.right)}function w(n,a){(n?.type!=="BlockStatement"||!n.body.length||n.body.length>16)&&u("Invalid accumulator block");let o=n.body.map(p=>R(p,a+1));return(p,h,S,M,L)=>{for(let H of o)h=H(p,h,S,M,L);return h}}function R(n,a=0){if((!n||a>4||++B>128)&&u("Accumulator control complexity exceeded"),n.type==="ExpressionStatement")return N(n);if(n.type==="IfStatement"){let o=V(n.test),p=w(n.consequent,a),h=n.alternate?w(n.alternate,a):(S,M)=>M;return(S,M,L,H,K)=>_e(o(S,M,L,H))?p(S,M,L,H,K):h(S,M,L,H,K)}if(n.type==="ForStatement"){let o=z(n.init.left),p=te(n.init.right),h=te(n.test.right),S=n.update?te(n.update):1;(!o||o===E||f.has(o)||q.has(o)||ue.has(o)||_.has(o)||z(n.test.left)!==o||n.test.operator!=="<="||![p,h,S].every(Number.isSafeInteger)||p<0||h<0||Math.max(p,h)>499||S<1||S>500||Math.floor(Math.abs(h-p)/S)+1>128)&&u("Only bounded literal for loops supported"),_.add(o);let M=w(n.body,a);_.delete(o);let L=p<=h?1:-1;return(H,K,Se,ke,je)=>{for(let Pe=p;L>0?Pe<=h:Pe>=h;Pe+=L*S)--je.left<0&&u("Loop iteration budget exceeded"),Se.set(o,Pe),K=M(H,K,Se,ke,je);return Se.delete(o),K}}if(n.type==="WhileStatement"){let o=V(n.test),p=w(n.body,a);return(h,S,M,L,H)=>{for(;_e(o(h,S,M,L));)--H.left<0&&u("Loop iteration budget exceeded"),S=p(h,S,M,L,H);return S}}u("Unsupported accumulator statement")}let d=R(c),m=[],i=k;for(let n=0;n<ee;n++)b||(i=k),i=d(n,i,new Map,m,{left:128}),typeof i!="number"&&u("Accumulator must remain numeric"),m.push(i);f.set(E,m)}let O={aqua:"#00BCD4",black:"#363A45",blue:"#2196F3",fuchsia:"#E040FB",gray:"#787B86",green:"#4CAF50",lime:"#00E676",maroon:"#880E4F",navy:"#311B92",olive:"#808000",orange:"#FF9800",purple:"#9C27B0",red:"#F23645",silver:"#B2B5BE",teal:"#089981",white:"#FFFFFF",yellow:"#FFEB3B"};function W(r){let c=Ae(r)?.split(".");if(c?.[0]==="color"&&Object.hasOwn(O,c[1]))return O[c[1]];if(r.type==="CallExpression"&&me(r.callee)==="color.new"&&r.arguments.length===2){let E=W(r.arguments[0]),b=te(r.arguments[1]);return(E.length!==7||!Z(b)||b<0||b>100)&&u("Invalid plot transparency"),E+Math.round(255*(1-b/100)).toString(16).padStart(2,"0")}u("Unsupported static plot color")}let oe=[],Ee=[],pe=new Map,be=new Set;function Le(r,c){let E=new Map;for(let b of r){let T=z(b.left);(b.type!=="AssignmentExpression"||b.operator!=="="||!c.includes(T)||E.has(T))&&u("Unsupported drawing option"),E.set(T,b.right)}return E}function qe(r,c,E,b){let T=me(r.callee).split(".")[0],k=r.arguments;if(c&&(be.has(c)||f.has(c)||q.has(c)||re.has(c)||se.has(c)||ie.has(c)||ae.has(c)||fe.has(c)||pe.has(c)||ue.has(c))&&u("Duplicate drawing ID"),c&&be.add(c),T==="table"){(!c||!E||k.length!==3)&&u("Table requires named persistent constructor");let p=Ae(k[0])?.split(".")[1],h=te(k[1]),S=te(k[2]);(Ae(k[0])?.split(".")[0]!=="position"||!["top_left","top_center","top_right","middle_left","middle_center","middle_right","bottom_left","bottom_center","bottom_right"].includes(p)||![h,S].every(K=>Number.isSafeInteger(K)&&K>=1&&K<=8))&&u("Unsupported table shape or position");let M=C.body[b+1];(M?.type!=="IfStatement"||Ae(M.test)!=="barstate.islast"||M.alternate)&&u("Table cells require final-bar block");let L=[],H=[];for(let K of M.consequent.body){let Se=K.expression,ke=Se?.arguments??[],je=me(Se?.callee);z(ke[0])!==c&&u("Unknown table handle");let Pe=Te=>Te.map(($e,Ie)=>{let Ne=te($e);return(!Number.isSafeInteger(Ne)||Ne<0||Ne>=(Ie%2===0?h:S))&&u("Table index out of bounds"),Ne});if(je==="table.cell"&&ke.length>=4){let[Te,$e]=Pe(ke.slice(1,3)),Ie=te(ke[3]),Ne=Le(ke.slice(4),["text_color","bgcolor"]);(typeof Ie!="string"||Ie.length>120)&&u("Invalid table text");let Oe={col:Te,row:$e,text:Ie,color:Ne.has("text_color")?W(Ne.get("text_color")):"#FFFFFF",background:Ne.has("bgcolor")?W(Ne.get("bgcolor")):"#363A45"},Qe=L.findIndex(et=>et.col===Te&&et.row===$e);Qe>=0?L[Qe]=Oe:L.push(Oe)}else if(je==="table.merge_cells"&&ke.length===5){let[Te,$e,Ie,Ne]=Pe(ke.slice(1));(Ie<Te||Ne<$e||H.some(Oe=>!(Ie<Oe.col||Te>Oe.endCol||Ne<Oe.row||$e>Oe.endRow)))&&u("Invalid table merge"),H.push({col:Te,row:$e,endCol:Ie,endRow:Ne})}else u("Unsupported table operation")}return oe.filter(K=>K.kind==="table").length>=4&&u("Table count limit"),oe.push({kind:T,position:p,cols:h,rows:S,cells:L,merges:H}),b+1}let B=T==="label"?3:4;k.length<B&&u("Drawing requires explicit coordinates");let _=k.slice(0,T==="label"?2:4).map(p=>Y(p)),V=Le(k.slice(B),T==="line"?["color","width","style"]:T==="box"?["border_color","border_width","bgcolor"]:["color","textcolor"]),N=p=>{let h=V.has(p)?te(V.get(p)):1;return(!Number.isInteger(h)||h<1||h>4)&&u("Invalid drawing width"),h},w=(p,h)=>V.has(p)?W(V.get(p)):h,R=V.has("style")?Ae(V.get("style")):"line.style_solid";["line.style_solid","line.style_dashed","line.style_dotted"].includes(R)||u("Unsupported line style");let d=T==="label"?te(k[2]):null;T==="label"&&(typeof d!="string"||d.length>120)&&u("Invalid label text");let m=[];for(;c&&b+1<C.body.length;){let p=C.body[b+1].expression,h=me(p?.callee),S=p?.arguments??[],M=h?.startsWith(c+"."),L=h?.startsWith(T+".")&&z(S[0])===c;if(!M&&!L)break;let H=h.split(".")[1],K=M?S:S.slice(1),Se=T==="line"?{set_x1:[0],set_y1:[1],set_x2:[2],set_y2:[3],set_xy1:[0,1],set_xy2:[2,3]}:T==="box"?{set_left:[0],set_top:[1],set_right:[2],set_bottom:[3]}:{set_x:[0],set_y:[1],set_xy:[0,1]};Object.hasOwn(Se,H)&&K.length===Se[H].length?m.push({fields:Se[H],series:K.map(ke=>Y(ke))}):H==="set_color"&&T!=="box"&&K.length===1?m.push({color:W(K[0])}):H==="set_text"&&T==="label"&&K.length===1&&typeof te(K[0])=="string"&&K[0].value.length<=120?m.push({text:K[0].value}):H==="delete"&&!K.length?m.push({delete:!0}):u("Unsupported drawing operation"),m.length>16&&u("Drawing operation limit"),b++}let i=he[T],n=[],a;for(let p=0;p<ee;p++){(!E||p===0)&&(a={kind:T,createdBar:p,anchor:t[0].openTime,coords:_.map(h=>h[p]),color:w(T==="box"?"border_color":"color","#2196F3"),width:N(T==="box"?"border_width":"width"),...T==="box"?{background:w("bgcolor","#2196F333")}:T==="label"?{text:d,textColor:w("textcolor","#FFFFFF")}:{dash:R==="line.style_dotted"?[1,3]:R==="line.style_dashed"?[4,4]:[]}});for(let h of m){if(h.delete){a.deleted=!0;continue}a.deleted&&u("Drawing update after deletion"),h.fields&&h.fields.forEach((S,M)=>a.coords[S]=h.series[M][p]),h.color&&(a.color=h.color),h.text!==void 0&&(a.text=h.text)}(!E||p===ee-1)&&!a.deleted&&a.coords.every(Z)&&(a.coords.some((h,S)=>S%2===0&&(!Number.isSafeInteger(h)||h<-1e4||h>p+500))&&u("Drawing bar index out of bounds"),n.push({...a,coords:a.coords.slice()}),n.length>i&&n.shift())}oe.push(...n);let o=oe.filter(p=>p.kind===T).sort((p,h)=>p.createdBar-h.createdBar);for(let p of o.slice(0,Math.max(0,o.length-i)))oe.splice(oe.indexOf(p),1);return b}for(let r=1;r<C.body.length;r++){let c=C.body[r],E=c.type==="VariableDeclaration"?z(c.id):null,b=c.type==="VariableDeclaration"?c.init:c.expression,T=me(b?.callee);if(["line.new","box.new","label.new","table.new"].includes(T)){(v||c.type==="VariableDeclaration"&&(!E||c.typeAnnotation||!["var","let"].includes(c.kind)))&&u("Unsupported drawing declaration"),r=qe(b,E,c.kind==="var",r);continue}if(T==="fill"&&c.type==="ExpressionStatement"){(v||b.arguments.length!==3||Ee.length>=12)&&u("Unsupported fill");let d=pe.get(z(b.arguments[0])),m=pe.get(z(b.arguments[1]));(d===void 0||m===void 0||d===m||ce[d].plotKind!==ce[m].plotKind)&&u("Fill requires matching plot handles"),Ee.push({a:d,b:m,color:W(b.arguments[2])});continue}let k=null;if(c.type==="VariableDeclaration"&&["plot","hline"].includes(T)&&((!E||c.kind!=="let"||c.typeAnnotation||f.has(E)||q.has(E)||re.has(E)||se.has(E)||ie.has(E)||ae.has(E)||fe.has(E)||be.has(E)||pe.has(E)||ue.has(E))&&u("Invalid plot handle"),k=E,c={type:"ExpressionStatement",expression:b}),c.type==="VariableDeclaration"&&["input.symbol","input.timeframe"].includes(me(c.init?.callee))){let d=z(c.id),m=c.init.arguments,i=me(c.init.callee).slice(6);(c.kind!=="let"||c.typeAnnotation||!d||f.has(d)||q.has(d)||re.has(d)||se.has(d)||ie.has(d)||ae.has(d)||fe.has(d)||be.has(d)||pe.has(d)||ue.has(d)||m.length<1||m.length>2)&&u("Unsupported context input declaration");let n=te(m[0]);if((typeof n!="string"||!n||n.length>120)&&u("Context input requires nonempty string default"),m.length===2){let a=m[1];typeof te(a.type==="AssignmentExpression"&&a.operator==="="&&z(a.left)==="title"?a.right:a)!="string"&&u("Invalid context input title")}fe.set(d,{kind:i,value:n});continue}if(c.type==="TypeDefinition"){let d=c.name;(!d||f.has(d)||q.has(d)||re.has(d)||se.has(d)||ie.has(d)||ae.has(d)||fe.has(d)||be.has(d)||pe.has(d)||ue.has(d)||ie.size>=8)&&u("Invalid numeric object type");let m=new Map;for(let i of c.fields){let n=z(i.id),a=i.init===null?NaN:te(i.init);(!n||m.has(n)||i.typeAnnotation?.name!=="float"||i.init!==null&&!Z(a)&&i.init.kind!=="na")&&u("Unsupported numeric object field"),m.set(n,i.init?.kind==="na"?NaN:a)}ie.set(d,m);continue}if(c.type==="FunctionDeclaration"&&c.isMethod){let d=z(c.id),m=c.params[0],i=m?.typeAnnotation?.name,n=z(m),a=i+"."+d;(!d||!ie.has(i)||!n||c.params.length!==1||ve.has(a)||ve.size>=16||c.body?.body?.length!==1)&&u("Unsupported numeric object method"),ve.set(a,{receiver:n,body:c.body.body[0].expression,scope:new Map(f),funcs:new Map(q)});continue}if(c.type==="VariableDeclaration"&&c.init?.type==="CallExpression"&&c.init.callee?.type==="MemberExpression"&&ie.has(z(c.init.callee.object))){let d=z(c.init.callee.object),m=z(c.id),i=ie.get(d),n=c.init.arguments;(c.kind!=="let"||c.typeAnnotation||z(c.init.callee.property)!=="new"||!m||f.has(m)||q.has(m)||re.has(m)||se.has(m)||ie.has(m)||ae.has(m)||fe.has(m)||be.has(m)||pe.has(m)||ue.has(m)||ae.size>=16||n.length>i.size)&&u("Unsupported numeric object instance");let a=0,o=new Map;for(let[p,h]of i){let S=a<n.length?Y(n[a]):y(h);S.some(M=>typeof M!="number")&&u("Object field requires numeric input"),o.set(p,S),a++}ae.set(m,{type:d,fields:o});continue}if(c.type==="VariableDeclaration"&&["var","let"].includes(c.kind)&&["map.new","matrix.new"].includes(me(c.init?.callee))){r=A(c,C.body,r);continue}if(c.type==="VariableDeclaration"&&["var","let"].includes(c.kind)&&["array.new_float","array.new"].includes(me(c.init?.callee))){r=Ge(c,C.body,r);continue}if(c.type==="VariableDeclaration"&&(c.kind==="var"||c.kind==="let"&&["ForStatement","WhileStatement","IfStatement"].includes(C.body[r+1]?.type))){J(c,C.body[++r]);continue}if(c.type==="FunctionDeclaration"){let d=z(c.id),m=c.params.map(z);(!d||f.has(d)||q.has(d)||re.has(d)||se.has(d)||ie.has(d)||ae.has(d)||fe.has(d)||be.has(d)||pe.has(d)||ue.has(d)||q.size>=16||m.length>8||new Set(m).size!==m.length||m.some(i=>!i||ue.has(i)||q.has(i)))&&u("Unsupported function declaration"),q.set(d,{params:m,body:c.body,scope:new Map(f),funcs:new Map(q)});continue}if(c.type==="VariableDeclaration"&&c.kind==="let"&&(!c.typeAnnotation||c.typeAnnotation.name==="float")){if(Array.isArray(c.id)){c.typeAnnotation&&u("Typed tuple unsupported"),U(c);continue}let d=z(c.id);(!d||f.has(d)||q.has(d)||re.has(d)||se.has(d)||ie.has(d)||ae.has(d)||fe.has(d)||be.has(d)||pe.has(d)||ue.has(d))&&u("Unsupported or duplicate declaration");let m=Y(c.init);c.typeAnnotation&&m.some(i=>typeof i!="number")&&u("Float declaration requires numeric series"),f.set(d,m);continue}let B=c.expression;if(v&&c.type==="ExpressionStatement"&&B?.type==="CallExpression"&&z(B.callee)==="alertcondition"){(B.arguments.length!==3||!Number.isSafeInteger(l)||t.some(p=>p.openTime+l>g))&&u("Historical alerts require three arguments and elapsed bars");let[d,m,i]=B.arguments,n=te(m),a=te(i);(typeof n!="string"||n.length>120||typeof a!="string"||a.length>2048)&&u("Invalid historical alert text");let o=Y(d);G.push({id:"alert-"+r,title:n,message:a});for(let p=0;p<ee;p++)_e(o[p])&&(F.length>=1e4&&u("Too many historical alerts"),F.push({type:"alertcondition",id:"alert-"+r,title:n,message:a,barIndex:p,barOpen:t[p].openTime,barEndExclusive:t[p].openTime+l}));continue}let _=z(B?.callee);(c.type!=="ExpressionStatement"||B?.type!=="CallExpression"||!["plot","hline"].includes(_)||B.arguments.length<1||B.arguments.length>5)&&u("Only numeric plots and bounded horizontal lines are supported");let V="Plot "+(ce.length+1),N={},w=new Set;for(let[d,m]of B.arguments.slice(1).entries()){let i=m.type==="AssignmentExpression"&&m.operator==="=",n=i?z(m.left):d===0?"title":null,a=i?m.right:m;if((!n||w.has(n))&&u("Invalid plot option"),w.add(n),n==="title")V=te(a),(typeof V!="string"||V.length>120)&&u("Unsupported plot title");else if(n==="color")N.color=W(a);else if(n==="linewidth"){let o=te(a);(!Number.isSafeInteger(o)||o<1||o>4)&&u("Unsupported plot width"),N.size=o}else n==="style"&&_==="plot"&&Ae(a)==="plot.style_line"?N.style="solid":n==="linestyle"&&_==="hline"&&["hline.style_solid","hline.style_dashed","hline.style_dotted"].includes(Ae(a))?(N.style=Ae(a)==="hline.style_solid"?"solid":"dashed",N.style==="dashed"&&(N.dashedValue=Ae(a)==="hline.style_dotted"?[1,3]:[4,4])):u("Unsupported plot option")}ce.length>=12&&u("Too many plots");let R=Y(B.arguments[0]);R.some(d=>typeof d!="number")&&u("Numeric plots only"),_==="hline"&&(!Z(R[0])||R.some(d=>d!==R[0]))&&u("Horizontal line must be constant"),k!==null&&pe.set(k,ce.length),ce.push({title:V,...k!==null?{plotKind:_}:{},...Object.keys(N).length?{visual:N}:{},points:R.map((d,m)=>({timestamp:t[m].openTime,value:Z(d)?d:null}))})}return!ce.length&&!oe.length&&!v&&u("No supported plots"),{version:Number(P[1]),plots:ce,...oe.length?{drawings:oe}:{},...Ee.length?{fills:Ee}:{},compatibility:"mit_numeric_indicator_subset",externalParity:"unverified",...v?{alertReplay:{mode:"historical_all",delivery:"none",externalParity:"unverified",conditions:G,events:F}}:{}}}var X=e=>{throw Error(e)},ze=(e,t,l=!1)=>{let g=Number(e);return(!Number.isFinite(g)||g>t||(l?g<0:g<=0))&&X("Invalid strategy configuration"),g};var wn=e=>e?.type==="Literal"?e.value:X("Literal required");function yt(e,t,{interval:l,now:g=Date.now(),tickSize:v,advanced:x=!1}={}){(typeof e!="string"||e.length>16384||!Number.isSafeInteger(l)||l<=0||t.some((A,U)=>A.openTime+l>g||A.low<=0||U&&A.openTime!==t[U-1].openTime+l))&&X("Strategies require continuous positive elapsed candles");let I=e.replace(/\r\n?/g,`
`).trimStart(),P=I.split(`
`),C=/^\/\/@version=(5|6)[ \t]*$/.exec(P.shift());(!C||P.some(A=>/^\s*\/\/\s*@version\b/.test(A)))&&X("Pine v5/v6 required");let Q=P.shift(),le=/^strategy\(\s*"[^"\\\n]*"\s*((?:,\s*[^(),]+)*)\s*\)$/.exec(Q??"");le||X("Unsupported strategy declaration");let D={initialCapital:1e6,qty:1,commission:0,slippage:0,pyramiding:1},he=new Set;for(let A of le[1].split(",").slice(1)){let U=/^\s*(initial_capital|default_qty_type|default_qty_value|commission_type|commission_value|slippage|pyramiding)\s*=\s*(.*?)\s*$/.exec(A);(!U||he.has(U[1]))&&X("Unsupported or duplicate strategy configuration"),he.add(U[1]);let[J,O,W]=U;if(O==="default_qty_type"||O==="commission_type"){W!==(O==="default_qty_type"?"strategy.fixed":"strategy.commission.percent")&&X("Only fixed sizing and percent commission supported");continue}/^\d+(?:\.\d+)?$/.test(W)||X("Numeric literal required"),O==="initial_capital"&&(D.initialCapital=ze(W,1e9)),O==="default_qty_value"&&(D.qty=ze(W,1e6)),O==="commission_value"&&(D.commission=ze(W,5,!0)),O==="pyramiding"&&((!x||!Number.isSafeInteger(Number(W))||Number(W)>10)&&X("Pyramiding requires advanced mode and integer 0\u201310"),D.pyramiding=Math.max(1,Number(W))),O==="slippage"&&(D.slippage=ze(W,1e3,!0),(!Number.isInteger(D.slippage)||D.slippage&&!Number.isFinite(v))&&X("Slippage requires explicit tickSize"))}let ee="//@version="+C[1]+`
indicator("Strategy conditions")`,y=[],f=[],$=[],j=!1;for(let A=0;A<P.length;A++){let qe=function(r){let c={};for(let E of r.split(",").slice(1)){let b=/^\s*(qty|qty_percent|limit|stop)\s*=\s*(\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*)\s*$/.exec(E);(!b||Object.hasOwn(c,b[1]))&&X("Invalid or duplicate order option");let T=b[1],k=b[2];/^[A-Za-z_]/.test(k)?(x||X("Dynamic order arguments require advanced mode"),c[T]={series:k}):c[T]=ze(k,T==="qty_percent"?100:T==="qty"?1e6:1e12)}return c},U=P[A];if(/^[ \t]*(?:\/\/.*)?$/.test(U))continue;let J=/^if (.+)$/.exec(U);if(!J){(j||!/^[A-Za-z_][A-Za-z0-9_]*\s*=[^=]/.test(U)||/\b(?:strategy|request|alert|var)\b/.test(U))&&X("Only immutable signal definitions before order blocks supported"),y.push(U);continue}j=!0,$.length>=(x?12:2)&&X("Strategy order statement limit");let O=P[++A]??"",W=/^(?: {4}|\t)strategy\.entry\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*strategy\.(long|short)((?:\s*,\s*(?:qty|limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(O),oe=/^(?: {4}|\t)strategy\.close\(\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:qty|qty_percent)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(O),Ee=/^(?: {4}|\t)strategy\.cancel\(\s*"([A-Za-z0-9_-]{1,64})"\s*\)$/.exec(O),pe=/^(?: {4}|\t)strategy\.cancel_all\(\s*\)$/.exec(O),be=/^(?: {4}|\t)strategy\.close_all\(\s*\)$/.exec(O),Le=/^(?: {4}|\t)strategy\.exit\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*from_entry\s*=\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(O);if(W){let r=qe(W[3]);(r.limit&&r.stop||!x&&(r.limit||r.stop))&&X("Unsupported entry order type"),$.push({type:"entry",id:W[1],direction:W[2]==="long"?1:-1,qty:r.qty??D.qty,limit:r.limit,stop:r.stop})}else if(oe){let r=qe(oe[2]);(r.qty&&r.qty_percent||!x&&Object.keys(r).length)&&X("Unsupported close quantity"),$.push({type:"close",id:oe[1],qty:r.qty,qty_percent:r.qty_percent})}else if(x&&(Ee||pe))$.push(Ee?{type:"cancel",id:Ee[1]}:{type:"cancel_all"});else if(be&&x)$.push({type:"close_all"});else if(Le&&x){let r=qe(Le[3]);!r.limit&&!r.stop&&X("Bracket requires stop or limit"),$.push({type:"exit",id:Le[1],from:Le[2],limit:r.limit,stop:r.stop})}else X("Unsupported order statement");f.push("plot(("+J[1]+')?1:0,"Signal '+$.length+'")')}let F=x&&(D.pyramiding>1||$.filter(A=>A.type==="entry").length>1||$.some(A=>A.type==="close_all")),G=new Set($.filter(A=>A.type==="entry").map(A=>A.id));F?(!G.size||$.some(A=>A.type==="exit"||A.limit!==void 0||A.stop!==void 0||A.type==="close"&&!G.has(A.id)))&&X("Multi-entry mode supports market entries and closes only"):($.length<2||$[0].type!=="entry"||$.slice(1).some(A=>A.type==="entry"||!["cancel","cancel_all"].includes(A.type)&&(A.from??A.id)!==$[0].id)||$.filter(A=>A.type==="exit").length>1||!x&&$.length!==2)&&X("Expected one entry followed by matching exits");let q=De(I),re=q.body;(re.length!==1+y.length+$.length||re[0]?.expression?.callee?.name!=="strategy")&&X("Strategy parse mismatch");for(let A=0;A<$.length;A++){let U=re[1+y.length+A],J=U?.consequent?.body?.[0]?.expression;(U?.type!=="IfStatement"||U.alternate||U.consequent.body.length!==1||J?.callee?.object?.name!=="strategy"||J.callee.property?.name!==$[A].type||(["close_all","cancel_all"].includes($[A].type)?J.arguments.length!==0:wn(J.arguments[0])!==$[A].id))&&X("Strategy block parse mismatch")}let se=[...new Set($.flatMap(A=>["qty","qty_percent","limit","stop"].map(U=>A[U]?.series).filter(Boolean)))];se.length+f.length>12&&X("Strategy signal and dynamic series limit");let ie=Ue([ee,...y,...f,...se.map(A=>"plot("+A+")")].join(`
`),t,{interval:l,now:g}),ae=De([ee,...y,...f].join(`
`));Ye([ee,...y,...f].join(`
`),ae);let ve=A=>JSON.stringify(A,(U,J)=>["loc","start","end","raw"].includes(U)?void 0:J);for(let A=0;A<y.length;A++)ve(re[A+1])!==ve(ae.body[A+1])&&X("Strategy variable parse mismatch");for(let A=0;A<$.length;A++)ve(re[1+y.length+A].test)!==ve(ae.body[1+y.length+A].expression.arguments[0].test)&&X("Strategy condition parse mismatch");let fe=ie.plots.map(A=>A.points.map(U=>U.value));function Re(A,U){let J={...A};for(let O of["qty","qty_percent","limit","stop"])if(A[O]?.series){let W=fe[$.length+se.indexOf(A[O].series)][U];W===null&&X("Order argument unavailable on signal bar"),J[O]=ze(W,O==="qty_percent"?100:O==="qty"?1e6:1e12)}return J}let xe=$[0],Me=D.slippage*(v??0),We=D.commission/100;if(D.slippage&&t.some(A=>["open","high","low","close"].some(U=>Math.abs(A[U]/v-Math.round(A[U]/v))>1e-6))&&X("Tick grid mismatch"),F)return An({orders:$,signalValues:fe,resolveOrder:Re,candles:t,cfg:D,slip:Me,fee:We,version:Number(C[1])});let Be=[],ge=null,Y=null,ce=null,Fe=0;function ue(A,U,J){if(J.limit!==void 0&&J.stop!==void 0){(U===1&&J.limit>=J.stop||U===-1&&J.limit<=J.stop)&&X("Invalid bracket geometry");let O=ue(A,U,{limit:J.limit}),W=ue(A,U,{stop:J.stop});return O?.atOpen?O:W?.atOpen?W:(O&&W&&X("Ambiguous same-bar stop and limit"),O??W)}if(J.limit!==void 0){let O=J.limit;return(U===1?A.open<=O:A.open>=O)?{price:A.open,atOpen:!0}:U===1?A.low<=O?{price:O}:null:A.high>=O?{price:O}:null}if(J.stop!==void 0){let O=J.stop;return(U===1?A.open>=O:A.open<=O)?{price:A.open+U*Me,atOpen:!0}:U===1?A.high>=O?{price:O+Me}:null:A.low<=O?{price:O-Me}:null}return{price:A.open+U*Me,atOpen:!0}}function Ge(A,U,J){let O=Math.abs(ge.size),W=J.qty!==void 0?Math.min(J.qty,O):J.qty_percent!==void 0?O*J.qty_percent/100:O;(U<=0||W<=0)&&X("Invalid simulated exit");let oe=(ge.entry_price+U)*W*We,Ee=(U-ge.entry_price)*W*xe.direction-oe;Be.push({...ge,size:W*xe.direction,exit_id:J.id,exit_time:A.openTime,exit_price:U,commission:oe,profit:Ee}),Fe+=Ee;let pe=O-W;pe<1e-10?(ge=null,ce=null):ge={...ge,size:pe*xe.direction}}for(let A=0;A<t.length;A++){let U=t[A];if(Y?.type==="entry"){let W=ue(U,xe.direction,Y);if(W){let oe=W.price;(oe<=0||Y.qty*oe*(1+We)>D.initialCapital+Fe)&&X("Insufficient simulated capital"),ge={entry_id:xe.id,entry_time:U.openTime,entry_price:oe,size:xe.direction*Y.qty},Y=null}}else Y?.type==="close"&&(Ge(U,U.open-xe.direction*Me,Y),Y=null);if(ge&&ce){let W=ue(U,-xe.direction,ce);W&&Ge(U,W.price,ce)}let J=$.filter((W,oe)=>fe[oe][A]===1);if(J.length>1&&X("Ambiguous simultaneous signals"),!J.length)continue;let O=Re(J[0],A);O.type==="cancel_all"||O.type==="cancel"?(Y&&(O.type==="cancel_all"||Y.id===O.id)&&(Y=null),ce&&(O.type==="cancel_all"||ce.id===O.id)&&(ce=null)):O.type==="entry"&&!ge?Y=O:O.type==="close"&&ge?(ce&&X("Market close with active bracket is unsupported"),Y=O):O.type==="exit"&&ge&&(ce=O)}return{version:Number(C[1]),plots:[],compatibility:x?"mit_advanced_order_subset":"mit_fixed_market_strategy_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT numeric strategy subset",trades:Be,openTrades:ge?[ge]:[],pending:[...Y?[Y]:[],...ce?[ce]:[]],netProfit:Fe,positionSize:ge?.size??0,configuration:D,limitations:x?["Next-bar activation; literal or signal-bar numeric order arguments, one position, partial market closes and full bracket exit","Ambiguous intrabar fills rejected; no pyramiding, reversal, liquidation or external parity","No real orders"]:["Next observed open fills, fixed size, one position, full close","No liquidation, intrabar path, reversal, limit or stop orders","No external parity or real orders"]}}}function An({orders:e,signalValues:t,resolveOrder:l,candles:g,cfg:v,slip:x,fee:I,version:P}){let C=[],Q=[],le=null,D=0,he=()=>Math.sign(C[0]?.size??0),ee=()=>C.reduce((f,$)=>f+Math.abs($.size),0);function y(f,$,j,F){(F<=0||!Number.isFinite(F))&&X("Invalid simulated exit price");for(let G=0;G<C.length&&$>1e-10;){let q=C[G],re=Math.abs(q.size),se=Math.min($,re),ie=Math.sign(q.size),ae=(q.entry_price+F)*se*I,ve=(F-q.entry_price)*se*ie-ae;Q.push({...q,size:se*ie,exit_id:j,exit_time:f.openTime,exit_price:F,commission:ae,profit:ve}),D+=ve,$-=se,re-se<1e-10?C.splice(G,1):(q.size=ie*(re-se),G++)}}for(let f=0;f<g.length;f++){let $=g[f];if(le){let F=le;if(le=null,F.type==="entry"){let G=$.open+F.direction*x;if(G<=0&&X("Invalid simulated entry price"),he()&&he()!==F.direction&&y($,ee(),F.id,G),C.length<v.pyramiding){let q=(ee()+F.qty)*G,re=C.reduce((se,ie)=>se+(G-ie.entry_price)*ie.size-Math.abs(ie.size)*ie.entry_price*I,0);q+F.qty*G*I>v.initialCapital+D+re&&X("Insufficient simulated capital"),C.push({entry_id:F.id,entry_time:$.openTime,entry_price:G,size:F.direction*F.qty})}}else if(C.length){let G=F.type==="close_all"?ee():C.filter(re=>re.entry_id===F.id).reduce((re,se)=>re+Math.abs(se.size),0),q=Math.min(G,F.qty??G*(F.qty_percent??100)/100);q>0&&y($,q,F.id??"close_all",$.open-he()*x)}}let j=e.map((F,G)=>t[G][f]===1?F:null).filter(Boolean);if(j.length>1&&X("Ambiguous simultaneous signals"),j.length){let F=l(j[0],f);(F.type==="entry"&&(he()!==F.direction||C.length<v.pyramiding)||F.type==="close_all"&&C.length||F.type==="close"&&C.some(G=>G.entry_id===F.id))&&(le=F)}}return{version:P,plots:[],compatibility:"mit_advanced_market_multi_entry_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT multi-entry market subset",trades:Q,openTrades:C,pending:le?[le]:[],netProfit:D,positionSize:C.reduce((f,$)=>f+$.size,0),configuration:v,limitations:["Next-open market fills; bounded pyramiding, FIFO closes, direction reversal","No simultaneous signals, conditional multi-entry orders, liquidation or external parity","No real orders"]}}}var Ze={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440},En=async e=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e))),t=>t.toString(16).padStart(2,"0")).join("");function _t(e){if(typeof e!="string"||e.length>524288||new TextEncoder().encode(e).length>524288)throw Error("OHLCV file exceeds 512 KiB");let t=JSON.parse(e),{datasetId:l,source:g,symbol:v,timeframe:x,rows:I,tickSize:P,contexts:C}=t??{};for(let ee of[l,g,v])if(typeof ee!="string"||ee.length>120||!ee.trim()||/[\u0000-\u001f\u007f]/.test(ee))throw Error("Invalid dataset identity");if(typeof x!="string"||!Object.hasOwn(Ze,x)||!Array.isArray(I)||!I.length||I.length>2e3)throw Error("Invalid timeframe or row count");if(P!==void 0&&(!Number.isFinite(P)||P<1e-8||P>1e6))throw Error("Invalid tickSize");let Q=Ze[x]*6e4,le,D=I.map(ee=>{let{timestamp:y,open:f,high:$,low:j,close:F,volume:G}=ee??{};if(!Number.isSafeInteger(y)||y<0||y+Q>864e13||le!==void 0&&y!==le+Q||![f,$,j,F,G].every(Number.isFinite)||$<Math.max(f,F,j)||j>Math.min(f,F)||G<0)throw Error("Invalid or discontinuous OHLCV");return le=y,{openTime:y,open:f,high:$,low:j,close:F,volume:G}}),he=[];if(C!==void 0){if(!Array.isArray(C)||C.length>4)throw Error("Up to four explicit external contexts supported");let ee=new Set;for(let y of C){if(!y||Object.hasOwn(y,"contexts"))throw Error("Nested external contexts unsupported");let f=_t(JSON.stringify(y)),$=JSON.stringify([f.identity.symbol,f.identity.timeframe]);if(ee.has($)||f.identity.symbol===v)throw Error("Duplicate or same-symbol external context");ee.add($),he.push({symbol:f.identity.symbol,interval:Ze[f.identity.timeframe]*6e4,candles:f.candles,identity:f.identity})}}return{identity:{datasetId:l,source:g,symbol:v,timeframe:x,...P===void 0?{}:{tickSize:P},...he.length?{contexts:he.map(ee=>ee.identity)}:{}},candles:D,contexts:he}}async function kn({source:e,dataset:t,mode:l},g=()=>{}){if(l!==void 0&&!["indicator","alert-replay","strategy","advanced-strategy"].includes(l))return{parse:"not run",execution:"unavailable",error:"Unsupported Pine execution mode."};let v;try{v=_t(t)}catch(x){return{parse:"not run",execution:"not run",error:String(x.message).slice(0,500)}}try{let x={interval:Ze[v.identity.timeframe]*6e4,tickSize:v.identity.tickSize,alertReplay:l==="alert-replay",advanced:l==="advanced-strategy",contexts:v.contexts},I=["strategy","advanced-strategy"].includes(l)?yt(e,v.candles,x):Ue(e,v.candles,x);return g(),{...I,parse:"passed",execution:"passed",data:{...v.identity,sha256:await En(t),rows:v.candles.length,firstOpen:v.candles[0].openTime,lastOpen:v.candles.at(-1).openTime}}}catch(x){return{parse:"failed",execution:"not run",error:String(x.message).slice(0,500)}}}if(typeof DedicatedWorkerGlobalScope<"u"&&globalThis instanceof DedicatedWorkerGlobalScope){for(let e of["fetch","XMLHttpRequest","WebSocket","WebSocketStream","EventSource","WebTransport","RTCPeerConnection","webkitRTCPeerConnection","importScripts","Worker","SharedWorker","BroadcastChannel","indexedDB","caches"])Object.defineProperty(globalThis,e,{value:void 0,writable:!1,configurable:!1});globalThis.addEventListener("message",async({data:e,ports:[t]})=>{if(t)try{let l=await kn(e,()=>t.postMessage({type:"parsed"}));t.postMessage({type:"result",result:l})}finally{t.close()}},{once:!0})}export{_t as parseMitDataset,kn as runMitIndicator};
