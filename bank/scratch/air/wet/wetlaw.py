# the law of a water beside one of air's molecules (wet2_H2O_X.json of wetair2.py): as a function, as a table for the flights, and as a gas
# usage: wetlaw.py tab|check|virial [KELVIN]
import sys,json,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); from sitelaw import damp,LEN,B0
ARM,HALF=1.826444257670242*B0,np.radians(103.93659596153367/2); MO,MH=15.999,1.008; MB=dict(N2=28.01348,O2=31.9988,Ar=39.948); KB=0.0083144626; NA=0.602214076; HB2=0.0635077993**2
ax,az=ARM*np.sin(HALF),ARM*np.cos(HALF); zc=2*MH*az/(MO+2*MH); IW=np.array([MO*zc**2+2*MH*(az-zc)**2,MO*zc**2+2*MH*(ax**2+(az-zc)**2),2*MH*ax**2]); MW=MO+2*MH
class Wet:
    def __init__(s,m,name='wet2_H2O_'):
        d=json.load(open(A+name+m+'.json')); s.m=m; a,c,fb,zb,kinds=d['sites']; b=np.array([0,0,1.0]); n=np.array([0,1.0,0]); o=np.zeros(3); h1=np.array([ax,0,az]); h2=np.array([-ax,0,az])
        s.W=np.array([o,h1,h2,o-a*b+c*n,o-a*b-c*n,fb*h1,fb*h2,zb*b])-zc*b; s.KW=['O','H','H','L','L','B','B','Z']; s.C=np.array([h1,h2,0.264*b])-zc*b; s.q=np.array([1.0,1.0,-2.0]); hl=0 if m=='Ar' else LEN[m]*B0/2; s.hl=hl
        s.B=np.zeros(1) if m=='Ar' else np.array([hl,-hl,d['s']*hl,-d['s']*hl,0.0]); s.KB=['A'] if m=='Ar' else ['E','E','F','F','M']; s.E={}; s.R={}; s.f=[0.0,0.0]; s.qq=np.zeros(len(s.B))
        for (kw,ky,t,p),c in zip(d['names'],d['k']):
            if t=='i': s.f[int(p)]=c; continue
            if t=='q': s.qq+=100*c*np.array([-1.0 if x==ky else (2.0 if x=='M' else 0.0) for x in s.KB]); continue
            M=np.array([[(x==kw)&(z==ky) for z in s.KB] for x in s.KW]).astype(float); D=s.E if t=='e' else s.R; D.setdefault(p,np.zeros(M.shape)); D[p]=D[p]+c*M
    def pair(s,i,j,d):
        o=np.zeros_like(d)
        for al,c in s.E.items():
            if c[i,j]: o+=c[i,j]*np.exp(-al*(d-3.0))
        for n,c in s.R.items():
            if c[i,j]: o-=c[i,j]*damp(d,int(n))*(4.0/d)**int(n)
        return o
    def u(s,W,C,e,R):    # W (n,8,3) and C (n,3,3): the water's sites about its middle of mass; e (n,3) the other's direction; R (n,k,3) its middle -> n,k
        o=np.zeros((len(W),R.shape[1]))
        for j,b in enumerate(s.B):
            y=R+b*e[:,None]
            for i in range(8): o+=s.pair(i,j,np.linalg.norm(y-W[:,i][:,None],axis=-1))
            if s.qq[j]:
                for c in range(3): o+=s.qq[j]*s.q[c]/np.linalg.norm(y-C[:,c][:,None],axis=-1)
        d=R[:,:,None]-C[:,None]; r=np.linalg.norm(d,axis=-1); g=(1-np.exp(-(r/1.6)**3))/r**3; E=(s.q[None,None,:,None]*d*g[...,None]).sum(2)*10; return o-s.f[0]*(E**2).sum(-1)-s.f[1]*((E*e[:,None]).sum(-1))**2
def rotations(n,seed):   # even turns of a body, n of them, as matrices (columns: the body's axes)
    g=np.random.default_rng(seed).normal(size=(n,4)); g/=np.linalg.norm(g,axis=1)[:,None]; w,x,y,z=g.T
    return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y)],-1),np.stack([2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x)],-1),np.stack([2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)],-1)],-2)
def table(m):
    L=Wet(m); h=0.02; N=13600; r2=np.arange(N)*h; r2[0]=1e-4; e=1e-4; nb=len(L.B); f=open('w_%s.txt'%m,'w'); P=np.concatenate([L.W,L.C])
    f.write('%.8f %.8f %.8f\n%.8f %.8f %.8f\n%d %d\n'%(MW,MB[m],0 if m=='Ar' else MB[m]/4*(2*L.hl)**2,*IW,len(P),nb)+'\n'.join('%.8f %.8f %.8f'%tuple(x) for x in P)+'\n'+' '.join('%.8f'%b for b in L.B)+'\n'+'\n'.join('%.8f %.8f %.8f %.8f'%(q,*x) for q,x in zip(L.q,L.C))+'\n%.10g %.10g\n%g %d\n'%(L.f[0],L.f[1],h,N))
    for i in range(len(P)):
        for j in range(nb):
            T=(lambda d:np.clip(L.pair(i,j,d),-1e5,1e5)) if i<8 else (lambda d:L.qq[j]*L.q[i-8]/d); u=T(np.sqrt(r2)); g=(T(np.sqrt(r2+e))-T(np.sqrt(np.maximum(r2-e,1e-6))))/(np.minimum(e,r2-1e-6)+e); np.savetxt(f,np.stack([u,g],1),fmt='%.10g')
    f.close()
