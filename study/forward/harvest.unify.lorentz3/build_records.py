#!/usr/bin/env python3
"""Build the manual harvest of unify.lorentz3: records/, evidence.tsv, quotes.tsv. Reads git only."""
import hashlib, json, os, subprocess, sys
from decimal import Decimal

REPO = '/Users/macmini/CIRISHolon-wt/gantt-evidence'
OUT = '/Users/macmini/CIRISHolon-wt/study-fwd/study/forward/harvest.unify.lorentz3'
X = 'harvest.unify.lorentz3'
AUTHOR = 'CIRISHolon manual harvest, Claude Fable 5.2 subagent'
CITE = '302dfdca76ba13d3de2029453cd73a46579ab959'      # last commit that changed any of the four documents
FREEZE = 'cbfaf91a80ac051d5fed5c2a4c209b84402f6dc5'
GH = 'CIRISAI/CIRISHolon'
U = 'conformance/unify/'
STAKE, A1, A2, A3 = U + 'LORENTZ3_STAKE.md', U + 'LORENTZ3_AMEND1.md', U + 'LORENTZ3_AMEND2.md', U + 'LORENTZ3_AMEND3.md'
RUNS = U + 'lorentz3_runs/'


def git(*a, text=True):
    r = subprocess.run(['git', '-C', REPO, *a], capture_output=True, check=True)
    return r.stdout.decode() if text else r.stdout


def blob(commit, path):
    try:
        return git('show', f'{commit}:{path}', text=False)
    except subprocess.CalledProcessError:
        return None


# ---------- evidence ----------
def versions(path, until=None):
    """every distinct content of a path over every branch: (sha256, first commit, its time), oldest first"""
    log = git('log', '--all', '--format=%H %cI', '--', path).split('\n')
    rows = [l.split() for l in log if l]
    rows.sort(key=lambda r: subprocess.run(['git', '-C', REPO, 'show', '-s', '--format=%ct', r[0]], capture_output=True).stdout)
    seen, out = set(), []
    for c, t in rows:
        if until and t > until:
            continue
        b = blob(c, path)
        if b is None:
            out.append(('(deleted)', c, t))
            continue
        h = hashlib.sha256(b).hexdigest()
        if h not in seen:
            seen.add(h)
            out.append((h, c, t))
    return out


logs_main = [l for l in git('ls-tree', '-r', '--name-only', 'origin/main', RUNS).split('\n') if l]
logs_all = sorted(set(l for l in git('log', '--all', '--format=', '--name-only', '--', RUNS).split('\n') if l))
code = ['engine/crates/holon-unify/src/lorentz3.rs', 'engine/crates/holon-unify/src/lorentz3_ref.rs',
        'engine/crates/holon-unify/tests/lorentz3.rs', 'engine/crates/holon-unify/tests/lorentz3_ref.rs',
        'engine/crates/holon-unify/examples/lorentz3.rs', 'engine/crates/holon-unify/examples/lorentz3_fill.rs',
        'engine/crates/holon-unify/examples/lorentz3_armb_probe.rs']
EV, DIG, FIRST = [], {}, {}
for kind, paths, until in [('stake', [STAKE], None), ('amendment', [A1, A2, A3], None), ('log', logs_all, None),
                           ('code', code, '2026-12-02T19:30:39-06:00')]:
    for p in paths:
        for h, c, t in versions(p, until):
            k = kind
            if h == '(deleted)':
                k = kind + ', deleted here'
            elif h == hashlib.sha256(b'').hexdigest():
                k = kind + ', empty file'
            EV.append((k, p, h, c, t))
            if h != '(deleted)':
                DIG[p] = h  # the last content
                FIRST.setdefault(p, (c, t))
# the campaign entry that names the result, as it stood on origin/main
_h = hashlib.sha256(blob('origin/main', 'CAMPAIGNS.md')).hexdigest()
EV.append(('campaign entry 108 (names the result), as on origin/main', 'CAMPAIGNS.md',) + [v for v in versions('CAMPAIGNS.md') if v[0] == _h][0])
with open(os.path.join(OUT, 'evidence.tsv'), 'w') as f:
    f.write('kind\tpath\tsha256\tfirst_commit\tcommit_time\n')
    for r in EV:
        f.write('\t'.join(r) + '\n')

# ---------- when a quoted line was first on record ----------
HIST = {}
def first_with(path, text):
    if path not in HIST:
        cs = [l.split() for l in git('log', '--all', '--reverse', '--format=%H %cI', '--', path).split('\n') if l]
        HIST[path] = [(c, t, (blob(c, path) or b'').decode()) for c, t in cs]
    for c, t, body in HIST[path]:
        if text in body:
            return c, t
    raise SystemExit(f'quote never on record: {path}: {text!r}')


class _Lines(dict):
    def __missing__(self, p):
        self[p] = git('show', f'{CITE}:{p}').split('\n')
        return self[p]


LINES = _Lines()
RECS, QUOTES = [], []


def dec(x):
    return format(Decimal(str(x)), 'f')


def num(name, value, unit, **kw):
    d = {'name': name, 'value': dec(value), 'unit': unit}
    d.update({k: dec(v) for k, v in kw.items()})
    return d


def place(path, at, commit=CITE):
    return {'place': {'repo': GH, 'commit': commit, 'path': path, 'at': at}}


BASE = ('LORENTZ-3 (campaigns 44 and 79), stake frozen 2026-12-02. One loop, QED only, Feynman gauge, arm F: the photon '
        'on the frame clock, the electron on beat P (beat_list(), three frames with the axes cycled), the lower band of the '
        'beat matrix filled. ')
W1 = BASE + ('Amendment 1 (2026-12-02): pointwise tests T9 to T15 of tests/lorentz3.rs at fixed points, no integral. On the '
             'three-frame lists these readings used the first closed form, which amendment 2 then found faulty there and '
             'ordered rerun; the rerun values are not found yet (searched 2026-12-18: the four LORENTZ3 documents and '
             'lorentz3_runs/ on every branch).')
W1F = BASE + 'Amendment 1 (2026-12-02): pointwise tests of tests/lorentz3.rs at fixed points on the single frame, no integral.'
W2 = BASE + 'Amendment 2 (2026-12-02), written with the stake and amendment 1 in force, before any integral on the beat was read. '
W3 = BASE + ('Amendment 3 (2026-12-02), with the stake and amendments 1 and 2 in force; the integral layer as corrected under '
             'amendment 2. ')
BEAT = 'Forward beat, principal branch, fast path, cubature tolerance 1e-3 (the stake set 1e-5 and 3e-6), rho = 1, mu in {0.2, 0.1, 0.05, 0.025}. '
NOLOG = ' No kept log of this was found (searched 2026-12-18: lorentz3_runs/ over every branch by git log --all, 35 paths; issues, pull requests and saved sessions were not searched).'


def S(sid, kind, says, about, when, quotes, runs=(), numbers=None, strength=None, rests=(), native='report'):
    """quotes: [(path, line, text)]"""
    rid = f'{X}.{sid}'
    grounds, found = [], None
    for path, line, text in quotes:
        assert text in LINES[path][line - 1], (sid, path, line, text, LINES[path][line - 1])
        c, t = first_with(path, text)
        found = max(found, t) if found else t
        grounds.append({'role': 'source', 'ref': place(path, f'line {line}'),
                        'how': f'{"the kept log says" if path.startswith(RUNS) else "the stake says" if path == STAKE else "the report says"}: {text} (first on record at {c[:8]}, {t})'})
        QUOTES.append((rid, text, path, str(line)))
    for p in runs:
        grounds.append({'role': 'run', 'ref': {'file': {'alg': 'sha-256', 'value': DIG[p]}, 'at': f'{GH} {CITE} {p}'},
                        'how': f'the kept log of the run (first committed at {FIRST[p][0][:8]}, {FIRST[p][1]})'})
    for r in rests:
        grounds.append({'role': 'rests_on', 'ref': {'record': f'{X}.{r}'}})
    d = {'spec': 'ciris/study/0', 'type': 'statement', 'id': rid, 'author': AUTHOR, 'held': 'reported', 'kind': kind,
         'field': 'nature', 'found': found, 'harvested': '2026-12-18', 'says': says, 'about': about, 'when': when}
    if kind == 'fact':
        d['strength'] = 'measured'
    elif kind == 'question':
        d['strength'] = 'open'
    elif kind == 'conclusion':
        d['strength'] = strength or 'open'
    d['grounds'] = grounds
    if numbers:
        d['numbers'] = numbers
    d['native'] = {'id': 'LORENTZ-3', 'label': native}
    RECS.append(d)
    return rid


M = lambda n: {'what': 'model', 'name': n}
I = lambda n: {'what': 'instrument', 'name': n}
R = lambda n: {'what': 'record', 'name': n}
NOBODY = ' The amendment names no person; the commit that holds it is dated 2026-12-02.'

# ===== amendment 1 =====
S('a1_g1_pointwise', 'fact',
  'Pointwise, the new integrand path on the single frame equals the LORENTZ1 code, on both closings, to 5.9e-16 (test T9).',
  I('the LORENTZ-3 integrand on frame_list() against lorentz.rs'), W1F,
  [(A1, 11, '| G1, pointwise | T9: the new path on `frame_list()` against `lorentz.rs`, both closings | `5.9e-16` |')],
  numbers=[num('largest difference, new path against lorentz.rs', '5.9e-16', 'absolute')])
S('a1_g2_frame_resolved', 'fact',
  'The frame-resolved Ward residual is 6.8e-16 on one frame and 1.3e-15 on three frames; with the opposite link sign it is 2.0 and 2.6 (test T10).',
  I('the frame-resolved Ward identity of the LORENTZ-3 vertices'), W1F.replace('on the single frame', 'on one frame and on three frames'),
  [(A1, 12, '| G2, frame-resolved | T10: one frame, three frames | `6.8e-16`, `1.3e-15`; opposite link sign `2.0`, `2.6` |')],
  numbers=[num('Ward residual, one frame', '6.8e-16', 'max-norm'), num('Ward residual, three frames', '1.3e-15', 'max-norm'),
           num('residual with the opposite link sign, one frame', '2.0', 'max-norm'),
           num('residual with the opposite link sign, three frames', '2.6', 'max-norm')])
S('a1_g3_pointwise', 'fact',
  'Pointwise, the inside and outside contour closings agree to 8.0e-16 on the frame, 2.0e-15 on the beat and 1.3e-14 on the reversed beat (test T11).',
  I('the two contour closings of the LORENTZ-3 loop'), W1,
  [(A1, 13, '| G3, pointwise | T11: inside against outside closing, frame, beat, reversed beat | `8.0e-16`, `2.0e-15`, `1.3e-14` |')],
  numbers=[num('inside against outside, frame', '8.0e-16', 'relative'), num('inside against outside, beat', '2.0e-15', 'relative'),
           num('inside against outside, reversed beat', '1.3e-14', 'relative')])
S('a1_g7', 'fact',
  'The reversal identity Rv(k) = P(-k)^-1 holds to 4.7e-16 at 20 momenta (test T12).',
  M('the reversed beat as the inverse of the forward beat at -k'),
  BASE + 'Amendment 1 (2026-12-02): test T12, the walk matrices of beat_list() and beat_rev_list() at 20 fixed k; no loop, so the closed form amendment 2 faulted is not in it. The test also asserts that omega_of of the two lists agrees to 1e-13; the report prints no value for that.',
  [(A1, 14, '| G7 | T12: `Rv(k) = P(-k)^{-1}` at 20 `k` | `4.7e-16` |')],
  numbers=[num('largest |Rv(k) - P(-k)^-1|', '4.7e-16', 'max-norm'), num('momenta tested', 20, 'points')])
S('a1_g8_as_staked', 'fact',
  'With the scalar link after each frame, as staked, the reversed beat\'s integrand is not the image of the forward beat\'s: the residual is 0.10 to 2.0 (test T13).',
  M('reversal covariance of the one-loop integrand on the beat, links as staked'), W1,
  [(A1, 15, '| G8 as staked | T13: the image with the scalar link after each frame | `0.10` to `2.0`: does not hold |')],
  numbers=[num('residual, smallest', '0.10', 'absolute'), num('residual, largest', '2.0', 'absolute')])
S('a1_g8_mirrored', 'fact',
  'With the scalar link moved to before each frame (mirrored links), the reversed beat\'s integrand is the image of the forward beat\'s to at most 2.4e-15 (test T13).',
  M('reversal covariance of the one-loop integrand on the beat, links mirrored'), W1,
  [(A1, 16, '| G8, mirrored links | T13: the same image with the scalar link before each frame | at most `2.4e-15`: holds |')],
  numbers=[num('largest residual with mirrored links', '2.4e-15', 'absolute')])
S('a1_alias_pointwise', 'fact',
  'At the (1,1,1) crossing of the aliased surface, |l| = 1.1023, the integrand is 3.51, and 3.22 beside it (test T15).',
  M('the loop integrand on the aliased surface of beat P'), W1 + ' T15 reads at Z = exp(-3 * 0.05), p = 0.',
  [(A1, 17, '| aliased surface | T15: the integrand at the `(1,1,1)` crossing, `|l| = 1.1023`, and beside it | `3.51`, `3.22` |')],
  numbers=[num('|l| of the (1,1,1) crossing', '1.1023', 'per cell'), num('integrand at the crossing', '3.51', 'norm'),
           num('integrand beside it', '3.22', 'norm')])
