#!/usr/bin/env python3
# Builds the records, quotes.tsv and sealed.tsv of harvest.omega.one_read1.referee_gates.
import json, subprocess, sys, os, shutil
from decimal import Decimal
TREE = '/Users/macmini/CIRISHolon-wt/gantt-evidence'
OUT = '/Users/macmini/CIRISHolon-wt/study-fwd/study/forward/harvest.omega.one_read1.referee_gates'
STORE = '/Users/macmini/CIRISStudy/fields/nature/holon/store/records'
X = 'harvest.omega.one_read1.referee_gates'
AUTHOR = 'CIRISHolon manual harvest, Claude Fable 5.2 subagent'
REPO = 'CIRISAI/CIRISHolon'
def git(*a):
    return subprocess.run(['git', '-C', TREE, *a], capture_output=True, check=True).stdout.decode()
def full(c): return git('rev-parse', c).strip()
def ctime(c): return git('log', '-1', '--format=%cI', c).strip()
def anc(a, b): return subprocess.run(['git', '-C', TREE, 'merge-base', '--is-ancestor', a, b]).returncode == 0
F = {  # key: (commit, path)
 'gates':  ('c97b2d4b', 'conformance/omega/one_read1/REFEREE_GATES.md'),
 'results':('b0631fef', 'conformance/omega/ONE_READ1_RESULTS.md'),
 'stake':  ('3b9c1faa', 'conformance/omega/ONE_READ1_STAKE.md'),
 'amend1': ('46ed5a3c', 'conformance/omega/ONE_READ1_AMEND1.md'),
 'amend4': ('c9ae9055', 'conformance/omega/ONE_READ1_AMEND4.md'),
 'amend5': ('cb3d429a', 'conformance/omega/ONE_READ1_AMEND5.md'),
 'amend7': ('79907863', 'conformance/omega/ONE_READ1_AMEND7.md'),
 'amend8': ('d9f647e0', 'conformance/omega/ONE_READ1_AMEND8.md'),
 'stop':   ('a1cfef50', 'conformance/omega/one_read1/WC_KIND0_STOP.md'),
 'rorder': ('dba4015c', 'conformance/omega/ONE_READ1_RULING_ORDER.md'),
 'rlogs':  ('5b576918', 'conformance/omega/ONE_READ1_RULING_LOGS.md'),
 'laner':  ('dee9dce8', 'conformance/omega/ONE_READ1_RESULTS_LANE_R.md'),
 'g9log':  ('c97b2d4b', 'conformance/omega/one_read1/g9_amend1.txt'),
 'plantslog': ('c97b2d4b', 'conformance/omega/one_read1/plants.txt'),
 'runplan': ('c97b2d4b', 'conformance/omega/one_read1/RUN_PLAN.md'),
 'notd':   ('a26590d8', 'conformance/omega/one_read1/ts_notd_plants.txt'),
 'a5p2':   ('d2f1dd52', 'conformance/omega/one_read1/host_ts_kernel_dry_A5P2_STOP.txt'),
}
KEPT = {'g9log', 'plantslog', 'notd', 'a5p2'}  # kept outputs, quoted as what they print
F = {k: (full(c), p) for k, (c, p) in F.items()}
TEXT = {k: git('show', '%s:%s' % cp).split('\n') for k, cp in F.items()}
def line_of(key, quote):
    hits = [i + 1 for i, l in enumerate(TEXT[key]) if quote in l]
    if len(hits) != 1: sys.exit('quote found %d times in %s: %r' % (len(hits), key, quote))
    return hits[0]
# when each line of a report was first on record
BLAME = {}
def found(key, line):
    if key not in BLAME:
        c, p = F[key]
        BLAME[key] = [l.split()[0].lstrip('^') for l in git('blame', '-l', '-s', c, '--', p).split('\n') if l]
    return ctime(BLAME[key][line - 1])
def BLAME_OF(key, line):
    found(key, line); return BLAME[key][line - 1]
RESV = ['c365fa37', '85fc1c0f', '6195389b']  # the results' versions, in order, on omega/one-read1-hosts
RESTEXT = [git('show', c + ':conformance/omega/ONE_READ1_RESULTS.md') for c in RESV]
def found_results(quote):
    for c, t in zip(RESV, RESTEXT):
        if quote in t: return ctime(c)
    sys.exit('not in any results version: ' + quote)
def dec(x):
    d = Decimal(str(x)); s = format(d, 'f')
    if '.' in s: s = s.rstrip('0').rstrip('.')
    return s if s not in ('-0', '') else '0'
def N(name, value, unit, **kw):
    n = {'name': name, 'value': dec(value), 'unit': unit}
    for k, v in kw.items(): n[k] = dec(v)
    return n
EV = {}
for l in open(OUT + '/evidence.tsv').read().split('\n')[1:]:
    if l:
        p, sha, c, t, k = l.split('\t'); EV.setdefault(p.rsplit('/', 1)[-1], []).append(sha)
def run(name, how, pick=-1):
    return {'role': 'run', 'ref': {'file': {'alg': 'sha-256', 'value': EV[name][pick]}}, 'how': how}
recs, quotes = [], []
def S(sid, kind, says, what, name, when, qs, strength=None, numbers=None, runs=None, fnd=None, native=None):
    r = {'spec': 'ciris/study/0', 'type': 'statement', 'id': X + '.' + sid, 'author': AUTHOR, 'held': 'reported',
         'kind': kind, 'field': 'nature', 'says': says, 'about': {'what': what, 'name': name}, 'when': when}
    if strength: r['strength'] = strength
    g = []; times = []
    for key, q in qs:
        ln = line_of(key, q); c, p = F[key]
        g.append({'role': 'source', 'ref': {'place': {'repo': REPO, 'commit': c, 'path': p, 'at': 'line %d' % ln}},
                  'how': ('the kept output prints: ' if key in KEPT else 'the report says: ') + q})
        quotes.append((r['id'], q, p, ln, c))
        times.append(found_results(q) if key == 'results' else found(key, ln))
    g += runs or []
    r['grounds'] = g
    if numbers: r['numbers'] = numbers
    r['found'] = fnd or max(times)
    r['harvested'] = '2026-12-18'
    if native: r['native'] = {'id': native}
    recs.append(r); return r['id']
G = 'CIRISHolon, ONE-READ-1 (campaign 75), the referee alone: Rust on the CPU through grace-sched, 2026-12-07, branch omega/one-read1-run. '
FR = G + 'First read, under the stake as frozen (3b9c1faa); no amendment existed yet. No tier had run.'
A4 = G + 'Read after amendments 1 to 4 were committed, at most 4 threads. No tier had run.'

S('run', 'fact', 'The referee\'s gates were run on 2026-12-07 on the CPU through grace-sched. The instrument for G0 (iii), moving_read.rs, was brought unchanged from omega/moving-read1-run at 06285766 so that the gate reads channel (a) as it stands.',
  'instrument', 'ONE-READ-1 referee (holon-closure one_read)', G + 'Code: one_read.rs (kraus, bloch, bloch_minus_identity, apply_flavour, apply_sector, dilation, reduce), examples/one_read1.rs and holon-baryo/examples/one_read1_baryo.rs.',
  [('gates', 'Run 2026-12-07 on the CPU, through `grace-sched`.'), ('gates', "`src/moving_read.rs` is MOVING-READ-1's instrument brought unchanged from `omega/moving-read1-run` (06285766) so that G0 (iii)")], 'measured')

S('g0', 'fact', 'The report gives G0 as PASS in all three parts. (i) bloch against read_matrix reads 5.7e-16 against a bar of 1e-15. (ii) Every inline copy, flavour and two-sector, equals the shared path\'s carrier form in every bit, and reads against bloch within 4.4e-16. (iii) Channel (a) against kraus reads 8.3e-17.',
  'instrument', 'G0, the shared read path against each inline copy',
  FR + ' G0 (iii) at L = 2 to 4. The flavour and two-sector rows were rewritten at 8f96b5c4, nine minutes after the first commit, when the carrier forms apply_flavour and apply_sector were added. Before the gate was read as PASS a first output printed G0 (ii) RED (predict_persists 2.7e-15); the report calls that a harness fault and keeps the output.',
  [('gates', '| G0 (i) | PASS: `bloch` against `read_matrix` `5.7e-16`; `bloch_minus_identity + I` against `read_matrix` `3.5e-16` (bar `1e-15`) | `g0.txt` |'),
   ('gates', '| G0 (ii), flavour copies | PASS: `apply_flavour` equals `read_vec` in every bit; `read_vec` against `bloch` `4.4e-16`, `persists` `2.2e-16`, `predict_persists` `4.4e-16`;'),
   ('gates', "| G0 (ii), two-sector copies | PASS: `sector_walk`'s readop, frame_sixteen's and frame_words' reads (text-pinned) and walk.rs's rop (an extra copy, reported) equal `apply_sector` in every bit; against the Bloch round trip `3.3e-16` | `baryo_g0.txt` |"),
   ('gates', '| G0 (iii) | PASS: channel (a) against `kraus(P_on s_n, 2 e^-h - 1)` `8.3e-17`; `Channel::Global` against `kraus(I (x) s_n, e^-h)` `5.6e-17` | `g0.txt` |')],
  'measured',
  [N('G0 (i) worst |bloch - read_matrix|', '5.7e-16', 'absolute'), N('G0 (i) worst |bloch_minus_identity + I - read_matrix|', '3.5e-16', 'absolute'),
   N('G0 bar', '1e-15', 'absolute'), N('G0 (ii) read_vec against bloch', '4.4e-16', 'absolute'), N('G0 (ii) persists', '2.2e-16', 'absolute'),
   N('G0 (ii) predict_persists', '4.4e-16', 'absolute'), N('G0 (ii) two-sector copies against the Bloch round trip', '3.3e-16', 'absolute'),
   N('G0 (iii) channel (a) against kraus', '8.3e-17', 'absolute'), N('G0 (iii) Channel::Global against kraus', '5.6e-17', 'absolute')],
  [run('g0.txt', 'the kept output of G0 as the report cites it (second version, 8f96b5c4)'), run('baryo_g0.txt', 'the kept output of the two-sector copies (second version, 8f96b5c4)')], native='G0')

S('g0_ii_bits', 'fact', 'The carriers read through apply_flavour, which equals read_vec in every bit (0 of 3000 components differ), and through apply_sector, which equals readop in every bit (0 of 6000). Each was checked against bloch within 1e-15.',
  'instrument', 'the carrier forms of the shared read', G + 'Added at 8f96b5c4, after the first referee pass had read the two-sector rows through a Bloch round trip.',
  [('gates', '`read_vec`, 0 of 3000 components differ) and `apply_sector` (bit for bit `readop`, 0 of 6000), each checked against `bloch` within')], 'measured',
  [N('components of apply_flavour differing from read_vec', 0, 'components', out_of=3000), N('components of apply_sector differing from readop', 0, 'components', out_of=6000)])

S('g6_ab', 'fact', 'G6 (a) and (b) pass, exact. The seven turning corners\' orbit shares are 0, 1/3, 2/3 and 1 in Q(sqrt 2). Of 65,536 assignments, 1 gives one generation\'s census, the forced one; the squared charges are 192, 36 and 24, and R_A = 16/3, N_A = 2/3 from the shares.',
  'instrument', 'G6 (a) and (b), the spine rows that involve no read', FR + ' Rows (c), (d) and (e) of G6 are not in this report: they belong to the tiers.',
  [('gates', "| G6 (a) | PASS, EXACT: the seven turning corners' orbit shares `0, 1/3, 2/3, 1` in `Q(sqrt 2)` | `g6.txt` |"),
   ('gates', "| G6 (b) | PASS, EXACT: Forced's table; 1 of 65,536 assignments gives one generation's census, the forced one; squared charge `192, 36, 24`; `R_A = 16/3`, `N_A = 2/3` from the shares | `g6.txt` |")],
  'measured', [N('assignments giving one generation\'s census', 1, 'assignments', out_of=65536), N('squared charge, first', 192, 'charge squared'),
   N('squared charge, second', 36, 'charge squared'), N('squared charge, third', 24, 'charge squared')], [run('g6.txt', 'the kept output of G6 (a) and (b)')], native='G6 (a), (b)')


S('g9_first', 'fact', 'At the first read G9\'s 35 nodes read 4.9e-15 relative at worst, inside the frozen bar of 1e-12, and G9\'s N4 was RED: 5.8e-12 relative at worst against the same bar. N4 was within 1.3e-12 at chi = 45 to 90 degrees and up to 5.8e-12 at 15 and 30 degrees.',
  'instrument', 'G9, the node law, as frozen', FR + ' 6 angles by 3 widths. The walk\'s read was taken as bloch_minus_identity(n, 1 - e), after a first harness had read worse.',
  [('gates', '| G9, the 35 nodes | `4.9e-15` relative worst over 6 angles x 3 widths (bar `1e-12`) | `g9.txt` |'),
   ('gates', '| G9, N4 | **RED**: `5.8e-12` relative worst (bar `1e-12`); at `chi = 45°` to `90°` within `1.3e-12`, at `15°` and `30°` up to `5.8e-12` | `g9.txt` |')],
  'measured', [N('G9 nodes, worst relative', '4.9e-15', 'relative'), N('G9 N4, worst relative', '5.8e-12', 'relative'), N('G9 bar as frozen', '1e-12', 'relative'),
   N('G9 N4 at 45 to 90 degrees, within', '1.3e-12', 'relative'), N('turning nodes', 35, 'nodes')], [run('g9.txt', 'the kept output of G9 at the first read')], native='G9')


S('plant_a1p1', 'fact', 'Plant A1-P1, the axis mis-normalised by 1e-9, reads 2.252e6 times amendment 1\'s N4 bar, where the clean run reads at most 0.135 of it (chi = 60 degrees). kraus refuses the plant\'s axis.',
  'instrument', 'plant A1-P1 on G9\'s N4', A4,
  [('gates', 'plant A1-P1 (axis mis-normalised by `1e-9`) at `2.252e6` times the bar, clean at most `0.135` (`chi = 60°`), `kraus` refuses the plant\'s axis | `g9_amend1.txt` |')],
  'measured', [N('A1-P1 over the bar', '2.252e6', 'times the bar'), N('clean, largest over the bar at 60 degrees', '0.135', 'of the bar'), N('axis mis-normalisation', '1e-9', 'relative')],
  [run('g9_amend1.txt', 'the kept output that holds the plant\'s line')], native='A1-P1')

P = G + 'A landing value read on the referee, off the tiers; the stake\'s section 9 gives the value each plant must produce. '
S('plant_p1', 'fact', 'Plant P1 makes the identity read 0.097 to 0.406 over the 18 cases, where the clean run reads 0.', 'instrument', 'plant P1, a T-odd generator', P + 'First read.',
  [('gates', 'P1 the identity `0.097` to `0.406` over the 18 cases (clean `0`);')], 'measured',
  [N('P1 identity', '0.097', 'absolute', low='0.097', high='0.406'), N('cases', 18, 'cases'), N('clean', 0, 'absolute')], [run('baryo_plants.txt', 'the kept output of the two-sector plants (first version)', 0)], native='P1')
