# the kernel-method air as a gas: second virial coefficients (with the nuclei's first quantum part), density, sound, heat, viscosity
# usage: gas.py [KELVIN,...]
import sys,json,itertools,time,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); import five as F5
from sitelaw import damp,B0,LEN,table,STEP,energies
KB=0.0083144626; NA=0.602214076; HB2=0.0635077993*0.0635077993   # (kJ/mol ps)^2: hbar = 0.0635078
MASS={'N2':28.01348,'O2':31.9988,'Ar':39.948}; GL=np.polynomial.legendre.leggauss
class Law:
    def __init__(s,kind):
        d=json.load(open(A+'law5_'+kind.replace(' ','_')+'.json')); s.kind=kind; s.a,s.b=kind.split(' '); s.s=d['s']; s.t=[]; same=s.a==s.b
        ka,kb=[(['A'] if m=='Ar' else ['E','E','F','F','M']) for m in (s.a,s.b)]; q=[np.array([[-1.0,-1.0,0,0,2.0],[0,0,-1.0,-1.0,2.0]]) if m!='Ar' else np.zeros((1,1)) for m in (s.a,s.b)]; n6={}
        s.E={}; s.R={}; s.Q=np.zeros((len(ka),len(kb)))
        for (k,f,p),c in zip(d['names'],d['c']):
            if f=='q': w=np.outer(q[0][k[0]],q[1][k[1]]); w=(w+np.outer(q[0][k[1]],q[1][k[0]]))/2 if same else w; s.Q+=100*c*w; continue
            m=np.array([[((x,y)==tuple(k)) or (same and tuple(sorted((x,y)))==tuple(k)) for y in kb] for x in ka]); (s.E if f=='e' else s.R).setdefault(p,np.zeros(m.shape)); (s.E if f=='e' else s.R)[p]+=c*m
    def line(s,m): h=0 if m=='Ar' else LEN[m]*B0/2; return np.zeros((1,3)) if m=='Ar' else np.array([[0,0,h],[0,0,-h],[0,0,s.s*h],[0,0,-s.s*h],[0,0,0]])
    def u(s,PA,PB,r):   # PA (n,na,3), PB (n,nb,3), the second's middle at r along z -> n,len(r)
        out=np.zeros((len(PA),len(r)))
        for i in range(PA.shape[1]):
            for j in range(PB.shape[1]):
                d=PB[:,j]-PA[:,i]; D=np.sqrt((d[:,0]**2+d[:,1]**2)[:,None]+(d[:,2][:,None]+r[None])**2)
                for al,c in s.E.items():
                    if c[i,j]: out+=c[i,j]*np.exp(-al*(D-3.0))
                for n,c in s.R.items():
                    if c[i,j]: out-=c[i,j]*damp(D,n)*(4.0/D)**n
                if s.Q[i,j]: out+=s.Q[i,j]/D
        return out
def rot(t,p): c,s=np.cos(t),np.sin(t); cp,sp=np.cos(p),np.sin(p); return np.stack([np.stack([c*cp,-sp,s*cp],-1),np.stack([c*sp,cp,s*sp],-1),np.stack([-s,0*s,c],-1)],-2)
def turned(law,n=12,nf=8):
    x,w=GL(n); th=np.arccos(x); la,lb=law.line(law.a),law.line(law.b); ta=th if law.a!='Ar' else np.array([0.0]); wa=w/2 if law.a!='Ar' else np.ones(1); tb=th if law.b!='Ar' else np.array([0.0]); wb=w/2 if law.b!='Ar' else np.ones(1); f=2*np.pi*(np.arange(nf)+0.5)/nf if 'Ar' not in (law.a,law.b) else np.array([0.0])
    T=np.array([(a,b,g) for a in ta for b in tb for g in f]); W=np.array([a*b/len(f) for a in wa for b in wb for g in f]); return T,W,la,lb
