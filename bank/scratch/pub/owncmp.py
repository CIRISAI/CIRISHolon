# which form of the triples' own pull stands closer to the published solves of distorted triples: own6's or S4m's
import json,sys,numpy as np
P='/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/'; sys.path.insert(0,P); import read3 as r3
S={r['i']:r['p'] for k in (1,2) for r in json.load(open(P+f'own3_{k}.json'))}; q=np.array([S[i] for i in r3.i]); y=r3.pub-r3.rigid; x=r3.x
def words(p): return (p[:,:,:2]*x[:,:,:2]).sum((1,2)),(p[:,:,2]*x[:,:,2]).sum(1),0.5*(p[:,:,3:]*x**2).sum((1,2))
A,B=words(r3.p),words(q); s=r3.s
def fit(M,t):
    c,*_=np.linalg.lstsq(M,t,rcond=None); w=t-M@c; e=np.sqrt(np.diag(np.linalg.inv(M.T@M))*(w@w)/(len(t)-M.shape[1])); return c,e,w.std()
print('triples',len(y)); mid=s[:,1]
for lo,hi in ((0,2.7),(2.7,2.9),(2.9,3.2),(3.2,3.6),(3.6,4.0),(4.0,4.6),(4.6,5.6),(5.6,20)):
    m=(mid>=lo)&(mid<hi)&(s[:,0]>2.45)
    if m.sum()<60: continue
    o=np.ones(m.sum()); out=[]
    for nm,W in (('own6',A),('S4m',B)):
        c,e,l=fit(np.stack([o,W[0][m],W[1][m],W[2][m]],1),y[m]); out.append(f'{nm}: left {np.std(y[m]-W[0][m]-W[1][m]-W[2][m]):.4f} arms {c[1]:.3f}+-{e[1]:.3f} angle {c[2]:.3f}+-{e[2]:.3f} curves {c[3]:.2f}+-{e[3]:.2f}')
    d=B[0][m]-A[0][m]; c,e,l=fit(np.stack([o,A[0][m],A[1][m],A[2][m],d],1),y[m]); print(f'middle side {lo}-{hi}: {m.sum():5d}, linear {A[0][m].std():.3f} |',' | '.join(out),f'| step from own6 to S4m in the arms wanted {c[4]:.2f}+-{e[4]:.2f} (its size {d.std():.4f})')
ice=(s[:,0]>2.6)&(s[:,1]<3.05)&(s[:,2]>4.1)&(s[:,2]<4.9)
for kd in ('gives one, takes one','gives two','takes two'):
    m=ice&(r3.kind==kd); o=np.ones(m.sum()); d=B[0][m]-A[0][m]; c,e,l=fit(np.stack([o,A[0][m],A[1][m],A[2][m],d],1),y[m]); print('ice-like',kd,m.sum(),'left own6 %.4f S4m %.4f'%(np.std(y[m]-A[0][m]-A[1][m]-A[2][m]),np.std(y[m]-B[0][m]-B[1][m]-B[2][m])),f'step wanted {c[4]:.2f}+-{e[4]:.2f} (its size {d.std():.4f})')
