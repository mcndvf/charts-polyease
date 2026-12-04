import unittest
from research_universe import eligible,select
def w(score=60,months=None,best=.3,eq=50000,hist=8,pos=8,act=10,pg='pass',reasons=(),ent=None,pnl=None):
    months=months or [5]*12
    return {'profit_gate':pg,'score':score,'reasons':list(reasons),'entity':{'entity':ent,'months':months,'best_share':best,'equity':eq,'history_months':hist,'positive_months':pos,'active_months':act,'pnl_12m':sum(months),'wallet_pnl_12m':pnl or {}}}
class T(unittest.TestCase):
    def test_keeps_follower_protections_and_relaxes_shadow_floors(self):
        self.assertTrue(eligible(w(hist=6,pos=7,act=9,score=40)))
        for bad in [w(pg='fail'),w(reasons=['发现对冲']),w(reasons=['官方账本发现不可复制交易']),w(best=.6),w(eq=10000),w(hist=5),w(pos=6),w(act=8),w(months=[-10]*9+[100,100,100])]:
            self.assertFalse(eligible(bad))
    def test_one_wallet_per_entity_top_by_score_plus_shadow(self):
        rows=[('0xA1',w(score=90,ent='0xa1',pnl={'0xa1':10})),('0xA2',w(score=90,ent='0xa1',pnl={'0xa2':50})),('0xB',w(score=80,ent='0xb')),('0xC',w(score=70,ent='0xc')),('0xD',w(score=99,best=.9,ent='0xd'))]
        u,n=select(rows,{'0xs'},2)
        self.assertEqual(n,3);self.assertEqual(u,['0xa2','0xb','0xs'])
    def test_board_filter(self):
        rows=[('0xB',w(score=80,ent='0xb')),('0xC',w(score=70,ent='0xc'))]
        u,_=select(rows,set(),5,board={'0xc'})
        self.assertEqual(u,['0xc'])
if __name__=='__main__':unittest.main()
