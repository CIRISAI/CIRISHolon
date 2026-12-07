# FIRST-HEAT-1 instrument report

The instrument is `engine/crates/holon-baryo/examples/first_heat.rs` in the `wt-docs` worktree. It is the only new file; it has 1830 lines and has never been compiled or run. Nothing else was edited, and git was not touched.

- **Registration:** examples in this crate are auto-discovered, so `Cargo.toml` needs no `[[example]]` entry.
- **Dependencies:** `holon-closure` is already a dev-dependency.

## Public functions called (signatures copied from source)

**`holon_baryo::walk`**
- `geomspace(a: f64, b: f64, n: usize) -> Vec<f64>`
- `source(k: f64) -> Source`
- `tick_data(s: &Source, edges: &[f64]) -> (Vec<f64>, Vec<f64>, Vec<f64>)`
- `limits(s: &Source, p: f64) -> (f64, f64)`
- `walk(s: &Source, p: f64, kappas: &[f64], edges: &[f64], order: Order, washout: bool, read: bool) -> Vec<f64>`
- also `Order`, `Source { z, g, w, wc }`, `NZ`, `Z0`, `Z1`

**`holon_baryo::two_sector`**
- `edges_tau(n_m: f64, z_min: f64, z_max: f64) -> Vec<f64>`
- `two_sector_ticks(t: &Ticks, p: f64, kappa: f64, lep: Order, antilep: Order, washout: bool, read: bool) -> Net`
- `sector_walk(t: &Ticks, p: f64, kappa: f64, order: Order, washout: bool, read: bool) -> Sector`
- `decays_with(s: &Source, edges: &[f64]) -> f64`
- `TauLadder::new(s: &Source, ladder: &[f64]) -> TauLadder`
- `TauLadder::a_phys(&self, p: f64, kappa: f64, lep: Order, antilep: Order) -> f64`
- `kappa_of_n(c: f64, y_tau: f64, h: f64, n_m: f64) -> f64`
- `interp_cubic(x: &[f64], y: &[f64], t: f64) -> f64` (asserts that `t` lies inside `x`)
- `fixed_points(rhs: &dyn Fn(f64) -> f64, lo: f64, hi: f64, npts: usize) -> Vec<f64>`
- also `SOURCE_SHARE` and `Ticks { om, sv, h, decays }`, built by hand from public fields

**`holon_baryo`**
- `bessel_k_scaled(nu: u32, z: f64) -> f64`
- `n_eq(z: f64) -> f64`

**`holon_closure::frame`** (every function here returns `Result<f64, FrameRefusal>` and is unwrapped)
- `epoch_temperature_gev(n, g_star)`
- `frames_per_hubble_time_at(t_gev, g_star)`
- `joining_constant(g_star, v_gev)`
- `final_horizon_from_epoch(n_star, g_star, v_gev)`
- `washout_k(m_tilde_mev, g_star, sin2_beta, width_factor, v_gev)`, used only for the header comparison
- `Universe::new(h0, omega_lambda)?.n_final()`

## What the pinned files cannot do, and how the example does it instead

No edit to `walk.rs` or `two_sector.rs` is needed. Four things are rebuilt in the example:

- **The late start.** `source()` hard-codes `x[0] = 0` at `Z0`. The builder copies its integrator line for line; G1(a) checks the copy bit for bit at `i_s = 0`.
- **The ladder.** `TauLadder::new` hard-codes `edges_tau(n, Z0, Z1)`. The example builds its own rungs on `edges_tau(n, z_s, Z1)` and repeats the two-line Richardson step. G1(b) checks it bitwise against `TauLadder::a_phys`.
- **G3's plant.** `two_sector_ticks` gives both sectors the same `Ticks`, so the one-sector plant calls `sector_walk` once per sector with different tables.
- **G2(a), "every frame".** `sector_walk` returns only the end state. G2(a) therefore asserts two things on the pre-bath prefix of frames:
  - `om == 0` and `sv == 0` exactly on every frame, which makes each frame an exact no-op;
  - the end state is bit for bit `(1/2, 1/2, 0)`.

  Together these imply the stake's per-frame statement.

