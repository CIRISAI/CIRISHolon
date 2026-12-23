# read-walk: what the reader's phase does to one walker

Explorer "read-walk". Every number below was printed by a program run in this session (Node v22.23.5, `nice -n 19`, one process at a time, longest single run 33 s) and is in a saved `out_*.txt` beside the script, or is quoted from a file with its path. Nothing was written in the worktree; no kernel was built or run. Directory: `conformance/unify/reader_explore/read-walk/`.

Sources read: `papers/one_walk/one_walk.tex` L120-290 (Defs 1.1-1.14), L369-417 (Thms 2.6-2.9), L645-658 (Thm 2.24), L681-747 (2.27-C.1); `lean/CIRISHolon/ReadStack.lean`, `KeptLeak.lean`, `StraightLine.lean` L142-175 and L478-683; `engine/kernel/SPEC_LADDER.md`, `SPEC_LADDER_AMEND1.md`, `src_ladder/35_encounter.wat` L1-120; the export lists of six kernels (`wasm-tools print`); the three digests named in the task; the lead's `read_diffusion.mjs`.

## 0. The instrument

`rw_lib.mjs`, written from the paper's definitions, not from the lead's probe. One walker's spin at momentum `k` (radians per cell); a step of `n` half-cells along `a` is `exp(-i (n k_a/2) sigma_a)`; the read is `exp(-i theta (A (x) sigma_x))` on (spin, reader), reader started in `|0>`, `A = (sigma_x+sigma_y+sigma_z)/sqrt 3`. A schedule gives, for each of the 15 steps, a read before the step, a read after it, and whether the reader is traced out after it. With the reader traced, `rho_q(k) = rho(k+q/2, k-q/2)` evolves by `sum_r K_r(k+q/2) rho K_r(k-q/2)^dagger`; `n_q(t) = mean_k tr rho_q(k,t) = sum_x P(x,t) e^{-iqx}`; `<x_a^2> = 2(1 - Re n(h e_a))/h^2`, `h = 5e-4`.

Three facts about the instrument, each checked here:

- **The grid is a box.** The channel has period `2 pi` in each `k_a`. A grid of `N` points per `2 pi` lets path pairs that end a multiple of `N` cells apart interfere: a box of `N` cells with a boundary phase (the grid's offset). The lead's "k-grid G" over `(-2pi, 2pi]` is `N = G/2`: his grid 8 is a box of 4 cells. A beat moves a walker up to 3 cells along an axis, so a grid is the infinite lattice while `N > 6t` and a box after that.
- **Two independent programs agree.** At `N = 4` this program gives `D_slope = 0.37259` for the whole-bit walk from beat 3 (`out_diff4.txt`); the lead's probe gave 0.3725 (BRIEF item 4).
- **Position space agrees with momentum space.** `field_reader.mjs` runs Definition 1.3 on a `28^3` half-cell box with the reader as two branch fields: `<x^2>, <y^2>, <z^2>` = `1.280761 2.088295 1.253129` after beat 1 and `3.228557 3.772504 3.181015` after beat 2, norm `1.000000000000`. The mode channel at `N = 28` prints `1.2808 2.0883 1.2531` and `3.2286 3.7725 3.1810` (`out_diff28.txt`).

**The reader, exactly.** The read's generator is `A (x) sigma_x` and nothing else touches the reader, so the reader's `sigma_x = eps = +1, -1` never mixes. "Field x two-state reader" is two fields `psi_+`, `psi_-`; the read is the turn `exp(-i eps theta A)` of the spin at every site; with the reader started in `|0>` the retained view is `(|psi_+><psi_+| + |psi_-><psi_-|)/2` and the reader's record is the overlap of the two fields: `<sigma_z> = Re <psi_+|psi_->`, `<sigma_y> = Im <psi_+|psi_->`. Kept across the beat = one sign held for 15 steps. Fresh each frame = a new sign every 5 steps. Fresh each step = a new sign every step. Checked: `reversal.mjs` section 2 gets the kept leak three ways (two branch walks; Lemma 2.8's `|x|^2 - (n.x)^2`; the Kraus mode channel) agreeing to `4.4e-16` and `2.0e-15` over 4,096 modes. After one beat on the `28^3` field the engine's reader holds the record `0.885684 + 0.045337 i` (spin started up; the conjugate for down).

## 1. Theorem 2.7's thirds, and Theorem 2.6's (`thirds.mjs`, `out_thirds.txt`)

