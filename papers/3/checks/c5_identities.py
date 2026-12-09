# Conjugation identities, the shift of the turn quantity, the thirds, and the weighted-axis law, at random momenta.
import numpy as np, sympy as sp
X=np.array([[0,1],[1,0]],complex);Y=np.array([[0,-1j],[1j,0]]);Z=np.array([[1,0],[0,-1]],complex);sig=[X,Y,Z];I2=np.eye(2)
SUBS=[(0,1),(1,1),(2,2),(1,1),(0,1),(1,1),(2,1),(0,2),(2,1),(1,1),(2,1),(0,1),(1,2),(0,1),(2,1)]
def T(s,k):
    a,n=SUBS[s]; th=n*k[a]/2; return np.cos(th)*I2-1j*np.sin(th)*sig[a]
def Pp(k,p):
    M=I2.copy()
    for j in range(15): M=T((p+j)%15,k)@M
    return M
sg=lambda k:np.array([k[2],k[0],k[1]])
V=(I2-1j*(X+Y+Z))/2
assert all(np.allclose(V@sig[a]@V.conj().T,sig[(a+1)%3]) for a in range(3))
rng=np.random.default_rng(3); worst=0
for _ in range(100):
    k=rng.uniform(-np.pi,np.pi,3)
    for p in range(15):
        worst=max(worst,np.abs(V@Pp(k,p)@V.conj().T-Pp(sg(k),(p+5)%15)).max())
    F0=T(4,sg(k))@T(3,sg(k))@T(2,sg(k))@T(1,sg(k))@T(0,sg(k))
    worst=max(worst,np.abs(Pp(sg(k),0)-np.linalg.inv(F0)@V@Pp(k,0)@V.conj().T@F0).max())
    # frame alone is not covariant
print('conjugation identities, worst entry error:',worst)
k=np.array([0.3,0.7,1.1]); F=lambda k,o:Pp  # frame non-covariance
def frame(o,k):
    a,b,c=o; A=np.cos(k[a]/2)*I2-1j*np.sin(k[a]/2)*sig[a]; B=np.cos(k[b]/2)*I2-1j*np.sin(k[b]/2)*sig[b]; C=np.cos(k[c])*I2-1j*np.sin(k[c])*sig[c]
    return A@B@C@B@A
print('V F012(k) V^+ - F012(sigma k), max:',np.abs(V@frame((0,1,2),k)@V.conj().T-frame((0,1,2),sg(k))).max(),' - F120(sigma k):',np.abs(V@frame((0,1,2),k)@V.conj().T-frame((1,2,0),sg(k))).max())
# symbolic: thirds and the weighted-axis law, exact in the cosines
c=sp.symbols('c0:3'); d=sp.symbols('d0:3')  # c=cos k, d=cos 2k
g=lambda s,cc,dd:1-(cc[SUBS[s][0]] if SUBS[s][1]==1 else dd[SUBS[s][0]])
perm=lambda v:(v[2],v[0],v[1])
orb=[(c,d),(perm(c),perm(d)),(perm(perm(c)),perm(perm(d)))]
cum=lambda p,cc,dd,w=lambda s:1:sum(w(s)*g(s,cc,dd) for s in range(p))
Phi=cum(15,c,d)
print('orbit sums at 5,10 minus Phi,2Phi:',sp.expand(sum(cum(5,*o) for o in orb)-Phi),sp.expand(sum(cum(10,*o) for o in orb)-2*Phi))
eps=sp.symbols('epsilon')
A1=sum(1-ci for ci in c);A2=sum(1-di for di in d)
for a in range(3):
    w=lambda s:1+eps*int(SUBS[s][0]==a)
    tot=sum(cum(15,*o,w) for o in orb)
    S=[sp.simplify(sum(cum(5*(j+1),*o,w)-cum(5*j,*o,w) for o in orb)/tot-sp.Rational(1,3)) for j in range(3)]
    z=eps*(2*A1-A2)/(3*Phi*(3+eps))
    dbl=[j for j in range(3) if SUBS[5*j+2][0]==a][0]
    ok=all(sp.simplify(S[j]-(-2*z if j==dbl else z))==0 for j in range(3))
    print('axis',a,'double-step frame',dbl,'law -2z,+z,+z exact:',ok)
w=lambda s:1+eps
print('even weighting leaves single-wave shares:',all(sp.simplify(cum(p,c,d,w)/cum(15,c,d,w)-cum(p,c,d)/Phi)==0 for p in range(16)))
# single wave counterexample at k=(pi/4,pi/2,-pi/4), first order
r2=sp.sqrt(2); sub={c[0]:r2/2,c[1]:0,c[2]:r2/2,d[0]:0,d[1]:-1,d[2]:0}
w=lambda s:1+eps*int(SUBS[s][0]==0)
fs=[sp.nsimplify(sp.simplify(sp.diff((cum(5*(j+1),c,d,w)-cum(5*j,c,d,w))/cum(15,c,d,w),eps).subs(eps,0).subs(sub))) for j in range(3)]
print('single wave A, d(frame shares)/d eps, axis 1 driven:',[sp.radsimp(x) for x in fs])
