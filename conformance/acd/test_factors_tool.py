"""Plant-calibration tests for `factors_tool.py`.

Verifies that the recursive Factors / Carried / Multi-Consumer / Blind-Rent tool
cleanly distinguishes all four synthetic regimes BEFORE running on any real carrier:
  1. P-CONSERVED  -> C signature (baseline conserved w closes u; organised decoy uncarried)
  2. P-DISJOINT   -> D signature (3 consumers carry 3 disjoint features; Jaccard = 0)
  3. P-AUTONOMOUS -> A'' signature (1 driven self-maintaining asymmetric sector drives
                     3 distinct consumers; Jaccard = 1.0 AND blind ranker picks it #1)
  4. P-BILINEAR   -> Vertical recursion (d=1 marginals fail; d=2 product catches coupling)
"""

from __future__ import annotations

import numpy as np
from factors_tool import (
    blind_rent_closure_rank,
    multi_consumer_sweep,
    recursive_carried,
)


def _ou_process(rng: np.random.Generator, N: int, phi: float = 0.9) -> np.ndarray:
    x = np.zeros(N, dtype=np.float64)
    sd = np.sqrt(1.0 - phi ** 2)
    for t in range(1, N):
        x[t] = phi * x[t - 1] + sd * rng.standard_normal()
    return x


def _driven_sawtooth_process(rng: np.random.Generator, N: int) -> np.ndarray:
    """Time-irreversible self-maintaining relaxation oscillator (high closure + nonzero asym)."""
    x = np.zeros(N, dtype=np.float64)
    for t in range(1, N):
        if x[t - 1] > 1.6:
            x[t] = -1.2 + 0.15 * rng.standard_normal()
        else:
            x[t] = x[t - 1] + 0.22 + 0.10 * rng.standard_normal()
    return x


def test_p_conserved():
    rng = np.random.default_rng(101)
    N = 1200
    w = _ou_process(rng, N, phi=0.95)
    decoy_slow = _ou_process(rng, N, phi=0.97)  # more closed than w, but uncarried!
    decoy_fast = _ou_process(rng, N, phi=0.5)
    q = 0.9 * w + 0.05 * rng.standard_normal(N)

    rep = recursive_carried(
        w, {"decoy_slow": decoy_slow, "decoy_fast": decoy_fast}, q,
        n_null=100, seed=1,
    )
    assert rep.all_carried == [], f"P-CONSERVED leaked: {rep.all_carried}"
    print(f"[PASS] P-CONSERVED: carried={rep.all_carried} (r2_base={rep.r2_baseline:.4f})")


def test_p_disjoint():
    rng = np.random.default_rng(202)
    N = 1200
    w = _ou_process(rng, N, phi=0.8)
    s1 = _ou_process(rng, N, phi=0.85)
    s2 = _ou_process(rng, N, phi=0.85)
    s3 = _ou_process(rng, N, phi=0.85)
    cands = {"s1": s1, "s2": s2, "s3": s3}
    consumers = {
        "u1": 0.4 * w + 0.8 * s1 + 0.15 * rng.standard_normal(N),
        "u2": 0.4 * w + 0.8 * s2 + 0.15 * rng.standard_normal(N),
        "u3": 0.4 * w + 0.8 * s3 + 0.15 * rng.standard_normal(N),
    }
    mc = multi_consumer_sweep(w, cands, consumers, n_null=100, allow_products=False, seed=2)
    assert mc.carried_sets["u1"] == {"s1"}, mc.carried_sets
    assert mc.carried_sets["u2"] == {"s2"}, mc.carried_sets
    assert mc.carried_sets["u3"] == {"s3"}, mc.carried_sets
    assert mc.intersection_core == [], mc.intersection_core
    assert mc.mean_pairwise_jaccard == 0.0, mc.mean_pairwise_jaccard
    print(f"[PASS] P-DISJOINT: intersection={mc.intersection_core}, Jaccard={mc.mean_pairwise_jaccard:.3f}")


