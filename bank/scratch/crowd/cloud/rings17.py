# Seventeen waters at once: a water of ice turned or stretched among its two rings, by the mean field and second order.
# usage: rings17.py PLACES.json OUT.jsonl WATER K N [threads]    the K-th of every N places of that water, one line a place
# Basis: aug-cc-pVDZ on the moved water and its four neighbours, aug-cc-pVDZ on the oxygens and cc-pVDZ on the hydrogens of the second ring. The five alone are solved in the same functions of their own.
import json,sys,os,time,numpy as np
from pyscf import gto,scf,lib,df
from pyscf.mp.dfmp2 import DFMP2
KJ=2625.499639479163
def mol(x):
    n=len(x)//9; atoms=[]; basis={}
    for w in range(n):
        for a in range(3):
            s=('O' if a==0 else 'H')+('1' if w<5 else '2'); atoms.append((s,tuple(x[9*w+3*a:9*w+3*a+3])))
    basis={'O1':'aug-cc-pvdz','H1':'aug-cc-pvdz','O2':'aug-cc-pvdz','H2':'cc-pvdz'}
    return gto.M(atom=atoms,unit='Bohr',basis={k:v for k,v in basis.items() if any(a[0]==k for a in atoms)},verbose=0,max_memory=int(os.environ.get('MEM_MB','11000')))
def one(x,dm=None):
    m=mol(x); f=scf.RHF(m).density_fit(auxbasis='aug-cc-pvdz-jkfit'); f.conv_tol=1e-10; f.conv_tol_grad=1e-6; f.max_cycle=80
    f.kernel(dm0=dm); assert f.converged
    p=DFMP2(f,frozen=len(x)//9); p.with_df=df.DF(m,auxbasis='aug-cc-pvdz-ri'); p.with_df.max_memory=m.max_memory; p.kernel(with_t2=False); return f.e_tot,p.e_corr,f.make_rdm1()
if __name__=='__main__':
    L=[p for p in json.load(open(sys.argv[1]))['places'] if p['water']==int(sys.argv[3])]; K,N=int(sys.argv[4]),int(sys.argv[5]); lib.num_threads(int(sys.argv[6]) if len(sys.argv)>6 else 4); have=set()
    if os.path.exists(sys.argv[2]): have={json.loads(l)['id'] for l in open(sys.argv[2]) if l.strip().endswith('}')}
    dm=None
    for p in L[K::N]:
        if p['id'] in have: continue
        t=time.time(); a5=one(p['x'][:45]); ls=[one(p['x'][:9])]; t5=time.time()-t; a=one(p['x'],dm); dm=a[2]
        with open(sys.argv[2],'a') as f: f.write(json.dumps(dict(id=p['id'],water=p['water'],strain=p['strain'],move=p['move'],one=[ls[0][0],ls[0][1]],five=[a5[0],a5[1]],all=[a[0],a[1]],s5=round(t5),s=round(time.time()-t)))+'\n')
        print(p['id'],round(t5),round(time.time()-t),flush=True)
