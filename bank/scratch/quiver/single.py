# single waters inside the slabs: what a line leaves of each one's own account (its level, and the shared, turning and spread parts by their own lines)
import json,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/k9/engine/kernel/s4s_runs/'; KJ=2625.499639479163
REST=np.array([-0.0062-0.1071-0.0052,-0.0875-0.0588-0.0139,0.0570+0.0396+0.0069,0.1821+0.1195+0.0249])
R=[]
for f in sorted(glob.glob(D+'level*.jsonl')):
    for l in open(f):
        try: R.append(json.loads(l))
        except Exception: pass
print(len(R),'rows',R[0].keys() if R else ''); names=sorted(set(r['name'] for r in R)); print(names)
seen={}
for r in R: seen[(r['name'],r['frame'],r['w'],round(r['ln'],5))]=r
R=list(seen.values()); X=np.array([[1]+[KJ*x for x in r['words']] for r in R]); y=np.array([KJ*r['level'] for r in R])+X@REST; nm=np.array([r['name'] for r in R]); ln=np.array([r['ln'] for r in R]); near=np.array([r['near'] for r in R])
for t,c in (("the lists' line",[-0.2556,0.5000,1.5132,1.5711]),('law9b',[-0.1542,0.7074,1.2837,1.5001]),('no constant',[0,0.935,1.3094,1.4108]),('no constant, at 1, 1, 1',[0,1,1,1])):
    e=y-X@np.array(c); print('%-26s'%t,'all rms %.4f mean %+.4f |'%((e**2).mean()**.5,e.mean()),' '.join('%s %+.3f rms %.3f sd %.3f'%(n[:10],e[nm==n].mean(),(e[nm==n]**2).mean()**.5,e[nm==n].std()) for n in names))
print('slopes in ln V of what is left, inside waters, by the direct words'); G={}
for i,r in enumerate(R): G.setdefault((r['name'],r['frame'],r['w']),{})[round(r['ln'],4)]=i
lns=sorted(set(round(r['ln'],4) for r in R)); print(lns)
def slope(e,n,by='w'):
    out={}
    for (nn,f,w),g in G.items():
        if nn!=n: continue
        ks=sorted(g); 
        if len(ks)<2: continue
        out.setdefault(f,[]).append((e[g[ks[-1]]]-e[g[ks[0]]])/(3*(ks[-1]-ks[0])))
    a=np.array([np.mean(v) for v in out.values()]); return a.mean(),a.std(ddof=1)/len(a)**.5,len(a)
for t,c in (("the lists' line",[-0.2556,0.5000,1.5132,1.5711]),('law9b',[-0.1542,0.7074,1.2837,1.5001]),('no constant',[0,0.935,1.3094,1.4108])):
    e=y-X@np.array(c); print('%-20s'%t,' '.join('%s %+.3f +- %.3f (%d frames)'%((n,)+slope(e,n)) for n in names))
print('wanted',' '.join('%s %+.3f +- %.3f (%d)'%((n,)+slope(y,n)) for n in names)); near2=near
for n in names: k=nm==n; print(n,'near',np.percentile(near[k],[5,50,95]))
