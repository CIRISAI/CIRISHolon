# what the page's air reads: second virial coefficients, density, sound, heat and viscosity of its published molecules (cube-atoms.js), at 300 K and one atmosphere
# usage: air_page.py [KELVIN]
import sys,itertools,time,numpy as np
T=float(sys.argv[1]) if len(sys.argv)>1 else 300.0; KB=0.0083144626; COUL=1389.35458; NA=0.602214076; RT=KB*T; P0=101325.0
W=dict(R=0.9572,TH=np.radians(104.52),OM=0.1546,Q=0.5564)
def lin(b,q,e,s): return [((0,0,-b/2),-q,e,s),((0,0,b/2),-q,e,s),((0,0,0),2*q,0,0)]
h=W['R']*np.cos(W['TH']/2); x=W['R']*np.sin(W['TH']/2)
MOL={'N2':(28.01348,lin(1.10,0.405,38.298*KB,3.306)),'O2':(31.9988,lin(1.20,0.112,53.023*KB,3.045)),'Ar':(39.948,[((0,0,0),0.0,124.070*KB,3.38)]),'H2O':(18.0154,[((0,0,0),0.0,0.1852*4.184,3.1589),((x,0,h),W['Q'],0,0),((-x,0,h),W['Q'],0,0),((0,0,W['OM']),-2*W['Q'],0,0)])}
GL=np.polynomial.legendre.leggauss
def turns(name,n,coarse=False):      # quadrature over a molecule's own turns: rotated site sets and weights
    s=np.array([v[0] for v in MOL[name][1]],float)
    if name=='Ar': return s[None],np.ones(1)
    c,w=GL(n); th=np.arccos(c); out=[]; ws=[]
    ps=[0.0] if name!='H2O' else [np.pi*(k+0.5)/4 for k in range(8)]
    for a,wa in zip(th,w):
        for p in ps:
            Rz=np.array([[np.cos(p),-np.sin(p),0],[np.sin(p),np.cos(p),0],[0,0,1]]); Ry=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]); out.append(s@Rz.T@Ry.T); ws.append(wa/2/len(ps))
    return np.array(out),np.array(ws)
def pairs(A,B,n=10,nf=8):      # all relative turns: sites of A, sites of B (turned about the line too), weights
    a,wa=turns(A,n); b,wb=turns(B,n); f=[2*np.pi*(k+0.5)/nf for k in range(nf)] if 'Ar' not in(A,B) else [0.0]; PA=[];PB=[];w=[]
    for f_ in f:
        Rz=np.array([[np.cos(f_),-np.sin(f_),0],[np.sin(f_),np.cos(f_),0],[0,0,1]]); bz=b@Rz.T
        for i in range(len(a)): PA.append(np.broadcast_to(a[i],(len(b),)+a[i].shape)); PB.append(bz); w.append(wa[i]*wb/len(f))
    return np.concatenate(PA),np.concatenate(PB),np.concatenate(w)
def U(A,B,PA,PB,r):      # potential of every turn at every distance r (kJ/mol)
    sa,sb=MOL[A][1],MOL[B][1]; u=np.zeros((len(PA),len(r)))
    for i,(_,q1,e1,s1) in enumerate(sa):
        for j,(_,q2,e2,s2) in enumerate(sb):
            d=PB[:,j]-PA[:,i]; d2=(d[:,0]**2+d[:,1]**2)[:,None]+(d[:,2][:,None]+r[None])**2; 
            if e1*e2>0: s6=((0.5*(s1+s2))**2/d2)**3; u+=4*np.sqrt(e1*e2)*(s6*s6-s6)
            if q1*q2!=0: u+=COUL*q1*q2/np.sqrt(d2)
    return u
def virial(A,B,t):
    PA,PB,w=pairs(A,B); r1,w1=GL(80); r=1.2+(r1+1)/2*10.8; wr=w1*5.4; u=U(A,B,PA,PB,r); f=np.exp(np.minimum(-u/(KB*t),50))-1; f=np.where(u>80*KB*t,-1.0,f); m=w@f; r2=np.linspace(12,60,400); far=w@(np.exp(-U(A,B,PA,PB,r2)/(KB*t))-1); return -2*np.pi*NA*((m*r*r*wr).sum()+np.trapezoid(far*r2*r2,r2)+(-1)*1.2**3/3)
