# The classical answer with the push of closed shells: dipoles on O, H, H (a cloud that shifts by d = dipole / -Q), charges -2q q q, softened,
# and at every contact of two waters' atoms a push  phi(r) = C exp(-b (r - r0)) that moves with both clouds:
#   U = sum 1/2 m a^-1 m - m.E - 1/2 m T m + sum_contacts [ g n.(m_a - m_b) + 1/2 k1 (n.(m_a - m_b))^2 + 1/2 k2 |across|^2 ],  g = phi b/Q, k1 = phi b^2/Q^2, k2 = - phi b/(r Q^2)
import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree')
from classic import *
def pushed(P,w,p,full=False,parts=False):
    'p = (bending of H along its arm, across it; softening of the charges\' pull at O, at H; softening between dipoles, O, H; seat shift; push of an O H contact at 3.5 bohr, its rate, 1/Q; push of O O at 5.3 bohr, its rate)'
    aL,aT,wo,wh,do,dh,ds,gOH,bOH,cQ,gOO,bOO=p; Ax=axes(P); n,m=P.shape[:2]; N=3*m; own=np.repeat(np.arange(m),3); isO=np.tile([True,False,False],m); AL=np.array(w['al']); S=P.reshape(n,N,3); u=(P[:,:,1:]-P[:,:,:1])/arm; aH=aT*np.eye(3)+(aL-aT)*u[...,:,None]*u[...,None,:]; tot=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax); al=np.concatenate([(tot-aH.sum(2))[:,:,None],aH],2).reshape(n,N,3,3); seat=seat0+ds; q=w['mu']/(2*(arm*c_-seat)); Q=np.array([-2*q,q,q]); src=np.stack([P[:,:,0]+Ax[...,2]*seat,P[:,:,1],P[:,:,2]],2); W=np.tile([do,dh,dh],m); Wq=np.tile([wo,wh,wh],m)
    v=S[:,:,None,None]-src[:,None]; same=own[:,None]==np.arange(m)[None]; r=np.where(same[None,:,:,None],1.0,np.sqrt((v**2).sum(-1))); f1,_=soft(r,Wq[None,:,None,None]); E=np.einsum('nimk,nimkx,k,im->nix',f1/r**3,v,Q,(~same).astype(float))
    v=S[:,:,None]-S[:,None]; off=own[:,None]!=own[None]; r=np.where(off,np.sqrt((v**2).sum(-1)),1.0); f1,f2=soft(r,np.sqrt(W[:,None]*W[None])[None]); vv=v[...,:,None]*v[...,None,:]; I3=np.eye(3); T=(3*(f2/r**5)[...,None,None]*vv-(f1/r**3)[...,None,None]*I3)*off[None,:,:,None,None]
    OH=(isO[:,None]!=isO[None])&off; OO=(isO[:,None]&isO[None])&off
    g=np.where(OH,gOH*np.exp(-bOH*(r-3.5)),0)+np.where(OO,gOO*np.exp(-bOO*(r-5.3)),0); b=np.where(OH,bOH,bOO); nn=vv/(r**2)[...,None,None]; k1=g*b*cQ; k2=-g/r*cQ
    E=E-np.einsum('nij,nijx->nix',g/r,v)                     # n points from b to a: the push moves a's electrons away from b, a dipole toward b
    K=k1[...,None,None]*nn+k2[...,None,None]*(I3-nn); T=T+K; D=np.zeros((n,N,3,3)); D=K.sum(2)
    A=np.zeros((n,3*N,3*N)); T=T.transpose(0,1,3,2,4).reshape(n,3*N,3*N); ali=np.linalg.inv(al)+D
    H=-T
    for a in range(N): H[:,3*a:3*a+3,3*a:3*a+3]+=ali[:,a]
    b_=E.reshape(n,3*N,1); return -0.5*(b_*np.linalg.solve(H,b_)).sum((1,2))*KJ
