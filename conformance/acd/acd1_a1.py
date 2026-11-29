"""ACD-1 Amendment 1 runner (fresh seed 0x4143_4431_0002, true homogeneous R0').

Imports `simulate_regime` and `build_inputs` from `acd1.py` (frozen in 9454b5e)
and evaluates `S2-A1`, `S3-A1`, and `S4-A1` per `ACD1_AMENDMENT_1.md` (`29e3010`).
"""

from __future__ import annotations

import json
from pathlib import Path
import numpy as np

from acd1 import build_inputs, simulate_regime
from factors_tool import (
    blind_rent_closure_rank,
    multi_consumer_sweep,
    recursive_carried,
)


SEED_A1 = 0x4143_4431_0002


def main():
    # True homogeneous control R0' (F=0.010, k=0.065, noise=1e-4)
    s_r0 = simulate_regime("R0_prime_homog", F=0.010, k=0.065, noise_sd=1e-4, seed=SEED_A1)
    r0_active_mean = float(np.mean(s_r0["active_area"]))
    w0, cands0, cons0 = build_inputs(s_r0)
    r0_mass = recursive_carried(
        w0, cands0, cons0["u_mass"], consumer="u_mass",
        n_null=200, thresh_mult=2.0, min_bits=1.0, ridge=1e-6, seed=4001,
    )
    print(
        f"\n[R0' u_mass] mean_active_area={r0_active_mean:.6f}, "
        f"r2_base={r0_mass.r2_baseline:.4f}, all_carried={r0_mass.all_carried}"
    )

    # Fresh-seed driven chaotic regime R1' (F=0.026, k=0.051, noise=0)
    s_r1 = simulate_regime("R1_prime_chaos", F=0.026, k=0.051, noise_sd=0.0, seed=SEED_A1)
    w1, cands1, cons1 = build_inputs(s_r1)
    r1_mass = recursive_carried(
        w1, cands1, cons1["u_mass"], consumer="u_mass",
        n_null=200, thresh_mult=2.0, min_bits=1.0, ridge=1e-6, seed=5001,
    )
    max_red_mass = max(
        [r.frac_defect_reduced for r in (r1_mass.d1_results + r1_mass.d2_results) if r.carried] + [0.0]
    )
    print(
        f"\n[Exp 1 A1 — R1' u_mass] r2_base={r1_mass.r2_baseline:.4f} -> r2_all={r1_mass.r2_with_all:.4f} | "
        f"d1={r1_mass.d1_carried} | d2={r1_mass.d2_carried} | max_red={max_red_mass:.4f}"
    )

    mc = multi_consumer_sweep(
        w1, cands1, cons1,
        n_null=200, thresh_mult=2.0, min_bits=1.0, ridge=1e-6, seed=6001,
    )
    print("\n[Exp 2 A1 — R1' Multi-Consumer Sweep]")
    for cname, rep in mc.reports.items():
        print(
            f"   {cname:8s}: r2 {rep.r2_baseline:+.3f}->{rep.r2_with_all:+.3f} | "
            f"d1={rep.d1_carried} | d2={rep.d2_carried}"
        )
    print(f"   intersection_core (6/6): {mc.intersection_core}")
    print(f"   majority_core    (>=4/6): {mc.majority_core}")
    print(f"   mean_pairwise_jaccard  : {mc.mean_pairwise_jaccard:.4f}")

    ranked = blind_rent_closure_rank(cands1, lag=1)
    s_star = ranked[0].name
    n_carrying_star = sum(1 for c in mc.carried_sets.values() if s_star in c)
    print("\n[Exp 3 A1 — R1' Zero-Consumer Blind Ranker]")
    for e in ranked:
        cnt = sum(1 for c in mc.carried_sets.values() if e.name in c)
        print(
            f"   {e.name:12s}: r2_self={e.self_closure_r2:.4f}, asym={e.time_asym:.4f}, "
            f"score={e.rent_closure_score:.4f} | carried by {cnt}/6 consumers"
        )

    s2_a1 = (
        (r0_active_mean < 0.001)
        and (len(r0_mass.all_carried) == 0)
        and (len(r1_mass.all_carried) >= 1)
        and (max_red_mass >= 0.10)
    )
    s3_a1 = (mc.mean_pairwise_jaccard >= 0.50) and (len(mc.majority_core) >= 1)
    s4_a1 = s_star in mc.majority_core

    print("\n=== ACD-1 AMENDMENT 1 VERDICT ===")
    print(f"S2-A1 (Exp 1 R1' vs R0'): {'MET (A_DOUBLE_PRIME)' if s2_a1 else 'FAILED'}")
    print(f"S3-A1 (Exp 2 R1' sweep) : {'MET (A_DOUBLE_PRIME)' if s3_a1 else 'FAILED'} (Jaccard={mc.mean_pairwise_jaccard:.4f})")
    print(f"S4-A1 (Exp 3 Blind s*)  : {'MET (A_DOUBLE_PRIME)' if s4_a1 else 'FAILED'} (s*={s_star}, {n_carrying_star}/6)")

    out = {
        "seed": SEED_A1,
        "r0_prime": {
            "mean_active_area": r0_active_mean,
            "r2_baseline": r0_mass.r2_baseline,
            "all_carried": r0_mass.all_carried,
        },
        "r1_prime_mass": {
            "r2_baseline": r1_mass.r2_baseline,
            "r2_with_all": r1_mass.r2_with_all,
            "d1_carried": r1_mass.d1_carried,
            "d2_carried": r1_mass.d2_carried,
            "max_defect_reduced": max_red_mass,
        },
        "multi_consumer": {
            "carried_sets": {k: sorted(v) for k, v in mc.carried_sets.items()},
            "intersection_core": mc.intersection_core,
            "majority_core": mc.majority_core,
            "mean_pairwise_jaccard": mc.mean_pairwise_jaccard,
        },
        "blind_rank": [
            {
                "name": e.name,
                "self_closure_r2": e.self_closure_r2,
                "time_asym": e.time_asym,
                "rent_closure_score": e.rent_closure_score,
                "consumers_carrying": sum(1 for c in mc.carried_sets.values() if e.name in c),
            }
            for e in ranked
        ],
        "verdict": {
            "S2_A1_met": s2_a1,
            "S3_A1_met": s3_a1,
            "S4_A1_met": s4_a1,
        },
    }
    p = Path(__file__).parent / "acd1_a1_results.json"
    p.write_text(json.dumps(out, indent=2))
    print(f"Saved raw results to {p}")


if __name__ == "__main__":
    main()
