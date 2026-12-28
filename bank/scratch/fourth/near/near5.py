# the near part for four waters and more, each water with its own strengths. P (k,m,3,3) bohr; S (k,m,4): dipole, bending along H-H, across, along the axis.
# law(P,S) -> (names, X (k,n)): the two rounds, the rounds to the end, and every product of gathered numbers, each summed over the group; pairs and threes fall out of fourthS / pastS.
import sys,itertools,numpy as np
PACK='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/pack'; sys.path.insert(0,PACK); import forms
from near4 import sw,cubic,bonds,selfs,touch,es
KJ=forms.KJ; seat=forms.seat0; LEV=2*(forms.arm*forms.c_-seat); I3=np.eye(3)
flat=lambda w:np.array([w['mu'],*w['al']])
def gatherS(P,S,ka=1.0,RS=3.8,rounds=2):
    k,m=P.shape[:2]; Ax=forms.axes(P); O=P[:,:,0]; H=P[:,:,1:]; st=O+Ax[...,2]*seat; same=np.eye(m,dtype=bool); off=(~same).astype(float)[None]; Q=S[...,0,None]/LEV*np.array([-2.,1.,1.])        # (k,m,3)
    src=np.stack([st,P[:,:,1],P[:,:,2]],2); u=st[:,:,None,None]-src[:,None]; b1c,b2c=forms.bs(np.where(same[None,:,:,None],1.0,(u**2).sum(-1)),RS); E=np.einsum('kijc,kijcx,kjc,kij->kijx',b1c,u,Q,np.broadcast_to(off,(k,m,m)))
    v=st[:,:,None]-st[:,None]; r2=np.where(same[None],1.0,(v**2).sum(-1)); b1,b2=forms.bs(r2,RS); T=(b2[...,None,None]*v[...,:,None]*v[...,None,:]-b1[...,None,None]*I3)*off[...,None,None]
    al=np.einsum('kmij,kmj,kmlj->kmil',Ax,S[...,1:],Ax); b=E.sum(2); m0=np.einsum('kmij,kmj->kmi',al,b); g=lambda x:np.einsum('kmij,kmnjl,knl->kmi',al,T,x,optimize=True); m1=m0+g(m0); m2=m0+g(m1)
    e2=-0.5*KJ*(b*m2).sum((1,2)); e1=-0.5*KJ*(b*m1).sum((1,2)); m3=m0+g(m2); e3=-0.5*KJ*(b*m3).sum((1,2))
    me=np.linalg.solve(np.eye(3*m)-np.einsum('kmij,kmnjl->kminl',al,T,optimize=True).reshape(k,3*m,3*m),m0.reshape(k,3*m,1)).reshape(k,m,3); ee=-0.5*KJ*(b*me).sum((1,2))
    R=O[:,None]-O[:,:,None]; r=np.sqrt((R**2).sum(-1))+same[None]*99.; rh=R/r[...,None]
    dv=O[:,None,:,None]-H[:,:,None]; L=np.sqrt((dv**2).sum(-1)); dn=dv/L[...,None]; L=L+same[None,:,:,None]*99.; s=np.exp(-ka*(L-3.6))*sw(L,6.,8.); h=np.exp(-1.4*(r-5.))*sw(r,8.,10.)
    hv=H[:,None,:,None]-H[:,:,None,:,None]; hh=np.sqrt((hv**2).sum(-1))+same[None,:,:,None,None]*99.; x=(np.exp(-ka*(hh-4.5))*sw(hh,6.,8.)).sum((-1,-2))
    return dict(k=k,m=m,Ax=Ax,al=al,b=b,T=T,m0=m0,m1=m1,m2=m2,m3=m3,me=me,ee=ee,s=s,dn=dn,h=h,rh=rh,x=x,L=L,r=r,off=off,e1=e1,e2=e2,e3=e3,Q=Q,u=u,b1c=b1c,b2c=b2c,v=v,r2=r2,b1=b1,b2=b2,same=same,L0=L)
