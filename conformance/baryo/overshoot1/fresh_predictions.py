"""OVERSHOOT-1 fresh-point predictions (see ../OVERSHOOT1_PREREG_DRAFT.md). Uses predict_v2.walk / tick_data unchanged
(the code path of the frame finding, frames_report.py); adds only the edge rules. numpy only, single-threaded.
NO converged integration and NO reference instrument is run at any fresh point: only the walks below."""
import os, json
from predict_v2 import *   # noqa

UNIT = 1.0


def wtotal(K):
    z, g, W = source(K)
    return float(np.sum(0.5 * (W[1:] + W[:-1]) * np.diff(z)))


def edges_clock(K, phase=0.0):
    """Washout clock: tick edges where Int_{Z0}^z W = m - phase (m = 1, 2, ...), below the total; plus Z0 and Z1.
    phase 0 = the committed convention; phase 0.5 = the half-tick shift (sensitivity test)."""
    z, g, W = source(K)
    wc = np.concatenate([[0.0], np.cumsum(0.5 * (W[1:] + W[:-1]) * np.diff(z))])
    tops = np.arange(1.0 - phase, wc[-1], 1.0)
    tops = tops[tops > 0]
    e = np.interp(tops, wc, z); e = e[(e > Z0) & (e < Z1)]
    return np.unique(np.concatenate([[Z0], e, [Z1]]))


def edges_wrong(K):
    """The plant: the same COUNT of ticks as the washout clock at this K, uniform in ln z over [Z0, Z1]."""
    return np.geomspace(Z0, Z1, len(edges_clock(K)))


def edges_g(K):
    """Second plant (review fix F4): the same COUNT of ticks as the washout clock, edges at equal integral of the source
    g = D (N_N - N_eq) instead of W."""
    z, g, W = source(K)
    n = len(edges_clock(K)) - 1
    c = np.concatenate([[0.0], np.cumsum(0.5 * (g[1:] + g[:-1]) * np.diff(z))])
    e = np.interp(np.linspace(0.0, c[-1], n + 1), c, z); e[0] = Z0; e[-1] = Z1
    return np.unique(e)


def pk(K, p, edges):
    T0, Tf = limits(K, p)
    tr = walk(K, p, KGRID, edges, 'sym'); r = tr / T0
    kp, rp, inter = peak(np.log(KGRID), r)
    edge_ratio = r[-1]
    return dict(peak_over_Tr0=rp, kappa_peak=kp, interior=bool(inter), overshoot=float(rp / edge_ratio - 1.0),
                monotone=bool(r.max() <= r[-1] * (1 + 1e-3)), Tr0=T0, Tinf=Tf, edge_over_Tr0=float(edge_ratio))


PRIMARY = [(3.3, 0.19), (4.6, 0.08), (6.4, 0.34), (8.2, 0.27), (11.5, 0.44), (14.0, 0.36), (17.0, 0.11), (24.0, 0.34), (38.0, 0.19)]
SPREAD = [(22.0, 0.08), (22.0, 0.19), (22.0, 0.34), (22.0, 0.47)]
CHECK = [(190.0, 0.26), (2300.0, 0.18)]

if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    out = {}
    # ---- calibration on the banked K = 10 and 30 curves (the bands' source)
    arms = json.load(open(os.path.join(here, '..', 't5', 'arms.json')))['curves']
    ret = json.load(open(os.path.join(here, 'retrodiction.json')))
    cal = []
    for c, r in zip(arms, ret):
        if c['K'] > 30: continue
        K, p = c['K'], c['p']; bt = r['banked_peak_ratio_refined'] * c['Tr_inf'] / c['Tr0']; bk = r['banked_kappa_refined']
        a = pk(K, p, edges_clock(K)); b = pk(K, p, edges_clock(K, 0.5))
        row = dict(K=K, p=p, ticks=len(edges_clock(K)) - 1, banked=bt, banked_kappa=bk, banked_monotone=bool(c['monotone']),
                   clock=a['peak_over_Tr0'], err=a['peak_over_Tr0'] / bt - 1, kappa=a['kappa_peak'],
                   half_shift=b['peak_over_Tr0'], shift_effect=b['peak_over_Tr0'] / a['peak_over_Tr0'] - 1,
                   Tr0_pred=a['Tr0'], Tr0_banked=c['Tr0'], Tr0_rel=a['Tr0'] / c['Tr0'] - 1,
                   hubble=pk(K, p, edges_geo(1))['peak_over_Tr0'], uniform=pk(K, p, edges_uniform(1.0))['peak_over_Tr0'],
                   wrong=pk(K, p, edges_wrong(K))['peak_over_Tr0'])
        cal.append(row)
        print('CAL K=%g p=%.2f ticks %d banked %.4f kp %.3f | clock %.4f (%+.1f%%) kp %.3f | half shift %+.1f%% | Tr0 rel %.1e | hubble %+.0f%% uniform %+.0f%% wrong %+.0f%%' % (
            K, p, row['ticks'], bt, bk, row['clock'], 100 * row['err'], row['kappa'], 100 * row['shift_effect'], row['Tr0_rel'],
            100 * (row['hubble'] / bt - 1), 100 * (row['uniform'] / bt - 1), 100 * (row['wrong'] / bt - 1)))
    out['calibration'] = cal
    # ---- fresh predictions
    fresh = []
    for tag, pts in (('primary', PRIMARY), ('spread', SPREAD), ('check', CHECK)):
        for K, p in pts:
            ec = edges_clock(K); a = pk(K, p, ec); b = pk(K, p, edges_clock(K, 0.5))
            h = pk(K, p, edges_geo(1)); u = pk(K, p, edges_uniform(1.0)); w = pk(K, p, edges_wrong(K)); gc = pk(K, p, edges_g(K))
            row = dict(set=tag, K=K, p=p, Wtot=wtotal(K), ticks=len(ec) - 1, clock=a, half_shift=b['peak_over_Tr0'],
                       shift_effect=b['peak_over_Tr0'] / a['peak_over_Tr0'] - 1, hubble=h, uniform=u, wrong=w, gclock=gc,
                       # paper values of the plants
                       read_off=float(walk(K, p, [0.0], ec)[0] / a['Tr0']),
                       washout_off=[float(x) for x in (walk(K, p, [0.0, 1.0, 100.0], ec, washout=False) / walk(K, p, [0.0], ec, washout=False)[0])])
            fresh.append(row)
            print('%-7s K=%6g p=%.2f ticks %4d Wtot %.2f | clock %.4f kp %.3f os %.3f mono=%s | shift %+.1f%% | hubble %.4f(%s) uniform %.4f(%s) wrong %.4f kp %.3g(%s) | read-off/Tr0 %.12f washout-off %s' % (
                tag, K, p, row['ticks'], row['Wtot'], a['peak_over_Tr0'], a['kappa_peak'], a['overshoot'], a['monotone'], 100 * row['shift_effect'],
                h['peak_over_Tr0'], 'mono' if h['monotone'] else 'peak', u['peak_over_Tr0'], 'mono' if u['monotone'] else 'peak',
                w['peak_over_Tr0'], w['kappa_peak'], 'mono' if w['monotone'] else 'peak', row['read_off'], np.round(row['washout_off'], 12)), flush=True)
    out['fresh'] = fresh
    json.dump(out, open(os.path.join(here, 'fresh_predictions.json'), 'w'), indent=1)
