"""OVERSHOOT-1 scorer (see ../OVERSHOOT1_PREREG_DRAFT.md): reads the reference instrument's JSON lines and the typed walk
predictions, prints S1..S7, the gate G and the branch. numpy only. Usage: python3 score.py INSTRUMENT.jsonl [--synthetic]"""
import os, sys, json
import numpy as np
from predict import KGRID, peak
here = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(here, 'tables.json')))
F = json.load(open(os.path.join(here, 'fresh_predictions.json')))['fresh']
BR, BK, BS, BD = T['band_ratio'], T['band_kappa_factor'], T['band_shift'], T['band_spread_pts']
TH = 0.01   # overshoot call threshold, walk and instrument alike


def load(path):
    cur, nw = {}, {}
    for ln in open(path):
        if not ln.strip(): continue
        d = json.loads(ln); key = (d['K'], d['p'])
        (cur if d['type'] == 'curve' else nw)[key] = d
    return cur, nw


def reading(d):
    assert np.allclose(d['kappa'], KGRID, rtol=1e-9), 'kappa grid is not the committed 121-point grid'
    tr = np.array([x[0] for x in d['tr']]); R = tr / d['tr0'][0]
    kp, rp, inter = peak(np.log(KGRID), R)
    return dict(peak=rp, kappa=kp, os=float(R.max() / R[-1] - 1.0), est=max([x[1] / abs(x[0]) for x in d['tr']] + [d['tr0'][1] / abs(d['tr0'][0])]))


def cls(n, lo_met, hi_kill):
    return 'MET' if n <= lo_met else ('KILL' if n >= hi_kill else 'BETWEEN')


def main(path):
    cur, nw = load(path)
    P = [r for r in F if r['set'] == 'primary']; Sp = [r for r in F if r['set'] == 'spread']
    I = {k: reading(v) for k, v in cur.items()}
    key = lambda r: (r['K'], r['p'])
    O = [r for r in P if r['clock']['overshoot'] >= TH]
    # gate
    g = []
    g.append(('self-estimate <= 1e-9 on every trace', max(v['est'] for v in I.values()) <= 1e-9))
    g.append(('instrument Tr(0) within 3e-3 of the walk quadrature (primary and spread)',
              all(abs(cur[key(r)]['tr0'][0] / r['clock']['Tr0'] - 1) <= 3e-3 for r in P + Sp)))
    nwok = []
    for k, d in nw.items():
        tr = np.array([x[0] for x in d['tr']]); nwok.append(np.max(np.abs(tr / d['tr0'][0] - 1)) <= 1e-8)
    g.append(('washout-off plant: kappa-independent to 1e-8 at both points (and both present)', len(nw) == 2 and all(nwok)))
    G = 'pass' if all(x[1] for x in g) else 'fail'
    # S1, S2 on the predicted-overshoot points
    n1 = sum(abs(r['clock']['peak_over_Tr0'] / I[key(r)]['peak'] - 1) > BR for r in O)
    n2 = sum((I[key(r)]['os'] < TH) or not (1 / BK <= r['clock']['kappa_peak'] / I[key(r)]['kappa'] <= BK) for r in O)
    n3 = sum((r['clock']['overshoot'] >= TH) != (I[key(r)]['os'] >= TH) for r in P)
    # S4
    n4 = pairs = 0
    for r in P:
        t = I[key(r)]['peak']
        for a in ('hubble', 'uniform'):
            if abs(r[a]['peak_over_Tr0'] / r['clock']['peak_over_Tr0'] - 1) < 0.04: continue
            pairs += 1
            if not (abs(r['clock']['peak_over_Tr0'] / t - 1) + 0.02 <= abs(r[a]['peak_over_Tr0'] / t - 1)): n4 += 1
    n5 = sum(abs(r['wrong']['peak_over_Tr0'] / I[key(r)]['peak'] - 1) > BR for r in P)
    vi = [I[key(r)]['peak'] for r in Sp]; vw = [r['clock']['peak_over_Tr0'] for r in Sp]
    sp_i = 100 * (max(vi) - min(vi)) / np.mean(vi); sp_w = 100 * (max(vw) - min(vw)) / np.mean(vw); d6 = abs(sp_i - sp_w)
    n7 = sum(abs(r['shift_effect']) > BS for r in P)
    S = dict(S1=cls(n1, 0, 2), S2=cls(n2, 0, 2), S3=cls(n3, 0, 2), S4=cls(n4, 0, 3),
             S5=('MET' if n5 >= 3 else ('KILL' if n5 <= 1 else 'BETWEEN')),
             S6=('MET' if d6 <= BD else ('KILL' if d6 >= 2 * BD else 'BETWEEN')), S7=cls(n7, 0, 2))
    print('gate:', G, [(a, bool(b)) for a, b in g])
    print('S1 ratio misses on O (%d points): %d | S2 kappa misses: %d | S3 wrong calls (8): %d | S4 not-won %d of %d pairs | S5 wrong-clock misses (8): %d | S6 spread inst %.2f%% walk %.2f%% d6 %.2f | S7 shift points over band: %d'
          % (len(O), n1, n2, n3, n4, pairs, n5, sp_i, sp_w, d6, n7))
    print(S)
    # branches, first match
    if G == 'fail': b = 'void'
    elif S['S5'] == 'KILL': b = 'count_not_clock'
    elif 'KILL' in (S['S1'], S['S2'], S['S3']): b = 'walk_killed'
    elif all(S[k] == 'MET' for k in S): b = 'pass'
    else: b = 'partial'
    print('BRANCH:', b)
    for r in F:
        if r['set'] == 'check':
            i = reading(cur[key(r)]) if key(r) in cur else None
            if i: print('check (reported only, no verdict) K=%g p=%.2f walk %.3f instrument %.3f' % (r['K'], r['p'], r['clock']['peak_over_Tr0'], i['peak']))
    return b


if __name__ == '__main__':
    main(sys.argv[1])