def virial(m,T,n=6000,seed=3,quantum=True):
    L=Wet(m); M=rotations(n,seed); W=np.einsum('nij,kj->nki',M,L.W); C=np.einsum('nij,kj->nki',M,L.C); rg=np.random.default_rng(seed+1); e=rg.normal(size=(n,3)); e/=np.linalg.norm(e,axis=1)[:,None]; x,w=np.polynomial.legendre.leggauss(90); r=2.0+(x+1)/2*14; wr=w*7; z=np.array([0,0,1.0]); kT=KB*T
    U=lambda W,C,e,dr=np.zeros(3):L.u(W,C,e,r[None,:,None]*z+dr); u=U(W,C,e); q=0
    if quantum:
        h=0.02; mu=MW*MB[m]/(MW+MB[m]); q=sum(U(W,C,e,k)+U(W,C,e,-k)-2*u for k in np.eye(3)*h)/h**2/mu; a=0.02
        for k in range(3):    # the water's own axes
            K=np.zeros((3,3)); i,j=(k+1)%3,(k+2)%3
            def T_(t): K=np.eye(3); K[i,i]=K[j,j]=np.cos(t); K[i,j]=-np.sin(t); K[j,i]=np.sin(t); Mt=M@K; return U(np.einsum('nij,kj->nki',Mt,L.W),np.einsum('nij,kj->nki',Mt,L.C),e)
            q=q+(T_(a)+T_(-a)-2*u)/a**2/IW[k]
        if m!='Ar':
            v=np.cross(e,rg.normal(size=(n,3))); v/=np.linalg.norm(v,axis=1)[:,None]; w2=np.cross(e,v); I=MB[m]/4*(2*L.hl)**2
            for y in (v,w2): q=q+(U(W,C,np.cos(a)*e+np.sin(a)*y)+U(W,C,np.cos(a)*e-np.sin(a)*y)-2*u)/a**2/I
        q=HB2/(24*kT)*q*100.0
    top=np.where(u.max(1)>8*kT,u.argmax(1),0); cut=(u>60*kT)|(r[None]<r[top][:,None]); cut=np.flip(np.maximum.accumulate(np.flip(cut,1),1),1); f=np.where(cut,-1.0,np.exp(-np.clip((u+q)/kT,-30,300))-1); I=(f*r*r*wr).sum(1); far=(-(u[:,-1]/kT)*r[-1]**3/3); tot=-2*np.pi*NA*(I+0*far-2.0**3/3); return tot.mean(),tot.std()/np.sqrt(n),u.min()
if __name__=='__main__':
    a=sys.argv[1]; T=float(sys.argv[2]) if len(sys.argv)>2 else 300.0
    if a=='tab':
        for m in ('N2','O2','Ar'): table(m)
    if a=='check':
        import gather
        for m in ('N2','O2','Ar'):
            kd='H2O '+m
            try: L=Wet(m)
            except FileNotFoundError: print(m,'no law'); continue
            from sitelaw import energies; en,t=energies(kd); d=[]
            for r,e0 in zip(t['P'],en):
                X=np.array([x for k,z,x in r['at'] if k==0])*B0; Y=np.array([x for k,z,x in r['at'] if k==1])*B0; o,h1,h2=X; b=(h1+h2)/2-o; b/=np.linalg.norm(b); x=h1-h2; x-=(x@b)*b; x/=np.linalg.norm(x); y=np.cross(b,x); M=np.stack([x,y,b],1); cm=o+zc*b; e=(Y[0]-Y[1])/np.linalg.norm(Y[0]-Y[1]) if len(Y)>1 else np.array([0,0,1.0])
                d.append(L.u((M@L.W.T).T[None],(M@L.C.T).T[None],e[None],(Y.mean(0)-cm)[None,None])[0,0]-e0)
            d=np.array(d); lo=en<2; print(kd,'law less solved under 2 kJ/mol: rms %.4f, mean %+.4f'%(np.sqrt((d[lo]**2).mean()),d[lo].mean()))
    if a=='virial':
        for m in ('N2','O2','Ar'):
            c=virial(m,T,quantum=False); q=virial(m,T); print('H2O %s at %.2f K: second virial classical %.2f, with the first quantum part %.2f +- %.2f cm3/mol; deepest place met %.2f kJ/mol'%(m,T,c[0],q[0],q[1],c[2]),flush=True)
