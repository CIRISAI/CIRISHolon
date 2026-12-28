# the finer sources, slopes and bending of every four and crowd: mid_*.npz
import sys,time,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near4 import *
OUT='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near/'; t0=time.time(); say=lambda *a:print(round(time.time()-t0),'s',*a,flush=True); names=[]
# a check of the field's slopes by a small step: the field of charges and dipoles at a moved seat
def make(w):
    def f(P): N,X=middle(P,w,gather(P,w)); names[:]=N; return X
    return f
q=np.load(OUT+'snap_fours.npz'); z=np.load(OUT+'snap_crowds.npz'); fF=make(forms.FOUR); fC=make(forms.CROWD)
X=np.stack([fourthF(q['P'][:,a],fF) for a in (0,1)],1); say('fours',X.shape); np.savez(OUT+'mid_fours.npz',X=X,names=np.array(names))
for n in (5,9,17): P=z[f'P{n}']; X=np.stack([pastF(P[:,a],fC) for a in (0,1)],1); say(n,X.shape); np.savez(OUT+f'mid_{n}.npz',X=X,i=z[f'i{n}'],names=np.array(names))
