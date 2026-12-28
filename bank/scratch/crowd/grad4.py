# bonded fours of ice at rest by the mean field in aug-cc-pVDZ, every set in the four's own functions, with the slopes of all atoms:
# past pairs and triples: the energy, its slope with ln V, the pull on every water's arms and angle; the same for the pairs and triples among them
# usage: grad4.py PLACES.npy OUT.jsonl first last(step 1) [share of]
import json,sys,itertools,time,numpy as np
from pyscf import gto,scf,df,lib
lib.num_threads(1); KJ=2625.499639479163; P_=np.load(sys.argv[1]); out=open(sys.argv[2],'a'); a0,a1=int(sys.argv[3]),int(sys.argv[4]); sh,of=(int(sys.argv[5]),int(sys.argv[6])) if len(sys.argv)>5 else (0,1)
def one(P):
    atoms=[(('O','H','H')[k%3],tuple(P[k//3,k%3])) for k in range(12)]; full=gto.M(atom=atoms,unit='Bohr',basis='aug-cc-pvdz',verbose=0); cj=df.incore.cholesky_eri(full,auxbasis='aug-cc-pvdz-jkfit'); E,G={},{}
    for m in range(1,5):
        for S in itertools.combinations(range(4),m):
            g=gto.M(atom=[(a if k//3 in S else 'X-'+a,x) for k,(a,x) in enumerate(atoms)],unit='Bohr',basis='aug-cc-pvdz',verbose=0); f=scf.RHF(g).density_fit(auxbasis='aug-cc-pvdz-jkfit'); f.with_df._cderi=cj; f.conv_tol=1e-11; f.conv_tol_grad=1e-6; f.max_cycle=100; f.kernel(); E[S]=f.e_tot; gr=f.nuc_grad_method(); gr.auxbasis_response=True; G[S]=gr.kernel().reshape(4,3,3)
    def part(X):      # what a set holds that no smaller set of it holds
        return {S:sum((-1)**(len(S)-m)*X[T] for m in range(1,len(S)+1) for T in itertools.combinations(S,m)) for S in X}
    return part(E),part(G)
def words(P,e,g):      # energy, slope in ln V with the waters held stiff, and a water's pulls (arm 1, arm 2, angle), kJ/mol and bohr
    u=P[:,1:]-P[:,:1]; r=np.linalg.norm(u,axis=-1,keepdims=True); u=u/r; arms=np.einsum('mhx,mhx->mh',g[:,1:],u); n=np.cross(u[:,0],u[:,1]); n/=np.linalg.norm(n,axis=-1,keepdims=True); t1=np.cross(u[:,0],n); t2=-np.cross(u[:,1],n); ang=0.5*((g[:,1]*t1).sum(-1)*r[:,0,0]+(g[:,2]*t2).sum(-1)*r[:,1,0]); return [e*KJ,float((g.sum(1)*P[:,0]).sum()/3*KJ)]+[[float(x*KJ) for x in (arms[m,0],arms[m,1],ang[m])] for m in range(4)]
if __name__=='__main__':
    for i in range(a0,a1):
        if i%of!=sh: continue
        t0=time.time(); P=P_[i]; e,g=one(P); rec=dict(i=i,four=words(P,e[0,1,2,3],g[0,1,2,3]),three=[words(P,e[S],g[S]) for S in itertools.combinations(range(4),3)],two=[words(P,e[S],g[S]) for S in itertools.combinations(range(4),2)],s=round(time.time()-t0)); out.write(json.dumps(rec)+'\n'); out.flush(); print(i,'four: energy %.3f slope in ln V %.2f'%tuple(rec['four'][:2]),'pulls',np.round(rec['four'][2:],2).tolist(),rec['s'],'s',flush=True)
