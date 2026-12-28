# the tables of the flights: the kernel-method laws (law5_*.json) and the page's published molecules, a pair of places at a time, by the square of their distance
import sys,itertools,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); argv=sys.argv; sys.argv=argv[:1]; import gas, air_page as P; from sitelaw import damp,LEN,B0; sys.argv=argv
h=0.02; N=13600; r2=np.arange(N)*h; r2[0]=1e-4; r=np.sqrt(r2)
def put(name,mA,mB,la,lb,sa,sb,T):
    with open(name,'w') as f:
        f.write('%.6f %.6f %.8f %.8f %d %d\n'%(mA,mB,la,lb,len(sa),len(sb))+' '.join('%.8f'%x for x in sa)+'\n'+' '.join('%.8f'%x for x in sb)+'\n%g %d\n'%(h,N))
        for i in range(len(sa)):
            for j in range(len(sb)): u=np.clip(T(i,j,r),-1e5,1e5); g=np.gradient(u,r2); e=1e-4; g=(np.clip(T(i,j,np.sqrt(r2+e)),-1e5,1e5)-np.clip(T(i,j,np.sqrt(np.maximum(r2-e,1e-6))),-1e5,1e5))/(np.minimum(e,r2-1e-6)+e); np.savetxt(f,np.stack([u,g],1),fmt='%.10g')
def kernel(law,name):
    la,lb=law.line(law.a)[:,2],law.line(law.b)[:,2]
    def T(i,j,d):
        o=np.zeros_like(d)
        for al,c in law.E.items(): o+=c[i,j]*np.exp(-al*(d-3.0))
        for n,c in law.R.items(): o-=c[i,j]*damp(d,n)*(4.0/d)**n
        return o+law.Q[i,j]/d
    put(name,gas.MASS[law.a],gas.MASS[law.b],0 if law.a=='Ar' else LEN[law.a]*B0,0 if law.b=='Ar' else LEN[law.b]*B0,la,lb,T)
def page(a,b,name):
    A_,B_=P.MOL[a][1],P.MOL[b][1]
    def T(i,j,d):
        _,q1,e1,s1=A_[i]; _,q2,e2,s2=B_[j]; o=np.zeros_like(d)
        if e1*e2>0: s6=(0.5*(s1+s2)/d)**6; o+=4*np.sqrt(e1*e2)*(s6*s6-s6)
        return o+P.COUL*q1*q2/d
    L=dict(N2=1.10,O2=1.20,Ar=0); put(name,P.MOL[a][0],P.MOL[b][0],L[a],L[b],[v[0][2] for v in A_],[v[0][2] for v in B_],T)
if __name__=='__main__':
    for a,b in itertools.combinations_with_replacement(['N2','O2','Ar'],2):
        for k in (a+' '+b,b+' '+a):
            try: kernel(gas.Law(k),'k_%s_%s.txt'%(a,b)); break
            except FileNotFoundError: pass
        page(a,b,'p_%s_%s.txt'%(a,b))
