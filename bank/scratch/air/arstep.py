# the step of CCSD(T) past second order of two argons at 3.8 angstrom, counterpoised, space by space: arstep.py R SPACE[+mb] ...
import sys,time
from pyscf import gto,scf,mp,cc
KJ=2625.499639479163; R=float(sys.argv[1]); E=[[0,[0.9,1]],[0,[0.3,1]],[0,[0.1,1]],[1,[0.9,1]],[1,[0.3,1]],[1,[0.1,1]],[2,[0.6,1]],[2,[0.2,1]],[3,[0.3,1]]]
for b in sys.argv[2:]:
    t=time.time(); mb=b.endswith('+mb'); base=b.replace('+mb',''); v=[]
    for a in (('Ar','Ar'),('Ar','ghost-Ar')):
        atom=[[a[0],(0,0,0)],[a[1],(0,0,R)]]; bas={'Ar':base,'ghost-Ar':base}
        if mb: atom.append(['ghost-H',(0,0,R/2)]); bas['ghost-H']=E
        m=gto.M(atom=atom,basis=bas,verbose=0,max_memory=6000); f=scf.RHF(m).run(conv_tol=1e-11); n=5*(2 if a[1]=='Ar' else 1); p=mp.MP2(f,frozen=n).run(); c=cc.CCSD(f,frozen=n).run(conv_tol=1e-9); v.append((f.e_tot,p.e_corr,c.e_corr,c.ccsd_t()))
    d=[(v[0][k]-2*v[1][k])*KJ for k in range(4)]; print(b,m.nao,'field %.4f second %.4f ccsd %.4f (t) %.4f step %.4f whole %.4f  %.0f s'%(*d,d[2]+d[3]-d[1],d[0]+d[2]+d[3],time.time()-t),flush=True)
