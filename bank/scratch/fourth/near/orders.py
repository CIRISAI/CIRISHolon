# the sets of four, and of five and more, that hold water 0 in the crowds, by form
import sys,itertools,time,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near4 import *
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near/'; z=np.load(D+'snap_crowds.npz'); t0=time.time()
def four0(P,f):      # sum of the four-body parts of the fours that hold water 0. P (c,m,3,3)
    c,m=P.shape[:2]; comb=itertools.combinations; n=m-1; Q=np.array([(0,)+t for t in comb(range(1,m),3)]); T=np.array(list(comb(range(m),3))); R=np.array(list(comb(range(m),2))); e=lambda I:ev(f,P[:,I].reshape(-1,I.shape[1],3,3),4000).reshape(c,len(I),-1)
    e4=e(Q).sum(1); e3=e(T); e2=e(R); z3=(T==0).any(1); z2=(R==0).any(1)
    # each four: f4 - sum of its 4 triples + sum of its 6 pairs
    return e4-(e3[:,z3].sum(1)*(n-2)+e3[:,~z3].sum(1))+(e2[:,z2].sum(1)*((n-1)*(n-2)/2)+e2[:,~z2].sum(1)*(n-2))
w=forms.CROWD; fs=[lambda P:forms.rounds(P,w),lambda P:forms.rounds(P,w,K=None),lambda P:forms.atoms(P,w)]; f=lambda P:np.stack([g(P) for g in fs],1); out={}
for n in (5,9,17):
    P=z[f'P{n}']; 
    if n==17 and len(sys.argv)<2: pass
    A=np.stack([pastF(P[:,a],f) for a in (0,1)],1); B=np.stack([np.concatenate([four0(P[k:k+10,a],f) for k in range(0,len(P),10)]) for a in (0,1)],1); out[f'all{n}']=A; out[f'four{n}']=B; Y=es(z[f'past{n}']); a,b=es(A),es(B); nam=z[f'name{n}']
    for ph in ('liq300','liq260','ice240'):
        t=nam==ph; print(n,ph,t.sum(),'solved %+.3f|%+.2f'%tuple(Y[t].mean(0)),*('; %s: fours %+.3f|%+.2f past fours %+.3f|%+.2f'%(m,*b[t][:,:,j].mean(0),*(a-b)[t][:,:,j].mean(0)) for j,m in enumerate(('rounds','rounds to the end','atoms'))),flush=True)
    print(round(time.time()-t0),'s',flush=True)
np.savez(D+'orders.npz',**out)
