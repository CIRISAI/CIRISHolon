# a formed law itself held against the whole account of the arms on quivering slabs: python crowd6.py LAW CONSTANT
import sys
NAME,CONST=sys.argv[1],float(sys.argv[2]); sys.argv=sys.argv[:1]
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/quiver/crowd5.py').read().split("\nA,b,s,tag=")[0])
for p in PH:
    r=H(p,'rigid'); L=H(p,NAME); I=H(p,'partI'); G=H(p,'partL'); n,nn=H(p,'law9'),H(p,'law9n'); o=[]
    for k,xe,xs,ye,ys in rows(p):
        g=[L[k][c]-r[k][c]-(I[k][c]-r[k][c])-(G[k][c]-r[k][c])-(n[k][c]-nn[k][c]) for c in ('e','slope')]; o.append((ye,ys,g[0]+CONST,g[1]))
    o=np.array(o); d=o[:,2:]-o[:,:2]; print(p,NAME,'wanted %.4f | %.3f'%tuple(o[:,:2].mean(0)),'the law %.4f | %.3f'%tuple(o[:,2:].mean(0)),'; the law less wanted %.4f +- %.4f | %.3f +- %.3f'%(d[:,0].mean(),sem(d[:,0]),d[:,1].mean(),sem(d[:,1])))
    w8=H(p,'law8'); print('    the whole law less law8 on 32 slabs: %.4f | %.3f'%(np.mean([L[k]['e']-w8[k]['e'] for k in L]),np.mean([L[k]['slope']-w8[k]['slope'] for k in L])))