S('a1_alias_no_growth', 'conclusion',
  'Amendment 1 reads the aliased surface as showing no growth in the integrand at mu = 0.05, and leaves the 1/mu diagnostic of A as staked.',
  M('the loop integrand on the aliased surface of beat P'), W1 + ' One regulator, mu = 0.05, two points on one direction. Amendment 3 later reports the surface mean doubling as mu halves.',
  [(A1, 38, 'The aliased surface shows no growth in the integrand at `mu = 0.05`; the `1/mu` diagnostic of `A`'),
   (A1, 39, 'stays as staked.')], strength='measured', rests=['a1_alias_pointwise'])
S('a1_g8_rule', 'choice',
  'Amendment 1 rules that G8 is read at two levels: pointwise with mirrored links, and for the integrated A, B_j and d with the links as staked. Sub-branch s is taken only if the integrated odd parts are zero to rounding.',
  {'what': 'method', 'name': 'how gate G8 and sub-branch s of LORENTZ-3 are read'},
  BASE + 'Amendment 1, made after the pointwise tests (which it reports) and before any integral.' + NOBODY,
  [(A1, 25, 'G8 is therefore read at two levels: pointwise with mirrored links (holds),'),
   (A1, 26, 'and for the integrated `A`, `B_j` and `d` with the links as staked, which the run measures.'),
   (A1, 27, 'Sub-branches `a` and `b` apply as staked; sub-branch `s` is taken only if the integrated odd'),
   (A1, 28, 'parts are zero to rounding, not on the pointwise test.')], native='amendment 1, fix 1')
S('a1_p6_palindrome', 'conclusion',
  'Plant P6 as staked changes nothing: a frame is a palindrome of sub-steps, so reversing the sub-steps inside one frame leaves the list as it was.',
  I('plant P6 of LORENTZ-3 as staked'), BASE + 'Amendment 1 (2026-12-02); argued from the list, no run cited.',
  [(A1, 29, '2. **P6.** A frame is a palindrome of sub-steps, so reversing the sub-steps inside one frame changes'),
   (A1, 30, 'nothing.')])
S('a1_p6_rule', 'choice',
  'Amendment 1 redefines plant P6 as the reversed beat with its first two blocks exchanged (broken_reversal_list).',
  {'what': 'method', 'name': 'plant P6 of LORENTZ-3'},
  BASE + 'Amendment 1, made after the pointwise tests (which it reports) and before any integral.' + NOBODY,
  [(A1, 30, 'P6 is the reversed beat with its first two blocks exchanged (`broken_reversal_list`);')], native='amendment 1, fix 2')
S('a1_p6_breaks', 'fact',
  'The redefined plant P6 breaks the mirrored-links image by 0.24 to 2.4 at the test points.',
  I('plant P6 of LORENTZ-3 as amended, against the mirrored-links reversal image'), W1,
  [(A1, 31, 'it breaks the mirrored-links image by `0.24` to `2.4` at the test points.')],
  numbers=[num('residual under P6, smallest', '0.24', 'absolute'), num('residual under P6, largest', '2.4', 'absolute')])
S('a1_p5_cannot', 'conclusion',
  'Plant P5 as staked cannot work: the Ward residual holds no photon sum, so it cannot convict the dropped Dn >= 1 photon terms.',
  I('plant P5 of LORENTZ-3 as staked'), BASE + 'Amendment 1 (2026-12-02); argued from the definition of the residual, no run cited.',
  [(A1, 32, '3. **P5.** The Ward residual holds no photon sum, so it cannot convict the dropped `Dn >= 1` terms.')])
S('a1_p5_rule', 'choice',
  'Amendment 1 rules that P5 convicts G1\'s companion instead: with the terms dropped, the integrated A on frame_list() must leave LORENTZ1\'s value.',
  {'what': 'method', 'name': 'plant P5 of LORENTZ-3'},
  BASE + 'Amendment 1, made after the pointwise tests (which it reports) and before any integral.' + NOBODY,
  [(A1, 33, 'P5 convicts G1\'s companion: with the terms dropped the integrand changes by `0.33` or more at'),
   (A1, 34, 'every test point, and the integrated `A` on `frame_list()` must leave LORENTZ1\'s value.')], native='amendment 1, fix 3')
S('a1_p5_pointwise', 'fact',
  'With the Dn >= 1 photon terms dropped (plant P5), the integrand changes by 0.33 or more at every test point.',
  I('plant P5 of LORENTZ-3 as amended, pointwise'), W1 + ' Test T14 runs on beat_list() at ten points.',
  [(A1, 33, 'with the terms dropped the integrand changes by `0.33` or more at'), (A1, 34, 'every test point')],
  numbers=[num('smallest change of the integrand under P5', '0.33', 'norm')])
S('a1_gauge_index', 'choice',
  'Amendment 1 rules that the gauge function c_m of the stake\'s section 3 is indexed by the block\'s position in time, not by its label.',
  {'what': 'method', 'name': 'the gauge convention of the frame-resolved Ward gate'},
  BASE + 'Amendment 1, made after the pointwise tests and before any integral.' + NOBODY,
  [(A1, 35, '4. **The gauge function\'s index.** `c_m` in section 3 is indexed by the block\'s position in time,'),
   (A1, 36, 'not by its label; only that makes the telescoped sum `c_2 U(k+q) - c_{-1} U(k)`.')], native='amendment 1, fix 4')

# ===== amendment 2 =====
frame16 = [RUNS + f'{q}_frame_mu{m}_t5.txt' for q in ('A', 'B0', 'B1', 'B2') for m in ('0.2', '0.1', '0.05', '0.025')]
S('a2_g1_holds', 'fact',
  'Amendment 2 reports that G1 holds: the sixteen single-frame pieces through the new path equal LORENTZ1\'s stored values, fifteen on all thirteen printed digits and one differing by 1e-14.',
  I('the LORENTZ-3 integral layer on the single frame against LORENTZ1\'s stored pieces'),
  W2 + 'Single frame (frame_list()), A and B_0, B_1, B_2 at mu = 0.2, 0.1, 0.05, 0.025, tolerance 1e-5, the first (slow) path. The intercepts 0.0775832 and per axis, and kappa = -3.063, which G1 also names, are not reported; the rerun of G1 through the corrected closed form that this amendment orders is not found yet (searched 2026-12-18: the four documents and lorentz3_runs/ on every branch).',
  [(A2, 9, '1. **G1 holds.** The sixteen single-frame pieces through the new path equal LORENTZ1\'s stored values:'),
   (A2, 10, 'fifteen on all thirteen printed digits, one differing by `1e-14` (`lorentz3_runs/*_frame_*`).')],
  runs=frame16,
  numbers=[num('pieces compared', 16, 'pieces'), num('pieces equal on all thirteen printed digits', 15, 'pieces', out_of=16),
           num('difference of the one other piece', '1e-14', 'absolute')])
S('a2_fast_path', 'fact',
  'The fast path gives A(0.2) = 0.1585553311486 on the single frame, the stored value, and equals the first path to 1.1e-15 at every test point (tests T16, T17).',
  I('the fast path of the LORENTZ-3 integral layer'),
  W2 + 'Single frame, mu = 0.2, tolerance 1e-5; each sub-step computed once per point, cubature on threads with a fixed order of summation.',
  [(A2, 12, 'threads with a fixed order of summation. It gives `A(0.2) = 0.1585553311486` on the single frame,'),
   (A2, 13, 'the stored value, and equals the first path to `1.1e-15` at every test point (T16, T17).')],
  runs=[RUNS + 'A_frame_mu0.2_t5_fast.txt', RUNS + 'A_frame_mu0.2_t5.txt'],
  numbers=[num('A at mu = 0.2, single frame, fast path', '0.1585553311486', 'per e^2'),
           num('fast path against first path, pointwise', '1.1e-15', 'absolute')])
S('a2_certificate_failed', 'fact',
  'On three equal frames taken as one beat (triple_list), the multi-frame closed form gave an integrand with an imaginary part of order 10 at real fugacity, where the single frame\'s is real to 1e-14 (test T19).',
  I('the first multi-frame closed form of the LORENTZ-3 loop'), W2 + 'Pointwise, triple_list(), real fugacity.',
  [(A2, 15, 'frame\'s walk. On it the multi-frame closed form gave an integrand with an imaginary part of'),
   (A2, 16, 'order `10` at real fugacity, where the single frame\'s is real to `1e-14` (T19).')],
  numbers=[num('imaginary part of the integrand on three equal frames, order of', 10, 'absolute'),
           num('imaginary part on the single frame', '1e-14', 'absolute')])
S('a2_artifacts', 'conclusion',
  'The first values computed on the beat with the faulty closed form, A of 2.05 at mu = 0.2 and 4.32 at mu = 0.1, are artifacts of the fault and are not readings.',
  R('the first A values computed on the beat'),
  W2 + 'The two logs of that first run, A_beat_mu0.2_t5.txt and A_beat_mu0.2_t5_fast.txt, were committed empty at 43a5b8cd and deleted at 277f542a; no file holds 2.05 or 4.32. Amendment 3 reports 1.945449 and 4.224020 at the same two mu through the corrected form.',
  [(A2, 16, 'The first values'), (A2, 17, 'computed on the beat with that form (`A` of `2.05` at `mu = 0.2` and `4.32` at `0.1`) are'),
   (A2, 18, 'artifacts of the same fault and are not readings.')], strength='open',
  numbers=[num('first A on the beat at mu = 0.2, not a reading', '2.05', 'per e^2'),
           num('first A on the beat at mu = 0.1, not a reading', '4.32', 'per e^2')])
S('a2_r4_differs', 'fact',
  'The first closed form differs from the time-domain reference by order one on every three-frame list (test R4).',
  I('the first multi-frame closed form of the LORENTZ-3 loop'), W2 + 'Pointwise against lorentz3_ref.rs.',
  [(A2, 23, '`1.2e-14` (R2). The first closed form differs from it by order one on every three-frame list (R4).')])
S('a2_two_faults', 'conclusion',
  'The first closed form had two faults: the same-beat term with the out-vertex later than the in-vertex is a particle line and was given to the hole, and a weight z^-delta was applied that the sum does not contain.',
  I('the first multi-frame closed form of the LORENTZ-3 loop'), W2 + 'Found by comparing the closed form with the time-domain reference.',
  [(A2, 24, 'Its two faults: the same-beat term with the out-vertex later than the in-vertex is a particle'),
   (A2, 25, 'line and was given to the hole; and a weight `z^-delta` was applied that the sum does not contain.')], strength='measured')
S('a2_g9_rule', 'choice',
  'Amendment 2 adds gate G9 (R1, R2 and R5 hold) and rules that the integrals are computed with a closed form that equals the time-domain reference to 1e-10 on every list, and with no other.',
  {'what': 'method', 'name': 'gate G9 of LORENTZ-3'},
  W2 + 'Added after the certificate failed and with R1 and R2 already read.' + NOBODY,
  [(A2, 29, 'The integrals are computed with a closed form that equals the reference to `1e-10` on every list'),
   (A2, 30, '(test R5, asserted), and with no other. G1 is rerun through it. Gate added, **G9**: R1, R2 and R5')], native='amendment 2')
S('a2_g9', 'fact',
  'The time-domain reference equals the single-frame code to 7.6e-16 (R1) and satisfies the aliasing identity for three equal frames to 1.2e-14 (R2); the closed form used equals the reference to 1e-10 on every list, asserted by test R5.',
  I('the time-domain reference lorentz3_ref.rs and the corrected closed form'),
  W2 + 'Pointwise. R2 is asserted where the frame\'s eigenphase is below pi/3. The amendment prints no value for R5; the message of the next commit, 10abf383 (2026-12-02T18:29:05-06:00), gives "R5: 1.5e-14 on every list".',
  [(A2, 21, 'equals the single-frame code to `7.6e-16` (R1) and satisfies the aliasing identity for three'),
   (A2, 23, '`1.2e-14` (R2).'), (A2, 29, 'The integrals are computed with a closed form that equals the reference to `1e-10` on every list'),
   (A2, 30, '(test R5, asserted)')],
  numbers=[num('R1, reference against the single-frame code', '7.6e-16', 'absolute'),
           num('R2, aliasing identity on three equal frames', '1.2e-14', 'absolute'),
           num('R5 bar, closed form against the reference', '1e-10', 'absolute')])
S('a2_rerun_owed', 'question',
  'What the pointwise readings of amendment 1 that used the first closed form on three-frame lists (T11 on the beat, T13, T14, T15) give when rerun with the corrected form. Not found yet.',
  R('the reruns amendment 2 orders'),
  W2 + 'Not found yet. Searched 2026-12-18: the stake, amendments 1 to 3 and lorentz3_runs/ over every branch (git log --all); amendment 3 gives no rerun value. LORENTZ3C_AMEND1.md reads the like gate CG7b on another photon. Issues, pull requests and saved sessions were not searched.',
  [(A2, 31, 'hold. The pointwise readings of amendment 1 that used the first closed form on three-frame lists'),
   (A2, 32, '(T11 on the beat, T13, T14, T15) are rerun with the corrected form before any integral is read.')])
