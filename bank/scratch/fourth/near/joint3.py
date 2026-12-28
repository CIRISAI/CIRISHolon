# ridge on fours, or on fours and crowds, folds by whole sets of four and by whole crowds (a middle water's 5, 9 and 17 together)
import sys,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near4 import es
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near/'; W=np.array([1,0.25]); SIG={4:0.02,5:0.04,9:0.12,17:0.23}; PH=('liq300','liq260','ice240')
class Data:
    def __init__(s,tag,tagc=None,K=8):
        tagc=tagc or tag; q=np.load(D+'snap_fours.npz'); z=np.load(D+'snap_crowds.npz'); F=np.load(D+f'x_{tag}_4.npz'); s.nm=[str(x) for x in F['names']]; s.X={4:es(F['X'].astype(float))}; s.Y={4:es(q['four'])}; s.kind=q['kind']; s.name4=q['name']; s.ch=q['chance']; rng=np.random.default_rng(2); s.f={4:rng.integers(0,K,len(s.Y[4]))}; s.N={4:q['name']}; s.K=K
        ids=np.unique(np.concatenate([z[f'i{k}'] for k in (5,9,17)])); fc=dict(zip(ids.tolist(),rng.permutation(len(ids))%K))
        for k in (5,9,17): s.X[k]=es(np.load(D+f'x_{tagc}_{k}.npz')['X'].astype(float)); s.Y[k]=es(z[f'past{k}']); s.N[k]=z[f'name{k}']; s.f[k]=np.array([fc[int(i)] for i in z[f'i{k}']])
        s.r={k:s.Y[k]-s.X[k][:,:,0] for k in s.Y}
    def pick(s,*fams): return [i for i,x in enumerate(s.nm) if any(x.startswith(f) for f in fams)]
    def fit(s,I,use=(4,),lam=1.0,mask=None,sig=SIG,wt4=None):
        A=[];y=[]
        for k in use:
            m=np.ones(len(s.Y[k]),bool) if mask is None else mask[k]; g=W[None]/sig[k]
            if k==4 and wt4 is not None: g=g*wt4[m][:,None]
            A.append((s.X[k][m][:,:,I]*g[...,None]).reshape(-1,len(I))); y.append((s.r[k][m]*g).ravel())
        A=np.concatenate(A); y=np.concatenate(y); sc=np.sqrt(((s.X[4][:,:,I]*W[None,:,None])**2).mean((0,1)))/sig[4]+1e-12; B=A/sc; return np.linalg.solve(B.T@B+lam*np.eye(len(I)),B.T@y)/sc
    def left(s,I,use=(4,),lam=1.0,**k):      # held out where formed on, plain where not
        out={n:np.zeros_like(s.r[n]) for n in s.r}
        for t in range(s.K):
            c=s.fit(I,use,lam,mask={n:s.f[n]!=t for n in s.r},**k)
            for n in s.r: m=s.f[n]==t; out[n][m]=s.r[n][m]-s.X[n][m][:,:,I]@c
        c=s.fit(I,use,lam,**k)
        for n in s.r:
            if n not in use: out[n]=s.r[n]-s.X[n][:,:,I]@c
        return c,out
    def show(s,tag,I,out,short=False):
        l='%-46s %3d  fours held out %.4f|%.3f'%(tag,len(I),*np.sqrt((out[4]**2).mean(0)))
        for k in (5,9,17):
            l+='\n   %2d '%k
            for ph in PH: t=s.N[k]==ph; d=out[k][t]; n=t.sum()**.5; l+=' %s %+.3f±%.3f|%+.2f±%.2f (%.3f|%.2f)'%(ph,d[:,0].mean(),d[:,0].std()/n,d[:,1].mean(),d[:,1].std()/n,*np.sqrt((d**2).mean(0)))
        print(l,flush=True)
    def go(s,tag,I,use=(4,),lam=1.0,**k): c,o=s.left(I,use,lam,**k); s.show(tag,I,o); return c,o
if __name__=='__main__':
    for tag in sys.argv[1:]:
        d=Data(tag); print('=====',tag); s0=np.sqrt((d.r[4]**2).mean(0)); print('two rounds alone: fours %.4f|%.3f'%tuple(s0)); d.show('two rounds alone',[],d.r)
        for use in ((4,),(4,5,9,17)):
            print('--- formed on',use)
            for fams in (('touch','selfs','bonds'),('middle','touch'),('middle','touch','selfs','bonds'),('middle','touch','selfs','bonds','cubic')): d.go('+'.join(fams),d.pick(*fams),use)
