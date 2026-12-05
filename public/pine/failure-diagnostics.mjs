import {engineMessages} from './engine-messages.mjs'
// Only fixed diagnostic codes leave the browser. Never send raw error text,
// script, dataset, symbol, identifiers, parameters or arbitrary stack frames.
const patterns=[
 // The script-provided halt message is arbitrary text, never a classifier.
 ['runtime_script_error',/^PineScript runtime error:/i],
 ['worker_load_timeout',/five-second deadline|timed out|timeout|deadline/i,'load'],
 ['worker_run_timeout',/five-second deadline|timed out|timeout|deadline/i,'run'],
 ['worker_transport',/isolated Pine Worker could not complete|worker.*(?:unavailable|failed|terminated)|transport lost/i],
 ['library_source_missing',/library .*has no source|missing library source|missing Pine library/i],
 ['library_export_missing',/library .*export .*not in the built-in supported subset|unknown library export/i],
 ['library_compatibility',/library .*has source in registry but exceeds current runtime compatibility limits/i],
 ['library_pack_invalid',/invalid Pine library source pack|invalid Pine import|duplicate Pine library alias/i],
 ['library_pack_limit',/Pine library source pack limit/i],
 ['tick_size_required',/explicit tickSize required/i],
 ['tick_grid_invalid',/reciprocal-integer tick grid|invalid tickSize/i],
 ['symbol_grid_unsupported',/symbol grid builtins are not enabled|unsupported Resin price grid|lot or point-value builtins/i],
 ['context_market_missing',/Pine context unavailable|missing verified market context|unknown market/i],
 ['context_feed_disconnected',/connect market data before running external Pine contexts|connect native candle feed/i],
 ['context_bars_unaligned',/unaligned context bars/i],
 ['context_observed_missing',/missing exact observed context/i],
 ['context_limit',/up to four explicit external contexts|nested external contexts unsupported/i],
 ['context_selector_dynamic',/computed request selector|finite string domain|explicit outer context|nonliteral branch/i],
 ['context_selector_limit',/selector.*(?:limit|complexity)|request argument complexity limit/i],
 ['context_closed_candles_required',/Resin (?:history|context) requires elapsed|missing closed candle|尚无已结束/i],
 ['history_rate_limited',/^(?:(?:Financial data|Financial catalog|Economic timeline) )?HTTP 429$|^rate_limited$/i,'data'],
 ['history_http_unavailable',/^(?:(?:Financial data|Financial catalog|Economic timeline) )?HTTP (?:408|5[0-9]{2})$|^market_endpoint_unavailable$/i,'data'],
 ['history_http_rejected',/^(?:(?:Financial data|Financial catalog|Economic timeline) )?HTTP 4[0-9]{2}$/i,'data'],
 ['history_data_timeout',/timeout|timed out|deadline/i,'data'],
 ['history_network_failure',/^Failed to fetch$|^Load failed$|^NetworkError when attempting to fetch resource\.?$|^Network request failed$/i,'data'],
 ['history_response_invalid',/^invalid_info_response$/i,'data'],
 ['history_session_changed',/^Pine history session changed$/i,'data'],
 ['dataset_setting_invalid',/^Invalid Pine workspace parameters$/i,'data'],
 ['dataset_timeframe_unsupported',/^Unsupported Pine workspace timeframe$/i,'data'],
 ['history_gap',/missing continuous candle|invalid or discontinuous OHLCV/i],
 ['history_missing',/no historical|no matching elapsed|无(?:有效)?历史行情|無(?:有效)?歷史行情|history.*(?:missing|unavailable)/i],
 ['history_invalid',/invalid (?:closed )?history (?:data|range)/i],
 ['history_shared_unavailable',/shared historical data temporarily unavailable/i],
 ['chart_context_changed',/Pine chart context changed/i],
 ['dataset_16mib',/OHLCV workspace data exceeds 16 MiB/i],
 ['dataset_512kib',/512 KiB/i],
 ['dataset_worker_timeframe',/^Unsupported Pine dataset timeframe$/i],
 ['dataset_rows_missing',/^Pine dataset has no candle rows$/i],
 ['dataset_row_count',/invalid timeframe or row count|Pine dataset row count exceeds limit/i],
 ['dataset_identity',/invalid dataset identity/i],
 ['dataset_encoding',/UTF-8 JSON/i],
 ['dataset_weekly_alignment',/weekly candles must open Monday UTC/i],
 ['dataset_fixture_load',/could not load the local fixture/i],
 ['source_size',/invalid Pine source size|invalid input size/i],
 ['request_argument_missing',/missing required request argument/i],
 ['request_argument_duplicate',/duplicate request (?:argument|keyword)/i],
 ['request_option_unsupported',/unsupported positional request options/i],
 ['resin_keyword_arguments',/^keyword arguments .* are only supported in /i],
 ['special_financial',/request\.financial\b/i],
 ['special_economic',/request\.economic\b/i],
 ['special_currency_rate',/request\.currency_rate\b/i],
 ['special_corporate_actions',/request\.(?:earnings|dividends|splits)\b/i],
 ['special_seed',/request\.seed\b/i],
 ['special_footprint',/request\.footprint\b/i],
 ['plot_option_invalid',/invalid plot option/i],
 ['strategy_order_unsupported',/unsupported order statement/i],
 ['strategy_config_unsupported',/unsupported or duplicate strategy configuration/i],
 ['strategy_pyramiding',/pyramiding requires/i],
 ['integer_length_required',/length must be an integer/i],
 ['advanced_mode_required',/requires advanced/i],
 ['no_plots',/no supported plots/i],
 ['version_header',/Pine v5 or v6 required|Pine v5\/v6 required/i],
 ['standard_literal_required',/Literal (?:argument )?required|Numeric literal required/i],
 ['standard_program_limit',/^Invalid program$/],
 ['standard_declaration',/Only indicator declarations are supported|Unsupported strategy declaration|Unsupported indicator option/i],
 ['standard_subset',/Unsupported or invalid Pine subset syntax/i],
 ['standard_strategy_parse',/Strategy (?:block |condition |plot |variable )?parse mismatch/i],
 ['syntax_unexpected_character',/unexpected character|unrecognized character/i],
 ['syntax_indentation',/expected an indented block|unexpected indented block|indentation error/i],
 // Fixed parser-token categories, not inferred user source or root cause.
 // Keep the old catch-all for existing clients and all other token errors.
 ['syntax_unexpected_newline',/^unexpected token NEWLINE\b|^unexpected NEWLINE\b.*after the end of a statement/i],
 ['syntax_unexpected_annotation',/^unexpected token ANNOTATION\b|^unexpected ANNOTATION\b.*after the end of a statement/i],
 ['syntax_keyword_argument',/^expected RPAREN to close call arguments, got ASSIGN\b/i],
 ['syntax_unclosed_parenthesis',/^expected RPAREN to close (?:call arguments|parenthesized expression), got (?:EOF|NEWLINE|DEDENT)\b/i],
 ['syntax_unexpected_reassignment',/^unexpected (?:token )?WALRUS\b/i],
 ['syntax_unexpected_compound_assignment',/^unexpected (?:token )?(?:PLUS_ASSIGN|MINUS_ASSIGN|STAR_ASSIGN|SLASH_ASSIGN|PERCENT_ASSIGN)\b/i],
 ['syntax_unexpected_assignment',/^unexpected token (?:ASSIGN|WALRUS|PLUS_ASSIGN|MINUS_ASSIGN|STAR_ASSIGN|SLASH_ASSIGN|PERCENT_ASSIGN)\b|^unexpected (?:ASSIGN|WALRUS|PLUS_ASSIGN|MINUS_ASSIGN|STAR_ASSIGN|SLASH_ASSIGN|PERCENT_ASSIGN)\b.*after the end of a statement/i],
 ['syntax_unexpected_string',/^unexpected token STRING\b|^unexpected STRING\b[\s\S]*after the end of a statement|^expected [A-Z_]+ to close [^\n]*, got STRING\b/i],
 ['syntax_unexpected_token',/unexpected token|unexpected [A-Z_]+ .*after the end of a statement|expected [A-Z_]+ to close/i],
 ['syntax_unknown_argument',/unknown argument name/i],
 ['resin_semantics_unsupported',/is only supported at|only support |\[signature\]|resin does not know|can only be used on an already-declared/i],
 ['syntax_tuple_arity',/^tuple destructure arity mismatch: \d+ targets, function returns \d+/i],
 ['syntax_unknown_identifier',/unknown identifier|undefined argument|argument name not found|enum member not found/i],
 ['unsupported_function',/unknown (?:function|method)|unsupported.*(?:function|builtin)|Resin semantic warnings/i],
 ['unsupported_parameter',/unsupported.*(?:option|parameter|argument)|unknown.*parameter/i],
 ['resin_output_limit',/Resin output limit|incremental result limit/i],
 ['resin_result_invalid',/invalid Resin result identity|invalid incremental result/i],
 ['retained_cursor_mismatch',/retained Pine cursor mismatch|retained Pine update count mismatch/i],
 ['retained_continuity',/incremental bar continuity|incremental trade duplicate/i],
 ['runtime_type_error',/cannot read propert|is not a function|cannot convert|typeerror/i],
 ['runtime_reference_error',/referenceerror|is not defined/i],
 ['runtime_range_error',/rangeerror|maximum call stack|out of bounds/i],
 ['runtime_memory_limit',/out of memory|memory limit/i]
]
// Fixed preflight reasons from pineSourceProblem; never derived from text.
const preflightReasons=['folded_copy','legacy_study','no_declaration','library','legacy_version','missing_version','strategy_mode','indicator_mode','live_lookahead']
const fallbacks=['unclassified','preflight_version','preflight_mode','preflight_other',...preflightReasons.map(r=>'preflight_'+r),'worker_load_timeout','worker_run_timeout','worker_transport']
const stages=['preflight','data','load','run','render','unknown']
const surfaces=['workspace','lab']
// Exact engine constant, else the longest fixed prefix (engine text followed
// by runtime detail such as a line number or a market name).
const engineEntries=Object.entries(engineMessages).map(([code,text])=>[code,text.endsWith('\u2026')?text.slice(0,-1):text]).sort((a,b)=>b[1].length-a[1].length)
function engineMessageCode(raw){
 const text=raw.trim()
 return engineEntries.find(([,t])=>t===text)?.[0]??engineEntries.find(([,t])=>t.length>=10&&text.startsWith(t))?.[0]??null
}
const reasons=new Set([...patterns.map(([code])=>code),...fallbacks,...Object.keys(engineMessages)])
export function failureDiagnostic(error,{execution,stage,surface,category,preflight}={}){
 const raw=String(error?.message??error??'').slice(0,4096)
 stage=stages.includes(error?.pineStage)?error.pineStage:stages.includes(stage)?stage:'unknown'
 let reason='unclassified'
 if(stage==='data'&&['dataset_timeframe_unsupported','dataset_setting_invalid'].includes(error?.pineReason))reason=error.pineReason
 else if(stage==='preflight'&&preflightReasons.includes(preflight))reason='preflight_'+preflight
 else if(stage==='preflight'&&['version','mode'].includes(category))reason='preflight_'+category
 else if(execution==='timed out')reason=stage==='load'?'worker_load_timeout':'worker_run_timeout'
 else if(execution==='unavailable')reason='worker_transport'
 else reason=patterns.find(([,pattern,only])=>(!only||only===stage)&&pattern.test(raw))?.[0]??engineMessageCode(raw)??(stage==='preflight'?'preflight_other':'unclassified')
 return {reason,stage,surface:surfaces.includes(surface)?surface:'workspace'}
}
export function validFailureDiagnostic(d){
 return !!d&&typeof d==='object'&&!Array.isArray(d)&&Object.keys(d).length===3&&Object.hasOwn(d,'reason')&&Object.hasOwn(d,'stage')&&Object.hasOwn(d,'surface')&&reasons.has(d.reason)&&stages.includes(d.stage)&&surfaces.includes(d.surface)
}
