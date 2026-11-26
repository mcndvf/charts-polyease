"""@pyne edge"""
from pynecore.lib import bar_index, script, strategy

@script.strategy("Independent combined magnifier", initial_capital=10000,
                 use_bar_magnifier=True, calc_on_order_fills=True,
                 margin_long=100, margin_short=100)
def main():
    if bar_index == 0:
        strategy.entry("L", strategy.long, qty=1)
    if strategy.position_size > 0:
        strategy.exit("X", "L", stop=strategy.position_avg_price-2,
                      limit=strategy.position_avg_price+2)
