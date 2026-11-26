"""Independent root snapshot reference for temporary ordinary/persistent aliases."""
import json
from pynecore.core import instance_state
out={}
layout={"init":(None,None),"series":(),"varip":(0,),"children":()}
for case in ("ordinary_to_persistent","persistent_to_ordinary","new_persistent"):
    key="pe_alias_"+case
    root=instance_state.create_root(key,layout)
    try:
        root[0]=[10.]
        root[1]=[10.]
        if case=="ordinary_to_persistent": root[1]=[]
        trace=[]
        for updates in ([11.,12.,13.],[14.,15.]):
            snap=instance_state.RootVarSnapshot(keys=[key]);snap.save()
            for i,value in enumerate(updates):
                if i: snap.restore()
                if case=="ordinary_to_persistent": root[1]=root[0]
                elif case=="persistent_to_ordinary": root[0]=root[1]
                elif case=="new_persistent":
                    if i==0: root[0]=[]
                    root[1]=root[0]
                root[0].append(value)
                assert root[0] is root[1]
                trace.append([len(root[0]),len(root[1]),sum(root[0])])
        out[case]=trace
    finally:
        instance_state.discard_root(key)
print(json.dumps(out))
