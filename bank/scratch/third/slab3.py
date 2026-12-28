# everything past triples in whole slabs of 600 waters: the law's one seat after two rounds, one seat to the end, and the three atoms' answer (sites.npy), all at the law's own strength; kJ/mol a molecule and slope in ln V
# usage: slab3.py FRAMES.json FROM TO CUT(bohr) [PARAMS.npy]
import json,sys,itertools,time,numpy as np
from scipy.spatial import cKDTree
ARG=sys.argv[1:]; sys.argv=['x']; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/third/strength.py').read().split("\nif __name__")[0]); B0=0.529177210903
def soft(r,a): u=(r/a)**3; e=np.exp(-np.minimum(u,700)); return 1-e,1-(1+u)*e
def three(P,w,p,side=0.0):      # sites.py's form, with images across the sides
    aL,aT,wo,wh,wf,ds=p; Ax=axes(P); n,m=P.shape[:2]; N=3*m; own=np.repeat(np.arange(m),3); AL=np.array(w['al']); S=P.reshape(n,N,3); W=np.tile([wo,wh,wh],m); u=(P[:,:,1:]-P[:,:,:1])/arm; aH=aT*np.eye(3)+(aL-aT)*u[...,:,None]*u[...,None,:]; tot=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax); al=np.concatenate([(tot-aH.sum(2))[:,:,None],aH],2).reshape(n,N,3,3); seat=d0+ds; q=w['mu']/(2*(arm*c_-seat)); Q=np.array([-2*q,q,q]); src=np.stack([P[:,:,0]+Ax[...,2]*seat,P[:,:,1],P[:,:,2]],2).reshape(n,N,3); QQ=np.tile(Q,m)
    O=np.repeat(P[:,:,0],3,1); sh=0.0
    if side: o=O[:,:,None]-O[:,None]; sh=np.zeros_like(o); sh[...,:2]=side*np.round(o[...,:2]/side)
    off=own[:,None]!=own[None]; v=S[:,:,None]-src[:,None]-sh; r=np.where(off,np.sqrt((v**2).sum(-1)),1.0); f1,_=soft(r,W[None,:,None]); E=np.einsum('nik,nikx,k->nix',f1/r**3*off,v,QQ)
    v=S[:,:,None]-S[:,None]-sh; r=np.where(off,np.sqrt((v**2).sum(-1)),1.0); f1,f2=soft(r,wf*np.sqrt(W[:,None]*W[None])[None]); T=(3*(f2/r**5)[...,None,None]*v[...,:,None]*v[...,None,:]-(f1/r**3)[...,None,None]*np.eye(3))*off[None,:,:,None,None]; del v,r,f1,f2
    b=E.reshape(n,3*N,1); Ab=np.einsum('nmij,nmj->nmi',al,E).reshape(n,3*N,1); T=T.transpose(0,1,3,2,4).reshape(n,N,3,3*N); M=-np.einsum('nmij,nmjk->nmik',al,T).reshape(n,3*N,3*N); M[:,np.arange(3*N),np.arange(3*N)]+=1; return -0.5*(b*np.linalg.solve(M,Ab)).sum((1,2))*KJ
def one(P,w,side=0.0,K=2):
    n,m=P.shape[:2]
    if not side: return answer(P,w)
    # whole slab: one seat, images
    Ax=axes(P); AL=np.array(w['al']); q=w['mu']/(2*(arm*c_-d0)); Q=np.array([-2*q,q,q]); st=P[:,:,0]+Ax[...,2]*d0; al=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax); src=np.stack([st,P[:,:,1],P[:,:,2]],2); same=np.eye(m,dtype=bool); o=P[:,:,None,0]-P[:,None,:,0]; sh=np.zeros_like(o); sh[...,:2]=side*np.round(o[...,:2]/side)
    v=st[:,:,None,None]-src[:,None]-sh[:,:,:,None]; b1,_=bs(np.where(same[None,:,:,None],1.0,(v**2).sum(-1)),3.8); E=np.einsum('nimk,nimkx,k,im->nix',b1,v,Q,(~same).astype(float)); v=st[:,:,None]-st[:,None]-sh; b1,b2=bs(np.where(same[None],1.0,(v**2).sum(-1)),3.8); T=(b2[...,None,None]*v[...,:,None]*v[...,None,:]-b1[...,None,None]*np.eye(3))*(~same)[None,:,:,None,None]; T=T.transpose(0,1,3,2,4).reshape(n,3*m,3*m); A=np.zeros((n,3*m,3*m))
    for a in range(m): A[:,3*a:3*a+3,3*a:3*a+3]=al[:,a]
    b=E.reshape(n,3*m,1); m0=A@b; k=m0; tot=(b*m0).sum((1,2)); out=[-0.5*tot*KJ]
    for _ in range(4): g=T@k; tot=tot+(m0*g).sum((1,2)); out.append(-0.5*tot*KJ); k=A@g
    out.append(-0.5*(b*np.linalg.solve(np.eye(3*m)-A@T,m0)).sum((1,2))*KJ); return np.stack(out,1)
