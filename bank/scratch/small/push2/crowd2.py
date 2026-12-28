# The same account at second order: every set's correlation of second order beside its mean field, in the whole crowd's own functions, the oxygens' 1s kept still. usage as crowd17.py
# What one water and its crowd do past triples, in one account: the whole crowd solved with the middle water and
# without it, less the middle water's pairs and triples, every set in the whole crowd's own functions (mean field).
# usage: crowd2.py LIST.json OUT.jsonl K N [threads]     the K-th of every N crowds; LIST rows { i, name, ln, P }, P the waters O H H in bohr, the middle one first
# Basis: aug-cc-pVDZ on the oxygens and cc-pVDZ on the hydrogens, density fitted (aug-cc-pVDZ-jkfit and cc-pVDZ-jkfit). kJ/mol.
import json,sys,os,time,itertools
T_=int(sys.argv[5]) if len(sys.argv)>5 else 4
for k in ('OPENBLAS_NUM_THREADS','OMP_NUM_THREADS','MKL_NUM_THREADS'): os.environ[k]=str(T_)
import numpy as np, scipy.linalg as sl
from pyscf import gto,scf,lib,df
KJ=2625.499639479163; lib.num_threads(T_); B={'O':gto.basis.load('aug-cc-pvdz','O'),'H':gto.basis.load('cc-pvdz','H')}; A={'O':gto.basis.load('aug-cc-pvdz-jkfit','O'),'H':gto.basis.load('cc-pvdz-jkfit','H')}; Z=(8.0,1.0,1.0)
def solve(P,say=lambda *a:None,every=False):
    t0=time.time(); n=len(P); mol=gto.M(atom=[(('O','H','H')[a],tuple(P[w][a])) for w in range(n) for a in range(3)],unit='Bohr',basis=B,verbose=0,max_memory=12000); m=mol.nao; tri=np.tril_indices(m)
    S=mol.intor('int1e_ovlp'); T=mol.intor('int1e_kin'); V=[]
    for w in range(n):
        v=0
        for a in range(3):
            with mol.with_rinv_origin(P[w][a]): v=v-Z[a]*mol.intor('int1e_rinv')
        V.append(v)
    L=df.incore.cholesky_eri(mol,auxbasis=A,max_memory=9000); q=len(L); e,U=np.linalg.eigh(S); k=e>1e-7; X=U[:,k]/np.sqrt(e[k]); say('functions',m,'kept',k.sum(),'fitting',q,'least overlap %.1e'%e[0],round(time.time()-t0),'s')
    def nuc(s): E=0.0; at=[(w,a) for w in s for a in range(3)]; return sum(Z[a]*Z[b]/np.linalg.norm(P[w][a]-P[u][b]) for (w,a),(u,b) in itertools.combinations(at,2))
    core={}; hof=lambda s:T+sum(V[w] for w in s)
    def build(Cs):          # the two-electron part (J - K/2) of every set's closed shells at once
        D=np.stack([2.0*(C@C.T)[tri] for C in Cs],1); D[tri[0]!=tri[1]]*=2.0; g=L@D; J=L.T@g; out=[np.zeros((m,m)) for _ in Cs]
        for o,x in enumerate(out): x[tri]=J[:,o]
        del J,D; M=np.concatenate(Cs,1); at=np.cumsum([0]+[C.shape[1] for C in Cs]); b=max(16,min(200,int(1.2e9/8/(m*max(m,M.shape[1]))))); K=[np.zeros((m,m),order='F') for _ in Cs]
        for p in range(0,q,b):
            Y=(lib.unpack_tril(L[p:p+b]).reshape(-1,m)@M).reshape(-1,m,M.shape[1])
            for o in range(len(Cs)): y=Y[:,:,at[o]:at[o+1]].transpose(0,2,1).reshape(-1,m); K[o]=sl.blas.dsyrk(1.0,y,beta=1.0,c=K[o],trans=1,lower=1,overwrite_c=1)
        res=[]
        for o in range(len(Cs)): x=out[o]-np.tril(K[o]); x=x+x.T; x[np.diag_indices(m)]*=0.5; res.append(x)
        return res
    done={}                 # set -> (energy, two-electron part)
    def run(sets,guess,tag,most=2e-6):
        for a in range(0,len(sets),40): part(sets[a:a+40],guess,'%s %d to %d of %d'%(tag,a+1,min(a+40,len(sets)),len(sets)),most)
    def part(sets,guess,tag,most):
        state={s:dict(F=hof(s)+guess(s),fs=[],es=[]) for s in sets}; live=list(sets); it=0
        while live:
            Cs=[]
            for s in live: f=X.T@state[s]['F']@X; w_,u=sl.eigh(f,subset_by_index=[0,5*len(s)-1],driver='evr'); Cs.append(X@u)
            G=build(Cs); nxt=[]
            for s,C,g in zip(live,Cs,G):
                st=state[s]; h=hof(s); F=h+g; D=2.0*C@C.T; E=0.5*np.sum(D*(h+F))+nuc(s); r=X.T@(F@D@S-S@D@F)@X; err=np.abs(r).max(); st['fs'].append(F); st['es'].append(r); st['fs']=st['fs'][-5:]; st['es']=st['es'][-5:]
                if err<most: done[s]=(E,g); state[s]=None; continue
                st['E']=E; k_=len(st['fs']); Bm=-np.ones((k_+1,k_+1)); Bm[k_,k_]=0; 
                for i in range(k_):
                    for j in range(k_): Bm[i,j]=np.sum(st['es'][i]*st['es'][j])
                sc=Bm[:k_,:k_].max(); Bm[:k_,:k_]/=sc; rhs=np.zeros(k_+1); rhs[k_]=-1; c=np.linalg.lstsq(Bm,rhs,rcond=1e-14)[0][:k_]; st['F']=sum(a*f for a,f in zip(c,st['fs'])); nxt.append(s)
            live=nxt; it+=1; say(tag,'round',it,'left',len(live),round(time.time()-t0),'s')
            assert it<40
    # a lone water's closed shells in its own functions start the singles
    ao=mol.aoslice_by_atom()
    ones=[(i,) for i in range(n)]; f0={}
    for i in range(n):
        w1=gto.M(atom=[(('O','H','H')[a],tuple(P[i][a])) for a in range(3)],unit='Bohr',basis=B,verbose=0); f=scf.RHF(w1); f.conv_tol=1e-9; f.kernel(); C=np.zeros((m,5)); C[ao[3*i][2]:ao[3*i+2][3]]=f.mo_coeff[:,:5]; f0[(i,)]=C
    G=build([f0[s] for s in ones]); G=dict(zip(ones,G)); run(ones,lambda s:G[s],'ones')
    two=list(itertools.combinations(range(n),2)); g=lambda s:done[s][1]; run(two,lambda s:g(s[:1])+g(s[1:]),'twos',5e-6)
    three=[(0,)+t for t in itertools.combinations(range(1,n),2)] if not every else list(itertools.combinations(range(n),3)); base=lambda s:sum(g(t) for t in itertools.combinations(s,2))-(len(s)-2)*sum(g((i,)) for i in s); run(three,base,'threes',1.5e-5)
    run([tuple(range(n)),tuple(range(1,n))],base,'whole',1.5e-5); aux=q
    def second(s):          # RI second order of one set, all empty orbitals of the whole crowd's functions
        F=X.T@(hof(s)+done[s][1])@X; w_,u=np.linalg.eigh(F); no=5*len(s); nc=len(s); Co=X@u[:,nc:no]; Cv=X@u[:,no:]; eo=w_[nc:no]; ev=w_[no:]; o=Co.shape[1]; v=Cv.shape[1]; Bq=np.empty((o,v,aux)); b=max(8,min(200,int(8e8/8/(m*m))))
        for p in range(0,aux,b):
            y=lib.unpack_tril(L[p:p+b]); z=np.einsum('pmn,ni->ipm',y,Co,optimize=True); Bq[:,:,p:p+len(y)]=np.einsum('ipm,ma->iap',z,Cv,optimize=True)
        e=0.0; dv=ev[:,None]+ev[None]
        for i in range(o):
            for j in range(i+1):
                g=Bq[i]@Bq[j].T; e+=(1.0 if i==j else 2.0)*np.sum(g*(2.0*g-g.T)/(eo[i]+eo[j]-dv))
        return e
    e2nd={}
    for s in done: e2nd[s]=second(s)*KJ
    say('second order',round(time.time()-t0),'s'); E={s:v[0]*KJ for s,v in done.items()};
    all_,rest=tuple(range(n)),tuple(range(1,n))
    def account(E):
        e2={s:E[s]-E[s[:1]]-E[s[1:]] for s in two}; e3={s:E[s]-sum(E[(i,)] for i in s)-sum(e2[t] for t in itertools.combinations(s,2)) for s in three}
        return dict(past=E[all_]-E[rest]-E[(0,)]-sum(e2[(0,j)] for j in range(1,n))-sum(e3[(0,)+t] for t in itertools.combinations(range(1,n),2)),pairs=[round(e2[(0,j)],5) for j in range(1,n)],triples=round(sum(e3[(0,)+t] for t in itertools.combinations(range(1,n),2)),5),whole=round(E[all_]-sum(E[(i,)] for i in range(n)),5),rest=round(E[rest]-sum(E[(i,)] for i in rest),5),twos=round(sum(e2.values()),5))
    a,b=account(E),account(e2nd); b['past']=round(b['past'],5); return dict(**a,second=b,s=round(time.time()-t0,1))
if __name__=='__main__':
    L_=json.load(open(sys.argv[1])); K,N=int(sys.argv[3]),int(sys.argv[4]); have=set()
    if os.path.exists(sys.argv[2]): have={(r['i'],r['ln']) for r in map(json.loads,(l for l in open(sys.argv[2]) if l.strip().endswith('}')))}
    for r in L_[K::N]:
        for ln in r['ln']:
            if (r['i'],ln) in have: continue
            P=np.array(r['P']).reshape(-1,3,3); O=P[:,:1]; o=solve(O*np.exp(ln/3)+(P-O),lambda *a:print('  ',*a,flush=True)); o['past']=round(o['past'],5); o.update(i=r['i'],name=r['name'],ln=ln,n=len(P))
            with open(sys.argv[2],'a') as f: f.write(json.dumps(o)+'\n')
            print(r['i'],r['name'],ln,'past triples',o['past'],'second order adds',o['second']['past'],o['s'],'s',flush=True)