S('plant_p2', 'fact', 'Plant P2 makes the origin pay 0.030459 per read, where the clean run reads 1.1e-16.', 'instrument', 'plant P2, the kept axis damped', P + 'First read.',
  [('gates', 'P2 `0.030459` per read (clean `1.1e-16`); P3 `0.01`;')], 'measured', [N('P2 per read', '0.030459', 'per read'), N('clean', '1.1e-16', 'per read')], [run('plants.txt', 'the kept output of the plants')], native='P2')
S('plant_p3', 'fact', 'Plant P3 lands at 0.01.', 'instrument', 'plant P3, the pump substituted for the read', P + 'First read.',
  [('gates', '(clean `1.1e-16`); P3 `0.01`; P5 `rho_ss`')], 'measured', [N('P3', '0.01', 'absolute')], [run('plants.txt', 'the kept output of the plants')], native='P3')
S('plant_p5', 'fact', 'Plant P5 gives rho_ss = 0.106609703822 at 61 degrees, off by 7.1e-3.', 'instrument', 'plant P5, floor 1\'s axis at 61 degrees', P + 'First read.',
  [('gates', 'P5 `rho_ss` `0.106609703822` at `61°`, off by `7.1e-3`;')], 'measured', [N('P5 rho_ss at 61 degrees', '0.106609703822', 'rho_ss'), N('P5 off by', '7.1e-3', 'absolute')], [run('plants.txt', 'the kept output of the plants')], native='P5')
S('plant_p6', 'fact', 'Plant P6 gives F(6) = 0.399437.', 'instrument', 'plant P6, the read placed one sub-step late', P + 'First read. The stake\'s row names F(5) = 0.3994; the report writes F(6).',
  [('gates', 'P6 `F(6) = 0.399437`;')], 'measured', [N('P6 F(6)', '0.399437', 'share')], [run('plants.txt', 'the kept output of the plants')], native='P6')
S('plant_p7', 'fact', 'Plant P7 gives A_phys(10|01) = +2.084197e-3 at 2 kappa, off by 0.81 relative.', 'instrument', 'plant P7, the two-sector width doubled', P + 'This line was rewritten at 8f96b5c4.',
  [('gates', 'P7 `A_phys(10|01)` `+2.084197e-3` at `2 kappa`, off by `0.81` relative;')], 'measured', [N('P7 A_phys(10|01) at 2 kappa', '2.084197e-3', 'A_phys'), N('P7 off by', '0.81', 'relative')], [run('baryo_plants.txt', 'the kept output of the two-sector plants (second version)')], native='P7')
S('plant_p8', 'fact', 'Plant P8 reads -3.3882e-5, where the clean run reads 0. With the carrier form the clean line reads 0 exactly.', 'instrument', 'plant P8, the read damps the population at p = 1', P + 'This line was rewritten at 8f96b5c4.',
  [('gates', 'P8 `-3.3882e-5` (clean `0`);'), ('gates', "P8's clean line now reads `0` exactly.")], 'measured', [N('P8 net per decay', '-3.3882e-5', 'per decay'), N('clean', 0, 'per decay')], [run('baryo_plants.txt', 'the kept output of the two-sector plants (second version)')], native='P8')
S('plant_p9', 'fact', 'Under plant P9, 108 of 108 held modes are not shareable, all with |D_k(15)| above 1 % of the mean, and D_k(15) doubles with T: -16.2, -32.2, -64.2 and -128.3, against a clean -0.331 to -0.333.', 'instrument', 'plant P9, a width that depends on the place', P + 'The stake\'s row quotes the older record\'s 175 of 175; the referee reads its own 108 held modes.',
  [('gates', 'P9 108 of 108 held modes'), ('gates', 'not shareable, all with `|D_k(15)|` above `1 %` of the mean, `D_k(15)` doubling with `T` (`-16.2, -32.2, -64.2, -128.3` against clean')], 'measured',
  [N('held modes not shareable', 108, 'modes', out_of=108), N('D_k(15), first T', '-16.2', 'D'), N('D_k(15), second T', '-32.2', 'D'), N('D_k(15), third T', '-64.2', 'D'), N('D_k(15), fourth T', '-128.3', 'D'), N('clean D_k(15)', '-0.333', 'D', low='-0.333', high='-0.331')], [run('plants.txt', 'the kept output of the plants')], native='P9')
S('plant_p10', 'fact', 'Plant P10 moves the excesses off the offsets by 98.857 %, where the clean run reads 0.107 %. The report says P4 is lane R\'s and gives no value for it.', 'instrument', 'plant P10, the floor-2 width ramped by read moment', P + 'First read.',
  [('gates', 'P10 `98.857 %` (clean `0.107 %`). P4 is lane R\'s.')], 'measured', [N('P10 departure', '98.857', 'percent'), N('clean departure', '0.107', 'percent')], [run('baryo_plants.txt', 'the kept output of the two-sector plants (first version)', 0)], native='P10')

S('fault_g0', 'fact', 'A harness fault was found and fixed before G0 was read: predict_persists was compared inside the quaternion rotation matrix, though it builds its own by Rodrigues, and read 2.7e-15. Compared inside its own rotation it reads 4.4e-16. The first output is kept.',
  'instrument', 'the referee\'s G0 harness', FR + ' The kept first output prints "GATE G0 (ii) [this crate\'s copies]: RED" against the 1e-15 bar; the fix and both outputs are in one commit.',
  [('gates', '- `g0_first_harness_fault.txt`: `predict_persists` was compared inside the quaternion rotation matrix, though it builds its own by'), ('gates', 'Rodrigues (`2.7e-15`); compared inside its own rotation it reads `4.4e-16`.')], 'measured',
  [N('predict_persists, first harness', '2.7e-15', 'absolute'), N('predict_persists, inside its own rotation', '4.4e-16', 'absolute')], [run('g0_first_harness_fault.txt', 'the kept first output')])
S('fault_g9', 'fact', 'A second harness fault was found and fixed before G9 was read: the walk\'s read was taken as bloch(n, e) - I, which loses digits far below the width, and gave 3.7e-13 at the nodes and 1.5e-9 at N4. The first output is kept.',
  'instrument', 'the referee\'s G9 harness', FR + ' With bloch_minus_identity(n, 1 - e) the nodes read 4.9e-15 and N4 5.8e-12.',
  [('gates', '- `g9_first_harness_fault.txt`: the walk\'s read was taken as `bloch(n, e) - I`, which loses digits far below the width (nodes'), ('gates', '`3.7e-13`, N4 `1.5e-9`); `bloch_minus_identity(n, 1 - e)`, the same Kraus form written for `R - I`, gives the numbers above.')], 'measured',
  [N('nodes, first harness', '3.7e-13', 'relative'), N('N4, first harness', '1.5e-9', 'relative')], [run('g9_first_harness_fault.txt', 'the kept first output')])

S('n4_cause', 'conclusion', 'The report concludes that N4\'s residual is the rounding of the read\'s own matrix entries, not the axis\'s norm. n . n rounds to exactly 1 in f64 at all six grid angles, and D_R carries a few u beta in each entry, which fixes the near-origin rate only to a few u beta: up to 2.0e-18 where the rates are 6e-8 to 6e-5. A first reading had said the axis\'s norm.',
  'instrument', 'the cause of G9 N4\'s residual', G + 'Written at f5b14484 from the diagnostic amend1_g9diag.txt, after the red read and before amendment 1 was committed.',
  [('gates', "- N4's residual is the rounding of the read's own matrix entries, not the axis's norm (a first reading here said the axis's norm;"), ('gates', 'a few `u beta` in each entry, which fixes the near-origin rate only to a few `u beta` (`|Gamma_walk - Gamma_exact|` up to `2.0e-18`')], 'measured',
  [N('|Gamma_walk - Gamma_exact|, largest', '2.0e-18', 'rate'), N('rates', '6e-8', 'rate', low='6e-8', high='6e-5')], [run('amend1_g9diag.txt', 'the kept diagnostic')])
S('amend1_bar', 'choice', 'Amendment 1 sets N4\'s bar to max(1e-12 Gamma, 16 u beta) per rate. It was frozen on 2026-12-07 and says both its bars were set after the red value was seen, each derived from rounding and checked against a plant. It names nobody who ruled.',
  'method', 'G9 N4\'s bar', 'ONE-READ-1, amendment 1, frozen 2026-12-07 and committed alone on main at 46ed5a3c, before any tier read and after the referee\'s first gates. The 35 nodes\' bar is unchanged.',
  [('gates', '`max(1e-12 Gamma, 16 u beta)` per rate.'), ('amend1', 'Both bars below were set after those values were seen. Each is derived from the rounding of the quantities involved, not from the'),
   ('amend1', '- **G9\'s N4 was red as frozen.** The walk\'s ratio `Gamma(0.1 e)/Gamma(0.05 e)` was off the exact cubic by up to `5.8e-12` relative at')], fnd=ctime('46ed5a3c'), native='amendment 1, section 1')

S('exact_rows', 'fact', 'The EXACT rows on the two-sector carrier hold bit for bit through the shared path\'s carrier form apply_sector: G2\'s offset-1 equality reads 0 on the three rungs, A4 reads 0, and the p edges read 0 in 108 of 108 cases.',
  'instrument', 'the EXACT rows of G2, G3 and G7 through apply_sector', G + 'On the referee, at 8f96b5c4; the tier TS did not exist.',
  [('gates', "- The EXACT rows on the two-sector carrier (G2's offset-1 equality, G3's A4, G7's `p` edges) hold bit for bit through the shared"), ('gates', "path's carrier form `apply_sector` (`baryo_exact.txt`: G2 `0` on the three rungs, A4 `0`, the `p` edges `0` in 108 of 108 cases).")], 'measured',
  [N('p edge cases reading 0', 108, 'cases', out_of=108), N('G2 offset-1 difference', 0, 'absolute'), N('A4 net', 0, 'absolute')], [run('baryo_exact.txt', 'the kept output')])
S('round_trip', 'fact', 'Through a Bloch round trip (bloch, then back to (A, B, X)) G2 and A4 still read 0, and the p edges read nonzero in 94 of 108 cases, the largest 8.0e-15. The report says the round trip rewrites the kept part\'s bits.',
  'instrument', 'the Bloch round trip on the two-sector carrier', G + 'On the referee, at 8f96b5c4.',
  [('gates', 'Through a Bloch round trip (`bloch`, then back to `(A, B, X)`) G2 and A4 still read `0`, and the `p` edges read nonzero in 94 of'), ('gates', "108, largest `8.0e-15`: the round trip rewrites the kept part's bits.")], 'measured',
  [N('p edge cases reading nonzero through the round trip', 94, 'cases', out_of=108), N('largest', '8.0e-15', 'absolute')], [run('baryo_exact.txt', 'the kept output')])

S('g0_iii_l12', 'fact', 'G0 (iii) at L = 12 passes under amendment 4\'s bound B(n, h) = E_K(n, h) + 4 u. Over 200 draws, every one printed, |Channel::A - kraus|_F / |rho|_F over B has median 1.406e-2, largest 1.740e-2 and smallest 1.19e-2. G0 (iii) at L = 2 to 4 stands as read, 8.3e-17 against the frozen 1e-15.',
  'instrument', 'G0 (iii) at floor 4\'s own size', A4 + ' 200 draws, 50 at h = 2/512, seed 0x0e_0e_ad_12; B is 168.2 u = 1.867e-14 at h = 2/512.',
  [('gates', "| G0 (iii) at `L = 12` under amendment 4's `B(n, h) = E_K(n, h) + 4 u` (`168.2 u = 1.867e-14` at `h = 2/512`) | PASS: 200 draws (50 at `h = 2/512`), seed `0x0e_0e_ad_12`, every draw printed; `|Channel::A - kraus|_F / |rho|_F` over `B`: median `1.406e-2`, largest `1.740e-2`, smallest `1.19e-2` | `g0_l12.txt` |"),
   ('gates', 'G0 (iii) at `L = 2` to `4` stands as read (`8.3e-17` against the frozen `1e-15`).')], 'measured',
  [N('draws', 200, 'draws'), N('ratio to B, median', '1.406e-2', 'of the bound'), N('ratio to B, largest', '1.740e-2', 'of the bound'), N('ratio to B, smallest', '1.19e-2', 'of the bound'), N('B at h = 2/512', '1.867e-14', 'absolute')],
  [run('g0_l12.txt', 'the kept output, every draw printed')], native='G0 (iii) at L = 12')
S('plant_a4p1', 'fact', 'Plant A4-P1 (c0 + 1e-9 in the kraus copy only) was caught: every draw is red, with ratios from 1.33e4 to 2.36e4 and median 1.90e4, above the derived order of 3,000.',
  'instrument', 'plant A4-P1 on G0 (iii) at L = 12', A4,
  [('gates', '| plant A4-P1 (`c0 + 1e-9` in the `kraus` copy only) | caught: every draw red, ratio `1.33e4` to `2.36e4` (median `1.90e4`), above the derived order of `3,000` | `g0_l12.txt` |')], 'measured',
  [N('A4-P1 ratio, median', '1.90e4', 'of the bound', low='1.33e4', high='2.36e4'), N('derived order', 3000, 'of the bound')], [run('g0_l12.txt', 'the kept output')], native='A4-P1')
S('excess_harness', 'fact', 'Off the grid at K = 17, p = 0.4, kappa = 0.7, the excess harness\'s 2 f(512) - f(256) equals bias_scan\'s a_lim in every bit (-2.8938457888e-3). The operator form reads -2.8938457897e-3 and the dilated form -2.8938457889e-3, and the carrier bits equal the instrument at all six rungs.',
  'instrument', 'the excess harness against bias_scan\'s a_lim', A4 + ' Amendment 4, item 3. Off every staked point.',
  [('gates', "the harness's `2 f(512) - f(256)` equals `bias_scan`'s `a_lim` in every bit (`-2.8938457888e-3`, err `6.22e-7`); operator `-2.8938457897e-3`, dilated `-2.8938457889e-3`; carrier bits equal the instrument at all six rungs | `excess_offgrid_alim.txt` |")], 'measured',
  [N('a_lim, harness and bias_scan', '-2.8938457888e-3', 'per decay'), N('a_lim err', '6.22e-7', 'per decay'), N('a_lim, operator form', '-2.8938457897e-3', 'per decay'), N('a_lim, dilated form', '-2.8938457889e-3', 'per decay')],
  [run('excess_offgrid_alim.txt', 'the kept output')])

