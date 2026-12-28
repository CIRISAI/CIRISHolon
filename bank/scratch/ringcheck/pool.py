# pools the lines of cum3.mjs: means over instants with their scatter; python pool.py FILE.jsonl...
import json, sys, numpy as np
for f in sys.argv[1:]:
    L = [json.loads(l) for l in open(f)]
    if not L: continue
    for P in sorted({l['P'] for l in L}):
        G = [l for l in L if l['P'] == P]; kT = 8.314462618e-3 * G[0]['T']; n = 600
        # pooled covariances over all samples about each instant's mean
        def cov(i, j):
            v = []
            for g in G:
                r = np.array(g['rows'], float); a = r[:, i] if i < 3 else r[:, 0] - r[:, 1]; b = r[:, j] if j < 3 else r[:, 0] - r[:, 1]
                v.append(n * np.cov(a, b)[0, 1])
            return np.array(v)
        w = np.array([g['M'] for g in G], float); W = lambda v: (np.average(v, weights=w), (np.std(v, ddof=1) / np.sqrt(len(v)) if len(v) > 1 else np.nan))
        F1 = np.array([g['F1'] for g in G]); F2 = -cov(3, 3) / (2 * kT); fin = np.array([(g['refP'] - g['refInf']) for g in G]); coin = np.array([g['coin'] for g in G])
        c3 = np.array([g['c3'] for g in G]) / (6 * kT ** 2)
        s = f"{f} {G[0]['T']} K, {P} copies, {len(G)} instants of {int(w.mean())} paths: first order {W(F1)[0]:+.3f} ± {W(F1)[1]:.3f} (the copies' own part in springs {fin.mean():+.3f}), second {W(F2)[0]:+.3f} ± {W(F2)[1]:.3f}, third {W(c3)[0]:+.3f} ± {W(c3)[1]:.3f}; free energy to second order {W(F1 + F2)[0]:+.3f} ± {W(F1 + F2)[1]:.3f}"
        if G[0]['mK'] and G[0]['rows'][0][2]:
            dU = np.array([g['mA'] for g in G]) - coin - cov(0, 3) / kT; dK = np.array([g['mK'] for g in G]) - coin - cov(2, 3) / kT
            s += f"; at the same middles potential {W(dU)[0]:+.3f} ± {W(dU)[1]:.3f}, kinetic {W(dK)[0]:+.3f} ± {W(dK)[1]:.3f}, whole {W(dU + dK)[0]:+.3f} ± {W(dU + dK)[1]:.3f} kJ/mol"
        print(s)
