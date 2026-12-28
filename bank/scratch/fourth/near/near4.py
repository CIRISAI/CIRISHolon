# the near part for four waters and more: products of gathered numbers at a centre and along a contact.
# P (k,m,3,3) bohr, atoms O H H. w: strengths (forms.FOUR / CROWD / LAW). Every feature is one number a group; pairs and threes fall out of fourthF / pastF.
import sys,itertools,numpy as np
PACK='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/pack'; sys.path.insert(0,PACK); import forms
KJ=forms.KJ
def sw(r,a,b): t=np.clip((r-a)/(b-a),0,1); return 1-t*t*t*(10-t*(15-6*t))
def gather(P,w,ka=1.0,RS=3.8):
    k,m=P.shape[:2]; Ax=forms.axes(P); AL=np.array(w['al']); seat=forms.seat0; q=w['mu']/(2*(forms.arm*forms.c_-seat)); Q=np.array([-2*q,q,q]); O=P[:,:,0]; H=P[:,:,1:]; S=O+Ax[...,2]*seat; same=np.eye(m,dtype=bool); off=(~same).astype(float)[None]
    src=np.stack([S,P[:,:,1],P[:,:,2]],2); v=S[:,:,None,None]-src[:,None]; b1,_=forms.bs(np.where(same[None,:,:,None],1.0,(v**2).sum(-1)),RS); E=np.einsum('kimc,kimcx,c,im->kimx',b1,v,Q,off[0])          # the field at i's seat of m's charges
    v=S[:,:,None]-S[:,None]; b1,b2=forms.bs(np.where(same[None],1.0,(v**2).sum(-1)),RS); T=(b2[...,None,None]*v[...,:,None]*v[...,None,:]-b1[...,None,None]*np.eye(3))*off[...,None,None]
    al=np.einsum('kmij,j,kmlj->kmil',Ax,AL,Ax); b=E.sum(2); m0=np.einsum('kmij,kmj->kmi',al,b); m1=m0+np.einsum('kmij,kmnjl,knl->kmi',al,T,m0); m2=m0+np.einsum('kmij,kmnjl,knl->kmi',al,T,m1)
    R=O[:,None]-O[:,:,None]; r=np.sqrt((R**2).sum(-1))+same[None]*99.; rh=R/r[...,None]            # from i to j
    dv=O[:,None,:,None]-H[:,:,None]; L=np.sqrt((dv**2).sum(-1)); dn=dv/L[...,None]; L=L+same[None,:,:,None]*99.   # H h of i to O of j: (k,i,j,h,3)
    s=np.exp(-ka*(L-3.6))*sw(L,6.,8.); h=np.exp(-1.4*(r-5.))*sw(r,8.,10.)
    hv=H[:,None,:,None]-H[:,:,None,:,None]; hh=np.sqrt((hv**2).sum(-1))+same[None,:,:,None,None]*99.; x=(np.exp(-ka*(hh-4.5))*sw(hh,6.,8.)).sum((-1,-2))
    return dict(k=k,m=m,Ax=Ax,al=al,E=E,b=b,T=T,m0=m0,m1=m1,m2=m2,s=s,dn=dn,h=h,rh=rh,x=x,L=L,r=r,off=off)
def centre(G,dip='m2'):
    'the gathered numbers of each water in its own frame, by kind: even, across the arms, out of the plane'
    Ax=G['Ax']; mu=np.einsum('kmx,kmxa->kma',G[dip],Ax); s=G['s']; st=s.transpose(0,2,1,3); tn=-G['dn'].transpose(0,2,1,3,4); D=s.sum(2); A=st.sum((2,3)); av=np.einsum('kmnh,kmnhx,kmxa->kma',st,tn,Ax); ho=G['h'].sum(2); xx=G['x'].sum(2)
    ev=dict(D=D.sum(-1),A=A,Az=av[...,2],O=ho,mz=mu[...,2]*10); od=dict(dD=D[...,0]-D[...,1],Ax=av[...,0],mx=mu[...,0]*10); ou=dict(Ay=av[...,1],my=mu[...,1]*10)
    return ev,od,ou
def cubic(G,dip='m2',ev_=None,od_=None,ou_=None):
    ev,od,ou=centre(G,dip); ev={k:v for k,v in ev.items() if ev_ is None or k in ev_}; od={k:v for k,v in od.items() if od_ is None or k in od_}; ou={k:v for k,v in ou.items() if ou_ is None or k in ou_}; N=[];F=[]; c=itertools.combinations_with_replacement
    for a,b,d in c(ev,3): N.append(f'{a}*{b}*{d}'); F.append((ev[a]*ev[b]*ev[d]).sum(1))
    for g in (od,ou):
        for a,b in c(g,2):
            for d in ev: N.append(f'{a}*{b}*{d}'); F.append((g[a]*g[b]*ev[d]).sum(1))
    return N,np.stack(F,1)
