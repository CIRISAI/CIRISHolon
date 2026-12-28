# the carrying line formed on whole quivering slabs through the law's own map, slab by slab, with the line of the lists as its start
import sys,json,glob,numpy as np
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/quiver/crowd3.py').read().split("\nif __name__")[0])
def rows(p):
    r=H(p,'rigid'); P={l:H(p,l) for l in ('partP','partB9','partO9')}; W={}; D={}
    for l in open(Q+f'wholeq_{p}.jsonl'): d=json.loads(l); W.setdefault(d['f'],{})[d['ln']]=d['W']
    for g in glob.glob(K+f'old9/w9_{p}_*.jsonl'):
        for l in open(g): d=json.loads(l); D.setdefault(d['f'],{}).setdefault(d['w'],{})[d['ln']]=d
    out=[]
    for k in sorted(k for k in W if -0.005 in W[k] and 0.005 in W[k]):
        z=[x for x in D[k].values() if len(x)==2]; dl=np.array([[(x[-0.005]['L9']-x[-0.005]['L6']+x[0.005]['L9']-x[0.005]['L6'])/2,(x[0.005]['L9']-x[0.005]['L6']-x[-0.005]['L9']+x[-0.005]['L6'])/0.03] for x in z]).mean(0)
        w=np.array([(W[k][-0.005]+W[k][0.005])/2,(W[k][0.005]-W[k][-0.005])/0.03]); q=np.array([[P[l][k][c]-r[k][c] for c in ('e','slope')] for l in ('partP','partB9','partO9')])
        out.append((k,np.r_[1,q[:,0]],np.r_[0,q[:,1]],w[0]+dl[0]+REST[0]+q[:,0]@REST[1:],w[1]+dl[1]+q[:,1]@REST[1:]))
    return out
A,b,s,tag=[],[],[],[]
for p in PH:
    for k,xe,xs,ye,ys in rows(p): A+=[xe,xs]; b+=[ye,ys]; s+=[0.024,0.15]; tag+=[(p,0),(p,1)]
A=np.array(A); b=np.array(b); s=np.array(s); tag=np.array([PH.index(p)*2+j for p,j in tag])
def show(t,c): res=b-A@c; print('%-34s'%t,c.round(4),'| leaves ice %.3f|%.2f liquid %.3f|%.2f'%tuple(res[tag==j].mean() for j in range(4)),'| chi2 %.1f of %d'%(((res/s)**2).sum(),len(b)))
show('the lists line',LINE)
for tight in (1e6,1.0,0.3,0.2,0.1):
    Dg=np.array([0.1 if tight<1e5 else 1e6]+[tight*x for x in LINE[1:]]); G=np.vstack([A/s[:,None],np.diag(1/Dg)]); y=np.r_[(b-A@LINE)/s,np.zeros(4)]; d=np.linalg.lstsq(G,y,rcond=None)[0]; cov=np.linalg.inv(G.T@G); show('free by %.4g'%tight,LINE+d); print('   +-',np.sqrt(np.diag(cov)).round(3))
json.dump((LINE).tolist(),open('/dev/null','w'))
