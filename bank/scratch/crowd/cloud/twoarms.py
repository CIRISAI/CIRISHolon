# two waters' arms moved together: K_ab = d2E/da db between arm a of water A and arm b of water B, second order in aug-cc-pVDZ, the pair alone (its own functions), kJ/mol a bohr squared; pairs of ice at rest
import json,sys,time,numpy as np
from pyscf import gto,scf,lib,df
from pyscf.mp.dfmp2 import DFMP2
KJ=2625.499639479163; h=0.12; BAS='aug-cc-pvdz'; lib.num_threads(1); S=float(sys.argv[2]) if len(sys.argv)>2 else 0.0
P={p['strain']:p['x'] for p in json.load(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/water_runs/ice/springv/rings17.json'))['places'] if p['water']==0 and p['move']=='rest'}[S]
W=[np.array(P[9*k:9*k+9]).reshape(3,3) for k in range(17)]
def st(w,a,d):
    v=w.copy(); u=v[1+a]-v[0]; v[1+a]=v[0]+u*(1+d/np.linalg.norm(u)); return v
def e(ws):
    at=[('O' if a==0 else 'H',tuple(w[a])) for w in ws for a in range(3)]
    m=gto.M(atom=at,unit='Bohr',basis=BAS,verbose=0,max_memory=3000)
    f=scf.RHF(m).density_fit(auxbasis=BAS+'-jkfit'); f.conv_tol=1e-11; f.kernel(); p=DFMP2(f,frozen=len(ws)); p.with_df=df.DF(m,auxbasis=BAS+'-ri'); p.kernel(with_t2=False); return np.array([f.e_tot,f.e_tot+p.e_corr])
A,B=[int(x) for x in sys.argv[1].split(',')]; t=time.time(); out=[]
for a in (0,1):
    for b in (0,1):
        q={(s,r):e([st(W[A],a,s*h),st(W[B],b,r*h)]) for s in (1,-1) for r in (1,-1)}; k=(q[1,1]-q[1,-1]-q[-1,1]+q[-1,-1])/(4*h*h)*KJ; out.append(k)
print(A,B,'strain',S,'O-O %.3f A'%(np.linalg.norm(W[A][0]-W[B][0])*0.529177210903),' K(arm a, arm b): mean field',[round(float(k[0]),1) for k in out],' second order',[round(float(k[1]),1) for k in out],round(time.time()-t),'s',flush=True)