# the five kernels against the Rust referee, from the results
T = 'CIRISHolon, ONE-READ-1 (campaign 75), read 2026-12-08 and 2026-12-09 under the stake and amendments 1 to 6, each tier on its own certified kernel bound by sha256 (amendment 5, item 3), every call replayed on that tier\'s Rust referee. '
S('replay_first', 'fact', 'The report says each tier was read on its own certified kernel, with every call replayed bit for bit on that tier\'s Rust referee before any row printed.',
  'instrument', 'the tier hosts\' replay check', T + 'The report does not say whether a referee shares code or text with its kernel; not found yet, searched in ONE_READ1_RESULTS.md, REFEREE_GATES.md and amendments 5, 7 and 8.',
  [('results', 'bindings (`one_read1/LETTERS.md`). Read 2026-12-08 and 2026-12-09, each tier on its own certified kernel, every call replayed bit')], 'measured')
S('kernel_wc_kind0', 'fact', 'WC\'s kind 0 pass on kernel 539bbb3a made 123 sessions and 40,722,592 calls, with 0 refused and 0 differing from the referee Words in kernel mode.',
  'instrument', 'kernel 539bbb3a (WC, SPEC_WC amendment 1\'s letter) against its Rust referee Words', T + 'Floors 1 and 5. Host oneread_wc.mjs and referee oneread_wc_ref at 07481964. A first attempt had stopped after 62 sessions on a missing file, with no row printed.',
  [('results', '123 sessions, 40,722,592 calls, 0 refused, 0 differing from `Words` (kernel mode). Host `oneread_wc.mjs` and referee'), ('results', "### WC (floors 1 and 5), the kind 0 pass, on SPEC_WC amendment 1's letter's kernel `539bbb3a…` (`fadc5bf9`)")], 'measured',
  [N('sessions', 123, 'sessions'), N('calls', 40722592, 'calls'), N('refused', 0, 'calls'), N('returns differing from the referee', 0, 'calls', out_of=40722592)],
  [run('tier_WC_kind0.txt', 'the tier\'s kept output'), run('tier_WC_kind0_logs.sha256', 'the manifest of the call logs, which are kept outside git')])
S('kernel_wc_op', 'fact', 'WC\'s operator pass on kernel 6fe2bdea made 36 sessions and 1,611,966 calls, with 0 refused and 0 differing.',
  'instrument', 'kernel 6fe2bdea (WC, SPEC_WC amendment 2\'s letter) against its Rust referee', T + 'The carrier side is the committed tier_WC_kind0.json (amendment 6, item 2).',
  [('results', '36 sessions, 1,611,966 calls, 0 refused, 0 differing. The carrier side is the committed `tier_WC_kind0.json` (sha256'), ('results', "### WC, the operator pass, on SPEC_WC amendment 2's letter's kernel `6fe2bdea…` (`9c461d56`)")], 'measured',
  [N('sessions', 36, 'sessions'), N('calls', 1611966, 'calls'), N('refused', 0, 'calls'), N('returns differing from the referee', 0, 'calls', out_of=1611966)],
  [run('tier_WC_op.txt', 'the tier\'s kept output'), run('tier_WC_op_logs.sha256', 'the manifest of the call logs')])
S('kernel_r_a5', 'fact', 'Lane R on kernel 7a6214de made 3,564 sessions and 263,315,448 calls, with 0 differing. The results\' line for this kernel gives no count of refusals.',
  'instrument', 'kernel 7a6214de (lane R, SPEC_S1X amendment 5\'s letter) against its Rust referee ApiR', T + 'Floor 4, L = 12, read first, on 2026-12-08.',
  [('results', "Amendment 5's kernel: 3,564 sessions, 263,315,448 calls, 0 differing (`ONE_READ1_RESULTS_LANE_R.md`). G4 PASS (`Gamma_1` within"), ('results', "### Lane R (floor 4), on SPEC_S1X amendment 5's letter's kernel `7a6214de…` (`08204c7e`) and amendment 6's `c2e47b50…` (`90931bb1`)")], 'measured',
  [N('sessions', 3564, 'sessions'), N('calls', 263315448, 'calls'), N('returns differing from the referee', 0, 'calls', out_of=263315448)],
  [run('tier_R.txt', 'the tier\'s kept output')])
S('kernel_r_a6', 'fact', 'Lane R on kernel c2e47b50, for campaign 131 (ii) only, made 486 sessions and 47,850,588 calls, with 0 refused and 0 differing from ApiR.',
  'instrument', 'kernel c2e47b50 (lane R, SPEC_S1X amendment 6\'s letter) against its Rust referee ApiR', T + 'The turned axis, on 2026-12-09.',
  [('results', "Amendment 6's kernel, campaign 131 (ii) only: 486 sessions, 47,850,588 calls, 0 refused, 0 differing from `ApiR`")], 'measured',
  [N('sessions', 486, 'sessions'), N('calls', 47850588, 'calls'), N('refused', 0, 'calls'), N('returns differing from the referee', 0, 'calls', out_of=47850588)],
  [run('tier_R_a6.txt', 'the tier\'s kept output'), run('tier_R_a6_logs.sha256', 'the manifest of the call logs')])
S('kernel_ts', 'fact', 'TS on kernel 06805289 made 98 sessions and 8,110 calls, with 0 refused and 0 differing from the referee Ts in kernel mode.',
  'instrument', 'kernel 06805289 (TS, letter (c)) against its Rust referee Ts', T + 'Floors 2 and 3, host oneread_ts.mjs at d2f1dd52, first read at 201b67f0 on 2026-12-09 11:23, after amendment 7 was frozen (10:01) and before its binding was written. TS\'s letter (c) was written on a void plant and waits for a ruling.',
  [('results', '98 sessions, 8,110 calls, 0 refused, 0 differing from `Ts` (kernel mode). Host `oneread_ts.mjs` at `d2f1dd52`.'), ('results', "### TS (floors 2 and 3), on TS's certified kernel `06805289…`, letter (c) (`201b67f0`)")], 'measured',
  [N('sessions', 98, 'sessions'), N('calls', 8110, 'calls'), N('refused', 0, 'calls'), N('returns differing from the referee', 0, 'calls', out_of=8110)],
  [run('tier_ts.txt', 'the tier\'s kept output'), run('tier_ts_logs.sha256', 'the manifest of the call logs')])
S('plants_all', 'fact', 'The branch table says FAULT does not fire: G0 to G9 are green; P1 to P3 and P5 to P10 land on the referee and P4 on lane R; A5-P1 is refused on every host, and A5-P2 stops the TS host before any row.',
  'instrument', 'the plants of section 9 and amendment 5', T + 'Section 10 read once on 2026-12-09. G9 is green under amendment 1\'s bar; under the bar as frozen its N4 row had read RED on the referee.',
  [('results', '| FAULT | any gate red, or a plant failing | does not fire: G0 to G9 green; P1 to P3 and P5 to P10 land on the referee (`REFEREE_GATES.md`), P4 on lane R (SPEC_S1X amendment 4); A5-P1 refused on every host, A5-P2 stops the TS host before any row |')], 'measured')
S('logs_outside_git', 'fact', 'The call logs are kept outside git. Each log\'s sha256 and call count is in its tier\'s json, with a manifest of the gzipped files beside it.',
  'record', 'ONE-READ-1\'s call logs', T + 'Under the lead session\'s ruling on the logs (ONE_READ1_RULING_LOGS.md). The logs themselves are not found yet in any pushed branch; searched: git log --all under conformance/omega/one_read1, which holds the manifests only.',
  [('results', "- **Call logs** are outside git (`/home/emoore/CIRISHolon/.claude/oneread_tier_<t>_logs/`), each log's sha256 and call count in its")], 'measured')
S('logs_overwritten', 'fact', 'On TS, three of the G3 ladder sessions share their names with section 8 sessions, whose logs were written over theirs. The three logs\' sha256 and counts stand in tier_ts.json, and the report says the host regenerates them from the certified kernel.',
  'record', 'TS\'s call logs', T,
  [('results', "sessions, whose logs were written over theirs; the three logs' sha256 and counts stand in `tier_ts.json`, and the host regenerates")], 'measured',
  [N('G3 ladder logs written over', 3, 'logs')], [run('tier_ts.json', 'the tier\'s record, which holds the three logs\' digests and counts')])
S('ts_letter_owed', 'question', 'TS\'s letter is (c), written on a void plant, and waits for a ruling: plant TP17 reaches no returned bit and cannot convict. Its replacement is put to the research lead, and the letter is to be read again once TSG7\'s passes are in.',
  'record', 'TS\'s certification letter', T + 'The report says that under amendment 7 the letter moves no row of ONE-READ-1.',
  [('results', "- **TS's letter is (c), written on a void plant, pending a ruling.** SPEC_TS's device plant TP17 moved `TAB_EXP4[45]`, which is"), ('results', "session puts its replacement to the research lead; TS's letter is read again once TSG7's passes are in. Under amendment 7 the")], 'open')

# rulings
S('amend5_own_kernel', 'choice', 'Amendment 5, item 3, fixes that each tier\'s rows are read on that tier\'s own certified kernel.wasm, bound by its sha256, with a host refusing any other digest. No row is read on a joined kernel, and no tier\'s bits are compared with another\'s: each tier is held to its own referee. The campaign\'s lead session ruled it on 2026-12-08; it is not a ruling of the research lead.',
  'method', 'which kernel reads which rows', 'ONE-READ-1, amendment 5, committed alone on 2026-12-08 before any tier read (5c8a3beb on omega/one-read1-run, cb3d429a on main, 7c2d7bd2 on omega/one-read1-hosts, one blob). The three hosts\' dry runs off every staked point had been seen.',
  [('amend5', "**Fixed.** Each tier's rows are read on that tier's own certified `kernel.wasm`. The host binds the kernel by its sha256, and"), ('amend5', 'kernel. No row compares one tier\'s bits with another tier\'s: each tier is held to its own referee.'),
   ('amend5', '- The campaign\'s lead session ruled each item on 2026-12-08: items 1 to 5 after reading the three hosts\' dry runs described above,')], native='amendment 5, item 3')
S('amend5_order', 'choice', 'Amendment 5, item 6, fixes the order of the read: one tier at a time, each output committed with its sha256 before the next tier\'s first staked call; the branches read once; no row read twice except under an amendment committed alone that says what was seen. A host stopped by its replay check has not read. The lead session ruled it on 2026-12-08.',
  'method', 'the order of ONE-READ-1\'s read', 'ONE-READ-1, amendment 5, committed alone on 2026-12-08 before any tier read. Amendment 7 later replaced the clauses on when TS\'s rows and the branches are read, and kept the rest.',
  [('amend5', '- **No row is read twice,** except under an amendment committed alone that says what was seen.'), ('amend5', '- **A host stopped by its replay check** (a return differing from the referee, or a refusal) before its rows are printed has not'),
   ('amend5', 'item 6 with them, and item 7 on reading both records. None is a ruling of the research lead.')], native='amendment 5, item 6')
S('amend7_ruling', 'choice', 'Amendment 7 says TS\'s rows are read once TS\'s outcome (d) is excluded on the record by a binding committed alone before TS\'s first staked call. The research lead ruled one sentence of it on 2026-12-09, answering "Yes, proceed"; the binding, its check, the times and the plants are the lead session\'s drafting.',
  'method', 'when TS\'s rows and the branches are read', 'ONE-READ-1, amendment 7, frozen 2026-12-09 at 10:01 on main (79907863) after one blind review. Lane R\'s rows and TS\'s results file had been seen; no TS row at a staked point had been read.',
  [('amend7', "section 8's excess and unit `X`) are read on TS's certified kernel once TS's outcome (d) is excluded on the record by 2.2."), ('amend7', '... Shall I write it?" He answered: "Yes, proceed". That sentence is what he ruled.'),
   ('amend7', 'times (2.1, 2.4), what stands (2.5) and the plants. None of those is a ruling of the research lead.')], native='amendment 7')
S('rereads_before_amend8', 'fact', 'TS\'s rows were read a second and a third time on 2026-12-09 with no amendment committed first, though amendment 7, section 2.5, requires one. The second read\'s tier_ts.txt is byte-identical to the first read\'s; the third equals it but for the lead-word line. Amendment 8 says the order is the lead session\'s fault.',
  'record', 'the second and third reads of TS\'s rows', 'ONE-READ-1, kernel 06805289, 2026-12-09: the rereads committed at 6195389b (12:04) after the binding\'s check passed; amendment 8 written after them and committed alone at d9f647e0 (13:25). Made on the research lead\'s question "Why no reread?".',
  [('amend8', 'except under an amendment committed alone that says what was seen"). The order is the fault of the lead session, and'), ('amend8', "  - The second, under the first read's lead word: its `tier_ts.txt` is byte-identical to the first read's."),
   ('amend8', 'and its 94 call logs equal the first read\'s in every line but the directory of the table files.')], 'measured',
  [N('call logs of the third read equal to the first read\'s but for a directory', 94, 'logs')],
  [run('tier_ts.txt', 'the first read\'s output, to which the second is byte-identical'), run('tier_ts_reread.txt', 'the third read\'s output'), run('TS_REREAD.md', 'the reread\'s record')], native='amendment 8')
S('amend8_binds', 'choice', 'Amendment 8 binds that TS\'s rows count from the first read, at 201b67f0, and that the second and third reads are replays of it that add no row and decide no branch. The campaign\'s lead session wrote it on 2026-12-09, after the reads, and says so.',
  'method', 'which read of TS\'s rows counts', 'ONE-READ-1, amendment 8, written 2026-12-09 by the lead session and committed alone at d9f647e0, 1 h 21 min after the rereads were committed. No row, grid point, bar, gate, plant or branch changes.',
  [('amend8', "1. TS's rows count from the first read, at `201b67f0`, as the ruling and the results state. The second and third reads"), ('amend8', 'Written 2026-12-09 by the campaign\'s lead session and committed alone. It records two reads of TS\'s rows that were made')], native='amendment 8, item 1')


# ---- mended after the second reader's objections (2026-12-18): statements the report bears out ----
S('g0_i_minus_identity', 'fact', "G0 (i) passes. bloch_minus_identity + I against read_matrix reads 3.5e-16, and bloch against read_matrix 5.7e-16, each against a bar of 1e-15.",
  'instrument', 'G0 (i), bloch and the R - I form against read_matrix', FR,
  [('gates', '| G0 (i) | PASS: `bloch` against `read_matrix` `5.7e-16`; `bloch_minus_identity + I` against `read_matrix` `3.5e-16` (bar `1e-15`) | `g0.txt` |')], 'measured',
  [N('G0 (i) worst |bloch_minus_identity + I - read_matrix|', '3.5e-16', 'absolute'), N('G0 (i) worst |bloch - read_matrix|', '5.7e-16', 'absolute'), N('G0 bar', '1e-15', 'absolute')],
  [run('g0.txt', 'the kept output of G0 as the report cites it (second version, 8f96b5c4)')], native='G0 (i)')
