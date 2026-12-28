# the same fours with each set in its own functions: how far the cheap way stands from the whole way, and its cost
import json,sys,itertools,time,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; P=np.load(D+'P24.npy'); KJ=2625.499639; ids=[int(x) for x in sys.argv[1].split(',')]; bas=sys.argv[2] if len(sys.argv)>2 else 'aug-cc-pvdz'
from pyscf import gto,scf,df,lib
from pyscf.mp import dfmp2
lib.num_threads(1); L={(a['i'],a['vol']):a for f in glob.glob(D+'fourab_*.jsonl') for a in map(json.loads,open(f))}
heavy={'O':'aug-cc-pvdz','H':'cc-pvdz'} if bas=='heavy' else bas
def solve(p,mp2=True):
    m=len(p); mol=gto.M(atom=[(('O','H','H')[k%3],tuple(p[k//3,k%3])) for k in range(3*m)],unit='Bohr',basis=heavy,verbose=0); f=scf.RHF(mol).density_fit(auxbasis='aug-cc-pvdz-jkfit'); f.conv_tol=1e-10; f.kernel(); e=f.e_tot; c=0.0
    if mp2: q=dfmp2.DFMP2(f,frozen=m); q.with_df=df.DF(mol,auxbasis='aug-cc-pvdz-ri'); q.kernel(); c=q.e_corr
    return np.array([e,e+c])*KJ
for i in ids:
    t0=time.time(); E={}; ts={}
    for m in range(1,5):
        t1=time.time()
        for S in itertools.combinations(range(4),m): E[S]=solve(P[i][list(S)])
        ts[m]=time.time()-t1
    e4=sum((-1)**(4-len(S))*E[S] for S in E); r=L.get((i,1.0)); print(i,bas,'own functions',e4.round(3),'all functions',np.round(r['four'],3) if r else None,'%.0f s'%(time.time()-t0),{k:round(v,1) for k,v in ts.items()},flush=True)
