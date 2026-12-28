# how small a basis still gives the mean field's four: aug-cc-pVDZ beside smaller ones, with the time of each
import sys,json,time,itertools,numpy as np
from pyscf import gto,scf,lib,df
KJ=2625.499639479163; lib.num_threads(1)
from pyscf.gto.basis import load
def bas(name):
    if name=='aug': return {'O':'aug-cc-pvdz','H':'aug-cc-pvdz'}
    if name=='jul': return {'O':'aug-cc-pvdz','H':'cc-pvdz'}
    if name=='junk': return {'O':[b for b in load('aug-cc-pvdz','O') if not (b[0]==2 and len(b)==2 and b[1][0]<0.5)],'H':'cc-pvdz'}
    if name=='min': return {'O':[b for b in load('aug-cc-pvdz','O') if not (b[0]==2 and len(b)==2 and b[1][0]<0.5)],'H':[b for b in load('cc-pvdz','H') if b[0]==0]}
def run(x,name):
    B=bas(name); aux={'O':'aug-cc-pvdz-jkfit','H':'aug-cc-pvdz-jkfit' if name=='aug' else 'cc-pvdz-jkfit'}
    def mol(have):
        at=[]; b={}; 
        for w in range(4):
            for a in range(3):
                e='O' if a==0 else 'H'; g='' if w in have else 'ghost-'; at.append((g+e,tuple(x[w][a]))); b[g+e]=B[e] if not isinstance(B[e],str) else load(B[e],e)
        return gto.M(atom=at,unit='Bohr',basis=b,verbose=0,max_memory=4000)
    m=mol((0,1,2,3)); d=df.DF(m,auxbasis={k:load(v,k) for k,v in aux.items()}); d.build(); E={}; dm1={}
    for k in(1,2,3,4):
        for s in itertools.combinations(range(4),k):
            f=scf.RHF(mol(s)).density_fit(); f.with_df._cderi=d._cderi; f.conv_tol=1e-10; f.conv_tol_grad=1e-6; g=sum(dm1[(i,)] for i in s) if k>1 else None; f.kernel(g); assert f.converged; E[s]=f.e_tot*KJ
            if k==1: dm1[s]=f.make_rdm1()
            for j in range(1,k):
                for t in itertools.combinations(s,j): E[s]=E[s]-E[t]
    return E[(0,1,2,3)],[E[s] for s in itertools.combinations(range(4),3)],m.nao
L=json.load(open(sys.argv[1])); pick=[int(v) for v in sys.argv[2].split(',')]
for i in pick:
    x=np.array(L[i]['P']).reshape(4,3,3)
    for n in sys.argv[3].split(','): t=time.time(); e,th,no=run(x,n); print(i,L[i]['name'],L[i]['kind'],n,no,'%.5f'%e,'triples',np.round(th,3),'%.1f s'%(time.time()-t),flush=True)
