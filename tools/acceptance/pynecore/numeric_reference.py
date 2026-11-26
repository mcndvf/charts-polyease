"""@pyne edge"""
from pynecore.lib import close, plot, script, ta
@script.indicator("PolyEase independent reference")
def main():
    plot(ta.sma(close, 3), title="SMA")
    plot(ta.ema(close, 3), title="EMA")
    plot(ta.rsi(close, 3), title="RSI")
    plot(ta.wma(close, 3), title="WMA")