S('a2_alias_identity_range', 'fact',
  'The aliasing identity holds where the frame\'s eigenphase at the internal momentum is below pi/3 and fails by order one above it; R2\'s unasserted point gives 2.4.',
  M('the aliasing identity between three equal frames and the single frame'), W2 + 'Pointwise, three equal frames.',
  [(A2, 36, 'The aliasing identity holds where the frame\'s eigenphase at the internal momentum is below `pi/3`,'),
   (A2, 37, 'and fails by order one above it (R2\'s unasserted point, `2.4`).')],
  numbers=[num('aliasing identity residual at the unasserted point', '2.4', 'absolute')])
S('a2_fill_differs', 'conclusion',
  'Sampling once every three frames folds the eigenphase by three, so above pi/3 the beat\'s lower band is the frame\'s upper band: the beat and the frame fill different states.',
  M('the filled states of a three-frame beat against those of its frame'), W2 + 'Three equal frames; argued from the failure of the aliasing identity above pi/3.',
  [(A2, 37, 'Sampling once every three frames'), (A2, 38, 'folds the eigenphase by three, so above `pi/3` the beat\'s lower band is the frame\'s upper band: the'),
   (A2, 39, 'beat and the frame fill different states.')])
S('a2_filling_rule', 'choice',
  'Amendment 2 rules that the run proceeds on the stake\'s filling, the lower band of the beat matrix at every k, unchanged, and that triple_list is not used as a certificate of the integrated A and B_j.',
  {'what': 'method', 'name': 'the filling LORENTZ-3 runs on'},
  W2 + NOBODY.strip(),
  [(A2, 41, 'The stake\'s section 3 fixes the filling for this run: the lower band of the beat matrix `U_P(k)`'),
   (A2, 43, 'defined everywhere else. The run proceeds on it, unchanged.'),
   (A2, 46, 'therefore does not use `triple_list` as a certificate of the integrated `A` and `B_j`; its')], native='amendment 2')
S('a2_campaign108', 'question',
  'Campaign 108, opened by amendment 2: on the cycled beat, what is the one-loop speed shift under the beat\'s lower band and under a filling carried frame by frame, and which of the two does the walk\'s own read select?',
  M('the vacuum of a three-frame beat'), W2 + 'Opened, not answered, in this amendment.',
  [(A2, 51, '**Campaign 108, the vacuum of a three-frame beat.** Deliverable: the two fillings stated and'),
   (A2, 52, 'compared on the cycled beat, the beat\'s lower band (this run) and a filling carried frame by frame;'),
   (A2, 53, 'the one-loop speed shift under each; and which of them the walk\'s own read selects.')])

# ===== amendment 3 =====
abeat = [RUNS + f'A_beat_mu{m}_t1e-3_fast.txt' for m in ('0.2', '0.1', '0.05', '0.025')]
S('a3_a_table', 'fact',
  'On the forward beat, A is 1.945449, 4.224020, 9.907283 and 23.451842 at mu = 0.2, 0.1, 0.05 and 0.025, with 121,284 to 121,712 boxes at the depth cap in each run.',
  M('A(mu) of the one-loop electron on beat P, arm F'), W3 + BEAT,
  [(A3, 14, '| 0.2 | 1.945449 | 0.389 | 121,284 |'), (A3, 15, '| 0.1 | 4.224020 | 0.422 | 121,380 |'),
   (A3, 16, '| 0.05 | 9.907283 | 0.495 | 121,536 |'), (A3, 17, '| 0.025 | 23.451842 | 0.586 | 121,712 |')],
  runs=abeat,
  numbers=[num('A at mu = 0.2', '1.945449', 'per e^2'), num('A at mu = 0.1', '4.224020', 'per e^2'),
           num('A at mu = 0.05', '9.907283', 'per e^2'), num('A at mu = 0.025', '23.451842', 'per e^2'),
           num('mu A at mu = 0.2', '0.389', 'per e^2'), num('mu A at mu = 0.1', '0.422', 'per e^2'),
           num('mu A at mu = 0.05', '0.495', 'per e^2'), num('mu A at mu = 0.025', '0.586', 'per e^2'),
           num('boxes at the depth cap, mu = 0.2', 121284, 'boxes'), num('boxes at the depth cap, mu = 0.1', 121380, 'boxes'),
           num('boxes at the depth cap, mu = 0.05', 121536, 'boxes'), num('boxes at the depth cap, mu = 0.025', 121712, 'boxes')])
S('a3_growth', 'fact',
  'A on the beat grows by a factor 12.05 while mu falls by 8; the single frame\'s A over the same range runs from 0.1586 to 0.1787.',
  M('A(mu) of the one-loop electron on beat P against the single frame'), W3 + BEAT + 'Single frame at tolerance 1e-5.',
  [(A3, 19, '`A` grows by `12.05` while `mu` falls by `8`. The single frame\'s `A` over the same range is `0.1586` to'),
   (A3, 20, '`0.1787`.')], runs=abeat + [RUNS + 'A_frame_mu0.2_t5.txt', RUNS + 'A_frame_mu0.025_t5.txt'],
  numbers=[num('growth of A from mu = 0.2 to 0.025', '12.05', 'ratio'), num('fall of mu', 8, 'ratio'),
           num('single frame A at mu = 0.2', '0.1586', 'per e^2'), num('single frame A at mu = 0.025', '0.1787', 'per e^2')])
S('a3_rev_same', 'fact',
  'The reversed beat gives the same A as the forward beat to nine digits: 1.945449081 at mu = 0.2 and 4.224019634 at mu = 0.1.',
  M('A(mu) on the reversed beat against the forward beat'), W3 + 'Reversed beat (beat_rev_list()), fast path, tolerance 1e-3, mu = 0.2 and 0.1 only. A alone; no B_j and no speed shift was read on either beat.',
  [(A3, 20, 'The reversed beat gives the same `A` to nine digits (`1.945449081`, `4.224019634`).')],
  runs=[RUNS + 'A_rev_mu0.2_t1e-3_fast.txt', RUNS + 'A_rev_mu0.1_t1e-3_fast.txt', RUNS + 'A_beat_mu0.2_t1e-3_fast.txt', RUNS + 'A_beat_mu0.1_t1e-3_fast.txt'],
  numbers=[num('A on the reversed beat at mu = 0.2', '1.945449081', 'per e^2'), num('A on the reversed beat at mu = 0.1', '4.224019634', 'per e^2'),
           num('digits of agreement', 9, 'digits')])
S('a3_subtraction_zero', 'fact',
  'The subtraction term (1/2) tr Sigma(1,0) is zero on the beat, so the whole of A (1 - Z) is the self-energy at rest just below the shell.',
  M('the subtraction term of A on beat P'), W3 + BEAT + 'No kept log holds Sigma at Z = 1; the SIG logs are at Z = exp(-3 mu).' + NOLOG,
  [(A3, 22, 'The subtraction term `(1/2) tr Sigma(1,0)` is zero, so the whole of `A (1 - Z)` is the self-energy at'),
   (A3, 23, 'rest just below the shell')])
S('a3_sigma_rest', 'fact',
  'The self-energy at rest just below the shell, (1/2) tr Sigma(Z,0), is 0.8778, 1.0948, 1.3800 and 1.6946 on the beat at mu = 0.2, 0.1, 0.05 and 0.025, rising as mu falls; on the single frame it is 0.0287, 0.0156, 0.0083 and 0.0044, falling with mu.',
  M('the one-loop self-energy at rest on beat P against the single frame'),
  W3 + BEAT + 'Beat at Z = exp(-3 mu), single frame at Z = exp(-mu), p = 0. The kept logs print the same values under the name tr.',
  [(A3, 23, '`(1/2) tr Sigma(Z,0) = 0.8778, 1.0948, 1.3800, 1.6946` at the four `mu`. On'),
   (A3, 24, 'the single frame the same quantity is `0.0287, 0.0156, 0.0083, 0.0044`, falling with `mu`.')],
  runs=[RUNS + f'SIG_{w}_mu{m}_t1e-3_fast.txt' for w in ('beat', 'frame') for m in ('0.2', '0.1', '0.05', '0.025')],
  numbers=[num(f'(1/2) tr Sigma(Z,0), {w}, mu = {m}', v, 'per e^2') for w, vs in (('beat', ('0.8778', '1.0948', '1.3800', '1.6946')), ('single frame', ('0.0287', '0.0156', '0.0083', '0.0044')))
           for m, v in zip(('0.2', '0.1', '0.05', '0.025'), vs)])
S('a3_alias_weight', 'fact',
  'The integrand\'s mean on the aliased surface is 8.750 at mu = 0.2 and 16.951 at mu = 0.1, against zone means of 1.564 and 2.092: the surface peak doubles as mu halves.',
  M('the weight of the loop integrand on the aliased surface omega_P(-l) + 3 w(l) = 0 mod 2 pi'),
  W3 + 'Forward beat, mu = 0.2 and 0.1, 480 surface points in each log.',
  [(A3, 27, 'The instrument\'s weight on it: the integrand\'s mean on the surface'),
   (A3, 28, 'is `8.750` at `mu = 0.2` and `16.951` at `mu = 0.1`, against zone means `1.564` and `2.092`. The surface'),
   (A3, 29, 'peak doubles as `mu` halves.')], runs=[RUNS + 'ALIAS_beat_mu0.2.txt', RUNS + 'ALIAS_beat_mu0.1.txt'],
  numbers=[num('surface mean at mu = 0.2', '8.750', 'norm'), num('surface mean at mu = 0.1', '16.951', 'norm'),
           num('zone mean at mu = 0.2', '1.564', 'norm'), num('zone mean at mu = 0.1', '2.092', 'norm')])
S('a3_b1', 'conclusion',
  'Amendment 3 concludes that arm F on the beat is the staked branch B1, no reading, because A carries a 1/mu term.',
  R('the branch of LORENTZ-3, arm F'),
  W3 + BEAT + 'Read from four values of A, with about 121,000 boxes at the depth cap in each; no fit and no 1/mu coefficient is reported, and mu A rises from 0.389 to 0.586 over the range.',
  [(A3, 7, '## Arm F on the beat is branch B1: `A` carries a `1/mu` term'),
   (A3, 31, 'By the stake\'s rule ("a `1/mu` term in `A` is B1") arm F gives **B1: no reading**.')],
  strength='measured', rests=['a3_a_table'], native='B1')
S('no_speed_read', 'fact',
  'No speed shift on the beat is read from this run.',
  R('what LORENTZ-3 read on the beat'),
  W3 + 'On the beat the kept logs hold A at tolerance 1e-3 on four mu (forward) and two mu (reversed), the self-energy at rest and the aliased-surface weight, and nothing else. Not found on any branch (searched 2026-12-18 by git log --all over lorentz3_runs/, LORENTZ3_RESULTS.md and SUMMARY.txt): B_j on the beat, any beat piece at 1e-5 or 3e-6, delta_f,j, D_P, the fits, the noise floor N, the node shift d, the ball reports, the integrated gates, the integrated plants, the branches n = 1, 2, the polarisation R2 and kappa_gamma, the results file and the summary the stake names. Issues, pull requests and saved sessions were not searched.',
  [(A3, 31, 'No speed shift on'), (A3, 32, 'the beat is read from this run.')])
S('a3_cause', 'conclusion',
  'The report attributes the 1/mu term to the aliased channel the stake named before the run, the surface omega_P(-l) + 3 w(l) = 0 mod 2 pi.',
  M('the cause of the 1/mu term in A on beat P'), W3 + 'Rests on the surface weight at two mu and on the three-equal-frames diagnostic.',
  [(A3, 26, 'The stake named the cause before the run (section 3, "Aliased channel"): the surface'),
   (A3, 27, '`omega_P(-l) + 3 w(l) = 0 mod 2 pi`.')], rests=['a3_alias_weight'])
S('a3_triple_fails', 'fact',
  'With the stake\'s filling, three equal frames taken as one beat fail as the beat does: the runs do not finish inside their time limit at tolerance 1e-3.',
  I('the three-equal-frames certificate under the stake\'s filling'), W3 + 'triple_list(), lower band of the beat matrix filled, tolerance 1e-3. The time limit is not stated.' + NOLOG,
  [(A3, 36, '`triple_list()` is three copies of the single frame. With the stake\'s filling it fails as the beat'),
   (A3, 37, 'does (the runs do not finish inside their time limit at tolerance `1e-3`).')])
