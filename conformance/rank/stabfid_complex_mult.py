#!/usr/bin/env python3
"""
stabfid_complex_mult.py — GANTT6 G6-1: Complex-Phase Stabilizer-Fidelity Super-Multiplicativity Hunt
(Testing the exact remaining complex-phase corner of BBCCGH 2019!)

Unlike real states (where c = 0 suffices), complex states REQUIRE searching over ALL c in F_2^k
(the (-i)^{wt(c & y)} phases in complex stabilizer states!).
Computes EXACT complex stabilizer fidelity F_stab(psi) for n = 2+2 = 4 (exact all 36,720 complex
stabilizer states!) and n = 3+2 = 5 (exact all 2,423,520 complex stabilizer states!) across
genuinely complex non-Clifford magic states: |T>^2, |T>^3, |CS>, |CCZ * i-phase>, |T_theta>,
and random Haar-complex 2-qubit & 3-qubit states!
"""

import time
import numpy as np


def fwht_complex_cols(a):
    """In-place vectorized complex FWHT along axis 0 for array of shape (M, B)."""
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


def exact_complex_stab_fid(psi):
    """EXACT complex stabilizer fidelity over ALL complex stabilizer states (Q in F_2^{k(k-1)/2}, c in F_2^k, b in F_2^k)!"""
    psi = np.asarray(psi, dtype=np.complex128)
    n = int(round(np.log2(len(psi))))
    best = float(np.max(np.abs(psi) ** 2))  # k = 0

    for k in range(n, 0, -1):
        m = 1 << k
        subs = subspaces_of_dim(n, k)
        npairs = k * (k - 1) // 2
        nq = 1 << npairs
        ys = np.arange(m)

        # Build all quadratic (-1)^{y^T Q y} signs: shape (m, nq)
        q_signs = np.ones((m, nq), dtype=np.complex128)
        pi = 0
        for a in range(k):
            for b in range(a + 1, k):
                bit_ab = ((ys >> a) & 1) & ((ys >> b) & 1)
                mask_q = ((np.arange(nq) >> pi) & 1)
                q_signs *= np.where(np.outer(bit_ab, mask_q), -1.0, 1.0)
                pi += 1

        # Build all linear i^{c . y} phases: shape (m, m) where col c has i^{popcount(c & y)}
        # Note: (-i)^{wt(c&y)} = (-1)^{Q_c(y)} * (-i)^{(c.y) mod 2}; since Q runs over ALL quadratic forms,
        # multiplying by i^{(c . y) mod 2} covers EVERY complex stabilizer state exactly!
        c_arr = np.arange(m)
        # popcount(c & y) mod 2
        parity = np.zeros((m, m), dtype=np.int32)
        for bit in range(k):
            parity ^= np.outer((ys >> bit) & 1, (c_arr >> bit) & 1)
        c_phases = np.where(parity == 1, 1j, 1.0)  # shape (m, m)

        max_sq = 0.0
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
                if float(np.sum(np.abs(vals) ** 2)) <= best + 1e-12:
                    continue
                # For each c in 0..m-1, apply c_phase * q_signs and FWHT!
                for c in range(m):
                    arr = (vals * c_phases[:, c])[:, None] * q_signs
                    fwht_complex_cols(arr)
                    mv = float(np.max(arr.real ** 2 + arr.imag ** 2))
                    if mv > max_sq:
                        max_sq = mv
        fk = max_sq / m
        if fk > best:
            best = fk
    return best


def main():
    t0 = time.perf_counter()
    print("================================================================================")
    print("STABFID-COMPLEX: Exact Complex-Phase Stabilizer-Fidelity Multiplicativity Hunt")
    print("================================================================================")

    def norm(v):
        v = np.asarray(v, dtype=np.complex128)
        return v / np.linalg.norm(v)

    t1 = norm([1.0, np.exp(1j * np.pi / 4)])
    t2 = np.kron(t1, t1)
    t3 = np.kron(t2, t1)
    # 2-qubit complex magic states
    cs_state = norm([1, 1, 1, 1j])  # Clifford? No, S is Clifford; CS is non-Clifford!
    # Wait: CS = diag(1,1,1,i) has T-count 3!
    rng = np.random.default_rng(20261129)
    haar2a = norm(rng.standard_normal(4) + 1j * rng.standard_normal(4))
    haar2b = norm(rng.standard_normal(4) + 1j * rng.standard_normal(4))
    haar3a = norm(rng.standard_normal(8) + 1j * rng.standard_normal(8))
    # Famous complex magic state |M_3> = cos(a)|000> + e^{i*pi/3} sin(a)|111> + ...
    c_skew = norm([1, np.exp(1j * 0.7), np.exp(-1j * 1.1), 1.3 * np.exp(1j * 2.1)])

    states2 = [
        ("|T>^2 (pi/4 magic)", t2),
        ("|CS> (diag 1,1,1,i)", cs_state),
        ("Complex skewed 2q", c_skew),
        ("Haar complex 2q #1", haar2a),
        ("Haar complex 2q #2", haar2b),
    ]
    f2s = [exact_complex_stab_fid(s) for _, s in states2]
    for (nm, _), f in zip(states2, f2s):
        print(f"  2-qubit {nm:<22} | F_stab = {f:.8f}")

    # Test all 2+2 = 4-qubit complex pairs (36,720 exact complex stabilizer states!)
    print("--------------------------------------------------------------------------------")
    print("  [2+2 = 4-qubit exact complex pairs (36,720 complex stabilizer states)]")
    max_r = 0.0
    n_super = 0
    for i in range(len(states2)):
        for j in range(i, len(states2)):
            prod = f2s[i] * f2s[j]
            joint = exact_complex_stab_fid(np.kron(states2[i][1], states2[j][1]))
            r = joint / prod
            if r > max_r: max_r = r
            flag = " *** SUPER-MULT! ***" if r > 1.0 + 1e-6 else ""
            if flag: n_super += 1
            print(f"  {states2[i][0]:<20} x {states2[j][0]:<20} | {prod:.6f} -> {joint:.6f} | {r:.6f}{flag}")

    # Test 3+2 = 5-qubit complex pairs (2,423,520 exact complex stabilizer states!)
    f_t3 = exact_complex_stab_fid(t3)
    f_h3 = exact_complex_stab_fid(haar3a)
    print("--------------------------------------------------------------------------------")
    print(f"  [3+2 = 5-qubit exact complex pairs (2,423,520 complex stabilizer states)]")
    print(f"  3-qubit |T>^3: F={f_t3:.8f} | Haar3: F={f_h3:.8f}")
    for nm3, st3, f3 in [("|T>^3", t3, f_t3), ("Haar3", haar3a, f_h3)]:
        for nm2, st2, f2 in [("|T>^2", t2, f2s[0]), ("|CS>", cs_state, f2s[1]), ("Haar2#1", haar2a, f2s[3])]:
            prod = f3 * f2
            joint = exact_complex_stab_fid(np.kron(st3, st2))
            r = joint / prod
            if r > max_r: max_r = r
            flag = " *** SUPER-MULT! ***" if r > 1.0 + 1e-6 else ""
            if flag: n_super += 1
            print(f"  {nm3:<20} x {nm2:<20} | {prod:.6f} -> {joint:.6f} | {r:.6f}{flag}")

    print("================================================================================")
    print(f"STABFID-COMPLEX COMPLETE ({time.perf_counter()-t0:.2f} s) | max_ratio={max_r:.6f} | super-mult={n_super}")
    print("================================================================================")


if __name__ == "__main__":
    main()
