# the sixteen pairs' pulls on water 0's arms and angle, second order, each pair in its own functions, in the seventeen's own mixed space; and what is left of the whole past pairs and triples
import json,sys,numpy as np
from concurrent.futures import ProcessPoolExecutor
KJ=2625.499639479163; H=0.2265398977419864; HT=0.2664712974193606; J='/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/water_runs/ice/springv/rings17.json'
PL={(p['water'],p['strain'],p['move']):p['x'] for p in json.load(open(J))['places']}
def e(a):
    from pyscf import gto,scf,lib,df
    from pyscf.mp.dfmp2 import DFMP2
    lib.num_threads(1); w,s,m,k=a; x=PL[w,s,m]; ws=[x[:9]]+([x[9*k:9*k+9]] if k else []); tag=['1','1' if k<5 else '2']
    at=[(('O' if i==0 else 'H')+tag[n],tuple(v[3*i:3*i+3])) for n,v in enumerate(ws) for i in range(3)]; bs={'O1':'aug-cc-pvdz','H1':'aug-cc-pvdz','O2':'aug-cc-pvdz','H2':'cc-pvdz'}; have={t for t,_ in at}
    mol=gto.M(atom=at,unit='Bohr',basis={q:b for q,b in bs.items() if q in have},verbose=0,max_memory=2000); f=scf.RHF(mol).density_fit(auxbasis='aug-cc-pvdz-jkfit'); f.conv_tol=1e-10; f.conv_tol_grad=1e-6; f.kernel(); p=DFMP2(f,frozen=len(ws)); p.with_df=df.DF(mol,auxbasis='aug-cc-pvdz-ri'); p.kernel(with_t2=False); return a,f.e_tot+p.e_corr
if __name__=='__main__':
    W=int(sys.argv[1]); S=[float(v) if float(v) else 0 for v in sys.argv[2].split(',')]; M=['rest','arm1.-','arm1.+','arm2.-','arm2.+','angle.-','angle.+']; L=[(W,s,m,k) for s in S for m in M for k in range(17)]
    with ProcessPoolExecutor(int(sys.argv[3])) as ex: E=dict(ex.map(e,L,chunksize=4))
    for s in S:
        z={m:sum(E[W,s,m,k]-E[W,s,m,0] for k in range(1,17))*KJ for m in M}; g=[(z[k+'.+']-z[k+'.-'])/(2*h) for k,h in (('arm1',H),('arm2',H),('angle',HT))]; c=[(z[k+'.+']+z[k+'.-']-2*z['rest'])/h**2 for k,h in (('arm1',H),('arm2',H),('angle',HT))]
        print(json.dumps(dict(water=W,strain=s,pairs=[round(float(v),3) for v in g+c])),flush=True)
