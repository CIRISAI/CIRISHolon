#!/usr/bin/env python3
"""DISCOVER-1 (Hail Mary #1, conformance/scene/DISCOVER1_PREREG.md):
Blind failure-mode discovery on an unread 2D periodic Kolmogorov Navier-Stokes
spectral vorticity flow (16x16, RK4, 2/3 dealiasing).
"""
import json
import math
import numpy as np

N = 16
KF = 2
A_FORCE = 1.0
DT = 0.02


def make_grid():
    k = np.fft.fftfreq(N, d=1.0 / N)
    kx, ky = np.meshgrid(k, k, indexing="ij")
    k2 = kx**2 + ky**2
    inv_k2 = np.where(k2 > 0, 1.0 / np.where(k2 > 0, k2, 1.0), 0.0)
    dealias = (np.abs(kx) <= 5) & (np.abs(ky) <= 5)
    # Forcing f(x, y) = A cos(k_f y) -> vorticity forcing in Fourier space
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


def ols1_rss(x1_tr, y_tr, x1_te, y_te):
    X = np.column_stack([np.ones_like(x1_tr), x1_tr])
    w = np.linalg.lstsq(X, y_tr, rcond=None)[0]
    pred = w[0] + w[1] * x1_te
    return max(float(np.sum((y_te - pred) ** 2)), 1e-30)


def ols2_rss(x1_tr, x2_tr, y_tr, x1_te, x2_te, y_te):
    X = np.column_stack([np.ones_like(x1_tr), x1_tr, x2_tr])
    w = np.linalg.lstsq(X, y_tr, rcond=None)[0]
    pred = w[0] + w[1] * x1_te + w[2] * x2_te
    return max(float(np.sum((y_te - pred) ** 2)), 1e-30)


def delta_bits(y_prev, y_next, s_cand):
    mid = len(y_next) // 2
    r_wo = ols1_rss(y_prev[:mid], y_next[:mid], y_prev[mid:], y_next[mid:])
    r_w = ols2_rss(y_prev[:mid], s_cand[:mid], y_next[:mid], y_prev[mid:], s_cand[mid:], y_next[mid:])
    return 0.5 * (len(y_next) - mid) * math.log2(r_wo / r_w)


