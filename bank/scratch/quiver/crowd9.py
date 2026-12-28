# the law's line of three numbers on the kernel's own words and its level of whole slabs (S4f), through the law's own map: crowd9.py [LAW LAW_WITHOUT ...]
import sys,json,numpy as np
Q='/tmp/claude-0/s/584917408965/scratchpad/tmp/quiver/'; PH=('ice240q','liq300q'); sem=lambda v:np.asarray(v).std(0,ddof=1)/len(v)**.5
def hear(p,law): return {d['frame']:np.array([d['e'],d['slope']]) for d in map(json.loads,open(Q+f'ten/hear_{p}_{law}.jsonl'))}
F=json.load(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/f46/slabs4f.json'))['slabs']
def parts(p):
    h={k:hear(p,k) for k in ('f_none','f_kept','f_P','f_B','f_O')}; o=[]
    for s in [s for s in F if s['phase']==p]:
        k=s['frame']; M=np.array([h[l][k]-h['f_kept'][k] for l in ('f_P','f_B','f_O')]); D=np.array([s['pairs'],s['both'],s['own']]); o.append((k,M,D,np.array(s['wanted']),np.array(s['level']),h['f_kept'][k]-h['f_none'][k]))
    return o
A,b,tag,W0=[],[],[],np.array([0.024,0.15])
for p in PH:
    o=parts(p); M=np.array([x[1] for x in o]); D=np.array([x[2] for x in o]); w=np.array([x[3] for x in o]); d=M-D
    print(p,len(o),'slabs: wanted %.4f | %.3f, level %.4f | %.3f; kept rows alone %.5f | %.4f'%(*w.mean(0),*np.mean([x[4] for x in o],0),*np.mean([x[5] for x in o],0)))
    for i,n in enumerate(('pairs','both','own')): print('   %-5s by the map %.4f | %.3f, by the kernel\'s own calls %.4f | %.3f, map less own %+.4f +- %.4f | %+.3f +- %.3f'%(n,*M[:,i].mean(0),*D[:,i].mean(0),d[:,i,0].mean(),sem(d[:,i,0]),d[:,i,1].mean(),sem(d[:,i,1])))
    for x in o: A+=[x[1][:,0],x[1][:,1]]; b+=list(x[3]); tag+=[(p,0),(p,1)]
A=np.array(A); b=np.array(b); T=np.array([PH.index(p)*2+j for p,j in tag])
def fit(sig,show=True,cols=(0,1,2),const=False):
    s=np.tile(sig,len(b)//2); X=A[:,cols]; X=np.c_[np.tile([1.0,0.0],len(b)//2),X] if const else X; G=X/s[:,None]; c=np.linalg.lstsq(G,b/s,rcond=None)[0]; r=b-X@c; cov=np.linalg.inv(G.T@G)
    if show: print('sizes %.4f %.3f%s: line %s +- %s chi2 %.1f of %d | leaves ice %+.4f|%+.3f liquid %+.4f|%+.3f | rms %.4f|%.3f'%(*sig,' with a constant' if const else '',c.round(4),np.sqrt(np.diag(cov)).round(4),((r/s)**2).sum(),len(b),*[r[T==j].mean() for j in range(4)],(r[(T%2)==0]**2).mean()**.5,(r[(T%2)==1]**2).mean()**.5))
    return c
if __name__=='__main__':
    fit(W0); fit(W0,const=True); fit(np.array([0.012,0.075])); fit(np.array([0.024,0.05])); fit(np.array([0.01,0.15])); fit(np.array([0.05,0.05]))
    for p in PH:
        for l in sys.argv[1:]:
            law,base=l.split(':'); x,y=hear(p,law),hear(p,base); g=np.array([x[s['frame']]-y[s['frame']]-np.array(s['wanted']) for s in F if s['phase']==p]); print(p,law,'less',base,'less wanted: %+.4f +- %.4f | %+.3f +- %.3f'%(g[:,0].mean(),sem(g[:,0]),g[:,1].mean(),sem(g[:,1])))
