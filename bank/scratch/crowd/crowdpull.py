# the pull of the whole crowd on a middle water's arms by the three points' answer: pairs, triples, past triples; and by the law's own softened answer (crowd.py)
# usage: crowdpull.py rest|ice240|liq300 RC count SHARE OF [vol]
import json,sys,numpy as np
name,RC,count,share,of=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); vol=float(sys.argv[6]) if len(sys.argv)>6 else 1.0; keep=sys.argv; sys.argv=['x']
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/pull7.py').read().split("\nif __name__=='__main__':")[0]); sys.argv=keep
src=open(D+'past7.py').read(); a=src.index('def get(name,vol):'); b=src.index("\nif __name__=='__main__':"); exec(src[a:b])
T=tables(X7); F=get(name,1.0); Fv=get(name,vol) if vol!=1.0 else F
mid=[(j,w) for j,(r,s_) in enumerate(F) for w in np.argsort(np.abs(r[:,0,2]-np.median(r[:,0,2])))[:max(20,240//len(F))]]; rng=np.random.default_rng(5); rng.shuffle(mid); mid=mid[:count][share::of]; out=open(D+f'cp_{name}_{RC:g}_{vol:g}_{share}of{of}.jsonl','w')
def g_and_c(e): return np.stack([(e[...,2]-e[...,1])/(2*h),(e[...,4]-e[...,3])/(2*h),(e[...,6]-e[...,5])/(2*ht),(e[...,1]+e[...,2]-2*e[...,0])/h**2,(e[...,3]+e[...,4]-2*e[...,0])/h**2,(e[...,5]+e[...,6]-2*e[...,0])/ht**2],-1)
for j,w in mid:
    O=F[j][0][:,0]; vv=O-O[w]; vv[:,:2]-=F[j][1]*np.round(vv[:,:2]/F[j][1]); R=np.linalg.norm(vv,axis=1); ids=np.where((R<RC)&(np.arange(len(O))!=w))[0]; r,s_=Fv[j]; dv=r[:,0]-r[w,0]; sh=np.zeros_like(dv); sh[:,:2]=-s_*np.round(dv[:,:2]/s_)
    P=np.concatenate([(r[w]-r[w,0])[None],r[ids]+sh[ids][:,None]-r[w,0]]); Ax=axes(P); n=len(P)-1; I,J=np.triu_indices(n,1)
    e=lambda q:np.stack([energy7(P[q],Ax[q],T,0,p) for p in range(7)],-1)
    e2=e(np.stack([np.zeros(n,int),np.arange(1,n+1)],1)); e3=np.zeros(7)
    for k in range(0,len(I),1500):
        a_,b_=I[k:k+1500]+1,J[k:k+1500]+1; e3+=(e(np.stack([np.zeros_like(a_),a_,b_],1))-e2[a_-1]-e2[b_-1]).sum(0)
    ea=e(np.arange(n+1)[None])[0]; e0=energy7(P[1:][None],Ax[1:][None],T)[0]        # the crowd without the held water does not move with its arms
    law=one(P[0],P[1:]); out.write(json.dumps([int(j),int(w),n,g_and_c(e2.sum(0)).tolist(),g_and_c(e3).tolist(),g_and_c(ea-e2.sum(0)-e3).tolist(),(law[0]).tolist(),(law[1]).tolist(),(law[2]-law[0]-law[1]).tolist()])+'\n'); out.flush()
