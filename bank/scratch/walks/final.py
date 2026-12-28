# the final law's walks beside real water, whole or as far as they stand: usage final.py [DIR] (DIR is ten, or nine for the law before it)
import re,sys,glob,os,numpy as np
W='/tmp/claude-0/s/584917408965/scratchpad/tmp/walks/'; D=W+(sys.argv[1] if len(sys.argv)>1 else 'ten')+'/'; R=0.00831446
FROM=dict(t300=40,t280=45,t260=60,t270=50,t320=40,t340=35,t360=35,j240=20,i240=10,i200=10,i260=10,s300=20,s280=20,s360=10,s260=20,s320=10,s340=10)
if D.endswith('nine/'): FROM.update(t360=40)
REAL={260:(0.99707,4300.2,77.47,45.627),270:(0.99954,4231.8,76.14,45.191),280:(0.99991,4200.9,74.7,44.762),300:(0.99656,4180.6,71.77,43.908),320:(0.98943,4180.5,68.55,43.048),340:(0.97954,4188.3,65.10,42.171),360:(0.96740,4202.3,61.44,41.265)}; ICE={240:0.9213,200:0.9261,260:0.9186}
P=dict(t=r'^\s*([\d.]+) ps',rho=r'ps\s+([\d.]+) g/cm3',e=r'g/cm3\s+(-?[\d.]+) kJ',gap=r'gap ([\d.]+) kJ',other=r'other (-?[\d.]+) kJ',face=r'pull (-?[\d.]+) mN',push=r'push (-?[\d.]+) MPa'); K=list(P)
def lines(f): return np.array([[float(m[1]) if (m:=re.search(P[k],l)) else np.nan for k in K] for l in open(f) if re.match(r'\s*[\d.]+ ps ',l)])
def group(pat,fr):
    a=[lines(f) for f in sorted(glob.glob(D+pat))]; end=[x[-1,0] for x in a if x.ndim==2 and len(x)]; b=[x[x[:,0]>fr] for x in a if x.ndim==2 and len(x)]; b=[x for x in b if len(x)>=4]
    if not b: return None,end
    m=np.array([x.mean(0) for x in b]); s=m.std(0,ddof=1)/np.sqrt(len(m)) if len(m)>1 else np.nan*m[0]; return (dict(zip(K,m.mean(0))),dict(zip(K,s)),len(b),b),end
out={}
def shift(b,T,N): s=[-np.cov(x[:,1],x[:,4]*N)[0,1]/(R*T)/x[:,1].mean() for x in b if np.isfinite(x[:,4]).all()]; return (np.mean(s),np.std(s,ddof=1)/np.sqrt(len(s))) if len(s)>1 else (np.nan,np.nan)
for T in (260,270,280,300,320,340,360):
    for c in 'ts':
        g,end=group(f'{c}{T}_*.txt',FROM.get(f'{c}{T}',20)); 
        if not end: continue
        if g is None: print(f'{T} K {"thick" if c=="t" else "thin "}: {len(end)} walks at {min(end):.0f} to {max(end):.0f} ps, none past the start yet'); continue
        m,s,n,b=g; out[c,T]=g; q=shift(b,T,1200 if c=='t' else 600); print(f'{T} K {"thick" if c=="t" else "thin "} {n} walks to {min(end):.0f}..{max(end):.0f} ps: {m["rho"]:.4f} +- {s["rho"]:.4f} g/cm3 (real {REAL[T][0]:.4f}, {100*(m["rho"]/REAL[T][0]-1):+.2f}%)  {m["e"]:.3f} +- {s["e"]:.3f} kJ/mol  gap {m["gap"]:.4f}  face {m["face"]:.1f} +- {s["face"]:.1f} (real {REAL[T][2]})  other {m["other"]:+.4f}, ln shift {q[0]:+.4f} +- {q[1]:.4f}')
for T,c,sd in ((240,'j',(2220,2235)),(240,'i',(2220,2235)),(200,'i',(2212,2230)),(260,'i',(2220,2240))):
    gs=[group(f'{c}{T}w{x}_*.txt',FROM[f'{c}{T}']) for x in sd]
    if not any(e for _,e in gs): continue
    if any(g is None for g,_ in gs): print(f'ice {T} K {c}: walks at',[f'{min(e):.0f}..{max(e):.0f}' if e else '-' for _,e in gs],'ps'); continue
    (a,sa,na,ba),(b,sb,nb,bb)=[g for g,_ in gs]; w=a['push']/(a['push']-b['push']); lay=lambda k:a[k]+w*(b[k]-a[k]); rng=np.random.default_rng(1); z=lambda v,s:v+(s if np.isfinite(s) else 0)*rng.normal(size=4000); pa,pb,ra,rb=z(a['push'],sa['push']),z(b['push'],sb['push']),z(a['rho'],sa['rho']),z(b['rho'],sb['rho']); ww=pa/(pa-pb); er=(ra+ww*(rb-ra)).std(); q=[np.mean([x[:,4].mean() for x in v]) for v in (ba,bb)]; lv=np.log(a['rho']/b['rho']); out[c,T]=(lay('rho'),er,lay('e'),lay('gap'))
    print(f'ice {T} K {"1,200" if c=="j" else "600"} waters {na}+{nb} walks, pushes {a["push"]:.0f} +- {sa["push"]:.0f}, {b["push"]:.0f} +- {sb["push"]:.0f} MPa: nothing pushes at {lay("rho"):.4f} +- {er:.4f} g/cm3 (real {ICE[T]}, {100*(lay("rho")/ICE[T]-1):+.2f}%)  {lay("e"):.3f} kJ/mol gap {lay("gap"):.4f}; the other law less its own {q[0]:+.4f} at the small side, {q[1]:+.4f} at the wide, slope {(q[1]-q[0])/lv:+.2f}')
for T in (280,300,360):
    if ('t',T) in out and ('s',T) in out:
        a,b=out['t',T],out['s',T]; e=2*a[0]['e']-b[0]['e']; de=np.hypot(2*a[1]['e'],b[1]['e']); g=2*a[0]['gap']-b[0]['gap']; rho=2*a[0]['rho']-b[0]['rho']; dr=np.hypot(2*a[1]['rho'],b[1]['rho']); print(f'{T} K no faces: {rho:.4f} +- {dr:.4f} g/cm3, {e:.3f} +- {de:.3f} kJ/mol, heat of leaving {-e-g+R*T:.2f} +- {de:.2f} (real {REAL[T][3]:.2f})')
if ('j',240) in out and ('i',240) in out: a,b=out['j',240],out['i',240]; print(f'ice 240 K no faces: {2*a[0]-b[0]:.4f} +- {np.hypot(2*a[1],b[1]):.4f} g/cm3 (real 0.9213), {2*a[2]-b[2]:.3f} kJ/mol')
