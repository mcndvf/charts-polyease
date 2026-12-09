import unittest,sqlite3,json,tempfile,pathlib,hashlib
from wallet_editorial_package import cached_chart,research_detail,pnl_chart,strategy_copy
from wallet_x_publication import start,confirm,listing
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
 def test_publication_records_same_content_and_image(self):
    with tempfile.TemporaryDirectory() as d:
      root=pathlib.Path(d);receipts=root/'receipts';receipts.mkdir();(root/'images').mkdir()
      cid='20261209_abcdef123456';img=root/'images'/f'{cid}.png';img.write_bytes(b'actual image bytes')
      r=dict(content=cid,campaign='wallet_study',status='READY_FOR_REVIEW',x_text='post\nhttps://chats.polyease.app/',x_url='https://chats.polyease.app/',image=dict(path='images/'+cid+'.png',sha256=hashlib.sha256(img.read_bytes()).hexdigest()))
      (root/'2026-12-09.json').write_text(json.dumps(dict(package_version=1,items=[r])))
      start(root,receipts,cid);self.assertEqual(listing(root,receipts,'2026-12-09')[0]['status'],'AWAITING_CONFIRMATION')
      with self.assertRaises(FileExistsError):start(root,receipts,cid)
      with self.assertRaises(ValueError):confirm(root,receipts,cid,'https://x.com/other/status/1')
      result=confirm(root,receipts,cid,'https://x.com/polyease/status/123');self.assertEqual(result['text'],r['x_text']);self.assertEqual(result['content'],cid)
      self.assertEqual(listing(root,receipts,'2026-12-09')[0]['status'],'PUBLISHED')
if __name__=='__main__':unittest.main()
