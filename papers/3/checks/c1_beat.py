# Beat P = F(2,0,1) F(1,2,0) F(0,1,2) (time order right to left), quaternion form.
import sympy as sp
C=sp.symbols('C0:3',real=True); S=sp.symbols('S0:3',real=True)
def qmul(a,b):
    a0,a1,a2,a3=a; b0,b1,b2,b3=b
    return (a0*b0-a1*b1-a2*b2-a3*b3,
            a0*b1+a1*b0+a2*b3-a3*b2,
            a0*b2+a2*b0+a3*b1-a1*b3,
            a0*b3+a3*b0+a1*b2-a2*b1)
def frame(a,b,c):
    # quaternion of e^{-i k_a s_a/2} e^{-i k_b s_b/2} e^{-i k_c s_c} e^{-i k_b s_b/2} e^{-i k_a s_a/2}; unit q_j <-> -i sigma_j
    q=[0,0,0,0]; q[0]=C[a]*C[b]*C[c]; q[1+a]=C[b]*C[c]*S[a]; q[1+b]=C[c]*S[b]; q[1+c]=S[c]
    return tuple(q)
# numeric check of frame closed form against direct product of half-angle rotations
import math,random
def rot(a,th):
    q=[math.cos(th),0,0,0]; q[1+a]=math.sin(th); return q
def qm(a,b):
    a0,a1,a2,a3=a; b0,b1,b2,b3=b
    return [a0*b0-a1*b1-a2*b2-a3*b3,a0*b1+a1*b0+a2*b3-a3*b2,a0*b2+a2*b0+a3*b1-a1*b3,a0*b3+a3*b0+a1*b2-a2*b1]
def framen(o,k):
    a,b,c=o
    A=rot(a,k[a]/2);B=rot(b,k[b]/2);Cc=rot(c,k[c])
    return qm(A,qm(B,qm(Cc,qm(B,A))))
random.seed(1)
for _ in range(5):
    k=[random.uniform(-3,3) for _ in range(3)]
    sub={**{C[i]:math.cos(k[i]) for i in range(3)},**{S[i]:math.sin(k[i]) for i in range(3)}}
    for o in [(0,1,2),(1,2,0),(2,0,1)]:
        f=[float(x.subs(sub)) for x in frame(*o)]; g=framen(o,k)
        assert max(abs(f[i]-g[i]) for i in range(4))<1e-13
P=qmul(frame(2,0,1),qmul(frame(1,2,0),frame(0,1,2)))
rel={S[i]**2:1-C[i]**2 for i in range(3)}
def red(e):
    e=sp.expand(e)
    for _ in range(4): e=sp.expand(e.subs({S[i]**2:1-C[i]**2 for i in range(3)}).subs({S[i]**3:S[i]*(1-C[i]**2) for i in range(3)}))
    return e
s=red(P[0])
print('half-trace of beat:'); print(sp.factor(s)); print(s)
# cyclic invariance: k -> sigma k = (k2,k0,k1)
sig={C[0]:C[2],C[1]:C[0],C[2]:C[1],S[0]:S[2],S[1]:S[0],S[2]:S[1]}
print('cyclic invariant:', red(s - s.subs(sig,simultaneous=True))==0)
tr={C[0]:C[1],C[1]:C[0],S[0]:S[1],S[1]:S[0]}
print('transposition 01 invariant:', red(s - s.subs(tr,simultaneous=True))==0)
fl={S[0]:-S[0],S[1]:-S[1]}
print('even flip invariant:', red(s-s.subs(fl,simultaneous=True))==0)
fl1={S[0]:-S[0]}
print('single flip invariant:', red(s-s.subs(fl1,simultaneous=True))==0)
import pickle; pickle.dump((s,[red(x) for x in P]),open('beat.pkl','wb'))
