"""OVERSHOOT-1 scorer (see ../OVERSHOOT1_PREREG.md; reviewed in ../OVERSHOOT1_REVIEW.md, fixes F1 to F7 applied): reads the reference instrument's JSON lines and the typed walk
predictions, prints S1..S7, the gate G and the branch. numpy only. Usage: python3 score.py INSTRUMENT.jsonl [--synthetic]"""
import os, sys, json
import numpy as np
from predict import KGRID, peak
here = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(here, 'tables.json')))
F = json.load(open(os.path.join(here, 'fresh_predictions.json')))['fresh']
BR, BK, BS, BD = T['band_ratio'], T['band_kappa_factor'], T['band_shift'], T['band_spread_pts']
TH = 0.01   # overshoot call threshold, walk and instrument alike
# gate (d), review fix F7: the runner reproduces T5's banked peaks at two banked curves (typed before any run)
GATE_PTS = [(10.0, 0.5), (30.0, 0.3)]
GATE_RATIO, GATE_KAPPA, GATE_TR0 = 0.01, 1.25, 1e-8
_ret = {(r['K'], r['p']): r for r in json.load(open(os.path.join(here, 'retrodiction.json')))}
_fw = {(r['K'], r['p']): r for r in json.load(open(os.path.join(here, 'frames_washout.json')))}
_arms = {(c['K'], c['p']): c for c in json.load(open(os.path.join(here, '..', 't5', 'arms.json')))['curves']}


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
    return dict(peak=rp, kappa=kp, os=float(rp / R[-1] - 1.0), est=max([x[1] / abs(x[0]) for x in d['tr']] + [d['tr0'][1] / abs(d['tr0'][0])]))


def cls(n, lo_met, hi_kill):
    return 'MET' if n <= lo_met else ('KILL' if n >= hi_kill else 'BETWEEN')


