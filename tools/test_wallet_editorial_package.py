import unittest,sqlite3,json,tempfile,pathlib,hashlib
from wallet_editorial_package import cached_chart,research_detail,pnl_chart,strategy_copy,cycle_position_path
from wallet_x_publication import start,confirm,listing,transition,queue
class PackageTests(unittest.TestCase):
 def test_chart_requires_real_contiguous_ohlc_and_fill_in_range(self):
    db=sqlite3.connect(':memory:');db.execute('CREATE TABLE records(kind,k,t,body)')
    center=1800000000000
    for j in range(-12,3):
      t=center+j*60000;r=dict(t=t,s='BTC',i='1m',o=100,h=105,l=95,c=102);db.execute('INSERT INTO records VALUES(?,?,?,?)',('candle','BTC|1m',t,json.dumps(r)))
    trade=dict(time=center+5,coin='BTC',price=101,direction='Close Long')
    c=cached_chart(db,trade);self.assertEqual(len(c['bars']),15);self.assertEqual(c['marker']['time'],trade['time'])
    self.assertIsNone(cached_chart(db,{**trade,'price':500}))
    db.close()
 def test_pnl_curve_matches_sample(self):
    sample=dict(series='week',start_ms=10,end_ms=20,pnl_usd=7)
    pf=dict(portfolio=dict(data=dict(week=dict(pnl=[[10,23],[15,20],[20,30]]))))
    self.assertEqual(pnl_chart({'week':sample},pf)['points'],[[10,0],[15,-3],[20,7]])
    self.assertIsNone(pnl_chart({'week':{**sample,'pnl_usd':8}},pf))
 def test_position_path_reconciles_cycle_totals_and_rejects_missing_fill(self):
    db=sqlite3.connect(':memory:');db.execute('CREATE TABLE records(kind,k,t,id,body)')
    addr='0x'+'a'*40
    for i,(start,size,side) in enumerate([(0,2,'A'),(-2,3,'A'),(-5,1,'B'),(-4,4,'B')]):
      f=dict(coin='BTC',time=100+i,startPosition=str(start),sz=str(size),side=side)
      db.execute('INSERT INTO records VALUES(?,?,?,?,?)',('fills',addr,100+i,str(i),json.dumps(f)))
    c=dict(coin='BTC',side='short',opened_at=100,closed_at=103,entry_size=5,exit_size=5,legs=4)
    r=cycle_position_path(db,addr,c);self.assertEqual((r['peak_units'],r['entry_legs'],r['exit_legs']),(5,2,2))
    db.execute("DELETE FROM records WHERE id='1'")
    self.assertIsNone(cycle_position_path(db,addr,c))
    db.close()
 def test_publication_records_same_content_and_image(self):
    with tempfile.TemporaryDirectory() as d:
      root=pathlib.Path(d);receipts=root/'receipts';receipts.mkdir();(root/'images').mkdir()
      cid='20261209_abcdef123456';img=root/'images'/f'{cid}.png';img.write_bytes(b'actual image bytes')
      r=dict(content=cid,campaign='wallet_study',status='READY_FOR_REVIEW',x_text='post\nhttps://chats.polyease.app/',x_url='https://chats.polyease.app/',image=dict(path='images/'+cid+'.png',sha256=hashlib.sha256(img.read_bytes()).hexdigest()))
      (root/'2026-12-09.json').write_text(json.dumps(dict(package_version=1,items=[r])))
      a=start(root,receipts,cid);self.assertEqual(listing(root,receipts,'2026-12-09')[0]['status'],'PREPARING')
      self.assertEqual(start(root,receipts,cid),a)
      self.assertEqual(queue(root,receipts,'2026-12-09')['pending'][0]['status'],'PREPARING')
      with self.assertRaises(ValueError):confirm(root,receipts,cid,'https://x.com/polyease/status/123')
      transition(root,receipts,cid,'ready');self.assertEqual(listing(root,receipts,'2026-12-09')[0]['status'],'AWAITING_CONFIRMATION')
      with self.assertRaises(ValueError):start(root,receipts,cid)
      recovered=transition(root,receipts,cid,'reprepare');self.assertEqual(recovered['status'],'PREPARING');self.assertIn('reprepared_at',recovered)
      self.assertEqual(start(root,receipts,cid)['text'],r['x_text'])
      transition(root,receipts,cid,'ready')
      transition(root,receipts,cid,'begin-send')
      with self.assertRaises(ValueError):transition(root,receipts,cid,'reprepare')
      self.assertEqual(listing(root,receipts,'2026-12-09')[0]['status'],'SUBMITTING')
      with self.assertRaises(ValueError):transition(root,receipts,cid,'begin-send')
      with self.assertRaises(ValueError):confirm(root,receipts,cid,'https://x.com/other/status/1')
      result=confirm(root,receipts,cid,'https://x.com/polyease/status/123');self.assertEqual(result['text'],r['x_text']);self.assertEqual(result['content'],cid)
      self.assertEqual(listing(root,receipts,'2026-12-09')[0]['status'],'PUBLISHED')
      self.assertEqual(confirm(root,receipts,cid,'https://x.com/polyease/status/123'),result)
      self.assertEqual(queue(root,receipts,'2026-12-09')['published'],1)
      self.assertFalse(queue(root,receipts,'2026-12-09')['pending'])
      with self.assertRaises(ValueError):transition(root,receipts,cid,'reprepare')
      with self.assertRaises(ValueError):confirm(root,receipts,cid,'https://x.com/polyease/status/456')
if __name__=='__main__':unittest.main()