**The observable of 2.7** (`StraightLine.lean:492-502, 588`): with `kappa = k/2` per half-cell, `gturn(k, step (a,n)) = 1 - cos(n kappa_a)`, one minus the real part of the step's turn; `cum(k,p)` = its sum over the first `p` steps; `Phi(k) = cum(k,15)`; `sh(k,p) = cum(k,p)/Phi(k)`; `sigma k = (k_3,k_1,k_2)`; group share `= (cum(k,p)+cum(sigma k,p)+cum(sigma^2 k,p)) / (3 Phi(k))`. It is a share of the walk's turn. It is not a reader's record.

- Group of three after 0, 5, 10, 15 steps: `0.000000000000000  0.333333333333333  0.666666666666667  1.000000000000000` at `k = 2pi(5,3,11)/32`, at `(pi,0,0)` and at `(0.9,-2.1,0.4)`. Over 100,000 random `k` in `(-2pi,2pi)^3` the worst miss is `4.44e-16`.
- A lone momentum does not hold a third: at `2pi(5,3,11)/32` the three lone shares after 5 steps are `0.381096  0.296681  0.322224`, sum `1.000000000000000`; the largest `|lone share - 1/3|` over the sample is `0.3262`.
- The same thirds hold for the score `-ln(1 - 0.7 p_s)` of Theorem 2.24's keep (worst miss `4.44e-16`): the logarithm of the compounded keep is shared in exact thirds by the group, as `thirds_every_place` states for every per-step score.

