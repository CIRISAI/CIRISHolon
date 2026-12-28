# the triples' own pull on the arms of one water, solved: second order in aug-cc-pVDZ, each cluster in its own functions
# usage: ownsum.py PLACES.json OWN.json OUT.jsonl WATER STRAIN KIND K N [arm1|all]    the K-th of every N triples of the KIND of OWN.json; 1 thread
import json,sys,time,os
from pyscf import gto,scf,lib,df
from pyscf.mp.dfmp2 import DFMP2
KJ=2625.499639479163; H=0.2265398977419864; HT=0.2664712974193606; BAS='aug-cc-pvdz'; lib.num_threads(1)
W,S,KIND,A,N=int(sys.argv[4]),float(sys.argv[5]),sys.argv[6],int(sys.argv[7]),int(sys.argv[8]); one=len(sys.argv)>9 and sys.argv[9]=='arm1'
P={p['move']:p['x'] for p in json.load(open(sys.argv[1]))['places'] if p['water']==W and p['strain']==S}
def e(ws):
    at=[('O' if a==0 else 'H',tuple(w[3*a:3*a+3])) for w in ws for a in range(3)]
    m=gto.M(atom=at,unit='Bohr',basis=BAS,verbose=0,max_memory=3000)
    f=scf.RHF(m).density_fit(auxbasis=BAS+'-jkfit'); f.conv_tol=1e-10; f.kernel(); p=DFMP2(f,frozen=len(ws)); p.with_df=df.DF(m,auxbasis=BAS+'-ri'); p.kernel(with_t2=False); return f.e_tot+p.e_corr
moves=['rest','arm1.-','arm1.+']+([] if one else ['arm2.-','arm2.+','angle.-','angle.+']); lone={m:e([P[m][:9]]) for m in moves}; pair={}
for r in [q for q in json.load(open(sys.argv[2])) if KIND=='any' or q['kind']==KIND][A::N]:
    t=time.time(); z={}
    for m in moves:
        w=P[m][:9]; b=[P[m][9*i:9*i+9] for i in (r['j'],r['k'])]
        for i,v in zip((r['j'],r['k']),b):
            if (m,i) not in pair: pair[m,i]=e([w,v])
        z[m]=(e([w]+b)-pair[m,r['j']]-pair[m,r['k']]+lone[m])*KJ
    g=[]; c=[]
    for k,h in ((('arm1',H),) if one else (('arm1',H),('arm2',H),('angle',HT))): g.append((z[k+'.+']-z[k+'.-'])/(2*h)); c.append((z[k+'.+']+z[k+'.-']-2*z['rest'])/h**2)
    with open(sys.argv[3],'a') as f: f.write(json.dumps(dict(water=W,strain=S,j=r['j'],k=r['k'],kind=r['kind'],solved=g+c,form=r['o'],s=round(time.time()-t,1)))+'\n')
