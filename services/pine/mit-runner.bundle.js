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
var xe={"Std.greaterOrEqual":{stdName:"Std.greaterOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.lessOrEqual":{stdName:"Std.lessOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.equal":{stdName:"Std.equal",returnsBoolean:!0,supportsEpsilon:!0},"Std.greater":{stdName:"Std.greater",returnsBoolean:!0,supportsEpsilon:!0},"Std.less":{stdName:"Std.less",returnsBoolean:!0,supportsEpsilon:!0}},Se={"Std.ge":{stdName:"Std.ge",returnsBoolean:!1},"Std.le":{stdName:"Std.le",returnsBoolean:!1},"Std.eq":{stdName:"Std.eq",returnsBoolean:!1},"Std.neq":{stdName:"Std.neq",returnsBoolean:!1},"Std.gt":{stdName:"Std.gt",returnsBoolean:!1},"Std.lt":{stdName:"Std.lt",returnsBoolean:!1}};({...xe,...Se});var we={"math.abs":{jsName:"Math.abs",isMath:!0,argCount:1,description:"Absolute value"},"math.sign":{jsName:"Math.sign",isMath:!0,argCount:1,description:"Sign of number (-1, 0, 1)"},"math.floor":{jsName:"Math.floor",isMath:!0,argCount:1,description:"Round down to nearest integer"},"math.ceil":{jsName:"Math.ceil",isMath:!0,argCount:1,description:"Round up to nearest integer"},"math.round":{jsName:"Math.round",isMath:!0,argCount:1,description:"Round to nearest integer"},"math.round_to_mintick":{jsName:"_roundToMintick",isMath:!1,argCount:1,description:"Round to minimum tick size"}},Ae={"math.pow":{jsName:"Math.pow",isMath:!0,argCount:2,description:"Base raised to power"},"math.sqrt":{jsName:"Math.sqrt",isMath:!0,argCount:1,description:"Square root"},"math.exp":{jsName:"Math.exp",isMath:!0,argCount:1,description:"e raised to power"},"math.log":{jsName:"Math.log",isMath:!0,argCount:1,description:"Natural logarithm"},"math.log10":{jsName:"Math.log10",isMath:!0,argCount:1,description:"Base 10 logarithm"}},Ee={"math.sin":{jsName:"Math.sin",isMath:!0,argCount:1,description:"Sine (radians)"},"math.cos":{jsName:"Math.cos",isMath:!0,argCount:1,description:"Cosine (radians)"},"math.tan":{jsName:"Math.tan",isMath:!0,argCount:1,description:"Tangent (radians)"},"math.asin":{jsName:"Math.asin",isMath:!0,argCount:1,description:"Arcsine (returns radians)"},"math.acos":{jsName:"Math.acos",isMath:!0,argCount:1,description:"Arccosine (returns radians)"},"math.atan":{jsName:"Math.atan",isMath:!0,argCount:1,description:"Arctangent (returns radians)"},"math.todegrees":{jsName:"_toDegrees",isMath:!1,argCount:1,description:"Convert radians to degrees"},"math.toradians":{jsName:"_toRadians",isMath:!1,argCount:1,description:"Convert degrees to radians"}},ke={"math.max":{jsName:"Math.max",isMath:!0,minArgs:2,description:"Maximum of values"},"math.min":{jsName:"Math.min",isMath:!0,minArgs:2,description:"Minimum of values"},"math.avg":{jsName:"_avg",isMath:!1,minArgs:2,description:"Average of values"},"math.sum":{jsName:"_pineSum",isMath:!1,minArgs:1,description:"Sum of values"}},Ie={"math.random":{jsName:"Math.random",isMath:!0,argCount:0,description:"Random number between 0 and 1"}},pe={...we,...Ae,...Ee,...ke,...Ie};var Ce={"ta.sma":{stdName:"Std.sma",needsSeries:!0,contextArg:!0,argCount:2,description:"Simple Moving Average"},"ta.ema":{stdName:"Std.ema",needsSeries:!0,contextArg:!0,argCount:2,description:"Exponential Moving Average"},"ta.wma":{stdName:"Std.wma",needsSeries:!0,contextArg:!0,argCount:2,description:"Weighted Moving Average"},"ta.rma":{stdName:"Std.rma",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Moving Average (used in RSI)"},"ta.vwma":{stdName:"Std.vwma",needsSeries:!0,contextArg:!0,argCount:2,description:"Volume-Weighted Moving Average"},"ta.swma":{stdName:"Std.swma",needsSeries:!0,contextArg:!0,argCount:1,description:"Symmetrically Weighted Moving Average (length 4)"},"ta.alma":{stdName:"Std.alma",needsSeries:!0,contextArg:!0,argCount:4,description:"Arnaud Legoux Moving Average (series, length, offset, sigma)"},"ta.hma":{stdName:"StdPlus.hma",needsSeries:!0,contextArg:!0,argCount:2,description:"Hull Moving Average"},"ta.linreg":{stdName:"Std.linreg",needsSeries:!0,contextArg:!0,argCount:3,description:"Linear Regression (series, length, offset)"},"ta.smma":{stdName:"Std.smma",needsSeries:!0,contextArg:!0,argCount:2,description:"Smoothed Moving Average (SMMA)"},"ta.sum":{stdName:"Std.sum",needsSeries:!0,contextArg:!0,argCount:2,description:"Sliding sum of last y values of x"}},Te={"ta.rsi":{stdName:"Std.rsi",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Strength Index"},"ta.stoch":{stdName:"Std.stoch",needsSeries:!1,contextArg:!0,argCount:4,description:"Stochastic (close, high, low, length)"},"ta.tsi":{stdName:"Std.tsi",needsSeries:!0,contextArg:!0,argCount:3,description:"True Strength Index (series, short, long)"},"ta.cci":{stdName:"Std.cci",needsSeries:!0,contextArg:!0,argCount:2,description:"Commodity Channel Index (source, length)"},"ta.mfi":{stdName:"Std.mfi",needsSeries:!1,contextArg:!0,argCount:2,description:"Money Flow Index (hlc3, length)"},"ta.roc":{stdName:"Std.roc",needsSeries:!0,contextArg:!0,argCount:2,description:"Rate of Change"},"ta.mom":{stdName:"StdPlus.mom",needsSeries:!0,contextArg:!0,argCount:2,description:"Momentum"},"ta.change":{stdName:"Std.change",needsSeries:!0,contextArg:!1,argCount:2,description:"Difference from n bars ago"},"ta.percentrank":{stdName:"Std.percentrank",needsSeries:!0,contextArg:!0,argCount:2,description:"Percent Rank"},"ta.wpr":{stdName:"StdPlus.wpr",needsSeries:!1,contextArg:!0,argCount:1,description:"Williams %R oscillator (-100 to 0 range)"},"ta.cmo":{stdName:"StdPlus.cmo",needsSeries:!0,contextArg:!0,argCount:2,description:"Chande Momentum Oscillator"},"ta.ao":{stdName:"StdPlus.ao",needsSeries:!1,contextArg:!0,argCount:0,description:"Awesome Oscillator (Bill Williams)"}},Me={"ta.atr":{stdName:"Std.atr",needsSeries:!1,contextArg:!0,argCount:1,description:"Average True Range"},"ta.tr":{stdName:"Std.tr",needsSeries:!1,contextArg:!0,argCount:0,description:"True Range"},"ta.stdev":{stdName:"Std.stdev",needsSeries:!0,contextArg:!0,argCount:2,description:"Standard Deviation"},"ta.variance":{stdName:"Std.variance",needsSeries:!0,contextArg:!0,argCount:2,description:"Variance"},"ta.dev":{stdName:"Std.dev",needsSeries:!0,contextArg:!0,argCount:2,description:"Deviation from SMA"}},$e={"ta.highest":{stdName:"Std.highest",needsSeries:!0,contextArg:!0,argCount:2,description:"Highest value over length bars"},"ta.lowest":{stdName:"Std.lowest",needsSeries:!0,contextArg:!0,argCount:2,description:"Lowest value over length bars"},"ta.highestbars":{stdName:"Std.highestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to highest bar"},"ta.lowestbars":{stdName:"Std.lowestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to lowest bar"},"ta.median":{stdName:"Std.median",needsSeries:!0,contextArg:!0,argCount:2,description:"Median value over length bars"},"ta.mode":{stdName:"Std.mode",needsSeries:!0,contextArg:!0,argCount:2,description:"Mode value over length bars"}},Re={"ta.adx":{stdName:"Std.adx",needsSeries:!1,contextArg:!0,argCount:2,description:"Average Directional Index (diLength, adxSmoothing)"},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, atrPeriod)"},"ta.sar":{stdName:"Std.sar",needsSeries:!1,contextArg:!0,argCount:3,description:"Parabolic SAR (start, inc, max)"},"ta.pivothigh":{stdName:"Std.pivothigh",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot High (series, leftbars, rightbars)"},"ta.pivotlow":{stdName:"Std.pivotlow",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot Low (series, leftbars, rightbars)"}},Pe={"ta.cross":{stdName:"Std.cross",needsSeries:!1,contextArg:!0,argCount:2,description:"Two series crossed each other"},"ta.crossover":{stdName:"StdPlus.crossover",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed above second"},"ta.crossunder":{stdName:"StdPlus.crossunder",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed below second"},"ta.rising":{stdName:"Std.rising",needsSeries:!0,contextArg:!0,argCount:2,description:"Series rising for length bars"},"ta.falling":{stdName:"Std.falling",needsSeries:!0,contextArg:!0,argCount:2,description:"Series falling for length bars"}},Le={"ta.obv":{stdName:"Std.obv",needsSeries:!1,contextArg:!0,argCount:0,description:"On Balance Volume"},"ta.cum":{stdName:"Std.cum",needsSeries:!0,contextArg:!0,argCount:1,description:"Cumulative sum"},"ta.accdist":{stdName:"Std.accdist",needsSeries:!1,contextArg:!0,argCount:0,description:"Accumulation/Distribution Index"},"ta.vwap":{stdName:"StdPlus.vwap",needsSeries:!1,contextArg:!0,argCount:0,description:"Volume-Weighted Average Price"}},Be={"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)"},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)"},"ta.bbw":{stdName:"StdPlus.bbw",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands Width"},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)"},"ta.kcw":{stdName:"StdPlus.kcw",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels Width"},"ta.donchian":{stdName:"Std.donchian",needsSeries:!1,contextArg:!0,argCount:1,description:"Donchian Channels"}},Oe={"ta.correlation":{stdName:"Std.correlation",needsSeries:!1,contextArg:!0,argCount:3,description:"Correlation coefficient (series1, series2, length)"},"ta.cov":{stdName:"Std.cov",needsSeries:!1,contextArg:!0,argCount:3,description:"Covariance (series1, series2, length)"}},Fe={"ta.barssince":{stdName:"Std.barssince",needsSeries:!1,contextArg:!0,argCount:1,description:"Bars since condition was true"},"ta.valuewhen":{stdName:"Std.valuewhen",needsSeries:!1,contextArg:!0,argCount:3,description:"Value when condition was true (condition, source, occurrence)"}},he={"ta.macd":{stdName:"StdPlus.macd",needsSeries:!0,contextArg:!0,argCount:4,description:"MACD (series, fastLen, slowLen, signalLen)",outputCount:3,outputNames:["macdLine","signalLine","histogram"]},"ta.dmi":{stdName:"Std.dmi",needsSeries:!1,contextArg:!0,argCount:2,description:"Directional Movement Index (diLength, adxSmoothing)",outputCount:5,outputNames:["plusDI","minusDI","dx","adx","adxr"]},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, period)",outputCount:2,outputNames:["supertrend","direction"]}},me={...Ce,...Te,...Me,...$e,...Re,...Pe,...Le,...Be,...Oe,...Fe},De={year:{stdName:"Std.year",needsContext:!0,description:"Year of current bar in exchange timezone"},month:{stdName:"Std.month",needsContext:!0,description:"Month of current bar (1-12)"},weekofyear:{stdName:"Std.weekofyear",needsContext:!0,description:"Week number of year"},dayofmonth:{stdName:"Std.dayofmonth",needsContext:!0,description:"Day of month (1-31)"},dayofweek:{stdName:"Std.dayofweek",needsContext:!0,description:"Day of week (1=Sunday, 7=Saturday)"},hour:{stdName:"Std.hour",needsContext:!0,description:"Hour (0-23)"},minute:{stdName:"Std.minute",needsContext:!0,description:"Minute (0-59)"},second:{stdName:"Std.second",needsContext:!0,description:"Second (0-59)"}},Ve={"timeframe.period":{stdName:"Std.period",needsContext:!0,description:'Current resolution string (e.g., "60", "D", "W")'},"timeframe.isdwm":{stdName:"Std.isdwm",needsContext:!0,description:"Is daily, weekly, or monthly timeframe"},"timeframe.isintraday":{stdName:"Std.isintraday",needsContext:!0,description:"Is intraday timeframe"},"timeframe.isdaily":{stdName:"Std.isdaily",needsContext:!0,description:"Is daily timeframe"},"timeframe.isweekly":{stdName:"Std.isweekly",needsContext:!0,description:"Is weekly timeframe"},"timeframe.ismonthly":{stdName:"Std.ismonthly",needsContext:!0,description:"Is monthly timeframe"},"timeframe.multiplier":{stdName:"Std.interval",needsContext:!0,description:"Timeframe multiplier"}},Ue={time:{stdName:"Std.time",needsContext:!0,description:"UNIX time of current bar opening"},time_close:{stdName:"_getTimeClose",needsContext:!0,description:"UNIX time of current bar closing (calculated from bar open + timeframe)"},time_tradingday:{stdName:"_getTradingDayTime",needsContext:!0,description:"UNIX time of trading day start (midnight of the trading day)"}},ze={"session.ismarket":{stdName:"_isMarketSession",needsContext:!0,description:"Is regular market session"},"session.ispremarket":{stdName:"_isPremarket",needsContext:!0,description:"Is premarket session"},"session.ispostmarket":{stdName:"_isPostmarket",needsContext:!0,description:"Is postmarket session"}},fe={...De,...Ve,...Ue,...ze},We={"array.new":{stdName:"_arrayNew",description:"Create new array (Pine v6 generic, type stripped by parser)"},"array.new_line":{stdName:"_arrayNewLine",description:"Create new line array"},"array.new_box":{stdName:"_arrayNewBox",description:"Create new box array"},"array.new_label":{stdName:"_arrayNewLabel",description:"Create new label array"},"array.new_table":{stdName:"_arrayNewTable",description:"Create new table array"},"array.new_color":{stdName:"_arrayNewAny",description:"Create new color array"},"array.new_map":{stdName:"_arrayNewAny",description:"Create new map array"},"array.new_matrix":{stdName:"_arrayNewAny",description:"Create new matrix array"},"array.new_float":{stdName:"_arrayNewFloat",description:"Create new float array"},"array.new_int":{stdName:"_arrayNewInt",description:"Create new int array"},"array.new_bool":{stdName:"_arrayNewBool",description:"Create new bool array"},"array.new_string":{stdName:"_arrayNewString",description:"Create new string array"},"array.push":{stdName:"_arrayPush",description:"Add element to end"},"array.unshift":{stdName:"_arrayUnshift",description:"Add element to start"},"array.pop":{stdName:"_arrayPop",description:"Remove and return last element"},"array.shift":{stdName:"_arrayShift",description:"Remove and return first element"},"array.remove":{stdName:"_arrayRemove",description:"Remove and return element at index"},"array.get":{stdName:"_arrayGet",description:"Get element at index"},"array.set":{stdName:"_arraySet",description:"Set element at index"},"array.size":{stdName:"_arraySize",description:"Get array size"},"array.avg":{stdName:"_arrayAvg",description:"Average of array elements"},"array.sum":{stdName:"_arraySum",description:"Sum of array elements"},"array.min":{stdName:"_arrayMin",description:"Minimum element"},"array.max":{stdName:"_arrayMax",description:"Maximum element"},"array.stdev":{stdName:"_arrayStdev",description:"Standard deviation of elements"},"array.variance":{stdName:"_arrayVariance",description:"Variance of elements"},"array.sort":{stdName:"_arraySort",description:"Sort array"},"array.reverse":{stdName:"_arrayReverse",description:"Reverse array"},"array.slice":{stdName:"_arraySlice",description:"Get array slice"},"array.concat":{stdName:"_arrayConcat",description:"Concatenate arrays"},"array.copy":{stdName:"_arrayCopy",description:"Copy array"},"array.clear":{stdName:"_arrayClear",description:"Clear array"},"array.includes":{stdName:"_arrayIncludes",description:"Check if array includes value"},"array.indexof":{stdName:"_arrayIndexOf",description:"Find index of value"},"array.lastindexof":{stdName:"_arrayLastIndexOf",description:"Find last index of value"},"array.join":{stdName:"_arrayJoin",description:"Join array to string"},"array.from":{stdName:"_arrayFrom",description:"Create array from argument list"}},Ge=`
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
`,je={"barstate.isfirst":{stdName:"(Std.n(context) === 0)",description:"Is first bar"},"barstate.islast":{stdName:"_isLastBar",description:"Is last bar"},"barstate.ishistory":{stdName:"_isHistoryBar",description:"Is historical bar (not realtime)"},"barstate.isrealtime":{stdName:"_isRealtimeBar",description:"Is realtime bar"},"barstate.isnew":{stdName:"_isNewBar",description:"Is new bar (first tick of bar)"},"barstate.isconfirmed":{stdName:"_isConfirmedBar",description:"Is bar confirmed (closed)"},"barstate.islastconfirmedhistory":{stdName:"_isLastConfirmedHistoryBar",description:"Is the last confirmed historical bar"}},qe=`
// Bar state helpers
const _isLastBar = false; // Would need chart data to determine
const _isHistoryBar = true; // Assume history during replay
const _isRealtimeBar = false;
const _isNewBar = true; // Simplified
const _isConfirmedBar = true; // Simplified
const _isLastConfirmedHistoryBar = false; // Simplified
`,He={"color.rgb":{stdName:"_colorRgb",description:"Create color from RGB values"},"color.new":{stdName:"_colorNew",description:"Create color with transparency"},"color.r":{stdName:"_colorR",description:"Extract red component"},"color.g":{stdName:"_colorG",description:"Extract green component"},"color.b":{stdName:"_colorB",description:"Extract blue component"},"color.t":{stdName:"_colorT",description:"Extract transparency"}},Ke=`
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
`,Ye={"map.new":{stdName:"_mapNew",description:"Create new Map (Pine v6 generic, type stripped by parser)"},"map.put":{stdName:"_mapPut",description:"Set key/value (returns the map)"},"map.put_all":{stdName:"_mapPutAll",description:"Merge another map in"},"map.get":{stdName:"_mapGet",description:"Read value by key"},"map.contains":{stdName:"_mapContains",description:"Test for key presence"},"map.remove":{stdName:"_mapRemove",description:"Delete by key"},"map.size":{stdName:"_mapSize",description:"Number of entries"},"map.keys":{stdName:"_mapKeys",description:"All keys as an array"},"map.values":{stdName:"_mapValues",description:"All values as an array"},"map.clear":{stdName:"_mapClear",description:"Drop all entries"},"map.copy":{stdName:"_mapCopy",description:"Shallow copy"}};var Je={"matrix.new":{stdName:"_matrixNew",description:"Create a new matrix"},"matrix.rows":{stdName:"_matrixRows",description:"Get row count"},"matrix.columns":{stdName:"_matrixColumns",description:"Get column count"},"matrix.get":{stdName:"_matrixGet",description:"Read a matrix cell"},"matrix.set":{stdName:"_matrixSet",description:"Write a matrix cell"},"matrix.add_row":{stdName:"_matrixAddRow",description:"Insert a row"},"matrix.remove_row":{stdName:"_matrixRemoveRow",description:"Remove a row"}};var Ze={"str.length":{stdName:"_strLength",description:"String length"},"str.contains":{stdName:"_strContains",description:"Check if string contains substring"},"str.startswith":{stdName:"_strStartsWith",description:"Check if string starts with prefix"},"str.endswith":{stdName:"_strEndsWith",description:"Check if string ends with suffix"},"str.substring":{stdName:"_strSubstring",description:"Extract substring"},"str.replace":{stdName:"_strReplace",description:"Replace first occurrence"},"str.replace_all":{stdName:"_strReplaceAll",description:"Replace all occurrences"},"str.lower":{stdName:"_strLower",description:"Convert to lowercase"},"str.upper":{stdName:"_strUpper",description:"Convert to uppercase"},"str.split":{stdName:"_strSplit",description:"Split string"},"str.format":{stdName:"_strFormat",description:"Format string with placeholders"}},Xe=`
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
`,Qe={"syminfo.ticker":{stdName:"Std.ticker",description:'Symbol ticker (e.g., "AAPL")'},"syminfo.tickerid":{stdName:"Std.tickerid",description:'Full symbol ID (e.g., "NASDAQ:AAPL")'},"syminfo.prefix":{stdName:"Std.tickerid",description:'Exchange prefix (e.g., "NASDAQ")'},"syminfo.currency":{stdName:"Std.currencyCode",description:'Currency code (e.g., "USD")'},"syminfo.basecurrency":{stdName:"Std.currencyCode",description:"Base currency for forex pairs"},"syminfo.mintick":{stdName:"_mintick",description:"Minimum tick size"},"syminfo.pointvalue":{stdName:"_pointvalue",description:"Point value"},"syminfo.timezone":{stdName:"_timezone",description:"Symbol timezone"},"syminfo.type":{stdName:"_symboltype",description:"Symbol type (stock, forex, crypto, etc.)"}},et=`
// Symbol info helpers
const _mintick = context.symbol.minmov / context.symbol.pricescale;
const _pointvalue = context.symbol.pointvalue || 1;
const _timezone = context.symbol.timezone || 'Etc/UTC';
const _symboltype = context.symbol.type || 'stock';
`,tt={na:{stdName:"Std.na",description:"Check if value is NaN (returns 1 for true, 0 for false)"},nz:{stdName:"Std.nz",description:"Replace NaN with 0 or specified replacement value"},fixnan:{stdName:"Std.fixnan",description:"Replace NaN with last non-NaN value"}},nt={ge:{stdName:"Std.ge",description:"Greater than or equal (>=)"},le:{stdName:"Std.le",description:"Less than or equal (<=)"},gt:{stdName:"Std.gt",description:"Greater than (>)"},lt:{stdName:"Std.lt",description:"Less than (<)"},eq:{stdName:"Std.eq",description:"Equal (==)"},neq:{stdName:"Std.neq",description:"Not equal (!=)"},iff:{stdName:"Std.iff",description:"Ternary if-then-else: iff(condition, thenValue, elseValue)"}},rt={eps:{stdName:"Std.eps",description:"Machine epsilon (smallest difference)"},isZero:{stdName:"Std.isZero",description:"Check if value is zero or very close to zero"},toBool:{stdName:"Std.toBool",description:"Convert to boolean (0 = false, non-zero = true)"}},st={bool:{stdName:"Std.toBool",description:"Convert to boolean"},int:{stdName:"Math.floor",description:"Convert to integer (truncate)"},float:{stdName:"Number",description:"Convert to float"},"str.tostring":{stdName:"String",description:"Convert to string"}},it={"runtime.error":{stdName:"Std.error",description:"Display runtime error"}},at={plot:{stdName:"Std.plot",description:"Plot series on chart"},plotshape:{stdName:"Std.plotshape",description:"Plot shape on chart"},plotchar:{stdName:"Std.plotchar",description:"Plot char on chart"},plotarrow:{stdName:"Std.plotarrow",description:"Plot arrow on chart"},bgcolor:{stdName:"Std.bgcolor",description:"Fill background color"},fill:{stdName:"Std.fill",description:"Fill area between plots"}},$t=`${et}
${qe}
${Ke}
${Xe}
${Ge}`,ot={...tt,...nt,...rt,...st,...Qe,...je,...He,...Ze,...We,...Ye,...Je,...it,...at};var se=["left","top","right","bottom","border_color","border_width","border_style","extend","xloc","bgcolor","text","text_size","text_color","text_halign","text_valign","text_wrap","force_overlay","text_font_family"],ie=["x1","y1","x2","y2","xloc","extend","color","style","width","force_overlay"],ae=["x","y","text","xloc","yloc","color","style","textcolor","size","textalign","tooltip","text_font_family","force_overlay","text_formatting"],oe=["line1","line2","color"],le=["position","columns","rows","bgcolor","frame_color","frame_width","border_color","border_width","force_overlay"],ce=["table_id","column","row","text","width","height","text_color","text_halign","text_valign","text_size","bgcolor","tooltip","text_font_family","text_formatting"],lt={box:{name:"box",functions:{new:{canonicalArgs:se,handleFields:{left:"left",top:"top",right:"right",bottom:"bottom",border_color:"border_color",border_width:"border_width",border_style:"border_style",extend:"extend",xloc:"xloc",bgcolor:"bgcolor",text:"text",text_size:"text_size",text_color:"text_color",text_halign:"text_halign",text_valign:"text_valign",text_wrap:"text_wrap",force_overlay:"force_overlay",text_font_family:"text_font_family"},visualEventArgs:se},delete:{canonicalArgs:["id"]},set_left:{canonicalArgs:["id","left"]},set_right:{canonicalArgs:["id","right"]},set_top:{canonicalArgs:["id","top"]},set_bottom:{canonicalArgs:["id","bottom"]},set_extend:{canonicalArgs:["id","extend"]},set_bgcolor:{canonicalArgs:["id","color"]},set_border_color:{canonicalArgs:["id","color"]},set_border_width:{canonicalArgs:["id","width"]},set_text_color:{canonicalArgs:["id","color"]},get_left:{canonicalArgs:["id"]},get_right:{canonicalArgs:["id"]},get_top:{canonicalArgs:["id"]},get_bottom:{canonicalArgs:["id"]}},constants:[]},line:{name:"line",functions:{new:{canonicalArgs:ie,handleFields:{x1:"x1",y1:"y1",x2:"x2",y2:"y2",xloc:"xloc",extend:"extend",color:"color",style:"style",width:"width",force_overlay:"force_overlay"},visualEventArgs:ie},delete:{canonicalArgs:["id"]},set_x2:{canonicalArgs:["id","x2"]},set_xy1:{canonicalArgs:["id","x","y"]},set_xy2:{canonicalArgs:["id","x","y"]},set_color:{canonicalArgs:["id","color"]},get_x2:{canonicalArgs:["id"]},get_y1:{canonicalArgs:["id"]},get_y2:{canonicalArgs:["id"]}},constants:[{name:"style_solid",value:"solid"},{name:"style_dashed",value:"dashed"},{name:"style_dotted",value:"dotted"},{name:"style_arrow_left",value:"arrow_left"},{name:"style_arrow_right",value:"arrow_right"},{name:"style_arrow_both",value:"arrow_both"}]},label:{name:"label",functions:{new:{canonicalArgs:ae,handleFields:{x:"x",y:"y",text:"text",xloc:"xloc",yloc:"yloc",color:"color",style:"style",textcolor:"textcolor",size:"size",textalign:"textalign",tooltip:"tooltip",text_font_family:"text_font_family",force_overlay:"force_overlay",text_formatting:"text_formatting"},visualEventArgs:ae},delete:{canonicalArgs:["id"]},set_text:{canonicalArgs:["id","text"]},get_text:{canonicalArgs:["id"]},set_tooltip:{canonicalArgs:["id","tooltip"]},set_textcolor:{canonicalArgs:["id","color"]},set_style:{canonicalArgs:["id","style"]},set_xy:{canonicalArgs:["id","x","y"]},set_x:{canonicalArgs:["id","x"]},set_y:{canonicalArgs:["id","y"]},get_y:{canonicalArgs:["id"]}},constants:[{name:"style_none",value:"none"},{name:"style_xcross",value:"xcross"},{name:"style_cross",value:"cross"},{name:"style_triangleup",value:"triangleup"},{name:"style_triangledown",value:"triangledown"},{name:"style_flag",value:"flag"},{name:"style_circle",value:"circle"},{name:"style_arrowup",value:"arrowup"},{name:"style_arrowdown",value:"arrowdown"},{name:"style_square",value:"square"},{name:"style_diamond",value:"diamond"},{name:"style_label_up",value:"label_up"},{name:"style_label_down",value:"label_down"},{name:"style_label_left",value:"label_left"},{name:"style_label_right",value:"label_right"},{name:"style_label_lower_left",value:"label_lower_left"},{name:"style_label_lower_right",value:"label_lower_right"},{name:"style_label_upper_left",value:"label_upper_left"},{name:"style_label_upper_right",value:"label_upper_right"},{name:"style_label_center",value:"label_center"}]},linefill:{name:"linefill",functions:{new:{canonicalArgs:oe,handleFields:{line1:"line1",line2:"line2",color:"color"},visualEventArgs:oe},delete:{canonicalArgs:["id"]},set_color:{canonicalArgs:["id","color"]},get_line1:{canonicalArgs:["id"]},get_line2:{canonicalArgs:["id"]}},constants:[]},table:{name:"table",functions:{new:{canonicalArgs:le,handleFields:{position:"position",columns:"columns",rows:"rows",bgcolor:"bgcolor",frame_color:"frame_color",frame_width:"frame_width",border_color:"border_color",border_width:"border_width",force_overlay:"force_overlay"},visualEventArgs:le},cell:{canonicalArgs:ce,visualEventArgs:ce},clear:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]},merge_cells:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]}},constants:[]}};function ct(e){return lt[e]}function ut(e,t){return ct(e)?.functions[t]}var ue=new Map;function dt(){let e=[me,pe,fe,ot,he];for(let t of e)for(let[r,s]of Object.entries(t))ue.has(r)||ue.set(r,s)}dt();var pt={"box.new":{colors:["border_color","bgcolor"],linewidth:"border_width"},"label.new":{colors:["color","textcolor"]},"line.new":{colors:["color"],linewidth:"width"},"linefill.new":{colors:["color"]},"table.cell":{colors:["text_color","bgcolor"]}};function ht(){let e={};for(let[t,r]of Object.entries(pt)){let[s,i]=t.split("."),u=s&&i?ut(s,i)?.visualEventArgs:void 0;if(!u)continue;let d=r.colors.map(x=>u.indexOf(x)).filter(x=>x>=0),g=r.linewidth===void 0?null:u.indexOf(r.linewidth);e[t]={colorIndices:d,linewidthIndex:typeof g=="number"&&g>=0?g:null}}return e}var mt=ht(),Rt=`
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

const __DRAWING_VISUAL_STYLE_SLOTS = ${JSON.stringify(mt)};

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
`;var n=(function(e){return e.IDENTIFIER="IDENTIFIER",e.NUMBER="NUMBER",e.STRING="STRING",e.BOOLEAN="BOOLEAN",e.COLOR="COLOR",e.NA="NA",e.KEYWORD="KEYWORD",e.OPERATOR="OPERATOR",e.LPAREN="LPAREN",e.RPAREN="RPAREN",e.LBRACKET="LBRACKET",e.RBRACKET="RBRACKET",e.LBRACE="LBRACE",e.RBRACE="RBRACE",e.COMMA="COMMA",e.DOT="DOT",e.COLON="COLON",e.NEWLINE="NEWLINE",e.INDENT="INDENT",e.DEDENT="DEDENT",e.EOF="EOF",e})({}),ft=new Set(["if","else","for","while","do","switch","var","varip","const","let","return","break","continue","export","import","type","method","in"]),ge=["==","!=",">=","<=","=>",":=","+=","-=","*=","/=","%=","and","or","not","?",":","+","-","*","/","%",">","<","="],gt=ge.filter(e=>!/[a-z]/.test(e)).sort((e,t)=>t.length-e.length),yt=class{constructor(e){this.pos=0,this.line=1,this.column=1,this.indentStack=[0],this.tokens=[],this.bracketDepth=0,this.code=e.replace(/\r\n/g,`
`)}tokenize(){for(;this.pos<this.code.length;){let e=this.code[this.pos];if(e===`
`){this.handleNewline();continue}if(/\s/.test(e)){this.advance();continue}if(e==="/"){if(this.peek()==="/"&&!this.code.slice(this.pos).startsWith("//version")){this.skipLineComment();continue}if(this.peek()==="*"){this.skipBlockComment();continue}}if(/\d/.test(e)||e==="."&&/\d/.test(this.peek())){this.readNumber();continue}if(e==='"'||e==="'"){this.readString(e);continue}if(/[a-zA-Z_]/.test(e)){this.readIdentifier();continue}if(e==="#"&&/[0-9A-Fa-f]/.test(this.peek())){this.readColor();continue}if(!this.handlePunctuation(e)&&!this.handleOperator())throw new Error(`Unexpected character: '${e}' at ${this.line}:${this.column}`)}for(;this.indentStack.length>1;)this.indentStack.pop(),this.addToken(n.DEDENT,"",0);return this.addToken(n.EOF,"",0),this.tokens}advance(e=1){for(let t=0;t<e;t++)this.code[this.pos]===`
`?(this.line++,this.column=1):this.column++,this.pos++}peek(e=1){return this.code[this.pos+e]||""}addToken(e,t,r){this.tokens.push({type:e,value:t,line:this.line,column:this.column,start:this.pos,end:this.pos+r})}lastTokenIsContinuationCue(){if(this.tokens.length===0)return!1;let e=this.tokens[this.tokens.length-1];return e.type===n.COMMA||e.type===n.COLON?!0:!(e.type!==n.OPERATOR||e.value==="=>")}nextLineStartsWithContinuationCue(){let e=this.pos+1;for(;e<this.code.length&&(this.code[e]===" "||this.code[e]==="	");)e++;if(e>=this.code.length||this.code[e]===`
`||this.code[e]==="/"&&this.code[e+1]==="/")return!1;let t=this.code[e];if(t==="+"||t==="*"||t==="/"||t==="%")return!0;if(this.code.startsWith("and",e)){let r=this.code[e+3]||"";return!/[a-zA-Z0-9_]/.test(r)}if(this.code.startsWith("or",e)){let r=this.code[e+2]||"";return!/[a-zA-Z0-9_]/.test(r)}return!1}handleNewline(){if(this.bracketDepth>0||this.lastTokenIsContinuationCue()||this.nextLineStartsWithContinuationCue()){for(this.advance();this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)this.advance();return}this.addToken(n.NEWLINE,`
`,1),this.advance();let e=0;for(;this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)e+=this.code[this.pos]==="	"?4:1,this.advance();if(this.pos>=this.code.length||this.code[this.pos]===`
`||this.code[this.pos]==="/"&&this.peek()==="/")return;let t=this.indentStack[this.indentStack.length-1];if(e>t)this.indentStack.push(e),this.addToken(n.INDENT,"",0);else if(e<t){for(;this.indentStack.length>1&&e<this.indentStack[this.indentStack.length-1];)this.indentStack.pop(),this.addToken(n.DEDENT,"",0);if(e!==this.indentStack[this.indentStack.length-1])throw new Error(`Indentation error at ${this.line}:${this.column}. Expected ${this.indentStack[this.indentStack.length-1]}, got ${e}`)}}skipLineComment(){for(;this.pos<this.code.length&&this.code[this.pos]!==`
`;)this.pos++}skipBlockComment(){this.advance(),this.advance();let e=1;for(;this.pos<this.code.length&&e>0;)this.code[this.pos]==="/"&&this.peek()==="*"?(e++,this.advance(),this.advance()):this.code[this.pos]==="*"&&this.peek()==="/"?(e--,this.advance(),this.advance()):this.code[this.pos]===`
`?(this.line++,this.column=1,this.pos++):this.advance();if(e>0)throw new Error(`Unterminated block comment at ${this.line}:${this.column}`)}readNumber(){let e="",t=!1,r=this.pos;for(;this.pos<this.code.length&&(/\d/.test(this.code[this.pos])||this.code[this.pos]===".");){if(this.code[this.pos]==="."){if(t)break;t=!0}e+=this.code[this.pos],this.advance()}if(this.code[this.pos]==="e"||this.code[this.pos]==="E")for(e+=this.code[this.pos],this.advance(),(this.code[this.pos]==="+"||this.code[this.pos]==="-")&&(e+=this.code[this.pos],this.advance());this.pos<this.code.length&&/\d/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:n.NUMBER,value:e,line:this.line,column:this.column-e.length,start:r,end:this.pos})}readString(e){let t="",r=this.pos,s=this.line,i=this.column;for(this.advance();this.pos<this.code.length&&this.code[this.pos]!==e;){if(this.code[this.pos]===`
`)throw new Error(`Unterminated string literal at ${s}:${i}. String contains unescaped newline.`);if(this.code[this.pos]==="\\"){if(this.advance(),this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${s}:${i}. Unexpected end of input after escape character.`);let u=this.code[this.pos];switch(u){case"n":t+=`
`;break;case"t":t+="	";break;case"r":t+="\r";break;case"\\":t+="\\";break;case'"':t+='"';break;case"'":t+="'";break;case"0":t+="\0";break;case"b":t+="\b";break;case"f":t+="\f";break;case"v":t+="\v";break;case"u":if(this.pos+4<this.code.length){let d=this.code.slice(this.pos+1,this.pos+5);/^[0-9A-Fa-f]{4}$/.test(d)?(t+=String.fromCharCode(Number.parseInt(d,16)),this.advance(),this.advance(),this.advance(),this.advance()):t+="\\u"}else t+="\\u";break;case"x":if(this.pos+2<this.code.length){let d=this.code.slice(this.pos+1,this.pos+3);/^[0-9A-Fa-f]{2}$/.test(d)?(t+=String.fromCharCode(Number.parseInt(d,16)),this.advance(),this.advance()):t+="\\x"}else t+="\\x";break;default:t+=u}}else t+=this.code[this.pos];this.advance()}if(this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${s}:${i}. Missing closing quote.`);this.advance(),this.tokens.push({type:n.STRING,value:t,line:this.line,column:this.column-t.length-2,start:r,end:this.pos})}readIdentifier(){let e="",t=this.pos;for(;this.pos<this.code.length&&/[a-zA-Z0-9_]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();if(e==="true"||e==="false")this.tokens.push({type:n.BOOLEAN,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos});else if(e==="na"){let r=this.pos;for(;r<this.code.length&&(this.code[r]===" "||this.code[r]==="	");)r++;let s=this.code[r]==="(";this.tokens.push({type:s?n.IDENTIFIER:n.NA,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}else ft.has(e)||ge.includes(e)?["and","or","not"].includes(e)?this.tokens.push({type:n.OPERATOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:n.KEYWORD,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:n.IDENTIFIER,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}readColor(){let e="#",t=this.pos;for(this.advance();this.pos<this.code.length&&/[0-9A-Fa-f]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:n.COLOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}handlePunctuation(e){if(e===":"&&this.peek()==="=")return!1;let t={"(":n.LPAREN,")":n.RPAREN,"[":n.LBRACKET,"]":n.RBRACKET,"{":n.LBRACE,"}":n.RBRACE,",":n.COMMA,":":n.COLON,".":n.DOT};return t[e]?(e==="("||e==="["||e==="{"?this.bracketDepth++:(e===")"||e==="]"||e==="}")&&this.bracketDepth>0&&this.bracketDepth--,this.addToken(t[e],e,1),this.advance(),!0):!1}handleOperator(){for(let e of gt)if(this.code.slice(this.pos,this.pos+e.length)===e)return this.addToken(n.OPERATOR,e,e.length),this.advance(e.length),!0;return!1}},Y=class extends Error{constructor(e,t,r,s){super(`[line ${t}:${r}] Error at '${s}': ${e}`),this.name="ParseError",this.line=t,this.column=r,this.tokenValue=s}},_t=1e5,de=["int","float","bool","string","color","line","label","box","table","array","map","matrix"],bt=class{constructor(e){if(this.current=0,this.errors=[],this.recursionDepth=0,e.length>1e5)throw new Error(`Input too large: ${e.length} tokens exceeds maximum of ${_t}`);this.tokens=e}match(...e){for(let t of e)if(this.check(t))return this.advance(),!0;return!1}matchOperator(...e){return(this.check(n.OPERATOR)||this.check(n.KEYWORD))&&e.includes(this.peek().value)?(this.advance(),!0):!1}check(e){return this.isAtEnd()?!1:this.peek().type===e}advance(){return this.isAtEnd()||this.current++,this.previous()}isAtEnd(){return this.peek().type===n.EOF}peek(){return this.tokens[this.current]}peekNext(){return this.tokens[this.current+1]}previous(){return this.tokens[this.current-1]}consume(e,t){if(this.check(e))return this.advance();throw this.error(this.peek(),t)}error(e,t){return new Y(t,e.line,e.column,e.value)}synchronize(){for(this.advance();!this.isAtEnd();){if(this.previous().type===n.NEWLINE)return;switch(this.peek().type){case n.KEYWORD:case n.RBRACE:case n.RPAREN:case n.RBRACKET:return}this.advance()}}checkTypeAnnotation(){if(!this.check(n.IDENTIFIER))return!1;let e=this.peek().value;return de.includes(e)}checkTypeAnnotationWithToken(e){return de.includes(e.value)}withLocation(e,t,r){let s=r||this.previous();return{...e,start:t.start,end:s.end,loc:{start:{line:t.line,column:t.column},end:{line:s.line,column:s.column}}}}},Nt=class extends bt{parseExpression(){if(this.recursionDepth++,this.recursionDepth>500)throw this.error(this.peek(),"Maximum recursion depth (500) exceeded. Expression is too deeply nested.");try{return this.parseTernary()}finally{this.recursionDepth--}}parseTernary(){let e=this.parseLogicalOr();if(this.check(n.OPERATOR)&&this.peek().value==="?"){this.advance();let t=this.parseExpression();if(!this.match(n.COLON))throw this.error(this.peek(),"Expected : in ternary.");return{type:"ConditionalExpression",test:e,consequent:t,alternate:this.parseExpression()}}return e}parseLogicalOr(){let e=this.parseLogicalAnd();for(;this.matchOperator("or");){let r=this.parseLogicalAnd();e={type:"BinaryExpression",operator:"or",left:e,right:r}}return e}parseLogicalAnd(){let e=this.parseEquality();for(;this.matchOperator("and");){let r=this.parseEquality();e={type:"BinaryExpression",operator:"and",left:e,right:r}}return e}parseEquality(){let e=this.parseComparison();for(;this.matchOperator("==","!=");){let t=this.previous().value,r=this.parseComparison();e={type:"BinaryExpression",operator:t,left:e,right:r}}return e}parseComparison(){let e=this.parseTerm();for(;this.matchOperator(">","<",">=","<=");){let t=this.previous().value,r=this.parseTerm();e={type:"BinaryExpression",operator:t,left:e,right:r}}return e}parseTerm(){let e=this.parseFactor();for(;this.matchOperator("+","-");){let t=this.previous().value,r=this.parseFactor();e={type:"BinaryExpression",operator:t,left:e,right:r}}return e}parseFactor(){let e=this.parseUnary();for(;this.matchOperator("*","/","%");){let t=this.previous().value,r=this.parseUnary();e={type:"BinaryExpression",operator:t,left:e,right:r}}return e}parseUnary(){return this.matchOperator("not","-","+")?{type:"UnaryExpression",operator:this.previous().value,argument:this.parseUnary(),prefix:!0}:this.parseCallOrMember()}parseCallOrMember(){let e=this.parsePrimary();for(;;)if(this.match(n.LPAREN))e=this.finishCall(e);else if(this.match(n.DOT)){let t=this.consumeIdentifierLike("Expected property name after .");e={type:"MemberExpression",object:e,property:{type:"Identifier",name:t.value},computed:!1}}else if(this.match(n.LBRACKET)){let t=this.parseExpression();this.consume(n.RBRACKET,"Expected ]"),e={type:"MemberExpression",object:e,property:t,computed:!0}}else if(this.isGenericCallStart()){this.advance();let t=[];do t.push(this.parseTypeAnnotation());while(this.match(n.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.");if(this.check(n.LPAREN))this.advance(),e=this.finishCall(e,t);else throw this.error(this.peek(),"Expected ( after generic arguments.")}else break;return e}finishCall(e,t){let r=[];if(!this.check(n.RPAREN))do if((this.check(n.IDENTIFIER)||this.check(n.KEYWORD))&&this.peekNext()?.value==="="){let s=this.consumeIdentifierLike("Expected argument name.").value;this.advance();let i=this.parseExpression();r.push({type:"AssignmentExpression",operator:"=",left:{type:"Identifier",name:s},right:i})}else r.push(this.parseExpression());while(this.match(n.COMMA));return this.consume(n.RPAREN,"Expected ) after arguments."),{type:"CallExpression",callee:e,arguments:r,typeArguments:t}}consumeIdentifierLike(e){if(this.check(n.IDENTIFIER)||this.check(n.KEYWORD))return this.advance();throw this.error(this.peek(),e)}isGenericCallStart(){if(!(this.check(n.OPERATOR)&&this.peek().value==="<"))return!1;let e=this.current,t=0;for(;e<this.tokens.length;){let r=this.tokens[e];if(r.type===n.OPERATOR&&r.value==="<"){t++,e++;continue}if(r.type===n.OPERATOR&&r.value===">"){if(t--,t===0)return this.tokens[e+1]?.type===n.LPAREN;if(t<0)return!1;e++;continue}if(t>0&&!(r.type===n.IDENTIFIER||r.type===n.KEYWORD||r.type===n.COMMA||r.type===n.LBRACKET||r.type===n.RBRACKET))return!1;e++}return!1}},vt=class extends Nt{parse(){return this.parseWithErrors().program}parseWithErrors(){this.errors=[];let e=[],t=5;for(;!this.isAtEnd();)if(!this.match(n.NEWLINE))try{let r=this.parseStatement();r&&e.push(r)}catch(r){if(r instanceof Y)this.errors.push(r);else if(r instanceof Error){let s=this.peek();this.errors.push(new Y(r.message,s.line,s.column,s.value))}this.synchronize()}return{program:{type:"Program",body:e,version:t},errors:this.errors,hasErrors:this.errors.length>0}}getErrors(){return[...this.errors]}parseStatement(){if(this.match(n.KEYWORD)){let t=this.previous().value;switch(t){case"if":return this.parseIfStatement();case"for":return this.parseForStatement();case"while":return this.parseWhileStatement();case"return":return this.parseReturnStatement();case"break":return{type:"BreakStatement"};case"continue":return{type:"ContinueStatement"};case"var":case"varip":case"const":case"let":return this.parseQualifiedDeclarationList(t);case"switch":return this.parseSwitchStatement();case"type":return this.parseTypeDefinition();case"import":return this.parseImportStatement();case"export":return this.parseExportDeclaration();case"method":return this.parseMethodDeclaration()}this.current--}if(this.check(n.IDENTIFIER)&&this.peekNext()?.type===n.LPAREN&&this.isFunctionDeclaration())return this.parseFunctionDeclaration();if(this.check(n.IDENTIFIER)||this.check(n.LBRACKET)||this.checkTypeAnnotation()){let t=this.current;try{let r=this.parseVariableOrAssignment();if(!this.check(n.COMMA))return r;let s=[r];for(;this.match(n.COMMA);)s.push(this.parseVariableOrAssignment());return{type:"BlockStatement",body:s}}catch(r){if(!(r instanceof Y))throw r;this.current=t}}let e=this.parseExpression();if(this.check(n.COMMA)){let t=[{type:"ExpressionStatement",expression:e}];for(;this.match(n.COMMA);)t.push({type:"ExpressionStatement",expression:this.parseExpression()});if(this.match(n.NEWLINE)||this.check(n.DEDENT)||this.isAtEnd())return{type:"BlockStatement",body:t};throw this.error(this.peek(),"Expected newline after statement.")}if(this.match(n.NEWLINE)||this.check(n.DEDENT)||this.isAtEnd())return{type:"ExpressionStatement",expression:e};throw this.error(this.peek(),"Expected newline after statement.")}parseBlock(){for(;this.match(n.NEWLINE););this.consume(n.INDENT,"Expected indentation for block.");let e=[];for(;!this.check(n.DEDENT)&&!this.isAtEnd();){if(this.match(n.NEWLINE))continue;let t=this.parseStatement();t&&e.push(t)}return this.consume(n.DEDENT,"Expected end of block (dedent)."),{type:"BlockStatement",body:e}}parseIfStatement(){let e=this.parseExpression(),t;this.check(n.NEWLINE)?(this.advance(),t=this.parseBlock()):t=this.parseBlock();let r;return this.check(n.KEYWORD)&&this.peek().value==="else"&&(this.advance(),this.check(n.NEWLINE)?(this.advance(),r=this.parseBlock()):this.check(n.KEYWORD)&&this.peek().value==="if"?(this.advance(),r=this.parseIfStatement()):r=this.parseBlock()),{type:"IfStatement",test:e,consequent:t,alternate:r}}parseWhileStatement(){let e=this.parseExpression();return this.match(n.NEWLINE)?{type:"WhileStatement",test:e,body:this.parseBlock()}:{type:"WhileStatement",test:e,body:this.parseBlock()}}parseForStatement(){let e;if(this.match(n.LBRACKET)){let r=[];do{let u=this.consume(n.IDENTIFIER,"Expected identifier in tuple.").value;r.push({type:"Identifier",name:u})}while(this.match(n.COMMA));if(this.consume(n.RBRACKET,"Expected ]"),e=r,this.check(n.KEYWORD)&&this.peek().value==="in")this.advance();else throw this.error(this.peek(),'Expected "in" after tuple in for loop.');let s=this.parseExpression(),i;if(this.match(n.NEWLINE))i=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:e,right:s,body:i}}let t={type:"Identifier",name:this.consume(n.IDENTIFIER,"Expected variable name after for.").value};if(this.check(n.KEYWORD)&&this.peek().value==="in"){this.advance();let r=this.parseExpression(),s;if(this.match(n.NEWLINE))s=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:t,right:r,body:s}}if(this.check(n.OPERATOR)&&this.peek().value==="="){this.advance();let r=this.parseExpression(),s=this.consume(n.IDENTIFIER,'Expected "to" in for loop.');if(s.value!=="to")throw this.error(s,'Expected "to".');let i=this.parseExpression(),u;if(this.check(n.IDENTIFIER)&&this.peek().value==="by"&&(this.advance(),u=this.parseExpression()),this.match(n.NEWLINE)){let d=this.parseBlock();return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:t,right:r},test:{type:"BinaryExpression",operator:"<=",left:t,right:i},update:u,body:d}}throw this.error(this.peek(),"Expected newline before loop body.")}throw this.error(this.peek(),'Expected "=" or "in" in for loop.')}parseReturnStatement(){return this.check(n.NEWLINE)?{type:"ReturnStatement"}:{type:"ReturnStatement",argument:this.parseExpression()}}parseSwitchStatement(){let e;this.match(n.NEWLINE)||(e=this.parseExpression(),this.consume(n.NEWLINE,"Expected newline after switch discriminant.")),this.consume(n.INDENT,"Expected indentation for switch body.");let t=[];for(;!this.check(n.DEDENT)&&!this.isAtEnd();){if(this.match(n.NEWLINE))continue;let r=null;if(this.check(n.OPERATOR)&&this.peek().value==="=>")this.advance(),r=null;else{r=this.parseExpression();let i=this.consume(n.OPERATOR,"Expected => in switch case.");if(i.value!=="=>")throw this.error(i,"Expected =>")}let s;this.match(n.NEWLINE)?s=this.parseBlock():s=this.parseExpression(),t.push({type:"SwitchCase",test:r,consequent:s}),this.match(n.NEWLINE)}return this.consume(n.DEDENT,"Expected dedent after switch."),{type:"SwitchStatement",discriminant:e,cases:t}}parseTypeDefinition(){let e=this.consume(n.IDENTIFIER,"Expected type name.").value;this.consume(n.NEWLINE,"Expected newline after type name."),this.consume(n.INDENT,"Expected indentation for type fields.");let t=[];for(;!this.check(n.DEDENT)&&!this.isAtEnd();){if(this.match(n.NEWLINE))continue;let r;if(this.checkTypeAnnotation())r=this.parseTypeAnnotation();else if(this.isUserTypeFieldPrefix())for(this.advance();this.check(n.LBRACKET)&&this.peekNext()?.type===n.RBRACKET;)this.advance(),this.advance();let s=this.consume(n.IDENTIFIER,"Expected field name.").value,i=null;this.check(n.OPERATOR)&&this.peek().value==="="&&(this.advance(),i=this.parseExpression()),t.push({type:"VariableDeclaration",id:{type:"Identifier",name:s},init:i,kind:"let",typeAnnotation:r}),this.match(n.NEWLINE)}return this.consume(n.DEDENT,"Expected dedent after type definition."),{type:"TypeDefinition",name:e,fields:t}}parseFunctionDeclaration(){let e=this.consume(n.IDENTIFIER,"Expected function name.").value;this.consume(n.LPAREN,"Expected ( after function name.");let t=[];if(!this.check(n.RPAREN))do{let i;if(this.check(n.IDENTIFIER)){let d=this.peekNext();if((d?.type===n.IDENTIFIER||d?.value==="<"||this.checkTypeAnnotation())&&(this.checkTypeAnnotation()||d?.type===n.IDENTIFIER&&!["=",",",")"].includes(d.value)))try{let g=this.current;i=this.parseTypeAnnotation(),this.check(n.IDENTIFIER)||(this.current=g,i=void 0)}catch{i=void 0}}let u=this.consume(n.IDENTIFIER,"Expected parameter name.").value;t.push({type:"Identifier",name:u,typeAnnotation:i}),this.check(n.OPERATOR)&&this.peek().value==="="&&(this.advance(),this.parseExpression())}while(this.match(n.COMMA));this.consume(n.RPAREN,"Expected ) after parameters.");let r=this.consume(n.OPERATOR,"Expected =>");if(r.value!=="=>")throw this.error(r,"Expected => in function declaration.");let s;return this.match(n.NEWLINE)?s=this.parseBlock():s=this.parseExpression(),{type:"FunctionDeclaration",id:{type:"Identifier",name:e},params:t,body:s}}isUserTypeFieldPrefix(){if(!this.check(n.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===n.LBRACKET&&this.tokens[e+1]?.type===n.RBRACKET;)e+=2;return this.tokens[e]?.type===n.IDENTIFIER}isUserTypePrefix(){if(!this.check(n.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===n.LBRACKET&&this.tokens[e+1]?.type===n.RBRACKET;)e+=2;if(this.tokens[e]?.type!==n.IDENTIFIER)return!1;let t=this.tokens[e+1];return!t||t.type!==n.OPERATOR?!1:["=",":=","+=","-=","*=","/=","%="].includes(t.value)}parseVariableOrAssignment(){let e=this.tryParseLeadingTypeAnnotation(),t;if(this.match(n.LBRACKET)){let d=[];do{let g=this.consume(n.IDENTIFIER,"Expected identifier in tuple.").value;d.push({type:"Identifier",name:g})}while(this.match(n.COMMA));this.consume(n.RBRACKET,"Expected ]"),t=d}else{let d={type:"Identifier",name:this.consume(n.IDENTIFIER,"Expected identifier.").value};for(;this.match(n.DOT);){let g=this.consumeIdentifierLike("Expected property name after .").value;d={type:"MemberExpression",object:d,property:{type:"Identifier",name:g},computed:!1}}t=d}let r=this.consume(n.OPERATOR,"Expected = or :="),s=r.value,i=new Set(["+=","-=","*=","/=","%="]);if(s!=="="&&s!==":="&&!i.has(s))throw this.error(r,"Expected = or := in assignment.");let u=this.parseExpression();if(s===":="||i.has(s)||s==="="&&!Array.isArray(t)&&t.type==="MemberExpression")return{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:s===":="?":=":s==="="?"=":s,left:t,right:u}};if(!Array.isArray(t)&&t.type==="MemberExpression")throw this.error(this.peek(),"Invalid variable declaration with member expression.");return{type:"VariableDeclaration",id:t,init:u,kind:"let",typeAnnotation:e}}parseVariableDeclaration(e){let t=this.tryParseLeadingTypeAnnotation(),r=this.consume(n.IDENTIFIER,"Expected variable name.").value;this.consume(n.OPERATOR,"Expected =");let s=this.parseExpression();return{type:"VariableDeclaration",id:{type:"Identifier",name:r},init:s,kind:e,typeAnnotation:t}}parseQualifiedDeclarationList(e){let t=this.parseVariableDeclaration(e);if(!this.check(n.COMMA))return t;let r=[t];for(;this.match(n.COMMA);){let s=e;this.check(n.KEYWORD)&&["var","varip","const","let"].includes(this.peek().value)&&(s=this.advance().value),r.push(this.parseQualifiedListItem(s))}return{type:"BlockStatement",body:r}}parseQualifiedListItem(e){let t=this.tryParseLeadingTypeAnnotation(),r=this.consume(n.IDENTIFIER,"Expected variable name.").value,s=this.consume(n.OPERATOR,"Expected = or :="),i=s.value,u=new Set(["+=","-=","*=","/=","%="]);if(i!=="="&&i!==":="&&!u.has(i))throw this.error(s,"Expected = or := in assignment.");let d=this.parseExpression();return i===":="||u.has(i)?{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:i===":="?":=":i,left:{type:"Identifier",name:r},right:d}}:{type:"VariableDeclaration",id:{type:"Identifier",name:r},init:d,kind:e,typeAnnotation:t}}parseImportStatement(){let e=this.consume(n.STRING,"Expected library path string.").value,t;return(this.check(n.KEYWORD)||this.check(n.IDENTIFIER))&&this.peek().value==="as"&&(this.advance(),t=this.consume(n.IDENTIFIER,"Expected alias name.").value),{type:"ImportStatement",source:e,as:t}}parseExportDeclaration(){if(this.check(n.KEYWORD)){let e=this.peek().value;if(e==="type"){this.advance();let t=this.parseTypeDefinition();return t.export=!0,t}if(["var","varip","const","let"].includes(e)){this.advance();let t=this.parseVariableDeclaration(e);return t.export=!0,t}if(e==="method"){this.advance();let t=this.parseMethodDeclaration();return t.export=!0,t}}if(this.check(n.IDENTIFIER)&&this.peekNext()?.type===n.LPAREN&&this.isFunctionDeclaration()){let e=this.parseFunctionDeclaration();return e.export=!0,e}throw this.error(this.peek(),"Unexpected export target.")}parseMethodDeclaration(){let e=this.parseFunctionDeclaration();return e.isMethod=!0,e}parseTypeAnnotation(){let e=this.consume(n.IDENTIFIER,"Expected type name.").value,t;if(this.matchOperator("<")){t=[];do t.push(this.parseTypeAnnotation());while(this.match(n.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.")}for(;this.check(n.LBRACKET)&&this.peekNext()?.type===n.RBRACKET;)this.advance(),this.advance();return{type:"TypeAnnotation",name:e,arguments:t}}tryParseLeadingTypeAnnotation(){if(!this.checkTypeAnnotation()&&!this.isUserTypePrefix())return;let e=this.current;try{let t=this.parseTypeAnnotation();if(!this.check(n.IDENTIFIER)){this.current=e;return}return t}catch{this.current=e;return}}parsePrimary(){if(this.check(n.KEYWORD)&&this.peek().value==="if")return this.advance(),this.parseIfExpression();if(this.check(n.KEYWORD)&&this.peek().value==="switch"){this.advance();let e=this.parseSwitchStatement();return{type:"SwitchExpression",discriminant:e.discriminant,cases:e.cases}}if(this.match(n.NUMBER)){let e=this.previous();return this.withLocation({type:"Literal",value:Number(e.value),raw:e.value,kind:"number"},e)}if(this.match(n.STRING)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"string"},e)}if(this.match(n.BOOLEAN)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value==="true",raw:e.value,kind:"boolean"},e)}if(this.match(n.NA)){let e=this.previous();return this.withLocation({type:"Literal",value:null,raw:"na",kind:"na"},e)}if(this.match(n.COLOR)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"color"},e)}if(this.match(n.IDENTIFIER)){let e=this.previous();return this.withLocation({type:"Identifier",name:e.value},e)}if(this.match(n.LPAREN)){let e=this.parseExpression();return this.consume(n.RPAREN,"Expected ) after expression."),e}if(this.match(n.LBRACKET)){let e=this.previous(),t=[];if(!this.check(n.RBRACKET))do t.push(this.parseExpression());while(this.match(n.COMMA));return this.consume(n.RBRACKET,"Expected ] after array elements."),this.withLocation({type:"ArrayExpression",elements:t},e)}throw this.error(this.peek(),"Expect expression.")}parseIfExpression(){let e=[],t=this.parseExpression(),r=this.parseIfExpressionConsequent();for(e.push({type:"SwitchCase",test:t,consequent:r});this.check(n.KEYWORD)&&this.peek().value==="else";){if(this.advance(),this.check(n.KEYWORD)&&this.peek().value==="if"){this.advance();let i=this.parseExpression(),u=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:i,consequent:u});continue}let s=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:null,consequent:s});break}return{type:"SwitchExpression",discriminant:void 0,cases:e}}parseIfExpressionConsequent(){return this.match(n.NEWLINE)?this.parseBlock():this.parseExpression()}isFunctionDeclaration(){let e=this.current+1;if(this.tokens[e].type!==n.LPAREN)return!1;for(;e<this.tokens.length&&this.tokens[e].type!==n.RPAREN;)e++;return e>=this.tokens.length?!1:(e++,this.tokens[e]?.value==="=>")}};var ye=1e6;function _e(e){if(e.length>1e6)throw new Error(`Input too large: ${e.length} characters exceeds maximum of ${ye}`)}function q(e){return _e(e),new vt(new yt(e).tokenize()).parse()}var z=()=>{throw Error("Unsupported or invalid Pine subset syntax")},xt=new Map([["or",1],["and",2],["==",3],["!=",3],[">",4],["<",4],[">=",4],["<=",4],["+",5],["-",5],["*",6],["/",6],["%",6]]),j=e=>({type:"Identifier",name:e}),J=(e,t)=>({type:"Literal",value:e,kind:t}),ee=/[ \t]+|\/\/[^\n]*|\n|[A-Za-z_][A-Za-z0-9_]*|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|"(?:[^"\\\n]|\\["\\])*"|'(?:[^'\\\n]|\\['\\])*'|:=|==|!=|>=|<=|[()+*/%.,?=:<>\[\]-]/gy;function St(e){let t=0,r=[];for(;t<e.length;){ee.lastIndex=t;let s=ee.exec(e);s||z();let i=s[0];t=ee.lastIndex,!(/^[ \t]/.test(i)||i.startsWith("//"))&&(r.push(i),r.length>4096&&z())}return r}function wt(e){let t=St(e),r=[],s=0,i=0,u=()=>t[s],d=()=>t[s++],g=m=>u()===m&&(++s,!0),x=m=>{g(m)||z()},T=m=>typeof m=="string"&&/^[A-Za-z_][A-Za-z0-9_]*$/.test(m)&&!["if","for","while","switch","var","varip","let","const","import","export","type","method","return","and","or","not","true","false","na"].includes(m);function C(){let m=d();if(m==="("){let b=_();return x(")"),b}if(["not","+","-"].includes(m))return{type:"UnaryExpression",operator:m,argument:_(7),prefix:!0};if(m==="true"||m==="false")return J(m==="true","boolean");if(m==="na"&&u()!=="(")return J(null,"na");if(m==="na"&&u()==="(")return j(m);if(typeof m=="string"&&/^(?:\d|\.\d)/.test(m)){let b=Number(m);return Number.isFinite(b)||z(),J(b,"number")}if(typeof m=="string"&&/^["']/.test(m))return J(m.slice(1,-1).replace(/\\(["'\\])/g,"$1"),"string");if(T(m))return j(m);z()}function _(m=0){++i>40&&z();let b=C();for(;;){if(g(".")){let $=d();T($)||z(),b={type:"MemberExpression",object:b,property:j($),computed:!1};continue}if(g("[")){let $=_();x("]"),b={type:"MemberExpression",object:b,property:$,computed:!0};continue}if(g("(")){let $=[];if(!g(")"))for(;;){if(T(u())&&t[s+1]==="="){let V=j(d());x("="),$.push({type:"AssignmentExpression",operator:"=",left:V,right:_()})}else $.push(_());if(g(")"))break;x(",")}b={type:"CallExpression",callee:b,arguments:$};continue}let D=u(),M=xt.get(D);if(M===void 0||M<m)break;d(),b={type:"BinaryExpression",operator:D,left:b,right:_(M+1)}}if(m===0&&g("?")){let D=_();x(":"),b={type:"ConditionalExpression",test:b,consequent:D,alternate:_()}}return i--,b}for(;s<t.length;)if(!g(`
`)){if(g("var")){let m=["float","int"].includes(u())?d():null,b=d();T(b)||z(),x("="),r.push({type:"VariableDeclaration",id:j(b),init:_(),kind:"var",...m?{typeAnnotation:{type:"TypeAnnotation",name:m}}:{}})}else if(T(u())&&t[s+1]===":="){let m=d();x(":="),r.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:":=",left:j(m),right:_()}})}else if(T(u())&&t[s+1]==="="){let m=d();x("="),r.push({type:"VariableDeclaration",id:j(m),init:_(),kind:"let"})}else r.push({type:"ExpressionStatement",expression:_()});s<t.length&&x(`
`),r.length>128&&z()}return r}function Z(e,t){let r=i=>JSON.stringify(i,(u,d)=>["loc","start","end","raw"].includes(u)?void 0:d),s=i=>Array.isArray(i)?i.map(s):i&&typeof i=="object"?Object.fromEntries(Object.keys(i).filter(u=>!["loc","start","end","raw"].includes(u)).sort().map(u=>[u,s(i[u])])):i;r(s(wt(e)))!==r(s(t.body))&&z()}var F=Number.isFinite,be=["open","high","low","close","volume"],y=e=>{throw Error(e)},B=e=>e?.type==="Identifier"?e.name:null,Ne=e=>e?.type==="MemberExpression"&&!e.computed?B(e.object)+"."+B(e.property):null,At=e=>B(e)||Ne(e),U=e=>e?.type==="Literal"?e.value:y("Literal argument required"),H=e=>F(e)?e:NaN,O=(e,t)=>F(e)&&F(t),X={"+":(e,t)=>O(e,t)?e+t:NaN,"-":(e,t)=>O(e,t)?e-t:NaN,"*":(e,t)=>O(e,t)?e*t:NaN,"/":(e,t)=>O(e,t)&&t!==0?e/t:NaN,"%":(e,t)=>O(e,t)&&t!==0?e%t:NaN,">":(e,t)=>O(e,t)&&e>t,"<":(e,t)=>O(e,t)&&e<t,">=":(e,t)=>O(e,t)&&e>=t,"<=":(e,t)=>O(e,t)&&e<=t,"==":(e,t)=>(O(e,t)||typeof e=="boolean"&&typeof t=="boolean")&&e===t,"!=":(e,t)=>(O(e,t)||typeof e=="boolean"&&typeof t=="boolean")&&e!==t,and:(e,t)=>W(e)&&W(t),or:(e,t)=>W(e)||W(t)};function W(e){return typeof e!="boolean"&&y("Boolean condition required"),e}function Et(e){return(!Number.isInteger(e)||e<1||e>500)&&y("Length must be an integer between 1 and 500"),e}function te(e,t,r){let s=[],i=[],u=NaN;for(let d of e){if(F(d)){if(i.push(d),i.length>t&&i.shift(),r==="ema"&&F(u))u+=2/(t+1)*(d-u);else if(r==="rma"&&F(u))u+=(d-u)/t;else if(i.length===t){let g=i.reduce((x,T)=>x+T,0)/t;["sma","rma","ema"].includes(r)&&(u=g),r==="wma"&&(u=i.reduce((x,T,C)=>x+T*(C+1),0)/(t*(t+1)/2)),r==="stdev"&&(u=Math.sqrt(i.reduce((x,T)=>x+(T-g)**2,0)/t))}}s.push(u)}return s}var kt=/^\/\/@version=(5|6)[ \t]*\n/;function Q(e,t,{interval:r,now:s=Date.now(),alertReplay:i=!1}={}){(typeof e!="string"||e.length>16384||!Array.isArray(t)||t.length<1||t.length>2e3)&&y("Invalid input size");let u=e.replace(/\r\n?/g,`
`).trimStart(),d=kt.exec(u);(!d||/^\s*\/\/\s*@version\b/m.test(u.slice(d[0].length)))&&y("Pine v5 or v6 required");let g=q(u);Z(u,g),(g?.type!=="Program"||!g.body?.length||g.body.length>128)&&y("Invalid program");let x=g.body[0]?.expression;(x?.type!=="CallExpression"||B(x.callee)!=="indicator"||typeof U(x.arguments[0])!="string")&&y("Only indicator declarations are supported");for(let l of x.arguments.slice(1))(l.type!=="AssignmentExpression"||l.operator!=="="||B(l.left)!=="overlay"||typeof U(l.right)!="boolean")&&y("Unsupported indicator option");let T=t.length,C=l=>Array(T).fill(l),_=new Map;for(let l of be)_.set(l,t.map(S=>H(S[l])));_.set("hl2",t.map(l=>(l.high+l.low)/2)),_.set("hlc3",t.map(l=>(l.high+l.low+l.close)/3)),_.set("ohlc4",t.map(l=>(l.open+l.high+l.low+l.close)/4)),_.set("bar_index",t.map((l,S)=>S));let m=new Map,b=[];function D(l,S){(!Number.isSafeInteger(r)||r<=0||l<=r||l%r||t.some((v,I)=>v.openTime%r||I&&v.openTime!==t[I-1].openTime+r))&&y("Higher timeframe requires aligned continuous base bars and a larger divisible interval");let w=l+":"+S;if(m.has(w))return m.get(w);let N=null,E=NaN,h=t.map(v=>{let I=v.openTime,L=Math.floor(I/l)*l;return!N||N.bucket!==L?N={bucket:L,first:I,open:v.open,high:v.high,low:v.low,close:v.close,volume:v.volume}:(N.high=Math.max(N.high,v.high),N.low=Math.min(N.low,v.low),N.close=v.close,N.volume+=v.volume),N.first===L&&I+r===L+l&&I+r<=s&&(E=N[S]),E});return m.set(w,h),h}let M=0;function $(l,{stateful:S=!0,depth:w=0}={}){(!l||++M>512||w>32)&&y("Unsupported expression complexity");let N=(a,p=S)=>$(a,{stateful:p,depth:w+1});if(l.type==="Literal"){if(l.kind==="na")return C(NaN);if(typeof l.value=="number"&&F(l.value)||typeof l.value=="boolean")return C(l.value);y("Unsupported literal")}if(l.type==="Identifier")return _.has(l.name)||y("Unknown identifier: "+l.name),_.get(l.name);if(l.type==="MemberExpression"&&l.computed){let a=U(l.property);(!Number.isInteger(a)||a<0||a>2e3)&&y("Only literal history offsets supported");let p=N(l.object);return p.map((c,o)=>o>=a?p[o-a]:NaN)}if(l.type==="UnaryExpression"){let a=N(l.argument);if(l.operator==="-")return a.map(p=>-H(p));if(l.operator==="+")return a.map(H);if(l.operator==="not")return a.map(p=>!W(p));y("Unsupported unary operator")}if(l.type==="BinaryExpression"){Object.hasOwn(X,l.operator)||y("Unsupported operator");let a=N(l.left),p=N(l.right,!["and","or"].includes(l.operator)&&S);return a.map((c,o)=>X[l.operator](c,p[o]))}if(l.type==="ConditionalExpression"){let a=N(l.test),p=N(l.consequent,!1),c=N(l.alternate,!1);return a.map((o,f)=>W(o)?p[f]:c[f])}l.type!=="CallExpression"&&y("Unsupported expression "+l.type);let E=At(l.callee),h=l.arguments;if(E==="request.security"){let a={1:6e4,5:3e5,15:9e5,30:18e5,60:36e5,240:144e5,D:864e5,"1D":864e5};return(!S||h.length!==3||Ne(h[0])!=="syminfo.tickerid"||!Object.hasOwn(a,U(h[1]))||!be.includes(B(h[2])))&&y("Only same-symbol literal higher-timeframe OHLCV with default lookahead_off is supported"),D(a[U(h[1])],B(h[2]))}if(["input.int","input.float","input.bool"].includes(E)){let a=U(h[0]);(E==="input.bool"?typeof a!="boolean":!F(a)||E==="input.int"&&!Number.isInteger(a))&&y("Invalid input default");let p=new Set;for(let c of h.slice(1)){if(c.type==="Literal"&&typeof c.value=="string"&&!p.has("title")){p.add("title");continue}(c.type!=="AssignmentExpression"||c.operator!=="=")&&y("Unsupported input option");let o=B(c.left),f=U(c.right);(p.has(o)||!["title","minval","maxval","step"].includes(o)||(o==="title"?typeof f!="string":!F(f)))&&y("Unsupported input option"),p.add(o),(o==="minval"&&a<f||o==="maxval"&&a>f||o==="step"&&f<=0)&&y("Invalid input range")}return C(a)}if(E==="na"&&h.length===1)return N(h[0]).map(a=>typeof a=="number"&&!F(a));if(E==="nz"&&(h.length===1||h.length===2)){let a=N(h[0]),p=h.length===2?N(h[1]):C(0);return a.map((c,o)=>F(c)?c:H(p[o]))}if(["math.abs","math.sqrt","math.log"].includes(E)&&h.length===1)return N(h[0]).map(a=>Math[E.slice(5)](H(a)));(!E?.startsWith("ta.")||!S)&&y("Unsupported or conditionally evaluated call: "+E);let v=E.slice(3);if(["crossover","crossunder"].includes(v)&&h.length===2){let a=N(h[0]),p=N(h[1]);return a.map((c,o)=>o>0&&O(c,p[o])&&O(a[o-1],p[o-1])&&(v==="crossover"?c>p[o]&&a[o-1]<=p[o-1]:c<p[o]&&a[o-1]>=p[o-1]))}(!["sma","ema","rma","wma","stdev","rsi","change"].includes(v)||h.length!==2)&&y("Unsupported TA function: "+E);let I=N(h[0]),L=N(h[1]),k=Et(L[0]);if(L.every(a=>a===k)||y("Dynamic length unsupported"),v==="change")return I.map((a,p)=>p>=k&&O(a,I[p-k])?a-I[p-k]:NaN);if(v==="rsi"){let a=I.findIndex(F);a>=0&&I.slice(a).some(f=>!F(f))&&y("RSI source contains internal NA");let p=I.map((f,A)=>A&&O(f,I[A-1])?f-I[A-1]:NaN),c=te(p.map(f=>Math.max(f,0)),k,"rma"),o=te(p.map(f=>Math.max(-f,0)),k,"rma");return c.map((f,A)=>O(f,o[A])?o[A]===0?f===0?NaN:100:100-100/(1+f/o[A]):NaN)}return te(I,k,v)}let V=[];function G(l,S){let w=B(l.id),N=U(l.init),E=S?.expression;(!w||_.has(w)||!F(N)||l.typeAnnotation&&l.typeAnnotation.name!=="float"||E?.type!=="AssignmentExpression"||E.operator!==":="||B(E.left)!==w)&&y("Persistent state requires a numeric var followed by one unconditional update");let h=0;function v(a,p=0){if((!a||++h>128||p>24)&&y("Persistent expression exceeds limit"),a.type==="Identifier"&&a.name===w)return(c,o)=>o;if(a.type==="Identifier"&&_.has(a.name)){let c=_.get(a.name);return o=>c[o]}if(a.type==="Literal"&&(F(a.value)||typeof a.value=="boolean"))return()=>a.value;if(a.type==="MemberExpression"&&a.computed&&_.has(B(a.object))){let c=_.get(B(a.object)),o=U(a.property);return(!Number.isInteger(o)||o<0||o>2e3)&&y("Invalid accumulator history"),f=>f>=o?c[f-o]:NaN}if(a.type==="BinaryExpression"&&Object.hasOwn(X,a.operator)){let c=v(a.left,p+1),o=v(a.right,p+1);return(f,A)=>X[a.operator](c(f,A),o(f,A))}if(a.type==="ConditionalExpression"){let c=v(a.test,p+1),o=v(a.consequent,p+1),f=v(a.alternate,p+1);return(A,P)=>W(c(A,P))?o(A,P):f(A,P)}if(a.type==="UnaryExpression"&&a.operator==="-"){let c=v(a.argument,p+1);return(o,f)=>-H(c(o,f))}y("Unsupported persistent expression")}let I=v(E.right),L=N,k=t.map((a,p)=>(L=I(p,L),typeof L!="number"&&y("Persistent state must remain numeric"),L));_.set(w,k)}for(let l=1;l<g.body.length;l++){let S=g.body[l];if(S.type==="VariableDeclaration"&&S.kind==="var"){G(S,g.body[++l]);continue}if(S.type==="VariableDeclaration"&&S.kind==="let"&&!S.typeAnnotation){let h=B(S.id);(!h||_.has(h))&&y("Unsupported or duplicate declaration"),_.set(h,$(S.init));continue}let w=S.expression;if(i&&S.type==="ExpressionStatement"&&w?.type==="CallExpression"&&B(w.callee)==="alertcondition"){(w.arguments.length!==3||!Number.isSafeInteger(r)||t.some(p=>p.openTime+r>s))&&y("Historical alerts require three arguments and elapsed bars");let[h,v,I]=w.arguments,L=U(v),k=U(I);(typeof L!="string"||L.length>120||typeof k!="string"||k.length>2048)&&y("Invalid historical alert text");let a=$(h);for(let p=0;p<T;p++)W(a[p])&&(b.length>=1e4&&y("Too many historical alerts"),b.push({type:"alertcondition",id:"alert-"+l,title:L,message:k,barIndex:p,barOpen:t[p].openTime,barEndExclusive:t[p].openTime+r}));continue}(S.type!=="ExpressionStatement"||w?.type!=="CallExpression"||B(w.callee)!=="plot"||w.arguments.length<1||w.arguments.length>2)&&y("Only immutable variables and numeric plots are supported");let N="Plot "+(V.length+1);if(w.arguments.length===2){let h=w.arguments[1];N=U(h.type==="AssignmentExpression"&&h.operator==="="&&B(h.left)==="title"?h.right:h),(typeof N!="string"||N.length>120)&&y("Unsupported plot title")}V.length>=12&&y("Too many plots");let E=$(w.arguments[0]);E.some(h=>typeof h!="number")&&y("Numeric plots only"),V.push({title:N,points:E.map((h,v)=>({timestamp:t[v].openTime,value:F(h)?h:null}))})}return!V.length&&!i&&y("No supported plots"),{version:Number(d[1]),plots:V,compatibility:"mit_numeric_indicator_subset",externalParity:"unverified",...i?{alertReplay:{mode:"historical_all",delivery:"none",externalParity:"unverified",events:b}}:{}}}var R=e=>{throw Error(e)},K=(e,t,r=!1)=>{let s=Number(e);return(!Number.isFinite(s)||s>t||(r?s<0:s<=0))&&R("Invalid strategy configuration"),s};var It=e=>e?.type==="Literal"?e.value:R("Literal required");function ve(e,t,{interval:r,now:s=Date.now(),tickSize:i}={}){(typeof e!="string"||e.length>16384||!Number.isSafeInteger(r)||r<=0||t.some((c,o)=>c.openTime+r>s||c.low<=0||o&&c.openTime!==t[o-1].openTime+r))&&R("Strategies require continuous positive elapsed candles");let u=e.replace(/\r\n?/g,`
`).trimStart(),d=u.split(`
`),g=/^\/\/@version=(5|6)[ \t]*$/.exec(d.shift());(!g||d.some(c=>/^\s*\/\/\s*@version\b/.test(c)))&&R("Pine v5/v6 required");let x=d.shift(),T=/^strategy\(\s*"[^"\\\n]*"\s*((?:,\s*[^(),]+)*)\s*\)$/.exec(x??"");T||R("Unsupported strategy declaration");let C={initialCapital:1e6,qty:1,commission:0,slippage:0},_=new Set;for(let c of T[1].split(",").slice(1)){let o=/^\s*(initial_capital|default_qty_type|default_qty_value|commission_type|commission_value|slippage)\s*=\s*(.*?)\s*$/.exec(c);(!o||_.has(o[1]))&&R("Unsupported or duplicate strategy configuration"),_.add(o[1]);let[f,A,P]=o;if(A==="default_qty_type"||A==="commission_type"){P!==(A==="default_qty_type"?"strategy.fixed":"strategy.commission.percent")&&R("Only fixed sizing and percent commission supported");continue}/^\d+(?:\.\d+)?$/.test(P)||R("Numeric literal required"),A==="initial_capital"&&(C.initialCapital=K(P,1e9)),A==="default_qty_value"&&(C.qty=K(P,1e6)),A==="commission_value"&&(C.commission=K(P,5,!0)),A==="slippage"&&(C.slippage=K(P,1e3,!0),(!Number.isInteger(C.slippage)||C.slippage&&!Number.isFinite(i))&&R("Slippage requires explicit tickSize"))}let m="//@version="+g[1]+`
indicator("Strategy conditions")`,b=[],D=[],M=[],$=!1;for(let c=0;c<d.length;c++){let o=d[c];if(/^[ \t]*(?:\/\/.*)?$/.test(o))continue;let f=/^if (.+)$/.exec(o);if(!f){($||!/^[A-Za-z_][A-Za-z0-9_]*\s*=[^=]/.test(o)||/\b(?:strategy|request|alert|var)\b/.test(o))&&R("Only immutable signal definitions before order blocks supported"),b.push(o);continue}$=!0,M.length>=2&&R("Only one entry and one close statement supported");let A=d[++c]??"",P=/^(?: {4}|\t)strategy\.entry\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*strategy\.(long|short)(?:\s*,\s*qty\s*=\s*(\d+(?:\.\d+)?))?\s*\)$/.exec(A),re=/^(?: {4}|\t)strategy\.close\(\s*"([A-Za-z0-9_-]{1,64})"\s*\)$/.exec(A);!P&&!re&&R("Unsupported order; market entry and full close only"),M.push(P?{type:"entry",id:P[1],direction:P[2]==="long"?1:-1,qty:P[3]?K(P[3],1e6):C.qty}:{type:"close",id:re[1]}),D.push("plot(("+f[1]+')?1:0,"Signal '+M.length+'")')}(M.length!==2||M[0].type!=="entry"||M[1].type!=="close"||M[0].id!==M[1].id)&&R("Expected one entry followed by matching close");let V=q(u),G=V.body;(G.length!==1+b.length+2||G[0]?.expression?.callee?.name!=="strategy")&&R("Strategy parse mismatch");for(let c=0;c<2;c++){let o=G[1+b.length+c],f=o?.consequent?.body?.[0]?.expression;(o?.type!=="IfStatement"||o.alternate||o.consequent.body.length!==1||f?.callee?.object?.name!=="strategy"||f.callee.property?.name!==M[c].type||It(f.arguments[0])!==M[c].id)&&R("Strategy block parse mismatch")}let l=Q([m,...b,...D].join(`
`),t,{interval:r,now:s}),S=q([m,...b,...D].join(`
`));Z([m,...b,...D].join(`
`),S);let w=c=>JSON.stringify(c,(o,f)=>["loc","start","end","raw"].includes(o)?void 0:f);for(let c=0;c<b.length;c++)w(G[c+1])!==w(S.body[c+1])&&R("Strategy variable parse mismatch");for(let c=0;c<2;c++)w(G[1+b.length+c].test)!==w(S.body[1+b.length+c].expression.arguments[0].test)&&R("Strategy condition parse mismatch");let[N,E]=l.plots.map(c=>c.points.map(o=>o.value)),h=M[0],v=C.slippage*(i??0),I=C.commission/100;C.slippage&&t.some(c=>["open","high","low","close"].some(o=>Math.abs(c[o]/i-Math.round(c[o]/i))>1e-6))&&R("Tick grid mismatch");let L=[],k=null,a=null,p=0;for(let c=0;c<t.length;c++){let o=t[c];if(a==="entry"){let f=o.open+h.direction*v;(f<=0||h.qty*f*(1+I)>C.initialCapital+p)&&R("Insufficient simulated capital"),k={entry_id:h.id,entry_time:o.openTime,entry_price:f,size:h.direction*h.qty}}else if(a==="close"){let f=o.open-h.direction*v;f<=0&&R("Invalid simulated exit");let A=(k.entry_price+f)*h.qty*I,P=(f-k.entry_price)*k.size-A;L.push({...k,exit_id:h.id,exit_time:o.openTime,exit_price:f,commission:A,profit:P}),p+=P,k=null}a=null,N[c]===1&&E[c]===1&&R("Ambiguous simultaneous signals"),!k&&N[c]===1&&(a="entry"),k&&E[c]===1&&(a="close")}return{version:Number(g[1]),plots:[],compatibility:"mit_fixed_market_strategy_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT numeric strategy subset",trades:L,openTrades:k?[k]:[],pending:a?[{id:h.id,type:a}]:[],netProfit:p,positionSize:k?.size??0,configuration:C,limitations:["Next observed open fills, fixed size, one position, full close","No liquidation, intrabar path, reversal, limit or stop orders","No external parity or real orders"]}}}var ne={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440},Ct=async e=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e))),t=>t.toString(16).padStart(2,"0")).join("");function Tt(e){if(typeof e!="string"||e.length>524288||new TextEncoder().encode(e).length>524288)throw Error("OHLCV file exceeds 512 KiB");let t=JSON.parse(e),{datasetId:r,source:s,symbol:i,timeframe:u,rows:d,tickSize:g}=t??{};for(let _ of[r,s,i])if(typeof _!="string"||_.length>120||!_.trim()||/[\u0000-\u001f\u007f]/.test(_))throw Error("Invalid dataset identity");if(typeof u!="string"||!Object.hasOwn(ne,u)||!Array.isArray(d)||!d.length||d.length>2e3)throw Error("Invalid timeframe or row count");if(g!==void 0&&(!Number.isFinite(g)||g<1e-8||g>1e6))throw Error("Invalid tickSize");let x=ne[u]*6e4,T,C=d.map(_=>{let{timestamp:m,open:b,high:D,low:M,close:$,volume:V}=_??{};if(!Number.isSafeInteger(m)||m<0||m+x>864e13||T!==void 0&&m!==T+x||![b,D,M,$,V].every(Number.isFinite)||D<Math.max(b,$,M)||M>Math.min(b,$)||V<0)throw Error("Invalid or discontinuous OHLCV");return T=m,{openTime:m,open:b,high:D,low:M,close:$,volume:V}});return{identity:{datasetId:r,source:s,symbol:i,timeframe:u,...g===void 0?{}:{tickSize:g}},candles:C}}async function Mt({source:e,dataset:t,mode:r},s=()=>{}){if(r!==void 0&&!["indicator","alert-replay","strategy"].includes(r))return{parse:"not run",execution:"unavailable",error:"Advanced strategy execution remains local-only."};let i;try{i=Tt(t)}catch(u){return{parse:"not run",execution:"not run",error:String(u.message).slice(0,500)}}try{let u={interval:ne[i.identity.timeframe]*6e4,tickSize:i.identity.tickSize,alertReplay:r==="alert-replay"},d=r==="strategy"?ve(e,i.candles,u):Q(e,i.candles,u);return s(),{...d,parse:"passed",execution:"passed",data:{...i.identity,sha256:await Ct(t),rows:i.candles.length,firstOpen:i.candles[0].openTime,lastOpen:i.candles.at(-1).openTime}}}catch(u){return{parse:"failed",execution:"not run",error:String(u.message).slice(0,500)}}}if(typeof DedicatedWorkerGlobalScope<"u"&&globalThis instanceof DedicatedWorkerGlobalScope){for(let e of["fetch","XMLHttpRequest","WebSocket","WebSocketStream","EventSource","WebTransport","RTCPeerConnection","webkitRTCPeerConnection","importScripts","Worker","SharedWorker","BroadcastChannel","indexedDB","caches"])Object.defineProperty(globalThis,e,{value:void 0,writable:!1,configurable:!1});globalThis.addEventListener("message",async({data:e,ports:[t]})=>{if(t)try{let r=await Mt(e,()=>t.postMessage({type:"parsed"}));t.postMessage({type:"result",result:r})}finally{t.close()}},{once:!0})}export{Tt as parseMitDataset,Mt as runMitIndicator};
