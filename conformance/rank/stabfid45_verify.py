#!/usr/bin/env python3
"""stabfid45_verify.py -- independent verifier for STABFID-45 (conformance/rank/STABFID45_PREREG.md).

Shares NO code with stabfid4_n9_cuda.cu / stabfid5_n10_cuda.cu / the witness variants. Everything
here is exact: Python ints, fractions.Fraction, and numpy int64 only where overflow is impossible
(every numpy sum below is of at most 2^10 terms of magnitude <= 2^10 -- bounded by 2^20).

Sub-commands:
  selftest                  the verifier's own known cases (prereg G1 instrument, step 2)
  brute5                    G2: F(K_5^(3)) by two independent exhaustive methods (A flats, B Lagrangians)
  real-reduction            G3-real: full complex (with c) vs real-only (c = 0), exhaustive
  verify-witness FILE       G1/P3/P2a: certify the witnesses in FILE against their targets
  probe-check FILE          G3-half: per-task GPU `tot` vs Python brute force over all last columns
  plants FILE               P2a and P3 on the committed witnesses of the staked targets
  orbits-check LOG          the device's graph-orbit table vs orbits recomputed here
  export IN OUT             re-verify the witnesses and write the machine-readable record
  coverage                  G4 arithmetic: count identity, per-sector counts, graph-orbit weights
"""
import sys, json, itertools, random
from fractions import Fraction
from math import prod
import numpy as np

# ----------------------------------------------------------------------------------------------
# Targets, built from their definitions (a sign (-1)^{number of triples of ones}).
# ----------------------------------------------------------------------------------------------
def triples_of(block):
    return list(itertools.combinations(block, 3))

TARGETS = {
    'ccz':    (3,  [(0, 1, 2)]),
    'k4':     (4,  triples_of(range(4))),
    'k5':     (5,  triples_of(range(5))),
    'ccz2':   (6,  [(0, 1, 2), (3, 4, 5)]),
    'ccz_k4': (7,  [(0, 1, 2)] + triples_of(range(3, 7))),
    'k4x2':   (8,  triples_of(range(4)) + triples_of(range(4, 8))),
    'ccz3':   (9,  [(0, 1, 2), (3, 4, 5), (6, 7, 8)]),
    'k5x2':   (10, triples_of(range(5)) + triples_of(range(5, 10))),
}

def target_signs(name):
    n, triples = TARGETS[name]
    out = []
    for x in range(1 << n):
        cnt = 0
        for (a, b, c) in triples:                       # literal count of triples of ones
            if (x >> a) & 1 and (x >> b) & 1 and (x >> c) & 1:
                cnt += 1
        out.append(-1 if cnt & 1 else 1)
    return n, out

# ----------------------------------------------------------------------------------------------
# F_2 helpers
# ----------------------------------------------------------------------------------------------
def parity(x):
    return bin(x).count('1') & 1

def xor_basis(vecs):
    basis = []
    for v in vecs:
        for b in basis:
            v = min(v, v ^ b)
        if v:
            basis.append(v)
            basis.sort(reverse=True)
    return basis

def span(basis):
    out = [0]
    for b in basis:
        out = out + [x ^ b for x in out]
    return out

def solve_dot(ws, ts, n):
    """u with u.w_i = t_i for all i (the w_i independent)."""
    rows = [[w, t] for w, t in zip(ws, ts)]
    piv, r = [], 0
    for col in range(n):
        p = None
        for i in range(r, len(rows)):
            if (rows[i][0] >> col) & 1:
                p = i
                break
        if p is None:
            continue
        rows[r], rows[p] = rows[p], rows[r]
        for i in range(len(rows)):
            if i != r and (rows[i][0] >> col) & 1:
                rows[i][0] ^= rows[r][0]
                rows[i][1] ^= rows[r][1]
        piv.append(col)
        r += 1
    assert r == len(rows), "dependent directions"
    u = 0
    for i, col in enumerate(piv):
        if rows[i][1]:
            u |= 1 << col
    return u

def nullspace(ws, n):
    """basis of {c in F_2^n : c.w = 0 for all w in ws}."""
    rows = [w for w in ws]
    piv, r = [], 0
    for col in range(n):
        p = None
        for i in range(r, len(rows)):
            if (rows[i] >> col) & 1:
                p = i
                break
        if p is None:
            continue
        rows[r], rows[p] = rows[p], rows[r]
        for i in range(len(rows)):
            if i != r and (rows[i] >> col) & 1:
                rows[i] ^= rows[r]
        piv.append(col)
        r += 1
    free = [c for c in range(n) if c not in piv]
    out = []
    for f in free:
        c = 1 << f
        for i, p in enumerate(piv):
            if (rows[i] >> f) & 1:
                c |= 1 << p
        out.append(c)
    return out

def gauss_binom(n, k):
    return prod(2 ** (n - i) - 1 for i in range(k)) // prod(2 ** (i + 1) - 1 for i in range(k))

