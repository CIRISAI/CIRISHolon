# how large a crowd shows the whole of what waters do past triples: everything past triples that holds the middle water, in crowds of its N nearest, by x8 and by the law's two rounds; the mean and the scatter over middle waters of x8 less the law
import json,sys,itertools,time,numpy as np
sys.argv=['x']; ns={}; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/third/rounds.py').read().split("\nif __name__")[0],ns); both=ns['both']
def go():
    D_='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; g={}; R7=open(D_+'refit7.py').read(); exec(R7[:R7.index("z=np.load(D+'fours360.npz')")],g); exec(R7[R7.index('def damp(r,a)'):R7.index('def words(P,x)')],g); s7=open(D_+'past7.py').read(); exec(s7[s7.index('def get(name,vol)'):s7.rindex("if __name__=='__main__':")],g); X8=np.load(D_+'x8.npy'); three=g['three']; get=g['get']; t0=time.time()
    def past(P,f):     # P (n+1,3,3), water 0 in the middle: whole with it less whole without it less its pairs and triples
        n=len(P)-1; T=np.array([(0,)+t for t in itertools.combinations(range(1,n+1),2)]); pr=np.array(list(itertools.combinations(range(n+1),2))); m=np.zeros((n+1,n+1)); e2=f(P[pr]); m[pr[:,0],pr[:,1]]=e2; e3=f(P[T])-m[0,T[:,1]]-m[0,T[:,2]]-m[T[:,1],T[:,2]]; return f(P[None])[0]-f(P[None,1:])[0]-m[0].sum()-e3.sum()
    law=lambda q:both(q)[:,3]; end=lambda q:both(q)[:,0]; mod=lambda q:np.concatenate([three(q[k:k+500],X8) for k in range(0,len(q),500)])
    for name,seed in (('ice240',31),('liq300',32)):
        F=get(name,1.0); rng=np.random.default_rng(seed); W=[]; NS=(6,8,10,12,14,16,20)
        for k in range(24):
            j=int(rng.integers(len(F))); r,s_=F[j]; O=r[:,0]; mid=np.argsort(np.abs(O[:,2]-np.median(O[:,2])))[:150]; w=int(mid[rng.integers(150)]); v=O-O[w]; sh=np.zeros_like(v); sh[:,:2]=-s_*np.round(v[:,:2]/s_); d_=np.linalg.norm(v+sh,axis=1); o=np.argsort(d_)[:21]; P=r[o]+sh[o][:,None]-O[w]; rec=[]
            for N in NS:
                q=[]
                for ln in (-0.03,0.03): Q=P[:N+1,:1]*np.exp(ln/3)+(P[:N+1]-P[:N+1,:1]); q.append([past(Q,mod),past(Q,law),past(Q,end)])
                rec.append(q)
            W.append(rec)
            if k==0: print(name,'one water',round(time.time()-t0),'s; distances of the 12th, 16th, 20th',np.sort(d_)[[12,16,20]]*0.529177,flush=True)
        W=np.array(W); print(name,len(W),'waters',round(time.time()-t0),'s')      # waters, N, volume, model
        for a,N in enumerate(NS):
            e=W[:,a].mean(1); s=(W[:,a,1]-W[:,a,0])/0.06; q=len(W)**.5; x=e[:,0]-e[:,1]; y=s[:,0]-s[:,1]; full=(W[:,-1].mean(1)[:,0]-W[:,-1].mean(1)[:,1],((W[:,-1,1]-W[:,-1,0])/0.06)[:,0]-((W[:,-1,1]-W[:,-1,0])/0.06)[:,1])
            print('  %2d around: x8 %+.3f | %+.2f, law %+.3f | %+.2f, the end %+.3f | %+.2f ; x8 less the law %+.3f (scatter %.3f) | %+.2f (%.2f); what 20 around add to it: scatter %.3f | %.2f, mean %+.3f | %+.2f'%(N,e[:,0].mean(),s[:,0].mean(),e[:,1].mean(),s[:,1].mean(),e[:,2].mean(),s[:,2].mean(),x.mean(),x.std(ddof=1),y.mean(),y.std(ddof=1),(full[0]-x).std(ddof=1),(full[1]-y).std(ddof=1),(full[0]-x).mean(),(full[1]-y).mean()),flush=True)
go()
