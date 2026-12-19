#!/usr/bin/env python3
# Arithmetic on the S3 table of CONST_TAU_WALK.md as first committed (7224fcf1): the stake's S3a and S3b rules, cell by cell,
# and the epoch formula. Reads the report from git; changes nothing.
# usage: python3 check_numbers.py [path to a clone of CIRISAI/CIRISHolon]
import subprocess, sys, math
tree = sys.argv[1] if len(sys.argv) > 1 else '/Users/macmini/CIRISHolon-wt/gantt-evidence'
t = subprocess.run(['git', '-C', tree, 'show', '7224fcf103b3beb301507dc2b93317ad4a66c912:conformance/baryo/overshoot1/CONST_TAU_WALK.md'],
                   capture_output=True, check=True).stdout.decode().split('\n')
ok = True
for l in t[26:38]:
    a, _, b, c = l.split('|')
    K, kap = a.split(); atau, err, q = map(float, b.split()[-3:]); banked, sgn, pred = c.split(); banked = float(banked); pred = float(pred); kap = float(kap); q = float(q)
    big = abs(pred) >= 0.02
    rel = abs(atau - pred) / abs(pred)
    s3b = rel <= 0.10 if big else abs(atau - pred) <= 2e-3
    s3a = (not big) or (abs(q - 1) <= (0.05 if kap <= 0.5 else 0.15) and atau * pred > 0 and (kap > 0.2812 or atau * banked < 0))
    ok &= s3a and s3b
    print(f'K={K:>2} kappa={kap:<6} |a_pred|>=0.02:{big!s:5} q={q} diff={abs(atau-pred):.2e} rel={100*rel:.3f}% err/a={100*err/abs(atau):.2f}% S3a:{s3a} S3b:{s3b}')
print('every cell inside S3a and S3b:', ok)
for A in (3.53e-3, 1.62e-3, 9.89e-3, 1.84e-3):
    n = 0.0096 * A / 6.1e-10
    print(f'A={A:.2e} n={n:.3e} T={1.2209e19 / math.sqrt(17.1511 * n):.3e} GeV')
print('frames at n_M=8:', (60**2 - 0.01**2) * 8 / 2)

# ---- added after the second reader's objections (2026-12-18): which column of CONST_TAU_PRED.md the report's 'pred' is,
# S3a and S3b again against the staked n_ref = 1024 column, the PRED file's own 512-to-1024 gap, the excess table against
# the report's reading of it, table (b)'s rows under n = 30, and the epoch in the stake's (unhalved) normalisation.
def show(commit, path):
    return subprocess.run(['git', '-C', tree, 'show', commit + ':' + path], capture_output=True, check=True).stdout.decode().split('\n')
R2 = '82d23b7075f44f50c45b3356d1266dc0d451c493'
D = 'conformance/baryo/overshoot1/'
p = show('8c0632ac26bd0e714ac811f5d95406ae944ed3cd', D + 'CONST_TAU_PRED.md')
def sig6(x): return f'{x:.5e}'
print('\npred column of the report against the two columns of CONST_TAU_PRED.md (six figures):')
only512 = both = neither = 0; ok1024 = True; gaps = []
for l, pl in zip(t[26:38], p[10:22]):
    a, _, b, c = l.split('|')
    K, kap = a.split(); kap = float(kap); atau, err, q = map(float, b.split()[-3:]); banked = float(c.split()[0]); shown = float(c.split()[2])
    f = pl.split(); assert f[0] == K and abs(float(f[1]) - kap) < 1e-9
    p512, p1024 = float(f[2]), float(f[3])
    m512, m1024 = sig6(p512) == sig6(shown), sig6(p1024) == sig6(shown)
    only512 += m512 and not m1024; both += m512 and m1024; neither += not m512
    big = abs(p1024) >= 0.02
    rel = abs(atau - p1024) / abs(p1024)
    s3b = rel <= 0.10 if big else abs(atau - p1024) <= 2e-3
    s3a = (not big) or (abs(q - 1) <= (0.05 if kap <= 0.5 else 0.15) and atau * p1024 > 0 and (kap > 0.2812 or (banked > 0 and atau * banked < 0)))
    ok1024 &= s3a and s3b
    gap = abs(p512 - p1024) / abs(p1024); gaps.append((kap, gap, K))
    print(f'K={K:>2} kappa={kap:<6} printed={shown:.5e} 512={p512:.6e} 1024={p1024:.6e} agrees512:{m512!s:5} agrees1024:{m1024!s:5} |vs 1024: diff={abs(atau-p1024):.2e} rel={100*rel:.3f}% S3a:{s3a} S3b:{s3b} | 512-1024 gap {gap:.2e}')
print(f'printed pred agrees with the 512 column only at {only512} cells, with both at {both}, with the 512 column at none of {neither}')
print('every cell inside S3a and S3b against the 1024 column:', ok1024)
g = [x for x in gaps if x[0] <= 0.5]
print('PRED 512-to-1024 relative gap at kappa <= 0.5: smallest %.1e, largest %.1e (K=%s kappa=%s); the file says at most 5e-7' % (min(x[1] for x in g), max(g, key=lambda x: x[1])[1], max(g, key=lambda x: x[1])[2], max(g, key=lambda x: x[1])[0]))
ok &= ok1024 and neither == 0

w = show(R2, D + 'CONST_TAU_WALK.md')
print('\nexcess table (82d23b70, lines 130 to 153), magnitudes at M = 7.7e15 and 1.06e16, rate 2.5e-5 left out:')
rows = []
for l in w[129:153]:
    a, b = l.split('|'); f = a.split(); v = [abs(float(x)) for x in b.split()]
    rows.append((f[0], f[-3], f[-2], v))   # K, kappa, ladder, four masses
for lad in ('geo', 'tau'):
    for K in ('10', '46'):
        r = [x for x in rows if x[0] == K and x[2] == lad and x[1] != '2.5e-5']
        vals = [x[3][2] for x in r] + [x[3][3] for x in r]
        first1 = {m: next((x[1] for x in r if x[3][i] >= 1), None) for m, i in (('7.7e15', 2), ('1.06e16', 3))}
        print(f'{lad} K={K}: {min(vals):.4f} to {max(vals):.4f}; first rate at or past 1: {first1}')
    allv = [x[3][i] for x in rows if x[2] == lad and x[1] != '2.5e-5' for i in (2, 3)]
    print(f'{lad} both K: {min(allv):.4f} to {max(allv):.4f}')
print('with rate 2.5e-5 kept, smallest:', min(x[3][2] for x in rows))

print('\ntable (b) (82d23b70, lines 92 to 109): frame counts under 30')
for l in w[91:109]:
    a, b, c = l.split('|'); K, kap = a.split(); nm = float(b.split()[1]); n = float(c.split()[1])
    if nm < 30 or n < 30 or (K == '46' and kap == '5.00e-1'):
        print(f'K={K} kappa={kap} n_M={nm:g} banked n={n:g}')

print('\nepoch at the maximum in the stake\'s normalisation (A not halved): n doubles, T falls by sqrt 2')
for name, A in (('tau K=10', 3.53e-3), ('tau K=46', 1.62e-3)):
    n = 0.0096 * 2 * A / 6.1e-10
    print(f'{name}: A={2*A:.2e} n={n:.3e} T={1.2209e19 / math.sqrt(17.1511 * n):.3e} GeV')
sys.exit(0 if ok else 1)
