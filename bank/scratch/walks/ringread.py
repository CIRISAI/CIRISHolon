# the ring of eight copies on the published water's liquid (thin slab of 600), beside the coins' walk of the same slab: ringread.py FROM_PS
import re,glob,sys,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/walks/ring/'; lo=float(sys.argv[1]) if len(sys.argv)>1 else 40; R=[]
for f in sorted(glob.glob(D+'q8liq_*.txt')):
    v=np.array([[float(x) for x in re.findall(r'^\s*(\d+) ps\s+([\d.]+) g/cm3\s+U (-?[\d.]+)\s+K ([\d.]+) \(springs ([\d.]+)\)',l)[0]] for l in open(f) if re.match(r'^\s*\d+ ps\s+[\d.]+ g/cm3\s+U',l)]); k=v[:,0]>=lo; b=v[k]; R.append(b[:,1:].mean(0)); print(f.split('/')[-1],'to %d ps: %d places from %d ps, density %.4f, U %.3f, K %.3f (springs %.3f)'%(v[-1,0],k.sum(),lo,*b[:,1:].mean(0)),' by tens:',' '.join('%.4f'%v[(v[:,0]>a)&(v[:,0]<=a+10),1].mean() for a in range(0,int(v[-1,0])-4,10)))
R=np.array(R); n=len(R); print('four walks: density %.4f +- %.4f, U %.3f +- %.3f, K %.3f, whole energy %.3f +- %.3f kJ/mol'%(R[:,0].mean(),R[:,0].std(ddof=1)/n**.5,R[:,1].mean(),R[:,1].std(ddof=1)/n**.5,R[:,2].mean(),(R[:,1]+R[:,2]).mean(),(R[:,1]+R[:,2]).std(ddof=1)/n**.5))
