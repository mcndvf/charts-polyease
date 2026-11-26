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
var qt={"Std.greaterOrEqual":{stdName:"Std.greaterOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.lessOrEqual":{stdName:"Std.lessOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.equal":{stdName:"Std.equal",returnsBoolean:!0,supportsEpsilon:!0},"Std.greater":{stdName:"Std.greater",returnsBoolean:!0,supportsEpsilon:!0},"Std.less":{stdName:"Std.less",returnsBoolean:!0,supportsEpsilon:!0}},jt={"Std.ge":{stdName:"Std.ge",returnsBoolean:!1},"Std.le":{stdName:"Std.le",returnsBoolean:!1},"Std.eq":{stdName:"Std.eq",returnsBoolean:!1},"Std.neq":{stdName:"Std.neq",returnsBoolean:!1},"Std.gt":{stdName:"Std.gt",returnsBoolean:!1},"Std.lt":{stdName:"Std.lt",returnsBoolean:!1}};({...qt,...jt});var Gt={"math.abs":{jsName:"Math.abs",isMath:!0,argCount:1,description:"Absolute value"},"math.sign":{jsName:"Math.sign",isMath:!0,argCount:1,description:"Sign of number (-1, 0, 1)"},"math.floor":{jsName:"Math.floor",isMath:!0,argCount:1,description:"Round down to nearest integer"},"math.ceil":{jsName:"Math.ceil",isMath:!0,argCount:1,description:"Round up to nearest integer"},"math.round":{jsName:"Math.round",isMath:!0,argCount:1,description:"Round to nearest integer"},"math.round_to_mintick":{jsName:"_roundToMintick",isMath:!1,argCount:1,description:"Round to minimum tick size"}},Ht={"math.pow":{jsName:"Math.pow",isMath:!0,argCount:2,description:"Base raised to power"},"math.sqrt":{jsName:"Math.sqrt",isMath:!0,argCount:1,description:"Square root"},"math.exp":{jsName:"Math.exp",isMath:!0,argCount:1,description:"e raised to power"},"math.log":{jsName:"Math.log",isMath:!0,argCount:1,description:"Natural logarithm"},"math.log10":{jsName:"Math.log10",isMath:!0,argCount:1,description:"Base 10 logarithm"}},Kt={"math.sin":{jsName:"Math.sin",isMath:!0,argCount:1,description:"Sine (radians)"},"math.cos":{jsName:"Math.cos",isMath:!0,argCount:1,description:"Cosine (radians)"},"math.tan":{jsName:"Math.tan",isMath:!0,argCount:1,description:"Tangent (radians)"},"math.asin":{jsName:"Math.asin",isMath:!0,argCount:1,description:"Arcsine (returns radians)"},"math.acos":{jsName:"Math.acos",isMath:!0,argCount:1,description:"Arccosine (returns radians)"},"math.atan":{jsName:"Math.atan",isMath:!0,argCount:1,description:"Arctangent (returns radians)"},"math.todegrees":{jsName:"_toDegrees",isMath:!1,argCount:1,description:"Convert radians to degrees"},"math.toradians":{jsName:"_toRadians",isMath:!1,argCount:1,description:"Convert degrees to radians"}},Yt={"math.max":{jsName:"Math.max",isMath:!0,minArgs:2,description:"Maximum of values"},"math.min":{jsName:"Math.min",isMath:!0,minArgs:2,description:"Minimum of values"},"math.avg":{jsName:"_avg",isMath:!1,minArgs:2,description:"Average of values"},"math.sum":{jsName:"_pineSum",isMath:!1,minArgs:1,description:"Sum of values"}},Zt={"math.random":{jsName:"Math.random",isMath:!0,argCount:0,description:"Random number between 0 and 1"}},Rt={...Gt,...Ht,...Kt,...Yt,...Zt};var Jt={"ta.sma":{stdName:"Std.sma",needsSeries:!0,contextArg:!0,argCount:2,description:"Simple Moving Average"},"ta.ema":{stdName:"Std.ema",needsSeries:!0,contextArg:!0,argCount:2,description:"Exponential Moving Average"},"ta.wma":{stdName:"Std.wma",needsSeries:!0,contextArg:!0,argCount:2,description:"Weighted Moving Average"},"ta.rma":{stdName:"Std.rma",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Moving Average (used in RSI)"},"ta.vwma":{stdName:"Std.vwma",needsSeries:!0,contextArg:!0,argCount:2,description:"Volume-Weighted Moving Average"},"ta.swma":{stdName:"Std.swma",needsSeries:!0,contextArg:!0,argCount:1,description:"Symmetrically Weighted Moving Average (length 4)"},"ta.alma":{stdName:"Std.alma",needsSeries:!0,contextArg:!0,argCount:4,description:"Arnaud Legoux Moving Average (series, length, offset, sigma)"},"ta.hma":{stdName:"StdPlus.hma",needsSeries:!0,contextArg:!0,argCount:2,description:"Hull Moving Average"},"ta.linreg":{stdName:"Std.linreg",needsSeries:!0,contextArg:!0,argCount:3,description:"Linear Regression (series, length, offset)"},"ta.smma":{stdName:"Std.smma",needsSeries:!0,contextArg:!0,argCount:2,description:"Smoothed Moving Average (SMMA)"},"ta.sum":{stdName:"Std.sum",needsSeries:!0,contextArg:!0,argCount:2,description:"Sliding sum of last y values of x"}},Xt={"ta.rsi":{stdName:"Std.rsi",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Strength Index"},"ta.stoch":{stdName:"Std.stoch",needsSeries:!1,contextArg:!0,argCount:4,description:"Stochastic (close, high, low, length)"},"ta.tsi":{stdName:"Std.tsi",needsSeries:!0,contextArg:!0,argCount:3,description:"True Strength Index (series, short, long)"},"ta.cci":{stdName:"Std.cci",needsSeries:!0,contextArg:!0,argCount:2,description:"Commodity Channel Index (source, length)"},"ta.mfi":{stdName:"Std.mfi",needsSeries:!1,contextArg:!0,argCount:2,description:"Money Flow Index (hlc3, length)"},"ta.roc":{stdName:"Std.roc",needsSeries:!0,contextArg:!0,argCount:2,description:"Rate of Change"},"ta.mom":{stdName:"StdPlus.mom",needsSeries:!0,contextArg:!0,argCount:2,description:"Momentum"},"ta.change":{stdName:"Std.change",needsSeries:!0,contextArg:!1,argCount:2,description:"Difference from n bars ago"},"ta.percentrank":{stdName:"Std.percentrank",needsSeries:!0,contextArg:!0,argCount:2,description:"Percent Rank"},"ta.wpr":{stdName:"StdPlus.wpr",needsSeries:!1,contextArg:!0,argCount:1,description:"Williams %R oscillator (-100 to 0 range)"},"ta.cmo":{stdName:"StdPlus.cmo",needsSeries:!0,contextArg:!0,argCount:2,description:"Chande Momentum Oscillator"},"ta.ao":{stdName:"StdPlus.ao",needsSeries:!1,contextArg:!0,argCount:0,description:"Awesome Oscillator (Bill Williams)"}},Qt={"ta.atr":{stdName:"Std.atr",needsSeries:!1,contextArg:!0,argCount:1,description:"Average True Range"},"ta.tr":{stdName:"Std.tr",needsSeries:!1,contextArg:!0,argCount:0,description:"True Range"},"ta.stdev":{stdName:"Std.stdev",needsSeries:!0,contextArg:!0,argCount:2,description:"Standard Deviation"},"ta.variance":{stdName:"Std.variance",needsSeries:!0,contextArg:!0,argCount:2,description:"Variance"},"ta.dev":{stdName:"Std.dev",needsSeries:!0,contextArg:!0,argCount:2,description:"Deviation from SMA"}},en={"ta.highest":{stdName:"Std.highest",needsSeries:!0,contextArg:!0,argCount:2,description:"Highest value over length bars"},"ta.lowest":{stdName:"Std.lowest",needsSeries:!0,contextArg:!0,argCount:2,description:"Lowest value over length bars"},"ta.highestbars":{stdName:"Std.highestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to highest bar"},"ta.lowestbars":{stdName:"Std.lowestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to lowest bar"},"ta.median":{stdName:"Std.median",needsSeries:!0,contextArg:!0,argCount:2,description:"Median value over length bars"},"ta.mode":{stdName:"Std.mode",needsSeries:!0,contextArg:!0,argCount:2,description:"Mode value over length bars"}},tn={"ta.adx":{stdName:"Std.adx",needsSeries:!1,contextArg:!0,argCount:2,description:"Average Directional Index (diLength, adxSmoothing)"},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, atrPeriod)"},"ta.sar":{stdName:"Std.sar",needsSeries:!1,contextArg:!0,argCount:3,description:"Parabolic SAR (start, inc, max)"},"ta.pivothigh":{stdName:"Std.pivothigh",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot High (series, leftbars, rightbars)"},"ta.pivotlow":{stdName:"Std.pivotlow",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot Low (series, leftbars, rightbars)"}},nn={"ta.cross":{stdName:"Std.cross",needsSeries:!1,contextArg:!0,argCount:2,description:"Two series crossed each other"},"ta.crossover":{stdName:"StdPlus.crossover",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed above second"},"ta.crossunder":{stdName:"StdPlus.crossunder",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed below second"},"ta.rising":{stdName:"Std.rising",needsSeries:!0,contextArg:!0,argCount:2,description:"Series rising for length bars"},"ta.falling":{stdName:"Std.falling",needsSeries:!0,contextArg:!0,argCount:2,description:"Series falling for length bars"}},rn={"ta.obv":{stdName:"Std.obv",needsSeries:!1,contextArg:!0,argCount:0,description:"On Balance Volume"},"ta.cum":{stdName:"Std.cum",needsSeries:!0,contextArg:!0,argCount:1,description:"Cumulative sum"},"ta.accdist":{stdName:"Std.accdist",needsSeries:!1,contextArg:!0,argCount:0,description:"Accumulation/Distribution Index"},"ta.vwap":{stdName:"StdPlus.vwap",needsSeries:!1,contextArg:!0,argCount:0,description:"Volume-Weighted Average Price"}},sn={"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)"},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)"},"ta.bbw":{stdName:"StdPlus.bbw",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands Width"},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)"},"ta.kcw":{stdName:"StdPlus.kcw",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels Width"},"ta.donchian":{stdName:"Std.donchian",needsSeries:!1,contextArg:!0,argCount:1,description:"Donchian Channels"}},an={"ta.correlation":{stdName:"Std.correlation",needsSeries:!1,contextArg:!0,argCount:3,description:"Correlation coefficient (series1, series2, length)"},"ta.cov":{stdName:"Std.cov",needsSeries:!1,contextArg:!0,argCount:3,description:"Covariance (series1, series2, length)"}},on={"ta.barssince":{stdName:"Std.barssince",needsSeries:!1,contextArg:!0,argCount:1,description:"Bars since condition was true"},"ta.valuewhen":{stdName:"Std.valuewhen",needsSeries:!1,contextArg:!0,argCount:3,description:"Value when condition was true (condition, source, occurrence)"}},Ot={"ta.macd":{stdName:"StdPlus.macd",needsSeries:!0,contextArg:!0,argCount:4,description:"MACD (series, fastLen, slowLen, signalLen)",outputCount:3,outputNames:["macdLine","signalLine","histogram"]},"ta.dmi":{stdName:"Std.dmi",needsSeries:!1,contextArg:!0,argCount:2,description:"Directional Movement Index (diLength, adxSmoothing)",outputCount:5,outputNames:["plusDI","minusDI","dx","adx","adxr"]},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, period)",outputCount:2,outputNames:["supertrend","direction"]}},Pt={...Jt,...Xt,...Qt,...en,...tn,...nn,...rn,...sn,...an,...on},ln={year:{stdName:"Std.year",needsContext:!0,description:"Year of current bar in exchange timezone"},month:{stdName:"Std.month",needsContext:!0,description:"Month of current bar (1-12)"},weekofyear:{stdName:"Std.weekofyear",needsContext:!0,description:"Week number of year"},dayofmonth:{stdName:"Std.dayofmonth",needsContext:!0,description:"Day of month (1-31)"},dayofweek:{stdName:"Std.dayofweek",needsContext:!0,description:"Day of week (1=Sunday, 7=Saturday)"},hour:{stdName:"Std.hour",needsContext:!0,description:"Hour (0-23)"},minute:{stdName:"Std.minute",needsContext:!0,description:"Minute (0-59)"},second:{stdName:"Std.second",needsContext:!0,description:"Second (0-59)"}},cn={"timeframe.period":{stdName:"Std.period",needsContext:!0,description:'Current resolution string (e.g., "60", "D", "W")'},"timeframe.isdwm":{stdName:"Std.isdwm",needsContext:!0,description:"Is daily, weekly, or monthly timeframe"},"timeframe.isintraday":{stdName:"Std.isintraday",needsContext:!0,description:"Is intraday timeframe"},"timeframe.isdaily":{stdName:"Std.isdaily",needsContext:!0,description:"Is daily timeframe"},"timeframe.isweekly":{stdName:"Std.isweekly",needsContext:!0,description:"Is weekly timeframe"},"timeframe.ismonthly":{stdName:"Std.ismonthly",needsContext:!0,description:"Is monthly timeframe"},"timeframe.multiplier":{stdName:"Std.interval",needsContext:!0,description:"Timeframe multiplier"}},un={time:{stdName:"Std.time",needsContext:!0,description:"UNIX time of current bar opening"},time_close:{stdName:"_getTimeClose",needsContext:!0,description:"UNIX time of current bar closing (calculated from bar open + timeframe)"},time_tradingday:{stdName:"_getTradingDayTime",needsContext:!0,description:"UNIX time of trading day start (midnight of the trading day)"}},pn={"session.ismarket":{stdName:"_isMarketSession",needsContext:!0,description:"Is regular market session"},"session.ispremarket":{stdName:"_isPremarket",needsContext:!0,description:"Is premarket session"},"session.ispostmarket":{stdName:"_isPostmarket",needsContext:!0,description:"Is postmarket session"}},Lt={...ln,...cn,...un,...pn},dn={"array.new":{stdName:"_arrayNew",description:"Create new array (Pine v6 generic, type stripped by parser)"},"array.new_line":{stdName:"_arrayNewLine",description:"Create new line array"},"array.new_box":{stdName:"_arrayNewBox",description:"Create new box array"},"array.new_label":{stdName:"_arrayNewLabel",description:"Create new label array"},"array.new_table":{stdName:"_arrayNewTable",description:"Create new table array"},"array.new_color":{stdName:"_arrayNewAny",description:"Create new color array"},"array.new_map":{stdName:"_arrayNewAny",description:"Create new map array"},"array.new_matrix":{stdName:"_arrayNewAny",description:"Create new matrix array"},"array.new_float":{stdName:"_arrayNewFloat",description:"Create new float array"},"array.new_int":{stdName:"_arrayNewInt",description:"Create new int array"},"array.new_bool":{stdName:"_arrayNewBool",description:"Create new bool array"},"array.new_string":{stdName:"_arrayNewString",description:"Create new string array"},"array.push":{stdName:"_arrayPush",description:"Add element to end"},"array.unshift":{stdName:"_arrayUnshift",description:"Add element to start"},"array.pop":{stdName:"_arrayPop",description:"Remove and return last element"},"array.shift":{stdName:"_arrayShift",description:"Remove and return first element"},"array.remove":{stdName:"_arrayRemove",description:"Remove and return element at index"},"array.get":{stdName:"_arrayGet",description:"Get element at index"},"array.set":{stdName:"_arraySet",description:"Set element at index"},"array.size":{stdName:"_arraySize",description:"Get array size"},"array.avg":{stdName:"_arrayAvg",description:"Average of array elements"},"array.sum":{stdName:"_arraySum",description:"Sum of array elements"},"array.min":{stdName:"_arrayMin",description:"Minimum element"},"array.max":{stdName:"_arrayMax",description:"Maximum element"},"array.stdev":{stdName:"_arrayStdev",description:"Standard deviation of elements"},"array.variance":{stdName:"_arrayVariance",description:"Variance of elements"},"array.sort":{stdName:"_arraySort",description:"Sort array"},"array.reverse":{stdName:"_arrayReverse",description:"Reverse array"},"array.slice":{stdName:"_arraySlice",description:"Get array slice"},"array.concat":{stdName:"_arrayConcat",description:"Concatenate arrays"},"array.copy":{stdName:"_arrayCopy",description:"Copy array"},"array.clear":{stdName:"_arrayClear",description:"Clear array"},"array.includes":{stdName:"_arrayIncludes",description:"Check if array includes value"},"array.indexof":{stdName:"_arrayIndexOf",description:"Find index of value"},"array.lastindexof":{stdName:"_arrayLastIndexOf",description:"Find last index of value"},"array.join":{stdName:"_arrayJoin",description:"Join array to string"},"array.from":{stdName:"_arrayFrom",description:"Create array from argument list"}},fn=`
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
`,hn={"barstate.isfirst":{stdName:"(Std.n(context) === 0)",description:"Is first bar"},"barstate.islast":{stdName:"_isLastBar",description:"Is last bar"},"barstate.ishistory":{stdName:"_isHistoryBar",description:"Is historical bar (not realtime)"},"barstate.isrealtime":{stdName:"_isRealtimeBar",description:"Is realtime bar"},"barstate.isnew":{stdName:"_isNewBar",description:"Is new bar (first tick of bar)"},"barstate.isconfirmed":{stdName:"_isConfirmedBar",description:"Is bar confirmed (closed)"},"barstate.islastconfirmedhistory":{stdName:"_isLastConfirmedHistoryBar",description:"Is the last confirmed historical bar"}},mn=`
// Bar state helpers
const _isLastBar = false; // Would need chart data to determine
const _isHistoryBar = true; // Assume history during replay
const _isRealtimeBar = false;
const _isNewBar = true; // Simplified
const _isConfirmedBar = true; // Simplified
const _isLastConfirmedHistoryBar = false; // Simplified
`,gn={"color.rgb":{stdName:"_colorRgb",description:"Create color from RGB values"},"color.new":{stdName:"_colorNew",description:"Create color with transparency"},"color.r":{stdName:"_colorR",description:"Extract red component"},"color.g":{stdName:"_colorG",description:"Extract green component"},"color.b":{stdName:"_colorB",description:"Extract blue component"},"color.t":{stdName:"_colorT",description:"Extract transparency"}},yn=`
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
`,bn={"map.new":{stdName:"_mapNew",description:"Create new Map (Pine v6 generic, type stripped by parser)"},"map.put":{stdName:"_mapPut",description:"Set key/value (returns the map)"},"map.put_all":{stdName:"_mapPutAll",description:"Merge another map in"},"map.get":{stdName:"_mapGet",description:"Read value by key"},"map.contains":{stdName:"_mapContains",description:"Test for key presence"},"map.remove":{stdName:"_mapRemove",description:"Delete by key"},"map.size":{stdName:"_mapSize",description:"Number of entries"},"map.keys":{stdName:"_mapKeys",description:"All keys as an array"},"map.values":{stdName:"_mapValues",description:"All values as an array"},"map.clear":{stdName:"_mapClear",description:"Drop all entries"},"map.copy":{stdName:"_mapCopy",description:"Shallow copy"}};var _n={"matrix.new":{stdName:"_matrixNew",description:"Create a new matrix"},"matrix.rows":{stdName:"_matrixRows",description:"Get row count"},"matrix.columns":{stdName:"_matrixColumns",description:"Get column count"},"matrix.get":{stdName:"_matrixGet",description:"Read a matrix cell"},"matrix.set":{stdName:"_matrixSet",description:"Write a matrix cell"},"matrix.add_row":{stdName:"_matrixAddRow",description:"Insert a row"},"matrix.remove_row":{stdName:"_matrixRemoveRow",description:"Remove a row"}};var Nn={"str.length":{stdName:"_strLength",description:"String length"},"str.contains":{stdName:"_strContains",description:"Check if string contains substring"},"str.startswith":{stdName:"_strStartsWith",description:"Check if string starts with prefix"},"str.endswith":{stdName:"_strEndsWith",description:"Check if string ends with suffix"},"str.substring":{stdName:"_strSubstring",description:"Extract substring"},"str.replace":{stdName:"_strReplace",description:"Replace first occurrence"},"str.replace_all":{stdName:"_strReplaceAll",description:"Replace all occurrences"},"str.lower":{stdName:"_strLower",description:"Convert to lowercase"},"str.upper":{stdName:"_strUpper",description:"Convert to uppercase"},"str.split":{stdName:"_strSplit",description:"Split string"},"str.format":{stdName:"_strFormat",description:"Format string with placeholders"}},vn=`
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
`,xn={"syminfo.ticker":{stdName:"Std.ticker",description:'Symbol ticker (e.g., "AAPL")'},"syminfo.tickerid":{stdName:"Std.tickerid",description:'Full symbol ID (e.g., "NASDAQ:AAPL")'},"syminfo.prefix":{stdName:"Std.tickerid",description:'Exchange prefix (e.g., "NASDAQ")'},"syminfo.currency":{stdName:"Std.currencyCode",description:'Currency code (e.g., "USD")'},"syminfo.basecurrency":{stdName:"Std.currencyCode",description:"Base currency for forex pairs"},"syminfo.mintick":{stdName:"_mintick",description:"Minimum tick size"},"syminfo.pointvalue":{stdName:"_pointvalue",description:"Point value"},"syminfo.timezone":{stdName:"_timezone",description:"Symbol timezone"},"syminfo.type":{stdName:"_symboltype",description:"Symbol type (stock, forex, crypto, etc.)"}},wn=`
// Symbol info helpers
const _mintick = context.symbol.minmov / context.symbol.pricescale;
const _pointvalue = context.symbol.pointvalue || 1;
const _timezone = context.symbol.timezone || 'Etc/UTC';
const _symboltype = context.symbol.type || 'stock';
`,Sn={na:{stdName:"Std.na",description:"Check if value is NaN (returns 1 for true, 0 for false)"},nz:{stdName:"Std.nz",description:"Replace NaN with 0 or specified replacement value"},fixnan:{stdName:"Std.fixnan",description:"Replace NaN with last non-NaN value"}},An={ge:{stdName:"Std.ge",description:"Greater than or equal (>=)"},le:{stdName:"Std.le",description:"Less than or equal (<=)"},gt:{stdName:"Std.gt",description:"Greater than (>)"},lt:{stdName:"Std.lt",description:"Less than (<)"},eq:{stdName:"Std.eq",description:"Equal (==)"},neq:{stdName:"Std.neq",description:"Not equal (!=)"},iff:{stdName:"Std.iff",description:"Ternary if-then-else: iff(condition, thenValue, elseValue)"}},En={eps:{stdName:"Std.eps",description:"Machine epsilon (smallest difference)"},isZero:{stdName:"Std.isZero",description:"Check if value is zero or very close to zero"},toBool:{stdName:"Std.toBool",description:"Convert to boolean (0 = false, non-zero = true)"}},kn={bool:{stdName:"Std.toBool",description:"Convert to boolean"},int:{stdName:"Math.floor",description:"Convert to integer (truncate)"},float:{stdName:"Number",description:"Convert to float"},"str.tostring":{stdName:"String",description:"Convert to string"}},In={"runtime.error":{stdName:"Std.error",description:"Display runtime error"}},Cn={plot:{stdName:"Std.plot",description:"Plot series on chart"},plotshape:{stdName:"Std.plotshape",description:"Plot shape on chart"},plotchar:{stdName:"Std.plotchar",description:"Plot char on chart"},plotarrow:{stdName:"Std.plotarrow",description:"Plot arrow on chart"},bgcolor:{stdName:"Std.bgcolor",description:"Fill background color"},fill:{stdName:"Std.fill",description:"Fill area between plots"}},tr=`${wn}
${mn}
${yn}
${vn}
${fn}`,Mn={...Sn,...An,...En,...kn,...xn,...hn,...gn,...Nn,...dn,...bn,..._n,...In,...Cn};var At=["left","top","right","bottom","border_color","border_width","border_style","extend","xloc","bgcolor","text","text_size","text_color","text_halign","text_valign","text_wrap","force_overlay","text_font_family"],Et=["x1","y1","x2","y2","xloc","extend","color","style","width","force_overlay"],kt=["x","y","text","xloc","yloc","color","style","textcolor","size","textalign","tooltip","text_font_family","force_overlay","text_formatting"],It=["line1","line2","color"],Ct=["position","columns","rows","bgcolor","frame_color","frame_width","border_color","border_width","force_overlay"],Mt=["table_id","column","row","text","width","height","text_color","text_halign","text_valign","text_size","bgcolor","tooltip","text_font_family","text_formatting"],Tn={box:{name:"box",functions:{new:{canonicalArgs:At,handleFields:{left:"left",top:"top",right:"right",bottom:"bottom",border_color:"border_color",border_width:"border_width",border_style:"border_style",extend:"extend",xloc:"xloc",bgcolor:"bgcolor",text:"text",text_size:"text_size",text_color:"text_color",text_halign:"text_halign",text_valign:"text_valign",text_wrap:"text_wrap",force_overlay:"force_overlay",text_font_family:"text_font_family"},visualEventArgs:At},delete:{canonicalArgs:["id"]},set_left:{canonicalArgs:["id","left"]},set_right:{canonicalArgs:["id","right"]},set_top:{canonicalArgs:["id","top"]},set_bottom:{canonicalArgs:["id","bottom"]},set_extend:{canonicalArgs:["id","extend"]},set_bgcolor:{canonicalArgs:["id","color"]},set_border_color:{canonicalArgs:["id","color"]},set_border_width:{canonicalArgs:["id","width"]},set_text_color:{canonicalArgs:["id","color"]},get_left:{canonicalArgs:["id"]},get_right:{canonicalArgs:["id"]},get_top:{canonicalArgs:["id"]},get_bottom:{canonicalArgs:["id"]}},constants:[]},line:{name:"line",functions:{new:{canonicalArgs:Et,handleFields:{x1:"x1",y1:"y1",x2:"x2",y2:"y2",xloc:"xloc",extend:"extend",color:"color",style:"style",width:"width",force_overlay:"force_overlay"},visualEventArgs:Et},delete:{canonicalArgs:["id"]},set_x2:{canonicalArgs:["id","x2"]},set_xy1:{canonicalArgs:["id","x","y"]},set_xy2:{canonicalArgs:["id","x","y"]},set_color:{canonicalArgs:["id","color"]},get_x2:{canonicalArgs:["id"]},get_y1:{canonicalArgs:["id"]},get_y2:{canonicalArgs:["id"]}},constants:[{name:"style_solid",value:"solid"},{name:"style_dashed",value:"dashed"},{name:"style_dotted",value:"dotted"},{name:"style_arrow_left",value:"arrow_left"},{name:"style_arrow_right",value:"arrow_right"},{name:"style_arrow_both",value:"arrow_both"}]},label:{name:"label",functions:{new:{canonicalArgs:kt,handleFields:{x:"x",y:"y",text:"text",xloc:"xloc",yloc:"yloc",color:"color",style:"style",textcolor:"textcolor",size:"size",textalign:"textalign",tooltip:"tooltip",text_font_family:"text_font_family",force_overlay:"force_overlay",text_formatting:"text_formatting"},visualEventArgs:kt},delete:{canonicalArgs:["id"]},set_text:{canonicalArgs:["id","text"]},get_text:{canonicalArgs:["id"]},set_tooltip:{canonicalArgs:["id","tooltip"]},set_textcolor:{canonicalArgs:["id","color"]},set_style:{canonicalArgs:["id","style"]},set_xy:{canonicalArgs:["id","x","y"]},set_x:{canonicalArgs:["id","x"]},set_y:{canonicalArgs:["id","y"]},get_y:{canonicalArgs:["id"]}},constants:[{name:"style_none",value:"none"},{name:"style_xcross",value:"xcross"},{name:"style_cross",value:"cross"},{name:"style_triangleup",value:"triangleup"},{name:"style_triangledown",value:"triangledown"},{name:"style_flag",value:"flag"},{name:"style_circle",value:"circle"},{name:"style_arrowup",value:"arrowup"},{name:"style_arrowdown",value:"arrowdown"},{name:"style_square",value:"square"},{name:"style_diamond",value:"diamond"},{name:"style_label_up",value:"label_up"},{name:"style_label_down",value:"label_down"},{name:"style_label_left",value:"label_left"},{name:"style_label_right",value:"label_right"},{name:"style_label_lower_left",value:"label_lower_left"},{name:"style_label_lower_right",value:"label_lower_right"},{name:"style_label_upper_left",value:"label_upper_left"},{name:"style_label_upper_right",value:"label_upper_right"},{name:"style_label_center",value:"label_center"}]},linefill:{name:"linefill",functions:{new:{canonicalArgs:It,handleFields:{line1:"line1",line2:"line2",color:"color"},visualEventArgs:It},delete:{canonicalArgs:["id"]},set_color:{canonicalArgs:["id","color"]},get_line1:{canonicalArgs:["id"]},get_line2:{canonicalArgs:["id"]}},constants:[]},table:{name:"table",functions:{new:{canonicalArgs:Ct,handleFields:{position:"position",columns:"columns",rows:"rows",bgcolor:"bgcolor",frame_color:"frame_color",frame_width:"frame_width",border_color:"border_color",border_width:"border_width",force_overlay:"force_overlay"},visualEventArgs:Ct},cell:{canonicalArgs:Mt,visualEventArgs:Mt},clear:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]},merge_cells:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]}},constants:[]}};function $n(e){return Tn[e]}function Rn(e,t){return $n(e)?.functions[t]}var Tt=new Map;function On(){let e=[Pt,Rt,Lt,Mn,Ot];for(let t of e)for(let[l,h]of Object.entries(t))Tt.has(l)||Tt.set(l,h)}On();var Pn={"box.new":{colors:["border_color","bgcolor"],linewidth:"border_width"},"label.new":{colors:["color","textcolor"]},"line.new":{colors:["color"],linewidth:"width"},"linefill.new":{colors:["color"]},"table.cell":{colors:["text_color","bgcolor"]}};function Ln(){let e={};for(let[t,l]of Object.entries(Pn)){let[h,I]=t.split("."),v=h&&I?Rn(h,I)?.visualEventArgs:void 0;if(!v)continue;let x=l.colors.map(V=>v.indexOf(V)).filter(V=>V>=0),j=l.linewidth===void 0?null:v.indexOf(l.linewidth);e[t]={colorIndices:x,linewidthIndex:typeof j=="number"&&j>=0?j:null}}return e}var Bn=Ln(),nr=`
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

const __DRAWING_VISUAL_STYLE_SLOTS = ${JSON.stringify(Bn)};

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
`;var c=(function(e){return e.IDENTIFIER="IDENTIFIER",e.NUMBER="NUMBER",e.STRING="STRING",e.BOOLEAN="BOOLEAN",e.COLOR="COLOR",e.NA="NA",e.KEYWORD="KEYWORD",e.OPERATOR="OPERATOR",e.LPAREN="LPAREN",e.RPAREN="RPAREN",e.LBRACKET="LBRACKET",e.RBRACKET="RBRACKET",e.LBRACE="LBRACE",e.RBRACE="RBRACE",e.COMMA="COMMA",e.DOT="DOT",e.COLON="COLON",e.NEWLINE="NEWLINE",e.INDENT="INDENT",e.DEDENT="DEDENT",e.EOF="EOF",e})({}),Fn=new Set(["if","else","for","while","do","switch","var","varip","const","let","return","break","continue","export","import","type","method","in"]),Bt=["==","!=",">=","<=","=>",":=","+=","-=","*=","/=","%=","and","or","not","?",":","+","-","*","/","%",">","<","="],Dn=Bt.filter(e=>!/[a-z]/.test(e)).sort((e,t)=>t.length-e.length),Vn=class{constructor(e){this.pos=0,this.line=1,this.column=1,this.indentStack=[0],this.tokens=[],this.bracketDepth=0,this.code=e.replace(/\r\n/g,`
`)}tokenize(){for(;this.pos<this.code.length;){let e=this.code[this.pos];if(e===`
`){this.handleNewline();continue}if(/\s/.test(e)){this.advance();continue}if(e==="/"){if(this.peek()==="/"&&!this.code.slice(this.pos).startsWith("//version")){this.skipLineComment();continue}if(this.peek()==="*"){this.skipBlockComment();continue}}if(/\d/.test(e)||e==="."&&/\d/.test(this.peek())){this.readNumber();continue}if(e==='"'||e==="'"){this.readString(e);continue}if(/[a-zA-Z_]/.test(e)){this.readIdentifier();continue}if(e==="#"&&/[0-9A-Fa-f]/.test(this.peek())){this.readColor();continue}if(!this.handlePunctuation(e)&&!this.handleOperator())throw new Error(`Unexpected character: '${e}' at ${this.line}:${this.column}`)}for(;this.indentStack.length>1;)this.indentStack.pop(),this.addToken(c.DEDENT,"",0);return this.addToken(c.EOF,"",0),this.tokens}advance(e=1){for(let t=0;t<e;t++)this.code[this.pos]===`
`?(this.line++,this.column=1):this.column++,this.pos++}peek(e=1){return this.code[this.pos+e]||""}addToken(e,t,l){this.tokens.push({type:e,value:t,line:this.line,column:this.column,start:this.pos,end:this.pos+l})}lastTokenIsContinuationCue(){if(this.tokens.length===0)return!1;let e=this.tokens[this.tokens.length-1];return e.type===c.COMMA||e.type===c.COLON?!0:!(e.type!==c.OPERATOR||e.value==="=>")}nextLineStartsWithContinuationCue(){let e=this.pos+1;for(;e<this.code.length&&(this.code[e]===" "||this.code[e]==="	");)e++;if(e>=this.code.length||this.code[e]===`
`||this.code[e]==="/"&&this.code[e+1]==="/")return!1;let t=this.code[e];if(t==="+"||t==="*"||t==="/"||t==="%")return!0;if(this.code.startsWith("and",e)){let l=this.code[e+3]||"";return!/[a-zA-Z0-9_]/.test(l)}if(this.code.startsWith("or",e)){let l=this.code[e+2]||"";return!/[a-zA-Z0-9_]/.test(l)}return!1}handleNewline(){if(this.bracketDepth>0||this.lastTokenIsContinuationCue()||this.nextLineStartsWithContinuationCue()){for(this.advance();this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)this.advance();return}this.addToken(c.NEWLINE,`
`,1),this.advance();let e=0;for(;this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)e+=this.code[this.pos]==="	"?4:1,this.advance();if(this.pos>=this.code.length||this.code[this.pos]===`
`||this.code[this.pos]==="/"&&this.peek()==="/")return;let t=this.indentStack[this.indentStack.length-1];if(e>t)this.indentStack.push(e),this.addToken(c.INDENT,"",0);else if(e<t){for(;this.indentStack.length>1&&e<this.indentStack[this.indentStack.length-1];)this.indentStack.pop(),this.addToken(c.DEDENT,"",0);if(e!==this.indentStack[this.indentStack.length-1])throw new Error(`Indentation error at ${this.line}:${this.column}. Expected ${this.indentStack[this.indentStack.length-1]}, got ${e}`)}}skipLineComment(){for(;this.pos<this.code.length&&this.code[this.pos]!==`
`;)this.pos++}skipBlockComment(){this.advance(),this.advance();let e=1;for(;this.pos<this.code.length&&e>0;)this.code[this.pos]==="/"&&this.peek()==="*"?(e++,this.advance(),this.advance()):this.code[this.pos]==="*"&&this.peek()==="/"?(e--,this.advance(),this.advance()):this.code[this.pos]===`
`?(this.line++,this.column=1,this.pos++):this.advance();if(e>0)throw new Error(`Unterminated block comment at ${this.line}:${this.column}`)}readNumber(){let e="",t=!1,l=this.pos;for(;this.pos<this.code.length&&(/\d/.test(this.code[this.pos])||this.code[this.pos]===".");){if(this.code[this.pos]==="."){if(t)break;t=!0}e+=this.code[this.pos],this.advance()}if(this.code[this.pos]==="e"||this.code[this.pos]==="E")for(e+=this.code[this.pos],this.advance(),(this.code[this.pos]==="+"||this.code[this.pos]==="-")&&(e+=this.code[this.pos],this.advance());this.pos<this.code.length&&/\d/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:c.NUMBER,value:e,line:this.line,column:this.column-e.length,start:l,end:this.pos})}readString(e){let t="",l=this.pos,h=this.line,I=this.column;for(this.advance();this.pos<this.code.length&&this.code[this.pos]!==e;){if(this.code[this.pos]===`
`)throw new Error(`Unterminated string literal at ${h}:${I}. String contains unescaped newline.`);if(this.code[this.pos]==="\\"){if(this.advance(),this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${h}:${I}. Unexpected end of input after escape character.`);let v=this.code[this.pos];switch(v){case"n":t+=`
`;break;case"t":t+="	";break;case"r":t+="\r";break;case"\\":t+="\\";break;case'"':t+='"';break;case"'":t+="'";break;case"0":t+="\0";break;case"b":t+="\b";break;case"f":t+="\f";break;case"v":t+="\v";break;case"u":if(this.pos+4<this.code.length){let x=this.code.slice(this.pos+1,this.pos+5);/^[0-9A-Fa-f]{4}$/.test(x)?(t+=String.fromCharCode(Number.parseInt(x,16)),this.advance(),this.advance(),this.advance(),this.advance()):t+="\\u"}else t+="\\u";break;case"x":if(this.pos+2<this.code.length){let x=this.code.slice(this.pos+1,this.pos+3);/^[0-9A-Fa-f]{2}$/.test(x)?(t+=String.fromCharCode(Number.parseInt(x,16)),this.advance(),this.advance()):t+="\\x"}else t+="\\x";break;default:t+=v}}else t+=this.code[this.pos];this.advance()}if(this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${h}:${I}. Missing closing quote.`);this.advance(),this.tokens.push({type:c.STRING,value:t,line:this.line,column:this.column-t.length-2,start:l,end:this.pos})}readIdentifier(){let e="",t=this.pos;for(;this.pos<this.code.length&&/[a-zA-Z0-9_]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();if(e==="true"||e==="false")this.tokens.push({type:c.BOOLEAN,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos});else if(e==="na"){let l=this.pos;for(;l<this.code.length&&(this.code[l]===" "||this.code[l]==="	");)l++;let h=this.code[l]==="(";this.tokens.push({type:h?c.IDENTIFIER:c.NA,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}else Fn.has(e)||Bt.includes(e)?["and","or","not"].includes(e)?this.tokens.push({type:c.OPERATOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:c.KEYWORD,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:c.IDENTIFIER,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}readColor(){let e="#",t=this.pos;for(this.advance();this.pos<this.code.length&&/[0-9A-Fa-f]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:c.COLOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}handlePunctuation(e){if(e===":"&&this.peek()==="=")return!1;let t={"(":c.LPAREN,")":c.RPAREN,"[":c.LBRACKET,"]":c.RBRACKET,"{":c.LBRACE,"}":c.RBRACE,",":c.COMMA,":":c.COLON,".":c.DOT};return t[e]?(e==="("||e==="["||e==="{"?this.bracketDepth++:(e===")"||e==="]"||e==="}")&&this.bracketDepth>0&&this.bracketDepth--,this.addToken(t[e],e,1),this.advance(),!0):!1}handleOperator(){for(let e of Dn)if(this.code.slice(this.pos,this.pos+e.length)===e)return this.addToken(c.OPERATOR,e,e.length),this.advance(e.length),!0;return!1}},_t=class extends Error{constructor(e,t,l,h){super(`[line ${t}:${l}] Error at '${h}': ${e}`),this.name="ParseError",this.line=t,this.column=l,this.tokenValue=h}},zn=1e5,$t=["int","float","bool","string","color","line","label","box","table","array","map","matrix"],Un=class{constructor(e){if(this.current=0,this.errors=[],this.recursionDepth=0,e.length>1e5)throw new Error(`Input too large: ${e.length} tokens exceeds maximum of ${zn}`);this.tokens=e}match(...e){for(let t of e)if(this.check(t))return this.advance(),!0;return!1}matchOperator(...e){return(this.check(c.OPERATOR)||this.check(c.KEYWORD))&&e.includes(this.peek().value)?(this.advance(),!0):!1}check(e){return this.isAtEnd()?!1:this.peek().type===e}advance(){return this.isAtEnd()||this.current++,this.previous()}isAtEnd(){return this.peek().type===c.EOF}peek(){return this.tokens[this.current]}peekNext(){return this.tokens[this.current+1]}previous(){return this.tokens[this.current-1]}consume(e,t){if(this.check(e))return this.advance();throw this.error(this.peek(),t)}error(e,t){return new _t(t,e.line,e.column,e.value)}synchronize(){for(this.advance();!this.isAtEnd();){if(this.previous().type===c.NEWLINE)return;switch(this.peek().type){case c.KEYWORD:case c.RBRACE:case c.RPAREN:case c.RBRACKET:return}this.advance()}}checkTypeAnnotation(){if(!this.check(c.IDENTIFIER))return!1;let e=this.peek().value;return $t.includes(e)}checkTypeAnnotationWithToken(e){return $t.includes(e.value)}withLocation(e,t,l){let h=l||this.previous();return{...e,start:t.start,end:h.end,loc:{start:{line:t.line,column:t.column},end:{line:h.line,column:h.column}}}}},Wn=class extends Un{parseExpression(){if(this.recursionDepth++,this.recursionDepth>500)throw this.error(this.peek(),"Maximum recursion depth (500) exceeded. Expression is too deeply nested.");try{return this.parseTernary()}finally{this.recursionDepth--}}parseTernary(){let e=this.parseLogicalOr();if(this.check(c.OPERATOR)&&this.peek().value==="?"){this.advance();let t=this.parseExpression();if(!this.match(c.COLON))throw this.error(this.peek(),"Expected : in ternary.");return{type:"ConditionalExpression",test:e,consequent:t,alternate:this.parseExpression()}}return e}parseLogicalOr(){let e=this.parseLogicalAnd();for(;this.matchOperator("or");){let l=this.parseLogicalAnd();e={type:"BinaryExpression",operator:"or",left:e,right:l}}return e}parseLogicalAnd(){let e=this.parseEquality();for(;this.matchOperator("and");){let l=this.parseEquality();e={type:"BinaryExpression",operator:"and",left:e,right:l}}return e}parseEquality(){let e=this.parseComparison();for(;this.matchOperator("==","!=");){let t=this.previous().value,l=this.parseComparison();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseComparison(){let e=this.parseTerm();for(;this.matchOperator(">","<",">=","<=");){let t=this.previous().value,l=this.parseTerm();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseTerm(){let e=this.parseFactor();for(;this.matchOperator("+","-");){let t=this.previous().value,l=this.parseFactor();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseFactor(){let e=this.parseUnary();for(;this.matchOperator("*","/","%");){let t=this.previous().value,l=this.parseUnary();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseUnary(){return this.matchOperator("not","-","+")?{type:"UnaryExpression",operator:this.previous().value,argument:this.parseUnary(),prefix:!0}:this.parseCallOrMember()}parseCallOrMember(){let e=this.parsePrimary();for(;;)if(this.match(c.LPAREN))e=this.finishCall(e);else if(this.match(c.DOT)){let t=this.consumeIdentifierLike("Expected property name after .");e={type:"MemberExpression",object:e,property:{type:"Identifier",name:t.value},computed:!1}}else if(this.match(c.LBRACKET)){let t=this.parseExpression();this.consume(c.RBRACKET,"Expected ]"),e={type:"MemberExpression",object:e,property:t,computed:!0}}else if(this.isGenericCallStart()){this.advance();let t=[];do t.push(this.parseTypeAnnotation());while(this.match(c.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.");if(this.check(c.LPAREN))this.advance(),e=this.finishCall(e,t);else throw this.error(this.peek(),"Expected ( after generic arguments.")}else break;return e}finishCall(e,t){let l=[];if(!this.check(c.RPAREN))do if((this.check(c.IDENTIFIER)||this.check(c.KEYWORD))&&this.peekNext()?.value==="="){let h=this.consumeIdentifierLike("Expected argument name.").value;this.advance();let I=this.parseExpression();l.push({type:"AssignmentExpression",operator:"=",left:{type:"Identifier",name:h},right:I})}else l.push(this.parseExpression());while(this.match(c.COMMA));return this.consume(c.RPAREN,"Expected ) after arguments."),{type:"CallExpression",callee:e,arguments:l,typeArguments:t}}consumeIdentifierLike(e){if(this.check(c.IDENTIFIER)||this.check(c.KEYWORD))return this.advance();throw this.error(this.peek(),e)}isGenericCallStart(){if(!(this.check(c.OPERATOR)&&this.peek().value==="<"))return!1;let e=this.current,t=0;for(;e<this.tokens.length;){let l=this.tokens[e];if(l.type===c.OPERATOR&&l.value==="<"){t++,e++;continue}if(l.type===c.OPERATOR&&l.value===">"){if(t--,t===0)return this.tokens[e+1]?.type===c.LPAREN;if(t<0)return!1;e++;continue}if(t>0&&!(l.type===c.IDENTIFIER||l.type===c.KEYWORD||l.type===c.COMMA||l.type===c.LBRACKET||l.type===c.RBRACKET))return!1;e++}return!1}},qn=class extends Wn{parse(){return this.parseWithErrors().program}parseWithErrors(){this.errors=[];let e=[],t=5;for(;!this.isAtEnd();)if(!this.match(c.NEWLINE))try{let l=this.parseStatement();l&&e.push(l)}catch(l){if(l instanceof _t)this.errors.push(l);else if(l instanceof Error){let h=this.peek();this.errors.push(new _t(l.message,h.line,h.column,h.value))}this.synchronize()}return{program:{type:"Program",body:e,version:t},errors:this.errors,hasErrors:this.errors.length>0}}getErrors(){return[...this.errors]}parseStatement(){if(this.match(c.KEYWORD)){let t=this.previous().value;switch(t){case"if":return this.parseIfStatement();case"for":return this.parseForStatement();case"while":return this.parseWhileStatement();case"return":return this.parseReturnStatement();case"break":return{type:"BreakStatement"};case"continue":return{type:"ContinueStatement"};case"var":case"varip":case"const":case"let":return this.parseQualifiedDeclarationList(t);case"switch":return this.parseSwitchStatement();case"type":return this.parseTypeDefinition();case"import":return this.parseImportStatement();case"export":return this.parseExportDeclaration();case"method":return this.parseMethodDeclaration()}this.current--}if(this.check(c.IDENTIFIER)&&this.peekNext()?.type===c.LPAREN&&this.isFunctionDeclaration())return this.parseFunctionDeclaration();if(this.check(c.IDENTIFIER)||this.check(c.LBRACKET)||this.checkTypeAnnotation()){let t=this.current;try{let l=this.parseVariableOrAssignment();if(!this.check(c.COMMA))return l;let h=[l];for(;this.match(c.COMMA);)h.push(this.parseVariableOrAssignment());return{type:"BlockStatement",body:h}}catch(l){if(!(l instanceof _t))throw l;this.current=t}}let e=this.parseExpression();if(this.check(c.COMMA)){let t=[{type:"ExpressionStatement",expression:e}];for(;this.match(c.COMMA);)t.push({type:"ExpressionStatement",expression:this.parseExpression()});if(this.match(c.NEWLINE)||this.check(c.DEDENT)||this.isAtEnd())return{type:"BlockStatement",body:t};throw this.error(this.peek(),"Expected newline after statement.")}if(this.match(c.NEWLINE)||this.check(c.DEDENT)||this.isAtEnd())return{type:"ExpressionStatement",expression:e};throw this.error(this.peek(),"Expected newline after statement.")}parseBlock(){for(;this.match(c.NEWLINE););this.consume(c.INDENT,"Expected indentation for block.");let e=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let t=this.parseStatement();t&&e.push(t)}return this.consume(c.DEDENT,"Expected end of block (dedent)."),{type:"BlockStatement",body:e}}parseIfStatement(){let e=this.parseExpression(),t;this.check(c.NEWLINE)?(this.advance(),t=this.parseBlock()):t=this.parseBlock();let l;return this.check(c.KEYWORD)&&this.peek().value==="else"&&(this.advance(),this.check(c.NEWLINE)?(this.advance(),l=this.parseBlock()):this.check(c.KEYWORD)&&this.peek().value==="if"?(this.advance(),l=this.parseIfStatement()):l=this.parseBlock()),{type:"IfStatement",test:e,consequent:t,alternate:l}}parseWhileStatement(){let e=this.parseExpression();return this.match(c.NEWLINE)?{type:"WhileStatement",test:e,body:this.parseBlock()}:{type:"WhileStatement",test:e,body:this.parseBlock()}}parseForStatement(){let e;if(this.match(c.LBRACKET)){let l=[];do{let v=this.consume(c.IDENTIFIER,"Expected identifier in tuple.").value;l.push({type:"Identifier",name:v})}while(this.match(c.COMMA));if(this.consume(c.RBRACKET,"Expected ]"),e=l,this.check(c.KEYWORD)&&this.peek().value==="in")this.advance();else throw this.error(this.peek(),'Expected "in" after tuple in for loop.');let h=this.parseExpression(),I;if(this.match(c.NEWLINE))I=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:e,right:h,body:I}}let t={type:"Identifier",name:this.consume(c.IDENTIFIER,"Expected variable name after for.").value};if(this.check(c.KEYWORD)&&this.peek().value==="in"){this.advance();let l=this.parseExpression(),h;if(this.match(c.NEWLINE))h=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:t,right:l,body:h}}if(this.check(c.OPERATOR)&&this.peek().value==="="){this.advance();let l=this.parseExpression(),h=this.consume(c.IDENTIFIER,'Expected "to" in for loop.');if(h.value!=="to")throw this.error(h,'Expected "to".');let I=this.parseExpression(),v;if(this.check(c.IDENTIFIER)&&this.peek().value==="by"&&(this.advance(),v=this.parseExpression()),this.match(c.NEWLINE)){let x=this.parseBlock();return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:t,right:l},test:{type:"BinaryExpression",operator:"<=",left:t,right:I},update:v,body:x}}throw this.error(this.peek(),"Expected newline before loop body.")}throw this.error(this.peek(),'Expected "=" or "in" in for loop.')}parseReturnStatement(){return this.check(c.NEWLINE)?{type:"ReturnStatement"}:{type:"ReturnStatement",argument:this.parseExpression()}}parseSwitchStatement(){let e;this.match(c.NEWLINE)||(e=this.parseExpression(),this.consume(c.NEWLINE,"Expected newline after switch discriminant.")),this.consume(c.INDENT,"Expected indentation for switch body.");let t=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let l=null;if(this.check(c.OPERATOR)&&this.peek().value==="=>")this.advance(),l=null;else{l=this.parseExpression();let I=this.consume(c.OPERATOR,"Expected => in switch case.");if(I.value!=="=>")throw this.error(I,"Expected =>")}let h;this.match(c.NEWLINE)?h=this.parseBlock():h=this.parseExpression(),t.push({type:"SwitchCase",test:l,consequent:h}),this.match(c.NEWLINE)}return this.consume(c.DEDENT,"Expected dedent after switch."),{type:"SwitchStatement",discriminant:e,cases:t}}parseTypeDefinition(){let e=this.consume(c.IDENTIFIER,"Expected type name.").value;this.consume(c.NEWLINE,"Expected newline after type name."),this.consume(c.INDENT,"Expected indentation for type fields.");let t=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let l;if(this.checkTypeAnnotation())l=this.parseTypeAnnotation();else if(this.isUserTypeFieldPrefix())for(this.advance();this.check(c.LBRACKET)&&this.peekNext()?.type===c.RBRACKET;)this.advance(),this.advance();let h=this.consume(c.IDENTIFIER,"Expected field name.").value,I=null;this.check(c.OPERATOR)&&this.peek().value==="="&&(this.advance(),I=this.parseExpression()),t.push({type:"VariableDeclaration",id:{type:"Identifier",name:h},init:I,kind:"let",typeAnnotation:l}),this.match(c.NEWLINE)}return this.consume(c.DEDENT,"Expected dedent after type definition."),{type:"TypeDefinition",name:e,fields:t}}parseFunctionDeclaration(){let e=this.consume(c.IDENTIFIER,"Expected function name.").value;this.consume(c.LPAREN,"Expected ( after function name.");let t=[];if(!this.check(c.RPAREN))do{let I;if(this.check(c.IDENTIFIER)){let x=this.peekNext();if((x?.type===c.IDENTIFIER||x?.value==="<"||this.checkTypeAnnotation())&&(this.checkTypeAnnotation()||x?.type===c.IDENTIFIER&&!["=",",",")"].includes(x.value)))try{let j=this.current;I=this.parseTypeAnnotation(),this.check(c.IDENTIFIER)||(this.current=j,I=void 0)}catch{I=void 0}}let v=this.consume(c.IDENTIFIER,"Expected parameter name.").value;t.push({type:"Identifier",name:v,typeAnnotation:I}),this.check(c.OPERATOR)&&this.peek().value==="="&&(this.advance(),this.parseExpression())}while(this.match(c.COMMA));this.consume(c.RPAREN,"Expected ) after parameters.");let l=this.consume(c.OPERATOR,"Expected =>");if(l.value!=="=>")throw this.error(l,"Expected => in function declaration.");let h;return this.match(c.NEWLINE)?h=this.parseBlock():h=this.parseExpression(),{type:"FunctionDeclaration",id:{type:"Identifier",name:e},params:t,body:h}}isUserTypeFieldPrefix(){if(!this.check(c.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===c.LBRACKET&&this.tokens[e+1]?.type===c.RBRACKET;)e+=2;return this.tokens[e]?.type===c.IDENTIFIER}isUserTypePrefix(){if(!this.check(c.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===c.LBRACKET&&this.tokens[e+1]?.type===c.RBRACKET;)e+=2;if(this.tokens[e]?.type!==c.IDENTIFIER)return!1;let t=this.tokens[e+1];return!t||t.type!==c.OPERATOR?!1:["=",":=","+=","-=","*=","/=","%="].includes(t.value)}parseVariableOrAssignment(){let e=this.tryParseLeadingTypeAnnotation(),t;if(this.match(c.LBRACKET)){let x=[];do{let j=this.consume(c.IDENTIFIER,"Expected identifier in tuple.").value;x.push({type:"Identifier",name:j})}while(this.match(c.COMMA));this.consume(c.RBRACKET,"Expected ]"),t=x}else{let x={type:"Identifier",name:this.consume(c.IDENTIFIER,"Expected identifier.").value};for(;this.match(c.DOT);){let j=this.consumeIdentifierLike("Expected property name after .").value;x={type:"MemberExpression",object:x,property:{type:"Identifier",name:j},computed:!1}}t=x}let l=this.consume(c.OPERATOR,"Expected = or :="),h=l.value,I=new Set(["+=","-=","*=","/=","%="]);if(h!=="="&&h!==":="&&!I.has(h))throw this.error(l,"Expected = or := in assignment.");let v=this.parseExpression();if(h===":="||I.has(h)||h==="="&&!Array.isArray(t)&&t.type==="MemberExpression")return{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:h===":="?":=":h==="="?"=":h,left:t,right:v}};if(!Array.isArray(t)&&t.type==="MemberExpression")throw this.error(this.peek(),"Invalid variable declaration with member expression.");return{type:"VariableDeclaration",id:t,init:v,kind:"let",typeAnnotation:e}}parseVariableDeclaration(e){let t=this.tryParseLeadingTypeAnnotation(),l=this.consume(c.IDENTIFIER,"Expected variable name.").value;this.consume(c.OPERATOR,"Expected =");let h=this.parseExpression();return{type:"VariableDeclaration",id:{type:"Identifier",name:l},init:h,kind:e,typeAnnotation:t}}parseQualifiedDeclarationList(e){let t=this.parseVariableDeclaration(e);if(!this.check(c.COMMA))return t;let l=[t];for(;this.match(c.COMMA);){let h=e;this.check(c.KEYWORD)&&["var","varip","const","let"].includes(this.peek().value)&&(h=this.advance().value),l.push(this.parseQualifiedListItem(h))}return{type:"BlockStatement",body:l}}parseQualifiedListItem(e){let t=this.tryParseLeadingTypeAnnotation(),l=this.consume(c.IDENTIFIER,"Expected variable name.").value,h=this.consume(c.OPERATOR,"Expected = or :="),I=h.value,v=new Set(["+=","-=","*=","/=","%="]);if(I!=="="&&I!==":="&&!v.has(I))throw this.error(h,"Expected = or := in assignment.");let x=this.parseExpression();return I===":="||v.has(I)?{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:I===":="?":=":I,left:{type:"Identifier",name:l},right:x}}:{type:"VariableDeclaration",id:{type:"Identifier",name:l},init:x,kind:e,typeAnnotation:t}}parseImportStatement(){let e=this.consume(c.STRING,"Expected library path string.").value,t;return(this.check(c.KEYWORD)||this.check(c.IDENTIFIER))&&this.peek().value==="as"&&(this.advance(),t=this.consume(c.IDENTIFIER,"Expected alias name.").value),{type:"ImportStatement",source:e,as:t}}parseExportDeclaration(){if(this.check(c.KEYWORD)){let e=this.peek().value;if(e==="type"){this.advance();let t=this.parseTypeDefinition();return t.export=!0,t}if(["var","varip","const","let"].includes(e)){this.advance();let t=this.parseVariableDeclaration(e);return t.export=!0,t}if(e==="method"){this.advance();let t=this.parseMethodDeclaration();return t.export=!0,t}}if(this.check(c.IDENTIFIER)&&this.peekNext()?.type===c.LPAREN&&this.isFunctionDeclaration()){let e=this.parseFunctionDeclaration();return e.export=!0,e}throw this.error(this.peek(),"Unexpected export target.")}parseMethodDeclaration(){let e=this.parseFunctionDeclaration();return e.isMethod=!0,e}parseTypeAnnotation(){let e=this.consume(c.IDENTIFIER,"Expected type name.").value,t;if(this.matchOperator("<")){t=[];do t.push(this.parseTypeAnnotation());while(this.match(c.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.")}for(;this.check(c.LBRACKET)&&this.peekNext()?.type===c.RBRACKET;)this.advance(),this.advance();return{type:"TypeAnnotation",name:e,arguments:t}}tryParseLeadingTypeAnnotation(){if(!this.checkTypeAnnotation()&&!this.isUserTypePrefix())return;let e=this.current;try{let t=this.parseTypeAnnotation();if(!this.check(c.IDENTIFIER)){this.current=e;return}return t}catch{this.current=e;return}}parsePrimary(){if(this.check(c.KEYWORD)&&this.peek().value==="if")return this.advance(),this.parseIfExpression();if(this.check(c.KEYWORD)&&this.peek().value==="switch"){this.advance();let e=this.parseSwitchStatement();return{type:"SwitchExpression",discriminant:e.discriminant,cases:e.cases}}if(this.match(c.NUMBER)){let e=this.previous();return this.withLocation({type:"Literal",value:Number(e.value),raw:e.value,kind:"number"},e)}if(this.match(c.STRING)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"string"},e)}if(this.match(c.BOOLEAN)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value==="true",raw:e.value,kind:"boolean"},e)}if(this.match(c.NA)){let e=this.previous();return this.withLocation({type:"Literal",value:null,raw:"na",kind:"na"},e)}if(this.match(c.COLOR)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"color"},e)}if(this.match(c.IDENTIFIER)){let e=this.previous();return this.withLocation({type:"Identifier",name:e.value},e)}if(this.match(c.LPAREN)){let e=this.parseExpression();return this.consume(c.RPAREN,"Expected ) after expression."),e}if(this.match(c.LBRACKET)){let e=this.previous(),t=[];if(!this.check(c.RBRACKET))do t.push(this.parseExpression());while(this.match(c.COMMA));return this.consume(c.RBRACKET,"Expected ] after array elements."),this.withLocation({type:"ArrayExpression",elements:t},e)}throw this.error(this.peek(),"Expect expression.")}parseIfExpression(){let e=[],t=this.parseExpression(),l=this.parseIfExpressionConsequent();for(e.push({type:"SwitchCase",test:t,consequent:l});this.check(c.KEYWORD)&&this.peek().value==="else";){if(this.advance(),this.check(c.KEYWORD)&&this.peek().value==="if"){this.advance();let I=this.parseExpression(),v=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:I,consequent:v});continue}let h=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:null,consequent:h});break}return{type:"SwitchExpression",discriminant:void 0,cases:e}}parseIfExpressionConsequent(){return this.match(c.NEWLINE)?this.parseBlock():this.parseExpression()}isFunctionDeclaration(){let e=this.current+1;if(this.tokens[e].type!==c.LPAREN)return!1;for(;e<this.tokens.length&&this.tokens[e].type!==c.RPAREN;)e++;return e>=this.tokens.length?!1:(e++,this.tokens[e]?.value==="=>")}};var Ft=1e6;function Dt(e){if(e.length>1e6)throw new Error(`Input too large: ${e.length} characters exceeds maximum of ${Ft}`)}function Je(e){return Dt(e),new qn(new Vn(e).tokenize()).parse()}var pe=()=>{throw Error("Unsupported or invalid Pine subset syntax")},jn=new Map([["or",1],["and",2],["==",3],["!=",3],[">",4],["<",4],[">=",4],["<=",4],["+",5],["-",5],["*",6],["/",6],["%",6]]),Se=e=>({type:"Identifier",name:e}),pt=(e,t)=>({type:"Literal",value:e,kind:t}),xt=/[ \t]+|\/\/[^\n]*|\n|[A-Za-z_][A-Za-z0-9_]*|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|"(?:[^"\\\n]|\\["\\])*"|'(?:[^'\\\n]|\\['\\])*'|#[0-9a-fA-F]{8}(?![0-9a-fA-F])|#[0-9a-fA-F]{6}(?![0-9a-fA-F])|=>|:=|\+=|-=|\*=|\/=|%=|==|!=|>=|<=|[()+*/%.,?=:<>\[\]-]/gy;function Gn(e){let t=0,l=!0,h=0,I=[];for(;t<e.length;){xt.lastIndex=t;let v=xt.exec(e);v||pe();let x=v[0];if(t=xt.lastIndex,/^[ \t]/.test(x)){l&&(h+=x.replace(/\t/g,"    ").length);continue}if(!x.startsWith("//")){if(x===`
`){I.push(x),l=!0,h=0;continue}l&&(h&&I.push("INDENT:"+h),l=!1),I.push(x),I.length>4096&&pe()}}return I}function Hn(e){let t=Gn(e),l=[],h=0,I=0,v=()=>t[h],x=()=>t[h++],j=S=>v()===S&&(++h,!0),V=S=>{j(S)||pe()},ge=[":=","+=","-=","*=","/=","%="],ee=S=>typeof S=="string"&&/^[A-Za-z_][A-Za-z0-9_]*$/.test(S)&&!["if","for","while","switch","var","varip","let","const","import","export","type","method","return","and","or","not","true","false","na"].includes(S);function ue(){let S=x();if(S==="("){let C=q();return V(")"),C}if(S==="["){let C=[];do C.push(q()),C.length>8&&pe();while(j(","));return V("]"),{type:"ArrayExpression",elements:C}}if(S==="switch"){let C=v()===`
`?null:q(),U=[];for(;v()===`
`&&t[h+1]==="INDENT:4";){x(),x();let A=v()==="=>"?null:q();V("=>"),U.push({type:"SwitchCase",test:A,consequent:q()}),U.length>16&&pe()}return U.length||pe(),{type:"SwitchExpression",...C?{discriminant:C}:{},cases:U}}if(["not","+","-"].includes(S))return{type:"UnaryExpression",operator:S,argument:q(7),prefix:!0};if(typeof S=="string"&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(S))return pt(S,"color");if(S==="true"||S==="false")return pt(S==="true","boolean");if(S==="na"&&v()!=="(")return pt(null,"na");if(S==="na"&&v()==="(")return Se(S);if(typeof S=="string"&&/^(?:\d|\.\d)/.test(S)){let C=Number(S);return Number.isFinite(C)||pe(),pt(C,"number")}if(typeof S=="string"&&/^["']/.test(S))return pt(S.slice(1,-1).replace(/\\(["'\\])/g,"$1"),"string");if(ee(S))return Se(S);pe()}function q(S=0){++I>40&&pe();let C=ue();for(;;){if(j(".")){let W=x();ee(W)||pe(),C={type:"MemberExpression",object:C,property:Se(W),computed:!1};continue}if(j("[")){let W=q();V("]"),C={type:"MemberExpression",object:C,property:W,computed:!0};continue}let U;if(C.type==="MemberExpression"&&!C.computed&&["array","matrix","map"].includes(C.object.name)&&C.property.name==="new"&&v()==="<"){x();let W=[],re=C.object.name==="map"?2:1;for(let fe=0;fe<re;fe++){fe&&V(",");let Z=x();["float","int","bool","string"].includes(Z)||pe(),W.push(Z)}V(">"),v()!=="("&&pe(),U=W.map(fe=>({type:"TypeAnnotation",name:fe}))}if(j("(")){let W=[];if(!j(")"))for(;;){if(ee(v())&&t[h+1]==="="){let re=Se(x());V("="),W.push({type:"AssignmentExpression",operator:"=",left:re,right:q()})}else W.push(q());if(j(")"))break;V(",")}C={type:"CallExpression",callee:C,arguments:W,...U?{typeArguments:U}:{}};continue}let A=v(),k=jn.get(A);if(k===void 0||k<S)break;x(),C={type:"BinaryExpression",operator:A,left:C,right:q(k+1)}}if(S===0&&j("?")){let U=q();V(":"),C={type:"ConditionalExpression",test:C,consequent:U,alternate:q()}}return I--,C}function be(S){if(S>16&&pe(),j("if")){let C=q(),U=Ne(S+4),A=null,k=h;return j(`
`)&&(S===0||j("INDENT:"+S))&&j("else")?A=Ne(S+4):h=k,{type:"IfStatement",test:C,consequent:U,...A?{alternate:A}:{}}}if(j("for")){let C;if(j("[")){let re=x();V(",");let fe=x();V("]"),(!ee(re)||!ee(fe)||re===fe)&&pe(),C=[Se(re),Se(fe)]}else{let re=x();ee(re)||pe(),C=Se(re)}if(j("in"))return{type:"ForInStatement",left:C,right:q(),body:Ne(S+4)};Array.isArray(C)&&pe();let U=C.name;V("=");let A=q();V("to");let k=q(),W=j("by")?q():null;return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:Se(U),right:A},test:{type:"BinaryExpression",operator:"<=",left:Se(U),right:k},...W?{update:W}:{},body:Ne(S+4)}}if(j("while"))return{type:"WhileStatement",test:q(),body:Ne(S+4)};pe()}function Ne(S,C=!1){S>16&&pe();let U=[];for(;v()===`
`&&t[h+1]==="INDENT:"+S;){x(),x();let A;if(["if","for","while"].includes(v())&&!C)A=be(S);else if(ee(v())&&ge.includes(t[h+1])){let k=x();A={type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:x(),left:Se(k),right:q()}}}else if(ee(v())&&t[h+1]==="="){let k=x();V("="),A={type:"VariableDeclaration",id:Se(k),init:q(),kind:"let"}}else{let k=q();!C&&(k.type!=="CallExpression"||!["array","table","line","box","label","strategy","runtime"].includes(k.callee?.object?.name))&&pe(),A={type:"ExpressionStatement",expression:k}}U.push(A),U.length>16&&pe()}return U.length||pe(),{type:"BlockStatement",body:U}}for(;h<t.length;)if(!j(`
`)){if(j("type")){let S=x();ee(S)||pe();let C=[];for(;v()===`
`&&t[h+1]==="INDENT:4";){x(),x();let U=x();["float","int","bool","string"].includes(U)||pe();let A=x();ee(A)||pe();let k=j("=")?q():null;C.push({type:"VariableDeclaration",id:Se(A),init:k,kind:"let",typeAnnotation:{type:"TypeAnnotation",name:U}}),C.length>8&&pe()}C.length||pe(),l.push({type:"TypeDefinition",name:S,fields:C})}else if(j("method")){let S=x();ee(S)||pe(),V("(");let C=x(),U=x();(!ee(C)||!ee(U))&&pe(),V(")"),V("=>"),V(`
`),V("INDENT:4");let A=q();l.push({type:"FunctionDeclaration",id:Se(S),params:[{...Se(U),typeAnnotation:{type:"TypeAnnotation",name:C}}],body:{type:"BlockStatement",body:[{type:"ExpressionStatement",expression:A}]},isMethod:!0})}else if(["if","for","while"].includes(v()))l.push(be(0));else if(j("[")){let S=[];do{let C=x();ee(C)||pe(),S.push(Se(C)),S.length>8&&pe()}while(j(","));V("]"),V("="),l.push({type:"VariableDeclaration",id:S,init:q(),kind:"let"})}else if(ee(v())&&ee(t[h+1])&&t[h+2]==="="){let S=x(),C=x();V("="),l.push({type:"VariableDeclaration",id:Se(C),init:q(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:S}})}else if(v()==="array"&&t[h+1]==="<"){x(),V("<");let S=x();["float","int","bool","string"].includes(S)||pe(),V(">");let C=x();ee(C)||pe(),V("="),l.push({type:"VariableDeclaration",id:Se(C),init:q(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:S}]}})}else if(["var","varip"].includes(v())){let S=x(),C;if(j("array")){V("<");let A=x();["float","int","bool","string"].includes(A)||pe(),V(">"),C={type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:A}]}}else ee(v())&&ee(t[h+1])&&(C={type:"TypeAnnotation",name:x()});let U=x();ee(U)||pe(),V("="),l.push({type:"VariableDeclaration",id:Se(U),init:q(),kind:S,...C?{typeAnnotation:C}:{}})}else if(ee(v())&&ge.includes(t[h+1])){let S=x(),C=x();l.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:C,left:Se(S),right:q()}})}else if(ee(v())&&t[h+1]==="="){let S=x();V("="),l.push({type:"VariableDeclaration",id:Se(S),init:q(),kind:"let"})}else{let S=h,C=[],U=null;if(ee(v())&&t[h+1]==="("){let A=x();x();let k=!0;if(!j(")"))for(;;){if(!ee(v())){k=!1;break}let W=x();if(ee(v())){if(!["float","int","bool","string"].includes(W)){k=!1;break}C.push({...Se(x()),typeAnnotation:{type:"TypeAnnotation",name:W}})}else C.push(Se(W));if(C.length>8){k=!1;break}if(j(")"))break;if(!j(",")){k=!1;break}}k&&j("=>")&&(U={type:"FunctionDeclaration",id:Se(A),params:C,body:v()===`
`?Ne(4,!0):q()})}if(U)l.push(U);else{h=S;let A=q();j(":=")?((A.type!=="MemberExpression"||A.computed)&&pe(),l.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:":=",left:A,right:q()}})):j("=>")?((A.type!=="CallExpression"||A.callee.type!=="Identifier"||A.arguments.some(k=>k.type!=="Identifier")||A.arguments.length>8)&&pe(),l.push({type:"FunctionDeclaration",id:A.callee,params:A.arguments,body:v()===`
`?Ne(4,!0):q()})):l.push({type:"ExpressionStatement",expression:A})}}h<t.length&&V(`
`),l.length>128&&pe()}return l}function lt(e,t){let l=I=>JSON.stringify(I,(v,x)=>["loc","start","end","raw"].includes(v)?void 0:x),h=I=>Array.isArray(I)?I.map(h):I&&typeof I=="object"?Object.fromEntries(Object.keys(I).filter(v=>!["loc","start","end","raw"].includes(v)).sort().map(v=>[v,h(I[v])])):I;l(h(Hn(e)))!==l(h(t.body))&&pe()}var Vt=/^[A-Za-z_][A-Za-z0-9_]{0,63}\/[A-Za-z_][A-Za-z0-9_]{0,63}\/[1-9][0-9]{0,8}$/;function Nt(e){return Array.isArray(e)&&e.length<=8&&new Set(e.map(t=>t?.id)).size===e.length&&e.every(t=>t&&typeof t=="object"&&Object.keys(t).length===2&&typeof t.id=="string"&&Vt.test(t.id)&&typeof t.source=="string"&&t.source.length>0&&t.source.length<=16384)&&e.reduce((t,l)=>t+l.source.length,0)<=32768}function dt(e){if(typeof e!="string"||e.length>16384)throw Error("Invalid Pine source size");let t=e.replace(/\r\n?/g,`
`).split(`
`),l=[],h=new Set;return{code:t.map(v=>{if(!/^\s*import\b/.test(v))return v;let x=/^import\s+([A-Za-z_][A-Za-z0-9_]*\/[A-Za-z_][A-Za-z0-9_]*\/[1-9][0-9]*)(?:\s+as\s+([A-Za-z_][A-Za-z0-9_]*))?\s*(?:\/\/.*)?$/.exec(v);if(!x||!Vt.test(x[1])||l.length>=8)throw Error("Invalid Pine import");let j=x[2]??x[1].split("/")[1];if(h.has(j))throw Error("Duplicate Pine library alias");return h.add(j),l.push({id:x[1],alias:j}),""}).join(`
`),imports:l}}function zt(e){let{code:t,imports:l}=dt(e.source.trimStart()),h=t.split(`
`);if(!/^\/\/@version=[56]\s*$/.test(h[0]))throw Error("Pine library version required");let I=h.findIndex((x,j)=>j>0&&!/^\s*(?:\/\/.*)?$/.test(x));if(I<0||!/^library\(\s*"[^"\\\n]{1,120}"\s*(?:,\s*overlay\s*=\s*(?:true|false)\s*)?\)\s*$/.test(h[I]))throw Error("Invalid Pine library declaration");h[I]='indicator("Library")';let v=new Set;for(let x=I+1;x<h.length;x++){if(!/^export\b/.test(h[x]))continue;let j=/^export\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(h[x]);if(!j||v.has(j[1]))throw Error("Invalid library export");v.add(j[1]),h[x]=h[x].replace(/^export\s+/,"")}if(!v.size)throw Error("Library has no supported exports");return{code:h.join(`
`),imports:l,exports:v}}var le=Number.isFinite,ft=["open","high","low","close","volume"],o=e=>{throw Error(e)},z=e=>e?.type==="Identifier"?e.name:null,Be=e=>e?.type==="MemberExpression"&&!e.computed?z(e.object)+"."+z(e.property):null,Ie=e=>z(e)||Be(e),me=e=>e?.type==="Literal"?e.value:o("Literal argument required"),Pe=e=>le(e)?e:NaN,ct=["float","int","bool","string"],Ue=(e,t)=>e==="float"?typeof t=="number":e==="int"?typeof t=="number"&&(Number.isNaN(t)||Number.isSafeInteger(t)):e==="bool"?typeof t=="boolean":e==="string"?typeof t=="string"&&t.length<=120:!1,Ce=(e,t)=>le(e)&&le(t),Ye={"+":(e,t)=>Ce(e,t)||typeof e=="string"&&typeof t=="string"&&(e+t).length<=120?e+t:NaN,"-":(e,t)=>Ce(e,t)?e-t:NaN,"*":(e,t)=>Ce(e,t)?e*t:NaN,"/":(e,t)=>Ce(e,t)&&t!==0?e/t:NaN,"%":(e,t)=>Ce(e,t)&&t!==0?e%t:NaN,">":(e,t)=>Ce(e,t)&&e>t,"<":(e,t)=>Ce(e,t)&&e<t,">=":(e,t)=>Ce(e,t)&&e>=t,"<=":(e,t)=>Ce(e,t)&&e<=t,"==":(e,t)=>(Ce(e,t)||typeof e=="boolean"&&typeof t=="boolean"||typeof e=="string"&&typeof t=="string")&&e===t,"!=":(e,t)=>(Ce(e,t)||typeof e=="boolean"&&typeof t=="boolean"||typeof e=="string"&&typeof t=="string")&&e!==t,and:(e,t)=>ke(e)&&ke(t),or:(e,t)=>ke(e)||ke(t)};function ke(e){return typeof e!="boolean"&&o("Boolean condition required"),e}function Ut(e){return(!Number.isInteger(e)||e<1||e>500)&&o("Length must be an integer between 1 and 500"),e}function Ze(e,t,l){let h=[],I=[],v=NaN;for(let x of e){if(le(x)){if(I.push(x),I.length>t&&I.shift(),l==="ema"&&le(v))v+=2/(t+1)*(x-v);else if(l==="rma"&&le(v))v+=(x-v)/t;else if(I.length===t){let j=I.reduce((V,ge)=>V+ge,0)/t;["sma","rma","ema"].includes(l)&&(v=j),l==="wma"&&(v=I.reduce((V,ge,ee)=>V+ge*(ee+1),0)/(t*(t+1)/2)),l==="stdev"&&(v=Math.sqrt(I.reduce((V,ge)=>V+(ge-j)**2,0)/t))}}h.push(v)}return h}var Kn=/^\/\/@version=(5|6)[ \t]*\n/;function nt(e,t,{interval:l,now:h=Date.now(),alertReplay:I=!1,contexts:v=[],symbol:x,libraries:j=[]}={}){(typeof e!="string"||e.length>16384||!Array.isArray(t)||t.length<1||t.length>2e3)&&o("Invalid input size"),Nt(j)||o("Invalid Pine library source pack");let V=e.replace(/\r\n?/g,`
`).trimStart().replace(/^(?:(?:[ \t]*\/\/(?![ \t]*@version\b)[^\n]*|[ \t]*)\n)+/,""),{code:ge,imports:ee}=dt(V),ue=Kn.exec(ge);(!ue||/^\s*\/\/\s*@version\b/m.test(ge.slice(ue[0].length)))&&o("Pine v5 or v6 required");let q=Je(ge);lt(ge,q),(q?.type!=="Program"||!q.body?.length||q.body.length>128)&&o("Invalid program");let be=q.body[0]?.expression;(be?.type!=="CallExpression"||z(be.callee)!=="indicator"||typeof me(be.arguments[0])!="string")&&o("Only indicator declarations are supported");let Ne=ue[1]==="6",S=new Set,C={line:50,box:50,label:50};for(let[i,a]of be.arguments.slice(1).entries()){if(a.type==="Literal"&&i===0&&typeof a.value=="string"){S.add("shorttitle");continue}if(a.type==="Literal"&&i===1&&typeof a.value=="boolean"){S.add("overlay");continue}let B=z(a.left);(a.type!=="AssignmentExpression"||a.operator!=="="||S.has(B))&&o("Unsupported indicator option");let _=me(a.right),F=/^max_(lines|boxes|labels)_count$/.exec(B);F?((!Number.isSafeInteger(_)||_<1||_>500)&&o("Drawing count limit"),C[{lines:"line",boxes:"box",labels:"label"}[F[1]]]=_):(!["overlay","dynamic_requests"].includes(B)||typeof _!="boolean")&&o("Unsupported indicator option"),S.add(B),B==="dynamic_requests"&&(Ne=_)}let U=t.length,A=i=>Array(U).fill(i),k=new Map;for(let i of ft)k.set(i,t.map(a=>Pe(a[i])));k.set("hl2",t.map(i=>(i.high+i.low)/2)),k.set("hlc3",t.map(i=>(i.high+i.low+i.close)/3)),k.set("ohlc4",t.map(i=>(i.open+i.high+i.low+i.close)/4)),k.set("bar_index",t.map((i,a)=>a)),k.set("time",t.map(i=>i.openTime));let W=i=>t.map((a,B)=>B?Math.max(a.high-a.low,Math.abs(a.high-t[B-1].close),Math.abs(a.low-t[B-1].close)):i?a.high-a.low:NaN),re=new Map,fe=[],Z=[],$=new Map,K=new Map,ne=new Map,J=new Map,Y=new Map,de=new Map,he=new Map,Re=0,Oe=new Map;function Fe(i,a=0,B={left:512}){(!i||a>24||--B.left<0)&&o("Context expression exceeds limit");let _=F=>Fe(F,a+1,B);if(i.type==="Identifier"&&[...ft,"hl2","hlc3","ohlc4","bar_index"].includes(i.name))return i.name;if(i.type==="Identifier"&&Oe.has(i.name))return"("+_(Oe.get(i.name))+")";if(i.type==="Literal"&&le(i.value)&&typeof i.value=="number")return String(i.value);if(i.type==="UnaryExpression"&&["+","-"].includes(i.operator))return"("+i.operator+_(i.argument)+")";if(i.type==="BinaryExpression"&&["+","-","*","/","%"].includes(i.operator))return"("+_(i.left)+i.operator+_(i.right)+")";if(i.type==="MemberExpression"&&i.computed&&Number.isInteger(me(i.property))&&i.property.value>=0&&i.property.value<=2e3)return"("+_(i.object)+")["+i.property.value+"]";if(i.type==="CallExpression"&&["ta.sma","ta.ema","ta.rma","ta.wma","ta.stdev","ta.rsi","ta.change","ta.atr","ta.roc","ta.cci","ta.highest","ta.lowest","ta.stoch","ta.vwma","ta.variance","ta.dev","ta.linreg","ta.mom","ta.cum","math.sum","math.abs","math.sqrt","math.log","math.min","math.max","math.avg","math.pow","nz"].includes(Ie(i.callee)))return Ie(i.callee)+"("+i.arguments.map(_).join(",")+")";o("Unsupported higher timeframe expression; use numeric OHLCV and supported TA")}function mt(i,a){(!Number.isSafeInteger(l)||l<=0||i<=l||i%l||t.some((R,L)=>R.openTime%l||L&&R.openTime!==t[L-1].openTime+l))&&o("Higher timeframe requires aligned continuous base bars and a larger divisible interval");let B=Fe(a),_=i+":"+B;if(re.has(_))return re.get(_);let F=null,M=[],w=[];for(let R of t){let L=R.openTime,O=Math.floor(L/i)*i;!F||F.openTime!==O?F={openTime:O,first:L,open:R.open,high:R.high,low:R.low,close:R.close,volume:R.volume}:(F.high=Math.max(F.high,R.high),F.low=Math.min(F.low,R.low),F.close=R.close,F.volume+=R.volume),F.first===O&&L+l===O+i&&L+l<=h&&M.push({...F}),w.push(M.length-1)}let P=M.length?nt("//@version="+ue[1]+`
indicator("Higher context")
plot(`+B+")",M,{interval:i,now:h}).plots[0].points.map(R=>R.value===null?NaN:R.value):[],g=w.map(R=>R<0?NaN:P[R]);return re.set(_,g),g}function rt(i,a,B){(!Number.isSafeInteger(l)||l<=0||a<l||a%l||t.some(O=>O.openTime%l))&&o("Unsupported external timeframe alignment");let _=v.filter(O=>O.symbol===i&&O.interval===a);_.length!==1&&o("External market context not supplied");let F=_[0].candles;(!Array.isArray(F)||!F.length||F.length>2e3||F.some((O,D)=>!Number.isSafeInteger(O.openTime)||O.openTime%a||D&&O.openTime!==F[D-1].openTime+a||ft.some(r=>!le(O[r]))))&&o("Invalid external market context");let M=Fe(B),w="external:"+JSON.stringify([i,a,M]);if(re.has(w))return re.get(w);let P=F.filter(O=>O.openTime+a<=h),g=P.length?nt("//@version="+ue[1]+`
indicator("External context")
plot(`+M+")",P,{interval:a,now:h}).plots[0].points.map(O=>O.value===null?NaN:O.value):[],R=-1,L=t.map(O=>{let D=Math.min(h,O.openTime+l);for(;R+1<P.length&&P[R+1].openTime+a<=D;)R++;return R<0||D>=P[R].openTime+2*a?NaN:g[R]});return re.set(w,L),L}function st(i,a,B){(!Number.isSafeInteger(l)||!Number.isSafeInteger(a)||a>=l||l%a||t.some(O=>O.openTime%l))&&o("Invalid lower timeframe alignment");let _=v.filter(O=>O.symbol===i&&O.interval===a);_.length!==1&&o("Lower timeframe context not supplied");let F=_[0].candles;(!Array.isArray(F)||!F.length||F.length>2e3||F.some((O,D)=>!Number.isSafeInteger(O.openTime)||O.openTime%a||D&&O.openTime!==F[D-1].openTime+a||ft.some(r=>!le(O[r]))))&&o("Invalid lower timeframe context");let M=Fe(B),w="lower:"+JSON.stringify([i,a,M]);if(re.has(w))return re.get(w);let P=F.filter(O=>O.openTime+a<=h),g=P.length?nt("//@version="+ue[1]+`
indicator("Lower context")
plot(`+M+")",P,{interval:a,now:h}).plots[0].points.map(O=>O.value===null?NaN:O.value):[],R=0,L=t.map(O=>{let D=Math.min(h,O.openTime+l),r=[];for(;R<P.length&&P[R].openTime<O.openTime;)R++;for(;R<P.length&&P[R].openTime+a<=D;)r.push(g[R++]),r.length>2e3&&o("Intrabar capacity exceeded");return r});return Re+=L.reduce((O,D)=>O+D.length,0),Re>262144&&o("Collection history budget exceeded"),re.set(w,L),L}let ze={1:6e4,5:3e5,15:9e5,30:18e5,60:36e5,240:144e5,D:864e5,"1D":864e5};function He(i,a){i.length!==3&&o("Only explicit lower timeframe requests supported");let B=We(i[0],"symbol"),_=We(i[1],"timeframe"),F=new Map;return B.map((M,w)=>{let P=M??x,g=_[w],R=ze[g],L=JSON.stringify([P,R]);return(!P||!Object.hasOwn(ze,g))&&o("Unknown lower timeframe context"),F.has(L)||(F.size>=4&&o("Context selector exceeds four contexts"),F.set(L,st(P,R,a))),F.get(L)[w]})}function We(i,a,B=0){if((B>12||!i)&&o("Context selector complexity exceeded"),a==="symbol"&&Be(i)==="syminfo.tickerid")return A(null);if(i.type==="Literal"&&typeof i.value=="string"&&i.value.length<=120&&i.value)return A(i.value);if(i.type==="Identifier"&&he.has(i.name)){let _=he.get(i.name);return _.kind!==a&&o("Wrong context input type"),A(_.value)}if(i.type==="ConditionalExpression"&&Ne){let _=se(i.test,{stateful:!1}),F=We(i.consequent,a,B+1),M=We(i.alternate,a,B+1);return _.map((w,P)=>ke(w)?F[P]:M[P])}o("Unsupported context selector")}let gt=0;function se(i,{stateful:a=!0,depth:B=0,scope:_=k,funcs:F=$,active:M=null}={}){(!i||++gt>512||B>32)&&o("Unsupported expression complexity");let w=(n,s=a,u=M)=>se(n,{stateful:s,depth:B+1,scope:_,funcs:F,active:u});if(i.type==="Literal"){if(i.kind==="na")return A(NaN);if(typeof i.value=="number"&&le(i.value)||typeof i.value=="boolean"||typeof i.value=="string"&&i.value.length<=120)return A(i.value);o("Unsupported literal")}if(i.type==="Identifier")return _.has(i.name)||o("Unknown identifier: "+i.name),_.get(i.name);if(i.type==="MemberExpression"&&!i.computed){let n=Y.get(z(i.object));if(n&&_===k){let u=n.fields.get(z(i.property));return u||o("Unknown object field"),u}let s=_.get(z(i.object)+"."+z(i.property));if(s)return s}if(Be(i)==="ta.tr")return a||o("Conditionally evaluated TA unsupported"),W(!1);if(i.type==="MemberExpression"&&i.computed){let n=me(i.property);(!Number.isInteger(n)||n<0||n>2e3)&&o("Only literal history offsets supported");let s=w(i.object,a,null);return s.map((u,d)=>d>=n?s[d-n]:NaN)}if(i.type==="UnaryExpression"){let n=w(i.argument);if(i.operator==="-")return n.map(s=>-Pe(s));if(i.operator==="+")return n.map(Pe);if(i.operator==="not")return n.map((s,u)=>M&&!M[u]?!1:!ke(s));o("Unsupported unary operator")}if(i.type==="BinaryExpression"){Object.hasOwn(Ye,i.operator)||o("Unsupported operator");let n=w(i.left),s=w(i.right,!["and","or"].includes(i.operator)&&a);return n.map((u,d)=>M&&!M[d]?NaN:Ye[i.operator](u,s[d]))}if(i.type==="SwitchExpression"){let n=i.discriminant?w(i.discriminant):null,s=i.cases;(!s.length||s.length>16||s.some((d,y)=>d.test===null&&y!==s.length-1))&&o("Invalid switch cases");let u=s.map(d=>({test:d.test?w(d.test,!1):null,value:w(d.consequent,!1)}));return Array.from({length:U},(d,y)=>{for(let E of u)if(!E.test||(n?Ye["=="](n[y],E.test[y]):ke(E.test[y])))return E.value[y];return NaN})}if(i.type==="ConditionalExpression"){let n=w(i.test),s=n.map((E,H)=>(!M||M[H])&&ke(E)),u=n.map((E,H)=>(!M||M[H])&&!ke(E)),d=w(i.consequent,!1,s),y=w(i.alternate,!1,u);return n.map((E,H)=>M&&!M[H]?NaN:s[H]?d[H]:y[H])}i.type!=="CallExpression"&&o("Unsupported expression "+i.type);let P=Ie(i.callee),g=i.arguments;if(i.callee?.type==="MemberExpression"&&!i.callee.computed&&Y.has(z(i.callee.object))){(_!==k||g.length)&&o("Unsupported object method arguments");let n=Y.get(z(i.callee.object)),s=de.get(n.type+"."+z(i.callee.property));s||o("Unknown numeric object method");let u=new Map(s.scope);for(let[d,y]of n.fields)u.set(s.receiver+"."+d,y);return se(s.body,{stateful:a,depth:B+1,scope:u,funcs:s.funcs,active:M})}if(F.has(P))return Le(F.get(P),g,{stateful:a,depth:B,scope:_,funcs:F,active:M},!1);if(P==="request.security"){let n=ze;(!a||_!==k||g.length!==3)&&o("Only explicit offline numeric contexts with default lookahead_off are supported");let s=We(g[0],"symbol"),u=We(g[1],"timeframe"),d=new Map;return s.map((y,E)=>{let H=u[E];Object.hasOwn(n,H)||o("Unsupported context timeframe");let N=JSON.stringify([y,H]);if(!d.has(N)){d.size>=4&&o("Context selector exceeds four contexts");let b=n[H];d.set(N,b<l?st(y??x,b,g[2]).map(te=>te.length?te.at(-1):NaN):y===null||y===x?b===l?(Fe(g[2]),w(g[2])):mt(b,g[2]):rt(y,b,g[2]))}return d.get(N)[E]})}let R=z(i.callee?.object),L=z(i.callee?.property);if(R&&K.has(_===k?R:_.get("@ref:"+R))&&["size","get","sum","avg","min","max","first","last"].includes(L))return se({type:"CallExpression",callee:{type:"MemberExpression",object:{type:"Identifier",name:"array"},property:{type:"Identifier",name:L},computed:!1},arguments:[{type:"Identifier",name:R},...g]},{stateful:a,depth:B+1,scope:_,funcs:F,active:M});if(P?.startsWith("map.")||P?.startsWith("matrix.")){a||o("Collection reads require unconditional evaluation");let n=ne.get(_===k?z(g[0]):_.get("@ref:"+z(g[0]))),[s,u]=P.split(".");if((!n||n.ns!==s)&&o("Unknown collection"),s==="map"){if(u==="size"&&g.length===1)return n.snapshots.map(y=>y.size);(!["get","contains"].includes(u)||g.length!==2)&&o("Unsupported map read");let d=w(g[1]);return d.some(y=>!Ue(n.keyType,y)||typeof y=="number"&&!le(y))&&o("Invalid map key"),n.snapshots.map((y,E)=>{let H=d[E];if(u==="contains")return y.has(H);if(y.has(H))return y.get(H);if(["float","int"].includes(n.valueType))return NaN;if(n.valueType==="bool"&&ue[1]==="6")return!1;o("Missing nonnumeric map value")})}if(u==="rows"&&g.length===1)return A(n.rows);if(u==="columns"&&g.length===1)return A(n.cols);if(u==="get"&&g.length===3){let d=w(g[1]),y=w(g[2]);return n.snapshots.map((E,H)=>{let N=d[H],b=y[H];return(!Number.isSafeInteger(N)||!Number.isSafeInteger(b)||N<0||N>=n.rows||b<0||b>=n.cols)&&o("Matrix index out of bounds"),E[N*n.cols+b]})}if(["sum","avg","min","max"].includes(u)&&g.length===1&&["float","int"].includes(n.valueType))return n.snapshots.map(d=>{let y=d.filter(le);if(!y.length)return NaN;if(u==="min"||u==="max")return Math[u](...y);let E=y.reduce((H,N)=>H+N,0);return u==="avg"?E/y.length:E});o("Unsupported matrix read")}if(P?.startsWith("array.")){!a&&!M&&o("Array reads require a conditional mask or unconditional evaluation");let n=K.get(_===k?z(g[0]):_.get("@ref:"+z(g[0]))),s=P.slice(6);n||o("Unknown array");let{snapshots:u,type:d}=n,y=s==="get"&&g.length===2?w(g[1]):null;return!y&&(g.length!==1||!["size","sum","avg","min","max","first","last"].includes(s))&&o("Unsupported numeric array read"),u.map((E,H)=>{if(M&&!M[H])return NaN;if(s==="size")return E.length;if(s==="get"){let b=y[H];return(!Number.isSafeInteger(b)||b<0||b>=E.length)&&o("Array index out of bounds"),E[b]}if(s==="first"||s==="last")return E.length||o("Empty array access"),s==="first"?E[0]:E.at(-1);["int","float"].includes(d)||o("Numeric array operation requires numeric elements");let N=E.filter(le);if(!N.length)return NaN;if(s==="sum"||s==="avg"){let b=N.reduce((te,oe)=>te+oe,0);return s==="sum"?b:b/N.length}return s==="min"?Math.min(...N):Math.max(...N)})}if(P==="str.tostring"&&g.length===1)return w(g[0]).map(n=>typeof n=="number"?le(n)?String(n):"NaN":String(n));if(P==="str.length"&&g.length===1)return w(g[0]).map((n,s)=>M&&!M[s]?NaN:(typeof n!="string"&&o("String required"),n.length));if(["int","float"].includes(P)&&g.length===1)return w(g[0]).map((n,s)=>M&&!M[s]?NaN:(typeof n!="number"&&o("Numeric cast requires number"),P==="int"?Math.trunc(n):n));if(P==="input.source"){let n=z(g[0]);if((![...ft,"hl2","hlc3","ohlc4"].includes(n)||g.length>2)&&o("Input source requires a built-in OHLCV source"),g.length===2){let u=g[1];typeof me(u.type==="AssignmentExpression"&&u.operator==="="&&z(u.left)==="title"?u.right:u)!="string"&&o("Invalid input source title")}return k.get(n)}if(["input.int","input.float","input.bool"].includes(P)){let n=me(g[0]);(P==="input.bool"?typeof n!="boolean":!le(n)||P==="input.int"&&!Number.isInteger(n))&&o("Invalid input default");let s=new Set;for(let u of g.slice(1)){if(u.type==="Literal"&&typeof u.value=="string"&&!s.has("title")){s.add("title");continue}(u.type!=="AssignmentExpression"||u.operator!=="=")&&o("Unsupported input option");let d=z(u.left),y=me(u.right);(s.has(d)||!["title","minval","maxval","step"].includes(d)||(d==="title"?typeof y!="string":!le(y)))&&o("Unsupported input option"),s.add(d),(d==="minval"&&n<y||d==="maxval"&&n>y||d==="step"&&y<=0)&&o("Invalid input range")}return A(n)}if(P==="na"&&g.length===1)return w(g[0]).map(n=>typeof n=="number"&&!le(n));if(P==="nz"&&(g.length===1||g.length===2)){let n=w(g[0]),s=g.length===2?w(g[1]):A(0);return n.map((u,d)=>le(u)?u:Pe(s[d]))}let O={abs:Math.abs,sqrt:Math.sqrt,log:Math.log,log10:Math.log10,exp:Math.exp,ceil:Math.ceil,floor:Math.floor,round:Math.round,sign:Math.sign,sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan};if(P?.startsWith("math.")&&Object.hasOwn(O,P.slice(5))&&g.length===1)return w(g[0]).map(n=>Pe(O[P.slice(5)](Pe(n))));if(["math.min","math.max","math.avg","math.pow"].includes(P)){(g.length<2||g.length>16||P==="math.pow"&&g.length!==2)&&o("Invalid math argument count");let n=g.map(s=>w(s));return Array.from({length:U},(s,u)=>{let d=n.map(y=>Pe(y[u]));return d.every(le)?Pe(P==="math.avg"?d.reduce((y,E)=>y+E,0)/d.length:Math[P.slice(5)](...d)):NaN})}(!P?.startsWith("ta.")&&P!=="math.sum"||!a)&&o("Unsupported or conditionally evaluated call: "+P);let D=P.slice(P==="math.sum"?5:3);if(["cross","crossover","crossunder"].includes(D)&&g.length===2){let n=w(g[0]),s=w(g[1]);return n.map((u,d)=>d>0&&Ce(u,s[d])&&Ce(n[d-1],s[d-1])&&(D!=="crossunder"&&u>s[d]&&n[d-1]<=s[d-1]||D!=="crossover"&&u<s[d]&&n[d-1]>=s[d-1]))}if(D==="barssince"&&g.length===1){let n=NaN;return w(g[0]).map(s=>(n=ke(s)?0:n+1,n))}if(D==="valuewhen"&&g.length===3){let n=me(g[2]);(!Number.isSafeInteger(n)||n<0||n>499)&&o("Valuewhen requires bounded literal occurrence");let s=w(g[0]),u=w(g[1]),d=[];return s.map((y,E)=>(ke(y)&&(d.push(Pe(u[E])),d.length>n+1&&d.shift()),d.length>n?d[d.length-1-n]:NaN))}function r(n){let s=w(n),u=Ut(s[0]);return s.every(d=>d===u)||o("Dynamic length unsupported"),u}if(D==="atr"&&g.length===1)return Ze(W(!0),r(g[0]),"rma");if(D==="tr"&&g.length===1){let n=me(g[0]);return typeof n!="boolean"&&o("True range requires literal boolean"),W(n)}if(D==="change"&&g.length===1){let n=w(g[0]);return n.map((s,u)=>u&&Ce(s,n[u-1])?s-n[u-1]:NaN)}if(D==="cum"&&g.length===1){let n=w(g[0]),s=0,u=n.findIndex(le);return u>=0&&n.slice(u).some(d=>!le(d))&&o("Cumulative source contains internal NA"),n.map(d=>le(d)?s+=d:NaN)}function f(n,s,u){let d=n.findIndex(le);return d>=0&&n.slice(d).some(y=>!le(y))&&o("Window source contains internal NA"),n.map((y,E)=>{if(E+1<s)return NaN;let H=n.slice(E+1-s,E+1);return H.every(le)?u(H,E):NaN})}if(D==="stoch"&&g.length===4){let n=w(g[0]),s=w(g[1]),u=w(g[2]),d=r(g[3]),y=f(s,d,H=>Math.max(...H)),E=f(u,d,H=>Math.min(...H));return n.some(H=>!le(H))&&o("Stochastic source contains NA"),n.map((H,N)=>Ce(y[N],E[N])&&y[N]!==E[N]?100*(H-E[N])/(y[N]-E[N]):NaN)}if(D==="linreg"&&g.length===3){let n=w(g[0]),s=r(g[1]),u=me(g[2]);(s<2||!Number.isSafeInteger(u)||Math.abs(u)>500)&&o("Invalid linear regression length or offset");let d=(s-1)/2,y=s*(s*s-1)/12;return f(n,s,E=>{let H=E.reduce((b,te)=>b+te,0)/s,N=E.reduce((b,te,oe)=>b+(oe-d)*(te-H),0)/y;return H+N*(s-1-u-d)})}if(["highest","lowest"].includes(D)&&g.length===1)return f(k.get(D==="highest"?"high":"low"),r(g[0]),n=>D==="highest"?Math.max(...n):Math.min(...n));(!["sma","ema","rma","wma","stdev","rsi","change","roc","cci","highest","lowest","sum","variance","dev","vwma","mom"].includes(D)||g.length!==2||D==="sum"&&P!=="math.sum")&&o("Unsupported TA function: "+P);let p=w(g[0]),m=r(g[1]);if(D==="sum")return f(p,m,n=>n.reduce((s,u)=>s+u,0));if(D==="variance"||D==="dev")return f(p,m,n=>{let s=n.reduce((u,d)=>u+d,0)/m;return n.reduce((u,d)=>u+(D==="variance"?(d-s)**2:Math.abs(d-s)),0)/m});if(D==="vwma")return f(p,m,(n,s)=>{let u=t.slice(s+1-m,s+1).map(y=>y.volume),d=u.reduce((y,E)=>y+E,0);return d>0?n.reduce((y,E,H)=>y+E*u[H],0)/d:NaN});if(D==="mom")return p.map((n,s)=>s>=m&&Ce(n,p[s-m])?n-p[s-m]:NaN);if(D==="change")return p.map((n,s)=>s>=m&&Ce(n,p[s-m])?n-p[s-m]:NaN);if(D==="roc")return p.map((n,s)=>s>=m&&Ce(n,p[s-m])&&p[s-m]!==0?100*(n/p[s-m]-1):NaN);if(D==="highest"||D==="lowest")return f(p,m,n=>D==="highest"?Math.max(...n):Math.min(...n));if(D==="cci")return f(p,m,n=>{let s=n.reduce((d,y)=>d+y,0)/m,u=n.reduce((d,y)=>d+Math.abs(y-s),0)/m;return u?(n.at(-1)-s)/(.015*u):NaN});if(D==="rsi"){let n=p.findIndex(le);n>=0&&p.slice(n).some(y=>!le(y))&&o("RSI source contains internal NA");let s=p.map((y,E)=>E&&Ce(y,p[E-1])?y-p[E-1]:NaN),u=Ze(s.map(y=>Math.max(y,0)),m,"rma"),d=Ze(s.map(y=>Math.max(-y,0)),m,"rma");return u.map((y,E)=>Ce(y,d[E])?d[E]===0?y===0?NaN:100:100-100/(1+y/d[E]):NaN)}return Ze(p,m,D)}let ve=[];function Le(i,a,B,_){a.length!==i.params.length&&o("Function argument count mismatch");let F=new Map(i.scope);i.params.forEach((g,R)=>{let L=a[R],O=z(L),D=B.scope.get("@ref:"+O)??(B.scope===k&&(K.has(O)||ne.has(O))?O:null);if(D)i.paramTypes?.[R]&&o("Scalar parameter cannot receive reference"),F.delete(g),F.set("@ref:"+g,D);else{let r=se(L,{...B,depth:B.depth+1});i.paramTypes?.[R]&&r.some(f=>!Ue(i.paramTypes[R],f))&&o("Function argument type mismatch"),F.set(g,r)}});let M=new Set(i.params),w={stateful:B.stateful,depth:B.depth+1,scope:F,funcs:i.funcs,active:B.active},P=i.body;if(P.type==="BlockStatement"){let g=P.body;(!g.length||g.length>16)&&o("Function block limit");for(let R of g.slice(0,-1)){let L=z(R.id);(R.type!=="VariableDeclaration"||R.kind!=="let"||R.typeAnnotation||!L||M.has(L)||ye.has(L))&&o("Only immutable local function declarations supported"),F.set(L,se(R.init,w)),M.add(L)}g.at(-1).type!=="ExpressionStatement"&&o("Function requires final expression"),P=g.at(-1).expression}return P.type==="ArrayExpression"?((!_||P.elements.length<2||P.elements.length>8)&&o("Function tuple must be destructured"),P.elements.map(g=>se(g,w))):(_&&o("Function did not return a tuple"),se(P,w))}let ye=new Set(["indicator","strategy","plot","hline","color","line","box","label","table","fill","position","barstate","runtime","str","int","float","alertcondition","na","nz","ta","math","input","request","syminfo","barmerge","array","map","matrix"]);function it(i,a,B){let _=z(i.id),F=i.init.arguments,M=i.kind==="var",w=Ie(i.init.callee),P=w==="array.new"?i.init.typeArguments?.[0]?.name:w.slice(10);(!_||k.has(_)||$.has(_)||K.has(_)||ne.has(_)||J.has(_)||Y.has(_)||he.has(_)||Me.has(_)||xe.has(_)||ye.has(_)||i.typeAnnotation&&(i.typeAnnotation.name!=="array"||i.typeAnnotation.arguments?.length!==1||i.typeAnnotation.arguments[0].name!==P)||K.size>=4||F.length>2)&&o("Invalid numeric array declaration"),(!ct.includes(P)||w==="array.new"&&i.init.typeArguments?.length!==1)&&o("Unsupported array element type");let g=F.length?me(F[0]):0;(!Number.isSafeInteger(g)||g<0||g>512)&&o("Array initial size exceeds limit");let R=F.length===2?se(F[1]):A(P==="bool"?!1:P==="string"?"":NaN);(R.some(p=>!Ue(P,p))||g&&F.length<2&&["bool","string"].includes(P))&&o("Array initial value requires explicit supported type");let L=[],O=new Set([_]),D=B;for(;D+1<a.length;){let p=a[D+1],m=p.type==="IfStatement";if(p.type==="VariableDeclaration"&&p.kind==="let"&&!p.typeAnnotation&&O.has(z(p.init))){let N=z(p.id);(!N||O.has(N)||k.has(N)||$.has(N)||K.has(N)||ne.has(N)||J.has(N)||Y.has(N)||he.has(N)||Me.has(N)||xe.has(N)||ye.has(N)||O.size>=8)&&o("Invalid array alias"),O.add(N),D++;continue}let n=m?p.consequent?.body?.[0]?.expression:p.expression,s=Ie(n?.callee),u=n?.arguments??[];if(!s?.startsWith("array.")||!O.has(z(u[0])))break;let d=null;if(m){let N=p.test,b=N?.left;(p.alternate||p.consequent.body.length!==1||N?.type!=="BinaryExpression"||![">",">=","<","<=","==","!="].includes(N.operator)||Ie(b?.callee)!=="array.size"||b.arguments.length!==1||!O.has(z(b.arguments[0])))&&o("Unsupported array mutation condition");let te=se(N.right);te.some(oe=>!Number.isSafeInteger(oe)||oe<0||oe>512)&&o("Array condition bound"),d=(oe,ie)=>Ye[N.operator](oe.length,te[ie])}let y=s.slice(6),E={push:2,unshift:2,pop:1,shift:1,clear:1,set:3,remove:2,insert:3,reverse:1};(!Object.hasOwn(E,y)||u.length!==E[y]||L.length>=16)&&o("Unsupported array mutation");let H=u.slice(1).map(N=>se(N));H.some((N,b)=>N.some(te=>!Ue(["set","remove","insert"].includes(y)&&b===0?"int":P,te)))&&o("Invalid array argument type"),L.push({kind:y,inputs:H,condition:d}),D++}let r=[],f=[];for(let p=0;p<U;p++){(!M||p===0)&&(r=Array(g).fill(R[p]));for(let{kind:m,inputs:n,condition:s}of L){if(s&&!s(r,p))continue;let u=n[0]?.[p],d=n[1]?.[p];["set","remove","insert"].includes(m)&&(!Number.isSafeInteger(u)||u<0||u>r.length||m!=="insert"&&u===r.length)&&o("Array index out of bounds"),(m==="pop"||m==="shift")&&!r.length&&o("Empty array access"),m==="push"?r.push(u):m==="unshift"?r.unshift(u):m==="pop"?r.pop():m==="shift"?r.shift():m==="clear"?r.length=0:m==="set"?r[u]=d:m==="remove"?r.splice(u,1):m==="insert"?r.splice(u,0,d):m==="reverse"&&r.reverse(),r.length>512&&o("Array capacity exceeded")}Re+=r.length,Re>262144&&o("Array history budget exceeded"),f.push(r.slice())}for(let p of O)K.set(p,{type:P,snapshots:f});return D}function yt(i,a,B){let _=z(i.id),F=i.init,M=Ie(F.callee).split(".")[0],w=F.arguments,P=F.typeArguments?.map(n=>n.name)??[],g=M==="map"?P[0]:null,R=P.at(-1);(!_||k.has(_)||$.has(_)||K.has(_)||ne.has(_)||J.has(_)||Y.has(_)||he.has(_)||Me.has(_)||xe.has(_)||ye.has(_)||i.typeAnnotation||ne.size>=4||P.length!==(M==="map"?2:1)||!ct.includes(R)||M==="map"&&!["int","string"].includes(g))&&o("Unsupported collection declaration");let L=0,O=0,D=null;M==="map"?w.length&&o("Map constructor takes no arguments"):((w.length<2||w.length>3)&&o("Matrix constructor requires dimensions"),L=me(w[0]),O=me(w[1]),(![L,O].every(n=>Number.isSafeInteger(n)&&n>=1&&n<=32)||L*O>512)&&o("Matrix shape exceeds limit"),D=w.length===3?se(w[2]):A(NaN),D.some(n=>!Ue(R,n))&&o("Invalid matrix element type"));let r=B,f=[];for(;r+1<a.length;){let n=a[r+1].expression,s=Ie(n?.callee),u=n?.arguments??[];if(!s?.startsWith(M+".")||z(u[0])!==_)break;let d=s.slice(M.length+1),y=M==="map"?{put:3,remove:2,clear:1}:{set:4,fill:2};(!Object.hasOwn(y,d)||u.length!==y[d]||f.length>=16)&&o("Unsupported collection mutation");let E=null,H;M==="map"&&d!=="clear"?(E=se(u[1]),E.some(N=>!Ue(g,N)||typeof N=="number"&&!le(N))&&o("Invalid map key"),H=u.slice(2).map(N=>se(N))):H=u.slice(1).map(N=>se(N)),H.some((N,b)=>N.some(te=>!Ue(M==="matrix"&&d==="set"&&b<2?"int":R,te)))&&o("Invalid collection argument type"),f.push({kind:d,key:E,inputs:H}),r++}let p,m=[];for(let n=0;n<U;n++){(i.kind!=="var"||n===0)&&(p=M==="map"?new Map:Array(L*O).fill(D[n]));for(let{kind:s,key:u,inputs:d}of f){let y=d[0]?.[n],E=d[1]?.[n],H=d[2]?.[n];M==="map"?(s==="put"?p.set(u[n],y):s==="remove"?p.delete(u[n]):p.clear(),p.size>512&&o("Map capacity exceeded")):s==="fill"?p.fill(y):((!Number.isSafeInteger(y)||!Number.isSafeInteger(E)||y<0||y>=L||E<0||E>=O)&&o("Matrix index out of bounds"),p[y*O+E]=H)}Re+=M==="map"?p.size:p.length,Re>262144&&o("Collection history budget exceeded"),m.push(M==="map"?new Map(p):p.slice())}return ne.set(_,{ns:M,rows:L,cols:O,snapshots:m,keyType:g,valueType:R}),r}function T(i){let a=i.id.map(z),B=i.init,_=Ie(B?.callee),F=B?.arguments??[];if((a.length<2||a.length>8||new Set(a.filter(L=>L!=="_")).size!==a.filter(L=>L!=="_").length||a.some(L=>!L||L!=="_"&&(k.has(L)||$.has(L)||K.has(L)||ne.has(L)||J.has(L)||Y.has(L)||he.has(L)||Me.has(L)||xe.has(L)||ye.has(L))))&&o("Invalid tuple declaration"),B.type==="CallExpression"&&$.has(_)){let L=Le($.get(_),F,{stateful:!0,depth:0,scope:k,funcs:$},!0);L.length!==a.length&&o("Tuple arity mismatch"),a.forEach((O,D)=>{O!=="_"&&k.set(O,L[D])});return}(a.length!==3||B.type!=="CallExpression"||!["ta.bb","ta.macd"].includes(_)||F.length!==(_==="ta.bb"?3:4))&&o("Unsupported tuple function");let M=se(F[0]),w=L=>{let O=se(L),D=Ut(O[0]);return O.some(r=>r!==D)&&o("Dynamic length unsupported"),D},P=w(F[1]),g=M.findIndex(le);g>=0&&M.slice(g).some(L=>!le(L))&&o("Tuple source contains internal NA");let R;if(_==="ta.bb"){let L=se(F[2]),O=L[0];(!le(O)||O<=0||O>100||L.some(f=>f!==O))&&o("Invalid Bollinger multiplier");let D=Ze(M,P,"sma"),r=Ze(M,P,"stdev");R=[D,D.map((f,p)=>f+O*r[p]),D.map((f,p)=>f-O*r[p])]}else{let L=w(F[2]),O=w(F[3]);L<=P&&o("MACD requires slow length above fast length");let D=Ze(M,P,"ema"),r=Ze(M,L,"ema"),f=D.map((m,n)=>m-r[n]),p=Ze(f,O,"ema");R=[f,p,f.map((m,n)=>m-p[n])]}a.forEach((L,O)=>{L!=="_"&&k.set(L,R[O])})}function X(i,a){let B=new Map;for(let r of i){let f=z(r.id),p=["var","varip"].includes(r.kind),m=r.init?.kind==="na"&&p&&r.typeAnnotation?.name==="float",n=m?NaN:me(r.init);r.kind==="varip"&&(!Number.isSafeInteger(l)||t.some(s=>s.openTime+l>h))&&o("varip requires elapsed historical bars; intrabar state unavailable"),(!f||B.has(f)||k.has(f)||$.has(f)||K.has(f)||ne.has(f)||J.has(f)||Y.has(f)||he.has(f)||Me.has(f)||xe.has(f)||ye.has(f)||!le(n)&&!m||r.typeAnnotation&&!["float","int"].includes(r.typeAnnotation.name)||r.typeAnnotation?.name==="int"&&!Number.isSafeInteger(n))&&o("Invalid numeric accumulator"),B.set(f,{persistent:p,init:n,integer:r.typeAnnotation?.name==="int"})}let _=0,F=new Set,M=new Set;function w(r,f=0){if((!r||++_>128||f>24)&&o("Accumulator expression exceeds limit"),r.type==="Identifier"&&B.has(r.name))return(p,m)=>m.get(r.name);if(r.type==="Identifier"&&(F.has(r.name)||M.has(r.name)))return(p,m,n)=>n.get(r.name);if(r.type==="Identifier"&&k.has(r.name)){let p=k.get(r.name);return m=>p[m]}if(r.type==="Literal"&&(le(r.value)||typeof r.value=="boolean"))return()=>r.value;if(r.type==="Literal"&&r.kind==="na")return()=>NaN;if(r.type==="MemberExpression"&&r.computed){let p=z(r.object),m=F.has(z(r.property)),n=m?null:me(r.property);if(!m&&(!Number.isInteger(n)||n<0||n>2e3)&&o("Invalid accumulator history"),B.has(p))return(!B.get(p).persistent||m||n<1)&&o("Only positive literal persistent-state history supported"),(u,d,y,E)=>u>=n?E.get(p)[u-n]:NaN;k.has(p)||o("Unknown history series");let s=k.get(p);return(u,d,y)=>{let E=m?y.get(z(r.property)):n;return(!Number.isSafeInteger(E)||E<0||E>2e3)&&o("Invalid history offset"),u>=E?s[u-E]:NaN}}if(r.type==="BinaryExpression"&&Object.hasOwn(Ye,r.operator)){let p=w(r.left,f+1),m=w(r.right,f+1);return(n,s,u,d)=>Ye[r.operator](p(n,s,u,d),m(n,s,u,d))}if(r.type==="ConditionalExpression"){let p=w(r.test,f+1),m=w(r.consequent,f+1),n=w(r.alternate,f+1);return(s,u,d,y)=>ke(p(s,u,d,y))?m(s,u,d,y):n(s,u,d,y)}if(r.type==="UnaryExpression"&&["-","+","not"].includes(r.operator)){let p=w(r.argument,f+1);return(m,n,s,u)=>{let d=p(m,n,s,u);return r.operator==="not"?!ke(d):r.operator==="-"?-Pe(d):Pe(d)}}if(r.type==="CallExpression"&&z(r.callee)==="na"&&r.arguments.length===1){let p=w(r.arguments[0],f+1);return(m,n,s,u)=>{let d=p(m,n,s,u);return typeof d=="number"&&!le(d)}}if(r.type==="CallExpression"&&z(r.callee)==="nz"&&[1,2].includes(r.arguments.length)){let p=w(r.arguments[0],f+1),m=r.arguments.length===2?w(r.arguments[1],f+1):()=>0;return(n,s,u,d)=>{let y=p(n,s,u,d);return le(y)?y:Pe(m(n,s,u,d))}}o("Unsupported accumulator expression")}function P(r){let f=r?.expression,p=z(f?.left);(f?.type!=="AssignmentExpression"||![":=","+=","-=","*=","/=","%="].includes(f.operator)||!B.has(p))&&o("Accumulator assignment must target a declared state variable");let m=w(f.right);return(n,s,u,d)=>{let y=m(n,s,u,d),E=f.operator===":="?y:Ye[f.operator[0]](s.get(p),y);return(typeof E!="number"||B.get(p).integer&&!Number.isSafeInteger(E))&&o("Invalid accumulator value"),s.set(p,E),s}}function g(r,f){(r?.type!=="BlockStatement"||!r.body.length||r.body.length>16)&&o("Invalid accumulator block");let p=[],m=[];for(let n of r.body)if(n.type==="VariableDeclaration"){let s=z(n.id);(!s||B.has(s)||k.has(s)||F.has(s)||M.has(s)||ye.has(s)||n.kind!=="let"||n.typeAnnotation)&&o("Unsupported local state binding");let u=w(n.init);M.add(s),p.push(s),m.push((d,y,E,H)=>(E.set(s,u(d,y,E,H)),y))}else m.push(R(n,f+1));return p.forEach(n=>M.delete(n)),(n,s,u,d,y)=>{for(let E of m)s=E(n,s,u,d,y);return p.forEach(E=>u.delete(E)),s}}function R(r,f=0){if((!r||f>4||++_>128)&&o("Accumulator control complexity exceeded"),r.type==="ExpressionStatement")return P(r);if(r.type==="IfStatement"){let p=w(r.test),m=g(r.consequent,f),n=r.alternate?g(r.alternate,f):(s,u)=>u;return(s,u,d,y,E)=>ke(p(s,u,d,y))?m(s,u,d,y,E):n(s,u,d,y,E)}if(r.type==="ForInStatement"){let p=Array.isArray(r.left)?r.left.map(z):[z(r.left)],m=K.get(z(r.right));(!m||p.some(s=>!s||B.has(s)||k.has(s)||$.has(s)||ye.has(s)||F.has(s)||M.has(s))||new Set(p).size!==p.length)&&o("Unsupported array traversal"),p.forEach(s=>F.add(s));let n=g(r.body,f);return p.forEach(s=>F.delete(s)),(s,u,d,y,E)=>{let H=m.snapshots[s];for(let N=0;N<H.length;N++)--E.left<0&&o("Loop iteration budget exceeded"),p.length===2&&d.set(p[0],N),d.set(p.at(-1),H[N]),u=n(s,u,d,y,E);return p.forEach(N=>d.delete(N)),u}}if(r.type==="ForStatement"){let p=z(r.init.left),m=me(r.init.right),n=me(r.test.right),s=r.update?me(r.update):1;(!p||B.has(p)||k.has(p)||$.has(p)||ye.has(p)||F.has(p)||z(r.test.left)!==p||r.test.operator!=="<="||![m,n,s].every(Number.isSafeInteger)||m<0||n<0||Math.max(m,n)>499||s<1||s>500||Math.floor(Math.abs(n-m)/s)+1>128)&&o("Only bounded literal for loops supported"),F.add(p);let u=g(r.body,f);F.delete(p);let d=m<=n?1:-1;return(y,E,H,N,b)=>{for(let te=m;d>0?te<=n:te>=n;te+=d*s)--b.left<0&&o("Loop iteration budget exceeded"),H.set(p,te),E=u(y,E,H,N,b);return H.delete(p),E}}if(r.type==="WhileStatement"){let p=w(r.test),m=g(r.body,f);return(n,s,u,d,y)=>{for(;ke(p(n,s,u,d));)--y.left<0&&o("Loop iteration budget exceeded"),s=m(n,s,u,d,y);return s}}o("Unsupported accumulator statement")}(!a.length||a.length>16)&&o("Accumulator requires assignments");let L=a.map(r=>R(r)),O=new Map([...B.keys()].map(r=>[r,[]])),D=new Map;for(let r=0;r<U;r++){for(let[m,n]of B)(r===0||!n.persistent)&&D.set(m,n.init);let f=new Map,p={left:128};for(let m of L)m(r,D,f,O,p);for(let[m,n]of O)n.push(D.get(m))}for(let[r,f]of O)k.set(r,f)}let ce={aqua:"#00BCD4",black:"#363A45",blue:"#2196F3",fuchsia:"#E040FB",gray:"#787B86",green:"#4CAF50",lime:"#00E676",maroon:"#880E4F",navy:"#311B92",olive:"#808000",orange:"#FF9800",purple:"#9C27B0",red:"#F23645",silver:"#B2B5BE",teal:"#089981",white:"#FFFFFF",yellow:"#FFEB3B"};function G(i){if(i?.kind==="color"&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(i.value))return i.value;let a=Be(i)?.split(".");if(a?.[0]==="color"&&Object.hasOwn(ce,a[1]))return ce[a[1]];if(i.type==="CallExpression"&&Ie(i.callee)==="color.new"&&i.arguments.length===2){let B=G(i.arguments[0]),_=me(i.arguments[1]);return(B.length!==7||!le(_)||_<0||_>100)&&o("Invalid plot transparency"),B+Math.round(255*(1-_/100)).toString(16).padStart(2,"0")}o("Unsupported static plot color")}function ae(i){if(i.type==="ConditionalExpression"){let a=se(i.test,{stateful:!1}),B=ae(i.consequent),_=ae(i.alternate);return a.map((F,M)=>ke(F)?B[M]:_[M])}return i.kind==="na"?A(null):A(G(i))}let Ae=[],qe=[],xe=new Map,Me=new Set,at=new Map(j.map(i=>[i.id,i])),Xe=new Map,we=new Set;function Qe(i){if(Xe.has(i))return Xe.get(i);(we.has(i)||we.size>=8)&&o("Cyclic Pine library dependency");let a=at.get(i);a||o("Pine library source missing: "+i),we.add(i);let{code:B,imports:_,exports:F}=zt(a),M=Je(B);lt(B,M),(!M.body.length||M.body.length>17||M.body.slice(1).some(R=>R.type!=="FunctionDeclaration"||R.isMethod))&&o("Only pure function libraries supported");let w=new Map,P=new Set;for(let R of _){(ye.has(R.alias)||k.has(R.alias)||P.has(R.alias))&&o("Reserved Pine library alias"),P.add(R.alias);for(let[L,O]of Qe(R.id))w.set(R.alias+"."+L,O)}for(let R of M.body.slice(1)){let L=z(R.id),O=R.params.map(z),D=R.params.map(r=>r.typeAnnotation?.name??null);(!L||w.has(L)||P.has(L)||ye.has(L)||k.has(L)||new Set(O).size!==O.length||O.some(r=>!r||ye.has(r)||P.has(r))||D.some(r=>r!==null&&!ct.includes(r)))&&o("Invalid library function"),w.set(L,{params:O,paramTypes:D,body:R.body,scope:new Map,funcs:new Map(w)})}let g=new Map;for(let R of F)w.has(R)||o("Missing library export"),g.set(R,w.get(R));return we.delete(i),Xe.set(i,g),g}for(let i of ee){(ye.has(i.alias)||k.has(i.alias))&&o("Reserved Pine library alias"),ye.add(i.alias);for(let[a,B]of Qe(i.id))$.set(i.alias+"."+a,B)}function bt(i,a){let B=new Map;for(let _ of i){let F=z(_.left);(_.type!=="AssignmentExpression"||_.operator!=="="||!a.includes(F)||B.has(F))&&o("Unsupported drawing option"),B.set(F,_.right)}return B}function et(i,a,B,_,F=null){let M=Ie(i.callee).split(".")[0],w=i.arguments;if(a&&(Me.has(a)||k.has(a)||$.has(a)||K.has(a)||ne.has(a)||J.has(a)||Y.has(a)||he.has(a)||xe.has(a)||ye.has(a))&&o("Duplicate drawing ID"),a&&Me.add(a),M==="table"){F&&o("Conditional table constructor unsupported"),(!a||!B||w.length!==3)&&o("Table requires named persistent constructor");let N=Be(w[0])?.split(".")[1],b=me(w[1]),te=me(w[2]);(Be(w[0])?.split(".")[0]!=="position"||!["top_left","top_center","top_right","middle_left","middle_center","middle_right","bottom_left","bottom_center","bottom_right"].includes(N)||![b,te].every(_e=>Number.isSafeInteger(_e)&&_e>=1&&_e<=8))&&o("Unsupported table shape or position");let oe=q.body[_+1];(oe?.type!=="IfStatement"||Be(oe.test)!=="barstate.islast"||oe.alternate)&&o("Table cells require final-bar block");let ie=[],Ee=[];for(let _e of oe.consequent.body){let Te=_e.expression,$e=Te?.arguments??[],Ge=Ie(Te?.callee);z($e[0])!==a&&o("Unknown table handle");let ot=De=>De.map((je,Ke)=>{let Ve=me(je);return(!Number.isSafeInteger(Ve)||Ve<0||Ve>=(Ke%2===0?b:te))&&o("Table index out of bounds"),Ve});if(Ge==="table.cell"&&$e.length>=4){let[De,je]=ot($e.slice(1,3)),Ke=se($e[3]).at(-1),Ve=bt($e.slice(4),["text_color","bgcolor"]);(typeof Ke!="string"||Ke.length>120)&&o("Invalid table text");let tt={col:De,row:je,text:Ke,color:Ve.has("text_color")?G(Ve.get("text_color")):"#FFFFFF",background:Ve.has("bgcolor")?G(Ve.get("bgcolor")):"#363A45"},wt=ie.findIndex(St=>St.col===De&&St.row===je);wt>=0?ie[wt]=tt:ie.push(tt)}else if(Ge==="table.merge_cells"&&$e.length===5){let[De,je,Ke,Ve]=ot($e.slice(1));(Ke<De||Ve<je||Ee.some(tt=>!(Ke<tt.col||De>tt.endCol||Ve<tt.row||je>tt.endRow)))&&o("Invalid table merge"),Ee.push({col:De,row:je,endCol:Ke,endRow:Ve})}else o("Unsupported table operation")}return Ae.filter(_e=>_e.kind==="table").length>=4&&o("Table count limit"),Ae.push({kind:M,position:N,cols:b,rows:te,cells:ie,merges:Ee}),_+1}let P=M==="label"?3:4;w.length<P&&o("Drawing requires explicit coordinates");let g=w.slice(0,M==="label"?2:4).map(N=>se(N)),R=bt(w.slice(P),M==="line"?["color","width","style","extend","xloc"]:M==="box"?["border_color","border_width","bgcolor","xloc"]:["color","textcolor","xloc"]),L=N=>{let b=R.has(N)?me(R.get(N)):1;return(!Number.isInteger(b)||b<1||b>4)&&o("Invalid drawing width"),b},O=(N,b)=>R.has(N)?ae(R.get(N)):A(b),D=R.has("extend")?Be(R.get("extend")):"extend.none",r=R.has("xloc")?Be(R.get("xloc")):"xloc.bar_index";(!["extend.none","extend.left","extend.right","extend.both"].includes(D)||!["xloc.bar_index","xloc.bar_time"].includes(r))&&o("Unsupported drawing coordinates");let f=R.has("style")?Be(R.get("style")):"line.style_solid";["line.style_solid","line.style_dashed","line.style_dotted"].includes(f)||o("Unsupported line style");let p=M==="label"?se(w[2]):null;M==="label"&&p.some(N=>typeof N!="string"||N.length>120)&&o("Invalid label text");let m=[];for(;a&&_+1<q.body.length;){let N=q.body[_+1],b=N.type==="IfStatement",te=b?N.consequent?.body?.[0]?.expression:N.expression,oe=Ie(te?.callee),ie=te?.arguments??[],Ee=oe?.startsWith(a+"."),_e=oe?.startsWith(M+".")&&z(ie[0])===a;if(!Ee&&!_e)break;b&&(N.alternate||N.consequent.body.length!==1)&&o("Unsupported conditional drawing operation");let Te=b?se(N.test,{stateful:!1}).map(ke):null,$e=oe.split(".")[1],Ge=Ee?ie:ie.slice(1),ot=M==="line"?{set_x1:[0],set_y1:[1],set_x2:[2],set_y2:[3],set_xy1:[0,1],set_xy2:[2,3]}:M==="box"?{set_left:[0],set_top:[1],set_right:[2],set_bottom:[3]}:{set_x:[0],set_y:[1],set_xy:[0,1]};if(Object.hasOwn(ot,$e)&&Ge.length===ot[$e].length)m.push({active:Te,fields:ot[$e],series:Ge.map(De=>se(De))});else if($e==="set_color"&&M!=="box"&&Ge.length===1)m.push({active:Te,color:ae(Ge[0])});else if($e==="set_text"&&M==="label"&&Ge.length===1){let De=se(Ge[0]);De.some(je=>typeof je!="string"||je.length>120)&&o("Invalid label text"),m.push({active:Te,text:De})}else $e==="delete"&&!Ge.length?m.push({active:Te,delete:!0}):o("Unsupported drawing operation");m.length>16&&o("Drawing operation limit"),_++}let n=C[M],s=[],u=O(M==="box"?"border_color":"color","#2196F3"),d=O("bgcolor","#2196F333"),y=O("textcolor","#FFFFFF"),E;for(let N=0;N<U;N++)if(!(F&&!F[N])){(!B||N===0)&&(E={kind:M,createdBar:N,anchor:t[0].openTime,coords:g.map(b=>b[N]),xloc:r.slice(5),color:u[N],width:L(M==="box"?"border_width":"width"),...M==="box"?{background:d[N]}:M==="label"?{text:p[N],textColor:y[N]}:{extend:D.slice(7),dash:f==="line.style_dotted"?[1,3]:f==="line.style_dashed"?[4,4]:[]}});for(let b of m)if(!(b.active&&!b.active[N])){if(b.delete){E.deleted=!0;continue}E.deleted&&o("Drawing update after deletion"),b.fields&&b.fields.forEach((te,oe)=>E.coords[te]=b.series[oe][N]),b.color&&(E.color=b.color[N]),b.text!==void 0&&(E.text=b.text[N])}(!B||N===U-1)&&!E.deleted&&E.coords.every(le)&&(E.coords.some((b,te)=>te%2===0&&(!Number.isSafeInteger(b)||(r==="xloc.bar_time"?b<0||b>864e13:b<-1e4||b>N+500)))&&o("Drawing coordinate out of bounds"),s.push({...E,coords:E.coords.slice()}),s.length>n&&s.shift())}Ae.push(...s);let H=Ae.filter(N=>N.kind===M).sort((N,b)=>N.createdBar-b.createdBar);for(let N of H.slice(0,Math.max(0,H.length-n)))Ae.splice(Ae.indexOf(N),1);return _}for(let i=1;i<q.body.length;i++){let a=q.body[i],B=a.type==="VariableDeclaration"?z(a.id):null,_=a.type==="VariableDeclaration"?a.init:a.expression,F=Ie(_?.callee);if(a.type==="IfStatement"&&!a.alternate&&a.consequent.body.length===1&&Ie(a.consequent.body[0].expression?.callee)==="runtime.error"){let r=a.consequent.body[0].expression.arguments;(r.length!==1||typeof me(r[0])!="string"||r[0].value.length>120)&&o("Unsupported runtime error"),se(a.test,{stateful:!1}).some(ke)&&o(r[0].value);continue}if(a.type==="IfStatement"&&!a.alternate&&a.consequent.body.every(r=>["line.new","box.new","label.new"].includes(Ie(r.expression?.callee)))){I&&o("Drawing unavailable in alert replay");let r=se(a.test,{stateful:!1}).map(ke);for(let f of a.consequent.body)et(f.expression,null,!1,i,r);continue}if(["line.new","box.new","label.new","table.new"].includes(F)){(I||a.type==="VariableDeclaration"&&(!B||a.typeAnnotation||!["var","let"].includes(a.kind)))&&o("Unsupported drawing declaration"),i=et(_,B,a.kind==="var",i);continue}if(F==="fill"&&a.type==="ExpressionStatement"){(I||_.arguments.length!==3||qe.length>=12)&&o("Unsupported fill");let r=xe.get(z(_.arguments[0])),f=xe.get(z(_.arguments[1]));(r===void 0||f===void 0||r===f||ve[r].plotKind!==ve[f].plotKind)&&o("Fill requires matching plot handles"),qe.push({a:r,b:f,color:G(_.arguments[2])});continue}let M=null;if(a.type==="VariableDeclaration"&&["plot","hline"].includes(F)&&((!B||a.kind!=="let"||a.typeAnnotation||k.has(B)||$.has(B)||K.has(B)||ne.has(B)||J.has(B)||Y.has(B)||he.has(B)||Me.has(B)||xe.has(B)||ye.has(B))&&o("Invalid plot handle"),M=B,a={type:"ExpressionStatement",expression:_}),a.type==="VariableDeclaration"&&F==="array.from"){let r=B,f=_.arguments;(!r||a.kind!=="let"||a.typeAnnotation||!f.length||f.length>512||k.has(r)||$.has(r)||K.has(r)||ne.has(r)||J.has(r)||Y.has(r)||he.has(r)||Me.has(r)||xe.has(r)||ye.has(r))&&o("Invalid array.from declaration");let p=f.map(n=>se(n)),m=ct.find(n=>p.every(s=>s.every(u=>Ue(n,u))));m||o("Array values must share a supported scalar type"),Re+=U*f.length,Re>262144&&o("Collection history budget exceeded"),K.set(r,{type:m,snapshots:Array.from({length:U},(n,s)=>p.map(u=>u[s]))});continue}if(a.type==="VariableDeclaration"&&F==="request.security_lower_tf"){(a.kind!=="let"||_.arguments.length!==3)&&o("Lower timeframe arrays require ordinary declaration");let r=Array.isArray(a.id),f=r?a.id.map(z):[B],p=_.arguments[2],m=r&&p?.type==="ArrayExpression"?p.elements:[p];(f.length!==m.length||f.length>8||new Set(f).size!==f.length||a.typeAnnotation&&(a.typeAnnotation.name!=="array"||a.typeAnnotation.arguments?.[0]?.name!=="float"))&&o("Invalid lower timeframe array declaration");for(let n=0;n<f.length;n++){let s=f[n];(!s||k.has(s)||$.has(s)||K.has(s)||ne.has(s)||J.has(s)||Y.has(s)||he.has(s)||Me.has(s)||xe.has(s)||ye.has(s))&&o("Duplicate lower timeframe array"),K.set(s,{type:"float",snapshots:He(_.arguments,m[n])})}continue}if(a.type==="VariableDeclaration"&&["input.symbol","input.timeframe"].includes(Ie(a.init?.callee))){let r=z(a.id),f=a.init.arguments,p=Ie(a.init.callee).slice(6);(a.kind!=="let"||a.typeAnnotation||!r||k.has(r)||$.has(r)||K.has(r)||ne.has(r)||J.has(r)||Y.has(r)||he.has(r)||Me.has(r)||xe.has(r)||ye.has(r)||f.length<1||f.length>2)&&o("Unsupported context input declaration");let m=me(f[0]);if((typeof m!="string"||!m||m.length>120)&&o("Context input requires nonempty string default"),f.length===2){let n=f[1];typeof me(n.type==="AssignmentExpression"&&n.operator==="="&&z(n.left)==="title"?n.right:n)!="string"&&o("Invalid context input title")}he.set(r,{kind:p,value:m});continue}if(a.type==="TypeDefinition"){let r=a.name;(!r||k.has(r)||$.has(r)||K.has(r)||ne.has(r)||J.has(r)||Y.has(r)||he.has(r)||Me.has(r)||xe.has(r)||ye.has(r)||J.size>=8)&&o("Invalid numeric object type");let f=new Map;for(let p of a.fields){let m=z(p.id),n=p.typeAnnotation?.name,s=p.init===null?["bool","string"].includes(n)?void 0:NaN:p.init.kind==="na"?NaN:me(p.init);(!m||f.has(m)||!ct.includes(n)||s!==void 0&&!Ue(n,s))&&o("Unsupported object field"),f.set(m,{kind:n,defaultValue:s})}J.set(r,f);continue}if(a.type==="FunctionDeclaration"&&a.isMethod){let r=z(a.id),f=a.params[0],p=f?.typeAnnotation?.name,m=z(f),n=p+"."+r;(!r||!J.has(p)||!m||a.params.length!==1||de.has(n)||de.size>=16||a.body?.body?.length!==1)&&o("Unsupported numeric object method"),de.set(n,{receiver:m,body:a.body.body[0].expression,scope:new Map(k),funcs:new Map($)});continue}if(a.type==="VariableDeclaration"&&a.init?.type==="CallExpression"&&a.init.callee?.type==="MemberExpression"&&J.has(z(a.init.callee.object))){let H=function(b,te=0){(!b||te>24||++E>128)&&o("Object mutation complexity");let oe=ie=>H(ie,te+1);if(b.type==="MemberExpression"&&!b.computed&&d.has(z(b.object))&&p.has(z(b.property))){let ie=z(b.property);return(Ee,_e)=>_e.get(ie)}if(b.type==="Identifier"&&k.has(b.name)){let ie=k.get(b.name);return Ee=>ie[Ee]}if(b.type==="Literal"){let ie=b.kind==="na"?NaN:b.value;return()=>ie}if(b.type==="BinaryExpression"&&Object.hasOwn(Ye,b.operator)){let ie=oe(b.left),Ee=oe(b.right);return(_e,Te)=>Ye[b.operator](ie(_e,Te),Ee(_e,Te))}if(b.type==="ConditionalExpression"){let ie=oe(b.test),Ee=oe(b.consequent),_e=oe(b.alternate);return(Te,$e)=>ke(ie(Te,$e))?Ee(Te,$e):_e(Te,$e)}if(b.type==="UnaryExpression"&&["+","-","not"].includes(b.operator)){let ie=oe(b.argument);return(Ee,_e)=>b.operator==="not"?!ke(ie(Ee,_e)):b.operator==="-"?-Pe(ie(Ee,_e)):Pe(ie(Ee,_e))}if(b.type==="CallExpression"&&z(b.callee)==="na"&&b.arguments.length===1){let ie=oe(b.arguments[0]);return(Ee,_e)=>typeof ie(Ee,_e)=="number"&&!le(ie(Ee,_e))}if(b.type==="CallExpression"&&z(b.callee)==="nz"&&[1,2].includes(b.arguments.length)){let ie=oe(b.arguments[0]),Ee=b.arguments.length===2?oe(b.arguments[1]):()=>0;return(_e,Te)=>le(ie(_e,Te))?ie(_e,Te):Pe(Ee(_e,Te))}o("Unsupported object field mutation expression")},r=z(a.init.callee.object),f=z(a.id),p=J.get(r),m=a.init.arguments;(!["var","let"].includes(a.kind)||a.typeAnnotation&&a.typeAnnotation.name!==r||z(a.init.callee.property)!=="new"||!f||k.has(f)||$.has(f)||K.has(f)||ne.has(f)||J.has(f)||Y.has(f)||he.has(f)||Me.has(f)||xe.has(f)||ye.has(f)||Y.size>=16||m.length>p.size)&&o("Unsupported object instance");let n=0,s=new Map,u=new Map,d=new Set([f]),y=[];for(let[b,te]of p){let oe=n<m.length?se(m[n]):A(te.defaultValue);oe.some(ie=>!Ue(te.kind,ie))&&o("Object field type mismatch"),s.set(b,oe),u.set(b,[]),n++}let E=0;for(;i+1<q.body.length;){let b=q.body[i+1],te=b.expression;if(b.type==="VariableDeclaration"&&b.kind==="let"&&d.has(z(b.init))){let ie=z(b.id);(!ie||d.has(ie)||k.has(ie)||$.has(ie)||K.has(ie)||ne.has(ie)||J.has(ie)||Y.has(ie)||he.has(ie)||Me.has(ie)||xe.has(ie)||ye.has(ie)||d.size>=8||b.typeAnnotation&&b.typeAnnotation.name!==r)&&o("Invalid object alias"),d.add(ie),i++;continue}if(te?.type!=="AssignmentExpression"||te.operator!==":="||te.left?.computed||!d.has(z(te.left?.object)))break;let oe=z(te.left.property);(!p.has(oe)||y.length>=16)&&o("Unknown field or object mutation limit"),y.push({key:oe,read:H(te.right)}),i++}let N=new Map;for(let b=0;b<U;b++){(b===0||a.kind==="let")&&(N=new Map([...s].map(([te,oe])=>[te,oe[b]])));for(let te of y){let oe=te.read(b,N);Ue(p.get(te.key).kind,oe)||o("Object mutation type mismatch"),N.set(te.key,oe)}for(let[te,oe]of N)u.get(te).push(oe)}for(let b of d)Y.set(b,{type:r,fields:u});continue}if(a.type==="VariableDeclaration"&&["var","let"].includes(a.kind)&&["map.new","matrix.new"].includes(Ie(a.init?.callee))){i=yt(a,q.body,i);continue}if(a.type==="VariableDeclaration"&&["var","let"].includes(a.kind)&&["array.new_float","array.new_int","array.new_bool","array.new_string","array.new"].includes(Ie(a.init?.callee))){i=it(a,q.body,i);continue}if(a.type==="VariableDeclaration"&&(["var","varip"].includes(a.kind)||a.kind==="let"&&["ForStatement","ForInStatement","WhileStatement","IfStatement"].includes(q.body[i+1]?.type))){let n=function(s){return s?s.type==="ExpressionStatement"?s.expression?.type==="AssignmentExpression"&&m.has(z(s.expression.left)):s.type==="IfStatement"?n(s.consequent)||n(s.alternate):["ForStatement","ForInStatement","WhileStatement"].includes(s.type)?n(s.body):s.type==="BlockStatement"&&s.body.some(n):!1},r=[a],f=[],p=s=>s?.type==="VariableDeclaration"&&["var","varip"].includes(s.kind)&&s.init?.type==="Literal"&&["number","na"].includes(s.init.kind);for(;p(q.body[i+1])&&r.length<8;)r.push(q.body[++i]);let m=new Set(r.map(s=>z(s.id)));for(;n(q.body[i+1])&&f.length<16;)f.push(q.body[++i]);X(r,f);continue}if(a.type==="FunctionDeclaration"){let r=z(a.id),f=a.params.map(z);(!r||k.has(r)||$.has(r)||K.has(r)||ne.has(r)||J.has(r)||Y.has(r)||he.has(r)||Me.has(r)||xe.has(r)||ye.has(r)||$.size>=16||f.length>8||new Set(f).size!==f.length||f.some(p=>!p||ye.has(p)||$.has(p)))&&o("Unsupported function declaration"),$.set(r,{params:f,paramTypes:a.params.map(p=>p.typeAnnotation?.name??null),body:a.body,scope:new Map(k),funcs:new Map($)});continue}if(a.type==="VariableDeclaration"&&a.kind==="let"&&(!a.typeAnnotation||ct.includes(a.typeAnnotation.name))){if(Array.isArray(a.id)){a.typeAnnotation&&o("Typed tuple unsupported"),T(a);continue}let r=z(a.id);(!r||k.has(r)||$.has(r)||K.has(r)||ne.has(r)||J.has(r)||Y.has(r)||he.has(r)||Me.has(r)||xe.has(r)||ye.has(r))&&o("Unsupported or duplicate declaration");let f=se(a.init);if(a.typeAnnotation&&f.some(p=>!Ue(a.typeAnnotation.name,p))&&o("Declaration type mismatch"),k.set(r,f),f.every(p=>typeof p=="number")){let p=Ie(a.init?.callee);["input.int","input.float"].includes(p)?Oe.set(r,{type:"Literal",kind:"number",value:f[0]}):p==="input.source"?Oe.set(r,a.init.arguments[0]):Oe.set(r,a.init)}continue}let w=a.expression;if(I&&a.type==="ExpressionStatement"&&w?.type==="CallExpression"&&z(w.callee)==="alertcondition"){(w.arguments.length!==3||!Number.isSafeInteger(l)||t.some(u=>u.openTime+l>h))&&o("Historical alerts require three arguments and elapsed bars");let[r,f,p]=w.arguments,m=me(f),n=me(p);(typeof m!="string"||m.length>120||typeof n!="string"||n.length>2048)&&o("Invalid historical alert text");let s=se(r);Z.push({id:"alert-"+i,title:m,message:n});for(let u=0;u<U;u++)ke(s[u])&&(fe.length>=1e4&&o("Too many historical alerts"),fe.push({type:"alertcondition",id:"alert-"+i,title:m,message:n,barIndex:u,barOpen:t[u].openTime,barEndExclusive:t[u].openTime+l}));continue}let P=z(w?.callee);(a.type!=="ExpressionStatement"||w?.type!=="CallExpression"||!["plot","hline"].includes(P)||w.arguments.length<1||w.arguments.length>5)&&o("Only numeric plots and bounded horizontal lines are supported");let g="Plot "+(ve.length+1),R=null,L={},O=new Set;for(let[r,f]of w.arguments.slice(1).entries()){let p=f.type==="AssignmentExpression"&&f.operator==="=",m=p?z(f.left):r===0?"title":null,n=p?f.right:f;if((!m||O.has(m))&&o("Invalid plot option"),O.add(m),m==="title")g=me(n),(typeof g!="string"||g.length>120)&&o("Unsupported plot title");else if(m==="color"){let s=ae(n);n.type!=="ConditionalExpression"&&s[0]!==null?L.color=s[0]:R=s}else if(m==="linewidth"){let s=me(n);(!Number.isSafeInteger(s)||s<1||s>4)&&o("Unsupported plot width"),L.size=s}else if(m==="style"&&P==="plot"){let s=Be(n);s==="plot.style_line"?L.style="solid":["plot.style_histogram","plot.style_columns","plot.style_circles"].includes(s)?L.figure=s==="plot.style_circles"?"circle":"bar":o("Unsupported plot style")}else m==="linestyle"&&P==="hline"&&["hline.style_solid","hline.style_dashed","hline.style_dotted"].includes(Be(n))?(L.style=Be(n)==="hline.style_solid"?"solid":"dashed",L.style==="dashed"&&(L.dashedValue=Be(n)==="hline.style_dotted"?[1,3]:[4,4])):o("Unsupported plot option")}ve.length>=12&&o("Too many plots");let D=se(w.arguments[0]);D.some(r=>typeof r!="number")&&o("Numeric plots only"),P==="hline"&&(!le(D[0])||D.some(r=>r!==D[0]))&&o("Horizontal line must be constant"),M!==null&&xe.set(M,ve.length),ve.push({title:g,...M!==null?{plotKind:P}:{},...Object.keys(L).length?{visual:L}:{},points:D.map((r,f)=>({timestamp:t[f].openTime,value:le(r)?r:null,...R?{color:R[f]}:{}}))})}return!ve.length&&!Ae.length&&!I&&o("No supported plots"),{version:Number(ue[1]),plots:ve,...Ae.length?{drawings:Ae}:{},...qe.length?{fills:qe}:{},compatibility:"mit_numeric_indicator_subset",externalParity:"unverified",...I?{alertReplay:{mode:"historical_all",delivery:"none",externalParity:"unverified",conditions:Z,events:fe}}:{}}}var Q=e=>{throw Error(e)},ut=(e,t,l=!1)=>{let h=Number(e);return(!Number.isFinite(h)||h>t||(l?h<0:h<=0))&&Q("Invalid strategy configuration"),h};var Yn=e=>e?.type==="Literal"?e.value:Q("Literal required");function Wt(e,t,{interval:l,now:h=Date.now(),tickSize:I,advanced:v=!1,libraries:x=[],contexts:j=[],symbol:V}={}){(typeof e!="string"||e.length>16384||!Number.isSafeInteger(l)||l<=0||t.some((T,X)=>T.openTime+l>h||T.low<=0||X&&T.openTime!==t[X-1].openTime+l))&&Q("Strategies require continuous positive elapsed candles");let{code:ge,imports:ee}=dt(e.trimStart());!v&&ee.length&&Q("Library imports require advanced strategy mode");let ue=ge.split(`
`),q=/^\/\/@version=(5|6)[ \t]*$/.exec(ue.shift());for((!q||ue.some(T=>/^\s*\/\/\s*@version\b/.test(T)))&&Q("Pine v5/v6 required");ue.length&&/^\s*(?:\/\/.*)?$/.test(ue[0]);)ue.shift();let be=ue.shift(),Ne=/^strategy\(\s*"[^"\\\n]*"\s*((?:,\s*[^(),]+)*)\s*\)$/.exec(be??"");Ne||Q("Unsupported strategy declaration");let S={initialCapital:1e6,qty:1,commission:0,slippage:0,pyramiding:1},C=new Set;for(let T of Ne[1].split(",").slice(1)){let X=/^\s*(initial_capital|default_qty_type|default_qty_value|commission_type|commission_value|slippage|pyramiding|overlay)\s*=\s*(.*?)\s*$/.exec(T);(!X||C.has(X[1]))&&Q("Unsupported or duplicate strategy configuration"),C.add(X[1]);let[ce,G,ae]=X;if(G==="overlay"){["true","false"].includes(ae)||Q("Invalid overlay option");continue}if(G==="default_qty_type"||G==="commission_type"){ae!==(G==="default_qty_type"?"strategy.fixed":"strategy.commission.percent")&&Q("Only fixed sizing and percent commission supported");continue}/^\d+(?:\.\d+)?$/.test(ae)||Q("Numeric literal required"),G==="initial_capital"&&(S.initialCapital=ut(ae,1e9)),G==="default_qty_value"&&(S.qty=ut(ae,1e6)),G==="commission_value"&&(S.commission=ut(ae,5,!0)),G==="pyramiding"&&((!v||!Number.isSafeInteger(Number(ae))||Number(ae)>10)&&Q("Pyramiding requires advanced mode and integer 0\u201310"),S.pyramiding=Math.max(1,Number(ae))),G==="slippage"&&(S.slippage=ut(ae,1e3,!0),(!Number.isInteger(S.slippage)||S.slippage&&!Number.isFinite(I))&&Q("Slippage requires explicit tickSize"))}let U="//@version="+q[1]+`
indicator("Strategy conditions")`,A=[],k=[],W=[],re=[],fe=!1;for(let T=0;T<ue.length;T++){let Xe=function(we){let Qe={};for(let bt of we.split(",").slice(1)){let et=/^\s*(qty|qty_percent|limit|stop)\s*=\s*(\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*)\s*$/.exec(bt);(!et||Object.hasOwn(Qe,et[1]))&&Q("Invalid or duplicate order option");let i=et[1],a=et[2];/^[A-Za-z_]/.test(a)?(v||Q("Dynamic order arguments require advanced mode"),Qe[i]={series:a}):Qe[i]=ut(a,i==="qty_percent"?100:i==="qty"?1e6:1e12)}return Qe},X=ue[T];if(/^[ \t]*(?:\/\/.*)?$/.test(X))continue;if(v&&/^plot\(/.test(X)){re.push(X);continue}re.length&&Q("Strategy plots must follow order blocks");let ce=/^if (.+)$/.exec(X);if(!ce){(fe||!/^[A-Za-z_][A-Za-z0-9_]*\s*=[^=]/.test(X)||/\b(?:strategy|alert|var)\b/.test(X)||!v&&/\brequest\b/.test(X))&&Q("Only immutable signal definitions before order blocks supported"),A.push(X);continue}fe=!0,W.length>=(v?12:2)&&Q("Strategy order statement limit");let G=ue[++T]??"",ae=/^(?: {4}|\t)strategy\.entry\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*strategy\.(long|short)((?:\s*,\s*(?:qty|limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(G),Ae=/^(?: {4}|\t)strategy\.close\(\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:qty|qty_percent)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(G),qe=/^(?: {4}|\t)strategy\.cancel\(\s*"([A-Za-z0-9_-]{1,64})"\s*\)$/.exec(G),xe=/^(?: {4}|\t)strategy\.cancel_all\(\s*\)$/.exec(G),Me=/^(?: {4}|\t)strategy\.close_all\(\s*\)$/.exec(G),at=/^(?: {4}|\t)strategy\.exit\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*from_entry\s*=\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(G);if(ae){let we=Xe(ae[3]);!v&&(we.limit||we.stop)&&Q("Unsupported entry order type"),W.push({type:"entry",id:ae[1],direction:ae[2]==="long"?1:-1,qty:we.qty??S.qty,limit:we.limit,stop:we.stop})}else if(Ae){let we=Xe(Ae[2]);(we.qty&&we.qty_percent||!v&&Object.keys(we).length)&&Q("Unsupported close quantity"),W.push({type:"close",id:Ae[1],qty:we.qty,qty_percent:we.qty_percent})}else if(v&&(qe||xe))W.push(qe?{type:"cancel",id:qe[1]}:{type:"cancel_all"});else if(Me&&v)W.push({type:"close_all"});else if(at&&v){let we=Xe(at[3]);!we.limit&&!we.stop&&Q("Bracket requires stop or limit"),W.push({type:"exit",id:at[1],from:at[2],limit:we.limit,stop:we.stop})}else Q("Unsupported order statement");k.push("plot(("+ce[1]+')?1:0,"Signal '+W.length+'")')}let Z=v&&(W.length===1||S.pyramiding>1||W.filter(T=>T.type==="entry").length>1||W.some(T=>T.type==="close_all"||T.type==="entry"&&T.limit!==void 0&&T.stop!==void 0)),$=Z&&W.some(T=>T.type==="exit"||T.limit!==void 0||T.stop!==void 0),K=new Set(W.filter(T=>T.type==="entry").map(T=>T.id));Z?(!K.size||W.some(T=>T.type==="close"&&!K.has(T.id)||T.type==="exit"&&!K.has(T.from)))&&Q("Orders require matching entry IDs"):(W.length<2||W[0].type!=="entry"||W.slice(1).some(T=>T.type==="entry"||!["cancel","cancel_all"].includes(T.type)&&(T.from??T.id)!==W[0].id)||W.filter(T=>T.type==="exit").length>1||!v&&W.length!==2)&&Q("Expected one entry followed by matching exits");let ne=Je(ge),J=ne.body;(J.length!==1+A.length+W.length+re.length||J[0]?.expression?.callee?.name!=="strategy")&&Q("Strategy parse mismatch");for(let T=0;T<W.length;T++){let X=J[1+A.length+T],ce=X?.consequent?.body?.[0]?.expression;(X?.type!=="IfStatement"||X.alternate||X.consequent.body.length!==1||ce?.callee?.object?.name!=="strategy"||ce.callee.property?.name!==W[T].type||(["close_all","cancel_all"].includes(W[T].type)?ce.arguments.length!==0:Yn(ce.arguments[0])!==W[T].id))&&Q("Strategy block parse mismatch")}let Y=[...new Set(W.flatMap(T=>["qty","qty_percent","limit","stop"].map(X=>T[X]?.series).filter(Boolean)))];Y.length+k.length+re.length>12&&Q("Strategy signal and dynamic series limit");let de=ee.map(T=>"import "+T.id+" as "+T.alias),he=nt([U,...de,...A,...k,...Y.map(T=>"plot("+T+")"),...re].join(`
`),t,{interval:l,now:h,libraries:x,contexts:j,symbol:V}),Re=Je([U,...A,...k].join(`
`));lt([U,...A,...k].join(`
`),Re);let Oe=T=>JSON.stringify(T,(X,ce)=>["loc","start","end","raw"].includes(X)?void 0:ce);for(let T=0;T<A.length;T++)Oe(J[T+1])!==Oe(Re.body[T+1])&&Q("Strategy variable parse mismatch");for(let T=0;T<W.length;T++)Oe(J[1+A.length+T].test)!==Oe(Re.body[1+A.length+T].expression.arguments[0].test)&&Q("Strategy condition parse mismatch");let Fe=he.plots.slice(W.length+Y.length);Fe.length!==re.length&&Q("Strategy plot parse mismatch");let mt=Je([U,...re].join(`
`));lt([U,...re].join(`
`),mt);for(let T=0;T<re.length;T++)Oe(J[1+A.length+W.length+T])!==Oe(mt.body[1+T])&&Q("Strategy plot parse mismatch");let rt=he.plots.map(T=>T.points.map(X=>X.value));function st(T,X){let ce={...T};for(let G of["qty","qty_percent","limit","stop"])if(T[G]?.series){let ae=rt[W.length+Y.indexOf(T[G].series)][X];ae===null&&Q("Order argument unavailable on signal bar"),ce[G]=ut(ae,G==="qty_percent"?100:G==="qty"?1e6:1e12)}return ce}let ze=W[0],He=S.slippage*(I??0),We=S.commission/100;if(S.slippage&&t.some(T=>["open","high","low","close"].some(X=>Math.abs(T[X]/I-Math.round(T[X]/I))>1e-6))&&Q("Tick grid mismatch"),$)return{...Jn({orders:W,signalValues:rt,resolveOrder:st,candles:t,cfg:S,slip:He,fee:We,version:Number(q[1])}),plots:Fe};if(Z)return{...Zn({orders:W,signalValues:rt,resolveOrder:st,candles:t,cfg:S,slip:He,fee:We,version:Number(q[1])}),plots:Fe};let gt=[],se=null,ve=null,Le=null,ye=0;function it(T,X,ce){if(ce.limit!==void 0&&ce.stop!==void 0){(X===1&&ce.limit>=ce.stop||X===-1&&ce.limit<=ce.stop)&&Q("Invalid bracket geometry");let G=it(T,X,{limit:ce.limit}),ae=it(T,X,{stop:ce.stop});return G?.atOpen?G:ae?.atOpen?ae:(G&&ae&&Q("Ambiguous same-bar stop and limit"),G??ae)}if(ce.limit!==void 0){let G=ce.limit;return(X===1?T.open<=G:T.open>=G)?{price:T.open,atOpen:!0}:X===1?T.low<=G?{price:G}:null:T.high>=G?{price:G}:null}if(ce.stop!==void 0){let G=ce.stop;return(X===1?T.open>=G:T.open<=G)?{price:T.open+X*He,atOpen:!0}:X===1?T.high>=G?{price:G+He}:null:T.low<=G?{price:G-He}:null}return{price:T.open+X*He,atOpen:!0}}function yt(T,X,ce){let G=Math.abs(se.size),ae=ce.qty!==void 0?Math.min(ce.qty,G):ce.qty_percent!==void 0?G*ce.qty_percent/100:G;(X<=0||ae<=0)&&Q("Invalid simulated exit");let Ae=(se.entry_price+X)*ae*We,qe=(X-se.entry_price)*ae*ze.direction-Ae;gt.push({...se,size:ae*ze.direction,exit_id:ce.id,exit_time:T.openTime,exit_price:X,commission:Ae,profit:qe}),ye+=qe;let xe=G-ae;xe<1e-10?(se=null,Le=null):se={...se,size:xe*ze.direction}}for(let T=0;T<t.length;T++){let X=t[T];if(ve?.type==="entry"){let ae=it(X,ze.direction,ve);if(ae){let Ae=ae.price;(Ae<=0||ve.qty*Ae*(1+We)>S.initialCapital+ye)&&Q("Insufficient simulated capital"),se={entry_id:ze.id,entry_time:X.openTime,entry_price:Ae,size:ze.direction*ve.qty},ve=null}}else ve?.type==="close"&&(yt(X,X.open-ze.direction*He,ve),ve=null);if(se&&Le){let ae=it(X,-ze.direction,Le);ae&&yt(X,ae.price,Le)}let ce=W.filter((ae,Ae)=>rt[Ae][T]===1);if(ce.length>1&&Q("Ambiguous simultaneous signals"),!ce.length)continue;let G=st(ce[0],T);G.type==="cancel_all"||G.type==="cancel"?(ve&&(G.type==="cancel_all"||ve.id===G.id)&&(ve=null),Le&&(G.type==="cancel_all"||Le.id===G.id)&&(Le=null)):G.type==="entry"&&!se?ve=G:G.type==="close"&&se?(Le&&Q("Market close with active bracket is unsupported"),ve=G):G.type==="exit"&&se&&(Le=G)}return{version:Number(q[1]),plots:Fe,compatibility:v?"mit_advanced_order_subset":"mit_fixed_market_strategy_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT numeric strategy subset",trades:gt,openTrades:se?[se]:[],pending:[...ve?[ve]:[],...Le?[Le]:[]],netProfit:ye,positionSize:se?.size??0,configuration:S,limitations:v?["Next-bar activation; literal or signal-bar numeric order arguments, one position, partial market closes and full bracket exit","Ambiguous intrabar fills rejected; no pyramiding, reversal, liquidation or external parity","No real orders"]:["Next observed open fills, fixed size, one position, full close","No liquidation, intrabar path, reversal, limit or stop orders","No external parity or real orders"]}}}function Zn({orders:e,signalValues:t,resolveOrder:l,candles:h,cfg:I,slip:v,fee:x,version:j}){let V=[],ge=[],ee=null,ue=0,q=()=>Math.sign(V[0]?.size??0),be=()=>V.reduce((S,C)=>S+Math.abs(C.size),0);function Ne(S,C,U,A){(A<=0||!Number.isFinite(A))&&Q("Invalid simulated exit price");for(let k=0;k<V.length&&C>1e-10;){let W=V[k],re=Math.abs(W.size),fe=Math.min(C,re),Z=Math.sign(W.size),$=(W.entry_price+A)*fe*x,K=(A-W.entry_price)*fe*Z-$;ge.push({...W,size:fe*Z,exit_id:U,exit_time:S.openTime,exit_price:A,commission:$,profit:K}),ue+=K,C-=fe,re-fe<1e-10?V.splice(k,1):(W.size=Z*(re-fe),k++)}}for(let S=0;S<h.length;S++){let C=h[S];if(ee){let A=ee;if(ee=null,A.type==="entry"){let k=C.open+A.direction*v;if(k<=0&&Q("Invalid simulated entry price"),q()&&q()!==A.direction&&Ne(C,be(),A.id,k),V.length<I.pyramiding){let W=(be()+A.qty)*k,re=V.reduce((fe,Z)=>fe+(k-Z.entry_price)*Z.size-Math.abs(Z.size)*Z.entry_price*x,0);W+A.qty*k*x>I.initialCapital+ue+re&&Q("Insufficient simulated capital"),V.push({entry_id:A.id,entry_time:C.openTime,entry_price:k,size:A.direction*A.qty})}}else if(V.length){let k=A.type==="close_all"?be():V.filter(re=>re.entry_id===A.id).reduce((re,fe)=>re+Math.abs(fe.size),0),W=Math.min(k,A.qty??k*(A.qty_percent??100)/100);W>0&&Ne(C,W,A.id??"close_all",C.open-q()*v)}}let U=e.map((A,k)=>t[k][S]===1?A:null).filter(Boolean);if(U.length>1&&Q("Ambiguous simultaneous signals"),U.length){let A=l(U[0],S);(A.type==="entry"&&(q()!==A.direction||V.length<I.pyramiding)||A.type==="close_all"&&V.length||A.type==="close"&&V.some(k=>k.entry_id===A.id))&&(ee=A)}}return{version:j,plots:[],compatibility:"mit_advanced_market_multi_entry_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT multi-entry market subset",trades:ge,openTrades:V,pending:ee?[ee]:[],netProfit:ue,positionSize:V.reduce((S,C)=>S+C.size,0),configuration:I,limitations:["Next-open market fills; bounded pyramiding, FIFO closes, direction reversal","No simultaneous signals, conditional multi-entry orders, liquidation or external parity","No real orders"]}}}function Jn({orders:e,signalValues:t,resolveOrder:l,candles:h,cfg:I,slip:v,fee:x,version:j}){let V=[],ge=[],ee=new Map,ue=new Map,q=0,be=null,Ne=()=>Math.sign(V[0]?.size??0),S=()=>V.reduce((Z,$)=>Z+Math.abs($.size),0),C=Z=>V.filter($=>$.entry_id===Z).reduce(($,K)=>$+Math.abs(K.size),0);function U(Z,$,K){if(K.limit!==void 0){let ne=K.limit;return($>0?Z.open<=ne:Z.open>=ne)?{price:Z.open,atOpen:!0}:($>0?Z.low<=ne:Z.high>=ne)?{price:ne,atOpen:!1}:null}if(K.stop!==void 0){let ne=K.stop;return($>0?Z.open>=ne:Z.open<=ne)?{price:Z.open+$*v,atOpen:!0}:($>0?Z.high>=ne:Z.low<=ne)?{price:ne+$*v,atOpen:!1}:null}return{price:Z.open+$*v,atOpen:!0}}function A(Z,$){if($.limit===void 0||$.stop===void 0)return U(Z,$.direction,$);if($.activated)return U(Z,$.direction,{limit:$.limit});let K=U(Z,$.direction,{stop:$.stop});return K?($.activated=!0,K.atOpen?U(Z,$.direction,{limit:$.limit}):($.direction>0?$.limit>=$.stop:$.limit<=$.stop)?{price:$.stop,atOpen:!1}:(($.direction>0?Z.low<=$.limit:Z.high>=$.limit)&&Q("Ambiguous intrabar stop-limit activation and fill"),null)):null}function k(Z,$){let K=-Ne();if($.limit===void 0||$.stop===void 0)return U(Z,K,$);(K>0&&$.limit>=$.stop||K<0&&$.limit<=$.stop)&&Q("Invalid bracket geometry");let ne=U(Z,K,{limit:$.limit}),J=U(Z,K,{stop:$.stop});return ne?.atOpen?ne:J?.atOpen?J:(ne&&J&&Q("Ambiguous same-bar stop and limit"),ne??J)}function W(){for(let[Z,$]of ue)C($.from)||ue.delete(Z)}function re(Z,$,K,ne,J=null){if((!Number.isFinite(ne)||ne<=0)&&Q("Invalid simulated exit price"),J!==null){let Y=$;for(let de of V){if(Y<=1e-10)break;de.entry_id!==J&&Q("Bracket conflicts with FIFO allocation"),Y-=Math.abs(de.size)}}for(let Y=0;Y<V.length&&$>1e-10;){let de=V[Y],he=Math.min($,Math.abs(de.size)),Re=Math.sign(de.size),Oe=(de.entry_price+ne)*he*x,Fe=(ne-de.entry_price)*he*Re-Oe;ge.push({...de,size:he*Re,exit_id:K,exit_time:Z.openTime,exit_price:ne,commission:Oe,profit:Fe}),q+=Fe,$-=he,Math.abs(de.size)-he<1e-10?V.splice(Y,1):(de.size-=he*Re,Y++)}W()}function fe(Z,$,K){(!Number.isFinite(K)||K<=0)&&Q("Invalid simulated entry price"),Ne()&&Ne()!==$.direction&&re(Z,S(),$.id,K),V.length>=I.pyramiding&&Q("Concurrent pending orders exceed pyramiding limit");let ne=(S()+$.qty)*K,J=V.reduce((Y,de)=>Y+(K-de.entry_price)*de.size-Math.abs(de.size)*de.entry_price*x,0);ne+$.qty*K*x>I.initialCapital+q+J&&Q("Insufficient simulated capital"),V.push({entry_id:$.id,entry_time:Z.openTime,entry_price:K,size:$.qty*$.direction})}for(let Z=0;Z<h.length;Z++){let $=h[Z],K=[];if(be){let Y=be;be=null;let de=Y.type==="close_all"?S():C(Y.id),he=Math.min(de,Y.qty??de*(Y.qty_percent??100)/100);he>0&&K.push({o:Y,price:$.open-Ne()*v,atOpen:!0,qty:he})}for(let Y of ee.values()){let de=A($,Y);de&&K.push({o:Y,...de})}for(let Y of ue.values())if(C(Y.from)){let de=k($,Y);de&&K.push({o:Y,...de,qty:C(Y.from)})}if(K.length>1&&Q("Ambiguous concurrent conditional fills"),K.length){let{o:Y,price:de,qty:he}=K[0];Y.type==="entry"?(fe($,Y,de),ee.delete(Y.id)):(re($,he,Y.id??"close_all",de,Y.type==="exit"?Y.from:null),Y.type==="exit"&&ue.delete(Y.id))}let ne=e.filter((Y,de)=>t[de][Z]===1);if(ne.length>1&&Q("Ambiguous simultaneous signals"),!ne.length)continue;let J=l(ne[0],Z);J.type==="cancel_all"?(ee.clear(),ue.clear(),be=null):J.type==="cancel"?(ee.delete(J.id),ue.delete(J.id),be?.id===J.id&&(be=null)):J.type==="entry"?(Ne()!==J.direction||V.length<I.pyramiding)&&ee.set(J.id,{...J,activated:!1}):J.type==="exit"&&C(J.from)?([...ue.values()].some(Y=>Y.id!==J.id&&Y.from===J.from)&&Q("Overlapping exit reservations unsupported"),ue.set(J.id,J)):(J.type==="close"&&C(J.id)||J.type==="close_all"&&V.length)&&(ue.size&&Q("Market close with active bracket is unsupported"),be=J)}return{version:j,plots:[],compatibility:"mit_advanced_conditional_multi_entry_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT conditional multi-entry subset",trades:ge,openTrades:V,pending:[...ee.values(),...ue.values(),...be?[be]:[]],netProfit:q,positionSize:V.reduce((Z,$)=>Z+$.size,0),configuration:I,limitations:["Next-bar activation; bounded pending IDs, conditional entry and bracket exits","Conflicting intrabar fills, FIFO conflicts and overlapping reservations rejected","No real orders or external parity"]}}}var ht={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440};function vt(e,{allowSameSymbolContexts:t=!1,allowObservedUpdates:l=!1}={}){if(typeof e!="string"||e.length>524288||new TextEncoder().encode(e).length>524288)throw Error("OHLCV file exceeds 512 KiB");let h=JSON.parse(e);if(h?.updates!==void 0&&!l)throw Error("Recorded updates require observed replay mode");let{datasetId:I,source:v,symbol:x,timeframe:j,rows:V,tickSize:ge,contexts:ee,libraries:ue=[]}=h??{};if(!Nt(ue))throw Error("Invalid Pine library source pack");for(let C of[I,v,x])if(typeof C!="string"||C.length>120||!C.trim()||/[\u0000-\u001f\u007f]/.test(C))throw Error("Invalid dataset identity");if(typeof j!="string"||!Object.hasOwn(ht,j)||!Array.isArray(V)||!V.length||V.length>2e3)throw Error("Invalid timeframe or row count");if(ge!==void 0&&(!Number.isFinite(ge)||ge<1e-8||ge>1e6))throw Error("Invalid tickSize");let q=ht[j]*6e4,be,Ne=V.map(C=>{let{timestamp:U,open:A,high:k,low:W,close:re,volume:fe}=C??{};if(!Number.isSafeInteger(U)||U<0||U+q>864e13||be!==void 0&&U!==be+q||![A,k,W,re,fe].every(Number.isFinite)||k<Math.max(A,re,W)||W>Math.min(A,re)||fe<0)throw Error("Invalid or discontinuous OHLCV");return be=U,{openTime:U,open:A,high:k,low:W,close:re,volume:fe}}),S=[];if(ee!==void 0){if(!Array.isArray(ee)||ee.length>4)throw Error("Up to four explicit external contexts supported");let C=new Set;for(let U of ee){if(!U||Object.hasOwn(U,"contexts")||Object.hasOwn(U,"libraries"))throw Error("Nested external contexts unsupported");let A=vt(JSON.stringify(U)),k=JSON.stringify([A.identity.symbol,A.identity.timeframe]);if(C.has(k)||A.identity.symbol===x&&(!t&&ht[A.identity.timeframe]*6e4>=q||ht[A.identity.timeframe]*6e4===q))throw Error("Duplicate or non-lower same-symbol external context");C.add(k),S.push({symbol:A.identity.symbol,interval:ht[A.identity.timeframe]*6e4,candles:A.candles,identity:A.identity})}}return{identity:{datasetId:I,source:v,symbol:x,timeframe:j,...ge===void 0?{}:{tickSize:ge},...S.length?{contexts:S.map(C=>C.identity)}:{}},candles:Ne,contexts:S,libraries:ue}}var Xn={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440},Qn=async e=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e))),t=>t.toString(16).padStart(2,"0")).join("");async function er({source:e,dataset:t,mode:l},h=()=>{}){if(l!==void 0&&!["indicator","alert-replay","strategy","advanced-strategy"].includes(l))return{parse:"not run",execution:"unavailable",error:"Unsupported Pine execution mode."};let I;try{I=vt(t)}catch(v){return{parse:"not run",execution:"not run",error:String(v.message).slice(0,500)}}try{let v={interval:Xn[I.identity.timeframe]*6e4,tickSize:I.identity.tickSize,alertReplay:l==="alert-replay",advanced:l==="advanced-strategy",contexts:I.contexts,symbol:I.identity.symbol,libraries:I.libraries},x=["strategy","advanced-strategy"].includes(l)?Wt(e,I.candles,v):nt(e,I.candles,v);return h(),{...x,parse:"passed",execution:"passed",data:{...I.identity,sha256:await Qn(t),rows:I.candles.length,firstOpen:I.candles[0].openTime,lastOpen:I.candles.at(-1).openTime}}}catch(v){return{parse:"failed",execution:"not run",error:String(v.message).slice(0,500)}}}if(typeof DedicatedWorkerGlobalScope<"u"&&globalThis instanceof DedicatedWorkerGlobalScope){for(let e of["fetch","XMLHttpRequest","WebSocket","WebSocketStream","EventSource","WebTransport","RTCPeerConnection","webkitRTCPeerConnection","importScripts","Worker","SharedWorker","BroadcastChannel","indexedDB","caches"])Object.defineProperty(globalThis,e,{value:void 0,writable:!1,configurable:!1});globalThis.addEventListener("message",async({data:e,ports:[t]})=>{if(t)try{let l=await er(e,()=>t.postMessage({type:"parsed"}));t.postMessage({type:"result",result:l})}finally{t.close()}},{once:!0})}export{vt as parseMitDataset,er as runMitIndicator};
