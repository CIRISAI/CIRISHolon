# One dipole a water, the push at every O H contact, and the lone water's own second and third bending at the field each water feels
import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree')
from classic import *
BE=np.array([-12.73,-0.03,-5.41]); GA=np.array([396.,757.,580.,205.,231.,216.])      # zxx zyy zzz ; xxxx yyyy zzzz xxyy xxzz yyzz: the lone water by the mean field, aug-cc-pVDZ (hyper.py)
def bent(F,hb,hg,own2=False):   # F (..., 3) in the water's own frame -> energy of the second and third bending
    x,y,z=F[...,0],F[...,1],F[...,2]; return -hb*(0.5*z*(BE[0]*x*x+BE[1]*y*y)+BE[2]*z**3/6)-hg/24*(GA[0]*x**4+GA[1]*y**4+GA[2]*z**4+6*(GA[3]*x*x*y*y+GA[4]*x*x*z*z+GA[5]*y*y*z*z))
def one_full(P,w,p,parts=False):
    '''p = (dipole's seat; charges' seat; softening of the charges' pull from the O seat, from H; softening between dipoles; push at 3.5 bohr on the giver's
    cloud, on the taker's; its rate; stiffening of the giver, of the taker; their coupling; share of the second bending; of the third; place of the H charge along the arm)'''
    sd,sq,wo,wh,wd,gd,ga,b,kd,ka,kc,hb,hg,tt=p; n,m=P.shape[:2]; Ax=axes(P); AL=np.array(w['al']); q=w['mu']/(2*(tt*arm*c_-sq)); Q=np.array([-2*q,q,q]); al=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax); st=P[:,:,0]+Ax[...,2]*sd; hq=P[:,:,:1]+tt*(P[:,:,1:]-P[:,:,:1]); src=np.stack([P[:,:,0]+Ax[...,2]*sq,hq[:,:,0],hq[:,:,1]],2); off=~np.eye(m,dtype=bool)
    v=st[:,:,None,None]-src[:,None]; r=np.where(off[None,:,:,None],np.sqrt((v**2).sum(-1)),1.0); f1,_=soft(r,np.array([wo,wh,wh])); E=np.einsum('nimk,nimkx,k,im->nix',f1/r**3,v,Q,off.astype(float))
    v=st[:,:,None]-st[:,None]; r=np.where(off[None],np.sqrt((v**2).sum(-1)),1.0); f1,f2=soft(r,wd); T=(3*(f2/r**5)[...,None,None]*v[...,:,None]*v[...,None,:]-(f1/r**3)[...,None,None]*np.eye(3))*off[None,:,:,None,None]
    c=P[:,:,None,1:]-P[:,None,:,None,0]; r=np.where(off[None,:,:,None],np.sqrt((c**2).sum(-1)),1.0); h=np.where(off[None,:,:,None],np.exp(-b*(r-3.5)),0.0); u=c/r[...,None]; F=(h[...,None]*u); E=E-gd*F.sum((2,3))+ga*F.sum((1,3)); ali=np.linalg.inv(al)
    H=0
    if kd or ka or kc: nn=np.einsum('nijk,nijkx,nijky->nijxy',h,u,u); D=kd*b*nn.sum(2)+ka*b*nn.sum(1); T=T+kc*b*(nn+nn.transpose(0,2,1,3,4)); dg=ali+D
    else: dg=ali
    H=-T.transpose(0,1,3,2,4).reshape(n,3*m,3*m)
    for a in range(m): H[:,3*a:3*a+3,3*a:3*a+3]+=dg[:,a]
    e=E.reshape(n,3*m,1); mu=np.linalg.solve(H,e); out=-0.5*(e*mu).sum((1,2))
    if hb or hg: loc=np.einsum('nmji,nmjk,nmk->nmi',Ax,ali,mu.reshape(n,m,3)); out=out+bent(loc,hb,hg).sum(1)
    return out*KJ
