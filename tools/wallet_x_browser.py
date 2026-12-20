"""Mac mini authorized daily publishing workflow using Chrome's native UI.

prepare CONTENT: reserve the daily item, transfer its verified image, open a
composer and attach it.
send CONTENT: submit the verified prepared post once, verify the
original post and attached image, then record the daily ID on the VPS.
record CONTENT: verify an already posted item without sending again.
"""
import argparse
import datetime as dt
import fcntl
import hashlib
import json
import os
import pathlib
import re
import subprocess
import time
import urllib.parse

ROOT=pathlib.Path(__file__).resolve().parent
# SSH target of the VPS: $CHATS_VPS_SSH or ~/.config/polyease/chats-vps-ssh (kept out of the repository).
HOST=os.environ.get('CHATS_VPS_SSH') or (pathlib.Path.home()/'.config/polyease/chats-vps-ssh').read_text().strip()
REMOTE='/srv/charts-polyease/tools/wallet_x_publication.py'
STATE=pathlib.Path.home()/'.local/share/polyease/chats-editorial-x'
ID=re.compile(r'^\d{8}_[a-f0-9]{12}$')
def run(args,stdin=None):
 return subprocess.run(args,input=stdin,text=True,check=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=60).stdout.strip()
def remote(*args):return json.loads(run(['ssh','-o','BatchMode=yes','-o','ConnectTimeout=8',HOST,'python3',REMOTE,*args]))
def ax(action,text=''):
 helper=os.environ.get('CHATS_EDITORIAL_AX_HELPER')
 return run(([helper] if helper else ['swift',str(ROOT/'wallet_x_browser.swift')])+[action,text])
def apple(script):return run(['osascript','-'],script)
def open_tab(url):
 out=apple('tell application "Google Chrome"\n activate\n tell front window\n set t to make new tab with properties {URL:'+json.dumps(url)+'}\n set active tab index to (count of tabs)\n return id of t\n end tell\nend tell')
 if not out.isdecimal():raise RuntimeError('INVALID_TAB_ID')
 return int(out)

def tabs():
 out=apple('tell application "Google Chrome"\n set r to ""\n repeat with w in windows\n repeat with t in tabs of w\n set r to r & (id of t as text) & (ASCII character 9) & (URL of t) & linefeed\n end repeat\n end repeat\n return r\nend tell')
 return {int(i):u for line in out.splitlines() if '\t' in line for i,u in [line.split('\t',1)] if i.isdecimal()}

def tab_action(tid,action,url=None):
 if type(tid)!=int or tid<=0:raise RuntimeError('INVALID_TAB_ID')
 if action=='activate':cmd='set active tab index of w to n\n set index of w to 1\n activate'
 elif action=='navigate':cmd='set URL of t to '+json.dumps(url)+'\n set active tab index of w to n\n set index of w to 1\n activate'
 elif action=='close':cmd='close t'
 else:raise ValueError('INVALID_TAB_ACTION')
 return apple('tell application "Google Chrome"\n repeat with w in windows\n repeat with n from 1 to count of tabs of w\n set t to tab n of w\n if (id of t as text) is '+json.dumps(str(tid))+' then\n '+cmd+'\n return "OK"\n end if\n end repeat\n end repeat\n return "MISSING"\nend tell')=='OK'

def path(cid):return STATE/(cid+'.json')
def save(a):
 p=path(a['content']);tmp=p.with_suffix('.tmp')
 with tmp.open('w') as f:json.dump(a,f,indent=2);f.flush();os.fsync(f.fileno())
 os.replace(tmp,p)
def load(cid):return json.loads(path(cid).read_text())
def exact_intent(url,text):
 u=urllib.parse.urlparse(url)
 return u.scheme=='https' and u.netloc=='x.com' and u.path in ('/intent/tweet','/intent/post') and urllib.parse.parse_qs(u.query).get('text')==[text]
def owned_url(url,a,receipt=None):
 return exact_intent(url,a['text']) or url in ('https://x.com/home','https://x.com/polyease','https://x.com/compose/post') or bool(receipt and url==receipt)
def owned_tab(a):
 current=tabs()
 tid=a.get('tab_id')
 if tid in current and (owned_url(current[tid],a,a.get('post_url')) or a.get('submitting') and re.fullmatch(r'https://x\.com/polyease/status/\d+',current[tid])):return tid
 # Existing drafts from the previous workflow have no stored ID. Adopt only
 # an exact, unique intent URL matching this immutable local package.
 matches=[i for i,u in current.items() if exact_intent(u,a['text'])]
 if len(matches)==1:
  a['tab_id']=matches[0];save(a);return matches[0]
 return None
