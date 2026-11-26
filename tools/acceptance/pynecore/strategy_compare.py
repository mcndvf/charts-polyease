"""Independent, repository-owned synthetic fixture; no TradingView export."""
import json
import shutil
import sys
import tempfile
from pathlib import Path
from pynecore.core.script_runner import ScriptRunner
from pynecore.core.syminfo import SymInfo
from pynecore.types.ohlcv import OHLCV
fixture = json.load(sys.stdin)
magnifier = fixture.get("magnifierReference",False)
syminfo = SymInfo(prefix="FIXTURE", ticker="BTC", currency="USD", basecurrency="BTC",
    description="Synthetic", period=fixture["timeframe"], type="crypto", mintick=0.01, pricescale=100,
    minmove=1, pointvalue=1.0, mincontract=1, timezone="UTC", volumetype="base",
    opening_hours=[], session_starts=[], session_ends=[])
fields = ('entry_id','entry_time','entry_price','exit_id','exit_time','exit_price','size','commission','profit')
with tempfile.TemporaryDirectory() as temp:
    name = "magnified_recalc_reference.py" if magnifier else "strategy_reference.py"
    script_path = Path(temp) / name
    shutil.copyfile(Path(__file__).with_name(name), script_path)
    if magnifier and fixture.get("entryReference") == "stop":
        # Fixed independently written stop-entry statement.
        entry = 'strategy.entry("L", strategy.long, qty=1, stop=11)'
        script_path.write_text(script_path.read_text().replace('strategy.entry("L", strategy.long, qty=1)', entry))

    if magnifier and fixture.get("entryReference") == "limit":
        entry = 'strategy.entry("L", strategy.long, qty=1, limit=9)'
        script_path.write_text(script_path.read_text().replace('strategy.entry("L", strategy.long, qty=1)', entry))
    options = {"magnifier_iter": iter(OHLCV(**r) for r in fixture["contexts"][0]["rows"]), "magnifier_source_tf": "1"} if magnifier else {}
    runner = ScriptRunner(script_path=script_path, ohlcv_iter=[] if magnifier else [OHLCV(**r) for r in fixture["rows"]], syminfo=syminfo, **options)
    out = []
    for candle, plots, trades in runner.run_iter():
        for t in trades:
            out.append({k: getattr(t,k) if k in ('entry_id','exit_id') else float(getattr(t,k)) for k in fields})
    print(json.dumps(out, allow_nan=False))
