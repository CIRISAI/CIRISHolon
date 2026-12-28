# what two neighbours together pull on arm 1 of water 0 past what each pulls alone, second order and mean field, each cluster in its own functions, by the space
import json,sys,time
from pyscf import gto,scf,lib,df
from pyscf.mp.dfmp2 import DFMP2
KJ=2625.499639479163; H=0.2265398977419864; BAS=sys.argv[1]; J,K=[int(a) for a in sys.argv[2].split(',')]; lib.num_threads(int(sys.argv[3]))
P={p['move']:p['x'] for p in json.load(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/water_runs/ice/springv/rings17.json'))['places'] if p['water']==0 and p['strain']==0}
def e(ws):
    at=[('O' if a==0 else 'H',tuple(w[3*a:3*a+3])) for w in ws for a in range(3)]
    m=gto.M(atom=at,unit='Bohr',basis=BAS,verbose=0,max_memory=4000)
    f=scf.RHF(m).density_fit(auxbasis=BAS+'-jkfit'); f.conv_tol=1e-11; f.kernel(); p=DFMP2(f,frozen=len(ws)); p.with_df=df.DF(m,auxbasis=BAS+'-ri'); p.kernel(with_t2=False); return dict(hf=f.e_tot,mp2=f.e_tot+p.e_corr)
t=time.time(); z={}
for m in ('rest','arm1.-','arm1.+'):
    w,a,b=P[m][:9],P[m][9*J:9*J+9],P[m][9*K:9*K+9]; q=[e(s) for s in ([w,a,b],[w,a],[w,b],[w])]; z[m]={k:(q[0][k]-q[1][k]-q[2][k]+q[3][k])*KJ for k in q[0]}
for k in ('hf','mp2'): print(BAS,(J,K),k.ljust(4),'slope %7.2f  curve %7.2f'%((z['arm1.+'][k]-z['arm1.-'][k])/(2*H),(z['arm1.+'][k]+z['arm1.-'][k]-2*z['rest'][k])/H**2),round(time.time()-t),'s')
