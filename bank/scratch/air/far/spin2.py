# Two O2 held stiff, their spins alike against their spins opposed: half of (opposed less alike) is what the mean over all nine arrangements of the two spins lies under the pair with its spins alike.
# With <SA.SB> = +1 alike and -1 opposed, the mean over the arrangements has 0, so it stands midway.
#   T   the field and second order in aug-cc-pVTZ (density fitted), opposed less alike, kJ/mol
#   d   the field, second order, singles and doubles, triples: CCSD(T) of the outer electrons in aug-cc-pVDZ, opposed less alike, kJ/mol (only with "deep")
# usage: spin2.py LIST.json OUT.jsonl K N [deep]
import json,sys,os,time,fcntl,gc
import numpy as np
from pyscf import gto,scf,cc,lib
from pyscf.mp.dfump2_native import DFUMP2
KJ=2625.499639479163; lib.num_threads(int(os.environ.get('OMP_NUM_THREADS','1')))
def mol(at,basis,which=None): return gto.M(atom=[(e,tuple(x)) for m,e,x in at if which is None or m==which],basis=basis,unit='Bohr',spin=2 if which is not None else 4,verbose=0,max_memory=5000)
def run(m,aux,dm,s2):
    f=scf.UHF(m)
    if aux: f=f.density_fit(auxbasis=aux)
    f.conv_tol=1e-11; f.conv_tol_grad=1e-7; f.max_cycle=1000; f.kernel(dm); assert f.converged,'field'; q=f.spin_square()[0]; assert abs(q-s2)<0.25,('spin',q); return f
def two(at,basis,aux):       # the two fields: from the lone molecules' own fields, the second's spins as they are or turned over
    P=[]
    for k in (0,1): P.append(run(mol(at,basis,k),aux,None,2.0).make_rdm1())
    n=P[0].shape[1]; N=n+P[1].shape[1]; out=[]
    for turn in (0,1):
        d=np.zeros((2,N,N)); d[:,:n,:n]=P[0]; d[:,n:,n:]=P[1][::-1] if turn else P[1]; m=mol(at,basis)
        if turn: m.spin=0; m.build(False,False)
        out.append(run(m,aux,d,2.0 if turn else 6.0))
    return out
def solve(r,deep):
    at=r['at']; t=time.time(); e=[]
    for f in two(at,'aug-cc-pvtz','aug-cc-pvtz-jkfit'): p=DFUMP2(f,frozen=4,auxbasis='aug-cc-pvtz-ri'); p.kernel(); e.append([f.e_tot,p.e_corr])
    o=dict(i=r['i'],T=((np.array(e[1])-e[0])*KJ).round(6).tolist()); t1=time.time()
    if deep:
        e=[]
        for f in two(at,'aug-cc-pvdz',None):
            c=cc.UCCSD(f,frozen=4); c.conv_tol=1e-8; c.conv_tol_normt=1e-6; c.max_cycle=100
            with open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[2])),'LOCK'),'w') as lock: fcntl.flock(lock,fcntl.LOCK_EX); eris=c.ao2mo(c.mo_coeff); gc.collect()
            c.kernel(eris=eris); assert c.converged,'cc'; e.append([f.e_tot,c.emp2,c.e_corr,c.ccsd_t(eris=eris)])
        o['d']=((np.array(e[1])-e[0])*KJ).round(6).tolist()
    o['s']=[round(t1-t,1),round(time.time()-t1,1)]; return o
if __name__=='__main__':
    L=[r for r in json.load(open(sys.argv[1])) if r['kind']=='O2 O2']; K,N=int(sys.argv[3]),int(sys.argv[4]); deep=len(sys.argv)>5; have=set()
    if os.path.exists(sys.argv[2]): have={json.loads(l)['i'] for l in open(sys.argv[2]) if l.strip().endswith('}')}
    for r in L[K::N]:
        if r['i'] in have: continue
        try: o=solve(r,deep)
        except AssertionError as x: o=dict(i=r['i'],why=str(x))
        with open(sys.argv[2],'a') as f: f.write(json.dumps(o)+'\n')
        print(json.dumps(o),flush=True)
