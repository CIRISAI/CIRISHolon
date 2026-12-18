"""Exact sweep L = 1..LMAX: the set of periods against the theorem
   L odd: divisors of L;  L even: divisors of L, plus 3 and 6 when 8 | L.
Also: L odd -> returning modes = 3L-2;  L = 2^e >= 8 -> the dyadic counts."""
import sys, time, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from census_exact import census
LMAX = int(sys.argv[1]) if len(sys.argv) > 1 else 48
bad = 0
for L in range(1, LMAX + 1):
    t = time.time()
    counts, NM, _, _ = census(L)
    got = sorted(k for k in counts if k)
    divs = {d for d in range(1, L + 1) if L % d == 0}
    pred = set(divs)
    if L % 2 == 0 and L % 8 == 0:
        pred |= {3, 6}
    ok = set(got) == pred
    extra = ""
    ret = sum(v for k, v in counts.items() if k)
    if L % 2 == 1:
        okc = ret == 3 * L - 2 and all(counts[d] == (1 if d == 1 else 3 * __import__('sympy').totient(d)) for d in divs)
        ok = ok and okc
        extra = f" returning={ret} (3L-2={3*L-2})"
    if L >= 8 and (L & (L - 1)) == 0:
        exp = {1: 4, 2: 4, 3: 48, 6: 48, 4: L**3 - (L - 2)**3}
        f = 3
        while 2**f <= L:
            exp[2**f] = 3 * 2**(f + 1); f += 1
        okd = {k: v for k, v in counts.items() if k} == exp
        ok = ok and okd
        extra += f" dyadic counts match: {okd}"
    bad += (not ok)
    print(f"L={L:2d} periods={got} theorem={'ok' if ok else 'MISMATCH ' + str(sorted(pred))}{extra}  ({time.time()-t:.1f}s)")
print("mismatches:", bad)
