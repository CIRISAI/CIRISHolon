# Machines 4 to 7 (started 21:03 UTC, 27 December 2026; the user's word: "Use additional cloud sessions")
4 hot    claude/water-runs-4  session_01QhnFA9hWvynDkhTm7GNmRK  notes/HOT.md    #552  report water_runs/hot/REPORT.md
5 heavy  claude/water-runs-5  session_01QhnFA6V9xDMEf9dJ2boSwd  notes/HEAVY.md  #550  report water_runs/heavy/REPORT.md
6 arms   claude/water-runs-6  session_01QhnFA6PgYfShjthaCJSyJh  notes/ARMS.md   #551  report water_runs/arms/REPORT.md
7 pass   claude/water-runs-7  session_01QhnFA5WexHbJDdn5jCFfRT  notes/PASS.md   #546  report water_runs/pass/REPORT.md
Start commit 41585a8035 (main aba3622151 plus notes). Read a branch: git ls-remote, then fetch by name into origin/water-runs-N.
Machines 1 to 3: 1 stopped by its user (do not start), 2 session_01QhnFA8YDJgHWULM4EFxW1S, 3 session_01QhnFA6hzcUPBPyG9wYQMvy.
8 page   claude/water-runs-8  session_01QhnFA6iEzqhfa8VNqqm6u1  notes/PAGE.md   #553  report water_runs/page/REPORT.md  (start ffe7201bed: notes + live5h; started 21:09)
9 ice    claude/water-runs-9  session_01QhnFA9pMvzps1fsBQVBZAt  notes/ICE.md    #548 #551  report water_runs/ice/REPORT.md  (start 75d59ea239; started 21:11)
10 walks  claude/water-runs-10 session_01QhnFA8tTinLdnQCdggsFDX  notes/WALKS.md  #547 #549 #554  report water_runs/walks/REPORT.md  (start 36944eaf16: notes + trial hosts; started 21:34)
11 lag    claude/water-runs-11 session_01QhnFA5e3Ttp1hDB2KFWoEF  notes/LAG.md    #551  report water_runs/lag/REPORT.md  (start d3a2892828; started 21:39; tier S4g, brief 37)
12 spreadA claude/water-runs-12 session_01QhnFA9VMSKRMvcbkS2vqdh  notes/SPREADK.md (part A)  #547  report water_runs/spread/REPORT_A.md  (start f79ee32517: d3a2892828 + the kept line's S5g files as of 22:15, wasm sha 5b2bbf2f…; started 22:17)
13 spreadB claude/water-runs-13 session_01QhnFA8GoMF2v1F2LKrMzF6  notes/SPREADK.md (part B)  #547  report water_runs/spread/REPORT_B.md  (same start; started 22:17)
Zoom commit 49eb92cfbb on claude/water-bench-row (pushed 22:04); machine 8 told to cherry-pick it.
Spread walk, second edition: commit 2c94801cb3 on claude/water-runs-s5g (wasm sha 78735eee…; mode 2 forms own sums); machines 12, 13 told 22:45.
14 sheet  claude/water-runs-14 session_01QhnFA58VTuxsUaDedF5VSo  notes/KEPTSHEET.md + SHEET_DESIGN.md  #547 #553  report water_runs/sheet/REPORT.md  (start 3b3d6b9018: 2c94801cb3 + notes; started 22:50; tier S5e, brief 38 KEPT.md; then the pass, pass.list for more machines)
Working branch claude/water-bench-row at e8c4b13d63 (Lean Mean, Spread + 4 Study statements; pushed 22:38).
Local queue: S/bin/slot is first-come-first-served with four slots since 22:47 (the race copy: S/tmp/q/slot.race.bak).

