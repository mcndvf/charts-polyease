"""Coverage-gated official fixed-period leaderboard; no upstream requests."""
import datetime, math

DAYS = {'day': 1, 'week': 7, 'month': 30}
DAY = 86400000

def finite(x):
    return isinstance(x, (int, float)) and not isinstance(x, bool) and math.isfinite(x)

def coverage(profile):
    data = (profile or {}).get('portfolio', {}).get('data', {}).get('allTime', {})
    points = [r[0] for r in data.get('pnl', []) if isinstance(r, list) and len(r) == 2 and finite(r[0]) and finite(r[1])]
    return (min(points), max(points)) if len(set(points)) >= 2 else (None, None)

def comparison(board, profiles):
    """Use one official board capture, never reconstruct ROI or extrapolate PnL.
    Capture is a common reference; the exchange does not expose exact window timestamps.
    The all-time curve must span both reference boundaries.
    """
    end = int(datetime.datetime.fromisoformat(board['captured_at']).timestamp() * 1000)
    windows = {k: {'start_ms': end - n * DAY, 'end_ms': end} for k,n in DAYS.items()}
    wallets = {}
    for row in board['wallets']:
        a = row['address']
        lo, hi = coverage(profiles.get(a))
        periods = {}
        for k, w in windows.items():
            p = row.get('periods', {}).get(k, {})
            if lo is not None and lo <= w['start_ms'] and hi >= end and all(finite(p.get(m)) for m in ('pnl','roi')):
                periods[k] = {m: p[m] for m in ('pnl','roi')}
        wallets[a] = periods
    return {'captured_at': board['captured_at'], 'windows': windows, 'wallets': wallets}

def choose_comparison(board, profiles, static, state):
    """Keep a bounded queue of board captures until the independently refreshed
    history reaches them. Retain the previous verified comparison in the interim.
    Never merge official PnL/ROI from different board captures.
    """
    candidates = {b['captured_at']: b for b in [static, *state.get('pending', []), board]}
    recent = sorted(candidates.values(), key=lambda b:b['captured_at'], reverse=True)[:4]
    previous = state.get('comparison')
    valid = [comparison(b, profiles) for b in recent]
    if previous: valid.append(previous)
    # Never retain a previous generation with a different wallet universe.
    universe = {r['address'] for r in board['wallets']}
    valid = [c for c in valid if set(c['wallets']) == universe]
    # Use a generation only after at least one wallet can be compared; for the
    # same timestamp prefer the latest coverage rather than stale coverage.
    valid = [c for c in valid if any(c['wallets'].values())]
    chosen = max(valid, key=lambda c:(c['captured_at'], sum(len(v) for v in c['wallets'].values()))) if valid else comparison(board, profiles)
    return chosen, {'pending': recent, 'comparison': chosen}
