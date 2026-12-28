# a formed law's arms (the law less the same law formed with no words of the arms) held against the whole account on the 32 quivering slabs: crowd8.py LAW LAW_WITHOUT_ARMS [folder prefix ten/]
import sys
ARG=sys.argv[1:]; sys.argv=sys.argv[:1]
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/quiver/crowd5.py').read().split("\nA,b,s,tag=")[0])
def hear10(p,law): return {d['frame']:d for d in map(json.loads,open(Q+f'ten/hear_{p}_{law}.jsonl'))}
for p in PH:
    X,Y=hear10(p,ARG[0]),hear10(p,ARG[1]); n,nn=H(p,'law9'),H(p,'law9n'); o=[]
    for k,xe,xs,ye,ys in rows(p): g=[X[k][c]-Y[k][c]-(n[k][c]-nn[k][c]) for c in ('e','slope')]; o.append((ye,ys,g[0],g[1]))
    o=np.array(o); d=o[:,2:]-o[:,:2]; print(p,'the arms wanted %.4f | %.3f'%tuple(o[:,:2].mean(0)),'the law\'s %.4f | %.3f'%tuple(o[:,2:].mean(0)),'; less wanted %+.4f +- %.4f | %+.3f +- %.3f'%(d[:,0].mean(),sem(d[:,0]),d[:,1].mean(),sem(d[:,1])))
    w=H(p,'law9b'); print('    the whole law less law9b on 32 slabs: %+.4f | %+.3f +- %.3f'%(np.mean([X[k]['e']-w[k]['e'] for k in X]),np.mean([X[k]['slope']-w[k]['slope'] for k in X]),np.std([X[k]['slope']-w[k]['slope'] for k in X])/len(X)**.5))
