# what the found part adds over ALL crowds of the lists, solved or not: against the law's two rounds; at each water's own strengths in the crowd's functions, and at the law's
import sys,time,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near20 import *; import strength2 as ST; from build4 import own,BIG
z=np.load(D+'snap_crowds.npz'); cS=np.load(D+'strength2_c.npy'); t0=time.time(); out={}
for tag in ('os','flatend'):
    nm,c=load(tag); J=np.load(D+f'numbers_{tag}.npz')['jack']; K=len(J)
    for where in (('own','law') if tag=='os' else ('crowd',)):
        for n in (5,9,17):
            P=z[f'all_P{n}']; ph=z[f'all_name{n}']; X=[]
            for a in (0,1): S=own(P[:,a],cS,BIG) if where=='own' else flatS(forms.LAW if where=='law' else forms.CROWD,P[:,a]); X.append(pastS(P[:,a],S,lambda p,s:parts(p,s,nm)))
            X=es(np.stack(X,1)); E2,EE,F=X[:,:,0],X[:,:,1],X[:,:,2:]; out[f'{tag}_{where}_{n}']=X
            for p in ('liq300','liq260','ice240'):
                t=ph==p; q=t.sum()**.5; add=(EE-E2)[t]+F[t]@c; end=(EE-E2)[t]; jk=np.array([(F[t]@j).mean(0) for j in J]); je=((K-1)/K*((jk-jk.mean(0))**2).sum(0))**.5; whole=E2[t]+add
                print('%-7s strengths %-5s %2d %s %3d: two rounds %+.3f | %+.2f ; the found part adds %+.3f ± %.3f (draw) ± %.3f (numbers) | %+.2f ± %.2f ± %.2f, of it the rounds to the end %+.3f | %+.2f ; whole %+.3f | %+.2f'%(tag,where,n,p,t.sum(),*E2[t].mean(0),add[:,0].mean(),add[:,0].std(ddof=1)/q,je[0],add[:,1].mean(),add[:,1].std(ddof=1)/q,je[1],*end.mean(0),*whole.mean(0)),flush=True)
        print(round(time.time()-t0),'s',flush=True)
np.savez(D+'lists.npz',**out)
