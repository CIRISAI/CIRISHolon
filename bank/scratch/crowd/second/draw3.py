# fours drawn by their weight: a middle water of a frame, every three of its neighbours within 11 bohr, one four picked with a chance that grows with what x8 holds in it; the chance is kept, so the sum over all fours a molecule stands without bias
# usage: draw3.py COUNT_A_PHASE SEED    -> list3.json
import json,sys,itertools,time,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; count,seed=int(sys.argv[1]),int(sys.argv[2]); R7=open(D+'refit7.py').read(); exec(R7[:R7.index("z=np.load(D+'fours360.npz')")]); exec(R7[R7.index('def damp(r,a)'):R7.index('def words(P,x)')]); qs=np.array([-2*q0,q0,q0]); s7=open(D+'past7.py').read(); exec(s7[s7.index('def get(name,vol)'):s7.rindex("if __name__=='__main__':")]); X8=np.load(D+'x8.npy'); RC=11.0
def four(f,P):
    out=0.0
    for m in(2,3,4):
        for t in itertools.combinations(range(4),m): out=out+(-1)**(4-m)*f(P[:,list(t)])
    return out
ex=lambda P: three(P,X8); el=lambda P: lawans(P,axes(P)).sum(1)
rng=np.random.default_rng(seed); out=[]; t0=time.time(); sums={n:[] for n in('rest','ice240','liq300')}; F={n:get(n,1.0) for n in sums}
for i in range(3*count):
    n=('ice240','liq300','rest')[i%3]; j=int(rng.integers(len(F[n]))); r,s_=F[n][j]; O=r[:,0]; mid=np.argsort(np.abs(O[:,2]-np.median(O[:,2])))[:150]; w=int(mid[rng.integers(150)]); v=O-O[w]; sh=np.zeros_like(v)
    if s_: sh[:,:2]=-s_*np.round(v[:,:2]/s_)
    R=np.linalg.norm(v+sh,axis=1); ids=np.where((R<RC)&(np.arange(len(O))!=w))[0]; P=r[ids]+sh[ids][:,None]-O[w]; X=r[w]-O[w]; T=np.array(list(itertools.combinations(range(len(ids)),3))); Q=np.concatenate([np.broadcast_to(X,(len(T),1,3,3)),P[T]],1); e8=np.concatenate([four(ex,Q[k:k+1500]) for k in range(0,len(Q),1500)]); eL=np.concatenate([four(el,Q[k:k+1500]) for k in range(0,len(Q),1500)])
    q=np.abs(e8)+0.5*np.abs(e8-eL)+0.002; q=q/q.sum(); k=int(rng.choice(len(q),p=q)); sums[n].append((e8.sum()/4,eL.sum()/4,len(T),np.abs(e8).sum()/4)); dd=np.linalg.norm(Q[k][:,None,0]-Q[k][None,:,0],axis=-1); bonds=int(((dd<6.24)&(dd>0)).sum()//2)
    out.append(dict(i=10000+i,name=n,kind='drawn%d'%bonds,frame=j,w=w,near=len(ids),chance=float(q[k]),x8=round(float(e8[k]),5),law=round(float(eL[k]),5),sum8=round(float(e8.sum()/4),5),sumlaw=round(float(eL.sum()/4),5),P=np.round(Q[k],7).tolist()))
json.dump(out,open('list3.json','w'),separators=(',',':')); print(len(out),'fours',round(time.time()-t0),'s')
for n in sums: a=np.array(sums[n]); se=a.std(0,ddof=1)/len(a)**.5; print(n,'fours alone a molecule: x8 %.3f ± %.3f, law %.3f ± %.3f; sizes added %.2f, %d fours a water'%(a[:,0].mean(),se[0],a[:,1].mean(),se[1],a[:,3].mean(),a[:,2].mean()))
from collections import Counter; print(Counter((r['name'],r['kind']) for r in out))
