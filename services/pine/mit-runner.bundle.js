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
var rt={"Std.greaterOrEqual":{stdName:"Std.greaterOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.lessOrEqual":{stdName:"Std.lessOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.equal":{stdName:"Std.equal",returnsBoolean:!0,supportsEpsilon:!0},"Std.greater":{stdName:"Std.greater",returnsBoolean:!0,supportsEpsilon:!0},"Std.less":{stdName:"Std.less",returnsBoolean:!0,supportsEpsilon:!0}},st={"Std.ge":{stdName:"Std.ge",returnsBoolean:!1},"Std.le":{stdName:"Std.le",returnsBoolean:!1},"Std.eq":{stdName:"Std.eq",returnsBoolean:!1},"Std.neq":{stdName:"Std.neq",returnsBoolean:!1},"Std.gt":{stdName:"Std.gt",returnsBoolean:!1},"Std.lt":{stdName:"Std.lt",returnsBoolean:!1}};({...rt,...st});var it={"math.abs":{jsName:"Math.abs",isMath:!0,argCount:1,description:"Absolute value"},"math.sign":{jsName:"Math.sign",isMath:!0,argCount:1,description:"Sign of number (-1, 0, 1)"},"math.floor":{jsName:"Math.floor",isMath:!0,argCount:1,description:"Round down to nearest integer"},"math.ceil":{jsName:"Math.ceil",isMath:!0,argCount:1,description:"Round up to nearest integer"},"math.round":{jsName:"Math.round",isMath:!0,argCount:1,description:"Round to nearest integer"},"math.round_to_mintick":{jsName:"_roundToMintick",isMath:!1,argCount:1,description:"Round to minimum tick size"}},at={"math.pow":{jsName:"Math.pow",isMath:!0,argCount:2,description:"Base raised to power"},"math.sqrt":{jsName:"Math.sqrt",isMath:!0,argCount:1,description:"Square root"},"math.exp":{jsName:"Math.exp",isMath:!0,argCount:1,description:"e raised to power"},"math.log":{jsName:"Math.log",isMath:!0,argCount:1,description:"Natural logarithm"},"math.log10":{jsName:"Math.log10",isMath:!0,argCount:1,description:"Base 10 logarithm"}},ot={"math.sin":{jsName:"Math.sin",isMath:!0,argCount:1,description:"Sine (radians)"},"math.cos":{jsName:"Math.cos",isMath:!0,argCount:1,description:"Cosine (radians)"},"math.tan":{jsName:"Math.tan",isMath:!0,argCount:1,description:"Tangent (radians)"},"math.asin":{jsName:"Math.asin",isMath:!0,argCount:1,description:"Arcsine (returns radians)"},"math.acos":{jsName:"Math.acos",isMath:!0,argCount:1,description:"Arccosine (returns radians)"},"math.atan":{jsName:"Math.atan",isMath:!0,argCount:1,description:"Arctangent (returns radians)"},"math.todegrees":{jsName:"_toDegrees",isMath:!1,argCount:1,description:"Convert radians to degrees"},"math.toradians":{jsName:"_toRadians",isMath:!1,argCount:1,description:"Convert degrees to radians"}},lt={"math.max":{jsName:"Math.max",isMath:!0,minArgs:2,description:"Maximum of values"},"math.min":{jsName:"Math.min",isMath:!0,minArgs:2,description:"Minimum of values"},"math.avg":{jsName:"_avg",isMath:!1,minArgs:2,description:"Average of values"},"math.sum":{jsName:"_pineSum",isMath:!1,minArgs:1,description:"Sum of values"}},ct={"math.random":{jsName:"Math.random",isMath:!0,argCount:0,description:"Random number between 0 and 1"}},Ge={...it,...at,...ot,...lt,...ct};var ut={"ta.sma":{stdName:"Std.sma",needsSeries:!0,contextArg:!0,argCount:2,description:"Simple Moving Average"},"ta.ema":{stdName:"Std.ema",needsSeries:!0,contextArg:!0,argCount:2,description:"Exponential Moving Average"},"ta.wma":{stdName:"Std.wma",needsSeries:!0,contextArg:!0,argCount:2,description:"Weighted Moving Average"},"ta.rma":{stdName:"Std.rma",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Moving Average (used in RSI)"},"ta.vwma":{stdName:"Std.vwma",needsSeries:!0,contextArg:!0,argCount:2,description:"Volume-Weighted Moving Average"},"ta.swma":{stdName:"Std.swma",needsSeries:!0,contextArg:!0,argCount:1,description:"Symmetrically Weighted Moving Average (length 4)"},"ta.alma":{stdName:"Std.alma",needsSeries:!0,contextArg:!0,argCount:4,description:"Arnaud Legoux Moving Average (series, length, offset, sigma)"},"ta.hma":{stdName:"StdPlus.hma",needsSeries:!0,contextArg:!0,argCount:2,description:"Hull Moving Average"},"ta.linreg":{stdName:"Std.linreg",needsSeries:!0,contextArg:!0,argCount:3,description:"Linear Regression (series, length, offset)"},"ta.smma":{stdName:"Std.smma",needsSeries:!0,contextArg:!0,argCount:2,description:"Smoothed Moving Average (SMMA)"},"ta.sum":{stdName:"Std.sum",needsSeries:!0,contextArg:!0,argCount:2,description:"Sliding sum of last y values of x"}},pt={"ta.rsi":{stdName:"Std.rsi",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Strength Index"},"ta.stoch":{stdName:"Std.stoch",needsSeries:!1,contextArg:!0,argCount:4,description:"Stochastic (close, high, low, length)"},"ta.tsi":{stdName:"Std.tsi",needsSeries:!0,contextArg:!0,argCount:3,description:"True Strength Index (series, short, long)"},"ta.cci":{stdName:"Std.cci",needsSeries:!0,contextArg:!0,argCount:2,description:"Commodity Channel Index (source, length)"},"ta.mfi":{stdName:"Std.mfi",needsSeries:!1,contextArg:!0,argCount:2,description:"Money Flow Index (hlc3, length)"},"ta.roc":{stdName:"Std.roc",needsSeries:!0,contextArg:!0,argCount:2,description:"Rate of Change"},"ta.mom":{stdName:"StdPlus.mom",needsSeries:!0,contextArg:!0,argCount:2,description:"Momentum"},"ta.change":{stdName:"Std.change",needsSeries:!0,contextArg:!1,argCount:2,description:"Difference from n bars ago"},"ta.percentrank":{stdName:"Std.percentrank",needsSeries:!0,contextArg:!0,argCount:2,description:"Percent Rank"},"ta.wpr":{stdName:"StdPlus.wpr",needsSeries:!1,contextArg:!0,argCount:1,description:"Williams %R oscillator (-100 to 0 range)"},"ta.cmo":{stdName:"StdPlus.cmo",needsSeries:!0,contextArg:!0,argCount:2,description:"Chande Momentum Oscillator"},"ta.ao":{stdName:"StdPlus.ao",needsSeries:!1,contextArg:!0,argCount:0,description:"Awesome Oscillator (Bill Williams)"}},dt={"ta.atr":{stdName:"Std.atr",needsSeries:!1,contextArg:!0,argCount:1,description:"Average True Range"},"ta.tr":{stdName:"Std.tr",needsSeries:!1,contextArg:!0,argCount:0,description:"True Range"},"ta.stdev":{stdName:"Std.stdev",needsSeries:!0,contextArg:!0,argCount:2,description:"Standard Deviation"},"ta.variance":{stdName:"Std.variance",needsSeries:!0,contextArg:!0,argCount:2,description:"Variance"},"ta.dev":{stdName:"Std.dev",needsSeries:!0,contextArg:!0,argCount:2,description:"Deviation from SMA"}},mt={"ta.highest":{stdName:"Std.highest",needsSeries:!0,contextArg:!0,argCount:2,description:"Highest value over length bars"},"ta.lowest":{stdName:"Std.lowest",needsSeries:!0,contextArg:!0,argCount:2,description:"Lowest value over length bars"},"ta.highestbars":{stdName:"Std.highestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to highest bar"},"ta.lowestbars":{stdName:"Std.lowestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to lowest bar"},"ta.median":{stdName:"Std.median",needsSeries:!0,contextArg:!0,argCount:2,description:"Median value over length bars"},"ta.mode":{stdName:"Std.mode",needsSeries:!0,contextArg:!0,argCount:2,description:"Mode value over length bars"}},ht={"ta.adx":{stdName:"Std.adx",needsSeries:!1,contextArg:!0,argCount:2,description:"Average Directional Index (diLength, adxSmoothing)"},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, atrPeriod)"},"ta.sar":{stdName:"Std.sar",needsSeries:!1,contextArg:!0,argCount:3,description:"Parabolic SAR (start, inc, max)"},"ta.pivothigh":{stdName:"Std.pivothigh",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot High (series, leftbars, rightbars)"},"ta.pivotlow":{stdName:"Std.pivotlow",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot Low (series, leftbars, rightbars)"}},ft={"ta.cross":{stdName:"Std.cross",needsSeries:!1,contextArg:!0,argCount:2,description:"Two series crossed each other"},"ta.crossover":{stdName:"StdPlus.crossover",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed above second"},"ta.crossunder":{stdName:"StdPlus.crossunder",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed below second"},"ta.rising":{stdName:"Std.rising",needsSeries:!0,contextArg:!0,argCount:2,description:"Series rising for length bars"},"ta.falling":{stdName:"Std.falling",needsSeries:!0,contextArg:!0,argCount:2,description:"Series falling for length bars"}},gt={"ta.obv":{stdName:"Std.obv",needsSeries:!1,contextArg:!0,argCount:0,description:"On Balance Volume"},"ta.cum":{stdName:"Std.cum",needsSeries:!0,contextArg:!0,argCount:1,description:"Cumulative sum"},"ta.accdist":{stdName:"Std.accdist",needsSeries:!1,contextArg:!0,argCount:0,description:"Accumulation/Distribution Index"},"ta.vwap":{stdName:"StdPlus.vwap",needsSeries:!1,contextArg:!0,argCount:0,description:"Volume-Weighted Average Price"}},yt={"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)"},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)"},"ta.bbw":{stdName:"StdPlus.bbw",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands Width"},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)"},"ta.kcw":{stdName:"StdPlus.kcw",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels Width"},"ta.donchian":{stdName:"Std.donchian",needsSeries:!1,contextArg:!0,argCount:1,description:"Donchian Channels"}},_t={"ta.correlation":{stdName:"Std.correlation",needsSeries:!1,contextArg:!0,argCount:3,description:"Correlation coefficient (series1, series2, length)"},"ta.cov":{stdName:"Std.cov",needsSeries:!1,contextArg:!0,argCount:3,description:"Covariance (series1, series2, length)"}},bt={"ta.barssince":{stdName:"Std.barssince",needsSeries:!1,contextArg:!0,argCount:1,description:"Bars since condition was true"},"ta.valuewhen":{stdName:"Std.valuewhen",needsSeries:!1,contextArg:!0,argCount:3,description:"Value when condition was true (condition, source, occurrence)"}},He={"ta.macd":{stdName:"StdPlus.macd",needsSeries:!0,contextArg:!0,argCount:4,description:"MACD (series, fastLen, slowLen, signalLen)",outputCount:3,outputNames:["macdLine","signalLine","histogram"]},"ta.dmi":{stdName:"Std.dmi",needsSeries:!1,contextArg:!0,argCount:2,description:"Directional Movement Index (diLength, adxSmoothing)",outputCount:5,outputNames:["plusDI","minusDI","dx","adx","adxr"]},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, period)",outputCount:2,outputNames:["supertrend","direction"]}},Ke={...ut,...pt,...dt,...mt,...ht,...ft,...gt,...yt,..._t,...bt},Nt={year:{stdName:"Std.year",needsContext:!0,description:"Year of current bar in exchange timezone"},month:{stdName:"Std.month",needsContext:!0,description:"Month of current bar (1-12)"},weekofyear:{stdName:"Std.weekofyear",needsContext:!0,description:"Week number of year"},dayofmonth:{stdName:"Std.dayofmonth",needsContext:!0,description:"Day of month (1-31)"},dayofweek:{stdName:"Std.dayofweek",needsContext:!0,description:"Day of week (1=Sunday, 7=Saturday)"},hour:{stdName:"Std.hour",needsContext:!0,description:"Hour (0-23)"},minute:{stdName:"Std.minute",needsContext:!0,description:"Minute (0-59)"},second:{stdName:"Std.second",needsContext:!0,description:"Second (0-59)"}},vt={"timeframe.period":{stdName:"Std.period",needsContext:!0,description:'Current resolution string (e.g., "60", "D", "W")'},"timeframe.isdwm":{stdName:"Std.isdwm",needsContext:!0,description:"Is daily, weekly, or monthly timeframe"},"timeframe.isintraday":{stdName:"Std.isintraday",needsContext:!0,description:"Is intraday timeframe"},"timeframe.isdaily":{stdName:"Std.isdaily",needsContext:!0,description:"Is daily timeframe"},"timeframe.isweekly":{stdName:"Std.isweekly",needsContext:!0,description:"Is weekly timeframe"},"timeframe.ismonthly":{stdName:"Std.ismonthly",needsContext:!0,description:"Is monthly timeframe"},"timeframe.multiplier":{stdName:"Std.interval",needsContext:!0,description:"Timeframe multiplier"}},xt={time:{stdName:"Std.time",needsContext:!0,description:"UNIX time of current bar opening"},time_close:{stdName:"_getTimeClose",needsContext:!0,description:"UNIX time of current bar closing (calculated from bar open + timeframe)"},time_tradingday:{stdName:"_getTradingDayTime",needsContext:!0,description:"UNIX time of trading day start (midnight of the trading day)"}},St={"session.ismarket":{stdName:"_isMarketSession",needsContext:!0,description:"Is regular market session"},"session.ispremarket":{stdName:"_isPremarket",needsContext:!0,description:"Is premarket session"},"session.ispostmarket":{stdName:"_isPostmarket",needsContext:!0,description:"Is postmarket session"}},Ye={...Nt,...vt,...xt,...St},wt={"array.new":{stdName:"_arrayNew",description:"Create new array (Pine v6 generic, type stripped by parser)"},"array.new_line":{stdName:"_arrayNewLine",description:"Create new line array"},"array.new_box":{stdName:"_arrayNewBox",description:"Create new box array"},"array.new_label":{stdName:"_arrayNewLabel",description:"Create new label array"},"array.new_table":{stdName:"_arrayNewTable",description:"Create new table array"},"array.new_color":{stdName:"_arrayNewAny",description:"Create new color array"},"array.new_map":{stdName:"_arrayNewAny",description:"Create new map array"},"array.new_matrix":{stdName:"_arrayNewAny",description:"Create new matrix array"},"array.new_float":{stdName:"_arrayNewFloat",description:"Create new float array"},"array.new_int":{stdName:"_arrayNewInt",description:"Create new int array"},"array.new_bool":{stdName:"_arrayNewBool",description:"Create new bool array"},"array.new_string":{stdName:"_arrayNewString",description:"Create new string array"},"array.push":{stdName:"_arrayPush",description:"Add element to end"},"array.unshift":{stdName:"_arrayUnshift",description:"Add element to start"},"array.pop":{stdName:"_arrayPop",description:"Remove and return last element"},"array.shift":{stdName:"_arrayShift",description:"Remove and return first element"},"array.remove":{stdName:"_arrayRemove",description:"Remove and return element at index"},"array.get":{stdName:"_arrayGet",description:"Get element at index"},"array.set":{stdName:"_arraySet",description:"Set element at index"},"array.size":{stdName:"_arraySize",description:"Get array size"},"array.avg":{stdName:"_arrayAvg",description:"Average of array elements"},"array.sum":{stdName:"_arraySum",description:"Sum of array elements"},"array.min":{stdName:"_arrayMin",description:"Minimum element"},"array.max":{stdName:"_arrayMax",description:"Maximum element"},"array.stdev":{stdName:"_arrayStdev",description:"Standard deviation of elements"},"array.variance":{stdName:"_arrayVariance",description:"Variance of elements"},"array.sort":{stdName:"_arraySort",description:"Sort array"},"array.reverse":{stdName:"_arrayReverse",description:"Reverse array"},"array.slice":{stdName:"_arraySlice",description:"Get array slice"},"array.concat":{stdName:"_arrayConcat",description:"Concatenate arrays"},"array.copy":{stdName:"_arrayCopy",description:"Copy array"},"array.clear":{stdName:"_arrayClear",description:"Clear array"},"array.includes":{stdName:"_arrayIncludes",description:"Check if array includes value"},"array.indexof":{stdName:"_arrayIndexOf",description:"Find index of value"},"array.lastindexof":{stdName:"_arrayLastIndexOf",description:"Find last index of value"},"array.join":{stdName:"_arrayJoin",description:"Join array to string"},"array.from":{stdName:"_arrayFrom",description:"Create array from argument list"}},At=`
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
`,Et={"barstate.isfirst":{stdName:"(Std.n(context) === 0)",description:"Is first bar"},"barstate.islast":{stdName:"_isLastBar",description:"Is last bar"},"barstate.ishistory":{stdName:"_isHistoryBar",description:"Is historical bar (not realtime)"},"barstate.isrealtime":{stdName:"_isRealtimeBar",description:"Is realtime bar"},"barstate.isnew":{stdName:"_isNewBar",description:"Is new bar (first tick of bar)"},"barstate.isconfirmed":{stdName:"_isConfirmedBar",description:"Is bar confirmed (closed)"},"barstate.islastconfirmedhistory":{stdName:"_isLastConfirmedHistoryBar",description:"Is the last confirmed historical bar"}},kt=`
// Bar state helpers
const _isLastBar = false; // Would need chart data to determine
const _isHistoryBar = true; // Assume history during replay
const _isRealtimeBar = false;
const _isNewBar = true; // Simplified
const _isConfirmedBar = true; // Simplified
const _isLastConfirmedHistoryBar = false; // Simplified
`,It={"color.rgb":{stdName:"_colorRgb",description:"Create color from RGB values"},"color.new":{stdName:"_colorNew",description:"Create color with transparency"},"color.r":{stdName:"_colorR",description:"Extract red component"},"color.g":{stdName:"_colorG",description:"Extract green component"},"color.b":{stdName:"_colorB",description:"Extract blue component"},"color.t":{stdName:"_colorT",description:"Extract transparency"}},Ct=`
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
`,Mt={"map.new":{stdName:"_mapNew",description:"Create new Map (Pine v6 generic, type stripped by parser)"},"map.put":{stdName:"_mapPut",description:"Set key/value (returns the map)"},"map.put_all":{stdName:"_mapPutAll",description:"Merge another map in"},"map.get":{stdName:"_mapGet",description:"Read value by key"},"map.contains":{stdName:"_mapContains",description:"Test for key presence"},"map.remove":{stdName:"_mapRemove",description:"Delete by key"},"map.size":{stdName:"_mapSize",description:"Number of entries"},"map.keys":{stdName:"_mapKeys",description:"All keys as an array"},"map.values":{stdName:"_mapValues",description:"All values as an array"},"map.clear":{stdName:"_mapClear",description:"Drop all entries"},"map.copy":{stdName:"_mapCopy",description:"Shallow copy"}};var Tt={"matrix.new":{stdName:"_matrixNew",description:"Create a new matrix"},"matrix.rows":{stdName:"_matrixRows",description:"Get row count"},"matrix.columns":{stdName:"_matrixColumns",description:"Get column count"},"matrix.get":{stdName:"_matrixGet",description:"Read a matrix cell"},"matrix.set":{stdName:"_matrixSet",description:"Write a matrix cell"},"matrix.add_row":{stdName:"_matrixAddRow",description:"Insert a row"},"matrix.remove_row":{stdName:"_matrixRemoveRow",description:"Remove a row"}};var $t={"str.length":{stdName:"_strLength",description:"String length"},"str.contains":{stdName:"_strContains",description:"Check if string contains substring"},"str.startswith":{stdName:"_strStartsWith",description:"Check if string starts with prefix"},"str.endswith":{stdName:"_strEndsWith",description:"Check if string ends with suffix"},"str.substring":{stdName:"_strSubstring",description:"Extract substring"},"str.replace":{stdName:"_strReplace",description:"Replace first occurrence"},"str.replace_all":{stdName:"_strReplaceAll",description:"Replace all occurrences"},"str.lower":{stdName:"_strLower",description:"Convert to lowercase"},"str.upper":{stdName:"_strUpper",description:"Convert to uppercase"},"str.split":{stdName:"_strSplit",description:"Split string"},"str.format":{stdName:"_strFormat",description:"Format string with placeholders"}},Rt=`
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
`,Lt={"syminfo.ticker":{stdName:"Std.ticker",description:'Symbol ticker (e.g., "AAPL")'},"syminfo.tickerid":{stdName:"Std.tickerid",description:'Full symbol ID (e.g., "NASDAQ:AAPL")'},"syminfo.prefix":{stdName:"Std.tickerid",description:'Exchange prefix (e.g., "NASDAQ")'},"syminfo.currency":{stdName:"Std.currencyCode",description:'Currency code (e.g., "USD")'},"syminfo.basecurrency":{stdName:"Std.currencyCode",description:"Base currency for forex pairs"},"syminfo.mintick":{stdName:"_mintick",description:"Minimum tick size"},"syminfo.pointvalue":{stdName:"_pointvalue",description:"Point value"},"syminfo.timezone":{stdName:"_timezone",description:"Symbol timezone"},"syminfo.type":{stdName:"_symboltype",description:"Symbol type (stock, forex, crypto, etc.)"}},Bt=`
// Symbol info helpers
const _mintick = context.symbol.minmov / context.symbol.pricescale;
const _pointvalue = context.symbol.pointvalue || 1;
const _timezone = context.symbol.timezone || 'Etc/UTC';
const _symboltype = context.symbol.type || 'stock';
`,Pt={na:{stdName:"Std.na",description:"Check if value is NaN (returns 1 for true, 0 for false)"},nz:{stdName:"Std.nz",description:"Replace NaN with 0 or specified replacement value"},fixnan:{stdName:"Std.fixnan",description:"Replace NaN with last non-NaN value"}},Ot={ge:{stdName:"Std.ge",description:"Greater than or equal (>=)"},le:{stdName:"Std.le",description:"Less than or equal (<=)"},gt:{stdName:"Std.gt",description:"Greater than (>)"},lt:{stdName:"Std.lt",description:"Less than (<)"},eq:{stdName:"Std.eq",description:"Equal (==)"},neq:{stdName:"Std.neq",description:"Not equal (!=)"},iff:{stdName:"Std.iff",description:"Ternary if-then-else: iff(condition, thenValue, elseValue)"}},Ft={eps:{stdName:"Std.eps",description:"Machine epsilon (smallest difference)"},isZero:{stdName:"Std.isZero",description:"Check if value is zero or very close to zero"},toBool:{stdName:"Std.toBool",description:"Convert to boolean (0 = false, non-zero = true)"}},Dt={bool:{stdName:"Std.toBool",description:"Convert to boolean"},int:{stdName:"Math.floor",description:"Convert to integer (truncate)"},float:{stdName:"Number",description:"Convert to float"},"str.tostring":{stdName:"String",description:"Convert to string"}},Vt={"runtime.error":{stdName:"Std.error",description:"Display runtime error"}},zt={plot:{stdName:"Std.plot",description:"Plot series on chart"},plotshape:{stdName:"Std.plotshape",description:"Plot shape on chart"},plotchar:{stdName:"Std.plotchar",description:"Plot char on chart"},plotarrow:{stdName:"Std.plotarrow",description:"Plot arrow on chart"},bgcolor:{stdName:"Std.bgcolor",description:"Fill background color"},fill:{stdName:"Std.fill",description:"Fill area between plots"}},dn=`${Bt}
${kt}
${Ct}
${Rt}
${At}`,Ut={...Pt,...Ot,...Ft,...Dt,...Lt,...Et,...It,...$t,...wt,...Mt,...Tt,...Vt,...zt};var Fe=["left","top","right","bottom","border_color","border_width","border_style","extend","xloc","bgcolor","text","text_size","text_color","text_halign","text_valign","text_wrap","force_overlay","text_font_family"],De=["x1","y1","x2","y2","xloc","extend","color","style","width","force_overlay"],Ve=["x","y","text","xloc","yloc","color","style","textcolor","size","textalign","tooltip","text_font_family","force_overlay","text_formatting"],ze=["line1","line2","color"],Ue=["position","columns","rows","bgcolor","frame_color","frame_width","border_color","border_width","force_overlay"],We=["table_id","column","row","text","width","height","text_color","text_halign","text_valign","text_size","bgcolor","tooltip","text_font_family","text_formatting"],Wt={box:{name:"box",functions:{new:{canonicalArgs:Fe,handleFields:{left:"left",top:"top",right:"right",bottom:"bottom",border_color:"border_color",border_width:"border_width",border_style:"border_style",extend:"extend",xloc:"xloc",bgcolor:"bgcolor",text:"text",text_size:"text_size",text_color:"text_color",text_halign:"text_halign",text_valign:"text_valign",text_wrap:"text_wrap",force_overlay:"force_overlay",text_font_family:"text_font_family"},visualEventArgs:Fe},delete:{canonicalArgs:["id"]},set_left:{canonicalArgs:["id","left"]},set_right:{canonicalArgs:["id","right"]},set_top:{canonicalArgs:["id","top"]},set_bottom:{canonicalArgs:["id","bottom"]},set_extend:{canonicalArgs:["id","extend"]},set_bgcolor:{canonicalArgs:["id","color"]},set_border_color:{canonicalArgs:["id","color"]},set_border_width:{canonicalArgs:["id","width"]},set_text_color:{canonicalArgs:["id","color"]},get_left:{canonicalArgs:["id"]},get_right:{canonicalArgs:["id"]},get_top:{canonicalArgs:["id"]},get_bottom:{canonicalArgs:["id"]}},constants:[]},line:{name:"line",functions:{new:{canonicalArgs:De,handleFields:{x1:"x1",y1:"y1",x2:"x2",y2:"y2",xloc:"xloc",extend:"extend",color:"color",style:"style",width:"width",force_overlay:"force_overlay"},visualEventArgs:De},delete:{canonicalArgs:["id"]},set_x2:{canonicalArgs:["id","x2"]},set_xy1:{canonicalArgs:["id","x","y"]},set_xy2:{canonicalArgs:["id","x","y"]},set_color:{canonicalArgs:["id","color"]},get_x2:{canonicalArgs:["id"]},get_y1:{canonicalArgs:["id"]},get_y2:{canonicalArgs:["id"]}},constants:[{name:"style_solid",value:"solid"},{name:"style_dashed",value:"dashed"},{name:"style_dotted",value:"dotted"},{name:"style_arrow_left",value:"arrow_left"},{name:"style_arrow_right",value:"arrow_right"},{name:"style_arrow_both",value:"arrow_both"}]},label:{name:"label",functions:{new:{canonicalArgs:Ve,handleFields:{x:"x",y:"y",text:"text",xloc:"xloc",yloc:"yloc",color:"color",style:"style",textcolor:"textcolor",size:"size",textalign:"textalign",tooltip:"tooltip",text_font_family:"text_font_family",force_overlay:"force_overlay",text_formatting:"text_formatting"},visualEventArgs:Ve},delete:{canonicalArgs:["id"]},set_text:{canonicalArgs:["id","text"]},get_text:{canonicalArgs:["id"]},set_tooltip:{canonicalArgs:["id","tooltip"]},set_textcolor:{canonicalArgs:["id","color"]},set_style:{canonicalArgs:["id","style"]},set_xy:{canonicalArgs:["id","x","y"]},set_x:{canonicalArgs:["id","x"]},set_y:{canonicalArgs:["id","y"]},get_y:{canonicalArgs:["id"]}},constants:[{name:"style_none",value:"none"},{name:"style_xcross",value:"xcross"},{name:"style_cross",value:"cross"},{name:"style_triangleup",value:"triangleup"},{name:"style_triangledown",value:"triangledown"},{name:"style_flag",value:"flag"},{name:"style_circle",value:"circle"},{name:"style_arrowup",value:"arrowup"},{name:"style_arrowdown",value:"arrowdown"},{name:"style_square",value:"square"},{name:"style_diamond",value:"diamond"},{name:"style_label_up",value:"label_up"},{name:"style_label_down",value:"label_down"},{name:"style_label_left",value:"label_left"},{name:"style_label_right",value:"label_right"},{name:"style_label_lower_left",value:"label_lower_left"},{name:"style_label_lower_right",value:"label_lower_right"},{name:"style_label_upper_left",value:"label_upper_left"},{name:"style_label_upper_right",value:"label_upper_right"},{name:"style_label_center",value:"label_center"}]},linefill:{name:"linefill",functions:{new:{canonicalArgs:ze,handleFields:{line1:"line1",line2:"line2",color:"color"},visualEventArgs:ze},delete:{canonicalArgs:["id"]},set_color:{canonicalArgs:["id","color"]},get_line1:{canonicalArgs:["id"]},get_line2:{canonicalArgs:["id"]}},constants:[]},table:{name:"table",functions:{new:{canonicalArgs:Ue,handleFields:{position:"position",columns:"columns",rows:"rows",bgcolor:"bgcolor",frame_color:"frame_color",frame_width:"frame_width",border_color:"border_color",border_width:"border_width",force_overlay:"force_overlay"},visualEventArgs:Ue},cell:{canonicalArgs:We,visualEventArgs:We},clear:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]},merge_cells:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]}},constants:[]}};function jt(e){return Wt[e]}function qt(e,t){return jt(e)?.functions[t]}var je=new Map;function Gt(){let e=[Ke,Ge,Ye,Ut,He];for(let t of e)for(let[o,f]of Object.entries(t))je.has(o)||je.set(o,f)}Gt();var Ht={"box.new":{colors:["border_color","bgcolor"],linewidth:"border_width"},"label.new":{colors:["color","textcolor"]},"line.new":{colors:["color"],linewidth:"width"},"linefill.new":{colors:["color"]},"table.cell":{colors:["text_color","bgcolor"]}};function Kt(){let e={};for(let[t,o]of Object.entries(Ht)){let[f,S]=t.split("."),x=f&&S?qt(f,S)?.visualEventArgs:void 0;if(!x)continue;let E=o.colors.map(I=>x.indexOf(I)).filter(I=>I>=0),L=o.linewidth===void 0?null:x.indexOf(o.linewidth);e[t]={colorIndices:E,linewidthIndex:typeof L=="number"&&L>=0?L:null}}return e}var Yt=Kt(),mn=`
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

const __DRAWING_VISUAL_STYLE_SLOTS = ${JSON.stringify(Yt)};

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
`;var s=(function(e){return e.IDENTIFIER="IDENTIFIER",e.NUMBER="NUMBER",e.STRING="STRING",e.BOOLEAN="BOOLEAN",e.COLOR="COLOR",e.NA="NA",e.KEYWORD="KEYWORD",e.OPERATOR="OPERATOR",e.LPAREN="LPAREN",e.RPAREN="RPAREN",e.LBRACKET="LBRACKET",e.RBRACKET="RBRACKET",e.LBRACE="LBRACE",e.RBRACE="RBRACE",e.COMMA="COMMA",e.DOT="DOT",e.COLON="COLON",e.NEWLINE="NEWLINE",e.INDENT="INDENT",e.DEDENT="DEDENT",e.EOF="EOF",e})({}),Jt=new Set(["if","else","for","while","do","switch","var","varip","const","let","return","break","continue","export","import","type","method","in"]),Je=["==","!=",">=","<=","=>",":=","+=","-=","*=","/=","%=","and","or","not","?",":","+","-","*","/","%",">","<","="],Zt=Je.filter(e=>!/[a-z]/.test(e)).sort((e,t)=>t.length-e.length),Xt=class{constructor(e){this.pos=0,this.line=1,this.column=1,this.indentStack=[0],this.tokens=[],this.bracketDepth=0,this.code=e.replace(/\r\n/g,`
`)}tokenize(){for(;this.pos<this.code.length;){let e=this.code[this.pos];if(e===`
`){this.handleNewline();continue}if(/\s/.test(e)){this.advance();continue}if(e==="/"){if(this.peek()==="/"&&!this.code.slice(this.pos).startsWith("//version")){this.skipLineComment();continue}if(this.peek()==="*"){this.skipBlockComment();continue}}if(/\d/.test(e)||e==="."&&/\d/.test(this.peek())){this.readNumber();continue}if(e==='"'||e==="'"){this.readString(e);continue}if(/[a-zA-Z_]/.test(e)){this.readIdentifier();continue}if(e==="#"&&/[0-9A-Fa-f]/.test(this.peek())){this.readColor();continue}if(!this.handlePunctuation(e)&&!this.handleOperator())throw new Error(`Unexpected character: '${e}' at ${this.line}:${this.column}`)}for(;this.indentStack.length>1;)this.indentStack.pop(),this.addToken(s.DEDENT,"",0);return this.addToken(s.EOF,"",0),this.tokens}advance(e=1){for(let t=0;t<e;t++)this.code[this.pos]===`
`?(this.line++,this.column=1):this.column++,this.pos++}peek(e=1){return this.code[this.pos+e]||""}addToken(e,t,o){this.tokens.push({type:e,value:t,line:this.line,column:this.column,start:this.pos,end:this.pos+o})}lastTokenIsContinuationCue(){if(this.tokens.length===0)return!1;let e=this.tokens[this.tokens.length-1];return e.type===s.COMMA||e.type===s.COLON?!0:!(e.type!==s.OPERATOR||e.value==="=>")}nextLineStartsWithContinuationCue(){let e=this.pos+1;for(;e<this.code.length&&(this.code[e]===" "||this.code[e]==="	");)e++;if(e>=this.code.length||this.code[e]===`
`||this.code[e]==="/"&&this.code[e+1]==="/")return!1;let t=this.code[e];if(t==="+"||t==="*"||t==="/"||t==="%")return!0;if(this.code.startsWith("and",e)){let o=this.code[e+3]||"";return!/[a-zA-Z0-9_]/.test(o)}if(this.code.startsWith("or",e)){let o=this.code[e+2]||"";return!/[a-zA-Z0-9_]/.test(o)}return!1}handleNewline(){if(this.bracketDepth>0||this.lastTokenIsContinuationCue()||this.nextLineStartsWithContinuationCue()){for(this.advance();this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)this.advance();return}this.addToken(s.NEWLINE,`
`,1),this.advance();let e=0;for(;this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)e+=this.code[this.pos]==="	"?4:1,this.advance();if(this.pos>=this.code.length||this.code[this.pos]===`
`||this.code[this.pos]==="/"&&this.peek()==="/")return;let t=this.indentStack[this.indentStack.length-1];if(e>t)this.indentStack.push(e),this.addToken(s.INDENT,"",0);else if(e<t){for(;this.indentStack.length>1&&e<this.indentStack[this.indentStack.length-1];)this.indentStack.pop(),this.addToken(s.DEDENT,"",0);if(e!==this.indentStack[this.indentStack.length-1])throw new Error(`Indentation error at ${this.line}:${this.column}. Expected ${this.indentStack[this.indentStack.length-1]}, got ${e}`)}}skipLineComment(){for(;this.pos<this.code.length&&this.code[this.pos]!==`
`;)this.pos++}skipBlockComment(){this.advance(),this.advance();let e=1;for(;this.pos<this.code.length&&e>0;)this.code[this.pos]==="/"&&this.peek()==="*"?(e++,this.advance(),this.advance()):this.code[this.pos]==="*"&&this.peek()==="/"?(e--,this.advance(),this.advance()):this.code[this.pos]===`
`?(this.line++,this.column=1,this.pos++):this.advance();if(e>0)throw new Error(`Unterminated block comment at ${this.line}:${this.column}`)}readNumber(){let e="",t=!1,o=this.pos;for(;this.pos<this.code.length&&(/\d/.test(this.code[this.pos])||this.code[this.pos]===".");){if(this.code[this.pos]==="."){if(t)break;t=!0}e+=this.code[this.pos],this.advance()}if(this.code[this.pos]==="e"||this.code[this.pos]==="E")for(e+=this.code[this.pos],this.advance(),(this.code[this.pos]==="+"||this.code[this.pos]==="-")&&(e+=this.code[this.pos],this.advance());this.pos<this.code.length&&/\d/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:s.NUMBER,value:e,line:this.line,column:this.column-e.length,start:o,end:this.pos})}readString(e){let t="",o=this.pos,f=this.line,S=this.column;for(this.advance();this.pos<this.code.length&&this.code[this.pos]!==e;){if(this.code[this.pos]===`
`)throw new Error(`Unterminated string literal at ${f}:${S}. String contains unescaped newline.`);if(this.code[this.pos]==="\\"){if(this.advance(),this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${f}:${S}. Unexpected end of input after escape character.`);let x=this.code[this.pos];switch(x){case"n":t+=`
`;break;case"t":t+="	";break;case"r":t+="\r";break;case"\\":t+="\\";break;case'"':t+='"';break;case"'":t+="'";break;case"0":t+="\0";break;case"b":t+="\b";break;case"f":t+="\f";break;case"v":t+="\v";break;case"u":if(this.pos+4<this.code.length){let E=this.code.slice(this.pos+1,this.pos+5);/^[0-9A-Fa-f]{4}$/.test(E)?(t+=String.fromCharCode(Number.parseInt(E,16)),this.advance(),this.advance(),this.advance(),this.advance()):t+="\\u"}else t+="\\u";break;case"x":if(this.pos+2<this.code.length){let E=this.code.slice(this.pos+1,this.pos+3);/^[0-9A-Fa-f]{2}$/.test(E)?(t+=String.fromCharCode(Number.parseInt(E,16)),this.advance(),this.advance()):t+="\\x"}else t+="\\x";break;default:t+=x}}else t+=this.code[this.pos];this.advance()}if(this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${f}:${S}. Missing closing quote.`);this.advance(),this.tokens.push({type:s.STRING,value:t,line:this.line,column:this.column-t.length-2,start:o,end:this.pos})}readIdentifier(){let e="",t=this.pos;for(;this.pos<this.code.length&&/[a-zA-Z0-9_]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();if(e==="true"||e==="false")this.tokens.push({type:s.BOOLEAN,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos});else if(e==="na"){let o=this.pos;for(;o<this.code.length&&(this.code[o]===" "||this.code[o]==="	");)o++;let f=this.code[o]==="(";this.tokens.push({type:f?s.IDENTIFIER:s.NA,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}else Jt.has(e)||Je.includes(e)?["and","or","not"].includes(e)?this.tokens.push({type:s.OPERATOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:s.KEYWORD,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:s.IDENTIFIER,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}readColor(){let e="#",t=this.pos;for(this.advance();this.pos<this.code.length&&/[0-9A-Fa-f]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:s.COLOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}handlePunctuation(e){if(e===":"&&this.peek()==="=")return!1;let t={"(":s.LPAREN,")":s.RPAREN,"[":s.LBRACKET,"]":s.RBRACKET,"{":s.LBRACE,"}":s.RBRACE,",":s.COMMA,":":s.COLON,".":s.DOT};return t[e]?(e==="("||e==="["||e==="{"?this.bracketDepth++:(e===")"||e==="]"||e==="}")&&this.bracketDepth>0&&this.bracketDepth--,this.addToken(t[e],e,1),this.advance(),!0):!1}handleOperator(){for(let e of Zt)if(this.code.slice(this.pos,this.pos+e.length)===e)return this.addToken(s.OPERATOR,e,e.length),this.advance(e.length),!0;return!1}},Te=class extends Error{constructor(e,t,o,f){super(`[line ${t}:${o}] Error at '${f}': ${e}`),this.name="ParseError",this.line=t,this.column=o,this.tokenValue=f}},Qt=1e5,qe=["int","float","bool","string","color","line","label","box","table","array","map","matrix"],en=class{constructor(e){if(this.current=0,this.errors=[],this.recursionDepth=0,e.length>1e5)throw new Error(`Input too large: ${e.length} tokens exceeds maximum of ${Qt}`);this.tokens=e}match(...e){for(let t of e)if(this.check(t))return this.advance(),!0;return!1}matchOperator(...e){return(this.check(s.OPERATOR)||this.check(s.KEYWORD))&&e.includes(this.peek().value)?(this.advance(),!0):!1}check(e){return this.isAtEnd()?!1:this.peek().type===e}advance(){return this.isAtEnd()||this.current++,this.previous()}isAtEnd(){return this.peek().type===s.EOF}peek(){return this.tokens[this.current]}peekNext(){return this.tokens[this.current+1]}previous(){return this.tokens[this.current-1]}consume(e,t){if(this.check(e))return this.advance();throw this.error(this.peek(),t)}error(e,t){return new Te(t,e.line,e.column,e.value)}synchronize(){for(this.advance();!this.isAtEnd();){if(this.previous().type===s.NEWLINE)return;switch(this.peek().type){case s.KEYWORD:case s.RBRACE:case s.RPAREN:case s.RBRACKET:return}this.advance()}}checkTypeAnnotation(){if(!this.check(s.IDENTIFIER))return!1;let e=this.peek().value;return qe.includes(e)}checkTypeAnnotationWithToken(e){return qe.includes(e.value)}withLocation(e,t,o){let f=o||this.previous();return{...e,start:t.start,end:f.end,loc:{start:{line:t.line,column:t.column},end:{line:f.line,column:f.column}}}}},tn=class extends en{parseExpression(){if(this.recursionDepth++,this.recursionDepth>500)throw this.error(this.peek(),"Maximum recursion depth (500) exceeded. Expression is too deeply nested.");try{return this.parseTernary()}finally{this.recursionDepth--}}parseTernary(){let e=this.parseLogicalOr();if(this.check(s.OPERATOR)&&this.peek().value==="?"){this.advance();let t=this.parseExpression();if(!this.match(s.COLON))throw this.error(this.peek(),"Expected : in ternary.");return{type:"ConditionalExpression",test:e,consequent:t,alternate:this.parseExpression()}}return e}parseLogicalOr(){let e=this.parseLogicalAnd();for(;this.matchOperator("or");){let o=this.parseLogicalAnd();e={type:"BinaryExpression",operator:"or",left:e,right:o}}return e}parseLogicalAnd(){let e=this.parseEquality();for(;this.matchOperator("and");){let o=this.parseEquality();e={type:"BinaryExpression",operator:"and",left:e,right:o}}return e}parseEquality(){let e=this.parseComparison();for(;this.matchOperator("==","!=");){let t=this.previous().value,o=this.parseComparison();e={type:"BinaryExpression",operator:t,left:e,right:o}}return e}parseComparison(){let e=this.parseTerm();for(;this.matchOperator(">","<",">=","<=");){let t=this.previous().value,o=this.parseTerm();e={type:"BinaryExpression",operator:t,left:e,right:o}}return e}parseTerm(){let e=this.parseFactor();for(;this.matchOperator("+","-");){let t=this.previous().value,o=this.parseFactor();e={type:"BinaryExpression",operator:t,left:e,right:o}}return e}parseFactor(){let e=this.parseUnary();for(;this.matchOperator("*","/","%");){let t=this.previous().value,o=this.parseUnary();e={type:"BinaryExpression",operator:t,left:e,right:o}}return e}parseUnary(){return this.matchOperator("not","-","+")?{type:"UnaryExpression",operator:this.previous().value,argument:this.parseUnary(),prefix:!0}:this.parseCallOrMember()}parseCallOrMember(){let e=this.parsePrimary();for(;;)if(this.match(s.LPAREN))e=this.finishCall(e);else if(this.match(s.DOT)){let t=this.consumeIdentifierLike("Expected property name after .");e={type:"MemberExpression",object:e,property:{type:"Identifier",name:t.value},computed:!1}}else if(this.match(s.LBRACKET)){let t=this.parseExpression();this.consume(s.RBRACKET,"Expected ]"),e={type:"MemberExpression",object:e,property:t,computed:!0}}else if(this.isGenericCallStart()){this.advance();let t=[];do t.push(this.parseTypeAnnotation());while(this.match(s.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.");if(this.check(s.LPAREN))this.advance(),e=this.finishCall(e,t);else throw this.error(this.peek(),"Expected ( after generic arguments.")}else break;return e}finishCall(e,t){let o=[];if(!this.check(s.RPAREN))do if((this.check(s.IDENTIFIER)||this.check(s.KEYWORD))&&this.peekNext()?.value==="="){let f=this.consumeIdentifierLike("Expected argument name.").value;this.advance();let S=this.parseExpression();o.push({type:"AssignmentExpression",operator:"=",left:{type:"Identifier",name:f},right:S})}else o.push(this.parseExpression());while(this.match(s.COMMA));return this.consume(s.RPAREN,"Expected ) after arguments."),{type:"CallExpression",callee:e,arguments:o,typeArguments:t}}consumeIdentifierLike(e){if(this.check(s.IDENTIFIER)||this.check(s.KEYWORD))return this.advance();throw this.error(this.peek(),e)}isGenericCallStart(){if(!(this.check(s.OPERATOR)&&this.peek().value==="<"))return!1;let e=this.current,t=0;for(;e<this.tokens.length;){let o=this.tokens[e];if(o.type===s.OPERATOR&&o.value==="<"){t++,e++;continue}if(o.type===s.OPERATOR&&o.value===">"){if(t--,t===0)return this.tokens[e+1]?.type===s.LPAREN;if(t<0)return!1;e++;continue}if(t>0&&!(o.type===s.IDENTIFIER||o.type===s.KEYWORD||o.type===s.COMMA||o.type===s.LBRACKET||o.type===s.RBRACKET))return!1;e++}return!1}},nn=class extends tn{parse(){return this.parseWithErrors().program}parseWithErrors(){this.errors=[];let e=[],t=5;for(;!this.isAtEnd();)if(!this.match(s.NEWLINE))try{let o=this.parseStatement();o&&e.push(o)}catch(o){if(o instanceof Te)this.errors.push(o);else if(o instanceof Error){let f=this.peek();this.errors.push(new Te(o.message,f.line,f.column,f.value))}this.synchronize()}return{program:{type:"Program",body:e,version:t},errors:this.errors,hasErrors:this.errors.length>0}}getErrors(){return[...this.errors]}parseStatement(){if(this.match(s.KEYWORD)){let t=this.previous().value;switch(t){case"if":return this.parseIfStatement();case"for":return this.parseForStatement();case"while":return this.parseWhileStatement();case"return":return this.parseReturnStatement();case"break":return{type:"BreakStatement"};case"continue":return{type:"ContinueStatement"};case"var":case"varip":case"const":case"let":return this.parseQualifiedDeclarationList(t);case"switch":return this.parseSwitchStatement();case"type":return this.parseTypeDefinition();case"import":return this.parseImportStatement();case"export":return this.parseExportDeclaration();case"method":return this.parseMethodDeclaration()}this.current--}if(this.check(s.IDENTIFIER)&&this.peekNext()?.type===s.LPAREN&&this.isFunctionDeclaration())return this.parseFunctionDeclaration();if(this.check(s.IDENTIFIER)||this.check(s.LBRACKET)||this.checkTypeAnnotation()){let t=this.current;try{let o=this.parseVariableOrAssignment();if(!this.check(s.COMMA))return o;let f=[o];for(;this.match(s.COMMA);)f.push(this.parseVariableOrAssignment());return{type:"BlockStatement",body:f}}catch(o){if(!(o instanceof Te))throw o;this.current=t}}let e=this.parseExpression();if(this.check(s.COMMA)){let t=[{type:"ExpressionStatement",expression:e}];for(;this.match(s.COMMA);)t.push({type:"ExpressionStatement",expression:this.parseExpression()});if(this.match(s.NEWLINE)||this.check(s.DEDENT)||this.isAtEnd())return{type:"BlockStatement",body:t};throw this.error(this.peek(),"Expected newline after statement.")}if(this.match(s.NEWLINE)||this.check(s.DEDENT)||this.isAtEnd())return{type:"ExpressionStatement",expression:e};throw this.error(this.peek(),"Expected newline after statement.")}parseBlock(){for(;this.match(s.NEWLINE););this.consume(s.INDENT,"Expected indentation for block.");let e=[];for(;!this.check(s.DEDENT)&&!this.isAtEnd();){if(this.match(s.NEWLINE))continue;let t=this.parseStatement();t&&e.push(t)}return this.consume(s.DEDENT,"Expected end of block (dedent)."),{type:"BlockStatement",body:e}}parseIfStatement(){let e=this.parseExpression(),t;this.check(s.NEWLINE)?(this.advance(),t=this.parseBlock()):t=this.parseBlock();let o;return this.check(s.KEYWORD)&&this.peek().value==="else"&&(this.advance(),this.check(s.NEWLINE)?(this.advance(),o=this.parseBlock()):this.check(s.KEYWORD)&&this.peek().value==="if"?(this.advance(),o=this.parseIfStatement()):o=this.parseBlock()),{type:"IfStatement",test:e,consequent:t,alternate:o}}parseWhileStatement(){let e=this.parseExpression();return this.match(s.NEWLINE)?{type:"WhileStatement",test:e,body:this.parseBlock()}:{type:"WhileStatement",test:e,body:this.parseBlock()}}parseForStatement(){let e;if(this.match(s.LBRACKET)){let o=[];do{let x=this.consume(s.IDENTIFIER,"Expected identifier in tuple.").value;o.push({type:"Identifier",name:x})}while(this.match(s.COMMA));if(this.consume(s.RBRACKET,"Expected ]"),e=o,this.check(s.KEYWORD)&&this.peek().value==="in")this.advance();else throw this.error(this.peek(),'Expected "in" after tuple in for loop.');let f=this.parseExpression(),S;if(this.match(s.NEWLINE))S=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:e,right:f,body:S}}let t={type:"Identifier",name:this.consume(s.IDENTIFIER,"Expected variable name after for.").value};if(this.check(s.KEYWORD)&&this.peek().value==="in"){this.advance();let o=this.parseExpression(),f;if(this.match(s.NEWLINE))f=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:t,right:o,body:f}}if(this.check(s.OPERATOR)&&this.peek().value==="="){this.advance();let o=this.parseExpression(),f=this.consume(s.IDENTIFIER,'Expected "to" in for loop.');if(f.value!=="to")throw this.error(f,'Expected "to".');let S=this.parseExpression(),x;if(this.check(s.IDENTIFIER)&&this.peek().value==="by"&&(this.advance(),x=this.parseExpression()),this.match(s.NEWLINE)){let E=this.parseBlock();return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:t,right:o},test:{type:"BinaryExpression",operator:"<=",left:t,right:S},update:x,body:E}}throw this.error(this.peek(),"Expected newline before loop body.")}throw this.error(this.peek(),'Expected "=" or "in" in for loop.')}parseReturnStatement(){return this.check(s.NEWLINE)?{type:"ReturnStatement"}:{type:"ReturnStatement",argument:this.parseExpression()}}parseSwitchStatement(){let e;this.match(s.NEWLINE)||(e=this.parseExpression(),this.consume(s.NEWLINE,"Expected newline after switch discriminant.")),this.consume(s.INDENT,"Expected indentation for switch body.");let t=[];for(;!this.check(s.DEDENT)&&!this.isAtEnd();){if(this.match(s.NEWLINE))continue;let o=null;if(this.check(s.OPERATOR)&&this.peek().value==="=>")this.advance(),o=null;else{o=this.parseExpression();let S=this.consume(s.OPERATOR,"Expected => in switch case.");if(S.value!=="=>")throw this.error(S,"Expected =>")}let f;this.match(s.NEWLINE)?f=this.parseBlock():f=this.parseExpression(),t.push({type:"SwitchCase",test:o,consequent:f}),this.match(s.NEWLINE)}return this.consume(s.DEDENT,"Expected dedent after switch."),{type:"SwitchStatement",discriminant:e,cases:t}}parseTypeDefinition(){let e=this.consume(s.IDENTIFIER,"Expected type name.").value;this.consume(s.NEWLINE,"Expected newline after type name."),this.consume(s.INDENT,"Expected indentation for type fields.");let t=[];for(;!this.check(s.DEDENT)&&!this.isAtEnd();){if(this.match(s.NEWLINE))continue;let o;if(this.checkTypeAnnotation())o=this.parseTypeAnnotation();else if(this.isUserTypeFieldPrefix())for(this.advance();this.check(s.LBRACKET)&&this.peekNext()?.type===s.RBRACKET;)this.advance(),this.advance();let f=this.consume(s.IDENTIFIER,"Expected field name.").value,S=null;this.check(s.OPERATOR)&&this.peek().value==="="&&(this.advance(),S=this.parseExpression()),t.push({type:"VariableDeclaration",id:{type:"Identifier",name:f},init:S,kind:"let",typeAnnotation:o}),this.match(s.NEWLINE)}return this.consume(s.DEDENT,"Expected dedent after type definition."),{type:"TypeDefinition",name:e,fields:t}}parseFunctionDeclaration(){let e=this.consume(s.IDENTIFIER,"Expected function name.").value;this.consume(s.LPAREN,"Expected ( after function name.");let t=[];if(!this.check(s.RPAREN))do{let S;if(this.check(s.IDENTIFIER)){let E=this.peekNext();if((E?.type===s.IDENTIFIER||E?.value==="<"||this.checkTypeAnnotation())&&(this.checkTypeAnnotation()||E?.type===s.IDENTIFIER&&!["=",",",")"].includes(E.value)))try{let L=this.current;S=this.parseTypeAnnotation(),this.check(s.IDENTIFIER)||(this.current=L,S=void 0)}catch{S=void 0}}let x=this.consume(s.IDENTIFIER,"Expected parameter name.").value;t.push({type:"Identifier",name:x,typeAnnotation:S}),this.check(s.OPERATOR)&&this.peek().value==="="&&(this.advance(),this.parseExpression())}while(this.match(s.COMMA));this.consume(s.RPAREN,"Expected ) after parameters.");let o=this.consume(s.OPERATOR,"Expected =>");if(o.value!=="=>")throw this.error(o,"Expected => in function declaration.");let f;return this.match(s.NEWLINE)?f=this.parseBlock():f=this.parseExpression(),{type:"FunctionDeclaration",id:{type:"Identifier",name:e},params:t,body:f}}isUserTypeFieldPrefix(){if(!this.check(s.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===s.LBRACKET&&this.tokens[e+1]?.type===s.RBRACKET;)e+=2;return this.tokens[e]?.type===s.IDENTIFIER}isUserTypePrefix(){if(!this.check(s.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===s.LBRACKET&&this.tokens[e+1]?.type===s.RBRACKET;)e+=2;if(this.tokens[e]?.type!==s.IDENTIFIER)return!1;let t=this.tokens[e+1];return!t||t.type!==s.OPERATOR?!1:["=",":=","+=","-=","*=","/=","%="].includes(t.value)}parseVariableOrAssignment(){let e=this.tryParseLeadingTypeAnnotation(),t;if(this.match(s.LBRACKET)){let E=[];do{let L=this.consume(s.IDENTIFIER,"Expected identifier in tuple.").value;E.push({type:"Identifier",name:L})}while(this.match(s.COMMA));this.consume(s.RBRACKET,"Expected ]"),t=E}else{let E={type:"Identifier",name:this.consume(s.IDENTIFIER,"Expected identifier.").value};for(;this.match(s.DOT);){let L=this.consumeIdentifierLike("Expected property name after .").value;E={type:"MemberExpression",object:E,property:{type:"Identifier",name:L},computed:!1}}t=E}let o=this.consume(s.OPERATOR,"Expected = or :="),f=o.value,S=new Set(["+=","-=","*=","/=","%="]);if(f!=="="&&f!==":="&&!S.has(f))throw this.error(o,"Expected = or := in assignment.");let x=this.parseExpression();if(f===":="||S.has(f)||f==="="&&!Array.isArray(t)&&t.type==="MemberExpression")return{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:f===":="?":=":f==="="?"=":f,left:t,right:x}};if(!Array.isArray(t)&&t.type==="MemberExpression")throw this.error(this.peek(),"Invalid variable declaration with member expression.");return{type:"VariableDeclaration",id:t,init:x,kind:"let",typeAnnotation:e}}parseVariableDeclaration(e){let t=this.tryParseLeadingTypeAnnotation(),o=this.consume(s.IDENTIFIER,"Expected variable name.").value;this.consume(s.OPERATOR,"Expected =");let f=this.parseExpression();return{type:"VariableDeclaration",id:{type:"Identifier",name:o},init:f,kind:e,typeAnnotation:t}}parseQualifiedDeclarationList(e){let t=this.parseVariableDeclaration(e);if(!this.check(s.COMMA))return t;let o=[t];for(;this.match(s.COMMA);){let f=e;this.check(s.KEYWORD)&&["var","varip","const","let"].includes(this.peek().value)&&(f=this.advance().value),o.push(this.parseQualifiedListItem(f))}return{type:"BlockStatement",body:o}}parseQualifiedListItem(e){let t=this.tryParseLeadingTypeAnnotation(),o=this.consume(s.IDENTIFIER,"Expected variable name.").value,f=this.consume(s.OPERATOR,"Expected = or :="),S=f.value,x=new Set(["+=","-=","*=","/=","%="]);if(S!=="="&&S!==":="&&!x.has(S))throw this.error(f,"Expected = or := in assignment.");let E=this.parseExpression();return S===":="||x.has(S)?{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:S===":="?":=":S,left:{type:"Identifier",name:o},right:E}}:{type:"VariableDeclaration",id:{type:"Identifier",name:o},init:E,kind:e,typeAnnotation:t}}parseImportStatement(){let e=this.consume(s.STRING,"Expected library path string.").value,t;return(this.check(s.KEYWORD)||this.check(s.IDENTIFIER))&&this.peek().value==="as"&&(this.advance(),t=this.consume(s.IDENTIFIER,"Expected alias name.").value),{type:"ImportStatement",source:e,as:t}}parseExportDeclaration(){if(this.check(s.KEYWORD)){let e=this.peek().value;if(e==="type"){this.advance();let t=this.parseTypeDefinition();return t.export=!0,t}if(["var","varip","const","let"].includes(e)){this.advance();let t=this.parseVariableDeclaration(e);return t.export=!0,t}if(e==="method"){this.advance();let t=this.parseMethodDeclaration();return t.export=!0,t}}if(this.check(s.IDENTIFIER)&&this.peekNext()?.type===s.LPAREN&&this.isFunctionDeclaration()){let e=this.parseFunctionDeclaration();return e.export=!0,e}throw this.error(this.peek(),"Unexpected export target.")}parseMethodDeclaration(){let e=this.parseFunctionDeclaration();return e.isMethod=!0,e}parseTypeAnnotation(){let e=this.consume(s.IDENTIFIER,"Expected type name.").value,t;if(this.matchOperator("<")){t=[];do t.push(this.parseTypeAnnotation());while(this.match(s.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.")}for(;this.check(s.LBRACKET)&&this.peekNext()?.type===s.RBRACKET;)this.advance(),this.advance();return{type:"TypeAnnotation",name:e,arguments:t}}tryParseLeadingTypeAnnotation(){if(!this.checkTypeAnnotation()&&!this.isUserTypePrefix())return;let e=this.current;try{let t=this.parseTypeAnnotation();if(!this.check(s.IDENTIFIER)){this.current=e;return}return t}catch{this.current=e;return}}parsePrimary(){if(this.check(s.KEYWORD)&&this.peek().value==="if")return this.advance(),this.parseIfExpression();if(this.check(s.KEYWORD)&&this.peek().value==="switch"){this.advance();let e=this.parseSwitchStatement();return{type:"SwitchExpression",discriminant:e.discriminant,cases:e.cases}}if(this.match(s.NUMBER)){let e=this.previous();return this.withLocation({type:"Literal",value:Number(e.value),raw:e.value,kind:"number"},e)}if(this.match(s.STRING)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"string"},e)}if(this.match(s.BOOLEAN)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value==="true",raw:e.value,kind:"boolean"},e)}if(this.match(s.NA)){let e=this.previous();return this.withLocation({type:"Literal",value:null,raw:"na",kind:"na"},e)}if(this.match(s.COLOR)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"color"},e)}if(this.match(s.IDENTIFIER)){let e=this.previous();return this.withLocation({type:"Identifier",name:e.value},e)}if(this.match(s.LPAREN)){let e=this.parseExpression();return this.consume(s.RPAREN,"Expected ) after expression."),e}if(this.match(s.LBRACKET)){let e=this.previous(),t=[];if(!this.check(s.RBRACKET))do t.push(this.parseExpression());while(this.match(s.COMMA));return this.consume(s.RBRACKET,"Expected ] after array elements."),this.withLocation({type:"ArrayExpression",elements:t},e)}throw this.error(this.peek(),"Expect expression.")}parseIfExpression(){let e=[],t=this.parseExpression(),o=this.parseIfExpressionConsequent();for(e.push({type:"SwitchCase",test:t,consequent:o});this.check(s.KEYWORD)&&this.peek().value==="else";){if(this.advance(),this.check(s.KEYWORD)&&this.peek().value==="if"){this.advance();let S=this.parseExpression(),x=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:S,consequent:x});continue}let f=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:null,consequent:f});break}return{type:"SwitchExpression",discriminant:void 0,cases:e}}parseIfExpressionConsequent(){return this.match(s.NEWLINE)?this.parseBlock():this.parseExpression()}isFunctionDeclaration(){let e=this.current+1;if(this.tokens[e].type!==s.LPAREN)return!1;for(;e<this.tokens.length&&this.tokens[e].type!==s.RPAREN;)e++;return e>=this.tokens.length?!1:(e++,this.tokens[e]?.value==="=>")}};var Ze=1e6;function Xe(e){if(e.length>1e6)throw new Error(`Input too large: ${e.length} characters exceeds maximum of ${Ze}`)}function Se(e){return Xe(e),new nn(new Xt(e).tokenize()).parse()}var J=()=>{throw Error("Unsupported or invalid Pine subset syntax")},rn=new Map([["or",1],["and",2],["==",3],["!=",3],[">",4],["<",4],[">=",4],["<=",4],["+",5],["-",5],["*",6],["/",6],["%",6]]),le=e=>({type:"Identifier",name:e}),$e=(e,t)=>({type:"Literal",value:e,kind:t}),Pe=/[ \t]+|\/\/[^\n]*|\n|[A-Za-z_][A-Za-z0-9_]*|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|"(?:[^"\\\n]|\\["\\])*"|'(?:[^'\\\n]|\\['\\])*'|=>|:=|==|!=|>=|<=|[()+*/%.,?=:<>\[\]-]/gy;function sn(e){let t=0,o=!0,f=0,S=[];for(;t<e.length;){Pe.lastIndex=t;let x=Pe.exec(e);x||J();let E=x[0];if(t=Pe.lastIndex,/^[ \t]/.test(E)){o&&(f+=E.replace(/\t/g,"    ").length);continue}if(!E.startsWith("//")){if(E===`
`){S.push(E),o=!0,f=0;continue}o&&(f&&S.push("INDENT:"+f),o=!1),S.push(E),S.length>4096&&J()}}return S}function an(e){let t=sn(e),o=[],f=0,S=0,x=()=>t[f],E=()=>t[f++],L=d=>x()===d&&(++f,!0),I=d=>{L(d)||J()},G=d=>typeof d=="string"&&/^[A-Za-z_][A-Za-z0-9_]*$/.test(d)&&!["if","for","while","switch","var","varip","let","const","import","export","type","method","return","and","or","not","true","false","na"].includes(d);function se(){let d=E();if(d==="("){let w=D();return I(")"),w}if(d==="["){let w=[];do w.push(D()),w.length>8&&J();while(L(","));return I("]"),{type:"ArrayExpression",elements:w}}if(d==="switch"){let w=x()===`
`?null:D(),C=[];for(;x()===`
`&&t[f+1]==="INDENT:4";){E(),E();let j=x()==="=>"?null:D();I("=>"),C.push({type:"SwitchCase",test:j,consequent:D()}),C.length>16&&J()}return C.length||J(),{type:"SwitchExpression",...w?{discriminant:w}:{},cases:C}}if(["not","+","-"].includes(d))return{type:"UnaryExpression",operator:d,argument:D(7),prefix:!0};if(d==="true"||d==="false")return $e(d==="true","boolean");if(d==="na"&&x()!=="(")return $e(null,"na");if(d==="na"&&x()==="(")return le(d);if(typeof d=="string"&&/^(?:\d|\.\d)/.test(d)){let w=Number(d);return Number.isFinite(w)||J(),$e(w,"number")}if(typeof d=="string"&&/^["']/.test(d))return $e(d.slice(1,-1).replace(/\\(["'\\])/g,"$1"),"string");if(G(d))return le(d);J()}function D(d=0){++S>40&&J();let w=se();for(;;){if(L(".")){let P=E();G(P)||J(),w={type:"MemberExpression",object:w,property:le(P),computed:!1};continue}if(L("[")){let P=D();I("]"),w={type:"MemberExpression",object:w,property:P,computed:!0};continue}let C;if(w.type==="MemberExpression"&&!w.computed&&["array","matrix","map"].includes(w.object.name)&&w.property.name==="new"&&x()==="<"){E();let P=w.object.name==="map"?["string","float"]:["float"];for(let Y=0;Y<P.length;Y++)Y&&I(","),I(P[Y]);I(">"),x()!=="("&&J(),C=P.map(Y=>({type:"TypeAnnotation",name:Y}))}if(L("(")){let P=[];if(!L(")"))for(;;){if(G(x())&&t[f+1]==="="){let Y=le(E());I("="),P.push({type:"AssignmentExpression",operator:"=",left:Y,right:D()})}else P.push(D());if(L(")"))break;I(",")}w={type:"CallExpression",callee:w,arguments:P,...C?{typeArguments:C}:{}};continue}let j=x(),B=rn.get(j);if(B===void 0||B<d)break;E(),w={type:"BinaryExpression",operator:j,left:w,right:D(B+1)}}if(d===0&&L("?")){let C=D();I(":"),w={type:"ConditionalExpression",test:w,consequent:C,alternate:D()}}return S--,w}function ne(d){if(d>16&&J(),L("if")){let w=D(),C=W(d+4),j=null,B=f;return L(`
`)&&(d===0||L("INDENT:"+d))&&L("else")?j=W(d+4):f=B,{type:"IfStatement",test:w,consequent:C,...j?{alternate:j}:{}}}if(L("for")){let w=E();G(w)||J(),I("=");let C=D();I("to");let j=D(),B=L("by")?D():null;return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:le(w),right:C},test:{type:"BinaryExpression",operator:"<=",left:le(w),right:j},...B?{update:B}:{},body:W(d+4)}}if(L("while"))return{type:"WhileStatement",test:D(),body:W(d+4)};J()}function W(d,w=!1){d>16&&J();let C=[];for(;x()===`
`&&t[f+1]==="INDENT:"+d;){E(),E();let j;if(["if","for","while"].includes(x())&&!w)j=ne(d);else if(G(x())&&t[f+1]===":="){let B=E();I(":="),j={type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:":=",left:le(B),right:D()}}}else if(w&&G(x())&&t[f+1]==="="){let B=E();I("="),j={type:"VariableDeclaration",id:le(B),init:D(),kind:"let"}}else{let B=D();!w&&(B.type!=="CallExpression"||B.callee?.object?.name!=="array")&&J(),j={type:"ExpressionStatement",expression:B}}C.push(j),C.length>16&&J()}return C.length||J(),{type:"BlockStatement",body:C}}for(;f<t.length;)if(!L(`
`)){if(L("type")){let d=E();G(d)||J();let w=[];for(;x()===`
`&&t[f+1]==="INDENT:4";){E(),E(),I("float");let C=E();G(C)||J();let j=L("=")?D():null;w.push({type:"VariableDeclaration",id:le(C),init:j,kind:"let",typeAnnotation:{type:"TypeAnnotation",name:"float"}}),w.length>8&&J()}w.length||J(),o.push({type:"TypeDefinition",name:d,fields:w})}else if(L("method")){let d=E();G(d)||J(),I("(");let w=E(),C=E();(!G(w)||!G(C))&&J(),I(")"),I("=>"),I(`
`),I("INDENT:4");let j=D();o.push({type:"FunctionDeclaration",id:le(d),params:[{...le(C),typeAnnotation:{type:"TypeAnnotation",name:w}}],body:{type:"BlockStatement",body:[{type:"ExpressionStatement",expression:j}]},isMethod:!0})}else if(["if","for","while"].includes(x()))o.push(ne(0));else if(L("[")){let d=[];do{let w=E();G(w)||J(),d.push(le(w)),d.length>8&&J()}while(L(","));I("]"),I("="),o.push({type:"VariableDeclaration",id:d,init:D(),kind:"let"})}else if(x()==="float"&&G(t[f+1])&&t[f+2]==="="){E();let d=E();I("="),o.push({type:"VariableDeclaration",id:le(d),init:D(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:"float"}})}else if(x()==="array"&&t[f+1]==="<"){E(),I("<"),I("float"),I(">");let d=E();G(d)||J(),I("="),o.push({type:"VariableDeclaration",id:le(d),init:D(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:"float"}]}})}else if(L("var")){let d;["float","int"].includes(x())?d={type:"TypeAnnotation",name:E()}:L("array")&&(I("<"),I("float"),I(">"),d={type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:"float"}]});let w=E();G(w)||J(),I("="),o.push({type:"VariableDeclaration",id:le(w),init:D(),kind:"var",...d?{typeAnnotation:d}:{}})}else if(G(x())&&t[f+1]===":="){let d=E();I(":="),o.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:":=",left:le(d),right:D()}})}else if(G(x())&&t[f+1]==="="){let d=E();I("="),o.push({type:"VariableDeclaration",id:le(d),init:D(),kind:"let"})}else{let d=D();L("=>")?((d.type!=="CallExpression"||d.callee.type!=="Identifier"||d.arguments.some(w=>w.type!=="Identifier")||d.arguments.length>8)&&J(),o.push({type:"FunctionDeclaration",id:d.callee,params:d.arguments,body:x()===`
`?W(4,!0):D()})):o.push({type:"ExpressionStatement",expression:d})}f<t.length&&I(`
`),o.length>128&&J()}return o}function Re(e,t){let o=S=>JSON.stringify(S,(x,E)=>["loc","start","end","raw"].includes(x)?void 0:E),f=S=>Array.isArray(S)?S.map(f):S&&typeof S=="object"?Object.fromEntries(Object.keys(S).filter(x=>!["loc","start","end","raw"].includes(x)).sort().map(x=>[x,f(S[x])])):S;o(f(an(e)))!==o(f(t.body))&&J()}var K=Number.isFinite,Le=["open","high","low","close","volume"],p=e=>{throw Error(e)},U=e=>e?.type==="Identifier"?e.name:null,Ne=e=>e?.type==="MemberExpression"&&!e.computed?U(e.object)+"."+U(e.property):null,pe=e=>U(e)||Ne(e),Q=e=>e?.type==="Literal"?e.value:p("Literal argument required"),de=e=>K(e)?e:NaN,ae=(e,t)=>K(e)&&K(t),we={"+":(e,t)=>ae(e,t)?e+t:NaN,"-":(e,t)=>ae(e,t)?e-t:NaN,"*":(e,t)=>ae(e,t)?e*t:NaN,"/":(e,t)=>ae(e,t)&&t!==0?e/t:NaN,"%":(e,t)=>ae(e,t)&&t!==0?e%t:NaN,">":(e,t)=>ae(e,t)&&e>t,"<":(e,t)=>ae(e,t)&&e<t,">=":(e,t)=>ae(e,t)&&e>=t,"<=":(e,t)=>ae(e,t)&&e<=t,"==":(e,t)=>(ae(e,t)||typeof e=="boolean"&&typeof t=="boolean")&&e===t,"!=":(e,t)=>(ae(e,t)||typeof e=="boolean"&&typeof t=="boolean")&&e!==t,and:(e,t)=>ue(e)&&ue(t),or:(e,t)=>ue(e)||ue(t)};function ue(e){return typeof e!="boolean"&&p("Boolean condition required"),e}function Qe(e){return(!Number.isInteger(e)||e<1||e>500)&&p("Length must be an integer between 1 and 500"),e}function ge(e,t,o){let f=[],S=[],x=NaN;for(let E of e){if(K(E)){if(S.push(E),S.length>t&&S.shift(),o==="ema"&&K(x))x+=2/(t+1)*(E-x);else if(o==="rma"&&K(x))x+=(E-x)/t;else if(S.length===t){let L=S.reduce((I,G)=>I+G,0)/t;["sma","rma","ema"].includes(o)&&(x=L),o==="wma"&&(x=S.reduce((I,G,se)=>I+G*(se+1),0)/(t*(t+1)/2)),o==="stdev"&&(x=Math.sqrt(S.reduce((I,G)=>I+(G-L)**2,0)/t))}}f.push(x)}return f}var on=/^\/\/@version=(5|6)[ \t]*\n/;function Ae(e,t,{interval:o,now:f=Date.now(),alertReplay:S=!1,contexts:x=[]}={}){(typeof e!="string"||e.length>16384||!Array.isArray(t)||t.length<1||t.length>2e3)&&p("Invalid input size");let E=e.replace(/\r\n?/g,`
`).trimStart(),L=on.exec(E);(!L||/^\s*\/\/\s*@version\b/m.test(E.slice(L[0].length)))&&p("Pine v5 or v6 required");let I=Se(E);Re(E,I),(I?.type!=="Program"||!I.body?.length||I.body.length>128)&&p("Invalid program");let G=I.body[0]?.expression;(G?.type!=="CallExpression"||U(G.callee)!=="indicator"||typeof Q(G.arguments[0])!="string")&&p("Only indicator declarations are supported");let se=L[1]==="6",D=new Set;for(let r of G.arguments.slice(1)){let a=U(r.left);(r.type!=="AssignmentExpression"||r.operator!=="="||!["overlay","dynamic_requests"].includes(a)||D.has(a)||typeof Q(r.right)!="boolean")&&p("Unsupported indicator option"),D.add(a),a==="dynamic_requests"&&(se=Q(r.right))}let ne=t.length,W=r=>Array(ne).fill(r),d=new Map;for(let r of Le)d.set(r,t.map(a=>de(a[r])));d.set("hl2",t.map(r=>(r.high+r.low)/2)),d.set("hlc3",t.map(r=>(r.high+r.low+r.close)/3)),d.set("ohlc4",t.map(r=>(r.open+r.high+r.low+r.close)/4)),d.set("bar_index",t.map((r,a)=>a));let w=r=>t.map((a,y)=>y?Math.max(a.high-a.low,Math.abs(a.high-t[y-1].close),Math.abs(a.low-t[y-1].close)):r?a.high-a.low:NaN),C=new Map,j=[],B=[],P=new Map,Y=new Map,ee=new Map,Z=new Map,te=new Map,me=new Map,ie=new Map,ye=0;function ve(r,a=0){(!r||a>24)&&p("Higher timeframe expression exceeds limit");let y=M=>ve(M,a+1);if(r.type==="Identifier"&&[...Le,"hl2","hlc3","ohlc4","bar_index"].includes(r.name))return r.name;if(r.type==="Literal"&&K(r.value)&&typeof r.value=="number")return String(r.value);if(r.type==="UnaryExpression"&&["+","-"].includes(r.operator))return"("+r.operator+y(r.argument)+")";if(r.type==="BinaryExpression"&&["+","-","*","/","%"].includes(r.operator))return"("+y(r.left)+r.operator+y(r.right)+")";if(r.type==="MemberExpression"&&r.computed&&Number.isInteger(Q(r.property))&&r.property.value>=0&&r.property.value<=2e3)return"("+y(r.object)+")["+r.property.value+"]";if(r.type==="CallExpression"&&["ta.sma","ta.ema","ta.rma","ta.wma","ta.stdev","ta.rsi","ta.change","ta.atr","ta.roc","ta.cci","ta.highest","ta.lowest","ta.stoch","ta.vwma","ta.variance","ta.dev","ta.linreg","ta.mom","ta.cum","math.sum","math.abs","math.sqrt","math.log","math.min","math.max","math.avg","math.pow","nz"].includes(pe(r.callee)))return pe(r.callee)+"("+r.arguments.map(y).join(",")+")";p("Unsupported higher timeframe expression; use numeric OHLCV and supported TA")}function fe(r,a){(!Number.isSafeInteger(o)||o<=0||r<=o||r%o||t.some((N,c)=>N.openTime%o||c&&N.openTime!==t[c-1].openTime+o))&&p("Higher timeframe requires aligned continuous base bars and a larger divisible interval");let y=ve(a),M=r+":"+y;if(C.has(M))return C.get(M);let O=null,k=[],R=[];for(let N of t){let c=N.openTime,g=Math.floor(c/r)*r;!O||O.openTime!==g?O={openTime:g,first:c,open:N.open,high:N.high,low:N.low,close:N.close,volume:N.volume}:(O.high=Math.max(O.high,N.high),O.low=Math.min(O.low,N.low),O.close=N.close,O.volume+=N.volume),O.first===g&&c+o===g+r&&c+o<=f&&k.push({...O}),R.push(k.length-1)}let m=k.length?Ae("//@version="+L[1]+`
indicator("Higher context")
plot(`+y+")",k,{interval:r,now:f}).plots[0].points.map(N=>N.value===null?NaN:N.value):[],z=R.map(N=>N<0?NaN:m[N]);return C.set(M,z),z}function _e(r,a,y){(!Number.isSafeInteger(o)||o<=0||a<o||a%o||t.some(g=>g.openTime%o))&&p("Unsupported external timeframe alignment");let M=x.filter(g=>g.symbol===r&&g.interval===a);M.length!==1&&p("External market context not supplied");let O=M[0].candles;(!Array.isArray(O)||!O.length||O.length>2e3||O.some((g,v)=>!Number.isSafeInteger(g.openTime)||g.openTime%a||v&&g.openTime!==O[v-1].openTime+a||Le.some(b=>!K(g[b]))))&&p("Invalid external market context");let k=ve(y),R="external:"+JSON.stringify([r,a,k]);if(C.has(R))return C.get(R);let m=O.filter(g=>g.openTime+a<=f),z=m.length?Ae("//@version="+L[1]+`
indicator("External context")
plot(`+k+")",m,{interval:a,now:f}).plots[0].points.map(g=>g.value===null?NaN:g.value):[],N=-1,c=t.map(g=>{let v=Math.min(f,g.openTime+o);for(;N+1<m.length&&m[N+1].openTime+a<=v;)N++;return N<0||v>=m[N].openTime+2*a?NaN:z[N]});return C.set(R,c),c}function be(r,a,y=0){if((y>12||!r)&&p("Context selector complexity exceeded"),a==="symbol"&&Ne(r)==="syminfo.tickerid")return W(null);if(r.type==="Literal"&&typeof r.value=="string"&&r.value.length<=120&&r.value)return W(r.value);if(r.type==="Identifier"&&ie.has(r.name)){let M=ie.get(r.name);return M.kind!==a&&p("Wrong context input type"),W(M.value)}if(r.type==="ConditionalExpression"&&se){let M=H(r.test,{stateful:!1}),O=be(r.consequent,a,y+1),k=be(r.alternate,a,y+1);return M.map((R,m)=>ue(R)?O[m]:k[m])}p("Unsupported context selector")}let Ie=0;function H(r,{stateful:a=!0,depth:y=0,scope:M=d,funcs:O=P}={}){(!r||++Ie>512||y>32)&&p("Unsupported expression complexity");let k=(i,n=a)=>H(i,{stateful:n,depth:y+1,scope:M,funcs:O});if(r.type==="Literal"){if(r.kind==="na")return W(NaN);if(typeof r.value=="number"&&K(r.value)||typeof r.value=="boolean")return W(r.value);p("Unsupported literal")}if(r.type==="Identifier")return M.has(r.name)||p("Unknown identifier: "+r.name),M.get(r.name);if(r.type==="MemberExpression"&&!r.computed){let i=te.get(U(r.object));if(i&&M===d){let u=i.fields.get(U(r.property));return u||p("Unknown object field"),u}let n=M.get(U(r.object)+"."+U(r.property));if(n)return n}if(Ne(r)==="ta.tr")return a||p("Conditionally evaluated TA unsupported"),w(!1);if(r.type==="MemberExpression"&&r.computed){let i=Q(r.property);(!Number.isInteger(i)||i<0||i>2e3)&&p("Only literal history offsets supported");let n=k(r.object);return n.map((u,l)=>l>=i?n[l-i]:NaN)}if(r.type==="UnaryExpression"){let i=k(r.argument);if(r.operator==="-")return i.map(n=>-de(n));if(r.operator==="+")return i.map(de);if(r.operator==="not")return i.map(n=>!ue(n));p("Unsupported unary operator")}if(r.type==="BinaryExpression"){Object.hasOwn(we,r.operator)||p("Unsupported operator");let i=k(r.left),n=k(r.right,!["and","or"].includes(r.operator)&&a);return i.map((u,l)=>we[r.operator](u,n[l]))}if(r.type==="SwitchExpression"){let i=r.discriminant?k(r.discriminant):null,n=r.cases;(!n.length||n.length>16||n.some((l,h)=>l.test===null&&h!==n.length-1))&&p("Invalid switch cases");let u=n.map(l=>({test:l.test?k(l.test,!1):null,value:k(l.consequent,!1)}));return Array.from({length:ne},(l,h)=>{for(let _ of u)if(!_.test||(i?we["=="](i[h],_.test[h]):ue(_.test[h])))return _.value[h];return NaN})}if(r.type==="ConditionalExpression"){let i=k(r.test),n=k(r.consequent,!1),u=k(r.alternate,!1);return i.map((l,h)=>ue(l)?n[h]:u[h])}r.type!=="CallExpression"&&p("Unsupported expression "+r.type);let R=pe(r.callee),m=r.arguments;if(r.callee?.type==="MemberExpression"&&!r.callee.computed&&te.has(U(r.callee.object))){(M!==d||m.length)&&p("Unsupported object method arguments");let i=te.get(U(r.callee.object)),n=me.get(i.type+"."+U(r.callee.property));n||p("Unknown numeric object method");let u=new Map(n.scope);for(let[l,h]of i.fields)u.set(n.receiver+"."+l,h);return H(n.body,{stateful:a,depth:y+1,scope:u,funcs:n.funcs})}if(O.has(R))return he(O.get(R),m,{stateful:a,depth:y,scope:M,funcs:O},!1);if(R==="request.security"){let i={1:6e4,5:3e5,15:9e5,30:18e5,60:36e5,240:144e5,D:864e5,"1D":864e5};(!a||M!==d||m.length!==3)&&p("Only explicit offline numeric contexts with default lookahead_off are supported");let n=be(m[0],"symbol"),u=be(m[1],"timeframe"),l=new Map;return n.map((h,_)=>{let T=u[_];Object.hasOwn(i,T)||p("Unsupported context timeframe");let $=JSON.stringify([h,T]);if(!l.has($)){l.size>=4&&p("Context selector exceeds four contexts");let F=i[T];l.set($,h===null?fe(F,m[2]):_e(h,F,m[2]))}return l.get($)[_]})}if(R?.startsWith("map.")||R?.startsWith("matrix.")){(!a||M!==d)&&p("Collection reads require unconditional top-level evaluation");let i=ee.get(U(m[0])),[n,u]=R.split(".");if((!i||i.ns!==n)&&p("Unknown collection"),n==="map"){if(u==="size"&&m.length===1)return i.snapshots.map(h=>h.size);(!["get","contains"].includes(u)||m.length!==2)&&p("Unsupported map read");let l=Q(m[1]);return(typeof l!="string"||l.length>120)&&p("Map key must be a bounded string literal"),i.snapshots.map(h=>u==="contains"?h.has(l):h.get(l)??NaN)}if(u==="rows"&&m.length===1)return W(i.rows);if(u==="columns"&&m.length===1)return W(i.cols);if(u==="get"&&m.length===3){let l=k(m[1]),h=k(m[2]);return i.snapshots.map((_,T)=>{let $=l[T],F=h[T];return(!Number.isSafeInteger($)||!Number.isSafeInteger(F)||$<0||$>=i.rows||F<0||F>=i.cols)&&p("Matrix index out of bounds"),_[$*i.cols+F]})}if(["sum","avg","min","max"].includes(u)&&m.length===1)return i.snapshots.map(l=>{let h=l.filter(K);if(!h.length)return NaN;if(u==="min"||u==="max")return Math[u](...h);let _=h.reduce((T,$)=>T+$,0);return u==="avg"?_/h.length:_});p("Unsupported matrix read")}if(R?.startsWith("array.")){(!a||M!==d)&&p("Array reads require unconditional top-level evaluation");let i=Y.get(U(m[0])),n=R.slice(6);i||p("Unknown numeric array");let u=n==="get"&&m.length===2?k(m[1]):null;return!u&&(m.length!==1||!["size","sum","avg","min","max","first","last"].includes(n))&&p("Unsupported numeric array read"),i.map((l,h)=>{if(n==="size")return l.length;if(n==="get"){let T=u[h];return(!Number.isSafeInteger(T)||T<0||T>=l.length)&&p("Array index out of bounds"),l[T]}if(n==="first"||n==="last")return l.length||p("Empty array access"),n==="first"?l[0]:l.at(-1);let _=l.filter(K);if(!_.length)return NaN;if(n==="sum"||n==="avg"){let T=_.reduce(($,F)=>$+F,0);return n==="sum"?T:T/_.length}return n==="min"?Math.min(..._):Math.max(..._)})}if(R==="input.source"){let i=U(m[0]);if((![...Le,"hl2","hlc3","ohlc4"].includes(i)||m.length>2)&&p("Input source requires a built-in OHLCV source"),m.length===2){let u=m[1];typeof Q(u.type==="AssignmentExpression"&&u.operator==="="&&U(u.left)==="title"?u.right:u)!="string"&&p("Invalid input source title")}return d.get(i)}if(["input.int","input.float","input.bool"].includes(R)){let i=Q(m[0]);(R==="input.bool"?typeof i!="boolean":!K(i)||R==="input.int"&&!Number.isInteger(i))&&p("Invalid input default");let n=new Set;for(let u of m.slice(1)){if(u.type==="Literal"&&typeof u.value=="string"&&!n.has("title")){n.add("title");continue}(u.type!=="AssignmentExpression"||u.operator!=="=")&&p("Unsupported input option");let l=U(u.left),h=Q(u.right);(n.has(l)||!["title","minval","maxval","step"].includes(l)||(l==="title"?typeof h!="string":!K(h)))&&p("Unsupported input option"),n.add(l),(l==="minval"&&i<h||l==="maxval"&&i>h||l==="step"&&h<=0)&&p("Invalid input range")}return W(i)}if(R==="na"&&m.length===1)return k(m[0]).map(i=>typeof i=="number"&&!K(i));if(R==="nz"&&(m.length===1||m.length===2)){let i=k(m[0]),n=m.length===2?k(m[1]):W(0);return i.map((u,l)=>K(u)?u:de(n[l]))}let z={abs:Math.abs,sqrt:Math.sqrt,log:Math.log,log10:Math.log10,exp:Math.exp,ceil:Math.ceil,floor:Math.floor,round:Math.round,sign:Math.sign,sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan};if(R?.startsWith("math.")&&Object.hasOwn(z,R.slice(5))&&m.length===1)return k(m[0]).map(i=>de(z[R.slice(5)](de(i))));if(["math.min","math.max","math.avg","math.pow"].includes(R)){(m.length<2||m.length>16||R==="math.pow"&&m.length!==2)&&p("Invalid math argument count");let i=m.map(n=>k(n));return Array.from({length:ne},(n,u)=>{let l=i.map(h=>de(h[u]));return l.every(K)?de(R==="math.avg"?l.reduce((h,_)=>h+_,0)/l.length:Math[R.slice(5)](...l)):NaN})}(!R?.startsWith("ta.")&&R!=="math.sum"||!a)&&p("Unsupported or conditionally evaluated call: "+R);let N=R.slice(R==="math.sum"?5:3);if(["cross","crossover","crossunder"].includes(N)&&m.length===2){let i=k(m[0]),n=k(m[1]);return i.map((u,l)=>l>0&&ae(u,n[l])&&ae(i[l-1],n[l-1])&&(N!=="crossunder"&&u>n[l]&&i[l-1]<=n[l-1]||N!=="crossover"&&u<n[l]&&i[l-1]>=n[l-1]))}if(N==="barssince"&&m.length===1){let i=NaN;return k(m[0]).map(n=>(i=ue(n)?0:i+1,i))}if(N==="valuewhen"&&m.length===3){let i=Q(m[2]);(!Number.isSafeInteger(i)||i<0||i>499)&&p("Valuewhen requires bounded literal occurrence");let n=k(m[0]),u=k(m[1]),l=[];return n.map((h,_)=>(ue(h)&&(l.push(de(u[_])),l.length>i+1&&l.shift()),l.length>i?l[l.length-1-i]:NaN))}function c(i){let n=k(i),u=Qe(n[0]);return n.every(l=>l===u)||p("Dynamic length unsupported"),u}if(N==="atr"&&m.length===1)return ge(w(!0),c(m[0]),"rma");if(N==="tr"&&m.length===1){let i=Q(m[0]);return typeof i!="boolean"&&p("True range requires literal boolean"),w(i)}if(N==="cum"&&m.length===1){let i=k(m[0]),n=0,u=i.findIndex(K);return u>=0&&i.slice(u).some(l=>!K(l))&&p("Cumulative source contains internal NA"),i.map(l=>K(l)?n+=l:NaN)}function g(i,n,u){let l=i.findIndex(K);return l>=0&&i.slice(l).some(h=>!K(h))&&p("Window source contains internal NA"),i.map((h,_)=>{if(_+1<n)return NaN;let T=i.slice(_+1-n,_+1);return T.every(K)?u(T,_):NaN})}if(N==="stoch"&&m.length===4){let i=k(m[0]),n=k(m[1]),u=k(m[2]),l=c(m[3]),h=g(n,l,T=>Math.max(...T)),_=g(u,l,T=>Math.min(...T));return i.some(T=>!K(T))&&p("Stochastic source contains NA"),i.map((T,$)=>ae(h[$],_[$])&&h[$]!==_[$]?100*(T-_[$])/(h[$]-_[$]):NaN)}if(N==="linreg"&&m.length===3){let i=k(m[0]),n=c(m[1]),u=Q(m[2]);(n<2||!Number.isSafeInteger(u)||Math.abs(u)>500)&&p("Invalid linear regression length or offset");let l=(n-1)/2,h=n*(n*n-1)/12;return g(i,n,_=>{let T=_.reduce((F,X)=>F+X,0)/n,$=_.reduce((F,X,re)=>F+(re-l)*(X-T),0)/h;return T+$*(n-1-u-l)})}if(["highest","lowest"].includes(N)&&m.length===1)return g(d.get(N==="highest"?"high":"low"),c(m[0]),i=>N==="highest"?Math.max(...i):Math.min(...i));(!["sma","ema","rma","wma","stdev","rsi","change","roc","cci","highest","lowest","sum","variance","dev","vwma","mom"].includes(N)||m.length!==2||N==="sum"&&R!=="math.sum")&&p("Unsupported TA function: "+R);let v=k(m[0]),b=c(m[1]);if(N==="sum")return g(v,b,i=>i.reduce((n,u)=>n+u,0));if(N==="variance"||N==="dev")return g(v,b,i=>{let n=i.reduce((u,l)=>u+l,0)/b;return i.reduce((u,l)=>u+(N==="variance"?(l-n)**2:Math.abs(l-n)),0)/b});if(N==="vwma")return g(v,b,(i,n)=>{let u=t.slice(n+1-b,n+1).map(h=>h.volume),l=u.reduce((h,_)=>h+_,0);return l>0?i.reduce((h,_,T)=>h+_*u[T],0)/l:NaN});if(N==="mom")return v.map((i,n)=>n>=b&&ae(i,v[n-b])?i-v[n-b]:NaN);if(N==="change")return v.map((i,n)=>n>=b&&ae(i,v[n-b])?i-v[n-b]:NaN);if(N==="roc")return v.map((i,n)=>n>=b&&ae(i,v[n-b])&&v[n-b]!==0?100*(i/v[n-b]-1):NaN);if(N==="highest"||N==="lowest")return g(v,b,i=>N==="highest"?Math.max(...i):Math.min(...i));if(N==="cci")return g(v,b,i=>{let n=i.reduce((l,h)=>l+h,0)/b,u=i.reduce((l,h)=>l+Math.abs(h-n),0)/b;return u?(i.at(-1)-n)/(.015*u):NaN});if(N==="rsi"){let i=v.findIndex(K);i>=0&&v.slice(i).some(h=>!K(h))&&p("RSI source contains internal NA");let n=v.map((h,_)=>_&&ae(h,v[_-1])?h-v[_-1]:NaN),u=ge(n.map(h=>Math.max(h,0)),b,"rma"),l=ge(n.map(h=>Math.max(-h,0)),b,"rma");return u.map((h,_)=>ae(h,l[_])?l[_]===0?h===0?NaN:100:100-100/(1+h/l[_]):NaN)}return ge(v,b,N)}let oe=[];function he(r,a,y,M){a.length!==r.params.length&&p("Function argument count mismatch");let O=a.map(N=>H(N,{...y,depth:y.depth+1})),k=new Map(r.scope);r.params.forEach((N,c)=>k.set(N,O[c]));let R=new Set(r.params),m={stateful:y.stateful,depth:y.depth+1,scope:k,funcs:r.funcs},z=r.body;if(z.type==="BlockStatement"){let N=z.body;(!N.length||N.length>16)&&p("Function block limit");for(let c of N.slice(0,-1)){let g=U(c.id);(c.type!=="VariableDeclaration"||c.kind!=="let"||c.typeAnnotation||!g||R.has(g)||ce.has(g))&&p("Only immutable local function declarations supported"),k.set(g,H(c.init,m)),R.add(g)}N.at(-1).type!=="ExpressionStatement"&&p("Function requires final expression"),z=N.at(-1).expression}return z.type==="ArrayExpression"?((!M||z.elements.length<2||z.elements.length>8)&&p("Function tuple must be destructured"),z.elements.map(N=>H(N,m))):(M&&p("Function did not return a tuple"),H(z,m))}let ce=new Set(["indicator","strategy","plot","hline","color","alertcondition","na","nz","ta","math","input","request","syminfo","barmerge","array","map","matrix"]);function xe(r,a,y){let M=U(r.id),O=r.init.arguments,k=r.kind==="var";(!M||d.has(M)||P.has(M)||Y.has(M)||ee.has(M)||Z.has(M)||te.has(M)||ie.has(M)||ce.has(M)||r.typeAnnotation&&(r.typeAnnotation.name!=="array"||r.typeAnnotation.arguments?.length!==1||r.typeAnnotation.arguments[0].name!=="float")||Y.size>=4||O.length>2)&&p("Invalid numeric array declaration"),pe(r.init.callee)==="array.new"&&!(r.init.typeArguments?.length===1&&r.init.typeArguments[0].name==="float")&&p("Float array type required");let R=O.length?Q(O[0]):0;(!Number.isSafeInteger(R)||R<0||R>512)&&p("Array initial size exceeds limit");let m=O.length===2?H(O[1]):W(NaN);m.some(v=>typeof v!="number")&&p("Float array requires numeric values");let z=[],N=y;for(;N+1<a.length;){let v=a[N+1],b=v.type==="IfStatement",i=b?v.consequent?.body?.[0]?.expression:v.expression,n=pe(i?.callee),u=i?.arguments??[];if(!n?.startsWith("array.")||U(u[0])!==M)break;let l=null;if(b){let $=v.test,F=$?.left;(v.alternate||v.consequent.body.length!==1||$?.type!=="BinaryExpression"||![">",">=","<","<=","==","!="].includes($.operator)||pe(F?.callee)!=="array.size"||F.arguments.length!==1||U(F.arguments[0])!==M)&&p("Unsupported array mutation condition");let X=H($.right);X.some(re=>!Number.isSafeInteger(re)||re<0||re>512)&&p("Array condition bound"),l=(re,ke)=>we[$.operator](re.length,X[ke])}let h=n.slice(6),_={push:2,unshift:2,pop:1,shift:1,clear:1,set:3,remove:2,insert:3,reverse:1};(!Object.hasOwn(_,h)||u.length!==_[h]||z.length>=16)&&p("Unsupported array mutation");let T=u.slice(1).map($=>H($));T.some($=>$.some(F=>typeof F!="number"))&&p("Float array requires numeric arguments"),z.push({kind:h,inputs:T,condition:l}),N++}let c=[],g=[];for(let v=0;v<ne;v++){(!k||v===0)&&(c=Array(R).fill(m[v]));for(let{kind:b,inputs:i,condition:n}of z){if(n&&!n(c,v))continue;let u=i[0]?.[v],l=i[1]?.[v];["set","remove","insert"].includes(b)&&(!Number.isSafeInteger(u)||u<0||u>c.length||b!=="insert"&&u===c.length)&&p("Array index out of bounds"),(b==="pop"||b==="shift")&&!c.length&&p("Empty array access"),b==="push"?c.push(u):b==="unshift"?c.unshift(u):b==="pop"?c.pop():b==="shift"?c.shift():b==="clear"?c.length=0:b==="set"?c[u]=l:b==="remove"?c.splice(u,1):b==="insert"?c.splice(u,0,l):b==="reverse"&&c.reverse(),c.length>512&&p("Array capacity exceeded")}ye+=c.length,ye>262144&&p("Array history budget exceeded"),g.push(c.slice())}return Y.set(M,g),N}function Ce(r,a,y){let M=U(r.id),O=r.init,k=pe(O.callee).split(".")[0],R=O.arguments,m=O.typeArguments?.map(n=>n.name).join(",");(!M||d.has(M)||P.has(M)||Y.has(M)||ee.has(M)||Z.has(M)||te.has(M)||ie.has(M)||ce.has(M)||r.typeAnnotation||ee.size>=4||m!==(k==="map"?"string,float":"float"))&&p("Unsupported collection declaration");let z=0,N=0,c=null;k==="map"?R.length&&p("Map constructor takes no arguments"):((R.length<2||R.length>3)&&p("Matrix constructor requires dimensions"),z=Q(R[0]),N=Q(R[1]),(![z,N].every(n=>Number.isSafeInteger(n)&&n>=1&&n<=32)||z*N>512)&&p("Matrix shape exceeds limit"),c=R.length===3?H(R[2]):W(NaN),c.some(n=>typeof n!="number")&&p("Matrix must be numeric"));let g=y,v=[];for(;g+1<a.length;){let n=a[g+1].expression,u=pe(n?.callee),l=n?.arguments??[];if(!u?.startsWith(k+".")||U(l[0])!==M)break;let h=u.slice(k.length+1),_=k==="map"?{put:3,remove:2,clear:1}:{set:4,fill:2};(!Object.hasOwn(_,h)||l.length!==_[h]||v.length>=16)&&p("Unsupported collection mutation");let T=null,$;k==="map"&&h!=="clear"?(T=Q(l[1]),(typeof T!="string"||T.length>120)&&p("Map key must be a bounded string literal"),$=l.slice(2).map(F=>H(F))):$=l.slice(1).map(F=>H(F)),$.some(F=>F.some(X=>typeof X!="number"))&&p("Collection values must be numeric"),v.push({kind:h,key:T,inputs:$}),g++}let b,i=[];for(let n=0;n<ne;n++){(r.kind!=="var"||n===0)&&(b=k==="map"?new Map:Array(z*N).fill(c[n]));for(let{kind:u,key:l,inputs:h}of v){let _=h[0]?.[n],T=h[1]?.[n],$=h[2]?.[n];k==="map"?(u==="put"?b.set(l,_):u==="remove"?b.delete(l):b.clear(),b.size>512&&p("Map capacity exceeded")):u==="fill"?b.fill(_):((!Number.isSafeInteger(_)||!Number.isSafeInteger(T)||_<0||_>=z||T<0||T>=N)&&p("Matrix index out of bounds"),b[_*N+T]=$)}ye+=k==="map"?b.size:b.length,ye>262144&&p("Collection history budget exceeded"),i.push(k==="map"?new Map(b):b.slice())}return ee.set(M,{ns:k,rows:z,cols:N,snapshots:i}),g}function A(r){let a=r.id.map(U),y=r.init,M=pe(y?.callee),O=y?.arguments??[];if((a.length<2||a.length>8||new Set(a.filter(c=>c!=="_")).size!==a.filter(c=>c!=="_").length||a.some(c=>!c||c!=="_"&&(d.has(c)||P.has(c)||Y.has(c)||ee.has(c)||Z.has(c)||te.has(c)||ie.has(c)||ce.has(c))))&&p("Invalid tuple declaration"),y.type==="CallExpression"&&P.has(M)){let c=he(P.get(M),O,{stateful:!0,depth:0,scope:d,funcs:P},!0);c.length!==a.length&&p("Tuple arity mismatch"),a.forEach((g,v)=>{g!=="_"&&d.set(g,c[v])});return}(a.length!==3||y.type!=="CallExpression"||!["ta.bb","ta.macd"].includes(M)||O.length!==(M==="ta.bb"?3:4))&&p("Unsupported tuple function");let k=H(O[0]),R=c=>{let g=H(c),v=Qe(g[0]);return g.some(b=>b!==v)&&p("Dynamic length unsupported"),v},m=R(O[1]),z=k.findIndex(K);z>=0&&k.slice(z).some(c=>!K(c))&&p("Tuple source contains internal NA");let N;if(M==="ta.bb"){let c=H(O[2]),g=c[0];(!K(g)||g<=0||g>100||c.some(i=>i!==g))&&p("Invalid Bollinger multiplier");let v=ge(k,m,"sma"),b=ge(k,m,"stdev");N=[v,v.map((i,n)=>i+g*b[n]),v.map((i,n)=>i-g*b[n])]}else{let c=R(O[2]),g=R(O[3]);c<=m&&p("MACD requires slow length above fast length");let v=ge(k,m,"ema"),b=ge(k,c,"ema"),i=v.map((u,l)=>u-b[l]),n=ge(i,g,"ema");N=[i,n,i.map((u,l)=>u-n[l])]}a.forEach((c,g)=>{c!=="_"&&d.set(c,N[g])})}function V(r,a){let y=U(r.id),M=r.kind==="var",O=r.init?.kind==="na"&&M&&r.typeAnnotation?.name==="float",k=O?NaN:Q(r.init);(!y||d.has(y)||P.has(y)||Y.has(y)||ee.has(y)||Z.has(y)||te.has(y)||ie.has(y)||ce.has(y)||!K(k)&&!O||r.typeAnnotation&&r.typeAnnotation.name!=="float")&&p("Invalid numeric accumulator");let R=0,m=new Set;function z(n,u=0){if((!n||++R>128||u>24)&&p("Accumulator expression exceeds limit"),n.type==="Identifier"&&n.name===y)return(l,h)=>h;if(n.type==="Identifier"&&m.has(n.name))return(l,h,_)=>_.get(n.name);if(n.type==="Identifier"&&d.has(n.name)){let l=d.get(n.name);return h=>l[h]}if(n.type==="Literal"&&(K(n.value)||typeof n.value=="boolean"))return()=>n.value;if(n.type==="Literal"&&n.kind==="na")return()=>NaN;if(n.type==="MemberExpression"&&n.computed){let l=U(n.object),h=m.has(U(n.property)),_=h?null:Q(n.property);if(!h&&(!Number.isInteger(_)||_<0||_>2e3)&&p("Invalid accumulator history"),l===y)return(!M||h||_<1)&&p("Only positive literal persistent-state history supported"),($,F,X,re)=>$>=_?re[$-_]:NaN;d.has(l)||p("Unknown history series");let T=d.get(l);return($,F,X)=>{let re=h?X.get(U(n.property)):_;return(!Number.isSafeInteger(re)||re<0||re>2e3)&&p("Invalid history offset"),$>=re?T[$-re]:NaN}}if(n.type==="BinaryExpression"&&Object.hasOwn(we,n.operator)){let l=z(n.left,u+1),h=z(n.right,u+1);return(_,T,$,F)=>we[n.operator](l(_,T,$,F),h(_,T,$,F))}if(n.type==="ConditionalExpression"){let l=z(n.test,u+1),h=z(n.consequent,u+1),_=z(n.alternate,u+1);return(T,$,F,X)=>ue(l(T,$,F,X))?h(T,$,F,X):_(T,$,F,X)}if(n.type==="UnaryExpression"&&["-","+","not"].includes(n.operator)){let l=z(n.argument,u+1);return(h,_,T,$)=>{let F=l(h,_,T,$);return n.operator==="not"?!ue(F):n.operator==="-"?-de(F):de(F)}}if(n.type==="CallExpression"&&U(n.callee)==="na"&&n.arguments.length===1){let l=z(n.arguments[0],u+1);return(h,_,T,$)=>{let F=l(h,_,T,$);return typeof F=="number"&&!K(F)}}if(n.type==="CallExpression"&&U(n.callee)==="nz"&&[1,2].includes(n.arguments.length)){let l=z(n.arguments[0],u+1),h=n.arguments.length===2?z(n.arguments[1],u+1):()=>0;return(_,T,$,F)=>{let X=l(_,T,$,F);return K(X)?X:de(h(_,T,$,F))}}p("Unsupported accumulator expression")}function N(n){let u=n?.expression;return(u?.type!=="AssignmentExpression"||u.operator!==":="||U(u.left)!==y)&&p("Accumulator assignment must target its own variable"),z(u.right)}function c(n,u){(n?.type!=="BlockStatement"||!n.body.length||n.body.length>16)&&p("Invalid accumulator block");let l=n.body.map(h=>g(h,u+1));return(h,_,T,$,F)=>{for(let X of l)_=X(h,_,T,$,F);return _}}function g(n,u=0){if((!n||u>4||++R>128)&&p("Accumulator control complexity exceeded"),n.type==="ExpressionStatement")return N(n);if(n.type==="IfStatement"){let l=z(n.test),h=c(n.consequent,u),_=n.alternate?c(n.alternate,u):(T,$)=>$;return(T,$,F,X,re)=>ue(l(T,$,F,X))?h(T,$,F,X,re):_(T,$,F,X,re)}if(n.type==="ForStatement"){let l=U(n.init.left),h=Q(n.init.right),_=Q(n.test.right),T=n.update?Q(n.update):1;(!l||l===y||d.has(l)||P.has(l)||ce.has(l)||m.has(l)||U(n.test.left)!==l||n.test.operator!=="<="||![h,_,T].every(Number.isSafeInteger)||h<0||_<0||Math.max(h,_)>499||T<1||T>500||Math.floor(Math.abs(_-h)/T)+1>128)&&p("Only bounded literal for loops supported"),m.add(l);let $=c(n.body,u);m.delete(l);let F=h<=_?1:-1;return(X,re,ke,nt,Oe)=>{for(let Me=h;F>0?Me<=_:Me>=_;Me+=F*T)--Oe.left<0&&p("Loop iteration budget exceeded"),ke.set(l,Me),re=$(X,re,ke,nt,Oe);return ke.delete(l),re}}if(n.type==="WhileStatement"){let l=z(n.test),h=c(n.body,u);return(_,T,$,F,X)=>{for(;ue(l(_,T,$,F));)--X.left<0&&p("Loop iteration budget exceeded"),T=h(_,T,$,F,X);return T}}p("Unsupported accumulator statement")}let v=g(a),b=[],i=k;for(let n=0;n<ne;n++)M||(i=k),i=v(n,i,new Map,b,{left:128}),typeof i!="number"&&p("Accumulator must remain numeric"),b.push(i);d.set(y,b)}for(let r=1;r<I.body.length;r++){let z=function(c){let g=Ne(c)?.split(".");if(g?.[0]==="color"&&Object.hasOwn(m,g[1]))return m[g[1]];if(c.type==="CallExpression"&&pe(c.callee)==="color.new"&&c.arguments.length===2){let v=z(c.arguments[0]),b=Q(c.arguments[1]);return(v.length!==7||!K(b)||b<0||b>100)&&p("Invalid plot transparency"),v+Math.round(255*(1-b/100)).toString(16).padStart(2,"0")}p("Unsupported static plot color")},a=I.body[r];if(a.type==="VariableDeclaration"&&["input.symbol","input.timeframe"].includes(pe(a.init?.callee))){let c=U(a.id),g=a.init.arguments,v=pe(a.init.callee).slice(6);(a.kind!=="let"||a.typeAnnotation||!c||d.has(c)||P.has(c)||Y.has(c)||ee.has(c)||Z.has(c)||te.has(c)||ie.has(c)||ce.has(c)||g.length<1||g.length>2)&&p("Unsupported context input declaration");let b=Q(g[0]);if((typeof b!="string"||!b||b.length>120)&&p("Context input requires nonempty string default"),g.length===2){let i=g[1];typeof Q(i.type==="AssignmentExpression"&&i.operator==="="&&U(i.left)==="title"?i.right:i)!="string"&&p("Invalid context input title")}ie.set(c,{kind:v,value:b});continue}if(a.type==="TypeDefinition"){let c=a.name;(!c||d.has(c)||P.has(c)||Y.has(c)||ee.has(c)||Z.has(c)||te.has(c)||ie.has(c)||ce.has(c)||Z.size>=8)&&p("Invalid numeric object type");let g=new Map;for(let v of a.fields){let b=U(v.id),i=v.init===null?NaN:Q(v.init);(!b||g.has(b)||v.typeAnnotation?.name!=="float"||v.init!==null&&!K(i)&&v.init.kind!=="na")&&p("Unsupported numeric object field"),g.set(b,v.init?.kind==="na"?NaN:i)}Z.set(c,g);continue}if(a.type==="FunctionDeclaration"&&a.isMethod){let c=U(a.id),g=a.params[0],v=g?.typeAnnotation?.name,b=U(g),i=v+"."+c;(!c||!Z.has(v)||!b||a.params.length!==1||me.has(i)||me.size>=16||a.body?.body?.length!==1)&&p("Unsupported numeric object method"),me.set(i,{receiver:b,body:a.body.body[0].expression,scope:new Map(d),funcs:new Map(P)});continue}if(a.type==="VariableDeclaration"&&a.init?.type==="CallExpression"&&a.init.callee?.type==="MemberExpression"&&Z.has(U(a.init.callee.object))){let c=U(a.init.callee.object),g=U(a.id),v=Z.get(c),b=a.init.arguments;(a.kind!=="let"||a.typeAnnotation||U(a.init.callee.property)!=="new"||!g||d.has(g)||P.has(g)||Y.has(g)||ee.has(g)||Z.has(g)||te.has(g)||ie.has(g)||ce.has(g)||te.size>=16||b.length>v.size)&&p("Unsupported numeric object instance");let i=0,n=new Map;for(let[u,l]of v){let h=i<b.length?H(b[i]):W(l);h.some(_=>typeof _!="number")&&p("Object field requires numeric input"),n.set(u,h),i++}te.set(g,{type:c,fields:n});continue}if(a.type==="VariableDeclaration"&&["var","let"].includes(a.kind)&&["map.new","matrix.new"].includes(pe(a.init?.callee))){r=Ce(a,I.body,r);continue}if(a.type==="VariableDeclaration"&&["var","let"].includes(a.kind)&&["array.new_float","array.new"].includes(pe(a.init?.callee))){r=xe(a,I.body,r);continue}if(a.type==="VariableDeclaration"&&(a.kind==="var"||a.kind==="let"&&["ForStatement","WhileStatement","IfStatement"].includes(I.body[r+1]?.type))){V(a,I.body[++r]);continue}if(a.type==="FunctionDeclaration"){let c=U(a.id),g=a.params.map(U);(!c||d.has(c)||P.has(c)||Y.has(c)||ee.has(c)||Z.has(c)||te.has(c)||ie.has(c)||ce.has(c)||P.size>=16||g.length>8||new Set(g).size!==g.length||g.some(v=>!v||ce.has(v)||P.has(v)))&&p("Unsupported function declaration"),P.set(c,{params:g,body:a.body,scope:new Map(d),funcs:new Map(P)});continue}if(a.type==="VariableDeclaration"&&a.kind==="let"&&(!a.typeAnnotation||a.typeAnnotation.name==="float")){if(Array.isArray(a.id)){a.typeAnnotation&&p("Typed tuple unsupported"),A(a);continue}let c=U(a.id);(!c||d.has(c)||P.has(c)||Y.has(c)||ee.has(c)||Z.has(c)||te.has(c)||ie.has(c)||ce.has(c))&&p("Unsupported or duplicate declaration");let g=H(a.init);a.typeAnnotation&&g.some(v=>typeof v!="number")&&p("Float declaration requires numeric series"),d.set(c,g);continue}let y=a.expression;if(S&&a.type==="ExpressionStatement"&&y?.type==="CallExpression"&&U(y.callee)==="alertcondition"){(y.arguments.length!==3||!Number.isSafeInteger(o)||t.some(u=>u.openTime+o>f))&&p("Historical alerts require three arguments and elapsed bars");let[c,g,v]=y.arguments,b=Q(g),i=Q(v);(typeof b!="string"||b.length>120||typeof i!="string"||i.length>2048)&&p("Invalid historical alert text");let n=H(c);B.push({id:"alert-"+r,title:b,message:i});for(let u=0;u<ne;u++)ue(n[u])&&(j.length>=1e4&&p("Too many historical alerts"),j.push({type:"alertcondition",id:"alert-"+r,title:b,message:i,barIndex:u,barOpen:t[u].openTime,barEndExclusive:t[u].openTime+o}));continue}let M=U(y?.callee);(a.type!=="ExpressionStatement"||y?.type!=="CallExpression"||!["plot","hline"].includes(M)||y.arguments.length<1||y.arguments.length>5)&&p("Only numeric plots and bounded horizontal lines are supported");let O="Plot "+(oe.length+1),k={},R=new Set,m={aqua:"#00BCD4",black:"#363A45",blue:"#2196F3",fuchsia:"#E040FB",gray:"#787B86",green:"#4CAF50",lime:"#00E676",maroon:"#880E4F",navy:"#311B92",olive:"#808000",orange:"#FF9800",purple:"#9C27B0",red:"#F23645",silver:"#B2B5BE",teal:"#089981",white:"#FFFFFF",yellow:"#FFEB3B"};for(let[c,g]of y.arguments.slice(1).entries()){let v=g.type==="AssignmentExpression"&&g.operator==="=",b=v?U(g.left):c===0?"title":null,i=v?g.right:g;if((!b||R.has(b))&&p("Invalid plot option"),R.add(b),b==="title")O=Q(i),(typeof O!="string"||O.length>120)&&p("Unsupported plot title");else if(b==="color")k.color=z(i);else if(b==="linewidth"){let n=Q(i);(!Number.isSafeInteger(n)||n<1||n>4)&&p("Unsupported plot width"),k.size=n}else b==="style"&&M==="plot"&&Ne(i)==="plot.style_line"?k.style="solid":b==="linestyle"&&M==="hline"&&["hline.style_solid","hline.style_dashed","hline.style_dotted"].includes(Ne(i))?(k.style=Ne(i)==="hline.style_solid"?"solid":"dashed",k.style==="dashed"&&(k.dashedValue=Ne(i)==="hline.style_dotted"?[1,3]:[4,4])):p("Unsupported plot option")}oe.length>=12&&p("Too many plots");let N=H(y.arguments[0]);N.some(c=>typeof c!="number")&&p("Numeric plots only"),M==="hline"&&(!K(N[0])||N.some(c=>c!==N[0]))&&p("Horizontal line must be constant"),oe.push({title:O,...Object.keys(k).length?{visual:k}:{},points:N.map((c,g)=>({timestamp:t[g].openTime,value:K(c)?c:null}))})}return!oe.length&&!S&&p("No supported plots"),{version:Number(L[1]),plots:oe,compatibility:"mit_numeric_indicator_subset",externalParity:"unverified",...S?{alertReplay:{mode:"historical_all",delivery:"none",externalParity:"unverified",conditions:B,events:j}}:{}}}var q=e=>{throw Error(e)},Ee=(e,t,o=!1)=>{let f=Number(e);return(!Number.isFinite(f)||f>t||(o?f<0:f<=0))&&q("Invalid strategy configuration"),f};var ln=e=>e?.type==="Literal"?e.value:q("Literal required");function et(e,t,{interval:o,now:f=Date.now(),tickSize:S,advanced:x=!1}={}){(typeof e!="string"||e.length>16384||!Number.isSafeInteger(o)||o<=0||t.some((A,V)=>A.openTime+o>f||A.low<=0||V&&A.openTime!==t[V-1].openTime+o))&&q("Strategies require continuous positive elapsed candles");let E=e.replace(/\r\n?/g,`
`).trimStart(),L=E.split(`
`),I=/^\/\/@version=(5|6)[ \t]*$/.exec(L.shift());(!I||L.some(A=>/^\s*\/\/\s*@version\b/.test(A)))&&q("Pine v5/v6 required");let G=L.shift(),se=/^strategy\(\s*"[^"\\\n]*"\s*((?:,\s*[^(),]+)*)\s*\)$/.exec(G??"");se||q("Unsupported strategy declaration");let D={initialCapital:1e6,qty:1,commission:0,slippage:0,pyramiding:1},ne=new Set;for(let A of se[1].split(",").slice(1)){let V=/^\s*(initial_capital|default_qty_type|default_qty_value|commission_type|commission_value|slippage|pyramiding)\s*=\s*(.*?)\s*$/.exec(A);(!V||ne.has(V[1]))&&q("Unsupported or duplicate strategy configuration"),ne.add(V[1]);let[r,a,y]=V;if(a==="default_qty_type"||a==="commission_type"){y!==(a==="default_qty_type"?"strategy.fixed":"strategy.commission.percent")&&q("Only fixed sizing and percent commission supported");continue}/^\d+(?:\.\d+)?$/.test(y)||q("Numeric literal required"),a==="initial_capital"&&(D.initialCapital=Ee(y,1e9)),a==="default_qty_value"&&(D.qty=Ee(y,1e6)),a==="commission_value"&&(D.commission=Ee(y,5,!0)),a==="pyramiding"&&((!x||!Number.isSafeInteger(Number(y))||Number(y)>10)&&q("Pyramiding requires advanced mode and integer 0\u201310"),D.pyramiding=Math.max(1,Number(y))),a==="slippage"&&(D.slippage=Ee(y,1e3,!0),(!Number.isInteger(D.slippage)||D.slippage&&!Number.isFinite(S))&&q("Slippage requires explicit tickSize"))}let W="//@version="+I[1]+`
indicator("Strategy conditions")`,d=[],w=[],C=[],j=!1;for(let A=0;A<L.length;A++){let R=function(m){let z={};for(let N of m.split(",").slice(1)){let c=/^\s*(qty|qty_percent|limit|stop)\s*=\s*(\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*)\s*$/.exec(N);(!c||Object.hasOwn(z,c[1]))&&q("Invalid or duplicate order option");let g=c[1],v=c[2];/^[A-Za-z_]/.test(v)?(x||q("Dynamic order arguments require advanced mode"),z[g]={series:v}):z[g]=Ee(v,g==="qty_percent"?100:g==="qty"?1e6:1e12)}return z},V=L[A];if(/^[ \t]*(?:\/\/.*)?$/.test(V))continue;let r=/^if (.+)$/.exec(V);if(!r){(j||!/^[A-Za-z_][A-Za-z0-9_]*\s*=[^=]/.test(V)||/\b(?:strategy|request|alert|var)\b/.test(V))&&q("Only immutable signal definitions before order blocks supported"),d.push(V);continue}j=!0,C.length>=(x?12:2)&&q("Strategy order statement limit");let a=L[++A]??"",y=/^(?: {4}|\t)strategy\.entry\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*strategy\.(long|short)((?:\s*,\s*(?:qty|limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(a),M=/^(?: {4}|\t)strategy\.close\(\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:qty|qty_percent)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(a),O=/^(?: {4}|\t)strategy\.close_all\(\s*\)$/.exec(a),k=/^(?: {4}|\t)strategy\.exit\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*from_entry\s*=\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(a);if(y){let m=R(y[3]);(m.limit&&m.stop||!x&&(m.limit||m.stop))&&q("Unsupported entry order type"),C.push({type:"entry",id:y[1],direction:y[2]==="long"?1:-1,qty:m.qty??D.qty,limit:m.limit,stop:m.stop})}else if(M){let m=R(M[2]);(m.qty&&m.qty_percent||!x&&Object.keys(m).length)&&q("Unsupported close quantity"),C.push({type:"close",id:M[1],qty:m.qty,qty_percent:m.qty_percent})}else if(O&&x)C.push({type:"close_all"});else if(k&&x){let m=R(k[3]);!m.limit&&!m.stop&&q("Bracket requires stop or limit"),C.push({type:"exit",id:k[1],from:k[2],limit:m.limit,stop:m.stop})}else q("Unsupported order statement");w.push("plot(("+r[1]+')?1:0,"Signal '+C.length+'")')}let B=x&&(D.pyramiding>1||C.filter(A=>A.type==="entry").length>1||C.some(A=>A.type==="close_all")),P=new Set(C.filter(A=>A.type==="entry").map(A=>A.id));B?(!P.size||C.some(A=>A.type==="exit"||A.limit!==void 0||A.stop!==void 0||A.type==="close"&&!P.has(A.id)))&&q("Multi-entry mode supports market entries and closes only"):(C.length<2||C[0].type!=="entry"||C.slice(1).some(A=>A.type==="entry"||(A.from??A.id)!==C[0].id)||C.filter(A=>A.type==="exit").length>1||!x&&C.length!==2)&&q("Expected one entry followed by matching exits");let Y=Se(E),ee=Y.body;(ee.length!==1+d.length+C.length||ee[0]?.expression?.callee?.name!=="strategy")&&q("Strategy parse mismatch");for(let A=0;A<C.length;A++){let V=ee[1+d.length+A],r=V?.consequent?.body?.[0]?.expression;(V?.type!=="IfStatement"||V.alternate||V.consequent.body.length!==1||r?.callee?.object?.name!=="strategy"||r.callee.property?.name!==C[A].type||(C[A].type==="close_all"?r.arguments.length!==0:ln(r.arguments[0])!==C[A].id))&&q("Strategy block parse mismatch")}let Z=[...new Set(C.flatMap(A=>["qty","qty_percent","limit","stop"].map(V=>A[V]?.series).filter(Boolean)))];Z.length+w.length>12&&q("Strategy signal and dynamic series limit");let te=Ae([W,...d,...w,...Z.map(A=>"plot("+A+")")].join(`
`),t,{interval:o,now:f}),me=Se([W,...d,...w].join(`
`));Re([W,...d,...w].join(`
`),me);let ie=A=>JSON.stringify(A,(V,r)=>["loc","start","end","raw"].includes(V)?void 0:r);for(let A=0;A<d.length;A++)ie(ee[A+1])!==ie(me.body[A+1])&&q("Strategy variable parse mismatch");for(let A=0;A<C.length;A++)ie(ee[1+d.length+A].test)!==ie(me.body[1+d.length+A].expression.arguments[0].test)&&q("Strategy condition parse mismatch");let ye=te.plots.map(A=>A.points.map(V=>V.value));function ve(A,V){let r={...A};for(let a of["qty","qty_percent","limit","stop"])if(A[a]?.series){let y=ye[C.length+Z.indexOf(A[a].series)][V];y===null&&q("Order argument unavailable on signal bar"),r[a]=Ee(y,a==="qty_percent"?100:a==="qty"?1e6:1e12)}return r}let fe=C[0],_e=D.slippage*(S??0),be=D.commission/100;if(D.slippage&&t.some(A=>["open","high","low","close"].some(V=>Math.abs(A[V]/S-Math.round(A[V]/S))>1e-6))&&q("Tick grid mismatch"),B)return cn({orders:C,signalValues:ye,resolveOrder:ve,candles:t,cfg:D,slip:_e,fee:be,version:Number(I[1])});let Ie=[],H=null,oe=null,he=null,ce=0;function xe(A,V,r){if(r.limit!==void 0&&r.stop!==void 0){(V===1&&r.limit>=r.stop||V===-1&&r.limit<=r.stop)&&q("Invalid bracket geometry");let a=xe(A,V,{limit:r.limit}),y=xe(A,V,{stop:r.stop});return a?.atOpen?a:y?.atOpen?y:(a&&y&&q("Ambiguous same-bar stop and limit"),a??y)}if(r.limit!==void 0){let a=r.limit;return(V===1?A.open<=a:A.open>=a)?{price:A.open,atOpen:!0}:V===1?A.low<=a?{price:a}:null:A.high>=a?{price:a}:null}if(r.stop!==void 0){let a=r.stop;return(V===1?A.open>=a:A.open<=a)?{price:A.open+V*_e,atOpen:!0}:V===1?A.high>=a?{price:a+_e}:null:A.low<=a?{price:a-_e}:null}return{price:A.open+V*_e,atOpen:!0}}function Ce(A,V,r){let a=Math.abs(H.size),y=r.qty!==void 0?Math.min(r.qty,a):r.qty_percent!==void 0?a*r.qty_percent/100:a;(V<=0||y<=0)&&q("Invalid simulated exit");let M=(H.entry_price+V)*y*be,O=(V-H.entry_price)*y*fe.direction-M;Ie.push({...H,size:y*fe.direction,exit_id:r.id,exit_time:A.openTime,exit_price:V,commission:M,profit:O}),ce+=O;let k=a-y;k<1e-10?(H=null,he=null):H={...H,size:k*fe.direction}}for(let A=0;A<t.length;A++){let V=t[A];if(oe?.type==="entry"){let y=xe(V,fe.direction,oe);if(y){let M=y.price;(M<=0||oe.qty*M*(1+be)>D.initialCapital+ce)&&q("Insufficient simulated capital"),H={entry_id:fe.id,entry_time:V.openTime,entry_price:M,size:fe.direction*oe.qty},oe=null}}else oe?.type==="close"&&(Ce(V,V.open-fe.direction*_e,oe),oe=null);if(H&&he){let y=xe(V,-fe.direction,he);y&&Ce(V,y.price,he)}let r=C.filter((y,M)=>ye[M][A]===1);if(r.length>1&&q("Ambiguous simultaneous signals"),!r.length)continue;let a=ve(r[0],A);a.type==="entry"&&!H?oe=a:a.type==="close"&&H?(he&&q("Market close with active bracket is unsupported"),oe=a):a.type==="exit"&&H&&(he=a)}return{version:Number(I[1]),plots:[],compatibility:x?"mit_advanced_order_subset":"mit_fixed_market_strategy_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT numeric strategy subset",trades:Ie,openTrades:H?[H]:[],pending:[...oe?[oe]:[],...he?[he]:[]],netProfit:ce,positionSize:H?.size??0,configuration:D,limitations:x?["Next-bar activation; literal or signal-bar numeric order arguments, one position, partial market closes and full bracket exit","Ambiguous intrabar fills rejected; no pyramiding, reversal, liquidation or external parity","No real orders"]:["Next observed open fills, fixed size, one position, full close","No liquidation, intrabar path, reversal, limit or stop orders","No external parity or real orders"]}}}function cn({orders:e,signalValues:t,resolveOrder:o,candles:f,cfg:S,slip:x,fee:E,version:L}){let I=[],G=[],se=null,D=0,ne=()=>Math.sign(I[0]?.size??0),W=()=>I.reduce((w,C)=>w+Math.abs(C.size),0);function d(w,C,j,B){(B<=0||!Number.isFinite(B))&&q("Invalid simulated exit price");for(let P=0;P<I.length&&C>1e-10;){let Y=I[P],ee=Math.abs(Y.size),Z=Math.min(C,ee),te=Math.sign(Y.size),me=(Y.entry_price+B)*Z*E,ie=(B-Y.entry_price)*Z*te-me;G.push({...Y,size:Z*te,exit_id:j,exit_time:w.openTime,exit_price:B,commission:me,profit:ie}),D+=ie,C-=Z,ee-Z<1e-10?I.splice(P,1):(Y.size=te*(ee-Z),P++)}}for(let w=0;w<f.length;w++){let C=f[w];if(se){let B=se;if(se=null,B.type==="entry"){let P=C.open+B.direction*x;if(P<=0&&q("Invalid simulated entry price"),ne()&&ne()!==B.direction&&d(C,W(),B.id,P),I.length<S.pyramiding){let Y=(W()+B.qty)*P,ee=I.reduce((Z,te)=>Z+(P-te.entry_price)*te.size-Math.abs(te.size)*te.entry_price*E,0);Y+B.qty*P*E>S.initialCapital+D+ee&&q("Insufficient simulated capital"),I.push({entry_id:B.id,entry_time:C.openTime,entry_price:P,size:B.direction*B.qty})}}else if(I.length){let P=B.type==="close_all"?W():I.filter(ee=>ee.entry_id===B.id).reduce((ee,Z)=>ee+Math.abs(Z.size),0),Y=Math.min(P,B.qty??P*(B.qty_percent??100)/100);Y>0&&d(C,Y,B.id??"close_all",C.open-ne()*x)}}let j=e.map((B,P)=>t[P][w]===1?B:null).filter(Boolean);if(j.length>1&&q("Ambiguous simultaneous signals"),j.length){let B=o(j[0],w);(B.type==="entry"&&(ne()!==B.direction||I.length<S.pyramiding)||B.type==="close_all"&&I.length||B.type==="close"&&I.some(P=>P.entry_id===B.id))&&(se=B)}}return{version:L,plots:[],compatibility:"mit_advanced_market_multi_entry_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT multi-entry market subset",trades:G,openTrades:I,pending:se?[se]:[],netProfit:D,positionSize:I.reduce((w,C)=>w+C.size,0),configuration:S,limitations:["Next-open market fills; bounded pyramiding, FIFO closes, direction reversal","No simultaneous signals, conditional multi-entry orders, liquidation or external parity","No real orders"]}}}var Be={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440},un=async e=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e))),t=>t.toString(16).padStart(2,"0")).join("");function tt(e){if(typeof e!="string"||e.length>524288||new TextEncoder().encode(e).length>524288)throw Error("OHLCV file exceeds 512 KiB");let t=JSON.parse(e),{datasetId:o,source:f,symbol:S,timeframe:x,rows:E,tickSize:L,contexts:I}=t??{};for(let W of[o,f,S])if(typeof W!="string"||W.length>120||!W.trim()||/[\u0000-\u001f\u007f]/.test(W))throw Error("Invalid dataset identity");if(typeof x!="string"||!Object.hasOwn(Be,x)||!Array.isArray(E)||!E.length||E.length>2e3)throw Error("Invalid timeframe or row count");if(L!==void 0&&(!Number.isFinite(L)||L<1e-8||L>1e6))throw Error("Invalid tickSize");let G=Be[x]*6e4,se,D=E.map(W=>{let{timestamp:d,open:w,high:C,low:j,close:B,volume:P}=W??{};if(!Number.isSafeInteger(d)||d<0||d+G>864e13||se!==void 0&&d!==se+G||![w,C,j,B,P].every(Number.isFinite)||C<Math.max(w,B,j)||j>Math.min(w,B)||P<0)throw Error("Invalid or discontinuous OHLCV");return se=d,{openTime:d,open:w,high:C,low:j,close:B,volume:P}}),ne=[];if(I!==void 0){if(!Array.isArray(I)||I.length>4)throw Error("Up to four explicit external contexts supported");let W=new Set;for(let d of I){if(!d||Object.hasOwn(d,"contexts"))throw Error("Nested external contexts unsupported");let w=tt(JSON.stringify(d)),C=JSON.stringify([w.identity.symbol,w.identity.timeframe]);if(W.has(C)||w.identity.symbol===S)throw Error("Duplicate or same-symbol external context");W.add(C),ne.push({symbol:w.identity.symbol,interval:Be[w.identity.timeframe]*6e4,candles:w.candles,identity:w.identity})}}return{identity:{datasetId:o,source:f,symbol:S,timeframe:x,...L===void 0?{}:{tickSize:L},...ne.length?{contexts:ne.map(W=>W.identity)}:{}},candles:D,contexts:ne}}async function pn({source:e,dataset:t,mode:o},f=()=>{}){if(o!==void 0&&!["indicator","alert-replay","strategy","advanced-strategy"].includes(o))return{parse:"not run",execution:"unavailable",error:"Unsupported Pine execution mode."};let S;try{S=tt(t)}catch(x){return{parse:"not run",execution:"not run",error:String(x.message).slice(0,500)}}try{let x={interval:Be[S.identity.timeframe]*6e4,tickSize:S.identity.tickSize,alertReplay:o==="alert-replay",advanced:o==="advanced-strategy",contexts:S.contexts},E=["strategy","advanced-strategy"].includes(o)?et(e,S.candles,x):Ae(e,S.candles,x);return f(),{...E,parse:"passed",execution:"passed",data:{...S.identity,sha256:await un(t),rows:S.candles.length,firstOpen:S.candles[0].openTime,lastOpen:S.candles.at(-1).openTime}}}catch(x){return{parse:"failed",execution:"not run",error:String(x.message).slice(0,500)}}}if(typeof DedicatedWorkerGlobalScope<"u"&&globalThis instanceof DedicatedWorkerGlobalScope){for(let e of["fetch","XMLHttpRequest","WebSocket","WebSocketStream","EventSource","WebTransport","RTCPeerConnection","webkitRTCPeerConnection","importScripts","Worker","SharedWorker","BroadcastChannel","indexedDB","caches"])Object.defineProperty(globalThis,e,{value:void 0,writable:!1,configurable:!1});globalThis.addEventListener("message",async({data:e,ports:[t]})=>{if(t)try{let o=await pn(e,()=>t.postMessage({type:"parsed"}));t.postMessage({type:"result",result:o})}finally{t.close()}},{once:!0})}export{tt as parseMitDataset,pn as runMitIndicator};