S('g0_ii_flavour', 'fact', "G0 (ii) passes for the flavour copies. The report gives bit equality for apply_flavour against read_vec only. Against bloch it gives differences: read_vec 4.4e-16, persists 2.2e-16 and predict_persists 4.4e-16. held_charge's three loops call read_vec, which the report checks by text.",
  'instrument', 'G0 (ii), the flavour copies against the shared path',
  FR + " The row was rewritten at 8f96b5c4, nine minutes after the first commit, when the carrier form apply_flavour was added. A first output had printed G0 (ii) RED (predict_persists 2.7e-15); the report calls that a harness fault and keeps the output. The results' summary of this row reads 'every bit equal to the shared path' for every inline copy; this report gives that for apply_flavour and read_vec, and gives persists and predict_persists as differences from bloch.",
  [('gates', '| G0 (ii), flavour copies | PASS: `apply_flavour` equals `read_vec` in every bit; `read_vec` against `bloch` `4.4e-16`, `persists` `2.2e-16`, `predict_persists` `4.4e-16`;')], 'measured',
  [N('G0 (ii) read_vec against bloch', '4.4e-16', 'absolute'), N('G0 (ii) persists against bloch', '2.2e-16', 'absolute'), N('G0 (ii) predict_persists against bloch', '4.4e-16', 'absolute'), N('G0 bar', '1e-15', 'absolute')],
  [run('g0.txt', 'the kept output of G0 as the report cites it (second version, 8f96b5c4)')], native='G0 (ii), flavour copies')
S('g0_ii_sector', 'fact', "G0 (ii) passes for the two-sector copies. sector_walk's readop, frame_sixteen's and frame_words' reads (pinned by text) and walk.rs's rop, an extra copy, equal apply_sector in every bit. Against the Bloch round trip they read 3.3e-16.",
  'instrument', 'G0 (ii), the two-sector copies against the shared path', FR + ' The row was rewritten at 8f96b5c4, when the carrier form apply_sector was added.',
  [('gates', "| G0 (ii), two-sector copies | PASS: `sector_walk`'s readop, frame_sixteen's and frame_words' reads (text-pinned) and walk.rs's rop (an extra copy, reported) equal `apply_sector` in every bit; against the Bloch round trip `3.3e-16` | `baryo_g0.txt` |")], 'measured',
  [N('G0 (ii) two-sector copies against the Bloch round trip', '3.3e-16', 'absolute')],
  [run('baryo_g0.txt', 'the kept output of the two-sector copies (second version, 8f96b5c4)')], native='G0 (ii), two-sector copies')
S('g0_iii_global', 'fact', "G0 (iii) passes. Channel::Global against kraus(I (x) s_n, e^-h) reads 5.6e-17, and channel (a) against kraus(P_on s_n, 2 e^-h - 1) reads 8.3e-17.",
  'instrument', 'G0 (iii), the two channels against kraus', FR + " At L = 2 to 4. The stake's G0 (iii) names Channel::A on a plane site only; the report gives Channel::Global beside it.",
  [('gates', '| G0 (iii) | PASS: channel (a) against `kraus(P_on s_n, 2 e^-h - 1)` `8.3e-17`; `Channel::Global` against `kraus(I (x) s_n, e^-h)` `5.6e-17` | `g0.txt` |')], 'measured',
  [N('G0 (iii) Channel::Global against kraus', '5.6e-17', 'absolute'), N('G0 (iii) channel (a) against kraus', '8.3e-17', 'absolute')],
  [run('g0.txt', 'the kept output of G0 as the report cites it (second version, 8f96b5c4)')], native='G0 (iii)')
S('g8_not_printed', 'fact', "The report says G8's worst difference is taken over the six grid angles, and that the values themselves are not printed.",
  'instrument', "G8, what the referee's output holds", FR,
  [('gates', '| G8 | PASS: worst `1.1e-14` relative over the six grid angles (bar `1e-13`); the values themselves are not printed | `g8.txt` |')], 'measured',
  [N('grid angles', 6, 'angles')], [run('g8.txt', 'the kept output of G8')], native='G8')
G6W = FR + " G6 (c), (d) and (e) are not in this report. Amendment 5, item 4, later moved G6 (c)'s CPT identity to the referee at its banked 0, EXACT (REFEREE_G1_G5.md); the stake gives (d) to lane R and (e) to WC."
S('g6_a', 'fact', "G6 (a) passes, exact: the seven turning corners' orbit shares are 0, 1/3, 2/3 and 1 in Q(sqrt 2).",
  'instrument', 'G6 (a), the corner orbit shares', G6W,
  [('gates', "| G6 (a) | PASS, EXACT: the seven turning corners' orbit shares `0, 1/3, 2/3, 1` in `Q(sqrt 2)` | `g6.txt` |")], 'measured',
  [N('turning corners', 7, 'corners')], [run('g6.txt', 'the kept output of G6 (a) and (b)')], native='G6 (a)')
S('g6_b', 'fact', "G6 (b) passes, exact, on Forced's table. Of 65,536 assignments, 1 gives one generation's census, the forced one. The squared charges are 192, 36 and 24, and R_A = 16/3 and N_A = 2/3 come from the shares.",
  'instrument', 'G6 (b), the Forced table and the squared charge', G6W,
  [('gates', "| G6 (b) | PASS, EXACT: Forced's table; 1 of 65,536 assignments gives one generation's census, the forced one; squared charge `192, 36, 24`; `R_A = 16/3`, `N_A = 2/3` from the shares | `g6.txt` |")], 'measured',
  [N("assignments giving one generation's census", 1, 'assignments', out_of=65536), N('squared charge, first', 192, 'charge squared'), N('squared charge, second', 36, 'charge squared'), N('squared charge, third', 24, 'charge squared')],
  [run('g6.txt', 'the kept output of G6 (a) and (b)')], native='G6 (b)')
S('g9_amend1_log', 'fact', "The kept output of G9 under amendment 1 prints, for each N4 case, the two rates over their bar and the ratio's difference beside its bar, the sum of the two relative bars. It closes: worst over the nodes 2.716e-14 relative (bar 1e-12); N4's largest read over its amended bar 2.260e-1 (bar 1); GATE G9: PASS.",
  'instrument', "G9's kept output under amendment 1, with the ratio's check", A4 + " The report's own row gives the largest read over the bar and does not give the ratio's check. The output does not say whether its 'largest read' takes in the ratio.",
  [('g9log', "    the ratio Gamma(0.1 e)/Gamma(0.05 e) within the sum of the two relative bars"), ('g9log', "  worst over the nodes 2.716e-14 relative (bar 1e-12); N4's largest read over its amended bar 2.260e-1 (bar 1)"), ('g9log', 'GATE G9: PASS')], 'measured',
  [N('G9 nodes, worst relative', '2.716e-14', 'relative'), N("N4's largest read over its amended bar", '2.260e-1', 'of the bar')],
  [run('g9_amend1.txt', 'the kept output of G9 under amendment 1')], native='G9 under amendment 1')
S('plant_p4_owed', 'question', "The report gives no landing value for plant P4. It says P4 is lane R's, and the kept output says it was not run here. The value is not found yet.",
  'instrument', 'plant P4, floor 4\'s plane read at the record\'s width', P + "Searched: REFEREE_GATES.md at c97b2d4b and the kept plants.txt. The results' branch table says P4 lands on lane R (SPEC_S1X amendment 4); that record is outside the reports read for this harvest.",
  [('gates', "P10 `98.857 %` (clean `0.107 %`). P4 is lane R's."), ('plantslog', "=== P4 is lane R's (Gamma_1 at L = 12); not run here")], 'open', native='P4')
S('a1_plants_owed', 'question', "Amendment 1 adds four plants. The report gives a landing value for A1-P1 only. For A1-P2, A1-P3 and A1-P4 it gives none: not found yet in this report.",
  'instrument', "amendment 1's plants A1-P2 to A1-P4", G + "Searched: REFEREE_GATES.md at c97b2d4b, which names A1-P1 alone. The run plan at the same commit says A1-P1 to A1-P4 landed and gives no value. The commit that first ran A1-P1 (f5b14484) names A1-P2 in its message. Amendment 1's own table gives each plant's landing as known before it was drafted, in records_flavour.txt, records_sector.txt and amend1_*.txt, which were not read as reports here.",
  [('amend1', '2, 3 and 5 through the operator form, with derived bars; how `beta` is formed. It adds four plants. Nothing else in the stake'), ('runplan', '2. Plants on the referee: P1 to P3, P5 to P10, A1-P1 to A1-P4, A2-P1 to A2-P5, A4-P1 landed. P4 lands on lane R.')], 'open', native='A1-P2, A1-P3, A1-P4')
assert BLAME_OF('gates', 36) == full('f5b14484') and ctime('f5b14484') < ctime('46ed5a3c') < ctime('c97b2d4b')
S('report_says_drafted', 'fact', "The report's last version still calls amendment 1 'drafted' where it gives N4's cause. That line was written at 21:23 on 2026-12-07, 17 minutes before amendment 1 was frozen and committed, and the report's later commit at 23:57 left it as it was.",
  'record', "the referee report's own text on amendment 1", G + "From git: line 36 of REFEREE_GATES.md at c97b2d4b is blamed to f5b14484 (21:23:42); amendment 1 is 46ed5a3c (21:40:47); the report's last commit is c97b2d4b (23:57:05), which added the section 'After amendments 1 to 4'.",
  [('gates', 'where the rates are `6e-8` to `6e-5`). Amendment 1 (`../ONE_READ1_AMEND1.md`, drafted) sets N4\'s bar to'), ('amend1', 'Frozen 2026-12-07, committed alone on main before any tier read of ONE-READ-1. It amends `ONE_READ1_STAKE.md` (frozen')], 'measured', fnd=ctime('c97b2d4b'))

S('kernel_r_a5_calls', 'fact', "Lane R on kernel 7a6214de made 3,564 sessions and 263,315,448 calls, with 0 differing. The results' line for this kernel gives no count of refusals and names no referee. Lane R's own results file, which that line cites, gives 0 refused and 0 returns differing from ApiR in any bit.",
  'instrument', "kernel 7a6214de (lane R, SPEC_S1X amendment 5's letter) against its referee", T + 'Floor 4, L = 12, read first, on 2026-12-08.',
  [('results', "Amendment 5's kernel: 3,564 sessions, 263,315,448 calls, 0 differing (`ONE_READ1_RESULTS_LANE_R.md`). G4 PASS (`Gamma_1` within"), ('results', "### Lane R (floor 4), on SPEC_S1X amendment 5's letter's kernel `7a6214de…` (`08204c7e`) and amendment 6's `c2e47b50…` (`90931bb1`)"),
   ('laner', "- **Calls:** `3,564` sessions (`73,882` calls per session), `263,315,448` calls total, `0` refused, `0` returns differing from `ApiR` in any bit.")], 'measured',
  [N('sessions', 3564, 'sessions'), N('calls', 263315448, 'calls'), N("refused, in lane R's own results file", 0, 'calls'), N('returns differing from the referee', 0, 'calls', out_of=263315448)],
  [run('tier_R.txt', "the tier's kept output")])
S('order_of_read', 'fact', "The report gives the order of the read as lane R, the letters bound, WC kind 0, WC operator, lane R's campaign 131 (ii), then TS. It says each tier's output was committed before the next tier's first staked call.",
  'record', "the order of ONE-READ-1's tier reads", T + "The commits it names are dated 2026-12-08T17:13 (08204c7e), 2026-12-09T10:02 (fadc5bf9), 10:05 (9c461d56), 10:29 (90931bb1) and 11:23 (201b67f0). The call logs are outside git under the lead session's ruling on the logs. A manifest of lane R's first read's gzipped logs is not found yet: searched git log --all under conformance/omega/one_read1, which holds manifests for the other four reads; lane R's results file says each log's sha256 and call count are in tier_R.json.",
  [('results', '- **Order of the read** (amendment 5, item 6): lane R (`08204c7e`), the letters bound (`52bd1e2b`, `26b41ce6`), WC kind 0'), ('results', "(`fadc5bf9`), WC operator (`9c461d56`), lane R 131 (ii) (`90931bb1`), TS (`201b67f0`). Each tier's output was committed before")], 'measured')
S('ruling_logs', 'choice', "The campaign's lead session ruled on 2026-12-08 that for the call logs 'committed' is met by committing each log's sha256 and call count in the tier's json, with the logs' bytes kept outside git and a manifest of the gzipped files beside the json. It is not a ruling of the research lead. Lane R's staked read had started seconds before the ruling's commit; no row had been printed.",
  'method', "where a tier read's call logs are kept", "ONE-READ-1, the ruling on the logs, committed alone at 08:08:08 on 2026-12-08 (bfbb1fc1) and corrected in the next commit (5b576918). Lane R's logs come to about 450 MB gzipped. Amendment 5, item 6, as written has the call logs committed.",
  [('rlogs', '**Ruled.** For the call logs, "committed" is met by committing, in `tier_<t>.json`, each log\'s sha256 (taken on the'), ('rlogs', "2026-12-08. A ruling of the campaign's lead session, not of the research lead. Committed alone at 08:08:08 (`bfbb1fc1`), and"),
   ('rlogs', 'been queued waiting for memory and had started seconds before the commit; the first version of this file said it "had not')], native='ruling on the logs')
S('wc_kind0_first_stop', 'fact', "WC's kind 0 read was started twice. The first job, 094133-914a8c, started at 09:41 on 2026-12-09, ran 62 sessions with each replay equal, and stopped after 61 s on a file missing from the host's working copy, exit 1. It printed no row and wrote no tier_WC file.",
  'instrument', "the first attempt at WC's kind 0 pass, a run that died", "CIRISHolon, ONE-READ-1, WC's kind 0 pass on kernel 539bbb3a, 2026-12-09, under amendments 1 to 6. The missing file was conformance/omega/NODES_READ1_RUN.txt (ENOENT). The second job, 095254-5a4e9c, read the pass from the first session. Amendment 7 saw the stop before it was frozen and says recording it was owed.",
  [('amend7', "- **WC's kind 0 read has been started twice.** Scheduler job `094133-914a8c` started at 09:41 on 2026-12-09, ran 62"), ('amend7', '`conformance/omega/NODES_READ1_RUN.txt`), exit 1. It printed no row and wrote no `tier_WC` file. Job `095254-5a4e9c`'),
   ('results', "- **Stops before any row:** the WC kind 0 pass's first attempt stopped after 62 sessions on a record file missing from the host's")], 'measured',
  [N('sessions run before the stop', 62, 'sessions'), N('seconds run before the stop', 61, 'seconds'), N('exit code', 1, 'code')], fnd=ctime('79907863'))