tri = ('0.1491499', '0.1589996', '0.1684262', '0.1774216')
sf = ('0.1585553', '0.1639787', '0.1707919', '0.1786648')
df = ('0.0094', '0.0050', '0.0024', '0.0012')
mus = ('0.2', '0.1', '0.05', '0.025')
S('a3_triple_frame_fill', 'fact',
  'With the diagnostic switch LORENTZ3_FILL=frame, three equal frames give A = 0.1491499, 0.1589996, 0.1684262 and 0.1774216 at mu = 0.2, 0.1, 0.05 and 0.025, below the single frame\'s A by 0.0094, 0.0050, 0.0024 and 0.0012.',
  I('the three-equal-frames certificate under the frame-referred filling'),
  W3 + 'triple_list() with LORENTZ3_FILL=frame, which fills at each k the beat eigenvector closer to each frame\'s own lower band; a diagnostic, not an arm of the stake. The tolerance of these runs is not stated.' + NOLOG + ' The single frame\'s four values are in kept logs.',
  [(A3, 43, '| 0.2 | 0.1491499 | 0.1585553 | 0.0094 |'), (A3, 44, '| 0.1 | 0.1589996 | 0.1639787 | 0.0050 |'),
   (A3, 45, '| 0.05 | 0.1684262 | 0.1707919 | 0.0024 |'), (A3, 46, '| 0.025 | 0.1774216 | 0.1786648 | 0.0012 |')],
  runs=[RUNS + f'A_frame_mu{m}_t5.txt' for m in mus],
  numbers=[num(f'A, three equal frames, mu = {m}', v, 'per e^2') for m, v in zip(mus, tri)] +
          [num(f'A, single frame, mu = {m}', v, 'per e^2') for m, v in zip(mus, sf)] +
          [num(f'difference, mu = {m}', v, 'per e^2') for m, v in zip(mus, df)])
S('a3_triple_sigma', 'fact',
  'Under the frame-referred filling on three equal frames the difference from the single frame halves with mu, no box reaches the depth cap, and (1/2) tr Sigma(Z,0) falls with mu: 0.0673, 0.0412, 0.0234 against the single frame\'s 0.0287, 0.0156, 0.0083, ratios 2.34, 2.64, 2.81.',
  I('the three-equal-frames certificate under the frame-referred filling'),
  W3 + 'triple_list() with LORENTZ3_FILL=frame, mu = 0.2, 0.1, 0.05. The report says the ratio is three "in the limit"; the three ratios read are 2.34 to 2.81.' + NOLOG,
  [(A3, 48, 'The difference halves with `mu`, no box reaches the depth cap, and `(1/2) tr Sigma(Z,0)` falls with `mu`'),
   (A3, 49, 'at three times the single frame\'s value in the limit (`0.0673, 0.0412, 0.0234` against'),
   (A3, 50, '`0.0287, 0.0156, 0.0083`: ratios `2.34, 2.64, 2.81`).')],
  numbers=[num(f'(1/2) tr Sigma(Z,0), three equal frames, mu = {m}', v, 'per e^2') for m, v in zip(mus, ('0.0673', '0.0412', '0.0234'))] +
          [num(f'ratio to the single frame, mu = {m}', v, 'ratio') for m, v in zip(mus, ('2.34', '2.64', '2.81'))])
S('a3_band_swap', 'fact',
  'On three equal frames the beat matrix\'s lower band is the frame\'s upper band over 0.822 of the zone, where 3 Omega_f lies between pi and 2 pi.',
  M('the bands of three equal frames taken as one beat'), W3 + 'triple_list(). The grid behind 0.822 is not stated.' + NOLOG,
  [(A3, 50, 'On three equal frames the beat matrix\'s lower band'),
   (A3, 51, 'is the frame\'s upper band over `0.822` of the zone (where `3 Omega_f` lies between `pi` and `2 pi`), and')],
  numbers=[num('share of the zone where the bands are swapped', '0.822', 'fraction')])
S('a3_layer_right', 'conclusion',
  'The report concludes that the integral layer is right, since three equal frames return the single frame under the frame\'s own filling.',
  I('the corrected LORENTZ-3 integral layer'),
  W3 + 'Rests on the three-equal-frames diagnostic: A differs from the single frame\'s by 0.0094 at mu = 0.2 down to 0.0012 at mu = 0.025, halving with mu; no limit was fitted.',
  [(A3, 39, 'band, it returns the single frame:'), (A3, 55, 'So the integral layer is right')], rests=['a3_triple_frame_fill'])
S('a3_channel_artifact', 'conclusion',
  'The report concludes that on equal frames the aliased channel is an artifact of the filling: filling the beat\'s lower band opens it, and with the frame\'s own states filled its weight cancels between the three frames.',
  M('the aliased channel on three equal frames'), W3 + 'Three equal frames only; the report says the cycled beat has no such filling.',
  [(A3, 52, 'filling it opens the aliased channel there. With the frame\'s own states filled the channel\'s weight'),
   (A3, 53, 'cancels between the three frames.'), (A3, 55, 'on equal frames the aliased channel is an artifact of the filling.')],
  rests=['a3_triple_frame_fill', 'a3_triple_fails'])
S('a3_fill_score', 'fact',
  'On the cycled beat, on a 160^3 grid, the frame-referred score lies within 0.25 of one half over 0.808 of the zone.',
  M('how near the beat\'s eigenvectors are to any frame\'s band on beat P'), W3 + 'Example lorentz3_fill, cycled beat, 160^3 grid.' + NOLOG,
  [(A3, 59, '`lorentz3_fill` on a `160^3` grid: on the cycled beat the frame-referred score lies within `0.25` of'),
   (A3, 60, 'one half over `0.808` of the zone.')],
  numbers=[num('grid points per axis', 160, 'points'), num('share of the zone with the score within 0.25 of one half', '0.808', 'fraction'),
           num('band about one half', '0.25', 'score')])
S('a3_no_shared_vacuum', 'conclusion',
  'On the cycled beat the frames do not share a vacuum: the three frames have the same spectrum and different eigenvectors, do not commute, and no state is every frame\'s lower band.',
  M('the vacuum of the cycled beat'), W3 + 'Cycled beat; drawn from the lorentz3_fill score.',
  [(A3, 57, '## On the cycled beat the frames do not share a vacuum'),
   (A3, 60, 'The beat\'s eigenvectors are not near any frame\'s band there: the'),
   (A3, 61, 'three frames, each with the same spectrum and different eigenvectors, do not commute, and no state is'),
   (A3, 62, 'every frame\'s lower band.')], rests=['a3_fill_score'])
S('a3_switch_not_arm', 'fact',
  'The frame-referred switch has no clean meaning on the cycled beat: its runs there do not finish, and it is not an arm.',
  I('the diagnostic switch LORENTZ3_FILL=frame on the cycled beat'), W3 + 'Cycled beat with LORENTZ3_FILL=frame.' + NOLOG,
  [(A3, 62, 'The frame-referred switch has no clean meaning on the cycled beat (its runs'),
   (A3, 63, 'do not finish), and it is not an arm.')])
S('a3_bands_meet', 'fact',
  'The beat\'s two bands meet at quasi-energy pi at isolated points, on an axis at k = pi/3, where the three frames commute.',
  M('where the two bands of beat P meet'), W3 + 'Cycled beat, free walk.' + NOLOG,
  [(A3, 63, 'The beat\'s two bands meet at quasi-energy `pi` at isolated points'),
   (A3, 64, '(on an axis at `k = pi/3`, where the three frames commute).')])
S('a3_channel_reading', 'conclusion',
  'The report reads the channel as a trade of one whole beat of quasi-energy between the electron and a photon that keeps the frame clock, at photon momenta of order one per cell.',
  M('the aliased channel on beat P'), W3 + 'An interpretation; no run is cited for it beyond the surface weight.',
  [(A3, 68, 'The channel is a trade of'),
   (A3, 69, 'one whole beat of quasi-energy between the electron and a photon that keeps the frame clock, at photon'),
   (A3, 70, 'momenta of order one per cell.')])
S('a3_open', 'question',
  'The electron\'s speed on the cycled beat at one loop has no reading in arm F. Which pairing of electron vacuum and photon clock closes the channel on the cycled beat, as the frame filling closes it on equal frames?',
  M('the one-loop electron speed on the cycled beat'), W3 + 'Left to campaign 108; the stake\'s arm B is named as its first run.',
  [(A3, 68, 'The electron\'s speed on the cycled beat at one loop has no reading in arm F.'),
   (A3, 70, 'Campaign 108 asks which pairing of electron vacuum and photon clock'),
   (A3, 71, 'closes it on the cycled beat as the frame filling closes it on equal frames.')])
S('a3_armb_period', 'fact',
  'On the cycled beat the arm-B photon phase w_P(l) = 2 omega_P(l/2) has period 4 pi in each l_j, not 2 pi: a 2 pi shift moves cos w_P by up to 0.96.',
  M('the arm-B photon phase of LORENTZ-3 on beat P'),
  W3 + 'Example lorentz3_armb_probe, at its probe points (three, by the first wording of 2026-12-02T19:11:04-06:00, which did not give the period; "period 4 pi" is first on record at 302dfdca).' + NOLOG,
  [(A3, 77, 'this has period `4 pi` in each `l_j`, not `2 pi` (`lorentz3_armb_probe`: a `2 pi` shift moves `cos w_P`'),
   (A3, 78, 'by up to `0.96`)')],
  numbers=[num('largest move of cos w_P under a 2 pi shift', '0.96', 'absolute')])
S('a3_armb_not_run', 'fact',
  'Arm B was not graded and is not run: over the stake\'s zone [-pi, pi]^3 it depends on where the zone is cut.',
  R('arm B of LORENTZ-3'),
  W3 + 'The first wording of this paragraph (1e5af316, 2026-12-02T19:11:04-06:00) was headed "Arm B cannot be run as written" and said "Arm B is reported as not runnable"; the wording quoted is 302dfdca\'s.',
  [(A3, 78, 'so over the stake\'s zone `[-pi, pi]^3` arm B depends on where the zone is cut. Arm B'),
   (A3, 79, 'was not graded and is not run here.')])
S('a3_armb_denominator', 'fact',
  'The stake\'s sentence that arm B\'s denominator vanishes on a surface is corrected: sin(omega_P(l/2)) is below 0.05 on 0.0006 of the zone, at isolated points.',
  M('the zeros of the arm-B photon denominator on beat P'), W3 + 'The grid behind 0.0006 is not stated.' + NOLOG,
  [(A3, 79, 'The stake\'s sentence that its denominator vanishes on a surface is'),
   (A3, 80, 'corrected: `sin(omega_P(l/2)) < 0.05` on `0.0006` of the zone, at isolated points.')],
  numbers=[num('share of the zone with sin(omega_P(l/2)) < 0.05', '0.0006', 'fraction'), num('threshold', '0.05', 'absolute')])
S('a3_integrand_4pi', 'fact',
  'Arm F\'s loop integrand, and LORENTZ1\'s, repeat on 4 pi and not on 2 pi: on the single frame a 2 pi shift changes the integrand by 0.11 to 0.30 pointwise, a 4 pi shift by 3e-15.',
  M('the period of the one-loop integrand in the photon momentum'), W3 + 'Pointwise, single frame; the half-cell hops carry the photon momentum through a quarter turn per 2 pi.' + NOLOG,
  [(A3, 82, 'The same check on the loop integrand itself found that arm F\'s integrand, and LORENTZ1\'s, repeat on'),
   (A3, 83, '`4 pi` and not on `2 pi`: the half-cell hops carry the photon momentum through a quarter turn per `2 pi`'),
   (A3, 84, '(pointwise difference `0.11` to `0.30` on the single frame at a `2 pi` shift, `3e-15` at `4 pi`).')],
  numbers=[num('pointwise difference at a 2 pi shift, smallest', '0.11', 'absolute'), num('pointwise difference at a 2 pi shift, largest', '0.30', 'absolute'),
           num('pointwise difference at a 4 pi shift', '3e-15', 'absolute')])
S('a3_image_mean', 'fact',
  'The mean of the integrand over its eight 2 pi images repeats on 2 pi to 1e-14, on the frame and on the beat.',
  M('the eight-image mean of the one-loop integrand'), W3 + 'Pointwise, single frame and beat.' + NOLOG,
  [(A3, 85, 'The mean of the integrand over its eight `2 pi`'), (A3, 86, 'images repeats on `2 pi` to `1e-14` on the frame and on the beat.')],
  numbers=[num('period residual of the eight-image mean', '1e-14', 'absolute'), num('images', 8, 'images')])
S('a3_b1_not_cut', 'conclusion',
  'The report concludes that arm F\'s B1 does not rest on where the zone is cut, because the aliased surface lies inside any zone.',
  R('the branch of LORENTZ-3, arm F'), W3 + 'Argued; no run on another cut of the zone is cited.',
  [(A3, 87, 'Arm F\'s B1 does not rest on the cut: the aliased surface lies inside any zone.')], rests=['a3_b1_ruling'])
S('owed', 'question',
  'What the electron\'s one-loop speed shift D_P on the beat is, and what the staked pieces never run read: B_j, the fits and N, the integrated gates G2 to G6, the plants, the reversed-beat odd part and node shift, the branches n = 1, 2, arm B, and the beat\'s kappa_gamma. Not found yet.',
  R('what LORENTZ-3 leaves owed'),
  W3 + 'Not found yet. The stake names a results file LORENTZ3_RESULTS.md and a summary lorentz3_runs/SUMMARY.txt; neither is on any branch (searched 2026-12-18 by git log --all over 680 refs). The result is written inside amendment 3. CAMPAIGNS.md entry 108 carries the question forward. Issues, pull requests and saved sessions were not searched.',
  [(A3, 31, 'No speed shift on'), (A3, 32, 'the beat is read from this run.'),
   (A3, 68, 'The electron\'s speed on the cycled beat at one loop has no reading in arm F.')])

