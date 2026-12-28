# known answers for a lone N2 at the length the places hold, by a published program: field, second order, CCSD, triples; frozen 1s
import json,time,numpy as np
from pyscf import gto,scf,mp,cc
L=json.load(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/air/lists/pairs_N2_N2.json')); a=[np.array(x) for m,e,x in L[0]['at'] if m==0]; r=float(np.linalg.norm(a[0]-a[1])); print('length %.7f bohr, %.6f angstrom; places %d'%(r,r*0.529177210544,len(L)))
print('lengths over the list: %.7f to %.7f'%(min(np.linalg.norm(np.subtract(*[x for m,e,x in p['at'] if m==k])) for p in L for k in (0,1)),max(np.linalg.norm(np.subtract(*[x for m,e,x in p['at'] if m==k])) for p in L for k in (0,1))))
for b in ('sto-3g','aug-cc-pvdz','aug-cc-pvtz','aug-cc-pvqz'):
    t=time.time(); m=gto.M(atom=[['N',(0,0,-r/2)],['N',(0,0,r/2)]],basis=b,unit='Bohr',verbose=0,max_memory=6000); f=scf.RHF(m); f.conv_tol=1e-12; f.kernel(); n=2 if b!='sto-3g' else 0; p=mp.MP2(f,frozen=n if n else None).run(); s='%-12s %3d functions, field %.10f, second order %.10f'%(b,m.nao,f.e_tot,p.e_corr)
    if b in('sto-3g','aug-cc-pvdz'): c=cc.CCSD(f,frozen=n if n else None); c.conv_tol=1e-10; c.conv_tol_normt=1e-8; c.run(); s+=', CCSD %.10f, triples %.10f'%(c.e_corr,c.ccsd_t())
    print(s,'%.0f s'%(time.time()-t),flush=True)
