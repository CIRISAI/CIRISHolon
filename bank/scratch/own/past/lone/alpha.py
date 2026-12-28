# the lone water's dipole and its answer to a steady field, by the field, by second order, by CCSD and by CCSD(T) in aug-cc-pVDZ (core at rest), at the solves' own shape: energies in small fields
import numpy as np, sys
from pyscf import gto,scf,mp,cc
arm,half=1.826444257670242,np.radians(103.93659596153367/2)
mol=gto.M(atom=[['O',(0,0,0)],['H',(arm*np.sin(half),0,arm*np.cos(half))],['H',(-arm*np.sin(half),0,arm*np.cos(half))]],unit='Bohr',basis=sys.argv[1] if len(sys.argv)>1 else 'aug-cc-pvdz',verbose=0)
h0=mol.intor('int1e_kin')+mol.intor('int1e_nuc'); D=mol.intor('int1e_r')
def E(F):
    m=scf.RHF(mol); m.conv_tol=1e-12; m.get_hcore=lambda *a:h0+np.einsum('x,xij->ij',F,D); m.energy_nuc=lambda *a:mol.energy_nuc()-sum(mol.atom_charge(i)*np.dot(F,mol.atom_coord(i)) for i in range(3)); e=m.kernel()
    p=mp.MP2(m,frozen=1); p.kernel(); c=cc.CCSD(m,frozen=1); c.conv_tol=1e-10; c.conv_tol_normt=1e-8; c.kernel(); t=c.ccsd_t(); return np.array([e,e+p.e_corr,e+c.e_corr,e+c.e_corr+t])
f=0.004; z=E(np.zeros(3)); mu=None; al=[]
for x in range(3):
    F=np.zeros(3); F[x]=f; a=E(F); b=E(-F); al.append(-(a+b-2*z)/f**2)
    if x==2: mu=-(a-b)/(2*f)
al=np.array(al); n=['field','second order','CCSD','CCSD(T)']
for i in range(4): print('%-13s dipole %.4f, answer %.3f %.3f %.3f (mean %.3f)'%(n[i],mu[i],*al[:,i],al[:,i].mean()))
m2=lambda i:mu[i]**2*al[:,i].mean()
print('dipole squared times the answer, CCSD(T) over second order %.4f; the answer alone %.4f, the dipole alone %.4f'%(m2(3)/m2(1),al[:,3].mean()/al[:,1].mean(),mu[3]/mu[1]))
