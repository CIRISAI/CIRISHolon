# the lone water's second bending (cubic) and third (quartic) in the solves' functions with its neighbours' functions about it: finite fields on the middle water of crowds of 5, mean field
import sys,json,time,itertools,numpy as np
from math import factorial as fa
import fld; from pyscf import gto,scf,lib,df; lib.num_threads(1)
def solve(P):    # P (m,3,3) with water 0 real, the rest functions alone; own frame
    at=[(('O','H','H')[a],tuple(P[0][a])) for a in range(3)]+[(('ghost-O','ghost-H','ghost-H')[a],tuple(w[a])) for w in P[1:] for a in range(3)]
    b={'O':gto.basis.load('aug-cc-pvdz','O'),'H':gto.basis.load('cc-pvdz','H')}; b['ghost-O']=b['O']; b['ghost-H']=b['H']; m=gto.M(atom=at,unit='Bohr',basis=b,verbose=0); ax={'O':gto.basis.load('aug-cc-pvdz-jkfit','O'),'H':gto.basis.load('cc-pvdz-jkfit','H')}; ax['ghost-O']=ax['O']; ax['ghost-H']=ax['H']
    L=df.incore.cholesky_eri(m,auxbasis=ax); n=m.nao; S=m.intor('int1e_ovlp'); r=m.intor('int1e_r'); h0=scf.hf.get_hcore(m) if False else m.intor('int1e_kin'); 
    for z,p in zip((8.,1.,1.),P[0]):
        with m.with_rinv_origin(p): h0=h0-z*m.intor('int1e_rinv')
    e,U=np.linalg.eigh(S); X=U[:,e>1e-7]/np.sqrt(e[e>1e-7]); Lf=lib.unpack_tril(L); tri=np.tril_indices(n)
    def g(C): D=2*C@C.T; d=D[tri]*2; d[tri[0]==tri[1]]/=2; J=np.zeros((n,n)); J[tri]=L.T@(L@d); J=J+J.T-np.diag(np.diag(J)); y=(Lf@C); K=np.einsum('pmi,pni->mn',y,y,optimize=True); return D,J-K
    def scfr(F,C):
        h=h0+np.einsum('x,xij->ij',F,r); fs=[];es=[]
        for it in range(60):
            D,G=g(C); f=h+G; E=0.5*np.sum(D*(h+f)); er=X.T@(f@D@S-S@D@f)@X
            if abs(er).max()<1e-8: return E,C
            fs.append(f);es.append(er); fs=fs[-8:];es=es[-8:]; k=len(fs); B=-np.ones((k+1,k+1)); B[k,k]=0
            for i in range(k):
                for j in range(k): B[i,j]=np.sum(es[i]*es[j])
            sc=B[:k,:k].max(); B[:k,:k]/=sc; q=np.zeros(k+1); q[k]=-1; c=np.linalg.lstsq(B,q,rcond=1e-14)[0][:k]; f=sum(a*b_ for a,b_ in zip(c,fs)); w,u=np.linalg.eigh(X.T@f@X); C=X@u[:,:5]
        raise SystemExit('no end')
    w1=gto.M(atom=at[:3],unit='Bohr',basis={'O':'aug-cc-pvdz','H':'cc-pvdz'},verbose=0); f1=scf.RHF(w1).run(); C=np.zeros((n,5)); C[:w1.nao]=f1.mo_coeff[:,:5]; E0,C0=scfr(np.zeros(3),C); return lambda F:scfr(np.asarray(F,float),C0)[0]-E0
g_=(-0.036,-0.024,-0.012,0.012,0.024,0.036); pts=[(0,0,z) for z in g_]+[(x,0,z) for x in (0.018,0.036) for z in (-0.03,-0.015,0,0.015,0.03)]+[(0,y,z) for y in (0.018,0.036) for z in (-0.03,-0.015,0,0.015,0.03)]+[(0.025,0.025,z) for z in (-0.02,0,0.02)]
pts=pts+[(-x,y,z) for x,y,z in pts if x]+[(x,-y,z) for x,y,z in pts if y and not x]; mon=[(a,b,n-a-b) for n in range(1,6) for a in range(n+1) for b in range(n+1-a)]
if __name__=='__main__':
    CR=np.load(fld.HERE+'data/crowds.npz')
    for which in [int(x) for x in sys.argv[1:]]:
        t0=time.time(); P=CR['P5'][which].mean(0) if which>=0 else CR['P5'][0].mean(0)[:1]; ax=fld.forms.axes(P[None])[0,0]; Q=(P-P[:1,:1])@ax; f=solve(Q); y=np.array([f(p) for p in pts]); Pp=np.array(pts); XX=np.array([[np.prod([p[k]**m[k] for k in range(3)]) for m in mon] for p in Pp]); sc=abs(XX).max(0)+1e-300; w=np.linalg.lstsq(XX/sc,y,rcond=1e-9)[0]/sc; t={m:-v*fa(m[0])*fa(m[1])*fa(m[2]) for m,v in zip(mon,w)}
        print(which,CR['name5'][which] if which>=0 else 'alone','dipole %.4f'%0,'bending %.3f %.3f %.3f'%(t[2,0,0],t[0,2,0],t[0,0,2]),'cubic xxz %.2f yyz %.2f zzz %.2f'%(t[2,0,1],t[0,2,1],t[0,0,3]),'quartic xxxx %.0f yyyy %.0f zzzz %.0f xxyy %.0f xxzz %.0f yyzz %.0f'%(t[4,0,0],t[0,4,0],t[0,0,4],t[2,2,0],t[2,0,2],t[0,2,2]),'left %.1e'%abs(y-XX@w).max(),round(time.time()-t0,1),'s',flush=True)