def focus(a):
 tid=owned_tab(a)
 return tid is not None and tab_action(tid,'activate')
def navigate_owned(a,url):
 tid=owned_tab(a)
 if tid is not None and tab_action(tid,'navigate',url):return
 a['tab_id']=open_tab(url);save(a)
def close_owned(a,receipt):
 # Never close a generic X tab not recorded as belonging to this item.
 tid=a.get('tab_id')
 if tid is None:return
 current=tabs()
 if tid in current:
  if not owned_url(current[tid],a,receipt):print('TAB_CHANGED_NOT_CLOSED',tid);return
  if not tab_action(tid,'close'):raise RuntimeError('TAB_CLOSE_FAILED')
 a.pop('tab_id',None);a['post_url']=receipt;save(a)
 print('OWNED_TAB_CLOSED',a['content'],tid,flush=True)
def wait(fn,seconds=25):
 end=time.monotonic()+seconds
 last_reason="UNKNOWN"
 while time.monotonic()<end:
  try:return fn()
  except subprocess.CalledProcessError as e:
   last_reason=(e.stderr or "").strip() or str(e.returncode)
   time.sleep(1)
 raise RuntimeError('UI_VERIFICATION_TIMEOUT: '+last_reason[:120])
def verify_local(a):
 image=STATE/(a['content']+'.png')
 if not image.is_file() or hashlib.sha256(image.read_bytes()).hexdigest()!=a['image_sha256']:raise RuntimeError('IMAGE_HASH_MISMATCH')
 return image
def prepare(cid):
 STATE.mkdir(parents=True,exist_ok=True,mode=0o700)
 a=remote('start',cid)
 if path(cid).exists():
  old=load(cid)
  if old.get('text')==a['text'] and old.get('image_sha256')==a['image_sha256'] and 'tab_id' in old:a['tab_id']=old['tab_id']
 image=STATE/(cid+'.png')
 subprocess.run(['scp','-q','-o','BatchMode=yes','-o','ConnectTimeout=8',HOST+':'+a['image'],str(image)],check=True,timeout=60)
 verify_local(a)
 a['local_image']=str(image);save(a)
 if not (focus(a) and inspect('verify',a['text'])):
  navigate_owned(a,'https://x.com/home');wait(lambda:ax('account'))
  navigate_owned(a,'https://x.com/intent/tweet?'+urllib.parse.urlencode({'text':a['text']}))
  wait(lambda:ax('upload',a['text']))
  apple('tell application "System Events" to tell process "Google Chrome"\n if not (exists sheet 1 of front window) then error "No file chooser"\n keystroke "g" using {command down,shift down}\n delay 0.5\n keystroke '+json.dumps(str(image))+'\n key code 36\n delay 0.7\n key code 36\nend tell')
  wait(lambda:ax('verify',a['text']))
 remote('ready',cid)
 print('READY_FOR_OPERATOR_CONFIRMATION',cid,flush=True)
 return a
def finish_receipt(a,url):
 if not re.fullmatch(r'https://x\.com/polyease/status/\d+',url):raise RuntimeError('INVALID_POST_URL')
 receipt=remote('confirm',a['content'],url)
 a['post_url']=url;save(a)
 print(json.dumps({'content':receipt['content'],'status':receipt['status'],'post_url':receipt['post_url']},ensure_ascii=False),flush=True)
 close_owned(a,url)
 return receipt
def reconcile(a,after_send=False):
 if focus(a):
  if after_send:
   try:url=wait(lambda:ax('receipt',a['text']),15)
   except RuntimeError:url=None
  else:url=inspect('receipt',a['text'])
  if url:return finish_receipt(a,url)
 # Search the account profile in this item's own tab, never in another
 # user's tab. An uncertain submission is not clicked a second time.
 navigate_owned(a,'https://x.com/polyease')
 try:url=wait(lambda:ax('receipt',a['text']),20)
 except RuntimeError:
  print('WAITING_FOR_RECEIPT_REVIEW',a['content'],flush=True);return None
 return finish_receipt(a,url)
def record(cid,send=False):
 a=load(cid)
 verify_local(a)
 if send:
  if not focus(a):return reconcile(a)
  try:wait(lambda:ax('verify',a['text']),12)
  except RuntimeError:return reconcile(a)
  # Reserve the send durably BEFORE one click. Subsequent runs only reconcile.
  remote('begin-send',cid)
  a['submitting']=True;save(a)
  ax('post',a['text'])
  return reconcile(a,after_send=True)
 return reconcile(a)
