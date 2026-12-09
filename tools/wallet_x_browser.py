"""Mac mini manual-review publishing workflow using Chrome's native UI.

prepare CONTENT: reserve the daily item, transfer its verified image, open a
composer and attach it. Confirm only after reviewing the composer.
send CONTENT: explicitly approve the prepared post, click once, verify the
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
HOST='root@VPS_HOST'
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
 apple('tell application "Google Chrome"\n activate\n tell front window to make new tab with properties {URL:'+json.dumps(url)+'}\nend tell')
def wait(fn,seconds=25):
 end=time.monotonic()+seconds
 while time.monotonic()<end:
  try:return fn()
  except subprocess.CalledProcessError:time.sleep(1)
 raise RuntimeError('UI_VERIFICATION_TIMEOUT')
def prepare(cid):
 STATE.mkdir(parents=True,exist_ok=True,mode=0o700)
 open_tab('https://x.com/home');wait(lambda:ax('account'))
 a=remote('start',cid)
 image=STATE/(cid+'.png')
 subprocess.run(['scp','-q','-o','BatchMode=yes','-o','ConnectTimeout=8',HOST+':'+a['image'],str(image)],check=True,timeout=60)
 if hashlib.sha256(image.read_bytes()).hexdigest()!=a['image_sha256']:raise RuntimeError('IMAGE_HASH_MISMATCH')
 a['local_image']=str(image);(STATE/(cid+'.json')).write_text(json.dumps(a,indent=2))
 open_tab('https://x.com/intent/tweet?'+urllib.parse.urlencode({'text':a['text']}))
 wait(lambda:ax('upload',a['text']))
 apple('tell application "System Events" to tell process "Google Chrome"\n if not (exists sheet 1 of front window) then error "No file chooser"\n keystroke "g" using {command down,shift down}\n delay 0.5\n keystroke '+json.dumps(str(image))+'\n key code 36\n delay 0.7\n key code 36\nend tell')
 wait(lambda:ax('verify',a['text']))
 remote('ready',cid)
 print('READY_FOR_OPERATOR_CONFIRMATION',cid)
def record(cid,send=False):
 a=json.loads((STATE/(cid+'.json')).read_text())
 if send:
  ax('verify',a['text'])
  remote('begin-send',cid)
  ax('post',a['text'])
 # Never retry a click if the original URL is not yet verified.
 url=wait(lambda:ax('receipt',a['text']),40)
 if not re.fullmatch(r'https://x\.com/polyease/status/\d+',url):raise RuntimeError('INVALID_POST_URL')
 receipt=remote('confirm',cid,url)
 print(json.dumps({'content':receipt['content'],'status':receipt['status'],'post_url':receipt['post_url']},ensure_ascii=False))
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
 q=remote('queue')
 action,item=next_action(q)
 cid=item['content'] if item else ''
 print(q['date'],action,cid,flush=True)
 if check_only:return
 if action in ('AWAITING_CONFIRMATION','SUBMITTING'):
  # Only reconcile a visible, positively identified real post. The scheduled
  # job never presses Post or tries a second click on an uncertain attempt.
  text=item['x_text']
  if inspect('verify',text):print('WAITING_FOR_OPERATOR',cid);return
  url=inspect('receipt',text)
  if not url:print('WAITING_FOR_RECEIPT_REVIEW',cid);return
  if not re.fullmatch(r'https://x\.com/polyease/status/\d+',url):raise RuntimeError('INVALID_POST_URL')
  remote('confirm',cid,url)
  print('RECONCILED',cid,url)
  return
 if action=='PREPARING':
  # PREPARING cannot have been submitted by this workflow. If its image
  # is already attached, preserve that composer; otherwise resume on demand.
  if inspect('verify',item['x_text']):
   local=STATE/(cid+'.json')
   if not local.is_file():raise RuntimeError('LOCAL_PACKAGE_MISSING')
   a=json.loads(local.read_text())
   if a['text']!=item['x_text'] or hashlib.sha256((STATE/(cid+'.png')).read_bytes()).hexdigest()!=a['image_sha256']:raise RuntimeError('LOCAL_PACKAGE_MISMATCH')
   remote('ready',cid);print('READY_FOR_OPERATOR_CONFIRMATION',cid);return
  prepare(cid);return
 if action=='PREPARE':
  # The generator runs at 15:30 UTC; do not publish tomorrow's early manual
  # preview or prepare new drafts before the scheduled morning run.
  now=dt.datetime.now(dt.timezone.utc)
  if now.hour*60+now.minute<15*60+40:
   print('WAITING_FOR_DAILY_GENERATION');return
  ax('permission')
  prepare(cid)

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
