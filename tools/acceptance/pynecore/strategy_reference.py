"""@pyne edge"""
from pynecore.lib import bar_index, script, strategy

@script.strategy("PolyEase independent strategy", initial_capital=10000,
                 pyramiding=2, slippage=1,
                 commission_type=strategy.commission.percent, commission_value=0.1,
                 margin_long=100, margin_short=100)
def main():
    if bar_index == 0:
        strategy.entry("A", strategy.long, qty=2)
        strategy.entry("B", strategy.long, qty=1)
    if bar_index == 2:
        strategy.close("A")
    if bar_index == 3:
        strategy.close_all()
    if bar_index == 4:
        strategy.entry("S", strategy.short, qty=2)
    if bar_index == 6:
        strategy.close_all()