def bonds(G,dip='m2'):
    'along a contact i (gives its hydrogen h) -> j: products of what i has beside j and what j has beside i. Chains, and rings where they close'
    m=G[dip]*10; s=G['s']; dn=G['dn']; Ax=G['Ax']; z=Ax[...,2]; D=s.sum(2); dt=D.sum(-1); A=s.sum((1,3)); N=[];F=[]
    pi=np.einsum('kix,kijhx->kijh',m,dn); pj=np.einsum('kjx,kijhx->kijh',m,dn); mm=np.einsum('kix,kjx->kij',m,m)[...,None]; zi=np.einsum('kix,kix->ki',m,z)[:,:,None,None]; zj=np.einsum('kjx,kjx->kj',m,z)[:,None,:,None]; izj=np.einsum('kix,kjx->kij',m,z)[...,None]
    mine=D[:,:,None,::-1]            # what i's other hydrogen gives
    Ai=A[:,:,None,None]; Aj=A[:,None,:,None]; Dj=dt[:,None,:,None]
    q=dict(pi_pj=pi*pj,mi_mj=mm,pi_zj=pi*zj,zi_pj=zi*pj,zi_zj=zi*zj,Ai_pj=Ai*pj,Ai_zj=Ai*zj,D_pj=mine*pj,D_zj=mine*zj,pi_Dj=pi*Dj,pi_Aj=pi*Aj,zi_Dj=zi*Dj,zi_Aj=zi*Aj,Ai_Dj=Ai*Dj,Ai_Aj=Ai*Aj,D_Dj=mine*Dj,D_Aj=mine*Aj,
           pi_pi_Dj=pi*pi*Dj,pi_pi_Aj=pi*pi*Aj)
    for n,v in q.items(): N.append('s:'+n); F.append((s*v).sum((1,2,3)))
    h=G['h']; rh=G['rh']; a=np.einsum('kix,kijx->kij',m,rh); b=np.einsum('kjx,kijx->kij',m,rh); N+=['h:mi_mj','h:ri_rj']; F+=[(h*mm[...,0]).sum((1,2))/2,(h*a*b).sum((1,2))/2]
    return N,np.stack(F,1)
def selfs(G,dip='m2'):
    'at a centre: the dipole with itself, weighed by a contact (the bending changed by a near neighbour), the direction that of the contact'
    m=G[dip]*10; s=G['s']; dn=G['dn']; h=G['h']; rh=G['rh']; z=G['Ax'][...,2]; N=[];F=[]; mm=(m*m).sum(-1); pi=np.einsum('kix,kijhx->kijh',m,dn); pj=np.einsum('kjx,kijhx->kijh',m,dn); a=np.einsum('kix,kijx->kij',m,rh)
    N=['g:m_m','g:p_p','t:m_m','t:p_p','o:m_m','o:r_r','x:m_m']; F=[(s.sum((2,3))*mm).sum(1),(s*pi*pi).sum((1,2,3)),(s.sum((1,3))*mm).sum(1),(s*pj*pj).sum((1,2,3)),(h.sum(2)*mm).sum(1),(h*a*a).sum((1,2)),(G['x'].sum(2)*mm).sum(1)]
    return N,np.stack(F,1)
# ---- sets of four, and of four and more that hold water 0, of a form that gives many numbers -----------------------------
def ev(f,P,b=4000): return np.concatenate([f(P[a:a+b]) for a in range(0,len(P),b)])
def fourthF(P,f):
    c=itertools.combinations; g=lambda t:ev(f,P[:,list(t)]); return g((0,1,2,3))-sum(g(t) for t in c(range(4),3))+sum(g(t) for t in c(range(4),2))
def pastF(P,f):         # P (c,m,3,3), the middle water first
    c,m=P.shape[:2]; n=m-1; pr=np.array(list(itertools.combinations(range(m),2))); tr=np.array([(0,)+t for t in itertools.combinations(range(1,m),2)]); e=lambda I:ev(f,P[:,I].reshape(-1,I.shape[1],3,3)).reshape(c,len(I),-1)
    e2=e(pr); z=pr[:,0]==0; return ev(f,P,200)-ev(f,P[:,1:],200)+(n-2)*e2[:,z].sum(1)+e2[:,~z].sum(1)-e(tr).sum(1)
