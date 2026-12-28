# whole energies: the coins' walk (3kT a half for travel and turn, plus the potential, plus the gap for the motion) beside the ring's U + K; the published water and the final law, thin slabs of 600 at 300 K
import re,glob,numpy as np
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/'; KT3=3*8.314462618e-3*300
def coins(fs,lo):
    o=[]
    for f in fs:
        v=np.array([[float(x) for x in re.findall(r'^\s*([\d.]+) ps\s+([\d.]+) g/cm3\s+(-?[\d.]+) kJ/mol.*?gap ([\d.]+) kJ/mol',l)[0]] for l in open(f) if re.match(r'^\s*[\d.]+ ps\s+[\d.]+ g/cm3\s+-.*gap',l)]); k=v[:,0]>lo
        if k.sum()>3: o.append(v[k,1:].mean(0))
    o=np.array(o); n=len(o); E=o[:,1]+o[:,2]+KT3; print('  coins %d walks: V_s %.3f +- %.3f, gap %.3f, K %.3f, whole energy %.3f +- %.3f'%(n,o[:,1].mean(),o[:,1].std(ddof=1)/n**.5,o[:,2].mean(),KT3+o[:,2].mean(),E.mean(),E.std(ddof=1)/n**.5)); return E.mean(),E.std(ddof=1)/n**.5,o[:,2].mean()
def ring(fs,lo):
    o=[]
    for f in fs:
        v=np.array([[float(x) for x in re.findall(r'^\s*(\d+) ps\s+([\d.]+) g/cm3\s+U (-?[\d.]+)\s+K ([\d.]+)',l)[0]] for l in open(f) if re.match(r'^\s*\d+ ps\s+[\d.]+ g/cm3\s+U',l)]); k=v[:,0]>lo
        if k.sum()>8: o.append(v[k,1:].mean(0))
    o=np.array(o); n=len(o); E=o[:,1]+o[:,2]; print('  ring  %d walks: U %.3f +- %.3f, K %.3f, whole energy %.3f +- %.3f'%(n,o[:,1].mean(),o[:,1].std(ddof=1)/n**.5,o[:,2].mean(),E.mean(),E.std(ddof=1)/n**.5)); return E.mean(),E.std(ddof=1)/n**.5,o[:,2].mean()
for nm,c,r,lc,lr in (('the published water',sorted(glob.glob(S+'ship9/control/thin/*.txt')),sorted(glob.glob(S+'walks/ring/q8liq_*.txt')),20,40),('the final law',sorted(glob.glob(S+'walks/ten/s300_*.txt'))+[f for f in sorted(glob.glob(S+'walks/finl/s300_*.coins')) if len(open(f).read())>900],sorted(glob.glob(S+'walks/finl/finl_*.txt')),20,20)):
    print(nm); a=coins(c,lc); b=ring(r,lr); share=2*a[2]; print('  ring less coins %.3f +- %.3f kJ/mol; eight copies hold 0.934 of the motion\'s share (%.2f by twice the gap): read whole the ring stands %.3f higher, so whole ring less coins %.3f'%(b[0]-a[0],np.hypot(a[1],b[1]),share,share*(1/0.934-1)*0.934,b[0]-a[0]+share*(1-0.934)))
