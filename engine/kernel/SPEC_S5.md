# The kernel, S5a: the molecule and the fluid element. The contract every fragment is written against

`engine/SCAFFOLD.md` §15 is the stake. S5 is two steps. **S5a** is this file §1 to §9: the record, the tables, the walls and the bath, the fluid element at the scale of the fence, and the across-the-face rule. **S5b** is §10: the dense-liquid reading of the element law, the allocator, the molecule-type column and the frame with wall and bath together; it lands second and changes no S5a pin or base. Earlier SPECs stay in force; the memory becomes `(memory 489 489)`; the code is
`src/99_water5.wat`. S5 carries the engine's rigid TIP3P water (`holon-render/src/tip3p.rs`, `WaterMd`): 144 molecules of
three sites in a slab, periodic across, walled above and below, leapfrog with SHAKE, shifted-force pair forces, a
Berendsen bath, in `WaterMd`'s own order at HEAD; and on it the acuity law of S4 in its liquid form: a fluid element (a
cell's molecules) outside the observer's frame moves as one object, its relative motion banked, its internal and
element-element pairs not evaluated, every hand-over posted. Names, offsets and grouping are binding: `a·b` is `f64.mul`,
`a + b` `f64.add`, left to right unless bracketed. Rust's `round` (half away from zero) is NOT `f64.nearest`. Rust's
`f64::max` is `f64.max` here because no argument is a NaN or a signed zero (the referee asserts it on every script). `Iterator::sum::<f64>` in `tip3p.rs` starts from `-0.0`; every sum here starts from `0.0`, which is the same value for any sum with a nonzero term (the referee asserts that no sum in a script has all terms zero).
Units are `tip3p.rs`'s: Ångström, picosecond, amu, kJ/mol.

## 1. The generated segments `src/9a_table5.wat` (written by `examples/pin5.rs`)

