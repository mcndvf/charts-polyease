"""Run only the repository-owned fixed reference script, on our own synthetic bars."""
import json
import math
import shutil
import tempfile
from pathlib import Path
from pynecore.core.script_runner import ScriptRunner
from pynecore.core.syminfo import SymInfo
from pynecore.types.ohlcv import OHLCV

root = Path(__file__).resolve().parents[3]
fixture = json.loads((root / 'public/pine/fixture.json').read_text())
syminfo = SymInfo(prefix="FIXTURE", ticker="SYNTH", currency="USD", basecurrency="BTC",
    description="Synthetic", period="1", type="crypto", mintick=0.01, pricescale=100,
    minmove=1, pointvalue=1.0, mincontract=1, timezone="UTC", volumetype="base",
    opening_hours=[], session_starts=[], session_ends=[])
# PyneCore may create a .toml beside its script. Use an isolated temp copy.
tmp = tempfile.TemporaryDirectory()
script_path = Path(tmp.name) / "numeric_reference.py"
shutil.copyfile(Path(__file__).with_name("numeric_reference.py"), script_path)
runner = ScriptRunner(script_path=script_path,
    ohlcv_iter=[OHLCV(**r) for r in fixture["rows"]], syminfo=syminfo)
def safe(v):
    return float(v) if v is not None and math.isfinite(float(v)) else None
out = []
for candle, plots in runner.run_iter():
    out.append({"timestamp": candle.timestamp, **{k: safe(v) for k,v in plots.items() if k in ('SMA','EMA','RSI','WMA','Highest','Lowest','Stdev','ROC')}})
print(json.dumps(out, allow_nan=False))
