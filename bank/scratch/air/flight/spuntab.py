# the flights' tables of two O2 with each arrangement of their spins: spuntab.py FOLDER OUTDIR     (k_O2_O2s2: alike, E; s1: E - 2 j; s0: E - 3 j)
import sys; F,O=sys.argv[1:3]; sys.argv=['x']; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/air/flight/tab.py').read().split("\nif __name__")[0]); gas.A=A+'ends/'+F+'/'; import airspin
airspin.A=A; airspin.G.A=gas.A; law=airspin.Spun(300.0); L5=law.line('O2')[:,2]; h=LEN['O2']*B0/2; sites=list(L5)+[law.js*h,-law.js*h]; at=[0,1,5,6,4]
def T(m):
    def t(i,j,d):
        o=np.zeros_like(d)
        if i<5 and j<5:
            for al,c in law.E.items(): o+=c[i,j]*np.exp(-al*(d-3.0))
            for n,c in law.R.items(): o-=c[i,j]*damp(d,n)*(4.0/d)**n
            o+=law.Q[i,j]/d
        if i in at and j in at:
            for al,c in law.J.items(): o-=m*c[at.index(i),at.index(j)]*np.exp(-al*(d-3.0))
        return o
    return t
for m,n in ((0,'s2'),(2,'s1'),(3,'s0')): put(O+'/k_O2_O2'+n+'.txt',gas.MASS['O2'],gas.MASS['O2'],LEN['O2']*B0,LEN['O2']*B0,sites,sites,T(m)); print(n,'laid',flush=True)
# by hand: the tables' sums of pairs beside the law at one turned place
rng=np.random.default_rng(1); ta,pa,tb,pb=[np.array([v]) for v in (1.1,0.4,2.0,1.7)]; r=np.array([3.4]); e=np.array([np.sin(ta[0])*np.cos(pa[0]),np.sin(ta[0])*np.sin(pa[0]),np.cos(ta[0])]); f=np.array([np.sin(tb[0])*np.cos(pb[0]),np.sin(tb[0])*np.sin(pb[0]),np.cos(tb[0])]); PA=np.array([[z*e for z in L5]]); PB=np.array([[z*f for z in L5]]); u=gas.Law.u(law,PA,PB,r)[0,0]; j=law.j(PA,PB,r)[0,0]
for m,n in ((0,'s2'),(2,'s1'),(3,'s0')): s=sum(T(m)(i,k,np.array([np.linalg.norm(np.array([0,0,3.4])+sites[k]*f-sites[i]*e)]))[0] for i in range(7) for k in range(7)); print(n,'by the tables %.6f, by the laws %.6f'%(s,u-m*j))
