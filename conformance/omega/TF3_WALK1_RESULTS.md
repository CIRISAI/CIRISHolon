# TF3-WALK-1 results: the three-flavour washout calculator, checked on stand-in inputs

Campaigns 121 and 131. Stake `TF3_WALK1_STAKE.md` (frozen at `89e0fa49`), amendments 1 (`1245c529`), 2 (`3f831f0a`) and 3
(`82f8a52a`). Records: `tf3_walk1_runs/GATES_run3.txt`, `READ1.txt`, `READ2.txt`, `CHAIN_END.txt`. For the research lead's review;
not on main.

## What this run is

**The three-flavour washout calculator works: every gate is green, every plant is convicted, and two passes are byte-equal.** It was run
on stand-in inputs, so its sign and size belong to those inputs. They are not the walk's prediction of the matter excess. That is GANTT
task D9, which waits on D8 and, through it, on D6, D7, C25 and C26.

| input | supplied by | what stood in for it here |
|---|---|---|
| the source: how much excess is made, and its sign | D5, D6 | the record's source from the earlier walk, not the particles' own amplitudes |
| the thermal history and the departure from equilibrium | E7, D7 | the standard cooling history, the three heavy states filled at the start |
| the light masses, which set the washout's strength | C25 | `2.24`, `8.94`, `50.18` meV from the neutrino rule, its rows on the beat owed (118) |
| the mixing, which sets the washout's direction | C26 | `phi` put in at `0`, `pi/4`, `pi/2`, and `p = 0.5` |
| the heavy states' masses | the heavy spectrum (B24 for the partners) | one Dirac mass for all three, so `M_j = M m1 / m_j` |

The record's earlier match at the cell, `A_off`, uses the same stand-ins with only the heaviest state's washout on. Neither decides D9.

## The staked outcomes, on these inputs

With every washout term on, the excess at the cell has the opposite sign to the measured one at `phi = 0` and `pi/4`, and is zero within
the tolerance at `phi = pi/2`. The loop has no root at any of the three. The measured value is `eta = +6.1e-10`.

| `phi` | `R3 = A_on / A_off` | `tol` | `A_on` | eta at the record's `n'` | share of the measured | the cell | the loop |
|---|---|---|---|---|---|---|---|
| `0` | `-6.7723e-2` | `1.1265e-3` | `-8.4926e-5` | `-4.13e-11` | `-6.8 %` | **W-ERASED** | **L-NO-ROOT** |
| `pi/4` | `-2.5766e-2` | `1.0960e-3` | `-3.2312e-5` | `-1.57e-11` | `-2.6 %` | **W-ERASED** | **L-NO-ROOT** |
| `pi/2` | `-5.8946e-4` | `1.1002e-3` | `-7.3920e-7` | `-3.6e-13` | `-0.06 %` | **W-ZERO** | **L-NO-ROOT** |

- **The branches.** The cell's three lines differ, so the read states **W-SPLIT**. The loop's three agree: **L-NO-ROOT**.
- **The forecast** was W-ERASED and L-NO-ROOT on all three lines. Under amendments 1 to 3 it is met for the loop on all three, and for the cell at `phi = 0` and
  `pi/4`. It is not met for the cell at `pi/2`, which reads W-ZERO.
- **The reference.** With only the heaviest state's washout on, `A_off = +1.2540163e-3`, the record's cell, which gives `6.1000e-10`.

## The loop

A root needs `a (d / eta) A / n' = 1`. The scan walks 52 points a line, from `n' = 256` to `1.2e10`; below `256` the width has
`c_N >= 1` and carries no root, as staked.

| `phi` | sign of `A_on` | the largest `a (d / eta) A / n'` |
|---|---|---|
| `0` | negative at all 52 points | `-5.7e-11` |
| `pi/4` | negative up to `n' = 3.7e5`, positive at the 30 points from `5.2e5` | `+3.34e-4` at `n' = 1.05e6`, `1 / 2,992` of what a root needs |
| `pi/2` | negative at all 52 points | `-2.4e-14` |

The search around the interior minimum at `pi/4` and at `pi/2` found no sign change.

## What turns the sign on these inputs

The rows printed beside decide nothing. They separate the terms:

