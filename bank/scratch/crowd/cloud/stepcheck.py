# the bonded neighbour's pull along the bonded arm, by second order and by CCSD(T), in the pair's functions and each in its own: aug-cc-pVDZ (or argv[1])
import json,sys,time; BAS=sys.argv[1] if len(sys.argv)>1 else 'aug-cc-pvdz'
from pyscf import gto,scf,cc,mp,lib
KJ=2625.499639479163; H=0.2265398977419864
P={p['move']:p['x'] for p in json.load(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/water_runs/ice/springv/rings17.json'))['places'] if p['water']==0 and p['strain']==0}
lib.num_threads(4)
def e(x,real,all_=2):
    n=len(x)//9; at=[(('' if w in real else 'ghost-')+('O' if a==0 else 'H'),tuple(x[9*w+3*a:9*w+3*a+3])) for w in range(n) for a in range(3)]
    m=gto.M(atom=at,unit='Bohr',basis={k:gto.basis.load(BAS,k.replace('ghost-','')) for k in {a[0] for a in at}},verbose=0,max_memory=6000)
    f=scf.RHF(m); f.conv_tol=1e-11; f.kernel(); c=cc.CCSD(f,frozen=len(real)); c.conv_tol=1e-8; c.kernel(); t=c.ccsd_t(); return dict(hf=f.e_tot,mp2=f.e_tot+c.emp2,cc=f.e_tot+c.e_corr,cct=f.e_tot+c.e_corr+t)
j=2; cp={}; own={}
for m in ('rest','arm1.-','arm1.+'):
    t=time.time(); x=P[m][:9]+P[m][9*j:9*j+9]; a=e(x,[0,1]); b,c=e(x,[0]),e(x,[1]); d,g=e(x[:9],[0]),e(x[9:],[0])
    cp[m]={k:(a[k]-b[k]-c[k])*KJ for k in a}; own[m]={k:(a[k]-d[k]-g[k])*KJ for k in a}; print(m,round(time.time()-t),flush=True)
for n,z in (('in the pair\'s functions',cp),('each in its own',own)):
    print(BAS,n); 
    for k in ('hf','mp2','cc','cct'): print('  ',k.ljust(4),'energy %8.3f  slope %7.2f  curve %7.2f'%(z['rest'][k],(z['arm1.+'][k]-z['arm1.-'][k])/(2*H),(z['arm1.+'][k]+z['arm1.-'][k]-2*z['rest'][k])/H**2))
