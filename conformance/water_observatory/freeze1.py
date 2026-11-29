"""FREEZE-1 analysis driver: runs plant-calibrated `factors_tool.py` on 1,000-holon mW water
trajectories (`300 K` equilibrium liquid vs `205 K` supercooled freezing) per `FREEZE1_PREREG.md`.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "acd"))
from factors_tool import blind_rent_closure_rank, multi_consumer_sweep, recursive_carried


def load_csv(path: str):
    arr = np.loadtxt(path, delimiter=",", skiprows=1)
    cols = ["e_pot", "e_kin", "p_vir", "e3_frac", "q_tet", "f_ice", "n_hb", "var_q", "msd_step"]
    return {c: arr[:, i] for i, c in enumerate(cols)}


def analyze_regime(name: str, d: dict, seed: int):
    w = np.column_stack([d["e_pot"][:-1], d["e_kin"][:-1], d["p_vir"][:-1]])
    cands = {k: d[k][:-1] for k in ["q_tet", "f_ice", "n_hb", "var_q", "e3_frac"]}
    consumers = {
        "dE_pot": d["e_pot"][1:] - d["e_pot"][:-1],
        "dP_vir": d["p_vir"][1:] - d["p_vir"][:-1],
        "dE_kin": d["e_kin"][1:] - d["e_kin"][:-1],
        "msd_step": d["msd_step"][1:],
    }
    mc = multi_consumer_sweep(w, cands, consumers, n_null=200, thresh_mult=2.0, min_bits=1.0, ridge=1e-6, seed=seed)
    ranked = blind_rent_closure_rank(cands, lag=1, robust=True)
    print(f"\n=== {name} (N_pairs={len(w)}) ===")
    print(f"  f_ice: min={d['f_ice'].min():.3f}, mean={d['f_ice'].mean():.3f}, max={d['f_ice'].max():.3f} | q_tet: {d['q_tet'][0]:.3f} -> {d['q_tet'][-1]:.3f}")
    for cname, rep in mc.reports.items():
        max_red = max([r.frac_defect_reduced for r in (rep.d1_results + rep.d2_results) if r.carried] + [0.0])
        print(
            f"  {cname:8s}: r2 {rep.r2_baseline:+.4f} -> d1 {rep.r2_with_d1:+.4f} -> all {rep.r2_with_all:+.4f} "
            f"(max_red={max_red:+.4f}) | d1={rep.d1_carried} | d2={rep.d2_carried}"
        )
    print(f"  intersection (4/4): {mc.intersection_core}")
    print(f"  majority   (>=3/4): {mc.majority_core} | Jaccard={mc.mean_pairwise_jaccard:.4f}")
    s_star = ranked[0].name
    n_star = sum(1 for s in mc.carried_sets.values() if s_star in s)
    print(f"  Blind s* = {s_star} (score={ranked[0].rent_closure_score:.4f}) -> carried by {n_star}/4 consumers")
    return mc, ranked


def main():
    d300 = load_csv("/tmp/freeze1_300k.csv")
    d205 = load_csv("/tmp/freeze1_205k.csv")

    mc300, rank300 = analyze_regime("R_liq (300 K Equilibrium Liquid)", d300, seed=1001)
    mc205, rank205 = analyze_regime("R_freeze (205 K Supercooled / Freezing)", d205, seed=2001)

    s1_met = (float(d300["f_ice"].mean()) < 0.20) and (float(d205["f_ice"].max() - d205["f_ice"].min()) >= 0.15)

    def max_red(rep):
        return max([r.frac_defect_reduced for r in (rep.d1_results + rep.d2_results) if r.carried] + [0.0])

    red_300_de = max_red(mc300.reports["dE_pot"])
    red_205_de = max_red(mc205.reports["dE_pot"])
    red_205_msd = max_red(mc205.reports["msd_step"])
    s2_met = (len(mc300.reports["dE_pot"].all_carried) == 0) or (red_300_de < 0.03)
    s3_met = (max(red_205_de, red_205_msd) >= 0.05) and (max(red_205_de, red_205_msd) > red_300_de)
    s4_star = rank205[0].name
    s4_in_maj = s4_star in mc205.majority_core

    print("\n=== FREEZE-1 VERDICT ===")
    print(f"S1 (Nucleation precondition): {'MET' if s1_met else 'FAILED'} (300K mean={d300['f_ice'].mean():.3f}, 205K span={d205['f_ice'].max()-d205['f_ice'].min():.3f})")
    print(f"S2 (Phase I at 300 K dE_pot): {'MET' if s2_met else 'FAILED'} (max_red={red_300_de:.4f})")
    print(f"S3 (Phase II at 205 K)      : {'MET' if s3_met else 'FAILED'} (205K dE_pot={red_205_de:.4f}, msd={red_205_msd:.4f})")
    print(f"S4 (205 K blind s* in maj)  : {'YES' if s4_in_maj else 'NO'} (s*={s4_star}, maj={mc205.majority_core})")

    out = {
        "r300_f_ice_mean": float(d300["f_ice"].mean()),
        "r205_f_ice_min": float(d205["f_ice"].min()),
        "r205_f_ice_max": float(d205["f_ice"].max()),
        "r300_dE_pot_max_red": red_300_de,
        "r205_dE_pot_max_red": red_205_de,
        "r205_msd_max_red": red_205_msd,
        "r205_majority_core": mc205.majority_core,
        "r205_intersection_core": mc205.intersection_core,
        "r205_jaccard": mc205.mean_pairwise_jaccard,
        "r205_blind_s_star": s4_star,
        "verdict": {"S1_met": s1_met, "S2_met": s2_met, "S3_met": s3_met, "S4_blind_in_maj": s4_in_maj},
    }
    Path(__file__).with_name("freeze1_results.json").write_text(json.dumps(out, indent=2))


if __name__ == "__main__":
    main()
