#!/usr/bin/env python3
"""VACUUM-GAP-1 instrument gate, on the three BANKED points only (x = 4, 9, 16 at mu = 0).
Reads gate_runs/*.json written by run_point.py (chi = 32; chi = 48 at the smallest N of each x), fits
gap(N) = M + c/N^2 on the three sizes N_k = smallest even integer >= k sqrt(x), k = 20, 28, 36, with the
leave-one-out error, and compares with the re-extrapolated banked values 0.67305, 0.63726, 0.61921 (ANOMALY1_REVIEW.md).
Also: the MPO is the banked one at mu = 0 (identical tensors), and the raw banked gaps refit by the same law."""
import os, sys, json, glob
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vg1 import fit_box, loo_error
import vg1_dmrg as mine
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "instrument"))
import importlib.util
spec = importlib.util.spec_from_file_location("banked", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "instrument", "dmrg_schwinger.py"))
banked = importlib.util.module_from_spec(spec); spec.loader.exec_module(banked)
TARGET = {4.0: 0.67305, 9.0: 0.63726, 16.0: 0.61921}
NS = {4.0: (40, 56, 72), 9.0: (60, 84, 108), 16.0: (80, 112, 144)}
BANKED_RAW = {4.0: (0.678386, 0.681667, 0.689405), 9.0: (0.643017, 0.646645, 0.655253), 16.0: (0.625193, 0.628995, 0.638043)}  # listed N-descending; chi=64, schwinger3_run.log / SCHWINGER3_RESULTS.md
here = os.path.dirname(os.path.abspath(__file__))
# 1. same MPO as the banked one
dmax = 0.0
for n, x in ((12, 4.0), (40, 9.0)):
    a, b = banked.mpo(n, x), mine.mpo(n, x)
    dmax = max(dmax, max(float(np.max(np.abs(p - q))) for p, q in zip(a, b)))
print(f"MPO check: largest tensor difference against the banked mpo(), mu = 0, alpha = 0: {dmax:.1e}  {'MET' if dmax == 0 else 'FAILED'}")
ok_all = dmax == 0
print("\nbanked raw gaps refit by the same law (c/N^2, three sizes):")
for x in NS:
    vals = [BANKED_RAW[x][2], BANKED_RAW[x][1], BANKED_RAW[x][0]]   # N ascending: N1 (largest gap) ... N3
    M, c = fit_box(NS[x], vals); print(f"  x={x:4.0f}: M = {M:.5f} (target {TARGET[x]}), c = {c:.2f}, loo = {loo_error(NS[x], vals):.5f}")
print("\nthe fixed procedure, recomputed (DMRG chi = 32):")
res = {}
for x in NS:
    ms = []
    for N in NS[x]:
        f = glob.glob(f"{here}/gate_runs/x{x:g}_N{N}_chi32_mu+0_c1.json")
        if not f: print(f"  x={x} N={N}: NOT YET COMPUTED"); ms = None; break
        j = json.load(open(f[0])); ms.append(j["m"]); print(f"  x={x:4.0f} N={N:3d}: M/g = {j['m']:.6f}  ({j['seconds']:.0f}s)")
    if ms is None: ok_all = False; continue
    M, c = fit_box(NS[x], ms); e = loo_error(NS[x], ms); rel = M / TARGET[x] - 1
    f24 = glob.glob(f"{here}/gate_runs/x{x:g}_N{NS[x][0]}_chi48_mu+0_c1.json")
    dchi = abs(json.load(open(f24[0]))["m"] - ms[0]) if f24 else float("nan")
    res[x] = (M, e, rel)
    ok = abs(rel) <= 0.003; ok_all &= ok
    print(f"  x={x:4.0f}: M_inf = {M:.5f}  (target {TARGET[x]}, {100*rel:+.3f} %)  c = {c:.2f}  leave-one-out {e:.5f}  chi 48 vs 32 at N={NS[x][0]}: {dchi:.1e}   {'MET' if ok else 'FAILED'}")
print("\nGATE:", "MET" if ok_all else "FAILED / INCOMPLETE")

# speed-up regression: the tensordot instrument equals the einsum reference (same arithmetic) on a small point
import vg1_dmrg_einsum_reference as ref
a = mine.gap(24, 4.0, 16)[0]; b = ref.gap(24, 4.0, 16)[0]
print(f"tensordot instrument vs einsum reference, N=24 x=4 chi=16: |diff| = {abs(a-b):.1e}  {'MET' if abs(a-b) < 1e-10 else 'FAILED'}")
