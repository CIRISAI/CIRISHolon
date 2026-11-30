"""OVERSHOOT-1 predictor v2 (V2_PLAN.md, committed before this file): the walk round the evolve/read square,
one frame per Hubble time (one e-fold of z). numpy only, single-threaded, no fitted parameter."""
import os, sys, json
from predict import *   # noqa

ANCHOR = 0.0   # tick edges at ln z = (k + ANCHOR)/n ; 0.0 puts an edge at z = 1 (T = M1)


def edges_geo(n, phase=0.0):
    k0, k1 = int(np.ceil(n * np.log(Z0) - phase)), int(np.floor(n * np.log(Z1) - phase))
    e = np.exp((np.arange(k0, k1 + 1) + phase) / n)
    e = e[(e > Z0 * (1 + 1e-12)) & (e < Z1 * (1 - 1e-12))]
    return np.concatenate([[Z0], e, [Z1]])


def edges_uniform(h=1.0):
    e = np.arange(1.0, Z1, h)
    e = e[(e > Z0) & (e < Z1)]
    return np.concatenate([[Z0], e, [Z1]])


def edges_washout(K, unit=1.0):
    z, g, W = source(K)
    wc = np.concatenate([[0.0], np.cumsum(0.5 * (W[1:] + W[:-1]) * np.diff(z))])
    tops = np.arange(unit, wc[-1], unit)
    e = np.interp(tops, wc, z)
    e = e[(e > Z0) & (e < Z1)]
    return np.unique(np.concatenate([[Z0], e, [Z1]]))


def tick_data(K, edges):
    """Om_k = Int_tick W, S_k = Int_tick g exp(-Int_{z'}^{end} W) for the evolve step (quadratures of known functions)."""
    z, g, W = source(K)
    wc = np.concatenate([[0.0], np.cumsum(0.5 * (W[1:] + W[:-1]) * np.diff(z))])
    Om, S = [], []
    for a, b in zip(edges[:-1], edges[1:]):
        m = (z > a) & (z < b)
        zz = np.concatenate([[a], z[m], [b]])
        gg = np.interp(zz, z, g); ww = np.interp(zz, z, wc)
        Om.append(ww[-1] - ww[0]); S.append(np.trapezoid(gg * np.exp(-(ww[-1] - ww)), zz))
    return np.array(Om), np.array(S), np.diff(edges)


def walk(K, p, kappas, edges, mode='sym', washout=True, read=True):
    Om, S, h = tick_data(K, edges)
    if not washout:
        Om = np.zeros_like(Om)
    s2 = 2 * np.sqrt(p * (1 - p)); c2 = 2 * p - 1
    kap = np.asarray(kappas, float)[:, None]
    y = np.zeros((len(kap), 3)); vec = np.array([s2, -s2, c2])

    def Rop(y, hh):
        if not read:
            return y
        c = 0.5 * s2 * (y[:, 0] - y[:, 1]) + c2 * y[:, 2]
        return y + ((np.exp(-kap[:, 0] * hh) - 1.0) * c)[:, None] * vec[None]

    def Eop(y, k):
        y = y.copy(); y[:, 0] = y[:, 0] * np.exp(-Om[k]) + S[k]; y[:, 2] = y[:, 2] * np.exp(-0.5 * Om[k]); return y
    M = len(h)
    for k in range(M):
        if mode == 'sym':
            y = Eop(y, k)
            y = Rop(y, 0.5 * (h[k] + (h[k + 1] if k + 1 < M else 0.0)))
        elif mode == 'RE':
            y = Eop(Rop(y, h[k]), k)
        elif mode == 'ER':
            y = Rop(Eop(y, k), h[k])
    return y[:, 0] + y[:, 1]


def tr0(K):
    return limits(K, 0.5)[0]


