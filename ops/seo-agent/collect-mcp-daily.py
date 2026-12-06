#!/usr/bin/env python3
"""Aggregate only existing fixed MCP classifications, never caller IDs/arguments."""
import collections,datetime as dt,json,subprocess,sys
UTC=dt.timezone.utc
now=dt.datetime.now(UTC);end=now.replace(hour=0,minute=0,second=0,microsecond=0);start=end-dt.timedelta(days=2)
days={ (start+dt.timedelta(days=i)).date().isoformat(): {'requests':collections.Counter(),'http400':collections.Counter(),'tools':collections.Counter(),'toolErrors':collections.Counter()} for i in range(2) }
cmd=['journalctl','-u','charts-public-mcp.service','--since',start.strftime('%Y-%m-%d %H:%M:%S UTC'),'--until',end.strftime('%Y-%m-%d %H:%M:%S UTC'),'--no-pager','-o','json']
p=subprocess.Popen(cmd,stdout=subprocess.PIPE,text=True);observed=collections.Counter()
protocols={'2025-03-26','2025-06-18','2025-11-25','2026-07-28'}
methods={'initialize','ping','tools/list','tools/call','notifications/initialized','subscriptions/listen','other','unparsed'}
for line in p.stdout:
 try:
  r=json.loads(line);x=json.loads(r['MESSAGE']);date=dt.datetime.fromtimestamp(int(r['__REALTIME_TIMESTAMP'])/1e6,UTC).date().isoformat();d=days.get(date)
  if d is None:continue
  if x.get('event')=='mcp_request':
   method=x.get('method') if x.get('method') in methods else 'other';status=x.get('status');observed[date]+=1
   if not isinstance(status,int):continue
   d['requests'][f'{method}:{status}']+=1
   if status==400:
    protocol=x.get('protocol') if x.get('protocol') in protocols else 'other'
    known={'header_body_mismatch','invalid_params','invalid_request','method_not_found','parse_error','unsupported_protocol','not_initialized','missing_session','other'}
    error=x.get('errorClass');error=error if error in known else 'unclassified_legacy'
    d['http400'][method+' / '+protocol+' / '+error]+=1
  elif x.get('event')=='mcp_tool':
   result=x.get('outcome');d['tools']['ok' if result=='ok' else 'error']+=1
   if result!='ok':
    # Fixed server-side outcomes only, never raw exception or input data.
    known={'unknown_tool','invalid_topic','invalid_input','unknown_indicator','invalid_search','invalid_catalog','invalid_market','unsupported_financial_period','financial_reference','invalid_indicator_params','invalid_candles','incomplete_candles','missing_required_data','insufficient_history','no_finite_output','invalid_data_access','internal_error','tool_error'}
    d['toolErrors'][result if result in known else 'other']+=1
 except (ValueError,KeyError,TypeError):continue
if p.wait()!=0:sys.exit('journal unavailable')
print(json.dumps({'schema':'charts.mcp.daily.v1','retrievedAt':now.isoformat(),'days':[{'date':k,'observedRequests':observed[k],**v} for k,v in days.items()],'definition':'service journal observations; not unique or verified external agents; ingress rejections may not reach service'},separators=(',',':')))
