export const dependencyErrors=Object.freeze(['missing_library','missing_export','missing_market','missing_history','missing_metadata','missing_data_source','unsupported_function','unsupported_parameter','dataset_limit'])
export function dependencyError(error){
 const s=String(error?.message??error??'')
 if(/library .*export .*not in the built-in supported subset|unknown library export|library .*has source in registry but exceeds current runtime compatibility limits/i.test(s))return 'missing_export'
 if(/library .*has no source|missing library source|missing Pine library/i.test(s))return 'missing_library'
 if(/tickSize|tick grid|minimum price increment|lot or point-value builtins/i.test(s))return 'missing_metadata'
 if(/Pine context unavailable:|Missing verified market context|unknown market/i.test(s))return 'missing_market'
 if(/request\.(?:financial|economic|currency_rate|earnings|dividends|splits|seed|footprint)|missing special data/i.test(s))return 'missing_data_source'
 if(/(?:dataset|input).*(?:limit|size|exceeds)|row count|512 KiB|16 MiB/i.test(s))return 'dataset_limit'
 if(/Missing exact observed context|Missing continuous candle|Missing closed candle|no historical|no matching elapsed|无历史行情|尚无已结束|history.*(?:missing|unavailable)|Unaligned context bars/i.test(s))return 'missing_history'
 if(/unsupported.*(?:option|parameter|argument)|unknown.*parameter/i.test(s))return 'unsupported_parameter'
 if(/unknown (?:function|method)|unsupported.*(?:function|builtin)|Resin semantic warnings/i.test(s))return 'unsupported_function'
 return null
}
// Only stable category enums and known public namespace function identifiers
// may be used for diagnostics; private library IDs and market names stay local.
export const publicDependencyName=(name)=>/^(?:ta|math|array|matrix|map|request|input|strategy|line|label|box|table|polyline|timeframe|syminfo)\.[A-Za-z_][A-Za-z0-9_]{0,63}$/.test(name)?name:null
