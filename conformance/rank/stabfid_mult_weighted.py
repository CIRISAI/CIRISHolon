#!/usr/bin/env python3
"""
stabfid_mult_weighted.py — GANTT5 Track 3: Weighted Non-Boolean Real Magic-State
Stabilizer-Fidelity Super-Multiplicativity Hunt (BBCCGH 2019 open question!)

Evaluates exact stabilizer fidelity F_stab(psi) over ALL real stabilizer states (exact Real-Stabilizer
Reduction: c = 0 suffices!) for continuous-amplitude non-Boolean 3-qubit & 4-qubit magic states
(including |H_theta>^3, |T_real>^3, weighted W-states, and asymmetric real magic superpositions)
and checks F_stab(psi x phi) / (F_stab(psi) * F_stab(phi)) at n = 6 (3+3 qubits, 1,080 -> 31.5M exact!).
"""

import time
import numpy as np


def fwht_cols(a):
    """In-place vectorized FWHT along axis 0 for array of shape (M, B)."""
    h = 1
    m = a.shape[0]
    while h < m:
        x = a.reshape(-1, 2, h, a.shape[1])
        u = x[:, 0].copy()
        v = x[:, 1].copy()
        x[:, 0] = u + v
        x[:, 1] = u - v
        h <<= 1
    return a


def subspaces_of_dim(n, k):
    out = []
    def rec(start, cur):
        if len(cur) == k:
            pm = 0
            for p in cur: pm |= (1 << p)
            fc = [[c for c in range(cur[r] + 1, n) if not (pm & (1 << c))] for r in range(k)]
            tf = sum(len(x) for x in fc)
            for mask in range(1 << tf):
                rows = []
                bi = 0
                for r in range(k):
                    row = 1 << cur[r]
                    for c in fc[r]:
                        if (mask >> bi) & 1: row |= (1 << c)
                        bi += 1
                    rows.append(row)
                out.append((rows, pm))
            return
        for p in range(start, n - (k - len(cur)) + 1):
            rec(p + 1, cur + [p])
    rec(0, [])
    return out


def exact_real_stab_fid(psi):
    """Exact stabilizer fidelity for ANY normalized real n-qubit state |psi> (n <= 6) via Half-Split FWHT!"""
    dim = len(psi)
    n = int(round(np.log2(dim)))
    best = float(np.max(psi * psi))  # k = 0
    for k in range(n, 0, -1):
        # Exact Cauchy-Schwarz upper bound: sum of top 2^k squared amplitudes!
        # (Tighter than 2^{k-n} for non-uniform weighted states!)
        m = 1 << k
        subs = subspaces_of_dim(n, k)
        # Prebuild all Q_lo sign matrices for half-split (size 2^(k-1) x 2^((k-1)(k-2)/2))
        hm = 1 << (k - 1)
        npairs = (k - 1) * (k - 2) // 2
        nq = 1 << npairs
        ys = np.arange(hm)
        q_signs = np.ones((hm, nq), dtype=np.float64)
        pi = 0
        for a in range(k - 1):
            for b in range(a + 1, k - 1):
                bit_ab = ((ys >> a) & 1) & ((ys >> b) & 1)
                mask_q = ((np.arange(nq) >> pi) & 1)
                q_signs *= np.where(np.outer(bit_ab, mask_q), -1.0, 1.0)
                pi += 1

        max_val = 0.0
        for rows, pm in subs:
            fb = [b for b in range(n) if not (pm & (1 << b))]
            w = np.zeros(m, dtype=np.int64)
            for y in range(1, m):
                lsb = (y & -y).bit_length() - 1
                w[y] = w[y ^ (1 << lsb)] ^ rows[lsb]
            for sh in range(1 << len(fb)):
                x0 = 0
                for i, b in enumerate(fb):
                    if (sh >> i) & 1: x0 |= (1 << b)
                vals = psi[x0 ^ w]
                if float(np.sum(vals * vals)) <= best + 1e-12:
                    continue
                if k == 1:
                    s = abs(vals[0] + vals[1])
                    d = abs(vals[0] - vals[1])
                    if max(s, d) > max_val: max_val = max(s, d)
                else:
                    f0 = vals[:hm, None] * q_signs
                    f1 = vals[hm:, None] * q_signs
                    fwht_cols(f0)
                    fwht_cols(f1)
                    tot = np.max(np.abs(f0), axis=0) + np.max(np.abs(f1), axis=0)
                    mv = float(np.max(tot))
                    if mv > max_val: max_val = mv
        fk = (max_val * max_val) / m
        if fk > best:
            best = fk
    return best


def main():
    t0 = time.perf_counter()
    print("================================================================================")
    print("STABFID-MULT-WT: Weighted Non-Boolean Real Magic-State Multiplicativity (n=3+3=6)")
    print("================================================================================")

    def norm(v):
        v = np.asarray(v, dtype=np.float64)
        return v / np.linalg.norm(v)

    # Canonical non-Boolean real 3-qubit magic states (including |H_theta>^3, W, skewed CCZ, random real)
    h1 = norm([np.cos(np.pi / 8), np.sin(np.pi / 8)])
    h3 = np.kron(np.kron(h1, h1), h1)
    w3 = norm([0, 1, 1, 0, 1, 0, 0, 0])
    skew_ccz = norm([1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, -2.2])
    asym_magic = norm([1.4, -0.5, 0.8, 0.9, -0.7, 1.1, 0.3, -1.6])
    rng = np.random.default_rng(20261129)
    rand_a = norm(rng.standard_normal(8))
    rand_b = norm(rng.standard_normal(8))

    states = [
        ("|H_pi/8>^3 (3x real magic)", h3),
        ("|W_3> (3-qubit W-state)",    w3),
        ("Skewed |CCZ> (amp=-2.2)",    skew_ccz),
        ("Asymmetric real magic",      asym_magic),
        ("Random real 3q #1",          rand_a),
        ("Random real 3q #2",          rand_b),
    ]

    f3s = []
    for nm, st in states:
        f = exact_real_stab_fid(st)
        f3s.append(f)
        print(f"  3-qubit {nm:<28} | F_stab = {f:.8f}")

    print("--------------------------------------------------------------------------------")
    print(f"{'psi (3q)':<26} x {'phi (3q)':<26} | {'F(a)F(b)':>10} | {'F(a x b)':>10} | Ratio")
    print("--------------------------------------------------------------------------------")
    n_super = 0
    max_ratio = 0.0
    for i in range(len(states)):
        for j in range(i, len(states)):
            prod = f3s[i] * f3s[j]
            joint = exact_real_stab_fid(np.kron(states[i][1], states[j][1]))
            ratio = joint / prod
            if ratio > max_ratio: max_ratio = ratio
            flag = " *** SUPER-MULT! ***" if ratio > 1.0 + 1e-7 else ""
            if flag: n_super += 1
            print(f"{states[i][0]:<26} x {states[j][0]:<26} | {prod:10.6f} | {joint:10.6f} | {ratio:.6f}{flag}")

    print("================================================================================")
    print(f"STABFID-MULT-WT COMPLETE ({time.perf_counter()-t0:.2f} s) | max_ratio={max_ratio:.6f} | super-mult={n_super}")
    print("================================================================================")


if __name__ == "__main__":
    main()
