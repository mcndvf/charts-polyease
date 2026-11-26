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
var Oe={"Std.greaterOrEqual":{stdName:"Std.greaterOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.lessOrEqual":{stdName:"Std.lessOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.equal":{stdName:"Std.equal",returnsBoolean:!0,supportsEpsilon:!0},"Std.greater":{stdName:"Std.greater",returnsBoolean:!0,supportsEpsilon:!0},"Std.less":{stdName:"Std.less",returnsBoolean:!0,supportsEpsilon:!0}},Fe={"Std.ge":{stdName:"Std.ge",returnsBoolean:!1},"Std.le":{stdName:"Std.le",returnsBoolean:!1},"Std.eq":{stdName:"Std.eq",returnsBoolean:!1},"Std.neq":{stdName:"Std.neq",returnsBoolean:!1},"Std.gt":{stdName:"Std.gt",returnsBoolean:!1},"Std.lt":{stdName:"Std.lt",returnsBoolean:!1}};({...Oe,...Fe});var De={"math.abs":{jsName:"Math.abs",isMath:!0,argCount:1,description:"Absolute value"},"math.sign":{jsName:"Math.sign",isMath:!0,argCount:1,description:"Sign of number (-1, 0, 1)"},"math.floor":{jsName:"Math.floor",isMath:!0,argCount:1,description:"Round down to nearest integer"},"math.ceil":{jsName:"Math.ceil",isMath:!0,argCount:1,description:"Round up to nearest integer"},"math.round":{jsName:"Math.round",isMath:!0,argCount:1,description:"Round to nearest integer"},"math.round_to_mintick":{jsName:"_roundToMintick",isMath:!1,argCount:1,description:"Round to minimum tick size"}},Ve={"math.pow":{jsName:"Math.pow",isMath:!0,argCount:2,description:"Base raised to power"},"math.sqrt":{jsName:"Math.sqrt",isMath:!0,argCount:1,description:"Square root"},"math.exp":{jsName:"Math.exp",isMath:!0,argCount:1,description:"e raised to power"},"math.log":{jsName:"Math.log",isMath:!0,argCount:1,description:"Natural logarithm"},"math.log10":{jsName:"Math.log10",isMath:!0,argCount:1,description:"Base 10 logarithm"}},Ue={"math.sin":{jsName:"Math.sin",isMath:!0,argCount:1,description:"Sine (radians)"},"math.cos":{jsName:"Math.cos",isMath:!0,argCount:1,description:"Cosine (radians)"},"math.tan":{jsName:"Math.tan",isMath:!0,argCount:1,description:"Tangent (radians)"},"math.asin":{jsName:"Math.asin",isMath:!0,argCount:1,description:"Arcsine (returns radians)"},"math.acos":{jsName:"Math.acos",isMath:!0,argCount:1,description:"Arccosine (returns radians)"},"math.atan":{jsName:"Math.atan",isMath:!0,argCount:1,description:"Arctangent (returns radians)"},"math.todegrees":{jsName:"_toDegrees",isMath:!1,argCount:1,description:"Convert radians to degrees"},"math.toradians":{jsName:"_toRadians",isMath:!1,argCount:1,description:"Convert degrees to radians"}},ze={"math.max":{jsName:"Math.max",isMath:!0,minArgs:2,description:"Maximum of values"},"math.min":{jsName:"Math.min",isMath:!0,minArgs:2,description:"Minimum of values"},"math.avg":{jsName:"_avg",isMath:!1,minArgs:2,description:"Average of values"},"math.sum":{jsName:"_pineSum",isMath:!1,minArgs:1,description:"Sum of values"}},We={"math.random":{jsName:"Math.random",isMath:!0,argCount:0,description:"Random number between 0 and 1"}},ke={...De,...Ve,...Ue,...ze,...We};var Ge={"ta.sma":{stdName:"Std.sma",needsSeries:!0,contextArg:!0,argCount:2,description:"Simple Moving Average"},"ta.ema":{stdName:"Std.ema",needsSeries:!0,contextArg:!0,argCount:2,description:"Exponential Moving Average"},"ta.wma":{stdName:"Std.wma",needsSeries:!0,contextArg:!0,argCount:2,description:"Weighted Moving Average"},"ta.rma":{stdName:"Std.rma",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Moving Average (used in RSI)"},"ta.vwma":{stdName:"Std.vwma",needsSeries:!0,contextArg:!0,argCount:2,description:"Volume-Weighted Moving Average"},"ta.swma":{stdName:"Std.swma",needsSeries:!0,contextArg:!0,argCount:1,description:"Symmetrically Weighted Moving Average (length 4)"},"ta.alma":{stdName:"Std.alma",needsSeries:!0,contextArg:!0,argCount:4,description:"Arnaud Legoux Moving Average (series, length, offset, sigma)"},"ta.hma":{stdName:"StdPlus.hma",needsSeries:!0,contextArg:!0,argCount:2,description:"Hull Moving Average"},"ta.linreg":{stdName:"Std.linreg",needsSeries:!0,contextArg:!0,argCount:3,description:"Linear Regression (series, length, offset)"},"ta.smma":{stdName:"Std.smma",needsSeries:!0,contextArg:!0,argCount:2,description:"Smoothed Moving Average (SMMA)"},"ta.sum":{stdName:"Std.sum",needsSeries:!0,contextArg:!0,argCount:2,description:"Sliding sum of last y values of x"}},qe={"ta.rsi":{stdName:"Std.rsi",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Strength Index"},"ta.stoch":{stdName:"Std.stoch",needsSeries:!1,contextArg:!0,argCount:4,description:"Stochastic (close, high, low, length)"},"ta.tsi":{stdName:"Std.tsi",needsSeries:!0,contextArg:!0,argCount:3,description:"True Strength Index (series, short, long)"},"ta.cci":{stdName:"Std.cci",needsSeries:!0,contextArg:!0,argCount:2,description:"Commodity Channel Index (source, length)"},"ta.mfi":{stdName:"Std.mfi",needsSeries:!1,contextArg:!0,argCount:2,description:"Money Flow Index (hlc3, length)"},"ta.roc":{stdName:"Std.roc",needsSeries:!0,contextArg:!0,argCount:2,description:"Rate of Change"},"ta.mom":{stdName:"StdPlus.mom",needsSeries:!0,contextArg:!0,argCount:2,description:"Momentum"},"ta.change":{stdName:"Std.change",needsSeries:!0,contextArg:!1,argCount:2,description:"Difference from n bars ago"},"ta.percentrank":{stdName:"Std.percentrank",needsSeries:!0,contextArg:!0,argCount:2,description:"Percent Rank"},"ta.wpr":{stdName:"StdPlus.wpr",needsSeries:!1,contextArg:!0,argCount:1,description:"Williams %R oscillator (-100 to 0 range)"},"ta.cmo":{stdName:"StdPlus.cmo",needsSeries:!0,contextArg:!0,argCount:2,description:"Chande Momentum Oscillator"},"ta.ao":{stdName:"StdPlus.ao",needsSeries:!1,contextArg:!0,argCount:0,description:"Awesome Oscillator (Bill Williams)"}},je={"ta.atr":{stdName:"Std.atr",needsSeries:!1,contextArg:!0,argCount:1,description:"Average True Range"},"ta.tr":{stdName:"Std.tr",needsSeries:!1,contextArg:!0,argCount:0,description:"True Range"},"ta.stdev":{stdName:"Std.stdev",needsSeries:!0,contextArg:!0,argCount:2,description:"Standard Deviation"},"ta.variance":{stdName:"Std.variance",needsSeries:!0,contextArg:!0,argCount:2,description:"Variance"},"ta.dev":{stdName:"Std.dev",needsSeries:!0,contextArg:!0,argCount:2,description:"Deviation from SMA"}},He={"ta.highest":{stdName:"Std.highest",needsSeries:!0,contextArg:!0,argCount:2,description:"Highest value over length bars"},"ta.lowest":{stdName:"Std.lowest",needsSeries:!0,contextArg:!0,argCount:2,description:"Lowest value over length bars"},"ta.highestbars":{stdName:"Std.highestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to highest bar"},"ta.lowestbars":{stdName:"Std.lowestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to lowest bar"},"ta.median":{stdName:"Std.median",needsSeries:!0,contextArg:!0,argCount:2,description:"Median value over length bars"},"ta.mode":{stdName:"Std.mode",needsSeries:!0,contextArg:!0,argCount:2,description:"Mode value over length bars"}},Ke={"ta.adx":{stdName:"Std.adx",needsSeries:!1,contextArg:!0,argCount:2,description:"Average Directional Index (diLength, adxSmoothing)"},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, atrPeriod)"},"ta.sar":{stdName:"Std.sar",needsSeries:!1,contextArg:!0,argCount:3,description:"Parabolic SAR (start, inc, max)"},"ta.pivothigh":{stdName:"Std.pivothigh",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot High (series, leftbars, rightbars)"},"ta.pivotlow":{stdName:"Std.pivotlow",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot Low (series, leftbars, rightbars)"}},Ye={"ta.cross":{stdName:"Std.cross",needsSeries:!1,contextArg:!0,argCount:2,description:"Two series crossed each other"},"ta.crossover":{stdName:"StdPlus.crossover",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed above second"},"ta.crossunder":{stdName:"StdPlus.crossunder",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed below second"},"ta.rising":{stdName:"Std.rising",needsSeries:!0,contextArg:!0,argCount:2,description:"Series rising for length bars"},"ta.falling":{stdName:"Std.falling",needsSeries:!0,contextArg:!0,argCount:2,description:"Series falling for length bars"}},Je={"ta.obv":{stdName:"Std.obv",needsSeries:!1,contextArg:!0,argCount:0,description:"On Balance Volume"},"ta.cum":{stdName:"Std.cum",needsSeries:!0,contextArg:!0,argCount:1,description:"Cumulative sum"},"ta.accdist":{stdName:"Std.accdist",needsSeries:!1,contextArg:!0,argCount:0,description:"Accumulation/Distribution Index"},"ta.vwap":{stdName:"StdPlus.vwap",needsSeries:!1,contextArg:!0,argCount:0,description:"Volume-Weighted Average Price"}},Ze={"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)"},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)"},"ta.bbw":{stdName:"StdPlus.bbw",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands Width"},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)"},"ta.kcw":{stdName:"StdPlus.kcw",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels Width"},"ta.donchian":{stdName:"Std.donchian",needsSeries:!1,contextArg:!0,argCount:1,description:"Donchian Channels"}},Xe={"ta.correlation":{stdName:"Std.correlation",needsSeries:!1,contextArg:!0,argCount:3,description:"Correlation coefficient (series1, series2, length)"},"ta.cov":{stdName:"Std.cov",needsSeries:!1,contextArg:!0,argCount:3,description:"Covariance (series1, series2, length)"}},Qe={"ta.barssince":{stdName:"Std.barssince",needsSeries:!1,contextArg:!0,argCount:1,description:"Bars since condition was true"},"ta.valuewhen":{stdName:"Std.valuewhen",needsSeries:!1,contextArg:!0,argCount:3,description:"Value when condition was true (condition, source, occurrence)"}},Ie={"ta.macd":{stdName:"StdPlus.macd",needsSeries:!0,contextArg:!0,argCount:4,description:"MACD (series, fastLen, slowLen, signalLen)",outputCount:3,outputNames:["macdLine","signalLine","histogram"]},"ta.dmi":{stdName:"Std.dmi",needsSeries:!1,contextArg:!0,argCount:2,description:"Directional Movement Index (diLength, adxSmoothing)",outputCount:5,outputNames:["plusDI","minusDI","dx","adx","adxr"]},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, period)",outputCount:2,outputNames:["supertrend","direction"]}},Ce={...Ge,...qe,...je,...He,...Ke,...Ye,...Je,...Ze,...Xe,...Qe},et={year:{stdName:"Std.year",needsContext:!0,description:"Year of current bar in exchange timezone"},month:{stdName:"Std.month",needsContext:!0,description:"Month of current bar (1-12)"},weekofyear:{stdName:"Std.weekofyear",needsContext:!0,description:"Week number of year"},dayofmonth:{stdName:"Std.dayofmonth",needsContext:!0,description:"Day of month (1-31)"},dayofweek:{stdName:"Std.dayofweek",needsContext:!0,description:"Day of week (1=Sunday, 7=Saturday)"},hour:{stdName:"Std.hour",needsContext:!0,description:"Hour (0-23)"},minute:{stdName:"Std.minute",needsContext:!0,description:"Minute (0-59)"},second:{stdName:"Std.second",needsContext:!0,description:"Second (0-59)"}},tt={"timeframe.period":{stdName:"Std.period",needsContext:!0,description:'Current resolution string (e.g., "60", "D", "W")'},"timeframe.isdwm":{stdName:"Std.isdwm",needsContext:!0,description:"Is daily, weekly, or monthly timeframe"},"timeframe.isintraday":{stdName:"Std.isintraday",needsContext:!0,description:"Is intraday timeframe"},"timeframe.isdaily":{stdName:"Std.isdaily",needsContext:!0,description:"Is daily timeframe"},"timeframe.isweekly":{stdName:"Std.isweekly",needsContext:!0,description:"Is weekly timeframe"},"timeframe.ismonthly":{stdName:"Std.ismonthly",needsContext:!0,description:"Is monthly timeframe"},"timeframe.multiplier":{stdName:"Std.interval",needsContext:!0,description:"Timeframe multiplier"}},nt={time:{stdName:"Std.time",needsContext:!0,description:"UNIX time of current bar opening"},time_close:{stdName:"_getTimeClose",needsContext:!0,description:"UNIX time of current bar closing (calculated from bar open + timeframe)"},time_tradingday:{stdName:"_getTradingDayTime",needsContext:!0,description:"UNIX time of trading day start (midnight of the trading day)"}},rt={"session.ismarket":{stdName:"_isMarketSession",needsContext:!0,description:"Is regular market session"},"session.ispremarket":{stdName:"_isPremarket",needsContext:!0,description:"Is premarket session"},"session.ispostmarket":{stdName:"_isPostmarket",needsContext:!0,description:"Is postmarket session"}},Me={...et,...tt,...nt,...rt},st={"array.new":{stdName:"_arrayNew",description:"Create new array (Pine v6 generic, type stripped by parser)"},"array.new_line":{stdName:"_arrayNewLine",description:"Create new line array"},"array.new_box":{stdName:"_arrayNewBox",description:"Create new box array"},"array.new_label":{stdName:"_arrayNewLabel",description:"Create new label array"},"array.new_table":{stdName:"_arrayNewTable",description:"Create new table array"},"array.new_color":{stdName:"_arrayNewAny",description:"Create new color array"},"array.new_map":{stdName:"_arrayNewAny",description:"Create new map array"},"array.new_matrix":{stdName:"_arrayNewAny",description:"Create new matrix array"},"array.new_float":{stdName:"_arrayNewFloat",description:"Create new float array"},"array.new_int":{stdName:"_arrayNewInt",description:"Create new int array"},"array.new_bool":{stdName:"_arrayNewBool",description:"Create new bool array"},"array.new_string":{stdName:"_arrayNewString",description:"Create new string array"},"array.push":{stdName:"_arrayPush",description:"Add element to end"},"array.unshift":{stdName:"_arrayUnshift",description:"Add element to start"},"array.pop":{stdName:"_arrayPop",description:"Remove and return last element"},"array.shift":{stdName:"_arrayShift",description:"Remove and return first element"},"array.remove":{stdName:"_arrayRemove",description:"Remove and return element at index"},"array.get":{stdName:"_arrayGet",description:"Get element at index"},"array.set":{stdName:"_arraySet",description:"Set element at index"},"array.size":{stdName:"_arraySize",description:"Get array size"},"array.avg":{stdName:"_arrayAvg",description:"Average of array elements"},"array.sum":{stdName:"_arraySum",description:"Sum of array elements"},"array.min":{stdName:"_arrayMin",description:"Minimum element"},"array.max":{stdName:"_arrayMax",description:"Maximum element"},"array.stdev":{stdName:"_arrayStdev",description:"Standard deviation of elements"},"array.variance":{stdName:"_arrayVariance",description:"Variance of elements"},"array.sort":{stdName:"_arraySort",description:"Sort array"},"array.reverse":{stdName:"_arrayReverse",description:"Reverse array"},"array.slice":{stdName:"_arraySlice",description:"Get array slice"},"array.concat":{stdName:"_arrayConcat",description:"Concatenate arrays"},"array.copy":{stdName:"_arrayCopy",description:"Copy array"},"array.clear":{stdName:"_arrayClear",description:"Clear array"},"array.includes":{stdName:"_arrayIncludes",description:"Check if array includes value"},"array.indexof":{stdName:"_arrayIndexOf",description:"Find index of value"},"array.lastindexof":{stdName:"_arrayLastIndexOf",description:"Find last index of value"},"array.join":{stdName:"_arrayJoin",description:"Join array to string"},"array.from":{stdName:"_arrayFrom",description:"Create array from argument list"}},it=`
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
`,at={"barstate.isfirst":{stdName:"(Std.n(context) === 0)",description:"Is first bar"},"barstate.islast":{stdName:"_isLastBar",description:"Is last bar"},"barstate.ishistory":{stdName:"_isHistoryBar",description:"Is historical bar (not realtime)"},"barstate.isrealtime":{stdName:"_isRealtimeBar",description:"Is realtime bar"},"barstate.isnew":{stdName:"_isNewBar",description:"Is new bar (first tick of bar)"},"barstate.isconfirmed":{stdName:"_isConfirmedBar",description:"Is bar confirmed (closed)"},"barstate.islastconfirmedhistory":{stdName:"_isLastConfirmedHistoryBar",description:"Is the last confirmed historical bar"}},ot=`
// Bar state helpers
const _isLastBar = false; // Would need chart data to determine
const _isHistoryBar = true; // Assume history during replay
const _isRealtimeBar = false;
const _isNewBar = true; // Simplified
const _isConfirmedBar = true; // Simplified
const _isLastConfirmedHistoryBar = false; // Simplified
`,lt={"color.rgb":{stdName:"_colorRgb",description:"Create color from RGB values"},"color.new":{stdName:"_colorNew",description:"Create color with transparency"},"color.r":{stdName:"_colorR",description:"Extract red component"},"color.g":{stdName:"_colorG",description:"Extract green component"},"color.b":{stdName:"_colorB",description:"Extract blue component"},"color.t":{stdName:"_colorT",description:"Extract transparency"}},ct=`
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
`,ut={"map.new":{stdName:"_mapNew",description:"Create new Map (Pine v6 generic, type stripped by parser)"},"map.put":{stdName:"_mapPut",description:"Set key/value (returns the map)"},"map.put_all":{stdName:"_mapPutAll",description:"Merge another map in"},"map.get":{stdName:"_mapGet",description:"Read value by key"},"map.contains":{stdName:"_mapContains",description:"Test for key presence"},"map.remove":{stdName:"_mapRemove",description:"Delete by key"},"map.size":{stdName:"_mapSize",description:"Number of entries"},"map.keys":{stdName:"_mapKeys",description:"All keys as an array"},"map.values":{stdName:"_mapValues",description:"All values as an array"},"map.clear":{stdName:"_mapClear",description:"Drop all entries"},"map.copy":{stdName:"_mapCopy",description:"Shallow copy"}};var dt={"matrix.new":{stdName:"_matrixNew",description:"Create a new matrix"},"matrix.rows":{stdName:"_matrixRows",description:"Get row count"},"matrix.columns":{stdName:"_matrixColumns",description:"Get column count"},"matrix.get":{stdName:"_matrixGet",description:"Read a matrix cell"},"matrix.set":{stdName:"_matrixSet",description:"Write a matrix cell"},"matrix.add_row":{stdName:"_matrixAddRow",description:"Insert a row"},"matrix.remove_row":{stdName:"_matrixRemoveRow",description:"Remove a row"}};var pt={"str.length":{stdName:"_strLength",description:"String length"},"str.contains":{stdName:"_strContains",description:"Check if string contains substring"},"str.startswith":{stdName:"_strStartsWith",description:"Check if string starts with prefix"},"str.endswith":{stdName:"_strEndsWith",description:"Check if string ends with suffix"},"str.substring":{stdName:"_strSubstring",description:"Extract substring"},"str.replace":{stdName:"_strReplace",description:"Replace first occurrence"},"str.replace_all":{stdName:"_strReplaceAll",description:"Replace all occurrences"},"str.lower":{stdName:"_strLower",description:"Convert to lowercase"},"str.upper":{stdName:"_strUpper",description:"Convert to uppercase"},"str.split":{stdName:"_strSplit",description:"Split string"},"str.format":{stdName:"_strFormat",description:"Format string with placeholders"}},mt=`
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
`,ht={"syminfo.ticker":{stdName:"Std.ticker",description:'Symbol ticker (e.g., "AAPL")'},"syminfo.tickerid":{stdName:"Std.tickerid",description:'Full symbol ID (e.g., "NASDAQ:AAPL")'},"syminfo.prefix":{stdName:"Std.tickerid",description:'Exchange prefix (e.g., "NASDAQ")'},"syminfo.currency":{stdName:"Std.currencyCode",description:'Currency code (e.g., "USD")'},"syminfo.basecurrency":{stdName:"Std.currencyCode",description:"Base currency for forex pairs"},"syminfo.mintick":{stdName:"_mintick",description:"Minimum tick size"},"syminfo.pointvalue":{stdName:"_pointvalue",description:"Point value"},"syminfo.timezone":{stdName:"_timezone",description:"Symbol timezone"},"syminfo.type":{stdName:"_symboltype",description:"Symbol type (stock, forex, crypto, etc.)"}},ft=`
// Symbol info helpers
const _mintick = context.symbol.minmov / context.symbol.pricescale;
const _pointvalue = context.symbol.pointvalue || 1;
const _timezone = context.symbol.timezone || 'Etc/UTC';
const _symboltype = context.symbol.type || 'stock';
`,gt={na:{stdName:"Std.na",description:"Check if value is NaN (returns 1 for true, 0 for false)"},nz:{stdName:"Std.nz",description:"Replace NaN with 0 or specified replacement value"},fixnan:{stdName:"Std.fixnan",description:"Replace NaN with last non-NaN value"}},yt={ge:{stdName:"Std.ge",description:"Greater than or equal (>=)"},le:{stdName:"Std.le",description:"Less than or equal (<=)"},gt:{stdName:"Std.gt",description:"Greater than (>)"},lt:{stdName:"Std.lt",description:"Less than (<)"},eq:{stdName:"Std.eq",description:"Equal (==)"},neq:{stdName:"Std.neq",description:"Not equal (!=)"},iff:{stdName:"Std.iff",description:"Ternary if-then-else: iff(condition, thenValue, elseValue)"}},_t={eps:{stdName:"Std.eps",description:"Machine epsilon (smallest difference)"},isZero:{stdName:"Std.isZero",description:"Check if value is zero or very close to zero"},toBool:{stdName:"Std.toBool",description:"Convert to boolean (0 = false, non-zero = true)"}},bt={bool:{stdName:"Std.toBool",description:"Convert to boolean"},int:{stdName:"Math.floor",description:"Convert to integer (truncate)"},float:{stdName:"Number",description:"Convert to float"},"str.tostring":{stdName:"String",description:"Convert to string"}},Nt={"runtime.error":{stdName:"Std.error",description:"Display runtime error"}},vt={plot:{stdName:"Std.plot",description:"Plot series on chart"},plotshape:{stdName:"Std.plotshape",description:"Plot shape on chart"},plotchar:{stdName:"Std.plotchar",description:"Plot char on chart"},plotarrow:{stdName:"Std.plotarrow",description:"Plot arrow on chart"},bgcolor:{stdName:"Std.bgcolor",description:"Fill background color"},fill:{stdName:"Std.fill",description:"Fill area between plots"}},qt=`${ft}
${ot}
${ct}
${mt}
${it}`,xt={...gt,...yt,..._t,...bt,...ht,...at,...lt,...pt,...st,...ut,...dt,...Nt,...vt};var be=["left","top","right","bottom","border_color","border_width","border_style","extend","xloc","bgcolor","text","text_size","text_color","text_halign","text_valign","text_wrap","force_overlay","text_font_family"],Ne=["x1","y1","x2","y2","xloc","extend","color","style","width","force_overlay"],ve=["x","y","text","xloc","yloc","color","style","textcolor","size","textalign","tooltip","text_font_family","force_overlay","text_formatting"],xe=["line1","line2","color"],Se=["position","columns","rows","bgcolor","frame_color","frame_width","border_color","border_width","force_overlay"],we=["table_id","column","row","text","width","height","text_color","text_halign","text_valign","text_size","bgcolor","tooltip","text_font_family","text_formatting"],St={box:{name:"box",functions:{new:{canonicalArgs:be,handleFields:{left:"left",top:"top",right:"right",bottom:"bottom",border_color:"border_color",border_width:"border_width",border_style:"border_style",extend:"extend",xloc:"xloc",bgcolor:"bgcolor",text:"text",text_size:"text_size",text_color:"text_color",text_halign:"text_halign",text_valign:"text_valign",text_wrap:"text_wrap",force_overlay:"force_overlay",text_font_family:"text_font_family"},visualEventArgs:be},delete:{canonicalArgs:["id"]},set_left:{canonicalArgs:["id","left"]},set_right:{canonicalArgs:["id","right"]},set_top:{canonicalArgs:["id","top"]},set_bottom:{canonicalArgs:["id","bottom"]},set_extend:{canonicalArgs:["id","extend"]},set_bgcolor:{canonicalArgs:["id","color"]},set_border_color:{canonicalArgs:["id","color"]},set_border_width:{canonicalArgs:["id","width"]},set_text_color:{canonicalArgs:["id","color"]},get_left:{canonicalArgs:["id"]},get_right:{canonicalArgs:["id"]},get_top:{canonicalArgs:["id"]},get_bottom:{canonicalArgs:["id"]}},constants:[]},line:{name:"line",functions:{new:{canonicalArgs:Ne,handleFields:{x1:"x1",y1:"y1",x2:"x2",y2:"y2",xloc:"xloc",extend:"extend",color:"color",style:"style",width:"width",force_overlay:"force_overlay"},visualEventArgs:Ne},delete:{canonicalArgs:["id"]},set_x2:{canonicalArgs:["id","x2"]},set_xy1:{canonicalArgs:["id","x","y"]},set_xy2:{canonicalArgs:["id","x","y"]},set_color:{canonicalArgs:["id","color"]},get_x2:{canonicalArgs:["id"]},get_y1:{canonicalArgs:["id"]},get_y2:{canonicalArgs:["id"]}},constants:[{name:"style_solid",value:"solid"},{name:"style_dashed",value:"dashed"},{name:"style_dotted",value:"dotted"},{name:"style_arrow_left",value:"arrow_left"},{name:"style_arrow_right",value:"arrow_right"},{name:"style_arrow_both",value:"arrow_both"}]},label:{name:"label",functions:{new:{canonicalArgs:ve,handleFields:{x:"x",y:"y",text:"text",xloc:"xloc",yloc:"yloc",color:"color",style:"style",textcolor:"textcolor",size:"size",textalign:"textalign",tooltip:"tooltip",text_font_family:"text_font_family",force_overlay:"force_overlay",text_formatting:"text_formatting"},visualEventArgs:ve},delete:{canonicalArgs:["id"]},set_text:{canonicalArgs:["id","text"]},get_text:{canonicalArgs:["id"]},set_tooltip:{canonicalArgs:["id","tooltip"]},set_textcolor:{canonicalArgs:["id","color"]},set_style:{canonicalArgs:["id","style"]},set_xy:{canonicalArgs:["id","x","y"]},set_x:{canonicalArgs:["id","x"]},set_y:{canonicalArgs:["id","y"]},get_y:{canonicalArgs:["id"]}},constants:[{name:"style_none",value:"none"},{name:"style_xcross",value:"xcross"},{name:"style_cross",value:"cross"},{name:"style_triangleup",value:"triangleup"},{name:"style_triangledown",value:"triangledown"},{name:"style_flag",value:"flag"},{name:"style_circle",value:"circle"},{name:"style_arrowup",value:"arrowup"},{name:"style_arrowdown",value:"arrowdown"},{name:"style_square",value:"square"},{name:"style_diamond",value:"diamond"},{name:"style_label_up",value:"label_up"},{name:"style_label_down",value:"label_down"},{name:"style_label_left",value:"label_left"},{name:"style_label_right",value:"label_right"},{name:"style_label_lower_left",value:"label_lower_left"},{name:"style_label_lower_right",value:"label_lower_right"},{name:"style_label_upper_left",value:"label_upper_left"},{name:"style_label_upper_right",value:"label_upper_right"},{name:"style_label_center",value:"label_center"}]},linefill:{name:"linefill",functions:{new:{canonicalArgs:xe,handleFields:{line1:"line1",line2:"line2",color:"color"},visualEventArgs:xe},delete:{canonicalArgs:["id"]},set_color:{canonicalArgs:["id","color"]},get_line1:{canonicalArgs:["id"]},get_line2:{canonicalArgs:["id"]}},constants:[]},table:{name:"table",functions:{new:{canonicalArgs:Se,handleFields:{position:"position",columns:"columns",rows:"rows",bgcolor:"bgcolor",frame_color:"frame_color",frame_width:"frame_width",border_color:"border_color",border_width:"border_width",force_overlay:"force_overlay"},visualEventArgs:Se},cell:{canonicalArgs:we,visualEventArgs:we},clear:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]},merge_cells:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]}},constants:[]}};function wt(e){return St[e]}function At(e,t){return wt(e)?.functions[t]}var Ae=new Map;function Et(){let e=[Ce,ke,Me,xt,Ie];for(let t of e)for(let[s,c]of Object.entries(t))Ae.has(s)||Ae.set(s,c)}Et();var kt={"box.new":{colors:["border_color","bgcolor"],linewidth:"border_width"},"label.new":{colors:["color","textcolor"]},"line.new":{colors:["color"],linewidth:"width"},"linefill.new":{colors:["color"]},"table.cell":{colors:["text_color","bgcolor"]}};function It(){let e={};for(let[t,s]of Object.entries(kt)){let[c,d]=t.split("."),g=c&&d?At(c,d)?.visualEventArgs:void 0;if(!g)continue;let b=s.colors.map(L=>g.indexOf(L)).filter(L=>L>=0),A=s.linewidth===void 0?null:g.indexOf(s.linewidth);e[t]={colorIndices:b,linewidthIndex:typeof A=="number"&&A>=0?A:null}}return e}var Ct=It(),jt=`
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

const __DRAWING_VISUAL_STYLE_SLOTS = ${JSON.stringify(Ct)};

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
`;var r=(function(e){return e.IDENTIFIER="IDENTIFIER",e.NUMBER="NUMBER",e.STRING="STRING",e.BOOLEAN="BOOLEAN",e.COLOR="COLOR",e.NA="NA",e.KEYWORD="KEYWORD",e.OPERATOR="OPERATOR",e.LPAREN="LPAREN",e.RPAREN="RPAREN",e.LBRACKET="LBRACKET",e.RBRACKET="RBRACKET",e.LBRACE="LBRACE",e.RBRACE="RBRACE",e.COMMA="COMMA",e.DOT="DOT",e.COLON="COLON",e.NEWLINE="NEWLINE",e.INDENT="INDENT",e.DEDENT="DEDENT",e.EOF="EOF",e})({}),Mt=new Set(["if","else","for","while","do","switch","var","varip","const","let","return","break","continue","export","import","type","method","in"]),Te=["==","!=",">=","<=","=>",":=","+=","-=","*=","/=","%=","and","or","not","?",":","+","-","*","/","%",">","<","="],Tt=Te.filter(e=>!/[a-z]/.test(e)).sort((e,t)=>t.length-e.length),$t=class{constructor(e){this.pos=0,this.line=1,this.column=1,this.indentStack=[0],this.tokens=[],this.bracketDepth=0,this.code=e.replace(/\r\n/g,`
`)}tokenize(){for(;this.pos<this.code.length;){let e=this.code[this.pos];if(e===`
`){this.handleNewline();continue}if(/\s/.test(e)){this.advance();continue}if(e==="/"){if(this.peek()==="/"&&!this.code.slice(this.pos).startsWith("//version")){this.skipLineComment();continue}if(this.peek()==="*"){this.skipBlockComment();continue}}if(/\d/.test(e)||e==="."&&/\d/.test(this.peek())){this.readNumber();continue}if(e==='"'||e==="'"){this.readString(e);continue}if(/[a-zA-Z_]/.test(e)){this.readIdentifier();continue}if(e==="#"&&/[0-9A-Fa-f]/.test(this.peek())){this.readColor();continue}if(!this.handlePunctuation(e)&&!this.handleOperator())throw new Error(`Unexpected character: '${e}' at ${this.line}:${this.column}`)}for(;this.indentStack.length>1;)this.indentStack.pop(),this.addToken(r.DEDENT,"",0);return this.addToken(r.EOF,"",0),this.tokens}advance(e=1){for(let t=0;t<e;t++)this.code[this.pos]===`
`?(this.line++,this.column=1):this.column++,this.pos++}peek(e=1){return this.code[this.pos+e]||""}addToken(e,t,s){this.tokens.push({type:e,value:t,line:this.line,column:this.column,start:this.pos,end:this.pos+s})}lastTokenIsContinuationCue(){if(this.tokens.length===0)return!1;let e=this.tokens[this.tokens.length-1];return e.type===r.COMMA||e.type===r.COLON?!0:!(e.type!==r.OPERATOR||e.value==="=>")}nextLineStartsWithContinuationCue(){let e=this.pos+1;for(;e<this.code.length&&(this.code[e]===" "||this.code[e]==="	");)e++;if(e>=this.code.length||this.code[e]===`
`||this.code[e]==="/"&&this.code[e+1]==="/")return!1;let t=this.code[e];if(t==="+"||t==="*"||t==="/"||t==="%")return!0;if(this.code.startsWith("and",e)){let s=this.code[e+3]||"";return!/[a-zA-Z0-9_]/.test(s)}if(this.code.startsWith("or",e)){let s=this.code[e+2]||"";return!/[a-zA-Z0-9_]/.test(s)}return!1}handleNewline(){if(this.bracketDepth>0||this.lastTokenIsContinuationCue()||this.nextLineStartsWithContinuationCue()){for(this.advance();this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)this.advance();return}this.addToken(r.NEWLINE,`
`,1),this.advance();let e=0;for(;this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)e+=this.code[this.pos]==="	"?4:1,this.advance();if(this.pos>=this.code.length||this.code[this.pos]===`
`||this.code[this.pos]==="/"&&this.peek()==="/")return;let t=this.indentStack[this.indentStack.length-1];if(e>t)this.indentStack.push(e),this.addToken(r.INDENT,"",0);else if(e<t){for(;this.indentStack.length>1&&e<this.indentStack[this.indentStack.length-1];)this.indentStack.pop(),this.addToken(r.DEDENT,"",0);if(e!==this.indentStack[this.indentStack.length-1])throw new Error(`Indentation error at ${this.line}:${this.column}. Expected ${this.indentStack[this.indentStack.length-1]}, got ${e}`)}}skipLineComment(){for(;this.pos<this.code.length&&this.code[this.pos]!==`
`;)this.pos++}skipBlockComment(){this.advance(),this.advance();let e=1;for(;this.pos<this.code.length&&e>0;)this.code[this.pos]==="/"&&this.peek()==="*"?(e++,this.advance(),this.advance()):this.code[this.pos]==="*"&&this.peek()==="/"?(e--,this.advance(),this.advance()):this.code[this.pos]===`
`?(this.line++,this.column=1,this.pos++):this.advance();if(e>0)throw new Error(`Unterminated block comment at ${this.line}:${this.column}`)}readNumber(){let e="",t=!1,s=this.pos;for(;this.pos<this.code.length&&(/\d/.test(this.code[this.pos])||this.code[this.pos]===".");){if(this.code[this.pos]==="."){if(t)break;t=!0}e+=this.code[this.pos],this.advance()}if(this.code[this.pos]==="e"||this.code[this.pos]==="E")for(e+=this.code[this.pos],this.advance(),(this.code[this.pos]==="+"||this.code[this.pos]==="-")&&(e+=this.code[this.pos],this.advance());this.pos<this.code.length&&/\d/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:r.NUMBER,value:e,line:this.line,column:this.column-e.length,start:s,end:this.pos})}readString(e){let t="",s=this.pos,c=this.line,d=this.column;for(this.advance();this.pos<this.code.length&&this.code[this.pos]!==e;){if(this.code[this.pos]===`
`)throw new Error(`Unterminated string literal at ${c}:${d}. String contains unescaped newline.`);if(this.code[this.pos]==="\\"){if(this.advance(),this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${c}:${d}. Unexpected end of input after escape character.`);let g=this.code[this.pos];switch(g){case"n":t+=`
`;break;case"t":t+="	";break;case"r":t+="\r";break;case"\\":t+="\\";break;case'"':t+='"';break;case"'":t+="'";break;case"0":t+="\0";break;case"b":t+="\b";break;case"f":t+="\f";break;case"v":t+="\v";break;case"u":if(this.pos+4<this.code.length){let b=this.code.slice(this.pos+1,this.pos+5);/^[0-9A-Fa-f]{4}$/.test(b)?(t+=String.fromCharCode(Number.parseInt(b,16)),this.advance(),this.advance(),this.advance(),this.advance()):t+="\\u"}else t+="\\u";break;case"x":if(this.pos+2<this.code.length){let b=this.code.slice(this.pos+1,this.pos+3);/^[0-9A-Fa-f]{2}$/.test(b)?(t+=String.fromCharCode(Number.parseInt(b,16)),this.advance(),this.advance()):t+="\\x"}else t+="\\x";break;default:t+=g}}else t+=this.code[this.pos];this.advance()}if(this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${c}:${d}. Missing closing quote.`);this.advance(),this.tokens.push({type:r.STRING,value:t,line:this.line,column:this.column-t.length-2,start:s,end:this.pos})}readIdentifier(){let e="",t=this.pos;for(;this.pos<this.code.length&&/[a-zA-Z0-9_]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();if(e==="true"||e==="false")this.tokens.push({type:r.BOOLEAN,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos});else if(e==="na"){let s=this.pos;for(;s<this.code.length&&(this.code[s]===" "||this.code[s]==="	");)s++;let c=this.code[s]==="(";this.tokens.push({type:c?r.IDENTIFIER:r.NA,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}else Mt.has(e)||Te.includes(e)?["and","or","not"].includes(e)?this.tokens.push({type:r.OPERATOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:r.KEYWORD,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:r.IDENTIFIER,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}readColor(){let e="#",t=this.pos;for(this.advance();this.pos<this.code.length&&/[0-9A-Fa-f]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:r.COLOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}handlePunctuation(e){if(e===":"&&this.peek()==="=")return!1;let t={"(":r.LPAREN,")":r.RPAREN,"[":r.LBRACKET,"]":r.RBRACKET,"{":r.LBRACE,"}":r.RBRACE,",":r.COMMA,":":r.COLON,".":r.DOT};return t[e]?(e==="("||e==="["||e==="{"?this.bracketDepth++:(e===")"||e==="]"||e==="}")&&this.bracketDepth>0&&this.bracketDepth--,this.addToken(t[e],e,1),this.advance(),!0):!1}handleOperator(){for(let e of Tt)if(this.code.slice(this.pos,this.pos+e.length)===e)return this.addToken(r.OPERATOR,e,e.length),this.advance(e.length),!0;return!1}},ce=class extends Error{constructor(e,t,s,c){super(`[line ${t}:${s}] Error at '${c}': ${e}`),this.name="ParseError",this.line=t,this.column=s,this.tokenValue=c}},Rt=1e5,Ee=["int","float","bool","string","color","line","label","box","table","array","map","matrix"],Lt=class{constructor(e){if(this.current=0,this.errors=[],this.recursionDepth=0,e.length>1e5)throw new Error(`Input too large: ${e.length} tokens exceeds maximum of ${Rt}`);this.tokens=e}match(...e){for(let t of e)if(this.check(t))return this.advance(),!0;return!1}matchOperator(...e){return(this.check(r.OPERATOR)||this.check(r.KEYWORD))&&e.includes(this.peek().value)?(this.advance(),!0):!1}check(e){return this.isAtEnd()?!1:this.peek().type===e}advance(){return this.isAtEnd()||this.current++,this.previous()}isAtEnd(){return this.peek().type===r.EOF}peek(){return this.tokens[this.current]}peekNext(){return this.tokens[this.current+1]}previous(){return this.tokens[this.current-1]}consume(e,t){if(this.check(e))return this.advance();throw this.error(this.peek(),t)}error(e,t){return new ce(t,e.line,e.column,e.value)}synchronize(){for(this.advance();!this.isAtEnd();){if(this.previous().type===r.NEWLINE)return;switch(this.peek().type){case r.KEYWORD:case r.RBRACE:case r.RPAREN:case r.RBRACKET:return}this.advance()}}checkTypeAnnotation(){if(!this.check(r.IDENTIFIER))return!1;let e=this.peek().value;return Ee.includes(e)}checkTypeAnnotationWithToken(e){return Ee.includes(e.value)}withLocation(e,t,s){let c=s||this.previous();return{...e,start:t.start,end:c.end,loc:{start:{line:t.line,column:t.column},end:{line:c.line,column:c.column}}}}},Pt=class extends Lt{parseExpression(){if(this.recursionDepth++,this.recursionDepth>500)throw this.error(this.peek(),"Maximum recursion depth (500) exceeded. Expression is too deeply nested.");try{return this.parseTernary()}finally{this.recursionDepth--}}parseTernary(){let e=this.parseLogicalOr();if(this.check(r.OPERATOR)&&this.peek().value==="?"){this.advance();let t=this.parseExpression();if(!this.match(r.COLON))throw this.error(this.peek(),"Expected : in ternary.");return{type:"ConditionalExpression",test:e,consequent:t,alternate:this.parseExpression()}}return e}parseLogicalOr(){let e=this.parseLogicalAnd();for(;this.matchOperator("or");){let s=this.parseLogicalAnd();e={type:"BinaryExpression",operator:"or",left:e,right:s}}return e}parseLogicalAnd(){let e=this.parseEquality();for(;this.matchOperator("and");){let s=this.parseEquality();e={type:"BinaryExpression",operator:"and",left:e,right:s}}return e}parseEquality(){let e=this.parseComparison();for(;this.matchOperator("==","!=");){let t=this.previous().value,s=this.parseComparison();e={type:"BinaryExpression",operator:t,left:e,right:s}}return e}parseComparison(){let e=this.parseTerm();for(;this.matchOperator(">","<",">=","<=");){let t=this.previous().value,s=this.parseTerm();e={type:"BinaryExpression",operator:t,left:e,right:s}}return e}parseTerm(){let e=this.parseFactor();for(;this.matchOperator("+","-");){let t=this.previous().value,s=this.parseFactor();e={type:"BinaryExpression",operator:t,left:e,right:s}}return e}parseFactor(){let e=this.parseUnary();for(;this.matchOperator("*","/","%");){let t=this.previous().value,s=this.parseUnary();e={type:"BinaryExpression",operator:t,left:e,right:s}}return e}parseUnary(){return this.matchOperator("not","-","+")?{type:"UnaryExpression",operator:this.previous().value,argument:this.parseUnary(),prefix:!0}:this.parseCallOrMember()}parseCallOrMember(){let e=this.parsePrimary();for(;;)if(this.match(r.LPAREN))e=this.finishCall(e);else if(this.match(r.DOT)){let t=this.consumeIdentifierLike("Expected property name after .");e={type:"MemberExpression",object:e,property:{type:"Identifier",name:t.value},computed:!1}}else if(this.match(r.LBRACKET)){let t=this.parseExpression();this.consume(r.RBRACKET,"Expected ]"),e={type:"MemberExpression",object:e,property:t,computed:!0}}else if(this.isGenericCallStart()){this.advance();let t=[];do t.push(this.parseTypeAnnotation());while(this.match(r.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.");if(this.check(r.LPAREN))this.advance(),e=this.finishCall(e,t);else throw this.error(this.peek(),"Expected ( after generic arguments.")}else break;return e}finishCall(e,t){let s=[];if(!this.check(r.RPAREN))do if((this.check(r.IDENTIFIER)||this.check(r.KEYWORD))&&this.peekNext()?.value==="="){let c=this.consumeIdentifierLike("Expected argument name.").value;this.advance();let d=this.parseExpression();s.push({type:"AssignmentExpression",operator:"=",left:{type:"Identifier",name:c},right:d})}else s.push(this.parseExpression());while(this.match(r.COMMA));return this.consume(r.RPAREN,"Expected ) after arguments."),{type:"CallExpression",callee:e,arguments:s,typeArguments:t}}consumeIdentifierLike(e){if(this.check(r.IDENTIFIER)||this.check(r.KEYWORD))return this.advance();throw this.error(this.peek(),e)}isGenericCallStart(){if(!(this.check(r.OPERATOR)&&this.peek().value==="<"))return!1;let e=this.current,t=0;for(;e<this.tokens.length;){let s=this.tokens[e];if(s.type===r.OPERATOR&&s.value==="<"){t++,e++;continue}if(s.type===r.OPERATOR&&s.value===">"){if(t--,t===0)return this.tokens[e+1]?.type===r.LPAREN;if(t<0)return!1;e++;continue}if(t>0&&!(s.type===r.IDENTIFIER||s.type===r.KEYWORD||s.type===r.COMMA||s.type===r.LBRACKET||s.type===r.RBRACKET))return!1;e++}return!1}},Bt=class extends Pt{parse(){return this.parseWithErrors().program}parseWithErrors(){this.errors=[];let e=[],t=5;for(;!this.isAtEnd();)if(!this.match(r.NEWLINE))try{let s=this.parseStatement();s&&e.push(s)}catch(s){if(s instanceof ce)this.errors.push(s);else if(s instanceof Error){let c=this.peek();this.errors.push(new ce(s.message,c.line,c.column,c.value))}this.synchronize()}return{program:{type:"Program",body:e,version:t},errors:this.errors,hasErrors:this.errors.length>0}}getErrors(){return[...this.errors]}parseStatement(){if(this.match(r.KEYWORD)){let t=this.previous().value;switch(t){case"if":return this.parseIfStatement();case"for":return this.parseForStatement();case"while":return this.parseWhileStatement();case"return":return this.parseReturnStatement();case"break":return{type:"BreakStatement"};case"continue":return{type:"ContinueStatement"};case"var":case"varip":case"const":case"let":return this.parseQualifiedDeclarationList(t);case"switch":return this.parseSwitchStatement();case"type":return this.parseTypeDefinition();case"import":return this.parseImportStatement();case"export":return this.parseExportDeclaration();case"method":return this.parseMethodDeclaration()}this.current--}if(this.check(r.IDENTIFIER)&&this.peekNext()?.type===r.LPAREN&&this.isFunctionDeclaration())return this.parseFunctionDeclaration();if(this.check(r.IDENTIFIER)||this.check(r.LBRACKET)||this.checkTypeAnnotation()){let t=this.current;try{let s=this.parseVariableOrAssignment();if(!this.check(r.COMMA))return s;let c=[s];for(;this.match(r.COMMA);)c.push(this.parseVariableOrAssignment());return{type:"BlockStatement",body:c}}catch(s){if(!(s instanceof ce))throw s;this.current=t}}let e=this.parseExpression();if(this.check(r.COMMA)){let t=[{type:"ExpressionStatement",expression:e}];for(;this.match(r.COMMA);)t.push({type:"ExpressionStatement",expression:this.parseExpression()});if(this.match(r.NEWLINE)||this.check(r.DEDENT)||this.isAtEnd())return{type:"BlockStatement",body:t};throw this.error(this.peek(),"Expected newline after statement.")}if(this.match(r.NEWLINE)||this.check(r.DEDENT)||this.isAtEnd())return{type:"ExpressionStatement",expression:e};throw this.error(this.peek(),"Expected newline after statement.")}parseBlock(){for(;this.match(r.NEWLINE););this.consume(r.INDENT,"Expected indentation for block.");let e=[];for(;!this.check(r.DEDENT)&&!this.isAtEnd();){if(this.match(r.NEWLINE))continue;let t=this.parseStatement();t&&e.push(t)}return this.consume(r.DEDENT,"Expected end of block (dedent)."),{type:"BlockStatement",body:e}}parseIfStatement(){let e=this.parseExpression(),t;this.check(r.NEWLINE)?(this.advance(),t=this.parseBlock()):t=this.parseBlock();let s;return this.check(r.KEYWORD)&&this.peek().value==="else"&&(this.advance(),this.check(r.NEWLINE)?(this.advance(),s=this.parseBlock()):this.check(r.KEYWORD)&&this.peek().value==="if"?(this.advance(),s=this.parseIfStatement()):s=this.parseBlock()),{type:"IfStatement",test:e,consequent:t,alternate:s}}parseWhileStatement(){let e=this.parseExpression();return this.match(r.NEWLINE)?{type:"WhileStatement",test:e,body:this.parseBlock()}:{type:"WhileStatement",test:e,body:this.parseBlock()}}parseForStatement(){let e;if(this.match(r.LBRACKET)){let s=[];do{let g=this.consume(r.IDENTIFIER,"Expected identifier in tuple.").value;s.push({type:"Identifier",name:g})}while(this.match(r.COMMA));if(this.consume(r.RBRACKET,"Expected ]"),e=s,this.check(r.KEYWORD)&&this.peek().value==="in")this.advance();else throw this.error(this.peek(),'Expected "in" after tuple in for loop.');let c=this.parseExpression(),d;if(this.match(r.NEWLINE))d=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:e,right:c,body:d}}let t={type:"Identifier",name:this.consume(r.IDENTIFIER,"Expected variable name after for.").value};if(this.check(r.KEYWORD)&&this.peek().value==="in"){this.advance();let s=this.parseExpression(),c;if(this.match(r.NEWLINE))c=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:t,right:s,body:c}}if(this.check(r.OPERATOR)&&this.peek().value==="="){this.advance();let s=this.parseExpression(),c=this.consume(r.IDENTIFIER,'Expected "to" in for loop.');if(c.value!=="to")throw this.error(c,'Expected "to".');let d=this.parseExpression(),g;if(this.check(r.IDENTIFIER)&&this.peek().value==="by"&&(this.advance(),g=this.parseExpression()),this.match(r.NEWLINE)){let b=this.parseBlock();return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:t,right:s},test:{type:"BinaryExpression",operator:"<=",left:t,right:d},update:g,body:b}}throw this.error(this.peek(),"Expected newline before loop body.")}throw this.error(this.peek(),'Expected "=" or "in" in for loop.')}parseReturnStatement(){return this.check(r.NEWLINE)?{type:"ReturnStatement"}:{type:"ReturnStatement",argument:this.parseExpression()}}parseSwitchStatement(){let e;this.match(r.NEWLINE)||(e=this.parseExpression(),this.consume(r.NEWLINE,"Expected newline after switch discriminant.")),this.consume(r.INDENT,"Expected indentation for switch body.");let t=[];for(;!this.check(r.DEDENT)&&!this.isAtEnd();){if(this.match(r.NEWLINE))continue;let s=null;if(this.check(r.OPERATOR)&&this.peek().value==="=>")this.advance(),s=null;else{s=this.parseExpression();let d=this.consume(r.OPERATOR,"Expected => in switch case.");if(d.value!=="=>")throw this.error(d,"Expected =>")}let c;this.match(r.NEWLINE)?c=this.parseBlock():c=this.parseExpression(),t.push({type:"SwitchCase",test:s,consequent:c}),this.match(r.NEWLINE)}return this.consume(r.DEDENT,"Expected dedent after switch."),{type:"SwitchStatement",discriminant:e,cases:t}}parseTypeDefinition(){let e=this.consume(r.IDENTIFIER,"Expected type name.").value;this.consume(r.NEWLINE,"Expected newline after type name."),this.consume(r.INDENT,"Expected indentation for type fields.");let t=[];for(;!this.check(r.DEDENT)&&!this.isAtEnd();){if(this.match(r.NEWLINE))continue;let s;if(this.checkTypeAnnotation())s=this.parseTypeAnnotation();else if(this.isUserTypeFieldPrefix())for(this.advance();this.check(r.LBRACKET)&&this.peekNext()?.type===r.RBRACKET;)this.advance(),this.advance();let c=this.consume(r.IDENTIFIER,"Expected field name.").value,d=null;this.check(r.OPERATOR)&&this.peek().value==="="&&(this.advance(),d=this.parseExpression()),t.push({type:"VariableDeclaration",id:{type:"Identifier",name:c},init:d,kind:"let",typeAnnotation:s}),this.match(r.NEWLINE)}return this.consume(r.DEDENT,"Expected dedent after type definition."),{type:"TypeDefinition",name:e,fields:t}}parseFunctionDeclaration(){let e=this.consume(r.IDENTIFIER,"Expected function name.").value;this.consume(r.LPAREN,"Expected ( after function name.");let t=[];if(!this.check(r.RPAREN))do{let d;if(this.check(r.IDENTIFIER)){let b=this.peekNext();if((b?.type===r.IDENTIFIER||b?.value==="<"||this.checkTypeAnnotation())&&(this.checkTypeAnnotation()||b?.type===r.IDENTIFIER&&!["=",",",")"].includes(b.value)))try{let A=this.current;d=this.parseTypeAnnotation(),this.check(r.IDENTIFIER)||(this.current=A,d=void 0)}catch{d=void 0}}let g=this.consume(r.IDENTIFIER,"Expected parameter name.").value;t.push({type:"Identifier",name:g,typeAnnotation:d}),this.check(r.OPERATOR)&&this.peek().value==="="&&(this.advance(),this.parseExpression())}while(this.match(r.COMMA));this.consume(r.RPAREN,"Expected ) after parameters.");let s=this.consume(r.OPERATOR,"Expected =>");if(s.value!=="=>")throw this.error(s,"Expected => in function declaration.");let c;return this.match(r.NEWLINE)?c=this.parseBlock():c=this.parseExpression(),{type:"FunctionDeclaration",id:{type:"Identifier",name:e},params:t,body:c}}isUserTypeFieldPrefix(){if(!this.check(r.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===r.LBRACKET&&this.tokens[e+1]?.type===r.RBRACKET;)e+=2;return this.tokens[e]?.type===r.IDENTIFIER}isUserTypePrefix(){if(!this.check(r.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===r.LBRACKET&&this.tokens[e+1]?.type===r.RBRACKET;)e+=2;if(this.tokens[e]?.type!==r.IDENTIFIER)return!1;let t=this.tokens[e+1];return!t||t.type!==r.OPERATOR?!1:["=",":=","+=","-=","*=","/=","%="].includes(t.value)}parseVariableOrAssignment(){let e=this.tryParseLeadingTypeAnnotation(),t;if(this.match(r.LBRACKET)){let b=[];do{let A=this.consume(r.IDENTIFIER,"Expected identifier in tuple.").value;b.push({type:"Identifier",name:A})}while(this.match(r.COMMA));this.consume(r.RBRACKET,"Expected ]"),t=b}else{let b={type:"Identifier",name:this.consume(r.IDENTIFIER,"Expected identifier.").value};for(;this.match(r.DOT);){let A=this.consumeIdentifierLike("Expected property name after .").value;b={type:"MemberExpression",object:b,property:{type:"Identifier",name:A},computed:!1}}t=b}let s=this.consume(r.OPERATOR,"Expected = or :="),c=s.value,d=new Set(["+=","-=","*=","/=","%="]);if(c!=="="&&c!==":="&&!d.has(c))throw this.error(s,"Expected = or := in assignment.");let g=this.parseExpression();if(c===":="||d.has(c)||c==="="&&!Array.isArray(t)&&t.type==="MemberExpression")return{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:c===":="?":=":c==="="?"=":c,left:t,right:g}};if(!Array.isArray(t)&&t.type==="MemberExpression")throw this.error(this.peek(),"Invalid variable declaration with member expression.");return{type:"VariableDeclaration",id:t,init:g,kind:"let",typeAnnotation:e}}parseVariableDeclaration(e){let t=this.tryParseLeadingTypeAnnotation(),s=this.consume(r.IDENTIFIER,"Expected variable name.").value;this.consume(r.OPERATOR,"Expected =");let c=this.parseExpression();return{type:"VariableDeclaration",id:{type:"Identifier",name:s},init:c,kind:e,typeAnnotation:t}}parseQualifiedDeclarationList(e){let t=this.parseVariableDeclaration(e);if(!this.check(r.COMMA))return t;let s=[t];for(;this.match(r.COMMA);){let c=e;this.check(r.KEYWORD)&&["var","varip","const","let"].includes(this.peek().value)&&(c=this.advance().value),s.push(this.parseQualifiedListItem(c))}return{type:"BlockStatement",body:s}}parseQualifiedListItem(e){let t=this.tryParseLeadingTypeAnnotation(),s=this.consume(r.IDENTIFIER,"Expected variable name.").value,c=this.consume(r.OPERATOR,"Expected = or :="),d=c.value,g=new Set(["+=","-=","*=","/=","%="]);if(d!=="="&&d!==":="&&!g.has(d))throw this.error(c,"Expected = or := in assignment.");let b=this.parseExpression();return d===":="||g.has(d)?{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:d===":="?":=":d,left:{type:"Identifier",name:s},right:b}}:{type:"VariableDeclaration",id:{type:"Identifier",name:s},init:b,kind:e,typeAnnotation:t}}parseImportStatement(){let e=this.consume(r.STRING,"Expected library path string.").value,t;return(this.check(r.KEYWORD)||this.check(r.IDENTIFIER))&&this.peek().value==="as"&&(this.advance(),t=this.consume(r.IDENTIFIER,"Expected alias name.").value),{type:"ImportStatement",source:e,as:t}}parseExportDeclaration(){if(this.check(r.KEYWORD)){let e=this.peek().value;if(e==="type"){this.advance();let t=this.parseTypeDefinition();return t.export=!0,t}if(["var","varip","const","let"].includes(e)){this.advance();let t=this.parseVariableDeclaration(e);return t.export=!0,t}if(e==="method"){this.advance();let t=this.parseMethodDeclaration();return t.export=!0,t}}if(this.check(r.IDENTIFIER)&&this.peekNext()?.type===r.LPAREN&&this.isFunctionDeclaration()){let e=this.parseFunctionDeclaration();return e.export=!0,e}throw this.error(this.peek(),"Unexpected export target.")}parseMethodDeclaration(){let e=this.parseFunctionDeclaration();return e.isMethod=!0,e}parseTypeAnnotation(){let e=this.consume(r.IDENTIFIER,"Expected type name.").value,t;if(this.matchOperator("<")){t=[];do t.push(this.parseTypeAnnotation());while(this.match(r.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.")}for(;this.check(r.LBRACKET)&&this.peekNext()?.type===r.RBRACKET;)this.advance(),this.advance();return{type:"TypeAnnotation",name:e,arguments:t}}tryParseLeadingTypeAnnotation(){if(!this.checkTypeAnnotation()&&!this.isUserTypePrefix())return;let e=this.current;try{let t=this.parseTypeAnnotation();if(!this.check(r.IDENTIFIER)){this.current=e;return}return t}catch{this.current=e;return}}parsePrimary(){if(this.check(r.KEYWORD)&&this.peek().value==="if")return this.advance(),this.parseIfExpression();if(this.check(r.KEYWORD)&&this.peek().value==="switch"){this.advance();let e=this.parseSwitchStatement();return{type:"SwitchExpression",discriminant:e.discriminant,cases:e.cases}}if(this.match(r.NUMBER)){let e=this.previous();return this.withLocation({type:"Literal",value:Number(e.value),raw:e.value,kind:"number"},e)}if(this.match(r.STRING)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"string"},e)}if(this.match(r.BOOLEAN)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value==="true",raw:e.value,kind:"boolean"},e)}if(this.match(r.NA)){let e=this.previous();return this.withLocation({type:"Literal",value:null,raw:"na",kind:"na"},e)}if(this.match(r.COLOR)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"color"},e)}if(this.match(r.IDENTIFIER)){let e=this.previous();return this.withLocation({type:"Identifier",name:e.value},e)}if(this.match(r.LPAREN)){let e=this.parseExpression();return this.consume(r.RPAREN,"Expected ) after expression."),e}if(this.match(r.LBRACKET)){let e=this.previous(),t=[];if(!this.check(r.RBRACKET))do t.push(this.parseExpression());while(this.match(r.COMMA));return this.consume(r.RBRACKET,"Expected ] after array elements."),this.withLocation({type:"ArrayExpression",elements:t},e)}throw this.error(this.peek(),"Expect expression.")}parseIfExpression(){let e=[],t=this.parseExpression(),s=this.parseIfExpressionConsequent();for(e.push({type:"SwitchCase",test:t,consequent:s});this.check(r.KEYWORD)&&this.peek().value==="else";){if(this.advance(),this.check(r.KEYWORD)&&this.peek().value==="if"){this.advance();let d=this.parseExpression(),g=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:d,consequent:g});continue}let c=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:null,consequent:c});break}return{type:"SwitchExpression",discriminant:void 0,cases:e}}parseIfExpressionConsequent(){return this.match(r.NEWLINE)?this.parseBlock():this.parseExpression()}isFunctionDeclaration(){let e=this.current+1;if(this.tokens[e].type!==r.LPAREN)return!1;for(;e<this.tokens.length&&this.tokens[e].type!==r.RPAREN;)e++;return e>=this.tokens.length?!1:(e++,this.tokens[e]?.value==="=>")}};var $e=1e6;function Re(e){if(e.length>1e6)throw new Error(`Input too large: ${e.length} characters exceeds maximum of ${$e}`)}function ie(e){return Re(e),new Bt(new $t(e).tokenize()).parse()}var j=()=>{throw Error("Unsupported or invalid Pine subset syntax")},Ot=new Map([["or",1],["and",2],["==",3],["!=",3],[">",4],["<",4],[">=",4],["<=",4],["+",5],["-",5],["*",6],["/",6],["%",6]]),J=e=>({type:"Identifier",name:e}),ue=(e,t)=>({type:"Literal",value:e,kind:t}),fe=/[ \t]+|\/\/[^\n]*|\n|[A-Za-z_][A-Za-z0-9_]*|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|"(?:[^"\\\n]|\\["\\])*"|'(?:[^'\\\n]|\\['\\])*'|=>|:=|==|!=|>=|<=|[()+*/%.,?=:<>\[\]-]/gy;function Ft(e){let t=0,s=!0,c=0,d=[];for(;t<e.length;){fe.lastIndex=t;let g=fe.exec(e);g||j();let b=g[0];if(t=fe.lastIndex,/^[ \t]/.test(b)){s&&(c+=b.replace(/\t/g,"    ").length);continue}if(!b.startsWith("//")){if(b===`
`){d.push(b),s=!0,c=0;continue}s&&(c&&d.push("INDENT:"+c),s=!1),d.push(b),d.length>4096&&j()}}return d}function Dt(e){let t=Ft(e),s=[],c=0,d=0,g=()=>t[c],b=()=>t[c++],A=v=>g()===v&&(++c,!0),L=v=>{A(v)||j()},D=v=>typeof v=="string"&&/^[A-Za-z_][A-Za-z0-9_]*$/.test(v)&&!["if","for","while","switch","var","varip","let","const","import","export","type","method","return","and","or","not","true","false","na"].includes(v);function H(){let v=b();if(v==="("){let k=w();return L(")"),k}if(["not","+","-"].includes(v))return{type:"UnaryExpression",operator:v,argument:w(7),prefix:!0};if(v==="true"||v==="false")return ue(v==="true","boolean");if(v==="na"&&g()!=="(")return ue(null,"na");if(v==="na"&&g()==="(")return J(v);if(typeof v=="string"&&/^(?:\d|\.\d)/.test(v)){let k=Number(v);return Number.isFinite(k)||j(),ue(k,"number")}if(typeof v=="string"&&/^["']/.test(v))return ue(v.slice(1,-1).replace(/\\(["'\\])/g,"$1"),"string");if(D(v))return J(v);j()}function w(v=0){++d>40&&j();let k=H();for(;;){if(A(".")){let G=b();D(G)||j(),k={type:"MemberExpression",object:k,property:J(G),computed:!1};continue}if(A("[")){let G=w();L("]"),k={type:"MemberExpression",object:k,property:G,computed:!0};continue}if(A("(")){let G=[];if(!A(")"))for(;;){if(D(g())&&t[c+1]==="="){let ae=J(b());L("="),G.push({type:"AssignmentExpression",operator:"=",left:ae,right:w()})}else G.push(w());if(A(")"))break;L(",")}k={type:"CallExpression",callee:k,arguments:G};continue}let V=g(),T=Ot.get(V);if(T===void 0||T<v)break;b(),k={type:"BinaryExpression",operator:V,left:k,right:w(T+1)}}if(v===0&&A("?")){let V=w();L(":"),k={type:"ConditionalExpression",test:k,consequent:V,alternate:w()}}return d--,k}function q(){L(`
`),b()!=="INDENT:4"&&j();let k=b();return D(k)||j(),L(":="),{type:"BlockStatement",body:[{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:":=",left:J(k),right:w()}}]}}for(;c<t.length;)if(!A(`
`)){if(A("if")){let v=w(),k=q(),V=null;g()===`
`&&t[c+1]==="else"&&(b(),b(),V=q()),s.push({type:"IfStatement",test:v,consequent:k,...V?{alternate:V}:{}})}else if(A("for")){let v=b();D(v)||j(),L("=");let k=w();L("to");let V=w(),T=A("by")?w():null;s.push({type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:J(v),right:k},test:{type:"BinaryExpression",operator:"<=",left:J(v),right:V},...T?{update:T}:{},body:q()})}else if(A("[")){let v=[];do{let k=b();D(k)||j(),v.push(J(k)),v.length>8&&j()}while(A(","));L("]"),L("="),s.push({type:"VariableDeclaration",id:v,init:w(),kind:"let"})}else if(g()==="float"&&D(t[c+1])&&t[c+2]==="="){b();let v=b();L("="),s.push({type:"VariableDeclaration",id:J(v),init:w(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:"float"}})}else if(A("var")){let v=["float","int"].includes(g())?b():null,k=b();D(k)||j(),L("="),s.push({type:"VariableDeclaration",id:J(k),init:w(),kind:"var",...v?{typeAnnotation:{type:"TypeAnnotation",name:v}}:{}})}else if(D(g())&&t[c+1]===":="){let v=b();L(":="),s.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:":=",left:J(v),right:w()}})}else if(D(g())&&t[c+1]==="="){let v=b();L("="),s.push({type:"VariableDeclaration",id:J(v),init:w(),kind:"let"})}else{let v=w();A("=>")?((v.type!=="CallExpression"||v.callee.type!=="Identifier"||v.arguments.some(k=>k.type!=="Identifier")||v.arguments.length>8)&&j(),s.push({type:"FunctionDeclaration",id:v.callee,params:v.arguments,body:w()})):s.push({type:"ExpressionStatement",expression:v})}c<t.length&&L(`
`),s.length>128&&j()}return s}function de(e,t){let s=d=>JSON.stringify(d,(g,b)=>["loc","start","end","raw"].includes(g)?void 0:b),c=d=>Array.isArray(d)?d.map(c):d&&typeof d=="object"?Object.fromEntries(Object.keys(d).filter(g=>!["loc","start","end","raw"].includes(g)).sort().map(g=>[g,c(d[g])])):d;s(c(Dt(e)))!==s(c(t.body))&&j()}var P=Number.isFinite,ge=["open","high","low","close","volume"],S=e=>{throw Error(e)},U=e=>e?.type==="Identifier"?e.name:null,ye=e=>e?.type==="MemberExpression"&&!e.computed?U(e.object)+"."+U(e.property):null,pe=e=>U(e)||ye(e),z=e=>e?.type==="Literal"?e.value:S("Literal argument required"),Z=e=>P(e)?e:NaN,W=(e,t)=>P(e)&&P(t),me={"+":(e,t)=>W(e,t)?e+t:NaN,"-":(e,t)=>W(e,t)?e-t:NaN,"*":(e,t)=>W(e,t)?e*t:NaN,"/":(e,t)=>W(e,t)&&t!==0?e/t:NaN,"%":(e,t)=>W(e,t)&&t!==0?e%t:NaN,">":(e,t)=>W(e,t)&&e>t,"<":(e,t)=>W(e,t)&&e<t,">=":(e,t)=>W(e,t)&&e>=t,"<=":(e,t)=>W(e,t)&&e<=t,"==":(e,t)=>(W(e,t)||typeof e=="boolean"&&typeof t=="boolean")&&e===t,"!=":(e,t)=>(W(e,t)||typeof e=="boolean"&&typeof t=="boolean")&&e!==t,and:(e,t)=>X(e)&&X(t),or:(e,t)=>X(e)||X(t)};function X(e){return typeof e!="boolean"&&S("Boolean condition required"),e}function Le(e){return(!Number.isInteger(e)||e<1||e>500)&&S("Length must be an integer between 1 and 500"),e}function ne(e,t,s){let c=[],d=[],g=NaN;for(let b of e){if(P(b)){if(d.push(b),d.length>t&&d.shift(),s==="ema"&&P(g))g+=2/(t+1)*(b-g);else if(s==="rma"&&P(g))g+=(b-g)/t;else if(d.length===t){let A=d.reduce((L,D)=>L+D,0)/t;["sma","rma","ema"].includes(s)&&(g=A),s==="wma"&&(g=d.reduce((L,D,H)=>L+D*(H+1),0)/(t*(t+1)/2)),s==="stdev"&&(g=Math.sqrt(d.reduce((L,D)=>L+(D-A)**2,0)/t))}}c.push(g)}return c}var Vt=/^\/\/@version=(5|6)[ \t]*\n/;function oe(e,t,{interval:s,now:c=Date.now(),alertReplay:d=!1}={}){(typeof e!="string"||e.length>16384||!Array.isArray(t)||t.length<1||t.length>2e3)&&S("Invalid input size");let g=e.replace(/\r\n?/g,`
`).trimStart(),b=Vt.exec(g);(!b||/^\s*\/\/\s*@version\b/m.test(g.slice(b[0].length)))&&S("Pine v5 or v6 required");let A=ie(g);de(g,A),(A?.type!=="Program"||!A.body?.length||A.body.length>128)&&S("Invalid program");let L=A.body[0]?.expression;(L?.type!=="CallExpression"||U(L.callee)!=="indicator"||typeof z(L.arguments[0])!="string")&&S("Only indicator declarations are supported");for(let l of L.arguments.slice(1))(l.type!=="AssignmentExpression"||l.operator!=="="||U(l.left)!=="overlay"||typeof z(l.right)!="boolean")&&S("Unsupported indicator option");let D=t.length,H=l=>Array(D).fill(l),w=new Map;for(let l of ge)w.set(l,t.map(x=>Z(x[l])));w.set("hl2",t.map(l=>(l.high+l.low)/2)),w.set("hlc3",t.map(l=>(l.high+l.low+l.close)/3)),w.set("ohlc4",t.map(l=>(l.open+l.high+l.low+l.close)/4)),w.set("bar_index",t.map((l,x)=>x));let q=l=>t.map((x,M)=>M?Math.max(x.high-x.low,Math.abs(x.high-t[M-1].close),Math.abs(x.low-t[M-1].close)):l?x.high-x.low:NaN),v=new Map,k=[],V=[],T=new Map;function G(l,x=0){(!l||x>24)&&S("Higher timeframe expression exceeds limit");let M=$=>G($,x+1);if(l.type==="Identifier"&&[...ge,"hl2","hlc3","ohlc4","bar_index"].includes(l.name))return l.name;if(l.type==="Literal"&&P(l.value)&&typeof l.value=="number")return String(l.value);if(l.type==="UnaryExpression"&&["+","-"].includes(l.operator))return"("+l.operator+M(l.argument)+")";if(l.type==="BinaryExpression"&&["+","-","*","/","%"].includes(l.operator))return"("+M(l.left)+l.operator+M(l.right)+")";if(l.type==="MemberExpression"&&l.computed&&Number.isInteger(z(l.property))&&l.property.value>=0&&l.property.value<=2e3)return"("+M(l.object)+")["+l.property.value+"]";if(l.type==="CallExpression"&&["ta.sma","ta.ema","ta.rma","ta.wma","ta.stdev","ta.rsi","ta.change","ta.atr","ta.roc","ta.cci","ta.highest","ta.lowest","ta.stoch","ta.vwma","ta.variance","ta.dev","ta.linreg","ta.mom","ta.cum","math.sum","math.abs","math.sqrt","math.log","math.min","math.max","math.avg","math.pow","nz"].includes(pe(l.callee)))return pe(l.callee)+"("+l.arguments.map(M).join(",")+")";S("Unsupported higher timeframe expression; use numeric OHLCV and supported TA")}function ae(l,x){(!Number.isSafeInteger(s)||s<=0||l<=s||l%s||t.some((o,m)=>o.openTime%s||m&&o.openTime!==t[m-1].openTime+s))&&S("Higher timeframe requires aligned continuous base bars and a larger divisible interval");let M=G(x),$=l+":"+M;if(v.has($))return v.get($);let R=null,y=[],I=[];for(let o of t){let m=o.openTime,_=Math.floor(m/l)*l;!R||R.openTime!==_?R={openTime:_,first:m,open:o.open,high:o.high,low:o.low,close:o.close,volume:o.volume}:(R.high=Math.max(R.high,o.high),R.low=Math.min(R.low,o.low),R.close=o.close,R.volume+=o.volume),R.first===_&&m+s===_+l&&m+s<=c&&y.push({...R}),I.push(y.length-1)}let p=y.length?oe("//@version="+b[1]+`
indicator("Higher context")
plot(`+M+")",y,{interval:l,now:c}).plots[0].points.map(o=>o.value===null?NaN:o.value):[],B=I.map(o=>o<0?NaN:p[o]);return v.set($,B),B}let se=0;function ee(l,{stateful:x=!0,depth:M=0,scope:$=w,funcs:R=T}={}){(!l||++se>512||M>32)&&S("Unsupported expression complexity");let y=(n,a=x)=>ee(n,{stateful:a,depth:M+1,scope:$,funcs:R});if(l.type==="Literal"){if(l.kind==="na")return H(NaN);if(typeof l.value=="number"&&P(l.value)||typeof l.value=="boolean")return H(l.value);S("Unsupported literal")}if(l.type==="Identifier")return $.has(l.name)||S("Unknown identifier: "+l.name),$.get(l.name);if(ye(l)==="ta.tr")return x||S("Conditionally evaluated TA unsupported"),q(!1);if(l.type==="MemberExpression"&&l.computed){let n=z(l.property);(!Number.isInteger(n)||n<0||n>2e3)&&S("Only literal history offsets supported");let a=y(l.object);return a.map((u,i)=>i>=n?a[i-n]:NaN)}if(l.type==="UnaryExpression"){let n=y(l.argument);if(l.operator==="-")return n.map(a=>-Z(a));if(l.operator==="+")return n.map(Z);if(l.operator==="not")return n.map(a=>!X(a));S("Unsupported unary operator")}if(l.type==="BinaryExpression"){Object.hasOwn(me,l.operator)||S("Unsupported operator");let n=y(l.left),a=y(l.right,!["and","or"].includes(l.operator)&&x);return n.map((u,i)=>me[l.operator](u,a[i]))}if(l.type==="ConditionalExpression"){let n=y(l.test),a=y(l.consequent,!1),u=y(l.alternate,!1);return n.map((i,h)=>X(i)?a[h]:u[h])}l.type!=="CallExpression"&&S("Unsupported expression "+l.type);let I=pe(l.callee),p=l.arguments;if(R.has(I)){let n=R.get(I);p.length!==n.params.length&&S("Function argument count mismatch");let a=p.map(i=>y(i)),u=new Map(n.scope);return n.params.forEach((i,h)=>u.set(i,a[h])),ee(n.body,{stateful:x,depth:M+1,scope:u,funcs:n.funcs})}if(I==="request.security"){let n={1:6e4,5:3e5,15:9e5,30:18e5,60:36e5,240:144e5,D:864e5,"1D":864e5};return(!x||$!==w||p.length!==3||ye(p[0])!=="syminfo.tickerid"||!Object.hasOwn(n,z(p[1])))&&S("Only same-symbol literal higher-timeframe numeric expressions with default lookahead_off are supported"),ae(n[z(p[1])],p[2])}if(I==="input.source"){let n=U(p[0]);if((![...ge,"hl2","hlc3","ohlc4"].includes(n)||p.length>2)&&S("Input source requires a built-in OHLCV source"),p.length===2){let u=p[1];typeof z(u.type==="AssignmentExpression"&&u.operator==="="&&U(u.left)==="title"?u.right:u)!="string"&&S("Invalid input source title")}return w.get(n)}if(["input.int","input.float","input.bool"].includes(I)){let n=z(p[0]);(I==="input.bool"?typeof n!="boolean":!P(n)||I==="input.int"&&!Number.isInteger(n))&&S("Invalid input default");let a=new Set;for(let u of p.slice(1)){if(u.type==="Literal"&&typeof u.value=="string"&&!a.has("title")){a.add("title");continue}(u.type!=="AssignmentExpression"||u.operator!=="=")&&S("Unsupported input option");let i=U(u.left),h=z(u.right);(a.has(i)||!["title","minval","maxval","step"].includes(i)||(i==="title"?typeof h!="string":!P(h)))&&S("Unsupported input option"),a.add(i),(i==="minval"&&n<h||i==="maxval"&&n>h||i==="step"&&h<=0)&&S("Invalid input range")}return H(n)}if(I==="na"&&p.length===1)return y(p[0]).map(n=>typeof n=="number"&&!P(n));if(I==="nz"&&(p.length===1||p.length===2)){let n=y(p[0]),a=p.length===2?y(p[1]):H(0);return n.map((u,i)=>P(u)?u:Z(a[i]))}let B={abs:Math.abs,sqrt:Math.sqrt,log:Math.log,log10:Math.log10,exp:Math.exp,ceil:Math.ceil,floor:Math.floor,round:Math.round,sign:Math.sign,sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan};if(I?.startsWith("math.")&&Object.hasOwn(B,I.slice(5))&&p.length===1)return y(p[0]).map(n=>Z(B[I.slice(5)](Z(n))));if(["math.min","math.max","math.avg","math.pow"].includes(I)){(p.length<2||p.length>16||I==="math.pow"&&p.length!==2)&&S("Invalid math argument count");let n=p.map(a=>y(a));return Array.from({length:D},(a,u)=>{let i=n.map(h=>Z(h[u]));return i.every(P)?Z(I==="math.avg"?i.reduce((h,E)=>h+E,0)/i.length:Math[I.slice(5)](...i)):NaN})}(!I?.startsWith("ta.")&&I!=="math.sum"||!x)&&S("Unsupported or conditionally evaluated call: "+I);let o=I.slice(I==="math.sum"?5:3);if(["cross","crossover","crossunder"].includes(o)&&p.length===2){let n=y(p[0]),a=y(p[1]);return n.map((u,i)=>i>0&&W(u,a[i])&&W(n[i-1],a[i-1])&&(o!=="crossunder"&&u>a[i]&&n[i-1]<=a[i-1]||o!=="crossover"&&u<a[i]&&n[i-1]>=a[i-1]))}if(o==="barssince"&&p.length===1){let n=NaN;return y(p[0]).map(a=>(n=X(a)?0:n+1,n))}if(o==="valuewhen"&&p.length===3){let n=z(p[2]);(!Number.isSafeInteger(n)||n<0||n>499)&&S("Valuewhen requires bounded literal occurrence");let a=y(p[0]),u=y(p[1]),i=[];return a.map((h,E)=>(X(h)&&(i.push(Z(u[E])),i.length>n+1&&i.shift()),i.length>n?i[i.length-1-n]:NaN))}function m(n){let a=y(n),u=Le(a[0]);return a.every(i=>i===u)||S("Dynamic length unsupported"),u}if(o==="atr"&&p.length===1)return ne(q(!0),m(p[0]),"rma");if(o==="tr"&&p.length===1){let n=z(p[0]);return typeof n!="boolean"&&S("True range requires literal boolean"),q(n)}if(o==="cum"&&p.length===1){let n=y(p[0]),a=0,u=n.findIndex(P);return u>=0&&n.slice(u).some(i=>!P(i))&&S("Cumulative source contains internal NA"),n.map(i=>P(i)?a+=i:NaN)}function _(n,a,u){let i=n.findIndex(P);return i>=0&&n.slice(i).some(h=>!P(h))&&S("Window source contains internal NA"),n.map((h,E)=>{if(E+1<a)return NaN;let C=n.slice(E+1-a,E+1);return C.every(P)?u(C,E):NaN})}if(o==="stoch"&&p.length===4){let n=y(p[0]),a=y(p[1]),u=y(p[2]),i=m(p[3]),h=_(a,i,C=>Math.max(...C)),E=_(u,i,C=>Math.min(...C));return n.some(C=>!P(C))&&S("Stochastic source contains NA"),n.map((C,O)=>W(h[O],E[O])&&h[O]!==E[O]?100*(C-E[O])/(h[O]-E[O]):NaN)}if(o==="linreg"&&p.length===3){let n=y(p[0]),a=m(p[1]),u=z(p[2]);(a<2||!Number.isSafeInteger(u)||Math.abs(u)>500)&&S("Invalid linear regression length or offset");let i=(a-1)/2,h=a*(a*a-1)/12;return _(n,a,E=>{let C=E.reduce((K,re)=>K+re,0)/a,O=E.reduce((K,re,Be)=>K+(Be-i)*(re-C),0)/h;return C+O*(a-1-u-i)})}if(["highest","lowest"].includes(o)&&p.length===1)return _(w.get(o==="highest"?"high":"low"),m(p[0]),n=>o==="highest"?Math.max(...n):Math.min(...n));(!["sma","ema","rma","wma","stdev","rsi","change","roc","cci","highest","lowest","sum","variance","dev","vwma","mom"].includes(o)||p.length!==2||o==="sum"&&I!=="math.sum")&&S("Unsupported TA function: "+I);let f=y(p[0]),N=m(p[1]);if(o==="sum")return _(f,N,n=>n.reduce((a,u)=>a+u,0));if(o==="variance"||o==="dev")return _(f,N,n=>{let a=n.reduce((u,i)=>u+i,0)/N;return n.reduce((u,i)=>u+(o==="variance"?(i-a)**2:Math.abs(i-a)),0)/N});if(o==="vwma")return _(f,N,(n,a)=>{let u=t.slice(a+1-N,a+1).map(h=>h.volume),i=u.reduce((h,E)=>h+E,0);return i>0?n.reduce((h,E,C)=>h+E*u[C],0)/i:NaN});if(o==="mom")return f.map((n,a)=>a>=N&&W(n,f[a-N])?n-f[a-N]:NaN);if(o==="change")return f.map((n,a)=>a>=N&&W(n,f[a-N])?n-f[a-N]:NaN);if(o==="roc")return f.map((n,a)=>a>=N&&W(n,f[a-N])&&f[a-N]!==0?100*(n/f[a-N]-1):NaN);if(o==="highest"||o==="lowest")return _(f,N,n=>o==="highest"?Math.max(...n):Math.min(...n));if(o==="cci")return _(f,N,n=>{let a=n.reduce((i,h)=>i+h,0)/N,u=n.reduce((i,h)=>i+Math.abs(h-a),0)/N;return u?(n.at(-1)-a)/(.015*u):NaN});if(o==="rsi"){let n=f.findIndex(P);n>=0&&f.slice(n).some(h=>!P(h))&&S("RSI source contains internal NA");let a=f.map((h,E)=>E&&W(h,f[E-1])?h-f[E-1]:NaN),u=ne(a.map(h=>Math.max(h,0)),N,"rma"),i=ne(a.map(h=>Math.max(-h,0)),N,"rma");return u.map((h,E)=>W(h,i[E])?i[E]===0?h===0?NaN:100:100-100/(1+h/i[E]):NaN)}return ne(f,N,o)}let te=[],Q=new Set(["indicator","strategy","plot","alertcondition","na","nz","ta","math","input","request","syminfo","barmerge"]);function he(l){let x=l.id.map(U),M=l.init,$=pe(M?.callee),R=M?.arguments??[];(x.length!==3||new Set(x).size!==3||x.some(m=>!m||w.has(m)||T.has(m)||Q.has(m)))&&S("Invalid tuple declaration"),(M.type!=="CallExpression"||!["ta.bb","ta.macd"].includes($)||R.length!==($==="ta.bb"?3:4))&&S("Unsupported tuple function");let y=ee(R[0]),I=m=>{let _=ee(m),f=Le(_[0]);return _.some(N=>N!==f)&&S("Dynamic length unsupported"),f},p=I(R[1]),B=y.findIndex(P);B>=0&&y.slice(B).some(m=>!P(m))&&S("Tuple source contains internal NA");let o;if($==="ta.bb"){let m=ee(R[2]),_=m[0];(!P(_)||_<=0||_>100||m.some(n=>n!==_))&&S("Invalid Bollinger multiplier");let f=ne(y,p,"sma"),N=ne(y,p,"stdev");o=[f,f.map((n,a)=>n+_*N[a]),f.map((n,a)=>n-_*N[a])]}else{let m=I(R[2]),_=I(R[3]);m<=p&&S("MACD requires slow length above fast length");let f=ne(y,p,"ema"),N=ne(y,m,"ema"),n=f.map((u,i)=>u-N[i]),a=ne(n,_,"ema");o=[n,a,n.map((u,i)=>u-a[i])]}x.forEach((m,_)=>w.set(m,o[_]))}function Y(l,x){let M=U(l.id),$=l.kind==="var",R=l.init?.kind==="na"&&$&&l.typeAnnotation?.name==="float",y=R?NaN:z(l.init);(!M||w.has(M)||T.has(M)||Q.has(M)||!P(y)&&!R||l.typeAnnotation&&l.typeAnnotation.name!=="float")&&S("Invalid numeric accumulator");let I=0,p=null;if(x?.type==="ForStatement"){let n=U(x.init.left),a=z(x.init.right),u=z(x.test.right),i=x.update?z(x.update):1;($||!n||n===M||w.has(n)||T.has(n)||Q.has(n)||U(x.test.left)!==n||x.test.operator!=="<="||![a,u,i].every(Number.isSafeInteger)||a<0||u<a||u>499||i<1||i>500||Math.floor((u-a)/i)+1>128)&&S("Only bounded ascending literal loops on a per-bar accumulator supported"),p={variable:n,start:a,end:u,step:i}}function B(n,a=0){if((!n||++I>128||a>24)&&S("Accumulator expression exceeds limit"),n.type==="Identifier"&&n.name===M)return(u,i)=>i;if(n.type==="Identifier"&&n.name===p?.variable)return(u,i,h)=>h;if(n.type==="Identifier"&&w.has(n.name)){let u=w.get(n.name);return i=>u[i]}if(n.type==="Literal"&&(P(n.value)||typeof n.value=="boolean"))return()=>n.value;if(n.type==="Literal"&&n.kind==="na")return()=>NaN;if(n.type==="MemberExpression"&&n.computed){let u=U(n.object),i=p&&U(n.property)===p.variable,h=i?null:z(n.property);if(!i&&(!Number.isInteger(h)||h<0||h>2e3)&&S("Invalid accumulator history"),u===M)return(!$||i||h<1)&&S("Only positive literal persistent-state history supported"),(C,O,K,re)=>C>=h?re[C-h]:NaN;w.has(u)||S("Unknown history series");let E=w.get(u);return(C,O,K)=>{let re=i?K:h;return C>=re?E[C-re]:NaN}}if(n.type==="BinaryExpression"&&Object.hasOwn(me,n.operator)){let u=B(n.left,a+1),i=B(n.right,a+1);return(h,E,C,O)=>me[n.operator](u(h,E,C,O),i(h,E,C,O))}if(n.type==="ConditionalExpression"){let u=B(n.test,a+1),i=B(n.consequent,a+1),h=B(n.alternate,a+1);return(E,C,O,K)=>X(u(E,C,O,K))?i(E,C,O,K):h(E,C,O,K)}if(n.type==="UnaryExpression"&&["-","+","not"].includes(n.operator)){let u=B(n.argument,a+1);return(i,h,E,C)=>{let O=u(i,h,E,C);return n.operator==="not"?!X(O):n.operator==="-"?-Z(O):Z(O)}}if(n.type==="CallExpression"&&U(n.callee)==="na"&&n.arguments.length===1){let u=B(n.arguments[0],a+1);return(i,h,E,C)=>{let O=u(i,h,E,C);return typeof O=="number"&&!P(O)}}if(n.type==="CallExpression"&&U(n.callee)==="nz"&&[1,2].includes(n.arguments.length)){let u=B(n.arguments[0],a+1),i=n.arguments.length===2?B(n.arguments[1],a+1):()=>0;return(h,E,C,O)=>{let K=u(h,E,C,O);return P(K)?K:Z(i(h,E,C,O))}}S("Unsupported accumulator expression")}function o(n){let a=n?.expression;return(a?.type!=="AssignmentExpression"||a.operator!==":="||U(a.left)!==M)&&S("Accumulator assignment must target its own variable"),B(a.right)}function m(n){return(n?.type!=="BlockStatement"||n.body.length!==1)&&S("Only one accumulator assignment per block supported"),o(n.body[0])}let _;if(p)_=m(x.body);else if($&&x?.type==="IfStatement"){let n=B(x.test),a=m(x.consequent),u=x.alternate?m(x.alternate):(i,h)=>h;_=(i,h,E,C)=>X(n(i,h,E,C))?a(i,h,E,C):u(i,h,E,C)}else $?_=o(x):S("Ordinary accumulators require a bounded loop");let f=[],N=y;for(let n=0;n<D;n++){if(p){N=y;for(let a=p.start;a<=p.end;a+=p.step)N=_(n,N,a,f)}else N=_(n,N,0,f);typeof N!="number"&&S("Accumulator must remain numeric"),f.push(N)}w.set(M,f)}for(let l=1;l<A.body.length;l++){let x=A.body[l];if(x.type==="VariableDeclaration"&&(x.kind==="var"||x.kind==="let"&&A.body[l+1]?.type==="ForStatement")){Y(x,A.body[++l]);continue}if(x.type==="FunctionDeclaration"){let y=U(x.id),I=x.params.map(U);(!y||w.has(y)||T.has(y)||Q.has(y)||T.size>=16||I.length>8||new Set(I).size!==I.length||I.some(p=>!p||Q.has(p)||T.has(p)))&&S("Unsupported function declaration"),T.set(y,{params:I,body:x.body,scope:new Map(w),funcs:new Map(T)});continue}if(x.type==="VariableDeclaration"&&x.kind==="let"&&(!x.typeAnnotation||x.typeAnnotation.name==="float")){if(Array.isArray(x.id)){x.typeAnnotation&&S("Typed tuple unsupported"),he(x);continue}let y=U(x.id);(!y||w.has(y)||T.has(y)||Q.has(y))&&S("Unsupported or duplicate declaration");let I=ee(x.init);x.typeAnnotation&&I.some(p=>typeof p!="number")&&S("Float declaration requires numeric series"),w.set(y,I);continue}let M=x.expression;if(d&&x.type==="ExpressionStatement"&&M?.type==="CallExpression"&&U(M.callee)==="alertcondition"){(M.arguments.length!==3||!Number.isSafeInteger(s)||t.some(_=>_.openTime+s>c))&&S("Historical alerts require three arguments and elapsed bars");let[y,I,p]=M.arguments,B=z(I),o=z(p);(typeof B!="string"||B.length>120||typeof o!="string"||o.length>2048)&&S("Invalid historical alert text");let m=ee(y);V.push({id:"alert-"+l,title:B,message:o});for(let _=0;_<D;_++)X(m[_])&&(k.length>=1e4&&S("Too many historical alerts"),k.push({type:"alertcondition",id:"alert-"+l,title:B,message:o,barIndex:_,barOpen:t[_].openTime,barEndExclusive:t[_].openTime+s}));continue}(x.type!=="ExpressionStatement"||M?.type!=="CallExpression"||U(M.callee)!=="plot"||M.arguments.length<1||M.arguments.length>2)&&S("Only immutable variables and numeric plots are supported");let $="Plot "+(te.length+1);if(M.arguments.length===2){let y=M.arguments[1];$=z(y.type==="AssignmentExpression"&&y.operator==="="&&U(y.left)==="title"?y.right:y),(typeof $!="string"||$.length>120)&&S("Unsupported plot title")}te.length>=12&&S("Too many plots");let R=ee(M.arguments[0]);R.some(y=>typeof y!="number")&&S("Numeric plots only"),te.push({title:$,points:R.map((y,I)=>({timestamp:t[I].openTime,value:P(y)?y:null}))})}return!te.length&&!d&&S("No supported plots"),{version:Number(b[1]),plots:te,compatibility:"mit_numeric_indicator_subset",externalParity:"unverified",...d?{alertReplay:{mode:"historical_all",delivery:"none",externalParity:"unverified",conditions:V,events:k}}:{}}}var F=e=>{throw Error(e)},le=(e,t,s=!1)=>{let c=Number(e);return(!Number.isFinite(c)||c>t||(s?c<0:c<=0))&&F("Invalid strategy configuration"),c};var Ut=e=>e?.type==="Literal"?e.value:F("Literal required");function Pe(e,t,{interval:s,now:c=Date.now(),tickSize:d,advanced:g=!1}={}){(typeof e!="string"||e.length>16384||!Number.isSafeInteger(s)||s<=0||t.some((o,m)=>o.openTime+s>c||o.low<=0||m&&o.openTime!==t[m-1].openTime+s))&&F("Strategies require continuous positive elapsed candles");let b=e.replace(/\r\n?/g,`
`).trimStart(),A=b.split(`
`),L=/^\/\/@version=(5|6)[ \t]*$/.exec(A.shift());(!L||A.some(o=>/^\s*\/\/\s*@version\b/.test(o)))&&F("Pine v5/v6 required");let D=A.shift(),H=/^strategy\(\s*"[^"\\\n]*"\s*((?:,\s*[^(),]+)*)\s*\)$/.exec(D??"");H||F("Unsupported strategy declaration");let w={initialCapital:1e6,qty:1,commission:0,slippage:0},q=new Set;for(let o of H[1].split(",").slice(1)){let m=/^\s*(initial_capital|default_qty_type|default_qty_value|commission_type|commission_value|slippage)\s*=\s*(.*?)\s*$/.exec(o);(!m||q.has(m[1]))&&F("Unsupported or duplicate strategy configuration"),q.add(m[1]);let[_,f,N]=m;if(f==="default_qty_type"||f==="commission_type"){N!==(f==="default_qty_type"?"strategy.fixed":"strategy.commission.percent")&&F("Only fixed sizing and percent commission supported");continue}/^\d+(?:\.\d+)?$/.test(N)||F("Numeric literal required"),f==="initial_capital"&&(w.initialCapital=le(N,1e9)),f==="default_qty_value"&&(w.qty=le(N,1e6)),f==="commission_value"&&(w.commission=le(N,5,!0)),f==="slippage"&&(w.slippage=le(N,1e3,!0),(!Number.isInteger(w.slippage)||w.slippage&&!Number.isFinite(d))&&F("Slippage requires explicit tickSize"))}let v="//@version="+L[1]+`
indicator("Strategy conditions")`,k=[],V=[],T=[],G=!1;for(let o=0;o<A.length;o++){let u=function(i){let h={};for(let E of i.split(",").slice(1)){let C=/^\s*(qty|qty_percent|limit|stop)\s*=\s*(\d+(?:\.\d+)?)\s*$/.exec(E);(!C||Object.hasOwn(h,C[1]))&&F("Invalid or duplicate order option"),h[C[1]]=le(C[2],C[1]==="qty_percent"?100:C[1]==="qty"?1e6:1e12)}return h},m=A[o];if(/^[ \t]*(?:\/\/.*)?$/.test(m))continue;let _=/^if (.+)$/.exec(m);if(!_){(G||!/^[A-Za-z_][A-Za-z0-9_]*\s*=[^=]/.test(m)||/\b(?:strategy|request|alert|var)\b/.test(m))&&F("Only immutable signal definitions before order blocks supported"),k.push(m);continue}G=!0,T.length>=(g?12:2)&&F("Strategy order statement limit");let f=A[++o]??"",N=/^(?: {4}|\t)strategy\.entry\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*strategy\.(long|short)((?:\s*,\s*(?:qty|limit|stop)\s*=\s*\d+(?:\.\d+)?)*)\s*\)$/.exec(f),n=/^(?: {4}|\t)strategy\.close\(\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:qty|qty_percent)\s*=\s*\d+(?:\.\d+)?)*)\s*\)$/.exec(f),a=/^(?: {4}|\t)strategy\.exit\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*from_entry\s*=\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:limit|stop)\s*=\s*\d+(?:\.\d+)?)*)\s*\)$/.exec(f);if(N){let i=u(N[3]);(i.limit&&i.stop||!g&&(i.limit||i.stop))&&F("Unsupported entry order type"),T.push({type:"entry",id:N[1],direction:N[2]==="long"?1:-1,qty:i.qty??w.qty,limit:i.limit,stop:i.stop})}else if(n){let i=u(n[2]);(i.qty&&i.qty_percent||!g&&Object.keys(i).length)&&F("Unsupported close quantity"),T.push({type:"close",id:n[1],qty:i.qty,qty_percent:i.qty_percent})}else if(a&&g){let i=u(a[3]);!i.limit&&!i.stop&&F("Bracket requires stop or limit"),T.push({type:"exit",id:a[1],from:a[2],limit:i.limit,stop:i.stop})}else F("Unsupported order statement");V.push("plot(("+_[1]+')?1:0,"Signal '+T.length+'")')}(T.length<2||T[0].type!=="entry"||T.slice(1).some(o=>o.type==="entry"||(o.from??o.id)!==T[0].id)||T.filter(o=>o.type==="exit").length>1||!g&&T.length!==2)&&F("Expected one entry followed by matching exits");let ae=ie(b),se=ae.body;(se.length!==1+k.length+T.length||se[0]?.expression?.callee?.name!=="strategy")&&F("Strategy parse mismatch");for(let o=0;o<T.length;o++){let m=se[1+k.length+o],_=m?.consequent?.body?.[0]?.expression;(m?.type!=="IfStatement"||m.alternate||m.consequent.body.length!==1||_?.callee?.object?.name!=="strategy"||_.callee.property?.name!==T[o].type||Ut(_.arguments[0])!==T[o].id)&&F("Strategy block parse mismatch")}let ee=oe([v,...k,...V].join(`
`),t,{interval:s,now:c}),te=ie([v,...k,...V].join(`
`));de([v,...k,...V].join(`
`),te);let Q=o=>JSON.stringify(o,(m,_)=>["loc","start","end","raw"].includes(m)?void 0:_);for(let o=0;o<k.length;o++)Q(se[o+1])!==Q(te.body[o+1])&&F("Strategy variable parse mismatch");for(let o=0;o<T.length;o++)Q(se[1+k.length+o].test)!==Q(te.body[1+k.length+o].expression.arguments[0].test)&&F("Strategy condition parse mismatch");let he=ee.plots.map(o=>o.points.map(m=>m.value)),Y=T[0],l=w.slippage*(d??0),x=w.commission/100;w.slippage&&t.some(o=>["open","high","low","close"].some(m=>Math.abs(o[m]/d-Math.round(o[m]/d))>1e-6))&&F("Tick grid mismatch");let M=[],$=null,R=null,y=null,I=0;function p(o,m,_){if(_.limit!==void 0&&_.stop!==void 0){(m===1&&_.limit>=_.stop||m===-1&&_.limit<=_.stop)&&F("Invalid bracket geometry");let f=p(o,m,{limit:_.limit}),N=p(o,m,{stop:_.stop});return f?.atOpen?f:N?.atOpen?N:(f&&N&&F("Ambiguous same-bar stop and limit"),f??N)}if(_.limit!==void 0){let f=_.limit;return(m===1?o.open<=f:o.open>=f)?{price:o.open,atOpen:!0}:m===1?o.low<=f?{price:f}:null:o.high>=f?{price:f}:null}if(_.stop!==void 0){let f=_.stop;return(m===1?o.open>=f:o.open<=f)?{price:o.open+m*l,atOpen:!0}:m===1?o.high>=f?{price:f+l}:null:o.low<=f?{price:f-l}:null}return{price:o.open+m*l,atOpen:!0}}function B(o,m,_){let f=Math.abs($.size),N=_.qty!==void 0?Math.min(_.qty,f):_.qty_percent!==void 0?f*_.qty_percent/100:f;(m<=0||N<=0)&&F("Invalid simulated exit");let n=($.entry_price+m)*N*x,a=(m-$.entry_price)*N*Y.direction-n;M.push({...$,size:N*Y.direction,exit_id:_.id,exit_time:o.openTime,exit_price:m,commission:n,profit:a}),I+=a;let u=f-N;u<1e-10?($=null,y=null):$={...$,size:u*Y.direction}}for(let o=0;o<t.length;o++){let m=t[o];if(R?.type==="entry"){let N=p(m,Y.direction,R);if(N){let n=N.price;(n<=0||Y.qty*n*(1+x)>w.initialCapital+I)&&F("Insufficient simulated capital"),$={entry_id:Y.id,entry_time:m.openTime,entry_price:n,size:Y.direction*Y.qty},R=null}}else R?.type==="close"&&(B(m,m.open-Y.direction*l,R),R=null);if($&&y){let N=p(m,-Y.direction,y);N&&B(m,N.price,y)}let _=T.filter((N,n)=>he[n][o]===1);_.length>1&&F("Ambiguous simultaneous signals");let f=_[0];f&&(f.type==="entry"&&!$?R=f:f.type==="close"&&$?(y&&F("Market close with active bracket is unsupported"),R=f):f.type==="exit"&&$&&(y=f))}return{version:Number(L[1]),plots:[],compatibility:g?"mit_advanced_order_subset":"mit_fixed_market_strategy_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT numeric strategy subset",trades:M,openTrades:$?[$]:[],pending:[...R?[R]:[],...y?[y]:[]],netProfit:I,positionSize:$?.size??0,configuration:w,limitations:g?["Next-bar activation; fixed size, one position, partial market closes and full bracket exit","Ambiguous intrabar fills rejected; no pyramiding, reversal, liquidation or external parity","No real orders"]:["Next observed open fills, fixed size, one position, full close","No liquidation, intrabar path, reversal, limit or stop orders","No external parity or real orders"]}}}var _e={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440},zt=async e=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e))),t=>t.toString(16).padStart(2,"0")).join("");function Wt(e){if(typeof e!="string"||e.length>524288||new TextEncoder().encode(e).length>524288)throw Error("OHLCV file exceeds 512 KiB");let t=JSON.parse(e),{datasetId:s,source:c,symbol:d,timeframe:g,rows:b,tickSize:A}=t??{};for(let w of[s,c,d])if(typeof w!="string"||w.length>120||!w.trim()||/[\u0000-\u001f\u007f]/.test(w))throw Error("Invalid dataset identity");if(typeof g!="string"||!Object.hasOwn(_e,g)||!Array.isArray(b)||!b.length||b.length>2e3)throw Error("Invalid timeframe or row count");if(A!==void 0&&(!Number.isFinite(A)||A<1e-8||A>1e6))throw Error("Invalid tickSize");let L=_e[g]*6e4,D,H=b.map(w=>{let{timestamp:q,open:v,high:k,low:V,close:T,volume:G}=w??{};if(!Number.isSafeInteger(q)||q<0||q+L>864e13||D!==void 0&&q!==D+L||![v,k,V,T,G].every(Number.isFinite)||k<Math.max(v,T,V)||V>Math.min(v,T)||G<0)throw Error("Invalid or discontinuous OHLCV");return D=q,{openTime:q,open:v,high:k,low:V,close:T,volume:G}});return{identity:{datasetId:s,source:c,symbol:d,timeframe:g,...A===void 0?{}:{tickSize:A}},candles:H}}async function Gt({source:e,dataset:t,mode:s},c=()=>{}){if(s!==void 0&&!["indicator","alert-replay","strategy","advanced-strategy"].includes(s))return{parse:"not run",execution:"unavailable",error:"Unsupported Pine execution mode."};let d;try{d=Wt(t)}catch(g){return{parse:"not run",execution:"not run",error:String(g.message).slice(0,500)}}try{let g={interval:_e[d.identity.timeframe]*6e4,tickSize:d.identity.tickSize,alertReplay:s==="alert-replay",advanced:s==="advanced-strategy"},b=["strategy","advanced-strategy"].includes(s)?Pe(e,d.candles,g):oe(e,d.candles,g);return c(),{...b,parse:"passed",execution:"passed",data:{...d.identity,sha256:await zt(t),rows:d.candles.length,firstOpen:d.candles[0].openTime,lastOpen:d.candles.at(-1).openTime}}}catch(g){return{parse:"failed",execution:"not run",error:String(g.message).slice(0,500)}}}if(typeof DedicatedWorkerGlobalScope<"u"&&globalThis instanceof DedicatedWorkerGlobalScope){for(let e of["fetch","XMLHttpRequest","WebSocket","WebSocketStream","EventSource","WebTransport","RTCPeerConnection","webkitRTCPeerConnection","importScripts","Worker","SharedWorker","BroadcastChannel","indexedDB","caches"])Object.defineProperty(globalThis,e,{value:void 0,writable:!1,configurable:!1});globalThis.addEventListener("message",async({data:e,ports:[t]})=>{if(t)try{let s=await Gt(e,()=>t.postMessage({type:"parsed"}));t.postMessage({type:"result",result:s})}finally{t.close()}},{once:!0})}export{Wt as parseMitDataset,Gt as runMitIndicator};
