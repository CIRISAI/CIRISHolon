# Four waters past their triples at second order: the mean field and the second order of every set of the four, each in the four's own functions.
# usage: fours2.py LIST.json OUT.jsonl K N [volumes]     the K-th of every N fours; one line a four and a volume
# Basis: aug-cc-pVDZ, density fitted (jkfit and ri of the same basis), the inner electrons of the oxygens held. Energies in kJ/mol: what four hold past their triples, what each triple holds past its pairs, what each pair holds.
import json,sys,os,time,itertools
import numpy as np
from pyscf import gto,scf,lib,df
from pyscf.mp.dfmp2 import DFMP2
KJ=2625.499639479163; lib.num_threads(1)
def mol(x,have):
    atoms=[]
    for w in range(4):
        for a in range(3): atoms.append((('' if w in have else 'ghost-')+('O' if a==0 else 'H'),tuple(x[w][a])))
    return gto.M(atom=atoms,unit='Bohr',basis='aug-cc-pvdz',verbose=0,max_memory=6000)
def one(x,have,ints):
    m=mol(x,have); f=scf.RHF(m).density_fit(auxbasis='aug-cc-pvdz-jkfit'); f.with_df._cderi=ints[0]; f.conv_tol=1e-11; f.conv_tol_grad=1e-7; f.max_cycle=80; f.kernel(); assert f.converged
    p=DFMP2(f,frozen=len(have)); d=df.DF(m,auxbasis='aug-cc-pvdz-ri'); d._cderi=ints[1]; p.with_df=d; p.kernel(with_t2=False); return np.array([f.e_tot,p.e_corr])*KJ
def solve(x):
    m=mol(x,(0,1,2,3)); ints=[]
    for aux in('aug-cc-pvdz-jkfit','aug-cc-pvdz-ri'): d=df.DF(m,auxbasis=aux); d.build(); ints.append(d._cderi)
    E={}
    for k in(1,2,3,4):
        for s in itertools.combinations(range(4),k):
            E[s]=one(x,s,ints); 
            for j in range(1,k):
                for t in itertools.combinations(s,j): E[s]=E[s]-E[t]
    say=lambda k:[[round(float(v),5) for v in E[s]] for s in itertools.combinations(range(4),k)]
    return dict(four=say(4)[0],three=say(3),two=say(2))
if __name__=='__main__':
    L=json.load(open(sys.argv[1])); K,N=int(sys.argv[3]),int(sys.argv[4]); vols=[float(v) for v in sys.argv[5].split(',')] if len(sys.argv)>5 else [0.0]; have=set()
    if os.path.exists(sys.argv[2]): have={(r['i'],r['ln']) for r in map(json.loads,(l for l in open(sys.argv[2]) if l.strip().endswith('}')))}
    for i in range(K,len(L),N):
        for ln in vols:
            if (L[i]['i'],ln) in have: continue
            t=time.time(); P=np.array(L[i]['P']).reshape(4,3,3); O=P[:,:1]; x=O*np.exp(ln/3)+(P-O); r=solve(x); r.update(i=L[i]['i'],name=L[i]['name'],kind=L[i]['kind'],ln=ln,s=round(time.time()-t,1))
            with open(sys.argv[2],'a') as f: f.write(json.dumps(r)+'\n')
            print(L[i]['i'],ln,r['four'],r['s'],flush=True)
