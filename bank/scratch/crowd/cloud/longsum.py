# what the neighbours' longer arms add to the pull on one water's arms and angle, by pairs and by triples: second order in aug-cc-pVDZ, each cluster in its own functions
# usage: longsum.py PLACES.json OUT.jsonl WATER STRAIN DELTA PROCESSES     DELTA bohr on both arms of every neighbour; 16 pairs at rest and longer, 120 triples longer (their rest ones stand in own_solved.jsonl)
import json,sys,time,itertools
from concurrent.futures import ProcessPoolExecutor
KJ=2625.499639479163; H=0.2265398977419864; HT=0.2664712974193606; BAS='aug-cc-pvdz'; MOVES=['rest','arm1.-','arm1.+','arm2.-','arm2.+','angle.-','angle.+']
W,S,DEL,NP=int(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5]),int(sys.argv[6]); P={p['move']:p['x'] for p in json.load(open(sys.argv[1]))['places'] if p['water']==W and p['strain']==S}
def longer(w,d):
    o=w[:3]; out=list(o)
    for a in (1,2): u=[w[3*a+i]-o[i] for i in range(3)]; r=sum(x*x for x in u)**.5; out+=[o[i]+u[i]*(1+d/r) for i in range(3)]
    return out
def e(ws):
    from pyscf import gto,scf,df
    from pyscf.mp.dfmp2 import DFMP2
    at=[('O' if a==0 else 'H',tuple(w[3*a:3*a+3])) for w in ws for a in range(3)]
    m=gto.M(atom=at,unit='Bohr',basis=BAS,verbose=0,max_memory=3000); f=scf.RHF(m).density_fit(auxbasis=BAS+'-jkfit'); f.conv_tol=1e-10; f.kernel(); p=DFMP2(f,frozen=len(ws)); p.with_df=df.DF(m,auxbasis=BAS+'-ri'); p.kernel(with_t2=False); return f.e_tot,f.e_tot+p.e_corr
def job(a):
    from pyscf import lib
    lib.num_threads(1); m,ks,d=a; w=P[m]; return a,e([w[:9]]+[longer(w[9*k:9*k+9],d) if d else w[9*k:9*k+9] for k in ks])
def six(z): return [(z['arm1.+']-z['arm1.-'])/(2*H),(z['arm2.+']-z['arm2.-'])/(2*H),(z['angle.+']-z['angle.-'])/(2*HT),(z['arm1.+']+z['arm1.-']-2*z['rest'])/H**2,(z['arm2.+']+z['arm2.-']-2*z['rest'])/H**2,(z['angle.+']+z['angle.-']-2*z['rest'])/HT**2]
if __name__=='__main__':
    t=time.time(); T=list(itertools.combinations(range(1,17),2)); A=[(m,(),0.0) for m in MOVES]+[(m,(k,),d) for k in range(1,17) for d in (0.0,DEL) for m in MOVES]+[(m,jk,DEL) for jk in T for m in MOVES]
    with ProcessPoolExecutor(NP) as ex: E=dict(ex.map(job,A,chunksize=7))
    with open(sys.argv[2],'a') as f:
        for k in range(1,17):
            for d in (0.0,DEL):
                r=[six({m:(E[m,(k,),d][o]-E[m,(),0.0][o])*KJ for m in MOVES}) for o in (0,1)]; f.write(json.dumps(dict(water=W,strain=S,set=[k],longer=d,mean=r[0],second=r[1]))+'\n')
        for jk in T:
            r=[six({m:(E[m,jk,DEL][o]-E[m,jk[:1],DEL][o]-E[m,jk[1:],DEL][o]+E[m,(),0.0][o])*KJ for m in MOVES}) for o in (0,1)]; f.write(json.dumps(dict(water=W,strain=S,set=list(jk),longer=DEL,mean=r[0],second=r[1]))+'\n')
    print('water',W,'strain',S,len(A),'solves',round(time.time()-t),'s')
