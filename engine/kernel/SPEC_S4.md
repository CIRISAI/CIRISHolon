# The kernel, S4: the atom. The contract every fragment is written against

`engine/SCAFFOLD.md` §14 is the stake. Earlier SPECs stay in force; the memory becomes `(memory 486 486)`; the
code is `src/97_atom4.wat`. S4 carries ACUITY-B's scene (`holon-render/examples/acuity_b.rs`): 64 hydrogen atoms
on a periodic lattice, a pair law, velocity Verlet, the composite layer (`holon.rs`) and the observer's frame
(`sim.rs` `refresh_acuity`, `half_kick_acuity`, `accumulate_pairs`), in `Sim`'s own order at HEAD. Names, offsets
and grouping are binding: `a·b` is `f64.mul`, `a + b` `f64.add`, left to right unless bracketed. Rust's `round`
(half away from zero) is NOT `f64.nearest`.

## 1. The generated segment `src/98_table4.wat` (written by `examples/pin4.rs`)

**CURVE4** at `0x1E30000`, two slots of `0x2000` bytes. Slot 0 is ACUITY-B's curve, `viewer/h2_potential.json`
through `json::load_into` (107 knots, a fitted Morse PLACEHOLDER by its own provenance line: DECLARED). Slot 1 is
the derived curve, `holon_chem` STO-3G FCI through `holon_render::generate_table(sim, 0.6, 12.0, 192)`
(`lib.rs:128`, the call the workbench makes, `docs/workbench/smoke.mjs:354`). Each slot, read back from the loaded
`PotentialTable`: `K` (knots: 107, 192) i32 @0; flags i32 @4 (bit 0 DECLARED, slot 0 only); `r_e`, `d_e` f64 @8,
@16 (the table's own); `m` f64 @24, the atom mass, `M_H = 1837.152` m_e (`sim.rs:38`) in both; `za`, `zb` i32 @32,
@36, the pair the curve serves (1, 1); `r[k] = knot_r(k)` f64 @`128 + 8k`; `e[k] = knot_u(k)` (asymptote-zeroed)
@`2176 + 8k`; `d[k] = knot_d(k)` (dE/dR) @`4224 + 8k`. All other bytes are zero; the pin hashes the 16 384 bytes.

**EXP4** at `0x1E34000` (2 112 bytes): `INV` @0 = `0x1.71547652b82fep7` (128/ln 2); `LN2HI` @8 =
`0x1.62e42fefa0000p-8` (36 significant bits, so `kd·LN2HI` is exact for `|kd| < 2^17`); `LN2LO` @16 =
`0x1.cf79abc9e3b3ap-47`; `C2..C5` @24..48 = `0.5`, `1.0/6.0`, `1.0/24.0`, `1.0/120.0` (each one f64 division); row
`j < 128` at `64 + 16j`: `T_j` @0, `Tlo_j` @8, where `(T_j, Tlo_j)` is `2^(j/128)` as a normalised double-double:
`2^(1/128)` from seven `Dd::sqrt` of 2 (`holon_chem::scalar`), raised to `j` by `Dd` products. The referee asserts
`T_0 = 1`, `Tlo_0 = 0` and `|Tlo_j| < 0.5·ulp(T_j)·(1 − 2^-40)` (so `T_j` is correctly rounded), and reports any
`T_j` that differs from the host's `f64::exp2(j/128)`.

## 2. Memory added (pages 483 to 485)

Header (byte offsets): `n4` i32 320 (0: no scene), `curve4` i32 324, `dt4` f64 328, `m4` f64 336, `L4` f64 344
(box edge), `steps4` i64 352, `frame4` i64 360, `framed4` i32 368, `mark_count4` i32 372, `live4` i32 376 (live
rows), `fcx, fcy, fcz, fhalf` f64 384..408, `e_kin4` f64 416, `e_pair4` f64 424, `work4` f64 432 (`work.acuity`),
`fine4`, `skip4` i64 440, 448 (pairs), `trans4` i64 456 (atom transitions), `refusals4` i32 464 (torn composites),
`init_refusals4` i32 468, `p0x, p0y, p0z` f64 472..488, `mom_peak4`, `l0_4`, `drift_peak4`, `ref_peak4` f64 496,
504, 512, 520 (the snapshot's defect peak), `lo_a, lo_b, hi_a, hi_b` f64 528..552, `lo_lin, hi_lin` i32 560, 564,
`dt_ref4`, `e_rel_max4`, `k_env4` f64 568, 576, 584.

| base | size | name | per entry |
|---|---|---|---|
| 0x1E35000 | 64 × 48 | ATOMS4 | `x, y, z, vx, vy, vz` |
| 0x1E35C00 | 64 × 24 | APAIR4 | summed pair force `fx, fy, fz` |
| 0x1E36200 | 64 × 24 | RELV4 (the bank) | banked relative velocity |
| 0x1E36800 | 64 × 16 | FLAGS4 | `coarse` i32 @0, `coarse_prev` @4, `group` @8 (−1 none), `fine` @12 (scratch) |
| 0x1E36C00 | 64 × 24 | POS0 | positions at `a_init` |
| 0x1E37200 | 64 × 24 | REF4 | positions at `a_snapshot` |
| 0x1E37800 | 64 × 4 | TAKEN4 | |
| 0x1E38000 | 2016 × 16 | READ4 | pair reading: `e_rel` f64 @0, `bonded` i32 @8 |
| 0x1E40000 | 2016 × 32 | CAND4 | `e_prev` f64 @0, `defect` f64 @8, `row` i32 @16, `dwell_b` @20, `dwell_u` @24, `has_prev` @28 |
| 0x1E50000 | 64 × 48 | ROWS4 | `alive` i32 @0, `m0` @4, `m1` @8, `e_bond` f64 @16, `defect` @24, `peak` @32, `defect0` @40 |
| 0x1E51000 | 2016 × 4 | ELIG4 | pair index |
| 0x1E54000 | 128 × 52 | MARKS4 | |

Pair `k` is `(i, j)`, `i < j`, in the order `i` outer, `j` inner. Globals appended to `00_memory.wat` for each
base. The shared ledger (`SPEC.md` §6) takes tier-4 rows; a post at `ledger_count = 256` executes `unreachable`
(the referee asserts no script reaches it).

## 3. The law

`$a_exp(x)`: `x <= −708.0` → `0.0`; `x > 709.0` → `unreachable`; a NaN passes both tests and traps at
`i64.trunc_f64_s` (no caller passes one). Else `z = x·INV`; `kd = f64.nearest(z)` (Rust `round_ties_even`);
`ki = i64.trunc_f64_s(kd)`; `r = (x − kd·LN2HI) − kd·LN2LO`; `j = ki & 127`, `e = ki >> 7` (arithmetic);
`p = r + (r·r)·(C2 + r·(C3 + r·(C4 + r·C5)))`; `y = T_j + ((T_j·p) + Tlo_j)`; return
`y · f64.reinterpret_i64((e + 1023) << 52)`.

`$a_eval(r) → (U, S, C)` on the carried slot, `table.rs:369` exactly. `r <= r[0]`: `dr = r − r[0]`; linear:
`(e[0] + d[0]·dr, d[0], 0.0)`; else `ex = $a_exp((−lo_b)·dr)`, `v = lo_a·ex`, `(v, (−lo_b)·v, (lo_b·lo_b)·v)`.
`r >= r[K−1]`: the same with `hi_*` and `r[K−1]`. Inside: `i` by binary search (`lo = 0`, `hi = K−1`; while
`hi − lo > 1`: `mid = (lo+hi)/2`, `r < r[mid]` ? `hi = mid` : `lo = mid`); `h = r[i+1] − r[i]`,
`t = (r − r[i])/h`, `t2 = t·t`, `t3 = t2·t`; `h00 = (2·t3 − 3·t2) + 1`, `h10 = (t3 − 2·t2) + t`,
`h01 = (−2)·t3 + 3·t2`, `h11 = t3 − t2`; `U = ((h00·e0 + (h10·h)·d0) + h01·e1) + (h11·h)·d1`; `g00 = 6·t2 − 6·t`,
`g10 = (3·t2 − 4·t) + 1`, `g01 = (−6)·t2 + 6·t`, `g11 = 3·t2 − 2·t`;
`S = (((g00·e0 + g01·e1)/h) + g10·d0) + g11·d1`; `c00 = 12·t − 6`, `c10 = 6·t − 4`, `c01 = (−12)·t + 6`,
`c11 = 6·t − 2`; `C = (c00·e0 + c01·e1)/(h·h) + (c10·d0 + c11·d1)/h`. The tails, at `a_init`
(`build_extrapolations`): `lo_a = e[0]`, `lo_b = (−d[0])/e[0]`; `lo_lin = 0` iff `|e[0]| > 0` and `lo_b > 0`
(finite); likewise `hi_*` from `K−1`.

`$a_delta(a, b)`, per axis: `d = b − a`; `q = d/L4`; `t = f64.trunc(q)`; `s = q − t`;
`rq = s >= 0.5 ? t + 1 : (s <= −0.5 ? t − 1 : t)`; `d = d − L4·rq`. `$a_wrap(x)`: while `x >= L4`: `x = x − L4`;
while `x < 0`: `x = x + L4`. `μ0 = 0.5·m4` (acuity_b builds the table at `n = 0`, `sim.rs:1180`);
`τ = 0x1.921fb54442d18p2`; `dt_ref4 = (τ / f64.sqrt(|C(r_e)| / μ0)) / 64.0`.

**dt is refined, not fixed** (`sim.rs:2600` `refresh_envelope`, `clock.rs:214-270`). `$a_envelope`, after every
set of readings: `e = e_rel_max4`; for each pair in order `e_rel > e` ? `e = e_rel`. If `e <= e_rel_max4` and
`k_env4 > 0`: nothing. Else `e_rel_max4 ← e`; inner turning point (`table.rs:446`): `hi = max(r_e, r[0])`,
`lo = hi`; up to 200 times: `nx = lo·0.9`; `nx < 1e-4` → `r_in = nx`, skip the bisection; `U(nx) > e` → `lo = nx`,
stop; else `lo = nx`. Then 80 times `mid = 0.5·(a + b)` from `a = lo`, `b = hi`: `U(mid) > e` ? `a = mid` :
`b = mid`; `r_in = 0.5·(a + b)`. Envelope (`table.rs:494`): `k = |C(r_in)|`; for `i = 0..K−1` with `r[i] >= r_in`:
`k = max(k, |C(r[i])|)`, and if `i > 0` `k = max(k, |C(r[i] − 1e-9)|)`. `k_env4 ← k`; `ω = f64.sqrt(k / μ0)`;
`dt4 ← dt_ref4`; if `ω > 0`, up to 20 times: `ω·dt4 <= τ / 64.0` → stop, else `dt4 ← dt4·0.5`.

## 4. Init

`a_boot()`: zero the S4 header and every S4 region, `n4 ← 0`, `ledger_count ← 0`.

`a_init(curve i32, z i32, a i32, scene i32) → i32`. Refused (`init_refusals4 + 1`, nothing else changes, return 0)
when: `curve ∉ {0, 1}`, or `scene ∉ {0, 1}`, or S3's table (`NUC3`, `SPEC_S3.md` §1) has no row with `Z = z` and
`A = a`, or the slot's `(za, zb) ≠ (z, z)`. Else: zero every S4 region but REF4, and the S4 header but
`init_refusals4` and `ref_peak4`; `ledger_count ← 0`; `curve4`, `m4`, tails, `dt_ref4` as §3, `e_rel_max4 ← −∞`,
`k_env4 ← 0`; the scene; POS0; `$a_forces` (unframed); `e_kin4 ← $a_kin`; `l0_4 ← (e_kin4 + e_pair4) − work4`;
`p0 ← $a_mom`; the readings of `$a_close`; `$a_envelope`; every candidate `row ← −1`; return 1.

- **Scene 0, ACUITY-B's lattice.** `n4 = 64`, `L4 = 40.0`; `st = 0x53415421` (u64); `lcg()`:
  `st ← st·6364136223846793005 + 1442695040888963407` (wrapping), return
  `f64.convert_i64_u(st >> 11) / 9007199254740992.0`. For `i = 0..63`: `x = (f64(i % 4) + 0.5)·10.0`, `y` with
  `(i/4) % 4`, `z` with `i/16`; `vx = 2e-3·((2.0·lcg()) − 1.0)`, then `vy`, then `vz`; `px = px + vx` (and y, z)
  from 0.0. Then for each `i`: `vx = vx − (px / 64.0)` (and y, z).
- **Scene 1, one molecule.** `n4 = 2`, `L4 = 40.0`; atoms at `(19.25, 20, 20)` and `(20.75, 20, 20)`, `vx = +1e-3`
  and `−1e-3` (closing; momentum zero by symmetry).

## 5. The step and the frame

`a_set_frame(cx, cy, cz, half)`: sets the box, `framed4 ← 1`. `inside(p)`: `|p_x − cx| <= half` and the same for
y, z.

`$a_step`: if `framed4`: `$a_refresh`. Kick; drift `x = x + dt4·vx` (all atoms); `$a_wrap` each coordinate;
`$a_forces`; kick; `e_kin4 ← $a_kin`; `steps4 + 1`; `drift = |((e_kin4 + e_pair4) − work4) − l0_4|`,
`drift_peak4 ← max`. `$a_kin = Σ_i (0.5·m4)·((vx·vx + vy·vy) + vz·vz)` from 0.0. `$a_mom`: `px = px + m4·vx` from
0.0.

**Kick** (`hk = (0.5·dt4)/m4`). Unframed, or a fine atom: `v = v + hk·(f + 0.0)` per axis. Framed, then for each
coarse atom `i` ascending not yet done: members = `i` alone if `group = −1`, else every atom `m` ascending with
`group[m] = group[i]` and `coarse[m]`; `F = F + (f_m + 0.0)` and `mt = mt + m4` from 0.0 in member order;
`a = ((0.5·dt4)/mt)·F`; each member `v = v + a`, done.

**$a_forces.** APAIR4 and `e_pair4` to 0.0; per framed pass `pe_in`, `pe_out` to 0.0. For each pair `k`:
`(dx, dy, dz) = $a_delta(p_i, p_j)`; `r = f64.max(f64.sqrt((dx·dx + dy·dy) + dz·dz), 1e-9)`. Kind (framed only):
`now = coarse_i ∧ coarse_j`, `was = coarse_prev_i ∧ coarse_prev_j`. Skip (`now ∧ was`): `skip4 + 1`. Out
(`now ∧ ¬was`): `pe_out = pe_out + U(r)`, `skip4 + 1`. In (`¬now ∧ was`): accumulate, `pe_in = pe_in + U`,
`fine4 + 1`. Live: `fine4 + 1`, accumulate. Unframed: accumulate, no count. Accumulate: `(U, S, _) = $a_eval(r)`;
`e_pair4 = e_pair4 + U`; `g = S / r`; `f = (g·dx, g·dy, g·dz)`; `APAIR4[i] += f`, then `APAIR4[j] −= f`, x, y, z.
Framed, after the loop: `work4 = work4 + (pe_in − pe_out)`; if the pass had In or Out pairs, post
`(t = steps4, tier 4, dir 3, quantity pe_in − pe_out, price = their count)`; `coarse_prev ← coarse`.

**$a_refresh: coarsen and refine, closed or refused.** `fine[i] = inside(p_i)`; `group ← −1`. For each live row
slot `s` ascending, members `m0 < m1`: `group[m] ← s`; if exactly one of `fine[m0]`, `fine[m1]` holds the row
straddles the face: `refusals4 + 1` (the frame asked for part of a composite, and a composite is handed up whole
or not at all); if either holds, both `fine ← 1`. Then `before = e_kin4 + e_pair4`; for `i` ascending not done:
`gc = ¬fine_i ∧ ¬coarse_i`, `gf = fine_i ∧ coarse_i`; neither → done. Members: `[i]` or the row's `[m0, m1]`.
COARSEN (`gc`): `P = P + m4·v_m`, `mt = mt + m4` from 0.0; `vc = P / mt` per axis; each member: `RELV = v − vc`,
`v = vc`, `coarse ← 1`, done, `tc + 1`. REFINE (`gf`): each member: `v = v + RELV`, `RELV ← 0.0`, `coarse ← 0`,
done, `tf + 1`. If `tc + tf > 0`: `e_kin4 ← $a_kin`; `de = (e_kin4 + e_pair4) − before`; `work4 = work4 + de`;
`trans4 + (tc + tf)`; post `(steps4, 4, dir, de, f64(tc + tf))`, dir 1 if `tf = 0`, 2 if `tc = 0`, else 4.

**$a_close (one per frame).** `frame4 + 1`. Readings: for each pair `k`, `d = $a_delta(p_i, p_j)`, `r` as in
`$a_forces`; `w = v_j − v_i`; `μ = (m4·m4)/(m4 + m4)`; `ke = (0.5·μ)·((wx·wx + wy·wy) + wz·wz)`;
`e_rel = ke + U(r)`; `lx = μ·(dy·wz − dz·wy)`, `ly = μ·(dz·wx − dx·wz)`, `lz = μ·(dx·wy − dy·wx)`;
`l2 = (lx·lx + ly·ly) + lz·lz`; `r_out` (`table.rs:520`), with `u(ρ) = U(ρ) + l2/(((2.0·μ)·ρ)·ρ)`: `e_rel >= 0` →
`+∞`; `lo = max(r, r[0])`; `u(lo) > e_rel` → `lo`; `hi = 2.0·lo`; up to 64 times: `hi > 200.0` → stop unfound;
`u(hi) > e_rel` → found, stop; `lo = hi`, `hi = hi·1.5`. Unfound → `+∞`. Then 80 times `mid = 0.5·(lo + hi)`,
`u(mid) > e_rel` ? `hi = mid` : `lo = mid`; `r_out = 0.5·(lo + hi)`. `bonded = e_rel < 0 ∧ r < r_out`. Then
`$a_envelope`. Momentum: `(qx, qy, qz) = $a_mom − p0`; `res = f64.sqrt((qx·qx + qy·qy) + qz·qz)`;
`mom_peak4 ← max`. Then the composite layer, `HolonLayer::step_boundary` (`holon.rs:307`) on the complete list
with `scale = |d_e|`, `DWELL_K = 3`, `CLOSURE_DEFECT_MAX = 1e-2`: (1) per pair,
`defect = has_prev ? |e_rel − e_prev| / scale : +∞`; `e_prev = e_rel`; `has_prev = 1`; bonded: `dwell_b + 1`
(saturating 255), `dwell_u = 0`, else the reverse. (2) Per pair with `row >= 0`: the row's `e_bond = e_rel`,
`defect`; `peak = max` if `defect` finite; `dwell_u >= 3`: `alive = 0`, `row = −1`, `live4 − 1`. (3) TAKEN4 from
pairs with rows; ELIG4 = pairs in order with `row < 0`, bonded, neither atom taken, `dwell_b >= 3`,
`defect <= 1e-2`; selection-sorted by `e_rel` (strict `<`, swap); in that order, skip if an atom is taken, else
the lowest slot with `alive = 0` gets `(alive 1, m0 = i, m1 = j, e_bond = e_rel, defect, peak, defect0 = defect)`,
`row = slot`, both taken, `live4 + 1`.

`a_frame(nf i32) → i32`: if `n4 = 0` return 0. `nf` times: 64 × `$a_step`, `$a_close`. Then `$a_marks`; return
`mark_count4`.

## 6. Exports, and what each reads

`a_boot`, `a_init`, `a_set_frame`, `a_frame` (above); `a_snapshot()` (positions to REF4, `ref_peak4 ← $a_peak`);
`a_exp(x f64) → f64`; `a_peak → f64` (`max` over live rows of `peak`, from 0.0, slot order); `a_rms → f64` (over
atoms with `inside(POS0[i])` under the current box, ascending: `d = $a_delta(REF4[i], p_i)`,
`sq = sq + ((dx·dx + dy·dy) + dz·dz)`; `f64.sqrt(sq / f64(count))`); `a_ref_peak`, `a_dt`, `a_d_e`, `a_e_kin`,
`a_e_pair`, `a_work`, `a_drift_peak`, `a_mom_peak → f64`; `a_mom_bound → f64` (`sim.rs:1647`:
`((8.0·f64(max(steps4, 1)))·2^-52)·max(Σ m4·sqrt((vx·vx + vy·vy) + vz·vz), 1e-12)`); `a_n`, `a_live`,
`a_refusals`, `a_init_refusals → i32`; `a_steps`, `a_fine`, `a_skip`, `a_transitions → i64`;
`a_atoms_digest → i64` (FNV-1a over ATOMS4 `[0, n4·48)`); `a_marks_digest → i64` (over MARKS4
`[0, mark_count4·52)`). Before any scene the f64 getters return 0.0 and the i32 ones 0.

## 7. Marks (52-byte records, `SPEC.md` §7)

`$a_marks`: `mark_count4 ← 0`; `c = 0.5·L4`; `dcl = flags bit 0 of the slot`. First, every FINE atom `i`
ascending: kind 7; `pos = f32(x − c), f32(y − c), f32(z − c)`; `size = (0.5, 0.5, 0.5)`;
`aux = f32(vx), f32(vy), f32(vz)`; `rgba = (255, 255, 255, 255)`; `tag = 0`; `flags = dcl << 2`. Then ONE mark per
composite, by its lowest member `i` ascending (an atom in a live row that is its `m1` is skipped): a lone atom at
its position, `size = (1, 1, 1)`, `aux = (1, 0, 0)`; a row at `p_m0 + 0.5·$a_delta(p_m0, p_m1)`,
`size = (2, 2, 2)`, `aux = (2, f32(defect), 0)`; kind 7; `rgba` as above; `tag = 1 + i`;
`flags = 1 | coarse_i << 1 | dcl << 2`. Angle, detail and variant zero. At most 128 records.

## 8. The referee (`holon-kernel-ref`)

`src/atom4.rs`: `Mirror<E: Fn(f64) -> f64>`, this SPEC in Rust with the exponential a parameter, and `exp_k` (§3);
`examples/pin4.rs` writes `src/98_table4.wat` and `pins4.json`; `tests/kernel4_ref.rs` (`holon-render` a
dev-dependency) holds A0: `acuity_b`'s two `Sim`s per curve (slot 1 by `generate_table` at `n = 0`) against
`Mirror(f64::exp)`, `Sim::dt() = dt4` at every boundary, `pair_switch = None`, `Sim::energy() = e_kin + e_pair` by
bits, `restore(&start)` equal to a fresh lattice, and `|M_H − mass_u(¹H)·1822.888486209| ≤ 1e-3` (S3's row against
`sim.rs:38`: `6.5e-4`).

## 9. The scripts (`gate4.mjs` and `pin4.rs` run the same)

- **acuity4(c)**, `c = 0, 1`: `a_boot`; `a_init(c, 1, 1, 0)`; 32 × `a_frame(1)`; `a_snapshot`;
  `a_init(c, 1, 1, 0)`; `a_set_frame(20, 20, 20, 10)`; 32 × `a_frame(1)`. Pinned after every `a_frame`: atoms
  digest, `e_kin`, `e_pair`, `work`, `drift_peak`, `mom_peak`, `mom_bound`, `live`, `fine`, `skip`, `transitions`,
  `refusals`, marks digest and count. At the end: `a_rms`, `a_peak`, `a_ref_peak`, the ledger bytes.
- **fence4**: `a_boot`; `a_init(0, 1, 2, 1)`; `a_init(0, 2, 4, 1)`; `a_init(0, 92, 238, 1)`; `a_init(0, 1, 1, 1)`;
  `a_frame(3)`; `a_set_frame(19.25, 20, 20, 0.5)`; `a_frame(1)`; `a_set_frame(0, 0, 0, 0.5)`; `a_frame(1)`;
  `a_set_frame(0, 0, 0, +∞)`; `a_frame(1)`. Pinned after every call that returns: `a_n`, `a_live`,
  `a_init_refusals`, `a_refusals`, `a_fine`, `a_skip`, `a_transitions`, `ledger_count`, atoms and marks digests.
  At the end the ledger.
- **sweep4**: `a_exp(−700.0 + f64(k)·0.172119140625)`, `k = 0..4096` (every argument exact), then `−708.0` (→
  `0.0`), `−707.5`, `708.9`, `709.0`; pinned bits. Apart: `a_exp(709.5)` must trap.