def fwht(a):
    a = np.array(a, dtype=np.int64).copy()
    h = 1
    while h < len(a):
        a = a.reshape(-1, 2, h)
        u, v = a[:, 0].copy(), a[:, 1].copy()
        a[:, 0], a[:, 1] = u + v, u - v
        a = a.reshape(-1)
        h <<= 1
    return a

# ----------------------------------------------------------------------------------------------
# Gaussian-integer vectors and the stabilizer-state certifier
# ----------------------------------------------------------------------------------------------
UNIT = [(1, 0), (0, 1), (-1, 0), (0, -1)]               # i^e
UNITSET = set(UNIT)

def gmul(a, b):
    return (a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0])

def gconj(a):
    return (a[0], -a[1])

def apply_pauli(v, n, a, u, eps):
    """(eps X^a Z^u v)[x] = eps (-1)^{u.(x^a)} v[x^a]."""
    out = []
    for x in range(1 << n):
        y = x ^ a
        amp = v[y]
        if parity(u & y):
            amp = (-amp[0], -amp[1])
        out.append(gmul(eps, amp))
    return out

def certify(v, n):
    """Is v (a list of 2^n Gaussian integers) a stabilizer state up to normalisation?
    Returns (True, info) or (False, reason). A True answer carries n independent, mutually
    commuting Pauli operators eps X^a Z^u each APPLIED to v with exact result v."""
    N = 1 << n
    if len(v) != N:
        return False, "wrong length"
    S = [x for x in range(N) if v[x] != (0, 0)]
    if not S:
        return False, "zero vector"
    for x in S:
        if v[x] not in UNITSET:
            return False, "amplitude at %d is not a unit of Z[i]: %s" % (x, v[x])
    m = len(S)
    if m & (m - 1):
        return False, "support size %d is not a power of two" % m
    k = m.bit_length() - 1
    x0 = S[0]
    D = [x ^ x0 for x in S]
    B = xor_basis(D)
    if len(B) != k or len(set(D)) != (1 << k) or set(span(B)) != set(D):
        return False, "support is not an affine subspace"
    gens = []                                             # (a, u, eps)
    for w in B:
        # rho(x) = v[x^w]/v[x] on the support; need rho(x)/rho(x0) = (-1)^{u.(x^x0)}
        def rho(x):
            return gmul(v[x ^ w], gconj(v[x]))            # |v[x]| = 1, so conj is the inverse
        r0 = rho(x0)
        bits = []
        for d in B:
            q = gmul(rho(x0 ^ d), gconj(r0))
            if q == (1, 0):
                bits.append(0)
            elif q == (-1, 0):
                bits.append(1)
            else:
                return False, "phase ratio along a shift is not +-1 (not a Pauli action)"
        u = solve_dot(B, bits, n)
        # eps from x0 : v[x0] = eps (-1)^{u.(x0^w)} v[x0^w]
        t = v[x0 ^ w]
        if parity(u & (x0 ^ w)):
            t = (-t[0], -t[1])
        eps = gmul(v[x0], gconj(t))
        if eps not in UNITSET:
            return False, "no unit eps"
        if apply_pauli(v, n, w, u, eps) != v:
            return False, "X-type generator does not fix the vector (not a stabilizer state)"
        gens.append((w, u, eps))
    for c in nullspace(B, n):
        eps = (-1, 0) if parity(c & x0) else (1, 0)
        if apply_pauli(v, n, 0, c, eps) != v:
            return False, "Z-type generator does not fix the vector"
        gens.append((0, c, eps))
    if len(gens) != n:
        return False, "generator count %d != n" % len(gens)
    # independence over F_2^{2n} and explicit commutation
    if len(xor_basis([a | (u << n) for a, u, _ in gens])) != n:
        return False, "generators not independent"
    for i in range(n):
        for j in range(i + 1, n):
            ai, ui, _ = gens[i]
            aj, uj, _ = gens[j]
            if parity(ai & uj) ^ parity(aj & ui):
                return False, "generators %d,%d anticommute" % (i, j)
    return True, {"k": k, "x0": x0, "basis": B, "generators": [(a, u, list(e)) for a, u, e in gens]}

def overlap_fraction(v, signs, n):
    """exact |<v|psi>|^2 with v normalised (support 2^k, unit amplitudes) and psi = signs/2^{n/2}."""
    A = B = 0
    for x in range(1 << n):
        if v[x] != (0, 0):
            A += v[x][0] * signs[x]
            B -= v[x][1] * signs[x]                       # conj
    k = sum(1 for x in range(1 << n) if v[x] != (0, 0)).bit_length() - 1
    return Fraction(A * A + B * B, 2 ** (n + k))

def stab_vector(n, x0, basis, qpairs, b, c=0):
    """amplitude i^{c.y} (-1)^{Q(y)+b.y} at x0 xor W y; y_j <-> basis[j]; qpairs list of (a<b) with y_a y_b."""
    k = len(basis)
    v = [(0, 0)] * (1 << n)
    for y in range(1 << k):
        x = x0
        for j in range(k):
            if (y >> j) & 1:
                x ^= basis[j]
        e = bin(c & y).count('1') & 3
        sgn = parity(b & y)
        for (a, bb) in qpairs:
            sgn ^= ((y >> a) & 1) & ((y >> bb) & 1)
        amp = UNIT[e]
        if sgn:
            amp = (-amp[0], -amp[1])
        v[x] = amp
    return v

