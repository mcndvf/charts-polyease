"""Review and record actual X publication of the immutable daily editorial item.

No X API, no posting, no secrets. The operator confirms the real original post
after using the authorized browser. Pending attempts are never retried blindly.
"""
import argparse
import datetime as dt
import hashlib
import fcntl
import json
import os
import pathlib
import re
from wallet_weekly_report import write

ID=re.compile(r'^\d{8}_[a-f0-9]{12}$')
URL=re.compile(r'^https://x\.com/polyease/status/[0-9]+$')
def stamp():return dt.datetime.now(dt.timezone.utc).isoformat()

def load_item(root,cid):
    if not ID.fullmatch(cid):raise ValueError('INVALID_CONTENT_ID')
    day=dt.datetime.strptime(cid[:8],'%Y%m%d').date()
    data=json.loads((root/f'{day}.json').read_text())
    matches=[i for i in data['items'] if i['content']==cid]
    if data.get('package_version')!=1 or len(matches)!=1:raise ValueError('NOT_DAILY_PACKAGE')
    r=matches[0]
    if r['status']!='READY_FOR_REVIEW' or not r.get('image') or not r.get('x_text','').endswith(r['x_url']):raise ValueError('NOT_READY')
    expected='images/'+cid+'.png'
    if r['image']['path']!=expected:raise ValueError('INVALID_IMAGE_PATH')
    image=root/expected
    if hashlib.sha256(image.read_bytes()).hexdigest()!=r['image']['sha256']:raise ValueError('IMAGE_HASH_MISMATCH')
    return r,image

def start(root,receipts,cid):
    r,image=load_item(root,cid)
    pending=receipts/'attempts';pending.mkdir(parents=True,exist_ok=True,mode=0o700)
    path=pending/(cid+'.json')
    if (receipts/(cid+'.json')).exists():raise ValueError('ALREADY_PUBLISHED')
    if path.exists():
        a=json.loads(path.read_text())
        if a.get('status')!='PREPARING' or a.get('text')!=r['x_text'] or a.get('image_sha256')!=r['image']['sha256']:raise ValueError('ATTEMPT_REQUIRES_RECONCILIATION')
        return dict(**a,image=str(image))
    attempt=dict(content=cid,campaign=r['campaign'],text=r['x_text'],image_sha256=r['image']['sha256'],status='PREPARING',started_at=stamp())
    with path.open('x') as f:
        json.dump(attempt,f);f.flush();os.fsync(f.fileno())
    return dict(**attempt,image=str(image))

def transition(root,receipts,cid,op):
    r,_=load_item(root,cid)
    path=receipts/'attempts'/(cid+'.json')
    a=json.loads(path.read_text())
    if (receipts/(cid+'.json')).exists():raise ValueError('ALREADY_PUBLISHED')
    if a.get('text')!=r['x_text'] or a.get('image_sha256')!=r['image']['sha256']:raise ValueError('ATTEMPT_MISMATCH')
    previous,desired={'ready':('PREPARING','AWAITING_CONFIRMATION'),'begin-send':('AWAITING_CONFIRMATION','SUBMITTING'),'reprepare':('AWAITING_CONFIRMATION','PREPARING')}[op]
    if op=='ready' and a['status']==desired:return a
    if a['status']!=previous:raise ValueError('ATTEMPT_REQUIRES_RECONCILIATION')
    a={**a,'status':desired,'updated_at':stamp()}
    if op=='reprepare':
        a['reprepared_at']=a['updated_at']
        a['reprepare_reason']='operator reviewed original account; legacy draft missing and no submission reservation'
    write(path,json.dumps(a,indent=2)+'\n')
    return a

def confirm(root,receipts,cid,url):
    if not URL.fullmatch(url):raise ValueError('INVALID_X_POST_URL')
    r,image=load_item(root,cid)
    path=receipts/'attempts'/(cid+'.json')
    a=json.loads(path.read_text())
    target=receipts/(cid+'.json')
    if target.exists():
        existing=json.loads(target.read_text())
        if existing.get('post_url')==url and existing.get('content')==cid and existing.get('image_sha256')==r['image']['sha256'] and existing.get('text')==r['x_text']:return existing
        raise ValueError('ALREADY_PUBLISHED')
    if a.get('status') not in ('AWAITING_CONFIRMATION','SUBMITTING') or a.get('text')!=r['x_text'] or a.get('image_sha256')!=r['image']['sha256']:raise ValueError('ATTEMPT_MISMATCH')
    for f in receipts.glob('*.json'):
        if json.loads(f.read_text()).get('post_url')==url:raise ValueError('DUPLICATE_POST_URL')
    receipt=dict(**{k:v for k,v in a.items() if k!='status'},status='PUBLISHED',post_url=url,published_at=stamp(),account='polyease',image_attached=True)
    write(target,json.dumps(receipt,indent=2)+'\n')
    write(path,json.dumps({**a,'status':'PUBLISHED','post_url':url},indent=2)+'\n')
    return receipt

def listing(root,receipts,date):
    b=json.loads((root/f'{date}.json').read_text())
    result=[]
    for r in b['items']:
        cid=r['content'];status=r.get('status','DRAFT_ONLY');url=None
        p=receipts/(cid+'.json');a=receipts/'attempts'/(cid+'.json')
        if p.exists():q=json.loads(p.read_text());status=q['status'];url=q.get('post_url')
        elif a.exists():status=json.loads(a.read_text())['status']
        result.append(dict(content=cid,campaign=r['campaign'],status=status,post_url=url,image=r.get('image'),x_text=r.get('x_text')))
    return result

def queue(root,receipts,day=None):
    day=day or dt.datetime.now(dt.timezone.utc).date().isoformat()
    pending=[]
    for path in sorted((receipts/'attempts').glob('*.json')):
        if (receipts/path.name).exists():continue
        a=json.loads(path.read_text())
        if a.get('status') in ('PREPARING','AWAITING_CONFIRMATION','SUBMITTING'):
            pending.append(dict(content=a['content'],status=a['status'],x_text=a['text']))
    rows=listing(root,receipts,day) if (root/f'{day}.json').exists() else []
    return dict(date=day,pending=pending,items=rows,published=sum(r['status']=='PUBLISHED' for r in rows))

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--root',type=pathlib.Path,default=pathlib.Path('/var/lib/charts-wallet-daily'))
    p.add_argument('--receipts',type=pathlib.Path,default=pathlib.Path('/var/lib/charts-wallet-publications'))
    sub=p.add_subparsers(dest='op',required=True)
    sub.add_parser('list').add_argument('date')
    sub.add_parser('queue')
    sub.add_parser('start').add_argument('content')
    sub.add_parser('ready').add_argument('content')
    sub.add_parser('begin-send').add_argument('content')
    sub.add_parser('reprepare').add_argument('content')
    c=sub.add_parser('confirm');c.add_argument('content');c.add_argument('url')
    a=p.parse_args()
    a.receipts.mkdir(parents=True,exist_ok=True,mode=0o750)
    with (a.receipts/'.publication.lock').open('a') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX)
        if a.op=='queue':result=queue(a.root,a.receipts)
        elif a.op=='list':result=listing(a.root,a.receipts,a.date)
        elif a.op=='start':result=start(a.root,a.receipts,a.content)
        elif a.op in ('ready','begin-send','reprepare'):result=transition(a.root,a.receipts,a.content,a.op)
        else:result=confirm(a.root,a.receipts,a.content,a.url)
    print(json.dumps(result,ensure_ascii=False,indent=2))
if __name__=='__main__':main()