def test_p_autonomous():
    rng = np.random.default_rng(303)
    N = 1500
    w = _ou_process(rng, N, phi=0.85)
    s_auto = _driven_sawtooth_process(rng, N)
    s_eq1 = _ou_process(rng, N, phi=0.92)  # equilibrium OU: time-reversible
    s_eq2 = _ou_process(rng, N, phi=0.92)
    s_const = np.ones(N, dtype=np.float64) * 3.14

    cands = {"s_auto": s_auto, "s_eq1": s_eq1, "s_eq2": s_eq2, "s_const": s_const}
    consumers = {
        "u1": 0.3 * w + 0.9 * s_auto + 0.2 * rng.standard_normal(N),
        "u2": -0.2 * w + 0.7 * s_auto + 0.2 * rng.standard_normal(N),
        "u3": 0.5 * w - 0.8 * s_auto + 0.2 * rng.standard_normal(N),
    }
    # Zero-consumer blind ranker MUST pick s_auto #1 without seeing u1..u3!
    ranked = blind_rent_closure_rank(cands, lag=1)
    assert ranked[0].name == "s_auto", f"Blind ranker missed s_auto: {ranked}"
    assert ranked[0].rent_closure_score > 5.0 * ranked[1].rent_closure_score, ranked

    mc = multi_consumer_sweep(w, cands, consumers, n_null=100, allow_products=False, seed=3)
    assert mc.intersection_core == ["s_auto"], mc.intersection_core
    assert mc.mean_pairwise_jaccard == 1.0, mc.mean_pairwise_jaccard
    print(
        f"[PASS] P-AUTONOMOUS: blind #1={ranked[0].name} "
        f"(score={ranked[0].rent_closure_score:.3f} vs #2={ranked[1].rent_closure_score:.3f}), "
        f"intersection={mc.intersection_core}, Jaccard={mc.mean_pairwise_jaccard:.3f}"
    )


def test_p_bilinear():
    rng = np.random.default_rng(404)
    N = 1500
    w = _ou_process(rng, N, phi=0.8)
    a = _ou_process(rng, N, phi=0.85)
    b = _ou_process(rng, N, phi=0.85)
    c = _ou_process(rng, N, phi=0.85)
    a = a - np.mean(a)
    b = b - np.mean(b)
    # Pure bilinear coupling a * b: zero linear marginal correlation!
    q = 0.3 * w + 1.0 * (a * b) + 0.15 * rng.standard_normal(N)

    rep = recursive_carried(w, {"a": a, "b": b, "c": c}, q, n_null=100, allow_products=True, seed=4)
    assert rep.d1_carried == [], f"d=1 should refuse pure bilinear: {rep.d1_carried}"
    assert rep.escalated is True
    assert rep.d2_carried == ["a*b"], f"d=2 should catch a*b: {rep.d2_carried}"
    print(
        f"[PASS] P-BILINEAR: d1={rep.d1_carried}, escalated={rep.escalated}, "
        f"d2={rep.d2_carried} (r2: {rep.r2_baseline:.3f} -> {rep.r2_with_all:.3f})"
    )


def test_p_heavy_tail():
    """Time-reversible heavy-tailed spike process (like plasma beta ~ 1/B^2) must NOT fool blind ranker."""
    rng = np.random.default_rng(505)
    N = 2000
    s_auto = _driven_sawtooth_process(rng, N)
    # Reversible OU squared-inverse -> kurtosis > 100, yet strictly time-reversible!
    ou_b = _ou_process(rng, N, phi=0.85)
    s_beta_like = 1.0 / (ou_b ** 2 + 0.02)
    ranked = blind_rent_closure_rank({"s_auto": s_auto, "s_beta_like": s_beta_like}, lag=1, robust=True)
    assert ranked[0].name == "s_auto", f"Heavy tail fooled robust blind ranker: {ranked}"
    assert ranked[1].time_asym < 0.05, f"Reversible heavy-tail asym too high: {ranked[1]}"
    print(
        f"[PASS] P-HEAVY-TAIL: blind #1={ranked[0].name} (score={ranked[0].rent_closure_score:.3f}) "
        f"beat reversible heavy-tail {ranked[1].name} (asym={ranked[1].time_asym:.4f})"
    )


def test_p_rectifier():
    """Half-wave rectified coupling max(0, -a) must be caught automatically via abs(a)."""
    rng = np.random.default_rng(606)
    N = 1500
    w = _ou_process(rng, N, phi=0.8)
    a = _ou_process(rng, N, phi=0.85)
    a = a - np.mean(a)
    b = _ou_process(rng, N, phi=0.85)
    # Half-wave rectifier: responds ONLY when a < 0 (like Earth reconnection Bz < 0)
    q = 0.2 * w + 1.2 * np.maximum(0.0, -a) + 0.1 * rng.standard_normal(N)
    rep = recursive_carried(w, {"a": a, "b": b}, q, n_null=100, allow_products=True, seed=6)
    assert "a" in rep.d1_carried, rep.d1_carried
    assert "abs(a)" in rep.d2_carried, f"Rectifier abs(a) missed: {rep.d2_carried}"
    assert rep.r2_with_all > rep.r2_with_d1 + 0.15, (rep.r2_with_d1, rep.r2_with_all)
    print(
        f"[PASS] P-RECTIFIER: d1={rep.d1_carried}, d2={rep.d2_carried} "
        f"(r2: {rep.r2_baseline:.3f} -> d1 {rep.r2_with_d1:.3f} -> all {rep.r2_with_all:.3f})"
    )


if __name__ == "__main__":
    test_p_conserved()
    test_p_disjoint()
    test_p_autonomous()
    test_p_bilinear()
    test_p_heavy_tail()
    test_p_rectifier()
    print("ALL 6 PLANTS PASSED.")
