# the strengths of a water in the functions of its set, from the places of the others: alone + a sum over the others, held under a limit
import sys,json,os,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near5 import forms,flat
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near/'
ALONE=np.array([0.81703157,8.3334611,6.7771182,7.2875954])
def cols(P,k1=0.45):       # P (n,m,3,3), water 0 the one asked for: (n, 4 kinds, features)
    Ax=forms.axes(P[:,0]); O=P[:,0,0]; R=P[:,1:,0]-O[:,None]; r=np.sqrt((R**2).sum(-1)); u=np.einsum('njx,nxa->nja',R/r[...,None],Ax); hj=P[:,1:,1:]-O[:,None,None]; rh=np.sqrt((hj**2).sum(-1)); uh=np.einsum('njhx,nxa->njha',hj/rh[...,None],Ax); ho=P[:,1:,0][:,:,None]-P[:,0,1:][:,None]; L=np.sqrt((ho**2).sum(-1)); ul=np.einsum('njhx,nxa->njha',ho/L[...,None],Ax)
    w=np.exp(-k1*(r-5.3)); wh=np.exp(-k1*(rh-5.)); wl=np.exp(-k1*(L-4.5)); F=[]
    for a in (2,0,1,2):
        F.append(np.stack([w.sum(1),(w*u[...,a]**2).sum(1),wh.sum((1,2)),(wh*uh[...,a]**2).sum((1,2)),wl.sum((1,2)),(wl*ul[...,a]**2).sum((1,2)),(w*u[...,2]).sum(1),(w*u[...,2]*u[...,a]**2).sum(1)],1))
    return np.stack(F,1)
def read(f):
    if not os.path.exists(D+f+'.jsonl'): return None
    L={(r['i'],tuple(map(int,r['name'].split()[1:]))):r['P'] for r in json.load(open(D+f+'.json'))}; P=[];Y=[]
    for l in open(D+f+'.jsonl'):
        r=json.loads(l); P.append(L[(r['i'],tuple(map(int,r['name'].split()[1:])))]); Y.append([r['mu'][2]]+r['al'])
    return np.array(P),np.array(Y)
def model(c,LIM,P,k1): x=np.einsum('naf,af->na',cols(P,k1),c); return ALONE+LIM*np.tanh(x/LIM)
def fit(data,LIM,k1,lam=1e-3,w=None):
    c=np.zeros((4,8)); X=[cols(P,k1) for P,_ in data]; w=w or [1.]*len(data)
    for a in range(4):
        A=np.concatenate([x[:,a]*g for x,g in zip(X,w)]); y=np.concatenate([(LIM[a]*np.arctanh(np.clip((Y[:,a]-ALONE[a])/LIM[a],-0.97,0.97)))*g for (_,Y),g in zip(data,w)]); s=np.sqrt((A*A).mean(0)); B=A/s; c[a]=np.linalg.solve(B.T@B+lam*len(A)*np.eye(8),B.T@y)/s
    return c
if __name__=='__main__':
    dat=[(n,read(n)) for n in ('lone_fours','lone_fives','lone_17')]; dat=[(n,d) for n,d in dat if d is not None]; P,Y=dat[0][1]; print({n:len(d[0]) for n,d in dat}); print('fours: mean',Y.mean(0),'scatter',Y.std(0)); [print(n,'mean',d[1].mean(0),'scatter',d[1].std(0)) for n,d in dat[1:]]
    BIG=np.array([-0.03,1.2,1.5,1.6])
    for k1 in (0.3,0.45,0.6,0.8):
        for lim in (1.0,1.5,30.):
            LIM=np.abs(BIG)*lim; f=np.arange(len(P))%6; p=np.zeros_like(Y)
            for t in range(6): p[f==t]=model(fit([(P[f!=t],Y[f!=t])],LIM,k1),LIM,P[f==t],k1)
            c=fit([(P,Y)],LIM,k1); print('rate',k1,'limit',lim,'fours held out rms',np.sqrt(((p-Y)**2).mean(0)).round(4),*(' ; %s unseen: mean %s rms %s'%(n,(model(c,LIM,d[0],k1)-d[1]).mean(0).round(3),np.sqrt(((model(c,LIM,d[0],k1)-d[1])**2).mean(0)).round(3)) for n,d in dat[1:]))