def omega(A,B,t):      # sigma^2 Omega*(2,2) and (1,1) as pi-free squares, by turns held fixed (Monchick and Mason)
    PA,PB,w=pairs(A,B,6,4); X,wx=np.polynomial.laguerre.laggauss(14); s=np.concatenate([np.linspace(1e-4,0.06,30),np.linspace(0.065,1.0,140)]); rs=1/np.linspace(1/40.,1/2.0,700)[::-1]; u=U(A,B,PA,PB,rs); u=np.where(np.isfinite(u),u,1e9); O2=np.zeros(len(PA)); O1=np.zeros(len(PA)); b=np.linspace(0.05,14,220); ug,wg=GL(60); th=(ug+1)*np.pi/4; wt=wg*np.pi/4
    ir=1/rs      # descending in ir
    for k,(xk,wk) in enumerate(zip(X,wx)):
        E=xk*KB*t
        for i in range(len(PA)):
            g=1-u[i]/E; b2=np.where(g>0,rs*rs*g,-1.0)      # at a turning point b^2 = r^2 (1-u/E); the outermost r with b2<=b^2
            r0=np.empty(len(b)); 
            # rs ascending: for every b the largest r where b2(r) < b^2
            low=b2[None,:]<(b*b)[:,None]; last=low.shape[1]-1-np.argmax(low[:,::-1],1); last=np.clip(last,0,len(rs)-2); y0=b2[last]-b*b; y1=b2[last+1]-b*b; fr=np.where(y1>y0,-y0/(y1-y0+1e-300),0.0); r0=rs[last]+np.clip(fr,0,1)*(rs[last+1]-rs[last])
            # chi = pi - 2 b/r0 * int_0^{pi/2} cos-substitution: x=r0/r = sin(th)
            be=r0*np.sqrt(np.maximum(1-np.interp(r0,rs,u[i])/E,0)); sx=np.sin(th)[None]; r=r0[:,None]/sx; ui=np.interp(r,rs,u[i],right=0.0); a=1-(be/r0)[:,None]**2*sx**2-ui/E; q=np.cos(th)[None]/np.sqrt(np.maximum(a,1e-9)); chi=np.pi-2*(be/r0)*(q@wt); c=np.cos(chi); O2[i]+=wk*xk**3*2*np.pi*np.trapezoid((1-c*c)*b,b); O1[i]+=wk*xk**2*2*np.pi*np.trapezoid((1-c)*b,b)
    return (w@O2)/(6*(2/3)*np.pi),(w@O1)/(2*np.pi)
if __name__=='__main__':
    t0=time.time(); K=['N2','O2','Ar']; X=dict(N2=0.78084,O2=0.20946,Ar=0.00934); n=sum(X.values()); X={k:v/n for k,v in X.items()}; dT=5.0; B={}
    for a,b in itertools.combinations_with_replacement(K,2): B[(a,b)]=[virial(a,b,T+d) for d in(-dT,0,dT)]; print('B %s-%s at %.0f K: %.2f cm3/mol'%(a,b,T,B[(a,b)][1]),flush=True)
    mix=[sum(X[a]*X[b]*(1 if a==b else 2)*B[(a,b)][d] for a,b in B) for d in range(3)]; B0=mix[1]*1e-6; B1=(mix[2]-mix[0])/(2*dT)*1e-6; B2=(mix[2]+mix[0]-2*mix[1])/dT**2*1e-6; R=8.314462618; M=sum(X[k]*MOL[k][0] for k in K)*1e-3
    print('B of dry air: %.2f cm3/mol'%mix[1]); Z=1+B0*P0/(R*T); print('Z %.5f, density %.4f kg/m3 (ideal %.4f)'%(Z,P0*M/(Z*R*T),P0*M/(R*T)))
    cp0=sum(X[k]*(3.5 if k!='Ar' else 2.5) for k in K)*R; ein=lambda th:(th/T)**2*np.exp(th/T)/(np.exp(th/T)-1)**2*R; cpv=cp0+X['N2']*ein(3352)+X['O2']*ein(2239)
    for nm,c in(('stiff molecules',cp0),('with the bonds\' own quantum heat (2330 and 1556 a cm)',cpv)):
        cp=c-P0*T*B2; g0=c/(c-R); K_=2*B0+2*(g0-1)*T*B1+(g0-1)**2/g0*T*T*B2; cs=np.sqrt(g0*R*T/M*(1+K_*P0/(R*T))); print('  %s: heat %.1f J/(kg K), sound %.2f m/s'%(nm,cp/M,cs))
    A=1.10; eta={}
    for a,b in itertools.combinations_with_replacement(K,2): o2,o1=omega(a,b,T); mu=2*MOL[a][0]*MOL[b][0]/(MOL[a][0]+MOL[b][0])*1.66053907e-27; eta[(a,b)]=eta[(b,a)]=5/16*np.sqrt(np.pi*mu*1.380649e-23*T)/(np.pi*o2*1e-20); print('  viscosity %s-%s %.2f uPa s (A* %.3f), %.0f s'%(a,b,eta[(a,b)]*1e6,o2/o1,time.time()-t0),flush=True)
    H=np.zeros((4,4)); m=[MOL[k][0] for k in K]; x_=[X[k] for k in K]
    for i in range(3):
        H[i,3]=H[3,i]=x_[i]; H[i,i]=x_[i]**2/eta[(K[i],K[i])]
        for k in range(3):
            if k!=i: f=2*x_[i]*x_[k]/eta[(K[i],K[k])]*m[i]*m[k]/(m[i]+m[k])**2; H[i,i]+=f*(5/(3*A)+m[k]/m[i]); H[i,k]=-f*(5/(3*A)-1)
    print('viscosity of dry air %.2f uPa s'%(-np.linalg.det(H)/np.linalg.det(H[:3,:3])*1e6),round(time.time()-t0),'s')
