# Bonded fours of waters by the mean field in aug-cc-pVDZ, every set in the four's own functions, with the slopes of all atoms.
# usage: fours.py list FOLDER OUT.json            writes the places of 360 fours (rest, ice240, liq300 in turn)
#        fours.py solve LIST.json OUT.jsonl K N   solves every N-th four from the K-th, one line a four, and passes over those that stand
import json,sys,itertools,time,os,numpy as np
B0=0.529177210903; KJ=2625.499639479163
def places(folder):
    rng=np.random.default_rng(1228); out=[]; F={}
    for nm,f in(('rest','ice/frames/rest.json'),('ice240','arms/runs/ice240.json'),('liq300','arms/runs/liq300.json')):
        j=json.load(open(os.path.join(folder,f))); fr=j['frames'] if 'frames' in j else [j]; F[nm]=[(np.array(g['r']).reshape(-1,3,3)/B0,(g.get('side') or j.get('side'))/B0) for g in fr]
    memo={}
    def fours(nm,k):
        if (nm,k) in memo: return memo[nm,k]
        r,s=F[nm][k]; O=r[:,0]; cut=5.6 if nm=='rest' else 3.3/B0; mid=np.argsort(np.abs(O[:,2]-np.median(O[:,2])))[:150]; inner=set(mid.tolist()); v=O[None]-O[:,None]; v[...,:2]-=s*np.round(v[...,:2]/s); R=np.linalg.norm(v,axis=-1); nb=[np.where((R[a]<cut)&(R[a]>0))[0].tolist() for a in range(len(r))]; star=[]; path=[]
        for b in mid.tolist():
            star+=[(b,*t) for t in itertools.combinations(nb[b],3)]
            for c in nb[b]:
                if c in inner and c<b: continue
                w=1 if c in inner else 0      # a bond half out of the middle is left out, so that every four counts once
                if not w: continue
                path+=[(a,b,c,e) for a in nb[b] if a!=c for e in nb[c] if e!=b and e!=a]
        memo[nm,k]=(star,path,len(mid)); return memo[nm,k]
    for i in range(360):
        nm=('rest','ice240','liq300')[i%3]; k=int(rng.integers(len(F[nm]))); star,path,n=fours(nm,k); kind='star' if (i//3)%4==3 else 'path'; L=star if kind=='star' else path; w=L[int(rng.integers(len(L)))]; r,s=F[nm][k]; o=r[w[1] if kind=='path' else w[0],0]; P=[]
        for a in w: x=r[a,0]-o; sh=np.zeros(3); sh[:2]=-s*np.round(x[:2]/s); P.append((r[a]+sh-o).round(9).tolist())
        out.append(dict(i=i,name=nm,frame=k,kind=kind,w=[int(a) for a in w],stars=len(star)/n,paths=len(path)/n,P=P))
    return out
def one(P):
    from pyscf import gto,scf,df,lib
    lib.num_threads(1); atoms=[(('O','H','H')[k%3],tuple(P[k//3,k%3])) for k in range(12)]; full=gto.M(atom=atoms,unit='Bohr',basis='aug-cc-pvdz',verbose=0); cj=df.incore.cholesky_eri(full,auxbasis='aug-cc-pvdz-jkfit'); E,G={},{}
    for m in range(1,5):
        for S in itertools.combinations(range(4),m):
            g=gto.M(atom=[(a if k//3 in S else 'X-'+a,x) for k,(a,x) in enumerate(atoms)],unit='Bohr',basis='aug-cc-pvdz',verbose=0); f=scf.RHF(g).density_fit(auxbasis='aug-cc-pvdz-jkfit'); f.with_df._cderi=cj; f.conv_tol=1e-11; f.conv_tol_grad=1e-6; f.max_cycle=100; f.kernel(); assert f.converged; E[S]=f.e_tot; gr=f.nuc_grad_method(); gr.auxbasis_response=True; G[S]=gr.kernel().reshape(4,3,3)
    part=lambda X:{S:sum((-1)**(len(S)-m)*X[T] for m in range(1,len(S)+1) for T in itertools.combinations(S,m)) for S in X}
    return part(E),part(G)
def words(P,e,g):      # energy, its slope in ln V with the waters held stiff, and each water's pulls (arm 1, arm 2, angle): kJ/mol, bohr, radian
    u=P[:,1:]-P[:,:1]; r=np.linalg.norm(u,axis=-1,keepdims=True); u=u/r; arms=np.einsum('mhx,mhx->mh',g[:,1:],u); n=np.cross(u[:,0],u[:,1]); n/=np.linalg.norm(n,axis=-1,keepdims=True); t1=np.cross(u[:,0],n); t2=-np.cross(u[:,1],n); ang=0.5*((g[:,1]*t1).sum(-1)*r[:,0,0]+(g[:,2]*t2).sum(-1)*r[:,1,0]); q=lambda x:round(float(x*KJ),5)
    return [q(e),q((g.sum(1)*P[:,0]).sum()/3)]+[[q(arms[m,0]),q(arms[m,1]),q(ang[m])] for m in range(4)]
if __name__=='__main__':
    if sys.argv[1]=='list': json.dump(places(sys.argv[2]),open(sys.argv[3],'w')); sys.exit()
    L=json.load(open(sys.argv[2])); K,N=int(sys.argv[4]),int(sys.argv[5]); have=set()
    if os.path.exists(sys.argv[3]): have={json.loads(l)['i'] for l in open(sys.argv[3]) if l.strip().endswith('}')}
    for rec in L[K::N]:
        if rec['i'] in have: continue
        t0=time.time(); P=np.array(rec['P']); e,g=one(P); o=dict(i=rec['i'],name=rec['name'],kind=rec['kind'],four=words(P,e[0,1,2,3],g[0,1,2,3]),three=[words(P,e[S],g[S]) for S in itertools.combinations(range(4),3)],two=[words(P,e[S],g[S]) for S in itertools.combinations(range(4),2)],s=round(time.time()-t0))
        with open(sys.argv[3],'a') as f: f.write(json.dumps(o)+'\n')
