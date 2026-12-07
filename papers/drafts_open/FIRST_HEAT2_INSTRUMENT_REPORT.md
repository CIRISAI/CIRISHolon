# FIRST-HEAT-2 instrument: writer's report

File: `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/wt-fh2/engine/crates/holon-baryo/examples/first_heat2.rs`, 1297 lines.
Nothing else in the worktree was touched and no git was run. I could not build or run it: nothing below has been checked by a compiler.

## What it implements

- **D1:** gates G-D1 and G-D2 with their plants, and eight branch lines, FLAT or NOT FLAT.
- **E1:** gates G-E1 to G-E4 with their plants, and one branch per state (lightest, middle) on the injected start, at `a = 1`. Reported beside the branches, not staked:
  - the empty start, at every corner and reading;
  - `a = 3.53`, the primary injected cell for each state;
  - E-a, cited from `first_heat1/RUN_tables_2_and_read.txt` and not recomputed (the stake says to cite it);
  - E2's two limits: `exp(-3 pi K/8)` beside the record's `Int W` at `K = 64.2` and `11.43`, and the orthogonal limit, about 1.
- **C:** a printed table with its inputs. There is one branch per FH4 row, eight rows. G-C1 and its plant are gates.
- **D0:** printed as ruled (D-TAU), not computed.
- **Not computed:** A, B, F0 and E2's number. `read` names them under "Staked statements this instrument does not compute", with no branch line.
- **Plant names:** `d1-widen`, `d2-geo`, `e1-k64`, `e2-ladder512`, `e3-direct`, `e4-neq-z0`, `c1-boson`.
- **Marker:** `gates_green.txt` in the output directory. It is written only when all seven clean gates are green and all seven plants convict. `read` exits 3 without a marker from the same binary.

## The G-E3 slip: it blocks the marker under the literal reading

The stake's E table (Candidate E, "The spectrum") prints the middle state's `A` as `1.845e-2`.

My arithmetic, with inputs `M_Pl = 1.220890e19` GeV, `h = 1.66 sqrt(228.75) = 25.10664`, `M1 = 1.8767e16` GeV, `m2/m1 = 4`, `eta = 6.1e-10`, `d = 8.92e-3`:

| quantity | value |
|---|---|
| `M2 = M1/4` | `4.69175e15` GeV |
| `n' = M_Pl^2/(h M2^2)` | `2.697085e5` (the table prints `2.697e5`: matches) |
| `A = n' eta/(a d)`, `a = 1` | `2.697085e5 × 6.1e-10 / 8.92e-3 = 1.84442e-2` |
| rounded to 4 figures | **`1.844e-2`**, against the printed `1.845e-2` |

The stake's own bar for the middle state, `s A >= 1.840e-2`, equals `0.9977 × 1.84442e-2 = 1.84018e-2`. So the bar agrees with the recomputed `A`, and the table entry is the slip. The same arithmetic, applied to the table's printed `n' = 2.697e5`, gives `1.8444e-2` too.

The two readings of "reproduces the table to four figures":

- **(a) Implemented:** the recomputed value, rounded to the figures printed, equals the printed value. Under (a) the middle state's `A` misses, **G-E3 is RED, and no marker is written**.
- **(b)** The recomputed value agrees within 5e-4 relative. The miss is `|1.84442e-2/1.845e-2 - 1| = 3.2e-4`, so G-E3 is green.

Every other table entry reproduces under (a) in my check:

- `m_D = 205.05` gives `205.1`.
- Masses: `1.877e16`, `4.692e15`, `8.381e14`.
- `n'`: `1.686e4`, `2.697e5`, `8.452e6`.
- `kappa`: `0.0358`, `0.143`, `0.802`.
- `A`: `1.153e-3`, `0.578`.
- `M/T_max`: `3.925`, `0.981`, `0.175`. These match only with the recomputed `T_max`; see the AMBIGUOUS point at line 491.

Getting a marker needs an amendment committed alone. It can either correct the entry to `1.844e-2` or adopt reading (b).

## Every AMBIGUOUS point

Each point gives its line in `first_heat2.rs`, the readings, the one implemented, and what changes.