def inspect(action,text):
 try:return ax(action,text)
 except subprocess.CalledProcessError as e:
  reason=(e.stderr or '').strip().splitlines()[-1:] or ['UNKNOWN_AX_ERROR']
  reason=reason[0]
  if reason in ('ACCESSIBILITY_PERMISSION_REQUIRED','CHROME_NOT_RUNNING','NO_CHROME_WINDOW'):
   raise RuntimeError(reason) from e
  if reason not in ('X_NOT_ACTIVE','COMPOSER_TEXT_MISMATCH','COMPOSER_ACCOUNT_MISMATCH','EXACTLY_ONE_IMAGE_REQUIRED','UNIQUE_POST_WITH_IMAGE_NOT_VERIFIED'):
   raise RuntimeError('AX_CHECK_FAILED: '+reason[:120]) from e
  print('AX_CHECK',action,reason,flush=True)
  return None
 except subprocess.TimeoutExpired as e:raise RuntimeError('AX_CHECK_TIMEOUT') from e

def next_action(q):
 # At most two reviewed posts per daily package. Never create a new draft
 # while an earlier delivery is awaiting verification.
 if len(q['pending'])>1:return ('MULTIPLE_PENDING_REVIEW_REQUIRED',None)
 if q['pending']:
  p=q['pending'][0]
  return (p['status'],p)
 if q['published']>=2:return ('DAILY_QUOTA_COMPLETE',None)
 for r in q['items']:
  if r['status']=='READY_FOR_REVIEW':return ('PREPARE',r)
 return ('NO_ELIGIBLE_PACKAGE_ITEM',None)

def daily(check_only=False):
 # One item per invocation, with the existing daily maximum of two.
 q=remote('queue')
 action,item=next_action(q)
 cid=item['content'] if item else ''
 print(q['date'],action,cid,flush=True)
 if check_only:return
 # Recover a confirmed receipt whose tab cleanup was interrupted.
 for p in STATE.glob('????????_????????????.json'):
  a=load(p.stem)
  if a.get('tab_id') is None:continue
  if a.get('post_url'):
   rows=q['items'] if p.stem.startswith(q['date'].replace('-','')) else remote('list',str(dt.datetime.strptime(p.stem[:8],'%Y%m%d').date()))
  elif p.stem.startswith(q['date'].replace('-','')):rows=q['items']
  else:continue
  for r in rows:
   if r['content']==p.stem and r['status']=='PUBLISHED' and r.get('post_url'):
    close_owned(a,r['post_url']);break
 if action=='SUBMITTING':
  if path(cid).exists():
   a=load(cid);a['submitting']=True;save(a)
  record(cid,False);return
 if action=='AWAITING_CONFIRMATION':
  record(cid,True);return
 if action=='PREPARING':
  prepare(cid);record(cid,True);return
 if action=='PREPARE':
  now=dt.datetime.now(dt.timezone.utc)
  if now.hour*60+now.minute<15*60+40:
   print('WAITING_FOR_DAILY_GENERATION');return
  ax('permission')
  prepare(cid);record(cid,True)

def main():
 p=argparse.ArgumentParser();p.add_argument('op',choices=['prepare','send','record','daily','check']);p.add_argument('content',nargs='?');a=p.parse_args()
 if a.op in ('daily','check'):
  if a.content:p.error('unexpected content')
 elif not a.content or not ID.fullmatch(a.content):p.error('INVALID_CONTENT_ID')
 STATE.mkdir(parents=True,exist_ok=True,mode=0o700)
 with (STATE/'.browser.lock').open('a') as lock:
  try:fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
  except BlockingIOError:print('BROWSER_JOB_ALREADY_RUNNING');return
  if a.op=='prepare':prepare(a.content)
  elif a.op in ('daily','check'):daily(a.op=='check')
  else:record(a.content,a.op=='send')
if __name__=='__main__':
 try:main()
 except subprocess.CalledProcessError as e:
  print('BROWSER_OR_REMOTE_COMMAND_FAILED',e.returncode,(e.stderr or '').strip()[:200],file=__import__('sys').stderr);raise SystemExit(1)
 except (RuntimeError,subprocess.TimeoutExpired) as e:
  print('EDITORIAL_WORKFLOW_FAILED',type(e).__name__,str(e)[:180],file=__import__('sys').stderr);raise SystemExit(1)
