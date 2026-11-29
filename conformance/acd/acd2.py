"""ACD-2: Real-world A'' / C / D test on NASA SPDF OMNI-2 (2023 hourly record).

Implements the exact frozen specification in `ACD2_PREREG.md` (`9bc2010`):
  - Source: https://spdf.gsfc.nasa.gov/pub/data/omni/low_res_omni/omni2_2023.dat
  - Baseline w_u(t): [u(t), B_mag, T_p, n_p, V_sw, P_dyn]
  - Non-conserved topological/turbulence candidates s(t):
      Bz_gsm, By_gsm, sigma_B, sigma_V, E_y, beta (+ d=2 products when R^2 < 0.95)
  - Independent Earth magnetometer consumers (t+1): u_Dst, u_Kp, u_ap, u_PCN
  - Negative-control consumer (t+1): u_F107 (solar 10.7 cm coronal radio flux)
"""

from __future__ import annotations

import hashlib
import json
import urllib.request
from pathlib import Path
from typing import Dict, Tuple

import numpy as np

from factors_tool import (
    blind_rent_closure_rank,
    recursive_carried,
)


OMNI_URL = "https://spdf.gsfc.nasa.gov/pub/data/omni/low_res_omni/omni2_2023.dat"
CACHE_PATH = Path("/tmp/omni2_2023.dat")

# 0-based column index and NASA fill-value sentinel (strictly < 0.99 * fill)
COLS: Dict[str, Tuple[int, float]] = {
    # Baseline bulk solar wind
    "B_mag": (8, 999.9),
    "T_p": (22, 9999999.0),
    "n_p": (23, 999.9),
    "V_sw": (24, 9999.0),
    "P_dyn": (28, 99.99),
    # Non-conserved topological / turbulence candidates
    "By_gsm": (15, 999.9),
    "Bz_gsm": (16, 999.9),
    "sigma_B": (18, 999.9),
    "sigma_V": (31, 9999.0),
    "E_y": (35, 999.99),
    "beta": (36, 999.99),
    # Independent Earth magnetometer consumers + negative control
    "u_Kp": (38, 99.0),
    "u_Dst": (40, 99999.0),
    "u_ap": (49, 999.0),
    "u_F107": (50, 999.9),
    "u_PCN": (51, 999.9),
}


def fetch_omni2() -> Tuple[np.ndarray, str]:
    if not CACHE_PATH.exists():
        print(f"Downloading {OMNI_URL} ...")
        urllib.request.urlretrieve(OMNI_URL, CACHE_PATH)
    raw_bytes = CACHE_PATH.read_bytes()
    sha256 = hashlib.sha256(raw_bytes).hexdigest()
    data = np.loadtxt(CACHE_PATH, dtype=np.float64)
    print(f"Loaded OMNI-2 2023: shape={data.shape}, sha256={sha256[:16]}...")
    return data, sha256


def valid_mask(data: np.ndarray, col_names) -> np.ndarray:
    m = np.ones(data.shape[0], dtype=bool)
    for name in col_names:
        idx, fill = COLS[name]
        # NASA fill values are positive 999.9 / 9999 / etc.; negative values (e.g., Dst, Bz, Ey, PCN) are valid!
        m &= np.isfinite(data[:, idx]) & (data[:, idx] < 0.99 * fill)
    return m