1. **Line 94, E's `K` values.**
   - Readings: (i) the stake's "record column", `2.864`, `11.43`, `64.2`; (ii) the seesaw's own values, `K ∝ m_i`, giving `11.456` and `64.13`.
   - Implemented: (i), as FIRST-HEAT-1 did. `washout_k` at `m1`, `4 m1` and `22.3923 m1` is printed in the header.
   - What changes: the washout at the middle and lightest cells moves by about 0.2 % and 0.07 %. A branch would change only if a `Q_E` sat within about that distance of `0.9977`.

2. **Line 108, C's masses.**
   - Readings: (i) the two K = 2.864 masses the stake priced C1 and C2 at (`1.8767e16`, `6.4268e15`), used on every row; (ii) each row's own FH4 thermal-root mass from `first_heat1/RUN_amend1.txt` (`1.8767e16`, `6.4270e15`, `2.2931e16`, `7.8968e15`).
   - Implemented: (ii). G-C1 reproduces the stake's own numbers at the masses of (i).
   - What changes: the printed yields and ratios on the K = 11.43 rows, but no branch. The inflaton is CLOSED at every mass (`2M/H_inf >= 273`), and the modulus, C2 and C3 are UNPRICED by rule.

3. **Line 354, the normalisation of G6's error, inherited from `first_heat.rs` and so also G-E2's.**
   - Readings: (i) `e = |R(top) - R(mid)|/|R(top)|`, the same normalisation on top and bottom; (ii) `|R(top) - R(mid)|/|A|` with `A = SOURCE_SHARE × R(top)`, which doubles `e`.
   - Implemented: (i), so that G-E2 is G6's rule exactly as FIRST-HEAT-1 applied it.
   - What changes: under (ii) a cell with `e` between `0.005` and `0.01` fails G-E2. For E, that turns into NOT READ or an excluded corner.

4. **Line 491, the `T_max` in E's `z0 = M/T_max`.**
   - Readings: (i) `T_max` recomputed in Rust, `4.7818e15` GeV, which rounds to the printed `4.78e15`; (ii) the printed `4.78e15` taken literally.
   - Implemented: (i). It is what reproduces the table's `3.925` and `0.981`; (ii) gives `3.926` and `0.982`, so G-E3 would also miss there. FIRST-HEAT-1's cells keep the record's `z0 = 3.910` and `1.339`, which rest on `4.8e15`.
   - What changes: the lightest state's `z0` is `0.17527` against `0.17533`. That can move `z_s` by at most one grid point. `read` prints the `z_s` from both.

5. **Line 546, G-D1's rungs and the plant's conviction rule.**
   - Readings: (i) "S2's `D = 0.0` at the 12 recorded cells" at every rung S2 recorded, `n_L = 16, 32, 64, 128, 256`; (ii) at one rung only, such as S2's bar rung 256.
   - Implemented: (i). The clean gate needs `D == 0.0` exactly at all 60 cell-rungs. The plant convicts only if `D != 0` at all 60.
   - What changes: (i) is the stricter test both ways. A single exact zero under the plant at one rung would stop the marker under (i) and not under (ii).
   - Not ambiguous: on a uniform ladder, "widened by `1/n_L`" with every later edge shifted gives exactly the same edge set as removing the edge after the frame that holds `z = 1`. That removal is what the code builds.

6. **Line 588, G-D2's "to the digits printed".**
   - Readings: (i) the 4 figures of `FIRST_HEAT1_RESULTS.md`, which this stake also quotes under G-E1 (`-1.899e-5`, `+1.153e-3`, `-1.445e-3`, `+2.784e-3`); (ii) the 7 figures of the run record `RUN_tables_2_and_read.txt` (`-1.898810e-5`, `+1.152661e-3`, `-1.445031e-3`, `+2.784484e-3`).
   - Implemented: (i) is gated; (ii) is compared and printed beside, not gated.
   - What changes: (ii) is stricter. It should hold anyway, because this file copies the same deterministic code.

