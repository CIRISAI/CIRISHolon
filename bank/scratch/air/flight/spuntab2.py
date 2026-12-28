# the flights' tables of two O2 with each arrangement of their spins: spuntab.py FOLDER OUTDIR     (k_O2_O2s2: alike, E; s1: E - 2 j; s0: E - 3 j; j with what the exact solves add, spin3.py, laid between the two middles)
import sys; F,O=sys.argv[1:3]; sys.argv=['x']; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/air/flight/tab.py').read().split("\nif __name__")[0]); gas.A=A+'ends/'+F+'/'; import airspin, spin3
airspin.A=A; airspin.G.A=gas.A; law=spin3.Full(300.0); L5=law.line('O2')[:,2]; half=LEN['O2']*B0/2; sites=list(L5)+[law.js*half,-law.js*half]; at=[0,1,5,6,4]
def T(m):
    def t(i,j,d):
        o=np.zeros_like(d)
        if i<5 and j<5:
            for al,c in law.E.items(): o+=c[i,j]*np.exp(-al*(d-3.0))
            for n,c in law.R.items(): o-=c[i,j]*damp(d,n)*(4.0/d)**n
            o+=law.Q[i,j]/d
        if i in at and j in at:
            for al,c in law.J.items(): o-=m*c[at.index(i),at.index(j)]*np.exp(-al*(d-3.0))
        if i==4 and j==4: o-=m*spin3.more(d)
        return o
    return t
for m,n in ((0,'s2'),(2,'s1'),(3,'s0')): put(O+'/k_O2_O2'+n+'.txt',gas.MASS['O2'],gas.MASS['O2'],LEN['O2']*B0,LEN['O2']*B0,sites,sites,T(m)); print(n,'laid',flush=True)
# by hand: the tables' sums of pairs beside the law at one turned place
rng=np.random.default_rng(1); ta,pa,tb,pb=[np.array([v]) for v in (1.1,0.4,2.0,1.7)]; r=np.array([3.4]); e=np.array([np.sin(ta[0])*np.cos(pa[0]),np.sin(ta[0])*np.sin(pa[0]),np.cos(ta[0])]); f=np.array([np.sin(tb[0])*np.cos(pb[0]),np.sin(tb[0])*np.sin(pb[0]),np.cos(tb[0])]); PA=np.array([[z*e for z in L5]]); PB=np.array([[z*f for z in L5]]); u=gas.Law.u(law,PA,PB,r)[0,0]; j=law.j(PA,PB,r)[0,0]
for m,n in ((0,'s2'),(2,'s1'),(3,'s0')): s=sum(T(m)(i,k,np.array([np.linalg.norm(np.array([0,0,3.4])+sites[k]*f-sites[i]*e)]))[0] for i in range(7) for k in range(7)); print(n,'by the tables %.6f, by the laws %.6f'%(s,u-m*j))
# and by the files as written: the same turned place, read back as the flights read it
def back(n):
    f=open(O+'/k_O2_O2'+n+'.txt'); f.readline(); s1=[float(x) for x in f.readline().split()]; s2=[float(x) for x in f.readline().split()]; st,N_=f.readline().split(); st,N_=float(st),int(N_); t=np.loadtxt(f)[:,0].reshape(len(s1),len(s2),N_); tot=0.0
    for i in range(len(s1)):
        for k in range(len(s2)): x=((np.array([0,0,3.4])+s2[k]*f_-s1[i]*e)**2).sum()/st; c=int(x); tot+=t[i,k,c]*(1-x+c)+t[i,k,c+1]*(x-c)
    return tot,st
f_=f
for m,n in ((0,'s2'),(2,'s1'),(3,'s0')): v,st=back(n); print(n,'read back from its file %.5f, step of the squares %.3g; by the laws %.5f'%(v,st,u-m*j)); assert abs(v-(u-m*j))<2e-3
