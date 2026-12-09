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
var tt=(e,t,l,f,O="BLS",v="1M",A="economic")=>Object.freeze({id:e,ticker:t,names:Object.freeze(l),category:A,source:O,unit:f,nativePeriod:v,periods:Object.freeze([v]),kind:"scalar",tradable:!1,realtime:!1}),Tr=Object.freeze(["CBOE:VIX","CBOE:VIX3M","CBOE:VVIX","CBOE:VIX9D","CBOE:VIX6M","CBOE:VIX1Y"]),vt=(e,t)=>Object.freeze({id:"CBOE:"+e,ticker:e,names:Object.freeze(t),category:"index",kind:"ohlc",source:"CBOE",unit:"index points",nativePeriod:"1d",periods:Object.freeze(["1d","1w","1M"]),tradable:!1,realtime:!1}),_n=Object.freeze([tt("UST:US02Y","US02Y",["US Treasury 2-year CMT yield","\u7F8E\u56FD2\u5E74\u671F\u56FD\u503A\u6536\u76CA\u7387","\u7F8E\u570B2\u5E74\u671F\u570B\u50B5\u6536\u76CA\u7387"],"percent","U.S. Treasury","1d"),tt("UST:US10Y","US10Y",["US Treasury 10-year CMT yield","\u7F8E\u56FD10\u5E74\u671F\u56FD\u503A\u6536\u76CA\u7387","\u7F8E\u570B10\u5E74\u671F\u570B\u50B5\u6536\u76CA\u7387"],"percent","U.S. Treasury","1d"),tt("UST:US30Y","US30Y",["US Treasury 30-year CMT yield","\u7F8E\u56FD30\u5E74\u671F\u56FD\u503A\u6536\u76CA\u7387","\u7F8E\u570B30\u5E74\u671F\u570B\u50B5\u6536\u76CA\u7387"],"percent","U.S. Treasury","1d"),tt("ECB:EURUSD","EUR/USD (ECB)",["ECB euro foreign exchange reference rate","\u6B27\u5143\u7F8E\u5143\u53C2\u8003\u6C47\u7387","\u6B50\u5143\u7F8E\u5143\u53C3\u8003\u532F\u7387"],"USD/EUR","ECB statistics","1d","forex"),tt("BLS:CUUR0000SA0","CPI (NSA)",["US Consumer Price Index, not seasonally adjusted","\u7F8E\u56FD\u672A\u5B63\u8C03CPI","\u7F8E\u570B\u672A\u5B63\u8ABFCPI","ECONOMICS:USCPI"],"index 1982-84=100"),tt("BLS:CUSR0000SA0","CPI (SA)",["US Consumer Price Index, seasonally adjusted","\u7F8E\u56FD\u5B63\u8C03CPI","\u7F8E\u570B\u5B63\u8ABFCPI","FRED:CPIAUCSL"],"index 1982-84=100"),tt("BLS:LNS14000000","UNRATE",["US Unemployment Rate","\u7F8E\u56FD\u5931\u4E1A\u7387","\u7F8E\u570B\u5931\u696D\u7387","FRED:UNRATE","ECONOMICS:USUR"],"percent"),tt("BLS:CES0000000001","PAYEMS",["US Total Nonfarm Payroll Employment","\u7F8E\u56FD\u975E\u519C\u5C31\u4E1A\u603B\u4EBA\u6570","\u7F8E\u570B\u975E\u8FB2\u5C31\u696D\u7E3D\u4EBA\u6578","FRED:PAYEMS"],"thousands of persons"),vt("VIX",["CBOE Volatility Index","\u6050\u614C\u6307\u6570","\u6050\u614C\u6307\u6578"]),vt("VIX3M",["CBOE 3-month volatility index","\u4E09\u4E2A\u6708\u6CE2\u52A8\u7387\u6307\u6570","\u4E09\u500B\u6708\u6CE2\u52D5\u7387\u6307\u6578"]),vt("VIX9D",["CBOE 9-day volatility index","\u4E5D\u5929\u6CE2\u52A8\u7387\u6307\u6570","\u4E5D\u5929\u6CE2\u52D5\u7387\u6307\u6578"]),vt("VIX6M",["CBOE 6-month volatility index","\u516D\u4E2A\u6708\u6CE2\u52A8\u7387\u6307\u6570","\u516D\u500B\u6708\u6CE2\u52D5\u7387\u6307\u6578"]),vt("VIX1Y",["CBOE 1-year volatility index","\u4E00\u5E74\u6CE2\u52A8\u7387\u6307\u6570","\u4E00\u5E74\u6CE2\u52D5\u7387\u6307\u6578"]),tt("CBOE:VVIX","VVIX",["CBOE VIX volatility index","VIX\u7684\u6CE2\u52A8\u7387","VIX\u7684\u6CE2\u52D5\u7387"],"index points","CBOE","1d","index")]),Ht=new Map(_n.map(e=>[e.id,e])),Kt=e=>Ht.get(e)??null,rt=e=>Ht.has(e),Lt=e=>Kt(e)?.kind==="scalar",It=e=>Lt(e)&&Kt(e).nativePeriod==="1d",Yt="CBOE daily historical index (UTC day-end availability approximation; volume unavailable)",Zt="Financial daily scalar observation (UTC day-end availability approximation; OHLCV unavailable except close)";var nt=864e5,mt=7*nt,Gt=4*nt,Bt=31*nt;function Nt(e,t){if(t==="1d")return Math.floor(e/nt)*nt;if(t==="1w")return Math.floor((e-Gt)/mt)*mt+Gt;if(t==="1M"){let l=new Date(e);return Date.UTC(l.getUTCFullYear(),l.getUTCMonth(),1)}throw Error("Unsupported financial period")}function Ct(e,t){let l=Nt(e,t);if(t==="1M"){let f=new Date(l);return Date.UTC(f.getUTCFullYear(),f.getUTCMonth()+1,1)}return l+(t==="1w"?mt:nt)}var Mt=e=>e===nt?"1d":e===mt?"1w":e===Bt?"1M":null,Ft=e=>({D:nt,"1D":nt,W:mt,"1W":mt,M:Bt,"1M":Bt})[e];var Tt=Object.freeze({"US:UR":"BLS:LNS14000000","US:NFP":"BLS:CES0000000001","US:CPI":"BLS:CUUR0000SA0"});function Jt(e,t,l){return l==="missing"?t===null:Number.isFinite(t)?e==="US:UR"?t>=0&&t<=100:e==="US:NFP"?Number.isSafeInteger(t)&&Math.abs(t)<=5e7:e==="US:CPI"?t>0&&t<1e5:!1:!1}var vn={"Std.greaterOrEqual":{stdName:"Std.greaterOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.lessOrEqual":{stdName:"Std.lessOrEqual",returnsBoolean:!0,supportsEpsilon:!0},"Std.equal":{stdName:"Std.equal",returnsBoolean:!0,supportsEpsilon:!0},"Std.greater":{stdName:"Std.greater",returnsBoolean:!0,supportsEpsilon:!0},"Std.less":{stdName:"Std.less",returnsBoolean:!0,supportsEpsilon:!0}},Nn={"Std.ge":{stdName:"Std.ge",returnsBoolean:!1},"Std.le":{stdName:"Std.le",returnsBoolean:!1},"Std.eq":{stdName:"Std.eq",returnsBoolean:!1},"Std.neq":{stdName:"Std.neq",returnsBoolean:!1},"Std.gt":{stdName:"Std.gt",returnsBoolean:!1},"Std.lt":{stdName:"Std.lt",returnsBoolean:!1}};({...vn,...Nn});var xn={"math.abs":{jsName:"Math.abs",isMath:!0,argCount:1,description:"Absolute value"},"math.sign":{jsName:"Math.sign",isMath:!0,argCount:1,description:"Sign of number (-1, 0, 1)"},"math.floor":{jsName:"Math.floor",isMath:!0,argCount:1,description:"Round down to nearest integer"},"math.ceil":{jsName:"Math.ceil",isMath:!0,argCount:1,description:"Round up to nearest integer"},"math.round":{jsName:"Math.round",isMath:!0,argCount:1,description:"Round to nearest integer"},"math.round_to_mintick":{jsName:"_roundToMintick",isMath:!1,argCount:1,description:"Round to minimum tick size"}},Sn={"math.pow":{jsName:"Math.pow",isMath:!0,argCount:2,description:"Base raised to power"},"math.sqrt":{jsName:"Math.sqrt",isMath:!0,argCount:1,description:"Square root"},"math.exp":{jsName:"Math.exp",isMath:!0,argCount:1,description:"e raised to power"},"math.log":{jsName:"Math.log",isMath:!0,argCount:1,description:"Natural logarithm"},"math.log10":{jsName:"Math.log10",isMath:!0,argCount:1,description:"Base 10 logarithm"}},wn={"math.sin":{jsName:"Math.sin",isMath:!0,argCount:1,description:"Sine (radians)"},"math.cos":{jsName:"Math.cos",isMath:!0,argCount:1,description:"Cosine (radians)"},"math.tan":{jsName:"Math.tan",isMath:!0,argCount:1,description:"Tangent (radians)"},"math.asin":{jsName:"Math.asin",isMath:!0,argCount:1,description:"Arcsine (returns radians)"},"math.acos":{jsName:"Math.acos",isMath:!0,argCount:1,description:"Arccosine (returns radians)"},"math.atan":{jsName:"Math.atan",isMath:!0,argCount:1,description:"Arctangent (returns radians)"},"math.todegrees":{jsName:"_toDegrees",isMath:!1,argCount:1,description:"Convert radians to degrees"},"math.toradians":{jsName:"_toRadians",isMath:!1,argCount:1,description:"Convert degrees to radians"}},An={"math.max":{jsName:"Math.max",isMath:!0,minArgs:2,description:"Maximum of values"},"math.min":{jsName:"Math.min",isMath:!0,minArgs:2,description:"Minimum of values"},"math.avg":{jsName:"_avg",isMath:!1,minArgs:2,description:"Average of values"},"math.sum":{jsName:"_pineSum",isMath:!1,minArgs:1,description:"Sum of values"}},En={"math.random":{jsName:"Math.random",isMath:!0,argCount:0,description:"Random number between 0 and 1"}},on={...xn,...Sn,...wn,...An,...En};var kn={"ta.sma":{stdName:"Std.sma",needsSeries:!0,contextArg:!0,argCount:2,description:"Simple Moving Average"},"ta.ema":{stdName:"Std.ema",needsSeries:!0,contextArg:!0,argCount:2,description:"Exponential Moving Average"},"ta.wma":{stdName:"Std.wma",needsSeries:!0,contextArg:!0,argCount:2,description:"Weighted Moving Average"},"ta.rma":{stdName:"Std.rma",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Moving Average (used in RSI)"},"ta.vwma":{stdName:"Std.vwma",needsSeries:!0,contextArg:!0,argCount:2,description:"Volume-Weighted Moving Average"},"ta.swma":{stdName:"Std.swma",needsSeries:!0,contextArg:!0,argCount:1,description:"Symmetrically Weighted Moving Average (length 4)"},"ta.alma":{stdName:"Std.alma",needsSeries:!0,contextArg:!0,argCount:4,description:"Arnaud Legoux Moving Average (series, length, offset, sigma)"},"ta.hma":{stdName:"StdPlus.hma",needsSeries:!0,contextArg:!0,argCount:2,description:"Hull Moving Average"},"ta.linreg":{stdName:"Std.linreg",needsSeries:!0,contextArg:!0,argCount:3,description:"Linear Regression (series, length, offset)"},"ta.smma":{stdName:"Std.smma",needsSeries:!0,contextArg:!0,argCount:2,description:"Smoothed Moving Average (SMMA)"},"ta.sum":{stdName:"Std.sum",needsSeries:!0,contextArg:!0,argCount:2,description:"Sliding sum of last y values of x"}},In={"ta.rsi":{stdName:"Std.rsi",needsSeries:!0,contextArg:!0,argCount:2,description:"Relative Strength Index"},"ta.stoch":{stdName:"Std.stoch",needsSeries:!1,contextArg:!0,argCount:4,description:"Stochastic (close, high, low, length)"},"ta.tsi":{stdName:"Std.tsi",needsSeries:!0,contextArg:!0,argCount:3,description:"True Strength Index (series, short, long)"},"ta.cci":{stdName:"Std.cci",needsSeries:!0,contextArg:!0,argCount:2,description:"Commodity Channel Index (source, length)"},"ta.mfi":{stdName:"Std.mfi",needsSeries:!1,contextArg:!0,argCount:2,description:"Money Flow Index (hlc3, length)"},"ta.roc":{stdName:"Std.roc",needsSeries:!0,contextArg:!0,argCount:2,description:"Rate of Change"},"ta.mom":{stdName:"StdPlus.mom",needsSeries:!0,contextArg:!0,argCount:2,description:"Momentum"},"ta.change":{stdName:"Std.change",needsSeries:!0,contextArg:!1,argCount:2,description:"Difference from n bars ago"},"ta.percentrank":{stdName:"Std.percentrank",needsSeries:!0,contextArg:!0,argCount:2,description:"Percent Rank"},"ta.wpr":{stdName:"StdPlus.wpr",needsSeries:!1,contextArg:!0,argCount:1,description:"Williams %R oscillator (-100 to 0 range)"},"ta.cmo":{stdName:"StdPlus.cmo",needsSeries:!0,contextArg:!0,argCount:2,description:"Chande Momentum Oscillator"},"ta.ao":{stdName:"StdPlus.ao",needsSeries:!1,contextArg:!0,argCount:0,description:"Awesome Oscillator (Bill Williams)"}},Cn={"ta.atr":{stdName:"Std.atr",needsSeries:!1,contextArg:!0,argCount:1,description:"Average True Range"},"ta.tr":{stdName:"Std.tr",needsSeries:!1,contextArg:!0,argCount:0,description:"True Range"},"ta.stdev":{stdName:"Std.stdev",needsSeries:!0,contextArg:!0,argCount:2,description:"Standard Deviation"},"ta.variance":{stdName:"Std.variance",needsSeries:!0,contextArg:!0,argCount:2,description:"Variance"},"ta.dev":{stdName:"Std.dev",needsSeries:!0,contextArg:!0,argCount:2,description:"Deviation from SMA"}},Mn={"ta.highest":{stdName:"Std.highest",needsSeries:!0,contextArg:!0,argCount:2,description:"Highest value over length bars"},"ta.lowest":{stdName:"Std.lowest",needsSeries:!0,contextArg:!0,argCount:2,description:"Lowest value over length bars"},"ta.highestbars":{stdName:"Std.highestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to highest bar"},"ta.lowestbars":{stdName:"Std.lowestbars",needsSeries:!0,contextArg:!0,argCount:2,description:"Offset to lowest bar"},"ta.median":{stdName:"Std.median",needsSeries:!0,contextArg:!0,argCount:2,description:"Median value over length bars"},"ta.mode":{stdName:"Std.mode",needsSeries:!0,contextArg:!0,argCount:2,description:"Mode value over length bars"}},Tn={"ta.adx":{stdName:"Std.adx",needsSeries:!1,contextArg:!0,argCount:2,description:"Average Directional Index (diLength, adxSmoothing)"},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, atrPeriod)"},"ta.sar":{stdName:"Std.sar",needsSeries:!1,contextArg:!0,argCount:3,description:"Parabolic SAR (start, inc, max)"},"ta.pivothigh":{stdName:"Std.pivothigh",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot High (series, leftbars, rightbars)"},"ta.pivotlow":{stdName:"Std.pivotlow",needsSeries:!0,contextArg:!0,argCount:3,description:"Pivot Low (series, leftbars, rightbars)"}},On={"ta.cross":{stdName:"Std.cross",needsSeries:!1,contextArg:!0,argCount:2,description:"Two series crossed each other"},"ta.crossover":{stdName:"StdPlus.crossover",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed above second"},"ta.crossunder":{stdName:"StdPlus.crossunder",needsSeries:!1,contextArg:!0,argCount:2,description:"First series crossed below second"},"ta.rising":{stdName:"Std.rising",needsSeries:!0,contextArg:!0,argCount:2,description:"Series rising for length bars"},"ta.falling":{stdName:"Std.falling",needsSeries:!0,contextArg:!0,argCount:2,description:"Series falling for length bars"}},Rn={"ta.obv":{stdName:"Std.obv",needsSeries:!1,contextArg:!0,argCount:0,description:"On Balance Volume"},"ta.cum":{stdName:"Std.cum",needsSeries:!0,contextArg:!0,argCount:1,description:"Cumulative sum"},"ta.accdist":{stdName:"Std.accdist",needsSeries:!1,contextArg:!0,argCount:0,description:"Accumulation/Distribution Index"},"ta.vwap":{stdName:"StdPlus.vwap",needsSeries:!1,contextArg:!0,argCount:0,description:"Volume-Weighted Average Price"}},Pn={"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)"},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)"},"ta.bbw":{stdName:"StdPlus.bbw",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands Width"},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)"},"ta.kcw":{stdName:"StdPlus.kcw",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels Width"},"ta.donchian":{stdName:"Std.donchian",needsSeries:!1,contextArg:!0,argCount:1,description:"Donchian Channels"}},$n={"ta.correlation":{stdName:"Std.correlation",needsSeries:!1,contextArg:!0,argCount:3,description:"Correlation coefficient (series1, series2, length)"},"ta.cov":{stdName:"Std.cov",needsSeries:!1,contextArg:!0,argCount:3,description:"Covariance (series1, series2, length)"}},Bn={"ta.barssince":{stdName:"Std.barssince",needsSeries:!1,contextArg:!0,argCount:1,description:"Bars since condition was true"},"ta.valuewhen":{stdName:"Std.valuewhen",needsSeries:!1,contextArg:!0,argCount:3,description:"Value when condition was true (condition, source, occurrence)"}},ln={"ta.macd":{stdName:"StdPlus.macd",needsSeries:!0,contextArg:!0,argCount:4,description:"MACD (series, fastLen, slowLen, signalLen)",outputCount:3,outputNames:["macdLine","signalLine","histogram"]},"ta.dmi":{stdName:"Std.dmi",needsSeries:!1,contextArg:!0,argCount:2,description:"Directional Movement Index (diLength, adxSmoothing)",outputCount:5,outputNames:["plusDI","minusDI","dx","adx","adxr"]},"ta.bb":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (series, length, mult)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.bbands":{stdName:"StdPlus.bb",needsSeries:!0,contextArg:!0,argCount:3,description:"Bollinger Bands (alias of ta.bb)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.kc":{stdName:"StdPlus.kc",needsSeries:!0,contextArg:!0,argCount:4,description:"Keltner Channels (series, length, mult, useTrueRange)",outputCount:3,outputNames:["basis","upper","lower"]},"ta.supertrend":{stdName:"Std.supertrend",needsSeries:!1,contextArg:!0,argCount:2,description:"Supertrend (factor, period)",outputCount:2,outputNames:["supertrend","direction"]}},cn={...kn,...In,...Cn,...Mn,...Tn,...On,...Rn,...Pn,...$n,...Bn},Ln={year:{stdName:"Std.year",needsContext:!0,description:"Year of current bar in exchange timezone"},month:{stdName:"Std.month",needsContext:!0,description:"Month of current bar (1-12)"},weekofyear:{stdName:"Std.weekofyear",needsContext:!0,description:"Week number of year"},dayofmonth:{stdName:"Std.dayofmonth",needsContext:!0,description:"Day of month (1-31)"},dayofweek:{stdName:"Std.dayofweek",needsContext:!0,description:"Day of week (1=Sunday, 7=Saturday)"},hour:{stdName:"Std.hour",needsContext:!0,description:"Hour (0-23)"},minute:{stdName:"Std.minute",needsContext:!0,description:"Minute (0-59)"},second:{stdName:"Std.second",needsContext:!0,description:"Second (0-59)"}},Fn={"timeframe.period":{stdName:"Std.period",needsContext:!0,description:'Current resolution string (e.g., "60", "D", "W")'},"timeframe.isdwm":{stdName:"Std.isdwm",needsContext:!0,description:"Is daily, weekly, or monthly timeframe"},"timeframe.isintraday":{stdName:"Std.isintraday",needsContext:!0,description:"Is intraday timeframe"},"timeframe.isdaily":{stdName:"Std.isdaily",needsContext:!0,description:"Is daily timeframe"},"timeframe.isweekly":{stdName:"Std.isweekly",needsContext:!0,description:"Is weekly timeframe"},"timeframe.ismonthly":{stdName:"Std.ismonthly",needsContext:!0,description:"Is monthly timeframe"},"timeframe.multiplier":{stdName:"Std.interval",needsContext:!0,description:"Timeframe multiplier"}},Dn={time:{stdName:"Std.time",needsContext:!0,description:"UNIX time of current bar opening"},time_close:{stdName:"_getTimeClose",needsContext:!0,description:"UNIX time of current bar closing (calculated from bar open + timeframe)"},time_tradingday:{stdName:"_getTradingDayTime",needsContext:!0,description:"UNIX time of trading day start (midnight of the trading day)"}},Un={"session.ismarket":{stdName:"_isMarketSession",needsContext:!0,description:"Is regular market session"},"session.ispremarket":{stdName:"_isPremarket",needsContext:!0,description:"Is premarket session"},"session.ispostmarket":{stdName:"_isPostmarket",needsContext:!0,description:"Is postmarket session"}},un={...Ln,...Fn,...Dn,...Un},Vn={"array.new":{stdName:"_arrayNew",description:"Create new array (Pine v6 generic, type stripped by parser)"},"array.new_line":{stdName:"_arrayNewLine",description:"Create new line array"},"array.new_box":{stdName:"_arrayNewBox",description:"Create new box array"},"array.new_label":{stdName:"_arrayNewLabel",description:"Create new label array"},"array.new_table":{stdName:"_arrayNewTable",description:"Create new table array"},"array.new_color":{stdName:"_arrayNewAny",description:"Create new color array"},"array.new_map":{stdName:"_arrayNewAny",description:"Create new map array"},"array.new_matrix":{stdName:"_arrayNewAny",description:"Create new matrix array"},"array.new_float":{stdName:"_arrayNewFloat",description:"Create new float array"},"array.new_int":{stdName:"_arrayNewInt",description:"Create new int array"},"array.new_bool":{stdName:"_arrayNewBool",description:"Create new bool array"},"array.new_string":{stdName:"_arrayNewString",description:"Create new string array"},"array.push":{stdName:"_arrayPush",description:"Add element to end"},"array.unshift":{stdName:"_arrayUnshift",description:"Add element to start"},"array.pop":{stdName:"_arrayPop",description:"Remove and return last element"},"array.shift":{stdName:"_arrayShift",description:"Remove and return first element"},"array.remove":{stdName:"_arrayRemove",description:"Remove and return element at index"},"array.get":{stdName:"_arrayGet",description:"Get element at index"},"array.set":{stdName:"_arraySet",description:"Set element at index"},"array.size":{stdName:"_arraySize",description:"Get array size"},"array.avg":{stdName:"_arrayAvg",description:"Average of array elements"},"array.sum":{stdName:"_arraySum",description:"Sum of array elements"},"array.min":{stdName:"_arrayMin",description:"Minimum element"},"array.max":{stdName:"_arrayMax",description:"Maximum element"},"array.stdev":{stdName:"_arrayStdev",description:"Standard deviation of elements"},"array.variance":{stdName:"_arrayVariance",description:"Variance of elements"},"array.sort":{stdName:"_arraySort",description:"Sort array"},"array.reverse":{stdName:"_arrayReverse",description:"Reverse array"},"array.slice":{stdName:"_arraySlice",description:"Get array slice"},"array.concat":{stdName:"_arrayConcat",description:"Concatenate arrays"},"array.copy":{stdName:"_arrayCopy",description:"Copy array"},"array.clear":{stdName:"_arrayClear",description:"Clear array"},"array.includes":{stdName:"_arrayIncludes",description:"Check if array includes value"},"array.indexof":{stdName:"_arrayIndexOf",description:"Find index of value"},"array.lastindexof":{stdName:"_arrayLastIndexOf",description:"Find last index of value"},"array.join":{stdName:"_arrayJoin",description:"Join array to string"},"array.from":{stdName:"_arrayFrom",description:"Create array from argument list"}},zn=`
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
`,Wn={"barstate.isfirst":{stdName:"(Std.n(context) === 0)",description:"Is first bar"},"barstate.islast":{stdName:"_isLastBar",description:"Is last bar"},"barstate.ishistory":{stdName:"_isHistoryBar",description:"Is historical bar (not realtime)"},"barstate.isrealtime":{stdName:"_isRealtimeBar",description:"Is realtime bar"},"barstate.isnew":{stdName:"_isNewBar",description:"Is new bar (first tick of bar)"},"barstate.isconfirmed":{stdName:"_isConfirmedBar",description:"Is bar confirmed (closed)"},"barstate.islastconfirmedhistory":{stdName:"_isLastConfirmedHistoryBar",description:"Is the last confirmed historical bar"}},jn=`
// Bar state helpers
const _isLastBar = false; // Would need chart data to determine
const _isHistoryBar = true; // Assume history during replay
const _isRealtimeBar = false;
const _isNewBar = true; // Simplified
const _isConfirmedBar = true; // Simplified
const _isLastConfirmedHistoryBar = false; // Simplified
`,qn={"color.rgb":{stdName:"_colorRgb",description:"Create color from RGB values"},"color.new":{stdName:"_colorNew",description:"Create color with transparency"},"color.r":{stdName:"_colorR",description:"Extract red component"},"color.g":{stdName:"_colorG",description:"Extract green component"},"color.b":{stdName:"_colorB",description:"Extract blue component"},"color.t":{stdName:"_colorT",description:"Extract transparency"}},Gn=`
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
`,Hn={"map.new":{stdName:"_mapNew",description:"Create new Map (Pine v6 generic, type stripped by parser)"},"map.put":{stdName:"_mapPut",description:"Set key/value (returns the map)"},"map.put_all":{stdName:"_mapPutAll",description:"Merge another map in"},"map.get":{stdName:"_mapGet",description:"Read value by key"},"map.contains":{stdName:"_mapContains",description:"Test for key presence"},"map.remove":{stdName:"_mapRemove",description:"Delete by key"},"map.size":{stdName:"_mapSize",description:"Number of entries"},"map.keys":{stdName:"_mapKeys",description:"All keys as an array"},"map.values":{stdName:"_mapValues",description:"All values as an array"},"map.clear":{stdName:"_mapClear",description:"Drop all entries"},"map.copy":{stdName:"_mapCopy",description:"Shallow copy"}};var Kn={"matrix.new":{stdName:"_matrixNew",description:"Create a new matrix"},"matrix.rows":{stdName:"_matrixRows",description:"Get row count"},"matrix.columns":{stdName:"_matrixColumns",description:"Get column count"},"matrix.get":{stdName:"_matrixGet",description:"Read a matrix cell"},"matrix.set":{stdName:"_matrixSet",description:"Write a matrix cell"},"matrix.add_row":{stdName:"_matrixAddRow",description:"Insert a row"},"matrix.remove_row":{stdName:"_matrixRemoveRow",description:"Remove a row"}};var Yn={"str.length":{stdName:"_strLength",description:"String length"},"str.contains":{stdName:"_strContains",description:"Check if string contains substring"},"str.startswith":{stdName:"_strStartsWith",description:"Check if string starts with prefix"},"str.endswith":{stdName:"_strEndsWith",description:"Check if string ends with suffix"},"str.substring":{stdName:"_strSubstring",description:"Extract substring"},"str.replace":{stdName:"_strReplace",description:"Replace first occurrence"},"str.replace_all":{stdName:"_strReplaceAll",description:"Replace all occurrences"},"str.lower":{stdName:"_strLower",description:"Convert to lowercase"},"str.upper":{stdName:"_strUpper",description:"Convert to uppercase"},"str.split":{stdName:"_strSplit",description:"Split string"},"str.format":{stdName:"_strFormat",description:"Format string with placeholders"}},Zn=`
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
`,Jn={"syminfo.ticker":{stdName:"Std.ticker",description:'Symbol ticker (e.g., "AAPL")'},"syminfo.tickerid":{stdName:"Std.tickerid",description:'Full symbol ID (e.g., "NASDAQ:AAPL")'},"syminfo.prefix":{stdName:"Std.tickerid",description:'Exchange prefix (e.g., "NASDAQ")'},"syminfo.currency":{stdName:"Std.currencyCode",description:'Currency code (e.g., "USD")'},"syminfo.basecurrency":{stdName:"Std.currencyCode",description:"Base currency for forex pairs"},"syminfo.mintick":{stdName:"_mintick",description:"Minimum tick size"},"syminfo.pointvalue":{stdName:"_pointvalue",description:"Point value"},"syminfo.timezone":{stdName:"_timezone",description:"Symbol timezone"},"syminfo.type":{stdName:"_symboltype",description:"Symbol type (stock, forex, crypto, etc.)"}},Xn=`
// Symbol info helpers
const _mintick = context.symbol.minmov / context.symbol.pricescale;
const _pointvalue = context.symbol.pointvalue || 1;
const _timezone = context.symbol.timezone || 'Etc/UTC';
const _symboltype = context.symbol.type || 'stock';
`,Qn={na:{stdName:"Std.na",description:"Check if value is NaN (returns 1 for true, 0 for false)"},nz:{stdName:"Std.nz",description:"Replace NaN with 0 or specified replacement value"},fixnan:{stdName:"Std.fixnan",description:"Replace NaN with last non-NaN value"}},er={ge:{stdName:"Std.ge",description:"Greater than or equal (>=)"},le:{stdName:"Std.le",description:"Less than or equal (<=)"},gt:{stdName:"Std.gt",description:"Greater than (>)"},lt:{stdName:"Std.lt",description:"Less than (<)"},eq:{stdName:"Std.eq",description:"Equal (==)"},neq:{stdName:"Std.neq",description:"Not equal (!=)"},iff:{stdName:"Std.iff",description:"Ternary if-then-else: iff(condition, thenValue, elseValue)"}},tr={eps:{stdName:"Std.eps",description:"Machine epsilon (smallest difference)"},isZero:{stdName:"Std.isZero",description:"Check if value is zero or very close to zero"},toBool:{stdName:"Std.toBool",description:"Convert to boolean (0 = false, non-zero = true)"}},nr={bool:{stdName:"Std.toBool",description:"Convert to boolean"},int:{stdName:"Math.floor",description:"Convert to integer (truncate)"},float:{stdName:"Number",description:"Convert to float"},"str.tostring":{stdName:"String",description:"Convert to string"}},rr={"runtime.error":{stdName:"Std.error",description:"Display runtime error"}},sr={plot:{stdName:"Std.plot",description:"Plot series on chart"},plotshape:{stdName:"Std.plotshape",description:"Plot shape on chart"},plotchar:{stdName:"Std.plotchar",description:"Plot char on chart"},plotarrow:{stdName:"Std.plotarrow",description:"Plot arrow on chart"},bgcolor:{stdName:"Std.bgcolor",description:"Fill background color"},fill:{stdName:"Std.fill",description:"Fill area between plots"}},Pr=`${Xn}
${jn}
${Gn}
${Zn}
${zn}`,ir={...Qn,...er,...tr,...nr,...Jn,...Wn,...qn,...Yn,...Vn,...Hn,...Kn,...rr,...sr};var Xt=["left","top","right","bottom","border_color","border_width","border_style","extend","xloc","bgcolor","text","text_size","text_color","text_halign","text_valign","text_wrap","force_overlay","text_font_family"],Qt=["x1","y1","x2","y2","xloc","extend","color","style","width","force_overlay"],en=["x","y","text","xloc","yloc","color","style","textcolor","size","textalign","tooltip","text_font_family","force_overlay","text_formatting"],tn=["line1","line2","color"],nn=["position","columns","rows","bgcolor","frame_color","frame_width","border_color","border_width","force_overlay"],rn=["table_id","column","row","text","width","height","text_color","text_halign","text_valign","text_size","bgcolor","tooltip","text_font_family","text_formatting"],ar={box:{name:"box",functions:{new:{canonicalArgs:Xt,handleFields:{left:"left",top:"top",right:"right",bottom:"bottom",border_color:"border_color",border_width:"border_width",border_style:"border_style",extend:"extend",xloc:"xloc",bgcolor:"bgcolor",text:"text",text_size:"text_size",text_color:"text_color",text_halign:"text_halign",text_valign:"text_valign",text_wrap:"text_wrap",force_overlay:"force_overlay",text_font_family:"text_font_family"},visualEventArgs:Xt},delete:{canonicalArgs:["id"]},set_left:{canonicalArgs:["id","left"]},set_right:{canonicalArgs:["id","right"]},set_top:{canonicalArgs:["id","top"]},set_bottom:{canonicalArgs:["id","bottom"]},set_extend:{canonicalArgs:["id","extend"]},set_bgcolor:{canonicalArgs:["id","color"]},set_border_color:{canonicalArgs:["id","color"]},set_border_width:{canonicalArgs:["id","width"]},set_text_color:{canonicalArgs:["id","color"]},get_left:{canonicalArgs:["id"]},get_right:{canonicalArgs:["id"]},get_top:{canonicalArgs:["id"]},get_bottom:{canonicalArgs:["id"]}},constants:[]},line:{name:"line",functions:{new:{canonicalArgs:Qt,handleFields:{x1:"x1",y1:"y1",x2:"x2",y2:"y2",xloc:"xloc",extend:"extend",color:"color",style:"style",width:"width",force_overlay:"force_overlay"},visualEventArgs:Qt},delete:{canonicalArgs:["id"]},set_x2:{canonicalArgs:["id","x2"]},set_xy1:{canonicalArgs:["id","x","y"]},set_xy2:{canonicalArgs:["id","x","y"]},set_color:{canonicalArgs:["id","color"]},get_x2:{canonicalArgs:["id"]},get_y1:{canonicalArgs:["id"]},get_y2:{canonicalArgs:["id"]}},constants:[{name:"style_solid",value:"solid"},{name:"style_dashed",value:"dashed"},{name:"style_dotted",value:"dotted"},{name:"style_arrow_left",value:"arrow_left"},{name:"style_arrow_right",value:"arrow_right"},{name:"style_arrow_both",value:"arrow_both"}]},label:{name:"label",functions:{new:{canonicalArgs:en,handleFields:{x:"x",y:"y",text:"text",xloc:"xloc",yloc:"yloc",color:"color",style:"style",textcolor:"textcolor",size:"size",textalign:"textalign",tooltip:"tooltip",text_font_family:"text_font_family",force_overlay:"force_overlay",text_formatting:"text_formatting"},visualEventArgs:en},delete:{canonicalArgs:["id"]},set_text:{canonicalArgs:["id","text"]},get_text:{canonicalArgs:["id"]},set_tooltip:{canonicalArgs:["id","tooltip"]},set_textcolor:{canonicalArgs:["id","color"]},set_style:{canonicalArgs:["id","style"]},set_xy:{canonicalArgs:["id","x","y"]},set_x:{canonicalArgs:["id","x"]},set_y:{canonicalArgs:["id","y"]},get_y:{canonicalArgs:["id"]}},constants:[{name:"style_none",value:"none"},{name:"style_xcross",value:"xcross"},{name:"style_cross",value:"cross"},{name:"style_triangleup",value:"triangleup"},{name:"style_triangledown",value:"triangledown"},{name:"style_flag",value:"flag"},{name:"style_circle",value:"circle"},{name:"style_arrowup",value:"arrowup"},{name:"style_arrowdown",value:"arrowdown"},{name:"style_square",value:"square"},{name:"style_diamond",value:"diamond"},{name:"style_label_up",value:"label_up"},{name:"style_label_down",value:"label_down"},{name:"style_label_left",value:"label_left"},{name:"style_label_right",value:"label_right"},{name:"style_label_lower_left",value:"label_lower_left"},{name:"style_label_lower_right",value:"label_lower_right"},{name:"style_label_upper_left",value:"label_upper_left"},{name:"style_label_upper_right",value:"label_upper_right"},{name:"style_label_center",value:"label_center"}]},linefill:{name:"linefill",functions:{new:{canonicalArgs:tn,handleFields:{line1:"line1",line2:"line2",color:"color"},visualEventArgs:tn},delete:{canonicalArgs:["id"]},set_color:{canonicalArgs:["id","color"]},get_line1:{canonicalArgs:["id"]},get_line2:{canonicalArgs:["id"]}},constants:[]},table:{name:"table",functions:{new:{canonicalArgs:nn,handleFields:{position:"position",columns:"columns",rows:"rows",bgcolor:"bgcolor",frame_color:"frame_color",frame_width:"frame_width",border_color:"border_color",border_width:"border_width",force_overlay:"force_overlay"},visualEventArgs:nn},cell:{canonicalArgs:rn,visualEventArgs:rn},clear:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]},merge_cells:{canonicalArgs:["table_id","start_column","start_row","end_column","end_row"]}},constants:[]}};function or(e){return ar[e]}function lr(e,t){return or(e)?.functions[t]}var sn=new Map;function cr(){let e=[cn,on,un,ir,ln];for(let t of e)for(let[l,f]of Object.entries(t))sn.has(l)||sn.set(l,f)}cr();var ur={"box.new":{colors:["border_color","bgcolor"],linewidth:"border_width"},"label.new":{colors:["color","textcolor"]},"line.new":{colors:["color"],linewidth:"width"},"linefill.new":{colors:["color"]},"table.cell":{colors:["text_color","bgcolor"]}};function pr(){let e={};for(let[t,l]of Object.entries(ur)){let[f,O]=t.split("."),v=f&&O?lr(f,O)?.visualEventArgs:void 0;if(!v)continue;let A=l.colors.map(D=>v.indexOf(D)).filter(D=>D>=0),W=l.linewidth===void 0?null:v.indexOf(l.linewidth);e[t]={colorIndices:A,linewidthIndex:typeof W=="number"&&W>=0?W:null}}return e}var dr=pr(),$r=`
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

const __DRAWING_VISUAL_STYLE_SLOTS = ${JSON.stringify(dr)};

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
`;var u=(function(e){return e.IDENTIFIER="IDENTIFIER",e.NUMBER="NUMBER",e.STRING="STRING",e.BOOLEAN="BOOLEAN",e.COLOR="COLOR",e.NA="NA",e.KEYWORD="KEYWORD",e.OPERATOR="OPERATOR",e.LPAREN="LPAREN",e.RPAREN="RPAREN",e.LBRACKET="LBRACKET",e.RBRACKET="RBRACKET",e.LBRACE="LBRACE",e.RBRACE="RBRACE",e.COMMA="COMMA",e.DOT="DOT",e.COLON="COLON",e.NEWLINE="NEWLINE",e.INDENT="INDENT",e.DEDENT="DEDENT",e.EOF="EOF",e})({}),fr=new Set(["if","else","for","while","do","switch","var","varip","const","let","return","break","continue","export","import","type","method","in"]),pn=["==","!=",">=","<=","=>",":=","+=","-=","*=","/=","%=","and","or","not","?",":","+","-","*","/","%",">","<","="],mr=pn.filter(e=>!/[a-z]/.test(e)).sort((e,t)=>t.length-e.length),hr=class{constructor(e){this.pos=0,this.line=1,this.column=1,this.indentStack=[0],this.tokens=[],this.bracketDepth=0,this.code=e.replace(/\r\n/g,`
`)}tokenize(){for(;this.pos<this.code.length;){let e=this.code[this.pos];if(e===`
`){this.handleNewline();continue}if(/\s/.test(e)){this.advance();continue}if(e==="/"){if(this.peek()==="/"&&!this.code.slice(this.pos).startsWith("//version")){this.skipLineComment();continue}if(this.peek()==="*"){this.skipBlockComment();continue}}if(/\d/.test(e)||e==="."&&/\d/.test(this.peek())){this.readNumber();continue}if(e==='"'||e==="'"){this.readString(e);continue}if(/[a-zA-Z_]/.test(e)){this.readIdentifier();continue}if(e==="#"&&/[0-9A-Fa-f]/.test(this.peek())){this.readColor();continue}if(!this.handlePunctuation(e)&&!this.handleOperator())throw new Error(`Unexpected character: '${e}' at ${this.line}:${this.column}`)}for(;this.indentStack.length>1;)this.indentStack.pop(),this.addToken(u.DEDENT,"",0);return this.addToken(u.EOF,"",0),this.tokens}advance(e=1){for(let t=0;t<e;t++)this.code[this.pos]===`
`?(this.line++,this.column=1):this.column++,this.pos++}peek(e=1){return this.code[this.pos+e]||""}addToken(e,t,l){this.tokens.push({type:e,value:t,line:this.line,column:this.column,start:this.pos,end:this.pos+l})}lastTokenIsContinuationCue(){if(this.tokens.length===0)return!1;let e=this.tokens[this.tokens.length-1];return e.type===u.COMMA||e.type===u.COLON?!0:!(e.type!==u.OPERATOR||e.value==="=>")}nextLineStartsWithContinuationCue(){let e=this.pos+1;for(;e<this.code.length&&(this.code[e]===" "||this.code[e]==="	");)e++;if(e>=this.code.length||this.code[e]===`
`||this.code[e]==="/"&&this.code[e+1]==="/")return!1;let t=this.code[e];if(t==="+"||t==="*"||t==="/"||t==="%")return!0;if(this.code.startsWith("and",e)){let l=this.code[e+3]||"";return!/[a-zA-Z0-9_]/.test(l)}if(this.code.startsWith("or",e)){let l=this.code[e+2]||"";return!/[a-zA-Z0-9_]/.test(l)}return!1}handleNewline(){if(this.bracketDepth>0||this.lastTokenIsContinuationCue()||this.nextLineStartsWithContinuationCue()){for(this.advance();this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)this.advance();return}this.addToken(u.NEWLINE,`
`,1),this.advance();let e=0;for(;this.pos<this.code.length&&(this.code[this.pos]===" "||this.code[this.pos]==="	");)e+=this.code[this.pos]==="	"?4:1,this.advance();if(this.pos>=this.code.length||this.code[this.pos]===`
`||this.code[this.pos]==="/"&&this.peek()==="/")return;let t=this.indentStack[this.indentStack.length-1];if(e>t)this.indentStack.push(e),this.addToken(u.INDENT,"",0);else if(e<t){for(;this.indentStack.length>1&&e<this.indentStack[this.indentStack.length-1];)this.indentStack.pop(),this.addToken(u.DEDENT,"",0);if(e!==this.indentStack[this.indentStack.length-1])throw new Error(`Indentation error at ${this.line}:${this.column}. Expected ${this.indentStack[this.indentStack.length-1]}, got ${e}`)}}skipLineComment(){for(;this.pos<this.code.length&&this.code[this.pos]!==`
`;)this.pos++}skipBlockComment(){this.advance(),this.advance();let e=1;for(;this.pos<this.code.length&&e>0;)this.code[this.pos]==="/"&&this.peek()==="*"?(e++,this.advance(),this.advance()):this.code[this.pos]==="*"&&this.peek()==="/"?(e--,this.advance(),this.advance()):this.code[this.pos]===`
`?(this.line++,this.column=1,this.pos++):this.advance();if(e>0)throw new Error(`Unterminated block comment at ${this.line}:${this.column}`)}readNumber(){let e="",t=!1,l=this.pos;for(;this.pos<this.code.length&&(/\d/.test(this.code[this.pos])||this.code[this.pos]===".");){if(this.code[this.pos]==="."){if(t)break;t=!0}e+=this.code[this.pos],this.advance()}if(this.code[this.pos]==="e"||this.code[this.pos]==="E")for(e+=this.code[this.pos],this.advance(),(this.code[this.pos]==="+"||this.code[this.pos]==="-")&&(e+=this.code[this.pos],this.advance());this.pos<this.code.length&&/\d/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:u.NUMBER,value:e,line:this.line,column:this.column-e.length,start:l,end:this.pos})}readString(e){let t="",l=this.pos,f=this.line,O=this.column;for(this.advance();this.pos<this.code.length&&this.code[this.pos]!==e;){if(this.code[this.pos]===`
`)throw new Error(`Unterminated string literal at ${f}:${O}. String contains unescaped newline.`);if(this.code[this.pos]==="\\"){if(this.advance(),this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${f}:${O}. Unexpected end of input after escape character.`);let v=this.code[this.pos];switch(v){case"n":t+=`
`;break;case"t":t+="	";break;case"r":t+="\r";break;case"\\":t+="\\";break;case'"':t+='"';break;case"'":t+="'";break;case"0":t+="\0";break;case"b":t+="\b";break;case"f":t+="\f";break;case"v":t+="\v";break;case"u":if(this.pos+4<this.code.length){let A=this.code.slice(this.pos+1,this.pos+5);/^[0-9A-Fa-f]{4}$/.test(A)?(t+=String.fromCharCode(Number.parseInt(A,16)),this.advance(),this.advance(),this.advance(),this.advance()):t+="\\u"}else t+="\\u";break;case"x":if(this.pos+2<this.code.length){let A=this.code.slice(this.pos+1,this.pos+3);/^[0-9A-Fa-f]{2}$/.test(A)?(t+=String.fromCharCode(Number.parseInt(A,16)),this.advance(),this.advance()):t+="\\x"}else t+="\\x";break;default:t+=v}}else t+=this.code[this.pos];this.advance()}if(this.pos>=this.code.length)throw new Error(`Unterminated string literal at ${f}:${O}. Missing closing quote.`);this.advance(),this.tokens.push({type:u.STRING,value:t,line:this.line,column:this.column-t.length-2,start:l,end:this.pos})}readIdentifier(){let e="",t=this.pos;for(;this.pos<this.code.length&&/[a-zA-Z0-9_]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();if(e==="true"||e==="false")this.tokens.push({type:u.BOOLEAN,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos});else if(e==="na"){let l=this.pos;for(;l<this.code.length&&(this.code[l]===" "||this.code[l]==="	");)l++;let f=this.code[l]==="(";this.tokens.push({type:f?u.IDENTIFIER:u.NA,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}else fr.has(e)||pn.includes(e)?["and","or","not"].includes(e)?this.tokens.push({type:u.OPERATOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:u.KEYWORD,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos}):this.tokens.push({type:u.IDENTIFIER,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}readColor(){let e="#",t=this.pos;for(this.advance();this.pos<this.code.length&&/[0-9A-Fa-f]/.test(this.code[this.pos]);)e+=this.code[this.pos],this.advance();this.tokens.push({type:u.COLOR,value:e,line:this.line,column:this.column-e.length,start:t,end:this.pos})}handlePunctuation(e){if(e===":"&&this.peek()==="=")return!1;let t={"(":u.LPAREN,")":u.RPAREN,"[":u.LBRACKET,"]":u.RBRACKET,"{":u.LBRACE,"}":u.RBRACE,",":u.COMMA,":":u.COLON,".":u.DOT};return t[e]?(e==="("||e==="["||e==="{"?this.bracketDepth++:(e===")"||e==="]"||e==="}")&&this.bracketDepth>0&&this.bracketDepth--,this.addToken(t[e],e,1),this.advance(),!0):!1}handleOperator(){for(let e of mr)if(this.code.slice(this.pos,this.pos+e.length)===e)return this.addToken(u.OPERATOR,e,e.length),this.advance(e.length),!0;return!1}},Ot=class extends Error{constructor(e,t,l,f){super(`[line ${t}:${l}] Error at '${f}': ${e}`),this.name="ParseError",this.line=t,this.column=l,this.tokenValue=f}},gr=1e5,an=["int","float","bool","string","color","line","label","box","table","array","map","matrix"],yr=class{constructor(e){if(this.current=0,this.errors=[],this.recursionDepth=0,e.length>1e5)throw new Error(`Input too large: ${e.length} tokens exceeds maximum of ${gr}`);this.tokens=e}match(...e){for(let t of e)if(this.check(t))return this.advance(),!0;return!1}matchOperator(...e){return(this.check(u.OPERATOR)||this.check(u.KEYWORD))&&e.includes(this.peek().value)?(this.advance(),!0):!1}check(e){return this.isAtEnd()?!1:this.peek().type===e}advance(){return this.isAtEnd()||this.current++,this.previous()}isAtEnd(){return this.peek().type===u.EOF}peek(){return this.tokens[this.current]}peekNext(){return this.tokens[this.current+1]}previous(){return this.tokens[this.current-1]}consume(e,t){if(this.check(e))return this.advance();throw this.error(this.peek(),t)}error(e,t){return new Ot(t,e.line,e.column,e.value)}synchronize(){for(this.advance();!this.isAtEnd();){if(this.previous().type===u.NEWLINE)return;switch(this.peek().type){case u.KEYWORD:case u.RBRACE:case u.RPAREN:case u.RBRACKET:return}this.advance()}}checkTypeAnnotation(){if(!this.check(u.IDENTIFIER))return!1;let e=this.peek().value;return an.includes(e)}checkTypeAnnotationWithToken(e){return an.includes(e.value)}withLocation(e,t,l){let f=l||this.previous();return{...e,start:t.start,end:f.end,loc:{start:{line:t.line,column:t.column},end:{line:f.line,column:f.column}}}}},br=class extends yr{parseExpression(){if(this.recursionDepth++,this.recursionDepth>500)throw this.error(this.peek(),"Maximum recursion depth (500) exceeded. Expression is too deeply nested.");try{return this.parseTernary()}finally{this.recursionDepth--}}parseTernary(){let e=this.parseLogicalOr();if(this.check(u.OPERATOR)&&this.peek().value==="?"){this.advance();let t=this.parseExpression();if(!this.match(u.COLON))throw this.error(this.peek(),"Expected : in ternary.");return{type:"ConditionalExpression",test:e,consequent:t,alternate:this.parseExpression()}}return e}parseLogicalOr(){let e=this.parseLogicalAnd();for(;this.matchOperator("or");){let l=this.parseLogicalAnd();e={type:"BinaryExpression",operator:"or",left:e,right:l}}return e}parseLogicalAnd(){let e=this.parseEquality();for(;this.matchOperator("and");){let l=this.parseEquality();e={type:"BinaryExpression",operator:"and",left:e,right:l}}return e}parseEquality(){let e=this.parseComparison();for(;this.matchOperator("==","!=");){let t=this.previous().value,l=this.parseComparison();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseComparison(){let e=this.parseTerm();for(;this.matchOperator(">","<",">=","<=");){let t=this.previous().value,l=this.parseTerm();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseTerm(){let e=this.parseFactor();for(;this.matchOperator("+","-");){let t=this.previous().value,l=this.parseFactor();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseFactor(){let e=this.parseUnary();for(;this.matchOperator("*","/","%");){let t=this.previous().value,l=this.parseUnary();e={type:"BinaryExpression",operator:t,left:e,right:l}}return e}parseUnary(){return this.matchOperator("not","-","+")?{type:"UnaryExpression",operator:this.previous().value,argument:this.parseUnary(),prefix:!0}:this.parseCallOrMember()}parseCallOrMember(){let e=this.parsePrimary();for(;;)if(this.match(u.LPAREN))e=this.finishCall(e);else if(this.match(u.DOT)){let t=this.consumeIdentifierLike("Expected property name after .");e={type:"MemberExpression",object:e,property:{type:"Identifier",name:t.value},computed:!1}}else if(this.match(u.LBRACKET)){let t=this.parseExpression();this.consume(u.RBRACKET,"Expected ]"),e={type:"MemberExpression",object:e,property:t,computed:!0}}else if(this.isGenericCallStart()){this.advance();let t=[];do t.push(this.parseTypeAnnotation());while(this.match(u.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.");if(this.check(u.LPAREN))this.advance(),e=this.finishCall(e,t);else throw this.error(this.peek(),"Expected ( after generic arguments.")}else break;return e}finishCall(e,t){let l=[];if(!this.check(u.RPAREN))do if((this.check(u.IDENTIFIER)||this.check(u.KEYWORD))&&this.peekNext()?.value==="="){let f=this.consumeIdentifierLike("Expected argument name.").value;this.advance();let O=this.parseExpression();l.push({type:"AssignmentExpression",operator:"=",left:{type:"Identifier",name:f},right:O})}else l.push(this.parseExpression());while(this.match(u.COMMA));return this.consume(u.RPAREN,"Expected ) after arguments."),{type:"CallExpression",callee:e,arguments:l,typeArguments:t}}consumeIdentifierLike(e){if(this.check(u.IDENTIFIER)||this.check(u.KEYWORD))return this.advance();throw this.error(this.peek(),e)}isGenericCallStart(){if(!(this.check(u.OPERATOR)&&this.peek().value==="<"))return!1;let e=this.current,t=0;for(;e<this.tokens.length;){let l=this.tokens[e];if(l.type===u.OPERATOR&&l.value==="<"){t++,e++;continue}if(l.type===u.OPERATOR&&l.value===">"){if(t--,t===0)return this.tokens[e+1]?.type===u.LPAREN;if(t<0)return!1;e++;continue}if(t>0&&!(l.type===u.IDENTIFIER||l.type===u.KEYWORD||l.type===u.COMMA||l.type===u.LBRACKET||l.type===u.RBRACKET))return!1;e++}return!1}},_r=class extends br{parse(){return this.parseWithErrors().program}parseWithErrors(){this.errors=[];let e=[],t=5;for(;!this.isAtEnd();)if(!this.match(u.NEWLINE))try{let l=this.parseStatement();l&&e.push(l)}catch(l){if(l instanceof Ot)this.errors.push(l);else if(l instanceof Error){let f=this.peek();this.errors.push(new Ot(l.message,f.line,f.column,f.value))}this.synchronize()}return{program:{type:"Program",body:e,version:t},errors:this.errors,hasErrors:this.errors.length>0}}getErrors(){return[...this.errors]}parseStatement(){if(this.match(u.KEYWORD)){let t=this.previous().value;switch(t){case"if":return this.parseIfStatement();case"for":return this.parseForStatement();case"while":return this.parseWhileStatement();case"return":return this.parseReturnStatement();case"break":return{type:"BreakStatement"};case"continue":return{type:"ContinueStatement"};case"var":case"varip":case"const":case"let":return this.parseQualifiedDeclarationList(t);case"switch":return this.parseSwitchStatement();case"type":return this.parseTypeDefinition();case"import":return this.parseImportStatement();case"export":return this.parseExportDeclaration();case"method":return this.parseMethodDeclaration()}this.current--}if(this.check(u.IDENTIFIER)&&this.peekNext()?.type===u.LPAREN&&this.isFunctionDeclaration())return this.parseFunctionDeclaration();if(this.check(u.IDENTIFIER)||this.check(u.LBRACKET)||this.checkTypeAnnotation()){let t=this.current;try{let l=this.parseVariableOrAssignment();if(!this.check(u.COMMA))return l;let f=[l];for(;this.match(u.COMMA);)f.push(this.parseVariableOrAssignment());return{type:"BlockStatement",body:f}}catch(l){if(!(l instanceof Ot))throw l;this.current=t}}let e=this.parseExpression();if(this.check(u.COMMA)){let t=[{type:"ExpressionStatement",expression:e}];for(;this.match(u.COMMA);)t.push({type:"ExpressionStatement",expression:this.parseExpression()});if(this.match(u.NEWLINE)||this.check(u.DEDENT)||this.isAtEnd())return{type:"BlockStatement",body:t};throw this.error(this.peek(),"Expected newline after statement.")}if(this.match(u.NEWLINE)||this.check(u.DEDENT)||this.isAtEnd())return{type:"ExpressionStatement",expression:e};throw this.error(this.peek(),"Expected newline after statement.")}parseBlock(){for(;this.match(u.NEWLINE););this.consume(u.INDENT,"Expected indentation for block.");let e=[];for(;!this.check(u.DEDENT)&&!this.isAtEnd();){if(this.match(u.NEWLINE))continue;let t=this.parseStatement();t&&e.push(t)}return this.consume(u.DEDENT,"Expected end of block (dedent)."),{type:"BlockStatement",body:e}}parseIfStatement(){let e=this.parseExpression(),t;this.check(u.NEWLINE)?(this.advance(),t=this.parseBlock()):t=this.parseBlock();let l;return this.check(u.KEYWORD)&&this.peek().value==="else"&&(this.advance(),this.check(u.NEWLINE)?(this.advance(),l=this.parseBlock()):this.check(u.KEYWORD)&&this.peek().value==="if"?(this.advance(),l=this.parseIfStatement()):l=this.parseBlock()),{type:"IfStatement",test:e,consequent:t,alternate:l}}parseWhileStatement(){let e=this.parseExpression();return this.match(u.NEWLINE)?{type:"WhileStatement",test:e,body:this.parseBlock()}:{type:"WhileStatement",test:e,body:this.parseBlock()}}parseForStatement(){let e;if(this.match(u.LBRACKET)){let l=[];do{let v=this.consume(u.IDENTIFIER,"Expected identifier in tuple.").value;l.push({type:"Identifier",name:v})}while(this.match(u.COMMA));if(this.consume(u.RBRACKET,"Expected ]"),e=l,this.check(u.KEYWORD)&&this.peek().value==="in")this.advance();else throw this.error(this.peek(),'Expected "in" after tuple in for loop.');let f=this.parseExpression(),O;if(this.match(u.NEWLINE))O=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:e,right:f,body:O}}let t={type:"Identifier",name:this.consume(u.IDENTIFIER,"Expected variable name after for.").value};if(this.check(u.KEYWORD)&&this.peek().value==="in"){this.advance();let l=this.parseExpression(),f;if(this.match(u.NEWLINE))f=this.parseBlock();else throw this.error(this.peek(),"Expected newline before loop body.");return{type:"ForInStatement",left:t,right:l,body:f}}if(this.check(u.OPERATOR)&&this.peek().value==="="){this.advance();let l=this.parseExpression(),f=this.consume(u.IDENTIFIER,'Expected "to" in for loop.');if(f.value!=="to")throw this.error(f,'Expected "to".');let O=this.parseExpression(),v;if(this.check(u.IDENTIFIER)&&this.peek().value==="by"&&(this.advance(),v=this.parseExpression()),this.match(u.NEWLINE)){let A=this.parseBlock();return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:t,right:l},test:{type:"BinaryExpression",operator:"<=",left:t,right:O},update:v,body:A}}throw this.error(this.peek(),"Expected newline before loop body.")}throw this.error(this.peek(),'Expected "=" or "in" in for loop.')}parseReturnStatement(){return this.check(u.NEWLINE)?{type:"ReturnStatement"}:{type:"ReturnStatement",argument:this.parseExpression()}}parseSwitchStatement(){let e;this.match(u.NEWLINE)||(e=this.parseExpression(),this.consume(u.NEWLINE,"Expected newline after switch discriminant.")),this.consume(u.INDENT,"Expected indentation for switch body.");let t=[];for(;!this.check(u.DEDENT)&&!this.isAtEnd();){if(this.match(u.NEWLINE))continue;let l=null;if(this.check(u.OPERATOR)&&this.peek().value==="=>")this.advance(),l=null;else{l=this.parseExpression();let O=this.consume(u.OPERATOR,"Expected => in switch case.");if(O.value!=="=>")throw this.error(O,"Expected =>")}let f;this.match(u.NEWLINE)?f=this.parseBlock():f=this.parseExpression(),t.push({type:"SwitchCase",test:l,consequent:f}),this.match(u.NEWLINE)}return this.consume(u.DEDENT,"Expected dedent after switch."),{type:"SwitchStatement",discriminant:e,cases:t}}parseTypeDefinition(){let e=this.consume(u.IDENTIFIER,"Expected type name.").value;this.consume(u.NEWLINE,"Expected newline after type name."),this.consume(u.INDENT,"Expected indentation for type fields.");let t=[];for(;!this.check(u.DEDENT)&&!this.isAtEnd();){if(this.match(u.NEWLINE))continue;let l;if(this.checkTypeAnnotation())l=this.parseTypeAnnotation();else if(this.isUserTypeFieldPrefix())for(this.advance();this.check(u.LBRACKET)&&this.peekNext()?.type===u.RBRACKET;)this.advance(),this.advance();let f=this.consume(u.IDENTIFIER,"Expected field name.").value,O=null;this.check(u.OPERATOR)&&this.peek().value==="="&&(this.advance(),O=this.parseExpression()),t.push({type:"VariableDeclaration",id:{type:"Identifier",name:f},init:O,kind:"let",typeAnnotation:l}),this.match(u.NEWLINE)}return this.consume(u.DEDENT,"Expected dedent after type definition."),{type:"TypeDefinition",name:e,fields:t}}parseFunctionDeclaration(){let e=this.consume(u.IDENTIFIER,"Expected function name.").value;this.consume(u.LPAREN,"Expected ( after function name.");let t=[];if(!this.check(u.RPAREN))do{let O;if(this.check(u.IDENTIFIER)){let A=this.peekNext();if((A?.type===u.IDENTIFIER||A?.value==="<"||this.checkTypeAnnotation())&&(this.checkTypeAnnotation()||A?.type===u.IDENTIFIER&&!["=",",",")"].includes(A.value)))try{let W=this.current;O=this.parseTypeAnnotation(),this.check(u.IDENTIFIER)||(this.current=W,O=void 0)}catch{O=void 0}}let v=this.consume(u.IDENTIFIER,"Expected parameter name.").value;t.push({type:"Identifier",name:v,typeAnnotation:O}),this.check(u.OPERATOR)&&this.peek().value==="="&&(this.advance(),this.parseExpression())}while(this.match(u.COMMA));this.consume(u.RPAREN,"Expected ) after parameters.");let l=this.consume(u.OPERATOR,"Expected =>");if(l.value!=="=>")throw this.error(l,"Expected => in function declaration.");let f;return this.match(u.NEWLINE)?f=this.parseBlock():f=this.parseExpression(),{type:"FunctionDeclaration",id:{type:"Identifier",name:e},params:t,body:f}}isUserTypeFieldPrefix(){if(!this.check(u.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===u.LBRACKET&&this.tokens[e+1]?.type===u.RBRACKET;)e+=2;return this.tokens[e]?.type===u.IDENTIFIER}isUserTypePrefix(){if(!this.check(u.IDENTIFIER))return!1;let e=this.current+1;for(;this.tokens[e]?.type===u.LBRACKET&&this.tokens[e+1]?.type===u.RBRACKET;)e+=2;if(this.tokens[e]?.type!==u.IDENTIFIER)return!1;let t=this.tokens[e+1];return!t||t.type!==u.OPERATOR?!1:["=",":=","+=","-=","*=","/=","%="].includes(t.value)}parseVariableOrAssignment(){let e=this.tryParseLeadingTypeAnnotation(),t;if(this.match(u.LBRACKET)){let A=[];do{let W=this.consume(u.IDENTIFIER,"Expected identifier in tuple.").value;A.push({type:"Identifier",name:W})}while(this.match(u.COMMA));this.consume(u.RBRACKET,"Expected ]"),t=A}else{let A={type:"Identifier",name:this.consume(u.IDENTIFIER,"Expected identifier.").value};for(;this.match(u.DOT);){let W=this.consumeIdentifierLike("Expected property name after .").value;A={type:"MemberExpression",object:A,property:{type:"Identifier",name:W},computed:!1}}t=A}let l=this.consume(u.OPERATOR,"Expected = or :="),f=l.value,O=new Set(["+=","-=","*=","/=","%="]);if(f!=="="&&f!==":="&&!O.has(f))throw this.error(l,"Expected = or := in assignment.");let v=this.parseExpression();if(f===":="||O.has(f)||f==="="&&!Array.isArray(t)&&t.type==="MemberExpression")return{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:f===":="?":=":f==="="?"=":f,left:t,right:v}};if(!Array.isArray(t)&&t.type==="MemberExpression")throw this.error(this.peek(),"Invalid variable declaration with member expression.");return{type:"VariableDeclaration",id:t,init:v,kind:"let",typeAnnotation:e}}parseVariableDeclaration(e){let t=this.tryParseLeadingTypeAnnotation(),l=this.consume(u.IDENTIFIER,"Expected variable name.").value;this.consume(u.OPERATOR,"Expected =");let f=this.parseExpression();return{type:"VariableDeclaration",id:{type:"Identifier",name:l},init:f,kind:e,typeAnnotation:t}}parseQualifiedDeclarationList(e){let t=this.parseVariableDeclaration(e);if(!this.check(u.COMMA))return t;let l=[t];for(;this.match(u.COMMA);){let f=e;this.check(u.KEYWORD)&&["var","varip","const","let"].includes(this.peek().value)&&(f=this.advance().value),l.push(this.parseQualifiedListItem(f))}return{type:"BlockStatement",body:l}}parseQualifiedListItem(e){let t=this.tryParseLeadingTypeAnnotation(),l=this.consume(u.IDENTIFIER,"Expected variable name.").value,f=this.consume(u.OPERATOR,"Expected = or :="),O=f.value,v=new Set(["+=","-=","*=","/=","%="]);if(O!=="="&&O!==":="&&!v.has(O))throw this.error(f,"Expected = or := in assignment.");let A=this.parseExpression();return O===":="||v.has(O)?{type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:O===":="?":=":O,left:{type:"Identifier",name:l},right:A}}:{type:"VariableDeclaration",id:{type:"Identifier",name:l},init:A,kind:e,typeAnnotation:t}}parseImportStatement(){let e=this.consume(u.STRING,"Expected library path string.").value,t;return(this.check(u.KEYWORD)||this.check(u.IDENTIFIER))&&this.peek().value==="as"&&(this.advance(),t=this.consume(u.IDENTIFIER,"Expected alias name.").value),{type:"ImportStatement",source:e,as:t}}parseExportDeclaration(){if(this.check(u.KEYWORD)){let e=this.peek().value;if(e==="type"){this.advance();let t=this.parseTypeDefinition();return t.export=!0,t}if(["var","varip","const","let"].includes(e)){this.advance();let t=this.parseVariableDeclaration(e);return t.export=!0,t}if(e==="method"){this.advance();let t=this.parseMethodDeclaration();return t.export=!0,t}}if(this.check(u.IDENTIFIER)&&this.peekNext()?.type===u.LPAREN&&this.isFunctionDeclaration()){let e=this.parseFunctionDeclaration();return e.export=!0,e}throw this.error(this.peek(),"Unexpected export target.")}parseMethodDeclaration(){let e=this.parseFunctionDeclaration();return e.isMethod=!0,e}parseTypeAnnotation(){let e=this.consume(u.IDENTIFIER,"Expected type name.").value,t;if(this.matchOperator("<")){t=[];do t.push(this.parseTypeAnnotation());while(this.match(u.COMMA));if(!this.matchOperator(">"))throw this.error(this.peek(),"Expected > after generic arguments.")}for(;this.check(u.LBRACKET)&&this.peekNext()?.type===u.RBRACKET;)this.advance(),this.advance();return{type:"TypeAnnotation",name:e,arguments:t}}tryParseLeadingTypeAnnotation(){if(!this.checkTypeAnnotation()&&!this.isUserTypePrefix())return;let e=this.current;try{let t=this.parseTypeAnnotation();if(!this.check(u.IDENTIFIER)){this.current=e;return}return t}catch{this.current=e;return}}parsePrimary(){if(this.check(u.KEYWORD)&&this.peek().value==="if")return this.advance(),this.parseIfExpression();if(this.check(u.KEYWORD)&&this.peek().value==="switch"){this.advance();let e=this.parseSwitchStatement();return{type:"SwitchExpression",discriminant:e.discriminant,cases:e.cases}}if(this.match(u.NUMBER)){let e=this.previous();return this.withLocation({type:"Literal",value:Number(e.value),raw:e.value,kind:"number"},e)}if(this.match(u.STRING)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"string"},e)}if(this.match(u.BOOLEAN)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value==="true",raw:e.value,kind:"boolean"},e)}if(this.match(u.NA)){let e=this.previous();return this.withLocation({type:"Literal",value:null,raw:"na",kind:"na"},e)}if(this.match(u.COLOR)){let e=this.previous();return this.withLocation({type:"Literal",value:e.value,raw:e.value,kind:"color"},e)}if(this.match(u.IDENTIFIER)){let e=this.previous();return this.withLocation({type:"Identifier",name:e.value},e)}if(this.match(u.LPAREN)){let e=this.parseExpression();return this.consume(u.RPAREN,"Expected ) after expression."),e}if(this.match(u.LBRACKET)){let e=this.previous(),t=[];if(!this.check(u.RBRACKET))do t.push(this.parseExpression());while(this.match(u.COMMA));return this.consume(u.RBRACKET,"Expected ] after array elements."),this.withLocation({type:"ArrayExpression",elements:t},e)}throw this.error(this.peek(),"Expect expression.")}parseIfExpression(){let e=[],t=this.parseExpression(),l=this.parseIfExpressionConsequent();for(e.push({type:"SwitchCase",test:t,consequent:l});this.check(u.KEYWORD)&&this.peek().value==="else";){if(this.advance(),this.check(u.KEYWORD)&&this.peek().value==="if"){this.advance();let O=this.parseExpression(),v=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:O,consequent:v});continue}let f=this.parseIfExpressionConsequent();e.push({type:"SwitchCase",test:null,consequent:f});break}return{type:"SwitchExpression",discriminant:void 0,cases:e}}parseIfExpressionConsequent(){return this.match(u.NEWLINE)?this.parseBlock():this.parseExpression()}isFunctionDeclaration(){let e=this.current+1;if(this.tokens[e].type!==u.LPAREN)return!1;for(;e<this.tokens.length&&this.tokens[e].type!==u.RPAREN;)e++;return e>=this.tokens.length?!1:(e++,this.tokens[e]?.value==="=>")}};var dn=1e6;function fn(e){if(e.length>1e6)throw new Error(`Input too large: ${e.length} characters exceeds maximum of ${dn}`)}function ot(e){return fn(e),new _r(new hr(e).tokenize()).parse()}var fe=()=>{throw Error("Unsupported or invalid Pine subset syntax")},vr=new Map([["or",1],["and",2],["==",3],["!=",3],[">",4],["<",4],[">=",4],["<=",4],["+",5],["-",5],["*",6],["/",6],["%",6]]),we=e=>({type:"Identifier",name:e}),xt=(e,t)=>({type:"Literal",value:e,kind:t}),Dt=/[ \t]+|\/\/[^\n]*|\n|[A-Za-z_][A-Za-z0-9_]*|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|"(?:[^"\\\n]|\\["\\])*"|'(?:[^'\\\n]|\\['\\])*'|#[0-9a-fA-F]{8}(?![0-9a-fA-F])|#[0-9a-fA-F]{6}(?![0-9a-fA-F])|=>|:=|\+=|-=|\*=|\/=|%=|==|!=|>=|<=|[()+*/%.,?=:<>\[\]-]/gy;function Nr(e){let t=0,l=!0,f=0,O=[];for(;t<e.length;){Dt.lastIndex=t;let v=Dt.exec(e);v||fe();let A=v[0];if(t=Dt.lastIndex,/^[ \t]/.test(A)){l&&(f+=A.replace(/\t/g,"    ").length);continue}if(!A.startsWith("//")){if(A===`
`){O.push(A),l=!0,f=0;continue}l&&(f&&O.push("INDENT:"+f),l=!1),O.push(A),O.length>4096&&fe()}}return O}function xr(e){let t=Nr(e),l=[],f=0,O=0,v=()=>t[f],A=()=>t[f++],W=k=>v()===k&&(++f,!0),D=k=>{W(k)||fe()},Me=[":=","+=","-=","*=","/=","%="],ne=k=>typeof k=="string"&&/^[A-Za-z_][A-Za-z0-9_]*$/.test(k)&&!["if","for","while","switch","var","varip","let","const","import","export","type","method","return","and","or","not","true","false","na"].includes(k);function Se(){let k=A();if(k==="("){let E=Y();return D(")"),E}if(k==="["){let E=[];do E.push(Y()),E.length>8&&fe();while(W(","));return D("]"),{type:"ArrayExpression",elements:E}}if(k==="switch"){let E=v()===`
`?null:Y(),J=[];for(;v()===`
`&&t[f+1]==="INDENT:4";){A(),A();let L=v()==="=>"?null:Y();D("=>"),J.push({type:"SwitchCase",test:L,consequent:Y()}),J.length>16&&fe()}return J.length||fe(),{type:"SwitchExpression",...E?{discriminant:E}:{},cases:J}}if(["not","+","-"].includes(k))return{type:"UnaryExpression",operator:k,argument:Y(7),prefix:!0};if(typeof k=="string"&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(k))return xt(k,"color");if(k==="true"||k==="false")return xt(k==="true","boolean");if(k==="na"&&v()!=="(")return xt(null,"na");if(k==="na"&&v()==="(")return we(k);if(typeof k=="string"&&/^(?:\d|\.\d)/.test(k)){let E=Number(k);return Number.isFinite(E)||fe(),xt(E,"number")}if(typeof k=="string"&&/^["']/.test(k))return xt(k.slice(1,-1).replace(/\\(["'\\])/g,"$1"),"string");if(ne(k))return we(k);fe()}function Y(k=0){++O>40&&fe();let E=Se();for(;;){if(W(".")){let ie=A();ne(ie)||fe(),E={type:"MemberExpression",object:E,property:we(ie),computed:!1};continue}if(W("[")){let ie=Y();D("]"),E={type:"MemberExpression",object:E,property:ie,computed:!0};continue}let J;if(E.type==="MemberExpression"&&!E.computed&&["array","matrix","map"].includes(E.object.name)&&E.property.name==="new"&&v()==="<"){A();let ie=[],j=E.object.name==="map"?2:1;for(let ee=0;ee<j;ee++){ee&&D(",");let z=A();["float","int","bool","string"].includes(z)||fe(),ie.push(z)}D(">"),v()!=="("&&fe(),J=ie.map(ee=>({type:"TypeAnnotation",name:ee}))}if(W("(")){let ie=[];if(!W(")"))for(;;){if(ne(v())&&t[f+1]==="="){let j=we(A());D("="),ie.push({type:"AssignmentExpression",operator:"=",left:j,right:Y()})}else ie.push(Y());if(W(")"))break;D(",")}E={type:"CallExpression",callee:E,arguments:ie,...J?{typeArguments:J}:{}};continue}let L=v(),H=vr.get(L);if(H===void 0||H<k)break;A(),E={type:"BinaryExpression",operator:L,left:E,right:Y(H+1)}}if(k===0&&W("?")){let J=Y();D(":"),E={type:"ConditionalExpression",test:E,consequent:J,alternate:Y()}}return O--,E}function be(k){if(k>16&&fe(),W("if")){let E=Y(),J=me(k+4),L=null,H=f;return W(`
`)&&(k===0||W("INDENT:"+k))&&W("else")?L=me(k+4):f=H,{type:"IfStatement",test:E,consequent:J,...L?{alternate:L}:{}}}if(W("for")){let E;if(W("[")){let j=A();D(",");let ee=A();D("]"),(!ne(j)||!ne(ee)||j===ee)&&fe(),E=[we(j),we(ee)]}else{let j=A();ne(j)||fe(),E=we(j)}if(W("in"))return{type:"ForInStatement",left:E,right:Y(),body:me(k+4)};Array.isArray(E)&&fe();let J=E.name;D("=");let L=Y();D("to");let H=Y(),ie=W("by")?Y():null;return{type:"ForStatement",init:{type:"AssignmentExpression",operator:"=",left:we(J),right:L},test:{type:"BinaryExpression",operator:"<=",left:we(J),right:H},...ie?{update:ie}:{},body:me(k+4)}}if(W("while"))return{type:"WhileStatement",test:Y(),body:me(k+4)};fe()}function me(k,E=!1){k>16&&fe();let J=[];for(;v()===`
`&&t[f+1]==="INDENT:"+k;){A(),A();let L;if(["if","for","while"].includes(v())&&!E)L=be(k);else if(ne(v())&&Me.includes(t[f+1])){let H=A();L={type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:A(),left:we(H),right:Y()}}}else if(ne(v())&&t[f+1]==="="){let H=A();D("="),L={type:"VariableDeclaration",id:we(H),init:Y(),kind:"let"}}else{let H=Y();!E&&(H.type!=="CallExpression"||!["array","table","line","box","label","strategy","runtime"].includes(H.callee?.object?.name))&&fe(),L={type:"ExpressionStatement",expression:H}}J.push(L),J.length>16&&fe()}return J.length||fe(),{type:"BlockStatement",body:J}}for(;f<t.length;)if(!W(`
`)){if(W("type")){let k=A();ne(k)||fe();let E=[];for(;v()===`
`&&t[f+1]==="INDENT:4";){A(),A();let J=A();["float","int","bool","string"].includes(J)||fe();let L=A();ne(L)||fe();let H=W("=")?Y():null;E.push({type:"VariableDeclaration",id:we(L),init:H,kind:"let",typeAnnotation:{type:"TypeAnnotation",name:J}}),E.length>8&&fe()}E.length||fe(),l.push({type:"TypeDefinition",name:k,fields:E})}else if(W("method")){let k=A();ne(k)||fe(),D("(");let E=A(),J=A();(!ne(E)||!ne(J))&&fe(),D(")"),D("=>"),D(`
`),D("INDENT:4");let L=Y();l.push({type:"FunctionDeclaration",id:we(k),params:[{...we(J),typeAnnotation:{type:"TypeAnnotation",name:E}}],body:{type:"BlockStatement",body:[{type:"ExpressionStatement",expression:L}]},isMethod:!0})}else if(["if","for","while"].includes(v()))l.push(be(0));else if(W("[")){let k=[];do{let E=A();ne(E)||fe(),k.push(we(E)),k.length>8&&fe()}while(W(","));D("]"),D("="),l.push({type:"VariableDeclaration",id:k,init:Y(),kind:"let"})}else if(ne(v())&&ne(t[f+1])&&t[f+2]==="="){let k=A(),E=A();D("="),l.push({type:"VariableDeclaration",id:we(E),init:Y(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:k}})}else if(v()==="array"&&t[f+1]==="<"){A(),D("<");let k=A();["float","int","bool","string"].includes(k)||fe(),D(">");let E=A();ne(E)||fe(),D("="),l.push({type:"VariableDeclaration",id:we(E),init:Y(),kind:"let",typeAnnotation:{type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:k}]}})}else if(["var","varip"].includes(v())){let k=A(),E;if(W("array")){D("<");let L=A();["float","int","bool","string"].includes(L)||fe(),D(">"),E={type:"TypeAnnotation",name:"array",arguments:[{type:"TypeAnnotation",name:L}]}}else ne(v())&&ne(t[f+1])&&(E={type:"TypeAnnotation",name:A()});let J=A();ne(J)||fe(),D("="),l.push({type:"VariableDeclaration",id:we(J),init:Y(),kind:k,...E?{typeAnnotation:E}:{}})}else if(ne(v())&&Me.includes(t[f+1])){let k=A(),E=A();l.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:E,left:we(k),right:Y()}})}else if(ne(v())&&t[f+1]==="="){let k=A();D("="),l.push({type:"VariableDeclaration",id:we(k),init:Y(),kind:"let"})}else{let k=f,E=[],J=null;if(ne(v())&&t[f+1]==="("){let L=A();A();let H=!0;if(!W(")"))for(;;){if(!ne(v())){H=!1;break}let ie=A();if(ne(v())){if(!["float","int","bool","string"].includes(ie)){H=!1;break}E.push({...we(A()),typeAnnotation:{type:"TypeAnnotation",name:ie}})}else E.push(we(ie));if(E.length>8){H=!1;break}if(W(")"))break;if(!W(",")){H=!1;break}}H&&W("=>")&&(J={type:"FunctionDeclaration",id:we(L),params:E,body:v()===`
`?me(4,!0):Y()})}if(J)l.push(J);else{f=k;let L=Y();W(":=")?((L.type!=="MemberExpression"||L.computed)&&fe(),l.push({type:"ExpressionStatement",expression:{type:"AssignmentExpression",operator:":=",left:L,right:Y()}})):W("=>")?((L.type!=="CallExpression"||L.callee.type!=="Identifier"||L.arguments.some(H=>H.type!=="Identifier")||L.arguments.length>8)&&fe(),l.push({type:"FunctionDeclaration",id:L.callee,params:L.arguments,body:v()===`
`?me(4,!0):Y()})):l.push({type:"ExpressionStatement",expression:L})}}f<t.length&&D(`
`),l.length>128&&fe()}return l}function ht(e,t){let l=O=>JSON.stringify(O,(v,A)=>["loc","start","end","raw"].includes(v)?void 0:A),f=O=>Array.isArray(O)?O.map(f):O&&typeof O=="object"?Object.fromEntries(Object.keys(O).filter(v=>!["loc","start","end","raw"].includes(v)).sort().map(v=>[v,f(O[v])])):O;l(f(xr(e)))!==l(f(t.body))&&fe()}var Sr=/^[ \t]*\/\/[ \t]*@version[ \t]*=[ \t]*(\d+)[ \t]*$/gm;function Rt(e){return String(e??"").replace(/\r\n?/g,`
`).replace(Sr,"//@version=$1")}var mn=/^[A-Za-z_][A-Za-z0-9_]{0,63}\/[A-Za-z_][A-Za-z0-9_]{0,63}\/[1-9][0-9]{0,8}$/;function Pt(e,{historical:t=!1}={}){return Array.isArray(e)&&e.length<=(t?32:8)&&new Set(e.map(l=>l?.id)).size===e.length&&e.every(l=>l&&typeof l=="object"&&Object.keys(l).length===2&&typeof l.id=="string"&&(t?/^[A-Za-z_][A-Za-z0-9_-]{0,63}\/[A-Za-z_][A-Za-z0-9_]{0,63}\/[1-9][0-9]{0,8}$/.test(l.id):mn.test(l.id))&&typeof l.source=="string"&&l.source.length>0&&l.source.length<=(t?131072:16384))&&e.reduce((l,f)=>l+f.source.length,0)<=(t?524288:32768)}function St(e){if(typeof e!="string"||e.length>16384)throw Error("Invalid Pine source size");let t=e.replace(/\r\n?/g,`
`).split(`
`),l=[],f=new Set;return{code:t.map(v=>{if(!/^\s*import\b/.test(v))return v;let A=/^import\s+([A-Za-z_][A-Za-z0-9_]*\/[A-Za-z_][A-Za-z0-9_]*\/[1-9][0-9]*)(?:\s+as\s+([A-Za-z_][A-Za-z0-9_]*))?\s*(?:\/\/.*)?$/.exec(v);if(!A||!mn.test(A[1])||l.length>=8)throw Error("Invalid Pine import");let W=A[2]??A[1].split("/")[1];if(f.has(W))throw Error("Duplicate Pine library alias");return f.add(W),l.push({id:A[1],alias:W}),""}).join(`
`),imports:l}}function hn(e){let{code:t,imports:l}=St(e.source.trimStart()),f=t.split(`
`);if(!/^\/\/@version=[56]\s*$/.test(f[0]))throw Error("Pine library version required");let O=f.findIndex((A,W)=>W>0&&!/^\s*(?:\/\/.*)?$/.test(A));if(O<0||!/^library\(\s*"[^"\\\n]{1,120}"\s*(?:,\s*overlay\s*=\s*(?:true|false)\s*)?\)\s*$/.test(f[O]))throw Error("Invalid Pine library declaration");f[O]='indicator("Library")';let v=new Set;for(let A=O+1;A<f.length;A++){if(!/^export\b/.test(f[A]))continue;let W=/^export\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(f[A]);if(!W||v.has(W[1]))throw Error("Invalid library export");v.add(W[1]),f[A]=f[A].replace(/^export\s+/,"")}if(!v.size)throw Error("Library has no supported exports");return{code:f.join(`
`),imports:l,exports:v}}var oe=Number.isFinite,gt=["open","high","low","close","volume"],o=e=>{throw Error(e)},U=e=>e?.type==="Identifier"?e.name:null,Ue=e=>e?.type==="MemberExpression"&&!e.computed?U(e.object)+"."+U(e.property):null,Ce=e=>U(e)||Ue(e),_e=e=>e?.type==="Literal"?e.value:o("Literal argument required"),Le=e=>oe(e)?e:NaN,yt=["float","int","bool","string"],qe=(e,t)=>e==="float"?typeof t=="number":e==="int"?typeof t=="number"&&(Number.isNaN(t)||Number.isSafeInteger(t)):e==="bool"?typeof t=="boolean":e==="string"?typeof t=="string"&&t.length<=120:!1,Oe=(e,t)=>oe(e)&&oe(t),st={"+":(e,t)=>Oe(e,t)||typeof e=="string"&&typeof t=="string"&&(e+t).length<=120?e+t:NaN,"-":(e,t)=>Oe(e,t)?e-t:NaN,"*":(e,t)=>Oe(e,t)?e*t:NaN,"/":(e,t)=>Oe(e,t)&&t!==0?e/t:NaN,"%":(e,t)=>Oe(e,t)&&t!==0?e%t:NaN,">":(e,t)=>Oe(e,t)&&e>t,"<":(e,t)=>Oe(e,t)&&e<t,">=":(e,t)=>Oe(e,t)&&e>=t,"<=":(e,t)=>Oe(e,t)&&e<=t,"==":(e,t)=>(Oe(e,t)||typeof e=="boolean"&&typeof t=="boolean"||typeof e=="string"&&typeof t=="string")&&e===t,"!=":(e,t)=>(Oe(e,t)||typeof e=="boolean"&&typeof t=="boolean"||typeof e=="string"&&typeof t=="string")&&e!==t,and:(e,t)=>ke(e)&&ke(t),or:(e,t)=>ke(e)||ke(t)};function ke(e){return typeof e!="boolean"&&o("Boolean condition required"),e}function gn(e){return(!Number.isInteger(e)||e<1||e>500)&&o("Length must be an integer between 1 and 500"),e}function it(e,t,l){let f=[],O=[],v=NaN;for(let A of e){if(oe(A)){if(O.push(A),O.length>t&&O.shift(),l==="ema"&&oe(v))v+=2/(t+1)*(A-v);else if(l==="rma"&&oe(v))v+=(A-v)/t;else if(O.length===t){let W=O.reduce((D,Me)=>D+Me,0)/t;["sma","rma","ema"].includes(l)&&(v=W),l==="wma"&&(v=O.reduce((D,Me,ne)=>D+Me*(ne+1),0)/(t*(t+1)/2)),l==="stdev"&&(v=Math.sqrt(O.reduce((D,Me)=>D+(Me-W)**2,0)/t))}}f.push(v)}return f}var wr=/^\/\/@version=(5|6)[ \t]*\n/;function ut(e,t,{interval:l,now:f=Date.now(),alertReplay:O=!1,contexts:v=[],economicContexts:A=[],symbol:W,libraries:D=[],workspaceHistory:Me=!1}={}){let ne=Me?2e4:2e3;(typeof e!="string"||e.length>16384||!Array.isArray(t)||t.length<1||t.length>ne)&&o("Invalid input size"),Pt(D)||o("Invalid Pine library source pack");let Se=Rt(e).trimStart().replace(/^(?:(?:[ \t]*\/\/(?![ \t]*@version\b)[^\n]*|[ \t]*)\n)+/,""),{code:Y,imports:be}=St(Se),me=wr.exec(Y);(!me||/^\s*\/\/\s*@version\b/m.test(Y.slice(me[0].length)))&&o("Pine v5 or v6 required");let k=ot(Y);ht(Y,k),(k?.type!=="Program"||!k.body?.length||k.body.length>128)&&o("Invalid program");let E=k.body[0]?.expression;(E?.type!=="CallExpression"||U(E.callee)!=="indicator")&&o("Only indicator declarations are supported");let J=me[1]==="6",L=null,H=new Set,ie={line:50,box:50,label:50},j=["title","shorttitle","overlay"];for(let[i,a]of E.arguments.entries()){let P=a.type==="AssignmentExpression"&&a.operator==="=";!P&&i>=j.length&&o("Unsupported indicator option");let N=P?U(a.left):j[i];(!N||H.has(N))&&o("Unsupported indicator option");let C=_e(P?a.right:a),M=/^max_(lines|boxes|labels)_count$/.exec(N);M?((!Number.isSafeInteger(C)||C<1||C>500)&&o("Drawing count limit"),ie[{lines:"line",boxes:"box",labels:"label"}[M[1]]]=C):N==="title"||N==="shorttitle"?(typeof C!="string"||C.length>120)&&o("Unsupported indicator option"):N==="precision"?((!Number.isSafeInteger(C)||C<0||C>16)&&o("Unsupported indicator option"),L=C):(!["overlay","dynamic_requests"].includes(N)||typeof C!="boolean")&&o("Unsupported indicator option"),H.add(N),N==="dynamic_requests"&&(J=C)}H.has("title")||o("Only indicator declarations are supported");let ee=t.length,z=i=>Array(ee).fill(i),b=new Map;for(let i of gt)b.set(i,t.map(a=>Le(a[i])));b.set("hl2",t.map(i=>(i.high+i.low)/2)),b.set("hlc3",t.map(i=>(i.high+i.low+i.close)/3)),b.set("ohlc4",t.map(i=>(i.open+i.high+i.low+i.close)/4)),b.set("bar_index",t.map((i,a)=>a)),b.set("time",t.map(i=>i.openTime));let ae=i=>t.map((a,P)=>P?Math.max(a.high-a.low,Math.abs(a.high-t[P-1].close),Math.abs(a.low-t[P-1].close)):i?a.high-a.low:NaN),le=t.map(i=>Number.isSafeInteger(i.openTime)&&i.openTime%864e5===0);function pe(i,a=le){let P=NaN,N=NaN,C=!1;return i.map((M,S)=>{let R=Le(M),m=Le(t[S].volume),T=a[S];if(Number.isNaN(R))return NaN;if(T===!0||typeof T=="number"&&oe(T)&&T!==0)P=R*m,N=m,C=!0;else if(C)P+=R*m,N+=m;else return NaN;return Le(P/N)})}let X=new Map,Z=[],he=[],G=new Map,de=new Map,ge=new Map,ye=new Map,ve=new Map,Je=new Map,Ae=new Map,Fe=0,ze=new Map;function Ke(i,a=0,P={left:512}){(!i||a>24||--P.left<0)&&o("Context expression exceeds limit");let N=C=>Ke(C,a+1,P);if(i.type==="Identifier"&&[...gt,"hl2","hlc3","ohlc4","bar_index"].includes(i.name))return i.name;if(i.type==="Identifier"&&ze.has(i.name))return"("+N(ze.get(i.name))+")";if(i.type==="Literal"&&oe(i.value)&&typeof i.value=="number")return String(i.value);if(i.type==="UnaryExpression"&&["+","-"].includes(i.operator))return"("+i.operator+N(i.argument)+")";if(i.type==="BinaryExpression"&&["+","-","*","/","%"].includes(i.operator))return"("+N(i.left)+i.operator+N(i.right)+")";if(i.type==="MemberExpression"&&i.computed&&Number.isInteger(_e(i.property))&&i.property.value>=0&&i.property.value<=2e3)return"("+N(i.object)+")["+i.property.value+"]";if(i.type==="CallExpression"&&["ta.sma","ta.ema","ta.rma","ta.wma","ta.stdev","ta.rsi","ta.change","ta.atr","ta.roc","ta.cci","ta.highest","ta.lowest","ta.stoch","ta.vwma","ta.variance","ta.dev","ta.linreg","ta.mom","ta.cum","math.sum","math.abs","math.sqrt","math.log","math.min","math.max","math.avg","math.pow","nz"].includes(Ce(i.callee)))return Ce(i.callee)+"("+i.arguments.map(N).join(",")+")";o("Unsupported higher timeframe expression; use numeric OHLCV and supported TA")}function wt(i,a){(!Number.isSafeInteger(l)||l<=0||i<=l||i%l||t.some((T,$)=>T.openTime%l||$&&T.openTime!==t[$-1].openTime+l))&&o("Higher timeframe requires aligned continuous base bars and a larger divisible interval");let P=Ke(a),N=i+":"+P;if(X.has(N))return X.get(N);let C=null,M=[],S=[];for(let T of t){let $=T.openTime,B=Math.floor($/i)*i;!C||C.openTime!==B?C={openTime:B,first:$,open:T.open,high:T.high,low:T.low,close:T.close,volume:T.volume}:(C.high=Math.max(C.high,T.high),C.low=Math.min(C.low,T.low),C.close=T.close,C.volume+=T.volume),C.first===B&&$+l===B+i&&$+l<=f&&M.push({...C}),S.push(M.length-1)}let R=M.length?ut("//@version="+me[1]+`
indicator("Higher context")
plot(`+P+")",M,{interval:i,now:f}).plots[0].points.map(T=>T.value===null?NaN:T.value):[],m=S.map(T=>T<0?NaN:R[T]);return X.set(N,m),m}function Re(i,a,P){let N=v.filter(c=>c.symbol===i&&c.interval===a);N.length!==1&&o("External market context not supplied");let C=N[0].candles,M=Mt(a),S=N[0].reference===!0&&rt(i)&&!!M,R=N[0].scalar===!0&&It(i);(!Number.isSafeInteger(l)||l<=0||!S&&(a<l||a%l||t.some(c=>c.openTime%l)))&&o("Unsupported external timeframe alignment"),(!Array.isArray(C)||!C.length||C.length>ne||C.some((c,g)=>!Number.isSafeInteger(c.openTime)||(S?Nt(c.openTime,M)!==c.openTime:c.openTime%a)||g&&(S?c.openTime<=C[g-1].openTime:c.openTime!==C[g-1].openTime+a)||(R?[]:S?gt.filter(n=>n!=="volume"):gt).some(n=>!oe(c[n]))))&&o("Invalid external market context");let m=Ke(P),T="external:"+JSON.stringify([i,a,m]);if(X.has(T))return X.get(T);let $=c=>S?Ct(c.openTime,M):c.openTime+a,B=C.filter(c=>$(c)<=f),V=B.length?ut("//@version="+me[1]+`
indicator("External context")
plot(`+m+")",B,{interval:a,now:f}).plots[0].points.map(c=>c.value===null?NaN:c.value):[],r=-1,h=t.map(c=>{let g=Math.min(f,c.endExclusive??c.openTime+l);for(;r+1<B.length&&$(B[r+1])<=g;)r++;return r<0||!S&&g>=B[r].openTime+2*a?NaN:V[r]});return X.set(T,h),h}function Pe(i,a,P){(!Number.isSafeInteger(l)||!Number.isSafeInteger(a)||a>=l||l%a||t.some(B=>B.openTime%l))&&o("Invalid lower timeframe alignment");let N=v.filter(B=>B.symbol===i&&B.interval===a);N.length!==1&&o("Lower timeframe context not supplied");let C=N[0].candles;(!Array.isArray(C)||!C.length||C.length>ne||C.some((B,V)=>!Number.isSafeInteger(B.openTime)||B.openTime%a||V&&B.openTime!==C[V-1].openTime+a||gt.some(r=>!oe(B[r]))))&&o("Invalid lower timeframe context");let M=Ke(P),S="lower:"+JSON.stringify([i,a,M]);if(X.has(S))return X.get(S);let R=C.filter(B=>B.openTime+a<=f),m=R.length?ut("//@version="+me[1]+`
indicator("Lower context")
plot(`+M+")",R,{interval:a,now:f}).plots[0].points.map(B=>B.value===null?NaN:B.value):[],T=0,$=t.map(B=>{let V=Math.min(f,B.openTime+l),r=[];for(;T<R.length&&R[T].openTime<B.openTime;)T++;for(;T<R.length&&R[T].openTime+a<=V;)r.push(m[T++]),r.length>2e3&&o("Intrabar capacity exceeded");return r});return Fe+=$.reduce((B,V)=>B+V.length,0),Fe>262144&&o("Collection history budget exceeded"),X.set(S,$),$}let De={1:6e4,5:3e5,15:9e5,30:18e5,60:36e5,240:144e5,D:864e5,"1D":864e5};function _t(i,a){i.length!==3&&o("Only explicit lower timeframe requests supported");let P=Ge(i[0],"symbol"),N=Ge(i[1],"timeframe"),C=new Map;return P.map((M,S)=>{let R=M??W,m=N[S],T=De[m],$=JSON.stringify([R,T]);return(!R||!Object.hasOwn(De,m))&&o("Unknown lower timeframe context"),C.has($)||(C.size>=4&&o("Context selector exceeds four contexts"),C.set($,Pe(R,T,a))),C.get($)[S]})}function Ge(i,a,P=0){if((P>12||!i)&&o("Context selector complexity exceeded"),a==="symbol"&&Ue(i)==="syminfo.tickerid")return z(null);if(i.type==="Literal"&&typeof i.value=="string"&&i.value.length<=120&&i.value)return z(i.value);if(i.type==="Identifier"&&Ae.has(i.name)){let N=Ae.get(i.name);return N.kind!==a&&o("Wrong context input type"),z(N.value)}if(i.type==="ConditionalExpression"&&J){let N=_(i.test,{stateful:!1}),C=Ge(i.consequent,a,P+1),M=Ge(i.alternate,a,P+1);return N.map((S,R)=>ke(S)?C[R]:M[R])}o("Unsupported context selector")}let At=0;function _(i,{stateful:a=!0,depth:P=0,scope:N=b,funcs:C=G,active:M=null}={}){(!i||++At>512||P>32)&&o("Unsupported expression complexity");let S=(n,s=a,p=M)=>_(n,{stateful:s,depth:P+1,scope:N,funcs:C,active:p});if(i.type==="Literal"){if(i.kind==="na")return z(NaN);if(typeof i.value=="number"&&oe(i.value)||typeof i.value=="boolean"||typeof i.value=="string"&&i.value.length<=120)return z(i.value);o("Unsupported literal")}if(i.type==="Identifier")return N.has(i.name)||o("Unknown identifier: "+i.name),N.get(i.name);if(i.type==="MemberExpression"&&!i.computed){let n=ve.get(U(i.object));if(n&&N===b){let p=n.fields.get(U(i.property));return p||o("Unknown object field"),p}let s=N.get(U(i.object)+"."+U(i.property));if(s)return s}if(Ue(i)==="ta.vwap")return a||o("Conditionally evaluated TA unsupported"),pe(b.get("hlc3"));if(Ue(i)==="ta.tr")return a||o("Conditionally evaluated TA unsupported"),ae(!1);if(i.type==="MemberExpression"&&i.computed){let n=_e(i.property);(!Number.isInteger(n)||n<0||n>2e3)&&o("Only literal history offsets supported");let s=S(i.object,a,null);return s.map((p,d)=>d>=n?s[d-n]:NaN)}if(i.type==="UnaryExpression"){let n=S(i.argument);if(i.operator==="-")return n.map(s=>-Le(s));if(i.operator==="+")return n.map(Le);if(i.operator==="not")return n.map((s,p)=>M&&!M[p]?!1:!ke(s));o("Unsupported unary operator")}if(i.type==="BinaryExpression"){Object.hasOwn(st,i.operator)||o("Unsupported operator");let n=S(i.left),s=S(i.right,!["and","or"].includes(i.operator)&&a);return n.map((p,d)=>M&&!M[d]?NaN:st[i.operator](p,s[d]))}if(i.type==="SwitchExpression"){let n=i.discriminant?S(i.discriminant):null,s=i.cases;(!s.length||s.length>16||s.some((d,y)=>d.test===null&&y!==s.length-1))&&o("Invalid switch cases");let p=s.map(d=>({test:d.test?S(d.test,!1):null,value:S(d.consequent,!1)}));return Array.from({length:ee},(d,y)=>{for(let I of p)if(!I.test||(n?st["=="](n[y],I.test[y]):ke(I.test[y])))return I.value[y];return NaN})}if(i.type==="ConditionalExpression"){let n=S(i.test),s=n.map((I,q)=>(!M||M[q])&&ke(I)),p=n.map((I,q)=>(!M||M[q])&&!ke(I)),d=S(i.consequent,!1,s),y=S(i.alternate,!1,p);return n.map((I,q)=>M&&!M[q]?NaN:s[q]?d[q]:y[q])}i.type!=="CallExpression"&&o("Unsupported expression "+i.type);let R=Ce(i.callee),m=i.arguments;if(i.callee?.type==="MemberExpression"&&!i.callee.computed&&ve.has(U(i.callee.object))){(N!==b||m.length)&&o("Unsupported object method arguments");let n=ve.get(U(i.callee.object)),s=Je.get(n.type+"."+U(i.callee.property));s||o("Unknown numeric object method");let p=new Map(s.scope);for(let[d,y]of n.fields)p.set(s.receiver+"."+d,y);return _(s.body,{stateful:a,depth:P+1,scope:p,funcs:s.funcs,active:M})}if(C.has(R))return ue(C.get(R),m,{stateful:a,depth:P,scope:N,funcs:C,active:M},!1);if(R==="request.economic"){(!a||N!==b||m.length!==2||m.some(y=>y.type!=="Literal"||typeof y.value!="string"))&&o("Economic requests require literal country and field with default gaps");let n=m.map(y=>y.value).join(":");Object.hasOwn(Tt,n)||o("Unsupported economic field: "+n);let s=A.filter(y=>y.field===n);s.length!==1&&o("Economic context not supplied");let p=-1,d=s[0].points;return t.map(y=>{let I=Math.min(f,y.endExclusive??y.openTime+l);for(;p+1<d.length&&d[p+1].availableAt<=I;)p++;return p<0||d[p].value===null?NaN:d[p].value})}if(R==="request.security"){let n=De;(!a||N!==b||m.length!==3)&&o("Only explicit offline numeric contexts with default lookahead_off are supported");let s=Ge(m[0],"symbol"),p=Ge(m[1],"timeframe"),d=new Map;return s.map((y,I)=>{let q=p[I],w=y??W;!Object.hasOwn(n,q)&&!(rt(w)&&Ft(q))&&o("Unsupported context timeframe");let x=JSON.stringify([y,q]);if(!d.has(x)){d.size>=4&&o("Context selector exceeds four contexts");let Q=rt(w)?Ft(q):n[q];rt(w)&&Q!==l||rt(w)&&w!==W?d.set(x,Re(w,Q,m[2])):d.set(x,Q<l?Pe(y??W,Q,m[2]).map(se=>se.length?se.at(-1):NaN):y===null||y===W?Q===l?(Ke(m[2]),S(m[2])):wt(Q,m[2]):Re(y,Q,m[2]))}return d.get(x)[I]})}let T=U(i.callee?.object),$=U(i.callee?.property);if(T&&de.has(N===b?T:N.get("@ref:"+T))&&["size","get","sum","avg","min","max","first","last"].includes($))return _({type:"CallExpression",callee:{type:"MemberExpression",object:{type:"Identifier",name:"array"},property:{type:"Identifier",name:$},computed:!1},arguments:[{type:"Identifier",name:T},...m]},{stateful:a,depth:P+1,scope:N,funcs:C,active:M});if(R?.startsWith("map.")||R?.startsWith("matrix.")){a||o("Collection reads require unconditional evaluation");let n=ge.get(N===b?U(m[0]):N.get("@ref:"+U(m[0]))),[s,p]=R.split(".");if((!n||n.ns!==s)&&o("Unknown collection"),s==="map"){if(p==="size"&&m.length===1)return n.snapshots.map(y=>y.size);(!["get","contains"].includes(p)||m.length!==2)&&o("Unsupported map read");let d=S(m[1]);return d.some(y=>!qe(n.keyType,y)||typeof y=="number"&&!oe(y))&&o("Invalid map key"),n.snapshots.map((y,I)=>{let q=d[I];if(p==="contains")return y.has(q);if(y.has(q))return y.get(q);if(["float","int"].includes(n.valueType))return NaN;if(n.valueType==="bool"&&me[1]==="6")return!1;o("Missing nonnumeric map value")})}if(p==="rows"&&m.length===1)return z(n.rows);if(p==="columns"&&m.length===1)return z(n.cols);if(p==="get"&&m.length===3){let d=S(m[1]),y=S(m[2]);return n.snapshots.map((I,q)=>{let w=d[q],x=y[q];return(!Number.isSafeInteger(w)||!Number.isSafeInteger(x)||w<0||w>=n.rows||x<0||x>=n.cols)&&o("Matrix index out of bounds"),I[w*n.cols+x]})}if(["sum","avg","min","max"].includes(p)&&m.length===1&&["float","int"].includes(n.valueType))return n.snapshots.map(d=>{let y=d.filter(oe);if(!y.length)return NaN;if(p==="min"||p==="max")return Math[p](...y);let I=y.reduce((q,w)=>q+w,0);return p==="avg"?I/y.length:I});o("Unsupported matrix read")}if(R?.startsWith("array.")){!a&&!M&&o("Array reads require a conditional mask or unconditional evaluation");let n=de.get(N===b?U(m[0]):N.get("@ref:"+U(m[0]))),s=R.slice(6);n||o("Unknown array");let{snapshots:p,type:d}=n,y=s==="get"&&m.length===2?S(m[1]):null;return!y&&(m.length!==1||!["size","sum","avg","min","max","first","last"].includes(s))&&o("Unsupported numeric array read"),p.map((I,q)=>{if(M&&!M[q])return NaN;if(s==="size")return I.length;if(s==="get"){let x=y[q];return(!Number.isSafeInteger(x)||x<0||x>=I.length)&&o("Array index out of bounds"),I[x]}if(s==="first"||s==="last")return I.length||o("Empty array access"),s==="first"?I[0]:I.at(-1);["int","float"].includes(d)||o("Numeric array operation requires numeric elements");let w=I.filter(oe);if(!w.length)return NaN;if(s==="sum"||s==="avg"){let x=w.reduce((Q,se)=>Q+se,0);return s==="sum"?x:x/w.length}return s==="min"?Math.min(...w):Math.max(...w)})}if(R==="str.tostring"&&m.length===1)return S(m[0]).map(n=>typeof n=="number"?oe(n)?String(n):"NaN":String(n));if(R==="str.length"&&m.length===1)return S(m[0]).map((n,s)=>M&&!M[s]?NaN:(typeof n!="string"&&o("String required"),n.length));if(["int","float"].includes(R)&&m.length===1)return S(m[0]).map((n,s)=>M&&!M[s]?NaN:(typeof n!="number"&&o("Numeric cast requires number"),R==="int"?Math.trunc(n):n));if(R==="input.source"){let n=U(m[0]);if((![...gt,"hl2","hlc3","ohlc4"].includes(n)||m.length>2)&&o("Input source requires a built-in OHLCV source"),m.length===2){let p=m[1];typeof _e(p.type==="AssignmentExpression"&&p.operator==="="&&U(p.left)==="title"?p.right:p)!="string"&&o("Invalid input source title")}return b.get(n)}if(["input.int","input.float","input.bool"].includes(R)){let n=_e(m[0]);(R==="input.bool"?typeof n!="boolean":!oe(n)||R==="input.int"&&!Number.isInteger(n))&&o("Invalid input default");let s=new Set;for(let p of m.slice(1)){if(p.type==="Literal"&&typeof p.value=="string"&&!s.has("title")){s.add("title");continue}(p.type!=="AssignmentExpression"||p.operator!=="=")&&o("Unsupported input option");let d=U(p.left),y=_e(p.right);(s.has(d)||!["title","minval","maxval","step","group","inline","tooltip","confirm"].includes(d)||(d==="confirm"?typeof y!="boolean":["title","group","inline","tooltip"].includes(d)?typeof y!="string"||y.length>240:!oe(y)))&&o("Unsupported input option"),s.add(d),(d==="minval"&&n<y||d==="maxval"&&n>y||d==="step"&&y<=0)&&o("Invalid input range")}return z(n)}if(R==="na"&&m.length===1)return S(m[0]).map(n=>typeof n=="number"&&!oe(n));if(R==="nz"&&(m.length===1||m.length===2)){let n=S(m[0]),s=m.length===2?S(m[1]):z(0);return n.map((p,d)=>oe(p)?p:Le(s[d]))}let B={abs:Math.abs,sqrt:Math.sqrt,log:Math.log,log10:Math.log10,exp:Math.exp,ceil:Math.ceil,floor:Math.floor,round:Math.round,sign:Math.sign,sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan};if(R?.startsWith("math.")&&Object.hasOwn(B,R.slice(5))&&m.length===1)return S(m[0]).map(n=>Le(B[R.slice(5)](Le(n))));if(["math.min","math.max","math.avg","math.pow"].includes(R)){(m.length<2||m.length>16||R==="math.pow"&&m.length!==2)&&o("Invalid math argument count");let n=m.map(s=>S(s));return Array.from({length:ee},(s,p)=>{let d=n.map(y=>Le(y[p]));return d.every(oe)?Le(R==="math.avg"?d.reduce((y,I)=>y+I,0)/d.length:Math[R.slice(5)](...d)):NaN})}(!R?.startsWith("ta.")&&R!=="math.sum"||!a)&&o("Unsupported or conditionally evaluated call: "+R);let V=R.slice(R==="math.sum"?5:3);if(V==="vwap"&&(m.length===1||m.length===2)&&m.every(n=>n.type!=="AssignmentExpression"||["source","anchor"].includes(U(n.left)))){let n=d=>m.find(y=>y.type==="AssignmentExpression"&&U(y.left)===d)?.right,s=n("source")??m.find(d=>d.type!=="AssignmentExpression"),p=n("anchor")??(m.length===2&&m[1].type!=="AssignmentExpression"?m[1]:null);return(!s||m.length===2&&!p)&&o("Unsupported TA function: "+R),pe(S(s),p?S(p):le)}if(["cross","crossover","crossunder"].includes(V)&&m.length===2){let n=S(m[0]),s=S(m[1]);return n.map((p,d)=>d>0&&Oe(p,s[d])&&Oe(n[d-1],s[d-1])&&(V!=="crossunder"&&p>s[d]&&n[d-1]<=s[d-1]||V!=="crossover"&&p<s[d]&&n[d-1]>=s[d-1]))}if(V==="barssince"&&m.length===1){let n=NaN;return S(m[0]).map(s=>(n=ke(s)?0:n+1,n))}if(V==="valuewhen"&&m.length===3){let n=_e(m[2]);(!Number.isSafeInteger(n)||n<0||n>499)&&o("Valuewhen requires bounded literal occurrence");let s=S(m[0]),p=S(m[1]),d=[];return s.map((y,I)=>(ke(y)&&(d.push(Le(p[I])),d.length>n+1&&d.shift()),d.length>n?d[d.length-1-n]:NaN))}function r(n){let s=S(n),p=gn(s[0]);return s.every(d=>d===p)||o("Dynamic length unsupported"),p}if(V==="atr"&&m.length===1)return it(ae(!0),r(m[0]),"rma");if(V==="tr"&&m.length===1){let n=_e(m[0]);return typeof n!="boolean"&&o("True range requires literal boolean"),ae(n)}if(V==="change"&&m.length===1){let n=S(m[0]);return n.map((s,p)=>p&&Oe(s,n[p-1])?s-n[p-1]:NaN)}if(V==="cum"&&m.length===1){let n=S(m[0]),s=0,p=n.findIndex(oe);return p>=0&&n.slice(p).some(d=>!oe(d))&&o("Cumulative source contains internal NA"),n.map(d=>oe(d)?s+=d:NaN)}function h(n,s,p){let d=n.findIndex(oe);return d>=0&&n.slice(d).some(y=>!oe(y))&&o("Window source contains internal NA"),n.map((y,I)=>{if(I+1<s)return NaN;let q=n.slice(I+1-s,I+1);return q.every(oe)?p(q,I):NaN})}if(V==="stoch"&&m.length===4){let n=S(m[0]),s=S(m[1]),p=S(m[2]),d=r(m[3]),y=h(s,d,q=>Math.max(...q)),I=h(p,d,q=>Math.min(...q));return n.some(q=>!oe(q))&&o("Stochastic source contains NA"),n.map((q,w)=>Oe(y[w],I[w])&&y[w]!==I[w]?100*(q-I[w])/(y[w]-I[w]):NaN)}if(V==="linreg"&&m.length===3){let n=S(m[0]),s=r(m[1]),p=_e(m[2]);(s<2||!Number.isSafeInteger(p)||Math.abs(p)>500)&&o("Invalid linear regression length or offset");let d=(s-1)/2,y=s*(s*s-1)/12;return h(n,s,I=>{let q=I.reduce((x,Q)=>x+Q,0)/s,w=I.reduce((x,Q,se)=>x+(se-d)*(Q-q),0)/y;return q+w*(s-1-p-d)})}if(["highest","lowest"].includes(V)&&m.length===1)return h(b.get(V==="highest"?"high":"low"),r(m[0]),n=>V==="highest"?Math.max(...n):Math.min(...n));(!["sma","ema","rma","wma","stdev","rsi","change","roc","cci","highest","lowest","sum","variance","dev","vwma","mom"].includes(V)||m.length!==2||V==="sum"&&R!=="math.sum")&&o("Unsupported TA function: "+R);let c=S(m[0]),g=r(m[1]);if(V==="sum")return h(c,g,n=>n.reduce((s,p)=>s+p,0));if(V==="variance"||V==="dev")return h(c,g,n=>{let s=n.reduce((p,d)=>p+d,0)/g;return n.reduce((p,d)=>p+(V==="variance"?(d-s)**2:Math.abs(d-s)),0)/g});if(V==="vwma")return h(c,g,(n,s)=>{let p=t.slice(s+1-g,s+1).map(y=>y.volume),d=p.reduce((y,I)=>y+I,0);return d>0?n.reduce((y,I,q)=>y+I*p[q],0)/d:NaN});if(V==="mom")return c.map((n,s)=>s>=g&&Oe(n,c[s-g])?n-c[s-g]:NaN);if(V==="change")return c.map((n,s)=>s>=g&&Oe(n,c[s-g])?n-c[s-g]:NaN);if(V==="roc")return c.map((n,s)=>s>=g&&Oe(n,c[s-g])&&c[s-g]!==0?100*(n/c[s-g]-1):NaN);if(V==="highest"||V==="lowest")return h(c,g,n=>V==="highest"?Math.max(...n):Math.min(...n));if(V==="cci")return h(c,g,n=>{let s=n.reduce((d,y)=>d+y,0)/g,p=n.reduce((d,y)=>d+Math.abs(y-s),0)/g;return p?(n.at(-1)-s)/(.015*p):NaN});if(V==="rsi"){let n=c.findIndex(oe);n>=0&&c.slice(n).some(y=>!oe(y))&&o("RSI source contains internal NA");let s=c.map((y,I)=>I&&Oe(y,c[I-1])?y-c[I-1]:NaN),p=it(s.map(y=>Math.max(y,0)),g,"rma"),d=it(s.map(y=>Math.max(-y,0)),g,"rma");return p.map((y,I)=>Oe(y,d[I])?d[I]===0?y===0?NaN:100:100-100/(1+y/d[I]):NaN)}return it(c,g,V)}let K=[];function ue(i,a,P,N){a.length!==i.params.length&&o("Function argument count mismatch");let C=new Map(i.scope);i.params.forEach((m,T)=>{let $=a[T],B=U($),V=P.scope.get("@ref:"+B)??(P.scope===b&&(de.has(B)||ge.has(B))?B:null);if(V)i.paramTypes?.[T]&&o("Scalar parameter cannot receive reference"),C.delete(m),C.set("@ref:"+m,V);else{let r=_($,{...P,depth:P.depth+1});i.paramTypes?.[T]&&r.some(h=>!qe(i.paramTypes[T],h))&&o("Function argument type mismatch"),C.set(m,r)}});let M=new Set(i.params),S={stateful:P.stateful,depth:P.depth+1,scope:C,funcs:i.funcs,active:P.active},R=i.body;if(R.type==="BlockStatement"){let m=R.body;(!m.length||m.length>16)&&o("Function block limit");for(let T of m.slice(0,-1)){let $=U(T.id);(T.type!=="VariableDeclaration"||T.kind!=="let"||T.typeAnnotation||!$||M.has($)||F.has($))&&o("Only immutable local function declarations supported"),C.set($,_(T.init,S)),M.add($)}m.at(-1).type!=="ExpressionStatement"&&o("Function requires final expression"),R=m.at(-1).expression}return R.type==="ArrayExpression"?((!N||R.elements.length<2||R.elements.length>8)&&o("Function tuple must be destructured"),R.elements.map(m=>_(m,S))):(N&&o("Function did not return a tuple"),_(R,S))}let F=new Set(["indicator","strategy","plot","hline","color","line","box","label","table","fill","position","barstate","runtime","str","int","float","alertcondition","na","nz","ta","math","input","request","syminfo","barmerge","array","map","matrix"]);function ce(i,a,P){let N=U(i.id),C=i.init.arguments,M=i.kind==="var",S=Ce(i.init.callee),R=S==="array.new"?i.init.typeArguments?.[0]?.name:S.slice(10);(!N||b.has(N)||G.has(N)||de.has(N)||ge.has(N)||ye.has(N)||ve.has(N)||Ae.has(N)||Ie.has(N)||Te.has(N)||F.has(N)||i.typeAnnotation&&(i.typeAnnotation.name!=="array"||i.typeAnnotation.arguments?.length!==1||i.typeAnnotation.arguments[0].name!==R)||de.size>=4||C.length>2)&&o("Invalid numeric array declaration"),(!yt.includes(R)||S==="array.new"&&i.init.typeArguments?.length!==1)&&o("Unsupported array element type");let m=C.length?_e(C[0]):0;(!Number.isSafeInteger(m)||m<0||m>512)&&o("Array initial size exceeds limit");let T=C.length===2?_(C[1]):z(R==="bool"?!1:R==="string"?"":NaN);(T.some(c=>!qe(R,c))||m&&C.length<2&&["bool","string"].includes(R))&&o("Array initial value requires explicit supported type");let $=[],B=new Set([N]),V=P;for(;V+1<a.length;){let c=a[V+1],g=c.type==="IfStatement";if(c.type==="VariableDeclaration"&&c.kind==="let"&&!c.typeAnnotation&&B.has(U(c.init))){let w=U(c.id);(!w||B.has(w)||b.has(w)||G.has(w)||de.has(w)||ge.has(w)||ye.has(w)||ve.has(w)||Ae.has(w)||Ie.has(w)||Te.has(w)||F.has(w)||B.size>=8)&&o("Invalid array alias"),B.add(w),V++;continue}let n=g?c.consequent?.body?.[0]?.expression:c.expression,s=Ce(n?.callee),p=n?.arguments??[];if(!s?.startsWith("array.")||!B.has(U(p[0])))break;let d=null;if(g){let w=c.test,x=w?.left;(c.alternate||c.consequent.body.length!==1||w?.type!=="BinaryExpression"||![">",">=","<","<=","==","!="].includes(w.operator)||Ce(x?.callee)!=="array.size"||x.arguments.length!==1||!B.has(U(x.arguments[0])))&&o("Unsupported array mutation condition");let Q=_(w.right);Q.some(se=>!Number.isSafeInteger(se)||se<0||se>512)&&o("Array condition bound"),d=(se,re)=>st[w.operator](se.length,Q[re])}let y=s.slice(6),I={push:2,unshift:2,pop:1,shift:1,clear:1,set:3,remove:2,insert:3,reverse:1};(!Object.hasOwn(I,y)||p.length!==I[y]||$.length>=16)&&o("Unsupported array mutation");let q=p.slice(1).map(w=>_(w));q.some((w,x)=>w.some(Q=>!qe(["set","remove","insert"].includes(y)&&x===0?"int":R,Q)))&&o("Invalid array argument type"),$.push({kind:y,inputs:q,condition:d}),V++}let r=[],h=[];for(let c=0;c<ee;c++){(!M||c===0)&&(r=Array(m).fill(T[c]));for(let{kind:g,inputs:n,condition:s}of $){if(s&&!s(r,c))continue;let p=n[0]?.[c],d=n[1]?.[c];["set","remove","insert"].includes(g)&&(!Number.isSafeInteger(p)||p<0||p>r.length||g!=="insert"&&p===r.length)&&o("Array index out of bounds"),(g==="pop"||g==="shift")&&!r.length&&o("Empty array access"),g==="push"?r.push(p):g==="unshift"?r.unshift(p):g==="pop"?r.pop():g==="shift"?r.shift():g==="clear"?r.length=0:g==="set"?r[p]=d:g==="remove"?r.splice(p,1):g==="insert"?r.splice(p,0,d):g==="reverse"&&r.reverse(),r.length>512&&o("Array capacity exceeded")}Fe+=r.length,Fe>262144&&o("Array history budget exceeded"),h.push(r.slice())}for(let c of B)de.set(c,{type:R,snapshots:h});return V}function Ve(i,a,P){let N=U(i.id),C=i.init,M=Ce(C.callee).split(".")[0],S=C.arguments,R=C.typeArguments?.map(n=>n.name)??[],m=M==="map"?R[0]:null,T=R.at(-1);(!N||b.has(N)||G.has(N)||de.has(N)||ge.has(N)||ye.has(N)||ve.has(N)||Ae.has(N)||Ie.has(N)||Te.has(N)||F.has(N)||i.typeAnnotation||ge.size>=4||R.length!==(M==="map"?2:1)||!yt.includes(T)||M==="map"&&!["int","string"].includes(m))&&o("Unsupported collection declaration");let $=0,B=0,V=null;M==="map"?S.length&&o("Map constructor takes no arguments"):((S.length<2||S.length>3)&&o("Matrix constructor requires dimensions"),$=_e(S[0]),B=_e(S[1]),(![$,B].every(n=>Number.isSafeInteger(n)&&n>=1&&n<=32)||$*B>512)&&o("Matrix shape exceeds limit"),V=S.length===3?_(S[2]):z(NaN),V.some(n=>!qe(T,n))&&o("Invalid matrix element type"));let r=P,h=[];for(;r+1<a.length;){let n=a[r+1].expression,s=Ce(n?.callee),p=n?.arguments??[];if(!s?.startsWith(M+".")||U(p[0])!==N)break;let d=s.slice(M.length+1),y=M==="map"?{put:3,remove:2,clear:1}:{set:4,fill:2};(!Object.hasOwn(y,d)||p.length!==y[d]||h.length>=16)&&o("Unsupported collection mutation");let I=null,q;M==="map"&&d!=="clear"?(I=_(p[1]),I.some(w=>!qe(m,w)||typeof w=="number"&&!oe(w))&&o("Invalid map key"),q=p.slice(2).map(w=>_(w))):q=p.slice(1).map(w=>_(w)),q.some((w,x)=>w.some(Q=>!qe(M==="matrix"&&d==="set"&&x<2?"int":T,Q)))&&o("Invalid collection argument type"),h.push({kind:d,key:I,inputs:q}),r++}let c,g=[];for(let n=0;n<ee;n++){(i.kind!=="var"||n===0)&&(c=M==="map"?new Map:Array($*B).fill(V[n]));for(let{kind:s,key:p,inputs:d}of h){let y=d[0]?.[n],I=d[1]?.[n],q=d[2]?.[n];M==="map"?(s==="put"?c.set(p[n],y):s==="remove"?c.delete(p[n]):c.clear(),c.size>512&&o("Map capacity exceeded")):s==="fill"?c.fill(y):((!Number.isSafeInteger(y)||!Number.isSafeInteger(I)||y<0||y>=$||I<0||I>=B)&&o("Matrix index out of bounds"),c[y*B+I]=q)}Fe+=M==="map"?c.size:c.length,Fe>262144&&o("Collection history budget exceeded"),g.push(M==="map"?new Map(c):c.slice())}return ge.set(N,{ns:M,rows:$,cols:B,snapshots:g,keyType:m,valueType:T}),r}function at(i){let a=i.id.map(U),P=i.init,N=Ce(P?.callee),C=P?.arguments??[];if((a.length<2||a.length>8||new Set(a.filter($=>$!=="_")).size!==a.filter($=>$!=="_").length||a.some($=>!$||$!=="_"&&(b.has($)||G.has($)||de.has($)||ge.has($)||ye.has($)||ve.has($)||Ae.has($)||Ie.has($)||Te.has($)||F.has($))))&&o("Invalid tuple declaration"),P.type==="CallExpression"&&G.has(N)){let $=ue(G.get(N),C,{stateful:!0,depth:0,scope:b,funcs:G},!0);$.length!==a.length&&o("Tuple arity mismatch"),a.forEach((B,V)=>{B!=="_"&&b.set(B,$[V])});return}(a.length!==3||P.type!=="CallExpression"||!["ta.bb","ta.macd"].includes(N)||C.length!==(N==="ta.bb"?3:4))&&o("Unsupported tuple function");let M=_(C[0]),S=$=>{let B=_($),V=gn(B[0]);return B.some(r=>r!==V)&&o("Dynamic length unsupported"),V},R=S(C[1]),m=M.findIndex(oe);m>=0&&M.slice(m).some($=>!oe($))&&o("Tuple source contains internal NA");let T;if(N==="ta.bb"){let $=_(C[2]),B=$[0];(!oe(B)||B<=0||B>100||$.some(h=>h!==B))&&o("Invalid Bollinger multiplier");let V=it(M,R,"sma"),r=it(M,R,"stdev");T=[V,V.map((h,c)=>h+B*r[c]),V.map((h,c)=>h-B*r[c])]}else{let $=S(C[2]),B=S(C[3]);$<=R&&o("MACD requires slow length above fast length");let V=it(M,R,"ema"),r=it(M,$,"ema"),h=V.map((g,n)=>g-r[n]),c=it(h,B,"ema");T=[h,c,h.map((g,n)=>g-c[n])]}a.forEach(($,B)=>{$!=="_"&&b.set($,T[B])})}function pt(i,a){let P=new Map;for(let r of i){let h=U(r.id),c=["var","varip"].includes(r.kind),g=r.init?.kind==="na"&&c&&r.typeAnnotation?.name==="float",n=g?NaN:_e(r.init);r.kind==="varip"&&(!Number.isSafeInteger(l)||t.some(s=>s.openTime+l>f))&&o("varip requires elapsed historical bars; intrabar state unavailable"),(!h||P.has(h)||b.has(h)||G.has(h)||de.has(h)||ge.has(h)||ye.has(h)||ve.has(h)||Ae.has(h)||Ie.has(h)||Te.has(h)||F.has(h)||!oe(n)&&!g||r.typeAnnotation&&!["float","int"].includes(r.typeAnnotation.name)||r.typeAnnotation?.name==="int"&&!Number.isSafeInteger(n))&&o("Invalid numeric accumulator"),P.set(h,{persistent:c,init:n,integer:r.typeAnnotation?.name==="int"})}let N=0,C=new Set,M=new Set;function S(r,h=0){if((!r||++N>128||h>24)&&o("Accumulator expression exceeds limit"),r.type==="Identifier"&&P.has(r.name))return(c,g)=>g.get(r.name);if(r.type==="Identifier"&&(C.has(r.name)||M.has(r.name)))return(c,g,n)=>n.get(r.name);if(r.type==="Identifier"&&b.has(r.name)){let c=b.get(r.name);return g=>c[g]}if(r.type==="Literal"&&(oe(r.value)||typeof r.value=="boolean"))return()=>r.value;if(r.type==="Literal"&&r.kind==="na")return()=>NaN;if(r.type==="MemberExpression"&&r.computed){let c=U(r.object),g=C.has(U(r.property)),n=g?null:_e(r.property);if(!g&&(!Number.isInteger(n)||n<0||n>2e3)&&o("Invalid accumulator history"),P.has(c))return(!P.get(c).persistent||g||n<1)&&o("Only positive literal persistent-state history supported"),(p,d,y,I)=>p>=n?I.get(c)[p-n]:NaN;b.has(c)||o("Unknown history series");let s=b.get(c);return(p,d,y)=>{let I=g?y.get(U(r.property)):n;return(!Number.isSafeInteger(I)||I<0||I>2e3)&&o("Invalid history offset"),p>=I?s[p-I]:NaN}}if(r.type==="BinaryExpression"&&Object.hasOwn(st,r.operator)){let c=S(r.left,h+1),g=S(r.right,h+1);return(n,s,p,d)=>st[r.operator](c(n,s,p,d),g(n,s,p,d))}if(r.type==="ConditionalExpression"){let c=S(r.test,h+1),g=S(r.consequent,h+1),n=S(r.alternate,h+1);return(s,p,d,y)=>ke(c(s,p,d,y))?g(s,p,d,y):n(s,p,d,y)}if(r.type==="UnaryExpression"&&["-","+","not"].includes(r.operator)){let c=S(r.argument,h+1);return(g,n,s,p)=>{let d=c(g,n,s,p);return r.operator==="not"?!ke(d):r.operator==="-"?-Le(d):Le(d)}}if(r.type==="CallExpression"&&U(r.callee)==="na"&&r.arguments.length===1){let c=S(r.arguments[0],h+1);return(g,n,s,p)=>{let d=c(g,n,s,p);return typeof d=="number"&&!oe(d)}}if(r.type==="CallExpression"&&U(r.callee)==="nz"&&[1,2].includes(r.arguments.length)){let c=S(r.arguments[0],h+1),g=r.arguments.length===2?S(r.arguments[1],h+1):()=>0;return(n,s,p,d)=>{let y=c(n,s,p,d);return oe(y)?y:Le(g(n,s,p,d))}}o("Unsupported accumulator expression")}function R(r){let h=r?.expression,c=U(h?.left);(h?.type!=="AssignmentExpression"||![":=","+=","-=","*=","/=","%="].includes(h.operator)||!P.has(c))&&o("Accumulator assignment must target a declared state variable");let g=S(h.right);return(n,s,p,d)=>{let y=g(n,s,p,d),I=h.operator===":="?y:st[h.operator[0]](s.get(c),y);return(typeof I!="number"||P.get(c).integer&&!Number.isSafeInteger(I))&&o("Invalid accumulator value"),s.set(c,I),s}}function m(r,h){(r?.type!=="BlockStatement"||!r.body.length||r.body.length>16)&&o("Invalid accumulator block");let c=[],g=[];for(let n of r.body)if(n.type==="VariableDeclaration"){let s=U(n.id);(!s||P.has(s)||b.has(s)||C.has(s)||M.has(s)||F.has(s)||n.kind!=="let"||n.typeAnnotation)&&o("Unsupported local state binding");let p=S(n.init);M.add(s),c.push(s),g.push((d,y,I,q)=>(I.set(s,p(d,y,I,q)),y))}else g.push(T(n,h+1));return c.forEach(n=>M.delete(n)),(n,s,p,d,y)=>{for(let I of g)s=I(n,s,p,d,y);return c.forEach(I=>p.delete(I)),s}}function T(r,h=0){if((!r||h>4||++N>128)&&o("Accumulator control complexity exceeded"),r.type==="ExpressionStatement")return R(r);if(r.type==="IfStatement"){let c=S(r.test),g=m(r.consequent,h),n=r.alternate?m(r.alternate,h):(s,p)=>p;return(s,p,d,y,I)=>ke(c(s,p,d,y))?g(s,p,d,y,I):n(s,p,d,y,I)}if(r.type==="ForInStatement"){let c=Array.isArray(r.left)?r.left.map(U):[U(r.left)],g=de.get(U(r.right));(!g||c.some(s=>!s||P.has(s)||b.has(s)||G.has(s)||F.has(s)||C.has(s)||M.has(s))||new Set(c).size!==c.length)&&o("Unsupported array traversal"),c.forEach(s=>C.add(s));let n=m(r.body,h);return c.forEach(s=>C.delete(s)),(s,p,d,y,I)=>{let q=g.snapshots[s];for(let w=0;w<q.length;w++)--I.left<0&&o("Loop iteration budget exceeded"),c.length===2&&d.set(c[0],w),d.set(c.at(-1),q[w]),p=n(s,p,d,y,I);return c.forEach(w=>d.delete(w)),p}}if(r.type==="ForStatement"){let c=U(r.init.left),g=_e(r.init.right),n=_e(r.test.right),s=r.update?_e(r.update):1;(!c||P.has(c)||b.has(c)||G.has(c)||F.has(c)||C.has(c)||U(r.test.left)!==c||r.test.operator!=="<="||![g,n,s].every(Number.isSafeInteger)||g<0||n<0||Math.max(g,n)>499||s<1||s>500||Math.floor(Math.abs(n-g)/s)+1>128)&&o("Only bounded literal for loops supported"),C.add(c);let p=m(r.body,h);C.delete(c);let d=g<=n?1:-1;return(y,I,q,w,x)=>{for(let Q=g;d>0?Q<=n:Q>=n;Q+=d*s)--x.left<0&&o("Loop iteration budget exceeded"),q.set(c,Q),I=p(y,I,q,w,x);return q.delete(c),I}}if(r.type==="WhileStatement"){let c=S(r.test),g=m(r.body,h);return(n,s,p,d,y)=>{for(;ke(c(n,s,p,d));)--y.left<0&&o("Loop iteration budget exceeded"),s=g(n,s,p,d,y);return s}}o("Unsupported accumulator statement")}(!a.length||a.length>16)&&o("Accumulator requires assignments");let $=a.map(r=>T(r)),B=new Map([...P.keys()].map(r=>[r,[]])),V=new Map;for(let r=0;r<ee;r++){for(let[g,n]of P)(r===0||!n.persistent)&&V.set(g,n.init);let h=new Map,c={left:128};for(let g of $)g(r,V,h,B,c);for(let[g,n]of B)n.push(V.get(g))}for(let[r,h]of B)b.set(r,h)}let Et={aqua:"#00BCD4",black:"#363A45",blue:"#2196F3",fuchsia:"#E040FB",gray:"#787B86",green:"#4CAF50",lime:"#00E676",maroon:"#880E4F",navy:"#311B92",olive:"#808000",orange:"#FF9800",purple:"#9C27B0",red:"#F23645",silver:"#B2B5BE",teal:"#089981",white:"#FFFFFF",yellow:"#FFEB3B"};function Ye(i){if(i?.kind==="color"&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(i.value))return i.value;let a=Ue(i)?.split(".");if(a?.[0]==="color"&&Object.hasOwn(Et,a[1]))return Et[a[1]];if(i.type==="CallExpression"&&Ce(i.callee)==="color.new"&&i.arguments.length===2){let P=Ye(i.arguments[0]),N=_e(i.arguments[1]);return(P.length!==7||!oe(N)||N<0||N>100)&&o("Invalid plot transparency"),P+Math.round(255*(1-N/100)).toString(16).padStart(2,"0")}o("Unsupported static plot color")}function Xe(i){if(i.type==="ConditionalExpression"){let a=_(i.test,{stateful:!1}),P=Xe(i.consequent),N=Xe(i.alternate);return a.map((C,M)=>ke(C)?P[M]:N[M])}return i.kind==="na"?z(null):z(Ye(i))}let Ne=[],Qe=[],Te=new Map,Ie=new Set,dt=new Map(D.map(i=>[i.id,i])),lt=new Map,kt=new Set;function Vt(i){if(lt.has(i))return lt.get(i);(kt.has(i)||kt.size>=8)&&o("Cyclic Pine library dependency");let a=dt.get(i);a||o("Pine library source missing: "+i),kt.add(i);let{code:P,imports:N,exports:C}=hn(a),M=ot(P);ht(P,M),(!M.body.length||M.body.length>17||M.body.slice(1).some(T=>T.type!=="FunctionDeclaration"||T.isMethod))&&o("Only pure function libraries supported");let S=new Map,R=new Set;for(let T of N){(F.has(T.alias)||b.has(T.alias)||R.has(T.alias))&&o("Reserved Pine library alias"),R.add(T.alias);for(let[$,B]of Vt(T.id))S.set(T.alias+"."+$,B)}for(let T of M.body.slice(1)){let $=U(T.id),B=T.params.map(U),V=T.params.map(r=>r.typeAnnotation?.name??null);(!$||S.has($)||R.has($)||F.has($)||b.has($)||new Set(B).size!==B.length||B.some(r=>!r||F.has(r)||R.has(r))||V.some(r=>r!==null&&!yt.includes(r)))&&o("Invalid library function"),S.set($,{params:B,paramTypes:V,body:T.body,scope:new Map,funcs:new Map(S)})}let m=new Map;for(let T of C)S.has(T)||o("Missing library export"),m.set(T,S.get(T));return kt.delete(i),lt.set(i,m),m}for(let i of be){(F.has(i.alias)||b.has(i.alias))&&o("Reserved Pine library alias"),F.add(i.alias);for(let[a,P]of Vt(i.id))G.set(i.alias+"."+a,P)}function zt(i,a){let P=new Map;for(let N of i){let C=U(N.left);(N.type!=="AssignmentExpression"||N.operator!=="="||!a.includes(C)||P.has(C))&&o("Unsupported drawing option"),P.set(C,N.right)}return P}function Wt(i,a,P,N,C=null){let M=Ce(i.callee).split(".")[0],S=i.arguments;if(a&&(Ie.has(a)||b.has(a)||G.has(a)||de.has(a)||ge.has(a)||ye.has(a)||ve.has(a)||Ae.has(a)||Te.has(a)||F.has(a))&&o("Duplicate drawing ID"),a&&Ie.add(a),M==="table"){C&&o("Conditional table constructor unsupported"),(!a||!P||S.length!==3)&&o("Table requires named persistent constructor");let w=Ue(S[0])?.split(".")[1],x=_e(S[1]),Q=_e(S[2]);(Ue(S[0])?.split(".")[0]!=="position"||!["top_left","top_center","top_right","middle_left","middle_center","middle_right","bottom_left","bottom_center","bottom_right"].includes(w)||![x,Q].every(xe=>Number.isSafeInteger(xe)&&xe>=1&&xe<=8))&&o("Unsupported table shape or position");let se=k.body[N+1];(se?.type!=="IfStatement"||Ue(se.test)!=="barstate.islast"||se.alternate)&&o("Table cells require final-bar block");let re=[],Ee=[];for(let xe of se.consequent.body){let $e=xe.expression,Be=$e?.arguments??[],Ze=Ce($e?.callee);U(Be[0])!==a&&o("Unknown table handle");let ft=We=>We.map((He,et)=>{let je=_e(He);return(!Number.isSafeInteger(je)||je<0||je>=(et%2===0?x:Q))&&o("Table index out of bounds"),je});if(Ze==="table.cell"&&Be.length>=4){let[We,He]=ft(Be.slice(1,3)),et=_(Be[3]).at(-1),je=zt(Be.slice(4),["text_color","bgcolor"]);(typeof et!="string"||et.length>120)&&o("Invalid table text");let ct={col:We,row:He,text:et,color:je.has("text_color")?Ye(je.get("text_color")):"#FFFFFF",background:je.has("bgcolor")?Ye(je.get("bgcolor")):"#363A45"},jt=re.findIndex(qt=>qt.col===We&&qt.row===He);jt>=0?re[jt]=ct:re.push(ct)}else if(Ze==="table.merge_cells"&&Be.length===5){let[We,He,et,je]=ft(Be.slice(1));(et<We||je<He||Ee.some(ct=>!(et<ct.col||We>ct.endCol||je<ct.row||He>ct.endRow)))&&o("Invalid table merge"),Ee.push({col:We,row:He,endCol:et,endRow:je})}else o("Unsupported table operation")}return Ne.filter(xe=>xe.kind==="table").length>=4&&o("Table count limit"),Ne.push({kind:M,position:w,cols:x,rows:Q,cells:re,merges:Ee}),N+1}let R=M==="label"?3:4;S.length<R&&o("Drawing requires explicit coordinates");let m=S.slice(0,M==="label"?2:4).map(w=>_(w)),T=zt(S.slice(R),M==="line"?["color","width","style","extend","xloc"]:M==="box"?["border_color","border_width","bgcolor","xloc"]:["color","textcolor","xloc"]),$=w=>{let x=T.has(w)?_e(T.get(w)):1;return(!Number.isInteger(x)||x<1||x>4)&&o("Invalid drawing width"),x},B=(w,x)=>T.has(w)?Xe(T.get(w)):z(x),V=T.has("extend")?Ue(T.get("extend")):"extend.none",r=T.has("xloc")?Ue(T.get("xloc")):"xloc.bar_index";(!["extend.none","extend.left","extend.right","extend.both"].includes(V)||!["xloc.bar_index","xloc.bar_time"].includes(r))&&o("Unsupported drawing coordinates");let h=T.has("style")?Ue(T.get("style")):"line.style_solid";["line.style_solid","line.style_dashed","line.style_dotted"].includes(h)||o("Unsupported line style");let c=M==="label"?_(S[2]):null;M==="label"&&c.some(w=>typeof w!="string"||w.length>120)&&o("Invalid label text");let g=[];for(;a&&N+1<k.body.length;){let w=k.body[N+1],x=w.type==="IfStatement",Q=x?w.consequent?.body?.[0]?.expression:w.expression,se=Ce(Q?.callee),re=Q?.arguments??[],Ee=se?.startsWith(a+"."),xe=se?.startsWith(M+".")&&U(re[0])===a;if(!Ee&&!xe)break;x&&(w.alternate||w.consequent.body.length!==1)&&o("Unsupported conditional drawing operation");let $e=x?_(w.test,{stateful:!1}).map(ke):null,Be=se.split(".")[1],Ze=Ee?re:re.slice(1),ft=M==="line"?{set_x1:[0],set_y1:[1],set_x2:[2],set_y2:[3],set_xy1:[0,1],set_xy2:[2,3]}:M==="box"?{set_left:[0],set_top:[1],set_right:[2],set_bottom:[3]}:{set_x:[0],set_y:[1],set_xy:[0,1]};if(Object.hasOwn(ft,Be)&&Ze.length===ft[Be].length)g.push({active:$e,fields:ft[Be],series:Ze.map(We=>_(We))});else if(Be==="set_color"&&M!=="box"&&Ze.length===1)g.push({active:$e,color:Xe(Ze[0])});else if(Be==="set_text"&&M==="label"&&Ze.length===1){let We=_(Ze[0]);We.some(He=>typeof He!="string"||He.length>120)&&o("Invalid label text"),g.push({active:$e,text:We})}else Be==="delete"&&!Ze.length?g.push({active:$e,delete:!0}):o("Unsupported drawing operation");g.length>16&&o("Drawing operation limit"),N++}let n=ie[M],s=[],p=B(M==="box"?"border_color":"color","#2196F3"),d=B("bgcolor","#2196F333"),y=B("textcolor","#FFFFFF"),I;for(let w=0;w<ee;w++)if(!(C&&!C[w])){(!P||w===0)&&(I={kind:M,createdBar:w,anchor:t[0].openTime,coords:m.map(x=>x[w]),xloc:r.slice(5),color:p[w],width:$(M==="box"?"border_width":"width"),...M==="box"?{background:d[w]}:M==="label"?{text:c[w],textColor:y[w]}:{extend:V.slice(7),dash:h==="line.style_dotted"?[1,3]:h==="line.style_dashed"?[4,4]:[]}});for(let x of g)if(!(x.active&&!x.active[w])){if(x.delete){I.deleted=!0;continue}I.deleted&&o("Drawing update after deletion"),x.fields&&x.fields.forEach((Q,se)=>I.coords[Q]=x.series[se][w]),x.color&&(I.color=x.color[w]),x.text!==void 0&&(I.text=x.text[w])}(!P||w===ee-1)&&!I.deleted&&I.coords.every(oe)&&(I.coords.some((x,Q)=>Q%2===0&&(!Number.isSafeInteger(x)||(r==="xloc.bar_time"?x<0||x>864e13:x<-1e4||x>w+500)))&&o("Drawing coordinate out of bounds"),s.push({...I,coords:I.coords.slice()}),s.length>n&&s.shift())}Ne.push(...s);let q=Ne.filter(w=>w.kind===M).sort((w,x)=>w.createdBar-x.createdBar);for(let w of q.slice(0,Math.max(0,q.length-n)))Ne.splice(Ne.indexOf(w),1);return N}for(let i=1;i<k.body.length;i++){let a=k.body[i],P=a.type==="VariableDeclaration"?U(a.id):null,N=a.type==="VariableDeclaration"?a.init:a.expression,C=Ce(N?.callee);if(a.type==="IfStatement"&&!a.alternate&&a.consequent.body.length===1&&Ce(a.consequent.body[0].expression?.callee)==="runtime.error"){let r=a.consequent.body[0].expression.arguments;(r.length!==1||typeof _e(r[0])!="string"||r[0].value.length>120)&&o("Unsupported runtime error"),_(a.test,{stateful:!1}).some(ke)&&o(r[0].value);continue}if(a.type==="IfStatement"&&!a.alternate&&a.consequent.body.every(r=>["line.new","box.new","label.new"].includes(Ce(r.expression?.callee)))){O&&o("Drawing unavailable in alert replay");let r=_(a.test,{stateful:!1}).map(ke);for(let h of a.consequent.body)Wt(h.expression,null,!1,i,r);continue}if(["line.new","box.new","label.new","table.new"].includes(C)){(O||a.type==="VariableDeclaration"&&(!P||a.typeAnnotation||!["var","let"].includes(a.kind)))&&o("Unsupported drawing declaration"),i=Wt(N,P,a.kind==="var",i);continue}if(C==="fill"&&a.type==="ExpressionStatement"){(O||N.arguments.length!==3||Qe.length>=12)&&o("Unsupported fill");let r=Te.get(U(N.arguments[0])),h=Te.get(U(N.arguments[1]));(r===void 0||h===void 0||r===h||K[r].plotKind!==K[h].plotKind)&&o("Fill requires matching plot handles"),Qe.push({a:r,b:h,color:Ye(N.arguments[2])});continue}let M=null;if(a.type==="VariableDeclaration"&&["plot","hline"].includes(C)&&((!P||a.kind!=="let"||a.typeAnnotation||b.has(P)||G.has(P)||de.has(P)||ge.has(P)||ye.has(P)||ve.has(P)||Ae.has(P)||Ie.has(P)||Te.has(P)||F.has(P))&&o("Invalid plot handle"),M=P,a={type:"ExpressionStatement",expression:N}),a.type==="VariableDeclaration"&&C==="array.from"){let r=P,h=N.arguments;(!r||a.kind!=="let"||a.typeAnnotation||!h.length||h.length>512||b.has(r)||G.has(r)||de.has(r)||ge.has(r)||ye.has(r)||ve.has(r)||Ae.has(r)||Ie.has(r)||Te.has(r)||F.has(r))&&o("Invalid array.from declaration");let c=h.map(n=>_(n)),g=yt.find(n=>c.every(s=>s.every(p=>qe(n,p))));g||o("Array values must share a supported scalar type"),Fe+=ee*h.length,Fe>262144&&o("Collection history budget exceeded"),de.set(r,{type:g,snapshots:Array.from({length:ee},(n,s)=>c.map(p=>p[s]))});continue}if(a.type==="VariableDeclaration"&&C==="request.security_lower_tf"){(a.kind!=="let"||N.arguments.length!==3)&&o("Lower timeframe arrays require ordinary declaration");let r=Array.isArray(a.id),h=r?a.id.map(U):[P],c=N.arguments[2],g=r&&c?.type==="ArrayExpression"?c.elements:[c];(h.length!==g.length||h.length>8||new Set(h).size!==h.length||a.typeAnnotation&&(a.typeAnnotation.name!=="array"||a.typeAnnotation.arguments?.[0]?.name!=="float"))&&o("Invalid lower timeframe array declaration");for(let n=0;n<h.length;n++){let s=h[n];(!s||b.has(s)||G.has(s)||de.has(s)||ge.has(s)||ye.has(s)||ve.has(s)||Ae.has(s)||Ie.has(s)||Te.has(s)||F.has(s))&&o("Duplicate lower timeframe array"),de.set(s,{type:"float",snapshots:_t(N.arguments,g[n])})}continue}if(a.type==="VariableDeclaration"&&["input.symbol","input.timeframe"].includes(Ce(a.init?.callee))){let r=U(a.id),h=a.init.arguments,c=Ce(a.init.callee).slice(6);(a.kind!=="let"||a.typeAnnotation||!r||b.has(r)||G.has(r)||de.has(r)||ge.has(r)||ye.has(r)||ve.has(r)||Ae.has(r)||Ie.has(r)||Te.has(r)||F.has(r)||h.length<1||h.length>2)&&o("Unsupported context input declaration");let g=_e(h[0]);if((typeof g!="string"||!g||g.length>120)&&o("Context input requires nonempty string default"),h.length===2){let n=h[1];typeof _e(n.type==="AssignmentExpression"&&n.operator==="="&&U(n.left)==="title"?n.right:n)!="string"&&o("Invalid context input title")}Ae.set(r,{kind:c,value:g});continue}if(a.type==="TypeDefinition"){let r=a.name;(!r||b.has(r)||G.has(r)||de.has(r)||ge.has(r)||ye.has(r)||ve.has(r)||Ae.has(r)||Ie.has(r)||Te.has(r)||F.has(r)||ye.size>=8)&&o("Invalid numeric object type");let h=new Map;for(let c of a.fields){let g=U(c.id),n=c.typeAnnotation?.name,s=c.init===null?["bool","string"].includes(n)?void 0:NaN:c.init.kind==="na"?NaN:_e(c.init);(!g||h.has(g)||!yt.includes(n)||s!==void 0&&!qe(n,s))&&o("Unsupported object field"),h.set(g,{kind:n,defaultValue:s})}ye.set(r,h);continue}if(a.type==="FunctionDeclaration"&&a.isMethod){let r=U(a.id),h=a.params[0],c=h?.typeAnnotation?.name,g=U(h),n=c+"."+r;(!r||!ye.has(c)||!g||a.params.length!==1||Je.has(n)||Je.size>=16||a.body?.body?.length!==1)&&o("Unsupported numeric object method"),Je.set(n,{receiver:g,body:a.body.body[0].expression,scope:new Map(b),funcs:new Map(G)});continue}if(a.type==="VariableDeclaration"&&a.init?.type==="CallExpression"&&a.init.callee?.type==="MemberExpression"&&ye.has(U(a.init.callee.object))){let q=function(x,Q=0){(!x||Q>24||++I>128)&&o("Object mutation complexity");let se=re=>q(re,Q+1);if(x.type==="MemberExpression"&&!x.computed&&d.has(U(x.object))&&c.has(U(x.property))){let re=U(x.property);return(Ee,xe)=>xe.get(re)}if(x.type==="Identifier"&&b.has(x.name)){let re=b.get(x.name);return Ee=>re[Ee]}if(x.type==="Literal"){let re=x.kind==="na"?NaN:x.value;return()=>re}if(x.type==="BinaryExpression"&&Object.hasOwn(st,x.operator)){let re=se(x.left),Ee=se(x.right);return(xe,$e)=>st[x.operator](re(xe,$e),Ee(xe,$e))}if(x.type==="ConditionalExpression"){let re=se(x.test),Ee=se(x.consequent),xe=se(x.alternate);return($e,Be)=>ke(re($e,Be))?Ee($e,Be):xe($e,Be)}if(x.type==="UnaryExpression"&&["+","-","not"].includes(x.operator)){let re=se(x.argument);return(Ee,xe)=>x.operator==="not"?!ke(re(Ee,xe)):x.operator==="-"?-Le(re(Ee,xe)):Le(re(Ee,xe))}if(x.type==="CallExpression"&&U(x.callee)==="na"&&x.arguments.length===1){let re=se(x.arguments[0]);return(Ee,xe)=>typeof re(Ee,xe)=="number"&&!oe(re(Ee,xe))}if(x.type==="CallExpression"&&U(x.callee)==="nz"&&[1,2].includes(x.arguments.length)){let re=se(x.arguments[0]),Ee=x.arguments.length===2?se(x.arguments[1]):()=>0;return(xe,$e)=>oe(re(xe,$e))?re(xe,$e):Le(Ee(xe,$e))}o("Unsupported object field mutation expression")},r=U(a.init.callee.object),h=U(a.id),c=ye.get(r),g=a.init.arguments;(!["var","let"].includes(a.kind)||a.typeAnnotation&&a.typeAnnotation.name!==r||U(a.init.callee.property)!=="new"||!h||b.has(h)||G.has(h)||de.has(h)||ge.has(h)||ye.has(h)||ve.has(h)||Ae.has(h)||Ie.has(h)||Te.has(h)||F.has(h)||ve.size>=16||g.length>c.size)&&o("Unsupported object instance");let n=0,s=new Map,p=new Map,d=new Set([h]),y=[];for(let[x,Q]of c){let se=n<g.length?_(g[n]):z(Q.defaultValue);se.some(re=>!qe(Q.kind,re))&&o("Object field type mismatch"),s.set(x,se),p.set(x,[]),n++}let I=0;for(;i+1<k.body.length;){let x=k.body[i+1],Q=x.expression;if(x.type==="VariableDeclaration"&&x.kind==="let"&&d.has(U(x.init))){let re=U(x.id);(!re||d.has(re)||b.has(re)||G.has(re)||de.has(re)||ge.has(re)||ye.has(re)||ve.has(re)||Ae.has(re)||Ie.has(re)||Te.has(re)||F.has(re)||d.size>=8||x.typeAnnotation&&x.typeAnnotation.name!==r)&&o("Invalid object alias"),d.add(re),i++;continue}if(Q?.type!=="AssignmentExpression"||Q.operator!==":="||Q.left?.computed||!d.has(U(Q.left?.object)))break;let se=U(Q.left.property);(!c.has(se)||y.length>=16)&&o("Unknown field or object mutation limit"),y.push({key:se,read:q(Q.right)}),i++}let w=new Map;for(let x=0;x<ee;x++){(x===0||a.kind==="let")&&(w=new Map([...s].map(([Q,se])=>[Q,se[x]])));for(let Q of y){let se=Q.read(x,w);qe(c.get(Q.key).kind,se)||o("Object mutation type mismatch"),w.set(Q.key,se)}for(let[Q,se]of w)p.get(Q).push(se)}for(let x of d)ve.set(x,{type:r,fields:p});continue}if(a.type==="VariableDeclaration"&&["var","let"].includes(a.kind)&&["map.new","matrix.new"].includes(Ce(a.init?.callee))){i=Ve(a,k.body,i);continue}if(a.type==="VariableDeclaration"&&["var","let"].includes(a.kind)&&["array.new_float","array.new_int","array.new_bool","array.new_string","array.new"].includes(Ce(a.init?.callee))){i=ce(a,k.body,i);continue}if(a.type==="VariableDeclaration"&&(["var","varip"].includes(a.kind)||a.kind==="let"&&["ForStatement","ForInStatement","WhileStatement","IfStatement"].includes(k.body[i+1]?.type))){let n=function(s){return s?s.type==="ExpressionStatement"?s.expression?.type==="AssignmentExpression"&&g.has(U(s.expression.left)):s.type==="IfStatement"?n(s.consequent)||n(s.alternate):["ForStatement","ForInStatement","WhileStatement"].includes(s.type)?n(s.body):s.type==="BlockStatement"&&s.body.some(n):!1},r=[a],h=[],c=s=>s?.type==="VariableDeclaration"&&["var","varip"].includes(s.kind)&&s.init?.type==="Literal"&&["number","na"].includes(s.init.kind);for(;c(k.body[i+1])&&r.length<8;)r.push(k.body[++i]);let g=new Set(r.map(s=>U(s.id)));for(;n(k.body[i+1])&&h.length<16;)h.push(k.body[++i]);pt(r,h);continue}if(a.type==="FunctionDeclaration"){let r=U(a.id),h=a.params.map(U);(!r||b.has(r)||G.has(r)||de.has(r)||ge.has(r)||ye.has(r)||ve.has(r)||Ae.has(r)||Ie.has(r)||Te.has(r)||F.has(r)||G.size>=16||h.length>8||new Set(h).size!==h.length||h.some(c=>!c||F.has(c)||G.has(c)))&&o("Unsupported function declaration"),G.set(r,{params:h,paramTypes:a.params.map(c=>c.typeAnnotation?.name??null),body:a.body,scope:new Map(b),funcs:new Map(G)});continue}if(a.type==="VariableDeclaration"&&a.kind==="let"&&(!a.typeAnnotation||yt.includes(a.typeAnnotation.name))){if(Array.isArray(a.id)){a.typeAnnotation&&o("Typed tuple unsupported"),at(a);continue}let r=U(a.id);(!r||b.has(r)||G.has(r)||de.has(r)||ge.has(r)||ye.has(r)||ve.has(r)||Ae.has(r)||Ie.has(r)||Te.has(r)||F.has(r))&&o("Unsupported or duplicate declaration");let h=_(a.init);if(a.typeAnnotation&&h.some(c=>!qe(a.typeAnnotation.name,c))&&o("Declaration type mismatch"),b.set(r,h),h.every(c=>typeof c=="number")){let c=Ce(a.init?.callee);["input.int","input.float"].includes(c)?ze.set(r,{type:"Literal",kind:"number",value:h[0]}):c==="input.source"?ze.set(r,a.init.arguments[0]):ze.set(r,a.init)}continue}let S=a.expression;if(O&&a.type==="ExpressionStatement"&&S?.type==="CallExpression"&&U(S.callee)==="alertcondition"){(S.arguments.length!==3||!Number.isSafeInteger(l)||t.some(p=>p.openTime+l>f))&&o("Historical alerts require three arguments and elapsed bars");let[r,h,c]=S.arguments,g=_e(h),n=_e(c);(typeof g!="string"||g.length>120||typeof n!="string"||n.length>2048)&&o("Invalid historical alert text");let s=_(r);he.push({id:"alert-"+i,title:g,message:n});for(let p=0;p<ee;p++)ke(s[p])&&(Z.length>=1e4&&o("Too many historical alerts"),Z.push({type:"alertcondition",id:"alert-"+i,title:g,message:n,barIndex:p,barOpen:t[p].openTime,barEndExclusive:t[p].openTime+l}));continue}let R=U(S?.callee);(a.type!=="ExpressionStatement"||S?.type!=="CallExpression"||!["plot","hline"].includes(R)||S.arguments.length<1||S.arguments.length>5)&&o("Only numeric plots and bounded horizontal lines are supported");let m="Plot "+(K.length+1),T=null,$={},B=new Set;for(let[r,h]of S.arguments.slice(1).entries()){let c=h.type==="AssignmentExpression"&&h.operator==="=",g=c?U(h.left):r===0?"title":null,n=c?h.right:h;if((!g||B.has(g))&&o("Invalid plot option"),B.add(g),g==="title")m=_e(n),(typeof m!="string"||m.length>120)&&o("Unsupported plot title");else if(g==="color"){let s=Xe(n);n.type!=="ConditionalExpression"&&s[0]!==null?$.color=s[0]:T=s}else if(g==="linewidth"){let s=_e(n);(!Number.isSafeInteger(s)||s<1||s>4)&&o("Unsupported plot width"),$.size=s}else if(g==="style"&&R==="plot"){let s=Ue(n);s==="plot.style_line"?$.style="solid":["plot.style_histogram","plot.style_columns","plot.style_circles"].includes(s)?$.figure=s==="plot.style_circles"?"circle":"bar":o("Unsupported plot style")}else g==="linestyle"&&R==="hline"&&["hline.style_solid","hline.style_dashed","hline.style_dotted"].includes(Ue(n))?($.style=Ue(n)==="hline.style_solid"?"solid":"dashed",$.style==="dashed"&&($.dashedValue=Ue(n)==="hline.style_dotted"?[1,3]:[4,4])):o("Unsupported plot option")}K.length>=12&&o("Too many plots");let V=_(S.arguments[0]);V.some(r=>typeof r!="number")&&o("Numeric plots only"),R==="hline"&&(!oe(V[0])||V.some(r=>r!==V[0]))&&o("Horizontal line must be constant"),M!==null&&Te.set(M,K.length),K.push({title:m,...M!==null?{plotKind:R}:{},...Object.keys($).length?{visual:$}:{},points:V.map((r,h)=>({timestamp:t[h].openTime,value:oe(r)?r:null,...T?{color:T[h]}:{}}))})}return!K.length&&!Ne.length&&!O&&o("No supported plots"),{version:Number(me[1]),plots:K,...L!==null?{precision:L}:{},...Ne.length?{drawings:Ne}:{},...Qe.length?{fills:Qe}:{},compatibility:"mit_numeric_indicator_subset",externalParity:"unverified",...O?{alertReplay:{mode:"historical_all",delivery:"none",externalParity:"unverified",conditions:he,events:Z}}:{}}}var te=e=>{throw Error(e)},bt=(e,t,l=!1)=>{let f=Number(e);return(!Number.isFinite(f)||f>t||(l?f<0:f<=0))&&te("Invalid strategy configuration"),f};var Ar=e=>e?.type==="Literal"?e.value:te("Literal required");function yn(e,t,{interval:l,now:f=Date.now(),tickSize:O,advanced:v=!1,libraries:A=[],contexts:W=[],symbol:D,workspaceHistory:Me=!1}={}){(typeof e!="string"||e.length>16384||!Number.isSafeInteger(l)||l<=0||t.some((_,K)=>_.openTime+l>f||_.low<=0||K&&_.openTime!==t[K-1].openTime+l))&&te("Strategies require continuous positive elapsed candles");let{code:ne,imports:Se}=St(Rt(e).trimStart());!v&&Se.length&&te("Library imports require advanced strategy mode");let Y=ne.split(`
`),be=/^\/\/@version=(5|6)[ \t]*$/.exec(Y.shift());for((!be||Y.some(_=>/^\s*\/\/\s*@version\b/.test(_)))&&te("Pine v5/v6 required");Y.length&&/^\s*(?:\/\/.*)?$/.test(Y[0]);)Y.shift();let me=Y.shift(),k=/^strategy\(\s*"[^"\\\n]*"\s*((?:,\s*[^(),]+)*)\s*\)$/.exec(me??"");k||te("Unsupported strategy declaration");let E={initialCapital:1e6,qty:1,commission:0,slippage:0,pyramiding:1},J=new Set;for(let _ of k[1].split(",").slice(1)){let K=/^\s*(initial_capital|default_qty_type|default_qty_value|commission_type|commission_value|slippage|pyramiding|overlay)\s*=\s*(.*?)\s*$/.exec(_);(!K||J.has(K[1]))&&te("Unsupported or duplicate strategy configuration"),J.add(K[1]);let[ue,F,ce]=K;if(F==="overlay"){["true","false"].includes(ce)||te("Invalid overlay option");continue}if(F==="default_qty_type"||F==="commission_type"){ce!==(F==="default_qty_type"?"strategy.fixed":"strategy.commission.percent")&&te("Only fixed sizing and percent commission supported");continue}/^\d+(?:\.\d+)?$/.test(ce)||te("Numeric literal required"),F==="initial_capital"&&(E.initialCapital=bt(ce,1e9)),F==="default_qty_value"&&(E.qty=bt(ce,1e6)),F==="commission_value"&&(E.commission=bt(ce,5,!0)),F==="pyramiding"&&((!v||!Number.isSafeInteger(Number(ce))||Number(ce)>10)&&te("Pyramiding requires advanced mode and integer 0\u201310"),E.pyramiding=Math.max(1,Number(ce))),F==="slippage"&&(E.slippage=bt(ce,1e3,!0),(!Number.isInteger(E.slippage)||E.slippage&&!Number.isFinite(O))&&te("Slippage requires explicit tickSize"))}let L="//@version="+be[1]+`
indicator("Strategy conditions")`,H=[],ie=[],j=[],ee=[],z=!1;for(let _=0;_<Y.length;_++){let Xe=function(Ne){let Qe={};for(let Te of Ne.split(",").slice(1)){let Ie=/^\s*(qty|qty_percent|limit|stop)\s*=\s*(\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*)\s*$/.exec(Te);(!Ie||Object.hasOwn(Qe,Ie[1]))&&te("Invalid or duplicate order option");let dt=Ie[1],lt=Ie[2];/^[A-Za-z_]/.test(lt)?(v||te("Dynamic order arguments require advanced mode"),Qe[dt]={series:lt}):Qe[dt]=bt(lt,dt==="qty_percent"?100:dt==="qty"?1e6:1e12)}return Qe},K=Y[_];if(/^[ \t]*(?:\/\/.*)?$/.test(K))continue;if(v&&/^plot\(/.test(K)){ee.push(K);continue}ee.length&&te("Strategy plots must follow order blocks");let ue=/^if (.+)$/.exec(K);if(!ue){(z||!/^[A-Za-z_][A-Za-z0-9_]*\s*=[^=]/.test(K)||/\b(?:strategy|alert|var)\b/.test(K)||!v&&/\brequest\b/.test(K))&&te("Only immutable signal definitions before order blocks supported"),H.push(K);continue}z=!0,j.length>=(v?12:2)&&te("Strategy order statement limit");let F=Y[++_]??"",ce=/^(?: {4}|\t)strategy\.entry\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*strategy\.(long|short)((?:\s*,\s*(?:qty|limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(F),Ve=/^(?: {4}|\t)strategy\.close\(\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:qty|qty_percent)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(F),at=/^(?: {4}|\t)strategy\.cancel\(\s*"([A-Za-z0-9_-]{1,64})"\s*\)$/.exec(F),pt=/^(?: {4}|\t)strategy\.cancel_all\(\s*\)$/.exec(F),Et=/^(?: {4}|\t)strategy\.close_all\(\s*\)$/.exec(F),Ye=/^(?: {4}|\t)strategy\.exit\(\s*"([A-Za-z0-9_-]{1,64})"\s*,\s*from_entry\s*=\s*"([A-Za-z0-9_-]{1,64})"((?:\s*,\s*(?:limit|stop)\s*=\s*(?:\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*))*)\s*\)$/.exec(F);if(ce){let Ne=Xe(ce[3]);!v&&(Ne.limit||Ne.stop)&&te("Unsupported entry order type"),j.push({type:"entry",id:ce[1],direction:ce[2]==="long"?1:-1,qty:Ne.qty??E.qty,limit:Ne.limit,stop:Ne.stop})}else if(Ve){let Ne=Xe(Ve[2]);(Ne.qty&&Ne.qty_percent||!v&&Object.keys(Ne).length)&&te("Unsupported close quantity"),j.push({type:"close",id:Ve[1],qty:Ne.qty,qty_percent:Ne.qty_percent})}else if(v&&(at||pt))j.push(at?{type:"cancel",id:at[1]}:{type:"cancel_all"});else if(Et&&v)j.push({type:"close_all"});else if(Ye&&v){let Ne=Xe(Ye[3]);!Ne.limit&&!Ne.stop&&te("Bracket requires stop or limit"),j.push({type:"exit",id:Ye[1],from:Ye[2],limit:Ne.limit,stop:Ne.stop})}else te("Unsupported order statement");ie.push("plot(("+ue[1]+')?1:0,"Signal '+j.length+'")')}let b=v&&(j.length===1||E.pyramiding>1||j.filter(_=>_.type==="entry").length>1||j.some(_=>_.type==="close_all"||_.type==="entry"&&_.limit!==void 0&&_.stop!==void 0)),ae=b&&j.some(_=>_.type==="exit"||_.limit!==void 0||_.stop!==void 0),le=new Set(j.filter(_=>_.type==="entry").map(_=>_.id));b?(!le.size||j.some(_=>_.type==="close"&&!le.has(_.id)||_.type==="exit"&&!le.has(_.from)))&&te("Orders require matching entry IDs"):(j.length<2||j[0].type!=="entry"||j.slice(1).some(_=>_.type==="entry"||!["cancel","cancel_all"].includes(_.type)&&(_.from??_.id)!==j[0].id)||j.filter(_=>_.type==="exit").length>1||!v&&j.length!==2)&&te("Expected one entry followed by matching exits");let pe=ot(ne),X=pe.body;(X.length!==1+H.length+j.length+ee.length||X[0]?.expression?.callee?.name!=="strategy")&&te("Strategy parse mismatch");for(let _=0;_<j.length;_++){let K=X[1+H.length+_],ue=K?.consequent?.body?.[0]?.expression;(K?.type!=="IfStatement"||K.alternate||K.consequent.body.length!==1||ue?.callee?.object?.name!=="strategy"||ue.callee.property?.name!==j[_].type||(["close_all","cancel_all"].includes(j[_].type)?ue.arguments.length!==0:Ar(ue.arguments[0])!==j[_].id))&&te("Strategy block parse mismatch")}let Z=[...new Set(j.flatMap(_=>["qty","qty_percent","limit","stop"].map(K=>_[K]?.series).filter(Boolean)))];Z.length+ie.length+ee.length>12&&te("Strategy signal and dynamic series limit");let he=Se.map(_=>"import "+_.id+" as "+_.alias),G=ut([L,...he,...H,...ie,...Z.map(_=>"plot("+_+")"),...ee].join(`
`),t,{interval:l,now:f,libraries:A,contexts:W,symbol:D,workspaceHistory:Me}),de=ot([L,...H,...ie].join(`
`));ht([L,...H,...ie].join(`
`),de);let ge=_=>JSON.stringify(_,(K,ue)=>["loc","start","end","raw"].includes(K)?void 0:ue);for(let _=0;_<H.length;_++)ge(X[_+1])!==ge(de.body[_+1])&&te("Strategy variable parse mismatch");for(let _=0;_<j.length;_++)ge(X[1+H.length+_].test)!==ge(de.body[1+H.length+_].expression.arguments[0].test)&&te("Strategy condition parse mismatch");let ye=G.plots.slice(j.length+Z.length);ye.length!==ee.length&&te("Strategy plot parse mismatch");let ve=ot([L,...ee].join(`
`));ht([L,...ee].join(`
`),ve);for(let _=0;_<ee.length;_++)ge(X[1+H.length+j.length+_])!==ge(ve.body[1+_])&&te("Strategy plot parse mismatch");let Je=G.plots.map(_=>_.points.map(K=>K.value));function Ae(_,K){let ue={..._};for(let F of["qty","qty_percent","limit","stop"])if(_[F]?.series){let ce=Je[j.length+Z.indexOf(_[F].series)][K];ce===null&&te("Order argument unavailable on signal bar"),ue[F]=bt(ce,F==="qty_percent"?100:F==="qty"?1e6:1e12)}return ue}let Fe=j[0],ze=E.slippage*(O??0),Ke=E.commission/100;if(E.slippage&&t.some(_=>["open","high","low","close"].some(K=>Math.abs(_[K]/O-Math.round(_[K]/O))>1e-6))&&te("Tick grid mismatch"),ae)return{...kr({orders:j,signalValues:Je,resolveOrder:Ae,candles:t,cfg:E,slip:ze,fee:Ke,version:Number(be[1])}),plots:ye};if(b)return{...Er({orders:j,signalValues:Je,resolveOrder:Ae,candles:t,cfg:E,slip:ze,fee:Ke,version:Number(be[1])}),plots:ye};let wt=[],Re=null,Pe=null,De=null,_t=0;function Ge(_,K,ue){if(ue.limit!==void 0&&ue.stop!==void 0){(K===1&&ue.limit>=ue.stop||K===-1&&ue.limit<=ue.stop)&&te("Invalid bracket geometry");let F=Ge(_,K,{limit:ue.limit}),ce=Ge(_,K,{stop:ue.stop});return F?.atOpen?F:ce?.atOpen?ce:(F&&ce&&te("Ambiguous same-bar stop and limit"),F??ce)}if(ue.limit!==void 0){let F=ue.limit;return(K===1?_.open<=F:_.open>=F)?{price:_.open,atOpen:!0}:K===1?_.low<=F?{price:F}:null:_.high>=F?{price:F}:null}if(ue.stop!==void 0){let F=ue.stop;return(K===1?_.open>=F:_.open<=F)?{price:_.open+K*ze,atOpen:!0}:K===1?_.high>=F?{price:F+ze}:null:_.low<=F?{price:F-ze}:null}return{price:_.open+K*ze,atOpen:!0}}function At(_,K,ue){let F=Math.abs(Re.size),ce=ue.qty!==void 0?Math.min(ue.qty,F):ue.qty_percent!==void 0?F*ue.qty_percent/100:F;(K<=0||ce<=0)&&te("Invalid simulated exit");let Ve=(Re.entry_price+K)*ce*Ke,at=(K-Re.entry_price)*ce*Fe.direction-Ve;wt.push({...Re,size:ce*Fe.direction,exit_id:ue.id,exit_time:_.openTime,exit_price:K,commission:Ve,profit:at}),_t+=at;let pt=F-ce;pt<1e-10?(Re=null,De=null):Re={...Re,size:pt*Fe.direction}}for(let _=0;_<t.length;_++){let K=t[_];if(Pe?.type==="entry"){let ce=Ge(K,Fe.direction,Pe);if(ce){let Ve=ce.price;(Ve<=0||Pe.qty*Ve*(1+Ke)>E.initialCapital+_t)&&te("Insufficient simulated capital"),Re={entry_id:Fe.id,entry_time:K.openTime,entry_price:Ve,size:Fe.direction*Pe.qty},Pe=null}}else Pe?.type==="close"&&(At(K,K.open-Fe.direction*ze,Pe),Pe=null);if(Re&&De){let ce=Ge(K,-Fe.direction,De);ce&&At(K,ce.price,De)}let ue=j.filter((ce,Ve)=>Je[Ve][_]===1);if(ue.length>1&&te("Ambiguous simultaneous signals"),!ue.length)continue;let F=Ae(ue[0],_);F.type==="cancel_all"||F.type==="cancel"?(Pe&&(F.type==="cancel_all"||Pe.id===F.id)&&(Pe=null),De&&(F.type==="cancel_all"||De.id===F.id)&&(De=null)):F.type==="entry"&&!Re?Pe=F:F.type==="close"&&Re?(De&&te("Market close with active bracket is unsupported"),Pe=F):F.type==="exit"&&Re&&(De=F)}return{version:Number(be[1]),plots:ye,compatibility:v?"mit_advanced_order_subset":"mit_fixed_market_strategy_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT numeric strategy subset",trades:wt,openTrades:Re?[Re]:[],pending:[...Pe?[Pe]:[],...De?[De]:[]],netProfit:_t,positionSize:Re?.size??0,configuration:E,limitations:v?["Next-bar activation; literal or signal-bar numeric order arguments, one position, partial market closes and full bracket exit","Ambiguous intrabar fills rejected; no pyramiding, reversal, liquidation or external parity","No real orders"]:["Next observed open fills, fixed size, one position, full close","No liquidation, intrabar path, reversal, limit or stop orders","No external parity or real orders"]}}}function Er({orders:e,signalValues:t,resolveOrder:l,candles:f,cfg:O,slip:v,fee:A,version:W}){let D=[],Me=[],ne=null,Se=0,Y=()=>Math.sign(D[0]?.size??0),be=()=>D.reduce((k,E)=>k+Math.abs(E.size),0);function me(k,E,J,L){(L<=0||!Number.isFinite(L))&&te("Invalid simulated exit price");for(let H=0;H<D.length&&E>1e-10;){let ie=D[H],j=Math.abs(ie.size),ee=Math.min(E,j),z=Math.sign(ie.size),b=(ie.entry_price+L)*ee*A,ae=(L-ie.entry_price)*ee*z-b;Me.push({...ie,size:ee*z,exit_id:J,exit_time:k.openTime,exit_price:L,commission:b,profit:ae}),Se+=ae,E-=ee,j-ee<1e-10?D.splice(H,1):(ie.size=z*(j-ee),H++)}}for(let k=0;k<f.length;k++){let E=f[k];if(ne){let L=ne;if(ne=null,L.type==="entry"){let H=E.open+L.direction*v;if(H<=0&&te("Invalid simulated entry price"),Y()&&Y()!==L.direction&&me(E,be(),L.id,H),D.length<O.pyramiding){let ie=(be()+L.qty)*H,j=D.reduce((ee,z)=>ee+(H-z.entry_price)*z.size-Math.abs(z.size)*z.entry_price*A,0);ie+L.qty*H*A>O.initialCapital+Se+j&&te("Insufficient simulated capital"),D.push({entry_id:L.id,entry_time:E.openTime,entry_price:H,size:L.direction*L.qty})}}else if(D.length){let H=L.type==="close_all"?be():D.filter(j=>j.entry_id===L.id).reduce((j,ee)=>j+Math.abs(ee.size),0),ie=Math.min(H,L.qty??H*(L.qty_percent??100)/100);ie>0&&me(E,ie,L.id??"close_all",E.open-Y()*v)}}let J=e.map((L,H)=>t[H][k]===1?L:null).filter(Boolean);if(J.length>1&&te("Ambiguous simultaneous signals"),J.length){let L=l(J[0],k);(L.type==="entry"&&(Y()!==L.direction||D.length<O.pyramiding)||L.type==="close_all"&&D.length||L.type==="close"&&D.some(H=>H.entry_id===L.id))&&(ne=L)}}return{version:W,plots:[],compatibility:"mit_advanced_market_multi_entry_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT multi-entry market subset",trades:Me,openTrades:D,pending:ne?[ne]:[],netProfit:Se,positionSize:D.reduce((k,E)=>k+E.size,0),configuration:O,limitations:["Next-open market fills; bounded pyramiding, FIFO closes, direction reversal","No simultaneous signals, conditional multi-entry orders, liquidation or external parity","No real orders"]}}}function kr({orders:e,signalValues:t,resolveOrder:l,candles:f,cfg:O,slip:v,fee:A,version:W}){let D=[],Me=[],ne=new Map,Se=new Map,Y=0,be=null,me=()=>Math.sign(D[0]?.size??0),k=()=>D.reduce((z,b)=>z+Math.abs(b.size),0),E=z=>D.filter(b=>b.entry_id===z).reduce((b,ae)=>b+Math.abs(ae.size),0);function J(z,b,ae){if(ae.limit!==void 0){let le=ae.limit;return(b>0?z.open<=le:z.open>=le)?{price:z.open,atOpen:!0}:(b>0?z.low<=le:z.high>=le)?{price:le,atOpen:!1}:null}if(ae.stop!==void 0){let le=ae.stop;return(b>0?z.open>=le:z.open<=le)?{price:z.open+b*v,atOpen:!0}:(b>0?z.high>=le:z.low<=le)?{price:le+b*v,atOpen:!1}:null}return{price:z.open+b*v,atOpen:!0}}function L(z,b){if(b.limit===void 0||b.stop===void 0)return J(z,b.direction,b);if(b.activated)return J(z,b.direction,{limit:b.limit});let ae=J(z,b.direction,{stop:b.stop});return ae?(b.activated=!0,ae.atOpen?J(z,b.direction,{limit:b.limit}):(b.direction>0?b.limit>=b.stop:b.limit<=b.stop)?{price:b.stop,atOpen:!1}:((b.direction>0?z.low<=b.limit:z.high>=b.limit)&&te("Ambiguous intrabar stop-limit activation and fill"),null)):null}function H(z,b){let ae=-me();if(b.limit===void 0||b.stop===void 0)return J(z,ae,b);(ae>0&&b.limit>=b.stop||ae<0&&b.limit<=b.stop)&&te("Invalid bracket geometry");let le=J(z,ae,{limit:b.limit}),pe=J(z,ae,{stop:b.stop});return le?.atOpen?le:pe?.atOpen?pe:(le&&pe&&te("Ambiguous same-bar stop and limit"),le??pe)}function ie(){for(let[z,b]of Se)E(b.from)||Se.delete(z)}function j(z,b,ae,le,pe=null){if((!Number.isFinite(le)||le<=0)&&te("Invalid simulated exit price"),pe!==null){let X=b;for(let Z of D){if(X<=1e-10)break;Z.entry_id!==pe&&te("Bracket conflicts with FIFO allocation"),X-=Math.abs(Z.size)}}for(let X=0;X<D.length&&b>1e-10;){let Z=D[X],he=Math.min(b,Math.abs(Z.size)),G=Math.sign(Z.size),de=(Z.entry_price+le)*he*A,ge=(le-Z.entry_price)*he*G-de;Me.push({...Z,size:he*G,exit_id:ae,exit_time:z.openTime,exit_price:le,commission:de,profit:ge}),Y+=ge,b-=he,Math.abs(Z.size)-he<1e-10?D.splice(X,1):(Z.size-=he*G,X++)}ie()}function ee(z,b,ae){(!Number.isFinite(ae)||ae<=0)&&te("Invalid simulated entry price"),me()&&me()!==b.direction&&j(z,k(),b.id,ae),D.length>=O.pyramiding&&te("Concurrent pending orders exceed pyramiding limit");let le=(k()+b.qty)*ae,pe=D.reduce((X,Z)=>X+(ae-Z.entry_price)*Z.size-Math.abs(Z.size)*Z.entry_price*A,0);le+b.qty*ae*A>O.initialCapital+Y+pe&&te("Insufficient simulated capital"),D.push({entry_id:b.id,entry_time:z.openTime,entry_price:ae,size:b.qty*b.direction})}for(let z=0;z<f.length;z++){let b=f[z],ae=[];if(be){let X=be;be=null;let Z=X.type==="close_all"?k():E(X.id),he=Math.min(Z,X.qty??Z*(X.qty_percent??100)/100);he>0&&ae.push({o:X,price:b.open-me()*v,atOpen:!0,qty:he})}for(let X of ne.values()){let Z=L(b,X);Z&&ae.push({o:X,...Z})}for(let X of Se.values())if(E(X.from)){let Z=H(b,X);Z&&ae.push({o:X,...Z,qty:E(X.from)})}if(ae.length>1&&te("Ambiguous concurrent conditional fills"),ae.length){let{o:X,price:Z,qty:he}=ae[0];X.type==="entry"?(ee(b,X,Z),ne.delete(X.id)):(j(b,he,X.id??"close_all",Z,X.type==="exit"?X.from:null),X.type==="exit"&&Se.delete(X.id))}let le=e.filter((X,Z)=>t[Z][z]===1);if(le.length>1&&te("Ambiguous simultaneous signals"),!le.length)continue;let pe=l(le[0],z);pe.type==="cancel_all"?(ne.clear(),Se.clear(),be=null):pe.type==="cancel"?(ne.delete(pe.id),Se.delete(pe.id),be?.id===pe.id&&(be=null)):pe.type==="entry"?(me()!==pe.direction||D.length<O.pyramiding)&&ne.set(pe.id,{...pe,activated:!1}):pe.type==="exit"&&E(pe.from)?([...Se.values()].some(X=>X.id!==pe.id&&X.from===pe.from)&&te("Overlapping exit reservations unsupported"),Se.set(pe.id,pe)):(pe.type==="close"&&E(pe.id)||pe.type==="close_all"&&D.length)&&(Se.size&&te("Market close with active bracket is unsupported"),be=pe)}return{version:W,plots:[],compatibility:"mit_advanced_conditional_multi_entry_subset",externalParity:"unverified",strategy:{engine:"PolyEase independent MIT conditional multi-entry subset",trades:Me,openTrades:D,pending:[...ne.values(),...Se.values(),...be?[be]:[]],netProfit:Y,positionSize:D.reduce((z,b)=>z+b.size,0),configuration:O,limitations:["Next-bar activation; bounded pending IDs, conditional entry and bracket exits","Conflicting intrabar fills, FIFO conflicts and overlapping reservations rejected","No real orders or external parity"]}}}var bn={1:1,5:5,15:15,30:30,60:60,240:240,"1D":1440};function $t(e,{allowSameSymbolContexts:t=!1,allowObservedUpdates:l=!1,allowWeekly:f=!1,workspaceHistory:O=!1,historicalLibraries:v=!1,externalContext:A=!1}={}){let W=f?{...bn,"1W":10080}:bn,D=O?16777216:v?2*1024*1024:524288,Me=O?2e4:2e3;if(typeof e!="string"||e.length>D||new TextEncoder().encode(e).length>D)throw Error(O?"OHLCV workspace data exceeds 16 MiB":"OHLCV file exceeds 512 KiB");let ne=JSON.parse(e);if(ne?.updates!==void 0&&!l)throw Error("Recorded updates require observed replay mode");let{datasetId:Se,source:Y,symbol:be,timeframe:me,rows:k,tickSize:E,contexts:J,economicContexts:L=[],libraries:H=[]}=ne??{};if(!Array.isArray(L)||L.length>4)throw Error("Invalid economic contexts");let ie=new Set;for(let Z of L){if(!Z||!Object.hasOwn(Tt,Z.field)||ie.has(Z.field)||!Array.isArray(Z.points)||Z.points.length>5e3)throw Error("Invalid economic context");ie.add(Z.field);let he=-1;for(let G of Z.points){if(!G||!Number.isSafeInteger(G.availableAt)||G.availableAt<=he||G.availableAt>Date.now()||!/^\d{4}-(0[1-9]|1[0-2])$/.test(G.period)||G.period>new Date(G.availableAt).toISOString().slice(0,7)||!["preliminary","missing",null].includes(G.status)||!Jt(Z.field,G.value,G.status))throw Error("Invalid economic observation");he=G.availableAt}}if(!Pt(H,{historical:v}))throw Error("Invalid Pine library source pack");for(let Z of[Se,Y,be])if(typeof Z!="string"||Z.length>120||!Z.trim()||/[\u0000-\u001f\u007f]/.test(Z))throw Error("Invalid dataset identity");let j=A&&It(be)&&Y===Zt&&me==="1D",ee=j||rt(be)&&!Lt(be)&&Y===Yt&&["1D","1W","1M"].includes(me);if(rt(be)&&!ee)throw Error("Invalid financial Pine source or period");let z=ee?{...W,"1W":10080,"1M":44640}:W;if(typeof me!="string"||!Object.hasOwn(z,me))throw Error("Unsupported Pine dataset timeframe");if(!Array.isArray(k)||!k.length)throw Error("Pine dataset has no candle rows");if(k.length>Me)throw Error("Pine dataset row count exceeds limit");if(E!==void 0&&(!Number.isFinite(E)||E<1e-8||E>1e6))throw Error("Invalid tickSize");let b=z[me]*6e4,ae=ee?Mt(b):null;if(me==="1W"&&k.some(Z=>(Z.timestamp-3456e5)%b!==0))throw Error("Weekly candles must open Monday UTC");let le,pe=k.map(Z=>{let{timestamp:he,open:G,high:de,low:ge,close:ye,volume:ve}=Z??{};if(!Number.isSafeInteger(he)||he<0||he+b>864e13||(ee?Nt(he,ae)!==he||le!==void 0&&he<=le||ve!==null:le!==void 0&&he!==le+b)||(j?ye!==null&&!Number.isFinite(ye)||G!==void 0||de!==void 0||ge!==void 0:![G,de,ge,ye].every(Number.isFinite)||de<Math.max(G,ye,ge)||ge>Math.min(G,ye))||!ee&&!Number.isFinite(ve)||ve<0)throw Error("Invalid or discontinuous OHLCV");return le=he,{openTime:he,open:j?NaN:G,high:j?NaN:de,low:j?NaN:ge,close:j&&ye===null?NaN:ye,volume:ee?NaN:ve,...ee?{endExclusive:Ct(he,ae)}:{}}}),X=[];if(J!==void 0){if(!Array.isArray(J)||J.length>4)throw Error("Up to four explicit external contexts supported");let Z=new Set;for(let he of J){if(!he||Object.hasOwn(he,"contexts")||Object.hasOwn(he,"libraries")||Object.hasOwn(he,"economicContexts"))throw Error("Nested external contexts unsupported");let G=$t(JSON.stringify(he),{allowWeekly:f,workspaceHistory:O,externalContext:!0}),de=JSON.stringify([G.identity.symbol,G.identity.timeframe]);if(Z.has(de)||G.identity.symbol===be&&(!(ee&&G.reference&&G.identity.timeframe!==me)&&!t&&G.interval>=b||G.interval===b))throw Error("Duplicate or non-lower same-symbol external context");Z.add(de),X.push({symbol:G.identity.symbol,reference:G.reference,scalar:G.scalar,interval:G.interval,candles:G.candles,identity:G.identity})}}return{identity:{datasetId:Se,source:Y,symbol:be,timeframe:me,...E===void 0?{}:{tickSize:E},...X.length?{contexts:X.map(Z=>Z.identity)}:{}},candles:pe,contexts:X,economicContexts:L,libraries:H,reference:ee,scalar:j,interval:b}}var Cr=async e=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e))),t=>t.toString(16).padStart(2,"0")).join("");async function Mr({source:e,dataset:t,mode:l,workspaceHistory:f=!1},O=()=>{}){if(l!==void 0&&!["indicator","alert-replay","strategy","advanced-strategy"].includes(l))return{parse:"not run",execution:"unavailable",error:"Unsupported Pine execution mode."};let v;try{v=$t(t,{workspaceHistory:f===!0,allowWeekly:l===void 0||l==="indicator"})}catch(A){return{parse:"not run",execution:"not run",stage:"data",error:String(A.message).slice(0,500)}}try{if((v.reference||v.contexts.some(D=>D.reference)||v.economicContexts.length)&&l!=="indicator"&&l!==void 0)throw Error("Financial history supports standard indicators only");let A={interval:v.interval,tickSize:v.identity.tickSize,alertReplay:l==="alert-replay",advanced:l==="advanced-strategy",contexts:v.contexts,economicContexts:v.economicContexts,symbol:v.identity.symbol,libraries:v.libraries,workspaceHistory:f===!0},W=["strategy","advanced-strategy"].includes(l)?yn(e,v.candles,A):ut(e,v.candles,A);return O(),{...W,parse:"passed",execution:"passed",data:{...v.identity,sha256:await Cr(t),rows:v.candles.length,firstOpen:v.candles[0].openTime,lastOpen:v.candles.at(-1).openTime}}}catch(A){return{parse:"failed",execution:"not run",error:String(A.message).slice(0,500)}}}if(typeof DedicatedWorkerGlobalScope<"u"&&globalThis instanceof DedicatedWorkerGlobalScope){for(let e of["fetch","XMLHttpRequest","WebSocket","WebSocketStream","EventSource","WebTransport","RTCPeerConnection","webkitRTCPeerConnection","importScripts","Worker","SharedWorker","BroadcastChannel","indexedDB","caches"])Object.defineProperty(globalThis,e,{value:void 0,writable:!1,configurable:!1});globalThis.addEventListener("message",async({data:e,ports:[t]})=>{if(t){t.postMessage({type:"loaded"});try{let l=await Mr(e,()=>t.postMessage({type:"parsed"}));t.postMessage({type:"result",result:l})}finally{t.close()}}},{once:!0})}export{$t as parseMitDataset,Mr as runMitIndicator};
