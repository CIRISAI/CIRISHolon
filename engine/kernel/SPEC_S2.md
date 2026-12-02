# The kernel, S2: charge and the links. The contract every fragment is written against

`engine/SCAFFOLD.md` §12 is the stake. `SPEC.md` and `SPEC_S1.md` stay in force; S2 adds a
third tier and changes one line: the memory is `(memory 482 482)`. Names, offsets and
operation order here are binding: the gates compare bits.

## 1. The chain

LINKS-1's chain (`holon_unify::links`, `Chain::su(2, 4, x, mu)`): four sites, two colours, SU(2)
links eliminated on the open chain, `W = x Σ hop + μ Σ (−1)^n N_n + Σ_{n=0}^{2} L_n·L_n`, at
`x = 1`, `μ = 0.5`, WITHOUT the singlet penalty (`coef_w0`, not `coef_w`, which adds `λ C_tot`). The Hilbert space is the neutral-number sector: two fermions of each
colour, 36 basis states, indexed as the rows of `Chain::dense` (the kernel never decodes an
index: every table is already in this order). The carried state is 36 complex
amplitudes, `re, im` as f64, 576 bytes.

The tier does not know the operator. It reads four kinds of DERIVED table, written by the
referee from `links.rs` into the generated fragment `src/91_table2.wat` as data segments:

- **PROP2**, the propagator `U = exp(−i W dt)`, `dt = 1/8`: 36 rows of 36 complex entries,
  row-major, `re, im` as f64 (20 736 bytes).
- **OPS2**, nine observables, each in a 4 096-byte slot `k`: `i32 n_pairs` at 0, the diagonal
  `d[0..36]` as f64 at 8, then `n_pairs` records at 296, each `i32 i` @0, `i32 j` @4, `f64 h`
  @8 (16 bytes, `i < j`, sorted by `(i, j)`; a real symmetric operator's upper triangle, entries
  with `h == 0.0` omitted). Slots: 0 `W`; 1 the Casimir `C_tot`; 2 to 5 the site numbers
  `N_0 … N_3`; 6 to 8 the link fluxes `L_0·L_0`, `L_1·L_1`, `L_2·L_2`.
- **INIT2**, three starting states of 576 bytes: 0 the strong-coupling vacuum (even sites
  full, odd empty: one basis state); 1 the string, sites 0 and 3 each holding one fermion in the
  colour singlet and site 2 full (the two basis states that differ by swapping the colours of
  sites 0 and 3, amplitudes `±1/√2`: the first positive, the second's sign the one that gives
  `C_tot = 0`); 2 the open state, colour 1 on sites 0 and 1 and
  colour 2 on sites 2 and 3 (one basis state, not a singlet).

**Step** (`$g_step`): `SCR2[s] = Σ_{j=0}^{35} U[s][j] · ψ[j]` for `s = 0..35`, each sum left to
right from `(0.0, 0.0)`, each product `re = (u_re · ψ_re) − (u_im · ψ_im)`,
`im = (u_re · ψ_im) + (u_im · ψ_re)`, added as `acc_re = acc_re + re`, `acc_im = acc_im + im`;
then copy SCR2 to STATE2; `t2 ← t2 + 1`.

**Expectation** (`$g_expect(slot) → f64`): `acc = 0.0`; for `s = 0..35`:
`acc = acc + d[s] · ((re_s · re_s) + (im_s · im_s))`; then for each pair record in order:
`acc = acc + (2.0 · h) · ((re_i · re_j) + (im_i · im_j))`.

**Norm** (`$g_norm_fine`): `Σ_s (re_s · re_s) + (im_s · im_s)`, left to right from `0.0`.

## 2. Closed, or refused

