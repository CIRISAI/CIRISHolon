# one family of classical forms, every number named. gen(w, d) -> (dictionary for field.c, weights of its thirteen numbers)
import numpy as np,fld; from fld import *
MXX,MZZ=2.485,1.396       # the lone water's second moments less the one across the plane, from its oxygen, in the solves' functions with its neighbours' about it
BASE=dict(chg='3',ds=0.0,mq=1.0, kc='exp',cO=0.0,cH=0.0,cM=None, aL=4.07,aT=1.45,share=False, c1=0.0,c2=0.0, own=False,tw=2.0, kt='cube',tO=2.86,tH=3.86,tOH=None, AO=0.0,AH=0.0,rho=0.7,tA=0.0, b=0.0,g=0.0, B=np.array([-12.7,-0.04,-5.4]),G=np.array([424.,802.,616.,221.,252.,235.]), sites=3,seat=seat0, bx=None,by=None,bz=None, K=None)
KN=fld.KIND
def bfun(kind,a,r):
    if not a: return 1/r**3,3/r**5
    x=r/a
    if kind=='cube': u=x**3; e=np.exp(-u); return (1-e)/r**3,3*(1-(1+u)*e)/r**5
    if kind=='exp': e=np.exp(-x); p=1+x+x*x/2; return (1-p*e)/r**3,3*(1-(p+x**3/6)*e)/r**5
    if kind=='gauss':
        from math import erf; g=1.1283791670955126*x*np.exp(-x*x); return (erf(x)-g)/r**3,3*(erf(x)-g-g*2*x*x/3)/r**5
    return tuple(v[()] for v in forms.bs(np.array(r*r),a))
def gen(w,d):
    d={**BASE,**d}; mu=np.atleast_1d(np.asarray(w['mu'],float)); al=np.atleast_2d(np.asarray(w['al'],float)); n=len(al); mean=al.mean(1)
    # the charges
    if d['chg']=='3': sp,qp=charges(mu,seat0+d['ds']); cw=[d['cO'],d['cH'],d['cH']]; ps=[d['AO'],d['AH'],d['AH']]
    else:              # O, a place on the axis, H, H: the dipole and both second moments of the lone water
        qh=d['mq']*MXX/(2*(arm*s_)**2); a=mu-2*qh*arm*c_; b=d['mq']*MZZ-2*qh*(arm*c_)**2; zm=(b/a).mean(); qm=a/zm; sp=np.array([SO,[0,0,zm],SH,SJ]); qp=np.stack([-qm-2*qh,qm,qh+0*qm,qh+0*qm],-1); cw=[d['cO'],d['cO'],d['cH'],d['cH']]; ps=[d['AO'],0.0,d['AH'],d['AH']]
    # the answering places
    if d['sites']==1:
        sr=[[0,0,d['seat']]]; co=dip([0]); A=np.zeros((n,3,3)); A[:,[0,1,2],[0,1,2]]=al; W2=np.array([[d['tO']]])
    else:
        sr=[SO,SH,SJ]; f=mean if d['share'] else np.ones(n); aL,aT=d['aL']*f,d['aT']*f; c1,c2=d['c1']*(f if d['share'] else 1),d['c2']*(f if d['share'] else 1); aH=lambda u:aT[:,None,None]*np.eye(3)+(aL-aT)[:,None,None]*np.outer(u,u); tot=np.zeros((n,3,3)); tot[:,[0,1,2],[0,1,2]]=al; flow=np.any(c1) or np.any(c2); K=12 if flow else 9; A=np.zeros((n,K,K)); co=dip([0,1,2]); B=np.stack([SH,SJ])
        if flow: co={k:np.concatenate([co[k],v]) for k,v in dict(cs=[0,1,2],cl=[0,0,0],ca=[0,0,0],cb=[0,0,0]).items()}; J=np.array([[-1,-1],[1,0],[0,1.]]); F=np.zeros((n,2,2)); F[:,0,0]=F[:,1,1]=c1; F[:,0,1]=F[:,1,0]=c2; A[:,9:,9:]=J@F@J.T; tot=tot-np.einsum('ka,nkl,lb->nab',B,F,B)
        if not d['own']: A[:,:3,:3]=tot-aH(UH)-aH(UJ); A[:,3:6,3:6]=aH(UH); A[:,6:9,6:9]=aH(UJ)
        else:          # the three dipoles of one water answer each other: the oxygen's own bending is found so that the whole is the held one
            S_=np.array([SO,SH,SJ]); T=np.zeros((9,9))
            for i in range(3):
                for j in range(3):
                    if i!=j: v=S_[i]-S_[j]; r=np.linalg.norm(v); b1,b2=bfun(d['kt'],d['tw'],r); T[3*i:3*i+3,3*j:3*j+3]=b2*np.outer(v,v)-b1*np.eye(3)
            aO=np.maximum(np.stack([(tot-aH(UH)-aH(UJ))[:,k,k] for k in range(3)],1),0.3)
            def whole(aO):
                q=np.zeros((n,9,9)); q[:,[0,1,2],[0,1,2]]=1/aO; q[:,3:6,3:6]=np.linalg.inv(aH(UH)); q[:,6:9,6:9]=np.linalg.inv(aH(UJ)); return np.linalg.inv(q-T)
            for it in range(30):
                Z=whole(aO); t=np.einsum('nikjk->nik',Z.reshape(n,3,3,3,3)) if False else Z.reshape(n,3,3,3,3).sum((1,3)); g=np.stack([t[:,k,k]-tot[:,k,k] for k in range(3)],1)
                if abs(g).max()<1e-10: break
                q=Z.reshape(n,3,3,3,3).sum(3)[:,0]; dg=np.stack([(q[:,k,:]**2) for k in range(3)],1)/aO[:,None,:]**2       # d total_kk / d aO_j
                aO=np.clip(aO-np.linalg.solve(dg.transpose(0,1,2),g[...,None])[...,0],0.02,30)
            A[:,:9,:9]=whole(aO)
        o,h=d['tO'],d['tH']; x=np.sqrt(o*h) if d['tOH'] is None else d['tOH']; W2=np.array([[o,x,x],[x,h,h],[x,h,h]])
    Ns=len(sr); W1=np.tile(np.array(cw)[None],(Ns,1)); Ax=np.tile(np.array(ps)[None],(Ns,1)); rh=np.full(Ax.shape,d['rho']); M=finish(sp,qp,sr,co,A,al,W1,W2,d['kc'],d['kt'],Ax,rh); c=np.zeros(NO)
    if d['K'] is None: c[0]=1
    else: c[1+d['K']]=1
    c[4:7]=d['b']*d['B'] if d['bx'] is None else [d['bx'],d['by'],d['bz']]; c[7:]=d['g']*d['G']; return M,c
