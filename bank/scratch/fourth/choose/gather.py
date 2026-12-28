# crowds solved since the pack was made (mean field and second order), read from my own copy of the files (snap/): fresh.npz. The pack itself is left as it stands.
import json,glob,sys,numpy as np; from score import *
pat={5:['*small5_*.jsonl','*second5_*.jsonl'],9:['*small9_*.jsonl','*second9_*.jsonl']}; out={}
for n in (5,9):
    S={};S2={};src={}
    for g in pat[n]:
        for f in sorted(glob.glob(HERE+'snap/'+g)):
            for l in open(f):
                if not l.strip().endswith('}'): continue
                r=json.loads(l); S.setdefault(r['i'],{}).setdefault(round(r['ln'],3),[]).append(r['past']); 
                if 'second' in r: S2.setdefault(r['i'],{})[round(r['ln'],3)]=r['second']['past']
    dup=[max(v)-min(v) for d in S.values() for v in d.values() if len(v)>1]; print(n,'solved twice',len(dup),'greatest difference',max(dup) if dup else None)
    at={int(i):k for k,i in enumerate(CR[f'all_i{n}'])}; old=set(CR[f'i{n}'].tolist()); ids=sorted(i for i in S if len(S[i])==2 and i in at); k=np.array([at[i] for i in ids]); y=np.array([[S[i][-0.03][0],S[i][0.03][0]] for i in ids]); y2=np.array([[S2[i][v] if i in S2 and len(S2[i])==2 else np.nan for v in (-0.03,0.03)] for i in ids]); new=np.array([i not in old for i in ids])
    both=[(i,y[j]) for j,i in enumerate(ids) if i in old]; q={int(i):v for i,v in zip(CR[f'i{n}'],CR[f'past{n}'])}; print('  against the pack: greatest difference',max(np.abs(q[i]-v).max() for i,v in both),'of',len(both))
    out.update({f'i{n}':np.array(ids),f'name{n}':CR[f'all_name{n}'][k],f'P{n}':CR[f'all_P{n}'][k],f'past{n}':y,f'second{n}':y2,f'new{n}':new}); nm=CR[f'all_name{n}'][k]; print('  solved',len(ids),'new',new.sum(),{p:int((new&(nm==p)).sum()) for p in PH},'with second order',int(np.isfinite(y2).all(1).sum()),{p:int((np.isfinite(y2).all(1)&(nm==p)).sum()) for p in PH})
np.savez(HERE+'fresh.npz',**out)
