# the part past second order less C9's far third, formed on the near third's own 748 columns: folds of whole draws, the sums a molecule on whole slabs
import json,sys,numpy as np
from scipy.linalg import cho_factor,cho_solve
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/'; B0=0.529177210903; EDGE=[2.9,3.2,3.6,4.0,4.6,5.6]
def cols(f,n): return np.fromfile(D+f,dtype=np.float32).reshape(n,748).astype(float)
R=json.load(open(D+'fit_all.json')); A=cols('fit_all.f32',len(R)); y=np.array([r['y'] for r in R]); far=np.array([r['far'] for r in R])
def mid(x): O=np.array(x).reshape(-1,3,3,3)[:,:,0]*B0; return np.sort(np.stack([np.linalg.norm(O[:,a]-O[:,b],axis=1) for a,b in((0,1),(0,2),(1,2))],1),1)[:,1]
ms=mid([r['x'] for r in R]); sh=np.searchsorted(EDGE,ms); frm=np.array([r['from'] for r in R]); draws=np.unique([r['draw'] for r in R],return_inverse=True)[1]
# the older rows are twins at two spreads and near copies: one group where the 27 distances between waters, in their best order, differ by less than 7% rms
import itertools
def groups(x):
    X_=np.array(x).reshape(-1,9,3); d=np.linalg.norm(X_[:,:,None]-X_[:,None],axis=-1); iu=[(i,j) for i in range(9) for j in range(9) if i<j and i//3!=j//3]; ia=[i for i,j in iu]; ja=[j for i,j in iu]; PM=[]
    for m in itertools.permutations(range(3)):
        for h in itertools.product((0,1),repeat=3): PM.append(sum(([3*m[k]]+([3*m[k]+1,3*m[k]+2] if h[k]==0 else [3*m[k]+2,3*m[k]+1]) for k in range(3)),[]))
    base=np.log(d[:,ia,ja]); n=len(d); near=np.full((n,n),9.0)
    for q in PM: e=np.log(d[:,q][:,:,q][:,ia,ja]); near=np.minimum(near,np.sqrt(((base[:,None]-e[None])**2).mean(-1)))
    par=list(range(n))
    def root(a):
        while par[a]!=a: a=par[a]
        return a
    for a,b in np.argwhere(near<0.07): par[root(a)]=root(b)
    return np.array([root(a) for a in range(n)])
o_=np.where(frm=='old')[0]; g_=groups([R[i]['x'] for i in o_]); draws=np.unique([f'o{g_[list(o_).index(i)]}' if frm[i]=='old' else R[i]['draw'] for i in range(len(R))],return_inverse=True)[1]
FAR=False   # whether C9's own strength is free beside
def solve(k,ridge,size,mu,extra=False):
    # rows k; twins as their mean and their difference
    B=A[k]; yy=y[k]; w=1/size[sh[k]]; sc=1/np.sqrt((B**2).mean(0)+1e-30); B=B*sc
    if extra: e=far[k]/np.sqrt((far[k]**2).mean())*3; B=np.concatenate([B,e[:,None]],1)
    B=B*w[:,None]; yy=yy*w; idx={}; 
    for q,i in enumerate(k):
        if frm[i] in('ice','liq'): idx.setdefault(draws[i],[]).append(q)
    for v in idx.values():
        if len(v)==2: a,b=v; m=((B[a]+B[b])/2**.5).copy(); d=((B[b]-B[a])/2**.5*mu**.5).copy(); B[a],B[b]=m,d; m=(yy[a]+yy[b])/2**.5; d=(yy[b]-yy[a])/2**.5*mu**.5; yy[a],yy[b]=m,d
    K=B@B.T; K[np.diag_indices(len(K))]+=ridge; al=cho_solve(cho_factor(K),yy); c=B.T@al
    if extra: return np.concatenate([c[:-1]*sc,[c[-1]/np.sqrt((far[k]**2).mean())*3]])
    return c*sc
def folds(ridge,size,mu,keep=None,extra=False,nf=10,seed=1):
    n=len(y); keep=np.ones(n,bool) if keep is None else keep; f=np.random.default_rng(seed).integers(0,nf,draws.max()+1)[draws]; p=np.full(n,np.nan)
    for q in range(nf):
        te=np.where((f==q)&keep)[0]
        if len(te): c=solve(np.where((f!=q)&keep)[0],ridge,size,mu,extra); p[te]=A[te]@c[:748]+(far[te]*c[748] if extra else 0)
    return p
def shells(r,k): return ' '.join('%.4f'%((r[k&(sh==s)]**2).mean()**.5) if (k&(sh==s)).any() else '  .   ' for s in range(7))
DR={}
for n in('ice','liq'):
    a=json.load(open(D+f'second_{n}.json')); b=json.load(open(D+f'past_{n}.json')); DR[n]=(a,b)
S2=cols('second.f32',9586); P2={p['id']:i for i,p in enumerate(json.load(open(D+'second/second.json')))}; S1=cols('list.f32',956); P1={p['id']:i for i,p in enumerate(json.load(open(D+'list.json')))}
C2=np.array([c['far'] for c in json.load(open(D+'second_cols.json'))]); C1=np.array([c['far'] for c in json.load(open(D+'list_cols.json'))])
def whole(c,n):   # the form's sum a molecule by both sets of draws, weighed by their noise
    out=[]
    for L,M,P,F in((DR[n][0],S2,P2,C2),(DR[n][1],S1,P1,C1)):
        v=M@c[:748]+(F*c[748] if len(c)>748 else 0); e=np.array([[0,0] if d.get('none') else [v[P[f"{d['i']}:{q}"]]/d['chance'] for q in 'mp'] for d in L]); m=e.mean(1); g=(e[:,1]-e[:,0])/0.09; k=len(L)**.5; out.append((m.mean(),m.std()/k,g.mean(),g.std()/k))
    return out
def rest(r,n):    # what is left on the fresh draws, by their chances
    e={}
    for i in np.where(frm==n)[0]: e.setdefault(draws[i],{})[R[i]['s']]=r[i]/R[i]['chance']
    e=np.array([[v[0],v[1]] for v in e.values() if len(v)==2]); 
    if len(e)<3: return None
    m=e.mean(1); g=(e[:,1]-e[:,0])/0.09; k=len(e)**.5; return len(e),m.mean(),m.std()/k,g.mean(),g.std()/k
if __name__=='__main__':
    n=len(y); allk=np.arange(n); fresh=np.isin(frm,('ice','liq')); print(n,'rows; rows a shell',np.bincount(sh,minlength=7)); print('groups',draws.max()+1,'of them old',len(set(g_))); print('lines  old ',shells(y,frm=='old'),'| fresh',shells(y,fresh))
    size=np.array([0.02,0.012,0.012,0.012,0.007,0.004,0.0015])
    for extra in(False,True):
        for ridge in(1e-2,1,10,100,1000,10000):
            p=folds(ridge,size,20.0,extra=extra); r=y-p; c=solve(allk,ridge,size,20.0,extra); w=[whole(c,q) for q in('ice','liq')]
            print('C9 free ' if extra else 'C9 as is','ridge %6.3f rms %.4f old'%(ridge,(r**2).mean()**.5),shells(r,frm=='old'),'| fresh',shells(r,fresh),'| form: ice %+.3f+-%.3f %+.2f+-%.2f (%+.3f %+.2f), liq %+.3f+-%.3f %+.2f+-%.2f (%+.3f %+.2f)'%(*w[0][0],w[0][1][0],w[0][1][2],*w[1][0],w[1][1][0],w[1][1][2]))
