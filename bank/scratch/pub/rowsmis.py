# the map's misfit on its own rows (kernel's solves) beside the error learnt from the published solves: rowsmis.py pairs|thirds N
import sys,time,numpy as np
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/'; sys.path.insert(0,S+'boxes'); import law7box as LB
which,N=sys.argv[1],int(sys.argv[2]); law_=LB.Law(S+'boxes/rigid.json'); nw=2 if which=='pairs' else 3
c=np.fromfile(S+f'pub/rows_{which}_c.f64').reshape(-1,nw,3,3); v=np.fromfile(S+f'pub/rows_{which}_v.f64').reshape(-1,7); rng=np.random.default_rng(5); t=time.time()
if which=='pairs': word=v[:,0]+v[:,1]+v[:,2]; ok=(word<12)&(v[:,5]>=0); OO=np.linalg.norm(c[:,1,0]-c[:,0,0],axis=1)*LB.B0; ok&=OO<7.5
else: word=v[:,0]+np.nan_to_num(v[:,2])+np.nan_to_num(v[:,3]); d=[np.linalg.norm(c[:,a,0]-c[:,b,0],axis=1)*LB.B0 for a,b in ((0,1),(0,2),(1,2))]; OO=np.max(d,0); ok=OO<8.4
i=np.where(ok)[0]; i=np.sort(rng.permutation(i)[:N]); one=LB.energy(law_,c[0][:1]); e=[]
for k in i:
    if which=='pairs': e.append(LB.energy(law_,c[k])-2*one)
    else: e.append(LB.energy(law_,c[k])-sum(LB.energy(law_,c[k][list(q)]) for q in ((0,1),(0,2),(1,2)))+3*one)
e=np.array(e)*LB.KJ; mis=e-word[i]; print(which,len(i),'rows, %.0f s; law less solve: mean %.4f rms %.4f'%(time.time()-t,mis.mean(),np.sqrt((mis**2).mean())))
np.savez(S+f'pub/rowsmis_{which}.npz',i=i,mis=mis,e=e,word=word[i],OO=OO[i],draw=v[i,5],flag=v[i,6],meets=v[i,4],c=c[i])
for a,b in ((2.3,2.6),(2.6,2.8),(2.8,3.0),(3.0,3.2),(3.2,3.4),(3.4,3.7),(3.7,4.0),(4.0,4.5),(4.5,5),(5,5.5),(5.5,6),(6,7),(7,8.4)):
    m=(OO[i]>=a)&(OO[i]<b)
    if m.sum()>3: print('  %.1f-%.1f %5d word %.3f law less solve %.4f +- %.4f sd %.4f'%(a,b,m.sum(),word[i][m].mean(),mis[m].mean(),mis[m].std()/m.sum()**.5,mis[m].std()))
