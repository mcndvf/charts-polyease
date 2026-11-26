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
var Te={"Std.greaterOrEqual":{stdName:"Std.greaterOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.lessOrEqual":{stdName:"Std.lessOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.equal":{stdName:"Std.equal",returnsBoolean:!0,supportsEpsilon:!0},"Std.greater":{stdName:"Std.greater",returnsBoolean:!0,supportsEpsilon:!0},"Std.less":{stdName:"Std.less",returnsBoolean:!0,supportsEpsilon:!0}},$e={"Std.ge":{stdName:"Std.ge",returnsBoolean:!1},"Std.le":{stdName:"Std.le",returnsBoolean:!1},"Std.eq":{stdName:"Std.eq",returnsBoolean:!1},"Std.neq":{stdName:"Std.neq",returnsBoolean:!1},"Std.gt":{stdName:"Std.gt",returnsBoolean:!1},"Std.lt":{stdName:"Std.lt",returnsBoolean:!1}};({...Te,...$e});var Re={"math.abs":{jsName:"Math.abs",isMath:!0,argCount:1,description:"Absolute value"},"math.sign":{jsName:"Math.sign",isMath:!0,argCount:1,description:"Sign of number (-1, 0, 1)"},"math.floor":{jsName:"Math.floor",isMath:!0,argCount:1,description:"Round down to nearest integer"},"math.ceil":{jsName:"Math.ceil",isMath:!0,argCount:1,description:"Round up to nearest integer"},"math.round":{jsName:"Math.round",isMath:!0,argCount:1,description:"Round to nearest integer"},"math.round_to_mintick":{jsName:"_roundToMintick",isMath:!1,argCount:1,description:"Round to minimum tick size"}},Pe={"math.pow":{jsName:"Math.pow",isMath:!0,argCount:2,description:"Base raised to power"},"math.sqrt":{jsName:"Math.sqrt",isMath:!0,argCount:1,description:"Square root"},"math.exp":{jsName:"Math.exp",isMath:!0,argCount:1,description:"e raised to power"},"math.log":{jsName:"Math.log",isMath:!0,argCount:1,description:"Natural logarithm"},"math.log10":{jsName:"Math.log10",isMath:!0,argCount:1,description:"Base 10 logarithm"}},Le={"math.sin":{jsName:"Math.sin",isMath:!0,argCount:1,description:"Sine (radians)"},"math.cos":{jsName:"Math.cos",isMath:!0,argCount:1,description:"Cosine (radians)"},"math.tan":{jsName:"Math.tan",isMath:!0,argCount:1,description:"Tangent (radians)"},"math.asin":{jsName:"Math.asin",isMath:!0,argCount:1,description:"Arcsine (returns radians)"},"math.acos":{jsName:"Math.acos",isMath:!0,argCount:1,description:"Arccosine (returns radians)"},"math.atan":{jsName:"Math.atan",isMath:!0,argCount:1,description:"Arctangent (returns radians)"},"math.todegrees":{jsName:"_toDegrees",isMath:!1,argCount:1,description:"Convert radians to degrees"},"math.toradians":{jsName:"_toRadians",isMath:!1,argCount:1,description:"Convert degrees to radians"}},Be={"math.max":{jsName:"Math.max",isMath:!0,minArgs:2,description:"Maximum of values"},"math.min":{jsName:"Math.min",isMath:!0,minArgs:2,description:"Minimum of values"},"math.avg":{jsName:"_avg",isMath:!1,minArgs:2,description:"Average of values"},"math.sum":{jsName:"_pineSum",isMath:!1,minArgs:1,description:"Sum of values"}},Oe={"math.random":{jsName:"Math.random",isMath:!0,argCount:0,description:"Random number between 0 and 1"}},Ne={...Re,...Pe,...Le,...Be,...Oe};var Fe={"ta.sma":{stdName:"Std.sma",needsSeries:!0,contextArg:!0,argCount:2,description:"Simple Moving Average"},"ta.ema":{stdName:"Std.ema",needsSeries:!0,contextArg:!0,argCount:2,description:"Exponential Moving Average"},"ta.wma":{stdName:"Std.wma",needsSeries:!0,contextArg:!0,argCount:2,description:"Weighted Moving Average"},"ta.rma":{stdName:"Std.rma",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Moving Average (used in RSI)"},"ta.vwma":{stdName:"Std.vwma",needsSeries:!0,contextArg:!0,argCount:2,description:"Volume-Weighted Moving Average"},"ta.swma":{stdName:"Std.swma",needsSeries:!0,contextArg:!0,argCount:1,description:"Symmetrically Weighted Moving Average (length 4)"},"ta.alma":{stdName:"Std.alma",needsSeries:!0,contextArg:!0,argCount:4,description:"Arnaud Legoux Moving Average (series, length, offset, sigma)"},"ta.hma":{stdName:"StdPlus.hma",needsSeries:!0,contextArg:!0,argCount:2,description:"Hull Moving Average"},"ta.linreg":{stdName:"Std.linreg",needsSeries:!0,contextArg:!0,argCount:3,description:"Linear Regression (series, length, offset)"},"ta.smma":{stdName:"Std.smma",needsSeries:!0,contextArg:!0,argCount:2,description:"Smoothed Moving Average (SMMA)"},"ta.sum":{stdName:"Std.sum",needsSeries:!0,contextArg:!0,argCount:2,description:"Sliding sum of last y values of x"}},De={"ta.rsi":{stdName:"Std.rsi",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Strength Index"},"ta.stoch":{stdName:"Std.stoch",needsSeries:!1,contextArg:!0,argCount:4,description:"Stochastic (close, high, low, length)"},"ta.tsi":{stdName:"Std.tsi",needsSeries:!0,contextArg:!0,argCount:3,description:"True Strength Index (series, short, long)"},"ta.cci":{stdName:"Std.cci",needsSeries:!0,contextArg:!0,argCount:2,description:"Commodity Channel Index (source, length)"},"ta.mfi":{stdName:"Std.mfi",needsSeries:!1,contextArg:!0,argCount:2,description:"Money Flow Index (hlc3, length)"},"ta.roc":{stdName:"Std.roc",needsSeries:!0,contextArg:!0,argCount:2,description:"Rate of Change"},"ta.mom":{stdName:"StdPlus.mom",needsSeries:!0,contextArg:!0,argCount:2,description:"Momentum"},"ta.change":{stdName:"Std.change",needsSeries:!0,contextArg:!1,argCount:2,description:"Difference from n bars ago"},"ta.percentrank":{stdName:"Std.percentrank",needsSeries:!0,contextArg:!0,argCount:2,description:"Percent Rank"},"ta.wpr":{stdName:"StdPlus.wpr",needsSeries:!1,contextArg:!0,argCount:1,description:"Williams %R oscillator (-100 to 0 range)"},"ta.cmo":{stdName:"StdPlus.cmo",needsSeries:!0,contextArg:!0,argCount:2,description:"Chande Momentum Oscillator"},"ta.ao":{stdName:"StdPlus.ao",needsSeries:!1,contextArg:!0,argCount:0,description:"Awesome Oscillator (Bill Williams)"}},Ve={"ta.atr":{stdName:"Std.atr",needsSeries:!1,contextArg:!0,argCount:1,description:"Average True Range"},"ta.tr":{stdName:"Std.tr",needsSeries:!1,contextArg:!0,argCount:0,description:"True Range"},"ta.stdev":{stdName:"Std.stdev",needsSeries:!0,contextArg:!0,argCount:2,description:"Standard Deviation"},"ta.variance":{stdName:"Std.variance",needsSeries:!0,contextArg:!0,argCount:2,description:"Variance"},"ta.dev":{stdName:"Std.dev",needsSeries:!0,contextArg:!0,argCount:2,description:"Deviation from SMA"}},Ue={"ta.highest":{stdName:"Std.highest",needsSeries:!0,contextArg:!0,argCount:2,description:"Highest value over length bars"},"ta.lowest":{stdName:"Std.lowest",needsSeries:!0,contextArg:!0,argCount:2,description:"Lowest value over length bars"},"ta.highestbars":{stdName:"Std.highestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to highest bar"},"ta.lowestbars":{stdName:"Std.lowestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to lowest bar"},"ta.median":{stdName:"Std.median",needsSeries:!0,contextArg:!0,argCount:2,description:"Median value over length bars"},"ta.mode":{stdName:"Std.mode",needsSeries:!0,contextArg:!0,argCount:2,description:"Mode value over length bars"}},ze={"ta.adx":{stdName:"Std.adx",needsSeries:!1,contextArg:!0,argCount:2,description:"Average Directional Index (diLength, adxSmoothing)"},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, atrPeriod)"},"ta.sar":{stdName:"Std.sar",needsSeries:!1,contextArg:!0,argCount:3,description:"Parabolic SAR (start, inc, max)"},"ta.pivothigh":{stdName:"Std.pivothigh",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot High (series, leftbars, rightbars)"},"ta.pivotlow":{stdName:"Std.pivotlow",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot Low (series, leftbars, rightbars)"}},We={"ta.cross":{stdName:"Std.cross",needsSeries:!1,contextArg:!0,argCount:2,description:"Two series crossed each other"},"ta.crossover":{stdName:"StdPlus.crossover",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed above second"},"ta.crossunder":{stdName:"StdPlus.crossunder",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed below second"},"ta.rising":{stdName:"Std.rising",needsSeries:!0,contextArg:!0,argCount:2,description:"Series rising for length bars"},"ta.falling":{stdName:"Std.falling",needsSeries:!0,contextArg:!0,argCount:2,description:"Series falling for length bars"}},Ge={"ta.obv":{stdName:"Std.obv",needsSeries:!1,contextArg:!0,argCount:0,description:"On Balance Volume"},"ta.cum":{stdName:"Std.cum",needsSeries:!0,contextArg:!0,argCount:1,description:"Cumulative sum"},"ta.accdist":{stdName:"Std.accdist",needsSeries:!1,contextArg:!0,argCount:0,description:"Accumulation/Distribution Index"},"ta.vwap":{stdName:"StdPlus.vwap",needsSeries:!1,contextArg:!0,argCount:0,description:"Volume-Weighted Average Price"}},je={"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)"},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)"},"ta.bbw":{stdName:"StdPlus.bbw",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands Width"},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)"},"ta.kcw":{stdName:"StdPlus.kcw",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels Width"},"ta.donchian":{stdName:"Std.donchian",needsSeries:!1,contextArg:!0,argCount:1,description:"Donchian Channels"}},qe={"ta.correlation":{stdName:"Std.correlation",needsSeries:!1,contextArg:!0,argCount:3,description:"Correlation coefficient (series1, series2, length)"},"ta.cov":{stdName:"Std.cov",needsSeries:!1,contextArg:!0,argCount:3,description:"Covariance (series1, series2, length)"}},He={"ta.barssince":{stdName:"Std.barssince",needsSeries:!1,contextArg:!0,argCount:1,description:"Bars since condition was true"},"ta.valuewhen":{stdName:"Std.valuewhen",needsSeries:!1,contextArg:!0,argCount:3,description:"Value when condition was true (condition, source, occurrence)"}},ve={"ta.macd":{stdName:"StdPlus.macd",needsSeries:!0,contextArg:!0,argCount:4,description:"MACD (series, fastLen, slowLen, signalLen)",outputCount:3,outputNames:["macdLine","signalLine","histogram"]},"ta.dmi":{stdName:"Std.dmi",needsSeries:!1,contextArg:!0,argCount:2,description:"Directional Movement Index (diLength, adxSmoothing)",outputCount:5,outputNames:["plusDI","minusDI","dx","adx","adxr"]},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, period)",outputCount:2,outputNames:["supertrend","direction"]}},xe={...Fe,...De,...Ve,...Ue,...ze,...We,...Ge,...je,...qe,...He},Ke={year:{stdName:"Std.year",needsContext:!0,description:"Year of current bar in exchange timezone"},month:{stdName:"Std.month",needsContext:!0,description:"Month of current bar (1-12)"},weekofyear:{stdName:"Std.weekofyear",needsContext:!0,description:"Week number of year"},dayofmonth:{stdName:"Std.dayofmonth",needsContext:!0,description:"Day of month (1-31)"},dayofweek:{stdName:"Std.dayofweek",needsContext:!0,description:"Day of week (1=Sunday, 7=Saturday)"},hour:{stdName:"Std.hour",needsContext:!0,description:"Hour (0-23)"},minute:{stdName:"Std.minute",needsContext:!0,description:"Minute (0-59)"},second:{stdName:"Std.second",needsContext:!0,description:"Second (0-59)"}},Ye={"timeframe.period":{stdName:"Std.period",needsContext:!0,description:'Current resolution string (e.g., "60", "D", "W")'},"timeframe.isdwm":{stdName:"Std.isdwm",needsContext:!0,description:"Is daily, weekly, or monthly timeframe"},"timeframe.isintraday":{stdName:"Std.isintraday",needsContext:!0,description:"Is intraday timeframe"},"timeframe.isdaily":{stdName:"Std.isdaily",needsContext:!0,description:"Is daily timeframe"},"timeframe.isweekly":{stdName:"Std.isweekly",needsContext:!0,description:"Is weekly timeframe"},"timeframe.ismonthly":{stdName:"Std.ismonthly",needsContext:!0,description:"Is monthly timeframe"},"timeframe.multiplier":{stdName:"Std.interval",needsContext:!0,description:"Timeframe multiplier"}},Je={time:{stdName:"Std.time",needsContext:!0,description:"UNIX time of current bar opening"},time_close:{stdName:"_getTimeClose",needsContext:!0,description:"UNIX time of current bar closing (calculated from bar open + timeframe)"},time_tradingday:{stdName:"_getTradingDayTime",needsContext:!0,description:"UNIX time of trading day start (midnight of the trading day)"}},Ze={"session.ismarket":{stdName:"_isMarketSession",needsContext:!0,description:"Is regular market session"},"session.ispremarket":{stdName:"_isPremarket",needsContext:!0,description:"Is premarket session"},"session.ispostmarket":{stdName:"_isPostmarket",needsContext:!0,description:"Is postmarket session"}},Se={...Ke,...Ye,...Je,...Ze},Xe={"array.new":{stdName:"_arrayNew",description:"Create new array (Pine v6 generic, type stripped by parser)"},"array.new_line":{stdName:"_arrayNewLine",description:"Create new line array"},"array.new_box":{stdName:"_arrayNewBox",description:"Create new box array"},"array.new_label":{stdName:"_arrayNewLabel",description:"Create new label array"},"array.new_table":{stdName:"_arrayNewTable",description:"Create new table array"},"array.new_color":{stdName:"_arrayNewAny",description:"Create new color array"},"array.new_map":{stdName:"_arrayNewAny",description:"Create new map array"},"array.new_matrix":{stdName:"_arrayNewAny",description:"Create new matrix array"},"array.new_float":{stdName:"_arrayNewFloat",description:"Create new float array"},"array.new_int":{stdName:"_arrayNewInt",description:"Create new int array"},"array.new_bool":{stdName:"_arrayNewBool",description:"Create new bool array"},"array.new_string":{stdName:"_arrayNewString",description:"Create new string array"},"array.push":{stdName:"_arrayPush",description:"Add element to end"},"array.unshift":{stdName:"_arrayUnshift",description:"Add element to start"},"array.pop":{stdName:"_arrayPop",description:"Remove and return last element"},"array.shift":{stdName:"_arrayShift",description:"Remove and return first element"},"array.remove":{stdName:"_arrayRemove",description:"Remove and return element at index"},"array.get":{stdName:"_arrayGet",description:"Get element at index"},"array.set":{stdName:"_arraySet",description:"Set element at index"},"array.size":{stdName:"_arraySize",description:"Get array size"},"array.avg":{stdName:"_arrayAvg",description:"Average of array elements"},"array.sum":{stdName:"_arraySum",description:"Sum of array elements"},"array.min":{stdName:"_arrayMin",description:"Minimum element"},"array.max":{stdName:"_arrayMax",description:"Maximum element"},"array.stdev":{stdName:"_arrayStdev",description:"Standard deviation of elements"},"array.variance":{stdName:"_arrayVariance",description:"Variance of elements"},"array.sort":{stdName:"_arraySort",description:"Sort array"},"array.reverse":{stdName:"_arrayReverse",description:"Reverse array"},"array.slice":{stdName:"_arraySlice",description:"Get array slice"},"array.concat":{stdName:"_arrayConcat",description:"Concatenate arrays"},"array.copy":{stdName:"_arrayCopy",description:"Copy array"},"array.clear":{stdName:"_arrayClear",description:"Clear array"},"array.includes":{stdName:"_arrayIncludes",description:"Check if array includes value"},"array.indexof":{stdName:"_arrayIndexOf",description:"Find index of value"},"array.lastindexof":{stdName:"_arrayLastIndexOf",description:"Find last index of value"},"array.join":{stdName:"_arrayJoin",description:"Join array to string"},"array.from":{stdName:"_arrayFrom",description:"Create array from argument list"}},Qe=`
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
`,et={"barstate.isfirst":{stdName:"(Std.n(context) === 0)",description:"Is first bar"},"barstate.islast":{stdName:"_isLastBar",description:"Is last bar"},"barstate.ishistory":{stdName:"_isHistoryBar",description:"Is historical bar (not realtime)"},"barstate.isrealtime":{stdName:"_isRealtimeBar",description:"Is realtime bar"},"barstate.isnew":{stdName:"_isNewBar",description:"Is new bar (first tick of bar)"},"barstate.isconfirmed":{stdName:"_isConfirmedBar",description:"Is bar confirmed (closed)"},"barstate.islastconfirmedhistory":{stdName:"_isLastConfirmedHistoryBar",description:"Is the last confirmed historical bar"}},tt=`
// Bar state helpers
const _isLastBar = false; // Would need chart data to determine
const _isHistoryBar = true; // Assume history during replay
const _isRealtimeBar = false;
const _isNewBar = true; // Simplified
const _isConfirmedBar = true; // Simplified
const _isLastConfirmedHistoryBar = false; // Simplified
`,nt={"color.rgb":{stdName:"_colorRgb",description:"Create color from RGB values"},"color.new":{stdName:"_colorNew",description:"Create color with transparency"},"color.r":{stdName:"_colorR",description:"Extract red component"},"color.g":{stdName:"_colorG",description:"Extract green component"},"color.b":{stdName:"_colorB",description:"Extract blue component"},"color.t":{stdName:"_colorT",description:"Extract transparency"}},rt=`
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
`,st={"map.new":{stdName:"_mapNew",description:"Create new Map (Pine v6 generic, type stripped by parser)"},"map.put":{stdName:"_mapPut",description:"Set key/value (returns the map)"},"map.put_all":{stdName:"_mapPutAll",description:"Merge another map in"},"map.get":{stdName:"_mapGet",description:"Read value by key"},"map.contains":{stdName:"_mapContains",description:"Test for key presence"},"map.remove":{stdName:"_mapRemove",description:"Delete by key"},"map.size":{stdName:"_mapSize",description:"Number of entries"},"map.keys":{stdName:"_mapKeys",description:"All keys as an array"},"map.values":{stdName:"_mapValues",description:"All values as an array"},"map.clear":{stdName:"_mapClear",description:"Drop all entries"},"map.copy":{stdName:"_mapCopy",description:"Shallow copy"}};var it={"matrix.new":{stdName:"_matrixNew",description:"Create a new matrix"},"matrix.rows":{stdName:"_matrixRows",description:"Get row count"},"matrix.columns":{stdName:"_matrixColumns",description:"Get column count"},"matrix.get":{stdName:"_matrixGet",description:"Read a matrix cell"},"matrix.set":{stdName:"_matrixSet",description:"Write a matrix cell"},"matrix.add_row":{stdName:"_matrixAddRow",description:"Insert a row"},"matrix.remove_row":{stdName:"_matrixRemoveRow",description:"Remove a row"}};var at={"str.length":{stdName:"_strLength",description:"String length"},"str.contains":{stdName:"_strContains",description:"Check if string contains substring"},"str.startswith":{stdName:"_strStartsWith",description:"Check if string starts with prefix"},"str.endswith":{stdName:"_strEndsWith",description:"Check if string ends with suffix"},"str.substring":{stdName:"_strSubstring",description:"Extract substring"},"str.replace":{stdName:"_strReplace",description:"Replace first occurrence"},"str.replace_all":{stdName:"_strReplaceAll",description:"Replace all occurrences"},"str.lower":{stdName:"_strLower",description:"Convert to lowercase"},"str.upper":{stdName:"_strUpper",description:"Convert to uppercase"},"str.split":{stdName:"_strSplit",description:"Split string"},"str.format":{stdName:"_strFormat",description:"Format string with placeholders"}},ot=`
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
`,lt={"syminfo.ticker":{stdName:"Std.ticker",description:'Symbol ticker (e.g., "AAPL")'},"syminfo.tickerid":{stdName:"Std.tickerid",description:'Full symbol ID (e.g., "NASDAQ:AAPL")'},"syminfo.prefix":{stdName:"Std.tickerid",description:'Exchange prefix (e.g., "NASDAQ")'},"syminfo.currency":{stdName:"Std.currencyCode",description:'Currency code (e.g., "USD")'},"syminfo.basecurrency":{stdName:"Std.currencyCode",description:"Base currency for forex pairs"},"syminfo.mintick":{stdName:"_mintick",description:"Minimum tick size"},"syminfo.pointvalue":{stdName:"_pointvalue",description:"Point value"},"syminfo.timezone":{stdName:"_timezone",description:"Symbol timezone"},"syminfo.type":{stdName:"_symboltype",description:"Symbol type (stock, forex, crypto, etc.)"}},ct=`
// Symbol info helpers
const _mintick = context.symbol.minmov / context.symbol.pricescale;
const _pointvalue = context.symbol.pointvalue || 1;
const _timezone = context.symbol.timezone || 'Etc/UTC';
const _symboltype = context.symbol.type || 'stock';
`,ut={na:{stdName:"Std.na",description:"Check if value is NaN (returns 1 for true, 0 for false)"},nz:{stdName:"Std.nz",description:"Replace NaN with 0 or specified replacement value"},fixnan:{stdName:"Std.fixnan",description:"Replace NaN with last non-NaN value"}},dt={ge:{stdName:"Std.ge",description:"Greater than or equal (>=)"},le:{stdName:"Std.le",description:"Less than or equal (<=)"},gt:{stdName:"Std.gt",description:"Greater than (>)"},lt:{stdName:"Std.lt",description:"Less than (<)"},eq:{stdName:"Std.eq",description:"Equal (==)"},neq:{stdName:"Std.neq",description:"Not equal (!=)"},iff:{stdName:"Std.iff",description:"Ternary if-then-else: iff(condition, thenValue, elseValue)"}},pt={eps:{stdName:"Std.eps",description:"Machine epsilon (smallest difference)"},isZero:{stdName:"Std.isZero",description:"Check if value is zero or very close to zero"},toBool:{stdName:"Std.toBool",description:"Convert to boolean (0 = false, non-zero = true)"}},ht={bool:{stdName:"Std.toBool",description:"Convert to boolean"},int:{stdName:"Math.floor",description:"Convert to integer (truncate)"},float:{stdName:"Number",description:"Convert to float"},"str.tostring":{stdName:"String",description:"Convert to string"}},mt={"runtime.error":{stdName:"Std.error",description:"Display runtime error"}},ft={plot:{stdName:"Std.plot",description:"Plot series on chart"},plotshape:{stdName:"Std.plotshape",description:"Plot shape on chart"},plotchar:{stdName:"Std.plotchar",description:"Plot char on chart"},plotarrow:{stdName:"Std.plotarrow",description:"Plot arrow on chart"},bgcolor:{stdName:"Std.bgcolor",description:"Fill background color"},fill:{stdName:"Std.fill",description:"Fill area between plots"}},Ut=`${ct}
${tt}
${rt}
${ot}
${Qe}`,gt={...ut,...dt,...pt,...ht,...lt,...et,...nt,...at,...Xe,...st,...it,...mt,...ft};var pe=["left","top","right","bottom","border_color","border_width","border_style","extend","xloc","bgcolor","text","text_size","text_color","text_halign","text_valign","text_wrap","force_overlay","text_font_family"],he=["x1","y1","x2","y2","xloc","extend","color","style","width","force_overlay"],me=["x","y","text","xloc","yloc","color","style","textcolor","size","textalign","tooltip","text_font_family","force_overlay","text_formatting"],fe=["line1","line2","color"],ge=["position","columns","rows","bgcolor","frame_color","frame_width","border_color","border_width","force_overlay"],ye=["table_id","column","row","text","width","height","text_color","text_halign","text_valign","text_size","bgcolor","tooltip","text_font_family","text_formatting"],yt={box:{name:"box",functions:{new:{canonicalArgs:pe,handleFields:{left:"left",top:"top",right:"right",bottom:"bottom",border_color:"border_color",border_width:"border_width",border_style:"border_style",extend:"extend",xloc:"xloc",bgcolor:"bgcolor",text:"text",text_size:"text_size",text_color:"text_color",text_halign:"text_halign",text_valign:"text_valign",text_wrap:"text_wrap",force_overlay:"force_overlay",text_font_family:"text_font_family"},visualEventArgs:pe},delete:{canonicalArgs:["id"]},set_left:{canonicalArgs:["id","left"]},set_right:{canonicalArgs:["id","right"]},set_top:{canonicalArgs:["id","top"]},set_bottom:{canonicalArgs:["id","bottom"]},set_extend:{canonicalArgs:["id","extend"]},set_bgcolor:{canonicalArgs:["id","color"]},set_border_color:{canonicalArgs:["id","color"]},set_border_width:{canonicalArgs:["id","width"]},set_text_color:{canonicalArgs:["id","color"]},get_left:{canonicalArgs:["id"]},get_right:{canonicalArgs:["id"]},get_top:{canonicalArgs:["id"]},get_bottom:{canonicalArgs:["id"]}},constants:[]},line:{name:"line",functions:{new:{canonicalArgs:he,handleFields:{x1:"x1",y1:"y1",x2:"x2",y2:"y2",xloc:"xloc",extend:"extend",color:"color",style:"style",width:"width",force_overlay:"force_overlay"},visualEventArgs:he},delete:{canonicalArgs:["id"]},set_x2:{canonicalArgs:["id","x2"]},set_xy1:{canonicalArgs:["id","x","y"]},set_xy2:{canonicalArgs:["id","x","y"]},set_color:{canonicalArgs:["id","color"]},get_x2:{canonicalArgs:["id"]},get_y1:{canonicalArgs:["id"]},get_y2:{canonicalArgs:["id"]}},constants:[{name:"style_solid",value:"solid"},{name:"style_dashed",value:"dashed"},{name:"style_dotted",value:"dotted"},{name:"style_arrow_left",value:"arrow_left"},{name:"style_arrow_right",value:"arrow_right"},{name:"style_arrow_both",value:"arrow_both"}]},label:{name:"label",functions:{new:{canonicalArgs:me,handleFields:{x:"x",y:"y",text:"text",xloc:"xloc",yloc:"yloc",color:"color",style:"style",textcolor:"textcolor",size:"size",textalign:"textalign",tooltip:"tooltip",text_font_family:"text_font_family",force_overlay:"force_overlay",text_formatting:"text_formatting"},visualEventArgs:me},delete:{canonicalArgs:["id"]},set_text:{canonicalArgs:["id","text"]},get_text:{canonicalArgs:["id"]},set_tooltip:{canonicalArgs:["id","tooltip"]},set_textcolor:{canonicalArgs:["id","color"]},set_style:{canonicalArgs:["id","style"]},set_xy:{canonicalArgs:["id","x","y"]},set_x:{canonicalArgs:["id","x"]},set_y:{canonicalArgs:["id","y"]},get_y:{canonicalArgs:["id"]}},constants:[{name:"style_none",value:"none"},{name:"style_xcross",value:"xcross"},{name:"style_cross",value:"cross"},{name:"style_triangleup",value:"triangleup"},{name:"style_triangledown",value:"triangledown"},{name:"style_flag",value:"flag"},{name:"style_circle",value:"circle"},{name:"style_arrowup",value:"arrowup"},{name:"style_arrowdown",value:"arrowdown"},{name:"style_square",value:"square"},{name:"style_diamond",value:"diamond"},{name:"style_label_up",value:"label_up"},{name:"style_label_down",value:"label_down"},{name:"style_label_left",value:"label_left"},{name:"style_label_right",value:"label_right"},{name:"style_label_lower_left",value:"label_lower_left"},{name:"style_label_lower_right",value:"label_lower_right"},{name:"style_label_upper_left",value:"label_upper_left"},{name:"style_label_upper_right",value:"label_upper_right"},{name:"style_label_center",value:"label_center"}]},linefill:{name:"linefill",functions:{new:{canonicalArgs:fe,handleFields:{line1:"line1",line2:"line2",color:"color"},visualEventArgs:fe},delete:{canonicalArgs:["id"]},set_color:{canonicalArgs:["id","color"]},get_line1:{canonicalArgs:["id"]},get_line2:{canonicalArgs:["id"]}},constants:[]},table:{name:"table",functions:{new:{canonicalArgs:ge,handleFields:{position:"position",columns:"columns",rows:"rows",bgcolor:"bgcolor",frame_color:"frame_color",frame_width:"frame_width",border_color:"border_color",border_width:"border_width",force_overlay:"force_overlay"},visualEventArgs:ge},cell:{canonicalArgs:ye,visualEventArgs:ye},clear:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]},merge_cells:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]}},constants:[]}};function _t(e){return yt[e]}function bt(e,t){return _t(e)?.functions[t]}var _e=new Map;function Nt(){let e=[xe,Ne,Se,gt,ve];for(let t of e)for(let[r,i]of Object.entries(t))_e.has(r)||_e.set(r,i)}Nt();var vt={"box.new":{colors:["border_color","bgcolor"],linewidth:"border_width"},"label.new":{colors:["color","textcolor"]},"line.new":{colors:["color"],linewidth:"width"},"linefill.new":{colors:["color"]},"table.cell":{colors:["text_color","bgcolor"]}};function xt(){let e={};for(let[t,r]of Object.entries(vt)){let[i,o]=t.split("."),c=i&&o?bt(i,o)?.visualEventArgs:void 0;if(!c)continue;let g=r.colors.map(I=>c.indexOf(I)).filter(I=>I>=0),N=r.linewidth===void 0?null:c.indexOf(r.linewidth);e[t]={colorIndices:g,linewidthIndex:typeof N=="number"&&N>=0?N:null}}return e}var St=xt(),zt=`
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

const __DRAWING_VISUAL_STYLE_SLOTS = ${JSON.stringify(St)};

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
`;var n=(function(e){return e.IDENTIFIER="IDENTIFIER",e.NUMBER="NUMBER",e.STRING="STRING",e.BOOLEAN="BOOLEAN",e.COLOR="COLOR",e.NA="NA",e.KEYWORD="KEYWORD",e.OPERATOR="OPERATOR",e.LPAREN="LPAREN",e.RPAREN="RPAREN",e.LBRACKET="LBRACKET",e.RBRACKET="RBRACKET",e.LBRACE="LBRACE",e.RBRACE="RBRACE",e.COMMA="COMMA",e.DOT="DOT",e.COLON="COLON",e.NEWLINE="NEWLINE",e.INDENT="INDENT",e.DEDENT="DEDENT",e.EOF="EOF",e})({}),wt=new Set(["if","else","for","while","do","switch","var","varip","const","let","return","break","continue","export","import","type","method","in"]),we=["==","!=",">=","<=","=>",":=","+=","-=","*=","/=","%=","and","or","not","?",":","+","-","*","/","%",">","<","="],At=we.filter(e=>!/[a-z]/.test(e)).sort((e,t)=>t.length-e.length),Et=class{constructor(e){this.pos=0,this.line=1,this.column=1,this.indentStack=[0],this.tokens=[],this.bracketDepth=0,this.code=e.replace(/\r\n/g,`
`)}tokenize(){for(;this.pos<this.code.length;){let e=this.code[this.pos];if(e===`
`){this.handleNewline();continue}if(/\s/.test(e)){this.advance();continue}if(e==="/"){if(this.peek()==="/"&&!this.code.slice(this.pos).startsWith("//version")){this.skipLineComment();continue}if(this.peek()==="*"){this.skipBlockComment();continue}}if(/\d/.test(e)||e==="."&&/\d/.test(this.peek())){this.readNumber();continue}if(e==='"'||e==="'"){this.readString(e);continue}if(/[a-zA-Z_]/.test(e)){this.readIdentifier();continue}if(e==="#"&&/[0-9A-Fa-f]/.test(this.peek())){this.readColor();continue}if(!this.handlePunctuation(e)&&!this.handleOperator())throw new Error(`Unexpected character: '${e}' at ${this.line}:${this.column}`)}for(;this.indentStack.length>1;)this.indentStack.pop(),this.addToken(n.DEDENT,"",0);return this.addToken(n.EOF,"",0),this.tokens}advance(e=1){for(let t=0;t<e;t++)this.code[this.pos]===`
`?(this.line++,this.column=1):this.column++,this.pos++}peek(e=1){return this.code[this.pos+e]||""}addToken(e,t,r){this.tokens.push({type:e,value:t,line:this.line,column:this.column,start:this.pos,end:this.pos+r})}lastTokenIsContinuationCue(){if(this.tokens.length===0)return!1;let e=this.tokens[this.tokens.length-1];return e.type===n.COMMA||e.type===n.COLON?!0:!(e.type!==n.OPERATOR||e.value==="=>")}nextLineStartsWithContinuationCue(){let e=this.pos+1;for(;e<this.code.length&&(this.code[e]===" "||this.code[e]==="	");)e++;if(e>=this.code.length||this.code[e]===`
`||this.code[e]==="/"&&this.code[e+1]==="/")return!1;let t=this.code[e];if(t==="+"||t==="*"||t==="/"||t==="%")return!0;if(this.code.startsWith("and",e)){let r=this.code[e+3]||"";return!/[a-zA-Z0-9_]/.test(r)}if(this.code.startsWith("or",e)){let r=this.code[e+2]||"";return!/[a-zA-Z0-9_]/.test(r)}return!1}handleNewline(){if(this.bracketDepth>0||this.lastTokenIsContinuationCue()||this.nextLineStartsWithContinuationCue()){for(this.advance();this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)this.advance();return}this.addToken(n.NEWLINE,`
`,1),this.advance();let e=0;for(;this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)e+=this.code[this.pos]==="	"?4:1,this.advance();if(this.pos>=this.code.length||this.code[this.pos]===`
`||this.code[this.pos]==="/"&&this.peek()==="/")return;let t=this.indentStack[this.indentStack.length-1];if(e>t)this.indentStack.push(e),this.addToken(n.INDENT,"",0);else if(e<t){for(;this.indentStack.length>1&&e<this.indentStack[this.indentStack.length-1];)this.indentStack.pop(),this.addToken(n.DEDENT,"",0);if(e!==this.indentStack[this.indentStack.length-1])throw new Error(`Indentation error at ${this.line}:${this.column}. Expected ${this.indentStack[this.indentStack.length-1]}, got ${e}`)}}skipLineComment(){for(;this.pos<this.code.length&&this.code[this.pos]!==`
`;)this.pos++}skipBlockComment(){this.advance(),this.advance();let e=1;for(;this.pos<this.code.length&&e>0;)this.code[this.pos]==="/"&&this.peek()==="*"?(e++,this.advance(),this.advance()):this.code[this.pos]==="*"&&this.peek()==="/"?(e--,this.advance(),this.advance()):this.code[this.pos]===`
`?(this.line++,this.column=1,this.pos++):this.advance();if(e>0)throw new Error(`Unterminated block comment at ${this.line}:${this.column}`)}readNumber(){let e="",t=!1,r=this.pos;for(;this.pos<this.code.length&&(/\d/.test(this.code[this.pos])||this.code[this.pos]===".");){if(this.code[this.pos]==="."){if(t)break;t=!0}e+=this.code[this.pos],this.advance()}if(this.code[this.pos]==="e"||this.code[this.pos]==="E")for(e+=this.code[this.pos],this.advance(),(this.code[this.pos]==="+"||this.code[this.pos]==="-")&&(e+=this.code[this.pos],this.advance());this.pos<this.code.length&&/\d/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:n.NUMBER,value:e,line:this.line,column:this.column-e.length,start:r,end:this.pos})}readString(e){let t="",r=this.pos,i=this.line,o=this.column;for(this.advance();this.pos<this.code.length&&this.code[this.pos]!==e;){if(this.code[this.pos]===`
`)throw new Error(`Unterminated string literal at ${i}:${o}. String contains unescaped newline.`);if(this.code[this.pos]==="\\"){if(this.advance(),this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${i}:${o}. Unexpected end of input after escape character.`);let c=this.code[this.pos];switch(c){case"n":t+=`
`;break;case"t":t+="	";break;case"r":t+="\r";break;case"\\":t+="\\";break;case'"':t+='"';break;case"'":t+="'";break;case"0":t+="\0";break;case"b":t+="\b";break;case"f":t+="\f";break;case"v":t+="\v";break;case"u":if(this.pos+4<this.code.length){let g=this.code.slice(this.pos+1,this.pos+5);/^[0-9A-Fa-f]{4}$/.test(g)?(t+=String.fromCharCode(Number.parseInt(g,16)),this.advance(),this.advance(),this.advance(),this.advance()):t+="\\u"}else t+="\\u";break;case"x":if(this.pos+2<this.code.length){let g=this.code.slice(this.pos+1,this.pos+3);/^[0-9A-Fa-f]{2}$/.test(g)?(t+=String.fromCharCode(Number.parseInt(g,16)),this.advance(),this.advance()):t+="\\x"}else t+="\\x";break;default:t+=c}}else t+=this.code[this.pos];this.advance()}if(this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${i}:${o}. Missing closing quote.`);this.advance(),this.tokens.push({type:n.STRING,value:t,line:this.line,column:this.column-t.length-2,start:r,end:this.pos})}readIdentifier(){let e="",t=this.pos;for(;this.pos<this.code.length&&/[a-zA-Z0-9_]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();if(e==="true"||e==="false")this.tokens.push({type:n.BOOLEAN,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos});else if(e==="na"){let r=this.pos;for(;r<this.code.length&&(this.code[r]===" "||this.code[r]==="	");)r++;let i=this.code[r]==="(";this.tokens.push({type:i?n.IDENTIFIER:n.NA,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}else wt.has(e)||we.includes(e)?["and","or","not"].includes(e)?this.tokens.push({type:n.OPERATOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:n.KEYWORD,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:n.IDENTIFIER,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}readColor(){let e="#",t=this.pos;for(this.advance();this.pos<this.code.length&&/[0-9A-Fa-f]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:n.COLOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}handlePunctuation(e){if(e===":"&&this.peek()==="=")return!1;let t={"(":n.LPAREN,")":n.RPAREN,"[":n.LBRACKET,"]":n.RBRACKET,"{":n.LBRACE,"}":n.RBRACE,",":n.COMMA,":":n.COLON,".":n.DOT};return t[e]?(e==="("||e==="["||e==="{"?this.bracketDepth++:(e===")"||e==="]"||e==="}")&&this.bracketDepth>0&&this.bracketDepth--,this.addToken(t[e],e,1),this.advance(),!0):!1}handleOperator(){for(let e of At)if(this.code.slice(this.pos,this.pos+e.length)===e)return this.addToken(n.OPERATOR,e,e.length),this.advance(e.length),!0;return!1}},ne=class extends Error{constructor(e,t,r,i){super(`[line ${t}:${r}] Error at '${i}': ${e}`),this.name="ParseError",this.line=t,this.column=r,this.tokenValue=i}},kt=1e5,be=["int","float","bool","string","color","line","label","box","table","array","map","matrix"],It=class{constructor(e){if(this.current=0,this.errors=[],this.recursionDepth=0,e.length>1e5)throw new Error(`Input too large: ${e.length} tokens exceeds maximum of ${kt}`);this.tokens=e}match(...e){for(let t of e)if(this.check(t))return this.advance(),!0;return!1}matchOperator(...e){return(this.check(n.OPERATOR)||this.check(n.KEYWORD))&&e.includes(this.peek().value)?(this.advance(),!0):!1}check(e){return this.isAtEnd()?!1:this.peek().type===e}advance(){return this.isAtEnd()||this.current++,this.previous()}isAtEnd(){return this.peek().type===n.EOF}peek(){return this.tokens[this.current]}peekNext(){return this.tokens[this.current+1]}previous(){return this.tokens[this.current-1]}consume(e,t){if(this.check(e))return this.advance();throw this.error(this.peek(),t)}error(e,t){return new ne(t,e.line,e.column,e.value)}synchronize(){for(this.advance();!this.isAtEnd();){if(this.previous().type===n.NEWLINE)return;switch(this.peek().type){case n.KEYWORD:case n.RBRACE:case n.RPAREN:case n.RBRACKET:return}this.advance()}}checkTypeAnnotation(){if(!this.check(n.IDENTIFIER))return!1;let e=this.peek().value;return be.includes(e)}checkTypeAnnotationWithToken(e){return be.includes(e.value)}withLocation(e,t,r){let i=r||this.previous();return{...e,start:t.start,end:i.end,loc:{start:{line:t.line,column:t.column},end:{line:i.line,column:i.column}}}}},Ct=class extends It{parseExpression(){if(this.recursionDepth++,this.recursionDepth>500)throw this.error(this.peek(),"Maximum recursion depth (500) exceeded. Expression is too deeply nested.");try{return this.parseTernary()}finally{this.recursionDepth--}}parseTernary(){let e=this.parseLogicalOr();if(this.check(n.OPERATOR)&&this.peek().value==="?"){this.advance();let t=this.parseExpression();if(!this.match(n.COLON))throw this.error(this.peek(),"Expected : in ternary.");return{type:"ConditionalExpression",test:e,consequent:t,alternate:this.parseExpression()}}return e}parseLogicalOr(){let e=this.parseLogicalAnd();for(;this.matchOperator("or");){let r=this.parseLogicalAnd();e={type:"BinaryExpression",operator:"or",left:e,right:r}}return e}parseLogicalAnd(){let e=this.parseEquality();for(;this.matchOperator("and");){let r=this.parseEquality();e={type:"BinaryExpression",operator:"and",left:e,right:r}}return e}parseEquality(){let e=this.parseComparison();for(;this.matchOperator("==","!=");){let t=this.previous().value,r=this.parseComparison();e={type:"BinaryExpression",operator:t,left:e,right:r}}return e}parseComparison(){let e=this.parseTerm();for(;this.matchOperator(">","<",">=","<=");){let t=this.previous().value,r=this.parseTerm();e={type:"BinaryExpression",operator:t,left:e,right:r}}return e}parseTerm(){let e=this.parseFactor();for(;this.matchOperator("+","-");){let t=this.previous().value,r=this.parseFactor();e={type:"BinaryExpression",operator:t,left:e,right:r}}return e}parseFactor(){let e=this.parseUnary();for(;this.matchOperator("*","/","%");){let t=this.previous().value,r=this.parseUnary();e={type:"BinaryExpression",operator:t,left:e,right:r}}return e}parseUnary(){return this.matchOperator("not","-","+")?{type:"UnaryExpression",operator:this.previous().value,argument:this.parseUnary(),prefix:!0}:this.parseCallOrMember()}parseCallOrMember(){let e=this.parsePrimary();for(;;)if(this.match(n.LPAREN))e=this.finishCall(e);else if(this.match(n.DOT)){let t=this.consumeIdentifierLike("Expected property name after .");e={type:"MemberExpression",object:e,property:{type:"Identifier",name:t.value},computed:!1}}else if(this.match(n.LBRACKET)){let t=this.parseExpression();this.consume(n.RBRACKET,"Expected ]"),e={type:"MemberExpression",object:e,property:t,computed:!0}}else if(this.isGenericCallStart()){this.advance();let t=[];do t.push(this.parseTypeAnnotation());while(this.match(n.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.");if(this.check(n.LPAREN))this.advance(),e=this.finishCall(e,t);else throw this.error(this.peek(),"Expected ( after generic arguments.")}else break;return e}finishCall(e,t){let r=[];if(!this.check(n.RPAREN))do if((this.check(n.IDENTIFIER)||this.check(n.KEYWORD))&&this.peekNext()?.value==="="){let i=this.consumeIdentifierLike("Expected argument name.").value;this.advance();let o=this.parseExpression();r.push({type:"AssignmentExpression",operator:"=",left:{type:"Identifier",name:i},right:o})}else r.push(this.parseExpression());while(this.match(n.COMMA));return this.consume(n.RPAREN,"Expected ) after arguments."),{type:"CallExpression",callee:e,arguments:r,typeArguments:t}}consumeIdentifierLike(e){if(this.check(n.IDENTIFIER)||this.check(n.KEYWORD))return this.advance();throw this.error(this.peek(),e)}isGenericCallStart(){if(!(this.check(n.OPERATOR)&&this.peek().value==="<"))return!1;let e=this.current,t=0;for(;e<this.tokens.length;){let r=this.tokens[e];if(r.type===n.OPERATOR&&r.value==="<"){t++,e++;continue}if(r.type===n.OPERATOR&&r.value===">"){if(t--,t===0)return this.tokens[e+1]?.type===n.LPAREN;if(t<0)return!1;e++;continue}if(t>0&&!(r.type===n.IDENTIFIER||r.type===n.KEYWORD||r.type===n.COMMA||r.type===n.LBRACKET||r.type===n.RBRACKET))return!1;e++}return!1}},Mt=class extends Ct{parse(){return this.parseWithErrors().program}parseWithErrors(){this.errors=[];let e=[],t=5;for(;!this.isAtEnd();)if(!this.match(n.NEWLINE))try{let r=this.parseStatement();r&&e.push(r)}catch(r){if(r instanceof ne)this.errors.push(r);else if(r instanceof Error){let i=this.peek();this.errors.push(new ne(r.message,i.line,i.column,i.value))}this.synchronize()}return{program:{type:"Program",body:e,version:t},errors:this.errors,hasErrors:this.errors.length>0}}getErrors(){return[...this.errors]}parseStatement(){if(this.match(n.KEYWORD)){let t=this.previous().value;switch(t){case"if":return this.parseIfStatement();case"for":return this.parseForStatement();case"while":return this.parseWhileStatement();case"return":return this.parseReturnStatement();case"break":return{type:"BreakStatement"};case"continue":return{type:"ContinueStatement"};case"var":case"varip":case"const":case"let":return this.parseQualifiedDeclarationList(t);case"switch":return this.parseSwitchStatement();case"type":return this.parseTypeDefinition();case"import":return this.parseImportStatement();case"export":return this.parseExportDeclaration();case"method":return this.parseMethodDeclaration()}this.current--}if(this.check(n.IDENTIFIER)&&this.peekNext()?.type===n.LPAREN&&this.isFunctionDeclaration())return this.parseFunctionDeclaration();if(this.check(n.IDENTIFIER)||this.check(n.LBRACKET)||this.checkTypeAnnotation()){let t=this.current;try{let r=this.parseVariableOrAssignment();if(!this.check(n.COMMA))return r;let i=[r];for(;this.match(n.COMMA);)i.push(this.parseVariableOrAssignment());return{type:"BlockStatement",body:i}}catch(r){if(!(r instanceof ne))throw r;this.current=t}}let e=this.parseExpression();if(this.check(n.COMMA)){let t=[{type:"ExpressionStatement",expression:e}];for(;this.match(n.COMMA);)t.push({type:"ExpressionStatement",expression:this.parseExpression()});if(this.match(n.NEWLINE)||this.check(n.DEDENT)||this.isAtEnd())return{type:"BlockStatement",body:t};throw this.error(this.peek(),"Expected newline after statement.")}if(this.match(n.NEWLINE)||this.check(n.DEDENT)||this.isAtEnd())return{type:"ExpressionStatement",expression:e};throw this.error(this.peek(),"Expected newline after statement.")}parseBlock(){for(;this.match(n.NEWLINE););this.consume(n.INDENT,"Expected indentation for block.");let e=[];for(;!this.check(n.DEDENT)&&!this.isAtEnd();){if(this.match(n.NEWLINE))continue;let t=this.parseStatement();t&&e.push(t)}return this.consume(n.DEDENT,"Expected end of block (dedent)."),{type:"BlockStatement",body:e}}parseIfStatement(){let e=this.parseExpression(),t;this.check(n.NEWLINE)?(this.advance(),t=this.parseBlock()):t=this.parseBlock();let r;return this.check(n.KEYWORD)&&this.peek().value==="else"&&(this.advance(),this.check(n.NEWLINE)?(this.advance(),r=this.parseBlock()):this.check(n.KEYWORD)&&this.peek().value==="if"?(this.advance(),r=this.parseIfStatement()):r=this.parseBlock()),{type:"IfStatement",test:e,consequent:t,alternate:r}}parseWhileStatement(){let e=this.parseExpression();return this.match(n.NEWLINE)?{type:"WhileStatement",test:e,body:this.parseBlock()}:{type:"WhileStatement",test:e,body:this.parseBlock()}}parseForStatement(){let e;if(this.match(n.LBRACKET)){let r=[];do{let c=this.consume(n.IDENTIFIER,"Expected identifier in tuple.").value;r.push({type:"Identifier",name:c})}while(this.match(n.COMMA));if(this.consume(n.RBRACKET,"Expected ]"),e=r,this.check(n.KEYWORD)&&this.peek().value==="in")this.advance();else throw this.error(this.peek(),'Expected "in" after tuple in for loop.');let i=this.parseExpression(),o;if(this.match(n.NEWLINE))o=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:e,right:i,body:o}}let t={type:"Identifier",name:this.consume(n.IDENTIFIER,"Expected variable name after for.").value};if(this.check(n.KEYWORD)&&this.peek().value==="in"){this.advance();let r=this.parseExpression(),i;if(this.match(n.NEWLINE))i=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:t,right:r,body:i}}if(this.check(n.OPERATOR)&&this.peek().value==="="){this.advance();let r=this.parseExpression(),i=this.consume(n.IDENTIFIER,'Expected "to" in for loop.');if(i.value!=="to")throw this.error(i,'Expected "to".');let o=this.parseExpression(),c;if(this.check(n.IDENTIFIER)&&this.peek().value==="by"&&(this.advance(),c=this.parseExpression()),this.match(n.NEWLINE)){let g=this.parseBlock();return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:t,right:r},test:{type:"BinaryExpression",operator:"<=",left:t,right:o},update:c,body:g}}throw this.error(this.peek(),"Expected newline before loop body.")}throw this.error(this.peek(),'Expected "=" or "in" in for loop.')}parseReturnStatement(){return this.check(n.NEWLINE)?{type:"ReturnStatement"}:{type:"ReturnStatement",argument:this.parseExpression()}}parseSwitchStatement(){let e;this.match(n.NEWLINE)||(e=this.parseExpression(),this.consume(n.NEWLINE,"Expected newline after switch discriminant.")),this.consume(n.INDENT,"Expected indentation for switch body.");let t=[];for(;!this.check(n.DEDENT)&&!this.isAtEnd();){if(this.match(n.NEWLINE))continue;let r=null;if(this.check(n.OPERATOR)&&this.peek().value==="=>")this.advance(),r=null;else{r=this.parseExpression();let o=this.consume(n.OPERATOR,"Expected => in switch case.");if(o.value!=="=>")throw this.error(o,"Expected =>")}let i;this.match(n.NEWLINE)?i=this.parseBlock():i=this.parseExpression(),t.push({type:"SwitchCase",test:r,consequent:i}),this.match(n.NEWLINE)}return this.consume(n.DEDENT,"Expected dedent after switch."),{type:"SwitchStatement",discriminant:e,cases:t}}parseTypeDefinition(){let e=this.consume(n.IDENTIFIER,"Expected type name.").value;this.consume(n.NEWLINE,"Expected newline after type name."),this.consume(n.INDENT,"Expected indentation for type fields.");let t=[];for(;!this.check(n.DEDENT)&&!this.isAtEnd();){if(this.match(n.NEWLINE))continue;let r;if(this.checkTypeAnnotation())r=this.parseTypeAnnotation();else if(this.isUserTypeFieldPrefix())for(this.advance();this.check(n.LBRACKET)&&this.peekNext()?.type===n.RBRACKET;)this.advance(),this.advance();let i=this.consume(n.IDENTIFIER,"Expected field name.").value,o=null;this.check(n.OPERATOR)&&this.peek().value==="="&&(this.advance(),o=this.parseExpression()),t.push({type:"VariableDeclaration",id:{type:"Identifier",name:i},init:o,kind:"let",typeAnnotation:r}),this.match(n.NEWLINE)}return this.consume(n.DEDENT,"Expected dedent after type definition."),{type:"TypeDefinition",name:e,fields:t}}parseFunctionDeclaration(){let e=this.consume(n.IDENTIFIER,"Expected function name.").value;this.consume(n.LPAREN,"Expected ( after function name.");let t=[];if(!this.check(n.RPAREN))do{let o;if(this.check(n.IDENTIFIER)){let g=this.peekNext();if((g?.type===n.IDENTIFIER||g?.value==="<"||this.checkTypeAnnotation())&&(this.checkTypeAnnotation()||g?.type===n.IDENTIFIER&&!["=",",",")"].includes(g.value)))try{let N=this.current;o=this.parseTypeAnnotation(),this.check(n.IDENTIFIER)||(this.current=N,o=void 0)}catch{o=void 0}}let c=this.consume(n.IDENTIFIER,"Expected parameter name.").value;t.push({type:"Identifier",name:c,typeAnnotation:o}),this.check(n.OPERATOR)&&this.peek().value==="="&&(this.advance(),this.parseExpression())}while(this.match(n.COMMA));this.consume(n.RPAREN,"Expected ) after parameters.");let r=this.consume(n.OPERATOR,"Expected =>");if(r.value!=="=>")throw this.error(r,"Expected => in function declaration.");let i;return this.match(n.NEWLINE)?i=this.parseBlock():i=this.parseExpression(),{type:"FunctionDeclaration",id:{type:"Identifier",name:e},params:t,body:i}}isUserTypeFieldPrefix(){if(!this.check(n.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===n.LBRACKET&&this.tokens[e+1]?.type===n.RBRACKET;)e+=2;return this.tokens[e]?.type===n.IDENTIFIER}isUserTypePrefix(){if(!this.check(n.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===n.LBRACKET&&this.tokens[e+1]?.type===n.RBRACKET;)e+=2;if(this.tokens[e]?.type!==n.IDENTIFIER)return!1;let t=this.tokens[e+1];return!t||t.type!==n.OPERATOR?!1:["=",":=","+=","-=","*=","/=","%="].includes(t.value)}parseVariableOrAssignment(){let e=this.tryParseLeadingTypeAnnotation(),t;if(this.match(n.LBRACKET)){let g=[];do{let N=this.consume(n.IDENTIFIER,"Expected identifier in tuple.").value;g.push({type:"Identifier",name:N})}while(this.match(n.COMMA));this.consume(n.RBRACKET,"Expected ]"),t=g}else{let g={type:"Identifier",name:this.consume(n.IDENTIFIER,"Expected identifier.").value};for(;this.match(n.DOT);){let N=this.consumeIdentifierLike("Expected property name after .").value;g={type:"MemberExpression",object:g,property:{type:"Identifier",name:N},computed:!1}}t=g}let r=this.consume(n.OPERATOR,"Expected = or :="),i=r.value,o=new Set(["+=","-=","*=","/=","%="]);if(i!=="="&&i!==":="&&!o.has(i))throw this.error(r,"Expected = or := in assignment.");let c=this.parseExpression();if(i===":="||o.has(i)||i==="="&&!Array.isArray(t)&&t.type==="MemberExpression")return{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:i===":="?":=":i==="="?"=":i,left:t,right:c}};if(!Array.isArray(t)&&t.type==="MemberExpression")throw this.error(this.peek(),"Invalid variable declaration with member expression.");return{type:"VariableDeclaration",id:t,init:c,kind:"let",typeAnnotation:e}}parseVariableDeclaration(e){let t=this.tryParseLeadingTypeAnnotation(),r=this.consume(n.IDENTIFIER,"Expected variable name.").value;this.consume(n.OPERATOR,"Expected =");let i=this.parseExpression();return{type:"VariableDeclaration",id:{type:"Identifier",name:r},init:i,kind:e,typeAnnotation:t}}parseQualifiedDeclarationList(e){let t=this.parseVariableDeclaration(e);if(!this.check(n.COMMA))return t;let r=[t];for(;this.match(n.COMMA);){let i=e;this.check(n.KEYWORD)&&["var","varip","const","let"].includes(this.peek().value)&&(i=this.advance().value),r.push(this.parseQualifiedListItem(i))}return{type:"BlockStatement",body:r}}parseQualifiedListItem(e){let t=this.tryParseLeadingTypeAnnotation(),r=this.consume(n.IDENTIFIER,"Expected variable name.").value,i=this.consume(n.OPERATOR,"Expected = or :="),o=i.value,c=new Set(["+=","-=","*=","/=","%="]);if(o!=="="&&o!==":="&&!c.has(o))throw this.error(i,"Expected = or := in assignment.");let g=this.parseExpression();return o===":="||c.has(o)?{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:o===":="?":=":o,left:{type:"Identifier",name:r},right:g}}:{type:"VariableDeclaration",id:{type:"Identifier",name:r},init:g,kind:e,typeAnnotation:t}}parseImportStatement(){let e=this.consume(n.STRING,"Expected library path string.").value,t;return(this.check(n.KEYWORD)||this.check(n.IDENTIFIER))&&this.peek().value==="as"&&(this.advance(),t=this.consume(n.IDENTIFIER,"Expected alias name.").value),{type:"ImportStatement",source:e,as:t}}parseExportDeclaration(){if(this.check(n.KEYWORD)){let e=this.peek().value;if(e==="type"){this.advance();let t=this.parseTypeDefinition();return t.export=!0,t}if(["var","varip","const","let"].includes(e)){this.advance();let t=this.parseVariableDeclaration(e);return t.export=!0,t}if(e==="method"){this.advance();let t=this.parseMethodDeclaration();return t.export=!0,t}}if(this.check(n.IDENTIFIER)&&this.peekNext()?.type===n.LPAREN&&this.isFunctionDeclaration()){let e=this.parseFunctionDeclaration();return e.export=!0,e}throw this.error(this.peek(),"Unexpected export target.")}parseMethodDeclaration(){let e=this.parseFunctionDeclaration();return e.isMethod=!0,e}parseTypeAnnotation(){let e=this.consume(n.IDENTIFIER,"Expected type name.").value,t;if(this.matchOperator("<")){t=[];do t.push(this.parseTypeAnnotation());while(this.match(n.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.")}for(;this.check(n.LBRACKET)&&this.peekNext()?.type===n.RBRACKET;)this.advance(),this.advance();return{type:"TypeAnnotation",name:e,arguments:t}}tryParseLeadingTypeAnnotation(){if(!this.checkTypeAnnotation()&&!this.isUserTypePrefix())return;let e=this.current;try{let t=this.parseTypeAnnotation();if(!this.check(n.IDENTIFIER)){this.current=e;return}return t}catch{this.current=e;return}}parsePrimary(){if(this.check(n.KEYWORD)&&this.peek().value==="if")return this.advance(),this.parseIfExpression();if(this.check(n.KEYWORD)&&this.peek().value==="switch"){this.advance();let e=this.parseSwitchStatement();return{type:"SwitchExpression",discriminant:e.discriminant,cases:e.cases}}if(this.match(n.NUMBER)){let e=this.previous();return this.withLocation({type:"Literal",value:Number(e.value),raw:e.value,kind:"number"},e)}if(this.match(n.STRING)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"string"},e)}if(this.match(n.BOOLEAN)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value==="true",raw:e.value,kind:"boolean"},e)}if(this.match(n.NA)){let e=this.previous();return this.withLocation({type:"Literal",value:null,raw:"na",kind:"na"},e)}if(this.match(n.COLOR)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"color"},e)}if(this.match(n.IDENTIFIER)){let e=this.previous();return this.withLocation({type:"Identifier",name:e.value},e)}if(this.match(n.LPAREN)){let e=this.parseExpression();return this.consume(n.RPAREN,"Expected ) after expression."),e}if(this.match(n.LBRACKET)){let e=this.previous(),t=[];if(!this.check(n.RBRACKET))do t.push(this.parseExpression());while(this.match(n.COMMA));return this.consume(n.RBRACKET,"Expected ] after array elements."),this.withLocation({type:"ArrayExpression",elements:t},e)}throw this.error(this.peek(),"Expect expression.")}parseIfExpression(){let e=[],t=this.parseExpression(),r=this.parseIfExpressionConsequent();for(e.push({type:"SwitchCase",test:t,consequent:r});this.check(n.KEYWORD)&&this.peek().value==="else";){if(this.advance(),this.check(n.KEYWORD)&&this.peek().value==="if"){this.advance();let o=this.parseExpression(),c=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:o,consequent:c});continue}let i=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:null,consequent:i});break}return{type:"SwitchExpression",discriminant:void 0,cases:e}}parseIfExpressionConsequent(){return this.match(n.NEWLINE)?this.parseBlock():this.parseExpression()}isFunctionDeclaration(){let e=this.current+1;if(this.tokens[e].type!==n.LPAREN)return!1;for(;e<this.tokens.length&&this.tokens[e].type!==n.RPAREN;)e++;return e>=this.tokens.length?!1:(e++,this.tokens[e]?.value==="=>")}};var Ae=1e6;function Ee(e){if(e.length>1e6)throw new Error(`Input too large: ${e.length} characters exceeds maximum of ${Ae}`)}function Q(e){return Ee(e),new Mt(new Et(e).tokenize()).parse()}var H=()=>{throw Error("Unsupported or invalid Pine subset syntax")},Tt=new Map([["or",1],["and",2],["==",3],["!=",3],[">",4],["<",4],[">=",4],["<=",4],["+",5],["-",5],["*",6],["/",6],["%",6]]),J=e=>({type:"Identifier",name:e}),re=(e,t)=>({type:"Literal",value:e,kind:t}),ue=/[ \t]+|\/\/[^\n]*|\n|[A-Za-z_][A-Za-z0-9_]*|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|"(?:[^"\\\n]|\\["\\])*"|'(?:[^'\\\n]|\\['\\])*'|:=|==|!=|>=|<=|[()+*/%.,?=:<>\[\]-]/gy;function $t(e){let t=0,r=[];for(;t<e.length;){ue.lastIndex=t;let i=ue.exec(e);i||H();let o=i[0];t=ue.lastIndex,!(/^[ \t]/.test(o)||o.startsWith("//"))&&(r.push(o),r.length>4096&&H())}return r}function Rt(e){let t=$t(e),r=[],i=0,o=0,c=()=>t[i],g=()=>t[i++],N=_=>c()===_&&(++i,!0),I=_=>{N(_)||H()},P=_=>typeof _=="string"&&/^[A-Za-z_][A-Za-z0-9_]*$/.test(_)&&!["if","for","while","switch","var","varip","let","const","import","export","type","method","return","and","or","not","true","false","na"].includes(_);function G(){let _=g();if(_==="("){let k=b();return I(")"),k}if(["not","+","-"].includes(_))return{type:"UnaryExpression",operator:_,argument:b(7),prefix:!0};if(_==="true"||_==="false")return re(_==="true","boolean");if(_==="na"&&c()!=="(")return re(null,"na");if(_==="na"&&c()==="(")return J(_);if(typeof _=="string"&&/^(?:\d|\.\d)/.test(_)){let k=Number(_);return Number.isFinite(k)||H(),re(k,"number")}if(typeof _=="string"&&/^["']/.test(_))return re(_.slice(1,-1).replace(/\\(["'\\])/g,"$1"),"string");if(P(_))return J(_);H()}function b(_=0){++o>40&&H();let k=G();for(;;){if(N(".")){let A=g();P(A)||H(),k={type:"MemberExpression",object:k,property:J(A),computed:!1};continue}if(N("[")){let A=b();I("]"),k={type:"MemberExpression",object:k,property:A,computed:!0};continue}if(N("(")){let A=[];if(!N(")"))for(;;){if(P(c())&&t[i+1]==="="){let W=J(g());I("="),A.push({type:"AssignmentExpression",operator:"=",left:W,right:b()})}else A.push(b());if(N(")"))break;I(",")}k={type:"CallExpression",callee:k,arguments:A};continue}let B=c(),z=Tt.get(B);if(z===void 0||z<_)break;g(),k={type:"BinaryExpression",operator:B,left:k,right:b(z+1)}}if(_===0&&N("?")){let B=b();I(":"),k={type:"ConditionalExpression",test:k,consequent:B,alternate:b()}}return o--,k}for(;i<t.length;)if(!N(`
`)){if(N("var")){let _=["float","int"].includes(c())?g():null,k=g();P(k)||H(),I("="),r.push({type:"VariableDeclaration",id:J(k),init:b(),kind:"var",..._?{typeAnnotation:{type:"TypeAnnotation",name:_}}:{}})}else if(P(c())&&t[i+1]===":="){let _=g();I(":="),r.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:":=",left:J(_),right:b()}})}else if(P(c())&&t[i+1]==="="){let _=g();I("="),r.push({type:"VariableDeclaration",id:J(_),init:b(),kind:"let"})}else r.push({type:"ExpressionStatement",expression:b()});i<t.length&&I(`
`),r.length>128&&H()}return r}function se(e,t){let r=o=>JSON.stringify(o,(c,g)=>["loc","start","end","raw"].includes(c)?void 0:g),i=o=>Array.isArray(o)?o.map(i):o&&typeof o=="object"?Object.fromEntries(Object.keys(o).filter(c=>!["loc","start","end","raw"].includes(c)).sort().map(c=>[c,i(o[c])])):o;r(i(Rt(e)))!==r(i(t.body))&&H()}var F=Number.isFinite,ke=["open","high","low","close","volume"],w=e=>{throw Error(e)},U=e=>e?.type==="Identifier"?e.name:null,Ie=e=>e?.type==="MemberExpression"&&!e.computed?U(e.object)+"."+U(e.property):null,Pt=e=>U(e)||Ie(e),q=e=>e?.type==="Literal"?e.value:w("Literal argument required"),ee=e=>F(e)?e:NaN,V=(e,t)=>F(e)&&F(t),ie={"+":(e,t)=>V(e,t)?e+t:NaN,"-":(e,t)=>V(e,t)?e-t:NaN,"*":(e,t)=>V(e,t)?e*t:NaN,"/":(e,t)=>V(e,t)&&t!==0?e/t:NaN,"%":(e,t)=>V(e,t)&&t!==0?e%t:NaN,">":(e,t)=>V(e,t)&&e>t,"<":(e,t)=>V(e,t)&&e<t,">=":(e,t)=>V(e,t)&&e>=t,"<=":(e,t)=>V(e,t)&&e<=t,"==":(e,t)=>(V(e,t)||typeof e=="boolean"&&typeof t=="boolean")&&e===t,"!=":(e,t)=>(V(e,t)||typeof e=="boolean"&&typeof t=="boolean")&&e!==t,and:(e,t)=>K(e)&&K(t),or:(e,t)=>K(e)||K(t)};function K(e){return typeof e!="boolean"&&w("Boolean condition required"),e}function Lt(e){return(!Number.isInteger(e)||e<1||e>500)&&w("Length must be an integer between 1 and 500"),e}function ae(e,t,r){let i=[],o=[],c=NaN;for(let g of e){if(F(g)){if(o.push(g),o.length>t&&o.shift(),r==="ema"&&F(c))c+=2/(t+1)*(g-c);else if(r==="rma"&&F(c))c+=(g-c)/t;else if(o.length===t){let N=o.reduce((I,P)=>I+P,0)/t;["sma","rma","ema"].includes(r)&&(c=N),r==="wma"&&(c=o.reduce((I,P,G)=>I+P*(G+1),0)/(t*(t+1)/2)),r==="stdev"&&(c=Math.sqrt(o.reduce((I,P)=>I+(P-N)**2,0)/t))}}i.push(c)}return i}var Bt=/^\/\/@version=(5|6)[ \t]*\n/;function oe(e,t,{interval:r,now:i=Date.now(),alertReplay:o=!1}={}){(typeof e!="string"||e.length>16384||!Array.isArray(t)||t.length<1||t.length>2e3)&&w("Invalid input size");let c=e.replace(/\r\n?/g,`
`).trimStart(),g=Bt.exec(c);(!g||/^\s*\/\/\s*@version\b/m.test(c.slice(g[0].length)))&&w("Pine v5 or v6 required");let N=Q(c);se(c,N),(N?.type!=="Program"||!N.body?.length||N.body.length>128)&&w("Invalid program");let I=N.body[0]?.expression;(I?.type!=="CallExpression"||U(I.callee)!=="indicator"||typeof q(I.arguments[0])!="string")&&w("Only indicator declarations are supported");for(let l of I.arguments.slice(1))(l.type!=="AssignmentExpression"||l.operator!=="="||U(l.left)!=="overlay"||typeof q(l.right)!="boolean")&&w("Unsupported indicator option");let P=t.length,G=l=>Array(P).fill(l),b=new Map;for(let l of ke)b.set(l,t.map($=>ee($[l])));b.set("hl2",t.map(l=>(l.high+l.low)/2)),b.set("hlc3",t.map(l=>(l.high+l.low+l.close)/3)),b.set("ohlc4",t.map(l=>(l.open+l.high+l.low+l.close)/4)),b.set("bar_index",t.map((l,$)=>$));let _=new Map,k=[];function B(l,$){(!Number.isSafeInteger(r)||r<=0||l<=r||l%r||t.some((v,D)=>v.openTime%r||D&&v.openTime!==t[D-1].openTime+r))&&w("Higher timeframe requires aligned continuous base bars and a larger divisible interval");let M=l+":"+$;if(_.has(M))return _.get(M);let x=null,R=NaN,p=t.map(v=>{let D=v.openTime,L=Math.floor(D/l)*l;return!x||x.bucket!==L?x={bucket:L,first:D,open:v.open,high:v.high,low:v.low,close:v.close,volume:v.volume}:(x.high=Math.max(x.high,v.high),x.low=Math.min(x.low,v.low),x.close=v.close,x.volume+=v.volume),x.first===L&&D+r===L+l&&D+r<=i&&(R=x[$]),R});return _.set(M,p),p}let z=0;function A(l,{stateful:$=!0,depth:M=0}={}){(!l||++z>512||M>32)&&w("Unsupported expression complexity");let x=(a,d=$)=>A(a,{stateful:d,depth:M+1});if(l.type==="Literal"){if(l.kind==="na")return G(NaN);if(typeof l.value=="number"&&F(l.value)||typeof l.value=="boolean")return G(l.value);w("Unsupported literal")}if(l.type==="Identifier")return b.has(l.name)||w("Unknown identifier: "+l.name),b.get(l.name);if(l.type==="MemberExpression"&&l.computed){let a=q(l.property);(!Number.isInteger(a)||a<0||a>2e3)&&w("Only literal history offsets supported");let d=x(l.object);return d.map((m,h)=>h>=a?d[h-a]:NaN)}if(l.type==="UnaryExpression"){let a=x(l.argument);if(l.operator==="-")return a.map(d=>-ee(d));if(l.operator==="+")return a.map(ee);if(l.operator==="not")return a.map(d=>!K(d));w("Unsupported unary operator")}if(l.type==="BinaryExpression"){Object.hasOwn(ie,l.operator)||w("Unsupported operator");let a=x(l.left),d=x(l.right,!["and","or"].includes(l.operator)&&$);return a.map((m,h)=>ie[l.operator](m,d[h]))}if(l.type==="ConditionalExpression"){let a=x(l.test),d=x(l.consequent,!1),m=x(l.alternate,!1);return a.map((h,s)=>K(h)?d[s]:m[s])}l.type!=="CallExpression"&&w("Unsupported expression "+l.type);let R=Pt(l.callee),p=l.arguments;if(R==="request.security"){let a={1:6e4,5:3e5,15:9e5,30:18e5,60:36e5,240:144e5,D:864e5,"1D":864e5};return(!$||p.length!==3||Ie(p[0])!=="syminfo.tickerid"||!Object.hasOwn(a,q(p[1]))||!ke.includes(U(p[2])))&&w("Only same-symbol literal higher-timeframe OHLCV with default lookahead_off is supported"),B(a[q(p[1])],U(p[2]))}if(["input.int","input.float","input.bool"].includes(R)){let a=q(p[0]);(R==="input.bool"?typeof a!="boolean":!F(a)||R==="input.int"&&!Number.isInteger(a))&&w("Invalid input default");let d=new Set;for(let m of p.slice(1)){if(m.type==="Literal"&&typeof m.value=="string"&&!d.has("title")){d.add("title");continue}(m.type!=="AssignmentExpression"||m.operator!=="=")&&w("Unsupported input option");let h=U(m.left),s=q(m.right);(d.has(h)||!["title","minval","maxval","step"].includes(h)||(h==="title"?typeof s!="string":!F(s)))&&w("Unsupported input option"),d.add(h),(h==="minval"&&a<s||h==="maxval"&&a>s||h==="step"&&s<=0)&&w("Invalid input range")}return G(a)}if(R==="na"&&p.length===1)return x(p[0]).map(a=>typeof a=="number"&&!F(a));if(R==="nz"&&(p.length===1||p.length===2)){let a=x(p[0]),d=p.length===2?x(p[1]):G(0);return a.map((m,h)=>F(m)?m:ee(d[h]))}if(["math.abs","math.sqrt","math.log"].includes(R)&&p.length===1)return x(p[0]).map(a=>Math[R.slice(5)](ee(a)));(!R?.startsWith("ta.")||!$)&&w("Unsupported or conditionally evaluated call: "+R);let v=R.slice(3);if(["crossover","crossunder"].includes(v)&&p.length===2){let a=x(p[0]),d=x(p[1]);return a.map((m,h)=>h>0&&V(m,d[h])&&V(a[h-1],d[h-1])&&(v==="crossover"?m>d[h]&&a[h-1]<=d[h-1]:m<d[h]&&a[h-1]>=d[h-1]))}function D(a){let d=x(a),m=Lt(d[0]);return d.every(h=>h===m)||w("Dynamic length unsupported"),m}if(v==="atr"&&p.length===1){let a=D(p[0]),d=t.map((m,h)=>h?Math.max(m.high-m.low,Math.abs(m.high-t[h-1].close),Math.abs(m.low-t[h-1].close)):m.high-m.low);return ae(d,a,"rma")}function L(a,d,m){let h=a.findIndex(F);return h>=0&&a.slice(h).some(s=>!F(s))&&w("Window source contains internal NA"),a.map((s,u)=>{if(u+1<d)return NaN;let S=a.slice(u+1-d,u+1);return S.every(F)?m(S,u):NaN})}if(v==="stoch"&&p.length===4){let a=x(p[0]),d=x(p[1]),m=x(p[2]),h=D(p[3]),s=L(d,h,S=>Math.max(...S)),u=L(m,h,S=>Math.min(...S));return a.some(S=>!F(S))&&w("Stochastic source contains NA"),a.map((S,y)=>V(s[y],u[y])&&s[y]!==u[y]?100*(S-u[y])/(s[y]-u[y]):NaN)}(!["sma","ema","rma","wma","stdev","rsi","change","roc","cci","highest","lowest"].includes(v)||p.length!==2)&&w("Unsupported TA function: "+R);let E=x(p[0]),f=D(p[1]);if(v==="change")return E.map((a,d)=>d>=f&&V(a,E[d-f])?a-E[d-f]:NaN);if(v==="roc")return E.map((a,d)=>d>=f&&V(a,E[d-f])&&E[d-f]!==0?100*(a/E[d-f]-1):NaN);if(v==="highest"||v==="lowest")return L(E,f,a=>v==="highest"?Math.max(...a):Math.min(...a));if(v==="cci")return L(E,f,a=>{let d=a.reduce((h,s)=>h+s,0)/f,m=a.reduce((h,s)=>h+Math.abs(s-d),0)/f;return m?(a.at(-1)-d)/(.015*m):NaN});if(v==="rsi"){let a=E.findIndex(F);a>=0&&E.slice(a).some(s=>!F(s))&&w("RSI source contains internal NA");let d=E.map((s,u)=>u&&V(s,E[u-1])?s-E[u-1]:NaN),m=ae(d.map(s=>Math.max(s,0)),f,"rma"),h=ae(d.map(s=>Math.max(-s,0)),f,"rma");return m.map((s,u)=>V(s,h[u])?h[u]===0?s===0?NaN:100:100-100/(1+s/h[u]):NaN)}return ae(E,f,v)}let W=[];function le(l,$){let M=U(l.id),x=q(l.init),R=$?.expression;(!M||b.has(M)||!F(x)||l.typeAnnotation&&l.typeAnnotation.name!=="float"||R?.type!=="AssignmentExpression"||R.operator!==":="||U(R.left)!==M)&&w("Persistent state requires a numeric var followed by one unconditional update");let p=0;function v(f,a=0){if((!f||++p>128||a>24)&&w("Persistent expression exceeds limit"),f.type==="Identifier"&&f.name===M)return(d,m)=>m;if(f.type==="Identifier"&&b.has(f.name)){let d=b.get(f.name);return m=>d[m]}if(f.type==="Literal"&&(F(f.value)||typeof f.value=="boolean"))return()=>f.value;if(f.type==="MemberExpression"&&f.computed&&b.has(U(f.object))){let d=b.get(U(f.object)),m=q(f.property);return(!Number.isInteger(m)||m<0||m>2e3)&&w("Invalid accumulator history"),h=>h>=m?d[h-m]:NaN}if(f.type==="BinaryExpression"&&Object.hasOwn(ie,f.operator)){let d=v(f.left,a+1),m=v(f.right,a+1);return(h,s)=>ie[f.operator](d(h,s),m(h,s))}if(f.type==="ConditionalExpression"){let d=v(f.test,a+1),m=v(f.consequent,a+1),h=v(f.alternate,a+1);return(s,u)=>K(d(s,u))?m(s,u):h(s,u)}if(f.type==="UnaryExpression"&&f.operator==="-"){let d=v(f.argument,a+1);return(m,h)=>-ee(d(m,h))}w("Unsupported persistent expression")}let D=v(R.right),L=x,E=t.map((f,a)=>(L=D(a,L),typeof L!="number"&&w("Persistent state must remain numeric"),L));b.set(M,E)}for(let l=1;l<N.body.length;l++){let $=N.body[l];if($.type==="VariableDeclaration"&&$.kind==="var"){le($,N.body[++l]);continue}if($.type==="VariableDeclaration"&&$.kind==="let"&&!$.typeAnnotation){let p=U($.id);(!p||b.has(p))&&w("Unsupported or duplicate declaration"),b.set(p,A($.init));continue}let M=$.expression;if(o&&$.type==="ExpressionStatement"&&M?.type==="CallExpression"&&U(M.callee)==="alertcondition"){(M.arguments.length!==3||!Number.isSafeInteger(r)||t.some(a=>a.openTime+r>i))&&w("Historical alerts require three arguments and elapsed bars");let[p,v,D]=M.arguments,L=q(v),E=q(D);(typeof L!="string"||L.length>120||typeof E!="string"||E.length>2048)&&w("Invalid historical alert text");let f=A(p);for(let a=0;a<P;a++)K(f[a])&&(k.length>=1e4&&w("Too many historical alerts"),k.push({type:"alertcondition",id:"alert-"+l,title:L,message:E,barIndex:a,barOpen:t[a].openTime,barEndExclusive:t[a].openTime+r}));continue}($.type!=="ExpressionStatement"||M?.type!=="CallExpression"||U(M.callee)!=="plot"||M.arguments.length<1||M.arguments.length>2)&&w("Only immutable variables and numeric plots are supported");let x="Plot "+(W.length+1);if(M.arguments.length===2){let p=M.arguments[1];x=q(p.type==="AssignmentExpression"&&p.operator==="="&&U(p.left)==="title"?p.right:p),(typeof x!="string"||x.length>120)&&w("Unsupported plot title")}W.length>=12&&w("Too many plots");let R=A(M.arguments[0]);R.some(p=>typeof p!="number")&&w("Numeric plots only"),W.push({title:x,points:R.map((p,v)=>({timestamp:t[v].openTime,value:F(p)?p:null}))})}return!W.length&&!o&&w("No supported plots"),{version:Number(g[1]),plots:W,compatibility:"mit_numeric_indicator_subset",externalParity:"unverified",...o?{alertReplay:{mode:"historical_all",delivery:"none",externalParity:"unverified",events:k}}:{}}}var T=e=>{throw Error(e)},te=(e,t,r=!1)=>{let i=Number(e);return(!Number.isFinite(i)||i>t||(r?i<0:i<=0))&&T("Invalid strategy configuration"),i};var Ot=e=>e?.type==="Literal"?e.value:T("Literal required");function Ce(e,t,{interval:r,now:i=Date.now(),tickSize:o,advanced:c=!1}={}){(typeof e!="string"||e.length>16384||!Number.isSafeInteger(r)||r<=0||t.some((s,u)=>s.openTime+r>i||s.low<=0||u&&s.openTime!==t[u-1].openTime+r))&&T("Strategies require continuous positive elapsed candles");let g=e.replace(/\r\n?/g,`
`).trimStart(),N=g.split(`
`),I=/^\/\/@version=(5|6)[ \t]*$/.exec(N.shift());(!I||N.some(s=>/^\s*\/\/\s*@version\b/.test(s)))&&T("Pine v5/v6 required");let P=N.shift(),G=/^strategy\(\s*"[^"\\\n]*"\s*((?:,\s*[^(),]+)*)\s*\)$/.exec(P??"");G||T("Unsupported strategy declaration");let b={initialCapital:1e6,qty:1,commission:0,slippage:0},_=new Set;for(let s of G[1].split(",").slice(1)){let u=/^\s*(initial_capital|default_qty_type|default_qty_value|commission_type|commission_value|slippage)\s*=\s*(.*?)\s*$/.exec(s);(!u||_.has(u[1]))&&T("Unsupported or duplicate strategy configuration"),_.add(u[1]);let[S,y,C]=u;if(y==="default_qty_type"||y==="commission_type"){C!==(y==="default_qty_type"?"strategy.fixed":"strategy.commission.percent")&&T("Only fixed sizing and percent commission supported");continue}/^\d+(?:\.\d+)?$/.test(C)||T("Numeric literal required"),y==="initial_capital"&&(b.initialCapital=te(C,1e9)),y==="default_qty_value"&&(b.qty=te(C,1e6)),y==="commission_value"&&(b.commission=te(C,5,!0)),y==="slippage"&&(b.slippage=te(C,1e3,!0),(!Number.isInteger(b.slippage)||b.slippage&&!Number.isFinite(o))&&T("Slippage requires explicit tickSize"))}let k="//@version="+I[1]+`
indicator("Strategy conditions")`,B=[],z=[],A=[],W=!1;for(let s=0;s<N.length;s++){let Z=function(O){let ce={};for(let Me of O.split(",").slice(1)){let X=/^\s*(qty|qty_percent|limit|stop)\s*=\s*(\d+(?:\.\d+)?)\s*$/.exec(Me);(!X||Object.hasOwn(ce,X[1]))&&T("Invalid or duplicate order option"),ce[X[1]]=te(X[2],X[1]==="qty_percent"?100:X[1]==="qty"?1e6:1e12)}return ce},u=N[s];if(/^[ \t]*(?:\/\/.*)?$/.test(u))continue;let S=/^if (.+)$/.exec(u);if(!S){(W||!/^[A-Za-z_][A-Za-z0-9_]*\s*=[^=]/.test(u)||/\b(?:strategy|request|alert|var)\b/.test(u))&&T("Only immutable signal definitions before order blocks supported"),B.push(u);continue}W=!0,A.length>=(c?12:2)&&T("Strategy order statement limit");let y=N[++s]??"",C=/^(?: {4}|\t)strategy\.entry\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*strategy\.(long|short)((?:\s*,\s*(?:qty|limit|stop)\s*=\s*\d+(?:\.\d+)?)*)\s*\)$/.exec(y),j=/^(?: {4}|\t)strategy\.close\(\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:qty|qty_percent)\s*=\s*\d+(?:\.\d+)?)*)\s*\)$/.exec(y),Y=/^(?: {4}|\t)strategy\.exit\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*from_entry\s*=\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:limit|stop)\s*=\s*\d+(?:\.\d+)?)*)\s*\)$/.exec(y);if(C){let O=Z(C[3]);(O.limit&&O.stop||!c&&(O.limit||O.stop))&&T("Unsupported entry order type"),A.push({type:"entry",id:C[1],direction:C[2]==="long"?1:-1,qty:O.qty??b.qty,limit:O.limit,stop:O.stop})}else if(j){let O=Z(j[2]);(O.qty&&O.qty_percent||!c&&Object.keys(O).length)&&T("Unsupported close quantity"),A.push({type:"close",id:j[1],qty:O.qty,qty_percent:O.qty_percent})}else if(Y&&c){let O=Z(Y[3]);!O.limit&&!O.stop&&T("Bracket requires stop or limit"),A.push({type:"exit",id:Y[1],from:Y[2],limit:O.limit,stop:O.stop})}else T("Unsupported order statement");z.push("plot(("+S[1]+')?1:0,"Signal '+A.length+'")')}(A.length<2||A[0].type!=="entry"||A.slice(1).some(s=>s.type==="entry"||(s.from??s.id)!==A[0].id)||A.filter(s=>s.type==="exit").length>1||!c&&A.length!==2)&&T("Expected one entry followed by matching exits");let le=Q(g),l=le.body;(l.length!==1+B.length+A.length||l[0]?.expression?.callee?.name!=="strategy")&&T("Strategy parse mismatch");for(let s=0;s<A.length;s++){let u=l[1+B.length+s],S=u?.consequent?.body?.[0]?.expression;(u?.type!=="IfStatement"||u.alternate||u.consequent.body.length!==1||S?.callee?.object?.name!=="strategy"||S.callee.property?.name!==A[s].type||Ot(S.arguments[0])!==A[s].id)&&T("Strategy block parse mismatch")}let $=oe([k,...B,...z].join(`
`),t,{interval:r,now:i}),M=Q([k,...B,...z].join(`
`));se([k,...B,...z].join(`
`),M);let x=s=>JSON.stringify(s,(u,S)=>["loc","start","end","raw"].includes(u)?void 0:S);for(let s=0;s<B.length;s++)x(l[s+1])!==x(M.body[s+1])&&T("Strategy variable parse mismatch");for(let s=0;s<A.length;s++)x(l[1+B.length+s].test)!==x(M.body[1+B.length+s].expression.arguments[0].test)&&T("Strategy condition parse mismatch");let R=$.plots.map(s=>s.points.map(u=>u.value)),p=A[0],v=b.slippage*(o??0),D=b.commission/100;b.slippage&&t.some(s=>["open","high","low","close"].some(u=>Math.abs(s[u]/o-Math.round(s[u]/o))>1e-6))&&T("Tick grid mismatch");let L=[],E=null,f=null,a=null,d=0;function m(s,u,S){if(S.limit!==void 0&&S.stop!==void 0){(u===1&&S.limit>=S.stop||u===-1&&S.limit<=S.stop)&&T("Invalid bracket geometry");let y=m(s,u,{limit:S.limit}),C=m(s,u,{stop:S.stop});return y?.atOpen?y:C?.atOpen?C:(y&&C&&T("Ambiguous same-bar stop and limit"),y??C)}if(S.limit!==void 0){let y=S.limit;return(u===1?s.open<=y:s.open>=y)?{price:s.open,atOpen:!0}:u===1?s.low<=y?{price:y}:null:s.high>=y?{price:y}:null}if(S.stop!==void 0){let y=S.stop;return(u===1?s.open>=y:s.open<=y)?{price:s.open+u*v,atOpen:!0}:u===1?s.high>=y?{price:y+v}:null:s.low<=y?{price:y-v}:null}return{price:s.open+u*v,atOpen:!0}}function h(s,u,S){let y=Math.abs(E.size),C=S.qty!==void 0?Math.min(S.qty,y):S.qty_percent!==void 0?y*S.qty_percent/100:y;(u<=0||C<=0)&&T("Invalid simulated exit");let j=(E.entry_price+u)*C*D,Y=(u-E.entry_price)*C*p.direction-j;L.push({...E,size:C*p.direction,exit_id:S.id,exit_time:s.openTime,exit_price:u,commission:j,profit:Y}),d+=Y;let Z=y-C;Z<1e-10?(E=null,a=null):E={...E,size:Z*p.direction}}for(let s=0;s<t.length;s++){let u=t[s];if(f?.type==="entry"){let C=m(u,p.direction,f);if(C){let j=C.price;(j<=0||p.qty*j*(1+D)>b.initialCapital+d)&&T("Insufficient simulated capital"),E={entry_id:p.id,entry_time:u.openTime,entry_price:j,size:p.direction*p.qty},f=null}}else f?.type==="close"&&(h(u,u.open-p.direction*v,f),f=null);if(E&&a){let C=m(u,-p.direction,a);C&&h(u,C.price,a)}let S=A.filter((C,j)=>R[j][s]===1);S.length>1&&T("Ambiguous simultaneous signals");let y=S[0];y&&(y.type==="entry"&&!E?f=y:y.type==="close"&&E?(a&&T("Market close with active bracket is unsupported"),f=y):y.type==="exit"&&E&&(a=y))}return{version:Number(I[1]),plots:[],compatibility:c?"mit_advanced_order_subset":"mit_fixed_market_strategy_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT numeric strategy subset",trades:L,openTrades:E?[E]:[],pending:[...f?[f]:[],...a?[a]:[]],netProfit:d,positionSize:E?.size??0,configuration:b,limitations:c?["Next-bar activation; fixed size, one position, partial market closes and full bracket exit","Ambiguous intrabar fills rejected; no pyramiding, reversal, liquidation or external parity","No real orders"]:["Next observed open fills, fixed size, one position, full close","No liquidation, intrabar path, reversal, limit or stop orders","No external parity or real orders"]}}}var de={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440},Ft=async e=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e))),t=>t.toString(16).padStart(2,"0")).join("");function Dt(e){if(typeof e!="string"||e.length>524288||new TextEncoder().encode(e).length>524288)throw Error("OHLCV file exceeds 512 KiB");let t=JSON.parse(e),{datasetId:r,source:i,symbol:o,timeframe:c,rows:g,tickSize:N}=t??{};for(let b of[r,i,o])if(typeof b!="string"||b.length>120||!b.trim()||/[\u0000-\u001f\u007f]/.test(b))throw Error("Invalid dataset identity");if(typeof c!="string"||!Object.hasOwn(de,c)||!Array.isArray(g)||!g.length||g.length>2e3)throw Error("Invalid timeframe or row count");if(N!==void 0&&(!Number.isFinite(N)||N<1e-8||N>1e6))throw Error("Invalid tickSize");let I=de[c]*6e4,P,G=g.map(b=>{let{timestamp:_,open:k,high:B,low:z,close:A,volume:W}=b??{};if(!Number.isSafeInteger(_)||_<0||_+I>864e13||P!==void 0&&_!==P+I||![k,B,z,A,W].every(Number.isFinite)||B<Math.max(k,A,z)||z>Math.min(k,A)||W<0)throw Error("Invalid or discontinuous OHLCV");return P=_,{openTime:_,open:k,high:B,low:z,close:A,volume:W}});return{identity:{datasetId:r,source:i,symbol:o,timeframe:c,...N===void 0?{}:{tickSize:N}},candles:G}}async function Vt({source:e,dataset:t,mode:r},i=()=>{}){if(r!==void 0&&!["indicator","alert-replay","strategy","advanced-strategy"].includes(r))return{parse:"not run",execution:"unavailable",error:"Unsupported Pine execution mode."};let o;try{o=Dt(t)}catch(c){return{parse:"not run",execution:"not run",error:String(c.message).slice(0,500)}}try{let c={interval:de[o.identity.timeframe]*6e4,tickSize:o.identity.tickSize,alertReplay:r==="alert-replay",advanced:r==="advanced-strategy"},g=["strategy","advanced-strategy"].includes(r)?Ce(e,o.candles,c):oe(e,o.candles,c);return i(),{...g,parse:"passed",execution:"passed",data:{...o.identity,sha256:await Ft(t),rows:o.candles.length,firstOpen:o.candles[0].openTime,lastOpen:o.candles.at(-1).openTime}}}catch(c){return{parse:"failed",execution:"not run",error:String(c.message).slice(0,500)}}}if(typeof DedicatedWorkerGlobalScope<"u"&&globalThis instanceof DedicatedWorkerGlobalScope){for(let e of["fetch","XMLHttpRequest","WebSocket","WebSocketStream","EventSource","WebTransport","RTCPeerConnection","webkitRTCPeerConnection","importScripts","Worker","SharedWorker","BroadcastChannel","indexedDB","caches"])Object.defineProperty(globalThis,e,{value:void 0,writable:!1,configurable:!1});globalThis.addEventListener("message",async({data:e,ports:[t]})=>{if(t)try{let r=await Vt(e,()=>t.postMessage({type:"parsed"}));t.postMessage({type:"result",result:r})}finally{t.close()}},{once:!0})}export{Dt as parseMitDataset,Vt as runMitIndicator};
