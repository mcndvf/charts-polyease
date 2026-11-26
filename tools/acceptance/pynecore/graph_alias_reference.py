"""Fixed graph-level reference for matrices, points and shared point containers."""
import json
from dataclasses import dataclass
@dataclass
class Node:
    value: int = 1
    child: object = None
from pynecore.core import instance_state
from pynecore.types.chart import ChartPoint
from pynecore.types.matrix import Matrix
layout={"init":(None,None),"series":(),"varip":(0,),"children":()}
out={}
for case in ("matrix","point","point_array","point_map","nested_matrix_point","recursive_udt"):
    key="pe_graph_"+case
    root=instance_state.create_root(key,layout)
    try:
        point=ChartPoint(0,0,1.)
        if case=="matrix": root[0]=root[1]=Matrix(1,1,1)
        elif case=="point": root[0]=root[1]=point
        elif case=="point_array": root[0]=[point];root[1]=point
        elif case=="point_map": root[0]={"p":point};root[1]=point
        elif case=="recursive_udt":
            root[0]=root[1]=Node();root[0].child=root[0]
        else: root[0]=Matrix(1,1,point);root[1]=point
        trace=[]
        for updates in (3,2):
            snap=instance_state.RootVarSnapshot(keys=[key]);snap.save()
            for i in range(updates):
                if i:snap.restore()
                if case=="matrix":
                    root[0].data[0][0]+=1
                    assert root[0] is root[1]
                    trace.append([root[0].data[0][0],root[1].data[0][0]])
                elif case=="recursive_udt":
                    root[0].value+=1
                    assert root[0].child is root[1] is root[0]
                    trace.append([root[0].child.value,root[1].value])
                else:
                    p=root[0] if case=="point" else root[0][0] if case=="point_array" else root[0]["p"] if case=="point_map" else root[0].data[0][0]
                    p.price+=1
                    assert p is root[1]
                    trace.append([p.price,root[1].price])
        out[case]=trace
    finally:
        instance_state.discard_root(key)
print(json.dumps(out))
