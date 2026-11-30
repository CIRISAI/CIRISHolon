"""POST-HOC (after unblinding): overshoot table + instrument re-check at the peak. Not staked."""
import json, numpy as np
from lepto import *
from crossover import GRID
a = json.load(open('arms.json')); out = []
for c in a['curves']:
    f = np.array(c['f']); i = int(np.argmax(f)); kp = GRID[i]
    th = np.arccos(np.sqrt(c['p']))
    tA = trace_final(c['K'], th, kp, rtol=1e-12, atol=1e-18)[0]
    tB = trace_final(c['K'], th, kp, method='LSODA', rtol=1e-11, atol=1e-18)[0]
    fA = (tA - c['Tr0'])/(c['Tr_inf'] - c['Tr0']); fB = (tB - c['Tr0'])/(c['Tr_inf'] - c['Tr0'])
    r = dict(p=c['p'], K=c['K'], kappa_peak=float(kp), M1_peak_GeV=5.9e11/kp, fmax=float(f[i]), fmax_rtol12=fA, fmax_lsoda=fB,
             Tr_peak_over_Tr_inf=tA/c['Tr_inf'], Tr_peak_over_Tr0=tA/c['Tr0'])
    out.append(r); print({k: (round(v, 4) if isinstance(v, float) else v) for k, v in r.items()}, flush=True)
json.dump(out, open('posthoc_overshoot.json', 'w'), indent=1)
