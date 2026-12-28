# what slope and curve at +-h leave of the ground level and of the step 0-1 of an arm in a neighbour's pull: one arm, the lone water's own energy along it plus the scanned gain
import json,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; KJ=2625.499639; CM=219474.63; h=0.2265398977419864
mu=1822.888486*(1.00782503223*15.9949146196/(1.00782503223+15.9949146196))
x=np.linspace(-0.75,1.15,381); dx=x[1]-x[0]; n=len(x)
K=np.zeros((n,n)); i=np.arange(n); d=i[:,None]-i[None]; np.fill_diagonal(d,1); K=((-1.0)**d)*2/d**2; np.fill_diagonal(K,np.pi**2/3); K/=2*mu*dx*dx
def lev(v): e=np.linalg.eigvalsh(K+np.diag(v)); return e[:3]
for R in ('2.65','2.75','2.85'):
    A=np.array([json.loads(l) for l in open(D+f'sc_{R}.txt')]); q=A[:,0]
    for k,nm in ((1,'mean field'),(2,'second order')):
        lone=np.polynomial.Polynomial.fit(q,(A[:,k+2]-A[:,k+2].min())/KJ,8); gain=np.polynomial.Polynomial.fit(q,A[:,k]/KJ,7); L=lone(x); L=np.where(x<-0.5,lone(-0.5)+lone.deriv()(-0.5)*(x+0.5)+2*(x+0.5)**2,L); L=np.where(x>0.85,np.maximum(L,lone(0.85)),L)
        x2=np.clip(x,-0.5,0.85); g=(gain(h)-gain(-h))/(2*h); c=(gain(h)+gain(-h)-2*gain(0.0))/h**2; e0=lev(L); full=lev(L+gain(x2)); two=lev(L+gain(0.0)+g*x2+0.5*c*x2**2)
        print(R,nm,'slope %.2f curve %.2f | step 0-1: lone %.0f, scanned %+.0f, slope and curve %+.0f | ground level less at rest: scanned %.3f, slope and curve %.3f kJ/mol'%(g*KJ,c*KJ,(e0[1]-e0[0])*CM,(full[1]-full[0]-e0[1]+e0[0])*CM,(two[1]-two[0]-e0[1]+e0[0])*CM,(full[0]-e0[0]-gain(0.0))*KJ,(two[0]-e0[0]-gain(0.0))*KJ))
