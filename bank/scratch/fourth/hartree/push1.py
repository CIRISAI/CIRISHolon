# One dipole a water with the push of closed shells at every O H contact: the law's own machinery (3 numbers a water), one more pair term
import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree')
from classic import *
def one_pushed(P,w,p):
    '''p = (dipole's seat along the axis; charges' seat; softening of the charges' pull from the O seat, from H; softening between dipoles;
    push at 3.5 bohr on the giver's cloud, on the taker's cloud; its rate; stiffening of the giver, of the taker (per unit of push times rate); their coupling)'''
    sd,sq,wo,wh,wd,gd,ga,b,kd,ka,kc=p; n,m=P.shape[:2]; Ax=axes(P); AL=np.array(w['al']); q=w['mu']/(2*(arm*c_-sq)); Q=np.array([-2*q,q,q]); al=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax); st=P[:,:,0]+Ax[...,2]*sd; src=np.stack([P[:,:,0]+Ax[...,2]*sq,P[:,:,1],P[:,:,2]],2); off=~np.eye(m,dtype=bool)
    v=st[:,:,None,None]-src[:,None]; r=np.where(off[None,:,:,None],np.sqrt((v**2).sum(-1)),1.0); f1,_=soft(r,np.array([wo,wh,wh])); E=np.einsum('nimk,nimkx,k,im->nix',f1/r**3,v,Q,off.astype(float))
    v=st[:,:,None]-st[:,None]; r=np.where(off[None],np.sqrt((v**2).sum(-1)),1.0); f1,f2=soft(r,wd); T=(3*(f2/r**5)[...,None,None]*v[...,:,None]*v[...,None,:]-(f1/r**3)[...,None,None]*np.eye(3))*off[None,:,:,None,None]
    # contacts: hydrogen k of water i (giver) on oxygen of water j (taker); n from the taker's O to the giver's H
    c=P[:,:,None,1:]-P[:,None,:,None,0]; r=np.where(off[None,:,:,None],np.sqrt((c**2).sum(-1)),1.0); h=np.where(off[None,:,:,None],np.exp(-b*(r-3.5)),0.0); u=c/r[...,None]; F=(h[...,None]*u); E=E-gd*F.sum((2,3))+ga*F.sum((1,3)); nn=np.einsum('nijk,nijkx,nijky->nijxy',h,u,u)
    D=kd*b*nn.sum(2)+ka*b*nn.sum(1); T=T+kc*b*(nn+nn.transpose(0,2,1,3,4)); H=-T.transpose(0,1,3,2,4).reshape(n,3*m,3*m); ali=np.linalg.inv(al)+D
    for a in range(m): H[:,3*a:3*a+3,3*a:3*a+3]+=ali[:,a]
    e=E.reshape(n,3*m,1); return -0.5*(e*np.linalg.solve(H,e)).sum((1,2))*KJ
