# HAND-8 results: light and the electron at full strength under each form that maps the read's leak to a mass

## State at spin-down, 2026-12-15

- Both lines are read and committed: F3 `d = -0.0597278`, F5 `d = -0.1150757`, LIGHT-FASTER on both (`READ_F3_pass1.txt`
  d4f44677, `READ_F5_pass1.txt` 10f13e07).
- The replay: F5's read line, pass 2, equals pass 1 in every field but the thread count and the seconds (07:21). F5's
  other four lines and F3's five are the chain's step 5; F5's `N'` line has waited on the card's heat since 08:06 (card
  idle at 77 to 78 C, CPU package 97 C under other jobs).
- HAND-5's electron matrix gates at each form were run by another lane after both reads were committed (F5's read at
  about 05:50, F3's at 06:20 CST; the gates recorded at about 06:30): `unify/hand8-electron-gates` 3315c7ad (the form
  word through `hand5_checks`; `mass8` gains `m1_ward`, used by the gate only) and fcbb2098
  (`hand8_runs/GATES_ELECTRON_FORMS.txt`), all green at F3 and F5 with every plant convicted: G-W0 `8.7e-16` / `7.9e-16`,
  G-W3 `9.5e-16` / `2.3e-15`, G-W8 `7.0e-16` / `8.9e-16`, G-W9 `1.24e-14` / `1.11e-14` against `1e-12`; P-W5, P-W2,
  P-W1, P-W8 convicted; form 0 equals `hand5_runs/CHECKS_MATRIX.txt` figure for figure. Pass 2 of each line ends after
  them. The `mass8` unit tests have not been run since `m1_ward` was added.
- `engine/crates/holon-kernel-ref/examples/hand6_checks.rs` carries another agent's uncommitted change (HAND8_AMEND1's
  seven-corner check line, `corners` and `cornerprobe`); it stays out of this lane's commits, as the brief directed.

## RESUME

- The chain's end: the last line of `engine/kernel/build/read/hand8_chain.log` is `HAND8 CHAIN DONE` or
  `FAILED: <step>`. It runs detached (`hand8_chain.sh`); a light line stopped at 85 C resumes from its checkpoint.
- The replay against pass 1: `run_hand8_read.sh` prints `<line>: the two passes equal, every field` or `DIFFER` into
  the chain's log for each of main, np, npp, b34, half; by hand, for each line,
  `diff <(tr ' ' '\n' < build/read/f5/main_p1.txt | grep -v -E '^threads=|^secs=') <(tr ' ' '\n' < build/read/f5/main_p2.txt | grep -v -E '^threads=|^secs=')`
  in `engine/kernel`, and the same under `build/read/f3`. Then replace this section's replay line with the comparison.
- Merge `unify/hand8-electron-gates` into this branch (or cite fcbb2098) and run the `mass8` unit tests once through the
  scheduler in a target directory of that worktree's own.
- The research lead has banked a different carrier for the hand: one reader kept across the beat, turned at every hop,
  read by HAND-9, whose instrument is on branch `hand1/hand9`.

**Outcome: LIGHT-FASTER on both read forms.** At `λ = 1`, with `d = delta_gamma - delta_f` and `b = 2e-5`:

| form | mass | `delta_gamma` (light, axis mean) | `delta_f` (electron, axis mean, level 4) | `d` | branch |
|---|---|---|---|---|---|
| F0 | `μ = G / 3` | `+0.034147230` | `0.021369930` | `+0.0127773` | LIGHT-SLOWER (HAND-6) |
| F1, F2, F4 | | | | | NOT DEFINED (stake section 2) |
| F3 | `μ = K_b` | `-0.0410062778` | `0.0187215122` | `-0.0597277900` | **LIGHT-FASTER** |
| F5 | `Γ = -ln (1 - K_b)` | `-0.0931269890` | `0.0219487408` | `-0.1150757298` | **LIGHT-FASTER** |

Section 5's line for this pair: no form of 100b's three gives one speed at full strength, and the strength of one speed
stays HAND-6's `λ* = 0.946455` on F0, owed. Light's price falls below the electron's under both compounded forms, by
`2986` and `5754` times the bar; under the first-order form it lies above, by `639` times the bar.

The stake is `HAND8_STAKE.md` (frozen at 1f8173c6 on `unify/lambda-star`), with `HAND8_AMEND1.md` (the forms at the
frame's cadence) and `HAND8_AMEND2.md` (the surveys of F3 and F5 and the bars they give), each committed alone before the
reads they govern; the instruments follow `engine/kernel/SPEC_HAND8_MASS.md` with amendments 1 and 2. The electron's
read is taken as its axis mean by HAND-5 amendment 3, and light's as its axis mean by HAND-6 amendment 4. Records are in
`hand8_runs/` here (light, `hand1/hand6-run`), on `hand1/h5-electron` (the electron) and on `unify/hand8-referee` (the
referee's surveys, G-M1 and G-Z1).

## The reads

Light: HAND-6's five lines on the device server `gpu/build_h8/hand8_points` (kernel `kernel_h8.wasm` 91e5f2a6), pass 1,
read by `hand6_read` (ef957de4).

| form | `N, N', N''` | points (exterior + ball) | kernel calls | `N_gamma` | `delta_plus` | `delta_minus` |
|---|---|---|---|---|---|---|
| F3 | `128, 96, 64` | `2,097,152 + 442,368` | `132,055,040` | `2.271e-6` | `-4.100627780e-2` | `-4.100627778e-2` |
| F5 | `224, 192, 160` | `11,239,424 + 442,368` | `607,453,184` | `7.913e-8` | `-9.312698901e-2` | `-9.312698901e-2` |