def flat_xs(x0, basis):
    k = len(basis)
    out = []
    for y in range(1 << k):
        x = x0
        for j in range(k):
            if (y >> j) & 1:
                x ^= basis[j]
        out.append(x)
    return out

def complete_halfsplit(signs, n, x0, basis, qlo):
    """Given a flat and the lower-triangular part Q_lo (pairs among y_0..y_{K-2}), find (q, b) and
    return a full witness description with its exact tot = max|H0| + max|H1|."""
    K = len(basis)
    M = 1 << (K - 1)
    xs = flat_xs(x0, basis)
    f0 = np.zeros(M, dtype=np.int64)
    f1 = np.zeros(M, dtype=np.int64)
    for ylo in range(M):
        s = 0
        for (a, b) in qlo:
            s ^= ((ylo >> a) & 1) & ((ylo >> b) & 1)
        sg = -1 if s else 1
        f0[ylo] = signs[xs[ylo]] * sg
        f1[ylo] = signs[xs[ylo | M]] * sg
    H0, H1 = fwht(f0), fwht(f1)
    b0, b1 = int(np.argmax(np.abs(H0))), int(np.argmax(np.abs(H1)))
    btop = 0 if (H0[b0] > 0) == (H1[b1] > 0) else 1
    q = b0 ^ b1
    qpairs = list(qlo) + [(a, K - 1) for a in range(K - 1) if (q >> a) & 1]
    return {"k": K, "x0": x0, "basis": list(basis), "q_pairs": [list(p) for p in qpairs],
            "b": b0 | (btop << (K - 1)), "tot": int(abs(H0[b0]) + abs(H1[b1]))}

def verify_witness(w, target, signs=None, n=None):
    """Certify one witness dict; returns (ok, details). The expected overlap is w['claimed'] = [num, den]
    when present, else it is only reported."""
    if signs is None:
        n, signs = target_signs(target)
    if "q_pairs" not in w:                                 # a half-split hint: complete it first
        w = dict(w, **complete_halfsplit(signs, n, w["x0"], w["basis"], [tuple(p) for p in w["qlo_pairs"]]))
    v = stab_vector(n, w["x0"], w["basis"], [tuple(p) for p in w["q_pairs"]], w["b"], w.get("c", 0))
    ok, info = certify(v, n)
    if not ok:
        return False, {"reason": info}
    ov = overlap_fraction(v, signs, n)
    out = {"k": info["k"], "overlap": [ov.numerator, ov.denominator], "generators": info["generators"],
           "q_pairs": w["q_pairs"], "b": w["b"], "x0": w["x0"], "basis": w["basis"]}
    if w.get("tot") is not None:
        out["tot"] = w["tot"]
        out["tot_matches"] = (ov == Fraction(w["tot"] ** 2, 2 ** (n + info["k"])))
    if "claimed" in w:
        out["claimed"] = w["claimed"]
        out["claim_matches"] = (ov == Fraction(*w["claimed"]))
    return True, out

# ----------------------------------------------------------------------------------------------
# Exhaustive method A: every stabilizer state as (flat, c, Q, b), complex (Z[i]) arithmetic.
# ----------------------------------------------------------------------------------------------
def flats(n, k):
    for piv in itertools.combinations(range(n), k):
        pm = sum(1 << p for p in piv)
        free_cols = [[c for c in range(piv[i] + 1, n) if not (pm >> c) & 1] for i in range(k)]
        tf = sum(len(f) for f in free_cols)
        for mask in range(1 << tf):
            rows, bi = [], 0
            for i in range(k):
                row = 1 << piv[i]
                for c in free_cols[i]:
                    if (mask >> bi) & 1:
                        row |= 1 << c
                    bi += 1
                rows.append(row)
            for x0 in range(1 << n):
                if x0 & pm == 0:
                    yield x0, rows

_QT = {}
def qtab(k):
    """(2^k, 2^{k(k-1)/2}) int8 table of (-1)^{Q(y)}, Q indexed by bits over pairs (a<b) a-major."""
    if k not in _QT:
        pairs = [(a, b) for a in range(k) for b in range(a + 1, k)]
        nq = 1 << len(pairs)
        ys = np.arange(1 << k)
        qi = np.arange(nq)
        t = np.zeros((1 << k, nq), dtype=np.int8)
        for pi, (a, b) in enumerate(pairs):
            ab = ((ys >> a) & 1) & ((ys >> b) & 1)
            t ^= (ab[:, None] & ((qi >> pi) & 1)[None, :]).astype(np.int8)
        _QT[k] = (1 - 2 * t.astype(np.int64)).astype(np.int8), pairs
    return _QT[k]

