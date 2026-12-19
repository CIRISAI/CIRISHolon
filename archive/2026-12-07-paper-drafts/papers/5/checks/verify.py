"""Independent checks for 'Five bits of timing on a three-frame beat'.
Exact arithmetic only (fractions, sympy). Run: python3 -P verify.py"""
import itertools, sympy as sp
from fractions import Fraction as F
from collections import Counter
from math import comb

ALL = list(itertools.product([0, 1], repeat=5))          # (s1,s2,s3,w1,w2), 1 = ON = sign plus
sg = lambda x: 1 if x else -1
allowed = lambda w: sg(w[0])*sg(w[1])*sg(w[2])*sg(w[3])*sg(w[4]) == 1
W = [w for w in ALL if allowed(w)]
m = lambda w: sum(w[:3]); n = lambda w: w[3] + w[4]; b = lambda w: w[3]
t = lambda w: F(b(w)) + F(m(w), 3)                       # read time in beats
T3 = lambda w: F(w[3] - w[4], 2)
Q = lambda w, c=-1: t(w) + c
Y = lambda w, c=-1: Q(w, c) - T3(w)
ok = []
def check(name, cond):
    ok.append(cond); print(('PASS ' if cond else 'FAIL ') + name)

# P1: sixteen; w2 fixed by the other four
check('sixteen allowed words', len(W) == 16)
check('(s1,s2,s3,w1) -> word is a bijection', len({w[:4] for w in W}) == 16)
# P2: 1,3,3,1 for each beat bit; cyclic Z/3 orbits
for bb in (0, 1):
    check(f'b={bb}: counts by m are C(3,m)', [sum(1 for w in W if b(w)==bb and m(w)==j) for j in range(4)] == [comb(3, j) for j in range(4)])
cyc = lambda s: (s[2], s[0], s[1])
orbits = set()
for s in itertools.product([0,1], repeat=3):
    o = frozenset([s, cyc(s), cyc(cyc(s))]); orbits.add(o)
check('Z/3 orbits on step patterns have sizes 1,3,3,1', sorted(len(o) for o in orbits) == [1,1,3,3])
check('doublet (w1!=w2) iff m even', all((w[3]!=w[4]) == (m(w)%2==0) for w in W))

# Lean definitions, transcribed literally (StraightLine.lean, Step 6)
stepSum = lambda w: sg(w[0])+sg(w[1])+sg(w[2])
charge6 = lambda w: 3*sg(w[3]) + stepSum(w)
isospin4 = lambda w: sg(w[3]) - sg(w[4])
hyper12 = lambda w: 3*sg(w[3]) + 3*sg(w[4]) + 2*stepSum(w)
check('6Q = charge6, 4T3 = isospin4, 12Y = hyper12 on all 32 words',
      all(6*Q(w)==charge6(w) and 4*T3(w)==isospin4(w) and 12*Y(w)==hyper12(w) for w in ALL))
check('Y = m/3 + n/2 - 1', all(Y(w) == F(m(w),3)+F(n(w),2)-1 for w in W))

# The generation: colour = Lambda^{3-m}(C^3) (m=2 -> 3, m=1 -> 3bar), weak = Lambda^n(C^2)
col = lambda w: {0:'1', 1:'3b', 2:'3', 3:'1'}[m(w)]
wk = lambda w: '2' if w[3] != w[4] else '1'
content = Counter((col(w), wk(w), Y(w)) for w in W)
SM = Counter({('3','2',F(1,6)):6, ('3b','1',F(-2,3)):3, ('3b','1',F(1,3)):3,
              ('1','2',F(-1,2)):2, ('1','1',F(1)):1, ('1','1',F(0)):1})
check('content is one generation with nu^c', content == SM)
check('Q = T3 + Y in thirds, Q = t - 1', all((3*Q(w)).denominator == 1 for w in W))

# anomaly sums
dim = {'1':1, '3':3, '3b':3}
S = lambda f, ws=W: sum((f(w) for w in ws), F(0))
an = {
 'grav-U(1): sum Y': S(Y),
 'U(1)^3: sum Y^3': S(lambda w: Y(w)**3),
 'SU(2)^2 U(1): sum Y over doublet words': S(Y, [w for w in W if wk(w)=='2']),
 'SU(3)^2 U(1): sum Y over coloured words': S(Y, [w for w in W if col(w)!='1']),
 'SU(3)^3: (#words in 3) - (#words in 3bar)': S(lambda w: {'3':1,'3b':-1,'1':0}[col(w)]),
 'sum Q': S(Q),
}
for k, v in an.items(): check(k + ' = 0', v == 0)
ndoub = sum(1 for w in W if wk(w)=='2') // 2
check(f'Witten: number of doublets {ndoub} is even', ndoub % 2 == 0)
check('sin^2 = sum T3^2 / sum Q^2 = 3/8', S(lambda w: T3(w)**2)/S(lambda w: Q(w)**2) == F(3,8))
print('   sum T3^2 =', S(lambda w: T3(w)**2), ' sum Q^2 =', S(lambda w: Q(w)**2))