The electron: HAND-5's instrument on the device under Route R at the readout `(3, 1.8, 0.8) μ`, levels 3 and 4.

| form | kernel, device | `delta_f` level 3 | `delta_f` level 4 | level step (G-W5) |
|---|---|---|---|---|
| F3 | `kernel_h8e2` 2e0149ed, `build_h8e2` 6fc10d4f | `0.018721512169811` | `0.018721512169801` | `1.069e-14` |
| F5 | `kernel_h8e` 46db2f11, `build_h8e` 0b0fa5ba | `0.021948740839265` | `0.021948740839254` | `1.064e-14` |

## The three axes (reported: HAND-6 amendment 4, HAND-5 amendment 3)

| form | light `delta_plus,j` | spread | light `delta_minus,j` | spread | electron `X_j` | spread |
|---|---|---|---|---|---|---|
| F3 | `-0.041791, -0.038928, -0.042299` | `3.37e-3` | `-0.039228, -0.043339, -0.040452` | `4.11e-3` | `0.018784, 0.018414, 0.018966` | `5.52e-4` |
| F5 | `-0.081785, -0.105180, -0.092415` | `2.34e-2` | `-0.094682, -0.074112, -0.110587` | `3.65e-2` | `0.021991, 0.021547, 0.022309` | `7.62e-4` |

## Gates and plants

Light's side, at each read form (`GATES_F5_LIGHT.txt`, `GATES_F5_LIGHT_HOST.txt`, `GATES_F5_LIGHT_GZ4.txt`,
`G_Z0_F3.txt`, `G_M0_F3_AMEND2.txt`, `GATES_F3_LIGHT_DEV.txt`, `GATES_F3_LIGHT_HOST.txt`, `READ_F3_pass1.txt`,
`READ_F5_pass1.txt`; `G_Z1_forms_amend2.txt`, `G_M1.txt`, `SURVEY_F3.txt`, `SURVEY_F5.txt` on `unify/hand8-referee`):