**The reader's share (Theorem 2.6), on the joint state spin (x) reader.** Observable: the record's turn `theta_p` (half the polar angle of the reader's Bloch vector) over `pi/4`, and how well the two branches `A = +1`, `A = -1` are told apart (trace distance of the two reader states).

| reader | where | p = 0 | 5 | 10 | 15 |
|---|---|---|---|---|---|
| kept, pi/60 a step: turn/(pi/4) | k = 0 | 0.000000 | 0.333333 | 0.666667 | 1.000000 |
| same: told apart | k = 0 | 0.000000 | 0.500000 | 0.866025 | 1.000000 |
| kept: overlap of the two records `cos(2 p theta)` | k = 0 | 1.000000 | 0.866025 | 0.500000 | 0.000000 |
| fresh each step, pi/60: joint overlap `cos^p(pi/30)` | k = 0 | 1.000000 | 0.972908 | 0.946550 | 0.920906 |
| kept, pi/12 a frame: overlap after 0..3 frames | k = 0 | 1.000000 | 0.866025 | 0.500000 | 0.000000 |
| fresh each frame, pi/12: joint overlap | k = 0 | 1.000000 | 0.866025 | 0.750000 | 0.649519 |
| kept, pi/60: turn/(pi/4) | k = (0.3, 0.2, -0.1) | 0 | 0.308387 | 0.549010 | 0.715098 |
| kept, pi/60: told apart | k = (0.3, 0.2, -0.1) | 0 | 0.458002 | 0.651747 | 0.493856 |
| kept, pi/60: told apart | k = 2pi(5,3,11)/32 | 0 | 0.037713 | 0.089398 | 0.194362 |

A fresh reader is never turned past `pi/60` (share `0.066667`); `(2/3)^3 = 0.296296` stays unwritten on fresh frame readers.

**Finding.** The kept reader's thirds `0, 1/3, 2/3, 1` are exact where the travel does not turn the branch (`k = 0`). On a mode that turns, the kept reader does not hold a whole bit at the beat's end: `0.494` told apart at `k = (0.3,0.2,-0.1)`, `0.194` at `2pi(5,3,11)/32`. Theorem 2.7's thirds hold at every `k` because they count the walk's turn, shared by the three turned momenta.

## 2. Diffusion (`diffusion.mjs`, `gk.mjs`, `chain.mjs`, `extrap.mjs`, `doubling.mjs`, `eight.mjs`)

State: one walker started on one cell, spin mixed. `D_slope(t) = (<r^2>(t) - <r^2>(t-1)) / (3 * 6)` in cells^2 per frame, mean of the three axes. `alpha = d ln<r^2> / d ln t`. `<x> = <y> = <z> = 0.0000` and `|norm - 1| < 1e-13` in every run. Two grids: "midpoint" (offset 0.5 on each axis) and "offset" (0.5, 0.29, 0.83), which keeps every mode off the colour diagonal.

### 2a. The fully-read constant is settled: 0.3846, and the 2.7 % was two different objects

| what | value, cells^2/frame | regime |
|---|---|---|
| hand chain | `0.362650` | `chain.mjs`: a whole bit after every step, position made incoherent at every step (momentum averaged per step); constant from beat 2 |
| exact, box of 4 cells | `0.372594` | `gk.mjs 4`; the lead's grid 8; `D_slope = 0.37259` from beat 3 |
| exact, boxes of 8, 16, 32, 48, 64 cells | `0.378276 0.381380 0.382987 0.383528 0.383799` | `gk.mjs`, midpoint grid, long-time limit mode by mode |
| exact, offset grid, N = 16, 32, 48 | `0.382091 0.383350 0.383771` | `OFF=0.5,0.29,0.83 gk.mjs` |
| infinite lattice, long time | `0.384617` | Richardson in `1/N` on N = 16, 32, 64; the triples (8,16,32), (32,48,64) and the offset pair give `0.384631`, `0.384614`, `0.384613` |
| at beat 40, 60, 80 | `0.38297 0.38327 0.38344` | `diffusion.mjs 64 80 bit`; `alpha = 1.0043` at beat 40, `1.0030` at beat 80 |

- The lattice value is 6.06 % over the hand chain. The lead's grid-8 value is 2.74 % over the chain and 3.13 % under the lattice value (`out_extrap.txt`).
- Why the chain is low: the exact walk keeps `k` through the beat, and the read's leak vanishes at `k -> 0` (section 4), so long waves run on. The one-beat part with no memory between beats is `0.363076` (N >= 8); memory between beats adds the rest.
- The constant is approached as `t^(-1/2)`: `(D_inf - D_slope) sqrt(t) = 0.01041, 0.01043, 0.01052` at beats 40, 60, 80. In a box it is reached and held: the spread's slope at beat 160 is `0.38136` in the box of 16 (sum `0.381380`), `0.38296` in the box of 32 (sum `0.382987`), `0.38332` in the offset box of 32 (sum `0.383350`). The mode-by-mode sum and the spread are two computations of one number.
- It is a tensor. `D_xx = D_yy = D_zz = 0.384617`, `D_xy = D_yz = D_zx = 0.148821`: along the read's axis `0.68226`, across it `0.23580`, ratio `2.893`.
- A coincidence, no derivation: the box-of-4 one-beat part is `0.362645`, the chain is `0.362650`.
- In SI at tier 0 (BRIEF: cell x c = 5.379e-27 m^2/s): `2.069e-27 m^2/s`.

### 2b. The four readers asked for, and a fifth

Slopes at beats 40 and 80: N = 64, midpoint (`out_diff64.txt`). Slope and `alpha` at beat 160: N = 32, offset grid (`out_diff32_offset.txt`); in brackets N = 32 and N = 16 on the midpoint grid (`out_diff32.txt`, `out_diff16.txt`). Gain of the slope per doubling of time: N = 32, offset grid (`out_doubling.txt`). Past beat `N/6` each number is the walk in a box of `N` cells.

| reader | slope at 40 | at 80 | at 160 | alpha at 40, 80, 160 | slope's gain, 20 to 40, 40 to 80, 80 to 160 | long-time constant | diffusive within the run? |
|---|---|---|---|---|---|---|---|
| engine's: kept across the beat, pi/60 a step | 3.40532 | 4.80257 | 6.34252 (6.37389; 6.29460) | 1.6182, 1.5282, 1.4406 | +1.16495, +1.39852, +1.53850 | none: box sums 23.47, 22.32, 29.48 at N = 16, 32, 48 (offset); 14.22, 37.80, 125.77 at N = 8, 16, 32 (midpoint) | no |
| fresh each step, pi/60 | 3.23136 | 3.63762 | 3.71201 (3.72368; 3.73271) | 1.4931, 1.2841, 1.1369 | +0.84480, +0.40614, +0.07198 | 3.74: offset sums 3.717727, 3.731335, 3.734076, extrapolated 3.7369 to 3.7396 | from about beat 120: 3.69985 at 120, 3.71201 at 160, against its box's 3.731335 |
| kept across the beat, pi/12 once a frame | 2.03901 | 2.56243 | 3.08744 (3.10554; 3.04508) | 1.4530, 1.3703, 1.3043 | +0.52321, +0.52810, +0.51840 | none: box sums 13.02, 7.19, 7.93 (offset) | no: the slope grows as the logarithm of time |
| fresh whole bit every step | 0.38297 | 0.38344 | 0.38332 (0.38296; 0.38136) | 1.0043, 1.0030, 1.0014 | +0.00065, +0.00032, +0.00007 | 0.384617 | yes, from the first beats |
| fresh each frame, pi/12 (the paper's fresh reader) | 0.81139 | 0.82346 | 0.83001 (0.84349; 0.90952) | 1.1150, 1.0653, 1.0377 | +0.02189, +0.01126, +0.00757 | 0.853: offset sums 0.820214, 0.836836, 0.842316 | yes, with a slow tail |

- The engine's reader on four grids at beat 80: `4.80257` (N = 64 midpoint), `4.80137` (N = 64 offset), `4.81639` (N = 32 midpoint), `4.80402` (N = 32 offset). The growth is not made by the grid.
- The engine's reader is unequal on the three axes: slopes `6.06010 7.08626 5.88121` along x, y, z at beat 160 (N = 32, offset).
- The midpoint brackets of the fresh frame reader (0.84349, 0.90952) carry a grid effect (section 6); the offset value is the one to read.

### 2c. Why a kept reader does not give a diffusion constant

The kept beat is the even mixture of two walks `W_+`, `W_-`. Its map on the spin's Bloch vector keeps a vector exactly where `W_+` and `W_-` turn about one axis: two conditions on three momenta, so a curve. `kept_axis.mjs` finds such momenta by descent: the sine of the angle between the two axes falls to `1.5e-16` at `k = (-1.376285, 1.216198, -0.811703)`, to `3.6e-16` at `(-0.874036, 1.823683, -1.605814)`, to `6.9e-16` at `(-1.788489, 2.470100, 2.299233)` (engine's reader), and to `1.3e-15`, `3.5e-14` at two momenta for pi/12 a frame. Both half-turns there are far from zero (sines 0.67 to 0.94), so these are not nodes. Moved by 0.02 and 0.04 in `k_3` the zero was found again in 6 of 10 tries.

The share of modes whose gap (smallest singular value of one minus the beat's map) is below `g` is linear in `g` (offset grid, `out_eight.txt`). Engine's reader at N = 48: `1.365e-3, 1.348e-2, 1.413e-1` below `g = 1e-4, 1e-3, 1e-2` (share over `g`: 13.65, 13.48, 14.13); at N = 32: `8.850e-4, 1.324e-2, 1.415e-1`. Kept pi/12 a frame at N = 48: `3.979e-4, 3.825e-3, 3.664e-2` (share over `g`: 3.98, 3.82, 3.66). A density of gaps that is flat at zero makes the sum of `v^2 / gap` diverge as a logarithm, and the slope of `<r^2>` then grows as the logarithm of time (one line, derived here; no Lean).

The spread shows that logarithm. For the reader turned pi/12 once a frame the slope gains the same amount at each doubling of time: `+0.52321` (20 to 40), `+0.52965` (30 to 60), `+0.52810` (40 to 80), `+0.52264` (60 to 120), `+0.51840` (80 to 160) cells^2/frame (N = 32, offset); `+0.52122, +0.52604, +0.52342` on N = 64 midpoint to beat 80. For the engine's reader the gain is still rising at beat 160: `+1.16495, +1.31139, +1.39852, +1.49297, +1.53850`, and its factor per doubling falls (`1.5199, 1.4539, 1.4107, 1.3554, 1.3203`): slower than a power law, the logarithm not yet reached.

The readers that are let go:

- Let go at every step: the gap closes at the origin only. Derived here: a kept vector has to lie along the read's axis after every step, so every step's turn is the identity. Run: at the seven other momenta with every `k_a` equal to 0 or pi the gap is `0.9755` to `1.000` (whole bit) and `0.0251` to `0.0517` (pi/60); the smallest gap on the offset grid at N = 48 is `1.644e-2` and `3.491e-3`. The gains per doubling fall to zero.
- Let go at every frame: the gap closes at eight momenta, every `k_a` equal to 0 or pi (each frame is a palindrome, and its turn is the identity there; run: gap below `4e-9` at all eight, below `1.5e-8` for the kept pi/12 reader, the rounding floor of a square root). Along the colour diagonal it falls as about the sixth power: `4.580e-3, 2.775e-5, 3.222e-7` at `kappa = 0.3927, 0.1963, 0.0982` (gap over `kappa^6`: 1.2488, 0.4850, 0.3593). No mode of the offset grid at N = 48 has a gap below `1e-3` (0 of 110,592; 47 below `1e-2`), the sums converge as `1/N`, the gains per doubling fall (`+0.02189, +0.01126, +0.00757`).

Read: for one walker, **a diffusion constant exists for a reader that is let go at every step or every frame, and not for a reader kept across the beat. There the slope of the spread grows as the logarithm of time**: measured from beat 20 to beat 160 for pi/12 a frame; for the engine's cadence the gain per doubling is still rising at beat 160. In a box the kept reader's slope stops at the box sum (22 to 29 at N = 16 to 48) after a number of beats of the order of one over the box's smallest gap (`2.0e-5`, `1.7e-6`, `1.0e-6` at N = 16, 32, 48), far past the beats run.

## 3. The reader's phase: every part, with a number that moves (`phase.mjs`, `out_phase.txt`)

Object 1: one walker from one cell, spin mixed; `<x^2> <y^2> <z^2>` in cells^2 (N = 24, exact to 3 beats). Object 2: the mode `k = 2pi(5,3,11)/32` started on branch `A = +1`; the chance it is on `A = -1` after one beat ("mode turned"). Free walk for reference: beat 1 `1.2773 2.0937 1.2500`, beat 3 `6.2852 6.7515 6.2405`, mode turned `0.413821`.

| part of the phase | setting | beat 3: x^2, y^2, z^2, sum | mode turned |
|---|---|---|---|
| **step of the frame** at which one whole bit is read (fresh, once a frame) | after step 1 (edge middle) | 5.4137 5.6127 5.3903, 16.4167 | 0.498784 |
| | after step 2 (face middle) | 4.3499 4.9031 4.3397, 13.5927 | 0.493594 |
| | after step 3 (face middle) | 5.4819 5.7911 5.4870, 16.7600 | 0.516421 |
| | after step 4 (edge middle) | 5.4431 5.6275 5.4317, 16.5022 | 0.500470 |
| | after step 5 (corner) | 4.8716 5.0446 4.8577, 14.7739 | 0.488725 |
| **the three faces**: one whole bit a beat, after frame m | m = 1 (step 5) | 4.5094 5.1244 5.8387, 15.4724 | 0.636453 |
| | m = 2 (step 10) | 5.8993 5.0327 4.5457, 15.4777 | 0.257812 |
| | m = 3 (step 15) | 4.5801 6.4070 4.4920, 15.4791 | 0.413821 |
| **kept or fresh**, pi/60 a step | kept across the beat | 6.0317 6.5854 5.9814, 18.5985 | 0.494140 |
| | fresh each frame | 5.9694 6.4734 5.9336, 18.3764 | 0.425241 |
| | fresh each step | 6.1369 6.6182 6.0933, 18.8485 | 0.420419 |
| kept or fresh, pi/12 a frame | kept | 5.9538 6.2850 6.0077, 18.2465 | 0.400929 |
| | fresh each frame | 5.6304 6.1183 5.5855, 17.3342 | 0.422896 |
| **travel then read / read then travel** | kept, pi/60: step then read | 6.0317 6.5854 5.9814, 18.5985 | 0.494140 |
| | kept, pi/60: read then step | 6.0440 6.6151 5.9490, 18.6082 | 0.494140 |
| | kept, pi/12: frame then read | 5.9538 6.2850 6.0077, 18.2465 | 0.400929 |
| | kept, pi/12: read then frame | 5.8323 6.5108 5.9211, 18.2641 | 0.400929 |
| | whole bit a frame, fresh: either order | 4.8716 5.0446 4.8577, 14.7739 | 0.488725 |
| **the read's operator** (engine's cadence, kept) | A along colour (1,1,1)/sqrt 3 | 6.0317 6.5854 5.9814, 18.5985 | 0.494140 |
| | A = sigma_z ("on the spin") | 6.0102 6.5324 6.1006, 18.6432 | 0.371109 |
| | A = sigma_x | 6.1620 6.5580 5.9695, 18.6895 | 0.421493 |
| | A along (1,-1,0)/sqrt 2 | 6.0489 6.6161 5.9281, 18.5931 | 0.244254 |
| **where the reader's beat starts** (kept reader traced after frame r) | r = 0 | 6.0317 6.5854 5.9814 | 0.494140 |
| | r = 1 | 5.9814 6.0317 6.5854 | 0.492882 |
| | r = 2 | 6.5854 5.9814 6.0317 | 0.415260 |
| **how long the reader is kept** (pi/60 a step; N = 28, beat 4) | 1, 2, 4 beats | sums 29.7942, 30.6047, 31.8886 | |
| **per walker or per site**: coherence left between two sites after one read | per walker | 1.000000 at every angle | |
| | per site | 0.997261 (pi/60), 0.933013 (pi/12), 0.500000 (pi/4); after fifteen fresh site reads 0.959693, 0.353438, 0.000031 | |

What the table shows:

- The step of the frame, the face, kept or fresh, the read's axis and the keep length each change the walker's spread and the mode's record.
- **The order of read and travel changes nothing for a reader that is let go**, for a spin started mixed or on a branch of the read: the two rows are equal at every digit. The two trains differ by one read at each end; the first leaves such a start alone and the last does not move the walker. The order changes the kept reader's view from the second beat on (beat-3 sums 18.5985 against 18.6082; 18.2465 against 18.2641). With a kept reader, "read then travel" is the same train of reads and travels with the trace moved to the other side of one read.
- Starting the reader's beat one frame later turns the three axes one place, exactly, and gives the same momentum a different record (0.494140, 0.492882, 0.415260): these are the three colours of one momentum.
- The longer the reader is kept, the faster the walker spreads; section 2c is the long-time form of that row.
- The per-site row is an overlap of reader states on two sites, not a walk run. The "walk at one place" class of Definition 1.10 was not run (it is not uniform in place; the mode channel does not carry it).

Earlier numbers that also move with the phase: section 1 (lone shares `0.381096 0.296681 0.322224` for the three turned momenta) and section 2b (the constant itself: 0.3846, 0.853, 3.74, none).

## 4. Light and matter (`reversal.mjs 16`, `out_reversal.txt`)

Branch = the read's eigenvalue `A = +1, -1`; at `k -> 0` the branch `+1` moves along `+(1,1,1)/sqrt 3` at one cell a frame (from the step: two half-cells a frame along each axis, times the branch's `1/sqrt 3`). Three measures over one beat, walker started on `+1`, zone mean over 4,096 modes (midpoint, N = 16), a fresh reader after every step:

