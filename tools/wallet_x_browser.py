"""Mac mini manual-review publishing workflow using Chrome's native UI.

prepare CONTENT: reserve the daily item, transfer its verified image, open a
composer and attach it. Confirm only after reviewing the composer.
send CONTENT: explicitly approve the prepared post, click once, verify the
original post and attached image, then record the daily ID on the VPS.
record CONTENT: verify an already posted item without sending again.
"""
import argparse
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
 return subprocess.run(args,input=stdin,text=True,check=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE).stdout.strip()
def remote(*args):return json.loads(run(['ssh','-o','BatchMode=yes',HOST,'python3',REMOTE,*args]))
def ax(action,text=''):return run(['swift',str(ROOT/'wallet_x_browser.swift'),action,text])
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
 subprocess.run(['scp','-q',HOST+':'+a['image'],str(image)],check=True)
 if hashlib.sha256(image.read_bytes()).hexdigest()!=a['image_sha256']:raise RuntimeError('IMAGE_HASH_MISMATCH')
 a['local_image']=str(image);(STATE/(cid+'.json')).write_text(json.dumps(a,indent=2))
 open_tab('https://x.com/intent/tweet?'+urllib.parse.urlencode({'text':a['text']}))
 wait(lambda:ax('upload',a['text']))
 apple('tell application "System Events" to tell process "Google Chrome"\n if not (exists sheet 1 of front window) then error "No file chooser"\n keystroke "g" using {command down,shift down}\n delay 0.5\n keystroke '+json.dumps(str(image))+'\n key code 36\n delay 0.7\n key code 36\nend tell')
 wait(lambda:ax('verify',a['text']))
 print('READY_FOR_OPERATOR_CONFIRMATION',cid)
def record(cid,send=False):
 a=json.loads((STATE/(cid+'.json')).read_text())
 if send:
  ax('verify',a['text'])
  ax('post',a['text'])
 # Never retry a click if the original URL is not yet verified.
 url=wait(lambda:ax('receipt',a['text']),40)
 if not re.fullmatch(r'https://x\.com/polyease/status/\d+',url):raise RuntimeError('INVALID_POST_URL')
 receipt=remote('confirm',cid,url)
 print(json.dumps({'content':receipt['content'],'status':receipt['status'],'post_url':receipt['post_url']},ensure_ascii=False))
def main():
 p=argparse.ArgumentParser();p.add_argument('op',choices=['prepare','send','record']);p.add_argument('content');a=p.parse_args()
 if not ID.fullmatch(a.content):raise ValueError('INVALID_CONTENT_ID')
 if a.op=='prepare':prepare(a.content)
 else:record(a.content,a.op=='send')
if __name__=='__main__':main()
