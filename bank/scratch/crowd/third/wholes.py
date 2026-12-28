# the whole sums of fours a molecule of the law's own answer and of x8's, water by water over the kind of waters the draws took (every four that holds the middle water, partners within 11 bohr), at ln V of -0.03 and +0.03
# usage: wholes.py NAME WATERS SEED OUT.jsonl ; wholes.py check
import json,sys,itertools,time,numpy as np
ARG=sys.argv[1:]; D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; sys.argv=['x']
R7=open(D+'refit7.py').read(); exec(R7[:R7.index("z=np.load(D+'fours360.npz')")]); exec(R7[R7.index('def damp(r,a)'):R7.index('def words(P,x)')]); s7=open(D+'past7.py').read(); exec(s7[s7.index('def get(name,vol)'):s7.rindex("if __name__=='__main__':")]); X8=np.load(D+'x8.npy'); RC=11.0
qs_=np.array([-2*q0,q0,q0])
def law(P):        # the field's answer of every set of waters in P (n,m,3,3), all orders, kJ/mol
    n,m=P.shape[:2]; Ax=axes(P); seat=P[:,:,0]+Ax[...,2]*d0; iv=np.einsum('nmij,j,nmkj->nmik',Ax,1/AL,Ax); src=np.stack([seat,P[:,:,1],P[:,:,2]],2); same=np.eye(m,dtype=bool)
    v=seat[:,:,None,None]-src[:,None]; b1,_=bs(np.where(same[None,:,:,None],1.0,(v**2).sum(-1))); E=np.einsum('nimk,nimkx,k,im->nix',b1,v,qs_,(~same).astype(float))
    v=seat[:,:,None]-seat[:,None]; b1,b2=bs(np.where(same[None],1.0,(v**2).sum(-1))); T=(b2[...,None,None]*v[...,:,None]*v[...,None,:]-b1[...,None,None]*np.eye(3))*(~same)[None,:,:,None,None]
    M=-T.transpose(0,1,3,2,4).reshape(n,3*m,3*m)
    for a in range(m): M[:,3*a:3*a+3,3*a:3*a+3]=iv[:,a]
    b=E.reshape(n,3*m); return -0.5*(b*np.linalg.solve(M,b[...,None])[...,0]).sum(-1)*KJ
def fours(P,f):    # past triples of every four that holds water 0
    n=len(P)-1; e=lambda q:np.concatenate([f(P[q[k:k+2000]]) for k in range(0,len(q),2000)]); T2=np.array(list(itertools.combinations(range(n+1),2))); T3=np.array(list(itertools.combinations(range(n+1),3)))
    m2=np.zeros((n+1,)*2); m2[tuple(T2.T)]=e(T2); m3=np.zeros((n+1,)*3); m3[tuple(T3.T)]=e(T3); q=np.array([(0,)+t for t in itertools.combinations(range(1,n+1),3)]); e4=e(q)
    for t in itertools.combinations(range(4),3): e4=e4-m3[tuple(q[:,list(t)].T)]
    for t in itertools.combinations(range(4),2): e4=e4+m2[tuple(q[:,list(t)].T)]
    return q,e4
if ARG[0]=='check':
    L=json.load(open(D+'third/list_ice240_11.json'))[:200]; W={r[0]:r[1:] for r in json.load(open(D+'third/law_ice.json'))}; P=np.array([r['P'] for r in L]).reshape(-1,4,3,3)
    for j,v in enumerate((-0.03,0.03)):
        Q=P[:,:,:1]*np.exp(v/3)+(P-P[:,:,:1]); e={t:law(Q[:,list(t)]) for k in (2,3,4) for t in itertools.combinations(range(4),k)}; f4=e[0,1,2,3]-sum(e[t] for t in itertools.combinations(range(4),3))+sum(e[t] for t in itertools.combinations(range(4),2)); a=np.array([W[r['i']][j] for r in L]); print('volume',v,'the law here less the kernel\'s own: most %.2e of rms %.3f kJ/mol'%(np.abs(f4-a).max(),(a**2).mean()**.5))
else:
    name,N,seed,out=ARG[0],int(ARG[1]),int(ARG[2]),ARG[3]; rng=np.random.default_rng(seed); F=get(name,1.0); t0=time.time()
    for k in range(N):
        j=int(rng.integers(len(F))); r,s_=F[j]; O=r[:,0]; mid=np.argsort(np.abs(O[:,2]-np.median(O[:,2])))[:150]; w=int(mid[rng.integers(150)]); v=O-O[w]; sh=np.zeros_like(v)
        if s_: sh[:,:2]=-s_*np.round(v[:,:2]/s_)
        d_=np.linalg.norm(v+sh,axis=1); ids=np.where((d_<RC)&(np.arange(len(O))!=w))[0]; P=np.concatenate([(r[w]-O[w])[None],r[ids]+sh[ids][:,None]-O[w]]); rec=[]
        for ln in (-0.03,0.03):
            Q=P[:,:1]*np.exp(ln/3)+(P-P[:,:1]); a=fours(Q,law)[1]; b=fours(Q,lambda q:three(q,X8))[1]; rec.append([a.sum()/4,b.sum()/4,np.abs(a).sum()/4,np.abs(b).sum()/4])
        open(out,'a').write(json.dumps(dict(name=name,j=j,w=w,n=len(ids),rec=np.round(rec,6).tolist()))+'\n')
        if k in (0,4) or k%50==49: print(name,k+1,'waters',round(time.time()-t0),'s',flush=True)
