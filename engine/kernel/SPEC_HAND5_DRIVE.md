# The HAND-5 integral driver (stage B): HAND-1's third driver on the four-band integrand

2026-12-13. Committed alone, before the driver, its twin or its gate exist. Stake `conformance/unify/HAND5_STAKE.md`
(frozen), section 3: "HAND-1's cubature tolerances". Kernel `kernel_h5.wasm` (`SPEC_HAND5.md`, `SPEC_HAND5_AMEND1.md`,
certified at `3b3077d9`).

## What has been seen

The kernel's gate and plants (bit patterns and counts), `hand5_checks` (pointwise gates, all green), and nothing on a
zone: no value of `E2`, `Z_E`, `Z_B`, `Delta`, `L` or `delta_f` on the four-band carrier exists. HAND-1's stage-1 lines
on `beat_list` and `beat_rev_list` are read (`HAND1_STAGE1_RESULTS.md`).

## 1. The driver and its twin

`engine/kernel/hand5_drive.mjs` is the text of HAND-1's third driver (`hand1_drive3.mjs`, `SPEC_HAND1_DRIVE_AMEND4.md`
with `SPEC_HAND1_DRIVE_AMEND5.md` section 1, the scalar field's one call) with these changes and no other:

- The integrand `f(k; q)` is `h5_eval_args(field, plants, lam, q, k)` and the whole-box rule is
  `h5_eval_box64(field, plants, lam, q, c, h)` (the binding test of amendment 4 section 3 unchanged).
- The first positional argument is `lam` (an `f64`, `0 <= lam <= 4`) in place of `list_id`.
- The nodes are amendment 3's list `0` (36) when `plants & 0x30 == 0`, and its list `1` (each component `0.0 - x`)
  when bit `0x10` or `0x20` is set (the reversed carrier's nodes, the forward's negated).
- `plants` takes the mask `0x3f`.
- The output line begins `lam=<lam as given> field=...` in place of `list=<list_id> field=...`; everything after it is
  the third driver's line.

Geometry, centres, half-widths, big cubes, octaves, nested and plain, the three parts, their tolerances, tasks,
the order of every sum, mode `--i0`, `--i0 <re_bits> <im_bits>`, `--cost-only`, `--amax`, `--abig`, `--drop-cube`,
`--drop-shell` and the cap counting rule points are the third driver's.

The twin `engine/crates/holon-kernel-ref/examples/hand5_drive_ref.rs` is `hand1_drive3_ref.rs` with the same changes,
the integrand `holon_kernel_ref::hand5::eval5` and the box rule `box64_5`.

## 2. Gate G-DW, before any staked read

- **G-DW, the twin.** Driver on 1 and 4 threads and twin on 4 threads, bit for bit on every bit pattern and count of
  the line, at `lam = 0.3` (off the staked point), `q = 0.4` on axis 0: (i) `--i0`, field 2, `tol = 1e-4`;
  (ii) field 0, `tol = 4.8e-4`; (iii) field 2, `tol = 3.6e-4`, with (i)'s `I0`; (iv) as (ii) with `plants = 0x10`.
  Plant P-DWt: the driver at `lam = 0.30000000000000004` (one unit in the last place above `0.3`) against the twin at
  `0.3`, case (ii): it must differ in at least one bit pattern.
- **G-DWa, the massless limit on the zone.** At `lam = 0`, `q = 0.1` on axis 0, `tol = 3e-5`: the scalar field, and
  the link `A_1` (field 2) with its `I0` (`--i0` at `tol = 7.5e-6`) and `ID` at `2.25e-5`. Each against the sum of
  HAND-1's stage-1 lines for the same field, axis, `q` and tolerance on list 0 and list 1
  (`conformance/unify/hand1_runs/stage1_d2_list0_trans.txt`, `stage1_d2_list1_trans.txt`): at `lam = 0` the
  four-band integrand is the thing block's on `beat_list` at `(q, k)` plus the mirror block's on `beat_rev_list` at
  `(-q, -k)` (G-W1, `1e-12`), and the zone integral of the second is list 1's at `q` (`E2` is even in `q`).
  Bar: `|E2(this) - (E2(list 0) + E2(list 1))| <= 3e-5 + 3e-5 + 3e-5`. The gate prints the two differences and no
  value. Plant P-DWa: the link with `I0` left out must miss by more than `10` times the bar.

A red gate or an uncaught plant: no line of section 3 is taken.

## 3. The lines of light's read

At each `lam` read, for `q` in the stake's window, on each axis `a`, the scalar field and the two transverse links
(fields `((a + 1) mod 3) + 1` and `((a + 2) mod 3) + 1`), each at the full tolerance `3e-3 q^2` and the half
`1.5e-3 q^2` (HAND-1 stage 1's `trans` set, `hand1_runs/stage1_lead.sh`): `6 x 3 x 3 x 2 = 108` lines. G-W5 reads
whether these resolve `N_L`; a red G-W5 is answered by an amendment, committed alone, that tightens them. Each link's `I0` is taken once for
each `lam` and field at one quarter of the smallest tolerance any line of that field is read at, and each link's `ID`
at three quarters of its line's tolerance (amendment 5 section 2). G-W4's longitudinal lines (field `a + 1` along
axis `a`) at `q = 0.05`, `0.1`, `0.2` at `3e-6 q^2` (HAND-1's `long` set as its amendment 5 tightened it). G-W9's line: `--i0` for field 0 at
`lam`, `tol = 1e-13`, with P-W8's at `plants = 0x08`. G-W6's lines: the 54 full-tolerance lines again with
`plants = 0x10`, and with P-W10's at `0x20` on one line.

Cap and limit: `max_evals` four times a forecast from `--cost-only` runs at the line's own `lam`, field and
tolerance, and `timeout` twice the forecast's time at the rate measured on the machine; a line that reaches either is
recorded `CAPPED` with its parameters and is not read. Lines are stored and no value is read until every line of a
`lam` is in.

## 4. What a cost-only run shows

`--cost-only` prints counts and times with `re_bits=HIDDEN im_bits=HIDDEN` and no value; it may be run at any `lam`
before G-DW, to set caps.

Nothing in `conformance/unify/HAND5_STAKE.md`, `SPEC_HAND5.md` or `SPEC_HAND5_AMEND1.md` changes.