def main():
    data, sha256 = fetch_omni2()

    bulk_names = ["B_mag", "T_p", "n_p", "V_sw", "P_dyn"]
    cand_names = ["Bz_gsm", "By_gsm", "sigma_B", "sigma_V", "E_y", "beta"]
    earth_consumers = ["u_Dst", "u_Kp", "u_ap", "u_PCN"]
    all_needed = bulk_names + cand_names + earth_consumers + ["u_F107"]

    m = valid_mask(data, all_needed)
    # Consecutive valid hourly pairs (t, t+1)
    pair_ok = m[:-1] & m[1:]
    idx_t = np.where(pair_ok)[0]
    n_valid = len(idx_t)
    print(f"Valid consecutive hourly pairs (t, t+1): {n_valid} / {len(data) - 1}")
    assert n_valid >= 2000, f"Precondition failed: N_valid={n_valid} < 2000"

    def col_t(name: str) -> np.ndarray:
        return data[idx_t, COLS[name][0]]

    def col_t1(name: str) -> np.ndarray:
        return data[idx_t + 1, COLS[name][0]]

    bulk_mat = np.column_stack([col_t(n) for n in bulk_names])
    cands = {n: col_t(n) for n in cand_names}

    # S1: Negative control u_F107
    w_f107 = np.column_stack([col_t("u_F107"), bulk_mat])
    rep_f107 = recursive_carried(
        w_f107, cands, col_t1("u_F107"), consumer="u_F107",
        n_null=200, thresh_mult=2.0, min_bits=1.0, ridge=1e-6, seed=7001,
    )
    max_red_f107 = max(
        [r.frac_defect_reduced for r in (rep_f107.d1_results + rep_f107.d2_results) if r.carried] + [0.0]
    )
    print(
        f"\n[S1 Negative Control u_F107] r2 {rep_f107.r2_baseline:.5f}->{rep_f107.r2_with_all:.5f} | "
        f"d1={rep_f107.d1_carried} | d2={rep_f107.d2_carried} | max_red={max_red_f107:.5f}"
    )

    # S2 & S3: Independent Earth magnetometer consumers (each conditioned on its own lag + bulk SW!)
    reports = {}
    carried_sets = {}
    print("\n[S2 & S3 — Earth Magnetometer Consumers (each conditioned on u(t) + bulk SW)]")
    for ci, cname in enumerate(earth_consumers):
        w_c = np.column_stack([col_t(cname), bulk_mat])
        rep = recursive_carried(
            w_c, cands, col_t1(cname), consumer=cname,
            n_null=200, thresh_mult=2.0, min_bits=1.0, ridge=1e-6, seed=8001 + 10007 * ci,
        )
        reports[cname] = rep
        carried_sets[cname] = set(rep.all_carried)
        max_red = max(
            [r.frac_defect_reduced for r in (rep.d1_results + rep.d2_results) if r.carried] + [0.0]
        )
        print(
            f"   {cname:6s}: r2 {rep.r2_baseline:.4f}->{rep.r2_with_all:.4f} (max_red={max_red:.4f}) | "
            f"d1={rep.d1_carried} | d2={rep.d2_carried}"
        )

    print("\n[S2 Detail — u_Dst d=1 candidates]")
    for r in reports["u_Dst"].d1_results:
        print(
            f"   {r.name:8s}: dDL={r.delta_dl:8.2f} (thr={r.threshold:6.2f}, "
            f"null_p95={r.null_p95:5.2f}) red={r.frac_defect_reduced:+.4f} carried={r.carried}"
        )

    inter = sorted(set.intersection(*(carried_sets[c] for c in earth_consumers)))
    union = sorted(set.union(*(carried_sets[c] for c in earth_consumers)))
    maj = sorted(f for f in union if sum(1 for c in earth_consumers if f in carried_sets[c]) >= 3)
    pws = []
    for i in range(len(earth_consumers)):
        for j in range(i + 1, len(earth_consumers)):
            a, b = carried_sets[earth_consumers[i]], carried_sets[earth_consumers[j]]
            u = a | b
            pws.append(len(a & b) / len(u) if u else 0.0)
    mean_j = float(np.mean(pws))

    print(f"\n   intersection_core (4/4): {inter}")
    print(f"   majority_core    (>=3/4): {maj}")
    print(f"   mean_pairwise_jaccard  : {mean_j:.4f}")

    # S4: Zero-consumer blind ranker on solar-wind candidates
    ranked = blind_rent_closure_rank(cands, lag=1)
    s_star = ranked[0].name
    n_carrying_star = sum(1 for c in earth_consumers if s_star in carried_sets[c])
    print("\n[S4 — Zero-Consumer Blind Ranker on Solar Wind (zero Earth input)]")
    for e in ranked:
        cnt = sum(1 for c in earth_consumers if e.name in carried_sets[c])
        print(
            f"   {e.name:8s}: r2_self={e.self_closure_r2:.4f}, asym={e.time_asym:.4f}, "
            f"score={e.rent_closure_score:.4f} | carried by {cnt}/4 Earth consumers"
        )

    # Stake verdicts
    max_red_dst = max(
        [r.frac_defect_reduced for r in (reports["u_Dst"].d1_results + reports["u_Dst"].d2_results) if r.carried] + [0.0]
    )
    s1_met = (len(rep_f107.all_carried) == 0) or (max_red_f107 < 0.02)
    s2_met = (len(reports["u_Dst"].all_carried) >= 1) and (max_red_dst >= 0.05)
    s3_a_met = (mean_j >= 0.50) and (len(inter) >= 1)
    s3_d_win = (mean_j < 0.25) or (len(inter) == 0)
    s4_met = s_star in maj

    print("\n=== ACD-2 REAL-WORLD OMNI-2 VERDICT ===")
    print(f"S1 (Neg control u_F107)   : {'MET' if s1_met else 'FAILED'} (max_red={max_red_f107:.5f})")
    print(f"S2 (Exp 1 A'' vs C u_Dst) : {'MET (A_DOUBLE_PRIME)' if s2_met else 'C_WINS'} (max_red={max_red_dst:.4f})")
    print(
        f"S3 (Exp 2 A'' vs D sweep) : "
        f"{'MET (A_DOUBLE_PRIME)' if s3_a_met else ('D_WINS' if s3_d_win else 'PARTIAL_OVERLAP')} "
        f"(Jaccard={mean_j:.4f}, 4/4={inter})"
    )
    print(f"S4 (Exp 3 Blind s*)       : {'MET (A_DOUBLE_PRIME)' if s4_met else 'KILL'} (s*={s_star}, {n_carrying_star}/4)")

    out = {
        "source": OMNI_URL,
        "sha256": sha256,
        "n_valid_pairs": n_valid,
        "s1_neg_control_f107": {
            "r2_baseline": rep_f107.r2_baseline,
            "r2_with_all": rep_f107.r2_with_all,
            "all_carried": rep_f107.all_carried,
            "max_defect_reduced": max_red_f107,
        },
        "earth_consumers": {
            c: {
                "r2_baseline": reports[c].r2_baseline,
                "r2_with_all": reports[c].r2_with_all,
                "d1_carried": reports[c].d1_carried,
                "d2_carried": reports[c].d2_carried,
                "d1_detail": [
                    {
                        "name": r.name,
                        "delta_dl": r.delta_dl,
                        "threshold": r.threshold,
                        "frac_defect_reduced": r.frac_defect_reduced,
                        "carried": r.carried,
                    }
                    for r in reports[c].d1_results
                ],
            }
            for c in earth_consumers
        },
        "multi_consumer": {
            "intersection_core_4of4": inter,
            "majority_core_3of4": maj,
            "mean_pairwise_jaccard": mean_j,
        },
        "blind_rank": [
            {
                "name": e.name,
                "self_closure_r2": e.self_closure_r2,
                "time_asym": e.time_asym,
                "rent_closure_score": e.rent_closure_score,
                "earth_consumers_carrying": sum(1 for c in earth_consumers if e.name in carried_sets[c]),
            }
            for e in ranked
        ],
        "verdict": {
            "S1_neg_control_met": s1_met,
            "S2_exp1_A_met": s2_met,
            "S3_exp2_A_met": s3_a_met,
            "S3_exp2_D_wins": s3_d_win,
            "S4_exp3_blind_met": s4_met,
        },
    }
    p = Path(__file__).parent / "acd2_results.json"
    p.write_text(json.dumps(out, indent=2))
    print(f"Saved raw results to {p}")


if __name__ == "__main__":
    main()