7. **Line 661, G-E2's plant cell.**
   - Readings: the stake names no cell for the plant. (i) both staked primary cells (lightest and middle, injected start); (ii) one cell.
   - Implemented: (i). The plant convicts only if the 512-built ladder fails G-E2 at both. In `gates`, the clean G-E2 prints order and `e` at those cells and no `A`, and stays green. A clean failure is printed: that state will be NOT READ, and the plant's conviction there is vacuous.
   - What changes: (i) is stricter. If the plant somehow passed at one cell, no marker would be written.

8. **Line 691, G-E3's "to four figures".**
   - Readings: (a) round to the printed figures, which are 3 for some entries; (b) within 5e-4 relative.
   - Implemented: (a). Entries printed with 3 figures (M/T_max `0.981` and `0.175`; kappa `0.0358`, `0.143`, `0.802`; A `0.578`) are compared at 3.
   - What changes: G-E3 is RED under (a) and green under (b). This is the slip above.

9. **Line 732, G-E4's "within b".**
   - Readings: (i) `|A_inj - (A_0 + N_eq(z_s) A_1)| / |A_inj| <= b`, with `b = m u (|Tr_ER| + |Tr_RE|)/|net|` at the injected cell's top rung; (ii) dividing by `|A(1)|`, the N_i = 1 run, as G5 did.
   - Implemented: (i). It runs at the primary kappa of both states, at rungs 64, 128, 256, and prints no `A` value.
   - What changes: the left side changes by the factor `|A_inj|/|A(1)|`, which is of order 1 here, and the bound changes slightly. The plant moves the prediction by `(N_eq(0.01) - N_eq(z_s)) A_1`, many orders above `b` under either reading.

10. **Line 773, G-C1's "cited paper's number at one published point".**
    - Readings: the stake quotes no published point from hep-ph/9906366, and C2 and C3 have no yield. (i) gate on the stake's own arithmetic; (ii) leave the gate unimplemented.
    - Implemented: (i). It gates `T_max` `4.78e15`, `H_inf` `4.70e13`, `V^(1/4)` `1.41e16`, `2M/H_inf` `798` and `273`, `M/H_inf` `399` and `137`, the yields `52` and `153`, and the record's `F_COEF` `4.855e-3` from the same counting. The published-point check is printed as OWED.
    - Under the plant, the yields and `F` no longer round to the printed values, so the gate turns red. The factor the plant moves them by, `6/7`, is printed beside `F_COEF/F_COEF_BOSON = 0.85716`.
    - What changes: once a published point is quoted, that point should become the clean half of the gate.

11. **Line 948, D1's cells.**
    - Readings: (i) each FH2 kappa at its own z0 (`0.03582` at `3.910`, `0.10460` at `1.339`), plus both kappas at z0 = 0.01; (ii) z0 = 0.01 at one kappa only.
    - Implemented: (i). With two starts, that is 4 × 2 = 8 branch lines.
    - "Thermal" at a late z0 is FIRST-HEAT-1's `Start::Thermal`, equilibrium at `z_s`. At z0 = 0.01 it is `walk::source(K)` bit for bit, and G-D2 checks that equality.
    - What changes: under (ii), one or two branches fewer.

12. **Line 951, D1's `coef_lin` normalisation.**
    - Readings: (i) `coef_lin = SOURCE_SHARE × (2 f(128) - f(64))`, `f = n_L × net`, in A's normalisation, so that `e(A_tau)|A_tau| = SOURCE_SHARE |R(128) - R(64)|`; (ii) `coef_lin` without SOURCE_SHARE.
    - Implemented: (i).
    - What changes: under (ii) the comparison moves by a factor of 2, which matters only for a `coef_lin` between `e|A|/2` and `e|A|`.

13. **Line 953, D1 when the `edges_tau` cell fails G6.**
    - Readings: (i) use its measured `e` anyway; (ii) mark the D1 cell NOT READ.
    - Implemented: (i), because the stake gives D1 no exclusion. The G6 status is printed on the line.
    - What changes: a NOT READ in place of FLAT or NOT FLAT at a failing cell.

