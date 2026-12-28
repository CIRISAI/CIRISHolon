# the bonded neighbour's pull along the bonded arm by the mean field, second order and CCSD(T), each part in the pair's functions
# usage: step3.py PLACES.json OUT.jsonl WATER STRAIN NEIGHBOUR ARM BASIS [threads]    slopes and curves, kJ/mol and bohr, one line
import json,sys,time
from pyscf import gto,scf,cc,lib
KJ=2625.499639479163; H=0.2265398977419864; W,S,J,ARM,BAS=int(sys.argv[3]),float(sys.argv[4]),int(sys.argv[5]),sys.argv[6],sys.argv[7]; lib.num_threads(int(sys.argv[8]) if len(sys.argv)>8 else 4)
P={p['move']:p['x'] for p in json.load(open(sys.argv[1]))['places'] if p['water']==W and p['strain']==S}
def e(x,real):
    n=len(x)//9; at=[(('' if w in real else 'ghost-')+('O' if a==0 else 'H'),tuple(x[9*w+3*a:9*w+3*a+3])) for w in range(n) for a in range(3)]
    m=gto.M(atom=at,unit='Bohr',basis={k:gto.basis.load(BAS,k.replace('ghost-','')) for k in {a[0] for a in at}},verbose=0,max_memory=11000)
    f=scf.RHF(m); f.conv_tol=1e-11; f.kernel(); c=cc.CCSD(f,frozen=len(real)); c.conv_tol=1e-8; c.kernel(); t=c.ccsd_t(); return dict(hf=f.e_tot,mp2=f.e_tot+c.emp2,cc=f.e_tot+c.e_corr,cct=f.e_tot+c.e_corr+t)
t=time.time(); z={}
for m in ('rest',ARM+'.-',ARM+'.+'):
    x=P[m][:9]+P[m][9*J:9*J+9]; a,b,c=e(x,[0,1]),e(x,[0]),e(x,[1]); z[m]={k:(a[k]-b[k]-c[k])*KJ for k in a}; print(m,round(time.time()-t),flush=True)
r={k:[z['rest'][k],(z[ARM+'.+'][k]-z[ARM+'.-'][k])/(2*H),(z[ARM+'.+'][k]+z[ARM+'.-'][k]-2*z['rest'][k])/H**2] for k in z['rest']}
with open(sys.argv[2],'a') as f: f.write(json.dumps(dict(water=W,strain=S,neighbour=J,arm=ARM,basis=BAS,**r,s=round(time.time()-t)))+'\n')
print(json.dumps(r))