# ===== written after the second reader's objections, 2026-12-18. The statements they correct are kept above, unchanged. =====
SEARCH = 'searched 2026-12-18: the four LORENTZ3 documents and lorentz3_runs/ on every branch by git log --all; issues, pull requests and saved sessions were not searched'
sigbeat = [RUNS + f'SIG_beat_mu{m}_t1e-3_fast.txt' for m in mus]
arev = [RUNS + 'A_rev_mu0.2_t1e-3_fast.txt', RUNS + 'A_rev_mu0.1_t1e-3_fast.txt']
import re
SIGQ, SIGN, sre, sim, caps = [], [], [], [], []
for m, p in zip(mus, sigbeat):
    line = LINES[p][0]
    q = re.search(r's0=\S+ s1=\S+ s2=\S+', line).group(0)
    SIGQ.append((p, 1, q))
    for j, (a, b) in enumerate(re.findall(r's\d=([-0-9.e]+),([-0-9.e]+)', q)):
        SIGN += [num(f's{j} of Sigma(Z,0), real part, mu = {m}', a, 'per e^2'), num(f's{j} of Sigma(Z,0), imaginary part, mu = {m}', b, 'per e^2')]
        sre.append(abs(float(a))); sim.append(abs(float(b)))
    caps.append(int(re.search(r'capped=(\d+)', line).group(1)))
assert len(SIGN) == 24 and 2.4e-22 < max(sre) < 2.5e-22 and 7.5e-16 < max(sim) < 7.6e-16 and (min(caps), max(caps)) == (532, 948), (max(sre), max(sim), caps)
S('sig_beat_projections', 'fact',
  'The four kept SIG logs of the forward beat print, beside the trace, the s0, s1 and s2 components of Sigma(Z,0) at p = 0: at mu = 0.2, 0.1, 0.05 and 0.025 their real parts are at most 2.5e-22 in size and their imaginary parts at most 7.6e-16.',
  M('the s_j components of the one-loop self-energy at rest on beat P'),
  W3 + BEAT + 'Z = exp(-3 mu), p = 0, 532 to 948 boxes at the depth cap. Read from the kept logs, which amendment 3 names as its records; the amendment prints only the trace from them (0.8778 to 1.6946) and does not cite these components. The stake\'s section 4 builds the node shift from them, p*_j = -i (1/2) tr(s_j Sigma(Z, 0)) / 3 at mu -> 0 by the four-term fit; the log does not say whether its s_j carries the factor 1/2. No fit of them, no d, and no SIG log of the reversed beat was found (' + SEARCH + ').',
  SIGQ + [(A3, 5, 'Records: `lorentz3_runs/`.'), (STAKE, 166, '- the position shift of the origin node: `p*_j = -i (1/2) tr(s_j Sigma(Z, 0)) / 3` at `mu -> 0`')],
  runs=sigbeat, numbers=SIGN, native='kept logs SIG_beat_mu*_t1e-3_fast.txt')
for p, v in zip(arev, ('123668', '123764')):
    assert f'capped={v}' in LINES[p][0]
S('rev_capped', 'fact',
  'The two kept logs of A on the reversed beat show 123,668 boxes at the depth cap at mu = 0.2 and 123,764 at mu = 0.1; the forward beat has 121,284 and 121,380 at the same two mu.',
  I('the cubature of A on the reversed beat against the forward beat'),
  W3 + 'Reversed beat (beat_rev_list()) and forward beat, fast path, tolerance 1e-3, mu = 0.2 and 0.1. Read from the kept logs; amendment 3 gives the cap counts of the forward beat only, and says the reversed beat gives the same A to nine digits.',
  [(arev[0], 1, 'capped=123668'), (arev[1], 1, 'capped=123764'), (A3, 14, '| 0.2 | 1.945449 | 0.389 | 121,284 |'), (A3, 15, '| 0.1 | 4.224020 | 0.422 | 121,380 |')],
  runs=arev + abeat[:2],
  numbers=[num('boxes at the depth cap, reversed beat, mu = 0.2', 123668, 'boxes'), num('boxes at the depth cap, reversed beat, mu = 0.1', 123764, 'boxes'),
           num('boxes at the depth cap, forward beat, mu = 0.2', 121284, 'boxes'), num('boxes at the depth cap, forward beat, mu = 0.1', 121380, 'boxes')],
  native='kept logs A_rev_mu*_t1e-3_fast.txt')
tol3 = abeat + arev + sigbeat
for p in tol3:
    assert 'tol=1e-3' in LINES[p][0], p
S('a3_tolerance', 'fact',
  'The integrals on the beat that amendment 3 reports were run at cubature tolerance 1e-3. The stake set the two cubature orders at 1e-5 and 3e-6.',
  I('the cubature tolerance of the LORENTZ-3 beat integrals'),
  W3 + 'Forward beat A at four mu, reversed beat A at two mu, Sigma at rest on the forward beat at four mu: each of these ten kept logs says tol=1e-3. The amendment states the tolerance and does not say why it differs from the stake\'s. The sixteen single-frame pieces were run at 1e-5. No piece at 3e-6, and no beat piece at 1e-5, was found (' + SEARCH + ').',
  [(A3, 9, 'Forward beat, arm F, principal branch, the stake\'s filling (lower band of the beat matrix), fast path,'), (A3, 10, 'tolerance `1e-3`:'),
   (STAKE, 184, 'with the two cubature orders `1e-5` and `3e-6`')],
  runs=tol3, numbers=[num('tolerance of the beat integrals', '1e-3', 'absolute per e^2'), num('staked cubature order, coarse', '1e-5', 'absolute per e^2'),
                      num('staked cubature order, fine', '3e-6', 'absolute per e^2')])
S('a3_records_where', 'fact',
  'The result of LORENTZ-3 on the beat is written in amendment 3, which names lorentz3_runs/ as its records.',
  R('where the result of LORENTZ-3 is kept'),
  W3 + 'The stake names a results file conformance/unify/LORENTZ3_RESULTS.md and a summary lorentz3_runs/SUMMARY.txt written by a summariser analyse_lorentz3; neither is on any branch (searched 2026-12-18 by git log --all over 680 refs). lorentz3_runs/ on origin/main holds 33 files: sixteen single-frame pieces at 1e-5 and one fast-path copy, four A and four SIG logs of the forward beat and two A logs of the reversed beat at 1e-3, four SIG logs of the single frame at 1e-3, and two ALIAS logs. None is at 3e-6, and no T2_, out_A_, ball_, branch_n or P1_ to P6_ piece is among them.',
  [(A3, 3, 'This amendment records what the corrected integral'), (A3, 4, 'layer returns on the beat, which staked branch that is, and the diagnostic that pins the cause.'),
   (A3, 5, 'Records: `lorentz3_runs/`.'), (STAKE, 336, 'A summariser `analyse_lorentz3` writes `lorentz3_runs/SUMMARY.txt`')])
S('a3_one_over_mu', 'conclusion',
  'Amendment 3 concludes that A on the forward beat carries a 1/mu term.',
  M('A(mu) of the one-loop electron on beat P, arm F'),
  W3 + BEAT + 'Drawn from four values of A, with about 121,000 boxes at the depth cap in each: A grows 12.05 times while mu falls 8 times. No fit and no 1/mu coefficient is reported, and mu A is not level (0.389 to 0.586). The diagnostic the stake set, the 1/mu term added to the reported fits of A at tolerances 1e-5 and 3e-6, was not found (' + SEARCH + ').',
  [(A3, 7, '`A` carries a `1/mu` term')], strength='open', rests=['a3_a_table'])
S('a3_b1_ruling', 'choice',
  'Amendment 3 rules that, by the stake\'s rule that a 1/mu term in A is B1, arm F on the beat gives branch B1: no reading.',
  R('the branch of LORENTZ-3, arm F'),
  W3 + BEAT + 'Ruled in amendment 3 on 2026-12-02.' + NOBODY + ' The ruling applies the stake\'s rule to the amendment\'s conclusion that A carries a 1/mu term, which was drawn from the growth of four values and not from a fitted coefficient.',
  [(A3, 7, '## Arm F on the beat is branch B1'), (A3, 31, 'By the stake\'s rule ("a `1/mu` term in `A` is B1") arm F gives **B1: no reading**.')],
  rests=['a3_one_over_mu'], native='B1')
S('no_speed_read_2', 'fact',
  'No speed shift on the beat is read from this run.',
  R('what LORENTZ-3 read on the beat'),
  W3 + 'On the beat the kept logs hold A at tolerance 1e-3 on four mu (forward) and two mu (reversed); the SIG logs of the forward beat at four mu, which print the self-energy at rest and the s0, s1, s2 components of Sigma(Z,0) at p = 0, the input of the stake\'s node shift, unfitted; and the aliased-surface weight at two mu. Not found on any branch (searched 2026-12-18 by git log --all over lorentz3_runs/, LORENTZ3_RESULTS.md and SUMMARY.txt): B_j on the beat, any beat piece at 1e-5 or 3e-6, delta_f,j, D_P, the fits, the noise floor N, the fitted node shift d on either beat, any SIG log of the reversed beat, the ball reports, the integrated gates, the integrated plants, the branches n = 1, 2, the polarisation R2 and kappa_gamma, the results file and the summary the stake names. Issues, pull requests and saved sessions were not searched.',
  [(A3, 31, 'No speed shift on'), (A3, 32, 'the beat is read from this run.')])
S('a3_switch_unfinished', 'fact',
  'With the frame-referred switch, the runs on the cycled beat do not finish.',
  I('the diagnostic switch LORENTZ3_FILL=frame on the cycled beat'), W3 + 'Cycled beat with LORENTZ3_FILL=frame. The time limit and the tolerance are not stated.' + NOLOG,
  [(A3, 62, '(its runs'), (A3, 63, 'do not finish)')])
S('a3_switch_ruling', 'choice',
  'Amendment 3 rules that the frame-referred switch has no clean meaning on the cycled beat and is not an arm of the stake.',
  {'what': 'method', 'name': 'the standing of the switch LORENTZ3_FILL=frame in LORENTZ-3'},
  W3 + 'Ruled in amendment 3 on 2026-12-02.' + NOBODY + ' The amendment gives beside it that the switch\'s runs on the cycled beat do not finish, and that no state is every frame\'s lower band there.',
  [(A3, 4, 'It adds'), (A3, 5, 'no arm to the stake.'), (A3, 62, 'The frame-referred switch has no clean meaning on the cycled beat'), (A3, 63, 'and it is not an arm.')],
  native='amendment 3')
S('a3_armb_cut', 'conclusion',
  'Amendment 3 concludes that over the stake\'s zone [-pi, pi]^3 arm B depends on where the zone is cut.',
  M('arm B of LORENTZ-3 over the stake\'s zone'),
  W3 + 'Argued from the 4 pi period of the arm-B photon phase; no run of arm B on two cuts of the zone is cited.',
  [(A3, 78, 'so over the stake\'s zone `[-pi, pi]^3` arm B depends on where the zone is cut.')], strength='open', rests=['a3_armb_period'])
S('a3_armb_decision', 'choice',
  'Amendment 3 does not run arm B in this run, and notes that the stake did not grade it.',
  {'what': 'method', 'name': 'whether arm B of LORENTZ-3 is run'},
  W3 + 'Decided in amendment 3 on 2026-12-02.' + NOBODY + ' The first wording of this paragraph (1e5af316, 2026-12-02T19:11:04-06:00) was headed "Arm B cannot be run as written" and said "Arm B is reported as not runnable"; the wording quoted is 302dfdca\'s. The stake had said arm B is reported with arm F.',
  [(A3, 78, 'Arm B'), (A3, 79, 'was not graded and is not run here.'), (STAKE, 91, 'Arm B is reported with arm F; it is not graded.')],
  native='amendment 3')
S('a1_alias_reading', 'conclusion',
  'Amendment 1 reads the aliased surface as showing no growth in the integrand at mu = 0.05.',
  M('the loop integrand on the aliased surface of beat P'),
  W1 + ' One regulator, mu = 0.05, and two points on one direction (T15: 3.51 at the crossing, 3.22 beside it); no second mu was read. T15 is among the readings amendment 2 orders rerun. Amendment 3 later reports the surface mean doubling as mu halves.',
  [(A1, 38, 'The aliased surface shows no growth in the integrand at `mu = 0.05`')], strength='open', rests=['a1_alias_pointwise'])
S('a1_alias_diag_stays', 'choice',
  'Amendment 1 rules that the 1/mu diagnostic of A stays as staked.',
  {'what': 'method', 'name': 'the 1/mu diagnostic of A in LORENTZ-3'},
  BASE + 'Amendment 1, made after the pointwise tests and before any integral.' + NOBODY,
  [(A1, 38, 'the `1/mu` diagnostic of `A`'), (A1, 39, 'stays as staked.')], native='amendment 1')