- `R_end`: the chance it is on `-1` at the beat's end, reader traced.
- `L_lam`: one minus the weight of "no read found it turned", each read of strength `lam = 1 - cos 2 theta` taken as a whole read with chance `lam`.
- `K_lam = 1 - prod_s (1 - lam p_s)`, `p_s = (2/3) sin^2(n_s k_a/2)` (Theorem 2.24).

| theta a step | lam | mean R_end | mean L_lam | mean K_lam | max abs(L-K) | L/K |
|---|---|---|---|---|---|---|
| pi/240 | 0.000343 | 0.487665 | 0.002469 | 0.001712 | 2.95e-3 | 1.4424 |
| pi/120 | 0.001370 | 0.487770 | 0.009841 | 0.006829 | 1.17e-2 | 1.4411 |
| pi/60 | 0.005478 | 0.488177 | 0.038791 | 0.027014 | 4.53e-2 | 1.4360 |
| pi/24 | 0.034074 | 0.490591 | 0.219170 | 0.156463 | 2.39e-1 | 1.4008 |
| pi/12 | 0.133975 | 0.495192 | 0.626620 | 0.485843 | 5.53e-1 | 1.2898 |
| pi/8 | 0.292893 | 0.497379 | 0.881877 | 0.761115 | 5.59e-1 | 1.1587 |
| pi/6 | 0.500000 | 0.497885 | 0.963240 | 0.905680 | 3.69e-1 | 1.0636 |
| pi/5 | 0.690983 | 0.497923 | 0.978088 | 0.955450 | 2.04e-1 | 1.0237 |
| pi/4 | 1.000000 | 0.497933 | 0.982574 | 0.982574 | 2.33e-15 | 1.0000 |

