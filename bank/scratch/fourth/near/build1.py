# the numbers of every four and every crowd, once: feats_*.npz
import sys,time,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near4 import *
OUT='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near/'; t0=time.time(); say=lambda *a:print(round(time.time()-t0),'s',*a,flush=True)
names=[]
def make(w):
    def f(P):
        F=[]; names.clear()
        for ka in (1.0,):
            G=gather(P,w,ka)
            for dip in ('m0','m2'):
                for fam in (cubic,bonds,selfs,touch):
                    N,X=fam(G,dip); names.extend(f'{dip}|{n}' for n in N); F.append(X)
        F.append(forms.rounds(P,w)[:,None]); names.append('rounds'); F.append(forms.atoms(P,w)[:,None]); names.append('atoms'); return np.concatenate(F,1)
    return f
q=np.load(OUT+"snap_fours.npz"); z=np.load(OUT+"snap_crowds.npz"); fF=make(forms.FOUR); fC=make(forms.CROWD)
X=np.stack([fourthF(q['P'][:,a],fF) for a in (0,1)],1); say('fours',X.shape); np.savez(OUT+'feats_fours.npz',X=X,names=np.array(names))
for n in (5,9,17):
    P=z[f'P{n}']; X=np.stack([pastF(P[:,a],fC) for a in (0,1)],1); say(n,X.shape); np.savez(OUT+f'feats_{n}.npz',X=X,i=z[f'i{n}'],names=np.array(names))
# a check on the law's own scorer
f=lambda P:forms.rounds(P,forms.CROWD); a=np.array([[forms.past(z['P9'][i][a],f) for a in (0,1)] for i in range(3)]); b=np.load(OUT+'feats_9.npz')['X'][:3,:,-2]; print('rounds on crowds of 9, by forms.past and here',np.abs(a-b).max())
