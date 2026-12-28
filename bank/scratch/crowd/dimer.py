# the pull of one neighbour on the giver's arm against the oxygens' distance, by second order and CCSD(T) in aug-cc-pVDZ (pyscf), a straight bond; e(both, arm moved) less at rest, less the lone water's same move
import sys,json,numpy as np
from pyscf import gto,scf,mp,cc,lib
lib.num_threads(1)
B0=0.529177210903; KJ=2625.499639; arm,s,c=1.826444257670242,0.78766998466527,0.6160973910490234; h=0.2265398977419864; half=np.arctan2(s,c)
basis=sys.argv[1]; Rs=[float(x) for x in sys.argv[2].split(',')]; do=sys.argv[3] if len(sys.argv)>3 else 'mp2'
def water(a1,a2): return np.array([[0,0,0],[a1*np.sin(half),0,a1*np.cos(half)],[-a2*np.sin(half),0,a2*np.cos(half)]])
def rot(ax,t):
    k=np.array(ax,float); k/=np.linalg.norm(k); K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]); return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def pair(R,a1):       # the giver's first arm lies along the line to the other oxygen; the taker's bisector stands 55 degrees off that line
    G=water(a1,arm); u=np.array([np.sin(half),0,np.cos(half)]); O=u*R/B0; T=water(arm,arm); z=rot([0,1,0],np.pi*0+half+np.radians(55.0))   # turn the taker's axis z to stand 55 degrees past the line
    M=rot([0,1,0],half+np.radians(55.0)); Q=rot([0,0,1],np.pi/2); return G,(M@Q@T.T).T+O
def E(at,ghost=()):
    m=gto.M(atom=[(('X-' if i in ghost else '')+('O' if i%3==0 else 'H'),tuple(x)) for i,x in enumerate(at)],unit='Bohr',basis=basis,verbose=0)
    f=scf.RHF(m); f.conv_tol=1e-11; f.kernel(); p=mp.MP2(f,frozen=(sum(1 for i in range(len(at)) if i%3==0 and i not in ghost))).run(); e=[f.e_tot,p.e_tot]
    if do=='ccsdt': q=cc.CCSD(f,frozen=(sum(1 for i in range(len(at)) if i%3==0 and i not in ghost))); q.conv_tol=1e-9; q.kernel(); e.append(q.e_tot+q.ccsd_t())
    return np.array(e)
for R in Rs:
    e=[]
    for d in (-h,0,h):
        G,T=pair(R,arm+d); at=np.vstack([G,T]); e.append(E(at)-E(at,ghost=(3,4,5))-E(at,ghost=(0,1,2)))
    e=np.array(e)*KJ; print(json.dumps(dict(R=R,basis=basis,e=e[1].round(3).tolist(),g=((e[2]-e[0])/(2*h)).round(3).tolist(),c=((e[2]+e[0]-2*e[1])/h**2).round(3).tolist())),flush=True)
