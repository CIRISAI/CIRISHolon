"""ACD-1: 2D Gray-Scott Reaction-Diffusion on RTX 4090 (CuPy float64).

Runs the exact frozen specification in `ACD1_PREREG.md` (commit b381751):
  - Regime R0 (control): F=0.025, k=0.055, additive noise 1e-4
  - Regime R1 (driven chaos): F=0.026, k=0.051, zero forcing noise
  - Grid 128x128, Du=0.16, Dv=0.08, dt=1.0, 9-point isotropic Laplacian
  - Burn-in 4000 steps, N=1500 snapshots spaced by 20 steps
  - Evaluates S1 (plants), S2 (Exp 1: A'' vs C on u_mass),
    S3 (Exp 2: A'' vs D multi-consumer sweep), S4 (Exp 3: zero-consumer blind s*)
"""

from __future__ import annotations

import json
import time
from pathlib import Path
from typing import Dict, Tuple

import cupy as cp
import numpy as np

from factors_tool import (
    blind_rent_closure_rank,
    multi_consumer_sweep,
    recursive_carried,
)


SEED = 0x4143_4431_0001
GRID = 128
DU = 0.16
DV = 0.08
DT = 1.0
BURNIN = 4000
N_SNAP = 1500
STRIDE = 20


def lap9(a: cp.ndarray) -> cp.ndarray:
    """9-point isotropic periodic Laplacian (standard Gray-Scott stencil)."""
    return (
        0.2 * (cp.roll(a, 1, 0) + cp.roll(a, -1, 0) + cp.roll(a, 1, 1) + cp.roll(a, -1, 1))
        + 0.05 * (
            cp.roll(cp.roll(a, 1, 0), 1, 1)
            + cp.roll(cp.roll(a, 1, 0), -1, 1)
            + cp.roll(cp.roll(a, -1, 0), 1, 1)
            + cp.roll(cp.roll(a, -1, 0), -1, 1)
        )
        - a
    )


def init_fields(seed: int) -> Tuple[cp.ndarray, cp.ndarray]:
    rng = np.random.default_rng(seed)
    u = np.ones((GRID, GRID), dtype=np.float64)
    v = np.zeros((GRID, GRID), dtype=np.float64)
    # 24 seeded square nuclei (4x4) + 1e-3 Gaussian jitter
    for _ in range(24):
        cx = int(rng.integers(0, GRID))
        cy = int(rng.integers(0, GRID))
        for dx in range(-2, 2):
            for dy in range(-2, 2):
                x = (cx + dx) % GRID
                y = (cy + dy) % GRID
                u[x, y] = 0.50
                v[x, y] = 0.25
    u += 1e-3 * rng.standard_normal((GRID, GRID))
    v += 1e-3 * np.abs(rng.standard_normal((GRID, GRID)))
    u = np.clip(u, 0.0, 1.0)
    v = np.clip(v, 0.0, 1.0)
    return cp.asarray(u), cp.asarray(v)


