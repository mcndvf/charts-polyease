import unittest
from unittest.mock import patch,Mock
import wallet_x_browser as b

class BrowserWorkflowTests(unittest.TestCase):
 def state(self,status):
    return dict(date='2026-12-09',published=1,pending=[dict(content='20261209_abcdef123456',status=status,x_text='same draft')] if status else [],items=[dict(content='20261209_abcdef123456',status='READY_FOR_REVIEW')])
 def test_quota_and_pending_precedence(self):
    self.assertEqual(b.next_action(self.state('SUBMITTING'))[0],'SUBMITTING')
    self.assertEqual(b.next_action(self.state('AWAITING_CONFIRMATION'))[0],'AWAITING_CONFIRMATION')
    self.assertEqual(b.next_action(self.state('PREPARING'))[0],'PREPARING')
    self.assertEqual(b.next_action(self.state(None))[0],'PREPARE')
    self.assertEqual(b.next_action({**self.state(None),'published':2})[0],'DAILY_QUOTA_COMPLETE')
 def test_schedule_waits_and_never_clicks_post(self):
    with patch.object(b,'remote',return_value=self.state('AWAITING_CONFIRMATION')) as remote,patch.object(b,'ax',return_value='COMPOSER_READY') as ax,patch.object(b,'prepare') as prepare:
      b.daily()
      ax.assert_called_once_with('verify','same draft');remote.assert_called_once_with('queue');prepare.assert_not_called()
 def test_uncertain_attempt_not_retried(self):
    with patch.object(b,'remote',return_value=self.state('SUBMITTING')) as remote,patch.object(b,'inspect',return_value=None) as inspect,patch.object(b,'prepare') as prepare:
      b.daily()
      remote.assert_called_once_with('queue');prepare.assert_not_called()
      self.assertEqual([c.args[0] for c in inspect.call_args_list],['verify','receipt'])
 def test_only_confirm_verified_receipt(self):
    with patch.object(b,'remote',return_value=self.state('SUBMITTING')) as remote,patch.object(b,'inspect',side_effect=[None,'https://x.com/polyease/status/123']) as inspect:
      b.daily()
      remote.assert_called_with('confirm','20261209_abcdef123456','https://x.com/polyease/status/123')
if __name__=='__main__':unittest.main()
