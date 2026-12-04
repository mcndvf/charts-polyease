import json, pathlib, sys, tempfile, unittest, urllib.error, io
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import hl_budget, wallet_delay_replay


class Clock:
    def __init__(self): self.t = 1000.0; self.slept = []
    def time(self): return self.t
    def sleep(self, s): self.slept.append(s); self.t += s


class BudgetTest(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory(); self.clock = Clock()
        self.path = pathlib.Path(self.dir.name) / 'b.json'
        self.b = hl_budget.Budget(self.path, per_min=600, clock=self.clock.time, sleep=self.clock.sleep)

    def tearDown(self): self.dir.cleanup()

    def test_weights_follow_official_table(self):
        self.assertEqual(hl_budget.base_weight({'type': 'clearinghouseState'}), 2)
        self.assertEqual(hl_budget.base_weight({'type': 'portfolio'}), 20)
        self.assertEqual(hl_budget.base_weight({'type': 'userRole'}), 60)
        self.assertEqual(hl_budget.extra_weight({'type': 'userFillsByTime'}, [{}] * 2000), 100)
        self.assertEqual(hl_budget.extra_weight({'type': 'candleSnapshot'}, [{}] * 120), 2)

    def test_bucket_paces_to_the_minute_budget(self):
        for _ in range(30): self.b.acquire(20)
        self.assertEqual(self.clock.slept, [])
        self.b.acquire(20)
        self.assertAlmostEqual(sum(self.clock.slept), 2.0, places=3)

    def test_429_is_shared_and_escalates(self):
        first = self.b.limited(None); second = self.b.limited(None)
        self.assertEqual(first, 15.0); self.assertEqual(second, 30.0)
        other = hl_budget.Budget(self.path, per_min=600, clock=self.clock.time, sleep=self.clock.sleep)
        other.acquire(2)
        self.assertGreaterEqual(sum(self.clock.slept), 30.0)

    def test_retry_after_is_honoured(self):
        self.assertEqual(self.b.limited(90), 90.0)

    def test_request_retries_a_429_instead_of_failing(self):
        calls = []
        class Resp(io.BytesIO):
            def __enter__(self): return self
            def __exit__(self, *a): return False
        def fake(req, timeout):
            calls.append(1)
            if len(calls) == 1:
                raise urllib.error.HTTPError(req.full_url, 429, 'Too Many Requests', {'Retry-After': '5'}, None)
            return Resp(json.dumps([1, 2]).encode())
        real = wallet_delay_replay.urllib.request.urlopen
        wallet_delay_replay.urllib.request.urlopen = fake
        try:
            self.assertEqual(wallet_delay_replay.request({'type': 'portfolio', 'user': '0x0'}, budget=self.b), [1, 2])
        finally:
            wallet_delay_replay.urllib.request.urlopen = real
        self.assertEqual(len(calls), 2)
        self.assertGreaterEqual(sum(self.clock.slept), 15.0)


if __name__ == '__main__':
    unittest.main()