def go():
    F=json.load(open(ARG[0])); a,b,CUT=int(ARG[1]),int(ARG[2]),float(ARG[3]); par=np.load(ARG[4]) if len(ARG)>4 else np.load(D+'third/sites.npy'); t0=time.time(); R=[]
    for f in range(a,b):
        fr=F['frames'][f]; r=np.array(fr['r']).reshape(-1,3,3)/B0; sd=(fr.get('side') or F.get('side'))/B0; rec=[]
        for ln in (-0.015,0.015):
            e=np.exp(ln); cm=(15.9949146196*r[:,0]+1.00782503223*(r[:,1]+r[:,2]))/(15.9949146196+2*1.00782503223); x=r+(e-1)*cm[:,None]; L=sd*e; n=len(x)
            f1=lambda q,s=0.0:one(q,LAW,s)[:,[2,5]]; f3=lambda q,s=0.0:three(q,LAW,par,s)[:,None]; both_=lambda q,s=0.0:np.concatenate([f1(q,s),f3(q,s)],1); w=both_(x[None],L)[0]/n
            O=x[:,0].copy(); O[:,:2]-=L*np.floor(O[:,:2]/L); O[:,2]-=O[:,2].min()-1; tr=cKDTree(O,boxsize=[L,L,1e4]); nb=[[j for j in tr.query_ball_point(O[i],CUT) if j!=i] for i in range(n)]; tri=np.array(sorted({tuple(sorted((i,j,k))) for i in range(n) for j,k in itertools.combinations(nb[i],2)}))
            pr=np.array(sorted({(t[u],t[v]) for t in tri for u,v in ((0,1),(0,2),(1,2))}|{(i,j) for i in range(n) for j in nb[i] if j>i}))
            def at_(ix): P=x[ix].copy(); dd=P[:,:,0]-P[:,:1,0]; P[...,:2]-=(L*np.round(dd[...,:2]/L))[:,:,None]; return P
            of=lambda ix:np.concatenate([both_(at_(ix[q:q+1500])) for q in range(0,len(ix),1500)]); e2=of(pr); W2=np.zeros((n,n,3)); W2[pr[:,0],pr[:,1]]=e2
            # pairs past the triples' reach: solve all of them once by blocks
            iu=np.array(np.triu_indices(n,1)).T; have=np.zeros((n,n),bool); have[pr[:,0],pr[:,1]]=True; restp=iu[~have[iu[:,0],iu[:,1]]]; er=of(restp); e3=of(tri)-W2[tri[:,0],tri[:,1]]-W2[tri[:,0],tri[:,2]]-W2[tri[:,1],tri[:,2]]; rec.append(w-e2.sum(0)/n-er.sum(0)/n-e3.sum(0)/n)
        g=np.array(rec); R.append(g); m=g.mean(0); s=(g[1]-g[0])/0.09; print(f,len(tri),'triples',round(time.time()-t0),'s: past triples: two rounds %+.4f | %+.3f, the end %+.4f | %+.3f, three atoms %+.4f | %+.3f ; three atoms less the law %+.4f | %+.3f'%(m[0],s[0],m[1],s[1],m[2],s[2],m[2]-m[0],s[2]-s[0]),flush=True)
go()