No read: mean `R_end = 0.487630`. Kept readers: mean `R_end = 0.487273` (engine's), `0.478884` (pi/12 a frame).

- **`K_lam` is the walk's at a whole bit a step and only there.** At `lam = 1` the measured leak equals `K_1` at every mode to `2.33e-15`. At weak strength the walk's leak is 1.44 times `K_lam` on the zone mean (the spin turns on between weak reads; the product formula starts every step from a branch state). The paper marks the formula's identity with the walk as outside the checked statement (L298); this is the size of the gap.
- **`R_end` is no measure of the read**: the free beat already leaves a generic mode half on each branch (0.4876), and the read moves that to 0.498 at most.
- **Light.** `R_end / k^2` at `|k| = 0.01`; the three "fresh" columns are a fresh reader after every step:

| direction | free | fresh, pi/60 | fresh, pi/12 | fresh, pi/4 | K_1/k^2 | kept, engine | kept, pi/12 a frame |
|---|---|---|---|---|---|---|---|
| (1,1,1)/sqrt 3 | 0.000000 | 0.007324 | 0.187883 | 1.333165 | 1.333244 | 0.000073 | 0.000000 |
| (1,0,0) | 5.998200 | 5.844060 | 3.435889 | 1.333183 | 1.333244 | 4.888918 | 4.974664 |
| (1,-1,0)/sqrt 2 | 8.997225 | 8.762340 | 5.070253 | 1.333169 | 1.333244 | 7.325099 | 7.461752 |
| (1,1,-2)/sqrt 6 | 8.997225 | 8.762355 | 5.066864 | 1.333169 | 1.333244 | 7.327930 | 7.461752 |

  The turning vanishes as `k^2` at every strength: light goes on unread. A whole bit every step makes it `(4/3) k^2` in every direction, which is less than the free walk's turning across the read's axis (9.0) and more than it along the axis (0). Reading harder turns the walker around less often off the axis: the read freezes it. Along the read's axis the kept readers leave the leak at higher order: engine's `1.861e-6` at `kappa = 0.05` and `6.631e-4` at `0.1963`; pi/12 a frame `8.155e-9` and `7.074e-5`.
- The link to transport: with a whole bit every step, a mode near the origin is a walker at `sqrt 3` cells a beat per axis that turns around with chance `(4/3)k^2` a beat. Its largest single-mode constant on the grids is `1.325e+1`, `2.946e+1`, `5.216e+1` cells^2/frame at `|k_a| = 0.0982, 0.0654, 0.0491` (four times larger for half the momentum), and these long waves are the `t^(-1/2)` tail of section 2a.

## 5. What a kernel tier needs to carry a reader with a phase

### What `kernel_ladder.wasm` already supplies (read from `SPEC_LADDER.md`, the amendment, `35_encounter.wat` and the export list; not run here)

- WALK, a line of 600 or 601 cells: the read is the mixing of the two directions at a cell (`a`, `b`); `order` 0 read then travel, 1 travel then read; `period`, `cls` and `ld_set_cls` put the read on one class of three; `ld_set_a` sets its strength; `turned` (header 152, OUT slot 2) and FLASH give what the last frame's read turned, per cell and in all; `ld_left`, `ld_share`. This read is the turning around itself. There is no reader record in WALK.
- MEET, two things on 16 cells as two vectors and their nine joint numbers: the read `exp(-i chi z z)`; `kept = 1` the partner stays, `kept = 0` it is let go and replaced (GONE keeps what left); `pump`. This is kept against fresh, on a pair that does not walk.
- `ld_encounter_*` (scene 14): the fifteen hops with their axes and sizes, the two masks, `ld_encounter_pulses`, `ld_encounter_turn = pulses x CONTACT_TURN`: the step of the beat and the kept turn as counters.
- Not supplied: a reader record on a walk in three directions, a trace point, a retained view, a keep length, the read's axis.
- `kernel_relational_simd.wasm` `fd_*` has the shape a branch field needs: the hop schedule, one rotation "at every site" at scheduled hops, the inverse, the norm, and `fd_set_twist` (digest `kernel-relational.md` L32, L75-93, L110). Its rotation is the copy and charge layer, not a turn of the spin about colour's axis. Its side is at most 24 half-cells: a box of 12 cells, the infinite lattice for one beat.

### State layout and exports (proposal; nothing built)

Layout: two branch fields `psi_+`, `psi_-` in fd's site order (2 complex a site for one copy: 686 kB at `28^3` here; fd's twelve reals are 96 B a site), and a header holding the phase: step of the beat (0 to 14), frame, read angle per step, read mask, order, read axis, trace period in steps, steps since the last trace, kept turn.

