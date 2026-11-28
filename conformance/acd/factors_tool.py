"""Reusable recursive Factors / Carried / Multi-Consumer / Blind-Rent tool.

Implements the DRY-collapsed contract from `lean/CIRISHolon/Object.lean`:
  - `Factors v q`  (held-out linear/ridge factoring with circular-shift null)
  - `Carried w s q` (whether adjoining `s` shrinks consumer `q`'s closure defect)
  - Vertical recursion: `d = 1` singletons -> `d = 2` centered products `s_i * s_j`
    when consumer defect persists (`marginals_match_joint_differs`)
  - Multi-consumer sweep: Jaccard overlap and intersection core across consumers
  - Zero-consumer blind ranker: `self_closure * time_reversal_asymmetry`
    (zero for both conserved constants and time-reversible equilibrium noise;
     positive for driven, self-maintaining dissipative structures)
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, List, Optional, Sequence, Tuple
import numpy as np
from scipy.stats import norm, rankdata


def _to_2d(a: np.ndarray) -> np.ndarray:
    arr = np.asarray(a, dtype=np.float64)
    if arr.ndim == 1:
        return arr[:, None]
    return arr


def ridge_oos_rss(
    X_train: np.ndarray,
    y_train: np.ndarray,
    X_test: np.ndarray,
    y_test: np.ndarray,
    ridge: float = 1e-6,
) -> Tuple[float, float]:
    """Fit ridge regression with intercept on train, return (rss_test, r2_test)."""
    y_tr = np.asarray(y_train, dtype=np.float64).ravel()
    y_te = np.asarray(y_test, dtype=np.float64).ravel()
    y_mean = float(np.mean(y_tr))
    y_tr_c = y_tr - y_mean
    y_te_c = y_te - y_mean
    tss = float(np.sum((y_te - np.mean(y_te)) ** 2))

    if X_train.size == 0 or X_train.shape[1] == 0:
        rss = float(np.sum(y_te_c ** 2))
        r2 = 1.0 - rss / max(tss, 1e-30)
        return rss, r2

    X_tr = _to_2d(X_train)
    X_te = _to_2d(X_test)
    mu = np.mean(X_tr, axis=0)
    sd = np.std(X_tr, axis=0)
    keep = sd > 1e-12
    if not np.any(keep):
        rss = float(np.sum(y_te_c ** 2))
        r2 = 1.0 - rss / max(tss, 1e-30)
        return rss, r2

    Z_tr = (X_tr[:, keep] - mu[keep]) / sd[keep]
    Z_te = (X_te[:, keep] - mu[keep]) / sd[keep]
    d = Z_tr.shape[1]
    A = Z_tr.T @ Z_tr + ridge * np.eye(d)
    b = Z_tr.T @ y_tr_c
    w = np.linalg.solve(A, b)
    pred = Z_te @ w
    rss = float(np.sum((y_te_c - pred) ** 2))
    r2 = 1.0 - rss / max(tss, 1e-30)
    return rss, r2


@dataclass
class CarriedResult:
    name: str
    order: int
    delta_dl: float
    null_p95: float
    null_max: float
    threshold: float
    carried: bool
    rss_without: float
    rss_with: float
    r2_without: float
    r2_with: float
    frac_defect_reduced: float


def carried_test(
    w: Optional[np.ndarray],
    s: np.ndarray,
    q: np.ndarray,
    name: str = "s",
    order: int = 1,
    train_frac: float = 0.6,
    n_null: int = 200,
    min_shift: Optional[int] = None,
    thresh_mult: float = 2.0,
    min_bits: float = 1.0,
    ridge: float = 1e-6,
    seed: int = 0,
) -> CarriedResult:
    """Test `Carried w s q` using held-out DL gain vs circular-shift null."""
    q_arr = np.asarray(q, dtype=np.float64).ravel()
    s_arr = _to_2d(s)
    N = len(q_arr)
    n_tr = int(N * train_frac)
    n_te = N - n_tr
    if n_tr < 20 or n_te < 20:
        raise ValueError(f"Series too short (N={N}, n_tr={n_tr}, n_te={n_te})")

    if w is None or np.asarray(w).size == 0:
        w_tr = np.empty((n_tr, 0), dtype=np.float64)
        w_te = np.empty((n_te, 0), dtype=np.float64)
    else:
        w_arr = _to_2d(w)
        w_tr, w_te = w_arr[:n_tr], w_arr[n_tr:]

    q_tr, q_te = q_arr[:n_tr], q_arr[n_tr:]
    s_tr, s_te = s_arr[:n_tr], s_arr[n_tr:]

    rss_wo, r2_wo = ridge_oos_rss(w_tr, q_tr, w_te, q_te, ridge=ridge)
    X_tr_with = np.hstack([w_tr, s_tr]) if w_tr.shape[1] > 0 else s_tr
    X_te_with = np.hstack([w_te, s_te]) if w_te.shape[1] > 0 else s_te
    rss_wi, r2_wi = ridge_oos_rss(X_tr_with, q_tr, X_te_with, q_te, ridge=ridge)

    delta_dl = 0.5 * n_te * float(np.log2(max(rss_wo, 1e-30) / max(rss_wi, 1e-30)))

    # Circular-shift null preserving temporal autocorrelation of s
    rng = np.random.default_rng(seed)
    mshift = min_shift if min_shift is not None else max(10, N // 10)
    if 2 * mshift >= N:
        mshift = max(1, N // 4)
    shifts = rng.integers(mshift, N - mshift + 1, size=n_null)
    null_dls = np.empty(n_null, dtype=np.float64)
    for i, sh in enumerate(shifts):
        s_sh = np.roll(s_arr, int(sh), axis=0)
        X_tr_sh = np.hstack([w_tr, s_sh[:n_tr]]) if w_tr.shape[1] > 0 else s_sh[:n_tr]
        X_te_sh = np.hstack([w_te, s_sh[n_tr:]]) if w_te.shape[1] > 0 else s_sh[n_tr:]
        rss_sh, _ = ridge_oos_rss(X_tr_sh, q_tr, X_te_sh, q_te, ridge=ridge)
        null_dls[i] = 0.5 * n_te * float(np.log2(max(rss_wo, 1e-30) / max(rss_sh, 1e-30)))

    null_p95 = float(np.percentile(null_dls, 95))
    null_max = float(np.max(null_dls))
    threshold = max(thresh_mult * max(null_p95, 0.0), null_max, min_bits)
    carried = bool(delta_dl > threshold)
    frac_red = (rss_wo - rss_wi) / max(rss_wo, 1e-30)

    return CarriedResult(
        name=name,
        order=order,
        delta_dl=delta_dl,
        null_p95=null_p95,
        null_max=null_max,
        threshold=threshold,
        carried=carried,
        rss_without=rss_wo,
        rss_with=rss_wi,
        r2_without=r2_wo,
        r2_with=r2_wi,
        frac_defect_reduced=frac_red,
    )


@dataclass
class RecursiveCarriedReport:
    consumer: str
    r2_baseline: float
    r2_with_d1: float
    r2_with_all: float
    escalated: bool
    d1_results: List[CarriedResult]
    d2_results: List[CarriedResult]
    d1_carried: List[str]
    d2_carried: List[str]
    all_carried: List[str]


def recursive_carried(
    w: Optional[np.ndarray],
    candidates: Dict[str, np.ndarray],
    q: np.ndarray,
    consumer: str = "u",
    eps_r2: float = 0.95,
    allow_products: bool = True,
    train_frac: float = 0.6,
    n_null: int = 200,
    thresh_mult: float = 2.0,
    min_bits: float = 1.0,
    ridge: float = 1e-6,
    seed: int = 0,
) -> RecursiveCarriedReport:
    """Apply `Carried` vertically: d=1 singletons, then d=2 centered products if defect > eps."""
    q_arr = np.asarray(q, dtype=np.float64).ravel()
    N = len(q_arr)
    n_tr = int(N * train_frac)

    w_arr = np.empty((N, 0), dtype=np.float64) if (w is None or np.asarray(w).size == 0) else _to_2d(w)
    _, r2_base = ridge_oos_rss(w_arr[:n_tr], q_arr[:n_tr], w_arr[n_tr:], q_arr[n_tr:], ridge=ridge)

    d1_results: List[CarriedResult] = []
    names = list(candidates.keys())
    for idx, name in enumerate(names):
        res = carried_test(
            w_arr,
            candidates[name],
            q_arr,
            name=name,
            order=1,
            train_frac=train_frac,
            n_null=n_null,
            thresh_mult=thresh_mult,
            min_bits=min_bits,
            ridge=ridge,
            seed=seed + 1009 * (idx + 1),
        )
        d1_results.append(res)

    d1_carried = [r.name for r in d1_results if r.carried]
    if d1_carried:
        w_d1 = np.hstack([w_arr] + [_to_2d(candidates[n]) for n in d1_carried])
    else:
        w_d1 = w_arr
    _, r2_d1 = ridge_oos_rss(w_d1[:n_tr], q_arr[:n_tr], w_d1[n_tr:], q_arr[n_tr:], ridge=ridge)

    d2_results: List[CarriedResult] = []
    escalated = False
    if allow_products and r2_d1 < eps_r2 and len(names) >= 1:
        escalated = True
        # Standardize singletons on train only before forming nonlinear terms
        std_cands: Dict[str, np.ndarray] = {}
        for name in names:
            c = np.asarray(candidates[name], dtype=np.float64).ravel()
            mu = float(np.mean(c[:n_tr]))
            sd = float(np.std(c[:n_tr]))
            std_cands[name] = (c - mu) / max(sd, 1e-12)

        nl_idx = 0
        # 1) Rectifier / threshold basis `abs(z_i)` (spans half-wave max(0, +/-z_i))
        for name in names:
            nl_idx += 1
            rname = f"abs({name})"
            res = carried_test(
                w_d1,
                np.abs(std_cands[name]),
                q_arr,
                name=rname,
                order=2,
                train_frac=train_frac,
                n_null=n_null,
                thresh_mult=thresh_mult,
                min_bits=min_bits,
                ridge=ridge,
                seed=seed + 100003 + 1009 * nl_idx,
            )
            d2_results.append(res)

        # 2) Pairwise centered products `z_i * z_j`
        for i in range(len(names)):
            for j in range(i + 1, len(names)):
                nl_idx += 1
                pname = f"{names[i]}*{names[j]}"
                prod = std_cands[names[i]] * std_cands[names[j]]
                res = carried_test(
                    w_d1,
                    prod,
                    q_arr,
                    name=pname,
                    order=2,
                    train_frac=train_frac,
                    n_null=n_null,
                    thresh_mult=thresh_mult,
                    min_bits=min_bits,
                    ridge=ridge,
                    seed=seed + 100003 + 1009 * nl_idx,
                )
                d2_results.append(res)

    d2_carried = [r.name for r in d2_results if r.carried]
    all_carried = d1_carried + d2_carried

    if d2_carried:
        std_cands = {}
        for name in names:
            c = np.asarray(candidates[name], dtype=np.float64).ravel()
            mu = float(np.mean(c[:n_tr]))
            sd = float(np.std(c[:n_tr]))
            std_cands[name] = (c - mu) / max(sd, 1e-12)
        nl_cols = []
        for pname in d2_carried:
            if pname.startswith("abs(") and pname.endswith(")"):
                base = pname[4:-1]
                nl_cols.append(np.abs(std_cands[base])[:, None])
            else:
                a, b = pname.split("*", 1)
                nl_cols.append((std_cands[a] * std_cands[b])[:, None])
        w_all = np.hstack([w_d1] + nl_cols)
    else:
        w_all = w_d1
    _, r2_all = ridge_oos_rss(w_all[:n_tr], q_arr[:n_tr], w_all[n_tr:], q_arr[n_tr:], ridge=ridge)

    return RecursiveCarriedReport(
        consumer=consumer,
        r2_baseline=r2_base,
        r2_with_d1=r2_d1,
        r2_with_all=r2_all,
        escalated=escalated,
        d1_results=d1_results,
        d2_results=d2_results,
        d1_carried=d1_carried,
        d2_carried=d2_carried,
        all_carried=all_carried,
    )


@dataclass
class MultiConsumerReport:
    reports: Dict[str, RecursiveCarriedReport]
    carried_sets: Dict[str, set]
    intersection_core: List[str]
    majority_core: List[str]
    union_all: List[str]
    mean_pairwise_jaccard: float
    pairwise_jaccard: Dict[Tuple[str, str], float]


def multi_consumer_sweep(
    w: Optional[np.ndarray],
    candidates: Dict[str, np.ndarray],
    consumers: Dict[str, np.ndarray],
    **kwargs,
) -> MultiConsumerReport:
    """Run `recursive_carried` across a battery of consumers and quantify invariance."""
    base_seed = int(kwargs.pop("seed", 0))
    reports: Dict[str, RecursiveCarriedReport] = {}
    carried_sets: Dict[str, set] = {}
    c_names = list(consumers.keys())

    for idx, cname in enumerate(c_names):
        rep = recursive_carried(
            w,
            candidates,
            consumers[cname],
            consumer=cname,
            seed=base_seed + 500009 * (idx + 1),
            **kwargs,
        )
        reports[cname] = rep
        carried_sets[cname] = set(rep.all_carried)

    if c_names:
        inter = set.intersection(*(carried_sets[c] for c in c_names))
        union = set.union(*(carried_sets[c] for c in c_names))
    else:
        inter, union = set(), set()

    min_maj = max(1, (2 * len(c_names) + 2) // 3)
    maj = sorted(
        f for f in union if sum(1 for c in c_names if f in carried_sets[c]) >= min_maj
    )

    pw: Dict[Tuple[str, str], float] = {}
    for i in range(len(c_names)):
        for j in range(i + 1, len(c_names)):
            a, b = carried_sets[c_names[i]], carried_sets[c_names[j]]
            u = a | b
            pw[(c_names[i], c_names[j])] = (len(a & b) / len(u)) if u else 0.0

    mean_j = float(np.mean(list(pw.values()))) if pw else 0.0
    return MultiConsumerReport(
        reports=reports,
        carried_sets=carried_sets,
        intersection_core=sorted(inter),
        majority_core=maj,
        union_all=sorted(union),
        mean_pairwise_jaccard=mean_j,
        pairwise_jaccard=pw,
    )


@dataclass
class BlindRankEntry:
    name: str
    self_closure_r2: float
    time_asym: float
    rent_closure_score: float


def blind_rent_closure_rank(
    candidates: Dict[str, np.ndarray],
    lag: int = 1,
    train_frac: float = 0.6,
    ridge: float = 1e-6,
    robust: bool = True,
) -> List[BlindRankEntry]:
    """Zero-consumer ranker: `max(self_closure_r2, 0) * time_reversal_asymmetry`.

    - Conserved constant (`Held`): variance ~ 0 -> score = 0.
    - Time-reversible equilibrium Gaussian / OU noise (even heavy-tailed when `robust=True`):
      rank-normal (Gaussian-copula) `time_asym ~ 0` -> score ~ 0.
    - Driven self-maintaining dissipative structure: high `self_closure_r2` AND
      nonzero `time_asym = |E[g_t^2 g_{t+lag} - g_t g_{t+lag}^2]|` -> high score.
    """
    entries: List[BlindRankEntry] = []
    for name, raw in candidates.items():
        x = np.asarray(raw, dtype=np.float64).ravel()
        N = len(x)
        if N <= lag + 20:
            raise ValueError(f"Series too short for lag={lag}: N={N}")
        sd = float(np.std(x))
        if sd < 1e-12:
            entries.append(BlindRankEntry(name, 0.0, 0.0, 0.0))
            continue
        if robust:
            # Gaussian-copula (rank-normal) transform eliminates heavy-tail kurtosis blow-up
            u = (rankdata(x) - 0.5) / float(N)
            z = norm.ppf(np.clip(u, 1e-6, 1.0 - 1e-6))
        else:
            z = (x - float(np.mean(x))) / sd
        x0, x1 = z[:-lag], z[lag:]
        n_tr = int(len(x0) * train_frac)
        _, r2_self = ridge_oos_rss(x0[:n_tr, None], x1[:n_tr], x0[n_tr:, None], x1[n_tr:], ridge=ridge)
        asym = float(abs(np.mean((x0 ** 2) * x1 - x0 * (x1 ** 2))))
        score = max(r2_self, 0.0) * asym
        entries.append(BlindRankEntry(name, r2_self, asym, score))

    entries.sort(key=lambda e: e.rent_closure_score, reverse=True)
    return entries
