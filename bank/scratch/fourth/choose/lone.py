# the lone water's dipole and second moments (from its oxygen, x along H-H, z along the axis; electrons and nuclei) by the mean field and by coupled clusters, in the solves' functions and in wider ones
import numpy as np; from pyscf import gto,scf,cc,lib; lib.num_threads(1)
arm,s_,c_=1.826444257670242,0.78766998466527,0.6160973910490234; at=[('O',(0,0,0)),('H',(arm*s_,0,arm*c_)),('H',(-arm*s_,0,arm*c_))]
def go(tag,basis,corr):
    m=gto.M(atom=at,unit='Bohr',basis=basis,verbose=0); f=scf.RHF(m); f.conv_tol=1e-11; f.kernel(); r=m.intor('int1e_r'); rr=m.intor('int1e_rr').reshape(3,3,m.nao,m.nao); Z=m.atom_charges(); R=m.atom_coords()
    def mom(D): mu=Z@R-np.einsum('cij,ji->c',r,D); q=np.einsum('a,ac,ad->cd',Z,R,R)-np.einsum('cdij,ji->cd',rr,D); return mu[2],q[0,0],q[1,1],q[2,2]
    a=mom(f.make_rdm1()); print('%-34s mean field: dipole %.4f, second moments xx %.4f yy %.4f zz %.4f; less yy: xx %.4f zz %.4f'%(tag,*a,a[1]-a[2],a[3]-a[2]),flush=True)
    if corr:
        c=cc.CCSD(f,frozen=1); c.kernel(); c.solve_lambda(); D=c.make_rdm1(); D=np.einsum('pi,ij,qj->pq',f.mo_coeff,D,f.mo_coeff); b=mom(D); print('%-34s coupled clusters: dipole %.4f, xx %.4f yy %.4f zz %.4f; less yy: xx %.4f zz %.4f; ratios to the mean field %.4f %.4f %.4f'%('',*b,b[1]-b[2],b[3]-b[2],b[0]/a[0],(b[1]-b[2])/(a[1]-a[2]),(b[3]-b[2])/(a[3]-a[2])),flush=True)
go('aug on O, cc-pVDZ on H',{'O':'aug-cc-pvdz','H':'cc-pvdz'},True); go('aug-cc-pVDZ','aug-cc-pvdz',True); go('aug-cc-pVTZ','aug-cc-pvtz',True); go('aug-cc-pVQZ','aug-cc-pvqz',True)