- `rd_init(side, theta, mask, order, axis, keep_steps)`; `rd_seed(x, y, z, spin, re, im)` writes both branches alike (reader in `|0>`); `rd_set_twist(px, py, pz)`.
- `rd_step() -> step`: one hop on both branches, then (or before, by `order`) the turn `exp(-i eps theta A)` at every site where the mask has the step. `rd_beat(n)`, `rd_beat_inv(n)`.
- `rd_record_re()`, `rd_record_im()`: `<psi_+|psi_->`, the reader's record. `rd_kept_turn()`.
- `rd_density(x, y, z)`, `rd_moment2(axis)`, `rd_norm2(branch)`: the retained view's density and spread, `(|psi_+|^2 + |psi_-|^2)/2`.
- `rd_turned()`: the weight on the other branch of `A`. `rd_mode(qx, qy, qz) -> (re, im)`: `n_q`, the walker's structure factor.
- `rd_trace(how)`: the reader is let go.

What is exact, and its price:

| reader | exact carrier | memory | reversible |
|---|---|---|---|
| kept, between traces | two fields | 2 fields | yes, each branch has an inverse |
| a new reader every beat, t beats | all sign strings | `2^t` fields (run here to t = 2: 4 fields) | no |
| a new reader every step | all sign strings | `2^(15 t)` fields: not carried | no |
| any of the above, read uniform in place | the mode channel: a 2x2 matrix per `(k, q)`, 4x4 while the reader is kept | linear in the box; 262,144 modes x 7 wavevectors x 80 beats ran in 14 to 27 s in Node | no |
| a sampled sign per trace | one field and a counter | 1 field | exact only in the mean over seeds |
| reader per site, kept | field x `2^sites` | not carried; a tier refuses | |

