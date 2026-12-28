# the same cross slope with the others standing by: arm 1 of water 0 against both arms of its acceptor 2, among a list of waters; mean field and second order
import json,sys,time,numpy as np
from pyscf import gto,scf,lib,df
from pyscf.mp.dfmp2 import DFMP2
KJ=2625.499639479163; h=0.12; lib.num_threads(4); near=[int(k) for k in sys.argv[1].split(',')]
P={p['strain']:p['x'] for p in json.load(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/water_runs/ice/springv/rings17.json'))['places'] if p['water']==0 and p['move']=='rest'}[float(sys.argv[2]) if len(sys.argv)>2 else 0.0]
W=[np.array(P[9*k:9*k+9]).reshape(3,3) for k in range(17)]
def st(w,arms,d):
    v=w.copy()
    for a in arms: u=w[1+a]-w[0]; v[1+a]=w[0]+u*(1+d/np.linalg.norm(u))
    return v
dm=None
def e(ws):
    global dm
    at=[(('O' if a==0 else 'H')+('1' if i<2 else '2'),tuple(w[a])) for i,w in enumerate(ws) for a in range(3)]
    m=gto.M(atom=at,unit='Bohr',basis={'O1':'aug-cc-pvdz','H1':'aug-cc-pvdz','O2':'aug-cc-pvdz','H2':'cc-pvdz'} if len(ws)>2 else 'aug-cc-pvdz',verbose=0,max_memory=7000)
    f=scf.RHF(m).density_fit(auxbasis='aug-cc-pvdz-jkfit'); f.conv_tol=1e-10; f.kernel(dm0=dm); dm=f.make_rdm1(); p=DFMP2(f,frozen=len(ws)); p.with_df=df.DF(m,auxbasis='aug-cc-pvdz-ri'); p.kernel(with_t2=False); return np.array([f.e_tot,f.e_tot+p.e_corr])
t=time.time(); q={(s,r):e([st(W[0],[0],s*h),st(W[2],[0,1],r*h)]+[W[k] for k in near]) for s in (1,-1) for r in (1,-1)}; k=(q[1,1]-q[1,-1]-q[-1,1]+q[-1,-1])/(4*h*h)*KJ
print('strain',sys.argv[2] if len(sys.argv)>2 else 0,'waters 0, 2 and',near,': K of arm 1 of 0 against both arms of 2: mean field %.1f second order %.1f'%tuple(k),round(time.time()-t),'s',flush=True)
