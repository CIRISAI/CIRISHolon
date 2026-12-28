# One dipole a water, driven by the field read at three places (O, H, H) by the shares with which the water answers there; softened; the two dipoles' word changed at O H contacts by the push of closed shells
import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree')
from classic import *
def spread(P,w,p,K=None):
    '''p = (dipole's seat; charges' seat; softening of the charges' pull at O, at H; answer at an H along its arm, across it (bohr^3, the rest sits on O); softening between dipoles;
    push along a contact on the taker, its rate; coupling along the contact, its rate; across it; push on the giver (same rate as the taker's))'''
    sd,sq,wo,wh,aL,aT,wd,gt,bt,kc,bc,ka,gg=p; n,m=P.shape[:2]; Ax=axes(P); AL=np.array(w['al']); q=w['mu']/(2*(arm*c_-sq)); Q=np.array([-2*q,q,q]); s=w['mu']/0.7952; al=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax); ali=np.linalg.inv(al); st=P[:,:,0]+Ax[...,2]*sd; src=np.stack([P[:,:,0]+Ax[...,2]*sq,P[:,:,1],P[:,:,2]],2); off=~np.eye(m,dtype=bool)
    ar=(P[:,:,1:]-P[:,:,:1])/arm; aH=aT*np.eye(3)+(aL-aT)*ar[...,:,None]*ar[...,None,:]; a3=np.concatenate([(al-aH.sum(2))[:,:,None],aH],2)
    v=P[:,:,:,None,None]-src[:,None,None]; r=np.where(off[None,:,None,:,None],np.sqrt((v**2).sum(-1)),1.0); f1,_=soft(r,np.array([wo,wh,wh])[None,None,:,None,None]); Es=np.einsum('niamk,niamkx,k,im->niax',f1/r**3,v,Q,off.astype(float)); E=np.einsum('nixy,niayz,niaz->nix',ali,a3,Es)
    v=st[:,:,None]-st[:,None]; r=np.where(off[None],np.sqrt((v**2).sum(-1)),1.0); f1,f2=soft(r,wd); T=(3*(f2/r**5)[...,None,None]*v[...,:,None]*v[...,None,:]-(f1/r**3)[...,None,None]*np.eye(3))*off[None,:,:,None,None]
    c=P[:,None,:,None,0]-P[:,:,None,1:]; r=np.where(off[None,:,:,None],np.sqrt((c**2).sum(-1)),1.0); u=c/r[...,None]; ex=lambda b:np.where(off[None,:,:,None],np.exp(-b*(r-3.5)),0.0); g=ex(bt)[...,None]*u; E=E+s*(gg*g.sum((2,3))+gt*g.sum((1,3))); h=ex(bc); nn=np.einsum('nijk,nijkx,nijky->nijxy',h,u,u)*(kc-ka)+ka*h.sum(3)[...,None,None]*np.eye(3); T=T+nn+nn.transpose(0,2,1,3,4)
    if K is not None: return answer(E,al,T,K)
    H=-T.transpose(0,1,3,2,4).reshape(n,3*m,3*m)
    for a in range(m): H[:,3*a:3*a+3,3*a:3*a+3]+=ali[:,a]
    e=E.reshape(n,3*m,1); return -0.5*(e*np.linalg.solve(H,e)).sum((1,2))*KJ
