# reads clean, counted and ring walks fetched into got/: python read.py [FROM [TO]]
import re, sys, glob, os, numpy as np
D = os.path.dirname(os.path.abspath(__file__)) + '/got/'; A = float(sys.argv[1]) if len(sys.argv) > 1 else 40; B = float(sys.argv[2]) if len(sys.argv) > 2 else 1e9
num = r'(-?\d+\.?\d*)'
def coins(f):
    R = []
    for l in open(f):
        m = re.match(r'\s*' + num + r' ps\s+' + num + r' g/cm3\s+' + num + r' kJ/mol.*?gap ' + num + r' kJ/mol.*?loose (\d+)', l)
        if m: R.append([float(x) for x in m.groups()])
    return np.array(R)
G = {}
for f in sorted(glob.glob(D + '*.txt')):
    n = os.path.basename(f)[:-4]; r = coins(f)
    if len(r): G.setdefault(n.rsplit('_', 1)[0], []).append((n, r))
for g, W in G.items():
    T = {'old': 300}.get(g) or int(re.sub(r'\D', '', g)); kT = 8.314462618e-3 * T; rows = []
    for n, r in W:
        q = r[(r[:, 0] > A) & (r[:, 0] <= B)]
        if len(q) < 4: continue
        rows.append([q[:, 1].mean(), q[:, 2].mean(), q[:, 3].mean(), q[:, 4].mean()])
        print(f"  {n}: to {r[-1,0]:.0f} ps  {q[:,1].mean():.4f} g/cm3  V_s {q[:,2].mean():.3f}  gap {q[:,3].mean():.4f}  loose {q[:,4].mean():.2f}")
    if len(rows) > 1:
        R = np.array(rows); m = R.mean(0); e = R.std(0, ddof=1) / len(R) ** .5; w = 3 * kT + R[:, 1] + R[:, 2]
        print(f"{g} {T} K, {len(R)} walks past {A:.0f} ps: {m[0]:.4f} ± {e[0]:.4f} g/cm3 | V_s {m[1]:.3f} ± {e[1]:.3f} | gap {m[2]:.4f} ± {e[2]:.4f} | whole 3kT + V_s + gap {w.mean():.3f} ± {w.std(ddof=1)/len(w)**.5:.3f} kJ/mol | loose {m[3]:.2f}")