## Every AMBIGUOUS point

Line numbers are in `first_heat.rs`. For each point: the readings, what is implemented and why, and what changes under the other reading.

### 1. Line 44: the values of K
- **Readings.**
  - (a) The stake's printed numbers: `2.864`, `11.43`, `55.2422`, `64.2`.
  - (b) The record's values, which the stake cites as "FRAME-JOIN-1 R2". The engine's `washout_k` gives `2.8642`, `11.4312` and `64.163` for m1, m2 and m3; `55.2422` is unchanged.
- **Implemented:** (a), the literal stake. The header prints (b) beside it.
- **Under (b):** A moves by about 1e-4 relative at m1 and m2, and by about 6e-4 at m3. The thermal roots move by about 2e-4 relative. G1(c) passes either way (tolerances 1e-3 and 2e-3). Branch edges such as `Q_max = 0.9977` change only if a value sits within that distance of an edge.
- **To switch:** edit the constant `KS`.

### 2. Line 80: FH2's cell
- **Readings.**
  - (a) The stake's printed record roots: a = 1 at kappa `0.03582`, z0 `3.910`; a = 3.53 at kappa `0.10460`, z0 `1.339`.
  - (b) The thermal root this run solves on its own 61-kappa table, as FH3 and FH4 do ("solved in the same run").
- **Implemented:** (a) for FH2, because its "Where" names the numbers. The solved root is printed beside it.
- **Under (b):** kappa and z0 shift by about 1e-4 relative (the per-decay versus absolute normalisation, 3e-5, plus interpolation). That shift is far below FH2's tolerance, so the branch would not change.

### 3. Line 348: the Richardson error e(A) used by G6 and the FH2/FH3 tolerance
- **Readings.**
  - (a) `|R(128) - R(64)| / |R(128)|`, with numerator and denominator in the same normalisation.
  - (b) `|R(128) - R(64)| / |A_phys|` with `A_phys = 0.5 R(128)`, which is twice (a).
- **Implemented:** (a). The stake calls e a relative error, and only (a) is one.
- **Under (b):** every e doubles. G6's `<= 0.01` and the 2.3 % tolerance cap become twice as strict, so more cells are NOT READ, and the FH2/FH3 `tol` doubles, so HOLDS becomes easier.

### 4. Line 386: the spacing of G4's RK4 steps
- **Readings.** The stake says "1e5 steps, halved once" but does not say how they are spaced.
  - (a) Uniform in z.
  - (b) Uniform in ln z.
- **Implemented:** (a), with 1e5 and 2e5 steps. The 2e5-step run is the reference, and the 1e5-versus-2e5 difference is printed.
- **Why:** in (b) the step near z = 60 is about 5e-3, so `h*D` is about 20 at K = 55 and RK4 is unstable. In (a), `h*D` is at most about 2.3 (K = 64.2), inside RK4's stability limit of 2.78.
- **Under (b):** the quadrature blows up at the strong washouts and G4 goes red for numerical reasons.
- **Also:** RK4 integrates N_N directly (`dN/dz = -D (N - N_eq)`), as the stake says, not x. This keeps it independent of the grid integrator.

### 5. Line 439: A outside kappa in [1e-3, 10]
- **Readings.**
  - (a) The record's rule (`frame_join.rs`, `cell_width.rs`): A grows like kappa below the grid and like 1/kappa above it.
  - (b) Hold A at the edge value, by analogy with the z0 rule.
  - (c) Restrict the n' scan so that kappa stays inside the table.
