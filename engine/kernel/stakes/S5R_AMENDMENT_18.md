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
