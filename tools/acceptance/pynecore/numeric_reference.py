"""@pyne edge"""
from pynecore.lib import close, plot, script, ta
@script.indicator("PolyEase independent reference")
def main():
    plot(ta.sma(close, 3), title="SMA")
    plot(ta.ema(close, 3), title="EMA")
    plot(ta.rsi(close, 3), title="RSI")
    plot(ta.wma(close, 3), title="WMA")
    plot(ta.highest(close, 3), title="Highest")
    plot(ta.lowest(close, 3), title="Lowest")
    plot(ta.stdev(close, 3), title="Stdev")
    plot(ta.roc(close, 3), title="ROC")
