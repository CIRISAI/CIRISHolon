# by hand, springs only: what eight copies leave out of the motion's energy (U + K), and what one frequency an axis adds in the coins' walk; from the walk's own four widths at 300 K
import numpy as np
from scipy.optimize import brentq
hb=0.0635077992885752; kT=8.314462618e-3*300; r=1.826444257670242*0.529177210544; s,c=0.78766998466527,0.6160973910490234; x,z=r*s,r*c; zc=2*z/18
I={'about H-H':2*(z-zc)**2+16*zc**2,'normal':2*(x*x+(z-zc)**2)+16*zc**2,'bisector':2*x*x}; W={'about H-H':0.1373,'normal':0.0831,'bisector':0.1013}
g=lambda f:f/np.tanh(f)                                   # the true share: U = K = kT/2 g(f)
def gP(f,P): k=np.arange(P); return np.sum(f*f/(f*f+P*P*np.sin(np.pi*k/P)**2))
def spread(f2,rel,F):                                      # mean over a spread of f^2: rel = its standard deviation over its mean, gamma shaped
    if rel==0: return F(np.sqrt(f2))
    a=1/rel**2; y=(np.arange(2000)+0.5)/2000; from scipy.stats import gamma; q=gamma.ppf(y,a)/a*f2; return np.mean([F(np.sqrt(v)) for v in q])
def freq(s2,inv): return brentq(lambda f:inv*(g(f)-1)/f**2-s2,1e-4,30)
M=[(n,freq(W[n]**2,hb*hb/(4*kT)/(0.01*I[n])),1) for n in I]+[('travel',freq(0.0272**2,hb*hb/(4*kT)/(0.01*18)),3)]
for n,f,k in M: print('%-10s f %.3f, %4.0f cm-1, share g-1 %.4f, eight copies %.4f, ratio %.3f'%(n,f,2*f*kT/hb/(2*np.pi*0.0299792458),g(f)-1,gP(f,8)-1,(gP(f,8)-1)/(g(f)-1)))
for rel in (0,0.3,0.5,0.7):
    one=sum(k*(g(f)-1) for n,f,k in M)*kT; true=sum(k*(spread(f*f,rel,g)-1) for n,f,k in M)*kT; eight=sum(k*(spread(f*f,rel,lambda y:gP(y,8))-1) for n,f,k in M)*kT; four=sum(k*(spread(f*f,rel,lambda y:gP(y,4))-1) for n,f,k in M)*kT
    print('spread of the springs %.1f: one frequency %.3f kJ/mol (twice the gap %.3f), true %.3f, eight copies %.3f, four %.3f; ring less coins by springs alone %.3f, true less coins %.3f, true less ring %.3f'%(rel,one,one/2,true,eight,four,eight-one,true-one,true-eight))
