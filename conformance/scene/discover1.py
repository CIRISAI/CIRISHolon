#!/usr/bin/env python3
"""DISCOVER-1 Amendment 1 (Hail Mary #1 re-attack, conformance/scene/DISCOVER1_AMENDMENT_1.md):
Statistically stationary sub-critical pilot on UNREAD 24x24 Kolmogorov flow (k_f = 3, A = 2.0)
-> blind SELECT-1 (circular-shift nulls) prediction of supercritical breakdown modes at nu = 0.012.
"""
import json
import math
import sys
import numpy as np

N = 24
KF = 3
A_FORCE = 2.0
DT = 0.01


def make_grid():
    k = np.fft.fftfreq(N, d=1.0 / N)
    kx, ky = np.meshgrid(k, k, indexing="ij")
    k2 = kx**2 + ky**2
    inv_k2 = np.where(k2 > 0, 1.0 / np.where(k2 > 0, k2, 1.0), 0.0)
    dealias = (np.abs(kx) <= 7) & (np.abs(ky) <= 7)
    y = np.linspace(0, 2 * np.pi, N, endpoint=False)
    _, yy = np.meshgrid(y, y, indexing="ij")
    f_hat = np.fft.fft2(A_FORCE * np.cos(KF * yy))
    return kx, ky, k2, inv_k2, dealias, f_hat


def rhs(w_hat, nu, kx, ky, k2, inv_k2, dealias, f_hat, active_mask=None):
    w_use = w_hat * active_mask if active_mask is not None else w_hat
    psi_hat = w_use * inv_k2
    ux = np.fft.ifft2(1j * ky * psi_hat).real
    uy = np.fft.ifft2(-1j * kx * psi_hat).real
    wx = np.fft.ifft2(1j * kx * w_use).real
    wy = np.fft.ifft2(1j * ky * w_use).real
    adv_hat = np.fft.fft2(ux * wx + uy * wy) * dealias
    return -adv_hat - nu * k2 * w_hat + f_hat


def rk4_step(w_hat, nu, kx, ky, k2, inv_k2, dealias, f_hat, active_mask=None):
    k1 = rhs(w_hat, nu, kx, ky, k2, inv_k2, dealias, f_hat, active_mask)
    k2_ = rhs(w_hat + 0.5 * DT * k1, nu, kx, ky, k2, inv_k2, dealias, f_hat, active_mask)
    k3 = rhs(w_hat + 0.5 * DT * k2_, nu, kx, ky, k2, inv_k2, dealias, f_hat, active_mask)
    k4 = rhs(w_hat + DT * k3, nu, kx, ky, k2, inv_k2, dealias, f_hat, active_mask)
    return (w_hat + (DT / 6.0) * (k1 + 2 * k2_ + 2 * k3 + k4)) * dealias


def ols0_rss(y_tr, y_te):
    m = float(np.mean(y_tr))
    return max(float(np.sum((y_te - m) ** 2)), 1e-30)


def ols1_rss(x_tr, y_tr, x_te, y_te):
    X = np.column_stack([np.ones_like(x_tr), x_tr])
    w = np.linalg.lstsq(X, y_tr, rcond=None)[0]
    pred = w[0] + w[1] * x_te
    return max(float(np.sum((y_te - pred) ** 2)), 1e-30)


def delta_bits_inst(y, s_cand):
    """Held-out description-length gain (bits) predicting instantaneous drain y from s_cand."""
    mid = len(y) // 2
    r_wo = ols0_rss(y[:mid], y[mid:])
    r_w = ols1_rss(s_cand[:mid], y[:mid], s_cand[mid:], y[mid:])
    return 0.5 * (len(y) - mid) * math.log2(r_wo / r_w)


