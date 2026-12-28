# the final law's cold liquid, thick slabs of 1,200: density by stretches of 25 ps for each temperature, mean over the walks that have the stretch whole ; coldread.py [WIDTH]
import re,glob,sys,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/walks/'; w=float(sys.argv[1]) if len(sys.argv)>1 else 25
P=re.compile(r'^\s*([\d.]+) ps\s+([\d.]+) g/cm3\s+(-?[\d.]+) kJ/mol')
def read(f): return np.array([[float(x) for x in P.match(l).groups()] for l in open(f) if P.match(l)])
for T in ('250','240'):
    V={f.split('/')[-1]:read(f) for f in sorted(glob.glob(D+'cold/t%s_*.txt'%T))}; V={k:v for k,v in V.items() if len(v)}
    if not V: continue
    print(T,'K:',len(V),'walks, reached',' '.join('%.0f'%v[-1,0] for v in V.values()),'ps')
    for a in np.arange(0,400,w):
        m=np.array([v[(v[:,0]>a)&(v[:,0]<=a+w),1:].mean(0) for v in V.values() if v[-1,0]>=a+w-1e-6])
        if len(m)>1: print('   %3.0f to %3.0f ps: %d walks  %.4f +- %.4f g/cm3   %.3f +- %.3f kJ/mol'%(a,a+w,len(m),m[:,0].mean(),m[:,0].std(ddof=1)/len(m)**.5,m[:,1].mean(),m[:,1].std(ddof=1)/len(m)**.5))
