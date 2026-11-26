"""Fixed repository-owned independent reference. No user-supplied code."""
import json, math, shutil, sys, tempfile
from pathlib import Path
from pynecore.core.script_runner import ScriptRunner
from pynecore.core.syminfo import SymInfo
from pynecore.types.ohlcv import OHLCV
fixture=json.load(sys.stdin)
syminfo=SymInfo(prefix="FIXTURE", ticker="BTC", currency="USD", basecurrency="BTC",
    description="Synthetic", period=fixture["timeframe"], type="crypto", mintick=.01, pricescale=100,
    minmove=1, pointvalue=1., mincontract=1, timezone="UTC", volumetype="base",
    opening_hours=[], session_starts=[], session_ends=[])
def safe(v):
    return float(v) if v is not None and math.isfinite(float(v)) else None
with tempfile.TemporaryDirectory() as temp:
    path=Path(temp)/"disputed_numeric.py"
    shutil.copyfile(Path(__file__).with_name("disputed_numeric.py"),path)
    runner=ScriptRunner(script_path=path, ohlcv_iter=[OHLCV(**r) for r in fixture["rows"]], syminfo=syminfo)
    print(json.dumps([{"timestamp":c.timestamp, **{k:safe(v) for k,v in p.items()}} for c,p in runner.run_iter()],allow_nan=False))