def middleS(G,RS=3.8,dip='m2'):
    k,m=G['k'],G['m']; Ax=G['Ax']; off=G['off']; mu=G[dip]; same=G['same']; v,r2,Q,u=G['v'],G['r2'],G['Q'],G['u']; r=np.sqrt(r2); dm=off/(1+(4./r)**8)/r2/r2/r; of=np.broadcast_to(off,(k,m,m))
    a,b,d=(np.einsum('kijx,kjx->kij',v,Ax[...,c]) for c in (2,0,1)); X,Y,Z=(Ax[...,c][:,None] for c in (0,1,2)); F=[];N=[]
    f1=2*(3*a[...,None]*Z-v)-5*((3*a*a-r2)/r2)[...,None]*v; f2=2*(b[...,None]*X-d[...,None]*Y)-5*((b*b-d*d)/r2)[...,None]*v; p3=5*a**3-3*a*r2; f3=(15*a*a-3*r2)[...,None]*Z-6*a[...,None]*v-7*(p3/r2)[...,None]*v; p4=a*(b*b-d*d); f4=(b*b-d*d)[...,None]*Z+2*a[...,None]*(b[...,None]*X-d[...,None]*Y)-7*(p4/r2)[...,None]*v
    for n,f,c in (('q1',f1,-1.),('q2',f2,-1.),('o1',f3,-3./r2),('o2',f4,-3./r2)): N.append('src:'+n+'.m'); F.append(((f*(dm*c)[...,None]).sum(2)*mu).sum((1,2))*100)
    mf=np.einsum('kmx,kmxa->kma',mu,Ax)*10
    for c in range(3): N.append('bend:'+'xyz'[c]*2); F.append((mf[...,c]**2).sum(1))
    N.append('b.m'); F.append((G['b']*mu).sum((1,2))*100)
    qo=np.einsum('kjc,kij->kijc',Q,of); g=(G['b1c']*qo).sum((2,3))[...,None,None]*I3-np.einsum('kijc,kijca,kijcb->kiab',G['b2c']*qo,u,u)
    b2=G['b2']; b3=np.where(r<RS,15/RS**7,15/(r2**3*r)); vm=np.einsum('kijx,kjx->kij',v,mu); g=g-np.einsum('kij,kija,kijb->kiab',b3*of*vm,v,v)+(b2*of*vm).sum(2)[...,None,None]*I3+np.einsum('kij,kija,kjb->kiab',b2*of,v,mu)+np.einsum('kij,kijb,kja->kiab',b2*of,v,mu)
    g=np.einsum('kixa,kixy,kiyb->kiab',Ax,g,Ax,optimize=True)*100; zz,xx,xz,yz,xy=g[...,2,2],g[...,0,0],g[...,0,2],g[...,1,2],g[...,0,1]
    for n,t in (('z.zz',mf[...,2]*zz),('z.xx',mf[...,2]*xx),('x.xz',mf[...,0]*xz),('y.yz',mf[...,1]*yz)): N.append('slope:'+n); F.append(t.sum(1))
    for n,t in (('zz.zz',zz*zz),('zz.xx',zz*xx),('xx.xx',xx*xx),('xz.xz',xz*xz),('yz.yz',yz*yz),('xy.xy',xy*xy)): N.append('slopes:'+n); F.append(t.sum(1))
    N+=['r1','r3','rend']; F+=[G['e1'],G['e3'],G['ee']]; return N,np.stack(F,1)
def law(P,S,ka=1.0,fams=('middle','bonds','selfs','touch','cubic'),dip='m2'):
    G=gatherS(P,S,ka); N=['rounds'];F=[G['ee' if dip=='me' else 'e2'][:,None]]
    for f in fams: n,x=middleS(G,dip=dip) if f=='middle' else dict(bonds=bonds,selfs=selfs,touch=touch,cubic=cubic)[f](G,dip); N+=[f+'|'+t for t in n]; F.append(x)
    return N,np.concatenate(F,1)
def evS(f,P,S,b=4000): return np.concatenate([f(P[a:a+b],S[a:a+b]) for a in range(0,len(P),b)])
def fourthS(P,S,f):
    c=itertools.combinations; g=lambda t:evS(f,P[:,list(t)],S[:,list(t)]); return g((0,1,2,3))-sum(g(t) for t in c(range(4),3))+sum(g(t) for t in c(range(4),2))
def pastS(P,S,f):
    c,m=P.shape[:2]; n=m-1; pr=np.array(list(itertools.combinations(range(m),2))); tr=np.array([(0,)+t for t in itertools.combinations(range(1,m),2)]); e=lambda I:evS(f,P[:,I].reshape(-1,I.shape[1],3,3),S[:,I].reshape(-1,I.shape[1],4)).reshape(c,len(I),-1)
    e2=e(pr); z=pr[:,0]==0; return evS(f,P,S,200)-evS(f,P[:,1:],S[:,1:],200)+(n-2)*e2[:,z].sum(1)+e2[:,~z].sum(1)-e(tr).sum(1)
def flatS(w,P): return np.broadcast_to(flat(w),P.shape[:-2]+(4,)).copy()
if __name__=='__main__':
    q=np.load('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near/snap_fours.npz'); z=np.load('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near/snap_crowds.npz'); import near4
    P=q['P'][:50,0]; N,X=law(P,flatS(forms.FOUR,P)); G=near4.gather(P,forms.FOUR); n2,x2=near4.middle(P,forms.FOUR,G); I=[N.index('middle|'+t) for t in n2 if t!='end']; print('rounds',np.abs(X[:,0]-forms.rounds(P,forms.FOUR)).max(),'middle',np.abs(X[:,I]-x2[:,:-1]).max()); n3,x3=near4.touch(G,'m2'); print('touch',np.abs(X[:,[N.index('touch|'+t) for t in n3]]-x3).max())
    # the slopes of the field by a step: the energy of a small quadrupole is not at hand, so the field itself is stepped
    P=z['P5'][:20,0]; S=flatS(forms.CROWD,P); f=lambda P,S:law(P,S,fams=())[1]; print('past',np.abs(pastS(P,S,f)[:,0]-np.array([forms.past(p,lambda x:forms.rounds(x,forms.CROWD)) for p in P])).max())
