"""ACD-2 Amendment 1: Blind 2024 NASA OMNI-2 test (increment targets + rectifier escalation).

Implements `ACD2_AMENDMENT_1.md` (`488f1f0`, `ADMITTED`) on never-read `omni2_2024.dat`.
"""

from __future__ import annotations

import hashlib
import json
import urllib.request
from pathlib import Path

import numpy as np

from acd2 import COLS, valid_mask
from factors_tool import blind_rent_closure_rank, recursive_carried


OMNI_2024_URL = "https://spdf.gsfc.nasa.gov/pub/data/omni/low_res_omni/omni2_2024.dat"
CACHE_2024 = Path("/tmp/omni2_2024.dat")


def main():
    if not CACHE_2024.exists():
        print(f"Downloading {OMNI_2024_URL} ...")
        urllib.request.urlretrieve(OMNI_2024_URL, CACHE_2024)
    raw = CACHE_2024.read_bytes()
    sha256 = hashlib.sha256(raw).hexdigest()
    data = np.loadtxt(CACHE_2024, dtype=np.float64)
    print(f"Loaded OMNI-2 2024 (BLIND): shape={data.shape}, sha256={sha256[:16]}...")

    bulk_names = ["B_mag", "T_p", "n_p", "V_sw", "P_dyn"]
    cand_names = ["Bz_gsm", "By_gsm", "sigma_B", "sigma_V", "E_y", "beta"]
    earth_consumers = ["u_Dst", "u_Kp", "u_ap", "u_PCN"]
    all_needed = bulk_names + cand_names + earth_consumers + ["u_F107"]

    m = valid_mask(data, all_needed)
    idx_t = np.where(m[:-1] & m[1:])[0]
    n_valid = len(idx_t)
    print(f"Valid consecutive hourly pairs (t, t+1): {n_valid} / {len(data) - 1}")
    assert n_valid >= 2000, f"Precondition failed: N_valid={n_valid} < 2000"

    def col_t(name: str) -> np.ndarray:
        return data[idx_t, COLS[name][0]]

    def col_inc(name: str) -> np.ndarray:
        return data[idx_t + 1, COLS[name][0]] - data[idx_t, COLS[name][0]]

    bulk_mat = np.column_stack([col_t(n) for n in bulk_names])
    cands = {n: col_t(n) for n in cand_names}

    # S1-A1: Negative control dF107
    w_f107 = np.column_stack([col_t("u_F107"), bulk_mat])
    rep_f107 = recursive_carried(
        w_f107, cands, col_inc("u_F107"), consumer="dF107",
        n_null=200, thresh_mult=2.0, min_bits=1.0, ridge=1e-6, seed=9001,
    )
    max_red_f107 = max(
        [r.frac_defect_reduced for r in (rep_f107.d1_results + rep_f107.d2_results) if r.carried] + [0.0]
    )
    print(
        f"\n[S1-A1 Neg Control dF107] r2_inc {rep_f107.r2_baseline:.5f}->{rep_f107.r2_with_all:.5f} | "
        f"d1={rep_f107.d1_carried} | d2={rep_f107.d2_carried} | max_red={max_red_f107:.5f}"
    )

    # S2-A1 & S3-A1: Increment targets across all 4 Earth magnetometer networks
    reports = {}
    d1_sets = {}
    all_sets = {}
    print("\n[S2-A1 & S3-A1 — Earth Increment Consumers dU = U(t+1) - U(t) (BLIND 2024)]")
    for ci, cname in enumerate(earth_consumers):
        w_c = np.column_stack([col_t(cname), bulk_mat])
        rep = recursive_carried(
            w_c, cands, col_inc(cname), consumer=f"d{cname[2:]}",
            n_null=200, thresh_mult=2.0, min_bits=1.0, ridge=1e-6, seed=9101 + 10007 * ci,
        )
        reports[cname] = rep
        d1_sets[cname] = set(rep.d1_carried)
        all_sets[cname] = set(rep.all_carried)
        print(
            f"   d{cname[2:]:4s}: r2_inc {rep.r2_baseline:.4f} -> d1 {rep.r2_with_d1:.4f} -> all {rep.r2_with_all:.4f} | "
            f"d1={rep.d1_carried} | d2={rep.d2_carried}"
        )

    dst_rep = reports["u_Dst"]
    max_red_d1_dst = max([r.frac_defect_reduced for r in dst_rep.d1_results if r.carried] + [0.0])
    # Extra held-out defect reduction from d2 rectifiers/products on top of d1
    extra_red_dst = (
        (1.0 - dst_rep.r2_with_d1) - (1.0 - dst_rep.r2_with_all)
    ) / max(1.0 - dst_rep.r2_with_d1, 1e-30)
    rect_caught = ("abs(Bz_gsm)" in dst_rep.d2_carried) or ("abs(E_y)" in dst_rep.d2_carried)

    print("\n[S2-A1 Detail — dDst d=2 rectifiers]")
    for r in dst_rep.d2_results:
        if r.name.startswith("abs("):
            print(
                f"   {r.name:12s}: dDL={r.delta_dl:8.2f} (thr={r.threshold:6.2f}) "
                f"red={r.frac_defect_reduced:+.4f} carried={r.carried}"
            )

    def _jaccard_and_inter(sets_dict):
        names = list(sets_dict.keys())
        inter = sorted(set.intersection(*(sets_dict[n] for n in names)))
        pws = []
        for i in range(len(names)):
            for j in range(i + 1, len(names)):
                a, b = sets_dict[names[i]], sets_dict[names[j]]
                u = a | b
                pws.append(len(a & b) / len(u) if u else 0.0)
        return float(np.mean(pws)), inter

    j_d1, inter_d1 = _jaccard_and_inter(d1_sets)
    j_all, inter_all = _jaccard_and_inter(all_sets)
    print(f"\n   d=1     mean Jaccard={j_d1:.4f} | 4/4 core={inter_d1}")
    print(f"   d=1+2   mean Jaccard={j_all:.4f} | 4/4 core={inter_all}")

    # S4-A1: Rank-normal robust blind ranker on 2024 solar wind
    ranked = blind_rent_closure_rank(cands, lag=1, robust=True)
    beta_entry = [e for e in ranked if e.name == "beta"][0]
    s_star = ranked[0].name
    n_carrying_star = sum(1 for c in earth_consumers if s_star in all_sets[c])
    print("\n[S4-A1 — Robust Rank-Normal Blind Ranker on 2024 Solar Wind]")
    for e in ranked:
        cnt = sum(1 for c in earth_consumers if e.name in all_sets[c])
        print(
            f"   {e.name:8s}: r2_self={e.self_closure_r2:.4f}, asym_rn={e.time_asym:.4f}, "
            f"score={e.rent_closure_score:.4f} | carried by {cnt}/4 Earth consumers"
        )

    s1_met = (len(rep_f107.all_carried) == 0) or (max_red_f107 < 0.02)
    s2_met = (max_red_d1_dst >= 0.15) and rect_caught and (extra_red_dst >= 0.02)
    s3_met = (j_d1 >= 0.60) and ("Bz_gsm" in inter_d1) and ("E_y" in inter_d1) and (len(inter_all) >= 2)
    s4_met = (beta_entry.time_asym < 0.05) and (n_carrying_star < 4)

    print("\n=== ACD-2 AMENDMENT 1 (BLIND 2024) VERDICT ===")
    print(f"S1-A1 (Neg control dF107)       : {'MET' if s1_met else 'FAILED'} (max_red={max_red_f107:.5f})")
    print(
        f"S2-A1 (dDst linear + rectifier) : {'MET' if s2_met else 'FAILED'} "
        f"(d1_red={max_red_d1_dst:.4f}, rect_caught={rect_caught}, extra_red={extra_red_dst:.4f})"
    )
    print(
        f"S3-A1 (Multi-consumer 4/4 core) : {'MET' if s3_met else 'FAILED'} "
        f"(d1_J={j_d1:.4f}, d1_4/4={inter_d1}, all_4/4={inter_all})"
    )
    print(
        f"S4-A1 (Cross-system boundary)   : {'MET' if s4_met else 'FAILED'} "
        f"(beta_asym_rn={beta_entry.time_asym:.4f}, blind s*={s_star} -> {n_carrying_star}/4)"
    )

    out = {
        "source": OMNI_2024_URL,
        "sha256": sha256,
        "n_valid_pairs": n_valid,
        "s1_neg_control_df107": {
            "r2_baseline": rep_f107.r2_baseline,
            "r2_with_all": rep_f107.r2_with_all,
            "all_carried": rep_f107.all_carried,
            "max_defect_reduced": max_red_f107,
        },
        "earth_increments": {
            c: {
                "r2_baseline": reports[c].r2_baseline,
                "r2_with_d1": reports[c].r2_with_d1,
                "r2_with_all": reports[c].r2_with_all,
                "d1_carried": reports[c].d1_carried,
                "d2_carried": reports[c].d2_carried,
            }
            for c in earth_consumers
        },
        "dDst_rectifier_extra_red": extra_red_dst,
        "multi_consumer": {
            "d1_jaccard": j_d1,
            "d1_4of4": inter_d1,
            "all_jaccard": j_all,
            "all_4of4": inter_all,
        },
        "blind_rank_robust": [
            {
                "name": e.name,
                "self_closure_r2": e.self_closure_r2,
                "time_asym_rn": e.time_asym,
                "rent_closure_score": e.rent_closure_score,
                "earth_consumers_carrying": sum(1 for c in earth_consumers if e.name in all_sets[c]),
            }
            for e in ranked
        ],
        "verdict": {
            "S1_A1_met": s1_met,
            "S2_A1_met": s2_met,
            "S3_A1_met": s3_met,
            "S4_A1_met": s4_met,
        },
    }
    p = Path(__file__).parent / "acd2_a1_results.json"
    p.write_text(json.dumps(out, indent=2))
    print(f"Saved raw results to {p}")


if __name__ == "__main__":
    main()