S('wc_stop_recorded_late', 'fact', "The record of that stop says it was committed after the second job started and after it finished, and after the operator pass. It says it should have been committed alone before the second job's first session, and calls that a slip in order. A one-line note of the stop had gone into the tiers log inside the operator pass's commit, not alone. The 62 call logs the first job left were overwritten by the second job's.",
  'record', "the record of the WC kind 0 stop", "CIRISHolon, ONE-READ-1, WC_KIND0_STOP.md, a record of the tiers line committed alone at a1cfef50 (2026-12-09T11:26:39), after fadc5bf9 (10:02), 9c461d56 (10:05) and the results (c365fa37, 11:25). It says the stop was a missing file, not a replay difference and not a refusal.",
  [('stop', '**The order, plainly: this record is committed after the second job started, and after it finished** (`fadc5bf9`, its outputs) and'), ('stop', "after the operator pass (`9c461d56`). It should have been committed alone before the second job's first session. That is a slip in"),
   ('stop', "row and wrote no `tier_WC` file; the 62 call logs it left were overwritten by the second job's.")], 'measured',
  [N('call logs of the first job overwritten', 62, 'logs')], [run('WC_KIND0_STOP.md', "the stop's record")])
S('xk0_first_red', 'fact', "TSG6's first run printed XK0 RED through one line, L1's speed line LG5, at 1,128 ns against 1,000 ns under load. The quiet rerun reads 768 and 819 ns. By the research lead's ruling of 2026-12-07 a speed line is reported and decides nothing.",
  'instrument', "TSG6's XK0 on TS's kernel, a gate that read red", "CIRISHolon, TS's build (TS_RESULTS.md on kernel/ts-build at 64ac624b), as amendment 7 saw it on 2026-12-09 before any TS row was read. TSG6's line carried no word GREEN. XK0 is a step 3 gate on the kernel. The results say XK0 was read again on kernel 06805289 after TS's staked read and was GREEN.",
  [('amend7', "    first run printed `XK0 RED` through one line, L1's speed line LG5 at 1,128 ns against 1,000 ns under load; the quiet"), ('amend7', "    rerun reads 768 and 819 ns, and by the research lead's ruling of 2026-12-07 a speed line is reported and decides"),
   ('results', "  earlier pin byte-identical. The first XK0 had read RED through L1's speed line alone.")], 'measured',
  [N('LG5 under load', 1128, 'ns'), N('LG5 bar', 1000, 'ns'), N('LG5, quiet rerun, first', 768, 'ns'), N('LG5, quiet rerun, second', 819, 'ns')], fnd=ctime('79907863'))
S('tsg7_passes_stopped', 'fact', "Two TSG7 device passes after the first were stopped at 83 C and are not reads. TSG7's first device pass was green, with 0 of 16,332 walks differing, and seventeen passes remained.",
  'instrument', "TSG7, TS's device passes, runs that were stopped", "CIRISHolon, TS's build, step 8 (the device), as amendment 7 saw it on 2026-12-09. The card is shared with three other lines. The device passes decide only between TS's letter (a) and (c).",
  [('amend7', '    pass is green (0 of 16,332 walks differing). Two later passes were stopped at 83 C and are not reads. Seventeen TSG7')], 'measured',
  [N('device passes stopped', 2, 'passes'), N('temperature at the stop', 83, 'degrees C'), N('walks differing in the first pass', 0, 'walks', out_of=16332), N('TSG7 passes remaining', 17, 'passes')], fnd=ctime('79907863'))
S('plant_a5p1', 'fact', "The results say plant A5-P1 was refused on every host. On TS's bound host the kept output shows the host refusing a kernel with one byte changed, exit 4.",
  'instrument', 'plant A5-P1, a kernel with one byte changed', T + "TS's kept output is of 2026-12-09T11:36, after TS's staked read. Amendment 5 itself says the plant was refused by all three hosts in the dry runs seen before it was frozen. Kept outputs for WC's and lane R's hosts are not found yet as files; the tiers log and lane R's log give 'A5-P1 exit 4' as one-line entries.",
  [('results', 'A5-P1 refused on every host, A5-P2 stops the TS host before any row |'), ('results', "- TSGH on ONE-READ-1's TS host is green (`m = 1,048,562` refused, `1,048,561` admitted), its plant TP29 turns it red, and A5-P1 is"),
   ('notd', "TS's certified kernel is 06805289f41893112783271144a4a70871bec4987170d4c1d6a8219a36e95a24; refused (ONE-READ-1 amendment 5, item 3)"), ('notd', 'exit=4 (want 4)'),
   ('amend5', '`2.19e-10`. Plant A5-P1 was refused by all three hosts.')], 'measured', [N('exit code on TS\'s bound host', 4, 'code')], [run('ts_notd_plants.txt', "the kept output of the checks on TS's host")], native='A5-P1')
S('plant_a5p2', 'fact', "Plant A5-P2 stops the TS host before any row. The kept output shows one return differing from the referee in one bit, at call 5 of one session, and the host stopped by its replay check with nothing printed as a row.",
  'instrument', 'plant A5-P2, a log with one bit differing', T + "On kernel 06805289 off the staked points, committed at d2f1dd52 (2026-12-09T11:22:20), before TS's staked read (201b67f0, 11:23:44).",
  [('results', 'A5-P1 refused on every host, A5-P2 stops the TS host before any row |'), ('a5p2', '=== ONE-READ-1 on TS: STOPPED by the replay check before any row was printed (ONE_READ1_AMEND5.md item 6); nothing computed is a row, plant A5P2'),
   ('a5p2', '1 returns differ in any bit')], 'measured', [N('returns differing in the planted log', 1, 'calls', out_of=98)], [run('host_ts_kernel_dry_A5P2_STOP.txt', 'the kept stop file')], native='A5-P2')
S('a7_plants', 'fact', "Amendment 7's five plants each make the binding's check exit 1 and name what was planted: A7-P1a names TP20, A7-P1b TSG3, A7-P1c TSG5, A7-P1d TP7, and A7-P2 the kernel's digest.",
  'instrument', "amendment 7's plants A7-P1a to A7-P1d and A7-P2 on the binding's check", "CIRISHolon, ONE-READ-1, the check oneread_ts_notd.sh on the binding TS_NOT_D.md, run at 11:35 to 11:36 on 2026-12-09 (a26590d8), after TS's staked read (201b67f0, 11:23) and after the binding (7b3a717d, 11:35). The check passes on the bound commit 09a0f1d7.",
  [('results', '- The five plants (`a26590d8`): A7-P1a (TP20 absent at `d21e1c04`), A7-P1b (a TSG3 RED line), A7-P1c (TSG5 changed to RED), A7-P1d'), ('results', '  (TP7 changed to missed) and A7-P2 (the kernel `7a6214de…` at `dbb02888`) each make the check exit 1 and name what it planted.'),
   ('notd', 'exit=1 (want nonzero, TP20 named)'), ('notd', 'exit=1 (want nonzero, TSG3 named)'), ('notd', 'exit=1 (want nonzero, TSG5 named)'), ('notd', 'exit=1 (want nonzero, TP7 named)'), ('notd', "exit=1 (want nonzero, the kernel's digest named)")], 'measured',
  [N('plants making the check exit 1', 5, 'plants', out_of=5)], [run('ts_notd_plants.txt', 'the kept output of the five plants')], native='A7-P1a to A7-P2')
S('tsgh_host', 'fact', "TSGH on ONE-READ-1's TS host is green: a table of m = 1,048,562 is refused and one of m = 1,048,561 admitted. Its plant TP29 turns it red.",
  'instrument', "TSGH and plant TP29 on ONE-READ-1's TS host", "CIRISHolon, ONE-READ-1, TS's host, run at 11:35 to 11:36 on 2026-12-09 (a26590d8), after TS's staked read (201b67f0, 11:23). Amendment 7 says TSGH and TP29 enter no outcome of SPEC_TS section 14.",
  [('results', "- TSGH on ONE-READ-1's TS host is green (`m = 1,048,562` refused, `1,048,561` admitted), its plant TP29 turns it red, and A5-P1 is"), ('notd', "TSGH (ONE-READ-1's TS host) bound 1048561: m = 1048562 refused, m = 1048561 admitted (want refused, admitted): GREEN"),
   ('notd', "TSGH (ONE-READ-1's TS host) bound 1048576, plant TP29: m = 1048562 admitted, m = 1048561 admitted (want refused, admitted): RED")], 'measured',
  [N('table size refused', 1048562, 'entries'), N('table size admitted', 1048561, 'entries')], [run('ts_notd_plants.txt', 'the kept output')], native='TSGH, TP29')
assert anc('dba4015c', '6195389b') and ctime('dba4015c') < ctime('6195389b') < ctime('d9f647e0')
S('amend8_replaces_no_reread', 'choice', "Amendment 8, item 3, replaces the sentence 'No reread' of the lead session's ruling on the order by its items 1 and 2. That ruling stood when the two rereads were made: it was committed at 11:32 on 2026-12-09, the rereads at 12:04 and amendment 8 at 13:25. The lead session wrote the ruling and the amendment; the ruling says it is not a ruling of the research lead, who may overrule it.",
  'method', "the ruling 'No reread' and its replacement", "ONE-READ-1, 2026-12-09: ONE_READ1_RULING_ORDER.md committed alone at dba4015c, an ancestor of the rereads' commit 6195389b; amendment 8 at d9f647e0. Amendment 8 says the rereads were made on the research lead's question 'Why no reread?'. The ruling's own reason was that a second read of a bit-for-bit replay would print the same rows and prove nothing.",
  [('amend8', '3. `ONE_READ1_RULING_ORDER.md`\'s sentence "No reread" is replaced by item 1 and item 2.'), ('rorder', 'No reread. Complete what amendment 7 asked for now, disclose the order, and the reads count only if every one of those checks'),
   ('rorder', "2026-12-09. A ruling of the campaign's lead session, reported to the research lead, who may overrule it. It is not a ruling of the"), ('amend8', '- **The second and third reads**, made on 2026-12-09 by the lead session on the research lead\'s question "Why no')], fnd=ctime('d9f647e0'), native='amendment 8, item 3')


ids = {r['id'].split('.')[-1]: r['id'] for r in recs}
def place(key, at): return {'place': {'repo': REPO, 'commit': F[key][0], 'path': F[key][1], 'at': at}}
def plc(c, path, at): return {'place': {'repo': REPO, 'commit': full(c), 'path': path, 'at': at}}
NOCH = {'missing': 'the stake gives none'}; NORUN = {'missing': 'the plan gives no number of runs'}
GP = 'conformance/omega/one_read1/'
def C(cid, stmt, stake, clause, expected, sealed, by, state='scored', **kw):
    r = {'spec': 'ciris/study/0', 'type': 'comparison', 'id': cid, 'author': AUTHOR, 'statement': {'record': stmt}, 'stake': stake,
         'clause': clause, 'expected': expected, 'chance': NOCH, 'sealed': sealed, 'sealed_by': by, 'runs': NORUN, 'state': state}
    r.update(kw); recs.append(r)
assert anc('3b9c1faa', 'aa65b095') and anc('46ed5a3c', 'c97b2d4b') and anc('c9ae9055', 'c97b2d4b') and anc('3b9c1faa', '4a90018d')
assert not anc('3b9c1faa', 'c365fa37') and not anc('79907863', '201b67f0') and not anc('79907863', '6195389b') and anc('7c2d7bd2', '08204c7e') and anc('7c2d7bd2', '201b67f0')
assert not anc('46ed5a3c', 'f5b14484')
stake_by = plc('3b9c1faa', F['stake'][1], 'the freeze commit, 2026-12-07T20:46:17-06:00, committed alone before any code')
first_by = plc('aa65b095', GP + 'REFEREE_GATES.md', 'the result\'s first commit on any branch, 2026-12-07T21:10:27-06:00, on omega/one-read1-run; the freeze commit is its ancestor')
C(ids['g9_first'] + '.vs.g9_node_law_as_frozen', ids['g9_first'], place('stake', 'section 6, G9 the node law'), 'G9, the node law, as frozen',
  'At the 35 turning nodes the walk\'s slowest rate equals the exact 3x3 eigenvalue form within 1e-12 relative at every chi and node-law h; N4\'s ratio Gamma(0.1)/Gamma(0.05) equals the same eigenvalue\'s ratio within 1e-12 relative at every chi. Any red: branch FAULT, nothing is read.',
  'before', [stake_by, first_by], match='missed', verdict='RED: the nodes are inside the bar at 4.9e-15, and N4 is outside it at 5.8e-12 against 1e-12.')
C(ids['plant_a1p1'] + '.vs.a1_p1', ids['plant_a1p1'], place('amend1', 'section 4, Four plants, row A1-P1'), 'A1-P1, the axis mis-normalised by 1e-9, must turn G9\'s N4 red',
  'The largest |Gamma_walk - Gamma_exact| reads 2.25e6 times the amended bar at chi = 15 and 60 degrees, h = 2/512 (clean: 0.055 and 0.135 of it); kraus refuses the axis.',
  'after', [plc('f5b14484', GP + 'REFEREE_GATES.md', 'the commit that first ran plant A1-P1, 2026-12-07T21:23:42-06:00, before the amendment'),
            place('amend1', 'the amendment\'s commit, 2026-12-07T21:40:47-06:00: "Every number below was known before this amendment was drafted"'),
            plc('c97b2d4b', GP + 'g9_amend1.txt', 'the output the report cites, 2026-12-07T23:57:05-06:00')],
  match='met', verdict='at 2.252e6 times the bar; kraus refuses the plant\'s axis',
  why='The plant\'s landing value was read before amendment 1, which states it, was committed; the amendment says so. The amendment names nobody who ruled.')
C(ids['g0_iii_l12'] + '.vs.g0_iii_at_l12', ids['g0_iii_l12'], place('amend4', 'item 4, G0 (iii) at the floor\'s own size, L = 12'), 'G0 (iii) at L = 12, added by amendment 4',
  'At L = 12 Channel::A against kraus stays within the derived bound B(n, h) = E_K(n, h) + 4 u (168 u = 1.87e-14 at h = 2/512); red is FAULT. The frozen 1e-15 at L = 2 to 4 is unchanged.',
  'before', [place('amend4', 'the amendment\'s commit, 2026-12-07T22:35:06-06:00; it says G0 (iii) "has not been read at `L = 12`"'),
             plc('c97b2d4b', GP + 'g0_l12.txt', 'the result\'s first commit on any branch, 2026-12-07T23:57:05-06:00; the amendment\'s commit is its ancestor')],
  match='met', verdict='PASS')