def simulate_regime(
    name: str,
    F: float,
    k: float,
    noise_sd: float,
    seed: int,
) -> Dict[str, np.ndarray]:
    t0 = time.perf_counter()
    u, v = init_fields(seed)
    cp_rng = cp.random.default_rng(seed ^ 0x9E37_79B9)

    # Precompute high-wavenumber Fourier mask (|k| > 16)
    freqs = cp.fft.fftfreq(GRID) * GRID
    kx, ky = cp.meshgrid(freqs, freqs, indexing="ij")
    hi_mask = (kx ** 2 + ky ** 2) > (16.0 ** 2)

    def step(u_arr: cp.ndarray, v_arr: cp.ndarray) -> Tuple[cp.ndarray, cp.ndarray]:
        lu = lap9(u_arr)
        lv = lap9(v_arr)
        uvv = u_arr * v_arr * v_arr
        u_next = u_arr + DT * (DU * lu - uvv + F * (1.0 - u_arr))
        v_next = v_arr + DT * (DV * lv + uvv - (F + k) * v_arr)
        if noise_sd > 0.0:
            u_next = cp.clip(u_next + noise_sd * cp_rng.standard_normal(u_arr.shape), 0.0, 1.0)
            v_next = cp.clip(v_next + noise_sd * cp_rng.standard_normal(v_arr.shape), 0.0, 1.0)
        return u_next, v_next

    for _ in range(BURNIN):
        u, v = step(u, v)

    keys = [
        "mean_u", "mean_v", "total_mass", "net_balance",
        "grad_u2", "grad_v2", "var_v", "skew_v", "active_area", "lap_v2",
        "rxn", "ent", "spec", "peak",
    ]
    series = {key: np.empty(N_SNAP, dtype=np.float64) for key in keys}

    for t in range(N_SNAP):
        # Record snapshot observables at t
        mu_u = float(cp.mean(u))
        mu_v = float(cp.mean(v))
        series["mean_u"][t] = mu_u
        series["mean_v"][t] = mu_v
        series["total_mass"][t] = mu_u + mu_v
        series["net_balance"][t] = F * (1.0 - mu_u) - (F + k) * mu_v

        gux = 0.5 * (cp.roll(u, -1, 0) - cp.roll(u, 1, 0))
        guy = 0.5 * (cp.roll(u, -1, 1) - cp.roll(u, 1, 1))
        gvx = 0.5 * (cp.roll(v, -1, 0) - cp.roll(v, 1, 0))
        gvy = 0.5 * (cp.roll(v, -1, 1) - cp.roll(v, 1, 1))
        series["grad_u2"][t] = float(cp.mean(gux * gux + guy * guy))
        series["grad_v2"][t] = float(cp.mean(gvx * gvx + gvy * gvy))

        vc = v - mu_v
        var_v = float(cp.mean(vc * vc))
        series["var_v"][t] = var_v
        series["skew_v"][t] = float(cp.mean(vc ** 3)) / max(var_v ** 1.5, 1e-18)
        series["active_area"][t] = float(cp.mean(v > 0.25))
        lv = lap9(v)
        series["lap_v2"][t] = float(cp.mean(lv * lv))

        series["rxn"][t] = float(cp.mean(u * v * v))
        # 16-bin Shannon entropy of v in [0, 1]
        hist, _ = cp.histogram(v, bins=16, range=(0.0, 1.0))
        p = hist.astype(cp.float64) / float(GRID * GRID)
        p_pos = p[p > 0]
        series["ent"][t] = float(-cp.sum(p_pos * cp.log2(p_pos)))

        vf = cp.abs(cp.fft.fft2(v - mu_v)) ** 2
        tot_e = float(cp.sum(vf))
        series["spec"][t] = float(cp.sum(vf[hi_mask])) / max(tot_e, 1e-30)
        series["peak"][t] = float(cp.max(v))

        # Advance STRIDE steps
        if t + 1 < N_SNAP:
            for _ in range(STRIDE):
                u, v = step(u, v)

    cp.cuda.Stream.null.synchronize()
    dt_wall = time.perf_counter() - t0
    print(
        f"[{name}] simulated {BURNIN + (N_SNAP - 1) * STRIDE} steps in {dt_wall:.2f}s | "
        f"mean(v)={np.mean(series['mean_v']):.4f}, std(mean_v)={np.std(series['mean_v']):.5f}, "
        f"mean(var_v)={np.mean(series['var_v']):.5f}, mean(active_area)={np.mean(series['active_area']):.4f}"
    )
    return series


def build_inputs(series: Dict[str, np.ndarray]):
    # Pairs (t -> t+1)
    w = np.column_stack([
        series["mean_u"][:-1],
        series["mean_v"][:-1],
        series["total_mass"][:-1],
        series["net_balance"][:-1],
    ])
    cands = {
        k: series[k][:-1]
        for k in ["grad_u2", "grad_v2", "var_v", "skew_v", "active_area", "lap_v2"]
    }
    consumers = {
        "u_mass": series["total_mass"][1:] - series["total_mass"][:-1],
        "u_fuel": series["mean_u"][1:] - series["mean_u"][:-1],
        "u_rxn": series["rxn"][1:],
        "u_ent": series["ent"][1:],
        "u_spec": series["spec"][1:],
        "u_peak": series["peak"][1:],
    }
    return w, cands, consumers


