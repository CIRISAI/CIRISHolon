# fours drawn by their weight, for a sum over all fours a molecule that no choice of kinds biases
# usage: draw4.py ice240|liq300 WATERS DRAWS SEED FIRST    -> list_<name>_<SEED>.json
# a middle water of a kept frame, every three of its neighbours within 11 bohr of it, DRAWS of them taken with a chance that goes as the size of what x8 holds in the four, and 0.003 kJ/mol beside; the chance is kept
import json,sys,itertools,time,numpy as np
name,waters,draws,seed,first=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'
R7=open(D+'refit7.py').read(); exec(R7[:R7.index("z=np.load(D+'fours360.npz')")]); exec(R7[R7.index('def damp(r,a)'):R7.index('def words(P,x)')]); s7=open(D+'past7.py').read(); exec(s7[s7.index('def get(name,vol)'):s7.rindex("if __name__=='__main__':")]); X8=np.load(D+'x8.npy'); RC=11.0
rng=np.random.default_rng(seed); F=get(name,1.0); out=[]; sums=[]; t0=time.time(); I3={}
def fours(P):      # x8 past triples of every four that holds water 0: P (n+1,3,3)
    n=len(P)-1; e=lambda q:np.concatenate([three(P[q[k:k+4000]],X8) for k in range(0,len(q),4000)]); T2=np.array(list(itertools.combinations(range(n+1),2))); T3=np.array(list(itertools.combinations(range(n+1),3)))
    m2=np.zeros((n+1,)*2); m2[tuple(T2.T)]=e(T2); m3=np.zeros((n+1,)*3); m3[tuple(T3.T)]=e(T3); q=np.array([(0,)+t for t in itertools.combinations(range(1,n+1),3)]); e4=e(q)
    for t in itertools.combinations(range(4),3): e4=e4-m3[tuple(q[:,list(t)].T)]
    for t in itertools.combinations(range(4),2): e4=e4+m2[tuple(q[:,list(t)].T)]
    return q,e4
for k in range(waters):
    j=int(rng.integers(len(F))); r,s_=F[j]; O=r[:,0]; mid=np.argsort(np.abs(O[:,2]-np.median(O[:,2])))[:150]; w=int(mid[rng.integers(150)]); v=O-O[w]; sh=np.zeros_like(v)
    if s_: sh[:,:2]=-s_*np.round(v[:,:2]/s_)
    d=np.linalg.norm(v+sh,axis=1); ids=np.where((d<RC)&(np.arange(len(O))!=w))[0]; P=np.concatenate([(r[w]-O[w])[None],r[ids]+sh[ids][:,None]-O[w]]); q,e4=fours(P); p=np.abs(e4)+0.003; p=p/p.sum(); sums.append(e4.sum()/4)
    for z in rng.choice(len(p),size=draws,p=p): out.append(dict(i=first+len(out),name=name,frame=j,w=w,k=k,near=len(ids),chance=float(p[z]),x8=round(float(e4[z]),6),sum8=round(float(e4.sum()/4),5),P=np.round(P[q[z]],7).tolist()))
json.dump(out,open(D+f'third/list_{name}_{seed}.json','w'),separators=(',',':')); a=np.array(sums); est=np.array([o['x8']/o['chance']/4 for o in out]); print(name,len(out),'fours of',waters,'waters',round(time.time()-t0),'s; the whole sums %.3f ± %.3f, by the drawn alone %.2f ± %.2f'%(a.mean(),a.std(ddof=1)/len(a)**.5,est.mean(),est.std(ddof=1)/len(est)**.5))