res_main = plc('4a90018d', F['results'][1], 'the results\' first commit on main, 2026-12-09T11:52:55-06:00; the freeze commit is its ancestor')
res_hosts = plc('c365fa37', F['results'][1], 'the results\' first commit on any branch, 2026-12-09T11:25:44-06:00, on omega/one-read1-hosts; the freeze commit is not its ancestor and is dated before it')
a5_by = [plc('5c8a3beb', F['amend5'][1], 'amendment 5\'s first commit on any branch, 2026-12-08T08:05:55-06:00, on omega/one-read1-run; committed alone, the hosts\' dry runs off every staked point disclosed'),
         plc('7c2d7bd2', F['amend5'][1], 'the same blob on omega/one-read1-hosts, 2026-12-08T08:06:36-06:00; an ancestor of every tier read (08204c7e, fadc5bf9, 9c461d56, 90931bb1, 201b67f0) and of the results at c365fa37'),
         plc('08204c7e', GP + 'tier_R.txt', 'the first tier read on record, lane R, 2026-12-08T17:13:01-06:00'), res_hosts]
C(ids['rereads_before_amend8'] + '.vs.amend7_no_row_twice', ids['rereads_before_amend8'], place('amend7', 'section 2.5, what stands of item 6'),
  'Amendment 7, section 2.5 (amendment 5, item 6): no row is read twice except under an amendment committed first',
  'No row is read twice, except under an amendment committed alone that says what was seen.',
  'before', [place('amend7', 'frozen on main, 2026-12-09T10:01:16-06:00; the same words were in amendment 5 from 2026-12-08T08:05:55-06:00'),
             plc('6195389b', GP + 'TS_REREAD.md', 'the rereads\' commit, 2026-12-09T12:04:18-06:00, on omega/one-read1-hosts; amendment 7\'s commit is not its ancestor and is dated before it')],
  match='missed', verdict='"No amendment was committed before them." The rows were read a second and a third time first; both replays equal the first read.')
C(ids['rereads_before_amend8'] + '.vs.amend8_admitted_after', ids['rereads_before_amend8'], place('amend8', 'what this amendment binds, items 1 and 2'),
  'Amendment 8: the second and third reads admitted as reads made under it, written after them',
  'TS\'s rows count from the first read at 201b67f0; the second and third reads are replays of it, admitted to the record as reads made under this amendment, written after them. They add no row and decide no branch.',
  'after', [plc('6195389b', GP + 'TS_REREAD.md', 'the rereads\' commit, 2026-12-09T12:04:18-06:00'), place('amend8', 'the amendment\'s commit, 2026-12-09T13:25:11-06:00, on main, after the reads it covers')],
  state='void',
  why='Not scored. Amendment 8 was written after the two reads it admits and names no outcome that could have failed: it is a ruling on the record, not a rule the reads were tested against. The campaign\'s lead session wrote it on 2026-12-09 because amendment 7, section 2.5, requires an amendment before a row is read twice; it says the order is the lead session\'s fault and changes no row, bar or branch. The comparison to section 2.5 as it stood is beside this one, and it is missed.')


# ---- comparisons re-judged or written after the second reader's objections ----
S7 = 'conformance.omega.one_read1.s7'; S11 = 'conformance.omega.one_read1.s11'
C(X + '.s7.vs.g0_shared_path', S7, place('stake', 'section 6, G0 the shared path'), 'G0, the shared path',
  '(i) bloch(n, e) equals read_matrix(n, e) within 1e-15 absolute on 10^4 random (n, e) off the grid; (ii) every inline copy of section 5 equals the shared path within 1e-15 on 10^3 random states each; (iii) Channel::A on a plane site equals kraus(P_on s_n, 2 exp(-h) - 1) within 1e-15. Any red: branch FAULT.',
  'before', [stake_by, first_by], match='unclear',
  verdict='PASS in the report, in all three parts. The first kept output (g0_first_harness_fault.txt) printed "GATE G0 (ii) [this crate\'s copies]: RED", predict_persists 2.665e-15 against 1e-15; the report calls it a harness fault, changed the comparison and then read 4.4e-16. The harness was changed after a red reading and both outputs are in one commit, so the order of fix and read cannot be shown from git.')
g9log_by = plc('c97b2d4b', GP + 'g9_amend1.txt', "the gate's output under the amended bar, 2026-12-07T23:57:05-06:00; the amendment is its ancestor. Counted here from its printed lines: 54 N4 cases, the largest rate over its bar 0.226 and the largest ratio difference over its bar 0.195 (1.73e-12 of 8.88e-12)")
C(ids['g9_amend1_log'] + '.vs.g9_n4_bar_as_amended', ids['g9_amend1_log'], place('amend1', "section 1, G9's N4: the bar"), "G9, the node law, with N4's bar as amended by amendment 1",
  "Each of the two rates Gamma_walk(q e), q = 0.05 and 0.1, within max(1e-12 Gamma_exact, 16 u beta) of the exact cubic at every chi, node-law h and direction; and the walk's ratio within the sum of the two rates' relative bars of the exact ratio. The 35 nodes within 1e-12 relative, unchanged.",
  'after', [plc('aa65b095', GP + 'g9.txt', 'the red result under the frozen bar, 2026-12-07T21:10:27-06:00'),
            plc('f5b14484', GP + 'amend1_g9diag.txt', 'the diagnostic read against the new bar, 2026-12-07T21:23:42-06:00, before the amendment was committed'),
            place('amend1', 'the amendment\'s commit, 2026-12-07T21:40:47-06:00: "Both bars below were set after those values were seen"'), g9log_by],
  match='met', verdict='GATE G9: PASS',
  why="Amendment 1 changed N4's bar after N4 had read RED under the frozen 1e-12. It is frozen 2026-12-07 and names nobody who ruled. Its grounds: the residual is the rounding of the read matrix's entries, a few u beta, so a relative bar of 1e-12 cannot hold near the origin; the new bar is derived from that rounding and checked against plant A1-P1. The report's row gives the per-rate half only (0.226 of the bar); the ratio's half is shown in the kept output alone, where every printed ratio difference is inside its bar. The diagnostic had read at most 0.23 of the new bar before the amendment was committed, so this result does not test the amended rule.")
for row, sid, clause, expected in [
  ('g6_a_corner_shares', 'g6_a', 'G6 (a), the corner orbit shares', 'The corner orbit shares from cum in exact Q(sqrt 2) arithmetic are 1/3 and 2/3 at the seven turning corners, EXACT. The row involves no read and is checked once; a red row is an instrument fault.'),
  ('g6_b_forced_table', 'g6_b', 'G6 (b), the Forced table and the squared charge', "The Forced table and forced_charge from the carried word map, EXACT, and the group squared charge R_A = 16/3 from (a)'s shares, EXACT. The row involves no read and is checked once.")]:
    C(ids[sid] + '.vs.' + row, ids[sid], place('stake', 'section 6, G6 the spine, checked once'), clause, expected, 'before', [stake_by, first_by], match='met', verdict='PASS, EXACT')
C(ids['plant_a4p1'] + '.vs.a4_p1', ids['plant_a4p1'], place('amend4', 'item 4, the plant A4-P1'), 'A4-P1, c0 + 1e-9 in the kraus copy only, must turn G0 (iii) at L = 12 red',
  "The plant fails if the gate stays green (largest ratio at most 1); then G0 is FAULT. The landing is derived, and to be confirmed when the gate runs with every draw printed: of order 6e-11 per unit, about 3,000 times B.",
  'before', [place('amend4', "the amendment's commit, 2026-12-07T22:35:06-06:00; it states the landing 'as derived and confirmed when the gate runs'"),
             plc('c97b2d4b', GP + 'g0_l12.txt', "the result's first commit on any branch, 2026-12-07T23:57:05-06:00; the amendment's commit is its ancestor")],
  match='met', verdict='caught: every draw red, ratio 1.33e4 to 2.36e4 (median 1.90e4), above the derived order of 3,000',
  why="The rule's failing condition is a green gate, and every draw is red. The size is another matter: the read is 4.4 to 7.9 times the derived 3,000. The amendment's derivation is a lower bound (the change is at least 1e-9 sqrt 2 tr(P_on rho)), so a larger read does not contradict it, and the report says 'above the derived order', not that the order is confirmed.")
pl_by = [stake_by, first_by]
def CP(n, target, expected, match, verdict, why=None):
    kw = {'match': match, 'verdict': verdict}
    if why: kw['why'] = why
    C(ids['plant_p%d' % n] + '.vs.section_9_p%d' % n, ids['plant_p%d' % n], place('stake', 'section 9, Plants, row P%d' % n), 'Section 9, plant P%d on %s' % (n, target), expected, 'before', pl_by, **kw)
NOCOL = " The report gives the landing value and does not print the gate's colour."
CP(1, 'G6 (c) and G3', "A plant on a gate must turn that gate red. P1, a T-odd generator, t = 0.3 on sigma_y: the identity reads 0.10 to 0.41 instead of 0.", 'met', 'the identity 0.097 to 0.406 over the 18 cases (clean 0)',
   "The gate is EXACT 0 and the plant reads nonzero in all 18 cases. The low end, 0.097, is below the row's 0.10 as written and equals it at the row's two decimals; the kept output prints the record's 0.10 to 0.41 beside it." + NOCOL)
CP(2, 'G7 and G1', "A plant on a gate must turn that gate red. P2, the kept axis damped, diag(e, e, 0.97): the origin pays 0.0305 per read instead of below 1e-15.", 'met', '0.030459 per read (clean 1.1e-16)', NOCOL.strip())
CP(3, 'G0 (i)', "A plant on a gate must turn that gate red. P3, the pump substituted for the read: bloch(n, e) 0 = 0 and the plant gives a n, off by a = 0.01.", 'met', 'P3 0.01', NOCOL.strip() + " The kept output prints 'G0 (i) red by 0.010000'.")
CP(5, 'G1', "A plant on a gate must turn that gate red. P5, floor 1's axis at chi = 61 degrees in the gate path: rho_ss off 0.113704892949 by far more than 1e-12.", 'met', 'rho_ss 0.106609703822 at 61 degrees, off by 7.1e-3', NOCOL.strip())
CP(6, 'G1', "A plant on a gate must turn that gate red. P6, the read placed one sub-step late: F(5) = 0.3994, not 0.333334.", 'unclear', 'P6 F(6) = 0.399437',
   "The value is the row's 0.3994, and the report names it F(6) where the row names F(5). The kept output reads the share at place 6 and sets it against G1's F(5) = 0.333334. Whether that is the row's quantity under another index or a different quantity is not said." + NOCOL)
CP(7, 'G2', "A plant on a gate must turn that gate red. P7, the two-sector width doubled in the shared path: A_phys(10|01) off +1.152116e-3 by more than 1e-4 relative.", 'met', 'A_phys(10|01) +2.084197e-3 at 2 kappa, off by 0.81 relative', NOCOL.strip())
CP(8, 'G7', "A plant on a gate must turn that gate red. P8, at p = 1 the read damps the population: the edge's net per decay reads -3.388e-5 (off the grid: K = 17, kappa = 0.7, 64 frames per Hubble time; clean 0) instead of 0.", 'met', 'P8 -3.3882e-5 (clean 0)', NOCOL.strip())
CP(9, 'G6 (e) and R2', "A plant on a staked read must make its plant run's branch CLASS-BROKEN. P9, a width that depends on the place: every held mode not shareable (the record: 175 of 175 in both views), with |D_k(15)| growing like T, so R2 (ii) fires.", 'unclear',
   '108 of 108 held modes not shareable, all with |D_k(15)| above 1 % of the mean, D_k(15) doubling with T',
   "The landing is the row's: every held mode not shareable, growing like T. The report reads the referee's own 108 held modes where the row quotes the older record's 175 of 175. The report does not say that R2 (ii) fires or that the plant run's branch reads CLASS-BROKEN, which is what section 9 stakes; the kept output says only that R2 (ii) fires when the count is nonzero.")
CP(10, 'R1', "A plant on a staked read must make its plant run's branch CLASS-BROKEN. P10, the floor-2 width ramped by read moment: excesses off the offsets by up to 98.9 % (off the grid, K = 17, p = 0.4, kappa = 0.05; clean worst 0.107 %).", 'unclear',
   'P10 98.857 % (clean 0.107 %)', "The landing value is the row's. The report does not give the plant run's branch, which section 9 requires to read CLASS-BROKEN.")
res_main = plc('4a90018d', F['results'][1], "the results' first commit on main, 2026-12-09T11:52:55-06:00; the freeze commit is its ancestor")
res_hosts = plc('c365fa37', F['results'][1], "the results' first commit on any branch, 2026-12-09T11:25:44-06:00, on omega/one-read1-hosts; the freeze commit is not its ancestor and is dated before it")
a5_by = [plc('5c8a3beb', F['amend5'][1], "amendment 5's first commit on any branch, 2026-12-08T08:05:55-06:00, on omega/one-read1-run; committed alone, the hosts' dry runs off every staked point disclosed"),
         plc('7c2d7bd2', F['amend5'][1], 'the same blob on omega/one-read1-hosts, 2026-12-08T08:06:36-06:00; an ancestor of every tier read (08204c7e, fadc5bf9, 9c461d56, 90931bb1, 201b67f0) and of the results at c365fa37'),
         plc('08204c7e', GP + 'tier_R.txt', 'the first tier read on record, lane R, 2026-12-08T17:13:01-06:00'), res_hosts]
C(ids['replay_first'] + '.vs.amend5_item3_own_kernel', ids['replay_first'], place('amend5', "item 3, each tier's rows on that tier's own certified kernel, bound by digest"),
  "Amendment 5, item 3: each tier's rows on that tier's own certified kernel, bound by digest",
  "Each tier's rows are read on that tier's own certified kernel.wasm. The host binds the kernel by its sha256, and every stage prints the digest. A host refuses any other digest. No row is read on a joined kernel. No row compares one tier's bits with another tier's: each tier is held to its own referee.",
  'before', a5_by, match='unclear', verdict="each tier on its own certified kernel, every call replayed bit for bit on that tier's Rust referee before any row printed",
  why="The report says so for all five kernels. One condition is not settled: TS's kernel counts as certified only through letter (c), which the results call 'written on a void plant, pending a ruling'. Amendment 7 then replaced the TS row of this item's table by 'the kernel bound in 2.2', a binding first on record after TS's read. The digest is the same, 06805289.")
C(ids['kernel_ts'] + '.vs.amend5_item5_replay_check', ids['kernel_ts'], place('amend5', "item 5, the operator-form bars that need Y: the host's refusal"),
  "Amendment 5, item 5: no operator-form row of TS is printed unless its replay check has passed",
  "The host refuses to print an operator-form row whose replay check has not passed: 0 returns differing in any bit, and 0 refused.",
  'before', [a5_by[0], a5_by[1], plc('201b67f0', GP + 'tier_ts.txt', "TS's first staked read, 2026-12-09T11:23:44-06:00; 7c2d7bd2 is its ancestor")],
  match='met', verdict='0 refused, 0 differing from Ts (kernel mode)')
