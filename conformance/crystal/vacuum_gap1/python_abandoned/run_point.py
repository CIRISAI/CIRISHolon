#!/usr/bin/env python3
"""One DMRG gap point of the VACUUM-GAP-1 procedure: run_point.py x N chi mu coulomb outdir
Writes outdir/x{x}_N{N}_chi{chi}_mu{mu}_c{coulomb}.json {m, e0, e1, seconds}.  Single-threaded."""
import os, sys, json, time
for v in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"): os.environ[v] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vg1_dmrg as d
x, N, chi, mu, coul, out = float(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]), sys.argv[6]
os.makedirs(out, exist_ok=True)
fn = f"{out}/x{x:g}_N{N}_chi{chi}_mu{mu:+g}_c{coul:g}.json"
if os.path.exists(fn): print("exists", fn); sys.exit(0)
t = time.time(); m, e0, e1 = d.gap(N, x, chi, mu=mu, coulomb=coul)
json.dump(dict(x=x, N=N, chi=chi, mu=mu, coulomb=coul, m=m, e0=e0, e1=e1, seconds=time.time() - t), open(fn, "w"))
print(fn, m, f"{time.time()-t:.0f}s", flush=True)
