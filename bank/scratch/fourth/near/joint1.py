# fours and crowds together, judged on crowds held out (folds by the middle water, its 5, 9 and 17 together) and on fours held out
import sys,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near4 import *
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near/'; q=np.load(D+'snap_fours.npz'); z=np.load(D+'snap_crowds.npz'); F=np.load(D+'feats_fours.npz'); nm=list(F['names']); X4=es(F['X']); Y4=es(q['four']); n=len(Y4); W=np.array([1,0.25])
XC={k:es(np.load(D+f'feats_{k}.npz')['X']) for k in (5,9,17)}; YC={k:es(z[f'past{k}']) for k in (5,9,17)}; IC={k:z[f'i{k}'] for k in (5,9,17)}; NC={k:z[f'name{k}'] for k in (5,9,17)}
rng=np.random.default_rng(2); K=8; f4=rng.integers(0,K,n); ids=np.unique(np.concatenate(list(IC.values()))); fc=dict(zip(ids.tolist(),rng.permutation(len(ids))%K)); FC={k:np.array([fc[int(i)] for i in IC[k]]) for k in IC}
SIG={4:0.027,5:0.055,9:0.15,17:0.28}
def solve(A,y,lam,s): B=A/s; return np.linalg.solve(B.T@B+lam*np.eye(A.shape[1]),B.T@y)/s
def run(tag,I,base,lam=1.0,use=(4,5,9,17),boost=1.0,say=True):
    b=nm.index(base); dat={4:(X4[:,:,I],Y4-X4[:,:,b],f4)}; dat.update({k:(XC[k][:,:,I],YC[k]-XC[k][:,:,b],FC[k]) for k in XC}); s=np.sqrt(((X4[:,:,I]*W[None,:,None])**2).mean((0,1)))+1e-12; P={k:np.zeros_like(v[1]) for k,v in dat.items()}
    s=s/SIG[4]*1.0    # a column of the fours of size one in their own error
    def fit(t):
        A=[];y=[]
        for k in use:
            X,r,f=dat[k]; m=f!=t; g=1/SIG[k]*(boost if k!=4 else 1); A.append((X[m]*W[None,:,None]*g).reshape(-1,len(I))); y.append((r[m]*W*g).ravel())
        return solve(np.concatenate(A),np.concatenate(y),lam,s)
    for t in range(K):
        c=fit(t)
        for k,(X,r,f) in dat.items(): P[k][f==t]=X[f==t]@c
    c=fit(-1); out={k:dat[k][1]-P[k] for k in dat}
    if say:
        l='%-40s %3d  fours %.4f|%.3f'%(tag,len(I),*np.sqrt((out[4]**2).mean(0)))
        for k in (5,9,17):
            for ph in ('liq300','liq260','ice240'): t=NC[k]==ph; d=out[k][t]; l+='\n      %2d %s %3d  %+.3f +- %.3f | %+.2f +- %.2f  rms %.3f|%.2f'%(k,ph,t.sum(),d[:,0].mean(),d[:,0].std()/t.sum()**.5,d[:,1].mean(),d[:,1].std()/t.sum()**.5,*np.sqrt((d**2).mean(0)))
        print(l,flush=True)
    return c,out
def pick(dip,fams):
    fs=dict(cubic=lambda x:x.startswith(dip+'|') and ':' not in x and '.' not in x and 'T' not in x,bonds=lambda x:x.startswith(dip+'|s:') and '.' not in x or x.startswith(dip+'|h:'),selfs=lambda x:x.startswith(dip+'|') and x[3:5] in('g:','t:','o:','x:'),touch=lambda x:x.startswith(dip+'|') and ('.m' in x or 'T' in x))
    return [i for i,x in enumerate(nm) if any(fs[f](x) for f in fams)]
if __name__=='__main__':
    for base in ('rounds','atoms'):
        print('BASE',base)
        for fams in (('bonds','touch'),('bonds','selfs','touch'),('cubic','bonds','selfs','touch')):
            for lam in (1.0,30.0): run('m2 '+'+'.join(fams)+f' lam {lam}',pick('m2',fams),base,lam)
