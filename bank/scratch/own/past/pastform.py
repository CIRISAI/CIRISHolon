# the part past second order less the far third, learnt: a few physical columns and a smooth function of the 27 distances between waters that dies away with the middle side; folds of whole draws
import json,sys,itertools,numpy as np
from scipy.linalg import cho_factor,cho_solve
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; B0=0.529177210903; C9=319.49477306649965*2625.499639479163
W1=np.array([1.0,0.7,0.7]); W9=np.outer(np.tile(W1,3),np.tile(W1,3)); IU=[(i,j) for i in range(9) for j in range(i+1,9) if i//3!=j//3]; ia=np.array([i for i,j in IU]); ja=np.array([j for i,j in IU]); WW=W9[ia,ja]
PM=[]
for m in itertools.permutations(range(3)):
    for h in itertools.product((0,1),repeat=3):
        o=[]
        for k in range(3): b=3*m[k]; o+=[b,b+1,b+2] if h[k]==0 else [b,b+2,b+1]
        PM.append(np.array(o))
NAMES=['atm','bend','near','wide','dd','aa','da','o2','o3','dd2','aa2','da2','o2s','o3s']
def cols(C):
    out=[]
    for c in C: a=c['atm'][0]*C9-c['far']; q=c['con']; o=c['ox']; out.append([a,c['bend'],c['near'],c['wide'],q[0],q[1],q[2],o[0],o[1],q[3],q[4],q[5],o[2],o[3]])
    return np.array(out)
class X:   # places: bohr
    def __init__(s,x,C,lam=1.6):
        A=np.array(x).reshape(len(x),9,3)*B0; d=np.linalg.norm(A[:,:,None]-A[:,None],axis=-1); s.f=np.exp(-(d-3.0)/lam); o=np.sort(np.stack([d[:,0,3],d[:,0,6],d[:,3,6]],1),1); s.s=o; s.env=np.exp(-np.maximum(0,o[:,1]-3.5)/0.7)*np.exp(-np.maximum(0,o[:,2]-6.0)/1.5); s.c=cols(C); s.far=np.array([c['far'] for c in C])
    def take(s,k): t=object.__new__(X); t.f=s.f[k]; t.s=s.s[k]; t.env=s.env[k]; t.c=s.c[k]; t.far=s.far[k]; return t
def kern(a,b,sig):
    F=a.f[:,ia,ja]*WW; n2=(F**2).sum(1)[:,None]; K=0
    for p in PM: G=b.f[:,p][:,:,p][:,ia,ja]*WW; K=K+np.exp(-np.maximum(n2+(G**2).sum(1)[None]-2*F@G.T,0)/(2*sig*sig))
    return K/len(PM)*a.env[:,None]*b.env[None]
class Form:
    def __init__(s,tr,y,use,sig,amp,noise,prior=0.03):
        s.tr,s.use,s.sig,s.amp=tr,use,sig,amp; u=[NAMES.index(n) for n in use]; s.u=u; s.q=prior/np.maximum(np.sqrt((tr.c[:,u]**2).mean(0)),1e-9); L=tr.c[:,u]*s.q; s.L=L; K=amp**2*kern(tr,tr,sig)+L@L.T+noise**2*np.eye(len(y)); s.a=cho_solve(cho_factor(K),y)
    def __call__(s,x,step=4000): return np.concatenate([s.amp**2*kern(x.take(slice(i,i+step)),s.tr,s.sig)@s.a+(x.c[i:i+step][:,s.u]*s.q)@(s.L.T@s.a) for i in range(0,len(x.s),step)])
def old():   # the 274 rows and the close-packed ones
    R=json.load(open(D+'deeprows.json')); C=json.load(open(D+'deeprows_cols.json')); k=[i for i,r in enumerate(R) if r['deep'] is not None]; return [R[i]['c'] for i in k],[C[i] for i in k],[R[i]['deep']-R[i]['far'] for i in k]
def close():
    P={}; 
    for a in (1,2,3,4):
        for r,c in zip(json.load(open(D+f'pubrows_{a}.json')),json.load(open(D+f'pubcols_{a}.json'))): P[r['i']]=(r['x'],c)
    s=[json.loads(l) for l in open(D+'close24.jsonl')]; s=[r for r in s if r['tier']=='c' and r['why']==0]; return [P[int(r['id'].split(':')[0])][0] for r in s],[P[int(r['id'].split(':')[0])][1] for r in s],[r['said'][3]-r['said'][1]-P[int(r['id'].split(':')[0])][1]['far'] for r in s]
if __name__=='__main__':
    x,c,y=old(); x2,c2,y2=close(); print(len(y),'old rows,',len(y2),'close-packed: less the far third',np.round(y2,3)); T=X(x+x2,c+c2); y=np.array(y+y2); n=len(y); rng=np.random.default_rng(1); f=rng.integers(0,10,n); print('nothing: rms %.4f'%(y**2).mean()**.5)
    for use in (['atm'],['atm','o2','o3'],['atm','bend','near','dd','aa','da','o2','o3'],NAMES):
        for sig in (0.35,0.6,1.0,1.8):
            for amp in (0.03,0.08):
                for noise in (0.004,0.01):
                    p=np.zeros(n)
                    for k in range(10): te=f==k; p[te]=Form(T.take(~te),y[~te],use,sig,amp,noise)(T.take(te))
                    r=y-p; m=np.arange(n)<274; print('%-34s sig %.2f amp %.2f noise %.3f: folds %.4f (old %.4f, mean %+.4f)'%('+'.join(use)[:34],sig,amp,noise,(r**2).mean()**.5,(r[m]**2).mean()**.5,r.mean()))