14. **Line 1068, the labelled readings, inherited from `first_heat.rs` because the stake says "as in FIRST_HEAT1_STAKE.md".**
    - Readings: (i) tan beta 45/55 combined with c in {2c, 3c}: every y in {0.421, 0.465, 0.535, 0.615, 0.732} × c in {1c, 2c, 3c} × the three d, outside the nine band corners, giving 36 readings and 15 distinct kappa cells; (ii) tan beta 45/55 and 2c/3c read separately.
    - Implemented: (i).
    - What changes: under (ii) there are fewer readings and fewer kappa cells (11 in place of 15), so E-LABELLED could fire under (i) only, on a combined reading.

## What the existing code cannot do without editing a pinned file

- **A2 at `a = 3.53`:** its start `z_s = 0.0070` lies below the record's grid start `Z0 = 0.01`, which `walk.rs` fixes. A2 is not in the brief and not in this file. At `a = 1`, `z_s = 0.0109` lies on the grid.
- **G-C1's published point** is missing from the stake, not from the code.
- **Everything implemented** runs on public functions of `walk.rs`, `two_sector.rs`, `lib.rs` and `holon_closure::frame`.

## Spots I am not sure compile

1. `fmt_sig` uses `format!("{:.*e}", prec, x)`. I believe `.*` precision with the `e` type is valid, but have not compiled it. Fallback: `format!("{:.prec$e}", x, prec = p)`.
2. `read_d1` builds `let cases: [(f64, &[f64]); 3] = [(.., &[FH2_CELLS[0].1]), (.., &[..]), (Z0, &[a, b])];`. This relies on tuple and array coercion from `&[f64; N]` to `&[f64]` and on temporary-lifetime extension, and I believe both apply. Fallback: bind each array with its own `let` first.
3. `gate_c1` has a closure, `let mut chk = |...| { ... green &= ok; }`, that captures `green` mutably. `green` is then read after the last call to `chk`. Non-lexical lifetimes should allow this.
4. In `read_e1`, `best = Some(**e)` sits inside a loop over `pool: Vec<&&QE>`, so `e: &&&QE`. I believe `**e: &QE` is right.
5. `cs` and `rs` are passed to `q_sets(&cs, ...)` as `&Vec<Inp>` coerced to `&[Inp]`. That is standard.
6. **Warnings, not errors:** `Rich.abs_err` is never read in this file, and `Late.s`, `Late.i_s` and `EState.ratio` are read only in prints.
7. The calls `frames_per_hubble_time_at(..).unwrap()` and `washout_k(..).unwrap()` need `FrameRefusal: Debug`. `first_heat.rs` unwraps the same calls, so I expect it holds.

## Commands, from `engine/`

The stake's form is `grace-sched run ... cargo run --release -p holon-baryo --example <name> -- <arg>`. The `...` stands for the scheduler's flags, which I do not have.

```
grace-sched run ... cargo run --release -p holon-baryo --example first_heat2 -- gates
grace-sched run ... cargo run --release -p holon-baryo --example first_heat2 -- gates --plant d1-widen
grace-sched run ... cargo run --release -p holon-baryo --example first_heat2 -- gates --plant d2-geo
grace-sched run ... cargo run --release -p holon-baryo --example first_heat2 -- gates --plant e1-k64
grace-sched run ... cargo run --release -p holon-baryo --example first_heat2 -- gates --plant e2-ladder512
grace-sched run ... cargo run --release -p holon-baryo --example first_heat2 -- gates --plant e3-direct
grace-sched run ... cargo run --release -p holon-baryo --example first_heat2 -- gates --plant e4-neq-z0
grace-sched run ... cargo run --release -p holon-baryo --example first_heat2 -- gates --plant c1-boson
grace-sched run ... cargo run --release -p holon-baryo --example first_heat2 -- read
```

- `--out DIR` overrides the output directory; the default is `../conformance/omega/first_heat2/`, relative to `engine/`.
- `gates --plant NAME` exits 1 when the plant convicts, that is, when its gate is red.
- **Costly parts:** each rung-256 cell is about 460,000 frames, and `tick_data` scans all 8,000 grid points per frame. G-E2's 512-built plant is about 920,000 frames. The empty and injected E cells are built for two states, and the `a = 3.53` reading adds two more cells.