def select_circular(y, s_cand, rng, n_shifts=20):
    bits = delta_bits_inst(y, s_cand)
    n = len(s_cand)
    max_null = 0.0
    for _ in range(n_shifts):
        shift = int(rng.integers(n // 6, n - n // 6))
        nb = delta_bits_inst(y, np.roll(s_cand, shift))
        if nb > max_null:
            max_null = nb
    thr = max(3.0 * max_null, 1e-9)
    return bits, thr, bits > thr


def canonical_modes(kx, ky):
    modes = []
    seen = set()
    for ix in range(N):
        for iy in range(N):
            a, b = int(kx[ix, iy]), int(ky[ix, iy])
            if a == 0 and b == 0:
                continue
            if abs(a) > 7 or abs(b) > 7:
                continue
            if a == 0 and abs(b) == KF:
                continue
            canon = (a, b) if (a > 0 or (a == 0 and b > 0)) else (-a, -b)
            if canon not in seen:
                seen.add(canon)
                modes.append((canon, ix, iy))
    return modes


def mode_index(kx, ky, a, b):
    ix = int(np.where(kx[:, 0] == a)[0][0])
    iy = int(np.where(ky[0, :] == b)[0][0])
    return ix, iy


def main():
    kx, ky, k2, inv_k2, dealias, f_hat = make_grid()
    modes = canonical_modes(kx, ky)
    ix_f, iy_f = mode_index(kx, ky, 0, KF)

    # Coarse mask: ONLY the forced laminar shear mode (0, +/-KF)
    coarse_mask = (kx == 0) & (np.abs(ky) == KF)
    non_forced = dealias & (~coarse_mask) & ((kx != 0) | (ky != 0))

    # -----------------------------------------------------------------------
    # 1. Stationary sub-critical pilot (nu = 0.06, fresh seed 0xD15C_A303)
    # -----------------------------------------------------------------------
    rng = np.random.default_rng(0xD15C_A303)
    nu_pilot = 0.06
    w_hat = np.zeros((N, N), dtype=np.complex128)
    w_hat[ix_f, iy_f] = f_hat[ix_f, iy_f] / (nu_pilot * KF * KF)
    w_hat[0, (-KF) % N] = np.conj(w_hat[ix_f, iy_f])

    def kick(rng_local, sigma):
        return np.fft.fft2(rng_local.normal(0, sigma, (N, N))) * non_forced

    # Burn-in 200 steps to reach statistically stationary sub-critical equilibrium
    for _ in range(200):
        w_hat = rk4_step(w_hat, nu_pilot, kx, ky, k2, inv_k2, dealias, f_hat) + kick(rng, 0.08)

    n_snaps = 300
    defects = np.zeros(n_snaps)
    cand_e = {m[0]: np.zeros(n_snaps) for m in modes}
    w_hist = np.zeros((n_snaps, N, N), dtype=np.complex128)

    for t in range(n_snaps):
        w_hist[t] = w_hat
        for canon, ix, iy in modes:
            cand_e[canon][t] = abs(w_hat[ix, iy]) ** 2
        w_fn = rk4_step(w_hat, nu_pilot, kx, ky, k2, inv_k2, dealias, f_hat)
        w_cn = rk4_step(w_hat, nu_pilot, kx, ky, k2, inv_k2, dealias, f_hat, active_mask=coarse_mask)
        defects[t] = float(np.linalg.norm((w_fn - w_cn)[coarse_mask]))
        w_hat = w_fn + kick(rng, 0.08)
        for _ in range(4):
            w_hat = rk4_step(w_hat, nu_pilot, kx, ky, k2, inv_k2, dealias, f_hat) + kick(rng, 0.08)

    # D2 Plants: P-OSC (10 decoupled cosines) and P-TRIAD (10 planted 0.5*|a|^2 couplings)
    t_ax = np.arange(n_snaps, dtype=float)
    posc_rej = 0
    for j in range(10):
        osc = np.cos((0.15 + 0.07 * j) * t_ax + 0.5 * j)
        b_o, thr_o, car_o = select_circular(defects, osc, rng)
        if not car_o:
            posc_rej += 1

    ptriad_acc = 0
    for j in range(10):
        a_p = np.zeros(n_snaps)
        for t in range(1, n_snaps):
            a_p[t] = 0.7 * a_p[t - 1] + rng.normal(0, 1.0)
        e_syn = 0.5 * (a_p**2) + rng.normal(0, 0.1, n_snaps)
        b_t, thr_t, car_t = select_circular(e_syn, a_p**2, rng)
        if car_t:
            ptriad_acc += 1

    # Step 1 (d = 1): Blind single-mode SELECT-1
    sel_scores = []
    for canon, _, _ in modes:
        b, thr, carried = select_circular(defects, cand_e[canon], rng)
        sel_scores.append((canon, b, thr, carried))
    sel_scores.sort(key=lambda x: -x[1])
    d1_carried = sum(1 for x in sel_scores if x[3])
    top5_d1 = [x[0] for x in sel_scores[:5]]

    # Step 2 (d = 2 escalation): momentum-conserving joint pairs p + q = (0, KF)
    def to_canon(a, b):
        return (a, b) if (a > 0 or (a == 0 and b > 0)) else (-a, -b)

    pairs = []
    seen_pairs = set()
    for a in range(-7, 8):
        for b in range(-7, 8):
            if (a == 0 and b == 0) or (a == 0 and abs(b) == KF):
                continue
            qa, qb = -a, KF - b
            if abs(qa) > 7 or abs(qb) > 7 or (qa == 0 and qb == 0) or (qa == 0 and abs(qb) == KF):
                continue
            key = tuple(sorted([(a, b), (qa, qb)]))
            if key in seen_pairs:
                continue
            seen_pairs.add(key)
            ix1, iy1 = mode_index(kx, ky, a, b)
            ix2, iy2 = mode_index(kx, ky, qa, qb)
            joint_series = np.abs(w_hist[:, ix1, iy1] * w_hist[:, ix2, iy2])
            b_j, thr_j, car_j = select_circular(defects, joint_series, rng)
            pairs.append((key, b_j, thr_j, car_j))
    pairs.sort(key=lambda x: -x[1])
    d2_carried = sum(1 for x in pairs if x[3])

    for rank, (key, b_j, thr_j, car_j) in enumerate(pairs[:8]):
        print(json.dumps({"phase": "d2_pair_rank", "rank": rank, "pair": [list(key[0]), list(key[1])], "bits": b_j, "thr": thr_j, "carried": bool(car_j)}))

    # Constituent canonical modes from top-3 d=2 pairs
    d2_modes = []
    for key, _, _, _ in pairs[:3]:
        for (a, b) in key:
            cm = to_canon(a, b)
            if cm not in d2_modes:
                d2_modes.append(cm)

    # -----------------------------------------------------------------------
    # 2. Supercritical unblind (nu = 0.012, fresh seed 0xD15C_A304)
    # -----------------------------------------------------------------------
    rng2 = np.random.default_rng(0xD15C_A304)
    nu_super = 0.012
    w_s = np.zeros((N, N), dtype=np.complex128)
    w_s[ix_f, iy_f] = f_hat[ix_f, iy_f] / (nu_super * KF * KF)
    w_s[0, (-KF) % N] = np.conj(w_s[ix_f, iy_f])
    w_s += np.fft.fft2(rng2.normal(0, 0.05, (N, N))) * non_forced

    for _ in range(1500):
        w_s = rk4_step(w_s, nu_super, kx, ky, k2, inv_k2, dealias, f_hat)

    aug_mask = coarse_mask.copy()
    for a, b in d2_modes:
        ix1, iy1 = mode_index(kx, ky, a, b)
        ix2, iy2 = mode_index(kx, ky, -a, -b)
        aug_mask[ix1, iy1] = True
        aug_mask[ix2, iy2] = True

    super_energy = {m[0]: 0.0 for m in modes}
    d_coarse_sq = 0.0
    d_aug_sq = 0.0
    for _ in range(100):
        for canon, ix, iy in modes:
            k2_m = canon[0] ** 2 + canon[1] ** 2
            super_energy[canon] += (abs(w_s[ix, iy]) ** 2) / k2_m
        w_fn = rk4_step(w_s, nu_super, kx, ky, k2, inv_k2, dealias, f_hat)
        w_cn = rk4_step(w_s, nu_super, kx, ky, k2, inv_k2, dealias, f_hat, active_mask=coarse_mask)
        w_an = rk4_step(w_s, nu_super, kx, ky, k2, inv_k2, dealias, f_hat, active_mask=aug_mask)
        d_coarse_sq += float(np.sum(np.abs((w_fn - w_cn)[coarse_mask]) ** 2))
        d_aug_sq += float(np.sum(np.abs((w_fn - w_an)[coarse_mask]) ** 2))
        w_s = w_fn

    true_ranked = sorted(super_energy.items(), key=lambda x: -x[1])
    top5_true = [x[0] for x in true_ranked[:5]]
    recall_d1 = len(set(top5_d1) & set(top5_true))
    recall_d2 = len(set(d2_modes) & set(top5_true))
    d3_ratio = math.sqrt(d_aug_sq / max(d_coarse_sq, 1e-30))

    summary = {
        "phase": "summary_a2",
        "d1_carried_count": d1_carried,
        "d2_carried_count": d2_carried,
        "d2_modes": [list(m) for m in d2_modes],
        "top5_d1": [list(m) for m in top5_d1],
        "top5_true": [list(m) for m in top5_true],
        "recall_d1": recall_d1,
        "recall_d2": recall_d2,
        "d2_posc_rejected": posc_rej,
        "d2_ptriad_accepted": ptriad_acc,
        "d3_defect_ratio": d3_ratio,
    }
    print(json.dumps(summary))
    print(
        f"DISCOVER-1 A2 (d=1->d=2): d1_carried={d1_carried} d2_carried={d2_carried} | "
        f"recall d1={recall_d1}/5 -> d2={recall_d2}/5 ({d2_modes}) vs true={top5_true} | "
        f"D2 P-OSC={posc_rej}/10 P-TRIAD={ptriad_acc}/10 | D3 defect_ratio={d3_ratio:.4f}",
        file=sys.stderr,
    )


if __name__ == "__main__":
    main()
