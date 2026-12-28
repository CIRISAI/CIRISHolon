# the property table of the trial law beside law 7, the slab's free faces taken out where they weigh: usage table.py
import glob,re,sys,numpy as np
W='/tmp/claude-0/s/584917408965/scratchpad/tmp/walks/'; R=0.0083144626
L=re.compile(r'^\s*(\d+\.\d) ps  (\S+) g/cm3  (\S+) kJ/mol  (\S+) K .*?gap (\S+) kJ/mol')
def walk(f,fr):
    a=[[float(x) for x in L.match(l).groups()] for l in open(f) if L.match(l)]; a=np.array([r for r in a if r[0]>fr]); return a[:,[1,2,4]].mean(0)
def group(pat,fr):
    v=np.array([walk(f,fr) for f in sorted(glob.glob(pat))]); return v.mean(0),(v.std(0,ddof=1)/np.sqrt(len(v)) if len(v)>1 else 0*v[0]),len(v)
def show(t,g): m,e,n=g; print(f'{t:34s} {n:2d} walks  {m[0]:.4f} +- {e[0]:.4f} g/cm3  {m[1]:.3f} +- {e[1]:.3f} kJ/mol  gap {m[2]:.4f} +- {e[2]:.4f}')
for law in ('trial','seven'):
    G={}
    for T,fr in ((260,40),(280,20),(300,30),(320,20),(340,20),(360,20)):
        p=W+f'pool/{law}/s{T}_*.txt'
        if glob.glob(p): G[T]=group(p,fr); show(f'{law} thin {T} K from {fr}',G[T])
    K={}
    for T in (300,360):
        for fr in (20,30,40):
            p=W+f'thick/{law}/s{T}_*.txt'
            if glob.glob(p): K[T,fr]=group(p,fr); show(f'{law} thick {T} K from {fr}',K[T,fr])
    def bulk(T,fr,k): a,b=K[T,fr],G[T]; return 2*a[0][k]-b[0][k],np.hypot(2*a[1][k],b[1][k])
    c=0.1425 if law=='trial' else 0.0
    for T in (300,360):
        if (T,40) in K and T in G: e,de=bulk(T,40,1); g,dg=bulk(T,40,2); print(f'  {law} {T} K no faces: potential {e:.3f} +- {de:.3f}, gap {g:.3f}, heat of leaving {-e-g+R*T+c:.2f} +- {np.hypot(de,dg):.2f} kJ/mol')
    if 360 in G and 300 in G:
        s=lambda k,A,B:((A[0][k]-B[0][k])/0.06,np.hypot(A[1][k],B[1][k])/0.06); a,b=s(1,G[360],G[300]),s(2,G[360],G[300]); print(f'  {law} thin slope 300 to 360 K: potential {a[0]:.1f} +- {a[1]:.1f}, gap {b[0]:.1f}, heat {a[0]+b[0]+24.94+0.25:.1f} J/(mol K) = {(a[0]+b[0]+25.19)/0.018015:.0f} +- {a[1]/0.018015:.0f} J/(kg K)')
        if (360,40) in K: a2,b2=s(1,K[360,40],K[300,40]),s(2,K[360,40],K[300,40]); q,dq=2*a2[0]-a[0]+2*b2[0]-b[0],np.hypot(2*a2[1],a[1]); print(f'  {law} no faces: {q+25.19:.1f} +- {dq:.1f} J/(mol K) = {(q+25.19)/0.018015:.0f} +- {dq/0.018015:.0f} J/(kg K)')