def peak_info(K, p, edges, mode='sym', kg=KGRID):
    T0, Tf = limits(K, p)
    tr = walk(K, p, kg, edges, mode)
    r = tr / T0; lk = np.log(kg)
    kp, rp, inter = peak(lk, r)
    mono = bool(r.max() <= r[-1] * (1 + 1e-3))
    return dict(kappa_peak=kp, peak_over_Tr0=rp, interior=inter, monotone=mono, Tr0=T0, Tinf=Tf, peak_over_Tinf=rp * T0 / Tf)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    t5 = os.path.join(here, '..', 't5')
    arms = json.load(open(os.path.join(t5, 'arms.json')))['curves']
    ret = json.load(open(os.path.join(here, 'retrodiction.json')))
    out = dict(curves=[], ladder={}, frames={}, defect=[], pind={}, phase=[])
    G = np.geomspace(1e-4, 1e4, 61)
    c1 = c2_ = c3 = True
    print('--- n = 1 symmetric walk vs banked (Tr_peak/Tr0) ---')
    for c, r in zip(arms, ret):
        K, p = c['K'], c['p']
        bt = r['banked_peak_ratio_refined'] * c['Tr_inf'] / c['Tr0']
        bk = r['banked_kappa_refined']
        e1 = edges_geo(1)
        pi = peak_info(K, p, e1)
        d_tr = pi['peak_over_Tr0'] / bt - 1
        mono_b = bool(c['monotone'])
        ok1 = abs(d_tr) <= 0.05
        ok2 = (pi['monotone'] if mono_b else True)
        ok3 = True if mono_b else (1 / 1.5 <= pi['kappa_peak'] / bk <= 1.5)
        c1 &= ok1; c2_ &= ok2; c3 &= ok3
        # defect
        T0 = pi['Tr0']
        dfe = np.abs(walk(K, p, KGRID, e1, 'RE') - walk(K, p, KGRID, e1, 'ER')) / T0
        kd, vd, _ = peak(np.log(KGRID), dfe)
        row = dict(K=K, p=p, banked_peak_over_Tr0=bt, banked_kappa=bk, banked_monotone=mono_b, v2=pi, rel_err_Tr_peak_over_Tr0=d_tr,
                   ok_peak=bool(ok1), ok_mono=bool(ok2), ok_kappa=bool(ok3), defect_kappa_peak=kd, defect_max=vd)
        out['curves'].append(row)
        print('K=%6g p=%.2f banked %.4f kp %.3f | n=1 %.4f kp %.3f err %+.1f%% mono=%s | defect peak kappa %.3f (max %.3f) %s'
              % (K, p, bt, bk, pi['peak_over_Tr0'], pi['kappa_peak'], 100 * d_tr, pi['monotone'], kd, vd,
                 'ok' if (ok1 and ok2 and ok3) else 'FAIL'), flush=True)
    out['pass_peak'], out['pass_mono'], out['pass_kappa'] = bool(c1), bool(c2_), bool(c3)
    out['PASS'] = bool(c1 and c2_ and c3)
    print('rule 1 (peak/Tr0 within 5%%): %s | rule 2 (monotone): %s | rule 3 (kappa within 1.5): %s | PASS = %s' % (c1, c2_, c3, out['PASS']))
    # defect prediction (i)
    nd = [r for r in out['curves'] if not r['banked_monotone']]
    rat = [r['defect_kappa_peak'] / r['banked_kappa'] for r in nd]
    out['defect_ratio_range'] = [min(rat), max(rat)]
    out['defect_within_2'] = int(sum(1 / 2 <= x <= 2 for x in rat))
    print('prediction (i): defect-peak kappa / banked kappa_peak in [%.2f, %.2f]; within factor 2 on %d of 14' % (min(rat), max(rat), out['defect_within_2']))
    # prediction (ii)
    for K in (10., 30., 100., 300., 1000.):
        v = [r['v2']['peak_over_Tr0'] for r in out['curves'] if r['K'] == K]
        b = [r['banked_peak_over_Tr0'] for r in out['curves'] if r['K'] == K]
        out['pind'][str(K)] = dict(v2=v, banked=b, v2_spread=(max(v) - min(v)) / np.mean(v), banked_spread=(max(b) - min(b)) / np.mean(b))
        print('p-independence K=%g: v2 %s spread %.1f%% | banked spread %.1f%%' % (K, np.round(v, 3), 100 * out['pind'][str(K)]['v2_spread'], 100 * out['pind'][str(K)]['banked_spread']))
    # phase sensitivity at n = 1 (diagnostic)
    for r in out['curves']:
        a = peak_info(r['K'], r['p'], edges_geo(1, 0.5))['peak_over_Tr0']
        out['phase'].append(dict(K=r['K'], p=r['p'], half_tick_shift=a, anchor=r['v2']['peak_over_Tr0']))
    print('phase shift by half a tick: max |change| in Tr_peak/Tr0 = %.1f%%' % (100 * max(abs(x['half_tick_shift'] / x['anchor'] - 1) for x in out['phase'])))
    # n-ladder on two curves: error against the banked curve on its own 61-point grid
    for (K, p) in ((100., 0.3), (1000., 0.15)):
        c = [x for x in arms if x['K'] == K and x['p'] == p][0]
        Tb = c['Tr0'] + np.array(c['f']) * (c['Tr_inf'] - c['Tr0'])
        lad = []
        for n in (1, 2, 4, 8, 16, 32, 64, 128):
            e = edges_geo(n)
            tr = {m: walk(K, p, G, e, m) for m in ('sym', 'RE', 'ER')}
            pi = peak_info(K, p, e)
            row = dict(n=n, ticks=len(e) - 1, peak_over_Tr0=pi['peak_over_Tr0'], kappa_peak=pi['kappa_peak'],
                       curve_err_sym=float(np.max(np.abs(tr['sym'] - Tb)) / c['Tr0']),
                       curve_err_RE=float(np.max(np.abs(tr['RE'] - Tb)) / c['Tr0']),
                       curve_err_ER=float(np.max(np.abs(tr['ER'] - Tb)) / c['Tr0']),
                       defect_max=float(np.max(np.abs(tr['RE'] - tr['ER'])) / c['Tr0']))
            lad.append(row)
            print('ladder K=%g p=%.2f n=%3d ticks %4d  peak/Tr0 %.4f kp %.3f | max err over banked grid /Tr0: sym %.2e RE %.2e ER %.2e | defect %.2e'
                  % (K, p, n, row['ticks'], row['peak_over_Tr0'], row['kappa_peak'], row['curve_err_sym'], row['curve_err_RE'], row['curve_err_ER'], row['defect_max']), flush=True)
        out['ladder']['K%g_p%g' % (K, p)] = dict(banked_peak_over_Tr0=float(Tb.max() / c['Tr0']), rows=lad)
    # other fixed frames (finding only)
    for name, fn in (('uniform_dz1', lambda K: edges_uniform(1.0)), ('one_per_washout_efold', lambda K: edges_washout(K, 1.0))):
        errs = []; kk = []
        for r in out['curves']:
            pi = peak_info(r['K'], r['p'], fn(r['K']))
            errs.append(pi['peak_over_Tr0'] / r['banked_peak_over_Tr0'] - 1)
            kk.append(1.0 if r['banked_monotone'] else pi['kappa_peak'] / r['banked_kappa'])
        out['frames'][name] = dict(max_abs_err=float(max(abs(x) for x in errs)), errs=[float(x) for x in errs], kappa_ratio_range=[float(min(kk)), float(max(kk))])
        print('frame %s: max |err| in Tr_peak/Tr0 = %.1f%%, kappa ratio range %.2f-%.2f' % (name, 100 * max(abs(x) for x in errs), min(kk), max(kk)), flush=True)
    json.dump(out, open(os.path.join(here, 'retrodiction_v2.json'), 'w'), indent=1)
