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
var Le={"Std.greaterOrEqual":{stdName:"Std.greaterOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.lessOrEqual":{stdName:"Std.lessOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.equal":{stdName:"Std.equal",returnsBoolean:!0,supportsEpsilon:!0},"Std.greater":{stdName:"Std.greater",returnsBoolean:!0,supportsEpsilon:!0},"Std.less":{stdName:"Std.less",returnsBoolean:!0,supportsEpsilon:!0}},Pe={"Std.ge":{stdName:"Std.ge",returnsBoolean:!1},"Std.le":{stdName:"Std.le",returnsBoolean:!1},"Std.eq":{stdName:"Std.eq",returnsBoolean:!1},"Std.neq":{stdName:"Std.neq",returnsBoolean:!1},"Std.gt":{stdName:"Std.gt",returnsBoolean:!1},"Std.lt":{stdName:"Std.lt",returnsBoolean:!1}};({...Le,...Pe});var Be={"math.abs":{jsName:"Math.abs",isMath:!0,argCount:1,description:"Absolute value"},"math.sign":{jsName:"Math.sign",isMath:!0,argCount:1,description:"Sign of number (-1, 0, 1)"},"math.floor":{jsName:"Math.floor",isMath:!0,argCount:1,description:"Round down to nearest integer"},"math.ceil":{jsName:"Math.ceil",isMath:!0,argCount:1,description:"Round up to nearest integer"},"math.round":{jsName:"Math.round",isMath:!0,argCount:1,description:"Round to nearest integer"},"math.round_to_mintick":{jsName:"_roundToMintick",isMath:!1,argCount:1,description:"Round to minimum tick size"}},Oe={"math.pow":{jsName:"Math.pow",isMath:!0,argCount:2,description:"Base raised to power"},"math.sqrt":{jsName:"Math.sqrt",isMath:!0,argCount:1,description:"Square root"},"math.exp":{jsName:"Math.exp",isMath:!0,argCount:1,description:"e raised to power"},"math.log":{jsName:"Math.log",isMath:!0,argCount:1,description:"Natural logarithm"},"math.log10":{jsName:"Math.log10",isMath:!0,argCount:1,description:"Base 10 logarithm"}},Fe={"math.sin":{jsName:"Math.sin",isMath:!0,argCount:1,description:"Sine (radians)"},"math.cos":{jsName:"Math.cos",isMath:!0,argCount:1,description:"Cosine (radians)"},"math.tan":{jsName:"Math.tan",isMath:!0,argCount:1,description:"Tangent (radians)"},"math.asin":{jsName:"Math.asin",isMath:!0,argCount:1,description:"Arcsine (returns radians)"},"math.acos":{jsName:"Math.acos",isMath:!0,argCount:1,description:"Arccosine (returns radians)"},"math.atan":{jsName:"Math.atan",isMath:!0,argCount:1,description:"Arctangent (returns radians)"},"math.todegrees":{jsName:"_toDegrees",isMath:!1,argCount:1,description:"Convert radians to degrees"},"math.toradians":{jsName:"_toRadians",isMath:!1,argCount:1,description:"Convert degrees to radians"}},De={"math.max":{jsName:"Math.max",isMath:!0,minArgs:2,description:"Maximum of values"},"math.min":{jsName:"Math.min",isMath:!0,minArgs:2,description:"Minimum of values"},"math.avg":{jsName:"_avg",isMath:!1,minArgs:2,description:"Average of values"},"math.sum":{jsName:"_pineSum",isMath:!1,minArgs:1,description:"Sum of values"}},Ve={"math.random":{jsName:"Math.random",isMath:!0,argCount:0,description:"Random number between 0 and 1"}},Se={...Be,...Oe,...Fe,...De,...Ve};var Ue={"ta.sma":{stdName:"Std.sma",needsSeries:!0,contextArg:!0,argCount:2,description:"Simple Moving Average"},"ta.ema":{stdName:"Std.ema",needsSeries:!0,contextArg:!0,argCount:2,description:"Exponential Moving Average"},"ta.wma":{stdName:"Std.wma",needsSeries:!0,contextArg:!0,argCount:2,description:"Weighted Moving Average"},"ta.rma":{stdName:"Std.rma",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Moving Average (used in RSI)"},"ta.vwma":{stdName:"Std.vwma",needsSeries:!0,contextArg:!0,argCount:2,description:"Volume-Weighted Moving Average"},"ta.swma":{stdName:"Std.swma",needsSeries:!0,contextArg:!0,argCount:1,description:"Symmetrically Weighted Moving Average (length 4)"},"ta.alma":{stdName:"Std.alma",needsSeries:!0,contextArg:!0,argCount:4,description:"Arnaud Legoux Moving Average (series, length, offset, sigma)"},"ta.hma":{stdName:"StdPlus.hma",needsSeries:!0,contextArg:!0,argCount:2,description:"Hull Moving Average"},"ta.linreg":{stdName:"Std.linreg",needsSeries:!0,contextArg:!0,argCount:3,description:"Linear Regression (series, length, offset)"},"ta.smma":{stdName:"Std.smma",needsSeries:!0,contextArg:!0,argCount:2,description:"Smoothed Moving Average (SMMA)"},"ta.sum":{stdName:"Std.sum",needsSeries:!0,contextArg:!0,argCount:2,description:"Sliding sum of last y values of x"}},ze={"ta.rsi":{stdName:"Std.rsi",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Strength Index"},"ta.stoch":{stdName:"Std.stoch",needsSeries:!1,contextArg:!0,argCount:4,description:"Stochastic (close, high, low, length)"},"ta.tsi":{stdName:"Std.tsi",needsSeries:!0,contextArg:!0,argCount:3,description:"True Strength Index (series, short, long)"},"ta.cci":{stdName:"Std.cci",needsSeries:!0,contextArg:!0,argCount:2,description:"Commodity Channel Index (source, length)"},"ta.mfi":{stdName:"Std.mfi",needsSeries:!1,contextArg:!0,argCount:2,description:"Money Flow Index (hlc3, length)"},"ta.roc":{stdName:"Std.roc",needsSeries:!0,contextArg:!0,argCount:2,description:"Rate of Change"},"ta.mom":{stdName:"StdPlus.mom",needsSeries:!0,contextArg:!0,argCount:2,description:"Momentum"},"ta.change":{stdName:"Std.change",needsSeries:!0,contextArg:!1,argCount:2,description:"Difference from n bars ago"},"ta.percentrank":{stdName:"Std.percentrank",needsSeries:!0,contextArg:!0,argCount:2,description:"Percent Rank"},"ta.wpr":{stdName:"StdPlus.wpr",needsSeries:!1,contextArg:!0,argCount:1,description:"Williams %R oscillator (-100 to 0 range)"},"ta.cmo":{stdName:"StdPlus.cmo",needsSeries:!0,contextArg:!0,argCount:2,description:"Chande Momentum Oscillator"},"ta.ao":{stdName:"StdPlus.ao",needsSeries:!1,contextArg:!0,argCount:0,description:"Awesome Oscillator (Bill Williams)"}},We={"ta.atr":{stdName:"Std.atr",needsSeries:!1,contextArg:!0,argCount:1,description:"Average True Range"},"ta.tr":{stdName:"Std.tr",needsSeries:!1,contextArg:!0,argCount:0,description:"True Range"},"ta.stdev":{stdName:"Std.stdev",needsSeries:!0,contextArg:!0,argCount:2,description:"Standard Deviation"},"ta.variance":{stdName:"Std.variance",needsSeries:!0,contextArg:!0,argCount:2,description:"Variance"},"ta.dev":{stdName:"Std.dev",needsSeries:!0,contextArg:!0,argCount:2,description:"Deviation from SMA"}},Ge={"ta.highest":{stdName:"Std.highest",needsSeries:!0,contextArg:!0,argCount:2,description:"Highest value over length bars"},"ta.lowest":{stdName:"Std.lowest",needsSeries:!0,contextArg:!0,argCount:2,description:"Lowest value over length bars"},"ta.highestbars":{stdName:"Std.highestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to highest bar"},"ta.lowestbars":{stdName:"Std.lowestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to lowest bar"},"ta.median":{stdName:"Std.median",needsSeries:!0,contextArg:!0,argCount:2,description:"Median value over length bars"},"ta.mode":{stdName:"Std.mode",needsSeries:!0,contextArg:!0,argCount:2,description:"Mode value over length bars"}},qe={"ta.adx":{stdName:"Std.adx",needsSeries:!1,contextArg:!0,argCount:2,description:"Average Directional Index (diLength, adxSmoothing)"},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, atrPeriod)"},"ta.sar":{stdName:"Std.sar",needsSeries:!1,contextArg:!0,argCount:3,description:"Parabolic SAR (start, inc, max)"},"ta.pivothigh":{stdName:"Std.pivothigh",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot High (series, leftbars, rightbars)"},"ta.pivotlow":{stdName:"Std.pivotlow",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot Low (series, leftbars, rightbars)"}},je={"ta.cross":{stdName:"Std.cross",needsSeries:!1,contextArg:!0,argCount:2,description:"Two series crossed each other"},"ta.crossover":{stdName:"StdPlus.crossover",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed above second"},"ta.crossunder":{stdName:"StdPlus.crossunder",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed below second"},"ta.rising":{stdName:"Std.rising",needsSeries:!0,contextArg:!0,argCount:2,description:"Series rising for length bars"},"ta.falling":{stdName:"Std.falling",needsSeries:!0,contextArg:!0,argCount:2,description:"Series falling for length bars"}},He={"ta.obv":{stdName:"Std.obv",needsSeries:!1,contextArg:!0,argCount:0,description:"On Balance Volume"},"ta.cum":{stdName:"Std.cum",needsSeries:!0,contextArg:!0,argCount:1,description:"Cumulative sum"},"ta.accdist":{stdName:"Std.accdist",needsSeries:!1,contextArg:!0,argCount:0,description:"Accumulation/Distribution Index"},"ta.vwap":{stdName:"StdPlus.vwap",needsSeries:!1,contextArg:!0,argCount:0,description:"Volume-Weighted Average Price"}},Ke={"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)"},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)"},"ta.bbw":{stdName:"StdPlus.bbw",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands Width"},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)"},"ta.kcw":{stdName:"StdPlus.kcw",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels Width"},"ta.donchian":{stdName:"Std.donchian",needsSeries:!1,contextArg:!0,argCount:1,description:"Donchian Channels"}},Ye={"ta.correlation":{stdName:"Std.correlation",needsSeries:!1,contextArg:!0,argCount:3,description:"Correlation coefficient (series1, series2, length)"},"ta.cov":{stdName:"Std.cov",needsSeries:!1,contextArg:!0,argCount:3,description:"Covariance (series1, series2, length)"}},Je={"ta.barssince":{stdName:"Std.barssince",needsSeries:!1,contextArg:!0,argCount:1,description:"Bars since condition was true"},"ta.valuewhen":{stdName:"Std.valuewhen",needsSeries:!1,contextArg:!0,argCount:3,description:"Value when condition was true (condition, source, occurrence)"}},we={"ta.macd":{stdName:"StdPlus.macd",needsSeries:!0,contextArg:!0,argCount:4,description:"MACD (series, fastLen, slowLen, signalLen)",outputCount:3,outputNames:["macdLine","signalLine","histogram"]},"ta.dmi":{stdName:"Std.dmi",needsSeries:!1,contextArg:!0,argCount:2,description:"Directional Movement Index (diLength, adxSmoothing)",outputCount:5,outputNames:["plusDI","minusDI","dx","adx","adxr"]},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, period)",outputCount:2,outputNames:["supertrend","direction"]}},Ae={...Ue,...ze,...We,...Ge,...qe,...je,...He,...Ke,...Ye,...Je},Ze={year:{stdName:"Std.year",needsContext:!0,description:"Year of current bar in exchange timezone"},month:{stdName:"Std.month",needsContext:!0,description:"Month of current bar (1-12)"},weekofyear:{stdName:"Std.weekofyear",needsContext:!0,description:"Week number of year"},dayofmonth:{stdName:"Std.dayofmonth",needsContext:!0,description:"Day of month (1-31)"},dayofweek:{stdName:"Std.dayofweek",needsContext:!0,description:"Day of week (1=Sunday, 7=Saturday)"},hour:{stdName:"Std.hour",needsContext:!0,description:"Hour (0-23)"},minute:{stdName:"Std.minute",needsContext:!0,description:"Minute (0-59)"},second:{stdName:"Std.second",needsContext:!0,description:"Second (0-59)"}},Xe={"timeframe.period":{stdName:"Std.period",needsContext:!0,description:'Current resolution string (e.g., "60", "D", "W")'},"timeframe.isdwm":{stdName:"Std.isdwm",needsContext:!0,description:"Is daily, weekly, or monthly timeframe"},"timeframe.isintraday":{stdName:"Std.isintraday",needsContext:!0,description:"Is intraday timeframe"},"timeframe.isdaily":{stdName:"Std.isdaily",needsContext:!0,description:"Is daily timeframe"},"timeframe.isweekly":{stdName:"Std.isweekly",needsContext:!0,description:"Is weekly timeframe"},"timeframe.ismonthly":{stdName:"Std.ismonthly",needsContext:!0,description:"Is monthly timeframe"},"timeframe.multiplier":{stdName:"Std.interval",needsContext:!0,description:"Timeframe multiplier"}},Qe={time:{stdName:"Std.time",needsContext:!0,description:"UNIX time of current bar opening"},time_close:{stdName:"_getTimeClose",needsContext:!0,description:"UNIX time of current bar closing (calculated from bar open + timeframe)"},time_tradingday:{stdName:"_getTradingDayTime",needsContext:!0,description:"UNIX time of trading day start (midnight of the trading day)"}},et={"session.ismarket":{stdName:"_isMarketSession",needsContext:!0,description:"Is regular market session"},"session.ispremarket":{stdName:"_isPremarket",needsContext:!0,description:"Is premarket session"},"session.ispostmarket":{stdName:"_isPostmarket",needsContext:!0,description:"Is postmarket session"}},Ee={...Ze,...Xe,...Qe,...et},tt={"array.new":{stdName:"_arrayNew",description:"Create new array (Pine v6 generic, type stripped by parser)"},"array.new_line":{stdName:"_arrayNewLine",description:"Create new line array"},"array.new_box":{stdName:"_arrayNewBox",description:"Create new box array"},"array.new_label":{stdName:"_arrayNewLabel",description:"Create new label array"},"array.new_table":{stdName:"_arrayNewTable",description:"Create new table array"},"array.new_color":{stdName:"_arrayNewAny",description:"Create new color array"},"array.new_map":{stdName:"_arrayNewAny",description:"Create new map array"},"array.new_matrix":{stdName:"_arrayNewAny",description:"Create new matrix array"},"array.new_float":{stdName:"_arrayNewFloat",description:"Create new float array"},"array.new_int":{stdName:"_arrayNewInt",description:"Create new int array"},"array.new_bool":{stdName:"_arrayNewBool",description:"Create new bool array"},"array.new_string":{stdName:"_arrayNewString",description:"Create new string array"},"array.push":{stdName:"_arrayPush",description:"Add element to end"},"array.unshift":{stdName:"_arrayUnshift",description:"Add element to start"},"array.pop":{stdName:"_arrayPop",description:"Remove and return last element"},"array.shift":{stdName:"_arrayShift",description:"Remove and return first element"},"array.remove":{stdName:"_arrayRemove",description:"Remove and return element at index"},"array.get":{stdName:"_arrayGet",description:"Get element at index"},"array.set":{stdName:"_arraySet",description:"Set element at index"},"array.size":{stdName:"_arraySize",description:"Get array size"},"array.avg":{stdName:"_arrayAvg",description:"Average of array elements"},"array.sum":{stdName:"_arraySum",description:"Sum of array elements"},"array.min":{stdName:"_arrayMin",description:"Minimum element"},"array.max":{stdName:"_arrayMax",description:"Maximum element"},"array.stdev":{stdName:"_arrayStdev",description:"Standard deviation of elements"},"array.variance":{stdName:"_arrayVariance",description:"Variance of elements"},"array.sort":{stdName:"_arraySort",description:"Sort array"},"array.reverse":{stdName:"_arrayReverse",description:"Reverse array"},"array.slice":{stdName:"_arraySlice",description:"Get array slice"},"array.concat":{stdName:"_arrayConcat",description:"Concatenate arrays"},"array.copy":{stdName:"_arrayCopy",description:"Copy array"},"array.clear":{stdName:"_arrayClear",description:"Clear array"},"array.includes":{stdName:"_arrayIncludes",description:"Check if array includes value"},"array.indexof":{stdName:"_arrayIndexOf",description:"Find index of value"},"array.lastindexof":{stdName:"_arrayLastIndexOf",description:"Find last index of value"},"array.join":{stdName:"_arrayJoin",description:"Join array to string"},"array.from":{stdName:"_arrayFrom",description:"Create array from argument list"}},nt=`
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
`,rt={"barstate.isfirst":{stdName:"(Std.n(context) === 0)",description:"Is first bar"},"barstate.islast":{stdName:"_isLastBar",description:"Is last bar"},"barstate.ishistory":{stdName:"_isHistoryBar",description:"Is historical bar (not realtime)"},"barstate.isrealtime":{stdName:"_isRealtimeBar",description:"Is realtime bar"},"barstate.isnew":{stdName:"_isNewBar",description:"Is new bar (first tick of bar)"},"barstate.isconfirmed":{stdName:"_isConfirmedBar",description:"Is bar confirmed (closed)"},"barstate.islastconfirmedhistory":{stdName:"_isLastConfirmedHistoryBar",description:"Is the last confirmed historical bar"}},st=`
// Bar state helpers
const _isLastBar = false; // Would need chart data to determine
const _isHistoryBar = true; // Assume history during replay
const _isRealtimeBar = false;
const _isNewBar = true; // Simplified
const _isConfirmedBar = true; // Simplified
const _isLastConfirmedHistoryBar = false; // Simplified
`,it={"color.rgb":{stdName:"_colorRgb",description:"Create color from RGB values"},"color.new":{stdName:"_colorNew",description:"Create color with transparency"},"color.r":{stdName:"_colorR",description:"Extract red component"},"color.g":{stdName:"_colorG",description:"Extract green component"},"color.b":{stdName:"_colorB",description:"Extract blue component"},"color.t":{stdName:"_colorT",description:"Extract transparency"}},at=`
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
`,ot={"map.new":{stdName:"_mapNew",description:"Create new Map (Pine v6 generic, type stripped by parser)"},"map.put":{stdName:"_mapPut",description:"Set key/value (returns the map)"},"map.put_all":{stdName:"_mapPutAll",description:"Merge another map in"},"map.get":{stdName:"_mapGet",description:"Read value by key"},"map.contains":{stdName:"_mapContains",description:"Test for key presence"},"map.remove":{stdName:"_mapRemove",description:"Delete by key"},"map.size":{stdName:"_mapSize",description:"Number of entries"},"map.keys":{stdName:"_mapKeys",description:"All keys as an array"},"map.values":{stdName:"_mapValues",description:"All values as an array"},"map.clear":{stdName:"_mapClear",description:"Drop all entries"},"map.copy":{stdName:"_mapCopy",description:"Shallow copy"}};var lt={"matrix.new":{stdName:"_matrixNew",description:"Create a new matrix"},"matrix.rows":{stdName:"_matrixRows",description:"Get row count"},"matrix.columns":{stdName:"_matrixColumns",description:"Get column count"},"matrix.get":{stdName:"_matrixGet",description:"Read a matrix cell"},"matrix.set":{stdName:"_matrixSet",description:"Write a matrix cell"},"matrix.add_row":{stdName:"_matrixAddRow",description:"Insert a row"},"matrix.remove_row":{stdName:"_matrixRemoveRow",description:"Remove a row"}};var ct={"str.length":{stdName:"_strLength",description:"String length"},"str.contains":{stdName:"_strContains",description:"Check if string contains substring"},"str.startswith":{stdName:"_strStartsWith",description:"Check if string starts with prefix"},"str.endswith":{stdName:"_strEndsWith",description:"Check if string ends with suffix"},"str.substring":{stdName:"_strSubstring",description:"Extract substring"},"str.replace":{stdName:"_strReplace",description:"Replace first occurrence"},"str.replace_all":{stdName:"_strReplaceAll",description:"Replace all occurrences"},"str.lower":{stdName:"_strLower",description:"Convert to lowercase"},"str.upper":{stdName:"_strUpper",description:"Convert to uppercase"},"str.split":{stdName:"_strSplit",description:"Split string"},"str.format":{stdName:"_strFormat",description:"Format string with placeholders"}},ut=`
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
`,dt={"syminfo.ticker":{stdName:"Std.ticker",description:'Symbol ticker (e.g., "AAPL")'},"syminfo.tickerid":{stdName:"Std.tickerid",description:'Full symbol ID (e.g., "NASDAQ:AAPL")'},"syminfo.prefix":{stdName:"Std.tickerid",description:'Exchange prefix (e.g., "NASDAQ")'},"syminfo.currency":{stdName:"Std.currencyCode",description:'Currency code (e.g., "USD")'},"syminfo.basecurrency":{stdName:"Std.currencyCode",description:"Base currency for forex pairs"},"syminfo.mintick":{stdName:"_mintick",description:"Minimum tick size"},"syminfo.pointvalue":{stdName:"_pointvalue",description:"Point value"},"syminfo.timezone":{stdName:"_timezone",description:"Symbol timezone"},"syminfo.type":{stdName:"_symboltype",description:"Symbol type (stock, forex, crypto, etc.)"}},pt=`
// Symbol info helpers
const _mintick = context.symbol.minmov / context.symbol.pricescale;
const _pointvalue = context.symbol.pointvalue || 1;
const _timezone = context.symbol.timezone || 'Etc/UTC';
const _symboltype = context.symbol.type || 'stock';
`,mt={na:{stdName:"Std.na",description:"Check if value is NaN (returns 1 for true, 0 for false)"},nz:{stdName:"Std.nz",description:"Replace NaN with 0 or specified replacement value"},fixnan:{stdName:"Std.fixnan",description:"Replace NaN with last non-NaN value"}},ht={ge:{stdName:"Std.ge",description:"Greater than or equal (>=)"},le:{stdName:"Std.le",description:"Less than or equal (<=)"},gt:{stdName:"Std.gt",description:"Greater than (>)"},lt:{stdName:"Std.lt",description:"Less than (<)"},eq:{stdName:"Std.eq",description:"Equal (==)"},neq:{stdName:"Std.neq",description:"Not equal (!=)"},iff:{stdName:"Std.iff",description:"Ternary if-then-else: iff(condition, thenValue, elseValue)"}},ft={eps:{stdName:"Std.eps",description:"Machine epsilon (smallest difference)"},isZero:{stdName:"Std.isZero",description:"Check if value is zero or very close to zero"},toBool:{stdName:"Std.toBool",description:"Convert to boolean (0 = false, non-zero = true)"}},gt={bool:{stdName:"Std.toBool",description:"Convert to boolean"},int:{stdName:"Math.floor",description:"Convert to integer (truncate)"},float:{stdName:"Number",description:"Convert to float"},"str.tostring":{stdName:"String",description:"Convert to string"}},yt={"runtime.error":{stdName:"Std.error",description:"Display runtime error"}},_t={plot:{stdName:"Std.plot",description:"Plot series on chart"},plotshape:{stdName:"Std.plotshape",description:"Plot shape on chart"},plotchar:{stdName:"Std.plotchar",description:"Plot char on chart"},plotarrow:{stdName:"Std.plotarrow",description:"Plot arrow on chart"},bgcolor:{stdName:"Std.bgcolor",description:"Fill background color"},fill:{stdName:"Std.fill",description:"Fill area between plots"}},zt=`${pt}
${st}
${at}
${ut}
${nt}`,bt={...mt,...ht,...ft,...gt,...dt,...rt,...it,...ct,...tt,...ot,...lt,...yt,..._t};var fe=["left","top","right","bottom","border_color","border_width","border_style","extend","xloc","bgcolor","text","text_size","text_color","text_halign","text_valign","text_wrap","force_overlay","text_font_family"],ge=["x1","y1","x2","y2","xloc","extend","color","style","width","force_overlay"],ye=["x","y","text","xloc","yloc","color","style","textcolor","size","textalign","tooltip","text_font_family","force_overlay","text_formatting"],_e=["line1","line2","color"],be=["position","columns","rows","bgcolor","frame_color","frame_width","border_color","border_width","force_overlay"],Ne=["table_id","column","row","text","width","height","text_color","text_halign","text_valign","text_size","bgcolor","tooltip","text_font_family","text_formatting"],Nt={box:{name:"box",functions:{new:{canonicalArgs:fe,handleFields:{left:"left",top:"top",right:"right",bottom:"bottom",border_color:"border_color",border_width:"border_width",border_style:"border_style",extend:"extend",xloc:"xloc",bgcolor:"bgcolor",text:"text",text_size:"text_size",text_color:"text_color",text_halign:"text_halign",text_valign:"text_valign",text_wrap:"text_wrap",force_overlay:"force_overlay",text_font_family:"text_font_family"},visualEventArgs:fe},delete:{canonicalArgs:["id"]},set_left:{canonicalArgs:["id","left"]},set_right:{canonicalArgs:["id","right"]},set_top:{canonicalArgs:["id","top"]},set_bottom:{canonicalArgs:["id","bottom"]},set_extend:{canonicalArgs:["id","extend"]},set_bgcolor:{canonicalArgs:["id","color"]},set_border_color:{canonicalArgs:["id","color"]},set_border_width:{canonicalArgs:["id","width"]},set_text_color:{canonicalArgs:["id","color"]},get_left:{canonicalArgs:["id"]},get_right:{canonicalArgs:["id"]},get_top:{canonicalArgs:["id"]},get_bottom:{canonicalArgs:["id"]}},constants:[]},line:{name:"line",functions:{new:{canonicalArgs:ge,handleFields:{x1:"x1",y1:"y1",x2:"x2",y2:"y2",xloc:"xloc",extend:"extend",color:"color",style:"style",width:"width",force_overlay:"force_overlay"},visualEventArgs:ge},delete:{canonicalArgs:["id"]},set_x2:{canonicalArgs:["id","x2"]},set_xy1:{canonicalArgs:["id","x","y"]},set_xy2:{canonicalArgs:["id","x","y"]},set_color:{canonicalArgs:["id","color"]},get_x2:{canonicalArgs:["id"]},get_y1:{canonicalArgs:["id"]},get_y2:{canonicalArgs:["id"]}},constants:[{name:"style_solid",value:"solid"},{name:"style_dashed",value:"dashed"},{name:"style_dotted",value:"dotted"},{name:"style_arrow_left",value:"arrow_left"},{name:"style_arrow_right",value:"arrow_right"},{name:"style_arrow_both",value:"arrow_both"}]},label:{name:"label",functions:{new:{canonicalArgs:ye,handleFields:{x:"x",y:"y",text:"text",xloc:"xloc",yloc:"yloc",color:"color",style:"style",textcolor:"textcolor",size:"size",textalign:"textalign",tooltip:"tooltip",text_font_family:"text_font_family",force_overlay:"force_overlay",text_formatting:"text_formatting"},visualEventArgs:ye},delete:{canonicalArgs:["id"]},set_text:{canonicalArgs:["id","text"]},get_text:{canonicalArgs:["id"]},set_tooltip:{canonicalArgs:["id","tooltip"]},set_textcolor:{canonicalArgs:["id","color"]},set_style:{canonicalArgs:["id","style"]},set_xy:{canonicalArgs:["id","x","y"]},set_x:{canonicalArgs:["id","x"]},set_y:{canonicalArgs:["id","y"]},get_y:{canonicalArgs:["id"]}},constants:[{name:"style_none",value:"none"},{name:"style_xcross",value:"xcross"},{name:"style_cross",value:"cross"},{name:"style_triangleup",value:"triangleup"},{name:"style_triangledown",value:"triangledown"},{name:"style_flag",value:"flag"},{name:"style_circle",value:"circle"},{name:"style_arrowup",value:"arrowup"},{name:"style_arrowdown",value:"arrowdown"},{name:"style_square",value:"square"},{name:"style_diamond",value:"diamond"},{name:"style_label_up",value:"label_up"},{name:"style_label_down",value:"label_down"},{name:"style_label_left",value:"label_left"},{name:"style_label_right",value:"label_right"},{name:"style_label_lower_left",value:"label_lower_left"},{name:"style_label_lower_right",value:"label_lower_right"},{name:"style_label_upper_left",value:"label_upper_left"},{name:"style_label_upper_right",value:"label_upper_right"},{name:"style_label_center",value:"label_center"}]},linefill:{name:"linefill",functions:{new:{canonicalArgs:_e,handleFields:{line1:"line1",line2:"line2",color:"color"},visualEventArgs:_e},delete:{canonicalArgs:["id"]},set_color:{canonicalArgs:["id","color"]},get_line1:{canonicalArgs:["id"]},get_line2:{canonicalArgs:["id"]}},constants:[]},table:{name:"table",functions:{new:{canonicalArgs:be,handleFields:{position:"position",columns:"columns",rows:"rows",bgcolor:"bgcolor",frame_color:"frame_color",frame_width:"frame_width",border_color:"border_color",border_width:"border_width",force_overlay:"force_overlay"},visualEventArgs:be},cell:{canonicalArgs:Ne,visualEventArgs:Ne},clear:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]},merge_cells:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]}},constants:[]}};function vt(e){return Nt[e]}function xt(e,t){return vt(e)?.functions[t]}var ve=new Map;function St(){let e=[Ae,Se,Ee,bt,we];for(let t of e)for(let[s,o]of Object.entries(t))ve.has(s)||ve.set(s,o)}St();var wt={"box.new":{colors:["border_color","bgcolor"],linewidth:"border_width"},"label.new":{colors:["color","textcolor"]},"line.new":{colors:["color"],linewidth:"width"},"linefill.new":{colors:["color"]},"table.cell":{colors:["text_color","bgcolor"]}};function At(){let e={};for(let[t,s]of Object.entries(wt)){let[o,d]=t.split("."),m=o&&d?xt(o,d)?.visualEventArgs:void 0;if(!m)continue;let f=s.colors.map(M=>m.indexOf(M)).filter(M=>M>=0),w=s.linewidth===void 0?null:m.indexOf(s.linewidth);e[t]={colorIndices:f,linewidthIndex:typeof w=="number"&&w>=0?w:null}}return e}var Et=At(),Wt=`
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

const __DRAWING_VISUAL_STYLE_SLOTS = ${JSON.stringify(Et)};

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
`;var n=(function(e){return e.IDENTIFIER="IDENTIFIER",e.NUMBER="NUMBER",e.STRING="STRING",e.BOOLEAN="BOOLEAN",e.COLOR="COLOR",e.NA="NA",e.KEYWORD="KEYWORD",e.OPERATOR="OPERATOR",e.LPAREN="LPAREN",e.RPAREN="RPAREN",e.LBRACKET="LBRACKET",e.RBRACKET="RBRACKET",e.LBRACE="LBRACE",e.RBRACE="RBRACE",e.COMMA="COMMA",e.DOT="DOT",e.COLON="COLON",e.NEWLINE="NEWLINE",e.INDENT="INDENT",e.DEDENT="DEDENT",e.EOF="EOF",e})({}),kt=new Set(["if","else","for","while","do","switch","var","varip","const","let","return","break","continue","export","import","type","method","in"]),ke=["==","!=",">=","<=","=>",":=","+=","-=","*=","/=","%=","and","or","not","?",":","+","-","*","/","%",">","<","="],It=ke.filter(e=>!/[a-z]/.test(e)).sort((e,t)=>t.length-e.length),Ct=class{constructor(e){this.pos=0,this.line=1,this.column=1,this.indentStack=[0],this.tokens=[],this.bracketDepth=0,this.code=e.replace(/\r\n/g,`
`)}tokenize(){for(;this.pos<this.code.length;){let e=this.code[this.pos];if(e===`
`){this.handleNewline();continue}if(/\s/.test(e)){this.advance();continue}if(e==="/"){if(this.peek()==="/"&&!this.code.slice(this.pos).startsWith("//version")){this.skipLineComment();continue}if(this.peek()==="*"){this.skipBlockComment();continue}}if(/\d/.test(e)||e==="."&&/\d/.test(this.peek())){this.readNumber();continue}if(e==='"'||e==="'"){this.readString(e);continue}if(/[a-zA-Z_]/.test(e)){this.readIdentifier();continue}if(e==="#"&&/[0-9A-Fa-f]/.test(this.peek())){this.readColor();continue}if(!this.handlePunctuation(e)&&!this.handleOperator())throw new Error(`Unexpected character: '${e}' at ${this.line}:${this.column}`)}for(;this.indentStack.length>1;)this.indentStack.pop(),this.addToken(n.DEDENT,"",0);return this.addToken(n.EOF,"",0),this.tokens}advance(e=1){for(let t=0;t<e;t++)this.code[this.pos]===`
`?(this.line++,this.column=1):this.column++,this.pos++}peek(e=1){return this.code[this.pos+e]||""}addToken(e,t,s){this.tokens.push({type:e,value:t,line:this.line,column:this.column,start:this.pos,end:this.pos+s})}lastTokenIsContinuationCue(){if(this.tokens.length===0)return!1;let e=this.tokens[this.tokens.length-1];return e.type===n.COMMA||e.type===n.COLON?!0:!(e.type!==n.OPERATOR||e.value==="=>")}nextLineStartsWithContinuationCue(){let e=this.pos+1;for(;e<this.code.length&&(this.code[e]===" "||this.code[e]==="	");)e++;if(e>=this.code.length||this.code[e]===`
`||this.code[e]==="/"&&this.code[e+1]==="/")return!1;let t=this.code[e];if(t==="+"||t==="*"||t==="/"||t==="%")return!0;if(this.code.startsWith("and",e)){let s=this.code[e+3]||"";return!/[a-zA-Z0-9_]/.test(s)}if(this.code.startsWith("or",e)){let s=this.code[e+2]||"";return!/[a-zA-Z0-9_]/.test(s)}return!1}handleNewline(){if(this.bracketDepth>0||this.lastTokenIsContinuationCue()||this.nextLineStartsWithContinuationCue()){for(this.advance();this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)this.advance();return}this.addToken(n.NEWLINE,`
`,1),this.advance();let e=0;for(;this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)e+=this.code[this.pos]==="	"?4:1,this.advance();if(this.pos>=this.code.length||this.code[this.pos]===`
`||this.code[this.pos]==="/"&&this.peek()==="/")return;let t=this.indentStack[this.indentStack.length-1];if(e>t)this.indentStack.push(e),this.addToken(n.INDENT,"",0);else if(e<t){for(;this.indentStack.length>1&&e<this.indentStack[this.indentStack.length-1];)this.indentStack.pop(),this.addToken(n.DEDENT,"",0);if(e!==this.indentStack[this.indentStack.length-1])throw new Error(`Indentation error at ${this.line}:${this.column}. Expected ${this.indentStack[this.indentStack.length-1]}, got ${e}`)}}skipLineComment(){for(;this.pos<this.code.length&&this.code[this.pos]!==`
`;)this.pos++}skipBlockComment(){this.advance(),this.advance();let e=1;for(;this.pos<this.code.length&&e>0;)this.code[this.pos]==="/"&&this.peek()==="*"?(e++,this.advance(),this.advance()):this.code[this.pos]==="*"&&this.peek()==="/"?(e--,this.advance(),this.advance()):this.code[this.pos]===`
`?(this.line++,this.column=1,this.pos++):this.advance();if(e>0)throw new Error(`Unterminated block comment at ${this.line}:${this.column}`)}readNumber(){let e="",t=!1,s=this.pos;for(;this.pos<this.code.length&&(/\d/.test(this.code[this.pos])||this.code[this.pos]===".");){if(this.code[this.pos]==="."){if(t)break;t=!0}e+=this.code[this.pos],this.advance()}if(this.code[this.pos]==="e"||this.code[this.pos]==="E")for(e+=this.code[this.pos],this.advance(),(this.code[this.pos]==="+"||this.code[this.pos]==="-")&&(e+=this.code[this.pos],this.advance());this.pos<this.code.length&&/\d/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:n.NUMBER,value:e,line:this.line,column:this.column-e.length,start:s,end:this.pos})}readString(e){let t="",s=this.pos,o=this.line,d=this.column;for(this.advance();this.pos<this.code.length&&this.code[this.pos]!==e;){if(this.code[this.pos]===`
`)throw new Error(`Unterminated string literal at ${o}:${d}. String contains unescaped newline.`);if(this.code[this.pos]==="\\"){if(this.advance(),this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${o}:${d}. Unexpected end of input after escape character.`);let m=this.code[this.pos];switch(m){case"n":t+=`
`;break;case"t":t+="	";break;case"r":t+="\r";break;case"\\":t+="\\";break;case'"':t+='"';break;case"'":t+="'";break;case"0":t+="\0";break;case"b":t+="\b";break;case"f":t+="\f";break;case"v":t+="\v";break;case"u":if(this.pos+4<this.code.length){let f=this.code.slice(this.pos+1,this.pos+5);/^[0-9A-Fa-f]{4}$/.test(f)?(t+=String.fromCharCode(Number.parseInt(f,16)),this.advance(),this.advance(),this.advance(),this.advance()):t+="\\u"}else t+="\\u";break;case"x":if(this.pos+2<this.code.length){let f=this.code.slice(this.pos+1,this.pos+3);/^[0-9A-Fa-f]{2}$/.test(f)?(t+=String.fromCharCode(Number.parseInt(f,16)),this.advance(),this.advance()):t+="\\x"}else t+="\\x";break;default:t+=m}}else t+=this.code[this.pos];this.advance()}if(this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${o}:${d}. Missing closing quote.`);this.advance(),this.tokens.push({type:n.STRING,value:t,line:this.line,column:this.column-t.length-2,start:s,end:this.pos})}readIdentifier(){let e="",t=this.pos;for(;this.pos<this.code.length&&/[a-zA-Z0-9_]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();if(e==="true"||e==="false")this.tokens.push({type:n.BOOLEAN,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos});else if(e==="na"){let s=this.pos;for(;s<this.code.length&&(this.code[s]===" "||this.code[s]==="	");)s++;let o=this.code[s]==="(";this.tokens.push({type:o?n.IDENTIFIER:n.NA,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}else kt.has(e)||ke.includes(e)?["and","or","not"].includes(e)?this.tokens.push({type:n.OPERATOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:n.KEYWORD,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:n.IDENTIFIER,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}readColor(){let e="#",t=this.pos;for(this.advance();this.pos<this.code.length&&/[0-9A-Fa-f]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:n.COLOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}handlePunctuation(e){if(e===":"&&this.peek()==="=")return!1;let t={"(":n.LPAREN,")":n.RPAREN,"[":n.LBRACKET,"]":n.RBRACKET,"{":n.LBRACE,"}":n.RBRACE,",":n.COMMA,":":n.COLON,".":n.DOT};return t[e]?(e==="("||e==="["||e==="{"?this.bracketDepth++:(e===")"||e==="]"||e==="}")&&this.bracketDepth>0&&this.bracketDepth--,this.addToken(t[e],e,1),this.advance(),!0):!1}handleOperator(){for(let e of It)if(this.code.slice(this.pos,this.pos+e.length)===e)return this.addToken(n.OPERATOR,e,e.length),this.advance(e.length),!0;return!1}},oe=class extends Error{constructor(e,t,s,o){super(`[line ${t}:${s}] Error at '${o}': ${e}`),this.name="ParseError",this.line=t,this.column=s,this.tokenValue=o}},Mt=1e5,xe=["int","float","bool","string","color","line","label","box","table","array","map","matrix"],Tt=class{constructor(e){if(this.current=0,this.errors=[],this.recursionDepth=0,e.length>1e5)throw new Error(`Input too large: ${e.length} tokens exceeds maximum of ${Mt}`);this.tokens=e}match(...e){for(let t of e)if(this.check(t))return this.advance(),!0;return!1}matchOperator(...e){return(this.check(n.OPERATOR)||this.check(n.KEYWORD))&&e.includes(this.peek().value)?(this.advance(),!0):!1}check(e){return this.isAtEnd()?!1:this.peek().type===e}advance(){return this.isAtEnd()||this.current++,this.previous()}isAtEnd(){return this.peek().type===n.EOF}peek(){return this.tokens[this.current]}peekNext(){return this.tokens[this.current+1]}previous(){return this.tokens[this.current-1]}consume(e,t){if(this.check(e))return this.advance();throw this.error(this.peek(),t)}error(e,t){return new oe(t,e.line,e.column,e.value)}synchronize(){for(this.advance();!this.isAtEnd();){if(this.previous().type===n.NEWLINE)return;switch(this.peek().type){case n.KEYWORD:case n.RBRACE:case n.RPAREN:case n.RBRACKET:return}this.advance()}}checkTypeAnnotation(){if(!this.check(n.IDENTIFIER))return!1;let e=this.peek().value;return xe.includes(e)}checkTypeAnnotationWithToken(e){return xe.includes(e.value)}withLocation(e,t,s){let o=s||this.previous();return{...e,start:t.start,end:o.end,loc:{start:{line:t.line,column:t.column},end:{line:o.line,column:o.column}}}}},$t=class extends Tt{parseExpression(){if(this.recursionDepth++,this.recursionDepth>500)throw this.error(this.peek(),"Maximum recursion depth (500) exceeded. Expression is too deeply nested.");try{return this.parseTernary()}finally{this.recursionDepth--}}parseTernary(){let e=this.parseLogicalOr();if(this.check(n.OPERATOR)&&this.peek().value==="?"){this.advance();let t=this.parseExpression();if(!this.match(n.COLON))throw this.error(this.peek(),"Expected : in ternary.");return{type:"ConditionalExpression",test:e,consequent:t,alternate:this.parseExpression()}}return e}parseLogicalOr(){let e=this.parseLogicalAnd();for(;this.matchOperator("or");){let s=this.parseLogicalAnd();e={type:"BinaryExpression",operator:"or",left:e,right:s}}return e}parseLogicalAnd(){let e=this.parseEquality();for(;this.matchOperator("and");){let s=this.parseEquality();e={type:"BinaryExpression",operator:"and",left:e,right:s}}return e}parseEquality(){let e=this.parseComparison();for(;this.matchOperator("==","!=");){let t=this.previous().value,s=this.parseComparison();e={type:"BinaryExpression",operator:t,left:e,right:s}}return e}parseComparison(){let e=this.parseTerm();for(;this.matchOperator(">","<",">=","<=");){let t=this.previous().value,s=this.parseTerm();e={type:"BinaryExpression",operator:t,left:e,right:s}}return e}parseTerm(){let e=this.parseFactor();for(;this.matchOperator("+","-");){let t=this.previous().value,s=this.parseFactor();e={type:"BinaryExpression",operator:t,left:e,right:s}}return e}parseFactor(){let e=this.parseUnary();for(;this.matchOperator("*","/","%");){let t=this.previous().value,s=this.parseUnary();e={type:"BinaryExpression",operator:t,left:e,right:s}}return e}parseUnary(){return this.matchOperator("not","-","+")?{type:"UnaryExpression",operator:this.previous().value,argument:this.parseUnary(),prefix:!0}:this.parseCallOrMember()}parseCallOrMember(){let e=this.parsePrimary();for(;;)if(this.match(n.LPAREN))e=this.finishCall(e);else if(this.match(n.DOT)){let t=this.consumeIdentifierLike("Expected property name after .");e={type:"MemberExpression",object:e,property:{type:"Identifier",name:t.value},computed:!1}}else if(this.match(n.LBRACKET)){let t=this.parseExpression();this.consume(n.RBRACKET,"Expected ]"),e={type:"MemberExpression",object:e,property:t,computed:!0}}else if(this.isGenericCallStart()){this.advance();let t=[];do t.push(this.parseTypeAnnotation());while(this.match(n.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.");if(this.check(n.LPAREN))this.advance(),e=this.finishCall(e,t);else throw this.error(this.peek(),"Expected ( after generic arguments.")}else break;return e}finishCall(e,t){let s=[];if(!this.check(n.RPAREN))do if((this.check(n.IDENTIFIER)||this.check(n.KEYWORD))&&this.peekNext()?.value==="="){let o=this.consumeIdentifierLike("Expected argument name.").value;this.advance();let d=this.parseExpression();s.push({type:"AssignmentExpression",operator:"=",left:{type:"Identifier",name:o},right:d})}else s.push(this.parseExpression());while(this.match(n.COMMA));return this.consume(n.RPAREN,"Expected ) after arguments."),{type:"CallExpression",callee:e,arguments:s,typeArguments:t}}consumeIdentifierLike(e){if(this.check(n.IDENTIFIER)||this.check(n.KEYWORD))return this.advance();throw this.error(this.peek(),e)}isGenericCallStart(){if(!(this.check(n.OPERATOR)&&this.peek().value==="<"))return!1;let e=this.current,t=0;for(;e<this.tokens.length;){let s=this.tokens[e];if(s.type===n.OPERATOR&&s.value==="<"){t++,e++;continue}if(s.type===n.OPERATOR&&s.value===">"){if(t--,t===0)return this.tokens[e+1]?.type===n.LPAREN;if(t<0)return!1;e++;continue}if(t>0&&!(s.type===n.IDENTIFIER||s.type===n.KEYWORD||s.type===n.COMMA||s.type===n.LBRACKET||s.type===n.RBRACKET))return!1;e++}return!1}},Rt=class extends $t{parse(){return this.parseWithErrors().program}parseWithErrors(){this.errors=[];let e=[],t=5;for(;!this.isAtEnd();)if(!this.match(n.NEWLINE))try{let s=this.parseStatement();s&&e.push(s)}catch(s){if(s instanceof oe)this.errors.push(s);else if(s instanceof Error){let o=this.peek();this.errors.push(new oe(s.message,o.line,o.column,o.value))}this.synchronize()}return{program:{type:"Program",body:e,version:t},errors:this.errors,hasErrors:this.errors.length>0}}getErrors(){return[...this.errors]}parseStatement(){if(this.match(n.KEYWORD)){let t=this.previous().value;switch(t){case"if":return this.parseIfStatement();case"for":return this.parseForStatement();case"while":return this.parseWhileStatement();case"return":return this.parseReturnStatement();case"break":return{type:"BreakStatement"};case"continue":return{type:"ContinueStatement"};case"var":case"varip":case"const":case"let":return this.parseQualifiedDeclarationList(t);case"switch":return this.parseSwitchStatement();case"type":return this.parseTypeDefinition();case"import":return this.parseImportStatement();case"export":return this.parseExportDeclaration();case"method":return this.parseMethodDeclaration()}this.current--}if(this.check(n.IDENTIFIER)&&this.peekNext()?.type===n.LPAREN&&this.isFunctionDeclaration())return this.parseFunctionDeclaration();if(this.check(n.IDENTIFIER)||this.check(n.LBRACKET)||this.checkTypeAnnotation()){let t=this.current;try{let s=this.parseVariableOrAssignment();if(!this.check(n.COMMA))return s;let o=[s];for(;this.match(n.COMMA);)o.push(this.parseVariableOrAssignment());return{type:"BlockStatement",body:o}}catch(s){if(!(s instanceof oe))throw s;this.current=t}}let e=this.parseExpression();if(this.check(n.COMMA)){let t=[{type:"ExpressionStatement",expression:e}];for(;this.match(n.COMMA);)t.push({type:"ExpressionStatement",expression:this.parseExpression()});if(this.match(n.NEWLINE)||this.check(n.DEDENT)||this.isAtEnd())return{type:"BlockStatement",body:t};throw this.error(this.peek(),"Expected newline after statement.")}if(this.match(n.NEWLINE)||this.check(n.DEDENT)||this.isAtEnd())return{type:"ExpressionStatement",expression:e};throw this.error(this.peek(),"Expected newline after statement.")}parseBlock(){for(;this.match(n.NEWLINE););this.consume(n.INDENT,"Expected indentation for block.");let e=[];for(;!this.check(n.DEDENT)&&!this.isAtEnd();){if(this.match(n.NEWLINE))continue;let t=this.parseStatement();t&&e.push(t)}return this.consume(n.DEDENT,"Expected end of block (dedent)."),{type:"BlockStatement",body:e}}parseIfStatement(){let e=this.parseExpression(),t;this.check(n.NEWLINE)?(this.advance(),t=this.parseBlock()):t=this.parseBlock();let s;return this.check(n.KEYWORD)&&this.peek().value==="else"&&(this.advance(),this.check(n.NEWLINE)?(this.advance(),s=this.parseBlock()):this.check(n.KEYWORD)&&this.peek().value==="if"?(this.advance(),s=this.parseIfStatement()):s=this.parseBlock()),{type:"IfStatement",test:e,consequent:t,alternate:s}}parseWhileStatement(){let e=this.parseExpression();return this.match(n.NEWLINE)?{type:"WhileStatement",test:e,body:this.parseBlock()}:{type:"WhileStatement",test:e,body:this.parseBlock()}}parseForStatement(){let e;if(this.match(n.LBRACKET)){let s=[];do{let m=this.consume(n.IDENTIFIER,"Expected identifier in tuple.").value;s.push({type:"Identifier",name:m})}while(this.match(n.COMMA));if(this.consume(n.RBRACKET,"Expected ]"),e=s,this.check(n.KEYWORD)&&this.peek().value==="in")this.advance();else throw this.error(this.peek(),'Expected "in" after tuple in for loop.');let o=this.parseExpression(),d;if(this.match(n.NEWLINE))d=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:e,right:o,body:d}}let t={type:"Identifier",name:this.consume(n.IDENTIFIER,"Expected variable name after for.").value};if(this.check(n.KEYWORD)&&this.peek().value==="in"){this.advance();let s=this.parseExpression(),o;if(this.match(n.NEWLINE))o=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:t,right:s,body:o}}if(this.check(n.OPERATOR)&&this.peek().value==="="){this.advance();let s=this.parseExpression(),o=this.consume(n.IDENTIFIER,'Expected "to" in for loop.');if(o.value!=="to")throw this.error(o,'Expected "to".');let d=this.parseExpression(),m;if(this.check(n.IDENTIFIER)&&this.peek().value==="by"&&(this.advance(),m=this.parseExpression()),this.match(n.NEWLINE)){let f=this.parseBlock();return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:t,right:s},test:{type:"BinaryExpression",operator:"<=",left:t,right:d},update:m,body:f}}throw this.error(this.peek(),"Expected newline before loop body.")}throw this.error(this.peek(),'Expected "=" or "in" in for loop.')}parseReturnStatement(){return this.check(n.NEWLINE)?{type:"ReturnStatement"}:{type:"ReturnStatement",argument:this.parseExpression()}}parseSwitchStatement(){let e;this.match(n.NEWLINE)||(e=this.parseExpression(),this.consume(n.NEWLINE,"Expected newline after switch discriminant.")),this.consume(n.INDENT,"Expected indentation for switch body.");let t=[];for(;!this.check(n.DEDENT)&&!this.isAtEnd();){if(this.match(n.NEWLINE))continue;let s=null;if(this.check(n.OPERATOR)&&this.peek().value==="=>")this.advance(),s=null;else{s=this.parseExpression();let d=this.consume(n.OPERATOR,"Expected => in switch case.");if(d.value!=="=>")throw this.error(d,"Expected =>")}let o;this.match(n.NEWLINE)?o=this.parseBlock():o=this.parseExpression(),t.push({type:"SwitchCase",test:s,consequent:o}),this.match(n.NEWLINE)}return this.consume(n.DEDENT,"Expected dedent after switch."),{type:"SwitchStatement",discriminant:e,cases:t}}parseTypeDefinition(){let e=this.consume(n.IDENTIFIER,"Expected type name.").value;this.consume(n.NEWLINE,"Expected newline after type name."),this.consume(n.INDENT,"Expected indentation for type fields.");let t=[];for(;!this.check(n.DEDENT)&&!this.isAtEnd();){if(this.match(n.NEWLINE))continue;let s;if(this.checkTypeAnnotation())s=this.parseTypeAnnotation();else if(this.isUserTypeFieldPrefix())for(this.advance();this.check(n.LBRACKET)&&this.peekNext()?.type===n.RBRACKET;)this.advance(),this.advance();let o=this.consume(n.IDENTIFIER,"Expected field name.").value,d=null;this.check(n.OPERATOR)&&this.peek().value==="="&&(this.advance(),d=this.parseExpression()),t.push({type:"VariableDeclaration",id:{type:"Identifier",name:o},init:d,kind:"let",typeAnnotation:s}),this.match(n.NEWLINE)}return this.consume(n.DEDENT,"Expected dedent after type definition."),{type:"TypeDefinition",name:e,fields:t}}parseFunctionDeclaration(){let e=this.consume(n.IDENTIFIER,"Expected function name.").value;this.consume(n.LPAREN,"Expected ( after function name.");let t=[];if(!this.check(n.RPAREN))do{let d;if(this.check(n.IDENTIFIER)){let f=this.peekNext();if((f?.type===n.IDENTIFIER||f?.value==="<"||this.checkTypeAnnotation())&&(this.checkTypeAnnotation()||f?.type===n.IDENTIFIER&&!["=",",",")"].includes(f.value)))try{let w=this.current;d=this.parseTypeAnnotation(),this.check(n.IDENTIFIER)||(this.current=w,d=void 0)}catch{d=void 0}}let m=this.consume(n.IDENTIFIER,"Expected parameter name.").value;t.push({type:"Identifier",name:m,typeAnnotation:d}),this.check(n.OPERATOR)&&this.peek().value==="="&&(this.advance(),this.parseExpression())}while(this.match(n.COMMA));this.consume(n.RPAREN,"Expected ) after parameters.");let s=this.consume(n.OPERATOR,"Expected =>");if(s.value!=="=>")throw this.error(s,"Expected => in function declaration.");let o;return this.match(n.NEWLINE)?o=this.parseBlock():o=this.parseExpression(),{type:"FunctionDeclaration",id:{type:"Identifier",name:e},params:t,body:o}}isUserTypeFieldPrefix(){if(!this.check(n.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===n.LBRACKET&&this.tokens[e+1]?.type===n.RBRACKET;)e+=2;return this.tokens[e]?.type===n.IDENTIFIER}isUserTypePrefix(){if(!this.check(n.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===n.LBRACKET&&this.tokens[e+1]?.type===n.RBRACKET;)e+=2;if(this.tokens[e]?.type!==n.IDENTIFIER)return!1;let t=this.tokens[e+1];return!t||t.type!==n.OPERATOR?!1:["=",":=","+=","-=","*=","/=","%="].includes(t.value)}parseVariableOrAssignment(){let e=this.tryParseLeadingTypeAnnotation(),t;if(this.match(n.LBRACKET)){let f=[];do{let w=this.consume(n.IDENTIFIER,"Expected identifier in tuple.").value;f.push({type:"Identifier",name:w})}while(this.match(n.COMMA));this.consume(n.RBRACKET,"Expected ]"),t=f}else{let f={type:"Identifier",name:this.consume(n.IDENTIFIER,"Expected identifier.").value};for(;this.match(n.DOT);){let w=this.consumeIdentifierLike("Expected property name after .").value;f={type:"MemberExpression",object:f,property:{type:"Identifier",name:w},computed:!1}}t=f}let s=this.consume(n.OPERATOR,"Expected = or :="),o=s.value,d=new Set(["+=","-=","*=","/=","%="]);if(o!=="="&&o!==":="&&!d.has(o))throw this.error(s,"Expected = or := in assignment.");let m=this.parseExpression();if(o===":="||d.has(o)||o==="="&&!Array.isArray(t)&&t.type==="MemberExpression")return{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:o===":="?":=":o==="="?"=":o,left:t,right:m}};if(!Array.isArray(t)&&t.type==="MemberExpression")throw this.error(this.peek(),"Invalid variable declaration with member expression.");return{type:"VariableDeclaration",id:t,init:m,kind:"let",typeAnnotation:e}}parseVariableDeclaration(e){let t=this.tryParseLeadingTypeAnnotation(),s=this.consume(n.IDENTIFIER,"Expected variable name.").value;this.consume(n.OPERATOR,"Expected =");let o=this.parseExpression();return{type:"VariableDeclaration",id:{type:"Identifier",name:s},init:o,kind:e,typeAnnotation:t}}parseQualifiedDeclarationList(e){let t=this.parseVariableDeclaration(e);if(!this.check(n.COMMA))return t;let s=[t];for(;this.match(n.COMMA);){let o=e;this.check(n.KEYWORD)&&["var","varip","const","let"].includes(this.peek().value)&&(o=this.advance().value),s.push(this.parseQualifiedListItem(o))}return{type:"BlockStatement",body:s}}parseQualifiedListItem(e){let t=this.tryParseLeadingTypeAnnotation(),s=this.consume(n.IDENTIFIER,"Expected variable name.").value,o=this.consume(n.OPERATOR,"Expected = or :="),d=o.value,m=new Set(["+=","-=","*=","/=","%="]);if(d!=="="&&d!==":="&&!m.has(d))throw this.error(o,"Expected = or := in assignment.");let f=this.parseExpression();return d===":="||m.has(d)?{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:d===":="?":=":d,left:{type:"Identifier",name:s},right:f}}:{type:"VariableDeclaration",id:{type:"Identifier",name:s},init:f,kind:e,typeAnnotation:t}}parseImportStatement(){let e=this.consume(n.STRING,"Expected library path string.").value,t;return(this.check(n.KEYWORD)||this.check(n.IDENTIFIER))&&this.peek().value==="as"&&(this.advance(),t=this.consume(n.IDENTIFIER,"Expected alias name.").value),{type:"ImportStatement",source:e,as:t}}parseExportDeclaration(){if(this.check(n.KEYWORD)){let e=this.peek().value;if(e==="type"){this.advance();let t=this.parseTypeDefinition();return t.export=!0,t}if(["var","varip","const","let"].includes(e)){this.advance();let t=this.parseVariableDeclaration(e);return t.export=!0,t}if(e==="method"){this.advance();let t=this.parseMethodDeclaration();return t.export=!0,t}}if(this.check(n.IDENTIFIER)&&this.peekNext()?.type===n.LPAREN&&this.isFunctionDeclaration()){let e=this.parseFunctionDeclaration();return e.export=!0,e}throw this.error(this.peek(),"Unexpected export target.")}parseMethodDeclaration(){let e=this.parseFunctionDeclaration();return e.isMethod=!0,e}parseTypeAnnotation(){let e=this.consume(n.IDENTIFIER,"Expected type name.").value,t;if(this.matchOperator("<")){t=[];do t.push(this.parseTypeAnnotation());while(this.match(n.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.")}for(;this.check(n.LBRACKET)&&this.peekNext()?.type===n.RBRACKET;)this.advance(),this.advance();return{type:"TypeAnnotation",name:e,arguments:t}}tryParseLeadingTypeAnnotation(){if(!this.checkTypeAnnotation()&&!this.isUserTypePrefix())return;let e=this.current;try{let t=this.parseTypeAnnotation();if(!this.check(n.IDENTIFIER)){this.current=e;return}return t}catch{this.current=e;return}}parsePrimary(){if(this.check(n.KEYWORD)&&this.peek().value==="if")return this.advance(),this.parseIfExpression();if(this.check(n.KEYWORD)&&this.peek().value==="switch"){this.advance();let e=this.parseSwitchStatement();return{type:"SwitchExpression",discriminant:e.discriminant,cases:e.cases}}if(this.match(n.NUMBER)){let e=this.previous();return this.withLocation({type:"Literal",value:Number(e.value),raw:e.value,kind:"number"},e)}if(this.match(n.STRING)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"string"},e)}if(this.match(n.BOOLEAN)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value==="true",raw:e.value,kind:"boolean"},e)}if(this.match(n.NA)){let e=this.previous();return this.withLocation({type:"Literal",value:null,raw:"na",kind:"na"},e)}if(this.match(n.COLOR)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"color"},e)}if(this.match(n.IDENTIFIER)){let e=this.previous();return this.withLocation({type:"Identifier",name:e.value},e)}if(this.match(n.LPAREN)){let e=this.parseExpression();return this.consume(n.RPAREN,"Expected ) after expression."),e}if(this.match(n.LBRACKET)){let e=this.previous(),t=[];if(!this.check(n.RBRACKET))do t.push(this.parseExpression());while(this.match(n.COMMA));return this.consume(n.RBRACKET,"Expected ] after array elements."),this.withLocation({type:"ArrayExpression",elements:t},e)}throw this.error(this.peek(),"Expect expression.")}parseIfExpression(){let e=[],t=this.parseExpression(),s=this.parseIfExpressionConsequent();for(e.push({type:"SwitchCase",test:t,consequent:s});this.check(n.KEYWORD)&&this.peek().value==="else";){if(this.advance(),this.check(n.KEYWORD)&&this.peek().value==="if"){this.advance();let d=this.parseExpression(),m=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:d,consequent:m});continue}let o=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:null,consequent:o});break}return{type:"SwitchExpression",discriminant:void 0,cases:e}}parseIfExpressionConsequent(){return this.match(n.NEWLINE)?this.parseBlock():this.parseExpression()}isFunctionDeclaration(){let e=this.current+1;if(this.tokens[e].type!==n.LPAREN)return!1;for(;e<this.tokens.length&&this.tokens[e].type!==n.RPAREN;)e++;return e>=this.tokens.length?!1:(e++,this.tokens[e]?.value==="=>")}};var Ie=1e6;function Ce(e){if(e.length>1e6)throw new Error(`Input too large: ${e.length} characters exceeds maximum of ${Ie}`)}function ne(e){return Ce(e),new Rt(new Ct(e).tokenize()).parse()}var q=()=>{throw Error("Unsupported or invalid Pine subset syntax")},Lt=new Map([["or",1],["and",2],["==",3],["!=",3],[">",4],["<",4],[">=",4],["<=",4],["+",5],["-",5],["*",6],["/",6],["%",6]]),Y=e=>({type:"Identifier",name:e}),le=(e,t)=>({type:"Literal",value:e,kind:t}),me=/[ \t]+|\/\/[^\n]*|\n|[A-Za-z_][A-Za-z0-9_]*|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|"(?:[^"\\\n]|\\["\\])*"|'(?:[^'\\\n]|\\['\\])*'|=>|:=|==|!=|>=|<=|[()+*/%.,?=:<>\[\]-]/gy;function Pt(e){let t=0,s=!0,o=0,d=[];for(;t<e.length;){me.lastIndex=t;let m=me.exec(e);m||q();let f=m[0];if(t=me.lastIndex,/^[ \t]/.test(f)){s&&(o+=f.replace(/\t/g,"    ").length);continue}if(!f.startsWith("//")){if(f===`
`){d.push(f),s=!0,o=0;continue}s&&(o&&d.push("INDENT:"+o),s=!1),d.push(f),d.length>4096&&q()}}return d}function Bt(e){let t=Pt(e),s=[],o=0,d=0,m=()=>t[o],f=()=>t[o++],w=g=>m()===g&&(++o,!0),M=g=>{w(g)||q()},B=g=>typeof g=="string"&&/^[A-Za-z_][A-Za-z0-9_]*$/.test(g)&&!["if","for","while","switch","var","varip","let","const","import","export","type","method","return","and","or","not","true","false","na"].includes(g);function K(){let g=f();if(g==="("){let E=N();return M(")"),E}if(["not","+","-"].includes(g))return{type:"UnaryExpression",operator:g,argument:N(7),prefix:!0};if(g==="true"||g==="false")return le(g==="true","boolean");if(g==="na"&&m()!=="(")return le(null,"na");if(g==="na"&&m()==="(")return Y(g);if(typeof g=="string"&&/^(?:\d|\.\d)/.test(g)){let E=Number(g);return Number.isFinite(E)||q(),le(E,"number")}if(typeof g=="string"&&/^["']/.test(g))return le(g.slice(1,-1).replace(/\\(["'\\])/g,"$1"),"string");if(B(g))return Y(g);q()}function N(g=0){++d>40&&q();let E=K();for(;;){if(w(".")){let W=f();B(W)||q(),E={type:"MemberExpression",object:E,property:Y(W),computed:!1};continue}if(w("[")){let W=N();M("]"),E={type:"MemberExpression",object:E,property:W,computed:!0};continue}if(w("(")){let W=[];if(!w(")"))for(;;){if(B(m())&&t[o+1]==="="){let re=Y(f());M("="),W.push({type:"AssignmentExpression",operator:"=",left:re,right:N()})}else W.push(N());if(w(")"))break;M(",")}E={type:"CallExpression",callee:E,arguments:W};continue}let L=m(),$=Lt.get(L);if($===void 0||$<g)break;f(),E={type:"BinaryExpression",operator:L,left:E,right:N($+1)}}if(g===0&&w("?")){let L=N();M(":"),E={type:"ConditionalExpression",test:E,consequent:L,alternate:N()}}return d--,E}function z(){M(`
`),f()!=="INDENT:4"&&q();let E=f();return B(E)||q(),M(":="),{type:"BlockStatement",body:[{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:":=",left:Y(E),right:N()}}]}}for(;o<t.length;)if(!w(`
`)){if(w("if")){let g=N(),E=z(),L=null;m()===`
`&&t[o+1]==="else"&&(f(),f(),L=z()),s.push({type:"IfStatement",test:g,consequent:E,...L?{alternate:L}:{}})}else if(w("for")){let g=f();B(g)||q(),M("=");let E=N();M("to");let L=N(),$=w("by")?N():null;s.push({type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:Y(g),right:E},test:{type:"BinaryExpression",operator:"<=",left:Y(g),right:L},...$?{update:$}:{},body:z()})}else if(w("[")){let g=[];do{let E=f();B(E)||q(),g.push(Y(E)),g.length>8&&q()}while(w(","));M("]"),M("="),s.push({type:"VariableDeclaration",id:g,init:N(),kind:"let"})}else if(m()==="float"&&B(t[o+1])&&t[o+2]==="="){f();let g=f();M("="),s.push({type:"VariableDeclaration",id:Y(g),init:N(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:"float"}})}else if(w("var")){let g=["float","int"].includes(m())?f():null,E=f();B(E)||q(),M("="),s.push({type:"VariableDeclaration",id:Y(E),init:N(),kind:"var",...g?{typeAnnotation:{type:"TypeAnnotation",name:g}}:{}})}else if(B(m())&&t[o+1]===":="){let g=f();M(":="),s.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:":=",left:Y(g),right:N()}})}else if(B(m())&&t[o+1]==="="){let g=f();M("="),s.push({type:"VariableDeclaration",id:Y(g),init:N(),kind:"let"})}else{let g=N();w("=>")?((g.type!=="CallExpression"||g.callee.type!=="Identifier"||g.arguments.some(E=>E.type!=="Identifier")||g.arguments.length>8)&&q(),s.push({type:"FunctionDeclaration",id:g.callee,params:g.arguments,body:N()})):s.push({type:"ExpressionStatement",expression:g})}o<t.length&&M(`
`),s.length>128&&q()}return s}function ce(e,t){let s=d=>JSON.stringify(d,(m,f)=>["loc","start","end","raw"].includes(m)?void 0:f),o=d=>Array.isArray(d)?d.map(o):d&&typeof d=="object"?Object.fromEntries(Object.keys(d).filter(m=>!["loc","start","end","raw"].includes(m)).sort().map(m=>[m,o(d[m])])):d;s(o(Bt(e)))!==s(o(t.body))&&q()}var D=Number.isFinite,Me=["open","high","low","close","volume"],x=e=>{throw Error(e)},V=e=>e?.type==="Identifier"?e.name:null,$e=e=>e?.type==="MemberExpression"&&!e.computed?V(e.object)+"."+V(e.property):null,ue=e=>V(e)||$e(e),j=e=>e?.type==="Literal"?e.value:x("Literal argument required"),Q=e=>D(e)?e:NaN,U=(e,t)=>D(e)&&D(t),de={"+":(e,t)=>U(e,t)?e+t:NaN,"-":(e,t)=>U(e,t)?e-t:NaN,"*":(e,t)=>U(e,t)?e*t:NaN,"/":(e,t)=>U(e,t)&&t!==0?e/t:NaN,"%":(e,t)=>U(e,t)&&t!==0?e%t:NaN,">":(e,t)=>U(e,t)&&e>t,"<":(e,t)=>U(e,t)&&e<t,">=":(e,t)=>U(e,t)&&e>=t,"<=":(e,t)=>U(e,t)&&e<=t,"==":(e,t)=>(U(e,t)||typeof e=="boolean"&&typeof t=="boolean")&&e===t,"!=":(e,t)=>(U(e,t)||typeof e=="boolean"&&typeof t=="boolean")&&e!==t,and:(e,t)=>Z(e)&&Z(t),or:(e,t)=>Z(e)||Z(t)};function Z(e){return typeof e!="boolean"&&x("Boolean condition required"),e}function Te(e){return(!Number.isInteger(e)||e<1||e>500)&&x("Length must be an integer between 1 and 500"),e}function X(e,t,s){let o=[],d=[],m=NaN;for(let f of e){if(D(f)){if(d.push(f),d.length>t&&d.shift(),s==="ema"&&D(m))m+=2/(t+1)*(f-m);else if(s==="rma"&&D(m))m+=(f-m)/t;else if(d.length===t){let w=d.reduce((M,B)=>M+B,0)/t;["sma","rma","ema"].includes(s)&&(m=w),s==="wma"&&(m=d.reduce((M,B,K)=>M+B*(K+1),0)/(t*(t+1)/2)),s==="stdev"&&(m=Math.sqrt(d.reduce((M,B)=>M+(B-w)**2,0)/t))}}o.push(m)}return o}var Ot=/^\/\/@version=(5|6)[ \t]*\n/;function se(e,t,{interval:s,now:o=Date.now(),alertReplay:d=!1}={}){(typeof e!="string"||e.length>16384||!Array.isArray(t)||t.length<1||t.length>2e3)&&x("Invalid input size");let m=e.replace(/\r\n?/g,`
`).trimStart(),f=Ot.exec(m);(!f||/^\s*\/\/\s*@version\b/m.test(m.slice(f[0].length)))&&x("Pine v5 or v6 required");let w=ne(m);ce(m,w),(w?.type!=="Program"||!w.body?.length||w.body.length>128)&&x("Invalid program");let M=w.body[0]?.expression;(M?.type!=="CallExpression"||V(M.callee)!=="indicator"||typeof j(M.arguments[0])!="string")&&x("Only indicator declarations are supported");for(let i of M.arguments.slice(1))(i.type!=="AssignmentExpression"||i.operator!=="="||V(i.left)!=="overlay"||typeof j(i.right)!="boolean")&&x("Unsupported indicator option");let B=t.length,K=i=>Array(B).fill(i),N=new Map;for(let i of Me)N.set(i,t.map(_=>Q(_[i])));N.set("hl2",t.map(i=>(i.high+i.low)/2)),N.set("hlc3",t.map(i=>(i.high+i.low+i.close)/3)),N.set("ohlc4",t.map(i=>(i.open+i.high+i.low+i.close)/4)),N.set("bar_index",t.map((i,_)=>_));let z=new Map,g=[],E=[],L=new Map;function $(i,_=0){(!i||_>24)&&x("Higher timeframe expression exceeds limit");let I=O=>$(O,_+1);if(i.type==="Identifier"&&[...Me,"hl2","hlc3","ohlc4","bar_index"].includes(i.name))return i.name;if(i.type==="Literal"&&D(i.value)&&typeof i.value=="number")return String(i.value);if(i.type==="UnaryExpression"&&["+","-"].includes(i.operator))return"("+i.operator+I(i.argument)+")";if(i.type==="BinaryExpression"&&["+","-","*","/","%"].includes(i.operator))return"("+I(i.left)+i.operator+I(i.right)+")";if(i.type==="MemberExpression"&&i.computed&&Number.isInteger(j(i.property))&&i.property.value>=0&&i.property.value<=2e3)return"("+I(i.object)+")["+i.property.value+"]";if(i.type==="CallExpression"&&["ta.sma","ta.ema","ta.rma","ta.wma","ta.stdev","ta.rsi","ta.change","ta.atr","ta.roc","ta.cci","ta.highest","ta.lowest","ta.stoch","math.abs","math.sqrt","math.log","nz"].includes(ue(i.callee)))return ue(i.callee)+"("+i.arguments.map(I).join(",")+")";x("Unsupported higher timeframe expression; use numeric OHLCV and supported TA")}function W(i,_){(!Number.isSafeInteger(s)||s<=0||i<=s||i%s||t.some((C,l)=>C.openTime%s||l&&C.openTime!==t[l-1].openTime+s))&&x("Higher timeframe requires aligned continuous base bars and a larger divisible interval");let I=$(_),O=i+":"+I;if(z.has(O))return z.get(O);let k=null,y=[],A=[];for(let C of t){let l=C.openTime,c=Math.floor(l/i)*i;!k||k.openTime!==c?k={openTime:c,first:l,open:C.open,high:C.high,low:C.low,close:C.close,volume:C.volume}:(k.high=Math.max(k.high,C.high),k.low=Math.min(k.low,C.low),k.close=C.close,k.volume+=C.volume),k.first===c&&l+s===c+i&&l+s<=o&&y.push({...k}),A.push(y.length-1)}let v=y.length?se("//@version="+f[1]+`
indicator("Higher context")
plot(`+I+")",y,{interval:i,now:o}).plots[0].points.map(C=>C.value===null?NaN:C.value):[],R=A.map(C=>C<0?NaN:v[C]);return z.set(O,R),R}let re=0;function H(i,{stateful:_=!0,depth:I=0,scope:O=N,funcs:k=L}={}){(!i||++re>512||I>32)&&x("Unsupported expression complexity");let y=(r,a=_)=>H(r,{stateful:a,depth:I+1,scope:O,funcs:k});if(i.type==="Literal"){if(i.kind==="na")return K(NaN);if(typeof i.value=="number"&&D(i.value)||typeof i.value=="boolean")return K(i.value);x("Unsupported literal")}if(i.type==="Identifier")return O.has(i.name)||x("Unknown identifier: "+i.name),O.get(i.name);if(i.type==="MemberExpression"&&i.computed){let r=j(i.property);(!Number.isInteger(r)||r<0||r>2e3)&&x("Only literal history offsets supported");let a=y(i.object);return a.map((p,u)=>u>=r?a[u-r]:NaN)}if(i.type==="UnaryExpression"){let r=y(i.argument);if(i.operator==="-")return r.map(a=>-Q(a));if(i.operator==="+")return r.map(Q);if(i.operator==="not")return r.map(a=>!Z(a));x("Unsupported unary operator")}if(i.type==="BinaryExpression"){Object.hasOwn(de,i.operator)||x("Unsupported operator");let r=y(i.left),a=y(i.right,!["and","or"].includes(i.operator)&&_);return r.map((p,u)=>de[i.operator](p,a[u]))}if(i.type==="ConditionalExpression"){let r=y(i.test),a=y(i.consequent,!1),p=y(i.alternate,!1);return r.map((u,h)=>Z(u)?a[h]:p[h])}i.type!=="CallExpression"&&x("Unsupported expression "+i.type);let A=ue(i.callee),v=i.arguments;if(k.has(A)){let r=k.get(A);v.length!==r.params.length&&x("Function argument count mismatch");let a=v.map(u=>y(u)),p=new Map(r.scope);return r.params.forEach((u,h)=>p.set(u,a[h])),H(r.body,{stateful:_,depth:I+1,scope:p,funcs:r.funcs})}if(A==="request.security"){let r={1:6e4,5:3e5,15:9e5,30:18e5,60:36e5,240:144e5,D:864e5,"1D":864e5};return(!_||O!==N||v.length!==3||$e(v[0])!=="syminfo.tickerid"||!Object.hasOwn(r,j(v[1])))&&x("Only same-symbol literal higher-timeframe numeric expressions with default lookahead_off are supported"),W(r[j(v[1])],v[2])}if(["input.int","input.float","input.bool"].includes(A)){let r=j(v[0]);(A==="input.bool"?typeof r!="boolean":!D(r)||A==="input.int"&&!Number.isInteger(r))&&x("Invalid input default");let a=new Set;for(let p of v.slice(1)){if(p.type==="Literal"&&typeof p.value=="string"&&!a.has("title")){a.add("title");continue}(p.type!=="AssignmentExpression"||p.operator!=="=")&&x("Unsupported input option");let u=V(p.left),h=j(p.right);(a.has(u)||!["title","minval","maxval","step"].includes(u)||(u==="title"?typeof h!="string":!D(h)))&&x("Unsupported input option"),a.add(u),(u==="minval"&&r<h||u==="maxval"&&r>h||u==="step"&&h<=0)&&x("Invalid input range")}return K(r)}if(A==="na"&&v.length===1)return y(v[0]).map(r=>typeof r=="number"&&!D(r));if(A==="nz"&&(v.length===1||v.length===2)){let r=y(v[0]),a=v.length===2?y(v[1]):K(0);return r.map((p,u)=>D(p)?p:Q(a[u]))}if(["math.abs","math.sqrt","math.log"].includes(A)&&v.length===1)return y(v[0]).map(r=>Math[A.slice(5)](Q(r)));(!A?.startsWith("ta.")||!_)&&x("Unsupported or conditionally evaluated call: "+A);let R=A.slice(3);if(["crossover","crossunder"].includes(R)&&v.length===2){let r=y(v[0]),a=y(v[1]);return r.map((p,u)=>u>0&&U(p,a[u])&&U(r[u-1],a[u-1])&&(R==="crossover"?p>a[u]&&r[u-1]<=a[u-1]:p<a[u]&&r[u-1]>=a[u-1]))}function C(r){let a=y(r),p=Te(a[0]);return a.every(u=>u===p)||x("Dynamic length unsupported"),p}if(R==="atr"&&v.length===1){let r=C(v[0]),a=t.map((p,u)=>u?Math.max(p.high-p.low,Math.abs(p.high-t[u-1].close),Math.abs(p.low-t[u-1].close)):p.high-p.low);return X(a,r,"rma")}function l(r,a,p){let u=r.findIndex(D);return u>=0&&r.slice(u).some(h=>!D(h))&&x("Window source contains internal NA"),r.map((h,S)=>{if(S+1<a)return NaN;let T=r.slice(S+1-a,S+1);return T.every(D)?p(T,S):NaN})}if(R==="stoch"&&v.length===4){let r=y(v[0]),a=y(v[1]),p=y(v[2]),u=C(v[3]),h=l(a,u,T=>Math.max(...T)),S=l(p,u,T=>Math.min(...T));return r.some(T=>!D(T))&&x("Stochastic source contains NA"),r.map((T,F)=>U(h[F],S[F])&&h[F]!==S[F]?100*(T-S[F])/(h[F]-S[F]):NaN)}(!["sma","ema","rma","wma","stdev","rsi","change","roc","cci","highest","lowest"].includes(R)||v.length!==2)&&x("Unsupported TA function: "+A);let c=y(v[0]),b=C(v[1]);if(R==="change")return c.map((r,a)=>a>=b&&U(r,c[a-b])?r-c[a-b]:NaN);if(R==="roc")return c.map((r,a)=>a>=b&&U(r,c[a-b])&&c[a-b]!==0?100*(r/c[a-b]-1):NaN);if(R==="highest"||R==="lowest")return l(c,b,r=>R==="highest"?Math.max(...r):Math.min(...r));if(R==="cci")return l(c,b,r=>{let a=r.reduce((u,h)=>u+h,0)/b,p=r.reduce((u,h)=>u+Math.abs(h-a),0)/b;return p?(r.at(-1)-a)/(.015*p):NaN});if(R==="rsi"){let r=c.findIndex(D);r>=0&&c.slice(r).some(h=>!D(h))&&x("RSI source contains internal NA");let a=c.map((h,S)=>S&&U(h,c[S-1])?h-c[S-1]:NaN),p=X(a.map(h=>Math.max(h,0)),b,"rma"),u=X(a.map(h=>Math.max(-h,0)),b,"rma");return p.map((h,S)=>U(h,u[S])?u[S]===0?h===0?NaN:100:100-100/(1+h/u[S]):NaN)}return X(c,b,R)}let ee=[],J=new Set(["indicator","strategy","plot","alertcondition","na","nz","ta","math","input","request","syminfo","barmerge"]);function te(i){let _=i.id.map(V),I=i.init,O=ue(I?.callee),k=I?.arguments??[];(_.length!==3||new Set(_).size!==3||_.some(l=>!l||N.has(l)||L.has(l)||J.has(l)))&&x("Invalid tuple declaration"),(I.type!=="CallExpression"||!["ta.bb","ta.macd"].includes(O)||k.length!==(O==="ta.bb"?3:4))&&x("Unsupported tuple function");let y=H(k[0]),A=l=>{let c=H(l),b=Te(c[0]);return c.some(r=>r!==b)&&x("Dynamic length unsupported"),b},v=A(k[1]),R=y.findIndex(D);R>=0&&y.slice(R).some(l=>!D(l))&&x("Tuple source contains internal NA");let C;if(O==="ta.bb"){let l=H(k[2]),c=l[0];(!D(c)||c<=0||c>100||l.some(a=>a!==c))&&x("Invalid Bollinger multiplier");let b=X(y,v,"sma"),r=X(y,v,"stdev");C=[b,b.map((a,p)=>a+c*r[p]),b.map((a,p)=>a-c*r[p])]}else{let l=A(k[2]),c=A(k[3]);l<=v&&x("MACD requires slow length above fast length");let b=X(y,v,"ema"),r=X(y,l,"ema"),a=b.map((u,h)=>u-r[h]),p=X(a,c,"ema");C=[a,p,a.map((u,h)=>u-p[h])]}_.forEach((l,c)=>N.set(l,C[c]))}function pe(i,_){let I=V(i.id),O=j(i.init),k=i.kind==="var";(!I||N.has(I)||L.has(I)||J.has(I)||!D(O)||i.typeAnnotation&&i.typeAnnotation.name!=="float")&&x("Invalid numeric accumulator");let y=0,A=null;if(_?.type==="ForStatement"){let r=V(_.init.left),a=j(_.init.right),p=j(_.test.right),u=_.update?j(_.update):1;(k||!r||r===I||N.has(r)||L.has(r)||J.has(r)||V(_.test.left)!==r||_.test.operator!=="<="||![a,p,u].every(Number.isSafeInteger)||a<0||p<a||p>499||u<1||u>500||Math.floor((p-a)/u)+1>128)&&x("Only bounded ascending literal loops on a per-bar accumulator supported"),A={variable:r,start:a,end:p,step:u}}function v(r,a=0){if((!r||++y>128||a>24)&&x("Accumulator expression exceeds limit"),r.type==="Identifier"&&r.name===I)return(p,u)=>u;if(r.type==="Identifier"&&r.name===A?.variable)return(p,u,h)=>h;if(r.type==="Identifier"&&N.has(r.name)){let p=N.get(r.name);return u=>p[u]}if(r.type==="Literal"&&(D(r.value)||typeof r.value=="boolean"))return()=>r.value;if(r.type==="Literal"&&r.kind==="na")return()=>NaN;if(r.type==="MemberExpression"&&r.computed){let p=V(r.object),u=A&&V(r.property)===A.variable,h=u?null:j(r.property);if(!u&&(!Number.isInteger(h)||h<0||h>2e3)&&x("Invalid accumulator history"),p===I)return(!k||u||h<1)&&x("Only positive literal persistent-state history supported"),(T,F,G,ae)=>T>=h?ae[T-h]:NaN;N.has(p)||x("Unknown history series");let S=N.get(p);return(T,F,G)=>{let ae=u?G:h;return T>=ae?S[T-ae]:NaN}}if(r.type==="BinaryExpression"&&Object.hasOwn(de,r.operator)){let p=v(r.left,a+1),u=v(r.right,a+1);return(h,S,T,F)=>de[r.operator](p(h,S,T,F),u(h,S,T,F))}if(r.type==="ConditionalExpression"){let p=v(r.test,a+1),u=v(r.consequent,a+1),h=v(r.alternate,a+1);return(S,T,F,G)=>Z(p(S,T,F,G))?u(S,T,F,G):h(S,T,F,G)}if(r.type==="UnaryExpression"&&["-","+","not"].includes(r.operator)){let p=v(r.argument,a+1);return(u,h,S,T)=>{let F=p(u,h,S,T);return r.operator==="not"?!Z(F):r.operator==="-"?-Q(F):Q(F)}}if(r.type==="CallExpression"&&V(r.callee)==="nz"&&[1,2].includes(r.arguments.length)){let p=v(r.arguments[0],a+1),u=r.arguments.length===2?v(r.arguments[1],a+1):()=>0;return(h,S,T,F)=>{let G=p(h,S,T,F);return D(G)?G:Q(u(h,S,T,F))}}x("Unsupported accumulator expression")}function R(r){let a=r?.expression;return(a?.type!=="AssignmentExpression"||a.operator!==":="||V(a.left)!==I)&&x("Accumulator assignment must target its own variable"),v(a.right)}function C(r){return(r?.type!=="BlockStatement"||r.body.length!==1)&&x("Only one accumulator assignment per block supported"),R(r.body[0])}let l;if(A)l=C(_.body);else if(k&&_?.type==="IfStatement"){let r=v(_.test),a=C(_.consequent),p=_.alternate?C(_.alternate):(u,h)=>h;l=(u,h,S,T)=>Z(r(u,h,S,T))?a(u,h,S,T):p(u,h,S,T)}else k?l=R(_):x("Ordinary accumulators require a bounded loop");let c=[],b=O;for(let r=0;r<B;r++){if(A){b=O;for(let a=A.start;a<=A.end;a+=A.step)b=l(r,b,a,c)}else b=l(r,b,0,c);typeof b!="number"&&x("Accumulator must remain numeric"),c.push(b)}N.set(I,c)}for(let i=1;i<w.body.length;i++){let _=w.body[i];if(_.type==="VariableDeclaration"&&(_.kind==="var"||_.kind==="let"&&w.body[i+1]?.type==="ForStatement")){pe(_,w.body[++i]);continue}if(_.type==="FunctionDeclaration"){let y=V(_.id),A=_.params.map(V);(!y||N.has(y)||L.has(y)||J.has(y)||L.size>=16||A.length>8||new Set(A).size!==A.length||A.some(v=>!v||J.has(v)||L.has(v)))&&x("Unsupported function declaration"),L.set(y,{params:A,body:_.body,scope:new Map(N),funcs:new Map(L)});continue}if(_.type==="VariableDeclaration"&&_.kind==="let"&&(!_.typeAnnotation||_.typeAnnotation.name==="float")){if(Array.isArray(_.id)){_.typeAnnotation&&x("Typed tuple unsupported"),te(_);continue}let y=V(_.id);(!y||N.has(y)||L.has(y)||J.has(y))&&x("Unsupported or duplicate declaration");let A=H(_.init);_.typeAnnotation&&A.some(v=>typeof v!="number")&&x("Float declaration requires numeric series"),N.set(y,A);continue}let I=_.expression;if(d&&_.type==="ExpressionStatement"&&I?.type==="CallExpression"&&V(I.callee)==="alertcondition"){(I.arguments.length!==3||!Number.isSafeInteger(s)||t.some(c=>c.openTime+s>o))&&x("Historical alerts require three arguments and elapsed bars");let[y,A,v]=I.arguments,R=j(A),C=j(v);(typeof R!="string"||R.length>120||typeof C!="string"||C.length>2048)&&x("Invalid historical alert text");let l=H(y);E.push({id:"alert-"+i,title:R,message:C});for(let c=0;c<B;c++)Z(l[c])&&(g.length>=1e4&&x("Too many historical alerts"),g.push({type:"alertcondition",id:"alert-"+i,title:R,message:C,barIndex:c,barOpen:t[c].openTime,barEndExclusive:t[c].openTime+s}));continue}(_.type!=="ExpressionStatement"||I?.type!=="CallExpression"||V(I.callee)!=="plot"||I.arguments.length<1||I.arguments.length>2)&&x("Only immutable variables and numeric plots are supported");let O="Plot "+(ee.length+1);if(I.arguments.length===2){let y=I.arguments[1];O=j(y.type==="AssignmentExpression"&&y.operator==="="&&V(y.left)==="title"?y.right:y),(typeof O!="string"||O.length>120)&&x("Unsupported plot title")}ee.length>=12&&x("Too many plots");let k=H(I.arguments[0]);k.some(y=>typeof y!="number")&&x("Numeric plots only"),ee.push({title:O,points:k.map((y,A)=>({timestamp:t[A].openTime,value:D(y)?y:null}))})}return!ee.length&&!d&&x("No supported plots"),{version:Number(f[1]),plots:ee,compatibility:"mit_numeric_indicator_subset",externalParity:"unverified",...d?{alertReplay:{mode:"historical_all",delivery:"none",externalParity:"unverified",conditions:E,events:g}}:{}}}var P=e=>{throw Error(e)},ie=(e,t,s=!1)=>{let o=Number(e);return(!Number.isFinite(o)||o>t||(s?o<0:o<=0))&&P("Invalid strategy configuration"),o};var Ft=e=>e?.type==="Literal"?e.value:P("Literal required");function Re(e,t,{interval:s,now:o=Date.now(),tickSize:d,advanced:m=!1}={}){(typeof e!="string"||e.length>16384||!Number.isSafeInteger(s)||s<=0||t.some((l,c)=>l.openTime+s>o||l.low<=0||c&&l.openTime!==t[c-1].openTime+s))&&P("Strategies require continuous positive elapsed candles");let f=e.replace(/\r\n?/g,`
`).trimStart(),w=f.split(`
`),M=/^\/\/@version=(5|6)[ \t]*$/.exec(w.shift());(!M||w.some(l=>/^\s*\/\/\s*@version\b/.test(l)))&&P("Pine v5/v6 required");let B=w.shift(),K=/^strategy\(\s*"[^"\\\n]*"\s*((?:,\s*[^(),]+)*)\s*\)$/.exec(B??"");K||P("Unsupported strategy declaration");let N={initialCapital:1e6,qty:1,commission:0,slippage:0},z=new Set;for(let l of K[1].split(",").slice(1)){let c=/^\s*(initial_capital|default_qty_type|default_qty_value|commission_type|commission_value|slippage)\s*=\s*(.*?)\s*$/.exec(l);(!c||z.has(c[1]))&&P("Unsupported or duplicate strategy configuration"),z.add(c[1]);let[b,r,a]=c;if(r==="default_qty_type"||r==="commission_type"){a!==(r==="default_qty_type"?"strategy.fixed":"strategy.commission.percent")&&P("Only fixed sizing and percent commission supported");continue}/^\d+(?:\.\d+)?$/.test(a)||P("Numeric literal required"),r==="initial_capital"&&(N.initialCapital=ie(a,1e9)),r==="default_qty_value"&&(N.qty=ie(a,1e6)),r==="commission_value"&&(N.commission=ie(a,5,!0)),r==="slippage"&&(N.slippage=ie(a,1e3,!0),(!Number.isInteger(N.slippage)||N.slippage&&!Number.isFinite(d))&&P("Slippage requires explicit tickSize"))}let g="//@version="+M[1]+`
indicator("Strategy conditions")`,E=[],L=[],$=[],W=!1;for(let l=0;l<w.length;l++){let h=function(S){let T={};for(let F of S.split(",").slice(1)){let G=/^\s*(qty|qty_percent|limit|stop)\s*=\s*(\d+(?:\.\d+)?)\s*$/.exec(F);(!G||Object.hasOwn(T,G[1]))&&P("Invalid or duplicate order option"),T[G[1]]=ie(G[2],G[1]==="qty_percent"?100:G[1]==="qty"?1e6:1e12)}return T},c=w[l];if(/^[ \t]*(?:\/\/.*)?$/.test(c))continue;let b=/^if (.+)$/.exec(c);if(!b){(W||!/^[A-Za-z_][A-Za-z0-9_]*\s*=[^=]/.test(c)||/\b(?:strategy|request|alert|var)\b/.test(c))&&P("Only immutable signal definitions before order blocks supported"),E.push(c);continue}W=!0,$.length>=(m?12:2)&&P("Strategy order statement limit");let r=w[++l]??"",a=/^(?: {4}|\t)strategy\.entry\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*strategy\.(long|short)((?:\s*,\s*(?:qty|limit|stop)\s*=\s*\d+(?:\.\d+)?)*)\s*\)$/.exec(r),p=/^(?: {4}|\t)strategy\.close\(\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:qty|qty_percent)\s*=\s*\d+(?:\.\d+)?)*)\s*\)$/.exec(r),u=/^(?: {4}|\t)strategy\.exit\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*from_entry\s*=\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:limit|stop)\s*=\s*\d+(?:\.\d+)?)*)\s*\)$/.exec(r);if(a){let S=h(a[3]);(S.limit&&S.stop||!m&&(S.limit||S.stop))&&P("Unsupported entry order type"),$.push({type:"entry",id:a[1],direction:a[2]==="long"?1:-1,qty:S.qty??N.qty,limit:S.limit,stop:S.stop})}else if(p){let S=h(p[2]);(S.qty&&S.qty_percent||!m&&Object.keys(S).length)&&P("Unsupported close quantity"),$.push({type:"close",id:p[1],qty:S.qty,qty_percent:S.qty_percent})}else if(u&&m){let S=h(u[3]);!S.limit&&!S.stop&&P("Bracket requires stop or limit"),$.push({type:"exit",id:u[1],from:u[2],limit:S.limit,stop:S.stop})}else P("Unsupported order statement");L.push("plot(("+b[1]+')?1:0,"Signal '+$.length+'")')}($.length<2||$[0].type!=="entry"||$.slice(1).some(l=>l.type==="entry"||(l.from??l.id)!==$[0].id)||$.filter(l=>l.type==="exit").length>1||!m&&$.length!==2)&&P("Expected one entry followed by matching exits");let re=ne(f),H=re.body;(H.length!==1+E.length+$.length||H[0]?.expression?.callee?.name!=="strategy")&&P("Strategy parse mismatch");for(let l=0;l<$.length;l++){let c=H[1+E.length+l],b=c?.consequent?.body?.[0]?.expression;(c?.type!=="IfStatement"||c.alternate||c.consequent.body.length!==1||b?.callee?.object?.name!=="strategy"||b.callee.property?.name!==$[l].type||Ft(b.arguments[0])!==$[l].id)&&P("Strategy block parse mismatch")}let ee=se([g,...E,...L].join(`
`),t,{interval:s,now:o}),J=ne([g,...E,...L].join(`
`));ce([g,...E,...L].join(`
`),J);let te=l=>JSON.stringify(l,(c,b)=>["loc","start","end","raw"].includes(c)?void 0:b);for(let l=0;l<E.length;l++)te(H[l+1])!==te(J.body[l+1])&&P("Strategy variable parse mismatch");for(let l=0;l<$.length;l++)te(H[1+E.length+l].test)!==te(J.body[1+E.length+l].expression.arguments[0].test)&&P("Strategy condition parse mismatch");let pe=ee.plots.map(l=>l.points.map(c=>c.value)),i=$[0],_=N.slippage*(d??0),I=N.commission/100;N.slippage&&t.some(l=>["open","high","low","close"].some(c=>Math.abs(l[c]/d-Math.round(l[c]/d))>1e-6))&&P("Tick grid mismatch");let O=[],k=null,y=null,A=null,v=0;function R(l,c,b){if(b.limit!==void 0&&b.stop!==void 0){(c===1&&b.limit>=b.stop||c===-1&&b.limit<=b.stop)&&P("Invalid bracket geometry");let r=R(l,c,{limit:b.limit}),a=R(l,c,{stop:b.stop});return r?.atOpen?r:a?.atOpen?a:(r&&a&&P("Ambiguous same-bar stop and limit"),r??a)}if(b.limit!==void 0){let r=b.limit;return(c===1?l.open<=r:l.open>=r)?{price:l.open,atOpen:!0}:c===1?l.low<=r?{price:r}:null:l.high>=r?{price:r}:null}if(b.stop!==void 0){let r=b.stop;return(c===1?l.open>=r:l.open<=r)?{price:l.open+c*_,atOpen:!0}:c===1?l.high>=r?{price:r+_}:null:l.low<=r?{price:r-_}:null}return{price:l.open+c*_,atOpen:!0}}function C(l,c,b){let r=Math.abs(k.size),a=b.qty!==void 0?Math.min(b.qty,r):b.qty_percent!==void 0?r*b.qty_percent/100:r;(c<=0||a<=0)&&P("Invalid simulated exit");let p=(k.entry_price+c)*a*I,u=(c-k.entry_price)*a*i.direction-p;O.push({...k,size:a*i.direction,exit_id:b.id,exit_time:l.openTime,exit_price:c,commission:p,profit:u}),v+=u;let h=r-a;h<1e-10?(k=null,A=null):k={...k,size:h*i.direction}}for(let l=0;l<t.length;l++){let c=t[l];if(y?.type==="entry"){let a=R(c,i.direction,y);if(a){let p=a.price;(p<=0||i.qty*p*(1+I)>N.initialCapital+v)&&P("Insufficient simulated capital"),k={entry_id:i.id,entry_time:c.openTime,entry_price:p,size:i.direction*i.qty},y=null}}else y?.type==="close"&&(C(c,c.open-i.direction*_,y),y=null);if(k&&A){let a=R(c,-i.direction,A);a&&C(c,a.price,A)}let b=$.filter((a,p)=>pe[p][l]===1);b.length>1&&P("Ambiguous simultaneous signals");let r=b[0];r&&(r.type==="entry"&&!k?y=r:r.type==="close"&&k?(A&&P("Market close with active bracket is unsupported"),y=r):r.type==="exit"&&k&&(A=r))}return{version:Number(M[1]),plots:[],compatibility:m?"mit_advanced_order_subset":"mit_fixed_market_strategy_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT numeric strategy subset",trades:O,openTrades:k?[k]:[],pending:[...y?[y]:[],...A?[A]:[]],netProfit:v,positionSize:k?.size??0,configuration:N,limitations:m?["Next-bar activation; fixed size, one position, partial market closes and full bracket exit","Ambiguous intrabar fills rejected; no pyramiding, reversal, liquidation or external parity","No real orders"]:["Next observed open fills, fixed size, one position, full close","No liquidation, intrabar path, reversal, limit or stop orders","No external parity or real orders"]}}}var he={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440},Dt=async e=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e))),t=>t.toString(16).padStart(2,"0")).join("");function Vt(e){if(typeof e!="string"||e.length>524288||new TextEncoder().encode(e).length>524288)throw Error("OHLCV file exceeds 512 KiB");let t=JSON.parse(e),{datasetId:s,source:o,symbol:d,timeframe:m,rows:f,tickSize:w}=t??{};for(let N of[s,o,d])if(typeof N!="string"||N.length>120||!N.trim()||/[\u0000-\u001f\u007f]/.test(N))throw Error("Invalid dataset identity");if(typeof m!="string"||!Object.hasOwn(he,m)||!Array.isArray(f)||!f.length||f.length>2e3)throw Error("Invalid timeframe or row count");if(w!==void 0&&(!Number.isFinite(w)||w<1e-8||w>1e6))throw Error("Invalid tickSize");let M=he[m]*6e4,B,K=f.map(N=>{let{timestamp:z,open:g,high:E,low:L,close:$,volume:W}=N??{};if(!Number.isSafeInteger(z)||z<0||z+M>864e13||B!==void 0&&z!==B+M||![g,E,L,$,W].every(Number.isFinite)||E<Math.max(g,$,L)||L>Math.min(g,$)||W<0)throw Error("Invalid or discontinuous OHLCV");return B=z,{openTime:z,open:g,high:E,low:L,close:$,volume:W}});return{identity:{datasetId:s,source:o,symbol:d,timeframe:m,...w===void 0?{}:{tickSize:w}},candles:K}}async function Ut({source:e,dataset:t,mode:s},o=()=>{}){if(s!==void 0&&!["indicator","alert-replay","strategy","advanced-strategy"].includes(s))return{parse:"not run",execution:"unavailable",error:"Unsupported Pine execution mode."};let d;try{d=Vt(t)}catch(m){return{parse:"not run",execution:"not run",error:String(m.message).slice(0,500)}}try{let m={interval:he[d.identity.timeframe]*6e4,tickSize:d.identity.tickSize,alertReplay:s==="alert-replay",advanced:s==="advanced-strategy"},f=["strategy","advanced-strategy"].includes(s)?Re(e,d.candles,m):se(e,d.candles,m);return o(),{...f,parse:"passed",execution:"passed",data:{...d.identity,sha256:await Dt(t),rows:d.candles.length,firstOpen:d.candles[0].openTime,lastOpen:d.candles.at(-1).openTime}}}catch(m){return{parse:"failed",execution:"not run",error:String(m.message).slice(0,500)}}}if(typeof DedicatedWorkerGlobalScope<"u"&&globalThis instanceof DedicatedWorkerGlobalScope){for(let e of["fetch","XMLHttpRequest","WebSocket","WebSocketStream","EventSource","WebTransport","RTCPeerConnection","webkitRTCPeerConnection","importScripts","Worker","SharedWorker","BroadcastChannel","indexedDB","caches"])Object.defineProperty(globalThis,e,{value:void 0,writable:!1,configurable:!1});globalThis.addEventListener("message",async({data:e,ports:[t]})=>{if(t)try{let s=await Ut(e,()=>t.postMessage({type:"parsed"}));t.postMessage({type:"result",result:s})}finally{t.close()}},{once:!0})}export{Vt as parseMitDataset,Ut as runMitIndicator};
