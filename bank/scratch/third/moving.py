# everything past triples on frames whose volume moves (a published liquid's walk at no pressure, 256 waters): the law's one seat after two rounds and to its end, and the three atoms' answer, all at the law's own strength; one line a frame
# usage: moving.py KIND SET COUNT a/b OUT.jsonl [CUT bohr] [PARAMS.npy]
import json,sys,os,itertools,time,numpy as np
from scipy.spatial import cKDTree
AR=sys.argv[1:]; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes'); import temps as TT, manybox as MB
def forms():
    g={}; sys.argv=['x']; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/third/slab3.py').read().split("\ndef go()")[0].replace("ARG=sys.argv[1:]; sys.argv=['x']; ",""),g); return g
G=forms(); D=G['D']; LAW=G['LAW']; KJ=G['KJ']; d0=G['d0']; arm=G['arm']; c_=G['c_']; axes=G['axes']; bs=G['bs']; soft=G['soft']
PAR=np.load(AR[6]) if len(AR)>6 else np.load(D+'third/sites.npy'); CUT=float(AR[5]) if len(AR)>5 else 9.5
def shifts(P,box): o=P[:,:,None,0]-P[:,None,:,0]; return box*np.round(o/box) if box is not None else np.zeros_like(o)
def one(P,w,box=None):
    if box is None: return G['answer'](P,w)[:,[2,5]]
    n,m=P.shape[:2]; Ax=axes(P); AL=np.array(w['al']); q=w['mu']/(2*(arm*c_-d0)); Q=np.array([-2*q,q,q]); st=P[:,:,0]+Ax[...,2]*d0; al=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax); src=np.stack([st,P[:,:,1],P[:,:,2]],2); same=np.eye(m,dtype=bool); sh=shifts(P,box)
    v=st[:,:,None,None]-src[:,None]-sh[:,:,:,None]; b1,_=bs(np.where(same[None,:,:,None],1.0,(v**2).sum(-1)),3.8); E=np.einsum('nimk,nimkx,k,im->nix',b1,v,Q,(~same).astype(float)); v=st[:,:,None]-st[:,None]-sh; b1,b2=bs(np.where(same[None],1.0,(v**2).sum(-1)),3.8); T=(b2[...,None,None]*v[...,:,None]*v[...,None,:]-b1[...,None,None]*np.eye(3))*(~same)[None,:,:,None,None]; T=T.transpose(0,1,3,2,4).reshape(n,3*m,3*m); A=np.zeros((n,3*m,3*m))
    for a in range(m): A[:,3*a:3*a+3,3*a:3*a+3]=al[:,a]
    b=E.reshape(n,3*m,1); m0=A@b; k=m0; tot=(b*m0).sum((1,2))
    for _ in range(2): g=T@k; tot=tot+(m0*g).sum((1,2)); k=A@g
    return np.stack([-0.5*tot*KJ,-0.5*(b*np.linalg.solve(np.eye(3*m)-A@T,m0)).sum((1,2))*KJ],1)
def three(P,w,p,box=None):
    if box is None: return G['three'](P,w,p)
    aL,aT,wo,wh,wf,ds=p; Ax=axes(P); n,m=P.shape[:2]; N=3*m; own=np.repeat(np.arange(m),3); AL=np.array(w['al']); S=P.reshape(n,N,3); W=np.tile([wo,wh,wh],m); u=(P[:,:,1:]-P[:,:,:1])/arm; aH=aT*np.eye(3)+(aL-aT)*u[...,:,None]*u[...,None,:]; tot=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax); al=np.concatenate([(tot-aH.sum(2))[:,:,None],aH],2).reshape(n,N,3,3); seat=d0+ds; q=w['mu']/(2*(arm*c_-seat)); Q=np.array([-2*q,q,q]); src=np.stack([P[:,:,0]+Ax[...,2]*seat,P[:,:,1],P[:,:,2]],2).reshape(n,N,3); QQ=np.tile(Q,m); sh=np.repeat(np.repeat(shifts(P,box),3,1),3,2); off=own[:,None]!=own[None]
    v=S[:,:,None]-src[:,None]-sh; r=np.where(off,np.sqrt((v**2).sum(-1)),1.0); f1,_=soft(r,W[None,:,None]); E=np.einsum('nik,nikx,k->nix',f1/r**3*off,v,QQ); v=S[:,:,None]-S[:,None]-sh; r=np.where(off,np.sqrt((v**2).sum(-1)),1.0); f1,f2=soft(r,wf*np.sqrt(W[:,None]*W[None])[None]); T=(3*(f2/r**5)[...,None,None]*v[...,:,None]*v[...,None,:]-(f1/r**3)[...,None,None]*np.eye(3))*off[None,:,:,None,None]
    b=E.reshape(n,3*N,1); Ab=np.einsum('nmij,nmj->nmi',al,E).reshape(n,3*N,1); T=T.transpose(0,1,3,2,4).reshape(n,N,3,3*N); M=-np.einsum('nmij,nmjk->nmik',al,T).reshape(n,3*N,3*N); M[:,np.arange(3*N),np.arange(3*N)]+=1; return -0.5*(b*np.linalg.solve(M,Ab)).sum((1,2))*KJ
def past(x,box):
    n=len(x); f=lambda q,b=None:np.concatenate([one(q,LAW,b),three(q,LAW,PAR,b)[:,None]],1); w=f(x[None],box)[0]; O=x[:,0]-box*np.floor(x[:,0]/box); tr=cKDTree(O,boxsize=box); nb=[[j for j in tr.query_ball_point(O[i],CUT) if j!=i] for i in range(n)]; tri=np.array(sorted({tuple(sorted((i,j,k))) for i in range(n) for j,k in itertools.combinations(nb[i],2)})); pr=np.array(np.triu_indices(n,1)).T
    def at_(ix): P=x[ix].copy(); dd=P[:,:,0]-P[:,:1,0]; P-=(box*np.round(dd/box))[:,:,None]; return P
    of=lambda ix:np.concatenate([f(at_(ix[q:q+1500])) for q in range(0,len(ix),1500)]); e2=of(pr); W2=np.zeros((n,n,3)); W2[pr[:,0],pr[:,1]]=e2; e3=of(tri)-W2[tri[:,0],tri[:,1]]-W2[tri[:,0],tri[:,2]]-W2[tri[:,1],tri[:,2]]; return w-e2.sum(0)-e3.sum(0),len(tri),w
def main():
    kind,st,cnt=AR[0],int(AR[1]),int(AR[2]); a,b=[int(q) for q in AR[3].split('/')]; OUT=AR[4]; base=MB.Law('/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes/rigid.json'); p,idx,BB,r,e,f,v=TT.frame(kind)[st]; o=np.argsort(idx); o=np.array([q for q in o if idx[q]>=30 or len(e)<50 or 'dlpoly' in kind]); o=o[np.linspace(0,len(o)-1,min(cnt,len(o))).round().astype(int)]; done={json.loads(l)['q'] for l in open(OUT)} if os.path.exists(OUT) else set()
    for q in o[a-1::b]:
        if int(q) in done: continue
        t0=time.time(); x=np.array(MB.rigid(r[q]/MB.B0,base)).reshape(-1,3,3); box=BB[q]/MB.B0; g,nt,w=past(x,box)
        with open(OUT,'a') as h: h.write(json.dumps(dict(q=int(q),n=len(x),V=float(BB[q].prod()),past=g.tolist(),whole=w.tolist(),triples=nt,s=round(time.time()-t0,1)))+'\n')
if __name__=='__main__': main()
