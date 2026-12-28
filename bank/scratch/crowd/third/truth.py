# the whole sum of fours a molecule as the solves say it, less the law's answer to the end: (x8 less the end, over whole lists of a middle water's fours) + (the drawn solves less x8, by their chances)
import json,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/third/'
for n,(e,de,s,ds) in (('ice240',(-0.241,0.110,0.57,0.37)),('liq300',(-0.230,0.117,0.87,0.41))):
    r=np.array([json.loads(l)['rec'] for l in open(D+f'wholes_{n}.jsonl')]); N=len(r); q=N**.5; f=lambda a:(a.mean(),a.std(ddof=1)/q)
    E=r.mean(1); G=(r[:,1]-r[:,0])/0.06; d=E[:,1]-E[:,0]; g=G[:,1]-G[:,0]
    print(n,N,'waters: the end %+.3f +- %.3f | %+.2f +- %.2f, x8 %+.3f +- %.3f | %+.2f +- %.2f, x8 less the end %+.3f +- %.3f | %+.2f +- %.2f'%(f(E[:,0])+f(G[:,0])+f(E[:,1])+f(G[:,1])+f(d)+f(g)))
    a,b=f(d),f(g); print('   so the solves (mean field) less the end %+.3f +- %.3f | %+.2f +- %.2f ; sizes summed: end %.2f, x8 %.2f'%(a[0]+e,np.hypot(a[1],de),b[0]+s,np.hypot(b[1],ds),r[:,:,2].mean(),r[:,:,3].mean()))
