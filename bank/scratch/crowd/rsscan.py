# the one-point answer's crowd past its triples at other softenings, its second and third orders apart, beside x8's on the same waters
# usage: rsscan.py rest|ice240|liq300 COUNT    -> rsscan_<name>.json
import json,sys,itertools,time,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; name,count=sys.argv[1],int(sys.argv[2]); RC=11.0
src=open(D+'refit7.py').read().split("z=np.load(D+'fours360.npz')")[0]; exec(src); qs=np.array([-2*q0,q0,q0]); src=open(D+'past7.py').read(); exec(src[src.index('def get(name,vol)'):src.rindex("if __name__=='__main__':")])
def soft(r2,rs): r=np.sqrt(r2); u=r2/rs**2; near=r<rs; return np.where(near,(4.375-u*(5.25-1.875*u))/rs**3,1/(r2*r)),np.where(near,(10.5-7.5*u)/rs**5,3/(r2*r2*r))
def orders(P,Ax,rs):      # each water's share of the first three orders
    n,m=P.shape[:2]; seat=P[:,:,0]+Ax[...,2]*d0; al=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax); src=np.stack([seat,P[:,:,1],P[:,:,2]],2); same=np.eye(m,dtype=bool)
    v=seat[:,:,None,None]-src[:,None]; b1,_=soft(np.where(same[None,:,:,None],1.0,(v**2).sum(-1)),rs); E=np.einsum('nimk,nimkx,k,im->nix',b1,v,qs,(~same).astype(float))
    v=seat[:,:,None]-seat[:,None]; b1,b2=soft(np.where(same[None],1.0,(v**2).sum(-1)),rs); T=(b2[...,None,None]*v[...,:,None]*v[...,None,:]-b1[...,None,None]*np.eye(3))*(~same)[None,:,:,None,None]
    mk=np.einsum('nmij,nmj->nmi',al,E); out=[]
    for k in range(3):
        out.append(-0.5*(E*mk).sum(-1)*KJ)
        if k<2: mk=np.einsum('nmij,nmj->nmi',al,np.einsum('nmkij,nkj->nmi',T,mk))
    return np.stack(out,-1)
def past(X,W,rs):
    P=np.concatenate([X[None],W]); Ax=axes(P); n=len(W); I,J=np.triu_indices(n,1); e2=orders(np.stack([np.broadcast_to(P[0],(n,3,3)),P[1:]],1),np.stack([np.broadcast_to(Ax[0],(n,3,3)),Ax[1:]],1),rs)[:,0]; e3=0.0
    for k in range(0,len(I),1500):
        a,b=I[k:k+1500]+1,J[k:k+1500]+1; q=np.stack([np.zeros_like(a),a,b],1); e3=e3+(orders(P[q],Ax[q],rs)[:,0]-e2[a-1]-e2[b-1]).sum(0)
    return orders(P[None],Ax[None],rs)[0,0]-e2.sum(0)-e3
vols=(1.0,np.exp(-0.03),np.exp(0.03)); F=get(name,1.0); Fv=[get(name,v) for v in vols]; x8={(l[0],l[1]):np.array(l[3])[:,2] for l in map(json.loads,open(D+f'past8_{name}_11_0.jsonl'))}; pick=list(x8)[:count]; t0=time.time(); RSS=[3.8,4.2,4.6,5.0,5.4]; out=np.zeros((len(pick),len(RSS),3,3)); tgt=np.array([x8[p] for p in pick])
for i,(j,w) in enumerate(pick):
    O=F[j][0][:,0]; vv=O-O[w]; vv[:,:2]-=F[j][1]*np.round(vv[:,:2]/F[j][1]) if F[j][1] else 0; R=np.linalg.norm(vv,axis=1); ids=np.where((R<RC)&(np.arange(len(O))!=w))[0]
    for v in range(3):
        r,s_=Fv[v][j]; dv=r[:,0]-r[w,0]; sh=np.zeros_like(dv)
        if s_: sh[:,:2]=-s_*np.round(dv[:,:2]/s_)
        for k,rs in enumerate(RSS): out[i,k,v]=past(r[w]-r[w,0],r[ids]+sh[ids][:,None]-r[w,0],rs)
np.savez(D+f'rsscan_{name}.npz',out=out,tgt=tgt,RSS=RSS); print(name,len(pick),'waters',round(time.time()-t0),'s; x8 %.3f, slope %.2f'%(tgt[:,0].mean(),((tgt[:,2]-tgt[:,1])/0.06).mean()))
for k,rs in enumerate(RSS): a=out[:,k]; print('  RS %.1f: orders two and three %s, slopes %s'%(rs,a[:,0].mean(0).round(3)[1:],((a[:,2]-a[:,1])/0.06).mean(0).round(2)[1:]))