| gate | F3 | F5 | plant | F3 | F5 |
|---|---|---|---|---|---|
| G-M0 (i), the kernel against the referee | 0 differing | 0 differing in 50,400 | P-M0 | caught | caught on 16,800 |
| G-M0 (ii), the device | 0 differing at `λ = 1, 0, 0.25` | 0 differing at `λ = 1, 0, 0.25` | P-M0 | caught on 16,800 | caught on 16,800 |
| G-ZT, the twin | match, device match | match, device match | P-ZT | caught | caught |
| G-M1, against the hops | `m1` 4.3e-15, `m2` 5.9e-10 (bars 1e-7, 3e-6); `m(p)` 6.8e-17 (bar 1e-14) | `m1` 2.0e-13, `m2` 3.9e-10 (bars 1e-8, 5e-8) | P-M1, P-M2, P-M3 | caught (6.1e-7, 4.6e-7; P-M3 0.64) | caught (7.0e-6; P-M2 1.09) |
| G-M2, the node masses | 7.1e-15 against 1e-13 (both forms) | | P-M1 | 9.4e-6 | |
| G-Z0, gaps and strips | `g_f 0.73792`, `δ_f 0.26806`; ridges by the strip `0.30345` | `g_f 0.24369`, `δ_f 0.09440`; ridge bound `1.3942` | P-Z0 | NOT READ at `3.141599` (4.35e-7) | NOT READ at `0.953200` (3.8e-6) |
| G-Z1, `S` against the jet | `1.345e-8` against `1e-7` | `1.344e-8` | P-Z1, P-Z1b, P-Z1c | `2.97e-4`, `9.8e-3`, `7.7e-7` | `2.97e-4`, `0.26`, `9.95e-7` |
| G-Z2 (i), (ii) | `8.1e-9`, fall `3.997`; `0.796` of `2 q^2` | `8.1e-9`, fall `3.997`; `0.796` | P-Z2a, P-Z2d | `6.8e-3`; `4.2e6` | `6.8e-3`; `4.2e6` |
| G-Z2 (iii) | `8.9e-10` against `2e-6` | `3.1e-9` | P-Z2b | `3.377e-3` | `3.377e-3` |
| G-Z2 (iv) | `C_O` to `1.5e-12`, `C_long` to `2.3e-13` | the same | P-Z2c | `5.07e-3` | `5.07e-3` |
| G-Z3, resolution | `N_gamma 2.27e-6` against `6.67e-6` | `7.9e-8` | P-Z3 (`N' = 32`) | `1.0e-4`, red | `1.8e-2`, red |
| G-Z4, `λ = 0` | `6.6e-7` against `3e-6`; sums `-1.845477` | the same | P-Z4 | `-3.690953` | `-3.690953` |
| G-Z5, massless | `3.0e-10` against `6.7e-7` | `3.6e-13` | P-Z5b, P-Z5c | `2.96e-2`; `3.31e-4` | `0.1225`; `3.30e-4` |
| G-Z6, the axes | reported | reported | P-Z6 | TWO | TWO |
| G-Z7, the reversed carrier | `3.0e-13` against `1e-10` | `2.7e-12` | P-Z7 | `8.4e-3` | `5.2e-2` |
| G-Z8 (i) | `0.74067` against `0.73054` | `0.24447` against `0.24125` | P-Z0's clause | `0.00418` | `0.02332` |
| G-Z8 (ii) | fall `972` | fall `973` | P-Z8 | fall `0.870` | fall `0.870` |
| outcome 2, the origin's logarithm | `1.2e-11` against `6.7e-6`: does not fire | `1.3e-11` | P-Z9 | fires | fires |
| TWO | `|delta_plus - delta_minus|` `2e-11` | `0` | | | |

The electron's side (`ELECTRON_F3_lam1.txt`, `ELECTRON_F5_lam1.txt`, `G_M0_ELECTRON.txt` on `hand1/h5-electron`):
G-M0 (i) and (iii) with 0 differing in 6,000 mass, 6,000 sigma and 1,578 point calls and the 7 refusals, P-M0 convicted
on every part; G-M0 (ii) on each device build, 0 differing; G-W5 green (`1.069e-14`, `1.064e-14` against `6.67e-6`); the
audits green (145 and 219 resampled directions equal in bits), flags 0; G-W7's electron clause reports the axes and
does not bar the read (HAND-5 amendment 3). The electron's matrix gates G-W0, G-W3, G-W8 and G-W9 carry HAND-5's record
(`hand5_runs/ELECTRON_referee_gates.txt`), whose checks (`hand5e_checks`) take no form word.

**The replay.** Pass 2 makes the five lines of each form again in order on the device and compares every field but the thread count and the seconds. F5's read line equals pass 1 in every field; F5's other four lines and F3's five are the chain's step 5 (`engine/kernel/build/read/hand8_chain.sh`), on the card.

## Departures

1. **G-M2's referee check** is `hand8_gm2` (`unify/hand8-referee` 30a86ba0), written for this read: the survey printed
   the node masses to ten digits, and the stake's bar is `1e-13`. Its first build into the shared target `target-h8`
   linked against a stale `holon_unify` rlib from another tree (the same metadata hash) and did not compile; the rebuild
   from this tree's source compiled it. The same example carries G-M1's F3 clause on `m (p)`.
2. **G-Z4 and P-Z4 at F5** were rerun from the repository root (`GATES_F5_LIGHT_GZ4.txt`); the first call, from
   `engine/kernel`, could not open the node table and stopped with exit 101 before any number.

## What is owed

- The strength of one speed, `λ* = 0.946455` on F0, derived from the walk (campaign 44).

The regime of every number: the beat of `beat_list()`; HAND-5's four-band carrier read once a beat with the mass of
form F3 or F5 at `λ = 1`; zero external momentum, `C_O = -1/(40 π^2)`; the electron by Route R at the readout
`(3, 1.8, 0.8) μ`, levels 3 and 4; `b = 2e-5`.