def main(path):
    cur, nw = load(path)
    P = [r for r in F if r['set'] == 'primary']; Sp = [r for r in F if r['set'] == 'spread']
    I = {k: reading(v) for k, v in cur.items()}
    key = lambda r: (r['K'], r['p'])
    missing = [key(r) for r in F if key(r) not in cur] + [k for k in GATE_PTS if k not in cur]
    if missing:
        print('gate: fail (curves missing from the instrument file: %s)' % (missing,)); print('BRANCH: void'); return 'void'
    O = [r for r in P if r['clock']['overshoot'] >= TH]
    # gate. (a) is applied to every trace except the two non-discriminating check points (review fix F7); theirs are reported.
    g = []
    chk = {key(r) for r in F if r['set'] == 'check'}
    g.append(('self-estimate <= 1e-9 on every trace except the check points', max(v['est'] for k, v in I.items() if k not in chk) <= 1e-9))
    g.append(('instrument Tr(0) within 3e-3 of the walk quadrature (primary and spread)',
              all(abs(cur[key(r)]['tr0'][0] / r['clock']['Tr0'] - 1) <= 3e-3 for r in P + Sp)))
    nwok = []
    for k, d in nw.items():
        tr = np.array([x[0] for x in d['tr']]); nwok.append(np.max(np.abs(tr / d['tr0'][0] - 1)) <= 1e-8)
    g.append(('washout-off plant: kappa-independent to 1e-8 at both points (and both present)', len(nw) == 2 and all(nwok)))
    gd = []
    for k in GATE_PTS:
        ok = k in I
        if ok:
            bk = _fw[k]['banked']; bkap = _ret[k]['banked_kappa_refined']; bt0 = _arms[k]['Tr0']
            ok = (abs(I[k]['peak'] / bk - 1) <= GATE_RATIO and 1 / GATE_KAPPA <= I[k]['kappa'] / bkap <= GATE_KAPPA
                  and abs(cur[k]['tr0'][0] / bt0 - 1) <= GATE_TR0)
            gd.append((k, I[k]['peak'], bk, I[k]['kappa'], bkap, cur[k]['tr0'][0] / bt0 - 1))
        else: gd.append((k, None))
        g.append(('runner reproduces the banked peak at (K, p) = %s: ratio 1 %%, kappa x1.25, Tr(0) 1e-8' % (k,), ok))
    G = 'pass' if all(x[1] for x in g) else 'fail'
    print('gate (d) readings (instrument ratio, banked, instrument kappa, banked, Tr0 rel):', gd)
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
    # S5: two plants, each scored by its misses (> band) over the primary points; the stake takes the smaller count
    n5w = sum(abs(r['wrong']['peak_over_Tr0'] / I[key(r)]['peak'] - 1) > BR for r in P)
    n5g = sum(abs(r['gclock']['peak_over_Tr0'] / I[key(r)]['peak'] - 1) > BR for r in P)
    n5 = min(n5w, n5g)
    vi = [I[key(r)]['peak'] for r in Sp]; vw = [r['clock']['peak_over_Tr0'] for r in Sp]
    sp_i = 100 * (max(vi) - min(vi)) / np.mean(vi); sp_w = 100 * (max(vw) - min(vw)) / np.mean(vw); d6 = abs(sp_i - sp_w)
    n7 = sum(abs(r['shift_effect']) > BS for r in P)
    S = dict(S1=cls(n1, 0, 2), S2=cls(n2, 0, 2), S3=cls(n3, 0, 2), S4=cls(n4, 0, 3),
             S5=('MET' if n5 >= 3 else ('KILL' if n5 <= 1 else 'BETWEEN')),
             S6=('MET' if d6 <= BD else ('KILL' if d6 > 2 * BD else 'BETWEEN')), S7=cls(n7, 0, 2))
    print('gate:', G, [(a, bool(b)) for a, b in g])
    print('S1 ratio misses on O (%d points): %d | S2 kappa misses: %d | S3 wrong calls (%d): %d | S4 not-won %d of %d pairs | S5 misses (%d points) ln-z plant %d, g-clock plant %d, min %d | S6 spread inst %.2f%% walk %.2f%% d6 %.2f | S7 shift points over band: %d'
          % (len(O), n1, n2, len(P), n3, n4, pairs, len(P), n5w, n5g, n5, sp_i, sp_w, d6, n7))
    print(S)
    # branches, first match (the draft's block, review fix F1)
    kills = [k for k in ('S1', 'S2', 'S3', 'S5', 'S4', 'S6', 'S7') if S[k] == 'KILL']
    if G == 'fail': b = 'void'
    elif S['S1'] == 'KILL': b = 'walk_killed_S1'
    elif S['S2'] == 'KILL': b = 'walk_killed_S2'
    elif S['S3'] == 'KILL': b = 'walk_killed_S3'
    elif S['S5'] == 'KILL': b = 'count_not_clock'
    elif S['S4'] == 'KILL': b = 'clock_not_nearest'
    elif S['S6'] == 'KILL': b = 'spread_killed'
    elif S['S7'] == 'KILL': b = 'phase_fragile'
    elif all(S[k] == 'MET' for k in S): b = 'pass'
    else: b = 'partial'
    print('BRANCH:', b, '| every KILL present:', kills)
    for r in P:
        i = I[key(r)]
        print('point K=%g p=%.2f instrument peak %.4f kappa_peak %.4f overshoot %.4f | clock %.4f kappa %.4f os %.4f | hubble %.4f unit-z %.4f ln-z %.4f g-clock %.4f' % (
            r['K'], r['p'], i['peak'], i['kappa'], i['os'], r['clock']['peak_over_Tr0'], r['clock']['kappa_peak'], r['clock']['overshoot'],
            r['hubble']['peak_over_Tr0'], r['uniform']['peak_over_Tr0'], r['wrong']['peak_over_Tr0'], r['gclock']['peak_over_Tr0']))
    for r in F:
        if r['set'] == 'check':
            i = reading(cur[key(r)]) if key(r) in cur else None
            if i: print('check (reported only, no verdict) K=%g p=%.2f walk %.3f instrument %.3f own estimate %.1e' % (r['K'], r['p'], r['clock']['peak_over_Tr0'], i['peak'], i['est']))
    return b


if __name__ == '__main__':
    main(sys.argv[1])