S('owed_2', 'question',
  'What the electron\'s one-loop speed shift D_P on the beat is, and what the staked pieces never run read: B_j, the fits and N, the integrated gates G2 to G6, the plants, the reversed-beat odd part, the fitted node shift, the branches n = 1, 2, arm B, and the beat\'s kappa_gamma. Not found yet.',
  R('what LORENTZ-3 leaves owed'),
  W3 + 'Not found yet. The stake names a results file LORENTZ3_RESULTS.md and a summary lorentz3_runs/SUMMARY.txt; neither is on any branch (searched 2026-12-18 by git log --all over 680 refs). The result is written inside amendment 3. For the node shift the kept SIG logs hold its raw input on the forward beat, the s0, s1, s2 components of Sigma(Z,0) at four mu at tolerance 1e-3; no fit of them, no d and no reversed-beat value is on record. Also owed: the reruns amendment 2 orders (T11 on the beat, T13, T14, T15, and G1 through the corrected form), and the 1/mu coefficient of A from the staked fits. CAMPAIGNS.md entry 108 carries the question forward. Issues, pull requests and saved sessions were not searched.',
  [(A3, 31, 'No speed shift on'), (A3, 32, 'the beat is read from this run.'),
   (A3, 68, 'The electron\'s speed on the cycled beat at one loop has no reading in arm F.')])

IDS = {r['id'] for r in RECS}

# ---------- comparisons ----------
T = {'stake': '2026-12-02T16:06:08-06:00', 'a1': '2026-12-02T16:19:55-06:00', 'g1': '2026-12-02T18:25:09-06:00',
     'a2': '2026-12-02T18:26:44-06:00', 'a3': '2026-12-02T19:09:28-06:00'}
C_A1 = 'ddd84329f6c360cb6078978a040c32412cfb025f'
C_G1 = '43a5b8cd74ca635bdb8e38cb3451e704855b92d4'
C_A2 = 'd26d88b3a334abe077ec5285e6c16c1fff161660'
C_A3 = '277f542a240a839818d8b5c0af2df8e3dc9ed8c9'
SEAL_STAKE = place(STAKE, f'the rule on record at {T["stake"]}; this commit is an ancestor of every commit below on the one line of history that holds these files (481 of 680 refs hold it; the others hold neither rule nor result)', FREEZE)


def before(result_commit, path, what):
    return [SEAL_STAKE, place(path, what, result_commit)]


def CMP(sid, clause_id, clause, expected, at, state, sealed='before', sealed_by=None, match=None, effect=None, verdict=None,
        why=None, finished=None, stake_ref=None):
    assert f'{X}.{sid}' in IDS, sid
    d = {'spec': 'ciris/study/0', 'type': 'comparison', 'id': f'{X}.{sid}.vs.{clause_id}', 'author': AUTHOR,
         'statement': {'record': f'{X}.{sid}'}, 'stake': stake_ref or place(STAKE, at, FREEZE), 'clause': clause, 'expected': expected,
         'chance': {'missing': 'the stake gives none'}, 'sealed': sealed, 'sealed_by': sealed_by,
         'runs': {'planned': 1, 'finished': (1 if state == 'scored' else 0) if finished is None else finished}, 'state': state}
    for k, v in (('match', match), ('effect', effect), ('verdict', verdict), ('why', why)):
        if v:
            d[k] = v
    RECS.append(d)


UNK = [place(STAKE, f'the rule on record at {T["stake"]}; no result is on any branch, so the order of rule and result cannot be shown yet', FREEZE)]
NR = 'No result for this rule was found on any branch on 2026-12-18: amendment 3 took branch B1 on A alone and the remaining staked pieces were not run. '

CMP('a2_g1_holds', 'g1', 'G1, the single frame through the new path',
    'frame_list() through the integral layer, arm F, reproduces LORENTZ1\'s stored pieces A, B_0, B_1, B_2 at the four mu to 1e-7, and the intercepts 0.0775832 (axis mean) and 0.0708, 0.0896, 0.0723 (per axis) to 1e-6, and kappa = -3.063. No new integral is quoted before this passes.',
    'section 5, G1', 'unfinished', sealed_by=before(C_G1, RUNS + 'A_frame_mu0.2_t5.txt', f'the sixteen single-frame logs, first committed {T["g1"]}; the report of them is amendment 2, {T["a2"]}'),
    why='Only the pieces part of the rule is reported: the report says G1 holds and gives sixteen of sixteen pieces within 1e-14 of the stored values, against a bar of 1e-7. The intercepts 0.0775832 and per axis, and kappa = -3.063, which the rule also names, are not reported through the new path. Amendment 2 also says "G1 is rerun through" the corrected closed form, and no record of that rerun was found (' + SEARCH + '). No statement of the report gives the rule\'s whole result, so it is not scored.')
CMP('a1_g2_frame_resolved', 'g2', 'G2, Ward',
    'The Ward residual at rounding, <= 1e-12, on frame_list() and beat_list(), and the frame-resolved residual with the gauge convention of section 3, <= 1e-12. Pure-gauge factorisation: the longitudinal part of a general covariant-gauge photon contributes to A - B_j nothing above 1e-6 at mu = 0.2 on the beat.',
    'section 5, G2', 'unfinished', sealed_by=before(C_A1, A1, f'the reading, first on record {T["a1"]}'),
    why='Only the frame-resolved residual is reported (6.8e-16 and 1.3e-15, inside 1e-12). The plain residual on the frame and the beat is not reported in this run\'s documents, and the pure-gauge factorisation needs the beat integral, which gave no reading; no record of it was found on any branch on 2026-12-18.')
CMP('a1_g3_pointwise', 'g3', 'G3, coupling and closing',
    'Inside and outside contour closings agree pointwise to 1e-12 and integrated to 1e-7 at mu = 0.2. The coefficient of ln(1/mu) in A lies within 15 percent of 1/(8 pi^2) = 0.012665; the ratio of the beat\'s coefficient to the single frame\'s lies in [0.80, 1.25]. The coefficient of ln(1/mu) in each delta_f,j has magnitude <= 1.27e-3.',
    'section 5, G3', 'unfinished', sealed_by=before(C_A1, A1, f'the reading, first on record {T["a1"]}'),
    why='Only the pointwise closing is reported (8.0e-16, 2.0e-15, 1.3e-14, inside 1e-12), and on the beat it was read with the closed form amendment 2 found faulty; the rerun is not on record. The integrated closing and the three logarithm coefficients were not found on any branch on 2026-12-18; A on the beat grew faster than a logarithm, so no coefficient was fitted.')
CMP('no_speed_read_2', 'g4', 'G4, cubature convergence',
    'The 3e-6 and 1e-5 pieces agree to 1e-6 in the intercept of each delta_f,j, for each of P and Rv, and boxes at the depth cap are reported.',
    'section 5, G4', 'not_run', sealed='unknown', sealed_by=UNK,
    why=NR + 'The beat was run at tolerance 1e-3 only, with about 121,000 boxes at the depth cap in each A run.')
CMP('no_speed_read_2', 'g5', 'G5, threefold symmetry',
    'On beat P the three delta_f,j agree within the noise floor: max_j - min_j <= N.',
    'section 5, G5', 'not_run', sealed='unknown', sealed_by=UNK, why=NR + 'No B_j and no delta_f,j on the beat is on record.')
CMP('a3_alias_weight', 'g6', 'G6, the other nodes and the aliased surface',
    'For each ball around the 36 nodes the instrument reports its contribution to A and to B_j at each mu against an equal-volume ball at a regular point, and the boxes at the depth cap in it; a ball whose contribution exceeds N is named. For the aliased channel it reports the integrand\'s weight on the surface and the 1/mu coefficient of A; a 1/mu term in A is B1.',
    'section 5, G6', 'unfinished', sealed_by=before(C_A3, RUNS + 'ALIAS_beat_mu0.2.txt', f'the surface weight, first committed {T["a3"]}'),
    why='The weight on the aliased surface is reported at two mu (8.750 and 16.951 against zone means 1.564 and 2.092). No ball report and no fitted 1/mu coefficient of A was found on any branch on 2026-12-18; the report gives mu A at four mu instead, 0.389 to 0.586. The rule is a report owed, not a bar, and its last clause is the B1 the run took.')
CMP('a1_g7', 'g7', 'G7, reversal identity',
    'Rv(k) = P(-k)^-1 to 1e-13 at 20 random k; omega_of of the two lists agree at k and -k.',
    'section 5, G7', 'unfinished', sealed_by=before(C_A1, A1, f'the reading, first on record {T["a1"]}'),
    why='Only the first part of the rule is reported: the identity at 4.7e-16 against 1e-13 at 20 k. For the second part, that omega_of of the two lists agree at k and -k, the report prints no value and says nothing. tests/lorentz3.rs holds an assertion of it in T12; an assertion in the code is not a reading the report gives, and no log of the test is kept (' + SEARCH + '). The reported part is inside its bar; the rule as a whole has no reported result.')
CMP('a1_g8_as_staked', 'g8', 'G8, reversal covariance, pointwise, as staked',
    'The Rv integrand equals the image of the P integrand under k -> -k with inversion and sigma_y conjugation, at 20 fixed (l, p), to 1e-12. If G8 passes, the sector-odd part of the speed shift is zero by symmetry and the reversed arm measures the node shift alone. If G8 fails, the sector-odd speed part is measured and sub-branches a and b apply.',
    'section 5, G8', 'unfinished', sealed_by=before(C_A1, A1, f'the reading, first on record {T["a1"]}'),
    verdict='does not hold',
    why='The one reading, 0.10 to 2.0 (T13), was made with the closed form amendment 2 then found faulty on three-frame lists. Amendment 2 puts T13 among the readings "rerun with the corrected form before any integral is read", and no rerun is on record (' + SEARCH + '), so the reading does not score the rule. The rule names both outcomes and says what the reversed arm measures under each, and section 4 says "Nothing is staked about the sign or size", so neither was favoured. The stake\'s branch B1 reads "Any of G1 to G8 fails": by those words a failed G8 is B1, a second route to B1 beside the 1/mu clause. The stake\'s sub-branches a and b ("G8 fails and ...", given B2 to B5) read the other way, and neither amendment 1 nor amendment 3 takes B1 on G8.')
CMP('a1_g8_mirrored', 'g8_as_amended', 'G8 as amended by amendment 1: read at two levels',
    'Pointwise with mirrored links the reversed beat\'s integrand is the image of the forward beat\'s; for the integrated A, B_j and d, with the links as staked, the run measures the odd parts. Sub-branch s is taken only if the integrated odd parts are zero to rounding.',
    'fix 1', 'unfinished', sealed='after', stake_ref=place(A1, 'The fixes, item 1', C_A1),
    sealed_by=[place(A1, f'line 16: the reading 2.4e-15 is in the commit that amends the rule, {T["a1"]}', C_A1)],
    why='Amended by the stake\'s author (the amendment names no person) on 2026-12-02, on the ground that time reversal carries the scalar link after a frame to the link before it, so the staked image could not hold. The amendment was written with the pointwise reading in hand, so it is sealed after and tentative. The pointwise level is read (2.4e-15, with the first closed form; rerun not on record). The integrated level was not run: for A alone the reversed beat equals the forward to nine digits at two mu, and no B_j or d is on record.')
CMP('a2_g9', 'g9', 'G9, added by amendment 2: R1, R2 and R5 hold',
    'The time-domain reference equals the single-frame code (R1), satisfies the aliasing identity for three equal frames (R2), and the closed form used equals the reference to 1e-10 on every list (R5).',
    'What replaces it', 'scored', sealed='after', stake_ref=place(A2, 'What replaces it: "Gate added, **G9**"', C_A2),
    sealed_by=[place(A2, f'lines 21 to 23: R1 and R2 are reported in the commit that adds the gate, {T["a2"]}', C_A2),
               place('engine/crates/holon-unify/tests/lorentz3_ref.rs', 'the reference and its tests R1 and R2 were committed 2026-12-02T18:25:09-06:00, before the gate was written', C_G1)],
    match='met',
    why='Added by the stake\'s author (the amendment names no person) on 2026-12-02, after the three-equal-frames certificate failed, on the ground that only a closed form equal to the time-domain definition may be used. R1 is 7.6e-16 and R2 1.2e-14; R5 is given as asserted at 1e-10 with no value. The gate was written with R1 and R2 already read, so it is sealed after and tentative.')
CMP('no_speed_read_2', 'p1', 'P1, contact term dropped',
    'With the contact terms removed the longitudinal part no longer factorises (convicts G2); the integrated trace of Sigma(1,0) with and without it differs by more than N.',
    'section 6, P1', 'not_run', sealed='unknown', sealed_by=UNK, why=NR + 'Test T14 holds a pointwise P1 check; the report gives no value for it.')
CMP('no_speed_read_2', 'p2', 'P2, control list',
    'control_list() through the same code convicts G5: the three per-axis shifts differ by more than N, and its screw residual (1.54) is far above the beat\'s 3.3e-16.',
    'section 6, P2', 'not_run', sealed='unknown', sealed_by=UNK, why=NR + 'The screw residuals quoted are from before the stake; no per-axis shift on any list is on record.')