def lay(l,t,p,axis=None,h=0.0):   # turned line; axis 1, 2: a small further turn about the molecule's own cross axes
    R=rot(t,p)
    if axis is not None:
        c,s=np.cos(h),np.sin(h); K=np.array([[1,0,0],[0,c,-s],[0,s,c]]) if axis==0 else np.array([[c,0,s],[0,1,0],[-s,0,c]]); R=R@K
    return np.einsum('nij,kj->nki',R,l)
def quantum(law,T,la,lb,r,kT,mult=1.0):   # the nuclei's first quantum part of the potential: hbar^2/(24 kT) (lap_travel/mu + lap_turn/I a molecule)
    PA,PB=lay(la,T[:,0],0*T[:,0]),lay(lb,T[:,1],T[:,2]); u0=law.u(PA,PB,r); h=0.02; mu=MASS[law.a]*MASS[law.b]/(MASS[law.a]+MASS[law.b]); L=(law.u(PA,PB,r+h)+law.u(PA,PB,r-h)-2*u0)/h**2
    for c in (0,1): v=np.zeros(3); v[c]=h; L+=(law.u(PA,PB+v,r)+law.u(PA,PB-v,r)-2*u0)/h**2
    out=L/mu; a=0.03
    for m,which in ((law.a,0),(law.b,1)):
        if m=='Ar': continue
        I=MASS[m]/4*(LEN[m]*B0)**2
        for ax in (0,1):
            f=lambda s_:law.u(lay(la,T[:,0],0*T[:,0],ax,s_),PB,r) if which==0 else law.u(PA,lay(lb,T[:,1],T[:,2],ax,s_),r); out+=(f(a)+f(-a)-2*u0)/a**2/I
    return u0,HB2/(24*kT)*out*100.0*mult    # u A^2/ps^2 -> kJ/mol: 1 u A^2/ps^2 = 0.01 kJ/mol
def virial(law,T_,q=True):
    T,W,la,lb=turned(law); x,w=GL(120); r=2.3+(x+1)/2*13.7; wr=w*13.7/2; kT=KB*T_
    u,dq=quantum(law,T,la,lb,r,kT); cut=(u>60*kT)|(r[None]<r[np.where(u.max(1)>8*kT,u.argmax(1),0)][:,None]); cut=np.flip(np.maximum.accumulate(np.flip(cut,1),1),1); tot=u+(dq if q else 0); f=np.where(cut,-1.0,np.exp(-np.clip(tot/kT,-30,300))-1); inner=2.3**3/3; r2=np.linspace(16,90,300); far=W@(np.exp(-law.u(lay(la,T[:,0],0*T[:,0]),lay(lb,T[:,1],T[:,2]),r2)/kT)-1)
    return -2*np.pi*NA*(((W@f)*r*r*wr).sum()+np.trapezoid(far*r2*r2,r2)-inner)
if __name__=='__main__':
    REAL={('N2','N2'):(-10.3,-4.55,6.28),('O2','O2'):(-21.74,-15.47,-3.65),('Ar','Ar'):(-21.2,-15.18,-3.82)}
    for kd in ('N2 N2','N2 O2','O2 O2','N2 Ar','O2 Ar','Ar Ar'):
        try: l=Law(kd)
        except FileNotFoundError: print(kd,'no law'); continue
        t=time.time(); T,W,la,lb=turned(l,8,8); r=np.linspace(3.0,6,121); u=l.u(lay(la,T[:,0],0*T[:,0]),lay(lb,T[:,1],T[:,2]),r); iso=W@u; print('%-6s least of the turned places %.3f kJ/mol at %.2f A; least of the mean %.3f at %.2f A; B at 273, 300, 373 K: classical %s, with the nuclei\'s quantum part %s | real %s, %.0f s'%(kd,u.min(),r[np.unravel_index(u.argmin(),u.shape)[1]],iso.min(),r[iso.argmin()],[round(virial(l,x,False),2) for x in (273.15,300,373.15)],[round(virial(l,x),2) for x in (273.15,300,373.15)],REAL.get((l.a,l.b)),time.time()-t),flush=True)
