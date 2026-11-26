"""Independent state-level reference, not an official TradingView result."""
import json
from pynecore.core import instance_state
key = "pe_mixed_alias"
layout = {"init": (None, None), "series": (), "varip": (0,), "children": ()}
root = instance_state.create_root(key, layout)
try:
    shared = [10.0]
    root[0] = root[1] = shared
    trace = []
    for updates in ([11., 12., 13.], [14., 15.]):
        snapshot = instance_state.RootVarSnapshot(keys=[key])
        snapshot.save()
        for i, value in enumerate(updates):
            if i:
                snapshot.restore()
            root[0].append(value)
            assert root[0] is root[1]
            trace.append([len(root[0]), len(root[1])])
    print(json.dumps(trace))
finally:
    instance_state.discard_root(key)