def select_circular(y_prev, y_next, s_cand, rng, n_shifts=20):
    bits = delta_bits(y_prev, y_next, s_cand)
    n = len(s_cand)
    max_null = 0.0
    for _ in range(n_shifts):
        shift = int(rng.integers(n // 6, n - n // 6))
        nb = delta_bits(y_prev, y_next, np.roll(s_cand, shift))
        if nb > max_null:
            max_null = nb
    thr = max(3.0 * max_null, 1e-9)
    return bits, thr, bits > thr


def canonical_modes(kx, ky):
    """Unique non-forced candidate Fourier modes modulo Hermitian symmetry (kx, ky) ~ (-kx, -ky)."""
    modes = []
    seen = set()
    for ix in range(N):
        for iy in range(N):
            a, b = int(kx[ix, iy]), int(ky[ix, iy])
            if a == 0 and b == 0:
                continue
            if abs(a) > 5 or abs(b) > 5:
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

    # Coarse mask: |k| <= 1 plus forced mode (0, +/-KF)
    coarse_mask = ((kx**2 + ky**2) <= 1.0) | ((kx == 0) & (np.abs(ky) == KF))

    # -----------------------------------------------------------------------
    # 1. Sub-critical laminar pilot (nu = 0.08, A = 1.0, 200 snapshots)
    # -----------------------------------------------------------------------
    rng = np.random.default_rng(0xD15C_0001)
    nu_pilot = 0.08
    # Start near laminar steady state w_laminar = f_hat / (nu * k_f^2) + small broadband noise
    w_hat = np.zeros((N, N), dtype=np.complex128)
    w_hat[ix_f, iy_f] = f_hat[ix_f, iy_f] / (nu_pilot * KF * KF)
    w_hat[0, (-KF) % N] = np.conj(w_hat[ix_f, iy_f])
    noise = rng.normal(0, 0.15, (N, N))
    w_hat += np.fft.fft2(noise) * dealias

    n_snaps = 200
    defects = np.zeros(n_snaps)
    cand_e = {m[0]: np.zeros(n_snaps) for m in modes}

    for t in range(n_snaps):
        for canon, ix, iy in modes:
            cand_e[canon][t] = abs(w_hat[ix, iy]) ** 2
        w_full_next = rk4_step(w_hat, nu_pilot, kx, ky, k2, inv_k2, dealias, f_hat)
        w_coarse_next = rk4_step(w_hat, nu_pilot, kx, ky, k2, inv_k2, dealias, f_hat, active_mask=coarse_mask)
        # Macro closure defect: L2 norm of difference on the coarse modes
        defects[t] = float(np.linalg.norm((w_full_next - w_coarse_next)[coarse_mask]))
        w_hat = w_full_next
        for _ in range(4):  # stride = 5 steps = 0.10 time units
            w_hat = rk4_step(w_hat, nu_pilot, kx, ky, k2, inv_k2, dealias, f_hat)

    # D2: Circular-shift null plant (P-OSC: 10 decoupled cosine oscillators)
    t_ax = np.arange(n_snaps - 1, dtype=float)
    posc_rej = 0
    for j in range(10):
        omega_j = 0.15 + 0.07 * j
        osc = np.cos(omega_j * t_ax + 0.5 * j)
        b_osc, thr_osc, carried_osc = select_circular(defects[:-1], defects[1:], osc, rng)
        if not carried_osc:
            posc_rej += 1
        print(json.dumps({"phase": "d2_posc", "id": j, "bits": b_osc, "thr": thr_osc, "carried": bool(carried_osc)}))

    # Blind SELECT-1 ranking on sub-critical pilot
    sel_scores = []
    eng_scores = []
    for canon, _, _ in modes:
        b, thr, carried = select_circular(defects[:-1], defects[1:], cand_e[canon][:-1], rng)
        sel_scores.append((canon, b, thr, carried))
        eng_scores.append((canon, float(np.mean(cand_e[canon]))))
    sel_scores.sort(key=lambda x: -x[1])
    eng_scores.sort(key=lambda x: -x[1])

    top3_select1 = [x[0] for x in sel_scores[:3]]
    top3_energy = [x[0] for x in eng_scores[:3]]

    for rank, (canon, b, thr, carried) in enumerate(sel_scores[:8]):
        print(json.dumps({"phase": "pilot_rank", "rank": rank, "mode": list(canon), "bits": b, "thr": thr, "carried": bool(carried)}))

    # -----------------------------------------------------------------------
    # 2. Supercritical unblind (nu = 0.025, A = 1.0, fresh perturbation)
    # -----------------------------------------------------------------------
    rng2 = np.random.default_rng(0xD15C_9999)
    nu_super = 0.025
    w_s = np.zeros((N, N), dtype=np.complex128)
    w_s[ix_f, iy_f] = f_hat[ix_f, iy_f] / (nu_super * KF * KF)
    w_s[0, (-KF) % N] = np.conj(w_s[ix_f, iy_f])
    w_s += np.fft.fft2(rng2.normal(0, 0.05, (N, N))) * dealias

    # Evolve to nonlinear saturation (t = 20.0 -> 1000 steps)
    for _ in range(1000):
        w_s = rk4_step(w_s, nu_super, kx, ky, k2, inv_k2, dealias, f_hat)

    # Measure true supercritical breakdown modes & D3 closure-defect reduction over 100 steps
    aug_mask = coarse_mask.copy()
    for a, b in top3_select1:
        ix1, iy1 = mode_index(kx, ky, a, b)
        ix2, iy2 = mode_index(kx, ky, -a, -b)
        aug_mask[ix1, iy1] = True
        aug_mask[ix2, iy2] = True

    super_energy = {m[0]: 0.0 for m in modes}
    d_coarse_sq = 0.0
    d_aug_sq = 0.0
    n_eval = 100
    for _ in range(n_eval):
        for canon, ix, iy in modes:
            k2_m = canon[0] ** 2 + canon[1] ** 2
            super_energy[canon] += (abs(w_s[ix, iy]) ** 2) / k2_m  # kinetic energy |w|^2 / k^2
        w_fn = rk4_step(w_s, nu_super, kx, ky, k2, inv_k2, dealias, f_hat)
        w_cn = rk4_step(w_s, nu_super, kx, ky, k2, inv_k2, dealias, f_hat, active_mask=coarse_mask)
        w_an = rk4_step(w_s, nu_super, kx, ky, k2, inv_k2, dealias, f_hat, active_mask=aug_mask)
        d_coarse_sq += float(np.sum(np.abs((w_fn - w_cn)[coarse_mask]) ** 2))
        d_aug_sq += float(np.sum(np.abs((w_fn - w_an)[coarse_mask]) ** 2))
        w_s = w_fn

    true_ranked = sorted(super_energy.items(), key=lambda x: -x[1])
    top3_true = [x[0] for x in true_ranked[:3]]
    recall_sel = len(set(top3_select1) & set(top3_true))
    recall_eng = len(set(top3_energy) & set(top3_true))
    d3_ratio = math.sqrt(d_aug_sq / max(d_coarse_sq, 1e-30))

    summary = {
        "phase": "summary",
        "top3_select1": [list(m) for m in top3_select1],
        "top3_energy": [list(m) for m in top3_energy],
        "top3_true": [list(m) for m in top3_true],
        "d1_recall_select1": recall_sel,
        "d1_recall_energy": recall_eng,
        "d2_posc_rejected": posc_rej,
        "d3_defect_ratio": d3_ratio,
    }
    print(json.dumps(summary))
    import sys
    print(
        f"DISCOVER-1: D1 recall select1={recall_sel}/3 ({top3_select1}) vs energy={recall_eng}/3 ({top3_energy}) "
        f"against true={top3_true} | D2 P-OSC={posc_rej}/10 | D3 defect_ratio={d3_ratio:.4f}",
        file=sys.stderr,
    )


if __name__ == "__main__":
    main()
