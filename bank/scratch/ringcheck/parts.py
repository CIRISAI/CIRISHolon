# the parts of the energy: the ring's U and K beside the coins' V_s and 3kT + gap, thin slabs of the final law and of the published water
import re,glob,numpy as np
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/'; FL=S+'walks/finl/'
def rows(f,coin):
    o=[]
    for l in open(f):
        m=re.match(r'^\s*([\d.]+) ps\s+([\d.]+) g/cm3\s+(-[\d.]+) kJ/mol.*?gap ([\d.]+) kJ/mol',l) if coin else re.match(r'^\s*(\d+) ps\s+([\d.]+) g/cm3\s+U (-[\d.]+)\s+K ([\d.]+)',l)
        if m: o.append([float(x) for x in m.groups()])
    return np.array(o)
def cut(F,coin,a,b):
    z=[]
    for f in F:
        v=rows(f,coin)
        if len(v) and v[-1,0]>=b-.01: z.append(v[(v[:,0]>a)&(v[:,0]<=b),1:].mean(0))
    return np.array(z)
import sys
a,b=(float(x) for x in sys.argv[1:3])
for T,c,r in ((280,sorted(glob.glob(S+'walks/ten/s280_*.txt')),sorted(glob.glob(FL+'fin280_*.txt'))),(300,sorted(glob.glob(S+'walks/ten/s300_*.txt'))+sorted(glob.glob(FL+'s300_*.coins')),sorted(glob.glob(FL+'finl_*.txt'))),(360,sorted(glob.glob(S+'walks/ten/s360_*.txt')),sorted(glob.glob(FL+'fin360_*.txt')))):
    zc,zr=cut(c,1,a,b),cut(r,0,a,b)
    if len(zc)<2 or len(zr)<2: print(T,'not reached',len(zc),len(zr)); continue
    k=3*8.314462618e-3*T; q=lambda z,i:(z[:,i].mean(),z[:,i].std(ddof=1)/len(z)**.5)
    u,v=q(zr,1),q(zc,1); K,g=q(zr,2),q(zc,2)
    print('%d K, %g to %g ps: U ring %.3f +- %.3f, V_s coins %.3f +- %.3f, less %+.3f +- %.3f; K ring %.3f +- %.3f, 3kT + gap %.3f +- %.3f (gap %.3f), less %+.3f'%(T,a,b,*u,*v,u[0]-v[0],(u[1]**2+v[1]**2)**.5,*K,g[0]+k,g[1],g[0],K[0]-g[0]-k))