## Machine 15, started 23:21 UTC 27 December
- 15 **baths** `claude/water-runs-15` `session_01QhnFA5rW4WBkzeP9aXy8Gx` (#547): start commit c2e66ecc2013 (the s5g branch's tip, the
  kept line's tier files as of 23:17, the note notes/BATHS.md). Task: S5g third edition, the four baths draw noise
  (g_noise, --bath). It messages when N0 and N1 stand (module sha256, commit) and when N3 is read.
- Told at 23:22 (delivered): 12 (A9 the step on the control; A3/A4 again on the third edition), 13 (B10 the bias on law 7
  at 2.5 fs; B2/B4/B9 again on the third edition), 14 (build on; no pass unit before the third edition).

## Machines 16 to 21 (other values), started 23:49 UTC 27 December; start commit 856a36a19a54 (notes VALUES.md, BATHS2.md)
- 16 **cold 260** `claude/water-runs-16` `session_01QhnFA75HHUnjGHaPxuLbYJ`: liquid 260 K, classical then spread, 300 ps.
- 17 **cold 270** `claude/water-runs-17` `session_01QhnFA9EEbp3RPg8m3AyqLQ`: liquid 270 K, 300 ps.
- 18 **cold 280** `claude/water-runs-18` `session_01QhnFA7b5Aep5TVdhGQaWQN`: liquid 280 K, 200 ps.
- 19 **cold 290** `claude/water-runs-19` `session_01QhnFA5zKcDJkRuD7jmDUjm`: liquid 290 K, 200 ps.
- 20 **warm** `claude/water-runs-20` `session_01QhnFA8Hig73ffeYmVRyRCR`: liquid 320, 340, 360 K; the face at 300 K.
- 21 **shape** `claude/water-runs-21` `session_01QhnFA76jbAYFjeVHmvVRrS`: g(r) liquid 300 K and ice 240 K; ice 200, 220, 260 K;
  the two classical readings of ice at 240 K.
- All: reports in engine/kernel/water_runs/values/<line>/REPORT.md; spread rows on the second edition are marked; they walk
  again on the edition I name (the FOURTH: draw in the middle; machine 15 told 23:42 and 23:55).
- Machine 15: third edition ebc4c289... (commit ae7cf096) has the draw at the step's end: NOT for the fleet
  (control: rho 0.9315 +- 0.0007, U -55.398 +- 0.018 against the trial's 0.9301, -54.896). Wait for the fourth.

## 28 December, 00:10 to 00:20 UTC

### The spread walk's editions (kernel_s5g.wasm)
| edition | sha256 | commit, branch | the baths | standing |
|---|---|---|---|---|
| second | 78735eee… | 2c94801cb, claude/water-runs-s5g | factors alone | 0.5% light at a held side at 5 fs (control ice) |
| third as written | ebc4c289… | 100e8b392, claude/water-runs-15 | noise at the step's end, steer on the mean of two heats | energy 0.4 kJ/mol low: NOT used |
| 3b (interim) | a29303dc… (1,819,023 bytes) | 97254e567, claude/water-runs-15 | noise at the step's end, steer on m<v(v+v')/2> | control: 0.9305 ± 0.0003 at 22.0 A, 0.9260 ± 0.0005 at rest, −55.072 ± 0.016 kJ/mol. NAMED to machines 12, 13, 14, 16 to 21 at 00:13 to 00:17 |
| fourth (kept) | not built | machine 15 builds it (B8'', BATHS2.md) | noise in the middle of the move | exact for every spring; asked 23:42, 23:50 and again 00:07 with priority next |

Why the fourth and not 3b: under 3b a spring's places stand at T_k (1 + e) / (2 (1 − s)), s = (w dt)² / (2 (1 + e));
the steer sets a kind's mean and leaves its springs unequal (turnings 584 to 1113 cm−1 at 5 fs, 40 a ps: s from 0.08
to 0.30). With the draw in the middle the Gaussian Cov(x mid) = kT K⁻¹ (1 − dt² K / 4), no cross term, v at kT is kept
for any draw that keeps the velocities' kT, so x at the step has kT K⁻¹.

### The control's energy at 22.0 A, every reading (kJ/mol)
- trial host, mid draw, 10 fs, heavy turnings: −55.034 ± 0.029 (22.3 A: −54.766 ± 0.040)
- trial host, mid draw, 5 fs, true moments: −54.896 ± 0.018 (22.3 A: −54.875 ± 0.011, 0.9201 ± 0.0011 g/cm3, −78 ± 11 MPa;
  so at rest 0.9254 g/cm3 at 22.142 A, the same as the 10 fs walk's 0.92513 at 22.141)
- second edition 5, 2.5, 1.25 fs: −55.037 ± 0.004, −55.013 ± 0.027, −54.963 ± 0.009; to a step of zero about −54.95 ± 0.02
- 3b at 5 fs: −55.072 ± 0.016
- one walk a side scatters by several blocks' errors from walk to walk (A9): machine 12 measures the seeds' scatter (A11)

### Machines 22 to 25: shares 1 to 4 of machine 9's ice solves (1,970 units left at 00:03)
Branches claude/water-runs-22 to -25 at 40bd416d1a05 (machine 9's shares commit). Created 00:10:42 to 00:10:50.
- 22 ice share 1: session_01QhnFA5fsMPebrrHSKcem9Q
- 23 ice share 2: session_01QhnFA6sYbRisL21miDabtX
- 24 ice share 3: session_01QhnFA6XoStjuZsQ9f85xZQ
- 25 ice share 4: session_01QhnFA9HqtSnXDG76xpiFGP
Each messages me and machine 9 at 20 units and when its share is whole (about 17 processor hours a share).

### Machine 14: the pass on 3b as a rehearsal (asked 00:17)
Records to water_runs/sheet/pass3b/. When it names the commit: start machines 26 to 30 on shares 1 to 5 of 6
(`bash water_runs/sheet/walk.sh 4 SHARE OF` with the folder it names). Then the pass again on the fourth edition.

### Machines 12 and 13 on 3b (asked 00:17)
12: A11 (seeds 1002 to 1004 on the control ice), A6 and A4 on the published liquid. 13: B2 (law 7's liquid, four slabs
to 120 ps), B4 (ice at 240 K at rest), then B5 to B7, B9.

### Shipped
claude/water-bench-row = d14cdd78731f (S4m: 881e2725 register's mend, bf91cf20 S4m, d14cdd78 statements), pushed 23:59.
Bath.lean (nine theorems, clean) is being shipped into A by a local agent: two local commits, then my push.
