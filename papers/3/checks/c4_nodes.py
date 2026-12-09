# Nodes of the beat (P = +-1): closed form of the half-trace, independent multistart search, and the listed 36.
import numpy as np, itertools, math, pickle, sympy as sp
from scipy.optimize import minimize
def s_of(k):
    c=np.cos(k); sn=np.sin(k); p=c.prod(); e1=c.sum(); e2=c[0]*c[1]+c[0]*c[2]+c[1]*c[2]; sg=sn.prod()
    return p**3-p*(1-p)*(e1+e2)+sg*(1-p)**2
# check closed form and the reduced form against the quaternion product
def qm(a,b):
    a0,a1,a2,a3=a; b0,b1,b2,b3=b
    return [a0*b0-a1*b1-a2*b2-a3*b3,a0*b1+a1*b0+a2*b3-a3*b2,a0*b2+a2*b0+a3*b1-a1*b3,a0*b3+a3*b0+a1*b2-a2*b1]
def rot(a,th): q=[math.cos(th),0,0,0]; q[1+a]=math.sin(th); return q
SUBS=[(0,1),(1,1),(2,2),(1,1),(0,1),(1,1),(2,1),(0,2),(2,1),(1,1),(2,1),(0,1),(1,2),(0,1),(2,1)]
def P(k):
    q=[1,0,0,0]
    for a,n in SUBS: q=qm(rot(a,n*k[a]/2),q)
    return q
rng=np.random.default_rng(0)
for _ in range(200):
    k=rng.uniform(-np.pi,np.pi,3); c=np.cos(k); p=c.prod(); Pi=(1+c).prod(); sg=np.sin(k).prod()
    assert abs(P(k)[0]-s_of(k))<1e-13 and abs(s_of(k)-(p+(1-p)*(sg*(1-p)-p*Pi)))<1e-13
print('closed form matches product at 200 random k')
# multistart: minimise 1-s^2 (zero exactly at nodes)
f=lambda k:1-s_of(k)**2
sols=[]
g=np.linspace(-np.pi,np.pi,17)[:-1]+0.07
for k0 in itertools.product(g,repeat=3):
    r=minimize(f,np.array(k0),method='BFGS',options={'gtol':1e-14})
    if r.fun<1e-12:
        # Newton-polish by a second solve
        r=minimize(f,r.x,method='Nelder-Mead',options={'xatol':1e-13,'fatol':1e-26,'maxiter':4000})
        sols.append(np.mod(r.x+np.pi,2*np.pi)-np.pi)
uniq=[]
for x in sols:
    if not any(np.linalg.norm(np.mod(x-u+np.pi,2*np.pi)-np.pi)<1e-4 for u in uniq): uniq.append(x)
print('starts',16**3,'converged to nodes',len(sols),'distinct nodes',len(uniq))
th=math.asin((math.sqrt(5)-1)/2)
listed=[np.zeros(3)]
for a in range(3):
    for n in [1,2,4,5]: v=np.zeros(3); v[a]=n*np.pi/3; listed.append(v)
for c in itertools.product([0,np.pi],repeat=3):
    if any(c): listed.append(np.array(c))
for e in itertools.product([1,-1],repeat=3): listed.append(np.pi/2*np.array(e))
for e in itertools.product([1,-1],repeat=3):
    if np.prod(e)<0: listed.append(th*np.array(e)); listed.append((np.pi-th)*np.array(e))
listed=[np.mod(x+np.pi,2*np.pi)-np.pi for x in listed]
print('listed',len(listed),'max |1-|s|| at listed',max(abs(1-abs(s_of(x))) for x in listed))
match=all(any(np.linalg.norm(np.mod(x-u+np.pi,2*np.pi)-np.pi)<1e-4 for u in uniq) for x in listed) and len(uniq)==len(listed)
print('search set equals listed set:',match)
print('signs: +1 at',sum(1 for x in listed if s_of(x)>0),' -1 at',sum(1 for x in listed if s_of(x)<0))
# exact: off-axis node, sin t = (sqrt5-1)/2, cos^2 t = sin t
st=(sp.sqrt(5)-1)/2; ct2=st
c=sp.sqrt(ct2); p=c**3; e1=3*c; e2=3*ct2; sg=-st**3
print('exact s at off-axis node theta*(1,1,-1):',sp.simplify(sp.expand(p**3-p*(1-p)*(e1+e2)+sg*(1-p)**2)))
c=-sp.sqrt(ct2); p=c**3; e1=3*c; e2=3*ct2; sg=-st**3
print('exact s at (pi-theta)*(1,1,-1):',sp.simplify(sp.expand(p**3-p*(1-p)*(e1+e2)+sg*(1-p)**2)))
