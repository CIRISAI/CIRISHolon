# what a crowd holds past its pairs and triples, a molecule, by the three points' answer fitted to the solves (all orders) and by the law's own answer (three orders), at volumes
# usage: past.py rest|ice240|liq300 RC count SHARE OF vol,vol,...
import json,sys,itertools,numpy as np
name,RC,count,share,of=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); vols=[float(x) for x in sys.argv[6].split(',')]; PAR=[float(x) for x in np.load('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/x7.npy')]; TAG=sys.argv[7] if len(sys.argv)>7 else ''
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; keep=sys.argv; sys.argv=['x']; exec(open(D+'crowd.py').read().split("if __name__=='__main__':")[0]); d0=d
qs=np.array([-2*q0,q0,q0])
def damp(r,a): u=(r/a)**3; e=np.exp(-np.minimum(u,700)); return 1-e,1-(1+u)*e
def three(P,Ax):
    aL,aT,w1,w2,wf,size,ds=PAR; n,m=P.shape[:2]; N=3*m; own=np.repeat(np.arange(m),3); S=P.reshape(n,N,3); W=np.tile([w1,w2,w2],m); u=(P[:,:,1:]-P[:,:,:1])/arm; aH=aT*np.eye(3)+(aL-aT)*u[...,:,None]*u[...,None,:]; tot=np.einsum('nmij,j,nmkj->nmik',Ax,AL*size,Ax); al=np.concatenate([(tot-aH.sum(2))[:,:,None],aH],2).reshape(n,N,3,3)
    qq=q0*(arm*c-d0)/(arm*c-d0-ds); qs=np.array([-2*qq,qq,qq]); src=np.stack([P[:,:,0]+Ax[...,2]*(d0+ds),P[:,:,1],P[:,:,2]],2)
    v=S[:,:,None,None]-src[:,None]; same=own[:,None]==np.arange(m)[None]; r=np.where(same[None,:,:,None],1.0,np.sqrt((v**2).sum(-1))); f1,_=damp(r,W[None,:,None,None]); E=np.einsum('nimk,nimkx,k,im->nix',f1/r**3,v,qs,(~same).astype(float))
    v=S[:,:,None]-S[:,None]; r=np.sqrt((v**2).sum(-1)); off=own[:,None]!=own[None]; r=np.where(off,r,1.0); f1,f2=damp(r,wf*np.sqrt(W[:,None]*W[None])[None]); T=(3*(f2/r**5)[...,None,None]*v[...,:,None]*v[...,None,:]-(f1/r**3)[...,None,None]*np.eye(3))*off[None,:,:,None,None]
    M=-T.transpose(0,1,3,2,4).reshape(n,3*N,3*N); iv=np.linalg.inv(al)
    for a in range(N): M[:,3*a:3*a+3,3*a:3*a+3]=iv[:,a]
    b=E.reshape(n,3*N); return -0.5*(b*np.linalg.solve(M,b[...,None])[...,0]).reshape(n,m,9).sum(-1)*KJ
def lawans(P,Ax,orders=3):
    n,m=P.shape[:2]; seat=P[:,:,0]+Ax[...,2]*d0; al=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax); src=np.stack([seat,P[:,:,1],P[:,:,2]],2); same=np.eye(m,dtype=bool)
    v=seat[:,:,None,None]-src[:,None]; b1,_=bs(np.where(same[None,:,:,None],1.0,(v**2).sum(-1))); E=np.einsum('nimk,nimkx,k,im->nix',b1,v,qs,(~same).astype(float))
    v=seat[:,:,None]-seat[:,None]; b1,b2=bs(np.where(same[None],1.0,(v**2).sum(-1))); T=(b2[...,None,None]*v[...,:,None]*v[...,None,:]-b1[...,None,None]*np.eye(3))*(~same)[None,:,:,None,None]
    m0=np.einsum('nmij,nmj->nmi',al,E); tot=m0; mk=m0
    for _ in range(orders-1): mk=np.einsum('nmij,nmj->nmi',al,np.einsum('nmkij,nkj->nmi',T,mk)); tot=tot+mk
    return -0.5*(E*tot).sum(-1)*KJ
def past(X,W):
    out=[]; P=np.concatenate([X[None],W]); Ax=axes(P); n=len(W); I,J=np.triu_indices(n,1)
    for f in (three,lawans):
        e2=np.concatenate([f(np.stack([np.broadcast_to(P[0],(n,3,3)),P[1:]],1),np.stack([np.broadcast_to(Ax[0],(n,3,3)),Ax[1:]],1))[:,0]]); e3=0.0
        for k in range(0,len(I),1500):
            a,b=I[k:k+1500]+1,J[k:k+1500]+1; q=np.stack([np.zeros_like(a),a,b],1); e3+=(f(P[q],Ax[q])[:,0]-e2[a-1]-e2[b-1]).sum()
        ea=f(P[None],Ax[None])[0,0]; out+=[e2.sum(),e3,ea-e2.sum()-e3]
    return out
def get(name,vol):
    if name=='rest':
        f=json.load(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/water_runs/ice/frames/rest.json')); fr=f['frames'][0] if 'frames' in f else f; R=[(np.array(fr['r']).reshape(-1,3,3)/B0,fr['side']/B0)]
    else: f=frames(name); R=[(np.array(g['r']).reshape(-1,3,3)/B0,(g.get('side') or f.get('side') or 0)/B0) for g in f['frames']]
    k=vol**(1/3); return [(r[:,:1]*k+(r-r[:,:1]),s_*k) for r,s_ in R]
if __name__=='__main__':
    F=get(name,1.0); mid=[(j,w) for j,(r,s_) in enumerate(F) for w in np.argsort(np.abs(r[:,0,2]-np.median(r[:,0,2])))[:max(20,240//len(F))]]; rng=np.random.default_rng(5); rng.shuffle(mid); mid=mid[:count][share::of]
    out=open(D+f'past_{name}{TAG}_{RC:g}_{share}of{of}.jsonl','w'); Fv={v:get(name,v) for v in vols}
    for j,w in mid:
        X,_=crowd(*F[j],w,RC); K=None; rec=[]
        O=F[j][0][:,0]; vv=O-O[w]; vv[:,:2]-=F[j][1]*np.round(vv[:,:2]/F[j][1]) if F[j][1] else 0; R=np.linalg.norm(vv,axis=1); ids=np.where((R<RC)&(np.arange(len(O))!=w))[0]
        for v in vols:
            r,s_=Fv[v][j]; dv=r[:,0]-r[w,0]; sh=np.zeros_like(dv)
            if s_: sh[:,:2]=-s_*np.round(dv[:,:2]/s_)
            rec.append(past(r[w]-r[w,0],r[ids]+sh[ids][:,None]-r[w,0]))
        out.write(json.dumps([int(j),int(w),len(ids),rec])+'\n'); out.flush()