es=lambda v:np.stack([(v[:,0]+v[:,1])/2,(v[:,1]-v[:,0])/0.06],1)       # (n,2,..) -> energy at the middle, slope
def touch(G,dip='m2'):
    'a contact with the dipoles that the others\' dipoles make (the near dipole of a touching pair in the field of the rest), and two such near dipoles through T'
    m=G[dip]*10; s=G['s']; dn=G['dn']; z=G['Ax'][...,2]; c1=np.einsum('kijh,kijhx->kix',s,dn); c2=np.einsum('kijh,kijhx->kjx',s,dn); D=s.sum((2,3)); A=s.sum((1,3)); mz=(m*z).sum(-1); al=G['al']; T=G['T']; g=lambda c:np.einsum('kmij,kmj->kmi',al,c)
    zd=D[...,None]*z; za=A[...,None]*z; h=G['h']; ho=np.einsum('kij,kijx->kix',h,G['rh']); V=dict(c1=c1,c2=c2,zd=zd,za=za,ho=ho); N=[];F=[]
    for n,c in V.items(): N.append(n+'.m'); F.append((c*m).sum((1,2)))
    # the near field a partner puts on i along the partner's own axis: s z_j . m_i, s z_i . m_j
    N+=['s:zj.mi','s:zi.mj']; F+=[np.einsum('kijh,kjx,kix->k',s,z,m),np.einsum('kijh,kix,kjx->k',s,z,m)]
    W={n:g(c) for n,c in V.items()}
    for a,b in itertools.combinations_with_replacement(('c1','c2','zd','za'),2): N.append(f'{a}T{b}'); F.append(np.einsum('kix,kijxy,kjy->k',W[a],T,W[b])/10)
    return N,np.stack(F,1)
def middle(P,w,G,RS=3.8,dip='m2'):
    'finer sources, the bending axis by axis, and the field\'s slopes at a water: what one seat a water leaves out past contact'
    k,m=P.shape[:2]; Ax=G['Ax']; seat=forms.seat0; q=w['mu']/(2*(forms.arm*forms.c_-seat)); Q=np.array([-2*q,q,q]); S=P[:,:,0]+Ax[...,2]*seat; same=np.eye(m,dtype=bool); off=G['off']; mu=G[dip]; I3=np.eye(3)
    v=S[:,:,None]-S[:,None]; r2=np.where(same[None],1.0,(v**2).sum(-1)); r=np.sqrt(r2); dm=off/(1+(4./r)**8)/r2/r2/r
    a,b,d=(np.einsum('kijx,kjx->kij',v,Ax[...,c]) for c in (2,0,1)); X,Y,Z=(Ax[...,c][:,None] for c in (0,1,2)); F=[];N=[]
    # fields at i of j's quadrupoles and octupoles, 100 and 300 as the law's sources
    f1=2*(3*a[...,None]*Z-v)-5*((3*a*a-r2)/r2)[...,None]*v; f2=2*(b[...,None]*X-d[...,None]*Y)-5*((b*b-d*d)/r2)[...,None]*v
    p3=5*a**3-3*a*r2; f3=(15*a*a-3*r2)[...,None]*Z-6*a[...,None]*v-7*(p3/r2)[...,None]*v; p4=a*(b*b-d*d); f4=(b*b-d*d)[...,None]*Z+2*a[...,None]*(b[...,None]*X-d[...,None]*Y)-7*(p4/r2)[...,None]*v
    for n,f,c in (('q1',f1,-1.),('q2',f2,-1.),('o1',f3,-3./r2),('o2',f4,-3./r2)): e=(f*(dm*c)[...,None]).sum(2); N.append('src:'+n+'.m'); F.append((e*mu).sum((1,2))*100)
    mf=np.einsum('kmx,kmxa->kma',mu,Ax)*10
    for c in range(3): N.append('bend:'+'xyz'[c]*2); F.append((mf[...,c]**2).sum(1))
    N.append('b.m'); F.append((G['b']*mu).sum((1,2))*100)
    src=np.stack([S,P[:,:,1],P[:,:,2]],2); u=S[:,:,None,None]-src[:,None]; b1,b2=forms.bs(np.where(same[None,:,:,None],1.0,(u**2).sum(-1)),RS); g=np.einsum('kijc,c,ij->ki',b1,Q,off[0])[...,None,None]*I3-np.einsum('kijc,c,ij,kijca,kijcb->kiab',b2,Q,off[0],u,u)
    b1,b2=forms.bs(r2,RS); b3=np.where(r<RS,15/RS**7,15/(r2**3*r)); vm=np.einsum('kijx,kjx->kij',v,mu); g=g-np.einsum('kij,kij,kija,kijb->kiab',b3*off,vm,v,v)+np.einsum('kij,kij->ki',b2*off,vm)[...,None,None]*I3+np.einsum('kij,kija,kjb->kiab',b2*off,v,mu)+np.einsum('kij,kijb,kja->kiab',b2*off,v,mu)
    g=np.einsum('kixa,kixy,kiyb->kiab',Ax,g,Ax)*100; zz,xx,xz,yz,xy=g[...,2,2],g[...,0,0],g[...,0,2],g[...,1,2],g[...,0,1]
    for n,t in (('z.zz',mf[...,2]*zz),('z.xx',mf[...,2]*xx),('x.xz',mf[...,0]*xz),('y.yz',mf[...,1]*yz)): N.append('slope:'+n); F.append(t.sum(1))
    for n,t in (('zz.zz',zz*zz),('zz.xx',zz*xx),('xx.xx',xx*xx),('xz.xz',xz*xz),('yz.yz',yz*yz),('xy.xy',xy*xy)): N.append('slopes:'+n); F.append(t.sum(1))
    N.append('end'); F.append(forms.rounds(P,w,K=None)); return N,np.stack(F,1)
