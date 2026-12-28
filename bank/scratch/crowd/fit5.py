# richer answers on the 24 solved fours: the hydrogens' bending along the bond and across it, the widths of charges and of points apart, the size; how much is left and whether the mean stands
import sys,numpy as np
from scipy.optimize import least_squares
sys.argv=['x']; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/model4.py').read().split("if __name__=='__main__':")[0])
s3=T3[...,1]; s4=F4[:,1]; n4=len(s4); kind=np.array([L[i,1.0]['kind']=='path' for i in I])
def energy2(P,A,x,sub):     # x: aH along, aH across, wO, wH for the field of charges, factor of width between points, size of the oxygen's rest, the charge seat's shift
    aL,aT,wO,wH,wf,size,ds=x; P=P[:,sub]; A=A[:,sub]; n,m=P.shape[:2]; seat=P[:,:,0]+A[...,2]*(d0+ds); qq=q0*(arm*c-d0)/(arm*c-d0-ds); src=np.stack([seat,P[:,:,1],P[:,:,2]],2); qs=np.array([-2*qq,qq,qq]); N=3*m; own=np.repeat(np.arange(m),3)
    u=(P[:,:,1:]-P[:,:,:1])/arm; aH=aT*np.eye(3)+(aL-aT)*u[...,:,None]*u[...,None,:]; tot=np.einsum('nmij,j,nmkj->nmik',A,AL*size,A); aO=tot-aH.sum(2); al=np.concatenate([aO[:,:,None],aH],2).reshape(n,N,3,3); W=np.tile([wO,wH,wH],m); S=P.reshape(n,N,3)
    v=S[:,:,None,None]-src[:,None]; same=own[:,None]==np.arange(m)[None]; r=np.where(same[None,:,:,None],1.0,np.sqrt((v**2).sum(-1))); f1,_=damp(r,W[None,:,None,None]); E=np.einsum('nimk,nimkx,k,im->nix',f1/r**3,v,qs,(~same).astype(float))
    v=S[:,:,None]-S[:,None]; r=np.sqrt((v**2).sum(-1)); off=own[:,None]!=own[None]; r=np.where(off,r,1.0); f1,f2=damp(r,wf*np.sqrt(W[:,None]*W[None])[None]); T=(3*(f2/r**5)[...,None,None]*v[...,:,None]*v[...,None,:]-(f1/r**3)[...,None,None]*np.eye(3))*off[None,:,:,None,None]
    M=-T.transpose(0,1,3,2,4).reshape(n,3*N,3*N); iv=np.linalg.inv(al)
    for a in range(N): M[:,3*a:3*a+3,3*a:3*a+3]=iv[:,a]
    b=E.reshape(n,3*N); return -0.5*(b*np.linalg.solve(M,b[...,None])[...,0]).sum(-1)*KJ
def nb(x):
    e2={k:energy2(P,A,x,list(k)) for k in C2}; e3={k:energy2(P,A,x,list(k)) for k in C3}; e4=energy2(P,A,x,[0,1,2,3]); t={k:e3[k]-sum(e2[z] for z in itertools.combinations(k,2)) for k in C3}; return np.stack([t[k] for k in C3],1),e4-sum(e2.values())-sum(t.values())
def go(free,x0,w3=6.0):
    x0=np.array(x0,float); lo=np.array([0.2,0.2,0.8,0.8,0.4,0.6,-0.4])[free]; hi=np.array([8,4,5,5,2.5,1.5,0.5])[free]
    def f(y): x=x0.copy(); x[free]=y; t,g=nb(x); return np.concatenate([((t-s3)/w3).ravel(),(g-s4)/0.1])
    o=least_squares(f,x0[free],diff_step=1e-3,bounds=(lo,hi),max_nfev=25); x=x0.copy(); x[free]=o.x; t,g=nb(x); d=s4-g; print('free',free,x.round(2),'| triples left %.2f | fours left %.3f, solved less answer: paths %.3f ± %.3f, stars %.3f ± %.3f'%(((t-s3)**2).mean()**.5,(d**2).mean()**.5,d[kind].mean(),d[kind].std(ddof=1)/kind.sum()**.5,d[~kind].mean(),d[~kind].std(ddof=1)/(~kind).sum()**.5),flush=True); return x
print(n4,'fours; solved paths mean %.3f, stars %.3f'%(s4[kind].mean(),s4[~kind].mean()))
x=[1.47,1.47,2.35,2.24,1.0,1.0,0.0]; go([0,2,3],x); a=go([0,1,2,3],x); a=go([0,1,2,3,4],a); a=go([0,1,2,3,4,5],a); a=go([0,1,2,3,4,5,6],a); np.save(D+'x7.npy',a)
