# is the pull on the arms right? the published energies beside the rigid part, regressed on S4r's slope and curve terms
import sys,numpy as np
sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/pub')
import importlib.util
def load(n):
    s=importlib.util.spec_from_file_location(n,f'/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/{n}.py'); m=importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
r2=load('read2'); np.set_printoptions(precision=3,suppress=True)
def fit(A,y,names,tag):
    c,res,_,_=np.linalg.lstsq(A,y,rcond=None); w=y-A@c; s2=(w@w)/(len(y)-A.shape[1]); e=np.sqrt(np.diag(np.linalg.inv(A.T@A))*s2)
    print(f'{tag:34s} n {len(y):5d} sd left {w.std():.3f} |',' '.join(f'{n} {a:.3f}+-{b:.3f}' for n,a,b in zip(names,c,e)))
R=r2.R; y=r2.pub-r2.rigid
# per pair: the bonded arm's slope term, the other arms' slope terms, the angles', the curves'
b=np.argmin(r2.A,1); w=b//2; a=b%2; n=np.arange(len(R)); L=r2.p[:,:,:3]*r2.x; Q=0.5*r2.p[:,:,3:]*r2.x**2
bl=L[n,w,a]; ol=L[:,:,:2].sum((1,2))-bl; an=L[:,:,2].sum(1); bq=Q[n,w,a]; oq=Q.sum((1,2))-bq; xb=r2.x[n,w,a]
for lo,hi in ((2.55,2.7),(2.7,2.8),(2.8,2.9),(2.9,3.0),(3.0,3.2),(3.2,3.6)):
    m=(r2.lowest<20)&(R>=lo)&(R<hi)
    base=[np.ones(m.sum()),R[m]-R[m].mean(),(R[m]-R[m].mean())**2]
    fit(np.stack(base+[bl[m],ol[m],an[m],bq[m]+oq[m]],1),y[m],['one','R','RR','bonded arm','other arms','angles','curves'],f'bonded {lo}-{hi}, x sd {xb[m].std():.3f}, slope {r2.p[n,w,a][m].mean():.1f}')
r3=load('read3'); y=r3.pub-r3.rigid; ice=(r3.s[:,0]>2.6)&(r3.s[:,1]<3.05)&(r3.s[:,2]>4.1)&(r3.s[:,2]<4.9)
L=r3.p[:,:,:3]*r3.x; Q=0.5*r3.p[:,:,3:]*r3.x**2
for kd in ('gives one, takes one','gives two','takes two'):
    m=ice&(r3.kind==kd); fit(np.stack([np.ones(m.sum()),L[m][:,:,:2].sum((1,2)),L[m][:,:,2].sum(1),Q[m].sum((1,2))],1),y[m],['one','arms','angles','curves'],'ice-like '+kd)
m=ice; fit(np.stack([np.ones(m.sum()),L[m][:,:,:2].sum((1,2)),L[m][:,:,2].sum(1),Q[m].sum((1,2))],1),y[m],['one','arms','angles','curves'],'ice-like, all')
m=~ice&(r3.s[:,0]>2.6); fit(np.stack([np.ones(m.sum()),L[m][:,:,:2].sum((1,2)),L[m][:,:,2].sum(1),Q[m].sum((1,2))],1),y[m],['one','arms','angles','curves'],'all the others')
