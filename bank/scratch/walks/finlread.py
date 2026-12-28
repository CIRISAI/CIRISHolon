# the rings of eight copies on the final law's own liquid at 300 K (thin slab of 600): finlread.py FROM_PS   ; beside them the coins' thin walks of the same law
import re,glob,sys,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/walks/'; lo=float(sys.argv[1]) if len(sys.argv)>1 else 40; R=[]; W={}
def rows(f,pat): return np.array([[float(x) for x in re.findall(pat,l)[0]] for l in open(f) if re.match(pat,l)])
P=r'^\s*(\d+) ps\s+([\d.]+) g/cm3\s+U (-?[\d.]+)\s+K ([\d.]+) \(springs ([\d.]+)\)'
for f in sorted(glob.glob(D+'finl/finl_*.txt'),key=lambda s:int(re.findall(r'_(\d+)\.',s)[0])):
    v=rows(f,P)
    if len(v)<2: continue
    W[f]=v; print(f.split('/')[-1],'to %d ps; by tens from 0: '%v[-1,0]+' '.join('%.4f'%v[(v[:,0]>a)&(v[:,0]<=a+10),1].mean() for a in range(0,int(v[-1,0]),10) if ((v[:,0]>a)&(v[:,0]<=a+10)).sum()>4))
for a in range(0,100,20):
    m=[(v[(v[:,0]>a)&(v[:,0]<=a+20)][:,1].mean(),v[(v[:,0]>a)&(v[:,0]<=a+20)][:,2].mean(),v[(v[:,0]>a)&(v[:,0]<=a+20)][:,3].mean()) for v in W.values() if v[-1,0]>=a+20]
    if len(m)>1: m=np.array(m); print('%d to %d ps: %d walks, density %.4f +- %.4f, U %.3f +- %.3f, K %.3f'%(a,a+20,len(m),m[:,0].mean(),m[:,0].std(ddof=1)/len(m)**.5,m[:,1].mean(),m[:,1].std(ddof=1)/len(m)**.5,m[:,2].mean()))
z=np.array([v[v[:,0]>lo][:,1:4].mean(0) for v in W.values() if v[-1,0]>=lo+20])
if len(z)>1: print('past %d ps, %d walks: density %.4f +- %.4f, U %.3f +- %.3f, K %.3f'%(lo,len(z),z[:,0].mean(),z[:,0].std(ddof=1)/len(z)**.5,z[:,1].mean(),z[:,1].std(ddof=1)/len(z)**.5,z[:,2].mean()))
