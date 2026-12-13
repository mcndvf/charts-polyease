import unittest
import tempfile
from pathlib import Path
from unittest.mock import patch, Mock
import wallet_x_browser as b

CID='20261209_abcdef123456'
TEXT='same draft'
URL='https://x.com/polyease/status/123'

class BrowserWorkflowTests(unittest.TestCase):
 def setUp(self):
    self.tmp=tempfile.TemporaryDirectory()
    self.addCleanup(self.tmp.cleanup)
    p=patch.object(b,'STATE',Path(self.tmp.name))
    p.start();self.addCleanup(p.stop)
 def state(self,status):
    return dict(date='2026-12-09',published=1,pending=[dict(content=CID,status=status,x_text=TEXT)] if status else [],items=[dict(content=CID,status='READY_FOR_REVIEW')])
 def test_quota_and_pending_precedence(self):
    self.assertEqual(b.next_action(self.state('SUBMITTING'))[0],'SUBMITTING')
    self.assertEqual(b.next_action(self.state('AWAITING_CONFIRMATION'))[0],'AWAITING_CONFIRMATION')
    self.assertEqual(b.next_action(self.state('PREPARING'))[0],'PREPARING')
    self.assertEqual(b.next_action(self.state(None))[0],'PREPARE')
    self.assertEqual(b.next_action({**self.state(None),'published':2})[0],'DAILY_QUOTA_COMPLETE')
 def test_schedule_sends_verified_ready_item(self):
    with patch.object(b,'remote',return_value=self.state('AWAITING_CONFIRMATION')) as remote,patch.object(b,'record') as record:
      b.daily();record.assert_called_once_with(CID,True)
 def test_uncertain_attempt_is_reconciled_only(self):
    with patch.object(b,'remote',return_value=self.state('SUBMITTING')),patch.object(b,'record') as record:
      b.daily();record.assert_called_once_with(CID,False)
 def test_prepare_then_send(self):
    with patch.object(b,'remote',return_value=self.state('PREPARING')),patch.object(b,'prepare') as prepare,patch.object(b,'record') as record:
      b.daily();prepare.assert_called_once_with(CID);record.assert_called_once_with(CID,True)
 def test_durable_reservation_before_single_send(self):
    a=dict(content=CID,text=TEXT)
    b.save(a);order=[]
    with patch.object(b,'verify_local'),patch.object(b,'focus',return_value=True),patch.object(b,'ax',side_effect=lambda action,*args:order.append(action) or 'OK'),patch.object(b,'remote',side_effect=lambda op,*args:order.append(op)),patch.object(b,'reconcile',side_effect=lambda *args,**kw:order.append('reconcile')):
      b.record(CID,True)
    self.assertEqual(order,['verify','begin-send','post','reconcile'])
    self.assertTrue(b.load(CID)['submitting'])
 def test_failed_reservation_never_clicks(self):
    b.save(dict(content=CID,text=TEXT))
    with patch.object(b,'verify_local'),patch.object(b,'focus',return_value=True),patch.object(b,'ax',return_value='OK') as ax,patch.object(b,'remote',side_effect=RuntimeError('already submitting')):
      with self.assertRaises(RuntimeError):b.record(CID,True)
    ax.assert_called_once_with('verify',TEXT)
 def test_confirm_before_closing(self):
    a=dict(content=CID,text=TEXT,tab_id=123)
    with patch.object(b,'remote',return_value=dict(content=CID,status='PUBLISHED',post_url=URL)) as remote,patch.object(b,'close_owned') as close:
      b.finish_receipt(a,URL);remote.assert_called_once_with('confirm',CID,URL);close.assert_called_once_with(a,URL)
    self.assertEqual(b.load(CID)['post_url'],URL)
 def test_no_close_on_failed_receipt(self):
    a=dict(content=CID,text=TEXT,tab_id=123)
    with patch.object(b,'remote',side_effect=RuntimeError('not confirmed')),patch.object(b,'close_owned') as close:
      with self.assertRaises(RuntimeError):b.finish_receipt(a,URL)
      close.assert_not_called()
 def test_only_owned_tab_closed(self):
    a=dict(content=CID,text=TEXT,tab_id=123)
    with patch.object(b,'tabs',return_value={123:'https://x.com/home',456:'https://x.com/home'}),patch.object(b,'tab_action',return_value=True) as action:
      b.close_owned(a,URL);action.assert_called_once_with(123,'close')
    self.assertNotIn('tab_id',b.load(CID))
 def test_changed_tab_not_closed(self):
    a=dict(content=CID,text=TEXT,tab_id=123)
    with patch.object(b,'tabs',return_value={123:'https://example.com'}),patch.object(b,'tab_action') as action:
      b.close_owned(a,URL);action.assert_not_called()
 def test_adopt_only_exact_unique_intent(self):
    a=dict(content=CID,text=TEXT)
    with patch.object(b,'tabs',return_value={123:'https://x.com/intent/post?text=same+draft',456:'https://x.com/home'}):
      self.assertEqual(b.owned_tab(a),123)
    self.assertEqual(b.load(CID)['tab_id'],123)
if __name__=='__main__':unittest.main()
