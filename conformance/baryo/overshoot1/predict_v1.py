"""OVERSHOOT-1 predictor v1 (see V1_PLAN.md, committed before this file): adiabatic until the adiabaticity
parameter of the slow mode exceeds 1 after the washout maximum, then the STATE is frozen, read in the tau basis,
and evolved with the flavoured rates. numpy only, single-threaded, no fitted parameter."""
import os, sys, json
from predict import *   # noqa  (source, cum_rev, limits, peak, KGRID, kve ...) ; sets thread env first

EPS = 1e-3


def trace_v1(K, p, kappas, eps=EPS, info=None):
    z, g, W = source(K)
    s2 = 2 * np.sqrt(p * (1 - p)); c2 = 2 * p - 1; C2, S2 = p, 1 - p; CS = np.sqrt(p * (1 - p))
    r = np.array([s2 / np.sqrt(2), -s2 / np.sqrt(2), c2]); R = np.outer(r, r)
    Dw = np.diag([1.0, 0.0, 0.5]); t = np.array([1.0, 1.0, 0.0])
    Wp = np.gradient(W, z); im = int(np.argmax(W))
    Om = cum_rev(z, W)
    flav_src = g * (p * np.exp(-p * Om) + (1 - p) * np.exp(-(1 - p) * Om))
    out = []
    for kap in kappas:
        lam, V = np.linalg.eigh(W[:, None, None] * Dw[None] + kap * R[None])
        w_ok = np.where(W >= eps * kap)[0]
        je = max(int(w_ok[-1]) if len(w_ok) else 0, im + 1)   # stopping point W ~ eps*kappa (at least just past the W maximum)
        ov = np.sign(np.einsum('jki,jki->ji', V[1:je + 1], V[:je])); ov[ov == 0] = 1
        cs = np.concatenate([np.cumprod(ov[::-1], axis=0)[::-1], np.ones((1, 3))])
        Vs = V[:je + 1] * cs[:, None, :]
        Dv0 = Vs[:, :, 0] @ Dw                                # D v_0 (D diagonal, symmetric)
        cpl = np.einsum('nki,nk->ni', Vs, Dv0)                # v_j^T D v_0
        gap = lam[:je + 1, :] - lam[:je + 1, [0]]
        with np.errstate(divide='ignore', invalid='ignore'):
            al = np.abs(Wp[:je + 1, None] * cpl) / gap ** 2
        al = np.nan_to_num(np.nanmax(al[:, 1:], axis=1), nan=0.0, posinf=1e300)
        idx = np.where(al[im + 1:] > 1.0)[0]
        s = im + 1 + int(idx[0]) if len(idx) else je
        s = min(s, je)
        y = np.zeros(3)
        for i in range(3):
            cl = np.concatenate([[0.0], np.cumsum(0.5 * (lam[1:s + 1, i] + lam[:s, i]) * np.diff(z[:s + 1]))])
            ci = np.trapezoid(g[:s + 1] * Vs[:s + 1, 0, i] * np.exp(-(cl[s] - cl)), z[:s + 1])
            y += ci * Vs[s, :, i]
        A, B, xt = y
        a = C2 * A + S2 * B - np.sqrt(2) * CS * xt
        b = S2 * A + C2 * B + np.sqrt(2) * CS * xt
        tot = a * np.exp(-p * Om[s]) + b * np.exp(-(1 - p) * Om[s]) + np.trapezoid(flav_src[s:], z[s:])
        out.append(tot)
        if info is not None:
            info.append((float(kap), float(z[s]), bool(len(idx) and s < je)))
    return np.array(out)


def curve_v1(K, p, eps=EPS, kg=KGRID):
    T0, Tf = limits(K, p)
    R = trace_v1(K, p, kg, eps) / Tf
    kp, rp, inter = peak(np.log(kg), R)
    return dict(K=K, p=p, kappa_peak=kp, peak_ratio=rp, interior=inter, R=R.tolist())


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    rows = json.load(open(os.path.join(here, 'retrodiction.json')))
    res = []; ok = True
    for r in rows:
        c = curve_v1(r['K'], r['p'])
        rb = r['banked_peak_ratio_refined']
        res_ = (c['peak_ratio'] - 1) / (rb - 1) - 1 if rb > 1 + 1e-9 else None
        if res_ is None:
            good = (c['peak_ratio'] - 1) < 0.005
        else:
            good = abs(res_) <= 0.20
        ok &= good
        res.append(dict(K=r['K'], p=r['p'], banked_ratio_refined=rb, banked_kappa_refined=r['banked_kappa_refined'],
                        v0_ratio=r['pred']['peak_ratio'], v1_ratio=c['peak_ratio'], v1_kappa_peak=c['kappa_peak'],
                        resid_v1=res_, passes=bool(good)))
        print('K=%6g p=%.2f banked %.4f kp %.3f | v1 %.4f kp %.3f | resid %s %s' % (
            r['K'], r['p'], rb, r['banked_kappa_refined'], c['peak_ratio'], c['kappa_peak'],
            'n/a' if res_ is None else '%+.1f%%' % (100 * res_), 'ok' if good else 'FAIL'), flush=True)
    # continuity at p = 1/2, K = 1000
    ks = np.geomspace(0.1, 3.0, 49); cont = {}
    for p in (0.49, 0.4999, 0.5):
        T0, Tf = limits(1000.0, p); R = trace_v1(1000.0, p, ks) / Tf
        cont[str(p)] = peak(np.log(ks), R)[1]; print('continuity K=1000 p=%s peak ratio %.4f' % (p, cont[str(p)]), flush=True)
    cdiff = abs((cont['0.4999'] - 1) / (cont['0.5'] - 1) - 1)
    # eps check on p=0.3 K=100
    e3 = curve_v1(100.0, 0.3, 1e-3)['peak_ratio']; e4 = curve_v1(100.0, 0.3, 1e-4)['peak_ratio']
    ediff = abs((e4 - 1) / (e3 - 1) - 1)
    print('continuity diff %.3f (<=0.05)  eps diff %.4f (<=0.01)' % (cdiff, ediff))
    passed = ok and cdiff <= 0.05 and ediff <= 0.01
    print('V1 PASSES ITS RULE' if passed else 'V1 FAILS ITS RULE')
    json.dump(dict(curves=res, continuity=cont, continuity_diff=cdiff, eps_diff=ediff, passed=bool(passed)),
              open(os.path.join(here, 'retrodiction_v1.json'), 'w'), indent=1)
