# Pairs of air's molecules, held stiff: what two hold past each alone, by the same three steps as the kernel's pairs of water.
#   solve   CCSD(T) in aug-cc-pVDZ, the outer electrons, each molecule alone in the pair's own functions
#   limit   second order from aug-cc-pVTZ and aug-cc-pVQZ carried to the end of the row, less second order in aug-cc-pVDZ
#   step    CCSD(T) less second order in aug-cc-pVTZ, less the same in aug-cc-pVDZ (places marked "deep")
# usage: airpair.py solve LIST.json OUT.jsonl K N       every N-th place from the K-th; kJ/mol
import json,sys,os,time
import numpy as np
from pyscf import gto,scf,cc,mp,lib
from pyscf.mp.dfmp2_native import DFRMP2
from pyscf.mp.dfump2_native import DFUMP2
CHECK=False; KJ=2625.499639479163; lib.num_threads(int(os.environ.get('OMP_NUM_THREADS','1')))
def mol(at,have,spin,basis):
    return gto.M(atom=[(e if m in have else 'ghost-'+e,tuple(x)) for m,e,x in at],basis=basis,unit='Bohr',spin=spin,verbose=0,max_memory=6000)
def field(m,aux=None):
    f=(scf.UHF if m.spin else scf.RHF)(m)
    if aux: f=f.density_fit(auxbasis=aux)
    f.conv_tol=1e-11; f.conv_tol_grad=1e-7; f.max_cycle=120; f.kernel()
    if m.spin and CHECK:             # the lowest field: turned along its own soft direction until none is left
        for _ in range(3):
            c,_,ok,_=f.stability(return_status=True)
            if ok: break
            f.kernel(f.make_rdm1(c,f.mo_occ))
    assert f.converged; return f
def core(m): return sum({'N':1,'O':1,'Ar':5}.get(m.atom_pure_symbol(i),0) for i in range(m.natm) if m.atom_charge(i)>0)
def second(m,basis):
    f=field(m,basis+'-jkfit'); n=core(m)
    p=(DFUMP2 if m.spin else DFRMP2)(f,frozen=n,auxbasis=basis+'-ri'); p.kernel(); return np.array([f.e_tot,p.e_corr])
def whole(m):
    f=field(m); n=core(m); c=(cc.UCCSD if m.spin else cc.RCCSD)(f,frozen=n); c.conv_tol=1e-8; c.conv_tol_normt=1e-6; c.max_cycle=80; c.kernel(); assert c.converged; return np.array([f.e_tot,c.emp2,c.e_corr,c.ccsd_t()])
def meet(at,spins,basis,how):
    pair=sum(spins); q=lambda have,s:how(mol(at,have,s,basis)) if how is whole else how(mol(at,have,s,basis),basis); return (q((0,1),pair)-q((0,),spins[0])-q((1,),spins[1]))*KJ
def solve(r):
    at=[(m,e,x) for m,e,x in r['at']]; s=r['spin']; t=time.time(); d=meet(at,s,'aug-cc-pvdz',whole); T=meet(at,s,'aug-cc-pvtz',second); Q=meet(at,s,'aug-cc-pvqz',second); o=dict(i=r['i'],kind=r['kind'],d=d.round(6).tolist(),T=T.round(6).tolist(),Q=Q.round(6).tolist())
    if r.get('deep'): o['deep']=meet(at,s,'aug-cc-pvtz',whole).round(6).tolist()
    end=Q[0]+(64*Q[1]-27*T[1])/37; first=d[0]+d[2]+d[3]; o['first']=round(float(first),5); o['limit']=round(float(end-d[0]-d[1]),5)
    if r.get('deep'): z=o['deep']; o['step']=round(float((z[2]+z[3]-z[1])-(d[2]+d[3]-d[1])),5)
    o['s']=round(time.time()-t,1); return o
if __name__=='__main__' and len(sys.argv)>1:
    L=json.load(open(sys.argv[2])); K,N=int(sys.argv[4]),int(sys.argv[5]); have=set()
    if os.path.exists(sys.argv[3]): have={json.loads(l)['i'] for l in open(sys.argv[3]) if l.strip().endswith('}')}
    for r in L[K::N]:
        if r['i'] in have: continue
        o=solve(r)
        with open(sys.argv[3],'a') as f: f.write(json.dumps(o)+'\n')
        print(r['i'],r['kind'],o['first'],o['limit'],o.get('step'),o['s'],flush=True)
