import json,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; L=json.load(open(A+'lists/pairs_O2_O2.json')); B0=0.529177210903
P=sorted([r for r in L if 3.1<r['r']*B0<4.6],key=lambda r:r['r']); pick=[P[round(k)] for k in np.linspace(0,len(P)-1,16)]; pick=pick[::2]+pick[1::2]
near=sorted([r for r in L if r['r']*B0<5.6],key=lambda r:r['r']); json.dump(pick,open(A+'far/deep.json','w'),separators=(',',':')); json.dump(near,open(A+'far/near.json','w'),separators=(',',':')); print(len(P),len(pick),[round(r['r']*B0,2) for r in pick],len(near))