def main():
    out: Dict[str, object] = {"seed": SEED}

    # Regime R0 (control)
    s_r0 = simulate_regime("R0_control", F=0.025, k=0.055, noise_sd=1e-4, seed=SEED)
    w0, cands0, cons0 = build_inputs(s_r0)
    r0_mass = recursive_carried(
        w0, cands0, cons0["u_mass"], consumer="u_mass",
        n_null=200, thresh_mult=2.0, min_bits=1.0, ridge=1e-6, seed=1001,
    )
    print(
        f"\n[R0 u_mass] r2_base={r0_mass.r2_baseline:.4f}, d1={r0_mass.d1_carried}, "
        f"d2={r0_mass.d2_carried}, all={r0_mass.all_carried}"
    )

    # Regime R1 (driven spatiotemporal chaos)
    s_r1 = simulate_regime("R1_chaos", F=0.026, k=0.051, noise_sd=0.0, seed=SEED)
    w1, cands1, cons1 = build_inputs(s_r1)

    # Exp 1: A'' vs C on u_mass
    r1_mass = recursive_carried(
        w1, cands1, cons1["u_mass"], consumer="u_mass",
        n_null=200, thresh_mult=2.0, min_bits=1.0, ridge=1e-6, seed=2001,
    )
    max_red_mass = max(
        [r.frac_defect_reduced for r in (r1_mass.d1_results + r1_mass.d2_results) if r.carried] + [0.0]
    )
    print(
        f"\n[Exp 1 — R1 u_mass] r2_base={r1_mass.r2_baseline:.4f} -> r2_all={r1_mass.r2_with_all:.4f} | "
        f"d1={r1_mass.d1_carried} | d2={r1_mass.d2_carried} | max_red={max_red_mass:.4f}"
    )
    for r in r1_mass.d1_results:
        print(
            f"   d=1 {r.name:12s}: dDL={r.delta_dl:8.2f} (thr={r.threshold:6.2f}, "
            f"null_p95={r.null_p95:5.2f}) red={r.frac_defect_reduced:+.4f} carried={r.carried}"
        )

    # Exp 2: Multi-consumer sweep across u_1..u_6
    mc = multi_consumer_sweep(
        w1, cands1, cons1,
        n_null=200, thresh_mult=2.0, min_bits=1.0, ridge=1e-6, seed=3001,
    )
    print("\n[Exp 2 — R1 Multi-Consumer Sweep]")
    for cname, rep in mc.reports.items():
        print(
            f"   {cname:8s}: r2 {rep.r2_baseline:+.3f}->{rep.r2_with_all:+.3f} | "
            f"d1={rep.d1_carried} | d2={rep.d2_carried}"
        )
    print(f"   intersection_core (6/6): {mc.intersection_core}")
    print(f"   majority_core    (>=4/6): {mc.majority_core}")
    print(f"   mean_pairwise_jaccard  : {mc.mean_pairwise_jaccard:.4f}")

    # Exp 3: Zero-consumer blind ranker
    ranked = blind_rent_closure_rank(cands1, lag=1)
    s_star = ranked[0].name
    n_consumers_carrying_star = sum(1 for c in mc.carried_sets.values() if s_star in c)
    print("\n[Exp 3 — R1 Zero-Consumer Blind Ranker]")
    for e in ranked:
        cnt = sum(1 for c in mc.carried_sets.values() if e.name in c)
        print(
            f"   {e.name:12s}: r2_self={e.self_closure_r2:.4f}, asym={e.time_asym:.4f}, "
            f"score={e.rent_closure_score:.4f} | carried by {cnt}/6 consumers"
        )
    print(f"   Blind s* = {s_star} -> carried by {n_consumers_carrying_star}/6 unseen consumers")

    # Stakes summary
    s2_pass = (len(r1_mass.all_carried) >= 1) and (max_red_mass >= 0.10) and (len(r0_mass.all_carried) == 0)
    s3_a_pass = (mc.mean_pairwise_jaccard >= 0.50) and (len(mc.majority_core) >= 1)
    s3_d_win = (mc.mean_pairwise_jaccard < 0.25) or (len(mc.majority_core) == 0)
    s4_pass = s_star in mc.majority_core

    print("\n=== ACD-1 VERDICT ===")
    print(f"S2 (Exp 1 A'' vs C on u_mass): {'A_DOUBLE_PRIME' if s2_pass else 'C_OR_CONTROL_LEAK'}")
    print(
        f"S3 (Exp 2 A'' vs D sweep)    : "
        f"{'A_DOUBLE_PRIME' if s3_a_pass else ('D_WINS' if s3_d_win else 'PARTIAL_OVERLAP')} "
        f"(Jaccard={mc.mean_pairwise_jaccard:.4f}, maj={mc.majority_core})"
    )
    print(f"S4 (Exp 3 Blind s*)          : {'PASS (A_DOUBLE_PRIME)' if s4_pass else 'KILL'} (s*={s_star}, {n_consumers_carrying_star}/6)")

    out["r0_mass"] = {
        "r2_baseline": r0_mass.r2_baseline,
        "all_carried": r0_mass.all_carried,
    }
    out["r1_mass"] = {
        "r2_baseline": r1_mass.r2_baseline,
        "r2_with_d1": r1_mass.r2_with_d1,
        "r2_with_all": r1_mass.r2_with_all,
        "d1_carried": r1_mass.d1_carried,
        "d2_carried": r1_mass.d2_carried,
        "max_defect_reduced": max_red_mass,
    }
    out["multi_consumer"] = {
        "carried_sets": {k: sorted(v) for k, v in mc.carried_sets.items()},
        "intersection_core": mc.intersection_core,
        "majority_core": mc.majority_core,
        "mean_pairwise_jaccard": mc.mean_pairwise_jaccard,
    }
    out["blind_rank"] = [
        {
            "name": e.name,
            "self_closure_r2": e.self_closure_r2,
            "time_asym": e.time_asym,
            "rent_closure_score": e.rent_closure_score,
            "consumers_carrying": sum(1 for c in mc.carried_sets.values() if e.name in c),
        }
        for e in ranked
    ]
    out["verdict"] = {
        "S2_exp1_A_fires": s2_pass,
        "S3_exp2_A_fires": s3_a_pass,
        "S3_exp2_D_wins": s3_d_win,
        "S4_exp3_blind_pass": s4_pass,
    }

    out_path = Path(__file__).parent / "acd1_results.json"
    out_path.write_text(json.dumps(out, indent=2))
    print(f"\nSaved raw results to {out_path}")


if __name__ == "__main__":
    main()
