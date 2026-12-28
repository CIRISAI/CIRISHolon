# what a water's own crossed moves (arm by angle, arm by arm) in its partners' pulls add on whole slabs, to first order: the solved crosses times the means of the answering state; kJ/mol a molecule and its slope in ln V, ice and liquid
import json,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/cross/'
M=json.load(open(D+'means.json')); nm=M['names']; fr=np.array(M['free']); at={(o['name'],o['frame'],o['w'],o['ln']):np.array(o['d'])+fr for o in M['out']}
i1,i2,i12=nm.index('x1t'),nm.index('x2t'),nm.index('x1x2'); R={}
for f in sorted(glob.glob(D+'slab_*.jsonl')):
    for l in open(f):
        try: r=json.loads(l)
        except Exception: continue
        R[(r['name'],r['frame'],r['w'],r['ln'])]=r['part']
STF=176.0,38.0
for n,k in (('ice240',STF[0]),('liq300',STF[1])):
    A=[]
    for (a,f,w,ln),p in R.items():
        if a!=n or ln>0 or (a,f,w,0.015) not in R: continue
        v=[]
        for L in (-0.015,0.015):
            m=at[(a,f,w,L)]; P=np.array([q[2:] for q in R[(a,f,w,L)]]) if R[(a,f,w,L)] else np.zeros((1,3)); s=P.sum(0); v.append((s[0]*m[i1]+s[1]*m[i2],s[2]*m[i12],s[0]+s[1],s[2]))
        A.append(v)
    if len(A)<2: print(n,len(A),'waters'); continue
    A=np.array(A); N=len(A); e=A.mean(1); g=(A[:,1]-A[:,0])/0.09; se=lambda x: x.std(ddof=1)/N**.5
    tot=e[:,0]+e[:,1]; gt=g[:,0]+g[:,1]
    print('%s %d waters: whole %+.4f +- %.4f | slope %+.3f +- %.3f, so by hand %+.3f +- %.3f%% of the density; arm by angle %+.4f +- %.4f | %+.3f +- %.3f, arm by arm %+.4f +- %.4f | %+.3f +- %.3f; the sums of the crosses %.1f and %.1f'%(n,N,tot.mean(),se(tot),gt.mean(),se(gt),100*gt.mean()/k,100*se(gt)/k,e[:,0].mean(),se(e[:,0]),g[:,0].mean(),se(g[:,0]),e[:,1].mean(),se(e[:,1]),g[:,1].mean(),se(g[:,1]),e[:,2].mean(),e[:,3].mean()))
