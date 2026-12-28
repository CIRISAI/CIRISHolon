# thin slabs of the final law at 300 K: energies by stretches, the coins' twelve walks beside the rings, so that both are read over the same stretch
import re,glob,numpy as np
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/'; KT3=3*8.314462618e-3*300
def rows(f,coin):
    o=[]
    for l in open(f):
        m=re.match(r'^\s*([\d.]+) ps\s+([\d.]+) g/cm3\s+(-[\d.]+) kJ/mol.*?gap ([\d.]+) kJ/mol',l) if coin else re.match(r'^\s*(\d+) ps\s+([\d.]+) g/cm3\s+U (-[\d.]+)\s+K ([\d.]+)',l)
        if m: o.append([float(x) for x in m.groups()])
    return np.array(o)
C=sorted(glob.glob(S+'walks/ten/s300_*.txt'))+sorted(glob.glob(S+'walks/finl/s300_*.coins')); R=sorted(glob.glob(S+'walks/finl/finl_*.txt'))
def table(F,coin,E):
    V=[rows(f,coin) for f in F]
    for a,b in E:
        z=np.array([v[(v[:,0]>a)&(v[:,0]<=b),1:].mean(0) for v in V if v[-1,0]>=b-0.01])
        if len(z)<2: continue
        w=z[:,1]+z[:,2]+(KT3 if coin else 0); n=len(z)
        print('  %3d to %3d ps, %2d walks: density %.4f +- %.4f  potential %.3f +- %.3f  %s %.3f +- %.3f  whole %.3f +- %.3f'%(a,b,n,z[:,0].mean(),z[:,0].std(ddof=1)/n**.5,z[:,1].mean(),z[:,1].std(ddof=1)/n**.5,'gap' if coin else 'K',z[:,2].mean(),z[:,2].std(ddof=1)/n**.5,w.mean(),w.std(ddof=1)/n**.5))
print('coins',len(C)); table(C,1,((0,20),(20,40),(40,60),(60,80),(80,100),(40,100),(20,100)))
print('rings',len(R)); table(R,0,((10,20),(20,30),(30,40),(40,50),(50,60),(60,80),(80,100),(40,60),(40,100)))
