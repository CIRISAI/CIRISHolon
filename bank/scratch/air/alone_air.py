# one molecule of air's gases alone in a weak uniform field: the mean answer (polarizability, bohr^3) by the field, second order, CCSD and CCSD(T), at rest and a little longer; the gases' far pull stands on it
import sys,numpy as np,time
from pyscf import gto,scf,cc,mp
B0=0.529177210903
def energy(kind,r,basis,F,ax):
    if kind=='Ar': m=gto.M(atom='Ar 0 0 0',basis=basis,verbose=0,symmetry=False)
    else: el=kind[0]; m=gto.M(atom=f'{el} 0 0 {-r/2}; {el} 0 0 {r/2}',unit='Angstrom',basis=basis,spin=2 if kind=='O2' else 0,verbose=0,symmetry=False)
    f=[0,0,0]; f[ax]=F; h=m.intor('int1e_kin')+m.intor('int1e_nuc')+np.einsum('x,xij->ij',f,m.intor('int1e_r')); mf=(scf.UHF if kind=='O2' else scf.RHF)(m); mf.get_hcore=lambda *a:h; mf.conv_tol=1e-12; mf.conv_tol_grad=1e-8
    e=mf.kernel(dm0=mf.get_init_guess(key='minao'))
    if kind=='O2': d=mf.make_rdm1(); mf=mf.newton(); mf.conv_tol=1e-12; e=mf.kernel(d); mf=mf.undo_newton() if hasattr(mf,'undo_newton') else mf
    fr={'Ar':5}.get(kind,2); c=(cc.UCCSD if kind=='O2' else cc.CCSD)(mf,frozen=fr); c.conv_tol=1e-10; c.conv_tol_normt=1e-7; ec=c.kernel()[0]; t=c.ccsd_t(); p=(mp.UMP2 if kind=='O2' else mp.MP2)(mf,frozen=fr).kernel()[0]
    return np.array([e,e+p,e+ec,e+ec+t])
kind,basis=sys.argv[1],sys.argv[2]; rs=[float(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else [0.0]
for r in rs:
    t0=time.time(); F=0.003; z=energy(kind,r,basis,0,0); o=[]
    for ax in ((0,2) if kind!='Ar' else (2,)):
        p=energy(kind,r,basis,F,ax); o.append(-2*(p-z)/F**2)
    if len(o)==1: print(kind,basis,'mean answer, field %.3f second %.3f CCSD %.3f CCSD(T) %.3f; %.0f s'%(*o[0],time.time()-t0),flush=True)
    else: mean=(2*o[0]+o[1])/3; print(kind,basis,'%.4f A: mean answer, field %.3f second %.3f CCSD %.3f CCSD(T) %.3f; along less across, CCSD(T) %.3f; %.0f s'%(r,*mean,(o[1]-o[0])[3],time.time()-t0),flush=True)
