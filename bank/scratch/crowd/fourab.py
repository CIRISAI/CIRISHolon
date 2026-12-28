# bonded fours of ice at rest solved by the mean field and second order in aug-cc-pVDZ (pyscf, fitted integrals, every part in the four's own functions), beside the law's answer
# usage: fourab.py SHARE OF COUNT [volumes]
import json,sys,itertools,time,os,numpy as np
share,of,count=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); vols=[float(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else [1.0]; arg=sys.argv; sys.argv=['x']
src_=open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/four.py').read().split("if __name__!='x':")[0]; exec(src_)
from pyscf import gto,scf,mp,df,lib
from pyscf.mp import dfmp2
lib.num_threads(1)
r,side=load(1.0); O=r[:,0]; n=len(r); v=O[None]-O[:,None]; v[...,:2]-=side*np.round(v[...,:2]/side); R=np.linalg.norm(v,axis=-1); bond=(R<5.6)&(R>0)
top=np.abs(O[:,2]-np.median(O[:,2])); inner=set(np.argsort(top)[:240].tolist()); fours=set()
for b in inner:
    nb=np.where(bond[b])[0]
    for t in itertools.combinations(nb.tolist(),3): fours.add(('star',b,*t))
    for c in nb.tolist():
        if c<b and c in inner: continue
        for a in nb.tolist():
            if a==c: continue
            for e in np.where(bond[c])[0].tolist():
                if e!=b and e!=a: fours.add(('path',a,b,c,e))
L=sorted(fours); rng=np.random.default_rng(11); per={k:[x for x in L if x[0]==k] for k in('path','star')}; print('fours in the middle',{k:len(v_) for k,v_ in per.items()},'of',len(inner),'waters',file=sys.stderr)
pick=[]; 
for i in range(count): k='path' if i%4 else 'star'; pick.append(per[k][rng.integers(len(per[k]))])
def gives(i,j,rr,s_): h=rr[i,1:]; d_=O_im(rr,i,j,s_)-h; return bool((np.linalg.norm(d_,axis=1)<4.4).any())
def O_im(rr,i,j,s_): x=rr[j,0]-rr[i,0]; x=x.copy(); x[:2]-=s_*np.round(x[:2]/s_); return rr[i,0]+x
out=open(D+f'fourab_{share}of{of}.jsonl','a')
for i,p in enumerate(pick):
    if i%of!=share: continue
    kind,*w=p
    for vol in vols:
        t0=time.time(); rr,s_=load(vol); base=rr[w[1] if kind=='path' else w[0],0]; P=[]
        for k in w: x=rr[k,0]-base; sh=np.zeros(3); sh[:2]=-s_*np.round(x[:2]/s_); P.append(rr[k]+sh-base)
        P=np.array(P); ways=''.join('>' if gives(w[a],w[b],rr,s_) else '<' for a,b in (((0,1),(1,2),(2,3)) if kind=='path' else ((0,1),(0,2),(0,3))))
        atoms=[(('O','H','H')[k%3],tuple(P[k//3,k%3])) for k in range(12)]; full=gto.M(atom=atoms,unit='Bohr',basis='aug-cc-pvdz',verbose=0); cj=df.incore.cholesky_eri(full,auxbasis='aug-cc-pvdz-jkfit'); cr=df.incore.cholesky_eri(full,auxbasis='aug-cc-pvdz-ri'); e={}
        for m in range(1,5):
            for S_ in itertools.combinations(range(4),m):
                g=gto.M(atom=[(a if k//3 in S_ else 'X-'+a,x) for k,(a,x) in enumerate(atoms)],unit='Bohr',basis='aug-cc-pvdz',verbose=0); f=scf.RHF(g).density_fit(auxbasis='aug-cc-pvdz-jkfit'); f.with_df._cderi=cj; f.conv_tol=1e-11; f.max_cycle=100; f.kernel()
                q=dfmp2.DFMP2(f,frozen=m); q.with_df=df.DF(g,auxbasis='aug-cc-pvdz-ri'); q.with_df._cderi=cr; q.kernel(); e[S_]=np.array([f.e_tot,f.e_tot+q.e_corr])*KJ
        two={S_:e[S_]-e[S_[:1]]-e[S_[1:]] for S_ in itertools.combinations(range(4),2)}; three={S_:e[S_]-sum(e[(a,)] for a in S_)-sum(two[c] for c in itertools.combinations(S_,2)) for S_ in itertools.combinations(range(4),3)}
        f4=e[(0,1,2,3)]-sum(e[(a,)] for a in range(4))-sum(two.values())-sum(three.values()); law=float(past3(P[None])[0]); whole=float(past3(P[None],0)[0]); l3={S_:float((energy_sets(P[None][:,list(S_)])-sum(energy_sets(P[None][:,list(c)]) for c in itertools.combinations(S_,2)))[0]) for S_ in three}
        rec=dict(i=i,kind=kind,ways=ways,vol=vol,four=[float(x) for x in f4],law=law,whole=whole,three=[[float(x) for x in three[k]]+[l3[k]] for k in three],s=round(time.time()-t0)); out.write(json.dumps(rec)+'\n'); out.flush(); print(rec['i'],kind,ways,vol,'solved',f4.round(3),'law %.3f whole %.3f'%(law,whole),rec['s'],'s',flush=True)
