# the wider space's step of a triple (1,747 rows): the kernel's own stream beside the near third's columns with the map's prior and the learnt function, folds of whole groups of near copies
import sys; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/versus.py').read().split("\nif __name__")[0])
import os
R=json.load(open(D+'wide_rows.json')); n=len(R); A=np.fromfile(D+'wide.f32',dtype=np.float32).reshape(n,748).astype(float); y=np.array([r['y'] for r in R]); now=np.array([r['now'] for r in R]); ms=mid([r['x'] for r in R]); sh=np.searchsorted(EDGE,ms); frm=np.array(['old']*n); fresh=np.zeros(n,bool)
def grp(x,cut=0.07):
    X_=np.array(x).reshape(-1,9,3); d=np.linalg.norm(X_[:,:,None]-X_[:,None],axis=-1); iu=[(i,j) for i in range(9) for j in range(9) if i<j and i//3!=j//3]; ia=[i for i,j in iu]; ja=[j for i,j in iu]; base=np.log(d[:,ia,ja]).astype(np.float32); m=len(d); par=list(range(m)); so=np.sort(np.log(d[:,[0,0,3],[3,6,6]]),1)
    def root(a):
        while par[a]!=a: a=par[a]
        return a
    PM=[]
    for q in itertools.permutations(range(3)):
        for h in itertools.product((0,1),repeat=3): PM.append(sum(([3*q[k]]+([3*q[k]+1,3*q[k]+2] if h[k]==0 else [3*q[k]+2,3*q[k]+1]) for k in range(3)),[]))
    P=[np.log(d[:,q][:,:,q][:,ia,ja]).astype(np.float32) for q in PM]; near=np.abs(so[:,None]-so[None]).max(-1)<0.16; I,J=np.where(np.triu(near,1)); hit=np.zeros(len(I),bool)
    for e in P:
        for s in range(0,len(I),200000): z=slice(s,s+200000); hit[z]|=((base[I[z]]-e[J[z]])**2).mean(1)<cut**2
    for a,b in zip(I[hit],J[hit]): par[root(a)]=root(b)
    return np.array([root(a) for a in range(m)])
f_=D+'wide_groups.npy'; g_=np.load(f_) if os.path.exists(f_) else grp([r['x'] for r in R]); np.save(f_,g_); draws=np.unique(g_,return_inverse=True)[1]
CC=json.load(open(D+'wide_cols.json')); T=NS['X']([r['x'] for r in R],CC)
def tell(t,r): print('%-46s rms %.4f |'%(t,(r**2).mean()**.5),' '.join('%.4f'%(r[sh==q]**2).mean()**.5 if (sh==q).any() else '.' for q in range(7)),flush=True)
if __name__=='__main__':
    print(n,'rows',draws.max()+1,'groups; a shell',np.bincount(sh,minlength=7)); tell('the step itself',y); tell('the kernel\'s stream, its own rows in',y-now)
    for eps,lam in((0.1,3),(0.1,30),(1,3),(1,10),(1,30)): tell('columns, eps %.1f lam %d'%(eps,lam),y-cv(white(eps),lam,1.0,nf=5))
    for use in(['atm'],NAMES[:3]+NAMES[4:9]):
        for sig,amp,noise in((1.0,0.08,0.002),(1.0,0.08,0.004)): tell('learnt %d cols sig %.1f noise %.3f'%(len(use),sig,noise),y-cvk(use,sig,amp,noise,nf=5,y=y))
