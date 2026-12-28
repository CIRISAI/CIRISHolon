# what a crowd holds past its pairs and triples, a molecule, by the three points' answer x8 (fitted to the 360 solved fours) and by the law's own answer (three orders), and the slope in ln V
# usage: past8.py rest|ice240|liq300 RC(bohr) COUNT K N    -> past8_<name>_K.jsonl
import json,sys,itertools,time,numpy as np
name,RC,count,share,of=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; src=open(D+'refit7.py').read().split("z=np.load(D+'fours360.npz')")[0]; exec(src); s2=open(D+'refit7.py').read(); a=s2.index('def damp(r,a)'); b=s2.index('def words(P,x)'); exec(s2[a:b])
src=open(D+'past7.py').read(); exec(src[src.index('def get(name,vol)'):src.rindex("if __name__=='__main__':")]); X8=np.load(D+'x8.npy')
qs=np.array([-2*q0,q0,q0])
fs=(lambda P,Ax:site(P,Ax,X8),lawans)
def site(P,Ax,PAR):      # three(), but the energy of every water apart
    aL,aT,w1,w2,wf,size,ds=PAR; n,m=P.shape[:2]; N=3*m; own=np.repeat(np.arange(m),3); S=P.reshape(n,N,3); W=np.tile([w1,w2,w2],m); u=(P[:,:,1:]-P[:,:,:1])/arm; aH=aT*np.eye(3)+(aL-aT)*u[...,:,None]*u[...,None,:]; tot=np.einsum('nmij,j,nmkj->nmik',Ax,AL*size,Ax); al=np.concatenate([(tot-aH.sum(2))[:,:,None],aH],2).reshape(n,N,3,3)
    qq=q0*(arm*c-d0)/(arm*c-d0-ds); qs=np.array([-2*qq,qq,qq]); src=np.stack([P[:,:,0]+Ax[...,2]*(d0+ds),P[:,:,1],P[:,:,2]],2)
    v=S[:,:,None,None]-src[:,None]; same=own[:,None]==np.arange(m)[None]; r=np.where(same[None,:,:,None],1.0,np.sqrt((v**2).sum(-1))); f1,_=damp(r,W[None,:,None,None]); Q=np.einsum('nimk,nimkx,k,im->nix',f1/r**3,v,qs,(~same).astype(float))
    v=S[:,:,None]-S[:,None]; r=np.sqrt((v**2).sum(-1)); off=own[:,None]!=own[None]; r=np.where(off,r,1.0); f1,f2=damp(r,wf*np.sqrt(W[:,None]*W[None])[None]); T=(3*(f2/r**5)[...,None,None]*v[...,:,None]*v[...,None,:]-(f1/r**3)[...,None,None]*np.eye(3))*off[None,:,:,None,None]
    M=-T.transpose(0,1,3,2,4).reshape(n,3*N,3*N); iv=np.linalg.inv(al)
    for a in range(N): M[:,3*a:3*a+3,3*a:3*a+3]=iv[:,a]
    b=Q.reshape(n,3*N); return -0.5*(b*np.linalg.solve(M,b[...,None])[...,0]).reshape(n,m,9).sum(-1)*KJ
def past(X,W):
    out=[]; P=np.concatenate([X[None],W]); Ax=axes(P); n=len(W); I,J=np.triu_indices(n,1)
    for f in fs:
        e2=f(np.stack([np.broadcast_to(P[0],(n,3,3)),P[1:]],1),np.stack([np.broadcast_to(Ax[0],(n,3,3)),Ax[1:]],1))[:,0]; e3=0.0
        for k in range(0,len(I),1500):
            a,b=I[k:k+1500]+1,J[k:k+1500]+1; q=np.stack([np.zeros_like(a),a,b],1); e3+=(f(P[q],Ax[q])[:,0]-e2[a-1]-e2[b-1]).sum()
        ea=f(P[None],Ax[None])[0,0]; out+=[e2.sum(),e3,ea-e2.sum()-e3]
    return out
if __name__=='__main__':
    vols=(1.0,np.exp(-0.03),np.exp(0.03)); F=get(name,1.0); mid=[(j,w) for j,(r,s_) in enumerate(F) for w in np.argsort(np.abs(r[:,0,2]-np.median(r[:,0,2])))[:max(20,240//len(F))]]; rng=np.random.default_rng(5); rng.shuffle(mid); mid=mid[:count][share::of]; Fv=[get(name,v) for v in vols]; out=open(D+f'past8_{name}_{RC:g}_{share}.jsonl','w'); t0=time.time()
    for j,w in mid:
        O=F[j][0][:,0]; vv=O-O[w]; vv[:,:2]-=F[j][1]*np.round(vv[:,:2]/F[j][1]) if F[j][1] else 0; R=np.linalg.norm(vv,axis=1); ids=np.where((R<RC)&(np.arange(len(O))!=w))[0]; rec=[]
        for v in range(3):
            r,s_=Fv[v][j]; dv=r[:,0]-r[w,0]; sh=np.zeros_like(dv)
            if s_: sh[:,:2]=-s_*np.round(dv[:,:2]/s_)
            rec.append(past(r[w]-r[w,0],r[ids]+sh[ids][:,None]-r[w,0]))
        out.write(json.dumps([int(j),int(w),len(ids),rec])+'\n'); out.flush(); print(j,w,len(ids),round(time.time()-t0),'s',np.round([rec[0][2],rec[0][5]],3),flush=True)
