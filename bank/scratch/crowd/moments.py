# one water's dipole and bending at moved arms, off the kernel's own solves in fields (part "field" of s4d_runs)
import json,struct,glob
import numpy as np
T='/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel/s4d_runs/'; hx=lambda s: struct.unpack('<d',struct.pack('<Q',int(s,16)))[0]
F={}; by={}
for f in glob.glob(T+'*.jsonl'):
    for l in open(f):
        r=json.loads(l)
        if r.get('part')=='field': F[str(r['place'])]=[hx(x) for x in r['level'][0]]; by[str(r['place'])]=r['by']
print(len(F)); print({k:by[k] for k in list(sorted(F))[:14]})
from collections import Counter
c=Counter()
L={}
for f in glob.glob(T+'*.jsonl'):
    for l in open(f):
        r=json.loads(l)
        if r.get('why')!=0: continue
        b=[round(x,6) for x in r['by']] if 'by' in r else None
        if r.get('at')=='water' and r['part']!='field' and b is not None:
            key=tuple(b)
            if key in [(0.22654,0,0),(-0.22654,0,0),(0,0.22654,0),(0,0,0.266471),(0,0,-0.266471),(0,0,0),(0,-0.22654,0)]:
                c[(r['part'],key,len(r['level']),len(r['level'][0]))]+=1
                L.setdefault((r['part'],key),[hx(x) for x in r['level'][0]])
for k,v in sorted(c.items(),key=str): print(k,v,[round(x,6) for x in L[(k[0],k[1])]])
print({k:[round(x,6) for x in F[k]] for k in ('2.1.0','2.-1.0','2.1.2','0.1.0')})
