# dry air by the kernel's method: second virials, density, compressibility to 100 atm (second virial alone), sound, heat, viscosity of the five-site laws, beside the page's air and real air
# usage: airgas.py [KELVIN]          laws of law5_*.json; the machinery of air_page.py (turns held fixed for the flights) on gas.py's laws
import sys,time,itertools,json,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); T=float(sys.argv[1]) if len(sys.argv)>1 else 300.0; argv=sys.argv; sys.argv=argv[:1]
import gas, air_page as P; sys.argv=argv
K=['N2','O2','Ar']; X=dict(N2=0.78084,O2=0.20946,Ar=0.00934); n=sum(X.values()); X={k:v/n for k,v in X.items()}; R=8.314462618; P0=101325.0
def lawof(a,b):
    for k in (a+' '+b,b+' '+a):
        try: return gas.Law(k)
        except FileNotFoundError: pass
def walled(law,PA,PB,r):      # inside the wall's top the law falls: the wall is kept there
    u=law.u(PA,PB,r); top=u.argmax(1); hot=(u.max(1)>30.0)[:,None]; return np.where(hot&(np.arange(len(r))[None]<top[:,None]),u.max(1)[:,None]+1e3*(r[top][:,None]-r[None]),u)
def flights(law,t,n=6,nf=4):
    T_,W,la,lb=gas.turned(law,n,nf); PA,PB=gas.lay(la,T_[:,0],0*T_[:,0]),gas.lay(lb,T_[:,1],T_[:,2]); P.pairs=lambda a,b,n=0,nf=0:(PA,PB,W); P.U=lambda a,b,x,y,r:walled(law,x,y,r); return P.omega(law.a,law.b,t)
def heat(t): ein=lambda th:(th/t)**2*np.exp(th/t)/(np.exp(th/t)-1)**2*R; return sum(X[k]*(3.5 if k!='Ar' else 2.5) for k in K)*R+X['N2']*ein(3352)+X['O2']*ein(2239)
if __name__=='__main__':
    t0=time.time(); L={(a,b):lawof(a,b) for a,b in itertools.combinations_with_replacement(K,2)}; dT=5.0; B={q:[gas.virial(l,T+d) for d in (-dT,0,dT)] for q,l in L.items()}; print(' '.join('B %s-%s %.2f;'%(*q,v[1]) for q,v in B.items()),flush=True)
    mix=[sum(X[a]*X[b]*(1 if a==b else 2)*B[(a,b)][d] for a,b in B) for d in range(3)]; B0=mix[1]*1e-6; B1=(mix[2]-mix[0])/(2*dT)*1e-6; B2=(mix[2]+mix[0]-2*mix[1])/dT**2*1e-6; M=sum(X[k]*P.MOL[k][0] for k in K)*1e-3; Z=1+B0*P0/(R*T)
    c=heat(T); cp=c-P0*T*B2; g0=c/(c-R); K_=2*B0+2*(g0-1)*T*B1+(g0-1)**2/g0*T*T*B2; cs=np.sqrt(g0*R*T/M*(1+K_*P0/(R*T)))
    print('dry air at %.2f K: B %.2f cm3/mol, Z %.5f, density %.4f kg/m3, heat %.1f J/(kg K), sound %.2f m/s'%(T,mix[1],Z,P0*M/(Z*R*T),cp/M,cs),flush=True); AS=1.10; eta={}; D={}
    for q,l in L.items():
        a,b=q; o2,o1=flights(l,T); mu=2*P.MOL[a][0]*P.MOL[b][0]/(P.MOL[a][0]+P.MOL[b][0])*1.66053907e-27; eta[(a,b)]=eta[(b,a)]=5/16*np.sqrt(np.pi*mu*1.380649e-23*T)/(np.pi*o2*1e-20); print('  viscosity %s-%s %.2f uPa s (squares %.3f %.3f), %.0f s'%(a,b,eta[(a,b)]*1e6,o2,o1,time.time()-t0),flush=True)
    H=np.zeros((4,4)); m=[P.MOL[k][0] for k in K]; x_=[X[k] for k in K]
    for i in range(3):
        H[i,3]=H[3,i]=x_[i]; H[i,i]=x_[i]**2/eta[(K[i],K[i])]
        for k in range(3):
            if k!=i: f=2*x_[i]*x_[k]/eta[(K[i],K[k])]*m[i]*m[k]/(m[i]+m[k])**2; H[i,i]+=f*(5/(3*AS)+m[k]/m[i]); H[i,k]=-f*(5/(3*AS)-1)
    print('viscosity of dry air %.2f uPa s'%(-np.linalg.det(H)/np.linalg.det(H[:3,:3])*1e6),round(time.time()-t0),'s')
