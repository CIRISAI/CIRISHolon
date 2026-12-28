# Pairs of air's molecules, held stiff: what two hold past each alone, in kJ/mol.
#   d   the field, second order, singles and doubles, triples: CCSD(T) of the outer electrons in aug-cc-pVDZ with 25 functions between the two
#   T,Q the field and second order in aug-cc-pVTZ and aug-cc-pVQZ (density fitted)
#   e   the whole: the field in QZ, second order carried from T and Q to the end of the row, and what CCSD(T) holds past second order in the first space
# Each molecule alone is solved in the pair's own functions. An O2 is solved in its state of two like spins, two O2 in the state of four.
# One process at a time makes the integrals of CCSD(T), held by the lock file LOCK beside the output: they need up to 7 GB for some 20 s.
# usage: air3.py LIST.json OUT.jsonl K N       every N-th place from the K-th
import json,sys,os,time,fcntl,gc
import numpy as np
from pyscf import gto,scf,cc,lib
from pyscf.mp.dfmp2_native import DFRMP2
from pyscf.mp.dfump2_native import DFUMP2
KJ=2625.499639479163; lib.num_threads(int(os.environ.get('OMP_NUM_THREADS','1'))); CORE={'N':1,'O':1,'Ar':5}
MID=[[l,[x,1.0]] for l,xs in ((0,(0.9,0.3,0.1)),(1,(0.9,0.3,0.1)),(2,(0.6,0.2))) for x in xs]
def mol(at,have,spin,basis,mid=False):
    a=[(e if m in have else 'ghost-'+e,tuple(x)) for m,e,x in at]; b={k:gto.basis.load(basis,k.replace('ghost-','')) for k,_ in a}
    if mid:      # between the two: the mean of the middles of every two atoms, one of each, each weighed as the sixth power of their nearness
        X=[np.array(x) for m,e,x in at if m==0]; Y=[np.array(x) for m,e,x in at if m==1]; w=np.array([[np.sum((x-y)**2)**-3 for y in Y] for x in X]); c=sum(w[i,j]*(X[i]+Y[j])/2 for i in range(len(X)) for j in range(len(Y)))/w.sum(); a.append(('ghost-He',tuple(c))); b['ghost-He']=MID
    return gto.M(atom=a,basis=b,unit='Bohr',spin=spin,verbose=0,max_memory=5000)
def core(m): return sum(CORE.get(m.atom_pure_symbol(i),0) for i in range(m.natm) if m.atom_charge(i)>0)
def field(m,aux=None):
    f=(scf.UHF if m.spin else scf.RHF)(m)
    if aux: f=f.density_fit(auxbasis=aux)
    f.conv_tol=1e-11; f.conv_tol_grad=1e-7; f.max_cycle=1000; f.kernel(); assert f.converged
    if m.spin: s=m.spin/2; assert abs(f.spin_square()[0]-s*(s+1))<0.12, 'spin'
    return f
def second(m,basis):
    f=field(m,basis+'-jkfit'); n=core(m); p=DFUMP2(f,frozen=n,auxbasis=basis+'-ri') if m.spin else DFRMP2(f,frozen=n,auxbasis=basis+'-ri'); p.kernel(); return np.array([f.e_tot,p.e_corr])
def whole(m):
    f=field(m); c=(cc.UCCSD if m.spin else cc.RCCSD)(f,frozen=core(m)); c.conv_tol=1e-8; c.conv_tol_normt=1e-6; c.max_cycle=80
    with open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[2])),'LOCK'),'w') as lock: fcntl.flock(lock,fcntl.LOCK_EX); eris=c.ao2mo(c.mo_coeff); gc.collect()
    c.kernel(eris=eris); assert c.converged; return np.array([f.e_tot,c.emp2,c.e_corr,c.ccsd_t(eris=eris)])
def solve(r):
    at=r['at']; s=r['spin']; t=time.time(); parts=(((0,1),sum(s),1),((0,),s[0],-1),((1,),s[1],-1)); d=sum(k*whole(mol(at,h,q,'aug-cc-pvdz',True)) for h,q,k in parts)*KJ; t1=time.time()
    T,Q=(sum(k*second(mol(at,h,q,b),b) for h,q,k in parts)*KJ for b in ('aug-cc-pvtz','aug-cc-pvqz'))
    return dict(i=r['i'],kind=r['kind'],d=d.round(6).tolist(),T=T.round(6).tolist(),Q=Q.round(6).tolist(),e=round(float(Q[0]+(64*Q[1]-27*T[1])/37+d[2]+d[3]-d[1]),6),s=[round(t1-t,1),round(time.time()-t1,1)])
if __name__=='__main__' and len(sys.argv)>4:
    L=json.load(open(sys.argv[1])); K,N=int(sys.argv[3]),int(sys.argv[4]); have=set()
    if os.path.exists(sys.argv[2]): have={json.loads(l)['i'] for l in open(sys.argv[2]) if l.strip().endswith('}')}
    for r in L[K::N]:
        if r['i'] in have: continue
        o=solve(r)
        with open(sys.argv[2],'a') as f: f.write(json.dumps(o)+'\n')
        print(r['i'],r['kind'],r['gap'],o['e'],o['s'],flush=True)
