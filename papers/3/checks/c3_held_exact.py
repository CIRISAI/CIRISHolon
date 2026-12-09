# Exact recomputation on the grid k = (pi/4) j, j in Z_8^3, in Q(sqrt2): held sets, turn fractions, orbits.
import itertools, numpy as np
from fractions import Fraction as Fr
from qs2 import Q2,cosj,sinj
SUBS=[(0,1),(1,1),(2,2),(1,1),(0,1),(1,1),(2,1),(0,2),(2,1),(1,1),(2,1),(0,1),(1,2),(0,1),(2,1)]
def qmul(a,b):
    a0,a1,a2,a3=a; b0,b1,b2,b3=b
    return (a0*b0-a1*b1-a2*b2-a3*b3,a0*b1+a1*b0+a2*b3-a3*b2,a0*b2+a2*b0+a3*b1-a1*b3,a0*b3+a3*b0+a1*b2-a2*b1)
def frame(o,j):
    a,b,c=o; C=[cosj(x) for x in j]; S=[sinj(x) for x in j]
    q=[0,0,0,0]; q[0]=C[a]*C[b]*C[c]; q[1+a]=C[b]*C[c]*S[a]; q[1+b]=C[c]*S[b]; q[1+c]=S[c]
    return tuple(Q2(0)+x for x in q)
def beat(j): return qmul(frame((2,0,1),j),qmul(frame((1,2,0),j),frame((0,1,2),j)))
def rotv(a,ang,v):  # rotate v about e_a by angle ang*pi/4 (right hand), = q v q^-1 for q=rot(a,ang*pi/8)
    c,s=cosj(ang),sinj(ang); v=list(v); b,cc=(a+1)%3,(a+2)%3
    vb,vc=v[b],v[cc]; v[b]=c*vb-s*vc; v[cc]=s*vb+c*vc; return v
def g(s,j):
    a,n=SUBS[s]; return 1-cosj(n*j[a])
def cum(j,p): return sum((g(s,j) for s in range(p)),Q2(0))
# numerical cross-check of rotv convention against quaternion conjugation
import math
def qn(a,th): q=[math.cos(th),0,0,0]; q[1+a]=math.sin(th); return q
def qmn(a,b):
    a0,a1,a2,a3=a; b0,b1,b2,b3=b
    return [a0*b0-a1*b1-a2*b2-a3*b3,a0*b1+a1*b0+a2*b3-a3*b2,a0*b2+a2*b0+a3*b1-a1*b3,a0*b3+a3*b0+a1*b2-a2*b1]
for a in range(3):
    q=qn(a,3*math.pi/8); qi=[q[0],-q[1],-q[2],-q[3]]; r=qmn(q,qmn([0,.3,.5,.7],qi))[1:]
    e=rotv(a,3,[Q2(Fr(3,10)),Q2(Fr(1,2)),Q2(Fr(7,10))]); assert max(abs(r[i]-e[i].f()) for i in range(3))<1e-12
held={}
for j in itertools.product(range(8),repeat=3):
    P=beat(j); v=list(P[1:])
    if all(x.iszero() for x in v): continue
    places=[]
    for p in range(15):
        if p>0:
            a,n=SUBS[p-1]; v=rotv(a,n*j[a],v)
        if v[0]==v[1] and v[1]==v[2]: places.append(p)
    if places: held[j]=(places,P[0])
print('exact held modes on pi/4 grid:',len(held))
fl=np.load('held32.npy'); fl=set(tuple(int(x)//4 for x in r) for r in fl)
print('same set as float survey on 32-lattice:',fl==set(held))
from collections import Counter
print('place counts:',[sum(p in h[0] for h in held.values()) for p in range(15)])
print('place-set sizes:',Counter(len(h[0]) for h in held.values()))
print('beat half-trace values:',Counter(str(h[1]) for h in held.values()))
one=Counter(h[0][0] for h in held.values() if len(h[0])==1); print('one-place places:',sorted(one.items()))
sig=lambda j:(j[2],j[0],j[1])
orbs=set(frozenset([j,sig(j),sig(sig(j))]) for j in held)
print('orbits:',len(orbs),'sizes',Counter(len(o) for o in orbs),'closed:',all(all(x in held for x in o) for o in orbs))
print('sigma shifts places by 5:',all(sorted((p+5)%15 for p in held[j][0])==sorted(held[sig(j)][0]) for j in held))
Phi=lambda j:cum(j,15)
thirds=sum(1 for j in held if cum(j,5)/Phi(j)==Q2(Fr(1,3)))
print('single modes with F(5)=1/3:',thirds)
print('orbits with exact thirds at 5,10:',sum(1 for o in orbs if sum((cum(j,5) for j in o),Q2(0))==Phi(next(iter(o))) and sum((cum(j,10) for j in o),Q2(0))==2*Phi(next(iter(o)))))
vals={}
for j,(pl,_) in held.items():
    if len(pl)==1: vals.setdefault(pl[0],set()).add(str(cum(j,pl[0])/Phi(j)))
for p in sorted(vals): print('one-place F at place',p,sorted(vals[p]))
print('Phi values:',Counter(str(Phi(j)) for j in held))
print('F(5) values:',sorted(Counter(str(cum(j,5)/Phi(j)) for j in held).items()))
for nm,j in [('A',(1,2,7)),('B',(2,1,3)),('C',(2,5,7))]:
    print(nm,j,'held at',held.get(j,(None,))[0],'Phi',Phi(j),'F2',cum(j,2)/Phi(j),'F5',cum(j,5)/Phi(j),'F at held',[str(cum(j,p)/Phi(j)) for p in held.get(j,([],))[0]])
ex=[j for j,h in held.items() if h[0]==[2,4,8]]
for j in ex: print('held at 2,4,8:',j,[str(cum(j,p)/Phi(j)) for p in [2,4,8]], 'mean', (sum((cum(j,p) for p in [2,4,8]),Q2(0))/Phi(j)/3).f())
import pickle; pickle.dump({j:(h[0],str(h[1])) for j,h in held.items()},open('held_exact.pkl','wb'))