C(ids['wc_stop_recorded_late'] + '.vs.amend5_item6_stop_recorded', ids['wc_stop_recorded_late'], place('amend5', 'item 6, a host stopped by its replay check'),
  'Amendment 5, item 6: a stopped host has not read, and its stop is recorded',
  "A host stopped by its replay check (a return differing from the referee, or a refusal) before its rows are printed has not read. Its stop is recorded, and nothing it computed is a row.",
  'before', [a5_by[1], plc('a1cfef50', GP + 'WC_KIND0_STOP.md', "the stop's record, committed alone 2026-12-09T11:26:39-06:00; 7c2d7bd2 is its ancestor")],
  match='unclear', verdict='recorded, and no row printed; "It should have been committed alone before the second job\'s first session. That is a slip in order."',
  why="The stop was recorded and nothing the first job computed is a row. Two things keep it from a plain met. The rule is written for a stop by the replay check, and this stop was a missing file, 'not a replay difference and not a refusal'; amendment 7 says recording it was owed under this item all the same. The rule names no time, and the record itself says it came late: after the second job, its outputs and the operator pass.")
C(ids['plant_a5p1'] + '.vs.a5_p1', ids['plant_a5p1'], place('amend5', 'item 3, plant A5-P1'), 'A5-P1: a host must refuse a kernel with one byte changed',
  "One byte of a certified kernel.wasm is changed in a copy, and the host is pointed at the copy. The host must refuse it before any call. If it does not, the plant fails.",
  'after', [place('amend5', "the amendment itself says, of the dry runs seen before it was frozen: 'Plant A5-P1 was refused by all three hosts'"), a5_by[0],
            plc('a26590d8', GP + 'ts_notd_plants.txt', "the kept output on TS's bound host, 2026-12-09T11:36:05-06:00"), res_hosts],
  match='met', verdict='A5-P1 refused on every host; exit 4 on TS\'s bound host',
  why="The plant's outcome on all three hosts was known when amendment 5, which states it, was committed; the amendment says so. The campaign's lead session ruled the item on 2026-12-08, and it is not a ruling of the research lead. The later refusals on the bound hosts repeat an outcome already seen.")
C(ids['plant_a5p2'] + '.vs.a5_p2', ids['plant_a5p2'], place('amend5', 'item 5, plant A5-P2'), "A5-P2: an operator-form row is refused on a log with one bit differing",
  "A log whose returns differ from the referee in one bit is handed to the host's operator-form row. The row must be refused. If it is printed, the plant fails.",
  'before', [a5_by[1], plc('d2f1dd52', GP + 'host_ts_kernel_dry_A5P2_STOP.txt', "the plant's kept stop file, 2026-12-09T11:22:20-06:00; 7c2d7bd2 is its ancestor")],
  match='met', verdict='A5-P2 stops the TS host before any row')
assert [ctime(c) for c in ['08204c7e', 'fadc5bf9', '9c461d56', '90931bb1', '201b67f0']] == sorted(ctime(c) for c in ['08204c7e', 'fadc5bf9', '9c461d56', '90931bb1', '201b67f0'])
assert anc('08204c7e', 'fadc5bf9') and anc('fadc5bf9', '9c461d56') and anc('9c461d56', '90931bb1') and anc('90931bb1', '201b67f0')
C(ids['order_of_read'] + '.vs.amend5_item6_one_tier_at_a_time', ids['order_of_read'], place('amend5', 'item 6, one tier at a time'),
  'Amendment 5, item 6 (kept by amendment 7, section 2.5): one tier at a time, as written',
  "Each read's output (tier_<t>.txt, tier_<t>.json, the call logs) is committed, with the sha256 of each file, before the next tier's first staked call.",
  'before', [a5_by[1], plc('08204c7e', GP + 'tier_R.txt', 'the first tier output, 2026-12-08T17:13:01-06:00; each later tier commit (fadc5bf9, 9c461d56, 90931bb1, 201b67f0) has the one before it as an ancestor')],
  match='missed', verdict="Each tier's output was committed before the next tier's first staked call; the call logs are outside git",
  why="The tier files were committed in order. The call logs, which the rule as written also has committed, were not: they are kept outside git. The lead session ruled on 2026-12-08 that their digests in the tier's json meet 'committed'; the comparison to the rule as ruled is beside this one.")
C(ids['order_of_read'] + '.vs.ruling_logs_digests_for_logs', ids['order_of_read'], place('rlogs', 'Ruled'),
  "Amendment 5, item 6, as the lead session's ruling on the logs reads it",
  "For the call logs, 'committed' is met by committing, in tier_<t>.json, each log's sha256 and its call count, with a sha256 manifest of the gzipped files committed beside tier_<t>.json. tier_<t>.txt and tier_<t>.json are committed in full, before the next tier's first staked call.",
  'before', [plc('bfbb1fc1', F['rlogs'][1], "the ruling's first commit, 2026-12-08T08:08:08-06:00, committed alone; it says lane R's staked read had started seconds before and no row had been printed"),
             plc('08204c7e', GP + 'tier_R.txt', 'the first tier output on record, 2026-12-08T17:13:01-06:00, dated after the ruling')],
  match='unclear', verdict="Each tier's output was committed before the next tier's first staked call; each log's sha256 and call count in its tier's json, a manifest of the gzipped files beside it",
  why="The ruling is the campaign's lead session's, of 2026-12-08, on the ground that lane R's logs come to about 450 MB; it is not the research lead's. The report says the ruling was followed. For four of the five reads a manifest is on record. For lane R's first read no manifest file is found yet (searched git log --all under conformance/omega/one_read1), and on TS three logs were written over by same-named sessions, with their digests standing in tier_ts.json.")
a7_by = place('amend7', "frozen on main, 2026-12-09T10:01:16-06:00; not an ancestor of TS's read or of the checks, which are on omega/one-read1-hosts, and dated before them")
ts_by = plc('201b67f0', GP + 'tier_ts.txt', "TS's first staked read, 2026-12-09T11:23:44-06:00")
C(X + '.ts_first_read.vs.amend7_binding_first', S11, place('amend7', "sections 2.1 and 2.2, when TS's rows are read"),
  "Amendment 7, sections 2.1 and 2.2: TS's rows are read once the binding TS_NOT_D.md is committed",
  "TS's rows are read on TS's certified kernel once TS's outcome (d) is excluded on the record by the binding TS_NOT_D.md, committed alone before TS's first staked call.",
  'before', [a7_by, ts_by, plc('7b3a717d', GP + 'TS_NOT_D.md', 'the binding, first on record 2026-12-09T11:35:24-06:00, after the read; 201b67f0 is its ancestor')],
  match='missed', verdict="TS's staked read was made under amendment 5's older rule; amendment 7's binding was not yet written.")
C(X + '.branch_read.vs.amend7_2_4_branches', S11, place('amend7', 'section 2.4, when the branches are read'),
  "Amendment 7, section 2.4: the branches are read once every tier's outcome (d) is excluded",
  "Section 10's branches are read once, and committed, at the first commit at which every tier's rows are read and committed and every tier's outcome (d) is excluded on the record: WC and lane R by their letters, and TS by 2.2.",
  'before', [a7_by, plc('c365fa37', F['results'][1], 'the branch read, 2026-12-09T11:25:44-06:00'), plc('7b3a717d', GP + 'TS_NOT_D.md', "the binding that excludes TS's (d), first on record 2026-12-09T11:35:24-06:00; c365fa37 is its ancestor")],
  match='missed', verdict="the branch read (c365fa37) was made under amendment 5's older rule; amendment 7's binding was not yet written.")
chk_by = plc('a26590d8', GP + 'ts_notd_plants.txt', "the checks' kept output, 2026-12-09T11:36:05-06:00; TS's staked read 201b67f0 is its ancestor")
for tag, nm, what in [('a7_p1a', 'A7-P1a', "The check pointed at kernel/ts-build d21e1c04, where TP20 is not recorded caught, must exit nonzero and name TP20."),
                      ('a7_p1b', 'A7-P1b', "With one line added after TSG3's bound line that records TSG3 RED, the check must exit nonzero and name TSG3."),
                      ('a7_p1c', 'A7-P1c', "With the word GREEN on TSG5's bound line changed to RED, the check must exit nonzero and name TSG5."),
                      ('a7_p1d', 'A7-P1d', "With the word 'caught' on TP7's bound line changed to 'missed', the check must exit nonzero and name TP7."),
                      ('a7_p2', 'A7-P2', "The check pointed at kernel/ts-build dbb02888, where kernel.wasm has sha256 7a6214de, must exit nonzero on the digest.")]:
    C(ids['a7_plants'] + '.vs.' + tag, ids['a7_plants'], place('amend7', 'section 4, Plants, ' + nm), 'Amendment 7, plant ' + nm, what, 'before', [a7_by, chk_by],
      match='met', verdict='each make the check exit 1 and name what it planted')
C(ids['a7_plants'] + '.vs.amend7_plants_before_ts_call', ids['a7_plants'], place('amend7', 'section 4, Plants, the first sentence'), "Amendment 7, section 4: each plant is read before TS's first staked call",
  "Each is read before TS's first staked call. If the check exits zero on any of them, the plant fails and no TS row is read.",
  'before', [a7_by, ts_by, chk_by], match='missed', verdict="read at a26590d8 (11:36), after TS's staked read at 201b67f0 (11:23)",
  why="No plant made the check exit zero. The order failed: TS's rows had been read 12 minutes before the plants were.")
C(ids['tsgh_host'] + '.vs.amend7_2_2_tsgh_tp29', ids['tsgh_host'], place('amend7', "section 2.2, also before TS's first staked call"), "Amendment 7, section 2.2: TSGH and TP29 on ONE-READ-1's host before TS's first staked call",
  "Also before TS's first staked call, committed: TS ruling 2's host line on ONE-READ-1's host, TSGH (a table of m = 1,048,562 refused, m = 1,048,561 admitted) and its plant TP29.",
  'before', [a7_by, ts_by, chk_by], match='missed', verdict="TSGH green, TP29 turns it red; read at a26590d8 (11:36), after TS's staked read (11:23)",
  why="The values are the ones the rule names. The time is not: the rule puts them before TS's first staked call.")
C(ids['rereads_before_amend8'] + '.vs.ruling_order_no_reread', ids['rereads_before_amend8'], plc('dba4015c', F['rorder'][1], 'The ruling'), "The lead session's ruling on the order: no reread",
  "No reread. Complete what amendment 7 asked for now, disclose the order, and the reads count only if every one of those checks comes out as required.",
  'before', [plc('dba4015c', F['rorder'][1], 'the ruling, committed alone 2026-12-09T11:32:42-06:00'), plc('6195389b', GP + 'TS_REREAD.md', "the rereads' commit, 2026-12-09T12:04:18-06:00; the ruling's commit is its ancestor")],
  match='missed', verdict="TS's rows were read a second and a third time",
  why="The ruling stood when the rows were read again. Amendment 8 says the rereads were made on the research lead's question 'Why no reread?', and replaced the ruling's sentence afterwards (item 3). The ruling is the lead session's and says the research lead may overrule it; no overruling is on record before the rereads.")

def U(task, tid, sid, role, why):
    recs.append({'spec': 'ciris/study/0', 'type': 'use', 'id': '%s.use.%s.%s' % (X, tid, sid), 'author': AUTHOR, 'statement': {'record': ids[sid]},
                 'task': task, 'method': {'missing': 'no signed method yet'}, 'role': role, 'why': why})
F8 = 'CIRISHolon GANTT.md F8: Prove implementation equivalence'; F9 = 'CIRISHolon GANTT.md F9: Certify each M4 number'
U(F8, 'f8', 'replay_first', 'background', 'F8 asks for a second implementation in another language behind each kernel tier. This says every call of ONE-READ-1 was replayed bit for bit on a Rust referee before a row printed; the report does not say the referee shares no code with the kernel, and none of the tiers carries an M4 number.')
for k, n in [('kernel_wc_kind0', 'WC\'s kind 0 kernel'), ('kernel_wc_op', 'WC\'s operator kernel'), ('kernel_r_a5_calls', 'lane R\'s kernel'), ('kernel_r_a6', 'lane R\'s turned-axis kernel'), ('kernel_ts', 'TS\'s kernel')]:
    U(F8, 'f8', k, 'background', 'One of the five kernel-against-referee replays F8\'s row cites as a bit-for-bit check on record: %s, with its count of calls and none differing. It is a float comparison, which F8 calls a check and not the proof.' % n)
U(F8, 'f8', 'g9_first', 'limit', 'A relative bar of 1e-12 frozen before the run read RED from rounding alone. F8\'s floating-point error theorem has to name such a floor before a bar is set.')
U(F8, 'f8', 'n4_cause', 'lesson', 'The residual was traced to the rounding of the read matrix\'s entries, a few u beta per entry: the kind of named error term F8\'s error theorem accumulates over beats.')
U(F8, 'f8', 'round_trip', 'limit', 'Two forms of one operator that agree to 8.0e-15 do not agree in bits: 94 of 108 exact rows read nonzero through the round trip. An equivalence map E has to say which form carries the bits.')
U(F8, 'f8', 'g0_ii_bits', 'background', 'The shared path\'s carrier forms equal each inline copy in every bit. All are Rust in one crate, so this is not F8\'s second implementation.')
U(F8, 'f8', 'fault_g0', 'lesson', 'A referee harness compared a copy against the wrong reference and printed RED; the first output was kept. F8\'s referee needs the same keeping of first outputs.')
U(F8, 'f8', 'fault_g9', 'lesson', 'Forming R - I by subtraction lost digits and read 1.5e-9 where the right form reads 5.8e-12: a harness fault of the kind F8\'s planted faults should catch.')
U(F8, 'f8', 'amend5_own_kernel', 'background', 'The rule that binds each tier to its own kernel by sha256 and to its own referee bit for bit, with a host refusing any other digest: the form F8\'s per-tier check would take.')
U(F8, 'f8', 'ts_letter_owed', 'limit', 'TS\'s certification rests on a letter written on a void plant, still waiting for a ruling. A plant that reaches no returned bit cannot convict, which F8\'s planted faults must avoid.')
U(F9, 'f9', 'rereads_before_amend8', 'test', 'F9 asks for each number replayed twice from a digest-pinned kernel with byte-equal logs. TS\'s rows were replayed twice on kernel 06805289: one output byte-identical, one equal but for a lead-word line. They are not M4 numbers, and the replays were made before the amendment their own rule required.')
U(F9, 'f9', 'amend8_binds', 'limit', 'The replays are admitted by an amendment written after them, so they add no row and test nothing: a replay under F9 needs its rule on record first.')
U(F9, 'f9', 'amend7_ruling', 'background', 'The rule under which the in-order reread was made, and who ruled which part of it.')
U(F9, 'f9', 'amend5_order', 'background', 'The order of read F9\'s row asks about: each output committed with its sha256 before the next tier\'s first call, no row read twice without an amendment first.')
U(F9, 'f9', 'kernel_ts', 'background', 'The first read the two replays are compared with: 98 sessions and 8,110 calls on the digest-bound kernel 06805289.')
U(F9, 'f9', 'logs_outside_git', 'limit', 'F9 needs byte-equal logs. ONE-READ-1\'s call logs are outside git; only their digests and counts are on record, so a later reader cannot compare the bytes.')
U(F9, 'f9', 'logs_overwritten', 'limit', 'Three call logs were written over by same-named sessions. A replay manifest needs a name for each run that cannot collide.')
U(F9, 'f9', 'ts_letter_owed', 'limit', 'The kernel the replays ran on is certified by a letter that still waits for a ruling.')

