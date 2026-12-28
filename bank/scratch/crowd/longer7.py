# what the others' longer arms add to the pull on a water's arms by the three points' answer (x7) with the charges' own touch; whole, pairs, triples
import json,sys,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; keep_=sys.argv; sys.argv=['x']; exec(open(D+'pull7.py').read().split("\nif __name__=='__main__':")[0])
DEL=0.05; m1=((mu[2]-mu[1])+(mu[4]-mu[3]))/(2*h); b1=((BE[2]-BE[1])+(BE[4]-BE[3]))/(2*h)
by=list(by)+[(DEL,DEL,0)]; mu=np.vstack([mu,mu[0]+DEL*m1]); BE=np.concatenate([BE,(BE[0]+DEL*b1)[None]]); T=tables(X7)
def en(P,Ax,p,o):      # n sets of m waters: water 0 at place p, the others at place o: the answer, and the charges alone
    Q,S,AA,Wd,wf=T; n,m=P.shape[:2]; idx=np.full(m,o); idx[0]=p; N=3*m; own=np.repeat(np.arange(m),3)
    O=P[:,:,0]; loc=S[idx]; pts=O[:,:,None]+np.einsum('nmij,mkj->nmki',Ax,loc); sites=pts.copy(); sites[:,:,0]=O; q=Q[idx]; al=np.einsum('nmij,mkjl,nmol->nmkio',Ax,AA[idx],Ax); S_=sites.reshape(n,N,3); al=al.reshape(n,N,3,3); W=np.tile(T[3],m)
    v=S_[:,:,None,None]-pts[:,None]; same=own[:,None]==np.arange(m)[None]; r=np.where(same[None,:,:,None],1.0,np.sqrt((v**2).sum(-1))); f1,_=damp(r,W[None,:,None,None]); E=np.einsum('nimk,nimkx,mk,im->nix',f1/r**3,v,q,(~same).astype(float))
    v=S_[:,:,None]-S_[:,None]; r=np.sqrt((v**2).sum(-1)); off=own[:,None]!=own[None]; r=np.where(off,r,1.0); f1,f2=damp(r,T[4]*np.sqrt(W[:,None]*W[None])[None]); t=(3*(f2/r**5)[...,None,None]*v[...,:,None]*v[...,None,:]-(f1/r**3)[...,None,None]*np.eye(3))*off[None,:,:,None,None]
    M=-t.transpose(0,1,3,2,4).reshape(n,3*N,3*N); iv=np.linalg.inv(al)
    for a in range(N): M[:,3*a:3*a+3,3*a:3*a+3]=iv[:,a]
    b=E.reshape(n,3*N); ans=-0.5*(b*np.linalg.solve(M,b[...,None])[...,0]).sum(-1)*KJ
    x=pts[:,0]; r=np.sqrt(((x[:,:,None,None]-pts[:,None,1:])**2).sum(-1)); el=np.einsum('k,nkml,ml->n',q[0],1/r,q[1:])*KJ; return ans,el
def gc(e): return np.stack([(e[2]-e[1])/(2*h),(e[4]-e[3])/(2*h),(e[6]-e[5])/(2*ht),(e[1]+e[2]-2*e[0])/h**2,(e[3]+e[4]-2*e[0])/h**2,(e[5]+e[6]-2*e[0])/ht**2],-1)
def diff(P): 
    Ax=axes(P); a=[en(P,Ax,p,7) for p in range(7)]; b=[en(P,Ax,p,0) for p in range(7)]; return gc([x[0]-y[0] for x,y in zip(a,b)]),gc([x[1]-y[1] for x,y in zip(a,b)])
f_=lambda v:' '.join('%6.2f'%x for x in v)
def main_():
    PL_=json.load(open(D+'../gap/iceread/engine/kernel/water_runs/ice/springv/rings17.json'))['places']
    for w_ in (0,1):
        for s_ in (0,-0.03,0.03):
            P=np.array([p['x'] for p in PL_ if p['water']==w_ and p['strain']==s_ and p['move']=='rest'][0]).reshape(17,3,3); a,c=diff(P[None]); n=16; pr=np.stack([P[[0,k]] for k in range(1,17)]); pa,pc=diff(pr); I_,K_=np.triu_indices(16,1); tr=np.stack([P[[0,i+1,k+1]] for i,k in zip(I_,K_)]); ta,tc=diff(tr); t3=(ta-pa[I_]-pa[K_]).sum(0)
            print(w_,s_,'0.05 longer adds: whole',f_(a[0]+c[0]),'| charges',f_(c[0]),'| pairs answer',f_(pa.sum(0)),'triples',f_(t3),'past',f_(a[0]-pa.sum(0)-t3),flush=True)
if __name__=='__main__': main_()
