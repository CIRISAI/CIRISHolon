import json, numpy as np
a = json.load(open('arms.json')); p = json.load(open('predictions.json'))
P = {(r['p'], r['K']): r for r in p['rows']}
V = {}
r1 = [x['ratio'] for x in a['A1']]
V['A1'] = dict(band='[0.995,1.005] all 12', min=min(r1), max=max(r1), verdict='PASS' if all(0.995 <= x <= 1.005 for x in r1) and len(r1) == 12 else 'KILL')
rows2, rows3, rows4 = [], [], []
for c in a['curves']:
    pr = P[(c['p'], c['K'])]; seen = c['p'] == 0.5 and c['K'] in (10.0, 100.0)
    q = c['kappa_half']/pr['kappa_half_pred']
    rows2.append(dict(p=c['p'], K=c['K'], kappa_half=c['kappa_half'], pred=pr['kappa_half_pred'], ratio=q, staked=not seen, ok=(0.5 <= q <= 2.0)))
    q3 = c['kappa90']/pr['kappa90_pred']; lim = pr['bdr_fully_flavoured_edge']/3
    rows3.append(dict(p=c['p'], K=c['K'], kappa90=c['kappa90'], pred=pr['kappa90_pred'], ratio=q3, bdr_third=lim, ok=(0.4 <= q3 <= 2.5 and c['kappa90'] <= lim)))
    rows4.append(dict(p=c['p'], K=c['K'], min_step=c['min_step'], fmin=c['fmin'], fmax=c['fmax'], ok=c['monotone'] and c['in_range']))
st = [r for r in rows2 if r['staked']]
V['A2'] = dict(n=len(st), ratios=[round(r['ratio'], 4) for r in rows2], verdict='PASS' if len(st) == 13 and all(r['ok'] for r in st) else 'KILL')
s2 = {}
for q in (0.5, 0.3, 0.15):
    rs = sorted([r for r in rows2 if r['p'] == q], key=lambda r: r['K'])
    sl = np.polyfit(np.log([r['K'] for r in rs]), np.log([r['kappa_half'] for r in rs]), 1)[0]
    sp = p[f'slope_pred_p{q}']; s2[q] = dict(slope=sl, pred=sp, ok=bool(sp-0.15 <= sl <= sp+0.15))
V['A2s'] = dict(rows=s2, verdict='PASS' if all(v['ok'] for v in s2.values()) else 'KILL')
V['A3'] = dict(ratios=[round(r['ratio'], 4) for r in rows3], kappa90_over_bdr=[round(r['kappa90']/(3*r['bdr_third']), 4) for r in rows3], verdict='PASS' if len(rows3) == 15 and all(r['ok'] for r in rows3) else 'KILL')
V['A4'] = dict(min_step=min(r['min_step'] for r in rows4), fmax=max(r['fmax'] for r in rows4), fmin=min(r['fmin'] for r in rows4), verdict='PASS' if all(r['ok'] for r in rows4) else 'KILL')
V['phantom'] = [dict(p=c['p'], K=c['K'], monotone=c['monotone'], fmin=c['fmin'], fmax=c['fmax'], Tr0=c['Tr0'], Tr_inf=c['Tr_inf']) for c in a['phantom']]
V['rows2'], V['rows3'], V['rows4'] = rows2, rows3, rows4
json.dump(V, open('verdicts.json', 'w'), indent=1, default=float)
for k in ('A1', 'A2', 'A2s', 'A3', 'A4'): print(k, V[k])
for r in rows2: print(r)
for r in rows3: print(r)
print(V['phantom'])