| row | `phi = 0` | `pi/4` | `pi/2` |
|---|---|---|---|
| as staked | `-0.0677` | `-0.0258` | `-5.9e-4` |
| the `Delta L = 2` term off | `-0.1405` | `-0.0576` | `-5.8e-3` |
| the lighter states' sources off | `-0.1062` | `-0.0334` | `-6.3e-4` |
| the two-copy travel | `-0.0622` | `-0.0240` | `-5.5e-4` |
| `F_susy = 3` | `-0.0480` | `-0.0178` | `-1.9e-4` |
| `F_susy = 1` | `-0.0968` | `-0.0380` | `-1.9e-3` |
| the constant width | `-0.0685` | `-0.0261` | `-6.0e-4` |
| `a = 1` | `-0.0667` | `-0.0259` | `-6.7e-4` |
| `a = 3.53` | `-0.0511` | `-0.0121` | `-8.2e-6` |

**The sign is already turned with the `Delta L = 2` term off.** The lighter heavy states' own on-shell washout of the two orthogonal
directions does it. The `Delta L = 2` term then shrinks what is left. No row of the table is positive. The walk's own excess from the
lighter states adds a positive part that is too small to bring the sign back.

This agrees with DL2-WASH-1 on two flavours: `-0.100` on `l2` and `-7.1e-4` on `l3`.

## Gates, plants and the replay

- **Gates** (run 3, `2760c848`): every gate green and every plant convicted. Runs 1 and 2 were red, and are on the record at
  `d3dc9edf` and `65092f3d`; amendments 2 and 3 answered them before any read, and moved no branch edge and no forecast.
- **On every one of the 210 cells of the read:** the kernel equals the referee in kernel mode in every bit (G-K), the platform referee
  equals the general path on every cell checked (G-PLAT), and G-TAIL holds.
- **The replay.** `READ1.txt` and `READ2.txt` were made in order and are byte-equal, sha256
  `480423e22e5851daec3b9963e71cf735169837a7328472a30b4ee2721b7c6d11`.

## Prior art and convergent findings

- **Nardi, Nir, Racker and Roulet**, hep-ph/0512052, section on the washout regimes, Eq. (23), opened at the PDF: above `1e14 GeV (0.1
  eV / m~1)^2` the off-shell exchange is the dominant washout and suppresses the excess exponentially. A strongly suppressed excess at
  `M = 1.7e16` GeV is a convergent finding, credited to them and to Buchmüller, Di Bari and Plümacher, hep-ph/0401240.
- **The subtracted rate and the cross sections** are those of hep-ph/0401240 and of Plümacher, hep-ph/9604229. The direction the
  washout spares is that of Barbieri, Creminelli, Strumia and Tetradis, hep-ph/9911315, and of Engelhard, Grossman, Nardi and Nir,
  hep-ph/0612187 (`PRIOR_ART.md` row C16).
- **The search** `PRIOR_ART.md` owes on leptogenesis near `1e16` GeV with this washout: two searches on 2026-12-16 found no source that
  reads the sign there. One result surfaced and was not opened: arXiv:1812.08204, on washout in high-scale type I models.

## The regime

The cell `a = 1.1100728`, `K = 2.8641866`, `M = 1.7078e16` GeV, `kappa = 0.039365`, tan beta `50`; the three heavy states filled at the
start; `p = 0.5`; `F_susy = 2`; Boltzmann statistics with the running width.

## What D8 and D9 take from this

- The calculator, with its gates, plants and kernel, ready for derived inputs.
- The lighter heavy states' on-shell washout changes the answer, so D9 includes it.

## Owed

- The inputs of the table above, then the excess on them (GANTT D8, D9; campaign 121).
- The flavour structure that fixes `phi` (campaign 131), and the supersymmetric off-shell amplitudes (stake, section 6).

## The proposed `CAMPAIGNS.md` text for campaign 121

> TF3-WALK-1 (2026-12-16, `omega/tf3-walk1`, `conformance/omega/TF3_WALK1_RESULTS.md`): the three-flavour washout calculator, checked on
> stand-in inputs; gates run 3 green with every plant convicting, two passes byte-equal. The staked outcomes on those inputs: W-SPLIT at
> the cell (W-ERASED at `phi = 0` and `pi/4`, W-ZERO at `pi/2`) and L-NO-ROOT for the loop. They do not decide the sign or size of the
> excess, which is GANTT D9 on the source, thermal history, masses and mixing of D6, D7, C25 and C26. The lighter heavy states' on-shell
> washout changes the answer, so D9 includes it.
