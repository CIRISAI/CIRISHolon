# the places of the fours that fourab.py solves, by number (24 of them, the same draw), at a volume
import json,sys,itertools,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; sys.argv=['x']; exec(open(D+'four.py').read().split("if __name__!='x':")[0])
r,side=load(1.0); O=r[:,0]; v=O[None]-O[:,None]; v[...,:2]-=side*np.round(v[...,:2]/side); R=np.linalg.norm(v,axis=-1); bond=(R<5.6)&(R>0); top=np.abs(O[:,2]-np.median(O[:,2])); inner=set(np.argsort(top)[:240].tolist()); fours=set()
for b in inner:
    nb=np.where(bond[b])[0]
    for t in itertools.combinations(nb.tolist(),3): fours.add(('star',b,*t))
    for c in nb.tolist():
        if c<b and c in inner: continue
        for a in nb.tolist():
            if a==c: continue
            for e in np.where(bond[c])[0].tolist():
                if e!=b and e!=a: fours.add(('path',a,b,c,e))
L4=sorted(fours); rng=np.random.default_rng(11); per={k:[x for x in L4 if x[0]==k] for k in('path','star')}; pick=[]
for i in range(24): k='path' if i%4 else 'star'; pick.append(per[k][rng.integers(len(per[k]))])
def lay(p,vol=1.0):
    kind,*w=p; rr,s_=load(vol); base=rr[w[1] if kind=='path' else w[0],0]; P=[]
    for k in w: x=rr[k,0]-base; sh=np.zeros(3); sh[:2]=-s_*np.round(x[:2]/s_); P.append(rr[k]+sh-base)
    return np.array(P)
P24=np.array([lay(p) for p in pick]); np.save(D+'P24.npy',P24)
print(len(L4),P24.shape)
