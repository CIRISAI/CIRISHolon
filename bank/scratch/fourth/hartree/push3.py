# One dipole a water; at every O H contact the giver's field grows (its cloud answers out at the H), the taker's shrinks (the push of closed shells), each with its own rate, and the two dipoles' word to each other changes
import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree')
from classic import *
def contact(P,w,p,K=None):
    '''p = (dipole's seat; charges' seat; softening of the charges' pull; softening between dipoles; giver: field at 3.5 bohr, rate; taker: field, rate;
    coupling along the contact, rate; coupling across the contact)'''
    sd,sq,wq,wd,gg,bg,gt,bt,kc,bc,ka=p; n,m=P.shape[:2]; Ax=axes(P); AL=np.array(w['al']); q=w['mu']/(2*(arm*c_-sq)); Q=np.array([-2*q,q,q]); s=w['mu']/0.7952; al=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax); st=P[:,:,0]+Ax[...,2]*sd; src=np.stack([P[:,:,0]+Ax[...,2]*sq,P[:,:,1],P[:,:,2]],2); off=~np.eye(m,dtype=bool)
    v=st[:,:,None,None]-src[:,None]; r=np.where(off[None,:,:,None],np.sqrt((v**2).sum(-1)),1.0); f1,_=soft(r,wq); E=np.einsum('nimk,nimkx,k,im->nix',f1/r**3,v,Q,off.astype(float))
    v=st[:,:,None]-st[:,None]; r=np.where(off[None],np.sqrt((v**2).sum(-1)),1.0); f1,f2=soft(r,wd); T=(3*(f2/r**5)[...,None,None]*v[...,:,None]*v[...,None,:]-(f1/r**3)[...,None,None]*np.eye(3))*off[None,:,:,None,None]
    c=P[:,None,:,None,0]-P[:,:,None,1:]; r=np.where(off[None,:,:,None],np.sqrt((c**2).sum(-1)),1.0); u=c/r[...,None]; ex=lambda b:np.where(off[None,:,:,None],np.exp(-b*(r-3.5)),0.0)       # u from the giver's H to the taker's O
    E=E+s*(gg*(ex(bg)[...,None]*u).sum((2,3))+gt*(ex(bt)[...,None]*u).sum((1,3))); h=ex(bc); nn=np.einsum('nijk,nijkx,nijky->nijxy',h,u,u)*(kc-ka)+ka*h.sum(3)[...,None,None]*np.eye(3); T=T+nn+nn.transpose(0,2,1,3,4)
    if K is not None: return answer(E,al,T,K)
    ali=np.linalg.inv(al); H=-T.transpose(0,1,3,2,4).reshape(n,3*m,3*m)
    for a in range(m): H[:,3*a:3*a+3,3*a:3*a+3]+=ali[:,a]
    e=E.reshape(n,3*m,1); return -0.5*(e*np.linalg.solve(H,e)).sum((1,2))*KJ