A record is CLOSED iff `f64.abs($g_expect(1)) <= 1e-9` (the colour Casimir of the whole chain
is zero: a singlet; `1e-9` is LINKS-1's bar). `$g_coarsen → i32`:

- closed: `e ← $g_expect(0)`; copy STATE2 to BANK2; zero STATE2; `bank_t2 ← t2`;
  `bank_e2 ← e`; `state2 ← 1`; post `(tier 2, dir 1, quantity e, t = t2, price = cpp2)` to the
  shared ledger; return 1.
- not closed: `refusals2 ← refusals2 + 1`; nothing else changes; return 0.

`$g_refine`: `target ← t2`; copy BANK2 to STATE2; `t2 ← bank_t2`; `$g_step` until
`t2 = target`; `state2 ← 0`; post `(tier 2, dir 2, quantity $g_expect(0))`.

The coarse law: the closed record's totals do not change. Coarse `g_norm = 1.0`,
`g_energy = bank_e2`, `g_casimir = 0.0`; a coarse step is `t2 ← t2 + n`.

## 3. Memory added

| offset | type | name |
|---|---|---|
| 192 | i64 | t2 |
| 200 | i32 | state2 (0 fine, 1 coarse) |
| 204 | i32 | refusals2 |
| 208 | i64 | bank_t2 |
| 216 | f64 | cpp2 |
| 224 | i32 | mark_count2 |
| 228 | i32 | init_kind2 |
| 232 | f64 | bank_e2 |

| base | size | name |
|---|---|---|
| 0x1E00000 | 576 | STATE2 |
| 0x1E00400 | 576 | SCR2 |
| 0x1E00800 | 576 | BANK2 |
| 0x1E00C00 | 8 × 52 | MARKS2 |
| 0x1E01000 | 3 × 576 | INIT2 (data) |
| 0x1E02000 | 9 × 4096 | OPS2 (data) |
| 0x1E10000 | 20 736 | PROP2 (data) |

Globals (appended to `00_memory.wat`): `$STATE2`, `$SCR2`, `$BANK2`, `$MARKS2`, `$INIT2`,
`$OPS2`, `$PROP2`, with these bases. Data segments are active segments at fixed offsets
(`(data (i32.const 0x…) "\..")`); no bulk-memory instruction is used.

## 4. The fragment `src/90_links2.wat` and its exports

`g_init(kind i32)` (copy INIT2 slot `kind` to STATE2; zero BANK2; `t2 ← 0`, `state2 ← 0`,
`refusals2 ← 0`, `bank_t2 ← 0`, `cpp2 ← 1.0`, `mark_count2 ← 0`, `init_kind2 ← kind`,
`bank_e2 ← 0.0`, `ledger_count ← 0`); `g_set_view(cpp f64)`; `g_frame(n i32) → i32`
(transition first: want fine iff `cpp2 <= 1.0`; fine and want coarse → `$g_coarsen`, and if it
refuses the tier stays fine: one attempt, and one refusal, per `g_frame` call made while coarse
is wanted; coarse and want fine → `$g_refine`; then fine: `$g_step` `n`
times, coarse: `t2 ← t2 + n`; then `$g_marks`; returns `mark_count2`); `g_t → i64`;
`g_state → i32`; `g_refusals → i32`; `g_norm → f64`; `g_energy → f64`; `g_casimir → f64`
(fine: `$g_norm_fine`, `$g_expect(0)`, `$g_expect(1)`; coarse as §2);
`g_site(n i32) → f64` (`$g_expect(2 + n)`, fine only; coarse returns `0.0`);
`g_flux(n i32) → f64` (`$g_expect(6 + n)`, likewise); `g_state_digest → i64` (FNV-1a 64 over
STATE2's 576 bytes); `g_marks_digest → i64` (over MARKS2 `[0, mark_count2 · 52)`).

**Marks** (52-byte records as `SPEC.md` §7, at MARKS2; detail, variant, angle zero; every
`rgba = (255, 255, 255, 255)`). `$g_marks` sets `mark_count2 ← 0`, then:

- Fine, the four sites `n = 0..3`: kind 7 (Sphere); `pos = (f32(f64(n) − 1.5), 0, 0)`;
  `size = (r, r, r)` with `r = f32(0.25 · g_site(n))`; `aux = (f32(g_site(n)), 0, 0)`;
  `tag = 0`; `flags = 0`.
- Fine, the three links `n = 0..2`: kind 8 (Rod); `pos = (f32(f64(n) − 1.0), 0, 0)`;
  `size = (1, w, w)` with `w = f32(0.125 · g_flux(n))`; `aux = (f32(g_flux(n)), 0, 0)`;
  `tag = 0`; `flags = 0`.
- The holon, always, last: kind 7; `pos = (0, 0, 0)`; `size = (2, 2, 2)`;
  `aux = (f32(g_energy), f32(g_casimir), 0)`; `tag = 1`; `flags = 1 | state2 << 1`.

## 5. The referee

`holon-kernel-ref` gains a dependency on `holon-unify` (zero-dependency itself) and:
`src/links2.rs`: `tables() -> Tables` (W and the Casimir from `Chain::su(2, 4, 1.0, 0.5)`'s
`dense(&coef_w0())` and `dense(&coef_casimir())`; the site numbers and link fluxes built by its
own second construction and checked against `links.rs` through
`W = x·hop + μ Σ (−1)^n N_n + Σ L_n·L_n`; the propagator from a Jacobi eigen-decomposition
with vectors; the three starting states), `Kernel2` (the mirror of §1 to §4), and
`examples/pin2.rs`, which writes `kernel/src/91_table2.wat` and `kernel/pins2.json`.

## 6. The scripts (`gate2.mjs` and `pin2.rs` run the same)

- **straight2(k)**, `k = 0, 1, 2`: `g_init(k)`; 64 × `g_frame(1)`. Pinned per frame: norm,
  energy, Casimir, `g_state_digest`, `g_marks_digest`, `mark_count2`.
- **zoom2**: `g_init(1)`; 16 × `g_frame(1)`; `g_set_view(4)`; `g_frame(32)`; `g_set_view(1)`;
  16 × `g_frame(1)`. Pinned after each call: marks digest and count; at the end the state
  digest, `g_refusals` and the ledger bytes.
- **refuse2**: `g_init(2)`; 16 × `g_frame(1)`; `g_set_view(4)`; 8 × `g_frame(1)`;
  `g_set_view(1)`; 40 × `g_frame(1)`. Pinned after each call: state digest, marks digest and
  count; at the end `g_refusals` and `ledger_count`.
