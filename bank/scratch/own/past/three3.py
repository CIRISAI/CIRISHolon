# three waters' third by the field, second order, CCSD and CCSD(T), every part in all three waters' functions, core at rest: python three3.py LIST.json OUT.jsonl K N BASIS_O BASIS_H   (a line { id, basis, said [kJ/mol], seconds })
import sys,json,time,os
import numpy as np
from pyscf import gto,scf,cc
F,OUT,K,N,BO,BH=sys.argv[1:7]; K=int(K); N=int(N); KJ=2625.499639479163
done=set(json.loads(l)['id'] for l in open(OUT)) if os.path.exists(OUT) else set()
B={'O':BO,'H':BH}; G={'ghost-O':gto.basis.load(BO,'O'),'ghost-H':gto.basis.load(BH,'H')}
def energies(x,real):
    at=[[('' if w in real else 'ghost-')+'OHH'[a],tuple(x[w][a])] for w in range(3) for a in range(3)]
    mol=gto.M(atom=at,unit='Bohr',basis={**B,**G},verbose=0,max_memory=11000); mf=scf.RHF(mol); mf.conv_tol=1e-11; mf.kernel()
    if not mf.converged: mf=mf.newton(); mf.kernel()
    c=cc.CCSD(mf,frozen=len(real)); c.conv_tol=1e-8; c.conv_tol_normt=1e-6; c.max_cycle=100; c.kernel(); assert mf.converged and c.converged
    return np.array([mf.e_tot,mf.e_tot+c.emp2,c.e_tot,c.e_tot+c.ccsd_t()])
for n,p in enumerate(json.load(open(F))):
    if n%N!=K or p['id'] in done: continue
    t0=time.time(); x=np.array(p['x']).reshape(3,3,3); e=energies(x,(0,1,2))
    for q in ((0,1),(0,2),(1,2)): e=e-energies(x,q)
    for q in range(3): e=e+energies(x,(q,))
    with open(OUT,'a') as f: f.write(json.dumps(dict(id=p['id'],basis=BO+'/'+BH,said=[float(v*KJ) for v in e],seconds=round(time.time()-t0,1)))+'\n')
    print(p['id'],'field %.4f second %.4f CCSD %.4f CCSD(T) %.4f, past second order %.4f kJ/mol, %.0f s'%(*(e*KJ),(e[3]-e[1])*KJ,time.time()-t0),flush=True)
