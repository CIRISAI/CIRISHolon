# on trial, a control for a sum only (never laid in the law): the law's leftover on solved triples learnt by a smooth function of the 27 distances between waters, even under every swap of waters and of a water's hydrogens
# leftover = solved second-order third - (field + C9 + near columns formed on second order alone); python gp.py [M] [ell] [noise]
import json,glob,sys,time,itertools,os,numpy as np
from scipy.linalg import cho_factor,cho_solve
ARG=sys.argv[1:]; D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/'; B0=0.529177210903; M=int(ARG[0]) if ARG else 3000; ELL=float(ARG[1]) if len(ARG)>1 else 0.35; NOI=float(ARG[2]) if len(ARG)>2 else 0.15; t0=time.time()
IA=[];IB=[];TY=[]
for a,b in((0,1),(0,2),(1,2)):
    for i in range(3):
        for j in range(3): IA.append(3*a+i); IB.append(3*b+j); TY.append((i>0)+(j>0))
IA=np.array(IA);IB=np.array(IB); at={}
for k in range(27): at[(IA[k],IB[k])]=k; at[(IB[k],IA[k])]=k
PM=[]
for m in itertools.permutations(range(3)):
    for h in itertools.product((0,1),repeat=3):
        q=[]
        for w in range(3): q+=[3*m[w]]+([3*m[w]+1,3*m[w]+2] if h[w]==0 else [3*m[w]+2,3*m[w]+1])
        PM.append([at[(q[IA[k]],q[IB[k]])] for k in range(27)])
PM=np.array(PM); W=np.array([(1.0,1.0,0.7)[t] for t in TY],dtype=np.float32)
def feats(x):   # x [n,9,3] bohr -> [n,27]: exp(-r/2.2 A), and the size a leftover can have
    d=np.linalg.norm(x[:,IA]-x[:,IB],axis=-1)*B0; o=np.sort(d[:,[0,9,18]],1); m=o[:,1]; s=np.interp(m,[2.4,2.75,2.95,3.2,3.6,4.0,4.6,5.6,7.0,9.0],[.12,.095,.075,.055,.036,.023,.013,.006,.002,.0006]); return (np.exp(-(d-2.0)/1.6)*W).astype(np.float32),s.astype(np.float32)
def gram(F,s,Z,sz):
    K=np.zeros((len(F),len(Z)),dtype=F.dtype); f2=(F**2).sum(1)[:,None]; z2=(Z**2).sum(1)[None]; g=-0.5/ELL**2
    for p in PM: e=f2+z2-2*F@Z[:,p].T; e*=g; np.exp(e,out=e); K+=e
    return K*s[:,None]*sz[None]
def rows():
    X=np.array([r['x'] for r in json.load(open(D+'maprows.json'))]).reshape(-1,9,3); y=np.load(D+'mapmiss.npy') if False else None
    R=json.load(open(D+'maprows2.json')); C=json.load(open(D+'mapcols.json')); A=np.memmap(D+'map.f32',dtype=np.float32,mode='r').reshape(-1,748); c=np.array(json.load(open(D+'numbers.json'))['plain3']['C'],dtype=np.float32); y=np.array([r[0] for r in R])-np.array([q['bend'] for q in C])-np.array(A@c)
    return X,y
def fresh():   # the 9,586: law = field + near by the same numbers
    s={}
    for f in glob.glob(D+'got/second_*.jsonl'):
        for l in open(f):
            r=json.loads(l)
            if r['why']==0: s[r['id']]=r['said'][0]
    PL=json.load(open(D+'second/second.json')); law=json.load(open(D+'second_cols.json')); out={}
    for p,c in zip(PL,law):
        if p['id'] in s: out[p['id']]=(np.array(p['x']).reshape(9,3),s[p['id']]-c['bend']-c['near'])
    return out
class Model:
    def __init__(self,X,y,M=M,seed=5):
        rng=np.random.default_rng(seed); F,s=feats(X); pr=s/s.sum(); z=rng.choice(len(F),min(M,len(F)),replace=False,p=pr); self.Z,self.sz=F[z],s[z]; self.ok=np.isfinite(y); A=np.zeros((len(z),len(z))); b=np.zeros(len(z)); Kz=gram(self.Z.astype(float),self.sz.astype(float),self.Z.astype(float),self.sz.astype(float)); self.F,self.s,self.y=F,s,y; self.w=1/(NOI*s)**2; self.K=gram(F,s,self.Z,self.sz); self.Kz=Kz
    def parts(self,k):   # the normal sums of some rows, in f64 by pieces
        A=np.zeros((len(self.Kz),)*2); b=np.zeros(len(self.Kz))
        for q in range(0,len(k),4000): i=k[q:q+4000]; w=np.sqrt(self.w[i]); K=self.K[i].astype(float)*w[:,None]; A+=K.T@K; b+=K.T@(self.y[i]*w)
        return A,b
    def end(self,A,b): return cho_solve(cho_factor(A+self.Kz+np.diag(np.diag(self.Kz))*1e-6),b)
    def fit(self,keep): return self.end(*self.parts(keep))
    def say(self,F,s,a): return gram(F,s,self.Z,self.sz)@a.astype(np.float32)
if __name__=='__main__':
    X,y=rows(); fr=fresh(); ids=list(fr); Xf=np.array([fr[i][0] for i in ids]); yf=np.array([fr[i][1] for i in ids]); print('rows',len(y),'fresh',len(yf),'rms',(y**2).mean()**.5,(yf**2).mean()**.5,'%.0f s'%(time.time()-t0),flush=True)
    G=Model(np.concatenate([X,Xf]),np.concatenate([y,yf])); n0=len(y); print('gram %.0f s'%(time.time()-t0),flush=True); dr=np.array([int(i.split(':')[0]) for i in ids]); fold=np.random.default_rng(1).integers(0,5,20000)[dr]; p=np.zeros(len(yf))
    A0,b0=G.parts(np.arange(n0)); a0=G.end(A0,b0); q0=G.K[n0:]@a0.astype(np.float32); print('formed on the law\'s own rows alone: fresh rms %.4f of %.4f'%(((yf-q0)**2).mean()**.5,(yf**2).mean()**.5),'%.0f s'%(time.time()-t0),flush=True)
    FP=[G.parts(n0+np.where(fold==f)[0]) for f in range(5)]; TA=A0+sum(q[0] for q in FP); Tb=b0+sum(q[1] for q in FP)
    for f in range(5): a=G.end(TA-FP[f][0],Tb-FP[f][1]); te=fold==f; p[te]=(G.K[n0:][te])@a.astype(np.float32)
    print('five folds of the fresh: rms %.4f'%(((yf-p)**2).mean()**.5)); a=G.end(TA,Tb); np.savez(D+'more/gp.npz',Z=G.Z,sz=G.sz,a=a,a0=a0,q0=q0,p=p,yf=yf,ids=np.array(ids),ell=ELL,noi=NOI)
    m=G.s[n0:]
    for lo,hi in((.075,1),(.05,.075),(.03,.05),(.012,.03),(.005,.012),(0,.005)): k=(m>=lo)&(m<hi); print('   size %.3f-%.3f: %5d  left %.4f, own rows alone %.4f, folds %.4f'%(lo,hi,k.sum(),(yf[k]**2).mean()**.5,((yf-q0)[k]**2).mean()**.5,((yf-p)[k]**2).mean()**.5))
    print('%.0f s'%(time.time()-t0))