CMP('no_speed_read_2', 'p3', 'P3, one qhat per axis',
    'ward_residual_axis_l in place of ward_residual_l fails G2 at the third-order size 1.78e-5, 1.44e-4, 1.15e-3 at |q| near 0.1, 0.2, 0.4, and passes on the single frame (<= 1e-12).',
    'section 6, P3', 'not_run', sealed='unknown', sealed_by=UNK,
    why='The sizes in the rule were measured before the stake and are quoted in it. No reading of P3 made under the stake is in the amendments or the kept logs (searched 2026-12-18, every branch); test T5 exists in tests/lorentz3.rs and no log of it is kept.')
CMP('no_speed_read_2', 'p4', 'P4, closing swapped',
    'With the inside and outside closings exchanged, G3 (inside against outside, pointwise) is convicted.',
    'section 6, P4', 'not_run', sealed='unknown', sealed_by=UNK, why=NR + 'Test T14 holds a pointwise P4 check; the report gives no value for it.')
CMP('a1_p5_cannot', 'p5', 'P5 as staked, photon terms dropped',
    'With the Dn >= 1 photon terms removed from the sum over beats, G2\'s frame-resolved residual is convicted.',
    'section 6, P5', 'void', sealed_by=before(C_A1, A1, f'the finding, first on record {T["a1"]}'),
    why='Amendment 1 found the rule could not be run as written: "The Ward residual holds no photon sum, so it cannot convict the dropped `Dn >= 1` terms." The plant had nothing to convict in the gate it named.')
CMP('a1_p5_pointwise', 'p5_as_amended', 'P5 as amended by amendment 1: convicts G1\'s companion',
    'With the terms dropped the integrand changes at every test point, and the integrated A on frame_list() must leave LORENTZ1\'s value.',
    'fix 3', 'unfinished', sealed='after', stake_ref=place(A1, 'The fixes, item 3', C_A1),
    sealed_by=[place(A1, f'line 33: the reading 0.33 is in the commit that amends the rule, {T["a1"]}', C_A1)],
    why='Amended by the stake\'s author (the amendment names no person) on 2026-12-02, on the ground that the Ward residual holds no photon sum. The pointwise part was read with the amendment (0.33 or more at every test point, with the first closed form on the beat; rerun not on record), so it is sealed after and tentative. The integrated part, A on frame_list() leaving LORENTZ1\'s value with the terms dropped, was not found on any branch on 2026-12-18.')
CMP('a1_p6_palindrome', 'p6', 'P6 as staked, reversal broken',
    'With the sub-steps reversed inside one frame only, G8 is convicted.',
    'section 6, P6', 'void', sealed_by=before(C_A1, A1, f'the finding, first on record {T["a1"]}'),
    why='Amendment 1 found the plant plants nothing: "A frame is a palindrome of sub-steps, so reversing the sub-steps inside one frame changes nothing."')
CMP('a1_p6_breaks', 'p6_as_amended', 'P6 as amended by amendment 1: the reversed beat with its first two blocks exchanged',
    'The redefined plant breaks the mirrored-links image of G8.',
    'fix 2', 'unfinished', sealed='after', stake_ref=place(A1, 'The fixes, item 2', C_A1),
    sealed_by=[place(A1, f'line 31: the reading 0.24 to 2.4 is in the commit that amends the rule, {T["a1"]}', C_A1)],
    why='Amended by the stake\'s author (the amendment names no person) on 2026-12-02, on the ground that the staked plant changes nothing. The amended plant is reported to break the image by 0.24 to 2.4, where the unbroken image holds to 2.4e-15. That reading is part of T13 and was made with the closed form amendment 2 then found faulty on three-frame lists; amendment 2 orders T13 "rerun with the corrected form before any integral is read", and no rerun is on record (' + SEARCH + '). A reading under the faulty form does not score the amended plant. Sealed after and tentative.')
CMP('a3_b1_ruling', 'outcome', 'Section 7, staked outcomes: exactly one branch of B1 to B5',
    'Exactly one branch. B1: a gate fails, a plant is not detected, or A carries a 1/mu term; no reading. B2: D_P >= 0.9 D_1. B3: D_P <= 0.5 D_1 and |D_P| > N. B4: |D_P| <= N. B5: 0.5 D_1 < D_P < 0.9 D_1. "No value of `D_P` is predicted."',
    'section 7', 'unfinished', sealed_by=before(C_A3, A3, f'the result, first on record {T["a3"]}, with its logs in the same commit'),
    verdict='B1: no reading',
    why='B1 is the report\'s ruling under the stake\'s rule, not a scored result. The stake lists five branches and predicts none ("No value of `D_P` is predicted"), so no branch was favoured. B1 was taken on the clause "`A` carries a `1/mu` term". The stake set how that clause is decided: "The term `1/mu` is added to the reported fits of `A` as a diagnostic", and G6 has the instrument report "the `1/mu` coefficient of `A`", at the staked tolerances 1e-5 and 3e-6. That diagnostic was not produced (' + SEARCH + '). What the report gives is four values of A at tolerance 1e-3, with about 121,000 boxes at the depth cap, growing 12.05 times while mu falls 8 times; mu A is not level (0.389 to 0.586), and no coefficient is fitted. B1 also reads "Any of G1 to G8 fails", and amendment 1 reports G8 as staked "does not hold" (a reading amendment 2 ordered rerun; no rerun on record): the report does not take B1 by that route. Whether cycling the axes changes the one-loop slowing was not read.')
CMP('no_speed_read_2', 'sub_branch', 'Section 7, sub-branch s, a or b for the sector-odd part',
    'Given B2, B3, B4 or B5: s if G8 passes; a if G8 fails and max_j |odd_j| <= N; b if G8 fails and max_j |odd_j| > N. d_fwd, d_rev, even and odd are reported beside the letter.',
    'section 7, sub-branch', 'not_run', sealed='unknown', sealed_by=UNK,
    why='The sub-branch applies only given B2 to B5, and the report ruled B1. No odd_j, and no d_fwd, d_rev, even or odd, is on record on any branch (searched 2026-12-18). The kept SIG logs hold the raw s0, s1, s2 components of Sigma(Z,0) on the forward beat at four mu at tolerance 1e-3, from which the stake builds the node shift; they were not fitted, and the reversed beat has none.')
CMP('a3_armb_decision', 'arm_b', 'Section 2, arm B: reported with arm F, not graded',
    'Arm B, the photon rebuilt on the beat clock with w_P = 2 omega_P(l/2), is reported with arm F; it is not graded.',
    'section 2, Arm B', 'not_run', sealed_by=before('1e5af3168015e1255439b014a01390c6773daf9f', A3, 'the finding that arm B is not runnable as written, first on record 2026-12-02T19:11:04-06:00'),
    why='Amendment 3 reports that the arm-B photon phase has period 4 pi, so over the stake\'s zone the arm depends on where the zone is cut; "Arm B was not graded and is not run here." It was carried to LORENTZ-3B.')
CMP('no_speed_read_2', 'r2_kappa_gamma', 'Sections 3 and 8: the beat\'s kappa_gamma from R2, reported',
    'The integral layer computes Z_E, Z_B of the beat in a reported piece (R2); kappa_gamma is reported from it and kappa = kappa_gamma - 4 pi^2 D_P is stated beside it.',
    'section 3, Nodes; section 8', 'not_run', sealed='unknown', sealed_by=UNK,
    why=NR + 'HAND1_STAKE.md on origin/main says of the beat\'s light price "**No value of it is on the record**".')
CMP('no_speed_read_2', 'branches_n12', 'Section 2: the cube-root branches n = 1, 2, reported',
    'The branches n = 1, 2 are computed on the control integrals of one mu and reported; they are not fitted.',
    'section 2, Fit variable', 'not_run', sealed='unknown', sealed_by=UNK, why=NR)
CMP('no_speed_read_2', 'fit_acceptance', 'Section 2: the fit and its acceptance',
    'delta_f,j is extrapolated mu -> 0 by the fit {1, mu, mu ln mu, mu^2} on four mu, accepted when it agrees with the three-term fit on the three smallest to 1e-3 in the intercept.',
    'section 2, Fit variable', 'not_run', sealed='unknown', sealed_by=UNK, why=NR + 'No fit of any kind is reported.')

# ----- comparisons the second reader found left out, written 2026-12-18 -----
CMP('a2_rerun_owed', 'a2_rerun_order', 'Amendment 2: the readings made with the first closed form are rerun before any integral is read',
    'G1 is rerun through the corrected closed form. The pointwise readings of amendment 1 that used the first closed form on three-frame lists (T11 on the beat, T13, T14, T15) are rerun with the corrected form before any integral is read.',
    'What replaces it', 'not_run', stake_ref=place(A2, 'What replaces it, lines 30 to 32', C_A2),
    sealed_by=[place(A2, f'the rule, on record {T["a2"]}; this commit is an ancestor of the one below', C_A2),
               place(A3, f'the first integrals read on the beat, on record {T["a3"]}', C_A3)],
    why='No rerun reading is on record: amendment 3 gives none, and no kept log holds one (' + SEARCH + '). Between the two amendments one commit, 10abf383 (2026-12-02T18:29:05-06:00), corrects the closed form, and its message gives "R5: 1.5e-14 on every list" and no value for T11, T13, T14, T15 or G1. Amendment 3 then reads integrals on the beat. So the record does not show the condition "before any integral is read" kept; it shows integrals read with neither rerun reported. Whether the tests were run and not written down cannot be told from the record.')
CMP('a3_rev_same', 'reversed_arm', 'Section 4, the reversed-beat arm: Rv on the same mu points, same tolerance, same fit',
    'For each of P and Rv the loop of sections 2 and 3 is run on the same mu points, same tolerance, same fit. Reported per axis: delta_f,j(fwd), delta_f,j(rev), even_j, odd_j; and the origin node\'s shift p*_j by the same four-term fit, with d_fwd, d_rev, even and odd.',
    'section 4', 'unfinished', sealed_by=before(C_A3, RUNS + 'A_rev_mu0.2_t1e-3_fast.txt', f'the two reversed-beat logs, first committed {T["a3"]}'),
    why='The reversed beat was run for A alone, at two of the four mu (0.2 and 0.1), at tolerance 1e-3 against the staked 1e-5 and 3e-6, where it equals the forward beat to nine digits. No B_j, no delta_f,j on either beat, no even or odd part, no fit and no node shift on the reversed beat is on record (' + SEARCH + '). The report ruled B1 on the forward beat and ran no more of this arm.')
CMP('a3_records_where', 'pieces_and_summary', 'Section 9: the pieces, the summariser and the results file',
    'One file for each piece under lorentz3_runs/: A and B_j for arm in {F, B} and walk in {single, fwd, rev} at the four mu, at 1e-5 and 3e-6; T2_<walk>, out_A_<walk>_mu0.2, ball_<walk>_<node>_mu<mu>, branch_n{1,2}_mu0.2, P1_* to P6_*. A summariser analyse_lorentz3 writes lorentz3_runs/SUMMARY.txt. Results in conformance/unify/LORENTZ3_RESULTS.md.',
    'section 9, Pieces; the header, line 7', 'unfinished', sealed_by=before(C_G1, RUNS + 'A_frame_mu0.2_t5.txt', f'the first kept pieces, committed {T["g1"]}; the last, {T["a3"]}'),
    why='Of the staked pieces, the sixteen single-frame A and B_j at 1e-5 are kept. Nothing at 3e-6 is kept; the beat\'s A is kept at 1e-3 only (four mu forward, two reversed) and its B_j not at all; no arm-B piece, and no T2_, out_A_, ball_, branch_n or P1_ to P6_ piece is on any branch. SUMMARY.txt and LORENTZ3_RESULTS.md are on no branch (searched 2026-12-18 by git log --all over 680 refs); the result is written inside amendment 3.')
CMP('a1_g2_frame_resolved', 'g2_as_amended', 'G2 as amended by amendment 1, fix 4: the gauge function indexed by the block\'s position in time',
    'The Ward residual at rounding, <= 1e-12, on the frame and the beat, and the frame-resolved residual with the gauge function c_m indexed by the block\'s position in time, not by its label, <= 1e-12. Pure-gauge factorisation as staked.',
    'fix 4', 'unfinished', sealed='after', stake_ref=place(A1, 'The fixes, item 4', C_A1),
    sealed_by=[place(A1, f'line 12: the reading 6.8e-16, 1.3e-15 is in the commit that amends the rule, {T["a1"]}', C_A1)],
    why='Amended by the stake\'s author (the amendment names no person) on 2026-12-02, on the ground that "only that makes the telescoped sum `c_2 U(k+q) - c_{-1} U(k)`". The frame-resolved residual is reported under the amendment (6.8e-16 on one frame, 1.3e-15 on three, inside 1e-12; 2.0 and 2.6 with the opposite link sign); the report does not say on which three-frame list, or whether a list whose labels differ from its time positions was read. The plain residual and the pure-gauge factorisation are not reported. The reading is in the commit that amends the rule, so it is sealed after and tentative.')