U(F8, 'f8', 'g0_ii_flavour', 'lesson', "Two inline copies agree with the shared path to 2.2e-16 and 4.4e-16 and are not given as equal in bits, while the results summarise the row as every bit equal. F8's equivalence map has to say, copy by copy, which agreement is in bits and which is within a bound.")
U(F8, 'f8', 'plant_a5p1', 'background', "A planted fault on the host: a kernel with one byte changed is refused by digest (exit 4). F8 asks for planted faults behind each kernel tier; this one guards which bytes ran, not what they compute.")
U(F8, 'f8', 'plant_a5p2', 'background', "A planted fault on the replay check: one return differing in one bit stops the host before any row. It shows the bit-for-bit check can fail, which F8 needs of a check it cites.")
U(F9, 'f9', 'wc_stop_recorded_late', 'limit', "A stopped job's 62 call logs were overwritten by the restart, and its stop was recorded after the pass it preceded. F9's byte-equal logs need each run's logs kept under a name a restart cannot take.")
U(F9, 'f9', 'ruling_logs', 'limit', "By ruling, the call logs' bytes are outside git and only digests and counts are committed. F9's replay manifest can then check a regenerated log's digest, and cannot compare bytes from the record alone.")
U(F9, 'f9', 'order_of_read', 'background', "The order in which the five digest-pinned kernels were read and their outputs committed, which F9's manifest would list per number.")
U(F9, 'f9', 'amend8_replaces_no_reread', 'lesson', "The lead session first ruled that a second read of a bit-for-bit replay would prove nothing, and the rows were then read twice more on the research lead's question. F9 asks for two replays as a rule set before the run, not after.")

st = {r['id']: r for r in recs if r['type'] == 'statement'}
def store(sid): return json.load(open('%s/%s.json' % (STORE, sid)))
def store_quote(sid):
    h = [g['how'] for g in store(sid)['grounds'] if g['role'] == 'source'][0]
    return h.replace('the report says: ', '')
os.makedirs(OUT + '/cited', exist_ok=True)
def L(sid, rel, to, because, tag=None):
    shutil.copy('%s/%s.json' % (STORE, to), OUT + '/cited/')
    recs.append({'spec': 'ciris/study/0', 'type': 'link', 'id': '%s.%s.%s.%s' % (X, sid, rel, tag or to.split('.')[-1]), 'author': AUTHOR,
                 'from': {'record': ids[sid]}, 'relation': rel, 'to': {'record': to}, 'because': because})
O = 'conformance.omega.one_read1.'
def q1(sid, n=0): return [g['how'] for g in st[ids[sid]]['grounds'] if g['role'] == 'source'][n].replace('the report says: ', '').replace('the kept output prints: ', '')
L('g9_first', 'qualifies', O + 's7', "The older statement says 'G9 passes under amendment 1, with the nodes at 2.72e-14 relative and N4 at 0.226 of its bar'. This record quotes the same referee's first read: 'G9, N4 | **RED**: `5.8e-12` relative worst (bar `1e-12`)'. The pass holds under the amended bar only; under the bar as frozen the row was red.")
for k, calls in [('kernel_wc_kind0', '40,722,592'), ('kernel_wc_op', '1,611,966'), ('kernel_r_a5_calls', '263,315,448'), ('kernel_r_a6', '47,850,588'), ('kernel_ts', '8,110')]:
    L(k, 'supports', O + 's1_2', "This record quotes one kernel's line: '%s'. The older statement quotes the total: '%s'. The five kernels' calls (40,722,592 + 1,611,966 + 263,315,448 + 47,850,588 + 8,110) sum to 353,508,704; this one gives %s of them." % (q1(k), store_quote(O + 's1_2'), calls))
assert 40722592 + 1611966 + 263315448 + 47850588 + 8110 == 353508704 and 123 + 36 + 3564 + 486 + 98 == 4307
L('plants_all', 'supports', O + 's1', "This record quotes the branch table: 'P1 to P3 and P5 to P10 land on the referee (`REFEREE_GATES.md`), P4 on lane R'. The older statement says: 'every plant lands', from the line '%s'." % store_quote(O + 's1')[:120])
L('g9_first', 'qualifies', O + 's1', "The older statement says 'Every gate G0 to G9 is green'. This record quotes the referee's first read: 'G9, N4 | **RED**: `5.8e-12` relative worst (bar `1e-12`)'. G9 is green under amendment 1's bar, set after that read; under the stake as frozen it was red.", tag='s1')
L('rereads_before_amend8', 'qualifies', O + 's11_4', "The older statement says: 'After the binding's check passed, TS's rows were read twice more on kernel 06805289.' This record quotes amendment 8: 'The order is the fault of the lead session', the two reads having been made with no amendment committed first.")
L('rereads_before_amend8', 'repeats', O + 's10', "Both give the two rereads' outcome. The older statement: 'The first was byte-identical, and the second differed only in its lead-word line.' This record quotes amendment 8: 'its `tier_ts.txt` is byte-identical to the first read's.'", tag='s10')
L('amend7_ruling', 'supports', O + 's11', "The older statement says TS's read was 'made under amendment 5's older rule' before 'amendment 7's binding TS_NOT_D.md' was written. This record quotes the rule itself: 'are read on TS's certified kernel once TS's outcome (d) is excluded on the record by 2.2.'")

def Lown(new, rel, old, because):
    recs.append({'spec': 'ciris/study/0', 'type': 'link', 'id': '%s.%s.%s.%s' % (X, new, rel, old), 'author': AUTHOR,
                 'from': {'record': ids[new]}, 'relation': rel, 'to': {'record': ids[old]}, 'because': because})
def says_has(sid, text):
    assert text in store(sid)['says'], (sid, text); return text
Lown('g0_ii_flavour', 'corrects', 'g0', "The withdrawn record said: 'Every inline copy, flavour and two-sector, equals the shared path's carrier form in every bit'. The report says: '`apply_flavour` equals `read_vec` in every bit; `read_vec` against `bloch` `4.4e-16`, `persists` `2.2e-16`, `predict_persists` `4.4e-16`'. Bit equality is given for apply_flavour and read_vec only; persists and predict_persists are differences from bloch.")
Lown('g0_ii_sector', 'corrects', 'g0', "The withdrawn record put the flavour and the two-sector copies in one sentence, 'equals the shared path's carrier form in every bit'. The report gives bit equality for the two-sector copies alone: 'equal `apply_sector` in every bit; against the Bloch round trip `3.3e-16`'.")
Lown('g0_iii_global', 'corrects', 'g0', "The withdrawn record's sentence on G0 (iii) said 'Channel (a) against kraus reads 8.3e-17' and left out the row's second read. The report says: '`Channel::Global` against `kraus(I (x) s_n, e^-h)` `5.6e-17`'.")
Lown('g0_i_minus_identity', 'corrects', 'g0', "The withdrawn record's sentence on G0 (i) said 'bloch against read_matrix reads 5.7e-16' and left out the row's second read. The report says: '`bloch_minus_identity + I` against `read_matrix` `3.5e-16` (bar `1e-15`)'.")
for k in ['g6_a', 'g6_b']:
    Lown(k, 'corrects', 'g6_ab', "The withdrawn record's conditions said: 'Rows (c), (d) and (e) of G6 are not in this report: they belong to the tiers.' Amendment 5, item 4, says of the identity in 'G3 and G6 (c)': 'the assignment becomes \"the referee\", as G9's is.' The report's own row, '%s', is unchanged." % q1(k)[:60])
Lown('kernel_r_a5_calls', 'corrects', 'kernel_r_a5', "The withdrawn record named the referee as ApiR in what it is about. The results' line for this kernel reads: 'Amendment 5's kernel: 3,564 sessions, 263,315,448 calls, 0 differing', and names none; ApiR is named on amendment 6's kernel's line and in lane R's own results file: '`0` returns differing from `ApiR` in any bit'.")
L('g0_ii_flavour', 'supports', O + 's7', "The older statement says: '%s'. This record quotes the referee's row for the flavour copies: 'PASS: `apply_flavour` equals `read_vec` in every bit; `read_vec` against `bloch` `4.4e-16`'." % says_has(O + 's7', 'On the referee, G0 (i), (ii) and (iii) pass'))
L('g8_not_printed', 'qualifies', O + 's7', "The older statement says: '%s'. This record quotes the referee's row: 'the values themselves are not printed'. The pass is a worst difference over six angles, with no value on record to check it against." % says_has(O + 's7', 'G8 passes at 1.1e-14 relative against 1e-13'))
L('g9_amend1_log', 'supports', O + 's7', "The older statement says: '%s'. This record quotes the kept output: 'worst over the nodes 2.716e-14 relative (bar 1e-12); N4's largest read over its amended bar 2.260e-1 (bar 1)', and adds the ratio's check the amended bar also asks for." % says_has(O + 's7', 'G9 passes under amendment 1, with the nodes at 2.72e-14 relative and N4 at 0.226 of its bar'))
L('xk0_first_red', 'supports', O + 's11_3', "The older statement says: '%s'. This record quotes amendment 7, written before the read: 'first run printed `XK0 RED` through one line, L1's speed line LG5 at 1,128 ns against 1,000 ns under load'." % says_has(O + 's11_3', 'The first XK0 had read RED through L1\'s speed line'))
L('a7_plants', 'supports', O + 's11_3', "The older statement says: '%s'. This record quotes the results' line plant by plant: 'each make the check exit 1 and name what it planted', and the kept output's 'exit=1 (want nonzero, TP20 named)'." % says_has(O + 's11_3', 'five plants each made it exit 1'), tag='s11_3')
L('amend8_replaces_no_reread', 'qualifies', O + 's11_3', "The older statement says: '%s'. This record quotes amendment 8: '`ONE_READ1_RULING_ORDER.md`'s sentence \"No reread\" is replaced by item 1 and item 2', after the rows had been read twice more while the ruling stood." % says_has(O + 's11_3', 'The lead session ruled that there would be no reread'), tag='s11_3')


for f in os.listdir(OUT + '/records'): os.remove(OUT + '/records/' + f)
seen = set()
for r in recs:
    assert r['id'] not in seen and len(r['id']) <= 128, r['id']; seen.add(r['id'])
    open('%s/records/%s.json' % (OUT, r['id']), 'w').write(json.dumps(r, indent=1, ensure_ascii=False) + '\n')
with open(OUT + '/quotes.tsv', 'w') as f:
    f.write('record\tquote\tfile\tline\tcommit\n')
    for q in quotes: f.write('%s\t%s\t%s\t%d\t%s\n' % q)

# sealed.tsv: the order on record for the comparisons the store already holds (CIRISStudy is not written to)
rows = [('s3.vs.g1_floor_1_through_shared_path', '3b9c1faa', 'fadc5bf9', 'tier_WC_kind0.txt', 'before', ''),
 ('s3.vs.r2_shareability_across_the_class', '3b9c1faa', 'fadc5bf9', 'tier_WC_kind0.txt', 'before', ''),
 ('s4.vs.g1_op_operator_form_vs_carrier', '46ed5a3c', '9c461d56', 'tier_WC_op.txt', 'before', 'the rule commit is the stake place the comparison names, amendment 1 (46ed5a3c); the bars the result was read against were restated by amendment 2 (025662c4, 2026-12-07) and amendment 6 (5cc915fe, 2026-12-08T09:05), each dated before the result; amendment 1 says its operator-form bars were set after the referee\'s values at each record\'s own point were seen; no tier value existed'),
 ('s5.vs.amendment_3_untouched_class_kernel_bar', 'e82d8d6b', '08204c7e', 'tier_R.txt', 'before', 'amendment 3 says it was frozen before any kernel value existed, what was seen disclosed'),
 ('s6.vs.r1_read_moments_across_the_class', '3b9c1faa', '201b67f0', 'tier_ts.txt', 'before', 'TS\'s read was made after amendment 7 was frozen and before its binding existed (see the comparison to amendment 7 here)'),
 ('s7.vs.g8_covariance', '3b9c1faa', 'aa65b095', 'g8.txt', 'before', ''),
 ('s7.vs.g9_node_law', '3b9c1faa', 'c97b2d4b', 'g9_amend1.txt', 'before', 'settled from the freeze commit, as the comparison\'s own sealed_by names it: the freeze is an ancestor of the pass s7 states (g9_amend1.txt, c97b2d4b, 23:57) and of the first G9 read (g9.txt, aa65b095, 21:10). The order is not the defect; the existing match met is. The expected outcome is the frozen 1e-12, under which N4 read RED at aa65b095 (5.8e-12); s7 states the pass under amendment 1\'s bar, set after that read. See g9_first.vs.g9_node_law_as_frozen (missed) and g9_amend1_log.vs.g9_n4_bar_as_amended (sealed after) here'),
 ('s8_2.vs.campaign_131_hand_reading', '3b9c1faa', '08204c7e', 'tier_R.txt', 'before', 'the statement has two first commits: campaign 131 (i) and (iii) at 08204c7e (tier_R.txt), and (ii), the turned axis, at 90931bb1 (tier_R_a6.txt, 2026-12-09T10:29:05-06:00) on kernel c2e47b50; the freeze is dated before both and is an ancestor of neither. Amendment 4 (c9ae9055, 2026-12-07) fixed the window and the direction of the turn before any tier read')]
with open(OUT + '/sealed.tsv', 'w') as f:
    f.write('comparison\tsealed\trule_commit\trule_time\tresult_first_commit\tresult_time\tresult_file\trule_is_ancestor_of_result\tby\tnote\n')
    for cid, a, b, fn, sealed, note in rows:
        A = anc(a, b); ta, tb = ctime(a), ctime(b)
        assert (ta < tb) == (sealed == 'before') or sealed == 'after'
        f.write('\t'.join([O + cid, sealed, full(a), ta, full(b), tb, GP + fn, 'yes' if A else 'no', 'ancestry' if A and sealed == 'before' else 'commit dates', note]) + '\n')
import collections
print(collections.Counter(r['type'] for r in recs), len(quotes), 'quotes')