def exhaustive_A(n, signs, with_c=True, kmin=0, kmax=None, want_witness=True, cap=None):
    """Exact max over all stabilizer states of |sum psi s|^2 (integer), the number of states enumerated,
    and an argmax witness. with_c=False keeps only c = 0 (the real states)."""
    best, count, wit = -1, 0, None
    kmax = n if kmax is None else kmax
    sg = np.array(signs, dtype=np.int64)
    for k in range(kmin, kmax + 1):
        Qt, pairs = qtab(k)
        nq = Qt.shape[1]
        ys = np.arange(1 << k)
        cs = range(1 << k) if with_c else [0]
        nfl = 0
        for x0, rows in flats(n, k):
            nfl += 1
            xs = np.zeros(1 << k, dtype=np.int64)
            for j in range(k):
                xs ^= ((ys >> j) & 1) * rows[j]
            xs ^= x0
            f = sg[xs]
            for c in cs:
                e = np.zeros(1 << k, dtype=np.int64)
                for a in range(k):
                    e += ((c >> a) & 1) * ((ys >> a) & 1)
                e &= 3
                cr = np.array([1, 0, -1, 0])[e] * f
                ci = np.array([0, 1, 0, -1])[e] * f
                re = cr[:, None] * Qt
                im = ci[:, None] * Qt
                h = 1
                while h < (1 << k):
                    re = re.reshape(-1, 2, h, nq)
                    im = im.reshape(-1, 2, h, nq)
                    ur, vr = re[:, 0].copy(), re[:, 1].copy()
                    ui, vi = im[:, 0].copy(), im[:, 1].copy()
                    re[:, 0], re[:, 1] = ur + vr, ur - vr
                    im[:, 0], im[:, 1] = ui + vi, ui - vi
                    re = re.reshape(1 << k, nq)
                    im = im.reshape(1 << k, nq)
                    h <<= 1
                mag = re * re + im * im
                m = int(mag.max())
                count += (1 << k) * nq                       # b ranges over 2^k rows, Q over nq columns
                if m > best:
                    best = m
                    if want_witness:
                        bi, qi = np.unravel_index(int(np.argmax(mag)), mag.shape)
                        wit = {"n": n, "k": k, "x0": int(x0), "basis": list(rows), "c": int(c),
                               "b": int(bi),
                               "q_pairs": [list(pairs[p]) for p in range(len(pairs)) if (int(qi) >> p) & 1],
                               "tot": None, "sq": m}
    return best, count, wit

def F_from_sq(sq, n, k):
    return Fraction(sq, 2 ** (n + k))

def fidelity_A(n, signs, with_c=True):
    """exact F = max over sectors k of sq_k / 2^{n+k}, and total states."""
    bestF, total, wit = Fraction(0), 0, None
    for k in range(n + 1):
        sq, cnt, w = exhaustive_A(n, signs, with_c=with_c, kmin=k, kmax=k)
        total += cnt
        F = F_from_sq(sq, n, k)
        if F > bestF:
            bestF, wit = F, w
    return bestF, total, wit