- **Implemented:** (a). It is the record's convention, and the stake does not address the case.
- **When it matters:** kappa leaves the table when `c y^2` is large (labelled 3c readings, reaching kappa of about 49 at n' = 1e9) or for n' below about 10 (kappa below 1e-3).
- **Under (b):** Q is larger in those regions, which can raise Q_max for the 3c readings, and so B2c.
- **Under (c):** some maxima become edge maxima.
- **Mitigation:** every reported Q_max and root carries an "outside the kappa table" flag, and G7's direct re-run catches extrapolation error at the maximum.

### 6. Line 615: G2's cells
- **Readings.** The stake names no cells. Anything from a single cell to every table cell would do.
- **Implemented.**
  - (a) All four K, at z0 = 1.339, 3.910 and 5.94, on all three rungs, at all 61 kappa. A line is printed for the top rung, and for any failure.
  - (b) Three cells: K = 2.864 at (3.910, 0.03582) and (1.339, 0.10460), and K = 55.2422 at (5.94, 0.1).
- **Other choices:** more or fewer cells, and hence a different chance of a red G2(b). G2(a) is exact and cell-independent in principle.

### 7. Line 661: G3's cells
- **Readings.** The stake names no K, start or ladder.
- **Implemented.**
  - The g = 0 check: on `edges_tau(n, Z0, Z1)`, using the thermal source's w and wc.
  - Same-order and swap checks: at the bath-only start z0 = 3.910.
  - All four K, all three rungs, all 61 kappa.
- **Other choices:** the checks are exact identities, so other cells should give the same green.
- **The plant:** it raises the lepton sector's last `sv` by 1e-9 in all three checks.

### 8. Line 746: G5's points
- **Readings.**
  - (a) Only the FH4 rows. These are known only after FH1 is read, but G5 must run first.
  - (b) Every possible FH4 point: the thermal root at all 4 K and at a = 1 and 3.53, eight points.
- **Implemented:** (b), because gates run before any read.
- **Under (a):** G5 cannot be run as a gate.
- **Cost of (b):** three more points than needed may fail. A point with no thermal root, or with z0 >= 60, is skipped and printed.

### 9. Line 791 (and `g7()`): what makes G6 and G7 red
- **Readings.**
  - (a) Literal. A failing clean cell is NOT READ and named; it is never a red gate. The gate is red only when its plant fails to convict.
  - (b) A failing clean reference cell turns the gate red, because the plant's conviction is then vacuous.
- **Implemented:** (a).
- **The reference cells:**
  - G6: FH2's a = 1 cell (K = 2.864, z0 = 3.910, kappa = 0.03582).
  - G7: the K = 2.864, a = 1 primary maximum.
- **What the run does if a reference cell fails clean:** it prints "conviction vacuous" and the cell is NOT READ.
- **Under (b):** such a run would stop at the gates instead.

### 10. Line 1181: "Q at the two edge columns"
- **Readings.**
  - (a) Q at the n' whose z0 equals the edge column's z0.
  - (b) The largest |Q| over the scanned n' whose z0 lies beyond the edge, where the clamped edge column is used.
  - (c) The larger of (a) and (b).
- **Why (a) alone is awkward:** at T_max the z0 = 0.01 column sits at n' of about 2.6e9, outside the stake's scan of [1, 1e9]. The z0 = 10 edge sits at n' of about 2.6e3.
- **Implemented:** (c), the larger of the two, applied to both edges. The run reports Q at both edges and applies the NOT READ rule (edge |Q| > 10 % of |Q_max|).
- **Under (a) alone:** the rule is looser, so fewer rows are NOT READ.

### 11. Line 1318: the labelled readings
- **Readings.**
  - (a) tan beta 45 and 55 at c = 1c only, crossed with three d values (6 readings), plus 2c and 3c at the nine band corners (18 readings): 24 in all.
  - (b) Every combination of y in {0.421, 0.465, 0.535, 0.615, 0.732}, c in {1c, 2c, 3c} and d in {d/1.15, d, 1.15 d}, minus the nine band corners: 36 readings.
- **Implemented:** (b). The stake's proxy table itself reads "3c, tan beta 55, d x 1.15", which only (b) contains.
- **Under (a):** the 12 combinations of tan beta 45 or 55 with 2c or 3c are missing. These include the most favourable reading, so B2c could become B3 at a = 1.

### 12. Line 1470: where B2 and B2c report n', M, z0, kappa and r
- **Readings.** The stake says "at the largest matter-sign root" but not of which input set.
  - (a) The most favourable reaching set (largest Q_max).
  - (b) The first reaching set in listing order.
  - (c) Every reaching set.
- **Implemented:** (a) for B2 and B2c. B1 reports at the primary inputs, and B3 at the maximum of the most favourable corner.
- **Missing root:** a reaching set with Q_max in [0.9977, 1) has no root of Q = 1. The run then reports at the maximum and says so.
- **The root's direct re-run** feeds the NOT READ test.
- **Under (b) or (c):** different or more reported points, and more direct cells that can trigger NOT READ.

### 13. Line 1506: which cells can make an FH1 row NOT READ
- **Readings.**
  - (a) Any cell computed under the row: all 9 corners, all 36 readings, Q_anti and the reported root. Each cell gets a direct re-run (1 % rule), G6, and the edge rule.
  - (b) Only the cells the firing branch rests on.
- **Implemented:** (a), the literal "a gate cell under the row". Every failing cell is named, and the branch the numbers would otherwise give is printed beside the NOT READ.
- **Under (b):** fewer rows are NOT READ. For example, a B1 row would not be blocked by a labelled 3c reading that extrapolates.
- **Note:** the reported (not staked) a = 3.25 and 3.71 sets, and the T_max/2 sets, are not counted.

### 14. Line 1582: z90's kappa and resolution
- **Readings.**
  - (a) Read at each verdict row's thermal-root kappa (a = 1 and a = 3.53), giving two z90 values per K.
  - (b) Read at a single kappa per K.
  - (c) Read from direct runs rather than from the tables.
- **Implemented:** (a), from the tables (the column value interpolated in kappa, over A_th at kappa). The run gives the largest column with R_A >= 0.9 and prints the linear crossing to the next column. "None" is printed if no column reaches 0.9, and ">= 10" if the last column does.
- **Under other readings:** a different kappa moves z90 by the kappa dependence of R_A. Direct runs would remove the interpolation error of about 1e-3.

### 15. Line 1664: FH3 when a column is NOT READ
- **Readings.** "tol as in FH2" brings FH2's cap: a cell with tol > 2.3 %, or failing G6, is NOT READ.
  - (a) Skip such a column and name it. The verdict is FAILS at the first failing read column; else NOT READ if any column is NOT READ; else HOLDS.
  - (b) Any NOT READ column makes FH3 NOT READ, even when another column FAILS.
  - (c) Ignore the cap in FH3.
- **Implemented:** (a).
- **Under (b):** a FAILS can become NOT READ.
- **Under (c):** a NOT READ can become HOLDS or FAILS.

## Choices made without an AMBIGUOUS marker, for the record

- **A_th is the absolute net**, built the same way as A_0: `decays = 1.0`. This applies to R_A, FH4's `0.9977 s A_th`, and the thermal roots. The per-decay value differs by `decays = 0.99997` (G1(b)).
- **G1(c) solves the fixed point with the instrument's own thermal table and settings.** It uses the absolute net, 61 kappa points from 1e-3 to 10, the n' range [1, 1e9] with 3000 points, and the signed matter root (s = +1). The record used per-decay |A|, 150 kappa points from 1e-8 to 2, and [1, 1e10] with 1400 points. The expected difference is about 1e-4, inside the 1e-3 tolerance.
- **G1(b)'s ratio check uses the top rung's decays.** "absolute over per-decay equals decays to 1e-12" is checked against `decays` of the n = 128 rung. All three rungs' decays are equal up to rounding, and all three are printed.
- **G5's bound** takes m, the traces and the net from the top rung (n = 128) of A(1).
- **FH4's N_min** is minimised over n' of `N(n') = (0.9977 n' / (a d/eta) - s A_0) / (s A_1)`, from the tables, over points where `s A_1 > 0`. It is re-run directly and the result reported, but this does not gate.
- **Ordering and markers.**
  - `tables` refuses to run without the gates marker from the same binary.
  - `read` refuses without the marker or without all four tables from the same binary.
  - `read` runs G7 clean and G7's plant before printing anything staked.
- **The marker** is `gates_green.txt`. It holds "binary <FNV-1a-64 of the executable>". Table files carry the same line. `read` also checks that the thermal row it recomputes equals the table's thermal row bit for bit, and prints the result.
- **`gates` (no plant)** works as follows:
  - It first deletes any old marker.
  - It runs G1 to G6 clean, then each G1–G6 plant.
  - It writes the marker only if every clean gate is green and every plant turns its gate red.
  - It exits 1 otherwise.
- **`gates --plant NAME`** runs only that plant's gate and exits 1 when the gate is red, which is what a convicting plant must do.
- **`plants`** runs every plant and exits 0 only if each one convicts. It includes G7's plant when all four tables exist.
- **Reported, not staked:** the primary Q_max at a = 3.25 and 3.71 (note: Q is linear in a, so these are 3.25 and 3.71 times the a = 1 Q_max, at the same n'), and the primary Q_max at T_start = T_max/2 for a = 1 and a = 3.53. Each is re-run directly.

## Command lines (run from `engine/`)

Prefix every line below with:
`RUSTC_WRAPPER= CARGO_TARGET_DIR=<dir> CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice cargo run --release -p holon-baryo --example first_heat --`

The output directory defaults to `../conformance/omega/first_heat1/`. Append `--out DIR` to change it.

**Gates, then the plants one at a time** (`gates` alone already runs G1–G6's plants in-process; the per-plant lines are for separate records):
```
gates
gates --plant g1a-midpoint
gates --plant g1b-decays
gates --plant g1c-join
gates --plant g2-prebath
gates --plant g3-last-sv
gates --plant g4-twice
gates --plant g4-limits
gates --plant g5-sv
gates --plant g6-ladder
```

**All plants together:**
```
plants
```

**Tables, one per K** (each needs the gates marker):
```
tables 2.864
tables 11.43
tables 55.2422
tables 64.2
```

**Read:**
```
read --plant g7-shift
read
```
- `read --plant g7-shift` needs the marker and all four tables, and exits 1 when G7 is red.
- `read` runs G7 and its plant, then FH1 to FH4. It exits 1 if G7's plant does not convict, and 3 if it refuses.

## Things I am unsure compile (never built)

I checked one thing mechanically: every `println!` and `format!` has the same number of placeholders as arguments, and none differs. The spots worth watching on the first build are below.

1. **Closures with explicit slice parameters** (`best(v.as_slice())`, the `same` closure in G1(b) called with `&om[..]`). These were written to avoid relying on coercion at closure calls, so they should be fine.
2. **Match ergonomics through `&&`.**
   - `roots.iter().find(|(aa, _)| *aa == a)`, and the `.filter(|(a, _)| A_VERDICT.contains(a))` / `.filter_map(|(a, r)| ...)` closures in `fh3` and the z90 loop.
   - `for &(ki, a, ref root) in ctx.roots.iter()`, which mixes `&` and `ref` (legal in edition 2021, which the crate uses).
3. **`"binary" => binary_ok = w.get(1) == Some(&fp)`**, which compares `Option<&&str>` with `Option<&&str>`. It should type-check.
4. **`t.lines().any(|l| l == format!("binary {}", fp))`** relies on `&str == String` (`impl PartialEq<String> for &str` exists).
5. **`let np = *fixed_points(...).last()?;`**, where the temporary `Vec` lives to the end of the statement. It should be fine.
6. **`f0 += !g6_ok(&x0) as usize;`**: the unary `!` binds before `as`, so this is `(!bool) as usize`.
7. **Warnings, not errors.** Expect dead-code warnings for `Thermal.label` and `Thermal.k`, and for any unused fields of `Table`.
8. **The `Plant::None` variant** shares its name with `Option::None`. It is always written qualified, so this is legal; clippy may comment on it.
9. **Runtime panics to watch for:**
   - `late_source` asserts `i_s < NZ - 1`, and every caller guards z0 < 60 first.
   - `interp_cubic` asserts its range, and `a_kappa` guards it.
   - `epoch_temperature_gev(...).unwrap()` is only ever called with n' > 0.