Three things the runs make necessary:

- **A twist.** Every reader has gap zero at `k = 0` (`out_eight.txt`), and an untwisted box holds that mode: one walker from one site carries a share `1/N^3` that runs on unread. The frame readers also have the colour diagonal. The offset (0.5, 0.29, 0.83) avoided both here.
- **A box larger than 12 cells, or the mode tier.** A grid is the lattice only while `N > 6t`. At N = 4 the whole-bit constant is 0.372594, at N = 16 0.381380, on the lattice 0.384617.
- **The mode tier for a transport number.** It reads `Gamma(q) = -ln |n_q(t+1)/n_q(t)|`, `D(q) = Gamma(q)/q^2`, the gap of each mode and the slope's gain per doubling, without sampling. Its gate against the two-field tier is section 0's agreement at beats 1 and 2.

## 6. Dead ends

- Green-Kubo sums for the kept readers do not converge with the grid (numbers in 2b). No constant was extracted; the logarithm of 2c is the reason.
- The midpoint grid puts modes on the colour diagonal. For the fresh frame reader the diagonal mode next to the origin has gap `6.895e-4, 1.229e-5, 2.170e-7` at N = 8, 16, 32 and the sums are `0.892566, 3.697848, 28.897843, 236.378969` at N = 4, 8, 16, 32 (single-mode constants `1.206e+3, 7.813e+4, 4.565e+6`). The same modes enter the spread late: on the midpoint grid at N = 32 the gains per doubling stop falling (`+0.01423, +0.01454, +0.01603` for 40 to 80, 60 to 120, 80 to 160), on the offset grid they fall (`+0.01126, +0.00898, +0.00757`). The offset grid is the instrument for the frame readers.
- A guess that the engine's reader has its gapless line on the diagonal `k = kappa(1,1,1)` was wrong: there the two branches' axes differ (sine `2.290e-1` at `kappa = 1.0`). The gapless momenta are off the diagonal (2c).
- `R_end` does not measure the read's strength (section 4).
- The first version of `phase.mjs` dropped the steps after a mid-beat trace; `rw_lib.mjs` was corrected (the schedule's end always closes the segment) and the table above is the rerun. No other program used a schedule that ends without a trace.
- `gk.mjs` on the grid that holds the eight momenta of 2c stops at a zero gap; `eight.mjs` reads the gap there instead.

## 7. Owed

- The coefficient of the kept reader's logarithm from its gapless curves (share of modes per unit gap 13.5 to 14.1 and 3.7 to 4.0, times the speed squared on the curves), and the beat at which the engine's cadence reaches it. Run: gains per doubling to beat 160.
- The site reader and the "walk at one place" class on a walk; the three copies (fd's copy index and `mix`); the relational kernel's own cadence (pi/24 at six hops, masks `0x4a52`, `0x318c`): none was run.
- `D(q)` at finite `q`; a spin started on one branch; more than one walker.
- A hand-written tier, its referee and gates: nothing was built in this phase.

## 8. Files

Scripts: `rw_lib.mjs` (instrument), `thirds.mjs`, `diffusion.mjs <N> <T> [cases]` and `gk.mjs <N> [cases]` (`OFF=a,b,c` for an offset grid), `chain.mjs`, `extrap.mjs`, `doubling.mjs <out file>`, `eight.mjs`, `reversal.mjs <N>`, `kept_axis.mjs`, `phase.mjs`, `field_reader.mjs`.

Outputs: `out_thirds.txt`; `out_diff4.txt`, `out_diff16.txt`, `out_diff28.txt`, `out_diff32.txt`, `out_diff64.txt` (midpoint); `out_diff32_offset.txt`, `out_diff64_offset.txt`; `out_gk_mid.txt` (N = 4, 8, 16, 32), `out_gk48.txt`, `out_gk64.txt`, `out_gk_offset.txt` (N = 16, 32, 48); `out_chain.txt`, `out_extrap.txt`, `out_doubling.txt`, `out_eight.txt`, `out_reversal.txt`, `out_kept_axis.txt`, `out_phase.txt`, `out_field_reader.txt`.