**CONST5** at `0x1E60000` (4096 bytes), DECLARED host-libm values read from the build that produced the record:
`sinh` f64 @0 = `((0.5·104.52).to_radians()).sin()` as `shake` evaluates it (`tip3p.rs:445`, in `shake`); `cosh` f64 @8 = the same
angle's `cos()`; `x6` f64 @16 = `(SIGMA/RC).powi(6)` and `x12` f64 @24 = `(SIGMA/RC).powi(12)` as `forces` evaluates them
(`tip3p.rs:308`, in `forces`: LLVM may fold `powi` of constants with the host's `pow`, so the bits are the build's, not a multiplication
chain's); `fnv0`, `fnv1` i64 @32, @40 (FNV-1a 64 over the 17 312 bytes of SCENE0, SCENE1). The referee reports, and does not
assert, whether each differs from the correctly rounded value (a `Dd` evaluation) and from the multiplication chain
`x2·x4` and `x4·(x4·x4)`; it asserts that `Mirror` with these four values equals `WaterMd` by bits under both `cargo test` and
`cargo test --release`. All other bytes zero.

**SCENE0** at `0x1E61000`, **SCENE1** at `0x1E66000` (17 312 bytes each, 0x4400 reserved): `side`, `floor`, `ceil` f64 @0, @8,
@16; `n` i32 @24 (144); row `m` at `32 + 120m`: the molecule's nine position coordinates (O, H, H; x, y, z), then its
centre-of-mass velocity `cv` (3) and angular velocity `om` (3), f64, in the order of a line of `data/water_slab.txt`.
SCENE1 is the shipped slab read by `WaterMd::from_text(SLAB)` (`tip3p.rs:176`, `from_text`): the header `18.630983 -10.815491 12.000000 144`
and the 144 lines, each token through Rust's `str::parse::<f64>`. SCENE0 is the seeded lattice start of
`WaterMd::lattice(0x7761_7465_7231)` (`tip3p.rs:133`, `lattice`) read at the point where it calls `from_sites`: `pin5.rs` repeats
that function's statements (`Splitmix`, `rotation`, `sites`, `spacing`) with the host's `sin`, `cos`, `ln`, `cbrt` and
writes the rows it hands on (positions BEFORE the SHAKE projection, `cv`, `om` as the gaussians gave them), `side = SIDE·a`,
`floor = −(LAYERS−1)·a − 1.5`, `ceil = 12.0`. The referee asserts that the kernel's init statements (§4) run on these rows
give `WaterMd::lattice`'s `r`, `v`, `f`, `epot` by bits.

## 1B. The tables (S5a: charge, the four term kinds and the bath are read from rows; everything else is water's constant)

What S5a reads from a row, and nothing else: the CHARGE of each species (SPECIES5) and every parameter of the four term rows (TERM5). Masses, the constraint set, the site count and `mt` are water's constants in §3 (`MASS`, `OH`, `3`); they move into a molecule-type row in S5b (§10). The words "a new molecule is a row" are therefore NOT claimed for S5a.

**SPECIES5** at CONST5 `+64`, 8 rows of 16 bytes: `charge` f64 @0, `flags` i32 @8 (bit 0 DECLARED). Rows: 0 = O `−0.834`, 1 = H `0.417`, DECLARED (TIP3P, Jorgensen et al. 1983; `tip3p.rs:20-23`). A site's species is `0` for site 0 of a molecule and `1` for sites 1 and 2.
**TERM5** at CONST5 `+192`, 8 rows of 64 bytes: `kind` i32 @0, `ta` i32 @4, `tb` i32 @8 (species ids, −1 any), `flags` i32 @12 (bit 0 DECLARED), `p0..p5` f64 @16..56. Kinds: 1 COULOMB_SF (`p0` COULOMB, `p1` RC), 2 LJ_SF (`p0` σ, `p1` ε, `p2` RC, `p3` x6, `p4` x12), 3 WALL (`p0` K_WALL; the floor and ceiling are the scene's), 4 BATH (`p0` T0, `p1` τ). Rows: `(1, −1, −1, DECLARED, 1389.354576, 6.0)`, `(2, 0, 0, DECLARED, 3.15061, 0.6364, 6.0, x6, x12)`, `(3, −1, −1, DECLARED, 40.0)`, `(4, −1, −1, DECLARED, 300.0, 0.5)`; `p3`, `p4` of the LJ row are CONST5's `x6`, `x12` (§1) copied into the row by the table generator. `COULOMB = 1389.354576` is the CODATA value truncated: a constant of the record. A row applies to a site pair iff `{ta, tb}` equals `{species_a, species_b}` as an UNORDERED pair, or `ta` and `tb` are both −1 (the match is unordered because the laws are symmetric; no gate distinguishes the order, and none is claimed).
`m_init` refuses (`init_refusals5 + 1`) a TERM5 table whose COULOMB_SF `p1` and LJ_SF `p2` differ (one cutoff per site pair, so one `rc2`), and any table with other than one row of each kind (gate M2 reads two such tables: two COULOMB_SF rows, and no BATH row; M2 reads `init_refusals5` after each; `fence5` pins its own two, scene 4 and the wrong digest).
`R_MOL = RC + 2.0·OH`, with `RC` the `p1` of the COULOMB_SF row and `OH = 0.9572` water's constant: `6.0 + 2.0·0.9572 = 7.9144`, the bits of `tip3p.rs:39`. (The largest constraint, `hh = 1.5139`, would give 9.0278 and change `fine5`, `skip5` and every pair-count pin; it is not used.)

## 2. Memory added (pages 486 to 488: 3 pages, so 486 + 3 = 489)

Header (byte offsets; S4's header ends at 592): `n5` i32 640, `scene5` i32 644, `side5`, `floor5`, `ceil5` f64 648, 656,
664, `steps5` i64 672 (steps), `closes5` i64 680, `framed5` i32 688, `mode5` i32 692 (1 cube, 2 allocator), `fcx, fcy, fcz,
fhalf` f64 696..720, `bath_on5` i32 728, `bath_t0`, `bath_tau` f64 736, 744, `epot5`, `ekin5`, `work5`, `l0_5` f64 752..776,
`fine5`, `skip5`, `trans5` i64 784, 792, 800 (pairs; molecule transitions), `refusals5`, `init_refusals5`, `across5`,
`live5`, `mark_count5`, `maxdeg5` i32 808..828, `kb5`, `elf5`, `etest5` f64 832, 840, 848 (kinetic energy at the step's
start; `epot + 0.5·(kb + ekin)`; `epot + ekmean`), `p0x, p0y, p0z` f64 856..872, `mom_peak5` f64 880, bytes 888..895 reserved (zero), `asum5` f64 896, `bsum5` f64
904, `wander5` f64 912, `ekmean5` f64 920, `ledger_count` is the shared field at 60.

| base | size (bytes) | end (exclusive) | name | per entry |
|---|---|---|---|---|
| 0x1E60000 | 0x1000 | 0x1E61000 | CONST5 | §1, §1B |
| 0x1E61000 | 0x4400 | 0x1E65400 | SCENE0 | §1 (17 312 used) |
| 0x1E66000 | 0x4400 | 0x1E6A400 | SCENE1 | §1 |
| 0x1E70000 | 432 × 24 = 0x2880 | 0x1E72880 | R5 | site position `x, y, z`; molecule `m` owns sites `3m, 3m+1, 3m+2` (O, H, H) |
| 0x1E73000 | 0x2880 | 0x1E75880 | V5 | site velocity (the half step ahead of `R5`) |
| 0x1E76000 | 0x2880 | 0x1E78880 | F5 | site force |
| 0x1E79000 | 0x2880 | 0x1E7B880 | RELV5 (the bank) | banked velocity relative to the element's |
| 0x1E7C000 | 144 × 32 = 0x1200 | 0x1E7D200 | MOL5 | `coarse` i32 @0, `cprev` @4, `grp` @8 (cell id of its element, −1 none), `ins` @12, `cell` @16 (−1), `dwell` @20, `afine` @24, `done` @28 |
| 0x1E7E000 | 36 × 32 = 0x480 | 0x1E7E480 | ELEM5 | `alive` i32 @0, `count` i32 @4 |
| 0x1E7F000 | 0x2880 | 0x1E81880 | VB5 | site velocity at the step's start, after the refresh |
| 0x1E82000 | 144 × 48 = 0x1B00 | 0x1E83B00 | CAND5 | `first` i32 @0, `g` i32 @4, `dist` f64 @8, `work` i64 @16, `read` i64 @24, `take` i32 @32 |
| 0x1E84000 | 144 × 4 = 0x240 | 0x1E84240 | ORDER5 | candidate indices |
| 0x1E85000 | 15 × 8 = 0x78 | 0x1E85078 | ROW5 | `m_rigid`'s fifteen f64: one row, overwritten by each call |
| 0x1E86000 | 144 × 4 = 0x240 | 0x1E86240 | DEG5 | per molecule, the pair terms added to its force in the current pass; zeroed at each `$m_forces`; `maxdeg5` = the largest entry after any pass of the run |
| 0x1E87000 | 640 × 52 = 0x8200 | 0x1E8F200 | MARKS5 | `Instance` records, `SPEC.md` §7 (inside page 488: the memory ends at 0x1E90000) |

Each base is the previous region's end rounded up to the next 0x1000. The referee asserts, as a row of gate M9, that all regions of S0 to S5 (S0 to S4's from their SPECs, these from this table) are pairwise disjoint and inside `0x1E90000`; the first draft of this table overlapped itself, so the check is a gate and not a reading.

**The page count and the earlier gates.** S5 moves the memory from 486 to 489 pages. Before any S5 code, one amendment, committed alone, changes the page check in `gate.mjs:186`, `gate2.mjs:233`, `gate3.mjs:255`, `gate3n.mjs:219`, `gate4.mjs:370`, and the `486 486` string in `plants4.mjs:54` (grep at this worktree's HEAD finds it in no other plants file); no other line of those files changes. S0 to S4's gates and plants run with that amendment on the joined kernel (gate M9).

`pe_in`, `pe_out`, `nio`, `asum_step`, `bsum_step`, `tc`, `tf` are wasm locals of `$m_forces`, `$m_step` and `$m_refresh`, never globals. Globals appended to `00_memory.wat` for each base. The shared ledger takes tier-5 rows; a post at `ledger_count = 256`
executes `unreachable` (the referee asserts no script reaches it).

## 3. The law (`tip3p.rs` at HEAD)

Constants, each from `tip3p.rs:20-47`. Water's own, written in the code: `MASS = (15.9994, 1.008, 1.008)`, `OH = 0.9572`, `HOH_DEG = 104.52`, `K_B = 0.0083144626`, `ACCEL = 100.0`, `mt = (15.9994 + 1.008) + 1.008`, `R_MOL = RC + 2.0·OH` (`tip3p.rs:39`). Read from the §1B rows at each use, not copied into code: `charge[species]` (SPECIES5), `COULOMB` and `RC` (the COULOMB_SF row), `SIGMA`, `EPSILON`, `RC`, `x6`, `x12` (the LJ_SF row), `K_WALL` (the WALL row, `tip3p.rs:358`), `T0`, `tau` (the BATH row). The
neighbour list (`relist`, `SKIN`) is NOT carried: the kernel tests every pair `i < j` in order and takes it by the same
`R_MOL` test, which selects the same pairs in the same order whenever the list is complete; the list is complete because it
is rebuilt before any force pass at which an oxygen has moved more than `0.5·SKIN = 0.8` from where it was listed (the
referee asserts completeness at every force pass of every script).

`$m_round(x)`: `t = f64.trunc(x)`; `fr = x − t`; `|fr| >= 0.5` ? `t + copysign(1.0, x)` : `t` (Rust `round`).
`$m_dot(a, b) = (a0·b0 + a1·b1) + a2·b2`.

`$m_shake(p, q)` (`tip3p.rs:444`, `shake`), on the three sites `p` (a step from the rigid `q`): `hh = (2.0·OH)·sinh`; constraints in
order `(0,1,OH·OH)`, `(0,2,OH·OH)`, `(1,2,hh·hh)`; up to 200 sweeps from `worst = 0.0`; for each constraint `(a, b, d2)`:
`s = p_a − p_b`; `diff = d2 − dot(s, s)`; `worst = f64.max(worst, |diff/d2|)`; `r = q_a − q_b`;
`g = diff / ((2.0·dot(s, r))·(1.0/MASS[a] + 1.0/MASS[b]))`; per axis `p_a = p_a + ((g·r)/MASS[a])`, `p_b = p_b − ((g·r)/MASS[b])`.
After the third constraint, `worst < 1e-12` ends the sweeps.

`$m_forces` (`tip3p.rs:298`, `forces`; the loop below is over TERM5 rows, in the order COULOMB_SF then LJ_SF, with the constants of the rows; the order of the arithmetic is the one written). `F5`, `epot5` to 0.0; framed passes: `pe_in`, `pe_out`, `nio` to 0.0; `asum_step` to 0.0.
`s6c = x6`, `s12c = x12` (the LJ_SF row's `p3`, `p4`); `vlj_c = (4.0·EPSILON)·(s12c − s6c)`;
`flj_c = ((24.0·EPSILON)·((2.0·s12c) − s6c))/RC`; `rc2 = RC·RC`. For `i = 0..n−1`, `j = i+1..n−1`, in that order:
`o = r[3i] − r[3j]`; `shift = (L·round(o_x/L), L·round(o_y/L), 0.0)`; `oo = (o_x − shift_x, o_y − shift_y, o_z)`;
`dot(oo, oo) >= R_MOL·R_MOL` → next pair. Kind (framed only): `now = coarse_i ∧ coarse_j`, `was = cprev_i ∧ cprev_j`. Skip
(`now ∧ was`): `skip5 + 1`, next pair. Out (`now ∧ ¬was`): the sites are evaluated, nothing is accumulated into `F5` or
`epot5`, `pe_out = pe_out + u`, `skip5 + 1`, `nio + 1`. In (`¬now ∧ was`): accumulate, `pe_in = pe_in + u`, `fine5 + 1`,
`nio + 1`. Live: accumulate, `fine5 + 1` (framed only). Unframed: accumulate, no count. Sites, `a = 0..2`, `b = 0..2`:
`d = (r_i[a] − r_j[b]) − shift` per axis (x and y; z is `r_i[a]_z − r_j[b]_z`); `r2 = (d_x·d_x + d_y·d_y) + d_z·d_z`;
`r2 >= rc2` → next; `inv = 1.0 / f64.sqrt(r2)`; `r = r2·inv`; `qq = (COULOMB·charge[species_a])·charge[species_b]` (kind 1);
`e = qq·((inv − (1.0/RC)) + ((r − RC)/rc2))`; `k = (qq·inv)·((inv·inv) − (1.0/rc2))`. Kind 2, on the rows that match (here the O-O site pair): `s2 = (SIGMA·SIGMA)/r2`;
`s6 = (s2·s2)·s2`; `e = e + ((((4.0·EPSILON)·((s6·s6) − s6)) − vlj_c) + ((r − RC)·flj_c))`;
`k = k + ((((24.0·EPSILON)·(((2.0·s6)·s6) − s6))/r2) − (flj_c·inv))`. Then (not for Out) `epot5 = epot5 + e`, and
`u = u + e` (from 0.0 per pair, every kind); `fi[a] = fi[a] + k·d` and `fj[b] = fj[b] − k·d` per axis (`fi`, `fj` from 0.0
per pair, not for Out); `asum_step = asum_step + ((|k·d_x| + |k·d_y|) + |k·d_z|)` (not for Out). After the nine sites, not
for Skip or Out: `F5[3i + a] = F5[3i + a] + fi[a]`, `F5[3j + a] = F5[3j + a] + fj[a]`, `a` ascending, per axis; DEG5[i] and DEG5[j] each + 1; after the pass `maxdeg5 = max(maxdeg5, the largest DEG5 entry)` (i32). **Walls**, `m = 0..n−1`: `z = (((MASS[0]·z0) + (MASS[1]·z1)) +
(MASS[2]·z2)) / mt` over the molecule's site `z`; `z < floor` ? `epot5 = epot5 + ((0.5·K_WALL)·((floor − z)·(floor − z)))`,
`push = K_WALL·(floor − z)`; `z > ceil` ? `epot5 = epot5 + ((0.5·K_WALL)·((z − ceil)·(z − ceil)))`, `push = −(K_WALL·(z − ceil))`;
else `push = 0.0`; `push != 0.0`: `F5[3m + k]_z = F5[3m + k]_z + ((push·MASS[k])/mt)`, `k = 0..2`. Framed, after the walls:
`work5 = work5 + (pe_in − pe_out)`; `nio > 0`: post `(t = steps5, tier 5, dir 3, quantity pe_in − pe_out, price = f64(nio))`;
`cprev ← coarse` for every molecule. `asum5 = asum5 + (dt·asum_step)` (done in `$m_step`, where `dt` is known).

`$m_ekin = Σ_s ((0.5·MASS[k])·dot(v_s, v_s))/ACCEL` from 0.0, `s` ascending (`tip3p.rs:381`, `ekin`: `0.5·MASS·dot/ACCEL` left to right).
`$m_temp = (2.0·ekin) / ((K_B·6.0)·f64(n))`.
`$m_ekmean = Σ_s ((0.5·MASS[k])·(((vb_x + v_x)/2.0)² + ((vb_y + v_y)/2.0)²) + ((vb_z + v_z)/2.0)²)))/ACCEL` from 0.0, each
square `x·x`, the record's `kinetic` closure (`tests/tip3p.rs:15`), `vb` = VB5.

**`$m_step(dt)`** (`tip3p.rs:397`, `step`, with the frame):
1. Framed: `$m_refresh`. `VB5 ← V5`; `kb5 ← $m_ekin`; `bsum_step` to 0.0.
2. Kick. A fine molecule's site `s` (`k = s mod 3`): `a = ACCEL/MASS[k]`; `v = v + ((f·a)·dt)` per axis. A coarse element,
   members ascending, sites ascending: `F = F + (f_s + 0.0)` and `mt_c = mt_c + MASS[k]` from 0.0; `a = ACCEL/mt_c`;
   `dv = (F·a)·dt` per axis; every member site `v = v + dv`.
3. Per molecule `m` ascending: `old = r` (its three sites), `p = old`; `p = p + (v·dt)` per site and axis; `$m_shake(p, old)`;
   `v = (p − old)/dt`; `r = p`; `bsum_step = bsum_step + (MASS[k]·((|p_x| + |p_y|) + |p_z|))` per site.
4. `steps5 + 1`; `$m_forces` (so the dir-3 row posted inside it carries the incremented `steps5`; the refresh's row of step 1 carries the old one); `ekin5 ← $m_ekin`; `ekmean5 ← $m_ekmean`; `etest5 ← epot5 + ekmean5`;
   `elf5 ← epot5 + (0.5·(kb5 + ekin5))`; `bsum5 = bsum5 + (bsum_step/dt)`;
   `wander5 = f64.max(wander5, |(elf5 − work5) − l0_5|)`.
5. Bath, if `bath_on5` (fine runs only): `t = f64.max($m_temp, 1.0)`; `lambda = f64.sqrt(f64.max(1.0 + ((dt/tau)·((t0/t) − 1.0)), 0.0))`;
   every `v` component `v = v·lambda`; `ekin5 ← $m_ekin`.
6. Momentum: `P = P + (MASS[k]·v_s)` from 0.0, `s` ascending, per axis; `(qx, qy, qz) = P − p0`;
   `mom_peak5 = f64.max(mom_peak5, f64.sqrt((qx·qx + qy·qy) + qz·qz))`.

**`$m_solve3(a, b)`** (`tip3p.rs:468`, `solve3`, Cramer): `det(m) = ((m00·(m11·m22 − m12·m21)) − (m01·(m10·m22 − m12·m20))) + (m02·(m10·m21 − m11·m20))`;
`d = det(a)`; component `c` is `det(a with column c replaced by b) / d`.

**`$m_rigid(m)`** (`tip3p.rs:198`, `rigid_velocity`; writes ROW5, one row of 15 f64 overwritten by each call: the gate reads it before the next call): `c`, `cv` from 0.0: per site `k` ascending, per axis `d`:
`c_d = c_d + ((MASS[k]·r[3m+k]_d)/mt)`, `cv_d = cv_d + ((MASS[k]·v[3m+k]_d)/mt)`. `l`, `I` from 0.0: per `k`:
`dd = r_k − c`, `u = v_k − cv`, `x = (dd_y·u_z − dd_z·u_y, dd_z·u_x − dd_x·u_z, dd_x·u_y − dd_y·u_x)`; `l_a = l_a + (MASS[k]·x_a)`;
`I_ab = I_ab + (MASS[k]·((a = b ? dot(dd, dd) : 0.0) − (dd_a·dd_b)))`. ROW5 ← the nine site coordinates, `cv`, `$m_solve3(I, l)`.

**`$m_swap_top`** (`examples/export_water_slab.rs:22-30`): `top` = the molecule `m` and hydrogen `h ∈ {1, 2}` with the highest `z`
(over the sites `(m, 1)`, `(m, 2)`, `m` ascending, `max_by` with `total_cmp` returns the strictly later index among equals; `m` owns the site; the referee asserts no tie occurs). If `h = 2`: swap sites `3m+1`, `3m+2` in R5 and V5. Then swap sites
`3m + k` with `k`, `k = 0..2`, in R5 and V5. F5 is not swapped.

## 4. Init

`m_boot()`: zero the S5 header and every S5 region except CONST5, SCENE0, SCENE1; `n5 ← 0`; `ledger_count ← 0`.

`m_init(scene i32, fnv i64) → i32`. Refused (`init_refusals5 + 1`, nothing else changes, return 0) when: `scene ∉ {0, 1, 2, 3}` (scene 3 is `wall5`'s); or
`scene < 2` and the FNV-1a 64 of the segment's 17 312 bytes (computed here) is not `fnv`; or `scene ≥ 2` and `fnv ≠ 0`. Else: zero
every S5 region but the three tables and the S5 header but `init_refusals5`; `ledger_count ← 0`; `side5, floor5, ceil5, n5`
from the scene (scene 2: `18.630983`, `−10.815491`, `12.0`, 2: the f64 values SCENE1 holds); then the statements of
`from_sites`/`from_text` (`tip3p.rs:114`): for each molecule, `q` = its three sites, `p = q`, `$m_shake(p, q)`, `r = p`, `v = 0.0`;
`$m_forces` (unframed); then for each molecule `set_rigid_velocity` (`tip3p.rs:225`): `c_d = c_d + ((MASS[k]·r[3m+k]_d)/mt)` from 0.0;
per site `dd = r_k − c`, `x = (om_y·dd_z − om_z·dd_y, om_z·dd_x − om_x·dd_z, om_x·dd_y − om_y·dd_x)`, `v_k = (cv_x + x_x, cv_y + x_y, cv_z + x_z)`.
Then `bath_on5 ← 1`, `bath_t0 ← p0`, `bath_tau ← p1` of the BATH row (`from_sites`'s default, 300.0 and 0.5, as the row holds them); `ekin5 ← $m_ekin`; `kb5 ← ekin5`;
`elf5 ← epot5 + (0.5·(kb5 + ekin5))`; `l0_5 ← elf5`; `p0 ← P`; every molecule's `cell ← −1`, `grp ← −1`; return 1.

- **Scene 2, the fence.** `n = 2`; molecule `i` has oxygen `o = (x_i, 9.0, 0.0)`, `x = (7.2, 11.6)`; hydrogen 1 at
  `(o_x + (OH·sinh), o_y + 0.0, o_z + (OH·cosh))`, hydrogen 2 at `(o_x + ((−OH)·sinh), o_y + 0.0, o_z + (OH·cosh))`; `cv = om = 0.0`.
  The molecules are 4.4 Å apart and in one cell; the first sits 0.99 from the cell's lower face in x and the second 0.82
  from its upper face.

## 5. The frame and the layer

`m_set_frame(cx, cy, cz, half)`: the box; `framed5 ← 1`; `mode5 ← 1`; `bath_on5 ← 0` (a framed run is constant energy).
`$m_in(p)`: `dx = p_x − cx`, `dx = dx − (L·round(dx/L))`, the same for y, `dz = p_z − cz` (z is not periodic):
`|dx| <= half ∧ |dy| <= half ∧ |dz| <= half`. `m_set_bath(on, t0, tau)` stores its arguments.

**The unit of hand-over is a fluid element and only that.** A lone molecule is never handed up: in a liquid its thermal
motion is 3.7 Å/ps, and outside the frame the S4 law (coarse molecules do not feel one another) lets two of them
overlap within 24 steps (scratch mirror: force 9 744 kJ/mol/Å on the refine). An element is the molecules of one cell of the
partition (§ the layer) that have held the cell together; it moves as one object, so the relative thermal motion that
produced the overlap is banked at the hand-over and returns at the refine.

**$m_refresh** (one per framed step, before the kick). `ins[m]` = the number of `k ∈ {0, 1, 2}` with `$m_in(r[3m+k])`
(mode 1; mode 2, `3·afine[m]`, is S5b's). `done ← 0`. `before = ekin5 + epot5`; `tc`, `tf` to 0. For `m` ascending, not done:
composite = `[m]` if `grp[m] = −1`, else every molecule `m'` ascending with `grp[m'] = grp[m]`; all done.
`ins_c` = the sum of `ins`, `tot = 3·|composite|`. **If `0 < ins_c < tot`, `refusals5 + 1`: the frame asks for part of a
composite and a composite is handed up whole or not at all.** `wantfine = ins_c > 0`; `coarse_c = coarse[first member]`.
COARSEN iff `¬wantfine ∧ ¬coarse_c ∧ grp[m] >= 0`: per axis `P = P + (MASS[k]·v_s)` and `mt_c = mt_c + MASS[k]` from 0.0 over the
members' sites (molecule, then site, ascending), `vc = P/mt_c`; each site `RELV = v − vc`, `v = vc`; `coarse ← 1`; `tc + (members)`.
REFINE iff `wantfine ∧ coarse_c`: each site `v = v + RELV`, `RELV ← 0.0`; `coarse ← 0`; `tf + (members)`. (A lone molecule
with `¬wantfine` stays fine.) If `tc + tf > 0`: `ekin5 ← $m_ekin`; `de = (ekin5 + epot5) − before`; `work5 = work5 + de`;
`trans5 + (tc + tf)`; post `(steps5, 5, dir, de, f64(tc + tf))`, dir 1 if `tf = 0`, 2 if `tc = 0`, else 4.

**$m_close** (one per frame, after `FSUB5 = 8` steps; 8 is `MAX_STEPS` of `holon-draw-ladder/src/scenes/micro/water.rs:24`).
`closes5 + 1`.
1. *Cells.* `E = L/3.0`. For each molecule, from its oxygen `o`: `ux = o_x − (L·f64.floor(o_x/L))`, `uy` likewise;
   `ix = clamp(trunc(ux/E), 0, 2)`, `iy` likewise; `iz = clamp(i32.trunc_f64_s(f64.floor((o_z − floor5)/E)), 0, 3)`;
   `c = (iz·3 + iy)·3 + ix` (0 to 35). `c = cell` ? `dwell = min(dwell + 1, 255)` : `dwell = 1`; `cell ← c` (`cell` is −1 after `m_init`, so the first close never matches).
2. *Deaths* (cells ascending; only an element with `coarse = 0`): the element dies if any member's `cell ≠` its cell id, or
   the number of molecules whose `cell` is that id differs from its members: `alive ← 0`, members' `grp ← −1`, `live5 − 1`. A
   coarse element's membership is frozen: its molecules move together.
3. *Births* (cells ascending): not alive, the molecules with `cell = c` number at least `GMIN5 = 2`, every one has
   `dwell >= DWELL5 = 3` and `grp = −1`: `alive ← 1`, `count ←` that number, the molecules' `grp ← c`, `live5 + 1`. If framed and the
   members' `ins` (as in the refresh) sum to more than 0 and less than `3·count`, `across5 + 1`.
**A composite born across the frame's face is born FINE and whole, and the next refresh refuses the face (§ above) until the
face no longer cuts it.** Flags cannot mix: only elements are coarse, and a molecule is fine until it is a member.
Elements are formed anywhere, framed or not; the cell partition, `GMIN5`, `DWELL5` and `FSUB5` are DECLARED by this
contract (S4's dwell of three boundaries, `holon.rs`, is the only precedent), not derived.

(`m_alloc` and `m_use_alloc`, with mode 2, are S5b's: §10 item 4. In S5a `mode5` is 1 and `CAND5`, `ORDER5` stay zero.)

`m_frame(nf i32) → i32`: if `n5 = 0` return 0. `nf` times: `FSUB5` × `$m_step(DT)` with `DT = 0.0025`, then `$m_close`. Then
`$m_marks`; return `mark_count5`. `m_run(dt f64, tau f64, n i32)`: `bath_on5 ← 1`, `bath_t0 ← 300.0`, `bath_tau ← tau`; `n` ×
`$m_step(dt)`; no close, no marks.

## 6. Exports, and what each reads

`m_boot`, `m_init`, `m_set_frame`, `m_set_bath`, `m_run`, `m_frame`, `m_swap_top` (above; `m_alloc` and `m_use_alloc` are S5b's, §10); `m_advance(n i32)`: `n` × `$m_step(DT)` with the current bath setting, no close, no marks; 
`m_rigid(m i32) → i32` (the ROW5 address); `m_temp`, `m_e_kin`, `m_e_pot`, `m_energy` (= `elf5`), `m_e_test` (= `etest5`), `m_work`,
`m_wander`, `m_mom_peak`, `m_mom_bound`, `m_side`, `m_fhalf` → f64; `m_mom_bound`: `(((6.0 + f64(maxdeg5))·2^-52)·ACCEL)·asum5 + ((2.0·2^-52)·bsum5)`
(each force rounding enters a site's sum through at most `3 + (maxdeg + 1) + 2` roundings of terms summing to `asum5`;
each position rounding enters the velocity as `ε|p|/dt`, summed in `bsum5`: both worst case, the sum of absolute terms);
`m_n`, `m_live`, `m_refusals`, `m_init_refusals`, `m_across`, `m_maxdeg` → i32; `m_steps`, `m_fine`, `m_skip`, `m_transitions`,
`m_closes` → i64; `m_cell(m)`, `m_grp(m)`, `m_coarse(m)` → i32; `m_state_digest → i64` (FNV-1a over R5 `[0, 72·n)` then V5
`[0, 72·n)`); `m_marks_digest → i64` (over MARKS5 `[0, mark_count5·52)`). Before any scene the getters return 0.

## 7. Marks (52-byte records, `SPEC.md` §7)

`$m_marks`: `mark_count5 ← 0`. First, every FINE molecule `m` ascending, its three sites `k` ascending: kind 7; `pos = f32(x − (L·$m_round(x/L)))`,
`f32(y − (L·$m_round(y/L)))`, `f32(z)`; `size = (R, R, R)` with `R = 0.5f32` for the oxygen and `0.3f32` for a hydrogen
(`holon-draw-ladder/src/scenes/micro/water.rs:16-17`); `aux = f32(vx), f32(vy), f32(vz)`; `rgba = (204, 58, 50, 255)` for the oxygen, `(236, 236, 232, 255)` for a hydrogen
(`water.rs:30-31`); `tag = 0`; `flags = 4` (DECLARED: TIP3P is a fitted model). Then ONE mark per composite, by its lowest member
`m` ascending: kind 7; `ref` = the first member's oxygen; over the members' sites, per axis `d = (r − ref)` with x and y reduced
by `L·$m_round(d/L)` (never `f64.nearest`), `sx = sx + (MASS[k]·d)`, `mt_c = mt_c + MASS[k]`; `cm = sx/mt_c`; `com = ref + cm`; `rg2 = rg2 + (MASS[k]·((dd_x·dd_x
+ dd_y·dd_y) + dd_z·dd_z))` with `dd = d − cm`; `rg = f64.sqrt(rg2/mt_c)`; `pos` as above of `com`; `size = (f32(rg), f32(rg), f32(rg))`;
`aux = (f32(g), 0, 0)`; `rgba = (255, 255, 255, 255)`; `tag = 1 + m`; `flags = 1 | coarse << 1 | 4`. Angle, detail, variant zero.
At most 576 records.

## 8. The referee (`holon-kernel-ref`)

`src/water5.rs`: `Mirror`, this SPEC in Rust, `std` `sqrt` only; `examples/pin5.rs` writes `src/9a_table5.wat` and `pins5.json`;
`tests/kernel5_ref.rs` holds M0: (a) `export_water_slab`'s statements (`WaterMd::lattice(seed)`, the three stages, the swap,
`to_text`) reprint lines 2 to 145 of `data/water_slab.txt` byte for byte, and line 1 byte for byte except the one token `export_water.rs` (the file) against `export_water_slab.rs` (the exporter, `export_water_slab.rs:32`), the `T 301.4 K` field included; (b) both tests of `tests/tip3p.rs` pass; (c) `Mirror` equals `WaterMd`
by bits (`r`, `v`, `epot`) after every step of `quench5` and of the 2 500-step NVE run, and `ekin`; (d) `Mirror`'s rows for
SCENE0 equal `WaterMd::lattice`'s state, SCENE1's equal `from_text`'s; (e) list completeness and the wall energy are zero at
every force pass; (f) no printed value is a decimal tie.

## 9. The scripts (`gate5.mjs` and `pin5.rs` run the same)

- **quench5**: `m_boot`; `m_init(0, fnv0)`; `m_run(0.0005, 0.01, 6000)`; `m_run(0.001, 0.1, 5000)`; `m_run(0.0025, 0.5, 8000)`;
  `m_swap_top`. Pinned after every 1 000 steps: state digest, `ekin`, `epot`, temperature. At the end: for each of the 144 molecules
  `m_rigid` (15 f64), then `m_temp`, `m_side`. The gate formats them as Rust's `{:.6}` (the exact decimal expansion, ties to even;
  the header `{:.4}` and `{:.1}`), emits line 1 from the exporter's format string with the file's token `export_water.rs` (a string constant in the gate, declared there, not in CONST5), and compares with `data/water_slab.txt` line for line.
- **slab5(0)** (the record's NVE test): `m_boot`; `m_init(1, fnv1)`; `m_set_bath(0, 300.0, 0.5)`; 2 500 × `m_advance(1)`;
  pinned after every step: `ekin`, `epot`, `etest`, `elf`; every 50 steps the state digest. At the end `m_wander`, `m_mom_peak`,
  `m_mom_bound`, and the two O-H distances of every molecule (the gate's, from R5).
- **slab5(1)** (the bath test): `m_init(1, fnv1)`; 2 000 × `m_advance(1)` with the default bath; pinned as above. The gate reads R5 every 20
  steps and forms the oxygen-oxygen histogram and the hydrogen-bond count exactly as `tests/tip3p.rs` does.
- **framed5**: `m_init(1, fnv1)`; `m_set_bath(0, …)`; unframed 16 × `m_frame(1)`, snapshot R5; `m_init(1, fnv1)`;
  `m_set_frame(0.5·side, 0.5·side, cz, 0.25·side)` with `cz` the f64 mean of the 144 oxygen `z` (left to right, divided by 144.0);
  16 × `m_frame(1)`. Pinned after every frame: state digest, `ekin`, `epot`, `work`, `elf`, `wander`, `fine`, `skip`,
  `transitions`, `refusals`, `across`, `live`, `maxdeg`, marks digest and count. At the end: the ledger bytes, `asum`, `bsum`.
- **wall5** (scene 3, the WALL kind, default table): `m_boot`; `m_init(3, 0)`; `m_set_bath(0, 300.0, 0.5)` (the bath off, as `slab5(0)`: the wall is read alone); 8 × `m_advance(1)`. Scene 3: two molecules built as scene 2's, `cv = om = 0.0`,
  oxygens at `(3.0, 3.0, 12.4)` and `(12.0, 12.0, −11.2)` (their centres of mass at `z = 12.4 + 0.0654` and `−11.2 + 0.0654`, past the ceiling 12.0 and the
  floor −10.815491 by 0.465 and 0.319 Å; the pair is 15 Å apart, outside `R_MOL`), `side` as scene 2. Pinned after every step: state digest,
  `epot`, `ekin`, the z momentum. The gate reads the initial `epot` two ways: (i) bit-equal to `0.5·K_WALL·δ²` summed over the two molecules, `δ = z_com − ceil` or `floor − z_com`, formed with §3's operation order from the kernel's own `m_init` centre of mass (the SHAKE-projected sites); (ii) against the same from the declared positions to a derived edge: each δ carries at most `4·2^-52·|z|` absolute error (the centre of mass moves by a few ulp of `|z| ≤ 12.4` under the projection), so `δ²` carries at most `2·(4·2^-52·12.4)/δ_min` relative, `δ_min = 0.319`: 3.4e-14, which the gate states as `2^-44`. The two molecules are pushed back (z velocity negative on the first, positive on the second).
- **wall5b** (scene 3 under the rewritten table, certifying the wall row's read): the gate re-instantiates the module, writes `rows5`'s rewritten table (`K_WALL = 30.0`) into CONST5, then `m_boot`; `m_init(3, 0)`; `m_set_bath(0, 300.0, 0.5)`; 8 × `m_advance(1)`; pinned like `wall5`, the initial `epot` read as in `wall5` with `K_WALL = 30.0`.
**The gate re-instantiates the module (a fresh instance, CONST5 as `pin5.rs` wrote it) before every script**, and before `wall5b` and `rows5` rewrites CONST5 it does so again afterwards, so no rewritten table persists into `fence5` or any later script.
- **rows5** (referee-only: no banked record uses another row): `m_init(1, fnv1)` under a rewritten table written by the gate into CONST5 before `m_init`: O charge `−0.8`, H charge `0.4`; LJ `σ = 3.0`, `ε = 0.7`; both cutoffs `5.5` with `x6`, `x12` regenerated by the referee as `(σ/RC)^6`, `^12` the way `forces` takes them; `K_WALL = 30.0` (written, read only by `wall5b`); BATH `T0 = 280.0`, `τ = 0.3` (so every read of a §1B field has a distinguishing run in `rows5` or `wall5b`); the scene digest check is passed with the scene's own digest (the tables are not part of it). 64 × `m_advance(1)`, the bath on as the row says; pinned like `slab5(0)`. The kernel equals `Mirror` with the same rows by bits after every step; `WaterMd` cannot referee it (its constants are consts). It certifies the loop's reads of charge, the LJ and COULOMB_SF rows and the bath row (the slab never presses a wall, so the wall row's read is certified by `wall5b`, not by `rows5`), and nothing about mass, constraints or site count (§10).
- **fence5**: `m_boot`; `m_init(4, 0)`; `m_init(1, fnv1 ^ 1)`; `m_init(2, 0)`; `m_set_frame(7.2, 9.0, 0.0, 0.2)`; `m_frame(1)`;
  `m_set_frame(7.2, 9.0, 0.0, 1.9)`; `m_frame(2)`; `m_frame(1)`; `m_set_frame(7.2, 18.3, 0.0, 1.0)`; `m_frame(1)`;
  `m_set_frame(7.2, 9.0, 0.0, 1.9)`; `m_frame(1)`; `m_set_frame(0.0, 0.0, 0.0, +∞)`; `m_frame(1)`. Pinned after every call
  that returns: `m_n`, `m_live`, `m_init_refusals`, `m_refusals`, `m_across`, `m_fine`, `m_skip`, `m_transitions`, `ledger_count`,
  state and marks digests. At the end the ledger.

## 10. S5b: what it adds to this contract (no S5a pin or base changes)

S5b lands after S5a is green (§15.5 of the stake). It adds, in this order, each with its own gate rows and plants:

1. **MOLTYPE5** at CONST5 `+704`, 4 rows of 160 bytes: `nsites` i32 @0 (at most 4), `ncons` i32 @4, `flags` i32 @8, `species[4]` i32 @16, `mass[4]` f64 @32, `mass_total` f64 @64 (the sum in site order from 0.0), constraint `c` (0..5) at `72 + 16c`: `a` i32, `b` i32, `d` f64. Row 0 is water as §3 writes it (`mass_total = (15.9994 + 1.008) + 1.008`, constraints `(0,1,OH)`, `(0,2,OH)`, `(1,2,hh)`); row 1 is a diatomic (`nsites = 2`, `ncons = 1`, masses 20.0 and 4.0, `d = 1.2`, species 0 and 1) used only by scene 5. The molecule's type lives in `MTYPE5`, i32 per molecule, 144 × 4 = 0x240 bytes at 0x1E8F400 (end 0x1E8F640, inside page 488), a new region: no S5a base moves. `$m_shake`, `$m_step`'s kick and drift, `$m_forces`' wall centre of mass, `$m_ekin`, `$m_rigid`, the marks and the element's `mt_c` read `mass`, `nsites`, `ncons` and the constraints from the row. `R_MOL = RC + 2.0·ext`, `ext` the largest constraint `d` among those containing site 0 of any row used; `m_init` refuses a type whose site-0 extent is not the maximum over its sites. Water's results are bit-unchanged (gate: S5a's pins re-run).
2. **Scene 4, the kinds together.** Scene 2's two molecules with the ceiling at `0.3`: the first molecule's centre of mass is past it, bath off, the frame set so the element is handed up while the wall pushes. Staked reading: `epot5`'s wall part nonzero while coarse; the ledger closed; the element's momentum changed by exactly the pushed impulse (the push enters the element's `F` sum, so it moves at `push/mt_c`); the bath term absent from the ledger under a frame. Plants: the wall force left out of the element's kick sum; the bath left on under a frame.
3. **Scene 5, `rows5` with the diatomic added**, so `nsites`, `ncons`, the masses and `d` each have a distinguishing run.
4. **The allocator** (moved here from S5a, code and script, with the export `m_set_focus(cx, cy, cz)`: stores `fcx, fcy, fcz` and changes nothing else; its only reader is `m_alloc`), with its gate M8 against `holon_draw::alloc`, and M5, M5b (stake §15.5):

**`m_alloc(kind i32, budget i64) → i32`** (mode 2 inputs; the referee's `Ring` and `Bits`, `holon-draw/src/alloc.rs`, `Ring` from line 109, `Bits` to about 136).
Candidates: every composite by its lowest member ascending: `first`; `g` = members; the centre of mass as in §7 (about its
first member's oxygen, minimum image in x and y), `d = com − (fcx, fcy, fcz)` with the x and y minimum image
`d = d − (L·$m_round(d/L))`, `dist = f64.sqrt((dx·dx + dy·dy) + dz·dz)`; `work = 3·g`, `read = 1`. Order, by selection sort over a
total order: kind 0 (Ring): `dist` ascending, then index; kind 1 (Bits): `a` before `b` iff `read_a·work_b > read_b·work_a`, else
`dist`, else index. `left = budget`; Ring: in order, `work <= left` ? take, `left −= work` : STOP; Bits: the same but a composite that
does not fit is passed over. `take`; every member's `afine ← take`. Returns the composites taken. `m_use_alloc()`: `framed5 ← 1`,
`mode5 ← 2`, `bath_on5 ← 0`.

- **alloc5**: `m_init(1, fnv1)`; `m_set_bath(0, 300.0, 0.5)`; `m_set_focus(0.5·side, 0.5·side, cz)`; `m_frame(1)` (unframed:
  every composite is one molecule); for kind 0 and 1 and `budget = 72·j`, `j = 1..6`: `m_alloc`'s return and a digest of the
  144 `afine` bytes; then `m_frame(2)` (elements are born at the third close) and the same twelve calls. Pinned: every return, every
  digest, `m_live` after each `m_frame`.


## Amendment 1, before the first S5 run (2026-12-02)

Written after both writers finished and before either file was assembled, compiled or run. Each
item is a place where the contract above was silent or wrong; the two writers were blind to each
other, and where they chose differently the reading here binds and the code moves to it.

1. **§2, a scratch region.** `$SCR5` at `0x1E8F800`, 144 bytes (the per-pair `fi` and `fj`,
   nine f64 each), inside page 488, after MARKS5's end `0x1E8F200` and S5b's MTYPE5
   (`0x1E8F400` to `0x1E8F640`). It carries no state across a call. Gate M9's disjointness row
   includes it.
2. **§2, "each base is the previous region's end rounded up"** does not hold for R5 (SCENE1 ends
   at `0x1E6A400`, R5 is at `0x1E70000`). The table's bases bind; the sentence is struck.
3. **§3, `$m_ekmean`** reads `Σ_s ((0.5·MASS[k])·((sx + sy) + sz))/ACCEL` with
   `sx = ((vb_x + v_x)/2.0)²` and its like, as `tests/tip3p.rs:15`.
4. **§8 (a)** compares lines 2 to 146 of `data/water_slab.txt` (the header and the 144 rows).
5. **§1B, term rows.** A row whose kind is not 1 to 4 is ignored, not refused; lookup takes the
   first row of a kind.
6. **§5, births at a close** read the `ins` stored by the last refresh; nothing is recomputed.
7. **§6, before a scene is loaded** `m_advance` and `m_run` take no step and `m_temp` returns
   `0.0`. `m_e_kin` returns the live `$m_ekin`.
8. **§3, `m_swap_top`:** among equal values the later site wins (`>=`).

## Amendment 2, before the first S5 run (2026-12-21)

Written before any S5 fragment, referee file, pin or gate exists in a ref reachable here. The
files of Amendment 1's two writers are in none: this clone's one bank ref
(`refs/bank/2026-12-21/worktree-water-cube-relational-kernel`, `b4e90acf`) holds no S5 file,
origin's 45 bank refs are all dated 2026-12-18 and none is `scaffold/s5`'s, origin's
`scaffold/s5` is `65e35171`, and no S5 writer file is on this machine under the repository's
parent directory. This build writes from the contract. `CAMPAIGNS.md:1833`, which puts
`scaffold/s5`'s work in progress in the bank refs, changes in the batch that changes the
campaign's state (`CLAUDE.md`, "Banking"). Read at `a1e2dd82`; `engine/`, `CLAUDE.md`,
`CAMPAIGNS.md` and `standard/` are the same at `aca0c750`, `a1e2dd82` and `d7727bf5`. Seen before
it: the fork base's digest (item 1), S0's to S4's gates and plants on the fork base (item 2), the
exporter's reprint of the record (item 3), and arithmetic on the contract's scenes (item 7).
Nothing of S5 has run. Each item is a place where the contract above is silent, contradicts
itself, or names what the tree does not hold; the reading here binds, and no base, offset,
identifier, export or operation order of §1 to §9 changes. Item 7 is owed the research lead's
ruling.

1. **The module (§1 to §9, gate M9).** S5a is built as its own module,
   `engine/kernel/kernel_s5.wasm`, from `engine/kernel/src_s5/` by `engine/kernel/build_s5.sh`,
   which calls `build.sh src_s5 kernel_s5.wasm` with both arguments (`build.sh:9` defaults the
   output to `engine/kernel/kernel.wasm`, so a call with one argument overwrites the committed
   kernel). `src_s5/` holds the sixteen files of `engine/kernel/src/` at `65e35171`, byte for
   byte (S0 to S4 on pages 0 to 485, and `(memory (export "memory") 489 489)` from the page-check
   amendment `4b735994`), with S5's globals appended at the end of `src_s5/00_memory.wat`
   (item 2), then `src_s5/99_water5.wat` and `src_s5/9a_table5.wat` (written by
   `examples/pin5.rs`). The contract's paths read so: `src/99_water5.wat` (line 4) and
   `src/9a_table5.wat` (lines 13 and 239) are `src_s5/99_water5.wat` and `src_s5/9a_table5.wat`;
   `00_memory.wat` (line 76) is `src_s5/00_memory.wat`; "the joined kernel" (line 74, and gate M9
   at `SCAFFOLD.md:521`) is `kernel_s5.wasm`; every crate path (`holon-render/src/tip3p.rs`,
   `holon-kernel-ref`'s `src/water5.rs`) stays as written. Why: `src/00_memory.wat:64` at
   `a1e2dd82` reads `(memory (export "memory") 1786 1786)`, with S1R's header at `0x1E90000`,
   directly above S5's last region (`SPEC_S1R.md:52`); the merge `b6bc48ad` kept main's page
   layout and left the 489-page `00_memory.wat`, gates, `plants4.mjs` and pins on `scaffold/s5`;
   and `a1e2dd82`'s `src/` differs from `65e35171`'s in twelve of the sixteen files, in code in
   `00_memory.wat`, `60_walk3.wat` and `70_acuity3.wat`, which reads `$V3P_BITS` from a later
   tier's `62_table3p.wat`, so those sixteen files do not assemble alone. This forks the S0 to S4
   kernel and not the latest certified lanes kernel that `CLAUDE.md` ("Kernel and referee")
   names, the S1X family (`LANDING_INVENTORY.md:36-39`): the contract forces it (M9 reads
   `489 489`, and §2 puts S5 on pages 486 to 488), and a tier rebuilt from a fork of its own as
   its own module has precedent in `kernel_h5.wasm` and `kernel_h5e.wasm`, both from
   `src_fork499/` (`LANDING_INVENTORY.md:214-215`). `kernel_s5.wasm` joins later by digest as its
   own module and needs nothing from `kernel.wasm`'s pages. `kernel.wasm` at `a1e2dd82` holds
   nothing in `[0x1E60000, 0x1E90000)`; `LANDING_INVENTORY.md`'s page map (`:32-43`) starts at
   page 497 and records neither S5's pages 486 to 488 nor S1R's from 489, so S5's pages are
   written into that map in a commit of its own. Seen: `65e35171`'s sixteen files built by
   `build.sh` with wasm-tools 1.264.0 give 105,253 bytes, sha256
   `63b2e2fd0bae39730cf0bd20db5be8b672f042e4cd9e9fd15b27a6ee206baaae`, 0 imports,
   `(memory 489 489)`, valid under `build.sh`'s flags: the `kernel.wasm` committed at `65e35171`
   (the `kernel.wasm` line of its `pins2.sha256`, `pins3.sha256` and `pins4.sha256`). In it the
   highest data end is `0x1E34840`, the highest region global is `$MARKS4` at `0x1E54000`, no
   `i32.const` lies in `[0x1E60000, 0x1E90000)`, none of its 84 exports starts `m_`, and none of
   item 2's names exists.
2. **Gate M9 on `kernel_s5.wasm`.** The block appended to `src_s5/00_memory.wat`, after the
   file's last line, holds only `(global $NAME i32 (i32.const …))` lines and `;;` comments, with
   these names and values: `$HEAD0` 0 (`WAT_STYLE.md` A3); `$CONST5` `0x1E60000`, `$SPECIES5`
   `0x1E60040`, `$TERM5` `0x1E600C0`, `$SCENE0` `0x1E61000`, `$SCENE1` `0x1E66000`, `$R5`
   `0x1E70000`, `$V5` `0x1E73000`, `$F5` `0x1E76000`, `$RELV5` `0x1E79000`, `$MOL5` `0x1E7C000`,
   `$ELEM5` `0x1E7E000`, `$VB5` `0x1E7F000`, `$CAND5` `0x1E82000`, `$ORDER5` `0x1E84000`, `$ROW5`
   `0x1E85000`, `$DEG5` `0x1E86000`, `$MARKS5` `0x1E87000` (§1B and §2); and `$SCR5` `0x1E8F800`
   (Amendment 1 item 1). The kernel author and the gates author write at the same time from this
   contract, so these names bind both. The block contains no `(memory `, in code or in a comment,
   so `(memory (export "memory") 489 489)`, which `plants4.mjs:54` edits and needs exactly once
   (`plants4.mjs:63-64`), occurs once in the file. **M9 reads:** no imports; 489 pages before and
   after every script; each name above, read from the built module, equal to its value, and then
   every region of S0 to S5, `$SCR5` included, pairwise disjoint and inside `0x1E90000`, with
   §2's referee row kept as well (a base moved to another free place passes disjointness and
   fails the equality); the validator flags of `build.sh`; the fork base: the fifteen files of
   `src_s5/` other than `00_memory.wat` equal to `65e35171`'s byte for byte, and
   `src_s5/00_memory.wat` equal to `65e35171`'s over that file's length, which also holds the
   declared `489 489` (S0's to S4's page checks read `buffer.byteLength`, as `gate4.mjs:67` and
   `:369-370` at `65e35171` do, never the declared maximum); and S0's to S4's gates and plants
   green on `kernel_s5.wasm` and convicting their plants on its planted copies, each gate in its
   own process and so on a fresh module instance. Those gates and plants are as committed at
   `65e35171` (`gate.mjs`, `gate2.mjs`, `gate3.mjs`, `gate3n.mjs`, `gate4.mjs`, `plants.sh`,
   `plants2.mjs`, `plants3.mjs`, `plants3n.mjs`, `plants4.mjs`, `pins2.json` to `pins4.json`),
   and are `a1e2dd82`'s but for the six page lines §2 names; the page-check amendment §2 calls
   for is `4b735994` and is not made again. `pins.json` is in no commit
   (`engine/kernel/.gitignore:2` ignores it): it is the file `examples/pin.rs:114-115` writes,
   checked against the `pins.json` line of `pins.sha256` at `65e35171`,
   `bf71fa38ee54a09e27998a794ab62bde266299f1c7e9a4c77e63c88d0909aa7c`. That file's `kernel.wasm`
   line (`e8d220ed…`) is stale (`LANDING_INVENTORY.md:24`) and is not read, and no `pins*.sha256`
   kernel line applies to `kernel_s5.wasm`. Seen, on the fork base of item 1 with those files and
   with `pins.json` written by `65e35171`'s `examples/pin.rs` (its sha256 the `pins.sha256`
   line), each gate in its own process, Node 22.23.5, wasm-tools 1.264.0: `gate.mjs` 9/9,
   `gate2.mjs` 8/8, `gate3.mjs` 9/9, `gate3n.mjs` 7/7, `gate4.mjs` 8/8; `plants.sh` 10 of 10 red
   as named, `plants2.mjs` 9/9, `plants3.mjs` 11/11, `plants3n.mjs` 8/8, `plants4.mjs` 15/15.
   `4b735994` recorded the gates and S4's plants at 489 pages; S0's to S3's plants at 489 pages
   are recorded here first, so an M9 red on `kernel_s5.wasm` is read against a green fork base.
3. **§8 (a) and M0's two runs.** M0 is read from a release and a debug run of each of its
   commands, `cargo test --release` and `cargo test`, of `-p holon-kernel-ref --test kernel5_ref`
   (M0 (a), (c) to (f)) and of `-p holon-render --test tip3p` (M0 (b)); `SCAFFOLD.md:510` names
   the debug run only. M0 (a) is read in the release run only, the profile the exporter names
   (`examples/export_water_slab.rs:6`); M0 (b) to (f) are read in both. A difference under debug
   alone in M0 (c) is branch (b)'s, never branch (a)'s. Once branch (b) fires, M0 (c) under debug
   compares `Mirror` on the release constants with a debug `WaterMd`; how M0 is then read is
   named by branch (b)'s own amendment, not here. `pin5` writes CONST5 under `--release`, §1's
   "the build that produced the record". M0 (a) compares lines 2 to 146 (Amendment 1 item 4), and
   `SCAFFOLD.md`'s M0 row and branch (a), which say "lines 2 to 145", read the same. Seen: the
   exporter's statements at `aca0c750` (`tip3p.rs`, the exporter and the record unchanged since
   `d57e4bc1`), built `--release` by rustc 1.95.0 (`engine/rust-toolchain.toml`) on x86-64 Linux
   with glibc 2.39, reprint lines 2 to 146 byte for byte, and line 1 byte for byte with the one
   token exchanged (one occurrence; 21,180 bytes against the record's 21,175); with the token
   restored the file's sha256 is the record's,
   `8cc0b4686c312b3f76d78b68add9168aa70abd6f102a64ccb32c5a1b0f19376f`. That run is the exporter's
   and not M0 (a), which `tests/kernel5_ref.rs` holds; branch (a) is read when M0 runs.
4. **§1 and §8 (d), the force array.** §1's assertion (`WaterMd::lattice`'s `r`, `v`, `f`, `epot`
   by bits) and M0 (d) stand as written. `WaterMd`'s field `f` is private (`tip3p.rs:69`) and no
   public function of `tip3p.rs` returns it; it was so when §1 was written (`tip3p.rs` last
   changed at `d57e4bc1`, an ancestor of the stake `a148983e`). The referee reads it through one
   read-only accessor, `pub fn site_forces(&self) -> &[[f64; 3]]` returning `&self.f`, in an
   `impl WaterMd` block appended after the file's last line (`tip3p.rs:501`) and committed alone
   before any S5 file. That moves no line the contract cites, and nothing pins `tip3p.rs` by
   digest (`standard/registry/ladder.water.json:14` names it, with no hash); M0 (a) and (b) run
   on the tree that holds it. `pins5.json` also carries the FNV-1a 64 of `F5` `[0, 72·n)` after
   every `m_init` that returns 1 and after the last call of every script, and gate M1 compares
   the kernel's with it. That pin adds to M1, the link between the kernel and `Mirror`; it
   replaces nothing in M0 (d), the link between `Mirror` and `WaterMd`.
5. **§9, the rewritten tables.** The referee writes them and the gate computes none of their
   values: `pins5.json` carries, as bytes, CONST5 `[64, 704)` (SPECIES5 and TERM5) of `rows5`'s
   rewritten table, which `wall5b` also uses, and of M2's three refused tables (the COULOMB_SF
   `p1` and LJ_SF `p2` differing; two COULOMB_SF rows; no BATH row). The gate writes those 640
   bytes into a fresh instance's CONST5 before `m_init` and writes nothing else into the tables.
   `rows5`'s `x6`, `x12` (`σ = 3.0`, `RC = 5.5`) are formed as `tip3p.rs:308` forms its own,
   `powi` on constant operands, in the `--release` build that writes CONST5. `rows5` pins the
   state digest after every step, as §9's "by bits after every step" asks.
6. **§9, the call sequences and the reads with no getter.** M1 compares after every call, so the
   calls bind `pin5.rs` and `gate5.mjs` alike. `quench5`'s "after every 1 000 steps" is
   `m_run(dt, tau, 1000)` called 6, 5 and 8 times with `(0.0005, 0.01)`, `(0.001, 0.1)` and
   `(0.0025, 0.5)`, pinned after each call; each call sets the bath to the same values, so the
   arithmetic is that of §9's three calls. `framed5`'s `m_set_bath(0, …)` is
   `m_set_bath(0, 300.0, 0.5)`, and its `cz` is formed from R5 after the second `m_init`: the 144
   oxygen `z` summed from 0.0 in ascending molecule order, then divided by 144.0. Values §6 gives
   no getter are read from memory: `floor5` and `ceil5` (`quench5`'s line 2) at header bytes 656
   and 664, `asum5` and `bsum5` at 896 and 904, the ledger's rows at `$LEDGER = 0x10000` (32
   bytes a row, `SPEC.md` §3) and `ledger_count` at byte 60. The referee's completeness assertion
   (line 85) is held by a shadow list inside `Mirror` kept by `WaterMd`'s own rule
   (`tip3p.rs:246-258`, `:299-302`): listed after init's SHAKE; relisted at a force pass when
   some oxygen's squared displacement since the listing exceeds `(0.5·SKIN)²`, `SKIN = 1.6`
   (`tip3p.rs:42`); holding the pairs `i < j` whose oxygens lie inside `R_MOL + SKIN` by the
   minimum image, `R_MOL` as §1B forms it. On the three `WaterMd` runs it is also read against
   `WaterMd::pair_list()` (`tip3p.rs:261`).
7. **`SCAFFOLD.md` §15.4's plant lists against its gate rows; the research lead's ruling is
   owed.** The rule (`SCAFFOLD.md:525`) is that each plant turns its first-named gate red and no
   gate outside its list. The gate rows turn gates red that the lists leave out: M1 reads every
   pinned value of the eight scripts (`:515`), `wall5b` and `rows5` among them, and the marks
   digests of `framed5` and `fence5` (§9); M11 reads `wall5b` and `rows5` by bits after every
   step (`:522`), and `rows5` pins `epot` at every step (§9). The reds outside each list:
   - M11, as `rows5` runs the planted code: `$m_round` as `f64.trunc` (`:529`), SHAKE's stop at
     `1e-9` (`:530`), SHAKE's second correction over `MASS[a]` (`:531`), SCENE1's row 143
     (`:533`: `rows5`'s `m_init(1, fnv1)` is refused), Coulomb's `1.0/RC` dropped (`:534`: `epot`
     alone changes), `flj_c` from `x6` alone (`:535`) and the kick `f·(a·dt)` (`:542`); and the
     bath's `lambda` (`:537`) when one of `rows5`'s 64 steps rounds differently, at one step in
     514 over its temperatures (f64 arithmetic in Node at `dt/τ = 0.0025/0.3` on a uniform grid
     of 2,000,000 temperatures from 280 to 305 K).
   - M1, as `rows5`, `wall5b` or the marks digests carry the plant: `SIGMA`, `EPSILON` and `T0`
     from their literals (`:539-540`), `K_WALL` from 40.0 (`:541`), the DECLARED bit cleared
     (`:559`; S4's matching plant lists its bits gate, `:432`).
   - M6: the cell edge `L/4.0` (`:545`: the fence's oxygens at x = 7.2 and 11.6 fall in `ix` 1
     and 2, so its element is never born); the layer posting every step (`:558`: `fence5`'s 56
     framed steps post more than the four rows M6 reads); the H charge read from the O row
     (`:538`), by arithmetic: the fence pair's shifted-force Coulomb on B along x is
     264.27 kJ/mol/Å against the contract's 4.55, and rigid translation at `dt = 0.0025` ps
     carries A to x = 5.580 Å and B to 13.220 Å in the 24 steps before the third close, out of
     the cell `[6.2103, 12.4207)` (7.154 and 11.646 with the contract's charges; `Math.sin`,
     rotation left out: a scale, not a pin).
   - M4 for the same plant (`:538`), by arithmetic: on `data/water_slab.txt`'s sites the pair
     energy goes from −4,463.5 to +366,945 kJ/mol, 2,579 kJ/mol a molecule against
     `3·K_B·T` = 7.48 kJ/mol at 300 K, so `slab5(1)`'s mean temperature is not within 8 K of 300
     (`Math.sqrt`, the file's sites before SHAKE: a scale).
   - M3 and M11 for `MOL5` placed over `VB5` (`:562`), and M4, M6 and M7 read its runs with a
     wrong kick: §3's step writes `VB5 ← V5` and its kick reads `coarse` in every step
     (lines 124 and 125), so from the first step every script's kick reads velocity bytes as
     coarse flags, nonzero from the start in `quench5` and `rows5`.
   - Plant `:549` (member `i`'s `RELV` on member `g − 1 − i`'s sites) leaves its first-named gate
     M6 green: the sites that trade `RELV` have equal masses and share the element's velocity, so
     `q2 = −q1` to rounding, and every count M6 reads is unchanged: by arithmetic the trade turns
     A's and B's parting, 1.906 Å/ps each, into a closing and moves each oxygen's x by at most
     0.151 Å over the 16 steps after it, against at least 0.646 Å to a face of the cell and
     1.019 Å to a face of the frame's box (shifted-force Coulomb alone, rigid translation,
     `Math.sin`: a scale). M1 sees it.

   `plants5.mjs` is written after the research lead rules, in a commit of its own, whether each
   list gains the gates above or the rule changes, and which gate `:549` names first.

## Amendment 3, the research lead's ruling on the plant lists (2026-12-21)

The research lead ruled on Amendment 2 item 7: **each list gains the gates its own gate rows turn
red, and the rule stands.** A plant turns its first-named gate red and no gate outside its list.
Plant `:549` names M1 first.

What was already seen when this was written: `plants5.mjs` had been written and run once before
the ruling, on the staked lists (`s5_runs/plants5_run1.log`, with `pins5.json` absent and the
control red on M1, M2, M4, M9 and M11: 1 of 35 caught), and `s5_runs/plants5_framed5_cmp.log`
shows `framed5` under the `K_WALL` plant equal to the control's in all 32 frames. Neither is a
verdict; the plant runs that count are made with `pins5.json` and the control green.

The lists, superseding `SCAFFOLD.md` §15.4's for `plants5.mjs` (first-named gate first; "may"
entries stay in their lists). Only the rows that change are given; every other row is as staked.

| plant (`SCAFFOLD.md` line) | list |
|---|---|
| `$m_round` as `f64.trunc` (`:529`) | M1; also M3, M4, M11 |
| SHAKE's stop at `1e-9` (`:530`) | M1; also M3, M11 |
| SHAKE's second correction over `MASS[a]` (`:531`) | M1; also M3, M4, M11 |
| SCENE1's row 143 `om_z` (`:533`) | M2; also M1, M4, M11 |
| Coulomb's `1.0/RC` dropped (`:534`) | M1; also M3, M11; M4 may |
| `flj_c` from `x6` alone (`:535`) | M1; also M3, M11 |
| the bath's `lambda` (`:537`) | M1; also M3, M11 |
| the H charge from the O row (`:538`) | M11; also M1, M3, M4, M6 |
| `SIGMA` from its literal (`:539`) | M11; also M1 |
| `EPSILON` from its literal (`:540`) | M11; also M1 |
| `T0` from its literal (`:540`) | M11; also M1 |
| `K_WALL` from its literal (`:541`) | M11; also M1 |
| the kick `f·(a·dt)` (`:542`) | M1; also M3, M11 |
| the cell edge `L/4.0` (`:545`) | M1; also M6; M7 may |
| `RELV` to the mirror member (`:549`) | **M1**; also M6 |
| the layer posts every step (`:558`) | M4; also M1, M6 |
| the DECLARED bit cleared (`:559`) | M7; also M1 |
| `MOL5` over `VB5` (`:562`) | M9; also M1, M3, M4, M6, M7, M11 |

Owed, shown to the research lead before it is written: `SCAFFOLD.md` §15.4's table carrying these
lists. `plants5.mjs` carries them in a commit of its own.

## Amendment 4, the research lead's ruling on the slab's walls (2026-12-21)

The walls are S5a's own: the two harmonic springs in z that hold the 144-molecule slab
(`K_WALL` 40, faces at −10.815491 and 12.0 Å), part of the record's model in `tip3p.rs`. They are
not the 1 km cube's. The research lead ruled that the stake accommodates its target, the record.

What was already seen when this was written (`S5_RESULTS.md`, the independent check): the
record's own code, WaterMd under release, is past a wall at 8,044 of 23,503 force passes
(`quench` 7,328 of 19,001, first after step 347; NVE 351 of 2,501, first after step 838; bath
365 of 2,001); the kernel's runs give the same counts. M0 (a) reprints the record byte for byte,
so the record did not change; the premise "the wall energy is 0.0 at every force pass"
(`SCAFFOLD.md:514`, M0 (e)) and "the slab never presses a wall" (§9) were the stake's, and false
for the record.

1. **M0 (e)** reads: the neighbour list is complete at every force pass of the slab scripts. The
   wall energy is read, not required to vanish: M0 (e) prints the count of force passes past a
   wall in each script, and the kernel's wall energy is held to the referee's bits by M1 and by
   M11's rows. Branch (d) no longer fires on the wall clause.
2. **M4's momentum residual** is the change in total momentum less the walls' impulse,
   `ACCEL·dt·Σ` of the wall forces over the steps, per axis, at most `mom_bound5`. On release
   WaterMd this reads 1.187e-8 (z), −9.49e-9 (x), 1.51e-10 (y) amu Å/ps against a bound of
   2.316137e-5; the walls' impulse in z is −1.815566e3, the whole of the change.
3. §9's sentence "the slab never presses a wall" is withdrawn.

Branch (b) (M0 (c) red under debug only, CONST5 already holding release's bits) is the stake's
first match and stands; its amendment, the check's five fixes and the rulings on plants `:553`,
`:554` and the five plants red outside their lists are owed before `pins5.json`.

## Amendment 5, the research lead's rulings on the remaining plant faults (2026-12-21)

The independent check of the first S5a build (`S5_RESULTS.md`) found two faults in the plants
under Amendment 3. The research lead ruled on both.

1. **Plants `:553` and `:554` and M6** (the research lead left the choice to the session; this is
   the choice made). M6 reads the dir-3 quantities its stake row names (`SCAFFOLD.md:519`): `−U`
   and `+U'` of every dir-3 row of `fence5` and `framed5`, against the pinned ledger by bits. The
   lists stay as staked, M6 first. Already seen: under `:553` `−U` reads 0.0000000000000, under
   `:554` `−U` reads +2.4455984369995 and `+U'` −2.4170721277440, against the stake's −2.4456
   and +2.4171; M4 convicts both as well (4.043407e2 against 4.589199e1 at frame 20 under `:553`).
2. **Five plants turn gates red outside Amendment 3's lists; each list gains them** (the same
   principle as Amendment 3):

| plant (`SCAFFOLD.md` line) | list |
|---|---|
| `$m_round` as `f64.trunc` (`:529`) | M1; also M3, M4, M11, M7 (`framed5` traps) |
| SHAKE's stop at `1e-9` (`:530`) | M1; also M3, M11, M4 (wander 5.170854e1 against 5.100721e1) |
| SHAKE's second correction over `MASS[a]` (`:531`) | M1; also M3, M4, M11, M6, M7 |
| the wall's spring sign reversed (`:536`) | M11; also M1, M3, M4 |
| the H charge from the O row (`:538`) | M11; also M1, M3, M4, M6, M7 |

`plants5.mjs` carries these lists in a commit of its own. Owed before `pins5.json`: branch (b)'s
amendment (debug only; CONST5 already holds release's bits), M6's reading of `−U` and `+U'` in
`gate5.mjs`, `E` pinned so M4's `ledger_count ≤ 2·E` is read, the `site_forces` accessor of
Amendment 2 item 4, SCENE0's rows pinned for M2, and M0 (a) compared by bytes.

## Amendment 6, branch (b): the profile that wrote the record (2026-12-21)

Branch (b) of `SCAFFOLD.md` §15.4 fired at the first run: M0 (a) green, M0 (c) red under debug
only. This is its amendment, committed alone before any pin.

What was already seen when this was written (`S5_RESULTS.md`, `s5_runs/m0_kernel5_ref_release_pt.log`,
`s5_runs/m0_kernel5_ref_debug_pt.log`): under release `Mirror` on CONST5 equals `WaterMd` by bits
after every step of the quench, the NVE run and the bath run. Under debug the build's `powi` gives
`x6` `0x3f9577699dd496bd` and `x12` `0x3f3cccf07412f38e`, 1 and 2 ulp from CONST5's
`0x3f9577699dd496be` and `0x3f3cccf07412f390`; `sinh` and `cosh` are equal in both profiles.
`Mirror` on CONST5 against debug `WaterMd` first differs at quench step 18 (18,297 of 19,000 steps
differ; NVE 2,361 of 2,500 from step 140; bath 1,923 of 2,000 from step 18). `Mirror` on a table
rebuilt with the debug build's own `x6` and `x12` equals debug `WaterMd` at every step of all
three runs. `Mirror` on CONST5, built under debug, regenerates 146 of 146 lines of the record;
debug `WaterMd`'s own record differs from the file at 145 lines (`T 288.1 K`).

1. **The profile.** The release profile wrote `data/water_slab.txt`: rustc 1.95.0 (`59807616e`,
   `engine/rust-toolchain.toml`), x86-64 Linux, glibc 2.39, `cargo run --release`
   (`examples/export_water_slab.rs:6`). CONST5's `sinh`, `cosh`, `x6`, `x12` are that profile's,
   each the correctly rounded value. `pin5 table` under `--release` regenerates
   `src_s5/9a_table5.wat` byte for byte, so no byte of CONST5, of the table's FNV or of
   `kernel_s5.wasm` changes. The debug build's `x6` and `x12` are the `__powidf2` chain
   (`x2·x4` and `x4·(x4·x4)`), which `pins5.json`'s `const5_report` carries as `chain`.
2. **M0 (c) under debug** compares `Mirror` on the table rebuilt with the debug build's own `x6`
   and `x12` (`tip3p.rs:308`'s expressions as that build evaluates them; SCENE0, SCENE1, `sinh`,
   `cosh` and every row as CONST5 holds them) with the debug `WaterMd`: `r`, `v`, `epot`, `ekin`
   by bits after every step of the quench and of the NVE run, the force array of Amendment 2
   item 4, and the swap. That is the stake's reading, "`Mirror` equals `WaterMd` under debug and
   release": the arithmetic of the law is certified under both profiles, and the two constants are
   each profile's own. Under release M0 (c) is read on CONST5, as staked.
3. **M0 (d), (e) and (f) under debug** are read on the same debug lockstep as item 2. The debug
   lockstep of `Mirror` on CONST5 against debug `WaterMd` is printed (first differing step and
   count) and gates nothing.
4. **Kept under both profiles:** `Mirror` on CONST5 regenerates the record's 146 lines
   (`m3_read_on_mirror_regenerates_the_record`). Under debug this is the release constants'
   arithmetic run by a debug build, so it holds the referee's own arithmetic to the record in the
   profile that did not write it.
5. M0 (a) stays a release reading (Amendment 2 item 3). `pin5` runs under `--release` only.

Branch (b) is answered by this amendment; branch (d)'s wall clause by Amendment 4.

## Amendment 7, the gates' readings owed by the independent check (2026-12-21)

Written after the first S5a run and before `pins5.json`. Each item is a reading the stake's gate
rows name and the first `gate5.mjs`, `pin5.rs` or `kernel5_ref.rs` did not take
(`S5_RESULTS.md`, the independent check's fixes 4, 5 and 7, and Amendments 4 and 5). No kernel
line, base, export or operation order changes; `kernel_s5.wasm` keeps its digest `6a762bbe…b375`.

What was already seen when this was written: the first gate run (3 of 8, `pins5.json` absent);
from the kernel's own `framed5` ledger, 76 rows, 38 dir-3 rows at 38 distinct steps and 38 refresh
rows, each one step before its dir-3 row; `fence5`'s `−U` −2.4455984369995 and `+U′`
2.4170721277440; on release `WaterMd`, the NVE run's momentum change less the walls' impulse
1.187e-8 (z), −9.49e-9 (x), 1.51e-10 (y) amu Å/ps against 2.316137e-5. On this session's machine
(rustc 1.95.0 `59807616e`, x86-64 Linux, glibc 2.39) the release M0 run reads as the first: 10
passed, 1 failed (`m0_e`, 8,044 passes past a wall), and `build_s5.sh` gives the same digest.

1. **M4's `E` (§9, `framed5`).** `pins5.json` carries `m4.E`: the number of `framed5` steps at
   whose refresh the transition counter changed, counted by `Mirror` beside the refresh (a count
   of the referee's, no kernel value). The gate reads `ledger_count ≤ 2·E` on the kernel's
   `ledger_count` after `framed5`. M1 holds the kernel's ledger and its per-frame transition
   counter to `Mirror`'s by bits, so `E` is the kernel's as well.
2. **M6's dir-3 quantities (Amendment 5 item 1).** For `fence5` and `framed5` the gate takes every
   row of the kernel's ledger whose `dir` is 3 and compares its quantity, by bits, with the row at
   the same index of the pinned ledger (`fence5_end.ledger`, `framed5.end.ledger`); the count of
   dir-3 rows is compared as well. In `fence5` those rows are `−U` and `+U′`.
3. **M2's SCENE0 rows.** `pins5.json` carries `scene0`, the 17,312 bytes of SCENE0 as the referee
   builds them from `WaterMd::lattice`'s start (M0 (d) holds them to the record's state). The gate
   compares the module's SCENE0 with them: the 32-byte header and each of the 144 rows of 120
   bytes. SCENE1's rows stay read against the record's own parse.
4. **M4's momentum residual (Amendment 4 item 2), as the gate forms it.** In `slab5(0)` the gate
   reads the total momentum `P` from V5 (`Σ MASS[k]·v`, from 0.0, sites ascending, per axis)
   after `m_init` and after the last step, and before every `m_advance(1)` the walls' summed z
   force from R5 (`K_WALL·(floor − z)` for a centre of mass below the floor,
   `−K_WALL·(z − ceil)` above the ceiling, `z` in §3's order, `K_WALL` 40.0 as the record's,
   `floor` and `ceil` from header bytes 656 and 664): the pass a step's kick takes its forces
   from. The residual is `P_end − P_start`, less `ACCEL·DT·Σ` of those 2,500 forces in z, per
   axis; each `|residual|` is at most `m_mom_bound`. `m_mom_peak`, the kernel's largest
   `|P − p0|`, stays pinned by M1 and is printed.
5. **M0 (a) by bytes.** The exporter's text with the one token exchanged equals
   `data/water_slab.txt` byte for byte (21,175 bytes), line endings and the final newline
   included; the count of differing lines is printed beside it.
6. **M0 (c) and (d) read the force array** through `WaterMd::site_forces` (Amendment 2 item 4;
   `tip3p.rs`, `9a14394d`): `f` by bits after each init and after every step. The accessor was
   committed alone, after the first S5 files (`54235f50`) and not before them as Amendment 2
   item 4 has it; it moves no line the contract cites and M0 (a) reprints the record on the tree
   that holds it.
7. **M0 (e)** is read as Amendment 4 item 1 states it: the list complete at every force pass, the
   count of passes past a wall printed for each run, `Mirror`'s count equal to `WaterMd`'s.

`PINS5_SHAPE.md` carries `m4` and `scene0`. `pins5.sha256` holds the digests of `pins5.json`,
`src_s5/9a_table5.wat` and `kernel_s5.wasm`, as `pins4.sha256` does for S4.

## Amendment 8, ten plants red outside their lists on the pinned gates (2026-12-21)

Written after the first plant run with `pins5.json` and the control green, and before the rerun.
It applies the research lead's ruled principle (Amendment 3, and Amendment 5 item 2): each list
gains the gates its own gate rows turn red, and the rule stands. The application is the
session's and is shown to the research lead.

What was already seen when this was written (`s5_runs/plants5_run2.log`): the control 8 of 8;
35 of 35 plants turn their first-named gate red; 25 of 35 turn no gate outside their list; ten
turn M6 or M4 red outside it. Two gate rows cause it, both read for the first time in this run:

- **M6's dir-3 quantities by bits** (Amendment 5 item 1, Amendment 7 item 2). A plant that moves
  `framed5`'s or `fence5`'s trajectory moves the energies its dir-3 rows carry, so M6 goes red
  with M1. Nine plants: under `:529` `framed5` traps and its rows are not read; under `:533`
  `framed5` starts from a refused init and posts no row; under the other seven the first dir-3
  quantity of `framed5` differs from the pin (`:530` `0x40640e502f28af35`, `:534`
  `0xc06435acd83481fb`, `:535` `0x4064096ff590e2bd`, `:542` `0x40640e502eda6de9`, `:544`
  `0x404246f3e7225bee`, `:546` `0x40640e994d8634ed`, `:547` `0x40640e373be84ff0`, against the
  pinned `0x40640e502eda6ee2`).
- **M4's `ledger_count ≤ 2·E`** with `E` the pinned count, 38 (`SCAFFOLD.md` §15.4's M4 row,
  Amendment 7 item 1). A plant that changes how many steps carry a transition changes
  `ledger_count` against the pinned `2·E` = 76: `:535` reads 80 and `:556` reads 112.

The lists, superseding Amendments 3 and 5 for these ten rows (first-named gate first; every other
row stands):

| plant (`SCAFFOLD.md` line) | list |
|---|---|
| `$m_round` as `f64.trunc` (`:529`) | M1; also M3, M4, M11, M7, M6 |
| SHAKE's stop at `1e-9` (`:530`) | M1; also M3, M11, M4, M6 |
| SCENE1's row 143 `om_z` (`:533`) | M2; also M1, M4, M11, M6 |
| Coulomb's `1.0/RC` dropped (`:534`) | M1; also M3, M11, M6; M4 may |
| `flj_c` from `x6` alone (`:535`) | M1; also M3, M11, M4, M6 |
| the kick `f·(a·dt)` (`:542`) | M1; also M3, M11, M6 |
| the cell's `f64.floor` as `f64.trunc` (`:544`) | M1; also M6; M7 may |
| the group kick over the first molecule's mass (`:546`) | M1; also M6; M4 may |
| the element's `dv` from the first member's `F` (`:547`) | M1; also M6; M4 may |
| dwell of 2 (`:556`) | M6; also M1, M4 |

`plants5.mjs` carries these lists in a commit of its own, and the plants are run again on them.

## Amendment 9, the step's speed: the same arithmetic, written the way the fold carries a composite (2026-12-22)

Written before the gates are rerun on the edited source. What was already seen, in a scratch folder outside the
repository: the edited module's `m_state_digest` after `m_init(1, fnv1)` and 3,800 steps of `m_advance`
equals the committed module's (`0x2c4cc8147ff03dd5` on both); its step reads 0.67 to 0.74 ms against the
committed module's 1.19 to 1.25 ms, the best of twelve batches of 300 steps, on a machine whose timings
move by a tenth between runs. No gate and no plant has been run on it.

**The cause stated in `S5_RESULTS.md` is withdrawn.** It said the kernel is slower because it tests all
10,296 pairs and `WaterMd` walks a neighbour list. `Mirror` tests every pair in Rust and takes 0.685 ms
against `WaterMd`'s 0.573, so the list is worth 0.11 ms of a 0.65 ms gap. A profile of the committed module
by function (`node --cpu-prof`, self time): `$m_forces` 36.6 %, `$m_con` 23.4 %, `$m_round` 8.1 %, `$m_step`
8.1 %, `$m_site` 5.6 %, `$m_shake` 4.8 %, `$m_dot` 4.7 %, `$m_applies` 3.5 %. The engine does not inline
these calls, the constraint solver is one chain of divisions a molecule, and every site pair re-reads its rows.

**The research lead's direction (2026-12-22):** the text module is edited by hand, and it uses the ways the
holon folds space to make matter (`OBJECT.md`, "The fold below the atom"). No optimiser is in the build;
`build_s5.sh` is unchanged. Each item below is one of the three folds applied to the step, and none changes
an operation, an operand or an order of §3's arithmetic. The gate is that every pin stands.

1. **Fold III, a composite in its own grain: `$m_travel2`.** `$m_step`'s step 3 takes the molecules two at
   a time, `m` and `m + 1`, `m` even. Each molecule's nine coordinates are read once into locals, moved,
   constrained and written once. `$m_con`'s expressions are written out, in its order, for each of the
   three constraints; `(1.0/MASS[a]) + (1.0/MASS[b])` is formed once a call for the O-H bonds and once for
   the H-H bond, the same bits as at every use. The two molecules' constraints alternate, A's then B's, so
   neither chain of divisions waits on the other. A molecule's sweeps end at its own `worst < 1e-12` or at
   200, and it is not touched after: the sweeps it would run alone. `bsum_step` gains molecule `m`'s three
   terms, then `m + 1`'s, as before. An odd last molecule travels by the old text. `$m_shake` and `$m_con`
   stay for `m_init` and that molecule.
2. **Fold I, the row is read at the seam: the force pass holds what it reads.** §3's "read from the §1B
   rows at each use" is read as "at each force pass". Once a pass: `1.0/RC`, `1.0/rc2`, the two species'
   charges, and for each row of kinds 1 and 2 the four results of `$m_applies(row, sa, sb)`. `qq` is still
   `(COULOMB·charge[sa])·charge[sb]` at each site pair. `$m_site` and `$m_dot` are written out where
   `$m_forces` called them.
3. **Fold II, the far field is free: the nearest image without a division.** With `o` the oxygens'
   separation on x or y: if `|o| < 1.4999·L`, `round(o/L)` is `copysign(1.0, o)` when `|o| >= 0.5·L` and
   `copysign(0.0, o)` otherwise; else it is `$m_round(o/L)` as before. The reason it is the same bits:
   `|o|/L` rounds to under 1.5, so Rust's `round` returns 0 or 1 with `o`'s sign; `0.5·L` is exact;
   division rounds monotonically, so `|o| >= 0.5·L` gives a quotient of at least 0.5; and the double next
   below `0.5·L` divides to at most `0.5 − 2^-54`, which is a double. `shift = L·round(o/L)` is formed as
   before.
4. **The plants whose text moved keep their fault and their lists.** `:529` (`$m_round` as `trunc`) also
   reads item 3's test as `|o| >= L` on both axes, which is `trunc` on the same range. `:530` (the SHAKE
   tolerance) changes all three copies of the constant. `:531` (the second site over the first's mass)
   also changes `$m_travel2`'s O-H updates of the hydrogen. Any other plant that `plants5.mjs --build-only`
   reports as matching nothing or more than once is re-pointed to the same fault in the moved text and
   named in `S5_RESULTS.md`.
5. **The gate.** `gate5.mjs` on the edited module reads every pin of the committed `pins5.json` unchanged,
   on two runs; `pins5.json` and `src_s5/9a_table5.wat` keep their sha256; `kernel_s5.wasm`'s changes and
   is recorded; `gate5_m9.sh` holds; `plants5.mjs` reads 35 of 35 on the lists of Amendment 8. M10 reports
   the step. A pin that moves is a fault of this amendment's code: the edit is reverted, not the pin.
6. **Not claimed.** That the kernel beats its referee: M10 reads it. The regime allows fixed-width `v128`
   (`SCAFFOLD.md` §2) and S5a's M9 validates with it off, with a plant on one `v128` instruction; two site
   pairs a vector is the research lead's to rule, and this amendment adds no `v128` instruction.

## Amendment 10, the research lead's two sideways questions: remainders and repeated operations (2026-12-22)

Written before the gates are rerun on the edited source. The research lead asked two things of Amendment 9's
step: whether a remainder of one operation is useful somewhere else, and whether any operation is clearly
the same as another and folds into it. What was already seen, in the scratch folder: with items 1 to 3
below in the source, `m_state_digest` after `m_init(1, fnv1)` and 3,800 steps is `0x2c4cc8147ff03dd5`, the
committed module's; the step reads 0.652 to 0.683 ms against Amendment 9's 0.655 to 0.665 on the same three
alternating runs. **The folds are exact and they move no time on this engine.** All 35 plants build on the
edited source. No gate and no plant has been run on it.

1. **A remainder used twice: the oxygens' nearest image is the first site pair.** The pair test forms
   `oo = o − shift` and `dot(oo, oo)`. The site pair `(a, b) = (0, 0)` forms `d = (r_i[0] − r_j[0]) − shift`
   and `dot(d, d)`: the same expressions on the same operands. The site pair takes `d` and `r2` from the
   pair test.
2. **One product, three readers.** `k·d` per axis was formed three times a site pair, for `fi`, for `fj`
   and for `asum_step`. It is formed once: `fi` gains it, `fj` loses it, `asum_step` takes its size.
3. **Formed once a pass:** `4.0·EPSILON`, `24.0·EPSILON`, `SIGMA·SIGMA` and `R_MOL·R_MOL`.
4. **Found and left, each named so it is not found again.**
   - `$m_temp` in the bath recomputes `$m_ekin` on the velocities `ekin5` was just formed from: the same
     sum. `$m_ekin` is 1.3 % of the step.
   - `$m_pax` runs three times over V5, one axis a pass: one loop of three sums in the same order gives the
     same bits. 0.5 % of the step.
   - `kb5` at a step's start equals the last `ekin5` whenever no export has touched V5 between; the kernel
     keeps no mark of that, so it is not folded.
   - `x` and `y` of the nearest image, `fi` and `fj`, the three constraints, and molecules A and B of
     `$m_travel2` are each the same operation on two or three lanes. Written as `v128` lanes they halve the
     divisions and square roots a pass; that is Amendment 9 item 6's question and stays the lead's.
5. **The gate** is Amendment 9 item 5's, unchanged: every pin stands, two runs, the plants on the lists of
   Amendment 8, the joined half.

## Amendment 11, the research lead's ruling: fixed-width `v128` lanes in S5's step (2026-12-22)

**The ruling.** Asked whether "SIMD style" meant `v128` in S5's step with M9 and its plant amended to allow
it, the research lead answered: "Yes please do". `SCAFFOLD.md` §2's regime already allows fixed-width
`v128`, a lane being a fixed position in the order, and forbids relaxed SIMD.

Written before the gates are rerun on the edited source. What was already seen, in the scratch folder: with
items 2 to 4 in a copy of the source, `m_state_digest` after `m_init(1, fnv1)` and 3,800 steps is
`0x2c4cc8147ff03dd5`, the committed module's; the step reads 0.561 to 0.575 ms against Amendment 10's 0.657
to 0.677 on alternating runs (item 2 alone 0.602 to 0.606; items 2 and 3, 0.589 to 0.615). Switching parts
off in scratch: the step without any pair passing the molecule test reads 0.28 ms, and with every pair
passing and every site pair refused 0.41 ms, so a pair's bookkeeping costs as much as its arithmetic. No
gate and no plant has been run on it.

1. **M9's regime for S5.** `gate5.mjs` and `build.sh` (for a source folder that holds `99_water5.wat`)
   validate with `--features=-relaxed-simd,-bulk-memory,-threads,-reference-types`: fixed-width SIMD on,
   relaxed SIMD off. The joined kernel S0 to S4 keeps K7's flags. A new plant, `one_relaxed_madd`, puts one
   `f64x2.relaxed_madd` in `$m_travel2`; its list is M9 alone.
2. **`$m_travel2` on two lanes.** Lane 0 is molecule `m`, lane 1 is `m + 1`. Every `f64x2` instruction is
   Amendment 9 item 1's scalar one a lane; `f64x2.max` is `f64.max` a lane; a lane whose `worst < 1e-12`
   sets its bits of a mask and `v128.bitselect` keeps its sites from then on; the sweeps end when both
   lanes are finished or at 200. No lane is reduced into the other.
3. **The two hydrogens of `j` on two lanes.** For site `a` of `i`, when the LJ_SF row does not apply to
   (species of `a`, hydrogen), the site loop takes `b = 0` alone and the site pairs `(a, 1)` and `(a, 2)`
   go as lanes 0 and 1: `d`, `r2`, `inv`, `r`, and the COULOMB_SF row's `e` and `k`, each §3's expression a
   lane. A lane is in unless `r2 >= rc2`. A lane that is out carries `+0.0` for `e` and for `k·d`. Then, in
   the order `b = 1`, `b = 2`: `u`, `epot`, `fi[a]`, `fj[b]` and `asum_step` take the lane's values with
   no branch. That is the same bits because each of those sums starts at `+0.0`, a sum in round-to-nearest
   is `−0.0` only when both terms are, so none is ever `−0.0`, and adding or subtracting `+0.0` then leaves
   every bit. When the row does apply, the site loop runs all three `b` as before.
4. **A pair's bookkeeping.** The pair's scratch `fi`, `fj` is zeroed by nine `v128.store` in place of the
   `$m_zero` call; `F5` gains `fi` and `fj` with x and y as two lanes and z alone; molecule `i`'s oxygen is
   read once for all its pairs.
5. **The plants whose text moved keep their fault and their lists.** `:530` changes both copies of the
   tolerance. `:531` changes `$m_travel2`'s division of the hydrogen's update by the hydrogen's mass to the
   oxygen's, on the two O-H constraints. `:534` drops `1.0/RC` in the lanes as well. Any other plant that
   `--build-only` reports is re-pointed to the same fault and named in `S5_RESULTS.md`.
6. **The gate** is Amendment 9 item 5's: every pin stands on two runs, 36 of 36 plants with the new one,
   the joined half holds. M10 reports the step, and `WaterMd` is timed again on the same day.

**Amendment 11, item 7 (2026-12-22), written after the first run on the lane kernel and before the joined half is
rerun.** What was seen: `gate5.mjs` 8 of 8 on two runs, every line but M10 equal to Amendment 10's run; 36 of 36
plants; and `gate5_m9.sh` red, 5 of 10: the five gates of S0 to S4 exit 0 and their five plant scripts fail to
build. The joined half stages the fork base's own `build.sh`, which validates with SIMD off (S0's K7: "the
SIMD-off validation is build.sh's"), on `src_s5`, which now holds `v128`. That is item 1's ruling met by a
script item 1 did not name, not a fault of the kernel. For S5's module K7's regime is M9's of item 1. So the
joined half, on its staged copies only: (a) the staged `build.sh` validates with item 1's flags; (b) the staged
`plants.sh`'s K7 plant, one `v128` instruction, becomes one relaxed-SIMD instruction, which item 1's flags
reject. Each replacement must match exactly once or the half is red. The fork-base check (the sixteen files
equal, built by the repository's `build.sh` with K7's flags to the fork base's digest) is unchanged.

## Amendment 12, the research lead's word: a clear margin first (2026-12-22)

**The word.** Asked whether parity with the referee ships S5a, the research lead answered: "Get a clear margin
first, unroll the site loop, use lean to theorize the optimal".

Written before any gate or plant is run on the edited source. What was already seen, in the scratch folder, each
on a copy of the source, each with `m_state_digest` after `m_init(1, fnv1)` and 3,800 steps equal to the
committed module's `0x2c4cc8147ff03dd5`, timed alternately with the committed module (0.562 to 0.590 ms):

- The site loop unrolled (the oxygen pair alone, the eight pairs holding a hydrogen as four units of two lanes,
  every sum taking its nine terms in the loop's order): 0.591 to 0.601 ms. Slower. With a unit skipped when
  both its lanes are out: 0.586 to 0.595. Slower.
- A pair with no site pair in leaving the force sums alone, and molecule `i`'s nine sums held for its row:
  0.571 to 0.605 (one run 0.781 on a loaded machine). No gain.
- The committed module with the pair loop removed reads 0.19 to 0.21 ms, and with every pair refused at the
  molecule test 0.29 to 0.33: the 10,296 pair tests cost about 0.10 ms a step, more than any edit above moved.
  On the slab after 2,000 steps 3,437 pairs pass the molecule test and 13,978 site pairs are in, 4.07 a
  passing pair; 1,190 passing pairs hold none.
- The pair test on two lanes (item 1): 0.506 to 0.527 ms. Stepping past two refused pairs at once: no gain
  over item 1.

1. **The pair test on two lanes.** At an even place in row `i` (the first `j`, the third, and so on) the test
   of `j` and of `j + 1` is formed at once, lane 0 for `j` and lane 1 for `j + 1`; for a last `j` alone lane 1
   repeats it and is not read. A lane is Amendment 9 item 3's text operation for operation: `o = r_i − r_j`,
   `sh = L · (copysign(1, o) when |o| >= L/2, else copysign(0, o))`, `oo = o − sh` in x and y, `roo` as the
   same sum of three products. `copysign(1, o)` a lane is `o`'s sign bit joined to `1.0`'s bits where
   `|o| >= L/2` and to `+0.0`'s where not. When either lane's `|ox|` or `|oy|` is not under `1.4999 L`, both
   molecules take the scalar text with `$m_round`, as before. A molecule is taken when its lane's
   `roo >= R_MOL²` is false. The order of pairs, and every operation of a pair that is taken, is unchanged.
2. **The site loop stays as Amendment 11 left it.** The unrolled form is measured slower and is not written
   into the source. This is the research lead's named edit, tried and not kept; the readings are above.
3. **Plant `:529`** gains the same fault a lane: `|o| >= L/2` becomes `|o| >= L` in the two lane expressions.
   Its list is unchanged. No other plant's text moves.
4. **The gate.** Every pin in `pins5.json` unchanged; `gate5.mjs` 8 of 8 on two runs with every line but
   M10's equal to Amendment 11's; 36 of 36 plants; the joined half; M0. `WaterMd` is timed again the same day.
5. **The counting, checked by Lean.** `engine/kernel/S5_STEP_BOUND.lean` (no import; `lean` 4.14.0, the
   project's toolchain) states a cost model, one unit an issue of a division or square root carrying at most
   two evaluations, and proves under it: nine site pairs need five units, and the unrolled schedule has five
   against Amendment 11's six; 144 molecules' travel needs 72 units a constraint, which `$m_travel2` uses; a
   pass tests 10,296 pairs, 5,184 units on two lanes row by row, and no row does better. The model counts
   units, not time. The measurement above is where it fails: the five-unit schedule is the optimum of the
   model and is slower than the six-unit one, because a pair holds 4.07 site pairs in of nine and the loop's
   branch skips the rest. The file proves nothing about floating point; bit-equality is the pins'.

## Amendment 13, S5b before its first build: what §10 leaves unsettled (2026-12-22)

**The word.** Asked "Shall I … build and read S5b (stake 15.5)?", the research lead answered: "Proceed".

Written before any S5b code exists; nothing of S5b has run. What was already seen, all from the record: the
stake's scratch numbers (`SCAFFOLD.md` §15.5); `pins5.json`'s report (the walls press at 0 passes of `rows5`,
`framed5` and `fence5`; `framed5`'s ledger holds 76 rows after 16 frames); `data/water_slab.txt`, read for its
lowest molecules (item 9); S5a's source, referee, gates and plants, read end to end. One estimate was made by
hand, with no run (item 7). The items settle where §10 contradicts a pin, itself or the stake, in the order the
build meets them. Row 2 of item 2, the temperature of item 3, items 6 and 8, `types5b` of item 9, the mode 2
run of item 10 and the last three plants of item 11 add to §10; they are the session's and are shown to the
research lead. The stake's gates, bars and branches stand.

1. **MOLTYPE5 is a region of its own.** §10 item 1 puts it at CONST5 `+704`. `pins5.json`'s `table_fnv` is the
   FNV of all 4,096 bytes of CONST5 and gate M2 reads it, so rows written there change an S5a pin, which §10's
   title and the stake forbid. MOLTYPE5 is at `0x1E8F900`, 4 rows of 168 bytes, end `0x1E8FBA0`, inside page 488
   (free before this: `0x1E8F890` to `0x1E90000`). §10's row of 160 bytes does not hold its six constraints
   (`72 + 16·6 = 168`). The row: `nsites` i32 @0, `ncons` i32 @4, `flags` i32 @8, four zero bytes @12,
   `species[4]` i32 @16, `mass[4]` f64 @32, `mass_total` f64 @64, constraint `c` (0 to 5) at `72 + 16c`: `a` i32,
   `b` i32, `d` f64. Its bytes are a data segment in a second generated fragment, `src_s5/9b_table5b.wat`,
   written by `examples/pin5b.rs`; `9a_table5.wat`, CONST5 and `pins5.json` are byte-unchanged. Like CONST5's
   rows it is a table: `m_boot` and the inits do not clear it, and a gate rewrites it before an init to read a
   row. MTYPE5 (`0x1E8F400`, 576 bytes, §10) is cleared with the regions, so a scene started by `m_init` is all
   type 0. The two bases are the globals `$MTYPE5` and `$MOLTYPE5`, after `$SCR5` in `00_memory.wat`.
2. **The rows.** Row 0, water (§10): `nsites` 3, `ncons` 3, `flags` DECLARED, species `0, 1, 1`, masses
   `15.9994, 1.008, 1.008`, `mass_total = ((0.0 + 15.9994) + 1.008) + 1.008`, constraints `(0, 1, OH)`,
   `(0, 2, OH)`, `(1, 2, hh)` with `hh = (2.0·OH)·sinh` formed by the generator from CONST5's `sinh`, so `d·d`
   has the bits of S5a's `hh·hh`. Row 1, the diatomic (§10): `nsites` 2, `ncons` 1, species `0, 1`, masses
   `20.0, 4.0`, `mass_total` 24.0, constraint `(0, 1, 1.2)`. Row 2, added: `nsites` 3, `ncons` 3, species
   `0, 1, 1`, masses `14.0, 2.0, 3.0`, `mass_total` 19.0, constraints in the order `(0, 2, 1.1)`, `(1, 2, 1.6)`,
   `(0, 1, 1.0)`. Water's two hydrogens and its two O-H bonds are equal and the diatomic has no third site, so
   without row 2 the reads of `mass[2]`, of constraints 1 and 2 and of every `a` and `b` have no distinguishing
   run, and M13 requires one of every read. Rows 1 and 2 are used only by scene 5 and are table rows with no
   banked record. Row 3 is zero. `flags` and `species` are carried and not read: a site's species stays 0 for
   site 0 and 1 otherwise (§3), and the three rows agree with that.
3. **What reads a row.** A molecule's row is `MOLTYPE5 + 168·MTYPE5[m]`. Four accessors, one text each, are the
   only reads of `nsites`, `ncons`, `mass[k]` and a constraint's `(a, b, d)`. §10's list, completed so that a
   type is one law everywhere: `$m_shake` (its `ncons` constraints in the row's order, `d·d`, the two masses);
   the kick (`ACCEL / mass[k]`, `k < nsites`); `$m_forces` (site `a < nsites_i` against `b < nsites_j`; the
   wall's centre of mass and its share, with `mass[k]` and `mass_total`); `$m_ekin`, `$m_ekmean`, the momentum
   and `bsum`; the refresh (`ins` over `nsites` sites, the refusal `0 < ins_c < Σ nsites`, COARSEN's `P` and
   `mt_c`, REFINE); the close's `across5` test; `$m_kick_elem`; the marks (`nsites` site marks a fine molecule,
   the composite's masses); `$m_set_rigid` and `$m_rigid` (for `nsites < 3` the inertia tensor is singular:
   `m_rigid` writes `om = +0.0` and solves nothing); `m_alloc`'s `work = Σ nsites` over the members and mode 2's
   `ins[m] = nsites·afine[m]`, which are §10's `3·g` and `3·afine[m]` on water. A site slot at or above `nsites`
   is never written: it stays `+0.0` in R5, V5 and F5, and the state digest runs over it. `m_swap_top` is the
   record's and reads no row.
   **The temperature.** `m_temp` held water's six degrees of freedom a molecule as a constant. It is
   `(2.0·ekin) / ((K_B·6.0)·(f64(dof)/6.0))`, `dof` the i32 sum over the molecules of `3·nsites − ncons`. With
   six a molecule `f64(6n)/6.0` is `f64(n)` exactly and the bits are S5a's.
   **The lanes.** `$m_travel2` is unchanged and reads no row. Two consecutive molecules travel by it when both
   are type 0 and row 0 is bit-equal to water's constants (`nsites` 3, `ncons` 3, the three masses, the three
   constraints with `OH`, `OH`, `(2.0·OH)·sinh`), tested once a step; every other molecule travels by the
   scalar text with its row's SHAKE. In `$m_forces` the two lanes of `j`'s hydrogens are taken only when
   `nsites_j` is 3. A lane is the scalar text operation for operation (Amendments 9, 11 and 12), so the choice
   moves no bit.
4. **The reach, and the refusals of a type.** §10's "`m_init` refuses a type whose site-0 extent is not the
   maximum over its sites" refuses water as written: its H-H constraint, 1.5139, exceeds its O-H, 0.9572. What
   the pair test needs is that no site is farther from site 0 than `ext`. A type is refused when `nsites` is
   not 1, 2 or 3 (a molecule owns three site slots), when `ncons` is above 6, or when a site `k` from 1 to
   `nsites − 1` is in none of its `ncons` constraints together with site 0. Only the types present in the scene
   are tested. `ext5`, f64 at header 888 (reserved and zero in S5a; no gate or pin reads it), is set at init to
   the largest `d` among the constraints holding site 0, over the types present; `R_MOL = RC + (2.0·ext5)`,
   which on water is `RC + (2.0·OH)` with the same bits. Both inits test the types and set `ext5`.
5. **`m_init_b(scene i32, fnv i64) → i32` starts scenes 4 and 5.** `fence5` and M2 pin `m_init(4, 0)` refused,
   so `m_init` keeps refusing every scene above 3. `m_init_b` refuses every scene but 4 and 5, scene 4 with
   `fnv` not 0, scene 5 with `fnv` not SCENE1's digest, the tables `m_init` refuses, and a type of item 4. A
   refusal adds one to `init_refusals5` and changes nothing else. Otherwise it does what `m_init` does, in
   `m_init`'s order: the clear; the header; the types; the sites; each molecule SHAKEn from its own sites; the
   forces; the rigid velocities; the bath on from the BATH row; `ekin5`, `kb5`, `elf5`, `l0_5`, `p0`; cell and
   `grp` −1.
6. **`m_drain() → i32`** returns `ledger_count` and stores 0 there. A post at 256 rows executes `unreachable`
   and `framed5` holds 76 rows after 16 frames, so M5b's 128 framed frames need the ledger read and emptied
   between frames. `Mirror` clears its ledger at the same calls. No S5a script calls it.
7. **Scene 4.** §10 item 2's two molecules, as scene 2 builds them, both have their centre of mass at
   `z = 0.0656`, which is not past a ceiling at 0.3. Scene 4: `side` and `floor` as scene 2, `ceil = 0.3`, two
   molecules of type 0 built as scene 2's about the oxygens `(7.2, 9.0, 0.6)` and `(11.6, 9.0, 0.0)`,
   `cv = om = 0.0`. The first's centre of mass is at 0.6656, past the ceiling by 0.3656; both oxygens are in
   cell 13. By hand, not a run: the wall's angular rate is `sqrt(K·ACCEL/M) = sqrt(40.0·100.0/18.0154)`, 14.90
   rad/ps, a quarter period of 42.2 steps, so the first molecule is past the ceiling by 0.229 Å at step 24,
   when the element is first coarse, and with the element's mass by 0.182 Å at step 32. The gate reads the push
   at every coarse step; these two numbers are not gates.
   **scene4** (M12): `m_boot`; `m_init_b(4, 0)`; `m_set_frame(9.4, 9.0, 0.5, 4.0)` (every site inside);
   `m_frame(3)` (the element is born at the third close); `m_set_frame(7.2, 18.3, 0.0, 1.0)` (the fence's box
   that holds no site); 8 × `m_advance(1)`; `m_set_frame(9.4, 9.0, 0.5, 4.0)`; `m_frame(1)`. Pinned after every
   call that returns: `fence5`'s record, and `epot`, `ekin`, `work`, `bath_on5`; at the end the ledger and the
   F5 digest.
   **M12's readings.** (i) At each of the eight coarse steps both molecules are coarse, and `m_e_pot` is above
   0.0 and bit-equal to `0.5·K_WALL·δ²` formed in §3's order from the kernel's own sites (`wall5`'s reading
   (i)): the pair is Out at the first of them and skipped at the rest, so the wall is all of `epot5`. (ii) The
   ledger is `(24, 5, 1, 2)`, `(25, 5, 3, 1)`, `(32, 5, 2, 2)`, `(33, 5, 3, 1)` as `(t, tier, dir, price)`;
   `q1 < 0`; `|q1 + q2|` is at most `(smv·(8·(((2·2^-52·x_max)/dt) + (2^-52·v_max))))/ACCEL`, M6's bound with
   one term more: here the element is kicked while coarse, and adding `dv` to a site's velocity rounds by at
   most `2^-53·|v|`, stated as `2^-52·v_max`, with `v_max` the largest velocity component of a site, read with
   `smv` and `x_max` at the two brackets of the coarse steps; `m_work` equals the rows' left-to-right sum by
   bits. (iii) Over the eight coarse steps the change of the total momentum less the wall's impulse
   `(ACCEL·dt)·Σ push`, the push read by the gate from R5 before each step, is at most `m_mom_bound` on each
   axis (M4's reading, Amendment 4 item 2). The element is the whole scene, so this is the element's momentum.
   The bound's two terms are the roundings of the pair sums and of the positions; the kick's own roundings sit
   under the second (`2^-53·m·|v|` a site and step against `2·2^-52·m·|p|_1/dt`, with `|v|·dt` under `|p|_1` by
   three orders in this scene). (iv) `bath_on5` reads 1 after `m_init_b` and 0 after every later call, and
   every ledger row's `dir` is 1, 2 or 3. (v) Counted by hand as M6: `live` 1, `across` 0, `refusals` 0,
   `transitions` 4, `fine` 32 and `skip` 8 pair passes. (vi) Every pinned value equals `Mirror`'s by bits.
8. **horizon5** (M5, M5b). The unframed half: `m_boot`; `m_init(1, fnv1)`; `m_set_bath(0, 300.0, 0.5)`;
   128 × `m_frame(1)`. The framed half, on a fresh instance: `m_boot`; `m_init(1, fnv1)`;
   `m_set_frame(0.5·side, 0.5·side, cz, 0.25·side)`; 128 × (`m_frame(1)`; `m_drain`). The first 16 frames of
   each half are `framed5`'s, and the gate reads their state digests against `pins5.json`'s. R5 is read at the
   start and after every frame. `S` is the molecules with every site inside the frame's box at the start, by
   §5's test. With `o` a molecule's site 0 and `H` a number of frames:
   `fu(H) = sqrt(Σ_S |o_F(m, H) − o_U(m, H)|² / f64(|S|))`, the framed run against the unframed, and
   `uu(H) = sqrt(Σ_S |o_U(m, H) − o_U(m, 0)|² / f64(|S|))`, the unframed run's own displacement; the sums from
   0.0 over `S` ascending, a term `(dx·dx + dy·dy) + dz·dz`; `ratio(H) = fu(H)/uu(H)`. R5 is not reduced into
   the box, so the difference of two readings is a displacement. The stake does not say which point of a
   molecule its scratch readings took; this item takes site 0.
   M5: `fu(16) <= uu(16)`; `S`, `fu(16)` and `uu(16)` equal the pins by bits. M5b: `ratio` at 32, 64 and 128
   frames equals the pins by bits; the horizon is the first `H` from 1 to 128 with `ratio(H) >= 1.0`, read at
   every frame and equal to the referee's, or none; the framed half's `m_work` equals the left-to-right sum of
   every drained row's quantity by bits; the rows drained at each frame are pinned by count and digest.
   **Gates before reads.** `horizon5`'s pins are a file of their own, `pins5b_h.json`, written by
   `pin5b --horizon`. Neither the referee nor the kernel runs `horizon5` until S5a's eight gates and M8, M12,
   M13 and M9 are green on two runs and the plants of item 11 have run.
9. **Scene 5** (M13) is SCENE1's rows and header with `floor = −9.0`, started by `m_init_b(5, fnv1)`. Molecule
   `m` is type 1 when `m mod 5` is 0 or 1, type 2 when it is 4, type 0 otherwise: 58, 28 and 58 molecules, with
   consecutive pairs of two type-0 molecules (the lanes) and of each other mix (the scalar text). A type of two
   sites takes the row's first two. Each molecule is SHAKEn from its own sites onto its type's constraints, and
   its rigid velocity is the row's `cv` and `om` about the centre of mass of its type's masses. Read from
   `data/water_slab.txt`: with the floor at −9.0 molecule 115 (type 1) is past it by 0.495 Å and molecule 49
   (type 2) by 0.316 Å as water; no molecule of type 0 is, and the wall's read on water is `wall5`'s.
   **types5**: the gate writes `rows5`'s table into CONST5 (§9); `m_boot`; `m_init_b(5, fnv1)`;
   64 × `m_advance(1)`, the bath on as the row says; pinned after every step: `ekin`, `epot`, `etest`, `elf`,
   `m_temp`, the state digest. Then `m_rigid` of molecules 0, 2 and 4 (15 f64 each), `m_wander`, `m_mom_peak`,
   `m_mom_bound`, the F5 digest. Then `m_set_frame(0.5·side, 0.5·side, cz, 0.25·side)`, `cz` the mean of the
   144 site-0 `z` at that call (formed as `framed5`'s), and 6 × `m_frame(1)`, pinned after each as `framed5`;
   at the end the ledger.
   **types5b**, on a fresh instance: the gate writes row 0 with `mass[2] = 1.5` and `mass_total` to match;
   `m_boot`; `m_init(1, fnv1)`; `m_set_bath(0, 300.0, 0.5)`; 8 × `m_advance(1)`; the state digest after every
   step. Row 0 is then not water's constants and no pair takes the lanes.
   **The refused rows**, each on a fresh instance under `rows5`'s table with one change to MOLTYPE5: row 1's
   constraint 0 as `(1, 1, 1.2)`, and row 2's `nsites` as 4: `m_init_b(5, fnv1)` returns 0 and `init_refusals`
   reads 1; row 1's constraint 0 as `(1, 1, 1.2)` again: `m_init(1, fnv1)` returns 1, no molecule being of
   type 1.
   **M13's readings.** (i) Every pinned value of `types5` and `types5b` equals `Mirror`'s by bits. (ii) At the
   start a molecule of type 1 and a molecule of type 2 are past the floor, their centres of mass formed by the
   gate with the row's masses. (iii) `ext5` reads 1.2 in scene 5 and `OH` after `m_init(1, fnv1)`. (iv) After
   the 64 steps and after the frames every constraint of every molecule is within 1e-6 Å of its row's `d`, the
   record's bond edge (M4), read by the gate from R5. (v) After each `m_frame` the marks are one for each site
   below `nsites` of each fine molecule, then one a composite (M7's reading with the row's `nsites`). (vi) The
   refused rows return as stated. (vii) The third slot of every type-1 molecule is `+0.0` in R5, V5 and F5 at
   the end. (viii) S5a's pins re-run: `gate5.mjs` reads 8 of 8 on S5b's module.
10. **alloc5** (M8) is §10's, with: `cz` formed as `framed5`'s; the twelve calls in the order kind 0 with `j`
    from 1 to 6, then kind 1; the digest FNV-1a 64 over the 144 bytes `afine[m]`, read by the gate from MOL5;
    after each call the digests of CAND5's rows `[0, 48·ncand)` and of ORDER5's `[0, 4·ncand)` pinned as well.
    Then the mode 2 run, which §10 leaves without a script: `m_alloc(1, 216)`; `m_use_alloc`; `m_frame(1)`;
    pinned: the return, the `afine` digest, `framed5`, `mode5`, `bath_on5`, the state digest, `live`,
    `transitions`, `refusals`, `ledger_count`, a digest of the 144 `coarse` bytes, the marks digest and count.
    The pins hold each call's return and `afine` digest twice: from `Mirror`'s `m_alloc`, and from
    `holon_draw::alloc::Ring` and `Bits` run by `pin5b.rs` on `Mirror`'s candidates (`distance = dist`, `work`,
    `read = 1`, in candidate order), the selection carried to the members. M8: the kernel equals both by bits
    at all twenty-four calls; before the third close the two kinds select the same set at every budget; after
    it `Bits`' return is at least `Ring`'s at every budget; after the mode 2 frame a molecule is coarse exactly
    when it was a member of an element at the `m_alloc(1, 216)` call and its `afine` is 0.
11. **The plants.** A plant turns its first-named gate red and no gate outside its list, among S5a's eight
    gates (`gate5.mjs`) and M8, M12, M13, M9 (`gate5b.mjs`); in a list M1, M4, M6 and M7 are S5a's. The lists
    are the stake's, each with the gates its own gate rows turn red (Amendment 3's ruled principle), derived
    here before any run:

    | plant | where | list |
    |---|---|---|
    | the wall force left out of the element's kick sum | the wall's share not added to a coarse molecule's sites | M12; also M1; M13 may (`types5`'s floor presses two molecules outside its frame's box) |
    | the bath left on under a frame | `m_set_frame`'s `bath_on5 ← 0` removed | M12; also M13 (`types5` sets its frame with the bath on), M1, M6 (`framed5` and `fence5` do the same, and M6 reads their dir-3 rows by bits); M4 may |
    | a type's mass read from the water row | the mass accessor reads row 0 | M13; also M1 |
    | `nsites` read as 3 | its accessor | M13; also M1 |
    | `ncons` read as 3 | its accessor | M13; also M1 |
    | the constraint `d` read from the first row | the constraint accessor's `d` | M13; also M1 |
    | `Bits` compared with `<` instead of `>` | `m_alloc`'s order | M8 |
    | `Ring` passing over a composite that does not fit | `m_alloc`'s spend | M8 |
    | mode 2 reading the frame's box in place of `afine` (added) | the refresh | M8 |
    | the refusal of a type left out (added) | both inits | M13 |
    | the lanes taken whatever row 0 holds (added) | the step's test | M13 |

    The stake's "cell-partition plants of S5a re-run against `framed5`" are `plants5.mjs`'s, run on S5b's
    source on their own lists. Where an S5b edit moves a text one of them matches, the plant keeps its fault
    and its list and its text is re-pointed at the same operation; each such plant is listed in the results
    (Amendment 9 item 4). M5 and M5b are not read on a planted module: `horizon5`'s first sixteen frames are
    `framed5`'s, which M1 holds by bits.
12. **Pins and drivers.** `examples/pin5b.rs`, under `--release` only and every script on a fresh `Mirror`,
    writes `src_s5/9b_table5b.wat` and `kernel/pins5b.json` (its shape in `PINS5B_SHAPE.md`), and with
    `--horizon` `kernel/pins5b_h.json`. `gate5b.mjs` reads M8, M12, M13 and M9, then with `pins5b_h.json` M5
    and M5b, and reports M10: M9 is S5a's with `pins5b.json`'s region list (S5a's and MTYPE5, MOLTYPE5), the
    two new bases by name, the memory `(489 489)`, no import and the same `wasm-tools validate`; M10 reports
    the module's bytes over S5a's 163,809 by data segment and code, and scene 1's step beside S5a's module
    timed the same day. `plants5b.mjs` builds each plant of item 11 and runs both gate files on it.
    `gate5.mjs`, `gate5_m9.sh`, `pins5.json` and `9a_table5.wat` are unchanged and re-run. `pins5.sha256`
    gains the three new files, and its `kernel_s5.wasm` line changes with S5b's module; the results record
    both digests. A referee test holds `Mirror`'s `m_alloc` to `Ring` and `Bits` and S5a's pins to `Mirror`
    with the type column in place (`pin5`'s `pins5.json` byte-unchanged).

## Amendment 14, horizon5 ends at its horizon: the framed half is not finite for 128 frames (2026-12-22)

**The word.** The research lead's "Proceed" of Amendment 13 stands. This amendment is the session's and is shown
to the research lead with the read.

Written after `pin5b --horizon` was run once, on `f0691024` (S5a's eight gates and M8, M12, M13, M9 green on two
runs, 11 of 11 and 36 of 36 plants), and before any second run. That run wrote nothing: the referee stopped at
its own assertion, `a NaN at a max` (`water5.rs`, `fmax`), in the framed half. **What was seen**, from a probe
on the referee that printed after every frame of each half the step count, `m_temp`, `m_e_kin`, `m_e_pot`,
`m_work`, `m_live`, the coarse molecules, `m_transitions`, `m_refusals`, `m_across`, the largest site speed, the
`z` range, the rows drained, and the smallest oxygen-oxygen distance by the pair's kind:

- the unframed half runs its 128 frames; `m_temp` 302.30 K after the last;
- the framed half reads `m_temp` 301.2 K at the start, 167.8 K after frame 16, 226.5 K after frame 42, 1241 K
  after frame 43, 908.6 K after frame 58, 2.55e40 K after frame 59; every printed value is finite through frame
  76 (5.8e297 K) and the assertion stops frame 77;
- the smallest oxygen-oxygen distance between two coarse molecules of different elements falls from 2.623 Å
  after frame 4 (the first with a coarse molecule) to 1.769 Å after frame 16, 0.306 Å after frame 32 and
  0.371 Å after frame 42; between two fine molecules it stays between 2.47 and 2.65 Å through frame 46, and
  between a coarse and a fine molecule it is at least 2.346 Å through frame 43;
- `m_transitions` reads 340 after frame 42 and 344 after frame 43; 358 after frame 58 and 378 after frame 59.

**What was not seen**: `S`, `fu`, `uu`, `ratio` at any frame, the horizon, a state digest, a drained row.

1. **The fault.** Amendment 13 item 8 pins 128 frames of both halves by bits and reads `ratio` at 128. The
   framed half overflows before then, and a value past an overflow has no pinned bits: the referee's `max`
   refuses a NaN (this file's line 10), and WebAssembly does not fix a NaN's payload. The read at 128 frames
   does not exist. The cause is the tier's law as §5 states it: an element-element pair is not evaluated
   (`Skip`), so two coarse composites pass through one another, and a later hand-down returns the overlapped
   members as fine sites at that separation. S5a's `framed5` ends at frame 16, where the overlap has begun
   (1.769 Å) and no gate reads it.
2. **`horizon5` ends at its horizon.** The two halves of item 8 advance together, one frame at a time, the
   framed half's `m_drain` after each of its frames. After frame `H` the reader forms `fu(H)`, `uu(H)` and
   `ratio(H)` as item 8 defines them. `H*` is the first `H` from 1 to 128 with `ratio(H) >= 1.0`, the stake's
   horizon. The script runs `F` frames: `F = max(16, H*)`, or 128 when no frame of the 128 reaches 1.0. Every
   pin of item 8 is taken over frames 1 to `F`: `S`; `fu`, `uu` and `ratio` after every frame; both halves'
   state digests after every frame; the rows drained at each frame by count and digest; the framed half's
   `m_work` after frame `F` against the left-to-right sum of every drained row's quantity. The referee asserts
   that every `fu`, `uu` and `ratio` it writes is finite; where one is not, it writes no pins and nothing is
   banked.
3. **The gates.** M5 is item 8's, unchanged: `fu(16) <= uu(16)`; `S`, `fu(16)` and `uu(16)` equal the pins by
   bits; the first 16 state digests of each half equal `pins5.json`'s `framed5`. M5b: `F` and `H*` equal the
   referee's; `ratio(H)` equals the pin by bits after every frame from 1 to `F`, which holds the stake's frames
   32, 64 and 128 where the script reaches them; every `fu`, `uu` and `ratio` read is finite; the framed half's
   `m_work` equals the drained rows' sum by bits; the drained rows equal the pins by count and digest at every
   frame. The stake's branches stand: (a) when `H*` exists, the horizon banked as `H*` frames; (b) when no
   frame of the 128 reaches 1.0.
4. **Past the horizon nothing is read or pinned**, as the stake says ("not claimed by S5b: any accuracy beyond
   the horizon it reports"). What the framed half does there is reported from the referee, gating nothing:
   `pin5b --probe` prints, after every frame of the framed half until 128 frames or the first value that is not
   finite, `m_temp`, the coarse molecules, `m_transitions` and the smallest oxygen-oxygen distance by the
   pair's kind (two coarse molecules of different elements; a coarse and a fine; two fine), minimum image in
   `x` and `y`.
5. **Pins and drivers.** `pins5b_h.json` holds `frames` (`F`) and `horizon` (`H*`, or `-1`), and its arrays
   have `F` entries (`PINS5B_SHAPE.md`). `gate5b.mjs` runs the two halves on two fresh instances in step and
   ends by the same rule. No kernel text changes, so the gates and plants read before this amendment stand on
   the same module; M8, M12, M13 and M9 are read again in the run that reads M5 and M5b.

## Amendment 15, horizon5 ends where the kernel's cell conversion traps (2026-12-22)

**The word.** As Amendment 14: the research lead's "Proceed" stands; this amendment is the session's and is
shown to the research lead with the read.

Written after the runs of `7766bc9e` and before any further run of `horizon5`. **What was seen** since
Amendment 14:

- `pin5b --horizon` under Amendment 14 wrote `pins5b_h.json` (sha256 `994b7509…`), 59 frames: `|S|` 18;
  `fu(16)` 0.740862 Å against `uu(16)` 1.544268 Å, ratio 0.479750; ratio 0.764941 at frame 32; the largest
  ratio in frames 1 to 58 is 0.892765 at frame 40; ratio 0.833505 at frame 58 and 5.510229 at frame 59
  (`fu` 18.749427 Å); 124 rows drained; `m_work` −1.2995526377749252e16 kJ/mol, equal to the drained rows' sum;
- `gate5b.mjs --no-cost` on `kernel_s5.wasm` `a7b1e975…` with those pins: `gate5.mjs` 8 of 8; M8, M12, M13 and
  M9 PASS; M5 and M5b FAIL, `horizon5 trapped: float unrepresentable in integer range`;
- a probe on the kernel's framed half: frames 1 to 58 complete (`m_temp` 908.57 K after frame 58); frame 59
  runs its 8 steps (`steps5` 472) and traps in `m_close`; at the trap the largest `|r|` is 7.248e18 Å
  (molecule 130) and the largest `|v|` 2.897e21 Å/ps.

**What was not seen**: the kernel's `S`, `fu`, `uu` or `ratio` at any frame (the gate prints them when the
script returns, and it trapped); the pairs a hand-down opens and their separations.

1. **The fault.** §5 item 1 forms a molecule's cell with `i32.trunc_f64_s`, which traps on a NaN and outside the
   i32 range. The referee's `as i32` saturates there, so under Amendment 14 it read frame 59 from a state the
   contract does not define, and pinned it. The kernel's trap is the contract's; the referee's read of frame 59
   is the fault. No kernel text changes.
2. **The referee holds the conversion's domain.** With `x` the argument of one of §5 item 1's three conversions
   (`ux/E`, `uy/E`, `f64.floor((o_z − floor5)/E)`), the kernel traps exactly when `x` is a NaN,
   `x <= −2147483649.0` or `x >= 2147483648.0`. `Mirror` asserts on every script that no argument is, as it
   asserts a `max`'s arguments (line 10); `pins5.json` and `pins5b.json` are written again and are
   byte-unchanged. `horizon5`'s framed half alone runs with the assertion turned into a flag: where an argument
   is outside the domain the half has *halted*, in the frame whose `m_frame` holds that conversion.
3. **`horizon5` ends at a crossing or a halt, whichever is first.** Amendment 14 item 2 with one more end: when
   the framed half halts in frame `h`, frame `h` is read from neither half and the script has run `F = h − 1`
   frames; `halt = h`, and `halt = −1` when it does not halt. `horizon` is the first `H` from 1 to `F` with
   `ratio(H) >= 1.0`, or `−1`. With a crossing first, `F = max(16, horizon)`; with neither, `F = 128`. The
   framed half's `m_work` is read after the drain of frame `F`. A halt in a frame from 1 to 16 leaves M5 without
   its read: the referee writes no pins.
4. **The gates.** M5 is unchanged. M5b is Amendment 14 item 3's with the halt: `F`, `horizon` and `halt` equal
   the referee's; when `halt` is not −1 the kernel's framed half traps in the `m_frame` of frame `halt` and in no
   call before it; when it is −1 no call traps.
5. **The read and the stake's branches.** Branch (a) banks a horizon as a number of frames and branch (b) a
   ratio at 128 frames. A framed half that halts in frame `h` with no crossing before it has no frame 128 and no
   ratio at frame `h`: it is neither branch's letter. This amendment reads it as branch (a), the horizon banked
   as `h` frames and the halt named: from frame `h` the framed half has no state to compare. The reading is the
   session's; the ruling is the research lead's, and the results say so.
6. **The probe** (Amendment 14 item 4; reported, gating nothing) ends at a halt and gains one reading after
   every frame: the pairs that the frame's close opens (both molecules coarse before the close, not both after
   it, oxygens within `R_MOL`; the next force pass evaluates them), their number, and the smallest
   oxygen-oxygen distance and the smallest site-site distance among them, minimum image in `x` and `y`.
   Amendment 14 item 1 names the cause from the distances between coarse molecules; this reading is the run
   that holds it or breaks it.
7. `pins5b_h.json` gains `halt`, and its arrays have `F` entries (`PINS5B_SHAPE.md`).

## Amendment 16, the probe reads the pairs a hand-over opens at the step that opens them (2026-12-22)

**The word.** As Amendments 14 and 15. This amendment touches the probe alone, which gates nothing.

Written after the referee's runs under Amendment 15 and before the probe is run again; the kernel has not
been run on the pins of Amendment 15. **What was seen**: `pin5b --horizon` wrote `pins5b_h.json` (sha256
`8d4b66e8…`): 58 frames read, `halt` 59, `horizon` −1, `|S|` 18, the largest ratio 0.892765 at frame 40, ratio
0.833505 at frame 58, `m_work` 3833.606595 kJ/mol equal to the sum of the 114 drained rows. `pin5b --probe`
under Amendment 15 item 6: `m_temp` 226.54 K after frame 42, 1240.52 K after frame 43, 908.57 K after frame
58; the halt in frame 59; the reading "the pairs the frame's close opens" is 0 after each of frames 22 to 53
and 55 to 58, and is 53 to 398 pairs after nine frames between 6 and 54, their smallest site-site distance
between 1.456 Å and 2.064 Å.

1. **Item 6's premise is wrong.** Amendment 15 item 6 says a frame's close opens pairs. A hand-over is
   `$m_refresh`'s, once per framed step before the kick (§5); `m_close` moves no molecule between coarse and
   fine. A composite refined at one step and coarsened at a later step of the same frame leaves nothing in the
   flags read after frames, so item 6's reading counts none of its pairs. Amendment 14 item 1's cause is
   neither held nor broken by it.
2. **The reading, at the step.** The force pass names each pair's kind (§5): `In` when both molecules were
   coarse at the pass before and not both are now; the pass evaluates the pair and posts its energy. `Mirror`
   keeps, for the probe alone, over the `In` pairs of the force passes since it was last asked: their number,
   the smallest oxygen-oxygen distance, the smallest site-site distance and the largest pair energy `u`
   (kJ/mol). The probe prints the four after every frame and for the frame of a halt, in place of item 6's
   reading. No pin and no gate reads them: `pins5.json`, `pins5b.json` and `pins5b_h.json` are written again
   and are byte-unchanged.

## Amendment 17, a plant for M5b's halt (2026-12-22)

**The word.** As Amendments 14 to 16; the session's, shown to the research lead with the read.

Written after M5 and M5b read green on two runs (`0937c1bc`: `s5b_runs/gate5b_run3.log`, `gate5b_run4.log`) and
before the plant is built. **What was seen**: those two runs, and Amendment 16's probe.

1. Amendment 15 item 4 gives M5b a clause that no plant turns red: the kernel's framed half traps in the
   `m_frame` of frame `halt`. Amendment 13 item 11 reads M5 and M5b on no planted module.
2. **One plant is added**, the twelfth of `plants5b.mjs`: §5 item 1's three conversions written
   `i32.trunc_sat_f64_s`, which is the referee's former `as i32`. Both gate files are run on it with `horizon5`
   on. Its list is M5b alone: by Amendment 15 item 2's assertion no script but `horizon5` holds an argument
   outside the conversion's domain, so no other gate of either file reads a changed value, and M5 reads frames
   1 to 16, which hold none.
3. Item 11's rule is unchanged, and its sentence on M5 and M5b stands for the other eleven plants and for
   S5a's thirty-six. `plants5b.mjs` is run again whole; the control for the twelfth plant is the unplanted
   module with `horizon5` on.

## Amendment 18, S5r before its first build: the rule between coarse elements and the hand-over's place in the step (2026-12-22)

**The word.** The research lead's, 2026-12-22: "Update campaigns and push everything, then proceed please, go
autonomous from here". This amendment is the session's under that word. Its stake is `engine/SCAFFOLD.md`
§15.6; the two are committed alone, before any S5r line of the referee, the pins or the kernel exists.

**What was seen** before it: `S5B_RESULTS.md`, and the two scratch reads of `s5b_runs/rescue_scratch/` (a
referee patch kept out of the tree: the two forms, form 1 with its coarse molecules through SHAKE, and the
hand-over moved by a switch). No S5r gate, pin or kernel line has run.

1. **The selector.** `rule5`, i32 at header offset 928. S5's header is bytes 640 to 936; `m_boot` and
   `m_init`'s clear zero the 296 bytes from 640 (`m_init`'s keeps `init_refusals5` as before), so every scene
   starts on rule 0. `m_set_rule(k) → i32` (export): if `framed5 ≠ 0`, return −1 and change nothing;
   otherwise `rule5 ← k` when `k` is 1 or 2 and `rule5 ← 0` when it is anything else, and return 0.
   `m_rule() → i32` (export) returns `rule5`. With `rule5 = 0`, or with `framed5 = 0`, every export does
   what §3 to §10 and Amendments 1 to 17 say, to the bit.

2. **The framed step under rule 1 or 2** (`framed5 ≠ 0` and `rule5 ≠ 0`). §3's `$m_step(dt)` with these
   changes and no other.
   - *Step 1.* No refresh. `VB5 ← V5`; `kb5 ← $m_ekin`.
   - *Step 2, the kick.* A fine molecule as §3. Rule 1: a coarse element as §3, at its lowest member. Rule 2,
     before the pass over the molecules and only if a molecule is coarse: over the coarse molecules ascending,
     each one's sites ascending below its `nsites`, `F_c = F_c + (F5[s][c] + 0.0)` per axis and
     `M = M + mass[k]`, both from 0.0; `a = ACCEL / M`; `dv_c = (F_c · a) · dt`; then over the same sites in
     the same order `V5[s][c] = V5[s][c] + dv_c` and `P_c = P_c + (mass[k] · V5[s][c])`, `P` from 0.0 and the
     product taken with the new velocity; `Vo_c = P_c / M`; `do_c = Vo_c · dt`; then over the same sites
     `R5[s][c] = R5[s][c] + do_c`. The pass over the molecules then passes over every coarse molecule.
   - *Step 3, the travel.* A fine molecule as §3. A coarse molecule under rule 1: each site below its
     `nsites`, each axis, `R5[s][c] = R5[s][c] + (V5[s][c] · dt)`; no SHAKE; `V5` is not rewritten. Under
     rule 2: nothing, it moved in step 2. `bsum_step` takes its terms from fine molecules only.
   - *Step 4.* `steps5 + 1`. Then the hand-over: `ekin5 ← $m_ekin`; `kpre = ekin5`; `$m_refresh` (§5,
     unchanged: its `before = ekin5 + epot5`, its row's `t` the incremented `steps5`);
     `kb5 ← kb5 + (ekin5 − kpre)`. Then `$m_forces` and the rest of step 4, and steps 5 and 6, as §3.
   - `ekmean5` and `etest5` on a step that hands over are formed from `VB5` before the hand-over and `V5`
     after it. No gate reads them under a frame.

3. **The pair's kind** (§5, in `$m_forces`). Rule 1: `now` is `coarse_i ≠ 0`, `coarse_j ≠ 0` and
   `grp_i = grp_j`; `was` is `cprev_i ≠ 0`, `cprev_j ≠ 0` and `grp_i = grp_j`. Rules 0 and 2: as §5. A coarse
   molecule's `grp` does not change while it is coarse and a close changes no flag, so the `grp` read at this
   pass is the element each molecule had at the last pass whenever both `cprev` are set.

4. **The scripts** (`gate5r.mjs` and `pin5r.rs` run the same; a fresh module instance before each).
   - **fence5r(k)**, `k` = 1, 2: `fence5`'s calls (§9) with `m_set_rule(k)` after `m_init(2, 0)`, and
     `m_set_rule(0)` after the first `m_set_frame`, which returns −1. Pinned after every call that returns as
     `fence5`, with `m_rule` and `m_work`; at the end the ledger.
   - **free5**: `m_boot`; `m_init(1, fnv1)`; `m_set_bath(0, 300.0, 0.5)`; 512 × `m_frame(1)`. Pinned after
     every frame: the state digest. At the end: `m_wander`, `ekin`, `epot`.
   - **floor5**: as `free5`, with `1.0e-10` added to the f64 at `R5` (site 0's `x`) after `m_set_bath`: the
     gate writes the sum into memory and `Mirror::nudge` does the same; `F5` is not recomputed.
   - **rescue5(k, p)**, `k` = 1, 2 and `p` = 1, 2: `m_boot`; `m_init(1, fnv1)`; `m_set_rule(k)`;
     `m_set_frame(cx, cy, cz, 0.25·side)`, `cz` as `framed5`'s and `(cx, cy)` = `(0.5·side, 0.5·side)` for
     `p = 1`, `(0.25·side, 0.75·side)` for `p = 2`; 512 × (`m_frame(1)`; `m_drain`); 64 × `m_advance(1)`;
     `m_drain`; `m_set_frame(0.0, 0.0, 0.0, +∞)`; `m_advance(1)`; `m_drain`. Pinned after every frame: the
     state digest, the drained rows' count and FNV-1a, `m_work`, `m_wander`, `m_fine`, `m_skip`,
     `m_transitions`, `m_refusals`, `m_across`, `m_live`, `m_maxdeg`, the marks digest and count, and
     `ratio(H)`. After each of the 64 single steps: the state digest and `m_transitions`. After the last
     step: the state digest, `m_work` and the drained rows. With rule 0 in place of `k` and `p = 1` the calls
     through the 512 frames are `horizon5`'s framed half (Amendment 14 item 2).
   - `ratio(H)` is `horizon5`'s (Amendment 14 item 2): `S` the molecules with every site inside the box at
     the start, `fu` the root mean square distance of their first sites from `free5`'s after frame `H`, `uu`
     that of `free5`'s from the start, `ratio = fu / uu`, each formed in that amendment's order; the gate
     forms them from the two instances' `R5` and they equal the pins by bits. `ratio0(H)` is the same with
     `floor5` in place of the framed run, over the same `S`, for each `p`.

5. **R3's reading.** Before and after each of the 64 single steps of `rescue5` the gate reads `R5`, `V5`
   and each molecule's `coarse` and `grp`. An object is, under rule 1, the molecules of one element that are
   coarse before the step, and under rule 2 every molecule coarse before the step; its first site is site 0
   of its lowest molecule. For every other site `b` of the object and each axis, with `D = p′ − p` formed by
   the gate: `|D_b − D_a| ≤ 2^-52·(|p′_a| + |p′_b| + |D_a| + |D_b|)`, `a` the first site. Before the first of
   the 64 steps at least one element is coarse. After every call of `fence5r` and after each of the 64
   steps, the sites of every coarse element hold one `V5` by bits.

6. **The referee's readings and the bound `B`** (`Mirror` only; none of it is kernel state). Kept from
   `m_set_rule` on, under rules 1 and 2:
   - `X`: the largest of `side5` and the absolute value of every coordinate of `R5` at every force pass.
   - For each pair `i < j` a record made at its Out pass: `steps5`, the pair's `u`, its `a` and its minimum
     image `shift`. `a` is the sum over the pair's evaluated site pairs of `|qq|·inv` where the Coulomb row
     acts and of `(4ε)·(s6·s6 + s6) + |vlj_c| + (r + rc_lj)·|flj_c|` where the LJ row acts.
   - At an In pass of a pair with a record (a returned pair): `t` = `steps5` less the record's;
     `δ = (t + 3)·2^-52·X`; `G` = the sum over its evaluated site pairs of `|k·d_0| + |k·d_1| + |k·d_2|`;
     `near` = its smallest site-site distance; `h = 3·Q/ρ³ + 24ε·(28·s12 + 8·s6)/ρ² + |flj_c|/ρ` at
     `ρ = near − 2^-30`, `Q` the largest `|qq|` of the table, `s6 = (σ/ρ)^6`, `s12 = s6·s6`. Its own bar is
     `2·δ·G + 14·h·δ² + 2^-47·(a_in + a_out)`. The referee asserts `δ ≤ 2^-31`, that the `shift` is the
     record's, and `|u_in − u_out|` at most the bar; it sums `|u_in − u_out|`, keeps its largest term and
     the largest `u_in`, and adds `2·δ·G + 14·h·δ²` to `b_ret`. The record is then cleared.
   - An In pair with no record, and a record still held when no molecule is coarse: asserted
     `|u| ≤ 2^-50 + 2^-47·a`, the cutoff's term and its evaluation's.
   - For each dir-3 row: `b_3 = b_3 + (64 + nio)·A`, `A` the sum of `a` over the row's In and Out pairs. For
     each refresh row: `b_k = b_k + (4096·(kpre + ekin5) + 2·|epot5|)`. For every row: `q_abs = q_abs + |q|`
     and `R + 1`. `n_in` and `n_out` count the In and Out pairs.
   - `B = b_ret + (n_in + n_out)·2^-50 + 2^-52·(b_3 + b_k + R·q_abs)`, read when no molecule is coarse.
   - The other readings of R5: the true energy `true5 = U_all + K_true`, `U_all` the `epot5` of a copy of
     the instance with `framed5 = 0` after `$m_forces`, `K_true` the sum of `((0.5·mass[k])·dot(w, w))/ACCEL`
     with `w = V5[s] + RELV5[s]`, from 0.0, molecule then site ascending; the fine molecules' temperature
     `(2·Σ kf)/(K_B·Σ df)` over the frames 17 to 512, `kf` a frame's `$m_ekin` sum over its fine molecules
     and `df` their `3·nsites − ncons`; the mean over the same frames of `(2·K_true)/(K_B·dof)`; the mean
     number of molecules with every site inside the box; the probe's three smallest oxygen-oxygen distances
     (Amendment 14 item 4) over all frames.

7. **The files.** The scripts in `crates/holon-kernel-ref/src/water5r.rs`; `examples/pin5r.rs` writes
   `kernel/pins5r.json`, its shape in `kernel/PINS5R_SHAPE.md`; R0 is `tests/kernel5r_ref.rs`; the gate is
   `kernel/gate5r.mjs` and the plants `kernel/plants5r.mjs`. `src_s5/99_water5.wat` changes in `$m_step`,
   in `$m_forces`' kind, in `m_boot` and in `m_init`'s clear, and gains the object's kick and drift,
   `m_set_rule` and `m_rule`. `src_s5/00_memory.wat` names the header field. No region is added.

8. **The gates, the plants and the branches** are §15.6's. A plant's list is read on `gate5r.mjs`; S5a's
   and S5b's plant files are run whole for R2. Red gates follow this file's rule: no staked read is taken,
   and a fault in a gate or an underived bar is fixed by an amendment committed alone before the rerun,
   saying what was already seen.

## Amendment 19, S5r before its first kernel gate run: the plants' lists, R3 on a run that halts, R9's plant (2026-12-22)

**The word.** The research lead's of 2026-12-22, "go autonomous from here". This amendment is the session's
under that word, committed alone.

**What was seen** before it. The referee with S5r in it: R0's four tests green (`pins5.json`, `pins5b.json`,
`pins5b_h.json` and the two generated tables byte-unchanged when written again; rules 1 and 2 with
`half = +∞` on the unframed run's `R5` and `V5` by bits over 64 steps; item 6's counts all zero; `m_set_rule`
refused under a frame), and `pin5r`'s print of every script: the fence under both rules with rows at `t` 33,
33, 41, 41 and `|m_work|` 5.3e-14 against `B` 3.3e-11 kJ/mol; the four liquid runs returning from 512 frames
with `|m_work|` 3.1e-12 to 1.3e-11 against `B` 2.0e-6 to 6.3e-6, and true energy changes of −2.97 and +2.19
kJ/mol (rule 1), −11.84 and −7.72 (rule 2), beside `free5`'s −10.57. The kernel's text is written and builds
(170,118 bytes, no imports), and every edit of the three plant files applies and builds. No kernel gate has
run: `gate5r.mjs` has not been run on any module, planted or not.

1. **R3 on a run that halts.** R3's reading of the liquid is taken in the 64 single steps. A `rescue5` that
   traps in one of its 512 frames has no such steps: its window is not read, and a window not read is not a
   red R3 (S5b's plants read a line that is not a reading the same way). R5 is red on that run and R4 is
   unread, which is red, as staked. A trap inside the 64 steps or the last step leaves R4 unread and red and
   R1 red where the pins go on; R5 is green there, the run having returned from its 512 frames.

2. **The plants' lists.** §15.6's table names each plant's first gate and some others. A plant is read by
   S5a's rule (the first-named gate red, no gate outside the list red), so a list has to hold every gate the
   fault turns red, and the gates a halt under the fault turns red. Derived from the gate rows, before any
   run; a change from the stake's table is in bold:

   | plant | list, first-named first | the derivation |
   |---|---|---|
   | the hand-over put back before the kick | R4, R1; **R5 where a run halts** | as staked; nothing derived keeps the liquid whole under the fault |
   | the hand-over's kinetic change not carried into `kb` | R1 | `m_wander` from the first frame that hands over |
   | the refresh row stamped before the counter | R4, R1 | the fence's rows read `t` 32, 33, 40, 41 |
   | the refine's `v + RELV` dropped | R4, R1; **R5 where a run halts** | the fence ends with `m_work = q1`, 1.17 kJ/mol in size |
   | rule 1's pair test without the element | R4, R1; R5 where a run halts | as staked |
   | rule 1's coarse sites through SHAKE and the rewrite | R3, R1; **R4 where `m_work` passes `B` in size or a run halts; R5 where a run halts** | R3 on the fence: the rewrite `(p − old)/dt` moves the last bits of each site's velocity by that site's own rounding |
   | rule 2's elements each on its own velocity | **R4**, R1; **R3 where a window is reached; R5 where a run halts** | R4 is named first in R3's place: the elements pass through one another and a run can halt before its window (item 1; scratch's frame 95). A run that ends has `m_work` far above `B`, and a halt leaves R4 unread |
   | rule 2's `dv` from the first coarse molecule's force | R1; **R4 and R5 where a run halts** | the object still moves as one, so R3 and the identity hold |
   | rule 2's `V` the plain mean | R1 | on water the plain mean and the mass-weighted mean of elements that each hold one velocity are one number: the fault is a rounding's, and R1 reads it by bits |
   | `m_set_rule(2)` stores 1 | R1, **R3** | `fence5r(2)` reads `m_rule` 1. `rescue5(2, p)` runs rule 1's motion while R3 reads rule 2's object, the coarse set, whose elements then move apart |
   | `m_set_rule` stores 0 | R5, R1, R4, **R3** | under rule 0 the fence's coarse element goes through the rewrite, which R3 reads as above |
   | **one math import** (added; S5a's plant) | R9 | the stake gave R9 no plant. With an import the module does not instantiate on an empty import object; every other gate is then not run |

3. **R0 (a)** is read by `tests/kernel5r_ref.rs` running `examples/pin5.rs`, `examples/pin5b.rs` and
   `pin5b -- --horizon` through cargo, as `ci-gates.sh` does, and comparing the bytes of the three pin files
   and the two generated tables before and after.

4. **R1 also reads** the kernel's side of R0 (d): the `m_set_rule` refused under a frame in `fence5r` leaves
   header bytes 640 to 936 as they were.

## Amendment 20, a fault in R9's own reading of the header (2026-12-22)

**The word.** The research lead's of 2026-12-22, "go autonomous from here". This amendment is the session's
under that word, committed alone before the rerun.

**What was seen.** `gate5r.mjs`'s first run on the unplanted module: R1, R2, R3, R4 and R5 PASS and R9 FAIL,
"rule5 at 928 to 936 is outside HEAD0 [0, 928)"; and R10's line (170,118 bytes, 1,206 over S5b's; unframed,
this module's median batch 498.6 µs a step beside S5a's 506.4). With a gate red no staked read is taken:
the read lines of that run were not read.

**The fault** is the gate file's. As written it asked that header bytes 928 to 936 lie inside the region
`HEAD0` of the pinned list. That list is `pins5b.json`'s, which S5r does not move, and it ends `HEAD0` at
928, S5b's last header byte. §15.6's R9 asks that no region is added and that the regions stay pairwise
disjoint; it does not ask this.

1. **R9's reading of the header.** Header bytes 928 to 936, which Amendment 18 item 1 gives to `rule5`, lie
   in no region of the pinned list other than the header's own page: 936 is at or below the base of the first
   region above `HEAD0` (`CELLS`, at 4096). `HEAD0`'s pinned end stays 928; the header's extent under S5r is
   Amendment 18 item 1's, 640 to 936 for S5.

## Amendment 21, S5m before its first build: the ground, the guard, and the slab tiled 3 × 3 on a larger memory (2026-12-22)

**The word.** The research lead's, 2026-12-22: "Update campaigns and push everything, then proceed please, go
autonomous from here, should be viable and a short path to the water cube on the walk". This amendment is the
session's under that word. Its stake is `engine/SCAFFOLD.md` §15.7; the two are committed alone, before any S5m
line of the referee, the pins or the kernel exists.

**What was seen** before it: `S5R_RESULTS.md`, and the scratch read of `s5r_runs/level2_scratch/` (a referee
patch kept out of the tree: the object's far mass and its rest, the guard, scene 6, a moving frame). No S5m
gate, pin or kernel line has run.

1. **Two modules from one text.** `src_s5/99_water5.wat` names every size that depends on the molecule count
   by a global of its memory fragment: `$N_MAX` (molecules), `$SITE_BYTES` (`72·N_MAX`: R5, V5, F5, RELV5, VB5),
   `$MOL_BYTES` (`32·N_MAX`), `$ELEM_BYTES` (`32·CELLS_MAX`), `$CELLS_MAX` (`4·ncx·ncx` at the largest
   partition), `$CAND_BYTES` (`48·N_MAX`), `$IDX_BYTES` (`4·N_MAX`: ORDER5, DEG5, MTYPE5) and `$MARK_BYTES`
   (`52·(4·N_MAX + 64)`). `src_s5/00_memory.wat` gives them S5a's values (144, 10368, 4608, 1152, 36, 6912,
   576, 33280): `kernel_s5.wasm` keeps its memory `489 489`, every base and every byte count it has.
   `src_s5m/00_memory.wat` is the mesh module's memory fragment, hand-written: memory `503 503`; `$HEAD0` 0 and
   `$LEDGER` 0x10000 as S5's; the tables where the generated fragments write them (`$CONST5` 0x1E60000,
   `$SPECIES5`, `$TERM5`, `$SCENE0`, `$SCENE1`, `$MOLTYPE5` 0x1E8F900); and above 0x1E90000, in this order,
   `$R5` 0x1E90000, `$V5` 0x1EA7000, `$F5` 0x1EBE000, `$RELV5` 0x1ED5000, `$VB5` 0x1EEC000 (0x17000 each),
   `$MOL5` 0x1F03000, `$ELEM5` 0x1F0E000, `$CAND5` 0x1F11000, `$ORDER5` 0x1F21000, `$ROW5` 0x1F23000, `$DEG5`
   0x1F24000, `$MTYPE5` 0x1F26000, `$SCR5` 0x1F28000, `$MARKS5` 0x1F29000, ending at 0x1F6C000; `N_MAX` 1296
   and `CELLS_MAX` 324. `build_s5m.sh` builds `kernel_s5m.wasm` from that fragment, `99_water5.wat`,
   `9a_table5.wat` and `9b_table5b.wat`; it holds no S0 to S4 text. With `n5 ≤ 144` every export of the mesh
   module does what `kernel_s5.wasm`'s does, to the bit.

2. **The header.** `guard5`, f64 at 936; `jg5`, three f64 at 944, 952, 960. S5's header is bytes 640 to 968;
   `m_boot` and `m_init`'s clear zero the 328 bytes from 640 (`m_init`'s keeps `init_refusals5`).

3. **Scene 6.** `m_init_m(scene, fnv) → i32` (export): refused (`init_refusals5 + 1`, return 0, nothing else
   changed) unless `scene = 6`, `N_MAX ≥ 1296`, `fnv` is SCENE1's digest, and neither the tables nor type row 0
   is refused; otherwise §4's start on these data, and 1. `n5 = 1296`; `side5 = 3.0·side_1`, `side_1`, the
   floor and the ceiling SCENE1's; every molecule of type 0. Molecule `m` takes SCENE1's row `m mod 144`: its
   nine coordinates are SHAKEn as scene 1's, and then each site below its `nsites` takes
   `x = x + f64(t mod 3)·s`, `y = y + f64(t div 3)·s` with `t = m div 144` and `s = side5 / 3.0`. The rest of
   §4 (the first force pass, the velocities from `cv` and `om`, the energies, `p0`) follows on those sites.
   The partition has `ncx` cells across: 9 when `scene5 = 6` and 3 otherwise. §5's close reads
   `E = side5 / f64(ncx)`, clamps `ix` and `iy` to `[0, ncx − 1]`, numbers a cell
   `c = (iz·ncx + iy)·ncx + ix`, and visits the cells `0` to `4·ncx·ncx − 1`. `m_use_alloc` on scene 6 is not
   offered: no script calls it and no gate reads it.

4. **Rule 3, the ground.** `m_set_rule(k)`: `rule5 ← k` when `k` is 1, 2 or 3, and 0 for any other; it also
   sets `guard5` and the three `jg5` to 0.0; under a frame −1 and no change, as before. Under rule 3 a framed
   step is Amendment 18 item 2's with rule 2's pair kind (item 3 there) and these changes:
   - *Step 2.* Only if a molecule is coarse: over the coarse molecules ascending, each one's sites ascending
     below its `nsites`, `F_c = F_c + (F5[s][c] + 0.0)` per axis from 0.0; then `jg5_c = jg5_c + (F_c · dt)`.
     No `V5` and no `R5` of a coarse site is written. The pass over the molecules passes over every coarse
     molecule.
   - *Step 3.* A coarse molecule: nothing.
   - *The force pass.* A pair of two molecules that are coarse now and were coarse at the last pass is not
     visited and `skip5` does not count it: under rule 3 `skip5` counts the Out pairs alone. Every other pair
     is visited in the order `i < j` and takes its kind, its counts and its arithmetic unchanged.
   The kernel leaves a pair of two molecules at rest untested for distance: it never changes and never
   accumulates. `Mirror` tests every pair and keeps the count the kernel does not (`skip_shadow`, referee
   only).

5. **The guard.** `m_set_guard(g) → i32` (export): −1 and no change if `framed5 ≠ 0`, or `rule5 < 2`, or not
   `g > 0.0`; otherwise `guard5 ← g` and 0. `m_guard() → f64` returns `guard5`; `m_ground(c) → f64` returns
   `jg5_c` for `c` 0, 1, 2 and 0.0 for any other. In §5's refresh, with `rule5 ≥ 2` and `guard5 > 0.0`, a
   composite that is not wanted fine and is not coarse is coarsened when it is an element (as before) or when
   it is a molecule in no element with no site inside the widened box: §5's box test with
   `fhalf + guard5` in place of `fhalf`, the sum formed once a refresh. A molecule handed up alone is a
   composite of one: the coarsen's arithmetic at one member, its row's price 1.0 a molecule as before. In
   §5's close an element is born only if every molecule of its cell has `dwell ≥ DWELL5`, `grp = −1` and
   `coarse = 0`. Under rules 0 and 1, and under rule 2 with `guard5 = 0.0`, a coarse molecule is in an element,
   so the added condition changes no birth there.

6. **The scripts** (`gate5m.mjs` and `pin5m.rs` run the same; a fresh module instance before each; S is
   `kernel_s5.wasm`, M is `kernel_s5m.wasm`).
   - **fence5m** (S and M): `fence5`'s calls with `m_set_rule(3)` after `m_init(2, 0)`. Pinned after every
     call that returns as `fence5`, with `m_rule`, `m_work` and the three `m_ground`; at the end the ledger.
   - **lone5** (S and M): `m_boot`; `m_init(2, 0)`; `m_set_guard(1.0)`, which returns −1; `m_set_rule(3)`;
     `m_set_guard(1.0)`; `m_set_frame(7.2, 9.0, 0.0, 3.0)`; `m_frame(1)`; `m_set_frame(7.2, 9.0, 0.0, 1.5)`;
     `m_frame(1)`; `m_set_frame(7.2, 18.3, 0.0, 1.0)`; `m_frame(1)`; `m_set_frame(7.2, 9.0, 0.0, 5.0)`;
     `m_frame(1)`; `m_set_frame(0.0, 0.0, 0.0, +∞)`; `m_frame(1)`. Pinned as `fence5m`, with `m_guard`.
   - **rest5(p)**, `p` = 1, 2 (S and M): `rescue5(3, p)`: Amendment 18 item 4's calls with rule 3 and no
     guard. Pinned as `rescue5`, with the three `m_ground` after every frame.
   - **free6** and **floor6** (M): `free5` and `floor5` with `m_init_m(6, fnv1)` in place of `m_init`.
   - **mesh6(p)**, `p` = 1, 2 (M): `m_boot`; `m_init_m(6, fnv1)`; `m_set_rule(3)`; `m_set_guard(side5/9.0)`;
     `m_set_frame(cx, cy, cz, 0.25·s)`, `s = side5/3.0`, `cz` the f64 mean of the 1,296 oxygen `z` (left to
     right, divided by 1296.0), `(cx, cy)` = `(1.5·s, 1.5·s)` for `p = 1` and `(1.25·s, 1.75·s)` for `p = 2`;
     then `rescue5`'s calls from its 512 frames on. Pinned as `rest5`, the ratio against `free6`.
   - **walk6** (M): `mesh6(1)` with, before frame `f` = 0 to 511, `m_set_frame(cx + f64(f)·(s/512.0), cy, cz,
     0.25·s)`. Pinned as `mesh6`; the ratio is not read.
   - **far6(p)**, `p` = 1, 2 (M): `mesh6(p)` with, after frame 16 and its drain, 0.25 added to the `x` of
     every site of every molecule of the far set: the molecules whose oxygen's minimum image from
     `(cx, cy)` has `|dx|` or `|dy|` above `0.25·s + 2.0·(side5/9.0) + R_MOL`, taken at that moment. The gate
     writes the sums into memory and `Mirror::lift_far` does the same. Pinned as `mesh6`, with the far set's
     count and FNV-1a of its indices, and after every frame FNV-1a over `R5` and `V5` of the molecules outside
     the far set, ascending.
   - On M also, against `pins5r.json`: `fence5r(1)`, `fence5r(2)` and the first 64 frames of `rescue5(2, 1)`.

7. **The readings of L3 and L4** (the gate's, before and after each of the 64 single steps that end `rest5`,
   `mesh6` and `walk6`; the second also after every `m_frame` of `fence5m` and `lone5`).
   - *At rest.* Every site of a molecule coarse before and after a step holds its `R5` and `V5` by bits
     across the step.
   - *Whole or not at all.* The members of an element are all coarse or all fine. Under a guard, no molecule
     that is fine and in no element has every site outside the widened box; the gate forms the test with
     §5's operations.
   - *The impulse.* The gate reads `F5` and the flags before a step and forms item 4's sum and product; the
     three `m_ground` after the step equal `jg5 + (F·dt)` by bits, `jg5` read before the step. Each window
     starts with at least one coarse molecule and the sum is not zero on every axis.

8. **The referee's readings** (`Mirror` only).
   - Amendment 18 item 6's records and `B`, kept under rule 3 as under rule 2. Under rule 3 the referee also
     asserts that every returned pair has `u_in = u_out` by bits, and that every site coarse before and after
     a step is unmoved.
   - *The shadow of the walk.* At every force pass under rule 3: every pair inside `R_MOL` that is not a
     Skip has a molecule that is fine now or was fine at the last pass; `skip_shadow` counts the Skips.
   - *The far mass* (the read of L0 only; no kernel state): rule 2's object with `M + mfar` as its mass and
     `P_c + mfar·vfar_c` as its momentum, `vfar` the sum of its `dv` from 0.0. `mfar` is the cube's,
     `3.34e37 · 18.0154`.
   - *The reach.* Over every force pass of `mesh6`, `walk6` and `far6`: the largest `|dx|` and `|dy|` of a
     fine molecule's oxygen from the frame's centre by the minimum image, and the largest of a molecule in a
     pair that is evaluated.
   - The readings of R5 (Amendment 18 item 6's last entry), and beside them: the fine molecules' count, mean
     and most, over frames 4 to 512; the coarse molecules with a pair evaluated, mean and most; the molecules
     ever fine after frame 3.

9. **The files.** `Mirror` in `crates/holon-kernel-ref/src/water5.rs`; the scripts in `src/water5m.rs`;
   `examples/pin5m.rs` writes `kernel/pins5m.json`, its shape in `kernel/PINS5M_SHAPE.md`; L0 is
   `tests/kernel5m_ref.rs`; the gate is `kernel/gate5m.mjs` and the plants `kernel/plants5m.mjs`.
   `src_s5/99_water5.wat` changes in its sizes, in `$m_start` and the close (scene 6 and `ncx`), in the
   refresh (the guard), in `$m_step` and `$m_forces` (rule 3 and its walk) and in `m_set_rule`, and gains
   `m_init_m`, `m_set_guard`, `m_guard` and `m_ground`. `src_s5/00_memory.wat` gains the size globals and
   names the header fields. No region is added to S5's module.

10. **The gates, the plants and the branches** are §15.7's. A plant's list is read on `gate5m.mjs`; S5a's,
    S5b's and S5r's gate and plant files are run whole for L2. Red gates follow this file's rule: no staked
    read is taken, and a fault in a gate or an underived bar is fixed by an amendment committed alone before
    the rerun, saying what was already seen.

## Amendment 22, S5m before its first run: four faults of the stake's own text, and the pin of a refusal (2026-12-22)

**What was seen** before it: the referee's `Mirror` and S5m's scripts compile. No S5m script has run, on the
referee or on a kernel; no S5m pin exists; no kernel line is written. The faults below were found by reading
Amendment 21 and `engine/SCAFFOLD.md` §15.7 against the referee's text while building it. Made on the research
lead's word of 2026-12-22, "go autonomous from here".

1. **`far6` puts the far set back before the box is opened.** As Amendment 21 item 6 wrote it, `far6` opens
   the box with the far set still moved: every pair of a far molecule that left the force pass returns at
   other coordinates than it left with, so L6's last reading (`|m_work| ≤ B`) and L7's equality "after each
   call that follows" fail by the script's construction, whatever the kernel does. `far6(p)` ends this way:
   after the 64 single steps and their drain, the `x` of every site of the far set is written back with the
   bytes it held before the move; then `m_set_frame(0.0, 0.0, 0.0, +∞)` and the one step, as `mesh6`. The gate
   keeps the bytes it overwrote; `Mirror::far_x` and `Mirror::set_far_x` do the same. L6 and L7 stand as §15.7
   writes them.

2. **The reach is read from frame 17 on.** At the hand-over of step 1 every molecule beyond the widened box
   is handed up, and that step's force pass evaluates once each pair it sends out: molecules at the scene's
   edge are in pairs that are evaluated. Item 8's reach "over every force pass" is then half the scene's
   side, and no kernel meets L7's bar. The reach is read over the framed force passes after frame 16 and
   before the box is opened: frames 17 to 512 and the 64 single steps, the passes over which `far6`'s far set
   stands moved. `Mirror::reach_reset` is called after frame 16's drain.

3. **The guard's reading is taken after a step.** Item 7 reads "no molecule that is fine and in no element
   has every site outside the widened box" before and after each single step. Before the first single step
   the last call was a close, and a close that ends an element leaves its members fine and in no element
   until the next hand-over; such a member stands up to `OH` and its travel beyond the widened box. The
   reading is taken after each of the 64 single steps, and after every `m_frame` of `lone5`, where no element
   ends. "At rest" and "the members of an element are all coarse or all fine" are read as item 7 writes them.

4. **`m_set_rule(3)` in S5r's referee test.** Amendment 21 item 4 gives selector 3 a rule; Amendment 18 item 1
   stored 0 for it, and `tests/kernel5r_ref.rs` R0 (d) lists `(3, 0)` among its cases. That case reads `(4, 0)`
   now: a selector outside the rules stores 0. No S5r pin, no line of `gate5r.mjs` and no line of
   `plants5r.mjs` reads selector 3; L2 runs those files unchanged.

5. **refuse6** (S and M), the script §15.7's last plant needs: `m_boot`; `m_init_m(1, fnv1)`;
   `m_init_m(6, fnv1 ^ 1)`; `m_init_m(6, fnv1)`. Pinned after each call: the return, `m_n` and
   `m_init_refusals`. On S the three calls are refused (returns 0, 0, 0; `m_init_refusals` 1, 2, 3); on M the
   third returns 1 with `m_n` 1296 and `m_init_refusals` 2. L1 reads it on both modules, and L0 (g) reads the
   same in the referee.

6. **What the pins hold beside Amendment 21 item 6's.** `far_reach`: the f64
   `0.25·s + 2.0·(side5/9.0) + R_MOL` the referee formed, with which the gate takes the far set from the
   kernel's own memory. `mesh6(p)` holds the far set's count, the set's digest and the per-frame digest of
   the molecules outside it as `far6(p)` does: the set is taken after its own frame 16 and nothing is moved.
   The digest of the molecules outside the far set is `m_state_digest`'s form on those molecules: FNV-1a over
   their `R5` rows ascending, then their `V5` rows. After each of the 64 single steps and after the last step
   the scene-6 scripts pin that digest, `m_work`, `m_fine` and the three `m_ground` beside `rescue5`'s state
   digest and `m_transitions`.

7. **The plants' lists** of §15.7 are completed from the gates' own rows before the first run of
   `plants5m.mjs`, in an amendment of their own, as Amendment 19 did for S5r.

## Amendment 23, S5m after the referee's first run: L0 (b)'s record, and the kernel's links (2026-12-22)

**What was seen** before it. The referee ran every S5m script once (`examples/pin5m.rs`) and wrote
`pins5m.json`. No script halts. `fence5m`, `lone5` and `refuse6` read §15.7's and Amendment 22's hand counts.
`mesh6`'s ratio at 16 frames reads 0.5481 and 0.4426 against `free6`, and `rest5`'s 0.5444 and 0.4417 against
`free5`. The reach from frame 17 reads 19.145 and 18.982 Å against a `far_reach` of 24.993 Å, with far sets of
269 and 250 molecules. `|m_work|` after the box opens reads 7.3e-11 and 5.1e-11 kJ/mol against `B` of 3.8e-4
and 3.9e-4. L0 ran once: (a), (c), (d), (e), (f) and (g) hold, and (b) is red at its first comparison, "after
the init: R5 is not WaterMd's r". No kernel line of S5m is written and no gate of `gate5m.mjs` has run. Made
on the research lead's word of 2026-12-22, "go autonomous from here".

1. **L0 (b)'s record is handed the scene's bits.** §15.7 reads L0 (b) against "`WaterMd::from_sites` of the
   same 1,296 molecules". `from_sites` (`tip3p.rs:114`) projects each molecule it is handed onto the rigid
   geometry with one call of `shake`, and a pass of `shake` corrects every constraint before it tests its
   stop, so sites already on the geometry leave it with other last bits. Scene 6's sites are SHAKEn and then
   moved to their tile (Amendment 21 item 3), and no input gives those bits back: handed the scene's sites
   `from_sites` projects them a second time, and handed the rows moved to their tiles it projects other
   numbers. The test built the record from `Mirror`'s `R5` and compared at once, so it read the second
   projection. L0 (b) reads this way: the record is `WaterMd::from_sites(side5, R5, V5, floor5, ceil5)`;
   `Mirror`'s `R5` is then written over the record's `r`, and the record's `forces()` is called, which keeps
   or rebuilds its pair list by its own rule; from that state `Mirror` and the record are compared after the
   init and after each of 64 steps with the bath off: `r`, `v`, the site forces, `epot` and `ekin`, by bits.
   REPORTED: the largest distance the second projection moved a site.

2. **The kernel's links, in bytes no gate reads.** Three scratch values of the hand-written kernel live in
   rows §2 lays out. The referee holds none of them and no pin holds them; `gate5.mjs`, `gate5b.mjs` and
   `gate5r.mjs` read MOL5 at 0, 8 and 24, ELEM5 at 0 and 4, and CAND5 and ORDER5 at `m_alloc`'s return, and
   none of the bytes below.
   - MOL5 @28, §2's `done`, is `next`: one more than the next member above it of the molecule's element, and
     0 for an element's last member and for a molecule in no element. The close writes it where it writes
     `grp`: a birth links the cell's molecules ascending, a death zeroes its members'. The inits' clear
     zeroes it.
   - ELEM5 @8 is `first`: the element's lowest member, written at its birth.
   - Under rule 3, while a force pass runs, the upper 16 bits of a DEG5 entry hold the row's hop: the next
     molecule above it that is fine now or was at the last pass, and `n5` when there is none. The pass zeroes
     them before it reads `maxdeg5`; an entry's count stays below `n5`, under 2^16.

   With `next` and `first`, §5's composite of `m` is walked from its lowest member: the same molecules in the
   same order as "every molecule `m'` ascending with `grp[m'] = grp[m]`". "For `m` ascending, not done" is
   "for `m` ascending, the lowest member of its composite", and the refresh writes no mark. With the hop a
   row at rest now and at the last pass tests the molecules on its chain and no other (Amendment 21 item 4:
   a pair of two molecules at rest is not visited); every other row tests every molecule above it, as
   before. Each tested pair is formed by the pair test's own text, so every bit the pins hold is the
   referee's.

## Amendment 24, S5m before its staked read: L10's protocol, three readings of the gate, the lanes' second molecule, and the plants' lists (2026-12-22)

**The word.** The research lead's of 2026-12-22, "go autonomous from here". This amendment is the session's
under that word, committed alone.

**What was seen** before it. The kernel's S5m text is written by hand: `src_s5/99_water5.wat`, one text for
both modules, and `src_s5m/00_memory.wat`. `kernel_s5.wasm` builds at 171,889 bytes (1,771 over S5r's
170,118, under §15.7's estimate of 3,000 to 6,000) and `kernel_s5m.wasm` at 66,207, each with no import.
`gate5m.mjs` ran twice with `--no-l2 --no-cost`, on a first draft of the text (171,645 and 65,976 bytes) and
on the text as it stands: each time 7 of 7 gates green, L2 and L10 unread. L1: the mesh module equals the
pins after 5,593 calls and `kernel_s5.wasm` after 1,684; L5: 0.5481 and 0.4426; L6: `|m_work|` 7.3e-11 and
5.1e-11 kJ/mol against `B` 3.8e-4 and 3.9e-4; L7: far sets of 269 and 250 molecules, equal by bits from
frame 17 on. `gate5.mjs` (8 of 8) and `gate5r.mjs --no-cost` (6 of 6, S5b's 6 of 6 inside it) ran green on the
first draft's `kernel_s5.wasm` and have not run on the text as it stands. Every edit of `plants5.mjs`,
`plants5b.mjs` and `plants5r.mjs` (60) and of `plants5m.mjs` (22) applies to the text as it stands and
builds; no planted module has been run on any gate.

L10's two quantities were timed before this amendment fixed how they are read, on a machine that other
work shares: `mesh6(1)` over frames 17 to 48 on the mesh module read 2.31, 2.85 and 3.96 ms a step on the
first draft, 1.60, 1.65 and 1.73 with item 4's scans and the row's pass in it, and 1.27, 1.30 and 1.70 on the
text as it stands; `WaterMd` on the same 1,296 molecules read 5.12, 5.28 and 7.26 ms a step. The mesh
module's unframed step on scene 6 read 6.8 to 10.9 ms, and `kernel_s5.wasm`'s on scene 1 a least of 503 to
558 µs beside 499 to 518 for S5r's module. A profile of the first draft's mesh step (`node --cpu-prof`)
read 35 % of it in the scans of a composite's members (`$m_member`, `$m_marks`, `$m_centre` and the record
accessor they call) and 8 % in the travel of one molecule alone (`$m_con`, `$m_shake`); item 4's texts
answer it. So the sign of L10 was seen before item 1 was written: item 1 picks no reading out of several
that differ in sign.

1. **L10's protocol.** §15.7 reads L10 as "ms a step of `mesh6(1)` over frames 17 to 48 on the mesh module"
   against "`WaterMd`'s ms a step on the same 1,296 molecules over as many steps".
   - *The kernel's number* (`step_time5m.mjs`): `mesh6(1)`'s calls on `kernel_s5m.wasm` through frame 48;
     the `m_frame(1)` of each of frames 17 to 48 is timed alone, 32 frames of 8 steps, and the frame's
     `m_drain` is not; the 32 times summed, over 256. The program prints the state digest after frame 48
     beside the pin's.
   - *The record's number* (`examples/step_time5m.rs`): `WaterMd` built as Amendment 23 item 1 builds L0
     (b)'s record, the bath off; 128 steps, as many as 16 frames, then 256 steps timed as one batch, over
     256. The record keeps or rebuilds its pair list by its own rule inside those steps.
   - `gate5m.mjs` runs the two programs in turn, each in a process of its own, the kernel's first, five
     times. L10 is a HIT when the median of the kernel's five is under the median of the record's five.
   - REPORTED: the ten numbers, the two medians and their quotient; the mesh module's unframed step on
     scene 6 (8 batches of 32 steps after 32, least and median); `kernel_s5.wasm`'s unframed step on scene 1
     beside S5r's module, 16 alternating batches of 200 steps after 400 in one process, with the two state
     digests compared; both modules' bytes. S5r's module is kept as
     `s5r_runs/b1769a4f61f446a0f601a9f836adb4b018b910bbcd2cbf3b99a7988315a84da9.wasm`, the bytes commit
     68fd7dc0 holds as `kernel_s5.wasm`.
   - The staked read is taken with nothing else of the session's running. The gate does not measure the
     machine.

2. **The fence between its coarsen and its refine** (L3) is read on a second instance, a step at a time:
   `fence5m`'s calls through its third frame call, then `m_set_frame(7.2, 18.3, 0.0, 1.0)` and eight
   `m_advance(1)`, steps 33 to 40. After each, both molecules are coarse; after steps 34 to 40 the 18 words
   of `R5` and the 18 of `V5` are their bits after step 33; the state digest after step 40 is the digest
   after `fence5m`'s fourth frame call. Then `m_set_frame(7.2, 9.0, 0.0, 1.9)` and one step, 41, whose
   hand-over refines: neither molecule is coarse, and `R5` is its bits after step 33, the kick and the
   travel of step 41 having met the pair coarse.

3. **Amendment 21 item 7's "the sum is not zero on every axis"** is gated at the first of each window's 64
   single steps: a molecule is coarse and no component of the sum is 0.0. Over all the steps the gate
   counts those with a component at 0.0 and prints the count, which gates nothing.

4. **The lanes' second molecule, and two shorter walks** (the kernel's text; `Mirror` holds none of them and
   no pin moves).
   - Amendment 9 item 1's pair in the travel is `m` and the next molecule above it that travels: `m + 1`
     with no rule, and under a rule the next molecule above `m` that is not coarse. The coarse molecules
     between keep their own turn of the loop, which then passes over the second molecule. A lane is its
     molecule's travel bit for bit, and a coarse molecule gives `bsum_step` no term, so the terms stand in
     the order they had.
   - Amendment 12 item 1's pair test holds in its second lane the row's next molecule: `j + 1`, or in a
     row at rest the next of `j`'s chain (Amendment 23 item 2). When neither lane's molecule is inside
     `R_MOL` the row passes both at once.
   - A scan over a composite's members steps from member to member by MOL5 @28, as Amendment 23 item 2
     walks a composite, in the refresh's sums, the element's kick, the centre of the marks and the
     allocator's: the same molecules in the same order.

   Each pair, each molecule and each sum keeps its operations and their order.

5. **The plants' lists.** §15.7's table names each plant's first gate and some others. A plant is read by
   S5a's rule: the first-named gate red, and no gate outside the list red. A gate is red when its line reads
   FAIL, whatever the cause: a run that is not made because `free5` or `free6` trapped is red for the gates
   that read it. `plants5m.mjs` builds both modules for each plant, one plant at a time, and runs
   `gate5m.mjs --no-l2 --no-cost` on them, three plants at a time, no cost being read. Derived from the
   gates' rows before any planted run; a change from the stake's table is in bold.

   | plant | list, first-named first | the derivation |
   |---|---|---|
   | rule 3's coarse sites moved by rule 2's `V·dt` | L3, L1; **L6, L7** | the coarse set drifts by `V·dt` a step: L3 reads it at the first single step and on the fence. L6: the fence's pair is moved by one vector and each site rounds alone, so `U′` leaves `U`'s bits. L7: `far6` puts its far set back to the bytes of frame 16 and `mesh6`'s has drifted since, so the last step parts |
   | rule 3's coarse sites kicked by rule 2's `dv` (positions held) | L3, L1 | as staked. Every place is the unplanted run's until a refine; a refine returns `Σ ½ m RELV²` whatever its centre's velocity, `Σ m RELV` being zero, so L6 holds |
   | the impulse summed without `dt` | L4, L1 | as staked. Nothing reads `jg5` but `m_ground` |
   | the impulse summed over every site, fine and coarse | L4, L1 | as staked |
   | `m_set_rule(3)` stores 2 | L3, L1, L4; **L5, L6, L7** | rule 2's object moves and `jg5` stays 0.0. L5 where the ratio passes 1.0; L6 where `U′` leaves `U`'s bits or `\|m_work\|` passes `B`; L7 as in the first row |
   | the guard's widened box read as the box | L6, L1; **L4, L5** | `lone5`'s second molecule stands 3.6 Å and more from the centre in x: beyond the first frame's box (3.0) and inside its widened box (4.0). Read as the box it is handed up at step 1, and `m_ground(0)` after frame 1 is not 0.0. L5 where the ratio passes 1.0: every lone molecule beyond the face is at rest |
   | no molecule handed up alone | L6, L1, L7; **L3, L4** | L3 holds the guard's own reading; `lone5`: nothing is coarse in frame 2, so `m_ground(0)` does not change in it |
   | the widened box without its bound in y | L7, L1; **L3, L4, L6** | L3's guard reading is formed with the box's two bounds. `lone5`'s third frame stands 9.3 Å away in y alone: its first molecule is not handed up at step 17, two rows are absent, and `m_ground` changes in frame 4 |
   | a birth allowed in a cell that holds a coarse molecule | L1, L3; **L6, L7** | `lone5`: one element lives after the third close, which L6 counts. L7: a fine member of an element whose lowest member is coarse is never handed up, and stands within `R_MOL` of the far set |
   | the walk: a row whose first molecule is at rest visits nothing | L1, L6; **L5** | a fine molecule loses each partner at rest below it in the order. L5 where the ratio passes 1.0; L6 where a pair's Out and In fall on rows of two kinds |
   | the walk: "fine now or before" read as "fine now" | L6, L1 | as staked. An Out pair adds to no force, so every site is the unplanted run's |
   | the walk: a row at rest visits its partners from the second on | L1; **L5, L6** | the row above this one, for one partner a row |
   | scene 6's copy moved by `(t div 3, t mod 3)` | L1 | as staked. The scene is the same nine slabs under other indices, and nothing but the pins reads an index |
   | the partition of scene 6 read with 3 cells across | L1; **L5** | the middle slab is one cell a layer, whole inside the widened box. L5 where the ratio passes 1.0 |
   | the mesh module's `SITE_BYTES` left at S5's 10,368 | L1; **L3, L4, L5, L6, L7** | the forces of molecules 144 and above are never cleared: scene 6 runs away from its first steps, and where `free6` traps no run on scene 6 is made |
   | the mesh module's `$F5` at `$RELV5`'s base | L9, L1; **L4, L5, L6, L7** | the gate reads `F5` at the contract's base, which the module does not write: L4's sum is 0.0. A coarsen's `RELV` is cleared by the next force pass and a refine adds forces to velocities: `fence5m` ends with `m_work = q1`, and the liquid's runs part or halt |
   | the fine molecules of a rule-3 frame not moved | L5, L1 | as staked. Every oxygen keeps its first place, so the ratio is 1.0 by bits |
   | `m_init_m` not refused on S5's memory | L1 | as staked: `refuse6` on `kernel_s5.wasm` returns 1 or traps |
   | **a row at rest: the second lane reads the molecule next in memory** (added, item 4) | L1; L5, L6, L7 | the chain's next is taken or left on another molecule's distance. L7: that molecule can be of the far set, which `far6` moves |
   | **the pair row passes two molecules on the first lane's distance** (added, item 4) | L1; L3, L4, L5, L6, L7 | every scene loses the pairs whose second lane alone is inside `R_MOL`, unframed runs too; where `free5` or `free6` traps the runs that read it are not made |
   | **the travel's second lane travels again on its own turn** (added, item 4) | L1; L5, L6 | every second molecule that travels moves twice a step, unframed runs too |
   | **a composite's scan stops at its lowest member** (added, item 4) | L1; L3, L4, L5, L6, L7 | a coarsen turns one member coarse: on `fence5m` the pair is then one coarse and one fine, no Out row is written and `m_ground` is not 0.0; in the liquid the fine members of such elements are never handed up |

6. **L2's plants.** L2 inside `gate5m.mjs` is `gate5r.mjs --no-cost` on `kernel_s5.wasm`, which runs
   `gate5b.mjs` and `gate5.mjs`: 6 of 6, 6 of 6 and 8 of 8. "`plants5`, `plants5b` and `plants5r` whole on
   the new source" is read by running the three plant files apart, once each, on the text as it stands.

## Amendment 25, S5m after its plants' first run: a fault in one read line of the gate, and one list of S5a's plants on the new text (2026-12-22)

**The word.** The research lead's of 2026-12-22, "go autonomous from here". This amendment is the session's
under that word, committed alone before any rerun.

**What was seen** before it. The staked read was taken on the modules of commit 1c05733f. `gate5m.mjs` ran
whole twice: 9 of 9 gates green each time, and every gate line and read line of the two runs equal but L10's
read and report. L10 reads a mesh step of 1.1669 and 1.1502 ms (the medians of five) against `WaterMd`'s
5.2004 and 5.2840 ms on the same 1,296 molecules, quotients 4.46 and 4.59. Then the four plant files ran
once each on the same source: `plants5b.mjs` 12 of 12, `plants5r.mjs` 12 of 12, `plants5.mjs` 35 of 36 and
`plants5m.mjs` 20 of 22. The three that are not caught:

- `plants5.mjs`, "`MOL5` over `VB5`": M9, its named gate, is red, with M1, M3, M4, M6, M7 and M11 of its
  list, and M2, which its list does not hold. `fence5` traps, "memory access out of bounds".
- `plants5m.mjs`, "scene 6's copy moved by `(t div 3, t mod 3)`" and "the travel's second lane travels again
  on its own turn": `gate5m.mjs` ended on an uncaught error in one read line of L5 before it printed a gate
  line. No verdict was printed for either plant, and the plant file read "red none".

The other 20 of `plants5m.mjs` turn red their first-named gate and no gate outside Amendment 24's lists.

1. **The read line.** L5's first read line prints "the floor's over the same molecules" from the gate's own
   list `ratio0`, formed frame by frame from `floor6` and `free6`. The gate stops that list at the first
   frame whose value is not the pin's, where L1 fails. Under a fault that moves the unframed runs the list
   holds fewer than 16 frames, and the line took its sixteenth. The line prints "unread" when the list holds
   fewer than 16 frames. L5 gates `mesh6`'s ratio at 16 frames and reads no entry of `ratio0`; on the
   unplanted modules the list holds 512 frames, and the two runs' lines stand as printed. `ratio0` is the
   one list of the gate that a failed comparison cuts short. The gate's other lists end early only when a
   run traps, and each line that reads one asks its length first; the horizon's line reads `ratio0` only
   when it holds 512 frames.

2. **"`MOL5` over `VB5`" on the text as it stands: its list gains M2.** Since Amendment 23 item 2 the kernel
   finds a composite's lowest member through its element's `first` (ELEM5 @8), the element the molecule's
   `grp` names. With `MOL5`'s rows laid over `VB5`, `grp` is half of a velocity's double; the element's row
   it names lies outside the memory, and the load traps. Read on the planted module after the run: `fence5`'s
   first `m_frame` traps in the hand-over, where it asks whether a molecule is its composite's lowest
   member. Before S5m's text the fault gave wrong numbers and no trap, and M2 stayed green. M2 takes one of
   its reads from `fence5`. The list is M9; also M1, M2, M3, M4, M6, M7, M11: every gate of S5a. On S5a's
   own source the plant is read as `S5_RESULTS.md` records it; a list is the gates a plant is allowed to
   turn red, and the longer list changes no verdict there.

3. **The rerun.** `gate5m.mjs` whole once more with item 1's line, its gate lines and read lines compared
   with the two runs'; then `plants5.mjs` whole and `plants5m.mjs` whole, once each. `plants5b.mjs` and
   `plants5r.mjs` stand as read: no file they run is changed.

## Amendment 26, S5w before its first build: the fold, the generator's record, the bank, the placement and the counts (2026-12-23)

**The word.** The research lead's, 2026-12-22: "Update campaigns and push everything, then proceed please, go
autonomous from here, should be viable and a short path to the water cube on the walk"; and 2026-12-23: "Yes
resume, then stake the coarse clock with heat and phase after the cube placement stake is done/built/read and
reflecting as such in the tooling on main." This amendment is the session's under those words. Its stake is
`engine/SCAFFOLD.md` §15.8; the two are committed alone, before any S5w line of the referee, the pins or the
kernel exists.

**What was seen** before it: `S5M_RESULTS.md`, `pins5m.json` (the counts of coarse molecules and of live
elements a frame, the reach) and the text of `src_s5/99_water5.wat` (the minimum image, the box, the hand-over,
the close, the pair kinds, the hops, the frame's exports, the marks). No S5w gate, pin, referee line or kernel
line has run, and no scratch read was taken.

1. **A third module from the same text.** `kernel_s5w.wasm` is `src_s5w/00_memory.wat`, `src_s5/99_water5.wat`,
   `src_s5/9a_table5.wat`, `src_s5/9b_table5b.wat` and `src_s5w/9c_walk5.wat`, built by `build_s5w.sh` as
   `build_s5m.sh` builds the mesh module. `99_water5.wat` and the tables are not changed. The memory fragment,
   hand-written: memory `558 558`; `$HEAD0`, `$LEDGER` and the tables where S5 has them; `N_MAX` 1440,
   `SITE_BYTES` 103680, `MOL_BYTES` 46080, `CELLS_MAX` 324, `ELEM_BYTES` 10368, `CAND_BYTES` 69120, `IDX_BYTES`
   5760, `MARK_BYTES` 302848; `$R5` 0x1E90000, `$V5` 0x1EAA000, `$F5` 0x1EC4000, `$RELV5` 0x1EDE000, `$VB5`
   0x1EF8000 (0x1A000 each), `$MOL5` 0x1F12000, `$ELEM5` 0x1F1E000, `$CAND5` 0x1F21000, `$ORDER5` 0x1F32000,
   `$ROW5` 0x1F34000, `$DEG5` 0x1F35000, `$MTYPE5` 0x1F37000, `$SCR5` 0x1F39000, `$MARKS5` 0x1F3A000; and the
   walk's four regions, `$WALK5` 0x1F84000 (its header and tables, 8,192 bytes), `$GEN5` 0x1F86000 (1,296 rows
   of 320 bytes), `$NEXT5` 0x1FEC000 (1,440 rows of 320 bytes), `$BANK5` 0x205D000 (256 records of 10,288
   bytes), ending at 0x22E0000. A *row* is a molecule's `R5` (72 bytes), `V5`, `RELV5`, `F5` and its `MOL5`
   record (32 bytes), in that order. With no walk begun every export of `99_water5.wat` does on this module
   what it does on the mesh module, to the bit.

2. **The header.** `walk5`, i32 at 932, the four bytes between `rule5` and `guard5`: 0, and 1 once a walk is
   begun. `m_boot` and every init zero it with the rest of the header. Every other value the walk holds is in
   `$WALK5`: the focus, three i64; `gen_closes`, i64; `cz`, f64; the walk's totals `walk_work` and three
   `walk_jg`, f64; `legs`, `cap`, the bank's count, `wrefusals` and `why`, i32; the table `G_3` to `G_27`, two
   i64 each; the record's first row and count for each of 81 columns and its count for each of 324 cells; and
   the placement's scratch. `m_walk_begin` sets all of it but `wrefusals` and `why`, which nothing sets back: they
   count from the module's instantiation.

3. **Addresses, homes and columns.** `E = side5 / 9.0`. A stack's address is `(X, Y, Z)`, three i64. The cube
   is `0 ≤ X, Y < 3^26` and `0 ≤ Z < 3^25`; its *interior* is `4 ≤ X, Y ≤ 3^26 − 5` and `0 ≤ Z ≤ 3^25 − 1`. A
   molecule's *home* is its element's cell, `grp`, when `grp ≥ 0`, and its own `cell` when it is in no
   element. Its *column* is `c = home mod 81`, which is `9·iy + ix` of that cell. Under the focus
   `(FX, FY, FZ)` the column `c` holds the stack `(FX + d(c mod 9, FX), FY + d(c div 9, FY), FZ)` with
   `d(a, F) = ((a − (F mod 9) + 13) mod 9) − 4`, an offset from −4 to 4. A column *changes* at a placement
   when its stack under the new focus is not its stack under the old.

4. **The order.** The window *in order* is its molecules by column ascending, a column's molecules in the
   order they had in memory. Putting the window in order moves each molecule's row; `MOL5`'s `next` and
   `ELEM5` are rebuilt from `grp` (item 7 c); `DEG5` is zeroed whole; `VB5`, `CAND5`, `ORDER5`, `MTYPE5` and
   the marks are not moved (the fold carries type 0 alone and no allocator state; the step rewrites `VB5` and a
   frame the marks).

5. **`m_walk_begin(X, Y, Z) → i32`** (export). Refused with code 1 unless `scene5 = 6`, `n5 = 1296`,
   `rule5 = 3`, `guard5 > 0.0`, `framed5 = 0`, `steps5 = 0` and `walk5 = 0`; with code 3 unless the address is
   in the interior. A refusal here and in every `m_walk_*` function returns −1 (`m_walk_count`: 0), adds 1 to
   `wrefusals`, stores the code in `why` and changes nothing else. Otherwise, in this order: `m_frame(3)`,
   unframed, at whose third close the cells bear their elements; `m_set_frame(0.0, 0.0, 1.0e6, side5 / 12.0)`
   and `m_frame(1)`, at whose first step every element is handed up whole and every molecule in no element
   alone, after which every molecule is coarse, `steps5 = 32` and `closes5 = 4`; the window is put in order;
   the record: `$GEN5` takes the 1,296 rows as they stand, with each column's first row and count and each
   cell's count of homes, and `gen_closes ← closes5`; `cz ←` the sum of the record's oxygens' z, left to
   right from 0.0, over 1296.0; the focus; `G_3 ← 3888` and `G_(L+1) ← 27·G_L` to `G_27`, each product three
   triplings in two unsigned words with carry; the bank empty and `cap ← 256`; `legs ← 0`, the walk's totals
   0.0; `work5 ← 0.0`, the three `jg5` 0.0, `epot5 ← 0.0`, `ledger_count ← 0`; `walk5 ← 1`. Returns 1.

6. **The frame on the fold.** `m_walk_look(ox, oy, cz, half) → i32` (export): refused with code 1 unless
   `walk5 = 1`, and with code 8 unless `0.0 ≤ ox < E`, `0.0 ≤ oy < E` and `0.0 < half ≤ side5 / 12.0` each hold
   (a NaN holds none); otherwise `m_set_frame((rx·E) + ox, (ry·E) + oy, cz, half)` with `rx`, `ry` the focus's
   `X mod 9`, `Y mod 9` as f64, and 0. `m_walk_away() → i32` (export): refused with code 1 unless `walk5 = 1`;
   otherwise `fcz ← 1.0e6` and 0. `m_set_frame` itself stays an export; a frame it sets outside the focus's
   stack is the caller's breach and no gate reads one.

7. **`m_walk_place(X, Y, Z) → i32`** (export). Refused, by the first that applies: code 1 unless `walk5 = 1`;
   code 2 unless `steps5 = 8·closes5`; code 3 unless the address is in the interior; code 4 if a changing
   column holds a molecule with `coarse = 0`, `cprev = 0` or `DEG5 ≠ 0`; code 6 if a changing column holds
   more than 32 molecules; code 5 if the changing columns that are not their generated form number more than
   `cap` less the bank's count; code 7 if the new window would hold more than `N_MAX` molecules. A column is
   *its generated form* when it holds as many molecules as the record's column and, for each `k`, its `k`-th
   molecule's `R5`, `V5` and `RELV5` are the record's `k`-th row's by bits, its `grp` and its `cell` are the
   row's, and its `dwell` is `min(255, d + (closes5 − gen_closes))` with `d` the row's. Otherwise:
   (a) columns ascending, each changing column not its generated form is written to the bank's lowest free
   record under its old stack's address: `X`, `Y`, `Z` (i64 at 0, 8, 16), `n` (i32 at 24), in use (i32 at 28),
   `closes5` (i64 at 32), and from 48 its molecules' rows in the window's order.
   (b) the new window is built in `$NEXT5`, columns ascending: a column that does not change gives its
   molecules' rows as they stand, in order; a changing column gives the rows of the bank's record of its new
   stack, which is then freed, or with no such record the generator's rows of that column. An arriving row's
   `MOL5` is `coarse` 1, `cprev` 1, `grp` and `cell` the row's, `ins` 0, `afine` 0, `next` 0 and `dwell`
   `min(255, d + (closes5 − c))`, `d` the row's and `c` the record's `closes` or `gen_closes`.
   (c) `$NEXT5` is copied over `R5`, `V5`, `RELV5`, `F5` and `MOL5`; `n5` is its count; `ELEM5` is zeroed and
   rebuilt, molecules ascending: a molecule with `grp = g ≥ 0` makes row `g` alive, adds 1 to its count, is its
   `first` if the row was not alive, and otherwise is linked from the member before it (`next` of that member
   one more than this molecule's index); every `next` not so written is 0; `live5` is the rows alive; `DEG5` is
   zeroed whole.
   (d) the leg closes: `walk_work ← walk_work + work5`; each `walk_jg ← walk_jg + jg5`; `legs + 1`;
   `work5 ← 0.0`, the three `jg5 ← 0.0`, `epot5 ← 0.0`.
   (e) the focus is the new address. Returns the number of changing columns.

8. **The bank.** 256 records; `cap`, the number of them open to a placement, is 256 after `m_walk_begin`.
   `m_walk_cap(k) → i32` (export): refused with code 1 unless `walk5 = 1` and with code 9 unless
   `1 ≤ k ≤ 256` and `k` is at least the bank's count; otherwise `cap ← k` and 0. A record holds at most 32
   molecules. The bank holds no stack that is in the window.

9. **The counts.** Levels: 1 a cell; 2 a slab, the stacks `(3i + sx, 3j + sy, k)`, `sx, sy` 0 to 2; a
   composite of level `L` from 2 to 27 has the index `(X div 3^(L−1), Y div 3^(L−1), Z div 3^(L−2))` of its
   stacks; level 27 is the cube. `m_walk_count(L, j, w) → i64` (export): refused with code 1 unless
   `walk5 = 1`, and with code 9 unless `w` is 0 or 1 and (`L = 1` and `0 ≤ j < 36`) or (`2 ≤ L ≤ 26` and
   `0 ≤ j < 27`) or (`L = 27` and `j = 0`). `L = 1`: cell `j = (iz·3 + sy)·3 + sx` of the focus's slab, the
   number of the window's molecules whose home is the cell `(iz·9 + b)·9 + a`, with `(a, b)` the column of the
   slab's stack `(sx, sy)`. `2 ≤ L ≤ 26`: child `j = (jz·3 + jy)·3 + jx` of the focus's ancestor at level
   `L + 1`, the composite of level `L` with index `(3·ax + jx, 3·ay + jy, 3·az + jz)`, `a` that ancestor's
   index. `L = 27`: the cube. A composite's count is `gen + Σ (n − g)` over the bank's records and the
   window's 81 columns whose stack is inside it: `n` a record's members or a column's molecules now, `g` the
   record's count of that column, `gen` `G_L` for `L ≥ 3` and for `L = 2` the record's counts of the slab's
   nine columns added. The sum is two unsigned 64-bit words with carry and borrow; `w = 0` gives the low
   word and `w = 1` the high.

10. **The readings** (exports). `m_walk_digest() → i64`: FNV-1a 64 over, molecule by molecule below `n5`, its
    72 bytes of `R5`, of `V5`, of `RELV5`, of `F5` and its `coarse`, `cprev`, `grp`, `cell` and `dwell` (five
    i32). `m_walk_bank() → i32`: the records in use. `m_walk_bank_digest() → i64`: the sum, wrapping, over the
    records in use of FNV-1a 64 over the record's `X`, `Y`, `Z` and `n` and, member by member, the row's first
    288 bytes, its `grp`, its `cell` and `min(255, dwell + (closes5 − closes))` as i32. `m_walk_touched() →
    i32`: the window's columns that are not their generated form. `m_walk_span(k) → f64`, `k` 0 for x and 1
    for y: over the molecules with `coarse = 0` or `DEG5 ≠ 0`, `p = (d·E) + (u − (a·E))` with `u` the oxygen's
    coordinate on that axis folded as `$m_close` folds it, `u = o − (side5·floor(o / side5))`, `a` the index
    `$m_close` takes from it, `trunc(u / E)` held to 0 to 8, and `d = d(a, F)` of item 3 on that axis; the
    result is the greatest `p` less the least, 0.0 with no such molecule, and 0.0 for any other `k`.
    `m_walk_addr(c) → i64`: the focus's `X`, `Y`, `Z` for `c` = 0, 1, 2, and 0 for any other. `m_walk_legs() →
    i32`. `m_walk_work() → f64`. `m_walk_ground(c) → f64`: `walk_jg` for `c` = 0, 1, 2, and 0.0 for any other.
    `m_walk_cz() → f64`. `m_walk_refusals() → i32`: `wrefusals`. `m_walk_why() → i32`: the last refusal's
    code, 0 with none. Each but `m_walk_digest`, `m_walk_refusals` and `m_walk_why` returns 0 (0.0) with no
    walk begun and changes nothing.

11. **The scripts.** Each script runs on a module instantiated for it. Every script but `refuse` begins
    `m_boot; m_init_m(6, fnv1); m_set_rule(3); m_set_guard(side5 / 9.0); m_walk_begin(A)` and then reads
    `E = m_side() / 9.0`, `cz = m_walk_cz()` and `half = m_side() / 12.0`. A *look at* `(u, v)`, integers from
    0 to 1023, is `m_walk_look((u / 1024.0)·E, (v / 1024.0)·E, cz, half)`. A *frame* is `m_frame(1)`, the
    records of item 12 and `m_drain`. Addresses: `A0 = (4, 4, 0)`; `A1 = (13, 4, 0)`; `A0z = (4, 4, 1)`;
    `A4 = (4 + 9·2^32, 4, 0)`; `A2 = (3^25 + 4, 3^25 + 4, 423,644,304,721)`;
    `A3 = (3^26 − 5, 3^26 − 5, 3^25 − 1)`; `A3w = (3^26 − 14, 3^26 − 5, 3^25 − 1)`; `E0 = (8, 4, 0)`;
    `E2 = (3^25 − 1, 4, 0)`.
    - `home(A)`, at `A0`, `A1`, `A2`, `A3`: a look at (512, 512); 64 frames.
    - `walk(A)`, at `A0`, `A2`, `A3w`: for `h` = 1 to 512, `u = 512 + 6·(h − 1)`; when `u div 1024` is above
      its value at the frame before, `m_walk_place(A + (u div 1024, 0, 0))`; a look at (`u mod 1024`, 512); a
      frame. The placements fall before frames 87, 257 and 428.
    - `cross(A)`, at `A0`, `A2`: for `h` = 1 to 64, `u = 928 + 12·(h − 1)` and `v = 784 + 12·(h − 1)`; a
      placement by one stack in x when `u div 1024` rises (before frame 9) and by one in y when `v div 1024`
      rises (before frame 21); a look at (`u mod 1024`, `v mod 1024`); a frame.
    - `hop(A, B)`, at `(A0, A1)`, `(A0, A0z)`, `(A0, A4)`, `(A0, A3)`, `(A3, A0)`, `(A0, A0 + (3, 0, 0))`,
      `(A2, A2 + (3, 0, 0))`: a look at (512, 512); 24 frames; `m_walk_away`; a frame; `m_walk_place(B)`; a look
      at (512, 512); 16 frames; `m_walk_away`; a frame; `m_walk_place(A)`; a look at (512, 512); 24 frames.
    - `stay(A)`, at `A0`, `A3`: `hop(A, A)` without its second look: the frame stays away through the 16
      frames.
    - `edge(A)`, at `E0`, `E2`: a look at (942, 512); the counts; 128 frames, the counts after each eighth.
    - `refuse`: `m_boot`; `m_walk_begin(A0)` (−1, why 1); `m_init_m(6, fnv1)`; `m_walk_begin(A0)` (−1, 1);
      `m_set_rule(3)`; `m_walk_begin(A0)` (−1, 1); `m_set_guard(side5 / 9.0)`; `m_walk_begin` at `(3, 4, 0)`,
      `(3^26 − 4, 4, 0)`, `(4, 4, 3^25)` and `(4, 4, −1)` (each −1, 3); `m_walk_place(A0)` (−1, 1);
      `m_walk_look(0.5·E, 0.5·E, 0.0, half)` (−1, 1); `m_walk_away` (−1, 1); `m_walk_count(2, 0, 0)` (0, 1);
      `m_walk_cap(8)` (−1, 1); `m_walk_begin(A0)` (1); `m_walk_begin(A0)` (−1, 1); `m_walk_place(3, 4, 0)`
      (−1, 3); `m_walk_look(E, 0.5·E, cz, half)` (−1, 8); `m_walk_look(−1.0e-9, 0.5·E, cz, half)` (−1, 8);
      `m_walk_look(0.5·E, 0.5·E, cz, 1.0000001·half)` (−1, 8); `m_walk_look(NaN, 0.5·E, cz, half)` (−1, 8);
      `m_walk_count(0, 0, 0)`, `(1, 36, 0)`, `(2, 27, 0)`, `(27, 1, 0)`, `(28, 0, 0)` and `(2, 0, 2)` (each
      0, 9); `m_walk_cap(0)` and `m_walk_cap(257)` (each −1, 9); a look at (512, 512) (0); 4 frames;
      `m_walk_place(A1)` (−1, 4); `m_walk_place(A0)` (0: no column changes, so no column is tested);
      `m_advance(1)`; `m_walk_place(A0)` (−1, 2). Then, on the same module, the beginning of every other
      script with `A0`; `m_walk_cap(1)` (0); a look at (512, 512); 24 frames; `m_walk_away`; a frame;
      `m_walk_place(A1)` (−1, 5); `m_walk_cap(256)` (0); `m_walk_place(A1)` (81). `m_walk_refusals` reads 28
      before the second beginning, each refusal having added one, and 29 after the last call. After each
      call: its return, `m_walk_why`, `m_walk_refusals`, `m_walk_digest`.

12. **The records.** After each frame: `m_state_digest`, `m_walk_digest`, `m_marks_digest`, `m_work`, the
    three `m_ground`, `m_e_kin`, `m_e_pot`, `m_n`, `m_live`, `m_fine`, `m_skip`, `m_transitions`,
    `m_refusals`, `m_across`, `m_walk_span(0)`, `m_walk_span(1)`, `m_walk_touched`, and the drained rows' count
    and FNV-1a. After
    each placement: its return, `m_n`, `m_walk_bank`, `m_walk_bank_digest`, `m_walk_touched`, `m_walk_digest`,
    `m_walk_legs`, `m_walk_work` and the three `m_walk_ground`. At a script's end, and where `edge` says: the
    counts, which are every `m_walk_count(L, j, w)` of item 9 in the order `L`, `j`, `w`. The three addresses
    by `m_walk_addr` after `m_walk_begin` and after each placement. `m_fine`, `m_skip`, `m_transitions`,
    `m_refusals` and `m_across` are compared across scripts (W3, W4) by their change over a frame.

13. **The referee.** `Mirror` gains the walk as items 3 to 10 give it, with the cube held whole in place of
    the bank: a map from an address to a stack's rows and the `closes5` at which it left, entered for every
    stack that leaves the window; a stack is handed back from that map, and is the record's rows only at its
    first arrival. The test of the generated form serves the refusals of item 7 and the readings
    `m_walk_touched`, `m_walk_bank` and `m_walk_bank_digest` (the stacks outside the window that are not their
    generated form) and nothing else. `examples/pin5w.rs` writes `kernel/pins5w.json`;
    `tests/kernel5w_ref.rs` is W0. The referee's readings: `r` of §15.8, over every framed pass of a script;
    the sites coarse before and after a step that moved (0); inside a leg, the returned pairs whose `u_in` is
    not `u_out` by bits (0); the pair records are emptied at a placement.
    *W0 (b).* The second run is a plain `Mirror` on scene 6: `m_boot; m_init_m(6, fnv1); m_set_rule(3);
    m_set_guard(side5 / 9.0); m_frame(3); m_set_frame(0.0, 0.0, 1.0e6, side5 / 12.0); m_frame(1)`, and then
    for each look of the fold's script `m_set_frame` with the four values the fold's `m_walk_look` hands it,
    for each `m_walk_away` `fcz ← 1.0e6`, a frame for a frame, and nothing for a placement. For `edge(E0)` the
    second run's looks are `3·E` less in x. A molecule is named by its copy and row of scene 6 at the scene's
    start, `(t, q)`; the referee carries the name through every order and placement, an arriving generated
    row taking its record row's. The fold's molecule `(t, q)` that has stood in the window since the walk
    began is paired with the second run's `(t, q)`, and for `edge(E0)` with the copy one slab back in x. The
    distance is between the two oxygens, x and y by the minimum image on `side5` (the fold's x less `3·E` for
    `edge(E0)`), z as it stands. *A look at a new place* is a script's first look and, in a `hop`, each look
    after a placement. At such a look the set is the second run's molecules with every site inside the box;
    at a compared frame the set is the last such look's. The floor's run is the second run with, for each
    look at a new place, the oxygen of the lowest molecule of its set (taken on the second run) moved
    `1e-10` Å in x before the script's first look. *W0 (c)* is the fold's run with 0.01 Å added to the x of
    every site of every arriving generated row.

14. **The cost's programs (W10).** `step_time5w.mjs`: `home(A3)`'s calls on `kernel_s5w.wasm` through frame
    48; the `m_frame(1)` of each of frames 17 to 48 is timed alone and the frame's records and `m_drain` are
    not; the 32 times summed, over 256. The record's number is `examples/step_time5m.rs`, unchanged.
    `gate5w.mjs` runs the two in turn, each in a process of its own, the kernel's first, five times; W10 is a
    HIT when the median of the kernel's five is under the median of the record's five. REPORTED: the ten
    numbers, the medians and their quotient; `home(A0)`'s number by the same program; each placement of
    `walk(A0)` and of `hop(A0, A1)` timed alone in one process, the least and the median of five processes;
    the module's bytes.

15. **What a placement does not carry.** `wander5`, `mom_peak5`, `asum5`, `bsum5`, `l0_5` and `p0` are not
    set by a placement: `m_wander`, `m_mom_peak`, `m_mom_bound` and `m_energy` are not read on the fold.
    `m_alloc` and `m_use_alloc` are not read on the fold. `m_e_pot` reads 0.0 between a placement and the
    next step. Codes 6 and 7 are reached by no script: a stack holds 16 molecules on the mean and the window
    1,296.

## Amendment 27, S5w after its one review and before its first build: the reach W0 (b)'s second run needs (2026-12-23)

**The word.** Amendment 26's. **What was seen** before it: `engine/SCAFFOLD.md` §15.8 and Amendment 26 as
committed (`c1935283`), read once against `src_s5/99_water5.wat` and `crates/holon-kernel-ref/src/water5.rs`. No
S5w line of the referee, the pins or the kernel exists and nothing has run. The review was the session's own.

1. **W0 (b), the hop by three stacks.** The plain referee holds one period of the record, so it holds the stack
   `A0 − 2` where the cube holds `A0 + 7`, and `A0 + 5` where the cube holds `A0 − 4`. Each of those two columns is
   refined at one place of `hop(A0, A0 + (3, 0, 0))` and stands `3.5·E` = 21.736 Å or more in x from the frame's
   centre at the other. The second run is therefore the unfolded cube for that script while `r < 3.5·E`, a
   narrower bar than the seam's 23.989 Å. `tests/kernel5w_ref.rs` reads `r` over that script and asserts
   `r < 3.5·E` before it reads (b) from it. An `r` of `3.5·E` or more stops the test with that line: a fault of
   the comparator, answered by an amendment committed alone before a rerun, and not branch (b). S5m read `r` at
   18.98 to 19.45 Å. `cross(A0)` needs no such bar: the stacks that leave it were never refined, and the test
   asserts that its bank holds nothing throughout. `edge(E0)` makes no placement.

2. **The placement's test of `cprev`.** `$m_forces` ends each framed pass with `cprev ← coarse` for every
   molecule, so after a whole step a molecule's `cprev` is its `coarse`, and item 7's test `cprev = 0` never fires
   alone. It stays as written; the kernel and the referee both make it. A molecule handed up at the last step
   with no fine molecule inside `R_MOL` reads `coarse = 1`, `cprev = 1` and `DEG5 = 0`: its pairs with the coarse
   set went to `pe_out` in that pass, it is at rest from that pass on, and a placement takes it.

3. **Read and found as Amendment 26 says.** `$m_forces` zeroes `F5` and `DEG5` whole at each pass and a wall's
   push is a function of the molecule's own `R5`, so a molecule at rest with `DEG5 = 0` holds the `F5` its
   generated row holds. `$m_step` copies `VB5` from `V5` at its start, and writes `ekin5`, `kb5`, `ekmean5`,
   `etest5` and `elf5` before it reads them. `afine` is read under `mode5 = 2` alone. `$m_refresh` reads `epot5`
   on both sides of one difference, which is why a placement and `m_walk_begin` set it to 0.0. Nothing else the
   step reads outlives a placement but the counters item 12 compares by their change and the fields item 15
   lists.

No gate's HIT, no script, no plant and no branch of §15.8 changes.

## Amendment 28, S5w before its first read: W0 (b)'s second run for `edge(E0)`, and the passes `r` is read over (2026-12-23)

**The word.** Amendment 26's. **What was seen** before it: the referee's walk (`src/water5/walk.rs` and
`src/water5w.rs`, uncommitted) run once from scratch programs through every script of Amendment 26 item 11 and
through W0 (b) and (c). No test of W0 exists, no pin is written and no line of the kernel's walk exists. Seen:

- Every script ran to its end. The placements returned 9, 9, 9 (`walk`), 9, 9 (`cross`), 81, 81 (each of the
  five far hops), 27, 27 (each hop by three) and 0, 0 (`stay`). In the 20 scripts of item 11 before `refuse`
  no site at rest moved and no returned pair was unequal. `refuse` ended at 29 refusals, the count item 11
  gives. In the hop by three one molecule left with a stack it had moved into and came back with it: `m_n`
  read 1,295 between the two placements.
- `r` over the passes after `m_walk_begin` returns: 17.304 Å (`home`, every `hop`, `stay`), 18.113 Å (`cross`),
  18.389 Å (`edge`), 19.367 Å (`walk`). With the passes inside `m_walk_begin` counted: 27.946 Å, `side5 / 2`,
  in every script.
- W0 (b) as staked, the fold's distance over the floor in Å at frames 16, 32, 48 and 64. `cross(A0)`:
  6.47e-12 / 2.08e-10, 1.25e-10 / 6.46e-9, 6.82e-9 / 8.99e-8, 3.64e-7 / 5.78e-6; its bank held nothing.
  `hop(A0, A0 + (3, 0, 0))`: 3.06e-12 / 1.14e-9, 7.77e-13 / 5.74e-11, 2.92e-11 / 1.32e-8, 6.46e-10 / 4.15e-7.
  `edge(E0)` against the plain referee three stacks back: 1.80e-11 / 7.14e-11, 6.28e-10 / 1.48e-9,
  2.07e-7 / 7.80e-8, 6.55e-6 / 4.83e-6: over the floor at frames 48 and 64.
- W0 (c): 1.24e-4 Å against a floor of 5.74e-11 Å at frame 32.
- Three more runs, made to read the cause. Two runs of the plain referee, the second three stacks back, with
  no fold in either: 1.82e-11, 8.42e-10, 3.08e-7 and 9.83e-6 against the same four floors, over the floor at
  frames 48 and 64. The same six stacks back: 1.19e-11 / 7.19e-11, 1.58e-10 / 1.36e-9, 1.00e-8 / 1.47e-7,
  8.05e-7 / 3.83e-6, under it at all four. `edge(E0)` on the fold against the plain referee at the fold's own
  looks: 1.83e-12 / 6.90e-11, 3.07e-10 / 1.67e-9, 1.01e-7 / 4.24e-7, 3.28e-6 / 1.54e-5, under it at all four.
- `edge`: the two composites on either side of the boundary read `G − k` and `G + k` with `k` of 1 to 5 at 14
  of the 17 reads, the same `k` at `E0`'s level 3 and at `E2`'s level 26.

1. **W0 (b), `edge(E0)`.** The staked second run stands three stacks back because scene 6 repeats by three
   stacks within rounding. That rounding is a different last bit on the molecules of each copy, and two runs
   of the plain referee so related part from one another faster than two runs one molecule's `1e-10` Å apart:
   over the floor three stacks back, under it six stacks back. The staked comparison therefore reads the
   record's translate, and is red or green by that draw with or without the fold. For `edge(E0)` the second
   run is the plain referee at the fold's own looks, as for `cross(A0)` and the `hop`: `m_set_frame` with the
   four values the fold's `m_walk_look` hands it, and the fold's molecule `(t, q)` paired with the second
   run's `(t, q)`. It is the cube modulo the record's period, which is the unfolded cube for that script while
   `2r + R_MOL < 9E` (§15.8, the seam); `tests/kernel5w_ref.rs` asserts that bar over the script before it
   reads (b) from it. The comparison three stacks back is REPORTED at the four frames, the fold's and the
   plain referee's own beside the floor; no gate and no branch reads it.

2. **The passes `r` is read over.** `r` is read over the framed passes after `m_walk_begin` returns. The
   generator's fourth frame hands all 1,296 molecules up at its first pass: every pair inside `R_MOL` is then
   an `Out` pair, across the window's edge as anywhere, and `r` over that pass is `side5 / 2`. Until
   `m_walk_begin` returns the window is the whole record, which repeats by nine stacks exactly: a pair across
   its edge is the record's own pair, its energy is put out, and it adds no force. §15.8's seam is the edge of
   a window that stands for nine stacks of the cube, which it does from `m_walk_begin`'s return. W6's first
   clause, Amendment 27 item 1's bar and item 1's bar here read `r` so. The referee's other readings (a site
   at rest that moved, a returned pair unequal) run from the scene's start.

W0 (b)'s second run for `edge(E0)` and the passes `r` covers change as items 1 and 2 give them. No other
gate's HIT, no script, no plant and no branch of §15.8 changes.

## Amendment 29, S5w before its staked read: the plants' lists, two plants added, the gate's readings and the lookup's place (2026-12-23)

**The word.** The research lead's of 2026-12-22, "go autonomous from here", and of 2026-12-23, "Yes resume, then
stake the coarse clock with heat and phase after the cube placement stake is done/built/read". This amendment
is the session's under those words, committed alone.

**What was seen** before it. W0 read 7 of 7 and `pins5w.json` was written (commit 782e30ce). The kernel's fold
is written by hand, `src_s5w/9c_walk5.wat` beside `src_s5w/00_memory.wat`; no function of `src_s5/99_water5.wat`
is changed. `kernel_s5w.wasm` built at 73,583 bytes with no import (commit 110b8be2), and `gate5w.mjs --no-cost`
read 8 of 8 at its first run, W10 unread. W1: the walk module equals the pins after 4,690 calls and 74,048 words
of counts, and with no walk begun reprints `mesh6(1)` over 512 frames. W3: equal records within each of the
seven groups. W4: the window's digest after the second placement is `0xa903a15271477ff3` in `hop(A0, A1)` and
in `stay(A0)`, and the 24 frames after are equal. W5: 1,352 sums close at 52 reads, the cube reads `16·3^77`,
and `edge`'s `k` is 0, −1, 0, −2, 0, −2, −3, −4, −5, −3, −5, −4, −4, −3, −3, −5, −3 at the 17 reads, the same
at level 3 and at level 26. W6: `r` at most 19.367 Å against 23.989 Å; the kernel's span at most 35.835 Å and
35.114 Å against 47.979 Å; at most 20 of 81 columns not generated. W7: 29 refusals by hand; the placements'
returns as staked; the bank holds 11 stacks after `place(A1)` and 10 after `place(A0)`.
The text changed once after that run (commit fc23bc8f, item 3 here): 73,587 bytes, sha256 `03acb46e…b6e0`;
the gate read 8 of 8 again and every gate line and read line equals the first run's.
`step_time5w.mjs` ran once on each of its three programs, on a machine other work shared: `home(A3)` 1.0792 ms
a step, `home(A0)` 1.0008; the five placements 0.58, 0.29, 0.19, 0.62 and 0.61 ms. `WaterMd` on the same 1,296
molecules read 5.20 to 5.31 ms a step at S5m's read (`S5M_RESULTS.md`, L10). So the sign of W10 was seen before
this amendment, which changes nothing of W10's protocol (Amendment 26 item 14).
One scratch program read the unplanted module's memory: after `m_walk_begin`, and after "`m_walk_away`; a
frame", all 1,296 molecules are coarse, a molecule's three sites hold one `V5`, and no molecule's `V5` equals
its `RELV5` by bits; `stay(A0)`'s first placement, of no column, changes the window's digest (the pins hold the
same: `0xbe3b7ea42633d915` after frame 25 and `0xb9a1c344b74bb9a1` after the placement).
Every edit of `plants5w.mjs` (23 plants) applies exactly once to the text as it stands and builds. No planted
module has been run on any gate or timed.

1. **How a plant is read.** By S5a's rule, as Amendment 24 item 5 states it: the first-named gate red, and no
   gate outside the list red. A gate is red when its line reads FAIL, whatever the cause. A script that halts
   (a placement refused where the script makes one, or a trap) is red for every gate that reads it: W1; W3 for
   its group; W4 for `hop(A0, A1)` and `stay(A0)`; W5, W6 and W7 for any script. `plants5w.mjs` builds one
   plant at a time and runs `gate5w.mjs --no-cost` on each, three at a time; the plant that is read with the
   cost runs alone after the others.

2. **The gate's readings**, where §15.8's rows leave one open, as `gate5w.mjs` takes them.
   - *The counters' change over a frame* (Amendment 26 item 12): the first frame's change is from the reading
     taken when `m_walk_begin` returns.
   - *W4*: the window's digest after the second placement; each of the 21 readings after each of frames 43 to
     66; the counts at the two scripts' ends. The bank's count and digest are not compared.
   - *W5*: the composites of level `L` that `m_walk_count` gives (36 cells at level 1, 27 children at levels 2
     to 26) add to the count of the focus's ancestor at level `L + 1`: child `(jz·3 + jy)·3 + jx` of level
     `L + 1`, `jx = (FX div 3^L) mod 3`, `jy = (FY div 3^L) mod 3`, `jz = (FZ div 3^(L−1)) mod 3`, and for
     `L = 26` the cube. `edge`: the two composites are children 0 and 1 of level 3 (`E0`) and of level 26
     (`E2`); `k` is child 1's count less `G`; at each of the 17 reads child 0 reads `G − k` and the two scripts
     read one `k`; `k ≠ 0` at one read or more.
   - *W6*: a column's molecules are those with their home in it, in memory order, against the record's rows of
     that column in the record's order; the record is read from `$GEN5` when `m_walk_begin` returns.
   - *W7*: `stay`'s bank is read after every frame and every placement; "the stacks that `m_walk_touched` read
     before that call" is their number.
   - *W9*: 24 regions: the header's 968 bytes, S0's ledger and S5's four tables as `pins5b.json` lists them,
     and the 18 regions of Amendment 26 item 1 at their sizes.
   - *W1's second clause*: with no walk begun the gate also reads that every reading of Amendment 26 item 10
     but `m_walk_digest` is 0 and that the readings change neither digest.

3. **The lookup's place** (Amendment 26 item 7). Code 7's count is formed from the bank as it stands before
   (a); (b) looks each arriving stack up after (a) has written the bank. No stack both leaves and arrives at
   one placement, so the two lookups find the same records, and the referee holds the same order. The
   kernel's first text (110b8be2) looked up once, before (a), and (b) read the stored result: under the plant
   "the bank's key compared on its low 32 bits" that text changes no reading of any script, because the bank
   is empty at `hop(A0, A4)`'s first placement and holds the home's records alone at its second. Derived from
   the text; no plant was run. The text of fc23bc8f looks up in (b).

4. **The plants' lists.** §15.8's table names each plant's first gate and some others. Derived from the gates'
   rows and the kernel's text before any planted run; a change from the stake's table is in bold.

   | plant | list, first-named first | the fault as planted, and the derivation |
   |---|---|---|
   | a banked member's `RELV5` written from its `V5` | W4, W1 | as staked. In (a) each banked row's `RELV5` is overwritten by its `V5`. `hop(A0, A1)`'s 11 stacks return with it, the digest covers `RELV5`, and `stay(A0)` banks nothing. W1 from the bank's digest after the first placement. The scripts of a group bank alike |
   | a banked stack's members returned in reverse order | W4, W1 | as staked. The digest runs molecule by molecule and a stack holds 13 to 19 |
   | a returning member's closes not advanced | W4, W1 | as staked. The 11 stacks return with the `dwell` they left with, 17 closes short of `stay`'s |
   | a generated member's closes not advanced | W4, W1 | as staked. An arriving generated stack bears the record's `dwell`, so by item 7's own test it is not its generated form: at `place(A0)` all 81 stacks of `A1` go to the bank (81 ≤ 256 − 11) and 70 columns arrive with the record's `dwell`, which the digest covers. `m_walk_touched` reads 81 before that call and the bank holds 81 after it, so W7's clause holds; each such stack adds `n − g = 0` to a count |
   | `m_work` not started again at a placement | W4, W1 | as staked. `m_work` after frame 43 carries the two legs before it, and the second leg's work is 15.11 kJ/mol in `hop(A0, A1)` and 0.0 in `stay(A0)` (the pins' `m_walk_work`: 66.99 then 82.10, and 66.99 twice) |
   | a placement of no column leaves the window's order as it stands | W4, W1 | as staked. A placement of no column skips (c). `stay(A0)`'s window keeps the order `m_walk_begin` gave it; `hop`'s is built whole |
   | the bank's key compared on its low 32 bits | W3, W1 | as staked, on the text of item 3. X is compared on its low 32 bits. At `hop(A0, A4)`'s `place(A4)`, (b) finds for each stack of `A4` the record (a) wrote for the stack of `A0` in its column, 9·2^32 away: the bank holds 0 stacks after the placement and 11 in `hop(A0, A1)`. No other script holds two addresses equal in X's low 32 bits |
   | the layer left out of the bank's key and of a column's stack | W3, W1, W7 | as staked: `hop(A0, A0z)`'s placements return 0 |
   | the carry dropped where a count is tripled | W5, W1 | as staked: `G_13 = 16·3^35` is under 2^64 and `G_14` is not |
   | a generated count stepped by 9 for 27 at one level | W5, W1 | as staked: `G_9 = 9·G_8` |
   | the window's columns left out of a composite's count | W5, W1 | as staked. The cells are counted from the window and the slab from the record: `hop(A0, A1)` ends with 141 in the focus's slab and 144 in the record's |
   | a placement's test of rest left out | W7, W1 | as staked: `refuse`'s `m_walk_place(A1)` with matter in play returns 81 |
   | a placement's test of the closed frame left out | W7, W1 | as staked: `refuse`'s placement inside a frame returns 0 |
   | an address outside the cube's interior not refused | W7, W1 | as staked. X's lower bound of 4 is read as 0: `m_walk_begin(3, 4, 0)` returns 1 |
   | the look's centre four stacks from the focus | W6, W1; **W3, W5, W7** | the box stands on the seam and `home`'s span is 9E less a fraction. In `walk` and `cross` the columns that leave at the first placement hold fine molecules: it is refused with code 4 and the script halts, which W3 reads for the two groups and W5 and W7 for the five scripts |
   | the look's centre in the column after the focus's | W1; **W3, W5, W6, W7** | the frame's centre stands up to 2E from the focus's column's corner, and in `walk` the matter in play reaches 3.12E from it (19.367 Å): 5.12E against the seam at 5E. W6 where that matter passes the seam at a frame's end; W3, W5 and W7 where it stands in a column that leaves at a placement, which is then refused; W5 also where no molecule of `edge` changes its composite |
   | a kept column's molecules ordered in reverse | W1 | as staked. `hop(A0, A1)` keeps no column; `stay(A0)` keeps all 81 twice and the second reversal restores the order, so W4 holds. The gate's own count of the generated form and `m_walk_touched` take a column's molecules in one order |
   | an arriving member's `cprev` left 0 | W1; **W4** | the digest covers `cprev`: after the second placement it is 0 in all 1,296 molecules of `hop(A0, A1)` and in none of `stay(A0)`. At the next step each arriving molecule's row is walked as fine before, and `m_work` puts each pair's energy out once |
   | the generator's record taken before the hand-up | W1; **W5** | `m_walk_begin` without its frame looking away: `closes5` is 3 and the record holds the molecules fine. Once handed up no column equals the record, so every stack that leaves is banked; `refuse`'s returns are as counted by hand, and `hop(A0, A1)` banks what `m_walk_touched` read. W5 where no molecule of `edge` changes its composite |
   | an element's `first` not rebuilt at a placement | W1; **W6** | after a placement every element's `first` reads 0: no molecule above molecule 0 is its element's lowest member, and no element but the one that holds molecule 0 is handed up or refined. An element fine at a placement of `walk` stays fine behind the frame: W6 where one stands farther than `9E − R_MOL` from the matter in play ahead |
   | the bank's base at the scratch window's | W9, W1, W4; **W3, W5, W6, W7** | (b) writes the new window over the records (a) wrote: the banked stacks are lost, a record's header holds a row's bytes, and `m_walk_bank_digest` runs as many rows as those bytes say. Where it runs past the memory the script halts |
   | **`kernel_s5m.wasm` with one byte changed** (added, item 5) | W2 | the gate is handed a copy with its last byte changed; no other gate reads the older modules |
   | **an idle loop in every step** (added, item 5) | W10 | 8,000,000 turns of a multiply and an add at the head of `$m_step`, its last word stored in the walk's scratch word, which no digest covers. A loop of 8,000,000 turns read 9.5 to 9.7 ms alone in a module of its own, above `WaterMd`'s step |

5. **Two plants added.** §15.8's table holds no plant for W2 or for W10. W2's: `gate5w.mjs` takes the two
   older modules' paths as its second and third arguments, and the plant hands it `kernel_s5m.wasm` with one
   byte changed. W10's: the plant above, read by `gate5w.mjs` with the cost, alone on the machine: W10 red and
   W1 to W9 green.

No gate's HIT, no script, no pin and no branch of §15.8 changes.
