# the bonded neighbour's pull along the bonded arm by the mean field and second order, in wider spaces, in the pair's functions and each in its own
import json,sys,time
from pyscf import gto,scf,lib,df
from pyscf.mp.dfmp2 import DFMP2
KJ=2625.499639479163; H=0.2265398977419864; BAS=sys.argv[1]
P={p['move']:p['x'] for p in json.load(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/water_runs/ice/springv/rings17.json'))['places'] if p['water']==0 and p['strain']==0}
lib.num_threads(4)
def e(x,real):
    n=len(x)//9; at=[(('' if w in real else 'ghost-')+('O' if a==0 else 'H'),tuple(x[9*w+3*a:9*w+3*a+3])) for w in range(n) for a in range(3)]
    m=gto.M(atom=at,unit='Bohr',basis={k:gto.basis.load(BAS,k.replace('ghost-','')) for k in {a[0] for a in at}},verbose=0,max_memory=6000)
    f=scf.RHF(m).density_fit(auxbasis=BAS+'-jkfit'); f.conv_tol=1e-11; f.kernel(); p=DFMP2(f,frozen=len(real)); p.with_df=df.DF(m,auxbasis=BAS+'-ri'); p.kernel(with_t2=False); return dict(hf=f.e_tot,mp2=f.e_tot+p.e_corr)
j=int(sys.argv[2]) if len(sys.argv)>2 else 2; cp={}; own={}; t=time.time()
for m in ('rest','arm1.-','arm1.+'):
    x=P[m][:9]+P[m][9*j:9*j+9]; a=e(x,[0,1]); b,c=e(x,[0]),e(x,[1]); d,g=e(x[:9],[0]),e(x[9:],[0])
    cp[m]={k:(a[k]-b[k]-c[k])*KJ for k in a}; own[m]={k:(a[k]-d[k]-g[k])*KJ for k in a}
for n,z in (('in the pair\'s functions',cp),('each in its own',own)):
    for k in ('hf','mp2'): print(BAS,n.ljust(24),k.ljust(4),'energy %8.3f  slope %7.2f  curve %7.2f'%(z['rest'][k],(z['arm1.+'][k]-z['arm1.-'][k])/(2*H),(z['arm1.+'][k]+z['arm1.-'][k]-2*z['rest'][k])/H**2))
print(round(time.time()-t),'s')
