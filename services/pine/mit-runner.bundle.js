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
var it=(e,t,l,h,O="BLS",N="1M",A="economic")=>Object.freeze({id:e,ticker:t,names:Object.freeze(l),category:A,source:O,unit:h,nativePeriod:N,periods:Object.freeze([N]),kind:"scalar",tradable:!1,realtime:!1}),pn=Object.freeze([it("UST:US02Y","US02Y",["US Treasury 2-year CMT yield","\u7F8E\u56FD2\u5E74\u671F\u56FD\u503A\u6536\u76CA\u7387","\u7F8E\u570B2\u5E74\u671F\u570B\u50B5\u6536\u76CA\u7387"],"percent","U.S. Treasury","1d"),it("UST:US10Y","US10Y",["US Treasury 10-year CMT yield","\u7F8E\u56FD10\u5E74\u671F\u56FD\u503A\u6536\u76CA\u7387","\u7F8E\u570B10\u5E74\u671F\u570B\u50B5\u6536\u76CA\u7387"],"percent","U.S. Treasury","1d"),it("UST:US30Y","US30Y",["US Treasury 30-year CMT yield","\u7F8E\u56FD30\u5E74\u671F\u56FD\u503A\u6536\u76CA\u7387","\u7F8E\u570B30\u5E74\u671F\u570B\u50B5\u6536\u76CA\u7387"],"percent","U.S. Treasury","1d"),it("ECB:EURUSD","EUR/USD (ECB)",["ECB euro foreign exchange reference rate","\u6B27\u5143\u7F8E\u5143\u53C2\u8003\u6C47\u7387","\u6B50\u5143\u7F8E\u5143\u53C3\u8003\u532F\u7387"],"USD/EUR","ECB statistics","1d","forex"),it("BLS:CUUR0000SA0","CPI (NSA)",["US Consumer Price Index, not seasonally adjusted","\u7F8E\u56FD\u672A\u5B63\u8C03CPI","\u7F8E\u570B\u672A\u5B63\u8ABFCPI","ECONOMICS:USCPI"],"index 1982-84=100"),it("BLS:CUSR0000SA0","CPI (SA)",["US Consumer Price Index, seasonally adjusted","\u7F8E\u56FD\u5B63\u8C03CPI","\u7F8E\u570B\u5B63\u8ABFCPI","FRED:CPIAUCSL"],"index 1982-84=100"),it("BLS:LNS14000000","UNRATE",["US Unemployment Rate","\u7F8E\u56FD\u5931\u4E1A\u7387","\u7F8E\u570B\u5931\u696D\u7387","FRED:UNRATE","ECONOMICS:USUR"],"percent"),it("BLS:CES0000000001","PAYEMS",["US Total Nonfarm Payroll Employment","\u7F8E\u56FD\u975E\u519C\u5C31\u4E1A\u603B\u4EBA\u6570","\u7F8E\u570B\u975E\u8FB2\u5C31\u696D\u7E3D\u4EBA\u6578","FRED:PAYEMS"],"thousands of persons"),Object.freeze({id:"CBOE:VIX",ticker:"VIX",names:Object.freeze(["CBOE Volatility Index","\u6050\u614C\u6307\u6570","\u6050\u614C\u6307\u6578"]),category:"index",kind:"ohlc",source:"CBOE",unit:"index points",nativePeriod:"1d",periods:Object.freeze(["1d","1w","1M"]),tradable:!1,realtime:!1})]),Sr=new Map(pn.map(e=>[e.id,e]));var tt=864e5,ft=7*tt,zt=4*tt,Rt=31*tt;function _t(e,t){if(t==="1d")return Math.floor(e/tt)*tt;if(t==="1w")return Math.floor((e-zt)/ft)*ft+zt;if(t==="1M"){let l=new Date(e);return Date.UTC(l.getUTCFullYear(),l.getUTCMonth(),1)}throw Error("Unsupported financial period")}function Et(e,t){let l=_t(e,t);if(t==="1M"){let h=new Date(l);return Date.UTC(h.getUTCFullYear(),h.getUTCMonth()+1,1)}return l+(t==="1w"?ft:tt)}var kt=e=>e===tt?"1d":e===ft?"1w":e===Rt?"1M":null,$t=e=>({D:tt,"1D":tt,W:ft,"1W":ft,M:Rt,"1M":Rt})[e];var It=Object.freeze({"US:UR":"BLS:LNS14000000","US:NFP":"BLS:CES0000000001","US:CPI":"BLS:CUUR0000SA0"});function Wt(e,t,l){return l==="missing"?t===null:Number.isFinite(t)?e==="US:UR"?t>=0&&t<=100:e==="US:NFP"?Number.isSafeInteger(t)&&Math.abs(t)<=5e7:e==="US:CPI"?t>0&&t<1e5:!1:!1}var dn={"Std.greaterOrEqual":{stdName:"Std.greaterOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.lessOrEqual":{stdName:"Std.lessOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.equal":{stdName:"Std.equal",returnsBoolean:!0,supportsEpsilon:!0},"Std.greater":{stdName:"Std.greater",returnsBoolean:!0,supportsEpsilon:!0},"Std.less":{stdName:"Std.less",returnsBoolean:!0,supportsEpsilon:!0}},fn={"Std.ge":{stdName:"Std.ge",returnsBoolean:!1},"Std.le":{stdName:"Std.le",returnsBoolean:!1},"Std.eq":{stdName:"Std.eq",returnsBoolean:!1},"Std.neq":{stdName:"Std.neq",returnsBoolean:!1},"Std.gt":{stdName:"Std.gt",returnsBoolean:!1},"Std.lt":{stdName:"Std.lt",returnsBoolean:!1}};({...dn,...fn});var mn={"math.abs":{jsName:"Math.abs",isMath:!0,argCount:1,description:"Absolute value"},"math.sign":{jsName:"Math.sign",isMath:!0,argCount:1,description:"Sign of number (-1, 0, 1)"},"math.floor":{jsName:"Math.floor",isMath:!0,argCount:1,description:"Round down to nearest integer"},"math.ceil":{jsName:"Math.ceil",isMath:!0,argCount:1,description:"Round up to nearest integer"},"math.round":{jsName:"Math.round",isMath:!0,argCount:1,description:"Round to nearest integer"},"math.round_to_mintick":{jsName:"_roundToMintick",isMath:!1,argCount:1,description:"Round to minimum tick size"}},hn={"math.pow":{jsName:"Math.pow",isMath:!0,argCount:2,description:"Base raised to power"},"math.sqrt":{jsName:"Math.sqrt",isMath:!0,argCount:1,description:"Square root"},"math.exp":{jsName:"Math.exp",isMath:!0,argCount:1,description:"e raised to power"},"math.log":{jsName:"Math.log",isMath:!0,argCount:1,description:"Natural logarithm"},"math.log10":{jsName:"Math.log10",isMath:!0,argCount:1,description:"Base 10 logarithm"}},gn={"math.sin":{jsName:"Math.sin",isMath:!0,argCount:1,description:"Sine (radians)"},"math.cos":{jsName:"Math.cos",isMath:!0,argCount:1,description:"Cosine (radians)"},"math.tan":{jsName:"Math.tan",isMath:!0,argCount:1,description:"Tangent (radians)"},"math.asin":{jsName:"Math.asin",isMath:!0,argCount:1,description:"Arcsine (returns radians)"},"math.acos":{jsName:"Math.acos",isMath:!0,argCount:1,description:"Arccosine (returns radians)"},"math.atan":{jsName:"Math.atan",isMath:!0,argCount:1,description:"Arctangent (returns radians)"},"math.todegrees":{jsName:"_toDegrees",isMath:!1,argCount:1,description:"Convert radians to degrees"},"math.toradians":{jsName:"_toRadians",isMath:!1,argCount:1,description:"Convert degrees to radians"}},yn={"math.max":{jsName:"Math.max",isMath:!0,minArgs:2,description:"Maximum of values"},"math.min":{jsName:"Math.min",isMath:!0,minArgs:2,description:"Minimum of values"},"math.avg":{jsName:"_avg",isMath:!1,minArgs:2,description:"Average of values"},"math.sum":{jsName:"_pineSum",isMath:!1,minArgs:1,description:"Sum of values"}},bn={"math.random":{jsName:"Math.random",isMath:!0,argCount:0,description:"Random number between 0 and 1"}},Xt={...mn,...hn,...gn,...yn,...bn};var _n={"ta.sma":{stdName:"Std.sma",needsSeries:!0,contextArg:!0,argCount:2,description:"Simple Moving Average"},"ta.ema":{stdName:"Std.ema",needsSeries:!0,contextArg:!0,argCount:2,description:"Exponential Moving Average"},"ta.wma":{stdName:"Std.wma",needsSeries:!0,contextArg:!0,argCount:2,description:"Weighted Moving Average"},"ta.rma":{stdName:"Std.rma",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Moving Average (used in RSI)"},"ta.vwma":{stdName:"Std.vwma",needsSeries:!0,contextArg:!0,argCount:2,description:"Volume-Weighted Moving Average"},"ta.swma":{stdName:"Std.swma",needsSeries:!0,contextArg:!0,argCount:1,description:"Symmetrically Weighted Moving Average (length 4)"},"ta.alma":{stdName:"Std.alma",needsSeries:!0,contextArg:!0,argCount:4,description:"Arnaud Legoux Moving Average (series, length, offset, sigma)"},"ta.hma":{stdName:"StdPlus.hma",needsSeries:!0,contextArg:!0,argCount:2,description:"Hull Moving Average"},"ta.linreg":{stdName:"Std.linreg",needsSeries:!0,contextArg:!0,argCount:3,description:"Linear Regression (series, length, offset)"},"ta.smma":{stdName:"Std.smma",needsSeries:!0,contextArg:!0,argCount:2,description:"Smoothed Moving Average (SMMA)"},"ta.sum":{stdName:"Std.sum",needsSeries:!0,contextArg:!0,argCount:2,description:"Sliding sum of last y values of x"}},Nn={"ta.rsi":{stdName:"Std.rsi",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Strength Index"},"ta.stoch":{stdName:"Std.stoch",needsSeries:!1,contextArg:!0,argCount:4,description:"Stochastic (close, high, low, length)"},"ta.tsi":{stdName:"Std.tsi",needsSeries:!0,contextArg:!0,argCount:3,description:"True Strength Index (series, short, long)"},"ta.cci":{stdName:"Std.cci",needsSeries:!0,contextArg:!0,argCount:2,description:"Commodity Channel Index (source, length)"},"ta.mfi":{stdName:"Std.mfi",needsSeries:!1,contextArg:!0,argCount:2,description:"Money Flow Index (hlc3, length)"},"ta.roc":{stdName:"Std.roc",needsSeries:!0,contextArg:!0,argCount:2,description:"Rate of Change"},"ta.mom":{stdName:"StdPlus.mom",needsSeries:!0,contextArg:!0,argCount:2,description:"Momentum"},"ta.change":{stdName:"Std.change",needsSeries:!0,contextArg:!1,argCount:2,description:"Difference from n bars ago"},"ta.percentrank":{stdName:"Std.percentrank",needsSeries:!0,contextArg:!0,argCount:2,description:"Percent Rank"},"ta.wpr":{stdName:"StdPlus.wpr",needsSeries:!1,contextArg:!0,argCount:1,description:"Williams %R oscillator (-100 to 0 range)"},"ta.cmo":{stdName:"StdPlus.cmo",needsSeries:!0,contextArg:!0,argCount:2,description:"Chande Momentum Oscillator"},"ta.ao":{stdName:"StdPlus.ao",needsSeries:!1,contextArg:!0,argCount:0,description:"Awesome Oscillator (Bill Williams)"}},vn={"ta.atr":{stdName:"Std.atr",needsSeries:!1,contextArg:!0,argCount:1,description:"Average True Range"},"ta.tr":{stdName:"Std.tr",needsSeries:!1,contextArg:!0,argCount:0,description:"True Range"},"ta.stdev":{stdName:"Std.stdev",needsSeries:!0,contextArg:!0,argCount:2,description:"Standard Deviation"},"ta.variance":{stdName:"Std.variance",needsSeries:!0,contextArg:!0,argCount:2,description:"Variance"},"ta.dev":{stdName:"Std.dev",needsSeries:!0,contextArg:!0,argCount:2,description:"Deviation from SMA"}},xn={"ta.highest":{stdName:"Std.highest",needsSeries:!0,contextArg:!0,argCount:2,description:"Highest value over length bars"},"ta.lowest":{stdName:"Std.lowest",needsSeries:!0,contextArg:!0,argCount:2,description:"Lowest value over length bars"},"ta.highestbars":{stdName:"Std.highestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to highest bar"},"ta.lowestbars":{stdName:"Std.lowestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to lowest bar"},"ta.median":{stdName:"Std.median",needsSeries:!0,contextArg:!0,argCount:2,description:"Median value over length bars"},"ta.mode":{stdName:"Std.mode",needsSeries:!0,contextArg:!0,argCount:2,description:"Mode value over length bars"}},Sn={"ta.adx":{stdName:"Std.adx",needsSeries:!1,contextArg:!0,argCount:2,description:"Average Directional Index (diLength, adxSmoothing)"},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, atrPeriod)"},"ta.sar":{stdName:"Std.sar",needsSeries:!1,contextArg:!0,argCount:3,description:"Parabolic SAR (start, inc, max)"},"ta.pivothigh":{stdName:"Std.pivothigh",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot High (series, leftbars, rightbars)"},"ta.pivotlow":{stdName:"Std.pivotlow",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot Low (series, leftbars, rightbars)"}},wn={"ta.cross":{stdName:"Std.cross",needsSeries:!1,contextArg:!0,argCount:2,description:"Two series crossed each other"},"ta.crossover":{stdName:"StdPlus.crossover",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed above second"},"ta.crossunder":{stdName:"StdPlus.crossunder",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed below second"},"ta.rising":{stdName:"Std.rising",needsSeries:!0,contextArg:!0,argCount:2,description:"Series rising for length bars"},"ta.falling":{stdName:"Std.falling",needsSeries:!0,contextArg:!0,argCount:2,description:"Series falling for length bars"}},An={"ta.obv":{stdName:"Std.obv",needsSeries:!1,contextArg:!0,argCount:0,description:"On Balance Volume"},"ta.cum":{stdName:"Std.cum",needsSeries:!0,contextArg:!0,argCount:1,description:"Cumulative sum"},"ta.accdist":{stdName:"Std.accdist",needsSeries:!1,contextArg:!0,argCount:0,description:"Accumulation/Distribution Index"},"ta.vwap":{stdName:"StdPlus.vwap",needsSeries:!1,contextArg:!0,argCount:0,description:"Volume-Weighted Average Price"}},En={"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)"},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)"},"ta.bbw":{stdName:"StdPlus.bbw",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands Width"},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)"},"ta.kcw":{stdName:"StdPlus.kcw",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels Width"},"ta.donchian":{stdName:"Std.donchian",needsSeries:!1,contextArg:!0,argCount:1,description:"Donchian Channels"}},kn={"ta.correlation":{stdName:"Std.correlation",needsSeries:!1,contextArg:!0,argCount:3,description:"Correlation coefficient (series1, series2, length)"},"ta.cov":{stdName:"Std.cov",needsSeries:!1,contextArg:!0,argCount:3,description:"Covariance (series1, series2, length)"}},In={"ta.barssince":{stdName:"Std.barssince",needsSeries:!1,contextArg:!0,argCount:1,description:"Bars since condition was true"},"ta.valuewhen":{stdName:"Std.valuewhen",needsSeries:!1,contextArg:!0,argCount:3,description:"Value when condition was true (condition, source, occurrence)"}},Qt={"ta.macd":{stdName:"StdPlus.macd",needsSeries:!0,contextArg:!0,argCount:4,description:"MACD (series, fastLen, slowLen, signalLen)",outputCount:3,outputNames:["macdLine","signalLine","histogram"]},"ta.dmi":{stdName:"Std.dmi",needsSeries:!1,contextArg:!0,argCount:2,description:"Directional Movement Index (diLength, adxSmoothing)",outputCount:5,outputNames:["plusDI","minusDI","dx","adx","adxr"]},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, period)",outputCount:2,outputNames:["supertrend","direction"]}},en={..._n,...Nn,...vn,...xn,...Sn,...wn,...An,...En,...kn,...In},Cn={year:{stdName:"Std.year",needsContext:!0,description:"Year of current bar in exchange timezone"},month:{stdName:"Std.month",needsContext:!0,description:"Month of current bar (1-12)"},weekofyear:{stdName:"Std.weekofyear",needsContext:!0,description:"Week number of year"},dayofmonth:{stdName:"Std.dayofmonth",needsContext:!0,description:"Day of month (1-31)"},dayofweek:{stdName:"Std.dayofweek",needsContext:!0,description:"Day of week (1=Sunday, 7=Saturday)"},hour:{stdName:"Std.hour",needsContext:!0,description:"Hour (0-23)"},minute:{stdName:"Std.minute",needsContext:!0,description:"Minute (0-59)"},second:{stdName:"Std.second",needsContext:!0,description:"Second (0-59)"}},Mn={"timeframe.period":{stdName:"Std.period",needsContext:!0,description:'Current resolution string (e.g., "60", "D", "W")'},"timeframe.isdwm":{stdName:"Std.isdwm",needsContext:!0,description:"Is daily, weekly, or monthly timeframe"},"timeframe.isintraday":{stdName:"Std.isintraday",needsContext:!0,description:"Is intraday timeframe"},"timeframe.isdaily":{stdName:"Std.isdaily",needsContext:!0,description:"Is daily timeframe"},"timeframe.isweekly":{stdName:"Std.isweekly",needsContext:!0,description:"Is weekly timeframe"},"timeframe.ismonthly":{stdName:"Std.ismonthly",needsContext:!0,description:"Is monthly timeframe"},"timeframe.multiplier":{stdName:"Std.interval",needsContext:!0,description:"Timeframe multiplier"}},Tn={time:{stdName:"Std.time",needsContext:!0,description:"UNIX time of current bar opening"},time_close:{stdName:"_getTimeClose",needsContext:!0,description:"UNIX time of current bar closing (calculated from bar open + timeframe)"},time_tradingday:{stdName:"_getTradingDayTime",needsContext:!0,description:"UNIX time of trading day start (midnight of the trading day)"}},On={"session.ismarket":{stdName:"_isMarketSession",needsContext:!0,description:"Is regular market session"},"session.ispremarket":{stdName:"_isPremarket",needsContext:!0,description:"Is premarket session"},"session.ispostmarket":{stdName:"_isPostmarket",needsContext:!0,description:"Is postmarket session"}},tn={...Cn,...Mn,...Tn,...On},Rn={"array.new":{stdName:"_arrayNew",description:"Create new array (Pine v6 generic, type stripped by parser)"},"array.new_line":{stdName:"_arrayNewLine",description:"Create new line array"},"array.new_box":{stdName:"_arrayNewBox",description:"Create new box array"},"array.new_label":{stdName:"_arrayNewLabel",description:"Create new label array"},"array.new_table":{stdName:"_arrayNewTable",description:"Create new table array"},"array.new_color":{stdName:"_arrayNewAny",description:"Create new color array"},"array.new_map":{stdName:"_arrayNewAny",description:"Create new map array"},"array.new_matrix":{stdName:"_arrayNewAny",description:"Create new matrix array"},"array.new_float":{stdName:"_arrayNewFloat",description:"Create new float array"},"array.new_int":{stdName:"_arrayNewInt",description:"Create new int array"},"array.new_bool":{stdName:"_arrayNewBool",description:"Create new bool array"},"array.new_string":{stdName:"_arrayNewString",description:"Create new string array"},"array.push":{stdName:"_arrayPush",description:"Add element to end"},"array.unshift":{stdName:"_arrayUnshift",description:"Add element to start"},"array.pop":{stdName:"_arrayPop",description:"Remove and return last element"},"array.shift":{stdName:"_arrayShift",description:"Remove and return first element"},"array.remove":{stdName:"_arrayRemove",description:"Remove and return element at index"},"array.get":{stdName:"_arrayGet",description:"Get element at index"},"array.set":{stdName:"_arraySet",description:"Set element at index"},"array.size":{stdName:"_arraySize",description:"Get array size"},"array.avg":{stdName:"_arrayAvg",description:"Average of array elements"},"array.sum":{stdName:"_arraySum",description:"Sum of array elements"},"array.min":{stdName:"_arrayMin",description:"Minimum element"},"array.max":{stdName:"_arrayMax",description:"Maximum element"},"array.stdev":{stdName:"_arrayStdev",description:"Standard deviation of elements"},"array.variance":{stdName:"_arrayVariance",description:"Variance of elements"},"array.sort":{stdName:"_arraySort",description:"Sort array"},"array.reverse":{stdName:"_arrayReverse",description:"Reverse array"},"array.slice":{stdName:"_arraySlice",description:"Get array slice"},"array.concat":{stdName:"_arrayConcat",description:"Concatenate arrays"},"array.copy":{stdName:"_arrayCopy",description:"Copy array"},"array.clear":{stdName:"_arrayClear",description:"Clear array"},"array.includes":{stdName:"_arrayIncludes",description:"Check if array includes value"},"array.indexof":{stdName:"_arrayIndexOf",description:"Find index of value"},"array.lastindexof":{stdName:"_arrayLastIndexOf",description:"Find last index of value"},"array.join":{stdName:"_arrayJoin",description:"Join array to string"},"array.from":{stdName:"_arrayFrom",description:"Create array from argument list"}},$n=`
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
`,Pn={"barstate.isfirst":{stdName:"(Std.n(context) === 0)",description:"Is first bar"},"barstate.islast":{stdName:"_isLastBar",description:"Is last bar"},"barstate.ishistory":{stdName:"_isHistoryBar",description:"Is historical bar (not realtime)"},"barstate.isrealtime":{stdName:"_isRealtimeBar",description:"Is realtime bar"},"barstate.isnew":{stdName:"_isNewBar",description:"Is new bar (first tick of bar)"},"barstate.isconfirmed":{stdName:"_isConfirmedBar",description:"Is bar confirmed (closed)"},"barstate.islastconfirmedhistory":{stdName:"_isLastConfirmedHistoryBar",description:"Is the last confirmed historical bar"}},Ln=`
// Bar state helpers
const _isLastBar = false; // Would need chart data to determine
const _isHistoryBar = true; // Assume history during replay
const _isRealtimeBar = false;
const _isNewBar = true; // Simplified
const _isConfirmedBar = true; // Simplified
const _isLastConfirmedHistoryBar = false; // Simplified
`,Bn={"color.rgb":{stdName:"_colorRgb",description:"Create color from RGB values"},"color.new":{stdName:"_colorNew",description:"Create color with transparency"},"color.r":{stdName:"_colorR",description:"Extract red component"},"color.g":{stdName:"_colorG",description:"Extract green component"},"color.b":{stdName:"_colorB",description:"Extract blue component"},"color.t":{stdName:"_colorT",description:"Extract transparency"}},Fn=`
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
`,Dn={"map.new":{stdName:"_mapNew",description:"Create new Map (Pine v6 generic, type stripped by parser)"},"map.put":{stdName:"_mapPut",description:"Set key/value (returns the map)"},"map.put_all":{stdName:"_mapPutAll",description:"Merge another map in"},"map.get":{stdName:"_mapGet",description:"Read value by key"},"map.contains":{stdName:"_mapContains",description:"Test for key presence"},"map.remove":{stdName:"_mapRemove",description:"Delete by key"},"map.size":{stdName:"_mapSize",description:"Number of entries"},"map.keys":{stdName:"_mapKeys",description:"All keys as an array"},"map.values":{stdName:"_mapValues",description:"All values as an array"},"map.clear":{stdName:"_mapClear",description:"Drop all entries"},"map.copy":{stdName:"_mapCopy",description:"Shallow copy"}};var Un={"matrix.new":{stdName:"_matrixNew",description:"Create a new matrix"},"matrix.rows":{stdName:"_matrixRows",description:"Get row count"},"matrix.columns":{stdName:"_matrixColumns",description:"Get column count"},"matrix.get":{stdName:"_matrixGet",description:"Read a matrix cell"},"matrix.set":{stdName:"_matrixSet",description:"Write a matrix cell"},"matrix.add_row":{stdName:"_matrixAddRow",description:"Insert a row"},"matrix.remove_row":{stdName:"_matrixRemoveRow",description:"Remove a row"}};var Vn={"str.length":{stdName:"_strLength",description:"String length"},"str.contains":{stdName:"_strContains",description:"Check if string contains substring"},"str.startswith":{stdName:"_strStartsWith",description:"Check if string starts with prefix"},"str.endswith":{stdName:"_strEndsWith",description:"Check if string ends with suffix"},"str.substring":{stdName:"_strSubstring",description:"Extract substring"},"str.replace":{stdName:"_strReplace",description:"Replace first occurrence"},"str.replace_all":{stdName:"_strReplaceAll",description:"Replace all occurrences"},"str.lower":{stdName:"_strLower",description:"Convert to lowercase"},"str.upper":{stdName:"_strUpper",description:"Convert to uppercase"},"str.split":{stdName:"_strSplit",description:"Split string"},"str.format":{stdName:"_strFormat",description:"Format string with placeholders"}},zn=`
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
`,Wn={"syminfo.ticker":{stdName:"Std.ticker",description:'Symbol ticker (e.g., "AAPL")'},"syminfo.tickerid":{stdName:"Std.tickerid",description:'Full symbol ID (e.g., "NASDAQ:AAPL")'},"syminfo.prefix":{stdName:"Std.tickerid",description:'Exchange prefix (e.g., "NASDAQ")'},"syminfo.currency":{stdName:"Std.currencyCode",description:'Currency code (e.g., "USD")'},"syminfo.basecurrency":{stdName:"Std.currencyCode",description:"Base currency for forex pairs"},"syminfo.mintick":{stdName:"_mintick",description:"Minimum tick size"},"syminfo.pointvalue":{stdName:"_pointvalue",description:"Point value"},"syminfo.timezone":{stdName:"_timezone",description:"Symbol timezone"},"syminfo.type":{stdName:"_symboltype",description:"Symbol type (stock, forex, crypto, etc.)"}},jn=`
// Symbol info helpers
const _mintick = context.symbol.minmov / context.symbol.pricescale;
const _pointvalue = context.symbol.pointvalue || 1;
const _timezone = context.symbol.timezone || 'Etc/UTC';
const _symboltype = context.symbol.type || 'stock';
`,qn={na:{stdName:"Std.na",description:"Check if value is NaN (returns 1 for true, 0 for false)"},nz:{stdName:"Std.nz",description:"Replace NaN with 0 or specified replacement value"},fixnan:{stdName:"Std.fixnan",description:"Replace NaN with last non-NaN value"}},Gn={ge:{stdName:"Std.ge",description:"Greater than or equal (>=)"},le:{stdName:"Std.le",description:"Less than or equal (<=)"},gt:{stdName:"Std.gt",description:"Greater than (>)"},lt:{stdName:"Std.lt",description:"Less than (<)"},eq:{stdName:"Std.eq",description:"Equal (==)"},neq:{stdName:"Std.neq",description:"Not equal (!=)"},iff:{stdName:"Std.iff",description:"Ternary if-then-else: iff(condition, thenValue, elseValue)"}},Hn={eps:{stdName:"Std.eps",description:"Machine epsilon (smallest difference)"},isZero:{stdName:"Std.isZero",description:"Check if value is zero or very close to zero"},toBool:{stdName:"Std.toBool",description:"Convert to boolean (0 = false, non-zero = true)"}},Kn={bool:{stdName:"Std.toBool",description:"Convert to boolean"},int:{stdName:"Math.floor",description:"Convert to integer (truncate)"},float:{stdName:"Number",description:"Convert to float"},"str.tostring":{stdName:"String",description:"Convert to string"}},Yn={"runtime.error":{stdName:"Std.error",description:"Display runtime error"}},Zn={plot:{stdName:"Std.plot",description:"Plot series on chart"},plotshape:{stdName:"Std.plotshape",description:"Plot shape on chart"},plotchar:{stdName:"Std.plotchar",description:"Plot char on chart"},plotarrow:{stdName:"Std.plotarrow",description:"Plot arrow on chart"},bgcolor:{stdName:"Std.bgcolor",description:"Fill background color"},fill:{stdName:"Std.fill",description:"Fill area between plots"}},Er=`${jn}
${Ln}
${Fn}
${zn}
${$n}`,Jn={...qn,...Gn,...Hn,...Kn,...Wn,...Pn,...Bn,...Vn,...Rn,...Dn,...Un,...Yn,...Zn};var jt=["left","top","right","bottom","border_color","border_width","border_style","extend","xloc","bgcolor","text","text_size","text_color","text_halign","text_valign","text_wrap","force_overlay","text_font_family"],qt=["x1","y1","x2","y2","xloc","extend","color","style","width","force_overlay"],Gt=["x","y","text","xloc","yloc","color","style","textcolor","size","textalign","tooltip","text_font_family","force_overlay","text_formatting"],Ht=["line1","line2","color"],Kt=["position","columns","rows","bgcolor","frame_color","frame_width","border_color","border_width","force_overlay"],Yt=["table_id","column","row","text","width","height","text_color","text_halign","text_valign","text_size","bgcolor","tooltip","text_font_family","text_formatting"],Xn={box:{name:"box",functions:{new:{canonicalArgs:jt,handleFields:{left:"left",top:"top",right:"right",bottom:"bottom",border_color:"border_color",border_width:"border_width",border_style:"border_style",extend:"extend",xloc:"xloc",bgcolor:"bgcolor",text:"text",text_size:"text_size",text_color:"text_color",text_halign:"text_halign",text_valign:"text_valign",text_wrap:"text_wrap",force_overlay:"force_overlay",text_font_family:"text_font_family"},visualEventArgs:jt},delete:{canonicalArgs:["id"]},set_left:{canonicalArgs:["id","left"]},set_right:{canonicalArgs:["id","right"]},set_top:{canonicalArgs:["id","top"]},set_bottom:{canonicalArgs:["id","bottom"]},set_extend:{canonicalArgs:["id","extend"]},set_bgcolor:{canonicalArgs:["id","color"]},set_border_color:{canonicalArgs:["id","color"]},set_border_width:{canonicalArgs:["id","width"]},set_text_color:{canonicalArgs:["id","color"]},get_left:{canonicalArgs:["id"]},get_right:{canonicalArgs:["id"]},get_top:{canonicalArgs:["id"]},get_bottom:{canonicalArgs:["id"]}},constants:[]},line:{name:"line",functions:{new:{canonicalArgs:qt,handleFields:{x1:"x1",y1:"y1",x2:"x2",y2:"y2",xloc:"xloc",extend:"extend",color:"color",style:"style",width:"width",force_overlay:"force_overlay"},visualEventArgs:qt},delete:{canonicalArgs:["id"]},set_x2:{canonicalArgs:["id","x2"]},set_xy1:{canonicalArgs:["id","x","y"]},set_xy2:{canonicalArgs:["id","x","y"]},set_color:{canonicalArgs:["id","color"]},get_x2:{canonicalArgs:["id"]},get_y1:{canonicalArgs:["id"]},get_y2:{canonicalArgs:["id"]}},constants:[{name:"style_solid",value:"solid"},{name:"style_dashed",value:"dashed"},{name:"style_dotted",value:"dotted"},{name:"style_arrow_left",value:"arrow_left"},{name:"style_arrow_right",value:"arrow_right"},{name:"style_arrow_both",value:"arrow_both"}]},label:{name:"label",functions:{new:{canonicalArgs:Gt,handleFields:{x:"x",y:"y",text:"text",xloc:"xloc",yloc:"yloc",color:"color",style:"style",textcolor:"textcolor",size:"size",textalign:"textalign",tooltip:"tooltip",text_font_family:"text_font_family",force_overlay:"force_overlay",text_formatting:"text_formatting"},visualEventArgs:Gt},delete:{canonicalArgs:["id"]},set_text:{canonicalArgs:["id","text"]},get_text:{canonicalArgs:["id"]},set_tooltip:{canonicalArgs:["id","tooltip"]},set_textcolor:{canonicalArgs:["id","color"]},set_style:{canonicalArgs:["id","style"]},set_xy:{canonicalArgs:["id","x","y"]},set_x:{canonicalArgs:["id","x"]},set_y:{canonicalArgs:["id","y"]},get_y:{canonicalArgs:["id"]}},constants:[{name:"style_none",value:"none"},{name:"style_xcross",value:"xcross"},{name:"style_cross",value:"cross"},{name:"style_triangleup",value:"triangleup"},{name:"style_triangledown",value:"triangledown"},{name:"style_flag",value:"flag"},{name:"style_circle",value:"circle"},{name:"style_arrowup",value:"arrowup"},{name:"style_arrowdown",value:"arrowdown"},{name:"style_square",value:"square"},{name:"style_diamond",value:"diamond"},{name:"style_label_up",value:"label_up"},{name:"style_label_down",value:"label_down"},{name:"style_label_left",value:"label_left"},{name:"style_label_right",value:"label_right"},{name:"style_label_lower_left",value:"label_lower_left"},{name:"style_label_lower_right",value:"label_lower_right"},{name:"style_label_upper_left",value:"label_upper_left"},{name:"style_label_upper_right",value:"label_upper_right"},{name:"style_label_center",value:"label_center"}]},linefill:{name:"linefill",functions:{new:{canonicalArgs:Ht,handleFields:{line1:"line1",line2:"line2",color:"color"},visualEventArgs:Ht},delete:{canonicalArgs:["id"]},set_color:{canonicalArgs:["id","color"]},get_line1:{canonicalArgs:["id"]},get_line2:{canonicalArgs:["id"]}},constants:[]},table:{name:"table",functions:{new:{canonicalArgs:Kt,handleFields:{position:"position",columns:"columns",rows:"rows",bgcolor:"bgcolor",frame_color:"frame_color",frame_width:"frame_width",border_color:"border_color",border_width:"border_width",force_overlay:"force_overlay"},visualEventArgs:Kt},cell:{canonicalArgs:Yt,visualEventArgs:Yt},clear:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]},merge_cells:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]}},constants:[]}};function Qn(e){return Xn[e]}function er(e,t){return Qn(e)?.functions[t]}var Zt=new Map;function tr(){let e=[en,Xt,tn,Jn,Qt];for(let t of e)for(let[l,h]of Object.entries(t))Zt.has(l)||Zt.set(l,h)}tr();var nr={"box.new":{colors:["border_color","bgcolor"],linewidth:"border_width"},"label.new":{colors:["color","textcolor"]},"line.new":{colors:["color"],linewidth:"width"},"linefill.new":{colors:["color"]},"table.cell":{colors:["text_color","bgcolor"]}};function rr(){let e={};for(let[t,l]of Object.entries(nr)){let[h,O]=t.split("."),N=h&&O?er(h,O)?.visualEventArgs:void 0;if(!N)continue;let A=l.colors.map(V=>N.indexOf(V)).filter(V=>V>=0),j=l.linewidth===void 0?null:N.indexOf(l.linewidth);e[t]={colorIndices:A,linewidthIndex:typeof j=="number"&&j>=0?j:null}}return e}var sr=rr(),kr=`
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

const __DRAWING_VISUAL_STYLE_SLOTS = ${JSON.stringify(sr)};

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
`;var c=(function(e){return e.IDENTIFIER="IDENTIFIER",e.NUMBER="NUMBER",e.STRING="STRING",e.BOOLEAN="BOOLEAN",e.COLOR="COLOR",e.NA="NA",e.KEYWORD="KEYWORD",e.OPERATOR="OPERATOR",e.LPAREN="LPAREN",e.RPAREN="RPAREN",e.LBRACKET="LBRACKET",e.RBRACKET="RBRACKET",e.LBRACE="LBRACE",e.RBRACE="RBRACE",e.COMMA="COMMA",e.DOT="DOT",e.COLON="COLON",e.NEWLINE="NEWLINE",e.INDENT="INDENT",e.DEDENT="DEDENT",e.EOF="EOF",e})({}),ir=new Set(["if","else","for","while","do","switch","var","varip","const","let","return","break","continue","export","import","type","method","in"]),nn=["==","!=",">=","<=","=>",":=","+=","-=","*=","/=","%=","and","or","not","?",":","+","-","*","/","%",">","<","="],ar=nn.filter(e=>!/[a-z]/.test(e)).sort((e,t)=>t.length-e.length),or=class{constructor(e){this.pos=0,this.line=1,this.column=1,this.indentStack=[0],this.tokens=[],this.bracketDepth=0,this.code=e.replace(/\r\n/g,`
`)}tokenize(){for(;this.pos<this.code.length;){let e=this.code[this.pos];if(e===`
`){this.handleNewline();continue}if(/\s/.test(e)){this.advance();continue}if(e==="/"){if(this.peek()==="/"&&!this.code.slice(this.pos).startsWith("//version")){this.skipLineComment();continue}if(this.peek()==="*"){this.skipBlockComment();continue}}if(/\d/.test(e)||e==="."&&/\d/.test(this.peek())){this.readNumber();continue}if(e==='"'||e==="'"){this.readString(e);continue}if(/[a-zA-Z_]/.test(e)){this.readIdentifier();continue}if(e==="#"&&/[0-9A-Fa-f]/.test(this.peek())){this.readColor();continue}if(!this.handlePunctuation(e)&&!this.handleOperator())throw new Error(`Unexpected character: '${e}' at ${this.line}:${this.column}`)}for(;this.indentStack.length>1;)this.indentStack.pop(),this.addToken(c.DEDENT,"",0);return this.addToken(c.EOF,"",0),this.tokens}advance(e=1){for(let t=0;t<e;t++)this.code[this.pos]===`
`?(this.line++,this.column=1):this.column++,this.pos++}peek(e=1){return this.code[this.pos+e]||""}addToken(e,t,l){this.tokens.push({type:e,value:t,line:this.line,column:this.column,start:this.pos,end:this.pos+l})}lastTokenIsContinuationCue(){if(this.tokens.length===0)return!1;let e=this.tokens[this.tokens.length-1];return e.type===c.COMMA||e.type===c.COLON?!0:!(e.type!==c.OPERATOR||e.value==="=>")}nextLineStartsWithContinuationCue(){let e=this.pos+1;for(;e<this.code.length&&(this.code[e]===" "||this.code[e]==="	");)e++;if(e>=this.code.length||this.code[e]===`
`||this.code[e]==="/"&&this.code[e+1]==="/")return!1;let t=this.code[e];if(t==="+"||t==="*"||t==="/"||t==="%")return!0;if(this.code.startsWith("and",e)){let l=this.code[e+3]||"";return!/[a-zA-Z0-9_]/.test(l)}if(this.code.startsWith("or",e)){let l=this.code[e+2]||"";return!/[a-zA-Z0-9_]/.test(l)}return!1}handleNewline(){if(this.bracketDepth>0||this.lastTokenIsContinuationCue()||this.nextLineStartsWithContinuationCue()){for(this.advance();this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)this.advance();return}this.addToken(c.NEWLINE,`
`,1),this.advance();let e=0;for(;this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)e+=this.code[this.pos]==="	"?4:1,this.advance();if(this.pos>=this.code.length||this.code[this.pos]===`
`||this.code[this.pos]==="/"&&this.peek()==="/")return;let t=this.indentStack[this.indentStack.length-1];if(e>t)this.indentStack.push(e),this.addToken(c.INDENT,"",0);else if(e<t){for(;this.indentStack.length>1&&e<this.indentStack[this.indentStack.length-1];)this.indentStack.pop(),this.addToken(c.DEDENT,"",0);if(e!==this.indentStack[this.indentStack.length-1])throw new Error(`Indentation error at ${this.line}:${this.column}. Expected ${this.indentStack[this.indentStack.length-1]}, got ${e}`)}}skipLineComment(){for(;this.pos<this.code.length&&this.code[this.pos]!==`
`;)this.pos++}skipBlockComment(){this.advance(),this.advance();let e=1;for(;this.pos<this.code.length&&e>0;)this.code[this.pos]==="/"&&this.peek()==="*"?(e++,this.advance(),this.advance()):this.code[this.pos]==="*"&&this.peek()==="/"?(e--,this.advance(),this.advance()):this.code[this.pos]===`
`?(this.line++,this.column=1,this.pos++):this.advance();if(e>0)throw new Error(`Unterminated block comment at ${this.line}:${this.column}`)}readNumber(){let e="",t=!1,l=this.pos;for(;this.pos<this.code.length&&(/\d/.test(this.code[this.pos])||this.code[this.pos]===".");){if(this.code[this.pos]==="."){if(t)break;t=!0}e+=this.code[this.pos],this.advance()}if(this.code[this.pos]==="e"||this.code[this.pos]==="E")for(e+=this.code[this.pos],this.advance(),(this.code[this.pos]==="+"||this.code[this.pos]==="-")&&(e+=this.code[this.pos],this.advance());this.pos<this.code.length&&/\d/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:c.NUMBER,value:e,line:this.line,column:this.column-e.length,start:l,end:this.pos})}readString(e){let t="",l=this.pos,h=this.line,O=this.column;for(this.advance();this.pos<this.code.length&&this.code[this.pos]!==e;){if(this.code[this.pos]===`
`)throw new Error(`Unterminated string literal at ${h}:${O}. String contains unescaped newline.`);if(this.code[this.pos]==="\\"){if(this.advance(),this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${h}:${O}. Unexpected end of input after escape character.`);let N=this.code[this.pos];switch(N){case"n":t+=`
`;break;case"t":t+="	";break;case"r":t+="\r";break;case"\\":t+="\\";break;case'"':t+='"';break;case"'":t+="'";break;case"0":t+="\0";break;case"b":t+="\b";break;case"f":t+="\f";break;case"v":t+="\v";break;case"u":if(this.pos+4<this.code.length){let A=this.code.slice(this.pos+1,this.pos+5);/^[0-9A-Fa-f]{4}$/.test(A)?(t+=String.fromCharCode(Number.parseInt(A,16)),this.advance(),this.advance(),this.advance(),this.advance()):t+="\\u"}else t+="\\u";break;case"x":if(this.pos+2<this.code.length){let A=this.code.slice(this.pos+1,this.pos+3);/^[0-9A-Fa-f]{2}$/.test(A)?(t+=String.fromCharCode(Number.parseInt(A,16)),this.advance(),this.advance()):t+="\\x"}else t+="\\x";break;default:t+=N}}else t+=this.code[this.pos];this.advance()}if(this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${h}:${O}. Missing closing quote.`);this.advance(),this.tokens.push({type:c.STRING,value:t,line:this.line,column:this.column-t.length-2,start:l,end:this.pos})}readIdentifier(){let e="",t=this.pos;for(;this.pos<this.code.length&&/[a-zA-Z0-9_]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();if(e==="true"||e==="false")this.tokens.push({type:c.BOOLEAN,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos});else if(e==="na"){let l=this.pos;for(;l<this.code.length&&(this.code[l]===" "||this.code[l]==="	");)l++;let h=this.code[l]==="(";this.tokens.push({type:h?c.IDENTIFIER:c.NA,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}else ir.has(e)||nn.includes(e)?["and","or","not"].includes(e)?this.tokens.push({type:c.OPERATOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:c.KEYWORD,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:c.IDENTIFIER,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}readColor(){let e="#",t=this.pos;for(this.advance();this.pos<this.code.length&&/[0-9A-Fa-f]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:c.COLOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}handlePunctuation(e){if(e===":"&&this.peek()==="=")return!1;let t={"(":c.LPAREN,")":c.RPAREN,"[":c.LBRACKET,"]":c.RBRACKET,"{":c.LBRACE,"}":c.RBRACE,",":c.COMMA,":":c.COLON,".":c.DOT};return t[e]?(e==="("||e==="["||e==="{"?this.bracketDepth++:(e===")"||e==="]"||e==="}")&&this.bracketDepth>0&&this.bracketDepth--,this.addToken(t[e],e,1),this.advance(),!0):!1}handleOperator(){for(let e of ar)if(this.code.slice(this.pos,this.pos+e.length)===e)return this.addToken(c.OPERATOR,e,e.length),this.advance(e.length),!0;return!1}},Ct=class extends Error{constructor(e,t,l,h){super(`[line ${t}:${l}] Error at '${h}': ${e}`),this.name="ParseError",this.line=t,this.column=l,this.tokenValue=h}},lr=1e5,Jt=["int","float","bool","string","color","line","label","box","table","array","map","matrix"],cr=class{constructor(e){if(this.current=0,this.errors=[],this.recursionDepth=0,e.length>1e5)throw new Error(`Input too large: ${e.length} tokens exceeds maximum of ${lr}`);this.tokens=e}match(...e){for(let t of e)if(this.check(t))return this.advance(),!0;return!1}matchOperator(...e){return(this.check(c.OPERATOR)||this.check(c.KEYWORD))&&e.includes(this.peek().value)?(this.advance(),!0):!1}check(e){return this.isAtEnd()?!1:this.peek().type===e}advance(){return this.isAtEnd()||this.current++,this.previous()}isAtEnd(){return this.peek().type===c.EOF}peek(){return this.tokens[this.current]}peekNext(){return this.tokens[this.current+1]}previous(){return this.tokens[this.current-1]}consume(e,t){if(this.check(e))return this.advance();throw this.error(this.peek(),t)}error(e,t){return new Ct(t,e.line,e.column,e.value)}synchronize(){for(this.advance();!this.isAtEnd();){if(this.previous().type===c.NEWLINE)return;switch(this.peek().type){case c.KEYWORD:case c.RBRACE:case c.RPAREN:case c.RBRACKET:return}this.advance()}}checkTypeAnnotation(){if(!this.check(c.IDENTIFIER))return!1;let e=this.peek().value;return Jt.includes(e)}checkTypeAnnotationWithToken(e){return Jt.includes(e.value)}withLocation(e,t,l){let h=l||this.previous();return{...e,start:t.start,end:h.end,loc:{start:{line:t.line,column:t.column},end:{line:h.line,column:h.column}}}}},ur=class extends cr{parseExpression(){if(this.recursionDepth++,this.recursionDepth>500)throw this.error(this.peek(),"Maximum recursion depth (500) exceeded. Expression is too deeply nested.");try{return this.parseTernary()}finally{this.recursionDepth--}}parseTernary(){let e=this.parseLogicalOr();if(this.check(c.OPERATOR)&&this.peek().value==="?"){this.advance();let t=this.parseExpression();if(!this.match(c.COLON))throw this.error(this.peek(),"Expected : in ternary.");return{type:"ConditionalExpression",test:e,consequent:t,alternate:this.parseExpression()}}return e}parseLogicalOr(){let e=this.parseLogicalAnd();for(;this.matchOperator("or");){let l=this.parseLogicalAnd();e={type:"BinaryExpression",operator:"or",left:e,right:l}}return e}parseLogicalAnd(){let e=this.parseEquality();for(;this.matchOperator("and");){let l=this.parseEquality();e={type:"BinaryExpression",operator:"and",left:e,right:l}}return e}parseEquality(){let e=this.parseComparison();for(;this.matchOperator("==","!=");){let t=this.previous().value,l=this.parseComparison();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseComparison(){let e=this.parseTerm();for(;this.matchOperator(">","<",">=","<=");){let t=this.previous().value,l=this.parseTerm();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseTerm(){let e=this.parseFactor();for(;this.matchOperator("+","-");){let t=this.previous().value,l=this.parseFactor();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseFactor(){let e=this.parseUnary();for(;this.matchOperator("*","/","%");){let t=this.previous().value,l=this.parseUnary();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseUnary(){return this.matchOperator("not","-","+")?{type:"UnaryExpression",operator:this.previous().value,argument:this.parseUnary(),prefix:!0}:this.parseCallOrMember()}parseCallOrMember(){let e=this.parsePrimary();for(;;)if(this.match(c.LPAREN))e=this.finishCall(e);else if(this.match(c.DOT)){let t=this.consumeIdentifierLike("Expected property name after .");e={type:"MemberExpression",object:e,property:{type:"Identifier",name:t.value},computed:!1}}else if(this.match(c.LBRACKET)){let t=this.parseExpression();this.consume(c.RBRACKET,"Expected ]"),e={type:"MemberExpression",object:e,property:t,computed:!0}}else if(this.isGenericCallStart()){this.advance();let t=[];do t.push(this.parseTypeAnnotation());while(this.match(c.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.");if(this.check(c.LPAREN))this.advance(),e=this.finishCall(e,t);else throw this.error(this.peek(),"Expected ( after generic arguments.")}else break;return e}finishCall(e,t){let l=[];if(!this.check(c.RPAREN))do if((this.check(c.IDENTIFIER)||this.check(c.KEYWORD))&&this.peekNext()?.value==="="){let h=this.consumeIdentifierLike("Expected argument name.").value;this.advance();let O=this.parseExpression();l.push({type:"AssignmentExpression",operator:"=",left:{type:"Identifier",name:h},right:O})}else l.push(this.parseExpression());while(this.match(c.COMMA));return this.consume(c.RPAREN,"Expected ) after arguments."),{type:"CallExpression",callee:e,arguments:l,typeArguments:t}}consumeIdentifierLike(e){if(this.check(c.IDENTIFIER)||this.check(c.KEYWORD))return this.advance();throw this.error(this.peek(),e)}isGenericCallStart(){if(!(this.check(c.OPERATOR)&&this.peek().value==="<"))return!1;let e=this.current,t=0;for(;e<this.tokens.length;){let l=this.tokens[e];if(l.type===c.OPERATOR&&l.value==="<"){t++,e++;continue}if(l.type===c.OPERATOR&&l.value===">"){if(t--,t===0)return this.tokens[e+1]?.type===c.LPAREN;if(t<0)return!1;e++;continue}if(t>0&&!(l.type===c.IDENTIFIER||l.type===c.KEYWORD||l.type===c.COMMA||l.type===c.LBRACKET||l.type===c.RBRACKET))return!1;e++}return!1}},pr=class extends ur{parse(){return this.parseWithErrors().program}parseWithErrors(){this.errors=[];let e=[],t=5;for(;!this.isAtEnd();)if(!this.match(c.NEWLINE))try{let l=this.parseStatement();l&&e.push(l)}catch(l){if(l instanceof Ct)this.errors.push(l);else if(l instanceof Error){let h=this.peek();this.errors.push(new Ct(l.message,h.line,h.column,h.value))}this.synchronize()}return{program:{type:"Program",body:e,version:t},errors:this.errors,hasErrors:this.errors.length>0}}getErrors(){return[...this.errors]}parseStatement(){if(this.match(c.KEYWORD)){let t=this.previous().value;switch(t){case"if":return this.parseIfStatement();case"for":return this.parseForStatement();case"while":return this.parseWhileStatement();case"return":return this.parseReturnStatement();case"break":return{type:"BreakStatement"};case"continue":return{type:"ContinueStatement"};case"var":case"varip":case"const":case"let":return this.parseQualifiedDeclarationList(t);case"switch":return this.parseSwitchStatement();case"type":return this.parseTypeDefinition();case"import":return this.parseImportStatement();case"export":return this.parseExportDeclaration();case"method":return this.parseMethodDeclaration()}this.current--}if(this.check(c.IDENTIFIER)&&this.peekNext()?.type===c.LPAREN&&this.isFunctionDeclaration())return this.parseFunctionDeclaration();if(this.check(c.IDENTIFIER)||this.check(c.LBRACKET)||this.checkTypeAnnotation()){let t=this.current;try{let l=this.parseVariableOrAssignment();if(!this.check(c.COMMA))return l;let h=[l];for(;this.match(c.COMMA);)h.push(this.parseVariableOrAssignment());return{type:"BlockStatement",body:h}}catch(l){if(!(l instanceof Ct))throw l;this.current=t}}let e=this.parseExpression();if(this.check(c.COMMA)){let t=[{type:"ExpressionStatement",expression:e}];for(;this.match(c.COMMA);)t.push({type:"ExpressionStatement",expression:this.parseExpression()});if(this.match(c.NEWLINE)||this.check(c.DEDENT)||this.isAtEnd())return{type:"BlockStatement",body:t};throw this.error(this.peek(),"Expected newline after statement.")}if(this.match(c.NEWLINE)||this.check(c.DEDENT)||this.isAtEnd())return{type:"ExpressionStatement",expression:e};throw this.error(this.peek(),"Expected newline after statement.")}parseBlock(){for(;this.match(c.NEWLINE););this.consume(c.INDENT,"Expected indentation for block.");let e=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let t=this.parseStatement();t&&e.push(t)}return this.consume(c.DEDENT,"Expected end of block (dedent)."),{type:"BlockStatement",body:e}}parseIfStatement(){let e=this.parseExpression(),t;this.check(c.NEWLINE)?(this.advance(),t=this.parseBlock()):t=this.parseBlock();let l;return this.check(c.KEYWORD)&&this.peek().value==="else"&&(this.advance(),this.check(c.NEWLINE)?(this.advance(),l=this.parseBlock()):this.check(c.KEYWORD)&&this.peek().value==="if"?(this.advance(),l=this.parseIfStatement()):l=this.parseBlock()),{type:"IfStatement",test:e,consequent:t,alternate:l}}parseWhileStatement(){let e=this.parseExpression();return this.match(c.NEWLINE)?{type:"WhileStatement",test:e,body:this.parseBlock()}:{type:"WhileStatement",test:e,body:this.parseBlock()}}parseForStatement(){let e;if(this.match(c.LBRACKET)){let l=[];do{let N=this.consume(c.IDENTIFIER,"Expected identifier in tuple.").value;l.push({type:"Identifier",name:N})}while(this.match(c.COMMA));if(this.consume(c.RBRACKET,"Expected ]"),e=l,this.check(c.KEYWORD)&&this.peek().value==="in")this.advance();else throw this.error(this.peek(),'Expected "in" after tuple in for loop.');let h=this.parseExpression(),O;if(this.match(c.NEWLINE))O=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:e,right:h,body:O}}let t={type:"Identifier",name:this.consume(c.IDENTIFIER,"Expected variable name after for.").value};if(this.check(c.KEYWORD)&&this.peek().value==="in"){this.advance();let l=this.parseExpression(),h;if(this.match(c.NEWLINE))h=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:t,right:l,body:h}}if(this.check(c.OPERATOR)&&this.peek().value==="="){this.advance();let l=this.parseExpression(),h=this.consume(c.IDENTIFIER,'Expected "to" in for loop.');if(h.value!=="to")throw this.error(h,'Expected "to".');let O=this.parseExpression(),N;if(this.check(c.IDENTIFIER)&&this.peek().value==="by"&&(this.advance(),N=this.parseExpression()),this.match(c.NEWLINE)){let A=this.parseBlock();return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:t,right:l},test:{type:"BinaryExpression",operator:"<=",left:t,right:O},update:N,body:A}}throw this.error(this.peek(),"Expected newline before loop body.")}throw this.error(this.peek(),'Expected "=" or "in" in for loop.')}parseReturnStatement(){return this.check(c.NEWLINE)?{type:"ReturnStatement"}:{type:"ReturnStatement",argument:this.parseExpression()}}parseSwitchStatement(){let e;this.match(c.NEWLINE)||(e=this.parseExpression(),this.consume(c.NEWLINE,"Expected newline after switch discriminant.")),this.consume(c.INDENT,"Expected indentation for switch body.");let t=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let l=null;if(this.check(c.OPERATOR)&&this.peek().value==="=>")this.advance(),l=null;else{l=this.parseExpression();let O=this.consume(c.OPERATOR,"Expected => in switch case.");if(O.value!=="=>")throw this.error(O,"Expected =>")}let h;this.match(c.NEWLINE)?h=this.parseBlock():h=this.parseExpression(),t.push({type:"SwitchCase",test:l,consequent:h}),this.match(c.NEWLINE)}return this.consume(c.DEDENT,"Expected dedent after switch."),{type:"SwitchStatement",discriminant:e,cases:t}}parseTypeDefinition(){let e=this.consume(c.IDENTIFIER,"Expected type name.").value;this.consume(c.NEWLINE,"Expected newline after type name."),this.consume(c.INDENT,"Expected indentation for type fields.");let t=[];for(;!this.check(c.DEDENT)&&!this.isAtEnd();){if(this.match(c.NEWLINE))continue;let l;if(this.checkTypeAnnotation())l=this.parseTypeAnnotation();else if(this.isUserTypeFieldPrefix())for(this.advance();this.check(c.LBRACKET)&&this.peekNext()?.type===c.RBRACKET;)this.advance(),this.advance();let h=this.consume(c.IDENTIFIER,"Expected field name.").value,O=null;this.check(c.OPERATOR)&&this.peek().value==="="&&(this.advance(),O=this.parseExpression()),t.push({type:"VariableDeclaration",id:{type:"Identifier",name:h},init:O,kind:"let",typeAnnotation:l}),this.match(c.NEWLINE)}return this.consume(c.DEDENT,"Expected dedent after type definition."),{type:"TypeDefinition",name:e,fields:t}}parseFunctionDeclaration(){let e=this.consume(c.IDENTIFIER,"Expected function name.").value;this.consume(c.LPAREN,"Expected ( after function name.");let t=[];if(!this.check(c.RPAREN))do{let O;if(this.check(c.IDENTIFIER)){let A=this.peekNext();if((A?.type===c.IDENTIFIER||A?.value==="<"||this.checkTypeAnnotation())&&(this.checkTypeAnnotation()||A?.type===c.IDENTIFIER&&!["=",",",")"].includes(A.value)))try{let j=this.current;O=this.parseTypeAnnotation(),this.check(c.IDENTIFIER)||(this.current=j,O=void 0)}catch{O=void 0}}let N=this.consume(c.IDENTIFIER,"Expected parameter name.").value;t.push({type:"Identifier",name:N,typeAnnotation:O}),this.check(c.OPERATOR)&&this.peek().value==="="&&(this.advance(),this.parseExpression())}while(this.match(c.COMMA));this.consume(c.RPAREN,"Expected ) after parameters.");let l=this.consume(c.OPERATOR,"Expected =>");if(l.value!=="=>")throw this.error(l,"Expected => in function declaration.");let h;return this.match(c.NEWLINE)?h=this.parseBlock():h=this.parseExpression(),{type:"FunctionDeclaration",id:{type:"Identifier",name:e},params:t,body:h}}isUserTypeFieldPrefix(){if(!this.check(c.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===c.LBRACKET&&this.tokens[e+1]?.type===c.RBRACKET;)e+=2;return this.tokens[e]?.type===c.IDENTIFIER}isUserTypePrefix(){if(!this.check(c.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===c.LBRACKET&&this.tokens[e+1]?.type===c.RBRACKET;)e+=2;if(this.tokens[e]?.type!==c.IDENTIFIER)return!1;let t=this.tokens[e+1];return!t||t.type!==c.OPERATOR?!1:["=",":=","+=","-=","*=","/=","%="].includes(t.value)}parseVariableOrAssignment(){let e=this.tryParseLeadingTypeAnnotation(),t;if(this.match(c.LBRACKET)){let A=[];do{let j=this.consume(c.IDENTIFIER,"Expected identifier in tuple.").value;A.push({type:"Identifier",name:j})}while(this.match(c.COMMA));this.consume(c.RBRACKET,"Expected ]"),t=A}else{let A={type:"Identifier",name:this.consume(c.IDENTIFIER,"Expected identifier.").value};for(;this.match(c.DOT);){let j=this.consumeIdentifierLike("Expected property name after .").value;A={type:"MemberExpression",object:A,property:{type:"Identifier",name:j},computed:!1}}t=A}let l=this.consume(c.OPERATOR,"Expected = or :="),h=l.value,O=new Set(["+=","-=","*=","/=","%="]);if(h!=="="&&h!==":="&&!O.has(h))throw this.error(l,"Expected = or := in assignment.");let N=this.parseExpression();if(h===":="||O.has(h)||h==="="&&!Array.isArray(t)&&t.type==="MemberExpression")return{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:h===":="?":=":h==="="?"=":h,left:t,right:N}};if(!Array.isArray(t)&&t.type==="MemberExpression")throw this.error(this.peek(),"Invalid variable declaration with member expression.");return{type:"VariableDeclaration",id:t,init:N,kind:"let",typeAnnotation:e}}parseVariableDeclaration(e){let t=this.tryParseLeadingTypeAnnotation(),l=this.consume(c.IDENTIFIER,"Expected variable name.").value;this.consume(c.OPERATOR,"Expected =");let h=this.parseExpression();return{type:"VariableDeclaration",id:{type:"Identifier",name:l},init:h,kind:e,typeAnnotation:t}}parseQualifiedDeclarationList(e){let t=this.parseVariableDeclaration(e);if(!this.check(c.COMMA))return t;let l=[t];for(;this.match(c.COMMA);){let h=e;this.check(c.KEYWORD)&&["var","varip","const","let"].includes(this.peek().value)&&(h=this.advance().value),l.push(this.parseQualifiedListItem(h))}return{type:"BlockStatement",body:l}}parseQualifiedListItem(e){let t=this.tryParseLeadingTypeAnnotation(),l=this.consume(c.IDENTIFIER,"Expected variable name.").value,h=this.consume(c.OPERATOR,"Expected = or :="),O=h.value,N=new Set(["+=","-=","*=","/=","%="]);if(O!=="="&&O!==":="&&!N.has(O))throw this.error(h,"Expected = or := in assignment.");let A=this.parseExpression();return O===":="||N.has(O)?{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:O===":="?":=":O,left:{type:"Identifier",name:l},right:A}}:{type:"VariableDeclaration",id:{type:"Identifier",name:l},init:A,kind:e,typeAnnotation:t}}parseImportStatement(){let e=this.consume(c.STRING,"Expected library path string.").value,t;return(this.check(c.KEYWORD)||this.check(c.IDENTIFIER))&&this.peek().value==="as"&&(this.advance(),t=this.consume(c.IDENTIFIER,"Expected alias name.").value),{type:"ImportStatement",source:e,as:t}}parseExportDeclaration(){if(this.check(c.KEYWORD)){let e=this.peek().value;if(e==="type"){this.advance();let t=this.parseTypeDefinition();return t.export=!0,t}if(["var","varip","const","let"].includes(e)){this.advance();let t=this.parseVariableDeclaration(e);return t.export=!0,t}if(e==="method"){this.advance();let t=this.parseMethodDeclaration();return t.export=!0,t}}if(this.check(c.IDENTIFIER)&&this.peekNext()?.type===c.LPAREN&&this.isFunctionDeclaration()){let e=this.parseFunctionDeclaration();return e.export=!0,e}throw this.error(this.peek(),"Unexpected export target.")}parseMethodDeclaration(){let e=this.parseFunctionDeclaration();return e.isMethod=!0,e}parseTypeAnnotation(){let e=this.consume(c.IDENTIFIER,"Expected type name.").value,t;if(this.matchOperator("<")){t=[];do t.push(this.parseTypeAnnotation());while(this.match(c.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.")}for(;this.check(c.LBRACKET)&&this.peekNext()?.type===c.RBRACKET;)this.advance(),this.advance();return{type:"TypeAnnotation",name:e,arguments:t}}tryParseLeadingTypeAnnotation(){if(!this.checkTypeAnnotation()&&!this.isUserTypePrefix())return;let e=this.current;try{let t=this.parseTypeAnnotation();if(!this.check(c.IDENTIFIER)){this.current=e;return}return t}catch{this.current=e;return}}parsePrimary(){if(this.check(c.KEYWORD)&&this.peek().value==="if")return this.advance(),this.parseIfExpression();if(this.check(c.KEYWORD)&&this.peek().value==="switch"){this.advance();let e=this.parseSwitchStatement();return{type:"SwitchExpression",discriminant:e.discriminant,cases:e.cases}}if(this.match(c.NUMBER)){let e=this.previous();return this.withLocation({type:"Literal",value:Number(e.value),raw:e.value,kind:"number"},e)}if(this.match(c.STRING)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"string"},e)}if(this.match(c.BOOLEAN)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value==="true",raw:e.value,kind:"boolean"},e)}if(this.match(c.NA)){let e=this.previous();return this.withLocation({type:"Literal",value:null,raw:"na",kind:"na"},e)}if(this.match(c.COLOR)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"color"},e)}if(this.match(c.IDENTIFIER)){let e=this.previous();return this.withLocation({type:"Identifier",name:e.value},e)}if(this.match(c.LPAREN)){let e=this.parseExpression();return this.consume(c.RPAREN,"Expected ) after expression."),e}if(this.match(c.LBRACKET)){let e=this.previous(),t=[];if(!this.check(c.RBRACKET))do t.push(this.parseExpression());while(this.match(c.COMMA));return this.consume(c.RBRACKET,"Expected ] after array elements."),this.withLocation({type:"ArrayExpression",elements:t},e)}throw this.error(this.peek(),"Expect expression.")}parseIfExpression(){let e=[],t=this.parseExpression(),l=this.parseIfExpressionConsequent();for(e.push({type:"SwitchCase",test:t,consequent:l});this.check(c.KEYWORD)&&this.peek().value==="else";){if(this.advance(),this.check(c.KEYWORD)&&this.peek().value==="if"){this.advance();let O=this.parseExpression(),N=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:O,consequent:N});continue}let h=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:null,consequent:h});break}return{type:"SwitchExpression",discriminant:void 0,cases:e}}parseIfExpressionConsequent(){return this.match(c.NEWLINE)?this.parseBlock():this.parseExpression()}isFunctionDeclaration(){let e=this.current+1;if(this.tokens[e].type!==c.LPAREN)return!1;for(;e<this.tokens.length&&this.tokens[e].type!==c.RPAREN;)e++;return e>=this.tokens.length?!1:(e++,this.tokens[e]?.value==="=>")}};var rn=1e6;function sn(e){if(e.length>1e6)throw new Error(`Input too large: ${e.length} characters exceeds maximum of ${rn}`)}function at(e){return sn(e),new pr(new or(e).tokenize()).parse()}var de=()=>{throw Error("Unsupported or invalid Pine subset syntax")},dr=new Map([["or",1],["and",2],["==",3],["!=",3],[">",4],["<",4],[">=",4],["<=",4],["+",5],["-",5],["*",6],["/",6],["%",6]]),we=e=>({type:"Identifier",name:e}),Nt=(e,t)=>({type:"Literal",value:e,kind:t}),Pt=/[ \t]+|\/\/[^\n]*|\n|[A-Za-z_][A-Za-z0-9_]*|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|"(?:[^"\\\n]|\\["\\])*"|'(?:[^'\\\n]|\\['\\])*'|#[0-9a-fA-F]{8}(?![0-9a-fA-F])|#[0-9a-fA-F]{6}(?![0-9a-fA-F])|=>|:=|\+=|-=|\*=|\/=|%=|==|!=|>=|<=|[()+*/%.,?=:<>\[\]-]/gy;function fr(e){let t=0,l=!0,h=0,O=[];for(;t<e.length;){Pt.lastIndex=t;let N=Pt.exec(e);N||de();let A=N[0];if(t=Pt.lastIndex,/^[ \t]/.test(A)){l&&(h+=A.replace(/\t/g,"    ").length);continue}if(!A.startsWith("//")){if(A===`
`){O.push(A),l=!0,h=0;continue}l&&(h&&O.push("INDENT:"+h),l=!1),O.push(A),O.length>4096&&de()}}return O}function mr(e){let t=fr(e),l=[],h=0,O=0,N=()=>t[h],A=()=>t[h++],j=E=>N()===E&&(++h,!0),V=E=>{j(E)||de()},Ie=[":=","+=","-=","*=","/=","%="],ne=E=>typeof E=="string"&&/^[A-Za-z_][A-Za-z0-9_]*$/.test(E)&&!["if","for","while","switch","var","varip","let","const","import","export","type","method","return","and","or","not","true","false","na"].includes(E);function Ne(){let E=A();if(E==="("){let k=Z();return V(")"),k}if(E==="["){let k=[];do k.push(Z()),k.length>8&&de();while(j(","));return V("]"),{type:"ArrayExpression",elements:k}}if(E==="switch"){let k=N()===`
`?null:Z(),X=[];for(;N()===`
`&&t[h+1]==="INDENT:4";){A(),A();let D=N()==="=>"?null:Z();V("=>"),X.push({type:"SwitchCase",test:D,consequent:Z()}),X.length>16&&de()}return X.length||de(),{type:"SwitchExpression",...k?{discriminant:k}:{},cases:X}}if(["not","+","-"].includes(E))return{type:"UnaryExpression",operator:E,argument:Z(7),prefix:!0};if(typeof E=="string"&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(E))return Nt(E,"color");if(E==="true"||E==="false")return Nt(E==="true","boolean");if(E==="na"&&N()!=="(")return Nt(null,"na");if(E==="na"&&N()==="(")return we(E);if(typeof E=="string"&&/^(?:\d|\.\d)/.test(E)){let k=Number(E);return Number.isFinite(k)||de(),Nt(k,"number")}if(typeof E=="string"&&/^["']/.test(E))return Nt(E.slice(1,-1).replace(/\\(["'\\])/g,"$1"),"string");if(ne(E))return we(E);de()}function Z(E=0){++O>40&&de();let k=Ne();for(;;){if(j(".")){let re=A();ne(re)||de(),k={type:"MemberExpression",object:k,property:we(re),computed:!1};continue}if(j("[")){let re=Z();V("]"),k={type:"MemberExpression",object:k,property:re,computed:!0};continue}let X;if(k.type==="MemberExpression"&&!k.computed&&["array","matrix","map"].includes(k.object.name)&&k.property.name==="new"&&N()==="<"){A();let re=[],Y=k.object.name==="map"?2:1;for(let te=0;te<Y;te++){te&&V(",");let z=A();["float","int","bool","string"].includes(z)||de(),re.push(z)}V(">"),N()!=="("&&de(),X=re.map(te=>({type:"TypeAnnotation",name:te}))}if(j("(")){let re=[];if(!j(")"))for(;;){if(ne(N())&&t[h+1]==="="){let Y=we(A());V("="),re.push({type:"AssignmentExpression",operator:"=",left:Y,right:Z()})}else re.push(Z());if(j(")"))break;V(",")}k={type:"CallExpression",callee:k,arguments:re,...X?{typeArguments:X}:{}};continue}let D=N(),H=dr.get(D);if(H===void 0||H<E)break;A(),k={type:"BinaryExpression",operator:D,left:k,right:Z(H+1)}}if(E===0&&j("?")){let X=Z();V(":"),k={type:"ConditionalExpression",test:k,consequent:X,alternate:Z()}}return O--,k}function ge(E){if(E>16&&de(),j("if")){let k=Z(),X=he(E+4),D=null,H=h;return j(`
`)&&(E===0||j("INDENT:"+E))&&j("else")?D=he(E+4):h=H,{type:"IfStatement",test:k,consequent:X,...D?{alternate:D}:{}}}if(j("for")){let k;if(j("[")){let Y=A();V(",");let te=A();V("]"),(!ne(Y)||!ne(te)||Y===te)&&de(),k=[we(Y),we(te)]}else{let Y=A();ne(Y)||de(),k=we(Y)}if(j("in"))return{type:"ForInStatement",left:k,right:Z(),body:he(E+4)};Array.isArray(k)&&de();let X=k.name;V("=");let D=Z();V("to");let H=Z(),re=j("by")?Z():null;return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:we(X),right:D},test:{type:"BinaryExpression",operator:"<=",left:we(X),right:H},...re?{update:re}:{},body:he(E+4)}}if(j("while"))return{type:"WhileStatement",test:Z(),body:he(E+4)};de()}function he(E,k=!1){E>16&&de();let X=[];for(;N()===`
`&&t[h+1]==="INDENT:"+E;){A(),A();let D;if(["if","for","while"].includes(N())&&!k)D=ge(E);else if(ne(N())&&Ie.includes(t[h+1])){let H=A();D={type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:A(),left:we(H),right:Z()}}}else if(ne(N())&&t[h+1]==="="){let H=A();V("="),D={type:"VariableDeclaration",id:we(H),init:Z(),kind:"let"}}else{let H=Z();!k&&(H.type!=="CallExpression"||!["array","table","line","box","label","strategy","runtime"].includes(H.callee?.object?.name))&&de(),D={type:"ExpressionStatement",expression:H}}X.push(D),X.length>16&&de()}return X.length||de(),{type:"BlockStatement",body:X}}for(;h<t.length;)if(!j(`
`)){if(j("type")){let E=A();ne(E)||de();let k=[];for(;N()===`
`&&t[h+1]==="INDENT:4";){A(),A();let X=A();["float","int","bool","string"].includes(X)||de();let D=A();ne(D)||de();let H=j("=")?Z():null;k.push({type:"VariableDeclaration",id:we(D),init:H,kind:"let",typeAnnotation:{type:"TypeAnnotation",name:X}}),k.length>8&&de()}k.length||de(),l.push({type:"TypeDefinition",name:E,fields:k})}else if(j("method")){let E=A();ne(E)||de(),V("(");let k=A(),X=A();(!ne(k)||!ne(X))&&de(),V(")"),V("=>"),V(`
`),V("INDENT:4");let D=Z();l.push({type:"FunctionDeclaration",id:we(E),params:[{...we(X),typeAnnotation:{type:"TypeAnnotation",name:k}}],body:{type:"BlockStatement",body:[{type:"ExpressionStatement",expression:D}]},isMethod:!0})}else if(["if","for","while"].includes(N()))l.push(ge(0));else if(j("[")){let E=[];do{let k=A();ne(k)||de(),E.push(we(k)),E.length>8&&de()}while(j(","));V("]"),V("="),l.push({type:"VariableDeclaration",id:E,init:Z(),kind:"let"})}else if(ne(N())&&ne(t[h+1])&&t[h+2]==="="){let E=A(),k=A();V("="),l.push({type:"VariableDeclaration",id:we(k),init:Z(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:E}})}else if(N()==="array"&&t[h+1]==="<"){A(),V("<");let E=A();["float","int","bool","string"].includes(E)||de(),V(">");let k=A();ne(k)||de(),V("="),l.push({type:"VariableDeclaration",id:we(k),init:Z(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:E}]}})}else if(["var","varip"].includes(N())){let E=A(),k;if(j("array")){V("<");let D=A();["float","int","bool","string"].includes(D)||de(),V(">"),k={type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:D}]}}else ne(N())&&ne(t[h+1])&&(k={type:"TypeAnnotation",name:A()});let X=A();ne(X)||de(),V("="),l.push({type:"VariableDeclaration",id:we(X),init:Z(),kind:E,...k?{typeAnnotation:k}:{}})}else if(ne(N())&&Ie.includes(t[h+1])){let E=A(),k=A();l.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:k,left:we(E),right:Z()}})}else if(ne(N())&&t[h+1]==="="){let E=A();V("="),l.push({type:"VariableDeclaration",id:we(E),init:Z(),kind:"let"})}else{let E=h,k=[],X=null;if(ne(N())&&t[h+1]==="("){let D=A();A();let H=!0;if(!j(")"))for(;;){if(!ne(N())){H=!1;break}let re=A();if(ne(N())){if(!["float","int","bool","string"].includes(re)){H=!1;break}k.push({...we(A()),typeAnnotation:{type:"TypeAnnotation",name:re}})}else k.push(we(re));if(k.length>8){H=!1;break}if(j(")"))break;if(!j(",")){H=!1;break}}H&&j("=>")&&(X={type:"FunctionDeclaration",id:we(D),params:k,body:N()===`
`?he(4,!0):Z()})}if(X)l.push(X);else{h=E;let D=Z();j(":=")?((D.type!=="MemberExpression"||D.computed)&&de(),l.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:":=",left:D,right:Z()}})):j("=>")?((D.type!=="CallExpression"||D.callee.type!=="Identifier"||D.arguments.some(H=>H.type!=="Identifier")||D.arguments.length>8)&&de(),l.push({type:"FunctionDeclaration",id:D.callee,params:D.arguments,body:N()===`
`?he(4,!0):Z()})):l.push({type:"ExpressionStatement",expression:D})}}h<t.length&&V(`
`),l.length>128&&de()}return l}function mt(e,t){let l=O=>JSON.stringify(O,(N,A)=>["loc","start","end","raw"].includes(N)?void 0:A),h=O=>Array.isArray(O)?O.map(h):O&&typeof O=="object"?Object.fromEntries(Object.keys(O).filter(N=>!["loc","start","end","raw"].includes(N)).sort().map(N=>[N,h(O[N])])):O;l(h(mr(e)))!==l(h(t.body))&&de()}var hr=/^[ \t]*\/\/[ \t]*@version[ \t]*=[ \t]*(\d+)[ \t]*$/gm;function Mt(e){return String(e??"").replace(/\r\n?/g,`
`).replace(hr,"//@version=$1")}var an=/^[A-Za-z_][A-Za-z0-9_]{0,63}\/[A-Za-z_][A-Za-z0-9_]{0,63}\/[1-9][0-9]{0,8}$/;function Tt(e,{historical:t=!1}={}){return Array.isArray(e)&&e.length<=(t?32:8)&&new Set(e.map(l=>l?.id)).size===e.length&&e.every(l=>l&&typeof l=="object"&&Object.keys(l).length===2&&typeof l.id=="string"&&(t?/^[A-Za-z_][A-Za-z0-9_-]{0,63}\/[A-Za-z_][A-Za-z0-9_]{0,63}\/[1-9][0-9]{0,8}$/.test(l.id):an.test(l.id))&&typeof l.source=="string"&&l.source.length>0&&l.source.length<=(t?131072:16384))&&e.reduce((l,h)=>l+h.source.length,0)<=(t?524288:32768)}function vt(e){if(typeof e!="string"||e.length>16384)throw Error("Invalid Pine source size");let t=e.replace(/\r\n?/g,`
`).split(`
`),l=[],h=new Set;return{code:t.map(N=>{if(!/^\s*import\b/.test(N))return N;let A=/^import\s+([A-Za-z_][A-Za-z0-9_]*\/[A-Za-z_][A-Za-z0-9_]*\/[1-9][0-9]*)(?:\s+as\s+([A-Za-z_][A-Za-z0-9_]*))?\s*(?:\/\/.*)?$/.exec(N);if(!A||!an.test(A[1])||l.length>=8)throw Error("Invalid Pine import");let j=A[2]??A[1].split("/")[1];if(h.has(j))throw Error("Duplicate Pine library alias");return h.add(j),l.push({id:A[1],alias:j}),""}).join(`
`),imports:l}}function on(e){let{code:t,imports:l}=vt(e.source.trimStart()),h=t.split(`
`);if(!/^\/\/@version=[56]\s*$/.test(h[0]))throw Error("Pine library version required");let O=h.findIndex((A,j)=>j>0&&!/^\s*(?:\/\/.*)?$/.test(A));if(O<0||!/^library\(\s*"[^"\\\n]{1,120}"\s*(?:,\s*overlay\s*=\s*(?:true|false)\s*)?\)\s*$/.test(h[O]))throw Error("Invalid Pine library declaration");h[O]='indicator("Library")';let N=new Set;for(let A=O+1;A<h.length;A++){if(!/^export\b/.test(h[A]))continue;let j=/^export\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(h[A]);if(!j||N.has(j[1]))throw Error("Invalid library export");N.add(j[1]),h[A]=h[A].replace(/^export\s+/,"")}if(!N.size)throw Error("Library has no supported exports");return{code:h.join(`
`),imports:l,exports:N}}var oe=Number.isFinite,ht=["open","high","low","close","volume"],o=e=>{throw Error(e)},U=e=>e?.type==="Identifier"?e.name:null,Ue=e=>e?.type==="MemberExpression"&&!e.computed?U(e.object)+"."+U(e.property):null,Me=e=>U(e)||Ue(e),ye=e=>e?.type==="Literal"?e.value:o("Literal argument required"),Be=e=>oe(e)?e:NaN,gt=["float","int","bool","string"],qe=(e,t)=>e==="float"?typeof t=="number":e==="int"?typeof t=="number"&&(Number.isNaN(t)||Number.isSafeInteger(t)):e==="bool"?typeof t=="boolean":e==="string"?typeof t=="string"&&t.length<=120:!1,Oe=(e,t)=>oe(e)&&oe(t),nt={"+":(e,t)=>Oe(e,t)||typeof e=="string"&&typeof t=="string"&&(e+t).length<=120?e+t:NaN,"-":(e,t)=>Oe(e,t)?e-t:NaN,"*":(e,t)=>Oe(e,t)?e*t:NaN,"/":(e,t)=>Oe(e,t)&&t!==0?e/t:NaN,"%":(e,t)=>Oe(e,t)&&t!==0?e%t:NaN,">":(e,t)=>Oe(e,t)&&e>t,"<":(e,t)=>Oe(e,t)&&e<t,">=":(e,t)=>Oe(e,t)&&e>=t,"<=":(e,t)=>Oe(e,t)&&e<=t,"==":(e,t)=>(Oe(e,t)||typeof e=="boolean"&&typeof t=="boolean"||typeof e=="string"&&typeof t=="string")&&e===t,"!=":(e,t)=>(Oe(e,t)||typeof e=="boolean"&&typeof t=="boolean"||typeof e=="string"&&typeof t=="string")&&e!==t,and:(e,t)=>ke(e)&&ke(t),or:(e,t)=>ke(e)||ke(t)};function ke(e){return typeof e!="boolean"&&o("Boolean condition required"),e}function ln(e){return(!Number.isInteger(e)||e<1||e>500)&&o("Length must be an integer between 1 and 500"),e}function rt(e,t,l){let h=[],O=[],N=NaN;for(let A of e){if(oe(A)){if(O.push(A),O.length>t&&O.shift(),l==="ema"&&oe(N))N+=2/(t+1)*(A-N);else if(l==="rma"&&oe(N))N+=(A-N)/t;else if(O.length===t){let j=O.reduce((V,Ie)=>V+Ie,0)/t;["sma","rma","ema"].includes(l)&&(N=j),l==="wma"&&(N=O.reduce((V,Ie,ne)=>V+Ie*(ne+1),0)/(t*(t+1)/2)),l==="stdev"&&(N=Math.sqrt(O.reduce((V,Ie)=>V+(Ie-j)**2,0)/t))}}h.push(N)}return h}var gr=/^\/\/@version=(5|6)[ \t]*\n/;function ct(e,t,{interval:l,now:h=Date.now(),alertReplay:O=!1,contexts:N=[],economicContexts:A=[],symbol:j,libraries:V=[],workspaceHistory:Ie=!1}={}){let ne=Ie?2e4:2e3;(typeof e!="string"||e.length>16384||!Array.isArray(t)||t.length<1||t.length>ne)&&o("Invalid input size"),Tt(V)||o("Invalid Pine library source pack");let Ne=Mt(e).trimStart().replace(/^(?:(?:[ \t]*\/\/(?![ \t]*@version\b)[^\n]*|[ \t]*)\n)+/,""),{code:Z,imports:ge}=vt(Ne),he=gr.exec(Z);(!he||/^\s*\/\/\s*@version\b/m.test(Z.slice(he[0].length)))&&o("Pine v5 or v6 required");let E=at(Z);mt(Z,E),(E?.type!=="Program"||!E.body?.length||E.body.length>128)&&o("Invalid program");let k=E.body[0]?.expression;(k?.type!=="CallExpression"||U(k.callee)!=="indicator")&&o("Only indicator declarations are supported");let X=he[1]==="6",D=null,H=new Set,re={line:50,box:50,label:50},Y=["title","shorttitle","overlay"];for(let[i,a]of k.arguments.entries()){let P=a.type==="AssignmentExpression"&&a.operator==="=";!P&&i>=Y.length&&o("Unsupported indicator option");let v=P?U(a.left):Y[i];(!v||H.has(v))&&o("Unsupported indicator option");let C=ye(P?a.right:a),M=/^max_(lines|boxes|labels)_count$/.exec(v);M?((!Number.isSafeInteger(C)||C<1||C>500)&&o("Drawing count limit"),re[{lines:"line",boxes:"box",labels:"label"}[M[1]]]=C):v==="title"||v==="shorttitle"?(typeof C!="string"||C.length>120)&&o("Unsupported indicator option"):v==="precision"?((!Number.isSafeInteger(C)||C<0||C>16)&&o("Unsupported indicator option"),D=C):(!["overlay","dynamic_requests"].includes(v)||typeof C!="boolean")&&o("Unsupported indicator option"),H.add(v),v==="dynamic_requests"&&(X=C)}H.has("title")||o("Only indicator declarations are supported");let te=t.length,z=i=>Array(te).fill(i),b=new Map;for(let i of ht)b.set(i,t.map(a=>Be(a[i])));b.set("hl2",t.map(i=>(i.high+i.low)/2)),b.set("hlc3",t.map(i=>(i.high+i.low+i.close)/3)),b.set("ohlc4",t.map(i=>(i.open+i.high+i.low+i.close)/4)),b.set("bar_index",t.map((i,a)=>a)),b.set("time",t.map(i=>i.openTime));let ae=i=>t.map((a,P)=>P?Math.max(a.high-a.low,Math.abs(a.high-t[P-1].close),Math.abs(a.low-t[P-1].close)):i?a.high-a.low:NaN),le=t.map(i=>Number.isSafeInteger(i.openTime)&&i.openTime%864e5===0);function J(i,a=le){let P=NaN,v=NaN,C=!1;return i.map((M,S)=>{let R=Be(M),m=Be(t[S].volume),T=a[S];if(Number.isNaN(R))return NaN;if(T===!0||typeof T=="number"&&oe(T)&&T!==0)P=R*m,v=m,C=!0;else if(C)P+=R*m,v+=m;else return NaN;return Be(P/v)})}let W=new Map,q=[],xe=[],ue=new Map,fe=new Map,me=new Map,ve=new Map,Se=new Map,Je=new Map,Ae=new Map,Fe=0,ze=new Map;function Ke(i,a=0,P={left:512}){(!i||a>24||--P.left<0)&&o("Context expression exceeds limit");let v=C=>Ke(C,a+1,P);if(i.type==="Identifier"&&[...ht,"hl2","hlc3","ohlc4","bar_index"].includes(i.name))return i.name;if(i.type==="Identifier"&&ze.has(i.name))return"("+v(ze.get(i.name))+")";if(i.type==="Literal"&&oe(i.value)&&typeof i.value=="number")return String(i.value);if(i.type==="UnaryExpression"&&["+","-"].includes(i.operator))return"("+i.operator+v(i.argument)+")";if(i.type==="BinaryExpression"&&["+","-","*","/","%"].includes(i.operator))return"("+v(i.left)+i.operator+v(i.right)+")";if(i.type==="MemberExpression"&&i.computed&&Number.isInteger(ye(i.property))&&i.property.value>=0&&i.property.value<=2e3)return"("+v(i.object)+")["+i.property.value+"]";if(i.type==="CallExpression"&&["ta.sma","ta.ema","ta.rma","ta.wma","ta.stdev","ta.rsi","ta.change","ta.atr","ta.roc","ta.cci","ta.highest","ta.lowest","ta.stoch","ta.vwma","ta.variance","ta.dev","ta.linreg","ta.mom","ta.cum","math.sum","math.abs","math.sqrt","math.log","math.min","math.max","math.avg","math.pow","nz"].includes(Me(i.callee)))return Me(i.callee)+"("+i.arguments.map(v).join(",")+")";o("Unsupported higher timeframe expression; use numeric OHLCV and supported TA")}function xt(i,a){(!Number.isSafeInteger(l)||l<=0||i<=l||i%l||t.some((T,$)=>T.openTime%l||$&&T.openTime!==t[$-1].openTime+l))&&o("Higher timeframe requires aligned continuous base bars and a larger divisible interval");let P=Ke(a),v=i+":"+P;if(W.has(v))return W.get(v);let C=null,M=[],S=[];for(let T of t){let $=T.openTime,B=Math.floor($/i)*i;!C||C.openTime!==B?C={openTime:B,first:$,open:T.open,high:T.high,low:T.low,close:T.close,volume:T.volume}:(C.high=Math.max(C.high,T.high),C.low=Math.min(C.low,T.low),C.close=T.close,C.volume+=T.volume),C.first===B&&$+l===B+i&&$+l<=h&&M.push({...C}),S.push(M.length-1)}let R=M.length?ct("//@version="+he[1]+`
indicator("Higher context")
plot(`+P+")",M,{interval:i,now:h}).plots[0].points.map(T=>T.value===null?NaN:T.value):[],m=S.map(T=>T<0?NaN:R[T]);return W.set(v,m),m}function Re(i,a,P){let v=N.filter(d=>d.symbol===i&&d.interval===a);v.length!==1&&o("External market context not supplied");let C=v[0].candles,M=kt(a),S=v[0].reference===!0&&i==="CBOE:VIX"&&!!M;(!Number.isSafeInteger(l)||l<=0||!S&&(a<l||a%l||t.some(d=>d.openTime%l)))&&o("Unsupported external timeframe alignment"),(!Array.isArray(C)||!C.length||C.length>ne||C.some((d,p)=>!Number.isSafeInteger(d.openTime)||(S?_t(d.openTime,M)!==d.openTime:d.openTime%a)||p&&(S?d.openTime<=C[p-1].openTime:d.openTime!==C[p-1].openTime+a)||(S?ht.filter(y=>y!=="volume"):ht).some(y=>!oe(d[y]))))&&o("Invalid external market context");let R=Ke(P),m="external:"+JSON.stringify([i,a,R]);if(W.has(m))return W.get(m);let T=d=>S?Et(d.openTime,M):d.openTime+a,$=C.filter(d=>T(d)<=h),B=$.length?ct("//@version="+he[1]+`
indicator("External context")
plot(`+R+")",$,{interval:a,now:h}).plots[0].points.map(d=>d.value===null?NaN:d.value):[],F=-1,r=t.map(d=>{let p=Math.min(h,d.endExclusive??d.openTime+l);for(;F+1<$.length&&T($[F+1])<=p;)F++;return F<0||!S&&p>=$[F].openTime+2*a?NaN:B[F]});return W.set(m,r),r}function $e(i,a,P){(!Number.isSafeInteger(l)||!Number.isSafeInteger(a)||a>=l||l%a||t.some(B=>B.openTime%l))&&o("Invalid lower timeframe alignment");let v=N.filter(B=>B.symbol===i&&B.interval===a);v.length!==1&&o("Lower timeframe context not supplied");let C=v[0].candles;(!Array.isArray(C)||!C.length||C.length>ne||C.some((B,F)=>!Number.isSafeInteger(B.openTime)||B.openTime%a||F&&B.openTime!==C[F-1].openTime+a||ht.some(r=>!oe(B[r]))))&&o("Invalid lower timeframe context");let M=Ke(P),S="lower:"+JSON.stringify([i,a,M]);if(W.has(S))return W.get(S);let R=C.filter(B=>B.openTime+a<=h),m=R.length?ct("//@version="+he[1]+`
indicator("Lower context")
plot(`+M+")",R,{interval:a,now:h}).plots[0].points.map(B=>B.value===null?NaN:B.value):[],T=0,$=t.map(B=>{let F=Math.min(h,B.openTime+l),r=[];for(;T<R.length&&R[T].openTime<B.openTime;)T++;for(;T<R.length&&R[T].openTime+a<=F;)r.push(m[T++]),r.length>2e3&&o("Intrabar capacity exceeded");return r});return Fe+=$.reduce((B,F)=>B+F.length,0),Fe>262144&&o("Collection history budget exceeded"),W.set(S,$),$}let De={1:6e4,5:3e5,15:9e5,30:18e5,60:36e5,240:144e5,D:864e5,"1D":864e5};function bt(i,a){i.length!==3&&o("Only explicit lower timeframe requests supported");let P=Ge(i[0],"symbol"),v=Ge(i[1],"timeframe"),C=new Map;return P.map((M,S)=>{let R=M??j,m=v[S],T=De[m],$=JSON.stringify([R,T]);return(!R||!Object.hasOwn(De,m))&&o("Unknown lower timeframe context"),C.has($)||(C.size>=4&&o("Context selector exceeds four contexts"),C.set($,$e(R,T,a))),C.get($)[S]})}function Ge(i,a,P=0){if((P>12||!i)&&o("Context selector complexity exceeded"),a==="symbol"&&Ue(i)==="syminfo.tickerid")return z(null);if(i.type==="Literal"&&typeof i.value=="string"&&i.value.length<=120&&i.value)return z(i.value);if(i.type==="Identifier"&&Ae.has(i.name)){let v=Ae.get(i.name);return v.kind!==a&&o("Wrong context input type"),z(v.value)}if(i.type==="ConditionalExpression"&&X){let v=_(i.test,{stateful:!1}),C=Ge(i.consequent,a,P+1),M=Ge(i.alternate,a,P+1);return v.map((S,R)=>ke(S)?C[R]:M[R])}o("Unsupported context selector")}let St=0;function _(i,{stateful:a=!0,depth:P=0,scope:v=b,funcs:C=ue,active:M=null}={}){(!i||++St>512||P>32)&&o("Unsupported expression complexity");let S=(n,s=a,u=M)=>_(n,{stateful:s,depth:P+1,scope:v,funcs:C,active:u});if(i.type==="Literal"){if(i.kind==="na")return z(NaN);if(typeof i.value=="number"&&oe(i.value)||typeof i.value=="boolean"||typeof i.value=="string"&&i.value.length<=120)return z(i.value);o("Unsupported literal")}if(i.type==="Identifier")return v.has(i.name)||o("Unknown identifier: "+i.name),v.get(i.name);if(i.type==="MemberExpression"&&!i.computed){let n=Se.get(U(i.object));if(n&&v===b){let u=n.fields.get(U(i.property));return u||o("Unknown object field"),u}let s=v.get(U(i.object)+"."+U(i.property));if(s)return s}if(Ue(i)==="ta.vwap")return a||o("Conditionally evaluated TA unsupported"),J(b.get("hlc3"));if(Ue(i)==="ta.tr")return a||o("Conditionally evaluated TA unsupported"),ae(!1);if(i.type==="MemberExpression"&&i.computed){let n=ye(i.property);(!Number.isInteger(n)||n<0||n>2e3)&&o("Only literal history offsets supported");let s=S(i.object,a,null);return s.map((u,f)=>f>=n?s[f-n]:NaN)}if(i.type==="UnaryExpression"){let n=S(i.argument);if(i.operator==="-")return n.map(s=>-Be(s));if(i.operator==="+")return n.map(Be);if(i.operator==="not")return n.map((s,u)=>M&&!M[u]?!1:!ke(s));o("Unsupported unary operator")}if(i.type==="BinaryExpression"){Object.hasOwn(nt,i.operator)||o("Unsupported operator");let n=S(i.left),s=S(i.right,!["and","or"].includes(i.operator)&&a);return n.map((u,f)=>M&&!M[f]?NaN:nt[i.operator](u,s[f]))}if(i.type==="SwitchExpression"){let n=i.discriminant?S(i.discriminant):null,s=i.cases;(!s.length||s.length>16||s.some((f,g)=>f.test===null&&g!==s.length-1))&&o("Invalid switch cases");let u=s.map(f=>({test:f.test?S(f.test,!1):null,value:S(f.consequent,!1)}));return Array.from({length:te},(f,g)=>{for(let I of u)if(!I.test||(n?nt["=="](n[g],I.test[g]):ke(I.test[g])))return I.value[g];return NaN})}if(i.type==="ConditionalExpression"){let n=S(i.test),s=n.map((I,G)=>(!M||M[G])&&ke(I)),u=n.map((I,G)=>(!M||M[G])&&!ke(I)),f=S(i.consequent,!1,s),g=S(i.alternate,!1,u);return n.map((I,G)=>M&&!M[G]?NaN:s[G]?f[G]:g[G])}i.type!=="CallExpression"&&o("Unsupported expression "+i.type);let R=Me(i.callee),m=i.arguments;if(i.callee?.type==="MemberExpression"&&!i.callee.computed&&Se.has(U(i.callee.object))){(v!==b||m.length)&&o("Unsupported object method arguments");let n=Se.get(U(i.callee.object)),s=Je.get(n.type+"."+U(i.callee.property));s||o("Unknown numeric object method");let u=new Map(s.scope);for(let[f,g]of n.fields)u.set(s.receiver+"."+f,g);return _(s.body,{stateful:a,depth:P+1,scope:u,funcs:s.funcs,active:M})}if(C.has(R))return pe(C.get(R),m,{stateful:a,depth:P,scope:v,funcs:C,active:M},!1);if(R==="request.economic"){(!a||v!==b||m.length!==2||m.some(g=>g.type!=="Literal"||typeof g.value!="string"))&&o("Economic requests require literal country and field with default gaps");let n=m.map(g=>g.value).join(":");Object.hasOwn(It,n)||o("Unsupported economic field: "+n);let s=A.filter(g=>g.field===n);s.length!==1&&o("Economic context not supplied");let u=-1,f=s[0].points;return t.map(g=>{let I=Math.min(h,g.endExclusive??g.openTime+l);for(;u+1<f.length&&f[u+1].availableAt<=I;)u++;return u<0||f[u].value===null?NaN:f[u].value})}if(R==="request.security"){let n=De;(!a||v!==b||m.length!==3)&&o("Only explicit offline numeric contexts with default lookahead_off are supported");let s=Ge(m[0],"symbol"),u=Ge(m[1],"timeframe"),f=new Map;return s.map((g,I)=>{let G=u[I],w=g??j;!Object.hasOwn(n,G)&&!(w==="CBOE:VIX"&&$t(G))&&o("Unsupported context timeframe");let x=JSON.stringify([g,G]);if(!f.has(x)){f.size>=4&&o("Context selector exceeds four contexts");let Q=w==="CBOE:VIX"?$t(G):n[G];w==="CBOE:VIX"&&Q!==l||w==="CBOE:VIX"&&w!==j?f.set(x,Re(w,Q,m[2])):f.set(x,Q<l?$e(g??j,Q,m[2]).map(ie=>ie.length?ie.at(-1):NaN):g===null||g===j?Q===l?(Ke(m[2]),S(m[2])):xt(Q,m[2]):Re(g,Q,m[2]))}return f.get(x)[I]})}let T=U(i.callee?.object),$=U(i.callee?.property);if(T&&fe.has(v===b?T:v.get("@ref:"+T))&&["size","get","sum","avg","min","max","first","last"].includes($))return _({type:"CallExpression",callee:{type:"MemberExpression",object:{type:"Identifier",name:"array"},property:{type:"Identifier",name:$},computed:!1},arguments:[{type:"Identifier",name:T},...m]},{stateful:a,depth:P+1,scope:v,funcs:C,active:M});if(R?.startsWith("map.")||R?.startsWith("matrix.")){a||o("Collection reads require unconditional evaluation");let n=me.get(v===b?U(m[0]):v.get("@ref:"+U(m[0]))),[s,u]=R.split(".");if((!n||n.ns!==s)&&o("Unknown collection"),s==="map"){if(u==="size"&&m.length===1)return n.snapshots.map(g=>g.size);(!["get","contains"].includes(u)||m.length!==2)&&o("Unsupported map read");let f=S(m[1]);return f.some(g=>!qe(n.keyType,g)||typeof g=="number"&&!oe(g))&&o("Invalid map key"),n.snapshots.map((g,I)=>{let G=f[I];if(u==="contains")return g.has(G);if(g.has(G))return g.get(G);if(["float","int"].includes(n.valueType))return NaN;if(n.valueType==="bool"&&he[1]==="6")return!1;o("Missing nonnumeric map value")})}if(u==="rows"&&m.length===1)return z(n.rows);if(u==="columns"&&m.length===1)return z(n.cols);if(u==="get"&&m.length===3){let f=S(m[1]),g=S(m[2]);return n.snapshots.map((I,G)=>{let w=f[G],x=g[G];return(!Number.isSafeInteger(w)||!Number.isSafeInteger(x)||w<0||w>=n.rows||x<0||x>=n.cols)&&o("Matrix index out of bounds"),I[w*n.cols+x]})}if(["sum","avg","min","max"].includes(u)&&m.length===1&&["float","int"].includes(n.valueType))return n.snapshots.map(f=>{let g=f.filter(oe);if(!g.length)return NaN;if(u==="min"||u==="max")return Math[u](...g);let I=g.reduce((G,w)=>G+w,0);return u==="avg"?I/g.length:I});o("Unsupported matrix read")}if(R?.startsWith("array.")){!a&&!M&&o("Array reads require a conditional mask or unconditional evaluation");let n=fe.get(v===b?U(m[0]):v.get("@ref:"+U(m[0]))),s=R.slice(6);n||o("Unknown array");let{snapshots:u,type:f}=n,g=s==="get"&&m.length===2?S(m[1]):null;return!g&&(m.length!==1||!["size","sum","avg","min","max","first","last"].includes(s))&&o("Unsupported numeric array read"),u.map((I,G)=>{if(M&&!M[G])return NaN;if(s==="size")return I.length;if(s==="get"){let x=g[G];return(!Number.isSafeInteger(x)||x<0||x>=I.length)&&o("Array index out of bounds"),I[x]}if(s==="first"||s==="last")return I.length||o("Empty array access"),s==="first"?I[0]:I.at(-1);["int","float"].includes(f)||o("Numeric array operation requires numeric elements");let w=I.filter(oe);if(!w.length)return NaN;if(s==="sum"||s==="avg"){let x=w.reduce((Q,ie)=>Q+ie,0);return s==="sum"?x:x/w.length}return s==="min"?Math.min(...w):Math.max(...w)})}if(R==="str.tostring"&&m.length===1)return S(m[0]).map(n=>typeof n=="number"?oe(n)?String(n):"NaN":String(n));if(R==="str.length"&&m.length===1)return S(m[0]).map((n,s)=>M&&!M[s]?NaN:(typeof n!="string"&&o("String required"),n.length));if(["int","float"].includes(R)&&m.length===1)return S(m[0]).map((n,s)=>M&&!M[s]?NaN:(typeof n!="number"&&o("Numeric cast requires number"),R==="int"?Math.trunc(n):n));if(R==="input.source"){let n=U(m[0]);if((![...ht,"hl2","hlc3","ohlc4"].includes(n)||m.length>2)&&o("Input source requires a built-in OHLCV source"),m.length===2){let u=m[1];typeof ye(u.type==="AssignmentExpression"&&u.operator==="="&&U(u.left)==="title"?u.right:u)!="string"&&o("Invalid input source title")}return b.get(n)}if(["input.int","input.float","input.bool"].includes(R)){let n=ye(m[0]);(R==="input.bool"?typeof n!="boolean":!oe(n)||R==="input.int"&&!Number.isInteger(n))&&o("Invalid input default");let s=new Set;for(let u of m.slice(1)){if(u.type==="Literal"&&typeof u.value=="string"&&!s.has("title")){s.add("title");continue}(u.type!=="AssignmentExpression"||u.operator!=="=")&&o("Unsupported input option");let f=U(u.left),g=ye(u.right);(s.has(f)||!["title","minval","maxval","step","group","inline","tooltip","confirm"].includes(f)||(f==="confirm"?typeof g!="boolean":["title","group","inline","tooltip"].includes(f)?typeof g!="string"||g.length>240:!oe(g)))&&o("Unsupported input option"),s.add(f),(f==="minval"&&n<g||f==="maxval"&&n>g||f==="step"&&g<=0)&&o("Invalid input range")}return z(n)}if(R==="na"&&m.length===1)return S(m[0]).map(n=>typeof n=="number"&&!oe(n));if(R==="nz"&&(m.length===1||m.length===2)){let n=S(m[0]),s=m.length===2?S(m[1]):z(0);return n.map((u,f)=>oe(u)?u:Be(s[f]))}let B={abs:Math.abs,sqrt:Math.sqrt,log:Math.log,log10:Math.log10,exp:Math.exp,ceil:Math.ceil,floor:Math.floor,round:Math.round,sign:Math.sign,sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan};if(R?.startsWith("math.")&&Object.hasOwn(B,R.slice(5))&&m.length===1)return S(m[0]).map(n=>Be(B[R.slice(5)](Be(n))));if(["math.min","math.max","math.avg","math.pow"].includes(R)){(m.length<2||m.length>16||R==="math.pow"&&m.length!==2)&&o("Invalid math argument count");let n=m.map(s=>S(s));return Array.from({length:te},(s,u)=>{let f=n.map(g=>Be(g[u]));return f.every(oe)?Be(R==="math.avg"?f.reduce((g,I)=>g+I,0)/f.length:Math[R.slice(5)](...f)):NaN})}(!R?.startsWith("ta.")&&R!=="math.sum"||!a)&&o("Unsupported or conditionally evaluated call: "+R);let F=R.slice(R==="math.sum"?5:3);if(F==="vwap"&&(m.length===1||m.length===2)&&m.every(n=>n.type!=="AssignmentExpression"||["source","anchor"].includes(U(n.left)))){let n=f=>m.find(g=>g.type==="AssignmentExpression"&&U(g.left)===f)?.right,s=n("source")??m.find(f=>f.type!=="AssignmentExpression"),u=n("anchor")??(m.length===2&&m[1].type!=="AssignmentExpression"?m[1]:null);return(!s||m.length===2&&!u)&&o("Unsupported TA function: "+R),J(S(s),u?S(u):le)}if(["cross","crossover","crossunder"].includes(F)&&m.length===2){let n=S(m[0]),s=S(m[1]);return n.map((u,f)=>f>0&&Oe(u,s[f])&&Oe(n[f-1],s[f-1])&&(F!=="crossunder"&&u>s[f]&&n[f-1]<=s[f-1]||F!=="crossover"&&u<s[f]&&n[f-1]>=s[f-1]))}if(F==="barssince"&&m.length===1){let n=NaN;return S(m[0]).map(s=>(n=ke(s)?0:n+1,n))}if(F==="valuewhen"&&m.length===3){let n=ye(m[2]);(!Number.isSafeInteger(n)||n<0||n>499)&&o("Valuewhen requires bounded literal occurrence");let s=S(m[0]),u=S(m[1]),f=[];return s.map((g,I)=>(ke(g)&&(f.push(Be(u[I])),f.length>n+1&&f.shift()),f.length>n?f[f.length-1-n]:NaN))}function r(n){let s=S(n),u=ln(s[0]);return s.every(f=>f===u)||o("Dynamic length unsupported"),u}if(F==="atr"&&m.length===1)return rt(ae(!0),r(m[0]),"rma");if(F==="tr"&&m.length===1){let n=ye(m[0]);return typeof n!="boolean"&&o("True range requires literal boolean"),ae(n)}if(F==="change"&&m.length===1){let n=S(m[0]);return n.map((s,u)=>u&&Oe(s,n[u-1])?s-n[u-1]:NaN)}if(F==="cum"&&m.length===1){let n=S(m[0]),s=0,u=n.findIndex(oe);return u>=0&&n.slice(u).some(f=>!oe(f))&&o("Cumulative source contains internal NA"),n.map(f=>oe(f)?s+=f:NaN)}function d(n,s,u){let f=n.findIndex(oe);return f>=0&&n.slice(f).some(g=>!oe(g))&&o("Window source contains internal NA"),n.map((g,I)=>{if(I+1<s)return NaN;let G=n.slice(I+1-s,I+1);return G.every(oe)?u(G,I):NaN})}if(F==="stoch"&&m.length===4){let n=S(m[0]),s=S(m[1]),u=S(m[2]),f=r(m[3]),g=d(s,f,G=>Math.max(...G)),I=d(u,f,G=>Math.min(...G));return n.some(G=>!oe(G))&&o("Stochastic source contains NA"),n.map((G,w)=>Oe(g[w],I[w])&&g[w]!==I[w]?100*(G-I[w])/(g[w]-I[w]):NaN)}if(F==="linreg"&&m.length===3){let n=S(m[0]),s=r(m[1]),u=ye(m[2]);(s<2||!Number.isSafeInteger(u)||Math.abs(u)>500)&&o("Invalid linear regression length or offset");let f=(s-1)/2,g=s*(s*s-1)/12;return d(n,s,I=>{let G=I.reduce((x,Q)=>x+Q,0)/s,w=I.reduce((x,Q,ie)=>x+(ie-f)*(Q-G),0)/g;return G+w*(s-1-u-f)})}if(["highest","lowest"].includes(F)&&m.length===1)return d(b.get(F==="highest"?"high":"low"),r(m[0]),n=>F==="highest"?Math.max(...n):Math.min(...n));(!["sma","ema","rma","wma","stdev","rsi","change","roc","cci","highest","lowest","sum","variance","dev","vwma","mom"].includes(F)||m.length!==2||F==="sum"&&R!=="math.sum")&&o("Unsupported TA function: "+R);let p=S(m[0]),y=r(m[1]);if(F==="sum")return d(p,y,n=>n.reduce((s,u)=>s+u,0));if(F==="variance"||F==="dev")return d(p,y,n=>{let s=n.reduce((u,f)=>u+f,0)/y;return n.reduce((u,f)=>u+(F==="variance"?(f-s)**2:Math.abs(f-s)),0)/y});if(F==="vwma")return d(p,y,(n,s)=>{let u=t.slice(s+1-y,s+1).map(g=>g.volume),f=u.reduce((g,I)=>g+I,0);return f>0?n.reduce((g,I,G)=>g+I*u[G],0)/f:NaN});if(F==="mom")return p.map((n,s)=>s>=y&&Oe(n,p[s-y])?n-p[s-y]:NaN);if(F==="change")return p.map((n,s)=>s>=y&&Oe(n,p[s-y])?n-p[s-y]:NaN);if(F==="roc")return p.map((n,s)=>s>=y&&Oe(n,p[s-y])&&p[s-y]!==0?100*(n/p[s-y]-1):NaN);if(F==="highest"||F==="lowest")return d(p,y,n=>F==="highest"?Math.max(...n):Math.min(...n));if(F==="cci")return d(p,y,n=>{let s=n.reduce((f,g)=>f+g,0)/y,u=n.reduce((f,g)=>f+Math.abs(g-s),0)/y;return u?(n.at(-1)-s)/(.015*u):NaN});if(F==="rsi"){let n=p.findIndex(oe);n>=0&&p.slice(n).some(g=>!oe(g))&&o("RSI source contains internal NA");let s=p.map((g,I)=>I&&Oe(g,p[I-1])?g-p[I-1]:NaN),u=rt(s.map(g=>Math.max(g,0)),y,"rma"),f=rt(s.map(g=>Math.max(-g,0)),y,"rma");return u.map((g,I)=>Oe(g,f[I])?f[I]===0?g===0?NaN:100:100-100/(1+g/f[I]):NaN)}return rt(p,y,F)}let K=[];function pe(i,a,P,v){a.length!==i.params.length&&o("Function argument count mismatch");let C=new Map(i.scope);i.params.forEach((m,T)=>{let $=a[T],B=U($),F=P.scope.get("@ref:"+B)??(P.scope===b&&(fe.has(B)||me.has(B))?B:null);if(F)i.paramTypes?.[T]&&o("Scalar parameter cannot receive reference"),C.delete(m),C.set("@ref:"+m,F);else{let r=_($,{...P,depth:P.depth+1});i.paramTypes?.[T]&&r.some(d=>!qe(i.paramTypes[T],d))&&o("Function argument type mismatch"),C.set(m,r)}});let M=new Set(i.params),S={stateful:P.stateful,depth:P.depth+1,scope:C,funcs:i.funcs,active:P.active},R=i.body;if(R.type==="BlockStatement"){let m=R.body;(!m.length||m.length>16)&&o("Function block limit");for(let T of m.slice(0,-1)){let $=U(T.id);(T.type!=="VariableDeclaration"||T.kind!=="let"||T.typeAnnotation||!$||M.has($)||L.has($))&&o("Only immutable local function declarations supported"),C.set($,_(T.init,S)),M.add($)}m.at(-1).type!=="ExpressionStatement"&&o("Function requires final expression"),R=m.at(-1).expression}return R.type==="ArrayExpression"?((!v||R.elements.length<2||R.elements.length>8)&&o("Function tuple must be destructured"),R.elements.map(m=>_(m,S))):(v&&o("Function did not return a tuple"),_(R,S))}let L=new Set(["indicator","strategy","plot","hline","color","line","box","label","table","fill","position","barstate","runtime","str","int","float","alertcondition","na","nz","ta","math","input","request","syminfo","barmerge","array","map","matrix"]);function ce(i,a,P){let v=U(i.id),C=i.init.arguments,M=i.kind==="var",S=Me(i.init.callee),R=S==="array.new"?i.init.typeArguments?.[0]?.name:S.slice(10);(!v||b.has(v)||ue.has(v)||fe.has(v)||me.has(v)||ve.has(v)||Se.has(v)||Ae.has(v)||Ce.has(v)||Te.has(v)||L.has(v)||i.typeAnnotation&&(i.typeAnnotation.name!=="array"||i.typeAnnotation.arguments?.length!==1||i.typeAnnotation.arguments[0].name!==R)||fe.size>=4||C.length>2)&&o("Invalid numeric array declaration"),(!gt.includes(R)||S==="array.new"&&i.init.typeArguments?.length!==1)&&o("Unsupported array element type");let m=C.length?ye(C[0]):0;(!Number.isSafeInteger(m)||m<0||m>512)&&o("Array initial size exceeds limit");let T=C.length===2?_(C[1]):z(R==="bool"?!1:R==="string"?"":NaN);(T.some(p=>!qe(R,p))||m&&C.length<2&&["bool","string"].includes(R))&&o("Array initial value requires explicit supported type");let $=[],B=new Set([v]),F=P;for(;F+1<a.length;){let p=a[F+1],y=p.type==="IfStatement";if(p.type==="VariableDeclaration"&&p.kind==="let"&&!p.typeAnnotation&&B.has(U(p.init))){let w=U(p.id);(!w||B.has(w)||b.has(w)||ue.has(w)||fe.has(w)||me.has(w)||ve.has(w)||Se.has(w)||Ae.has(w)||Ce.has(w)||Te.has(w)||L.has(w)||B.size>=8)&&o("Invalid array alias"),B.add(w),F++;continue}let n=y?p.consequent?.body?.[0]?.expression:p.expression,s=Me(n?.callee),u=n?.arguments??[];if(!s?.startsWith("array.")||!B.has(U(u[0])))break;let f=null;if(y){let w=p.test,x=w?.left;(p.alternate||p.consequent.body.length!==1||w?.type!=="BinaryExpression"||![">",">=","<","<=","==","!="].includes(w.operator)||Me(x?.callee)!=="array.size"||x.arguments.length!==1||!B.has(U(x.arguments[0])))&&o("Unsupported array mutation condition");let Q=_(w.right);Q.some(ie=>!Number.isSafeInteger(ie)||ie<0||ie>512)&&o("Array condition bound"),f=(ie,se)=>nt[w.operator](ie.length,Q[se])}let g=s.slice(6),I={push:2,unshift:2,pop:1,shift:1,clear:1,set:3,remove:2,insert:3,reverse:1};(!Object.hasOwn(I,g)||u.length!==I[g]||$.length>=16)&&o("Unsupported array mutation");let G=u.slice(1).map(w=>_(w));G.some((w,x)=>w.some(Q=>!qe(["set","remove","insert"].includes(g)&&x===0?"int":R,Q)))&&o("Invalid array argument type"),$.push({kind:g,inputs:G,condition:f}),F++}let r=[],d=[];for(let p=0;p<te;p++){(!M||p===0)&&(r=Array(m).fill(T[p]));for(let{kind:y,inputs:n,condition:s}of $){if(s&&!s(r,p))continue;let u=n[0]?.[p],f=n[1]?.[p];["set","remove","insert"].includes(y)&&(!Number.isSafeInteger(u)||u<0||u>r.length||y!=="insert"&&u===r.length)&&o("Array index out of bounds"),(y==="pop"||y==="shift")&&!r.length&&o("Empty array access"),y==="push"?r.push(u):y==="unshift"?r.unshift(u):y==="pop"?r.pop():y==="shift"?r.shift():y==="clear"?r.length=0:y==="set"?r[u]=f:y==="remove"?r.splice(u,1):y==="insert"?r.splice(u,0,f):y==="reverse"&&r.reverse(),r.length>512&&o("Array capacity exceeded")}Fe+=r.length,Fe>262144&&o("Array history budget exceeded"),d.push(r.slice())}for(let p of B)fe.set(p,{type:R,snapshots:d});return F}function Ve(i,a,P){let v=U(i.id),C=i.init,M=Me(C.callee).split(".")[0],S=C.arguments,R=C.typeArguments?.map(n=>n.name)??[],m=M==="map"?R[0]:null,T=R.at(-1);(!v||b.has(v)||ue.has(v)||fe.has(v)||me.has(v)||ve.has(v)||Se.has(v)||Ae.has(v)||Ce.has(v)||Te.has(v)||L.has(v)||i.typeAnnotation||me.size>=4||R.length!==(M==="map"?2:1)||!gt.includes(T)||M==="map"&&!["int","string"].includes(m))&&o("Unsupported collection declaration");let $=0,B=0,F=null;M==="map"?S.length&&o("Map constructor takes no arguments"):((S.length<2||S.length>3)&&o("Matrix constructor requires dimensions"),$=ye(S[0]),B=ye(S[1]),(![$,B].every(n=>Number.isSafeInteger(n)&&n>=1&&n<=32)||$*B>512)&&o("Matrix shape exceeds limit"),F=S.length===3?_(S[2]):z(NaN),F.some(n=>!qe(T,n))&&o("Invalid matrix element type"));let r=P,d=[];for(;r+1<a.length;){let n=a[r+1].expression,s=Me(n?.callee),u=n?.arguments??[];if(!s?.startsWith(M+".")||U(u[0])!==v)break;let f=s.slice(M.length+1),g=M==="map"?{put:3,remove:2,clear:1}:{set:4,fill:2};(!Object.hasOwn(g,f)||u.length!==g[f]||d.length>=16)&&o("Unsupported collection mutation");let I=null,G;M==="map"&&f!=="clear"?(I=_(u[1]),I.some(w=>!qe(m,w)||typeof w=="number"&&!oe(w))&&o("Invalid map key"),G=u.slice(2).map(w=>_(w))):G=u.slice(1).map(w=>_(w)),G.some((w,x)=>w.some(Q=>!qe(M==="matrix"&&f==="set"&&x<2?"int":T,Q)))&&o("Invalid collection argument type"),d.push({kind:f,key:I,inputs:G}),r++}let p,y=[];for(let n=0;n<te;n++){(i.kind!=="var"||n===0)&&(p=M==="map"?new Map:Array($*B).fill(F[n]));for(let{kind:s,key:u,inputs:f}of d){let g=f[0]?.[n],I=f[1]?.[n],G=f[2]?.[n];M==="map"?(s==="put"?p.set(u[n],g):s==="remove"?p.delete(u[n]):p.clear(),p.size>512&&o("Map capacity exceeded")):s==="fill"?p.fill(g):((!Number.isSafeInteger(g)||!Number.isSafeInteger(I)||g<0||g>=$||I<0||I>=B)&&o("Matrix index out of bounds"),p[g*B+I]=G)}Fe+=M==="map"?p.size:p.length,Fe>262144&&o("Collection history budget exceeded"),y.push(M==="map"?new Map(p):p.slice())}return me.set(v,{ns:M,rows:$,cols:B,snapshots:y,keyType:m,valueType:T}),r}function st(i){let a=i.id.map(U),P=i.init,v=Me(P?.callee),C=P?.arguments??[];if((a.length<2||a.length>8||new Set(a.filter($=>$!=="_")).size!==a.filter($=>$!=="_").length||a.some($=>!$||$!=="_"&&(b.has($)||ue.has($)||fe.has($)||me.has($)||ve.has($)||Se.has($)||Ae.has($)||Ce.has($)||Te.has($)||L.has($))))&&o("Invalid tuple declaration"),P.type==="CallExpression"&&ue.has(v)){let $=pe(ue.get(v),C,{stateful:!0,depth:0,scope:b,funcs:ue},!0);$.length!==a.length&&o("Tuple arity mismatch"),a.forEach((B,F)=>{B!=="_"&&b.set(B,$[F])});return}(a.length!==3||P.type!=="CallExpression"||!["ta.bb","ta.macd"].includes(v)||C.length!==(v==="ta.bb"?3:4))&&o("Unsupported tuple function");let M=_(C[0]),S=$=>{let B=_($),F=ln(B[0]);return B.some(r=>r!==F)&&o("Dynamic length unsupported"),F},R=S(C[1]),m=M.findIndex(oe);m>=0&&M.slice(m).some($=>!oe($))&&o("Tuple source contains internal NA");let T;if(v==="ta.bb"){let $=_(C[2]),B=$[0];(!oe(B)||B<=0||B>100||$.some(d=>d!==B))&&o("Invalid Bollinger multiplier");let F=rt(M,R,"sma"),r=rt(M,R,"stdev");T=[F,F.map((d,p)=>d+B*r[p]),F.map((d,p)=>d-B*r[p])]}else{let $=S(C[2]),B=S(C[3]);$<=R&&o("MACD requires slow length above fast length");let F=rt(M,R,"ema"),r=rt(M,$,"ema"),d=F.map((y,n)=>y-r[n]),p=rt(d,B,"ema");T=[d,p,d.map((y,n)=>y-p[n])]}a.forEach(($,B)=>{$!=="_"&&b.set($,T[B])})}function ut(i,a){let P=new Map;for(let r of i){let d=U(r.id),p=["var","varip"].includes(r.kind),y=r.init?.kind==="na"&&p&&r.typeAnnotation?.name==="float",n=y?NaN:ye(r.init);r.kind==="varip"&&(!Number.isSafeInteger(l)||t.some(s=>s.openTime+l>h))&&o("varip requires elapsed historical bars; intrabar state unavailable"),(!d||P.has(d)||b.has(d)||ue.has(d)||fe.has(d)||me.has(d)||ve.has(d)||Se.has(d)||Ae.has(d)||Ce.has(d)||Te.has(d)||L.has(d)||!oe(n)&&!y||r.typeAnnotation&&!["float","int"].includes(r.typeAnnotation.name)||r.typeAnnotation?.name==="int"&&!Number.isSafeInteger(n))&&o("Invalid numeric accumulator"),P.set(d,{persistent:p,init:n,integer:r.typeAnnotation?.name==="int"})}let v=0,C=new Set,M=new Set;function S(r,d=0){if((!r||++v>128||d>24)&&o("Accumulator expression exceeds limit"),r.type==="Identifier"&&P.has(r.name))return(p,y)=>y.get(r.name);if(r.type==="Identifier"&&(C.has(r.name)||M.has(r.name)))return(p,y,n)=>n.get(r.name);if(r.type==="Identifier"&&b.has(r.name)){let p=b.get(r.name);return y=>p[y]}if(r.type==="Literal"&&(oe(r.value)||typeof r.value=="boolean"))return()=>r.value;if(r.type==="Literal"&&r.kind==="na")return()=>NaN;if(r.type==="MemberExpression"&&r.computed){let p=U(r.object),y=C.has(U(r.property)),n=y?null:ye(r.property);if(!y&&(!Number.isInteger(n)||n<0||n>2e3)&&o("Invalid accumulator history"),P.has(p))return(!P.get(p).persistent||y||n<1)&&o("Only positive literal persistent-state history supported"),(u,f,g,I)=>u>=n?I.get(p)[u-n]:NaN;b.has(p)||o("Unknown history series");let s=b.get(p);return(u,f,g)=>{let I=y?g.get(U(r.property)):n;return(!Number.isSafeInteger(I)||I<0||I>2e3)&&o("Invalid history offset"),u>=I?s[u-I]:NaN}}if(r.type==="BinaryExpression"&&Object.hasOwn(nt,r.operator)){let p=S(r.left,d+1),y=S(r.right,d+1);return(n,s,u,f)=>nt[r.operator](p(n,s,u,f),y(n,s,u,f))}if(r.type==="ConditionalExpression"){let p=S(r.test,d+1),y=S(r.consequent,d+1),n=S(r.alternate,d+1);return(s,u,f,g)=>ke(p(s,u,f,g))?y(s,u,f,g):n(s,u,f,g)}if(r.type==="UnaryExpression"&&["-","+","not"].includes(r.operator)){let p=S(r.argument,d+1);return(y,n,s,u)=>{let f=p(y,n,s,u);return r.operator==="not"?!ke(f):r.operator==="-"?-Be(f):Be(f)}}if(r.type==="CallExpression"&&U(r.callee)==="na"&&r.arguments.length===1){let p=S(r.arguments[0],d+1);return(y,n,s,u)=>{let f=p(y,n,s,u);return typeof f=="number"&&!oe(f)}}if(r.type==="CallExpression"&&U(r.callee)==="nz"&&[1,2].includes(r.arguments.length)){let p=S(r.arguments[0],d+1),y=r.arguments.length===2?S(r.arguments[1],d+1):()=>0;return(n,s,u,f)=>{let g=p(n,s,u,f);return oe(g)?g:Be(y(n,s,u,f))}}o("Unsupported accumulator expression")}function R(r){let d=r?.expression,p=U(d?.left);(d?.type!=="AssignmentExpression"||![":=","+=","-=","*=","/=","%="].includes(d.operator)||!P.has(p))&&o("Accumulator assignment must target a declared state variable");let y=S(d.right);return(n,s,u,f)=>{let g=y(n,s,u,f),I=d.operator===":="?g:nt[d.operator[0]](s.get(p),g);return(typeof I!="number"||P.get(p).integer&&!Number.isSafeInteger(I))&&o("Invalid accumulator value"),s.set(p,I),s}}function m(r,d){(r?.type!=="BlockStatement"||!r.body.length||r.body.length>16)&&o("Invalid accumulator block");let p=[],y=[];for(let n of r.body)if(n.type==="VariableDeclaration"){let s=U(n.id);(!s||P.has(s)||b.has(s)||C.has(s)||M.has(s)||L.has(s)||n.kind!=="let"||n.typeAnnotation)&&o("Unsupported local state binding");let u=S(n.init);M.add(s),p.push(s),y.push((f,g,I,G)=>(I.set(s,u(f,g,I,G)),g))}else y.push(T(n,d+1));return p.forEach(n=>M.delete(n)),(n,s,u,f,g)=>{for(let I of y)s=I(n,s,u,f,g);return p.forEach(I=>u.delete(I)),s}}function T(r,d=0){if((!r||d>4||++v>128)&&o("Accumulator control complexity exceeded"),r.type==="ExpressionStatement")return R(r);if(r.type==="IfStatement"){let p=S(r.test),y=m(r.consequent,d),n=r.alternate?m(r.alternate,d):(s,u)=>u;return(s,u,f,g,I)=>ke(p(s,u,f,g))?y(s,u,f,g,I):n(s,u,f,g,I)}if(r.type==="ForInStatement"){let p=Array.isArray(r.left)?r.left.map(U):[U(r.left)],y=fe.get(U(r.right));(!y||p.some(s=>!s||P.has(s)||b.has(s)||ue.has(s)||L.has(s)||C.has(s)||M.has(s))||new Set(p).size!==p.length)&&o("Unsupported array traversal"),p.forEach(s=>C.add(s));let n=m(r.body,d);return p.forEach(s=>C.delete(s)),(s,u,f,g,I)=>{let G=y.snapshots[s];for(let w=0;w<G.length;w++)--I.left<0&&o("Loop iteration budget exceeded"),p.length===2&&f.set(p[0],w),f.set(p.at(-1),G[w]),u=n(s,u,f,g,I);return p.forEach(w=>f.delete(w)),u}}if(r.type==="ForStatement"){let p=U(r.init.left),y=ye(r.init.right),n=ye(r.test.right),s=r.update?ye(r.update):1;(!p||P.has(p)||b.has(p)||ue.has(p)||L.has(p)||C.has(p)||U(r.test.left)!==p||r.test.operator!=="<="||![y,n,s].every(Number.isSafeInteger)||y<0||n<0||Math.max(y,n)>499||s<1||s>500||Math.floor(Math.abs(n-y)/s)+1>128)&&o("Only bounded literal for loops supported"),C.add(p);let u=m(r.body,d);C.delete(p);let f=y<=n?1:-1;return(g,I,G,w,x)=>{for(let Q=y;f>0?Q<=n:Q>=n;Q+=f*s)--x.left<0&&o("Loop iteration budget exceeded"),G.set(p,Q),I=u(g,I,G,w,x);return G.delete(p),I}}if(r.type==="WhileStatement"){let p=S(r.test),y=m(r.body,d);return(n,s,u,f,g)=>{for(;ke(p(n,s,u,f));)--g.left<0&&o("Loop iteration budget exceeded"),s=y(n,s,u,f,g);return s}}o("Unsupported accumulator statement")}(!a.length||a.length>16)&&o("Accumulator requires assignments");let $=a.map(r=>T(r)),B=new Map([...P.keys()].map(r=>[r,[]])),F=new Map;for(let r=0;r<te;r++){for(let[y,n]of P)(r===0||!n.persistent)&&F.set(y,n.init);let d=new Map,p={left:128};for(let y of $)y(r,F,d,B,p);for(let[y,n]of B)n.push(F.get(y))}for(let[r,d]of B)b.set(r,d)}let wt={aqua:"#00BCD4",black:"#363A45",blue:"#2196F3",fuchsia:"#E040FB",gray:"#787B86",green:"#4CAF50",lime:"#00E676",maroon:"#880E4F",navy:"#311B92",olive:"#808000",orange:"#FF9800",purple:"#9C27B0",red:"#F23645",silver:"#B2B5BE",teal:"#089981",white:"#FFFFFF",yellow:"#FFEB3B"};function Ye(i){if(i?.kind==="color"&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(i.value))return i.value;let a=Ue(i)?.split(".");if(a?.[0]==="color"&&Object.hasOwn(wt,a[1]))return wt[a[1]];if(i.type==="CallExpression"&&Me(i.callee)==="color.new"&&i.arguments.length===2){let P=Ye(i.arguments[0]),v=ye(i.arguments[1]);return(P.length!==7||!oe(v)||v<0||v>100)&&o("Invalid plot transparency"),P+Math.round(255*(1-v/100)).toString(16).padStart(2,"0")}o("Unsupported static plot color")}function Xe(i){if(i.type==="ConditionalExpression"){let a=_(i.test,{stateful:!1}),P=Xe(i.consequent),v=Xe(i.alternate);return a.map((C,M)=>ke(C)?P[M]:v[M])}return i.kind==="na"?z(null):z(Ye(i))}let be=[],Qe=[],Te=new Map,Ce=new Set,pt=new Map(V.map(i=>[i.id,i])),ot=new Map,At=new Set;function Bt(i){if(ot.has(i))return ot.get(i);(At.has(i)||At.size>=8)&&o("Cyclic Pine library dependency");let a=pt.get(i);a||o("Pine library source missing: "+i),At.add(i);let{code:P,imports:v,exports:C}=on(a),M=at(P);mt(P,M),(!M.body.length||M.body.length>17||M.body.slice(1).some(T=>T.type!=="FunctionDeclaration"||T.isMethod))&&o("Only pure function libraries supported");let S=new Map,R=new Set;for(let T of v){(L.has(T.alias)||b.has(T.alias)||R.has(T.alias))&&o("Reserved Pine library alias"),R.add(T.alias);for(let[$,B]of Bt(T.id))S.set(T.alias+"."+$,B)}for(let T of M.body.slice(1)){let $=U(T.id),B=T.params.map(U),F=T.params.map(r=>r.typeAnnotation?.name??null);(!$||S.has($)||R.has($)||L.has($)||b.has($)||new Set(B).size!==B.length||B.some(r=>!r||L.has(r)||R.has(r))||F.some(r=>r!==null&&!gt.includes(r)))&&o("Invalid library function"),S.set($,{params:B,paramTypes:F,body:T.body,scope:new Map,funcs:new Map(S)})}let m=new Map;for(let T of C)S.has(T)||o("Missing library export"),m.set(T,S.get(T));return At.delete(i),ot.set(i,m),m}for(let i of ge){(L.has(i.alias)||b.has(i.alias))&&o("Reserved Pine library alias"),L.add(i.alias);for(let[a,P]of Bt(i.id))ue.set(i.alias+"."+a,P)}function Ft(i,a){let P=new Map;for(let v of i){let C=U(v.left);(v.type!=="AssignmentExpression"||v.operator!=="="||!a.includes(C)||P.has(C))&&o("Unsupported drawing option"),P.set(C,v.right)}return P}function Dt(i,a,P,v,C=null){let M=Me(i.callee).split(".")[0],S=i.arguments;if(a&&(Ce.has(a)||b.has(a)||ue.has(a)||fe.has(a)||me.has(a)||ve.has(a)||Se.has(a)||Ae.has(a)||Te.has(a)||L.has(a))&&o("Duplicate drawing ID"),a&&Ce.add(a),M==="table"){C&&o("Conditional table constructor unsupported"),(!a||!P||S.length!==3)&&o("Table requires named persistent constructor");let w=Ue(S[0])?.split(".")[1],x=ye(S[1]),Q=ye(S[2]);(Ue(S[0])?.split(".")[0]!=="position"||!["top_left","top_center","top_right","middle_left","middle_center","middle_right","bottom_left","bottom_center","bottom_right"].includes(w)||![x,Q].every(_e=>Number.isSafeInteger(_e)&&_e>=1&&_e<=8))&&o("Unsupported table shape or position");let ie=E.body[v+1];(ie?.type!=="IfStatement"||Ue(ie.test)!=="barstate.islast"||ie.alternate)&&o("Table cells require final-bar block");let se=[],Ee=[];for(let _e of ie.consequent.body){let Pe=_e.expression,Le=Pe?.arguments??[],Ze=Me(Pe?.callee);U(Le[0])!==a&&o("Unknown table handle");let dt=We=>We.map((He,et)=>{let je=ye(He);return(!Number.isSafeInteger(je)||je<0||je>=(et%2===0?x:Q))&&o("Table index out of bounds"),je});if(Ze==="table.cell"&&Le.length>=4){let[We,He]=dt(Le.slice(1,3)),et=_(Le[3]).at(-1),je=Ft(Le.slice(4),["text_color","bgcolor"]);(typeof et!="string"||et.length>120)&&o("Invalid table text");let lt={col:We,row:He,text:et,color:je.has("text_color")?Ye(je.get("text_color")):"#FFFFFF",background:je.has("bgcolor")?Ye(je.get("bgcolor")):"#363A45"},Ut=se.findIndex(Vt=>Vt.col===We&&Vt.row===He);Ut>=0?se[Ut]=lt:se.push(lt)}else if(Ze==="table.merge_cells"&&Le.length===5){let[We,He,et,je]=dt(Le.slice(1));(et<We||je<He||Ee.some(lt=>!(et<lt.col||We>lt.endCol||je<lt.row||He>lt.endRow)))&&o("Invalid table merge"),Ee.push({col:We,row:He,endCol:et,endRow:je})}else o("Unsupported table operation")}return be.filter(_e=>_e.kind==="table").length>=4&&o("Table count limit"),be.push({kind:M,position:w,cols:x,rows:Q,cells:se,merges:Ee}),v+1}let R=M==="label"?3:4;S.length<R&&o("Drawing requires explicit coordinates");let m=S.slice(0,M==="label"?2:4).map(w=>_(w)),T=Ft(S.slice(R),M==="line"?["color","width","style","extend","xloc"]:M==="box"?["border_color","border_width","bgcolor","xloc"]:["color","textcolor","xloc"]),$=w=>{let x=T.has(w)?ye(T.get(w)):1;return(!Number.isInteger(x)||x<1||x>4)&&o("Invalid drawing width"),x},B=(w,x)=>T.has(w)?Xe(T.get(w)):z(x),F=T.has("extend")?Ue(T.get("extend")):"extend.none",r=T.has("xloc")?Ue(T.get("xloc")):"xloc.bar_index";(!["extend.none","extend.left","extend.right","extend.both"].includes(F)||!["xloc.bar_index","xloc.bar_time"].includes(r))&&o("Unsupported drawing coordinates");let d=T.has("style")?Ue(T.get("style")):"line.style_solid";["line.style_solid","line.style_dashed","line.style_dotted"].includes(d)||o("Unsupported line style");let p=M==="label"?_(S[2]):null;M==="label"&&p.some(w=>typeof w!="string"||w.length>120)&&o("Invalid label text");let y=[];for(;a&&v+1<E.body.length;){let w=E.body[v+1],x=w.type==="IfStatement",Q=x?w.consequent?.body?.[0]?.expression:w.expression,ie=Me(Q?.callee),se=Q?.arguments??[],Ee=ie?.startsWith(a+"."),_e=ie?.startsWith(M+".")&&U(se[0])===a;if(!Ee&&!_e)break;x&&(w.alternate||w.consequent.body.length!==1)&&o("Unsupported conditional drawing operation");let Pe=x?_(w.test,{stateful:!1}).map(ke):null,Le=ie.split(".")[1],Ze=Ee?se:se.slice(1),dt=M==="line"?{set_x1:[0],set_y1:[1],set_x2:[2],set_y2:[3],set_xy1:[0,1],set_xy2:[2,3]}:M==="box"?{set_left:[0],set_top:[1],set_right:[2],set_bottom:[3]}:{set_x:[0],set_y:[1],set_xy:[0,1]};if(Object.hasOwn(dt,Le)&&Ze.length===dt[Le].length)y.push({active:Pe,fields:dt[Le],series:Ze.map(We=>_(We))});else if(Le==="set_color"&&M!=="box"&&Ze.length===1)y.push({active:Pe,color:Xe(Ze[0])});else if(Le==="set_text"&&M==="label"&&Ze.length===1){let We=_(Ze[0]);We.some(He=>typeof He!="string"||He.length>120)&&o("Invalid label text"),y.push({active:Pe,text:We})}else Le==="delete"&&!Ze.length?y.push({active:Pe,delete:!0}):o("Unsupported drawing operation");y.length>16&&o("Drawing operation limit"),v++}let n=re[M],s=[],u=B(M==="box"?"border_color":"color","#2196F3"),f=B("bgcolor","#2196F333"),g=B("textcolor","#FFFFFF"),I;for(let w=0;w<te;w++)if(!(C&&!C[w])){(!P||w===0)&&(I={kind:M,createdBar:w,anchor:t[0].openTime,coords:m.map(x=>x[w]),xloc:r.slice(5),color:u[w],width:$(M==="box"?"border_width":"width"),...M==="box"?{background:f[w]}:M==="label"?{text:p[w],textColor:g[w]}:{extend:F.slice(7),dash:d==="line.style_dotted"?[1,3]:d==="line.style_dashed"?[4,4]:[]}});for(let x of y)if(!(x.active&&!x.active[w])){if(x.delete){I.deleted=!0;continue}I.deleted&&o("Drawing update after deletion"),x.fields&&x.fields.forEach((Q,ie)=>I.coords[Q]=x.series[ie][w]),x.color&&(I.color=x.color[w]),x.text!==void 0&&(I.text=x.text[w])}(!P||w===te-1)&&!I.deleted&&I.coords.every(oe)&&(I.coords.some((x,Q)=>Q%2===0&&(!Number.isSafeInteger(x)||(r==="xloc.bar_time"?x<0||x>864e13:x<-1e4||x>w+500)))&&o("Drawing coordinate out of bounds"),s.push({...I,coords:I.coords.slice()}),s.length>n&&s.shift())}be.push(...s);let G=be.filter(w=>w.kind===M).sort((w,x)=>w.createdBar-x.createdBar);for(let w of G.slice(0,Math.max(0,G.length-n)))be.splice(be.indexOf(w),1);return v}for(let i=1;i<E.body.length;i++){let a=E.body[i],P=a.type==="VariableDeclaration"?U(a.id):null,v=a.type==="VariableDeclaration"?a.init:a.expression,C=Me(v?.callee);if(a.type==="IfStatement"&&!a.alternate&&a.consequent.body.length===1&&Me(a.consequent.body[0].expression?.callee)==="runtime.error"){let r=a.consequent.body[0].expression.arguments;(r.length!==1||typeof ye(r[0])!="string"||r[0].value.length>120)&&o("Unsupported runtime error"),_(a.test,{stateful:!1}).some(ke)&&o(r[0].value);continue}if(a.type==="IfStatement"&&!a.alternate&&a.consequent.body.every(r=>["line.new","box.new","label.new"].includes(Me(r.expression?.callee)))){O&&o("Drawing unavailable in alert replay");let r=_(a.test,{stateful:!1}).map(ke);for(let d of a.consequent.body)Dt(d.expression,null,!1,i,r);continue}if(["line.new","box.new","label.new","table.new"].includes(C)){(O||a.type==="VariableDeclaration"&&(!P||a.typeAnnotation||!["var","let"].includes(a.kind)))&&o("Unsupported drawing declaration"),i=Dt(v,P,a.kind==="var",i);continue}if(C==="fill"&&a.type==="ExpressionStatement"){(O||v.arguments.length!==3||Qe.length>=12)&&o("Unsupported fill");let r=Te.get(U(v.arguments[0])),d=Te.get(U(v.arguments[1]));(r===void 0||d===void 0||r===d||K[r].plotKind!==K[d].plotKind)&&o("Fill requires matching plot handles"),Qe.push({a:r,b:d,color:Ye(v.arguments[2])});continue}let M=null;if(a.type==="VariableDeclaration"&&["plot","hline"].includes(C)&&((!P||a.kind!=="let"||a.typeAnnotation||b.has(P)||ue.has(P)||fe.has(P)||me.has(P)||ve.has(P)||Se.has(P)||Ae.has(P)||Ce.has(P)||Te.has(P)||L.has(P))&&o("Invalid plot handle"),M=P,a={type:"ExpressionStatement",expression:v}),a.type==="VariableDeclaration"&&C==="array.from"){let r=P,d=v.arguments;(!r||a.kind!=="let"||a.typeAnnotation||!d.length||d.length>512||b.has(r)||ue.has(r)||fe.has(r)||me.has(r)||ve.has(r)||Se.has(r)||Ae.has(r)||Ce.has(r)||Te.has(r)||L.has(r))&&o("Invalid array.from declaration");let p=d.map(n=>_(n)),y=gt.find(n=>p.every(s=>s.every(u=>qe(n,u))));y||o("Array values must share a supported scalar type"),Fe+=te*d.length,Fe>262144&&o("Collection history budget exceeded"),fe.set(r,{type:y,snapshots:Array.from({length:te},(n,s)=>p.map(u=>u[s]))});continue}if(a.type==="VariableDeclaration"&&C==="request.security_lower_tf"){(a.kind!=="let"||v.arguments.length!==3)&&o("Lower timeframe arrays require ordinary declaration");let r=Array.isArray(a.id),d=r?a.id.map(U):[P],p=v.arguments[2],y=r&&p?.type==="ArrayExpression"?p.elements:[p];(d.length!==y.length||d.length>8||new Set(d).size!==d.length||a.typeAnnotation&&(a.typeAnnotation.name!=="array"||a.typeAnnotation.arguments?.[0]?.name!=="float"))&&o("Invalid lower timeframe array declaration");for(let n=0;n<d.length;n++){let s=d[n];(!s||b.has(s)||ue.has(s)||fe.has(s)||me.has(s)||ve.has(s)||Se.has(s)||Ae.has(s)||Ce.has(s)||Te.has(s)||L.has(s))&&o("Duplicate lower timeframe array"),fe.set(s,{type:"float",snapshots:bt(v.arguments,y[n])})}continue}if(a.type==="VariableDeclaration"&&["input.symbol","input.timeframe"].includes(Me(a.init?.callee))){let r=U(a.id),d=a.init.arguments,p=Me(a.init.callee).slice(6);(a.kind!=="let"||a.typeAnnotation||!r||b.has(r)||ue.has(r)||fe.has(r)||me.has(r)||ve.has(r)||Se.has(r)||Ae.has(r)||Ce.has(r)||Te.has(r)||L.has(r)||d.length<1||d.length>2)&&o("Unsupported context input declaration");let y=ye(d[0]);if((typeof y!="string"||!y||y.length>120)&&o("Context input requires nonempty string default"),d.length===2){let n=d[1];typeof ye(n.type==="AssignmentExpression"&&n.operator==="="&&U(n.left)==="title"?n.right:n)!="string"&&o("Invalid context input title")}Ae.set(r,{kind:p,value:y});continue}if(a.type==="TypeDefinition"){let r=a.name;(!r||b.has(r)||ue.has(r)||fe.has(r)||me.has(r)||ve.has(r)||Se.has(r)||Ae.has(r)||Ce.has(r)||Te.has(r)||L.has(r)||ve.size>=8)&&o("Invalid numeric object type");let d=new Map;for(let p of a.fields){let y=U(p.id),n=p.typeAnnotation?.name,s=p.init===null?["bool","string"].includes(n)?void 0:NaN:p.init.kind==="na"?NaN:ye(p.init);(!y||d.has(y)||!gt.includes(n)||s!==void 0&&!qe(n,s))&&o("Unsupported object field"),d.set(y,{kind:n,defaultValue:s})}ve.set(r,d);continue}if(a.type==="FunctionDeclaration"&&a.isMethod){let r=U(a.id),d=a.params[0],p=d?.typeAnnotation?.name,y=U(d),n=p+"."+r;(!r||!ve.has(p)||!y||a.params.length!==1||Je.has(n)||Je.size>=16||a.body?.body?.length!==1)&&o("Unsupported numeric object method"),Je.set(n,{receiver:y,body:a.body.body[0].expression,scope:new Map(b),funcs:new Map(ue)});continue}if(a.type==="VariableDeclaration"&&a.init?.type==="CallExpression"&&a.init.callee?.type==="MemberExpression"&&ve.has(U(a.init.callee.object))){let G=function(x,Q=0){(!x||Q>24||++I>128)&&o("Object mutation complexity");let ie=se=>G(se,Q+1);if(x.type==="MemberExpression"&&!x.computed&&f.has(U(x.object))&&p.has(U(x.property))){let se=U(x.property);return(Ee,_e)=>_e.get(se)}if(x.type==="Identifier"&&b.has(x.name)){let se=b.get(x.name);return Ee=>se[Ee]}if(x.type==="Literal"){let se=x.kind==="na"?NaN:x.value;return()=>se}if(x.type==="BinaryExpression"&&Object.hasOwn(nt,x.operator)){let se=ie(x.left),Ee=ie(x.right);return(_e,Pe)=>nt[x.operator](se(_e,Pe),Ee(_e,Pe))}if(x.type==="ConditionalExpression"){let se=ie(x.test),Ee=ie(x.consequent),_e=ie(x.alternate);return(Pe,Le)=>ke(se(Pe,Le))?Ee(Pe,Le):_e(Pe,Le)}if(x.type==="UnaryExpression"&&["+","-","not"].includes(x.operator)){let se=ie(x.argument);return(Ee,_e)=>x.operator==="not"?!ke(se(Ee,_e)):x.operator==="-"?-Be(se(Ee,_e)):Be(se(Ee,_e))}if(x.type==="CallExpression"&&U(x.callee)==="na"&&x.arguments.length===1){let se=ie(x.arguments[0]);return(Ee,_e)=>typeof se(Ee,_e)=="number"&&!oe(se(Ee,_e))}if(x.type==="CallExpression"&&U(x.callee)==="nz"&&[1,2].includes(x.arguments.length)){let se=ie(x.arguments[0]),Ee=x.arguments.length===2?ie(x.arguments[1]):()=>0;return(_e,Pe)=>oe(se(_e,Pe))?se(_e,Pe):Be(Ee(_e,Pe))}o("Unsupported object field mutation expression")},r=U(a.init.callee.object),d=U(a.id),p=ve.get(r),y=a.init.arguments;(!["var","let"].includes(a.kind)||a.typeAnnotation&&a.typeAnnotation.name!==r||U(a.init.callee.property)!=="new"||!d||b.has(d)||ue.has(d)||fe.has(d)||me.has(d)||ve.has(d)||Se.has(d)||Ae.has(d)||Ce.has(d)||Te.has(d)||L.has(d)||Se.size>=16||y.length>p.size)&&o("Unsupported object instance");let n=0,s=new Map,u=new Map,f=new Set([d]),g=[];for(let[x,Q]of p){let ie=n<y.length?_(y[n]):z(Q.defaultValue);ie.some(se=>!qe(Q.kind,se))&&o("Object field type mismatch"),s.set(x,ie),u.set(x,[]),n++}let I=0;for(;i+1<E.body.length;){let x=E.body[i+1],Q=x.expression;if(x.type==="VariableDeclaration"&&x.kind==="let"&&f.has(U(x.init))){let se=U(x.id);(!se||f.has(se)||b.has(se)||ue.has(se)||fe.has(se)||me.has(se)||ve.has(se)||Se.has(se)||Ae.has(se)||Ce.has(se)||Te.has(se)||L.has(se)||f.size>=8||x.typeAnnotation&&x.typeAnnotation.name!==r)&&o("Invalid object alias"),f.add(se),i++;continue}if(Q?.type!=="AssignmentExpression"||Q.operator!==":="||Q.left?.computed||!f.has(U(Q.left?.object)))break;let ie=U(Q.left.property);(!p.has(ie)||g.length>=16)&&o("Unknown field or object mutation limit"),g.push({key:ie,read:G(Q.right)}),i++}let w=new Map;for(let x=0;x<te;x++){(x===0||a.kind==="let")&&(w=new Map([...s].map(([Q,ie])=>[Q,ie[x]])));for(let Q of g){let ie=Q.read(x,w);qe(p.get(Q.key).kind,ie)||o("Object mutation type mismatch"),w.set(Q.key,ie)}for(let[Q,ie]of w)u.get(Q).push(ie)}for(let x of f)Se.set(x,{type:r,fields:u});continue}if(a.type==="VariableDeclaration"&&["var","let"].includes(a.kind)&&["map.new","matrix.new"].includes(Me(a.init?.callee))){i=Ve(a,E.body,i);continue}if(a.type==="VariableDeclaration"&&["var","let"].includes(a.kind)&&["array.new_float","array.new_int","array.new_bool","array.new_string","array.new"].includes(Me(a.init?.callee))){i=ce(a,E.body,i);continue}if(a.type==="VariableDeclaration"&&(["var","varip"].includes(a.kind)||a.kind==="let"&&["ForStatement","ForInStatement","WhileStatement","IfStatement"].includes(E.body[i+1]?.type))){let n=function(s){return s?s.type==="ExpressionStatement"?s.expression?.type==="AssignmentExpression"&&y.has(U(s.expression.left)):s.type==="IfStatement"?n(s.consequent)||n(s.alternate):["ForStatement","ForInStatement","WhileStatement"].includes(s.type)?n(s.body):s.type==="BlockStatement"&&s.body.some(n):!1},r=[a],d=[],p=s=>s?.type==="VariableDeclaration"&&["var","varip"].includes(s.kind)&&s.init?.type==="Literal"&&["number","na"].includes(s.init.kind);for(;p(E.body[i+1])&&r.length<8;)r.push(E.body[++i]);let y=new Set(r.map(s=>U(s.id)));for(;n(E.body[i+1])&&d.length<16;)d.push(E.body[++i]);ut(r,d);continue}if(a.type==="FunctionDeclaration"){let r=U(a.id),d=a.params.map(U);(!r||b.has(r)||ue.has(r)||fe.has(r)||me.has(r)||ve.has(r)||Se.has(r)||Ae.has(r)||Ce.has(r)||Te.has(r)||L.has(r)||ue.size>=16||d.length>8||new Set(d).size!==d.length||d.some(p=>!p||L.has(p)||ue.has(p)))&&o("Unsupported function declaration"),ue.set(r,{params:d,paramTypes:a.params.map(p=>p.typeAnnotation?.name??null),body:a.body,scope:new Map(b),funcs:new Map(ue)});continue}if(a.type==="VariableDeclaration"&&a.kind==="let"&&(!a.typeAnnotation||gt.includes(a.typeAnnotation.name))){if(Array.isArray(a.id)){a.typeAnnotation&&o("Typed tuple unsupported"),st(a);continue}let r=U(a.id);(!r||b.has(r)||ue.has(r)||fe.has(r)||me.has(r)||ve.has(r)||Se.has(r)||Ae.has(r)||Ce.has(r)||Te.has(r)||L.has(r))&&o("Unsupported or duplicate declaration");let d=_(a.init);if(a.typeAnnotation&&d.some(p=>!qe(a.typeAnnotation.name,p))&&o("Declaration type mismatch"),b.set(r,d),d.every(p=>typeof p=="number")){let p=Me(a.init?.callee);["input.int","input.float"].includes(p)?ze.set(r,{type:"Literal",kind:"number",value:d[0]}):p==="input.source"?ze.set(r,a.init.arguments[0]):ze.set(r,a.init)}continue}let S=a.expression;if(O&&a.type==="ExpressionStatement"&&S?.type==="CallExpression"&&U(S.callee)==="alertcondition"){(S.arguments.length!==3||!Number.isSafeInteger(l)||t.some(u=>u.openTime+l>h))&&o("Historical alerts require three arguments and elapsed bars");let[r,d,p]=S.arguments,y=ye(d),n=ye(p);(typeof y!="string"||y.length>120||typeof n!="string"||n.length>2048)&&o("Invalid historical alert text");let s=_(r);xe.push({id:"alert-"+i,title:y,message:n});for(let u=0;u<te;u++)ke(s[u])&&(q.length>=1e4&&o("Too many historical alerts"),q.push({type:"alertcondition",id:"alert-"+i,title:y,message:n,barIndex:u,barOpen:t[u].openTime,barEndExclusive:t[u].openTime+l}));continue}let R=U(S?.callee);(a.type!=="ExpressionStatement"||S?.type!=="CallExpression"||!["plot","hline"].includes(R)||S.arguments.length<1||S.arguments.length>5)&&o("Only numeric plots and bounded horizontal lines are supported");let m="Plot "+(K.length+1),T=null,$={},B=new Set;for(let[r,d]of S.arguments.slice(1).entries()){let p=d.type==="AssignmentExpression"&&d.operator==="=",y=p?U(d.left):r===0?"title":null,n=p?d.right:d;if((!y||B.has(y))&&o("Invalid plot option"),B.add(y),y==="title")m=ye(n),(typeof m!="string"||m.length>120)&&o("Unsupported plot title");else if(y==="color"){let s=Xe(n);n.type!=="ConditionalExpression"&&s[0]!==null?$.color=s[0]:T=s}else if(y==="linewidth"){let s=ye(n);(!Number.isSafeInteger(s)||s<1||s>4)&&o("Unsupported plot width"),$.size=s}else if(y==="style"&&R==="plot"){let s=Ue(n);s==="plot.style_line"?$.style="solid":["plot.style_histogram","plot.style_columns","plot.style_circles"].includes(s)?$.figure=s==="plot.style_circles"?"circle":"bar":o("Unsupported plot style")}else y==="linestyle"&&R==="hline"&&["hline.style_solid","hline.style_dashed","hline.style_dotted"].includes(Ue(n))?($.style=Ue(n)==="hline.style_solid"?"solid":"dashed",$.style==="dashed"&&($.dashedValue=Ue(n)==="hline.style_dotted"?[1,3]:[4,4])):o("Unsupported plot option")}K.length>=12&&o("Too many plots");let F=_(S.arguments[0]);F.some(r=>typeof r!="number")&&o("Numeric plots only"),R==="hline"&&(!oe(F[0])||F.some(r=>r!==F[0]))&&o("Horizontal line must be constant"),M!==null&&Te.set(M,K.length),K.push({title:m,...M!==null?{plotKind:R}:{},...Object.keys($).length?{visual:$}:{},points:F.map((r,d)=>({timestamp:t[d].openTime,value:oe(r)?r:null,...T?{color:T[d]}:{}}))})}return!K.length&&!be.length&&!O&&o("No supported plots"),{version:Number(he[1]),plots:K,...D!==null?{precision:D}:{},...be.length?{drawings:be}:{},...Qe.length?{fills:Qe}:{},compatibility:"mit_numeric_indicator_subset",externalParity:"unverified",...O?{alertReplay:{mode:"historical_all",delivery:"none",externalParity:"unverified",conditions:xe,events:q}}:{}}}var ee=e=>{throw Error(e)},yt=(e,t,l=!1)=>{let h=Number(e);return(!Number.isFinite(h)||h>t||(l?h<0:h<=0))&&ee("Invalid strategy configuration"),h};var yr=e=>e?.type==="Literal"?e.value:ee("Literal required");function cn(e,t,{interval:l,now:h=Date.now(),tickSize:O,advanced:N=!1,libraries:A=[],contexts:j=[],symbol:V,workspaceHistory:Ie=!1}={}){(typeof e!="string"||e.length>16384||!Number.isSafeInteger(l)||l<=0||t.some((_,K)=>_.openTime+l>h||_.low<=0||K&&_.openTime!==t[K-1].openTime+l))&&ee("Strategies require continuous positive elapsed candles");let{code:ne,imports:Ne}=vt(Mt(e).trimStart());!N&&Ne.length&&ee("Library imports require advanced strategy mode");let Z=ne.split(`
`),ge=/^\/\/@version=(5|6)[ \t]*$/.exec(Z.shift());for((!ge||Z.some(_=>/^\s*\/\/\s*@version\b/.test(_)))&&ee("Pine v5/v6 required");Z.length&&/^\s*(?:\/\/.*)?$/.test(Z[0]);)Z.shift();let he=Z.shift(),E=/^strategy\(\s*"[^"\\\n]*"\s*((?:,\s*[^(),]+)*)\s*\)$/.exec(he??"");E||ee("Unsupported strategy declaration");let k={initialCapital:1e6,qty:1,commission:0,slippage:0,pyramiding:1},X=new Set;for(let _ of E[1].split(",").slice(1)){let K=/^\s*(initial_capital|default_qty_type|default_qty_value|commission_type|commission_value|slippage|pyramiding|overlay)\s*=\s*(.*?)\s*$/.exec(_);(!K||X.has(K[1]))&&ee("Unsupported or duplicate strategy configuration"),X.add(K[1]);let[pe,L,ce]=K;if(L==="overlay"){["true","false"].includes(ce)||ee("Invalid overlay option");continue}if(L==="default_qty_type"||L==="commission_type"){ce!==(L==="default_qty_type"?"strategy.fixed":"strategy.commission.percent")&&ee("Only fixed sizing and percent commission supported");continue}/^\d+(?:\.\d+)?$/.test(ce)||ee("Numeric literal required"),L==="initial_capital"&&(k.initialCapital=yt(ce,1e9)),L==="default_qty_value"&&(k.qty=yt(ce,1e6)),L==="commission_value"&&(k.commission=yt(ce,5,!0)),L==="pyramiding"&&((!N||!Number.isSafeInteger(Number(ce))||Number(ce)>10)&&ee("Pyramiding requires advanced mode and integer 0\u201310"),k.pyramiding=Math.max(1,Number(ce))),L==="slippage"&&(k.slippage=yt(ce,1e3,!0),(!Number.isInteger(k.slippage)||k.slippage&&!Number.isFinite(O))&&ee("Slippage requires explicit tickSize"))}let D="//@version="+ge[1]+`
indicator("Strategy conditions")`,H=[],re=[],Y=[],te=[],z=!1;for(let _=0;_<Z.length;_++){let Xe=function(be){let Qe={};for(let Te of be.split(",").slice(1)){let Ce=/^\s*(qty|qty_percent|limit|stop)\s*=\s*(\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*)\s*$/.exec(Te);(!Ce||Object.hasOwn(Qe,Ce[1]))&&ee("Invalid or duplicate order option");let pt=Ce[1],ot=Ce[2];/^[A-Za-z_]/.test(ot)?(N||ee("Dynamic order arguments require advanced mode"),Qe[pt]={series:ot}):Qe[pt]=yt(ot,pt==="qty_percent"?100:pt==="qty"?1e6:1e12)}return Qe},K=Z[_];if(/^[ \t]*(?:\/\/.*)?$/.test(K))continue;if(N&&/^plot\(/.test(K)){te.push(K);continue}te.length&&ee("Strategy plots must follow order blocks");let pe=/^if (.+)$/.exec(K);if(!pe){(z||!/^[A-Za-z_][A-Za-z0-9_]*\s*=[^=]/.test(K)||/\b(?:strategy|alert|var)\b/.test(K)||!N&&/\brequest\b/.test(K))&&ee("Only immutable signal definitions before order blocks supported"),H.push(K);continue}z=!0,Y.length>=(N?12:2)&&ee("Strategy order statement limit");let L=Z[++_]??"",ce=/^(?: {4}|\t)strategy\.entry\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*strategy\.(long|short)((?:\s*,\s*(?:qty|limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(L),Ve=/^(?: {4}|\t)strategy\.close\(\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:qty|qty_percent)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(L),st=/^(?: {4}|\t)strategy\.cancel\(\s*"([A-Za-z0-9_-]{1,64})"\s*\)$/.exec(L),ut=/^(?: {4}|\t)strategy\.cancel_all\(\s*\)$/.exec(L),wt=/^(?: {4}|\t)strategy\.close_all\(\s*\)$/.exec(L),Ye=/^(?: {4}|\t)strategy\.exit\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*from_entry\s*=\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(L);if(ce){let be=Xe(ce[3]);!N&&(be.limit||be.stop)&&ee("Unsupported entry order type"),Y.push({type:"entry",id:ce[1],direction:ce[2]==="long"?1:-1,qty:be.qty??k.qty,limit:be.limit,stop:be.stop})}else if(Ve){let be=Xe(Ve[2]);(be.qty&&be.qty_percent||!N&&Object.keys(be).length)&&ee("Unsupported close quantity"),Y.push({type:"close",id:Ve[1],qty:be.qty,qty_percent:be.qty_percent})}else if(N&&(st||ut))Y.push(st?{type:"cancel",id:st[1]}:{type:"cancel_all"});else if(wt&&N)Y.push({type:"close_all"});else if(Ye&&N){let be=Xe(Ye[3]);!be.limit&&!be.stop&&ee("Bracket requires stop or limit"),Y.push({type:"exit",id:Ye[1],from:Ye[2],limit:be.limit,stop:be.stop})}else ee("Unsupported order statement");re.push("plot(("+pe[1]+')?1:0,"Signal '+Y.length+'")')}let b=N&&(Y.length===1||k.pyramiding>1||Y.filter(_=>_.type==="entry").length>1||Y.some(_=>_.type==="close_all"||_.type==="entry"&&_.limit!==void 0&&_.stop!==void 0)),ae=b&&Y.some(_=>_.type==="exit"||_.limit!==void 0||_.stop!==void 0),le=new Set(Y.filter(_=>_.type==="entry").map(_=>_.id));b?(!le.size||Y.some(_=>_.type==="close"&&!le.has(_.id)||_.type==="exit"&&!le.has(_.from)))&&ee("Orders require matching entry IDs"):(Y.length<2||Y[0].type!=="entry"||Y.slice(1).some(_=>_.type==="entry"||!["cancel","cancel_all"].includes(_.type)&&(_.from??_.id)!==Y[0].id)||Y.filter(_=>_.type==="exit").length>1||!N&&Y.length!==2)&&ee("Expected one entry followed by matching exits");let J=at(ne),W=J.body;(W.length!==1+H.length+Y.length+te.length||W[0]?.expression?.callee?.name!=="strategy")&&ee("Strategy parse mismatch");for(let _=0;_<Y.length;_++){let K=W[1+H.length+_],pe=K?.consequent?.body?.[0]?.expression;(K?.type!=="IfStatement"||K.alternate||K.consequent.body.length!==1||pe?.callee?.object?.name!=="strategy"||pe.callee.property?.name!==Y[_].type||(["close_all","cancel_all"].includes(Y[_].type)?pe.arguments.length!==0:yr(pe.arguments[0])!==Y[_].id))&&ee("Strategy block parse mismatch")}let q=[...new Set(Y.flatMap(_=>["qty","qty_percent","limit","stop"].map(K=>_[K]?.series).filter(Boolean)))];q.length+re.length+te.length>12&&ee("Strategy signal and dynamic series limit");let xe=Ne.map(_=>"import "+_.id+" as "+_.alias),ue=ct([D,...xe,...H,...re,...q.map(_=>"plot("+_+")"),...te].join(`
`),t,{interval:l,now:h,libraries:A,contexts:j,symbol:V,workspaceHistory:Ie}),fe=at([D,...H,...re].join(`
`));mt([D,...H,...re].join(`
`),fe);let me=_=>JSON.stringify(_,(K,pe)=>["loc","start","end","raw"].includes(K)?void 0:pe);for(let _=0;_<H.length;_++)me(W[_+1])!==me(fe.body[_+1])&&ee("Strategy variable parse mismatch");for(let _=0;_<Y.length;_++)me(W[1+H.length+_].test)!==me(fe.body[1+H.length+_].expression.arguments[0].test)&&ee("Strategy condition parse mismatch");let ve=ue.plots.slice(Y.length+q.length);ve.length!==te.length&&ee("Strategy plot parse mismatch");let Se=at([D,...te].join(`
`));mt([D,...te].join(`
`),Se);for(let _=0;_<te.length;_++)me(W[1+H.length+Y.length+_])!==me(Se.body[1+_])&&ee("Strategy plot parse mismatch");let Je=ue.plots.map(_=>_.points.map(K=>K.value));function Ae(_,K){let pe={..._};for(let L of["qty","qty_percent","limit","stop"])if(_[L]?.series){let ce=Je[Y.length+q.indexOf(_[L].series)][K];ce===null&&ee("Order argument unavailable on signal bar"),pe[L]=yt(ce,L==="qty_percent"?100:L==="qty"?1e6:1e12)}return pe}let Fe=Y[0],ze=k.slippage*(O??0),Ke=k.commission/100;if(k.slippage&&t.some(_=>["open","high","low","close"].some(K=>Math.abs(_[K]/O-Math.round(_[K]/O))>1e-6))&&ee("Tick grid mismatch"),ae)return{..._r({orders:Y,signalValues:Je,resolveOrder:Ae,candles:t,cfg:k,slip:ze,fee:Ke,version:Number(ge[1])}),plots:ve};if(b)return{...br({orders:Y,signalValues:Je,resolveOrder:Ae,candles:t,cfg:k,slip:ze,fee:Ke,version:Number(ge[1])}),plots:ve};let xt=[],Re=null,$e=null,De=null,bt=0;function Ge(_,K,pe){if(pe.limit!==void 0&&pe.stop!==void 0){(K===1&&pe.limit>=pe.stop||K===-1&&pe.limit<=pe.stop)&&ee("Invalid bracket geometry");let L=Ge(_,K,{limit:pe.limit}),ce=Ge(_,K,{stop:pe.stop});return L?.atOpen?L:ce?.atOpen?ce:(L&&ce&&ee("Ambiguous same-bar stop and limit"),L??ce)}if(pe.limit!==void 0){let L=pe.limit;return(K===1?_.open<=L:_.open>=L)?{price:_.open,atOpen:!0}:K===1?_.low<=L?{price:L}:null:_.high>=L?{price:L}:null}if(pe.stop!==void 0){let L=pe.stop;return(K===1?_.open>=L:_.open<=L)?{price:_.open+K*ze,atOpen:!0}:K===1?_.high>=L?{price:L+ze}:null:_.low<=L?{price:L-ze}:null}return{price:_.open+K*ze,atOpen:!0}}function St(_,K,pe){let L=Math.abs(Re.size),ce=pe.qty!==void 0?Math.min(pe.qty,L):pe.qty_percent!==void 0?L*pe.qty_percent/100:L;(K<=0||ce<=0)&&ee("Invalid simulated exit");let Ve=(Re.entry_price+K)*ce*Ke,st=(K-Re.entry_price)*ce*Fe.direction-Ve;xt.push({...Re,size:ce*Fe.direction,exit_id:pe.id,exit_time:_.openTime,exit_price:K,commission:Ve,profit:st}),bt+=st;let ut=L-ce;ut<1e-10?(Re=null,De=null):Re={...Re,size:ut*Fe.direction}}for(let _=0;_<t.length;_++){let K=t[_];if($e?.type==="entry"){let ce=Ge(K,Fe.direction,$e);if(ce){let Ve=ce.price;(Ve<=0||$e.qty*Ve*(1+Ke)>k.initialCapital+bt)&&ee("Insufficient simulated capital"),Re={entry_id:Fe.id,entry_time:K.openTime,entry_price:Ve,size:Fe.direction*$e.qty},$e=null}}else $e?.type==="close"&&(St(K,K.open-Fe.direction*ze,$e),$e=null);if(Re&&De){let ce=Ge(K,-Fe.direction,De);ce&&St(K,ce.price,De)}let pe=Y.filter((ce,Ve)=>Je[Ve][_]===1);if(pe.length>1&&ee("Ambiguous simultaneous signals"),!pe.length)continue;let L=Ae(pe[0],_);L.type==="cancel_all"||L.type==="cancel"?($e&&(L.type==="cancel_all"||$e.id===L.id)&&($e=null),De&&(L.type==="cancel_all"||De.id===L.id)&&(De=null)):L.type==="entry"&&!Re?$e=L:L.type==="close"&&Re?(De&&ee("Market close with active bracket is unsupported"),$e=L):L.type==="exit"&&Re&&(De=L)}return{version:Number(ge[1]),plots:ve,compatibility:N?"mit_advanced_order_subset":"mit_fixed_market_strategy_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT numeric strategy subset",trades:xt,openTrades:Re?[Re]:[],pending:[...$e?[$e]:[],...De?[De]:[]],netProfit:bt,positionSize:Re?.size??0,configuration:k,limitations:N?["Next-bar activation; literal or signal-bar numeric order arguments, one position, partial market closes and full bracket exit","Ambiguous intrabar fills rejected; no pyramiding, reversal, liquidation or external parity","No real orders"]:["Next observed open fills, fixed size, one position, full close","No liquidation, intrabar path, reversal, limit or stop orders","No external parity or real orders"]}}}function br({orders:e,signalValues:t,resolveOrder:l,candles:h,cfg:O,slip:N,fee:A,version:j}){let V=[],Ie=[],ne=null,Ne=0,Z=()=>Math.sign(V[0]?.size??0),ge=()=>V.reduce((E,k)=>E+Math.abs(k.size),0);function he(E,k,X,D){(D<=0||!Number.isFinite(D))&&ee("Invalid simulated exit price");for(let H=0;H<V.length&&k>1e-10;){let re=V[H],Y=Math.abs(re.size),te=Math.min(k,Y),z=Math.sign(re.size),b=(re.entry_price+D)*te*A,ae=(D-re.entry_price)*te*z-b;Ie.push({...re,size:te*z,exit_id:X,exit_time:E.openTime,exit_price:D,commission:b,profit:ae}),Ne+=ae,k-=te,Y-te<1e-10?V.splice(H,1):(re.size=z*(Y-te),H++)}}for(let E=0;E<h.length;E++){let k=h[E];if(ne){let D=ne;if(ne=null,D.type==="entry"){let H=k.open+D.direction*N;if(H<=0&&ee("Invalid simulated entry price"),Z()&&Z()!==D.direction&&he(k,ge(),D.id,H),V.length<O.pyramiding){let re=(ge()+D.qty)*H,Y=V.reduce((te,z)=>te+(H-z.entry_price)*z.size-Math.abs(z.size)*z.entry_price*A,0);re+D.qty*H*A>O.initialCapital+Ne+Y&&ee("Insufficient simulated capital"),V.push({entry_id:D.id,entry_time:k.openTime,entry_price:H,size:D.direction*D.qty})}}else if(V.length){let H=D.type==="close_all"?ge():V.filter(Y=>Y.entry_id===D.id).reduce((Y,te)=>Y+Math.abs(te.size),0),re=Math.min(H,D.qty??H*(D.qty_percent??100)/100);re>0&&he(k,re,D.id??"close_all",k.open-Z()*N)}}let X=e.map((D,H)=>t[H][E]===1?D:null).filter(Boolean);if(X.length>1&&ee("Ambiguous simultaneous signals"),X.length){let D=l(X[0],E);(D.type==="entry"&&(Z()!==D.direction||V.length<O.pyramiding)||D.type==="close_all"&&V.length||D.type==="close"&&V.some(H=>H.entry_id===D.id))&&(ne=D)}}return{version:j,plots:[],compatibility:"mit_advanced_market_multi_entry_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT multi-entry market subset",trades:Ie,openTrades:V,pending:ne?[ne]:[],netProfit:Ne,positionSize:V.reduce((E,k)=>E+k.size,0),configuration:O,limitations:["Next-open market fills; bounded pyramiding, FIFO closes, direction reversal","No simultaneous signals, conditional multi-entry orders, liquidation or external parity","No real orders"]}}}function _r({orders:e,signalValues:t,resolveOrder:l,candles:h,cfg:O,slip:N,fee:A,version:j}){let V=[],Ie=[],ne=new Map,Ne=new Map,Z=0,ge=null,he=()=>Math.sign(V[0]?.size??0),E=()=>V.reduce((z,b)=>z+Math.abs(b.size),0),k=z=>V.filter(b=>b.entry_id===z).reduce((b,ae)=>b+Math.abs(ae.size),0);function X(z,b,ae){if(ae.limit!==void 0){let le=ae.limit;return(b>0?z.open<=le:z.open>=le)?{price:z.open,atOpen:!0}:(b>0?z.low<=le:z.high>=le)?{price:le,atOpen:!1}:null}if(ae.stop!==void 0){let le=ae.stop;return(b>0?z.open>=le:z.open<=le)?{price:z.open+b*N,atOpen:!0}:(b>0?z.high>=le:z.low<=le)?{price:le+b*N,atOpen:!1}:null}return{price:z.open+b*N,atOpen:!0}}function D(z,b){if(b.limit===void 0||b.stop===void 0)return X(z,b.direction,b);if(b.activated)return X(z,b.direction,{limit:b.limit});let ae=X(z,b.direction,{stop:b.stop});return ae?(b.activated=!0,ae.atOpen?X(z,b.direction,{limit:b.limit}):(b.direction>0?b.limit>=b.stop:b.limit<=b.stop)?{price:b.stop,atOpen:!1}:((b.direction>0?z.low<=b.limit:z.high>=b.limit)&&ee("Ambiguous intrabar stop-limit activation and fill"),null)):null}function H(z,b){let ae=-he();if(b.limit===void 0||b.stop===void 0)return X(z,ae,b);(ae>0&&b.limit>=b.stop||ae<0&&b.limit<=b.stop)&&ee("Invalid bracket geometry");let le=X(z,ae,{limit:b.limit}),J=X(z,ae,{stop:b.stop});return le?.atOpen?le:J?.atOpen?J:(le&&J&&ee("Ambiguous same-bar stop and limit"),le??J)}function re(){for(let[z,b]of Ne)k(b.from)||Ne.delete(z)}function Y(z,b,ae,le,J=null){if((!Number.isFinite(le)||le<=0)&&ee("Invalid simulated exit price"),J!==null){let W=b;for(let q of V){if(W<=1e-10)break;q.entry_id!==J&&ee("Bracket conflicts with FIFO allocation"),W-=Math.abs(q.size)}}for(let W=0;W<V.length&&b>1e-10;){let q=V[W],xe=Math.min(b,Math.abs(q.size)),ue=Math.sign(q.size),fe=(q.entry_price+le)*xe*A,me=(le-q.entry_price)*xe*ue-fe;Ie.push({...q,size:xe*ue,exit_id:ae,exit_time:z.openTime,exit_price:le,commission:fe,profit:me}),Z+=me,b-=xe,Math.abs(q.size)-xe<1e-10?V.splice(W,1):(q.size-=xe*ue,W++)}re()}function te(z,b,ae){(!Number.isFinite(ae)||ae<=0)&&ee("Invalid simulated entry price"),he()&&he()!==b.direction&&Y(z,E(),b.id,ae),V.length>=O.pyramiding&&ee("Concurrent pending orders exceed pyramiding limit");let le=(E()+b.qty)*ae,J=V.reduce((W,q)=>W+(ae-q.entry_price)*q.size-Math.abs(q.size)*q.entry_price*A,0);le+b.qty*ae*A>O.initialCapital+Z+J&&ee("Insufficient simulated capital"),V.push({entry_id:b.id,entry_time:z.openTime,entry_price:ae,size:b.qty*b.direction})}for(let z=0;z<h.length;z++){let b=h[z],ae=[];if(ge){let W=ge;ge=null;let q=W.type==="close_all"?E():k(W.id),xe=Math.min(q,W.qty??q*(W.qty_percent??100)/100);xe>0&&ae.push({o:W,price:b.open-he()*N,atOpen:!0,qty:xe})}for(let W of ne.values()){let q=D(b,W);q&&ae.push({o:W,...q})}for(let W of Ne.values())if(k(W.from)){let q=H(b,W);q&&ae.push({o:W,...q,qty:k(W.from)})}if(ae.length>1&&ee("Ambiguous concurrent conditional fills"),ae.length){let{o:W,price:q,qty:xe}=ae[0];W.type==="entry"?(te(b,W,q),ne.delete(W.id)):(Y(b,xe,W.id??"close_all",q,W.type==="exit"?W.from:null),W.type==="exit"&&Ne.delete(W.id))}let le=e.filter((W,q)=>t[q][z]===1);if(le.length>1&&ee("Ambiguous simultaneous signals"),!le.length)continue;let J=l(le[0],z);J.type==="cancel_all"?(ne.clear(),Ne.clear(),ge=null):J.type==="cancel"?(ne.delete(J.id),Ne.delete(J.id),ge?.id===J.id&&(ge=null)):J.type==="entry"?(he()!==J.direction||V.length<O.pyramiding)&&ne.set(J.id,{...J,activated:!1}):J.type==="exit"&&k(J.from)?([...Ne.values()].some(W=>W.id!==J.id&&W.from===J.from)&&ee("Overlapping exit reservations unsupported"),Ne.set(J.id,J)):(J.type==="close"&&k(J.id)||J.type==="close_all"&&V.length)&&(Ne.size&&ee("Market close with active bracket is unsupported"),ge=J)}return{version:j,plots:[],compatibility:"mit_advanced_conditional_multi_entry_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT conditional multi-entry subset",trades:Ie,openTrades:V,pending:[...ne.values(),...Ne.values(),...ge?[ge]:[]],netProfit:Z,positionSize:V.reduce((z,b)=>z+b.size,0),configuration:O,limitations:["Next-bar activation; bounded pending IDs, conditional entry and bracket exits","Conflicting intrabar fills, FIFO conflicts and overlapping reservations rejected","No real orders or external parity"]}}}var un={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440};function Ot(e,{allowSameSymbolContexts:t=!1,allowObservedUpdates:l=!1,allowWeekly:h=!1,workspaceHistory:O=!1,historicalLibraries:N=!1}={}){let A=h?{...un,"1W":10080}:un,j=O?16777216:N?2*1024*1024:524288,V=O?2e4:2e3;if(typeof e!="string"||e.length>j||new TextEncoder().encode(e).length>j)throw Error(O?"OHLCV workspace data exceeds 16 MiB":"OHLCV file exceeds 512 KiB");let Ie=JSON.parse(e);if(Ie?.updates!==void 0&&!l)throw Error("Recorded updates require observed replay mode");let{datasetId:ne,source:Ne,symbol:Z,timeframe:ge,rows:he,tickSize:E,contexts:k,economicContexts:X=[],libraries:D=[]}=Ie??{};if(!Array.isArray(X)||X.length>4)throw Error("Invalid economic contexts");let H=new Set;for(let J of X){if(!J||!Object.hasOwn(It,J.field)||H.has(J.field)||!Array.isArray(J.points)||J.points.length>5e3)throw Error("Invalid economic context");H.add(J.field);let W=-1;for(let q of J.points){if(!q||!Number.isSafeInteger(q.availableAt)||q.availableAt<=W||q.availableAt>Date.now()||!/^\d{4}-(0[1-9]|1[0-2])$/.test(q.period)||q.period>new Date(q.availableAt).toISOString().slice(0,7)||!["preliminary","missing",null].includes(q.status)||!Wt(J.field,q.value,q.status))throw Error("Invalid economic observation");W=q.availableAt}}if(!Tt(D,{historical:N}))throw Error("Invalid Pine library source pack");for(let J of[ne,Ne,Z])if(typeof J!="string"||J.length>120||!J.trim()||/[\u0000-\u001f\u007f]/.test(J))throw Error("Invalid dataset identity");let re=Z==="CBOE:VIX"&&Ne==="CBOE daily historical index (UTC day-end availability approximation; volume unavailable)"&&["1D","1W","1M"].includes(ge),Y=re?{...A,"1W":10080,"1M":44640}:A;if(typeof ge!="string"||!Object.hasOwn(Y,ge)||!Array.isArray(he)||!he.length||he.length>V)throw Error("Invalid timeframe or row count");if(E!==void 0&&(!Number.isFinite(E)||E<1e-8||E>1e6))throw Error("Invalid tickSize");let te=Y[ge]*6e4,z=re?kt(te):null;if(ge==="1W"&&he.some(J=>(J.timestamp-3456e5)%te!==0))throw Error("Weekly candles must open Monday UTC");let b,ae=he.map(J=>{let{timestamp:W,open:q,high:xe,low:ue,close:fe,volume:me}=J??{};if(!Number.isSafeInteger(W)||W<0||W+te>864e13||(re?_t(W,z)!==W||b!==void 0&&W<=b||me!==null:b!==void 0&&W!==b+te)||![q,xe,ue,fe].every(Number.isFinite)||!re&&!Number.isFinite(me)||xe<Math.max(q,fe,ue)||ue>Math.min(q,fe)||me<0)throw Error("Invalid or discontinuous OHLCV");return b=W,{openTime:W,open:q,high:xe,low:ue,close:fe,volume:re?NaN:me,...re?{endExclusive:Et(W,z)}:{}}}),le=[];if(k!==void 0){if(!Array.isArray(k)||k.length>4)throw Error("Up to four explicit external contexts supported");let J=new Set;for(let W of k){if(!W||Object.hasOwn(W,"contexts")||Object.hasOwn(W,"libraries")||Object.hasOwn(W,"economicContexts"))throw Error("Nested external contexts unsupported");let q=Ot(JSON.stringify(W),{allowWeekly:h,workspaceHistory:O}),xe=JSON.stringify([q.identity.symbol,q.identity.timeframe]);if(J.has(xe)||q.identity.symbol===Z&&(!(re&&q.reference&&q.identity.timeframe!==ge)&&!t&&q.interval>=te||q.interval===te))throw Error("Duplicate or non-lower same-symbol external context");J.add(xe),le.push({symbol:q.identity.symbol,reference:q.reference,interval:q.interval,candles:q.candles,identity:q.identity})}}return{identity:{datasetId:ne,source:Ne,symbol:Z,timeframe:ge,...E===void 0?{}:{tickSize:E},...le.length?{contexts:le.map(J=>J.identity)}:{}},candles:ae,contexts:le,economicContexts:X,libraries:D,reference:re,interval:te}}var vr=async e=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e))),t=>t.toString(16).padStart(2,"0")).join("");async function xr({source:e,dataset:t,mode:l,workspaceHistory:h=!1},O=()=>{}){if(l!==void 0&&!["indicator","alert-replay","strategy","advanced-strategy"].includes(l))return{parse:"not run",execution:"unavailable",error:"Unsupported Pine execution mode."};let N;try{N=Ot(t,{workspaceHistory:h===!0})}catch(A){return{parse:"not run",execution:"not run",error:String(A.message).slice(0,500)}}try{if((N.reference||N.contexts.some(V=>V.reference)||N.economicContexts.length)&&l!=="indicator"&&l!==void 0)throw Error("Financial history supports standard indicators only");let A={interval:N.interval,tickSize:N.identity.tickSize,alertReplay:l==="alert-replay",advanced:l==="advanced-strategy",contexts:N.contexts,economicContexts:N.economicContexts,symbol:N.identity.symbol,libraries:N.libraries,workspaceHistory:h===!0},j=["strategy","advanced-strategy"].includes(l)?cn(e,N.candles,A):ct(e,N.candles,A);return O(),{...j,parse:"passed",execution:"passed",data:{...N.identity,sha256:await vr(t),rows:N.candles.length,firstOpen:N.candles[0].openTime,lastOpen:N.candles.at(-1).openTime}}}catch(A){return{parse:"failed",execution:"not run",error:String(A.message).slice(0,500)}}}if(typeof DedicatedWorkerGlobalScope<"u"&&globalThis instanceof DedicatedWorkerGlobalScope){for(let e of["fetch","XMLHttpRequest","WebSocket","WebSocketStream","EventSource","WebTransport","RTCPeerConnection","webkitRTCPeerConnection","importScripts","Worker","SharedWorker","BroadcastChannel","indexedDB","caches"])Object.defineProperty(globalThis,e,{value:void 0,writable:!1,configurable:!1});globalThis.addEventListener("message",async({data:e,ports:[t]})=>{if(t){t.postMessage({type:"loaded"});try{let l=await xr(e,()=>t.postMessage({type:"parsed"}));t.postMessage({type:"result",result:l})}finally{t.close()}}},{once:!0})}export{Ot as parseMitDataset,xr as runMitIndicator};