CMP('a3_tolerance', 'noise_floor', 'Section 5, the noise floor N',
    'For a quantity x, N_x = 3 * max(|x(tol 1e-5) - x(tol 3e-6)|, |x(4-term) - x(3-term)|), from the two cubature orders 1e-5 and 3e-6 and the two fits, taken at the extrapolated value. Every "within the noise floor" is a comparison against this rule.',
    'section 5, Noise floor', 'not_run', sealed_by=before(C_A3, A3, f'the tolerance of the beat integrals, on record {T["a3"]}'),
    why='The beat integrals were run at tolerance 1e-3, not at the two staked orders, and no fit was made, so no N_x exists for any quantity on the beat (' + SEARCH + ').')

# ---------- uses ----------
def USE(sid, task_id, task, role, why):
    assert f'{X}.{sid}' in IDS, sid
    RECS.append({'spec': 'ciris/study/0', 'type': 'use', 'id': f'{X}.use.{task_id.lower()}.{sid}', 'author': AUTHOR,
                 'statement': {'record': f'{X}.{sid}'}, 'task': f'CIRISHolon GANTT.md {task_id}: {task}',
                 'method': {'missing': 'no signed method yet'}, 'role': role, 'why': why})


B13 = 'Compute R_s(L) for each species and the transverse pole, and establish R_s = 0'
A11 = 'Select the stationary reference state of the interacting beat inside A10\'s sectors and its vacuum density'
B11 = 'Verify Ward identities with periodic site-phase pure gauges at allowed momenta and the contact term'
B10 = 'extract Z_E and Z_B from the transverse response at allowed momenta'
F8 = 'Prove implementation equivalence for each kernel tier an M4 number passes through'
F12 = 'reconcile the scorecard, campaigns and evidence'
USE('a3_b1_ruling', 'B13', B13, 'limit', 'B13 needs each species\' speed against light. This run was the first try at the electron\'s on the beat, by a one-loop formula and not by B13\'s Z factors, and it ended with no reading; it gives B13 no number.')
USE('no_speed_read_2', 'B13', B13, 'limit', 'Says outright that no speed shift on the beat comes from LORENTZ-3, and lists what was never run, so no B13 line can cite this run for a value.')
USE('a3_open', 'B13', B13, 'background', 'The open question it leaves, which pairing of vacuum and photon clock gives the electron a speed on the beat, is the one-loop form of what B13 reads on the common state.')
USE('a3_no_shared_vacuum', 'A11', A11, 'background', 'A11 selects the beat\'s reference state and vacuum. This is the free walk\'s version of the difficulty: the three frames do not commute and no state is every frame\'s lower band. It is on the filled one-particle bands, not A11\'s interacting state.')
USE('a2_fill_differs', 'A11', A11, 'background', 'Shows that a vacuum defined beat by beat and one defined frame by frame fill different states once the eigenphase passes pi/3; A11\'s choice of state meets the same fork. Three equal frames, free walk.')
USE('a1_g2_frame_resolved', 'B11', B11, 'background', 'A Ward identity with a field that varies frame by frame, holding to 1.3e-15 on three frames and failing by 2.0 to 2.6 with the link sign reversed. It is pointwise in the continuum zone on the one-loop vertices, not on B11\'s instrument or at its allowed momenta.')
USE('a1_p5_cannot', 'B11', B11, 'lesson', 'B11 wants a planted fault convicted by its Ward gate. Here a plant was staked against a Ward residual that could not see it, and was found out only when it came to be coded: check that the gate contains what the plant removes.')
USE('owed_2', 'B10', B10, 'background', 'The stake promised the beat\'s Z_E and Z_B (piece R2) and kappa_gamma; they were never computed here, so B10 has no one-loop forerunner from this run.')
USE('a2_certificate_failed', 'F8', F8, 'lesson', 'A closed form that matched the single frame to thirteen digits was wrong on three-frame lists, and only a certificate with a known answer (three equal frames) showed it. F8\'s equivalence checks need a case of that kind, not agreement on the case the code was built from.')
USE('a2_g9', 'F8', F8, 'background', 'A second implementation written from the time-domain definition, against which the fast closed form is held to 1e-10 on every list: the pattern F8 asks for, here in one language and one crate.')
USE('owed_2', 'F12', F12, 'limit', 'The results file and summary the stake names were never written; the result sits inside amendment 3 and CAMPAIGNS.md entry 108. Reconciling campaigns with evidence has to read the amendment as the report.')

# ---------- links ----------
def LINK(sid, rel, to, because):
    assert f'{X}.{sid}' in IDS, sid
    h = hashlib.sha256(to.encode()).hexdigest()[:10]
    RECS.append({'spec': 'ciris/study/0', 'type': 'link', 'id': f'{X}.{sid}.{rel}.{h}', 'author': AUTHOR,
                 'from': {'record': f'{X}.{sid}'}, 'relation': rel, 'to': {'record': to}, 'because': because})


LINK('a2_g1_holds', 'supports', 'conformance.unify.lorentz1.s1',
     'Amendment 2 says "The sixteen single-frame pieces through the new path equal LORENTZ1\'s stored values"; LORENTZ1_RESULTS.md says "The fermion is slowed by `kappa_f = 4 pi^2 delta_f = 3.063` (per `e^2`), so `kappa = -3.063`". A second code path reproduces the sixteen pieces that number is fitted from; it does not refit the number.')
LINK('a3_image_mean', 'related', 'conformance.unify.lorentz1p.s2',
     'Amendment 3 says "The mean of the integrand over its eight `2 pi`" "images repeats on `2 pi` to `1e-14` on the frame and on the beat"; LORENTZ1P_RESULTS.md says "| PG2 period of the image mean | `1.3e-14` | `1e-12` | pass |". LORENTZ-1P\'s stake was drafted the same evening (first commit 2026-12-02T19:29:19-06:00, eleven seconds before the commit that first holds this sentence of amendment 3) and says its PG2 value was read before its freeze, so the two may be one measurement told twice. They are not shown to be independent, so the relation is not counted as support.')
LINK('a3_integrand_4pi', 'supports', 'conformance.unify.lorentz1p.s6_2',
     'Amendment 3 says "arm F\'s integrand, and LORENTZ1\'s, repeat on" "`4 pi` and not on `2 pi`", so a zone of width 2 pi is one cut among several; LORENTZ1P_RESULTS.md says "The split between axes changes with the cut: on the centred cut axis 1 is slowest, on the periodic zone" "the whole-cell axis 2 is."')
LINK('a3_rev_same', 'supports', 'conformance.unify.lorentz3c_reversed.s0',
     'Amendment 3 says "The reversed beat gives the same `A` to nine digits (`1.945449081`, `4.224019634`)"; LORENTZ3C_REVERSED_RESULTS.md says "At level 3 the three values are the forward beat\'s with axes 1 and 2 exchanged, to `1.3e-9`." Both find the reversed beat equal to the forward at one loop; here it is A alone, on a photon that gave no speed reading, so the support is for the equality and not for a price.')
LINK('a1_g8_mirrored', 'supports', 'conformance.unify.lorentz3c_reversed.s0_2',
     'Amendment 1 says "| G8, mirrored links | T13: the same image with the scalar link before each frame | at most `2.4e-15`: holds |"; LORENTZ3C_REVERSED_RESULTS.md says "RG4 (the mirrored image equals the forward beat to `1e-7`): MET.** The three values are the forward beat\'s with axes 1 and 2 exchanged, to `5e-9`." The pointwise image found here is what the later integrated gate reads, on another photon and a corrected closed form.')
LINK('a1_g8_as_staked', 'supports', 'harvest.unify.lorentz3c.route_r.cg7b',
     'Amendment 1 says "| G8 as staked | T13: the image with the scalar link after each frame | `0.10` to `2.0`: does not hold |"; LORENTZ3C_ROUTE_R.md says "| CG7b reversal | A, B `1.67`; mirrored links `1.7e-15`: S4\'s bar is `N` (amendment 1) |". The later gate, on photon W with the corrected closed form, finds again that the image fails with the links as used and holds with them mirrored.')
LINK('a3_b1_ruling', 'qualifies', 'harvest.unify.lorentz3c.route_r.band_price',
     'Amendment 3 says "By the stake\'s rule ("a `1/mu` term in `A` is B1") arm F gives **B1: no reading**"; LORENTZ3C_ROUTE_R.md says "**the band price, `X_F = 0.02051`** (per unit of the coupling, at the stake\'s readout point)." The price is read with the photon on the beat\'s own band, kept to its first band; with the photon on the frame clock the same beat gave no reading, so the price holds for that pairing and not for the beat under any photon.')

# ----- a new statement to the statement it corrects (kept as it was) -----
def CORR(new, old, because):
    LINK(new, 'corrects', f'{X}.{old}', because)


CORR('no_speed_read_2', 'no_speed_read', 'The old record said the beat\'s kept logs hold A, "the self-energy at rest and the aliased-surface weight, and nothing else", and listed "the node shift d" as not found. The kept log SIG_beat_mu0.2_t1e-3_fast.txt also prints "s0=2.446414288079e-22,-3.134664e-17 s1=-9.457253463435e-23,-2.013383e-17 s2=7.227976533873e-23,-3.245269e-17", the components the stake builds the node shift from ("`p*_j = -i (1/2) tr(s_j Sigma(Z, 0)) / 3`"). The new record keeps the report\'s sentence, "No speed shift on" "the beat is read from this run.", and says what the logs hold.')
CORR('owed_2', 'owed', 'The old record listed the "node shift" among what was never read and did not say that the kept SIG logs hold its raw input on the forward beat ("s0=2.446414288079e-22,-3.134664e-17" at mu = 0.2), nor that the reruns of amendment 2 are owed ("are rerun with the corrected form before any integral is read"). The new record says both; the report\'s words, "The electron\'s speed on the cycled beat at one loop has no reading in arm F.", are unchanged.')
CORR('a3_one_over_mu', 'a3_b1', 'The old record held one conclusion, at strength measured, for two things: that A carries a 1/mu term and that the branch is B1. The report says "## Arm F on the beat is branch B1: `A` carries a `1/mu` term" and reports no 1/mu coefficient; the term is judged from the growth of four values. The new record holds the 1/mu term alone, as a conclusion that is open.')
CORR('a3_b1_ruling', 'a3_b1', 'The old record held the branch letter as a measured conclusion. The report says "By the stake\'s rule ("a `1/mu` term in `A` is B1") arm F gives **B1: no reading**.": the letter is a ruling made under the stake\'s rule, and the measured input is the table of A. The new record holds the ruling as a choice.')
CORR('a3_switch_unfinished', 'a3_switch_not_arm', 'The old record held as one measured fact both an observation and a ruling. The report says "The frame-referred switch has no clean meaning on the cycled beat (its runs" "do not finish), and it is not an arm." The new record holds the observation alone: the runs do not finish.')
CORR('a3_switch_ruling', 'a3_switch_not_arm', 'The old record held as a measured fact the report\'s ruling, "The frame-referred switch has no clean meaning on the cycled beat" ... "and it is not an arm." The new record holds the ruling as a choice.')
CORR('a3_armb_cut', 'a3_armb_not_run', 'The old record held as one measured fact a conclusion and a decision. The report says "so over the stake\'s zone `[-pi, pi]^3` arm B depends on where the zone is cut. Arm B" "was not graded and is not run here." The new record holds the dependence on the cut alone, as a conclusion argued from the 4 pi period.')
CORR('a3_armb_decision', 'a3_armb_not_run', 'The old record held as a measured fact that arm B "was not graded and is not run here." Not grading it is the stake\'s rule ("Arm B is reported with arm F; it is not graded.") and not running it is the amendment\'s decision. The new record holds the decision as a choice.')
CORR('a1_alias_reading', 'a1_alias_no_growth', 'The old record held as one measured conclusion a reading and a ruling. The report says "The aliased surface shows no growth in the integrand at `mu = 0.05`; the `1/mu` diagnostic of `A`" "stays as staked." The new record holds the reading alone, as open: it is at one mu, and its test T15 is among those amendment 2 orders "rerun with the corrected form before any integral is read".')
CORR('a1_alias_diag_stays', 'a1_alias_no_growth', 'The old record held as measured the report\'s ruling that "the `1/mu` diagnostic of `A`" "stays as staked." The new record holds the ruling as a choice.')

# ---------- write ----------
rd = os.path.join(OUT, 'records')
for f in os.listdir(rd):
    os.remove(os.path.join(rd, f))
ids = [r['id'] for r in RECS]
assert len(ids) == len(set(ids)), [i for i in ids if ids.count(i) > 1]
for r in RECS:
    assert len(r['id']) <= 128, r['id']
    json.dump(r, open(os.path.join(rd, r['id'] + '.json'), 'w'), indent=1, ensure_ascii=False)
with open(os.path.join(OUT, 'quotes.tsv'), 'w') as f:
    f.write('record\tquote\tfile\tline\n')
    for q in QUOTES:
        assert '\t' not in q[1]
        f.write('\t'.join(q) + '\n')
from collections import Counter
print(Counter(r['type'] for r in RECS), len(QUOTES), 'quotes', len(EV), 'evidence rows')