# ----------------------------------------------------------------------------------------------
# Exhaustive method B: every (Lagrangian, sign vector) through exact Pauli expectation values.
# ----------------------------------------------------------------------------------------------
def pauli_E_table(n, signs):
    """E[(a,u)] = 2^n <psi| P(a,u) |psi>, P = i^{|a&u|} X^a Z^u, psi real: an integer."""
    N = 1 << n
    E = {}
    for a in range(N):
        for u in range(N):
            wt = bin(a & u).count('1')
            if wt & 1:
                E[(a, u)] = 0
                continue
            s = 0
            for x in range(N):
                t = signs[x] * signs[x ^ a]
                if parity(u & (x ^ a)):
                    t = -t
                s += t
            E[(a, u)] = s * (1 if (wt // 2) % 2 == 0 else -1)
    return E

def lagrangians(n):
    """all maximal isotropic subspaces of F_2^{2n} (symplectic), each once, as RREF tuples of
    2n-bit ints (a | u << n); per-level counts are returned for the Gaussian-binomial check."""
    mask = (1 << n) - 1
    level = [()]
    counts = [1]
    for j in range(n):
        nxt = []
        for L in level:
            sw = [((g >> n) | ((g & mask) << n)) for g in L]
            perp = nullspace(sw, 2 * n)
            red = sorted(L, reverse=True)
            comp = []
            for p in perp:
                r = p
                for b in red:
                    r = min(r, r ^ b)
                if r:
                    comp.append(r)
                    red.append(r)
                    red.sort(reverse=True)
            leads = [g.bit_length() - 1 for g in L]
            minlead = leads[-1] if L else 2 * n
            for combo in range(1, 1 << len(comp)):
                v = 0
                for i, c in enumerate(comp):
                    if (combo >> i) & 1:
                        v ^= c
                for g, ld in zip(L, leads):
                    if (v >> ld) & 1:
                        v ^= g
                lv = v.bit_length() - 1
                if lv >= minlead:
                    continue
                if any((g >> lv) & 1 for g in L):
                    continue
                nxt.append(L + (v,))
        level = nxt
        counts.append(len(level))
    return level, counts

def isotropic_count(n, r):
    return prod(2 ** (2 * (n - j)) - 1 for j in range(r)) // prod(2 ** (j + 1) - 1 for j in range(r))

def fidelity_B(n, signs, progress=False):
    E = pauli_E_table(n, signs)
    Ls, counts = lagrangians(n)
    for r in range(n + 1):
        assert counts[r] == (1 if r == 0 else isotropic_count(n, r)), (r, counts[r])
    mask = (1 << n) - 1
    best, nstates = 0, 0
    bestL = None
    for L in Ls:
        gs = [(g & mask, g >> n) for g in L]
        # ordered products P_{g_1}^{y_1} ... P_{g_n}^{y_n}; element for y built by right-multiplying by the top generator
        el = [None] * (1 << n)
        el[0] = (0, 0, 1)                                  # (a, u, sign +-1) with P = sign * P(a,u)
        w = np.zeros(1 << n, dtype=np.int64)
        w[0] = E[(0, 0)]
        for y in range(1, 1 << n):
            t = y.bit_length() - 1
            ah, uh, sh = el[y ^ (1 << t)]
            ag, ug = gs[t]
            ahg, uhg = ah ^ ag, uh ^ ug
            ex = (bin(ah & uh).count('1') + bin(ag & ug).count('1') - bin(ahg & uhg).count('1')
                  + 2 * parity(uh & ag)) % 4
            assert ex % 2 == 0, "generators do not commute"
            s = sh * (1 if ex == 0 else -1)
            el[y] = (ahg, uhg, s)
            w[y] = s * E[(ahg, uhg)]
        A = fwht(w)
        nstates += len(A)
        m = int(A.max())
        if m > best:
            best, bestL = m, L
    return Fraction(best, 4 ** n), nstates, bestL

# ----------------------------------------------------------------------------------------------
# Counts, orbits of intra-block graphs
# ----------------------------------------------------------------------------------------------
def count_identity(n):
    S = 2 ** n * prod(2 ** j + 1 for j in range(1, n + 1))
    S2 = sum(gauss_binom(n, k) * 2 ** (n - k) * 2 ** (k * (k + 3) // 2) for k in range(n + 1))
    R = sum(gauss_binom(n, k) * 2 ** (n - k) * 2 ** (k * (k + 1) // 2) for k in range(n + 1))
    return S, S2, R

def sector_real(n, k):
    return gauss_binom(n, k) * 2 ** (n - k) * 2 ** (k * (k + 1) // 2)

def graph_orbits(nv):
    """labelled graphs on nv vertices, bit index = position of (a<b) in the a-major pair list; orbits under S_nv.
    Returns {representative (smallest labelled graph in the orbit): orbit size}."""
    pairs = [(a, b) for a in range(nv) for b in range(a + 1, nv)]
    idx = {p: i for i, p in enumerate(pairs)}
    perms = list(itertools.permutations(range(nv)))
    seen, reps = set(), {}
    for g in range(1 << len(pairs)):
        if g in seen:
            continue
        orb = set()
        for pr in perms:
            ng = 0
            for bi, (a, b) in enumerate(pairs):
                if (g >> bi) & 1:
                    x, y = pr[a], pr[b]
                    ng |= 1 << idx[(min(x, y), max(x, y))]
            orb.add(ng)
        seen |= orb
        reps[g] = len(orb)
    return reps

# ----------------------------------------------------------------------------------------------
# Sub-commands
# ----------------------------------------------------------------------------------------------
def must(cond, msg):
    if not cond:
        print("FAIL:", msg)
        sys.exit(1)
    print("  ok:", msg)

def cmd_selftest(_):
    print("== selftest ==")
    # count identities, n = 1..10
    for n in range(1, 11):
        S, S2, R = count_identity(n)
        must(S == S2, "count identity |S_%d| = %d (closed form == sector sum)" % (n, S))
    must(count_identity(9)[0] == 42866709330931200 and count_identity(10)[0] == 87876754128408960000,
         "|S_9|, |S_10| as stated in the prereg")
    # |0...0>, GHZ, CCZ at n = 3
    n = 3
    zero = [1] + [0] * 7
    sz = [1] * 8
    ok, _ = certify([(z, 0) for z in zero], 3)
    must(ok, "certifier accepts |000>")
    ghz = [(1, 0)] + [(0, 0)] * 6 + [(1, 0)]
    ok, info = certify(ghz, 3)
    must(ok and info["k"] == 1, "certifier accepts GHZ_3 (k=1) with 3 applied generators")
    ccz = [(1, 0)] * 7 + [(-1, 0)]
    ok, why = certify(ccz, 3)
    must(not ok, "certifier REJECTS the CCZ vector (%s)" % (why,))
    # method A at n = 3 : CCZ is 9/16, count 1080, every enumerated state certifies, all distinct
    n, s = target_signs('ccz')
    F, tot, wit = fidelity_A(3, s)
    must(F == Fraction(9, 16) and tot == 1080, "method A: F(CCZ) = 9/16 over %d states" % tot)
    F_B, nB, _ = fidelity_B(3, s)
    must(F_B == Fraction(9, 16) and nB == 1080, "method B: F(CCZ) = 9/16 over %d (Lagrangian, sign) pairs" % nB)
    FA0, tot0, _ = fidelity_A(3, [1] * 8)
    FB0, _, _ = fidelity_B(3, [1] * 8)
    must(FA0 == 1 and FB0 == 1, "F(|+++>) = 1 by both methods")
    ok, info = verify_witness(dict(wit, claimed=[wit["sq"], 2 ** (3 + wit["k"])]), 'ccz')
    must(ok and info["overlap"] == [9, 16], "witness of the CCZ argmax certifies, exact overlap 9/16")
    # cross-check certifier against method A's family: all 4^7 unit full-support vectors with v[0] = 1
    fam = set()
    for c in range(8):
        for qi in range(8):
            for b in range(8):
                qp = [p for pi, p in enumerate([(0, 1), (0, 2), (1, 2)]) if (qi >> pi) & 1]
                v = stab_vector(3, 0, [1, 2, 4], qp, b, c)
                fam.add(tuple(v))
    must(len(fam) == 512, "method A's k=3, x0=0 family: 512 distinct vectors")
    acc = set()
    for e in itertools.product(range(4), repeat=7):
        v = tuple([(1, 0)] + [UNIT[x] for x in e])
        ok, _ = certify(list(v), 3)
        if ok:
            acc.add(v)
    must(acc == fam, "certifier accepts EXACTLY those 512 of the 16384 unit full-support vectors with v[0]=1")
    # all 1080 enumerated 3-qubit states certify
    cnt = 0
    allv = set()
    for k in range(4):
        for x0, rows in flats(3, k):
            for c in range(1 << k):
                for qi in range(1 << (k * (k - 1) // 2)):
                    pairs = [(a, b) for a in range(k) for b in range(a + 1, k)]
                    qp = [p for pi, p in enumerate(pairs) if (qi >> pi) & 1]
                    for b in range(1 << k):
                        v = stab_vector(3, x0, rows, qp, b, c)
                        ok, _ = certify(v, 3)
                        assert ok
                        allv.add(tuple(v))
                        cnt += 1
    must(cnt == 1080 and len(allv) == 1080, "all %d enumerated 3-qubit stabilizer states certify and are distinct vectors (%d)" % (cnt, len(allv)))
    # plants of the verifier itself: mutate a witness
    n, s = target_signs('ccz')
    w = complete_halfsplit(s, 3, 0, [1, 2, 4], [])
    ok, info = verify_witness(w, 'ccz')
    must(ok and info["tot_matches"], "half-split completion of the full CCZ flat gives a certified witness (tot^2/2^6)")
    # mutations of a genuine stabilizer vector (the verifier's own plants): n = 4, k = 4 flat
    base = stab_vector(4, 0, [1, 2, 4, 8], [(0, 1), (2, 3)], 5, 0)
    ok, _ = certify(base, 4)
    must(ok, "base 4-qubit stabilizer vector (k=4) certifies")
    m1 = list(base); m1[3] = (-m1[3][0], -m1[3][1])
    m2 = list(base); m2[3] = gmul(m2[3], (0, 1))
    m3 = list(base); m3[3] = (2 * m3[3][0], 2 * m3[3][1])
    for nm, mv in (("one sign flipped", m1), ("one amplitude times i", m2), ("one amplitude doubled", m3)):
        ok, why = certify(mv, 4)
        must(not ok, "certifier REJECTS the mutation '%s' (%s)" % (nm, why))
    print("selftest PASSED")

def cmd_brute5(_):
    n, s = target_signs('k5')
    print("== G2: single copy K_5^(3), n = 5 ==")
    FA, totA, witA = fidelity_A(5, s)
    print("method A (flats, c, Q, b):", FA, "states", totA)
    assert totA == 2423520, totA
    FB, totB, _ = fidelity_B(5, s)
    print("method B (Lagrangians x signs):", FB, "states", totB)
    assert totB == 2423520
    ok, info = verify_witness(dict(witA, claimed=[FA.numerator, FA.denominator]), 'k5')
    print("witness (method A argmax) certified:", ok, "overlap", info.get("overlap") if ok else info)
    print(json.dumps({"F_A": [FA.numerator, FA.denominator], "F_B": [FB.numerator, FB.denominator],
                      "agree": FA == FB, "states_A": totA, "states_B": totB,
                      "witness": witA if not ok else dict(witA, overlap=info["overlap"],
                                                           generators=info["generators"])}))

def cmd_real_reduction(_):
    print("== G3-real: full complex vs real-only ==")
    rng = random.Random(45)
    cases = [('ccz', None), ('k4', None), ('k5', None), ('ccz2', None)]
    for name, _s in cases:
        n, s = target_signs(name)
        Fc, tc, _ = fidelity_A(n, s, with_c=True)
        Fr, tr, _ = fidelity_A(n, s, with_c=False)
        S, S2, R = count_identity(n)
        ok = (Fc == Fr and tc == S and tr == R)
        print(name, "n=%d" % n, "F_complex", Fc, "F_real", Fr, "states", tc, "(=|S_n|:%s)" % (tc == S), tr, "(=R_n:%s)" % (tr == R),
              "EQUAL" if ok else "DIFFER")
        if not ok:
            sys.exit(1)
    for seed in range(5):
        n = 4
        s = [rng.choice((-1, 1)) for _ in range(1 << n)]
        Fc, tc, _ = fidelity_A(n, s, True)
        Fr, tr, _ = fidelity_A(n, s, False)
        print("random n=4 seed", seed, "F_complex", Fc, "F_real", Fr, "EQUAL" if Fc == Fr else "DIFFER")
        if Fc != Fr:
            sys.exit(1)
    print("G3-real PASSED")

def load_witnesses(path):
    """a JSON file {"witnesses": [...]} or JSON-lines, one witness object per line."""
    txt = open(path).read()
    try:
        d = json.loads(txt)
        if isinstance(d, dict) and "witnesses" in d:
            return d["witnesses"]
        if isinstance(d, dict):
            return [d]
    except ValueError:
        pass
    return [json.loads(line) for line in txt.splitlines() if line.strip()]

def cmd_verify_witness(a):
    allok = True
    for path in a:
        for w in load_witnesses(path):
            ok, info = verify_witness(w, w["target"])
            good = ok and info.get("claim_matches", False)
            allok &= good
            print(w["name"], "target", w["target"], "certified:", ok, "overlap:", info.get("overlap") if ok else info,
                  "claim_matches:", info.get("claim_matches") if ok else None, "tot_matches:", info.get("tot_matches") if ok else None)
    sys.exit(0 if allok else 1)

def cmd_probe_check(a):
    """Per-task check of the half-split theorem + kernel: the GPU's `tot` for a task (Q_lo) must equal the maximum
    over EVERY last column q (2^{K-1} of them) and every shift b of |sum_y psi'(y) (-1)^{Q(y)+b.y}|, by full FWHTs."""
    data = json.load(open(a[0]))
    n, signs = target_signs(data["target"])
    x0, basis = data["x0"], data["basis"]
    K = len(basis)
    M = 1 << (K - 1)
    xs = flat_xs(x0, basis)
    f = np.array([signs[x] for x in xs], dtype=np.int64)
    ys = np.arange(1 << K)
    ylo = np.arange(M)
    qcols = np.arange(M)
    PAR = np.zeros((M, M), dtype=np.int64)                  # parity(q & ylo)
    for bit in range(K - 1):
        PAR ^= ((qcols[:, None] >> bit) & 1) & ((ylo[None, :] >> bit) & 1)
    bad = 0
    for t in data["tasks"]:
        s = np.zeros(1 << K, dtype=np.int64)
        for (aa, bb) in t["qlo_pairs"]:
            s ^= ((ys >> aa) & 1) & ((ys >> bb) & 1)
        g = f * (1 - 2 * s)                                 # includes Q_lo(y_lo) for both halves of y_top
        G = np.tile(g, (M, 1))                              # one row per last column q
        G[:, M:] *= (1 - 2 * PAR)                           # y_top = 1: extra (-1)^{q . y_lo}
        h = 1
        while h < (1 << K):
            G = G.reshape(M, -1, 2, h)
            u, v = G[:, :, 0].copy(), G[:, :, 1].copy()
            G[:, :, 0], G[:, :, 1] = u + v, u - v
            G = G.reshape(M, 1 << K)
            h <<= 1
        best = int(np.abs(G).max())
        if best != t["tot"]:
            bad += 1
        print("task", t.get("id"), "gpu tot", t["tot"], "brute", best, "OK" if best == t["tot"] else "MISMATCH")
    print("probe-check:", len(data["tasks"]), "tasks,", bad, "mismatches")
    sys.exit(1 if bad else 0)

def cmd_plants(a):
    """P2a and P3 of the prereg, on the committed witnesses of the staked targets."""
    allgood = True
    for w in load_witnesses(a[0]):
        if w["target"] not in ("ccz3", "k5x2"):
            continue
        n, signs = target_signs(w["target"])
        ok, info = verify_witness(w, w["target"])
        assert ok and info["claim_matches"], "the genuine witness must verify before it is mutated"
        x0, basis = info["x0"], info["basis"]
        v = stab_vector(n, x0, basis, [tuple(p) for p in info["q_pairs"]], info["b"])
        xs = flat_xs(x0, basis)
        res = {"event": "plant", "witness": w["name"]}
        # P2a: the target given to the verifier has one amplitude flipped at a point of the witness's flat
        s2 = list(signs)
        s2[xs[1]] = -s2[xs[1]]
        ov2 = overlap_fraction(v, s2, n)
        res["P2a_corrupted_overlap"] = [ov2.numerator, ov2.denominator]
        res["P2a_rejected"] = bool(ov2 != Fraction(*w["claimed"]))
        # P3 (i) one amplitude's sign flipped, (ii) one amplitude times i, (iv) one amplitude doubled
        m1 = list(v); m1[xs[1]] = (-m1[xs[1]][0], -m1[xs[1]][1])
        m2 = list(v); m2[xs[1]] = gmul(m2[xs[1]], (0, 1))
        m4 = list(v); m4[xs[1]] = (2 * m4[xs[1]][0], 2 * m4[xs[1]][1])
        for key, mv in (("P3i_sign_flip", m1), ("P3ii_times_i", m2), ("P3iv_doubled", m4)):
            okm, why = certify(mv, n)
            res[key + "_rejected"] = (not okm)
            res[key + "_reason"] = why if not okm else None
        res["k"] = info["k"]
        allgood &= res["P2a_rejected"] and res["P3i_sign_flip_rejected"] and res["P3ii_times_i_rejected"] and res["P3iv_doubled_rejected"]
        print(json.dumps(res))
    ccz = [(1, 0)] * 7 + [(-1, 0)]
    okc, why = certify(ccz, 3)
    print(json.dumps({"event": "plant", "witness": "P3iii |CCZ> itself", "rejected": (not okc), "reason": why if not okc else None}))
    allgood &= (not okc)
    print("PLANTS P2a/P3:", "ALL CONVICTED (none accepted)" if allgood else "A PLANT WAS ACCEPTED -- plant FAILED")
    sys.exit(0 if allgood else 1)

def cmd_orbits_check(a):
    """The device program's own graph-orbit table (event k10_graph_orbits in its output) against orbits recomputed here."""
    ev = None
    for line in open(a[0]):
        line = line.strip()
        if line.startswith("{") and '"k10_graph_orbits"' in line:
            ev = json.loads(line)
    assert ev, "no k10_graph_orbits event"
    ok = True
    for key, nv in (("reps5", 5), ("reps4", 4)):
        mine = sorted([g, w] for g, w in graph_orbits(nv).items())
        theirs = sorted(ev[key])
        same = (mine == theirs)
        ok &= same
        print(key, "classes", len(theirs), "labelled total", sum(w for _, w in theirs), "identical to the independent recomputation:", same)
    sys.exit(0 if ok else 1)

def exact_rank(M):
    """rank over Q of an integer matrix (list of lists), exact (Fractions)."""
    A = [[Fraction(x) for x in row] for row in M]
    r = 0
    for c in range(len(A[0])):
        piv = next((i for i in range(r, len(A)) if A[i][c] != 0), None)
        if piv is None:
            continue
        A[r], A[piv] = A[piv], A[r]
        for i in range(len(A)):
            if i != r and A[i][c] != 0:
                f = A[i][c] / A[r][c]
                A[i] = [x - f * y for x, y in zip(A[i], A[r])]
        r += 1
    return r

def cmd_export(a):
    """Re-verify every witness in JSONL a[0] and write the machine-readable record a[1]."""
    out = []
    for w in load_witnesses(a[0]):
        ok, info = verify_witness(w, w["target"])
        rec = {"name": w["name"], "target": w["target"], "n": info and w["n"] if ok else w.get("n"), "certified_stabilizer_state": ok}
        if ok:
            n = w["n"]
            rec.update({"k": info["k"], "x0": info["x0"], "basis": info["basis"], "q_pairs": info["q_pairs"], "b": info["b"],
                        "generators_a_u_eps": info["generators"], "overlap_exact": info["overlap"],
                        "claimed": w["claimed"], "claim_matches": info["claim_matches"]})
            if n == 10:                                     # Schmidt rank across the 5|5 cut, exact over Q
                v = stab_vector(n, info["x0"], info["basis"], [tuple(p) for p in info["q_pairs"]], info["b"])
                M = [[v[b0 | (b1 << 5)][0] for b0 in range(32)] for b1 in range(32)]
                rec["schmidt_rank_across_qubits_0to4_vs_5to9"] = exact_rank(M)
        else:
            rec["reason"] = info
        out.append(rec)
    json.dump({"campaign": "STABFID-45", "witnesses": out}, open(a[1], "w"), indent=1)
    print("wrote", a[1], len(out), "witnesses; all certified:", all(r["certified_stabilizer_state"] for r in out))

def cmd_coverage(_):
    print("== G4 arithmetic ==")
    for n in (9, 10):
        S, S2, R = count_identity(n)
        print("n=%d |S_n|=%d  R_n=%d  identity %s" % (n, S, R, S == S2))
        for k in range(n + 1):
            print("   k=%d flats=%d real states=%d" % (k, gauss_binom(n, k) * 2 ** (n - k), sector_real(n, k)))
    o5, o4 = graph_orbits(5), graph_orbits(4)
    print("graph orbits: 5 vertices", len(o5), "classes, labelled total", sum(o5.values()),
          "; 4 vertices", len(o4), "classes, labelled total", sum(o4.values()))
    print(json.dumps({"orbits5": [[g, w] for g, w in o5.items()], "orbits4": [[g, w] for g, w in o4.items()]}))

if __name__ == "__main__":
    cmds = {"selftest": cmd_selftest, "brute5": cmd_brute5, "real-reduction": cmd_real_reduction,
            "verify-witness": cmd_verify_witness, "plants": cmd_plants, "orbits-check": cmd_orbits_check, "export": cmd_export, "probe-check": cmd_probe_check, "coverage": cmd_coverage}
    if len(sys.argv) < 2 or sys.argv[1] not in cmds:
        print(__doc__)
        sys.exit(2)
    cmds[sys.argv[1]](sys.argv[2:])
