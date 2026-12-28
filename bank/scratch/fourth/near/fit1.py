# which families of products carry what the two rounds leave: ridge on fours, folds by whole sets of four; then the crowds unseen
import sys,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near4 import *
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near/'; q=np.load(D+'snap_fours.npz'); z=np.load(D+'snap_crowds.npz'); F=np.load(D+'feats_fours.npz'); nm=list(F['names']); X4=es(F['X']); Y4=es(q['four']); n=len(Y4); W=np.array([1,0.25])     # the slope weighs a quarter
C={k:np.load(D+f'feats_{k}.npz')['X'] for k in (5,9,17)}; XC={k:es(v) for k,v in C.items()}; YC={k:es(z[f'past{k}']) for k in (5,9,17)}
rng=np.random.default_rng(1); fold=rng.integers(0,8,n)
def solve(A,y,lam): s=np.sqrt((A*A).mean(0))+1e-12; B=A/s; return np.linalg.solve(B.T@B+lam*len(A)*np.eye(A.shape[1]),B.T@y)/s
def fam(f): return [i for i,x in enumerate(nm) if f(x)]
def run(tag,I,base,lam=1e-4,show=True):
    b=nm.index(base); A=(X4[:,:,I]*W[None,:,None]); r=(Y4-X4[:,:,b])*W; p=np.zeros_like(r)
    for k in range(8):
        t=fold!=k; c=solve(A[t].reshape(-1,len(I)),r[t].ravel(),lam); p[~t]=A[~t]@c
    d=(r-p)/W; c=solve(A.reshape(-1,len(I)),r.ravel(),lam); out=[]
    s0=np.sqrt((((Y4-X4[:,:,b]))**2).mean(0)); s='%-44s %3d  fours held out %.4f|%.3f (of %.4f|%.3f)'%(tag,len(I),*np.sqrt((d**2).mean(0)),*s0)
    if show:
        for k in (5,9,17):
            dd=YC[k]-XC[k][:,:,b]-XC[k][:,:,I]@c; nam=z[f'name{k}']
            for ph in ('liq300','liq260','ice240'):
                t=nam==ph; s+='\n        %2d %s %3d  %+.3f +- %.3f | %+.2f +- %.2f  rms %.3f|%.2f'%(k,ph,t.sum(),dd[t][:,0].mean(),dd[t][:,0].std()/t.sum()**.5,dd[t][:,1].mean(),dd[t][:,1].std()/t.sum()**.5,*np.sqrt((dd[t]**2).mean(0)))
    print(s,flush=True); return c,d
if __name__=='__main__':
    for base in ('rounds','atoms'):
        print('BASE',base)
        for dip in ('m0','m2'):
            fs=dict(cubic=lambda x:x.startswith(dip+'|') and ':' not in x and '.' not in x and 'T' not in x,bonds=lambda x:x.startswith(dip+'|s:') and '.' not in x or x.startswith(dip+'|h:'),selfs=lambda x:x.startswith(dip+'|') and x[3:5] in('g:','t:','o:','x:'),touch=lambda x:x.startswith(dip+'|') and ('.m' in x or 'T' in x))
            I={k:fam(f) for k,f in fs.items()}
            for t in (['cubic'],['bonds'],['selfs'],['touch'],['bonds','touch'],['bonds','selfs','touch'],['cubic','bonds','selfs','touch']): run(dip+' '+'+'.join(t),sum((I[k] for k in t),[]),base,show=(len(t)>1))
