# what two waters' dipole is beyond the two alone, by the mean field in the pair's functions (exact integrals): pairs of the crowds, near and far. And of threes: the dipole past its pairs.
import sys,json,time,itertools,numpy as np,fld
from pyscf import gto,scf,lib; lib.num_threads(1); B={'O':gto.basis.load('aug-cc-pvdz','O'),'H':gto.basis.load('cc-pvdz','H')}; Bg={**B,'ghost-O':B['O'],'ghost-H':B['H']}; Z=(8.,1.,1.)
def dip(P,s,dm=None):
    at=[((('O','H','H') if w in s else ('ghost-O','ghost-H','ghost-H'))[a],tuple(P[w][a])) for w in range(len(P)) for a in range(3)]; m=gto.M(atom=at,unit='Bohr',basis=Bg,verbose=0); f=scf.RHF(m); f.conv_tol=1e-10; f.conv_tol_grad=1e-6; f=f.density_fit() if len(P)>2 else f; e=f.kernel(dm0=dm); D=f.make_rdm1(); return sum(Z[a]*P[w][a] for w in s for a in range(3))-np.einsum('xij,ij->x',m.intor('int1e_r'),D),e,D
if __name__=='__main__':
    CR=np.load(fld.HERE+'data/crowds.npz'); rng=np.random.default_rng(3); out=open(fld.HERE+'pairdip.jsonl','a'); t0=time.time(); n3=int(sys.argv[2]); n2=int(sys.argv[1]); jobs=[]
    for k in range(n2):
        i=int(rng.integers(len(CR['P17']))) ; j=int(rng.integers(1,6)) if k%3 else int(rng.integers(6,17)); jobs.append((17,i,(0,j)))
    for k in range(n3):
        i=int(rng.integers(len(CR['P5']))); j=sorted(rng.permutation(4)[:2]+1); jobs.append((5,i,(0,int(j[0]),int(j[1]))))
    for n,i,s in jobs:
        P=CR['P%d'%n][i].mean(0)[list(s)]; m=len(s); one={(a,):dip(P,(a,)) for a in range(m)}; sets=[c for k in range(2,m+1) for c in itertools.combinations(range(m),k)]; r={}
        for c in sets: g=sum(one[(a,)][2] for a in c); r[c]=dip(P,c,g)
        mu={c:r[c][0]-sum(one[(a,)][0] for a in c) for c in sets}; en={c:(r[c][1]-sum(one[(a,)][1] for a in c))*fld.KJ for c in sets}; rec=dict(P=P.tolist(),name=str(CR['name%d'%n][i]),mu={''.join(map(str,c)):mu[c].tolist() for c in sets},e={''.join(map(str,c)):en[c] for c in sets}); out.write(json.dumps(rec)+'\n'); out.flush()
    print(len(jobs),round(time.time()-t0),'s')
