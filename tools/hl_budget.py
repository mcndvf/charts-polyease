"""Shared Hyperliquid /info weight budget for the research jobs on one host.

Hyperliquid limits REST /info to an aggregated weight of 1200 per minute per IP.
The hourly profile refresh, the daily study, delay and replication jobs and the
accounts service all leave from the same address, so each job pacing itself is
not enough: they collide and the loser records a wallet as unavailable. This
module keeps one token bucket per host in a locked state file, charges the
documented request weights (including the per-item surcharge of fills and
candles) and turns a 429 into a host-wide cooldown honouring Retry-After.
"""
import errno, fcntl, json, os, pathlib, time

LIMIT_PER_MIN = 1200  # official aggregated IP weight
# Research jobs take at most this share; the rest stays free for live alerts.
BUDGET_PER_MIN = float(os.environ.get('CHARTS_HL_WEIGHT_PER_MIN', '600'))
LIGHT = {'l2Book', 'allMids', 'clearinghouseState', 'orderStatus', 'spotClearinghouseState', 'exchangeStatus'}
PER_20 = {'userFills', 'userFillsByTime', 'userFunding', 'userNonFundingLedgerUpdates', 'fundingHistory', 'historicalOrders', 'userTwapSliceFills'}
MAX_COOLDOWN = 300.0


def state_path():
    configured = os.environ.get('CHARTS_HL_BUDGET_FILE')
    if configured:
        return pathlib.Path(configured)
    for base in ('/var/lib/charts-wallet-research', os.environ.get('STATE_DIRECTORY', '')):
        if base and os.access(base, os.W_OK):
            return pathlib.Path(base) / 'hl-budget.json'
    return pathlib.Path('/tmp') / f'charts-hl-budget-{os.getuid()}.json'


def base_weight(payload):
    kind = payload.get('type') if isinstance(payload, dict) else None
    if kind in LIGHT:
        return 2
    if kind == 'userRole':
        return 60
    return 20


def reserve_weight(payload):
    kind=payload.get('type')
    base=base_weight(payload)
    if kind in ('userFills','userFillsByTime'):return base+100
    if kind=='candleSnapshot':
        r=payload.get('req',{});size={'1m':60000,'5m':300000,'15m':900000}.get(r.get('interval'))
        return base+(min(5000,max(0,(r.get('endTime',0)-r.get('startTime',0))//size+1))//60 if size else 83)
    if kind=='fundingHistory':return base+25
    return base

def extra_weight(payload, data):
    kind = payload.get('type') if isinstance(payload, dict) else None
    if not isinstance(data, list):
        return 0
    if kind in PER_20:
        return len(data) // 20
    if kind == 'candleSnapshot':
        return len(data) // 60
    return 0


class Budget:
    def __init__(self, path=None, per_min=None, clock=time.time, sleep=time.sleep):
        self.path = pathlib.Path(path) if path else state_path()
        self.per_min = float(per_min or BUDGET_PER_MIN)
        self.clock, self.sleep = clock, sleep

    def _update(self, change):
        self.path.parent.mkdir(parents=True, exist_ok=True)
        fd = os.open(self.path, os.O_RDWR | os.O_CREAT, 0o644)
        try:
            fcntl.flock(fd, fcntl.LOCK_EX)
            raw = os.read(fd, 4096)
            try:
                st = json.loads(raw) if raw else {}
            except ValueError:
                st = {}
            now = self.clock()
            tokens = float(st.get('tokens', self.per_min))
            last = float(st.get('at', now))
            tokens = min(self.per_min, tokens + max(0.0, now - last) * self.per_min / 60.0)
            st = {'tokens': tokens, 'at': now, 'cooldown_until': float(st.get('cooldown_until', 0)), 'strikes': int(st.get('strikes', 0))}
            result = change(st, now)
            os.lseek(fd, 0, os.SEEK_SET)
            os.ftruncate(fd, 0)
            os.write(fd, json.dumps(st).encode())
            return result
        finally:
            os.close(fd)

    def acquire(self, weight):
        """Block until `weight` fits in the shared bucket, then charge it."""
        weight = min(float(weight), self.per_min)
        # Opportunistic historical jobs leave a small shared reserve for live ingestion.
        reserve=min(self.per_min*.2,max(0,self.per_min-weight)) if os.environ.get('CHARTS_HL_PRIORITY')=='low' else 0
        while True:
            def take(st, now):
                if st['cooldown_until'] > now:
                    return st['cooldown_until'] - now
                if st['tokens'] >= weight+reserve:
                    st['tokens'] -= weight
                    return 0.0
                return (weight + reserve - st['tokens']) * 60.0 / self.per_min
            wait = self._update(take)
            if wait <= 0:
                return
            self.sleep(min(wait, 60.0))

    def charge(self, weight):
        """Charge a surcharge learned after the response (may go negative)."""
        if weight:
            self._update(lambda st, now: st.__setitem__('tokens', min(self.per_min,st['tokens'] - weight)))

    def limited(self, retry_after=None):
        """Record a 429 for every job on this host and return the cooldown in seconds."""
        def mark(st, now):
            st['strikes'] = min(st['strikes'] + 1, 6)
            backoff = min(MAX_COOLDOWN, 15.0 * 2 ** (st['strikes'] - 1))
            wait = max(float(retry_after or 0), backoff)
            st['cooldown_until'] = max(st['cooldown_until'], now + wait)
            st['tokens'] = min(st['tokens'], 0.0)
            return st['cooldown_until'] - now
        return self._update(mark)

    def ok(self):
        def clear(st, now):
            if st['strikes'] and st['cooldown_until'] <= now:
                st['strikes'] = 0
        self._update(clear)


_shared = None


def shared():
    global _shared
    if _shared is None:
        _shared = Budget()
    return _shared
