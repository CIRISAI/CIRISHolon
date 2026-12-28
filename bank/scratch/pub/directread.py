# the published pairs far from rest beside the kernel's own solves of the same shapes, and both beside the formed law with its pulls
import json,glob,numpy as np
P='/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/'; L=json.load(open(P+'direct_list.json')); z=np.load(P+'direct_parts.npz'); D={r['i']:r for f in glob.glob(P+'gotdirect/direct_*.jsonl') for r in map(json.loads,open(f))}
k=np.array([n for n,r in enumerate(L) if r['i'] in D and D[r['i']]['why']==0]); print(len(D),'solved,',sum(r['why']!=0 for r in D.values()),'refused')
sol=np.array([D[L[n]['i']]['limit']+D[L[n]['i']]['step'][0] for n in k]); ways=np.array([D[L[n]['i']]['step'][1]-D[L[n]['i']]['step'][2] for n in k]); q={a:z[a][k] for a in z.files}
form=q['rigid']+q['bonded']+q['others']+q['giver']+q['taker']+q['curves']
def fit(y,nm,cols):
    A=np.stack([np.ones(len(k)),q['R']-q['R'].mean(),(q['R']-q['R'].mean())**2]+[q[c] for c in cols],1); c,_,_,_=np.linalg.lstsq(A,y,rcond=None); w=y-A@c; e=np.sqrt(np.diag(np.linalg.inv(A.T@A))*(w@w)/(len(y)-A.shape[1])); print('  %-34s mean %+.3f sd %.3f | left %.3f |'%(nm,y.mean(),y.std(),w.std()),' '.join('%s %+.3f+-%.3f'%(a,b,d) for a,b,d in zip(cols,c[3:],e[3:])))
C=['bonded','others','giver','taker','curves']; print('kJ/mol; a strength is what is missing of that part'); fit(q['pub']-sol,'published less solved',C); fit(sol-form,'solved less formed',C); fit(q['pub']-form,'published less formed',C); print('  the two ways of the step part by %.3f in the mean (sd %.3f)'%(ways.mean(),ways.std()))
# the crosses: the bonded arm's stretch by the two bends, and the others
import importlib.util,contextlib,io,sys
sys.argv=sys.argv[:1]
with contextlib.redirect_stdout(io.StringIO()):
    s=importlib.util.spec_from_file_location('read2',P+'read2.py'); r2=importlib.util.module_from_spec(s); s.loader.exec_module(r2)
K=z['k'][k]; b=np.argmin(r2.A,1)[K]; w=b//2; a=b%2; X=r2.x[K]; n=np.arange(len(K)); xb=X[n,w,a]; xo=X[n,w,1-a]; tg=X[n,w,2]; tt=X[n,1-w,2]; st=X[n,1-w,:2].sum(1)
print('  moves (bohr, rad): bonded arm mean %.3f sd %.3f; giver bend sd %.3f; taker bend sd %.3f'%(xb.mean(),xb.std(),tg.std(),tt.std()))
def full(y,nm,cols,extra):
    A=np.stack([np.ones(len(k)),q['R']-q['R'].mean()]+[q[c] for c in cols]+[e for _,e in extra],1); N=list(cols)+[e for e,_ in extra]; c,_,_,_=np.linalg.lstsq(A,y,rcond=None); r=y-A@c; e=np.sqrt(np.diag(np.linalg.inv(A.T@A))*(r@r)/max(1,len(y)-A.shape[1])); print('  %-34s left %.3f |'%(nm,r.std()),' '.join('%s %+.3f+-%.3f'%(u,v,d) for u,v,d in zip(N,c[2:],e[2:])))
if len(k)>30:
    full(sol-form,'solved less formed, with crosses',['bonded','others','giver','taker'],[('xb*tg',xb*tg),('xb*tt',xb*tt),('tg*tt',tg*tt),('tg^2',tg*tg),('tt^2',tt*tt),('xo*tg',xo*tg),('st*tt',st*tt)])
    full(q['pub']-form,'published less formed, the same',['bonded','others','giver','taker'],[('xb*tg',xb*tg),('xb*tt',xb*tt),('tg*tt',tg*tt),('tg^2',tg*tg),('tt^2',tt*tt),('xo*tg',xo*tg),('st*tt',st*tt)])
