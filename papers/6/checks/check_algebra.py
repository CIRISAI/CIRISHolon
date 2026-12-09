"""Closed-form statements: the read and travel are G-self-adjoint, the read is a trace-keeping semigroup, the adjoint of
R E is E R; the order law expansions on the three ladders; the closed-form 3/8; FIRST-HEAT input arithmetic."""
import sympy as sp
p, lam, mu, om = sp.symbols('p lambda mu omega', positive=True)
s = 2*sp.sqrt(p*(1-p)); g = 2*p-1
v = sp.Matrix([s, -s, g]); u = sp.Matrix([s/2, -s/2, g])
G = sp.diag(1, 1, 2)
R = lambda l: sp.eye(3) + (sp.exp(-l)-1)*v*u.T
L = sp.diag(sp.exp(-om), 1, sp.exp(-om/2))
print("u.v =", sp.simplify((u.T*v)[0]))
print("G v - 2u =", sp.simplify(G*v-2*u).T)
print("G R - R^T G =", sp.simplify(G*R(lam)-R(lam).T*G))
print("G L - L^T G =", sp.simplify(G*L-L.T*G))
print("R(l)R(m) - R(l+m) =", sp.simplify(R(lam)*R(mu)-R(lam+mu)))
print("trace row (1,1,0) R - (1,1,0) =", sp.simplify(sp.Matrix([[1,1,0]])*R(lam)-sp.Matrix([[1,1,0]])))
# G-adjoint of M is G^{-1} M^T G
adj = lambda M: G.inv()*M.T*G
print("adj(R L) - L R =", sp.simplify(adj(R(lam)*L)-L*R(lam)))
print("R fixes e2-e1? (u.(1,1,0))=", sp.simplify((u.T*sp.Matrix([1,1,0]))[0]))
# ladders: u*_k = ln(h_{k+1}/h_k)
n, z, nM = sp.symbols('n z n_M', positive=True)
# geometric: h = z (e^{1/n}-1): ratio e^{1/n}
print("geo: ln ratio =", sp.simplify(sp.log(sp.exp(1/n))))
# tau: edges z_k = sqrt(z0^2 + 2k/nM); h_k = z_{k+1}-z_k; ln(h_{k+1}/h_k) expanded in 1/nM at fixed z_k = z
k = sp.symbols('k')
eps = sp.symbols('epsilon', positive=True)  # eps = 1/nM
zk = lambda j: sp.sqrt(z**2 + 2*j*eps)
hk = zk(1)-zk(0); hk1 = zk(2)-zk(1)
print("tau: ln(h_{k+1}/h_k) =", sp.series(sp.log(hk1/hk), eps, 0, 3))
# closed form: c_max = 1 - 2/sqrt(L) = 3/8
Ls = sp.symbols('L', positive=True)
print("3/8 at L =", sp.solve(sp.Eq(1-2/sp.sqrt(Ls), sp.Rational(3,8)), Ls))
import math
# FIRST-HEAT input arithmetic
As = math.exp(3.044)*1e-10; r = 0.036; Mred = 2.435e18; gs = 228.75
V = 1.5*math.pi**2*As*r*Mred**4
T = (V/(math.pi**2/30*gs))**0.25
print(f"V^1/4 = {V**0.25:.3e} GeV, T_max = {T:.3e} GeV (stake: 4.78e15, rounded 4.8e15)")
print(f"z0 = {1.8767e16/4.8e15:.3f}, {6.4268e15/4.8e15:.3f}")
print(f"eta edges: {6.086/6.1:.4f}, {6.127/6.1:.4f}")
print(f"join line: r at T*=4.8e15: {1.9286*(4.8e15/1.8767e16)**2:.3f}; T* at r=1/2: {1.8767e16*math.sqrt(0.5/1.9286):.3e}")
print(f"d = {2*1.8207e-3*8/23*7.04:.3e}")
# FIRST-HEAT-2: the walk's first frame (t = a t_Pl) in the radiation era, T = M_Pl / sqrt(2 h a)
hh = 1.66 * math.sqrt(228.75)
for a, M in ((1.0, 1.8767e16), (3.53, 6.4268e15)):
    Tf = 1.220890e19 / math.sqrt(2 * hh * a)
    print(f"a={a}: first-frame T = {Tf:.3e} GeV, z = M/T = {M/Tf:.4f}, r_equiv = 0.036 (T/T_max)^4 = {0.036*(Tf/4.8e15)**4:.2e}")