# Affine charges in the counts: anomaly sums
A, B, G, c = sp.symbols('a b g c')
Ya = lambda w: A*m(w) + B*n(w) + G
lin = [sp.factor(sum(Ya(w) for w in ws)) for ws in (W, [w for w in W if wk(w)=='2'], [w for w in W if col(w)!='1'])]
print('   linear sums:', lin)
cub = sp.expand(sum(Ya(w)**3 for w in W).subs(G, -(3*A+2*B)/2))
check('linear sums are 8L, 4L, 6L with L = 3a+2b+2g', [sp.expand(x) for x in lin] == [sp.expand(k*(3*A+2*B+2*G)) for k in (8,4,6)])
check('cubic sum vanishes when L = 0', cub == 0)
Yc = lambda w: sp.Rational(m(w),3) + sp.Rational(n(w),2) + c
cc = sp.factor(sum(Yc(w)**3 for w in W)); print('   sum Y_c^3 =', cc, '; sum Y_c =', sp.factor(sum(Yc(w) for w in W)))
check('sum Y_c^3 = 2(c+1)(8c^2+16c+13)', sp.expand(cc - 2*(c+1)*(8*c**2+16*c+13)) == 0)
# sign moments
for k in (1,3):
    ok_m = all(sum(sp.prod([sg(w[i]) for i in idx]) for w in W) == 0
               for idx in itertools.combinations_with_replacement(range(5), k)
               if any(idx.count(i) % 2 for i in range(5)))
    check(f'odd sign moments of degree {k} vanish on allowed words', ok_m)

# Odd parity: the conjugate generation
Wodd = [w for w in ALL if not allowed(w)]
codd = Counter((col(w), wk(w), Y(w)) for w in Wodd)
conj = Counter({({'3':'3b','3b':'3','1':'1'}[k[0]], k[1], -k[2]): v for k, v in SM.items()})
check('odd parity gives exactly the conjugate generation', codd == conj)
check('odd parity is anomaly-free too (sum Y, sum Y^3)', S(Y, Wodd) == 0 and S(lambda w: Y(w)**3, Wodd) == 0)

# Table rows
print('\nTABLE (s1s2s3 w1w2 | m b t | Q T3 Y | colour weak)')
fmt = lambda x: ('$' + ('-' if x < 0 else '+' if x > 0 else '') + (r'\tfrac{%d}{%d}' % (abs(x.numerator), x.denominator) if x.denominator != 1 else str(abs(x.numerator))) + '$') if x != 0 else '$0$'
for w in sorted(W, key=lambda w: (b(w), m(w), [-x for x in w])):
    print(''.join('+' if x else '-' for x in w[:3]), ''.join('+' if x else '-' for x in w[3:]), m(w), b(w), t(w), Q(w), T3(w), Y(w), col(w), wk(w))

# ---- Revision checks ----
# Words built from timing data: start phase p in {1,2,3}, count m, beat bits (w1,w2)
def Sint(p, mm): return {((p - 1 + k) % 3) + 1 for k in range(mm)}
built = set(); fib = Counter()
for p in (1,2,3):
    for mm in range(4):
        fr = tuple(1 if i in Sint(p,mm) else 0 for i in (1,2,3))
        fib[fr] += 1
        for w1 in (0,1):
            for w2 in (0,1):
                w = fr + (w1, w2)
                if allowed(w): built.add(w)
check('(start phase, count, beat bits) give exactly the 16 allowed words', built == set(W))
check('every frame pattern is a cyclic interval S(p,m)', len(fib) == 8)
check('fibres: 3 start phases per pattern for m=0,3, one for m=1,2', all(fib[f] == (3 if sum(f) in (0,3) else 1) for f in fib))
check('S(p+1,m) = rho S(p,m)', all(tuple(1 if i in Sint(p%3+1,mm) else 0 for i in (1,2,3)) == (lambda s:(s[2],s[0],s[1]))(tuple(1 if i in Sint(p,mm) else 0 for i in (1,2,3))) for p in (1,2,3) for mm in range(4)))
# quantum numbers unchanged: recompute content from built words
check('content from timing-built words unchanged', Counter((col(w), wk(w), Y(w)) for w in built) == SM)
# Baez-Huerta charge in their bits (u,d,r,g,b) = (w1,w2,1-s1,1-s2,1-s3): Q = u - (r+g+b)/3
check('Q_{-1} = u - (r+g+b)/3 (Baez-Huerta) on all 32 words', all(Q(w) == w[3] - F(3 - m(w), 3) for w in ALL))
# centring: mean read time is 1
check('mean read time over W is 1', (sum((t(w) for w in W), F(0)) / 16) == 1)
# record convention: j = 3 - m gives the same charge
check('b - j/3 with j = 3 - m equals Q_{-1}', all(F(b(w)) - F(3 - m(w), 3) == Q(w) for w in ALL))
# u(5) element diag(a,a,a,b,b) on Lambda^ev (x) det^-1/2: alpha=-a, beta=b, gamma=(3a-2b)/2, L=0
a_, b2 = sp.symbols('a_ b2')
check('u(5) parametrisation has L = 0', sp.simplify(3*(-a_) + 2*b2 + 2*(3*a_ - 2*b2)/2) == 0)
check('B-L = 2m/3 - 1 is affine with L = 0', 3*F(2,3) + 0 + 2*(-1) == 0)
# referee counterexample: Y = +1 on u^c class (m=1,n=0), -1 on d^c class (m=1,n=2): all four sums vanish
Yx = lambda w: 1 if (m(w),n(w)) == (1,0) else (-1 if (m(w),n(w)) == (1,2) else 0)
check('non-affine counterexample: all four abelian sums vanish',
      S(Yx) == 0 and S(lambda w: Yx(w)**3) == 0 and S(Yx, [w for w in W if wk(w)=='2']) == 0 and S(Yx, [w for w in W if col(w)!='1']) == 0)
print('\nALL PASS (with revision)' if all(ok) else '\nSOME FAILED')

