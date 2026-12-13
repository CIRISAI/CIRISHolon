# FIRST-HEAT-3 arm B3 results: the walk's first frame leaves no primordial B-modes; Q at the pivot is 1.33e-71 of the bound

Stake `FIRST_HEAT3_STAKE.md` (frozen `9889dcef`), amendments 1 to 4 (`FIRST_HEAT3_AMEND2.md` binds TENSOR to S1X lane M, `0f1e5752`;
amendment 3 replaces plant XT-P2, `b177987d`; amendment 4 restates XT0 (a), `b1324a09` on `omega/first-heat3-run`). Instrument
committed before the gates were run for the record: `f0_tensorx.wat` (kernel `2275b5d1...`; the module without it is the certified
`488faa8a...`), referee `holon-kernel-ref` `walkx/tensor.rs` and `examples/fh3t_ref.rs`, host `engine/kernel/gate_s1x/fh3t.mjs`,
pins `engine/kernel/pinst.json` (`eff71ce6...`), at `8e964079`. Records: `first_heat3_run/b3/plants/`, `gates/`, `read/`.

## The finding

**Under H0 and S-TH the strain power at re-entry is `Q(k*) = 7.1009e-82` at the pivot `0.05 Mpc^-1`, `1.327e-71` of the bound
`Q_bar = 5.3502e-11`; the largest `Q` in the band `[0.001, 0.1] Mpc^-1` is `5.681e-81` at `0.1 Mpc^-1`, `1.06e-70` of `Q_bar`.
As an inflationary `r` at the pivot that is `4.78e-73`.** The bar binds only at a pivot occupation of `n_crit = 1.4255e97`; S-TH's
is `1.8920e26`. The thermal gravitons are a background at `T_g,0 = 0.70202 K` with `Delta N_eff = 0.01938`, and their spectrum at
re-entry rises as `k^3`. The walk carries each tensor helicity as GR's radiation-era mode: on the kernel its phase over `1e4`, `1e5`
and `1e6` frames departs from GR's integral by the Euler-Maclaurin term `(2 + zeta(1/2)) p_1 - p_1^2` to `2.1e-10`, `2.1e-12` and
`2.6e-13` (bars `2.5e-6`, `2.5e-7`, `2.5e-8`), its amplitude held to `1.8e-13`.

| width | branch | why |
|---|---|---|
| `a = 1` | **B-HOT-QUIET** | no accelerating interval (54 sampled frames from the first to re-entry at frame `8.24e53`, `a''/a < 0` at each; `q = 0.935` at re-entry); the pivot inside the zone (`p_1* = 7.46e-28` rad per frame); per cell area `0.7519 <= 1`; largest `Q` `1.06e-70` of `Q_bar` |
| `a = 3.53` | **B-OVERFULL** | per cell area `4.987 > 1`: H0's first frame holds more entropy inside its Hubble radius than the record's rule (`A` over four cell areas) allows. Q and the A3 numbers are printed and decide nothing; the history's first frames at this width are owed |

Both are the stake's predictions. In the stake's words: B-HOT-QUIET "the bound does not bind; the walk predicts no primordial B-modes
at any reachable level; the whole scalar sector is owed by the initial state (campaign 58)", and it is true by construction of H0
and S-TH, the run checking the walk's discreteness; B-OVERFULL "H0 as built is not the record's history at this width". No row of
B-NOT-READ, B-ACCEL, B-HOT-LOUD or B-NO-ROW fired. The A branches wait on A2 (lane W, the next binding).

## The read's numbers

| quantity | value | the stake's arithmetic |
|---|---|---|
| `T_re`, `H_re` at the pivot | `5.444` eV, `7.4110e-36` GeV | `5.444`, `7.4110e-36` |
| `Q_0`, the vacuum's | `1.8766e-108` | `1.8766e-108` |
| `n_k*` | `1.8920e26` | `1.8920e26` |
| `Q(k*)`, `Q(k*)/Q_bar` | `7.1009e-82`, `1.327e-71` | the same |
| largest `Q` in the band | `5.681e-81` at `0.1 Mpc^-1`, `1.06e-70` of `Q_bar` | the same |
| `r_equiv`, `n_crit` | `4.78e-73`, `1.4255e97` | the same |
| beside: S-0, S-EQ at `n_bar = 1` | `1.8766e-108`, `5.6298e-108` | |
| `Delta N_eff` | `0.01938` | `0.01938` |

Read twice in order, host then referee, twice: the four files are byte-identical (`a8a48c75...`, `read/SHA256SUMS`).

## Gates and plants

| gate | result |
|---|---|
| XT0 (a) | the only file changed under `engine/kernel/src` since `95270a45` is `f0_tensorx.wat`, nothing uncommitted: green |
| XT0 (b) | the source without the new fragment rebuilds `488faa8a...`, the certified kernel: green |
| XT0 (c) | 925 indexed items of the old module unchanged in index and printed body; 152 exports unmoved: green |
| XT0 (d) | lane M's XG1 on the new module, 42 lines: green |
| XT1, XT2, XT3 | 28 records x 48 outputs bit for bit with the referee in kernel mode; 10 refused records and two bad counts as pinned; no import, no `memory.grow`, 1784 pages: green |
| G-H1 | `T_1 = 1.7229e18`, `9.1702e17` GeV; `z_first = 1.0893e-2`, `7.0083e-3`: green |
| G-H2 | per cell area `0.75186, 2.1266, 4.9866, 5.3728`; per Planck area `0.75186, 0.53165, 0.40018, 0.39035`: green |
| G-T1 | offset over `p_1` `0.53465, 0.53806, 0.53915` (the stake's direct sums); deviations above: green |
| G-T2 | `T_max = 4.7818e15`, `4.6431e15` GeV: green |
| G-T3 | `rho_g` to `1.000000000` of `(pi^2/15) T^4`; `Delta N_eff = 0.019381`: green |
| G-AGREE | host and referee gate files byte-identical (`c5499be8...`): green |

**13 of 13 plants caught**: TP-H1 (`z_first` `7.7023e-3`), TP-H2 (`0.37593`), TP-T1a (3 of 3 rungs; offset `-0.679` at `1e4`),
TP-T1b (3 of 3; `|v|` off), TP-T2 (`2.3972e16` GeV), TP-T3 (`0.875`), XT-P1 (113 output bits on XT1; G-T1 offset `-2.28e-3`),
XT-P2 (the `2^24 + 1` record accepted), XT-P3a (an import), XT-P3b (`memory.grow`), XT-P4 (XT0 (b) and (c)), XT-P5 (two files).

**The first gate run** (`618d5007`) had XT0 (a) red on a harness fault (a path relative to the working directory compared with one
relative to the repository); amendment 4 restated the gate, and everything above is the rerun on the committed instrument.

## The lane

TENSOR is at letter **(b)**: certified on the kernel, the device step owed (the card is held). G-T1 is read on the kernel.

## Owed

The device step of TENSOR (XT1 from the device bit for bit against the kernel); P-TW's test; A2 on lane W, which decides the A
branches (A-HOT-OWED at `a = 1`, A-OVERFULL at `a = 3.53` forecast); a history whose first frame fits the record's capacity at the
measured width, as a new stake; the scalar sector, campaign 58.
