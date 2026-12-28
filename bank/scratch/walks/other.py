# the first-order shift of a walked slab's density to the other law that the walk heard: usage other.py DIR GROUP FROM
import sys,re,glob,numpy as np
D,G,F=sys.argv[1],sys.argv[2],float(sys.argv[3]); R=8.31446e-3; n=0; out=[]
for f in sorted(glob.glob(D+'/'+G+'_*.txt')):
    L=[l for l in open(f) if re.match(r'\s*[\d.]+ ps ',l)]
    a=np.array([[float(re.search(p,l)[1]) for p in (r'^\s*([\d.]+) ps',r'ps\s+([\d.]+) g/cm3',r'g/cm3\s+(-[\d.]+) kJ',r'thick ([\d.]+) A',r'other (-?[\d.]+) kJ')] for l in L if 'other' in l and 'thick' in l])
    if a.ndim<2: continue
    a=a[a[:,0]>F]
    if len(a)<8: continue
    out.append(a)
T=float(re.match(r'[a-z]+(\d{3})',G)[1]); N=1200 if G[0] in 'tj' else 600
al=np.concatenate(out); print(G,len(out),'walks',len(al),'lines; mean density %.4f, thick %.3f, other %.4f (spread %.4f)'%(al[:,1].mean(),al[:,3].mean(),al[:,4].mean(),al[:,4].std()))
for nm,c in (('density',1),('thickness',3)):
    s=[]
    for a in out: x=a[:,c]-a[:,c].mean(); y=(a[:,4]-a[:,4].mean())*N; s.append(-(x*y).mean()*len(a)/(len(a)-1)/(R*T)/a[:,c].mean())
    s=np.array(s); print('   shift of ln(%s) to the other law, by walks: %.4f +- %.4f'%(nm,s.mean(),s.std(ddof=1)/len(s)**.5 if len(s)>1 else 0), np.round(s,4))
