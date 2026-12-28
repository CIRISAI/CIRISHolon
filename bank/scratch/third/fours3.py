# Four waters past their triples by the mean field, two volumes: every set of the four in the four's own functions.
# usage: fours3.py LIST.json OUT.jsonl K N [volumes]     the K-th of every N fours, at ln V of each volume (-0.03,0.03)
# Basis: aug-cc-pVDZ on the oxygens and cc-pVDZ on the hydrogens, density fitted (aug-cc-pVDZ-jkfit and cc-pVDZ-jkfit). kJ/mol.
import json,sys,os,time,itertools
import numpy as np
from pyscf import gto,scf,lib,df
KJ=2625.499639479163; lib.num_threads(1); B={'O':gto.basis.load('aug-cc-pvdz','O'),'H':gto.basis.load('cc-pvdz','H')}; A={'O':gto.basis.load('aug-cc-pvdz-jkfit','O'),'H':gto.basis.load('cc-pvdz-jkfit','H')}
def mol(x,have):
    at=[]; b={}
    for w in range(4):
        for a in range(3): e='O' if a==0 else 'H'; g=('' if w in have else 'ghost-')+e; at.append((g,tuple(x[w][a]))); b[g]=B[e]
    return gto.M(atom=at,unit='Bohr',basis=b,verbose=0,max_memory=4000)
def solve(x):
    d=df.DF(mol(x,(0,1,2,3)),auxbasis=A); d.build(); E={}; D={}
    for k in(1,2,3,4):
        for s in itertools.combinations(range(4),k):
            f=scf.RHF(mol(x,s)).density_fit(); f.with_df._cderi=d._cderi; f.conv_tol=1e-10; f.conv_tol_grad=1e-6; f.max_cycle=80; f.kernel(sum(D[(i,)] for i in s) if k>1 else None); assert f.converged; E[s]=f.e_tot*KJ
            if k==1: D[s]=f.make_rdm1()
            for j in range(1,k):
                for t in itertools.combinations(s,j): E[s]=E[s]-E[t]
    say=lambda k:[round(float(E[s]),5) for s in itertools.combinations(range(4),k)]
    return dict(four=say(4)[0],three=say(3),two=say(2))
if __name__=='__main__':
    L=json.load(open(sys.argv[1])); K,N=int(sys.argv[3]),int(sys.argv[4]); vols=[float(v) for v in sys.argv[5].split(',')] if len(sys.argv)>5 else [-0.03,0.03]; have=set()
    if os.path.exists(sys.argv[2]): have={(r['i'],r['ln']) for r in map(json.loads,(l for l in open(sys.argv[2]) if l.strip().endswith('}')))}
    for i in range(K,len(L),N):
        for ln in vols:
            if (L[i]['i'],ln) in have: continue
            t=time.time(); P=np.array(L[i]['P']).reshape(4,3,3); O=P[:,:1]; x=O*np.exp(ln/3)+(P-O); r=solve(x); r.update(i=L[i]['i'],name=L[i]['name'],ln=ln,s=round(time.time()-t,1))
            with open(sys.argv[2],'a') as f: f.write(json.dumps(r)+'\n')
            print(L[i]['i'],ln,r['four'],r['s'],flush=True)
