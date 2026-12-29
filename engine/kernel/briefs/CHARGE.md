# Brief 47: charge on the links of the walk

Build mode, proposed. No code is written and the research lead has not ruled on this brief. It names the first tier
of a plasma in the kernel: the walk in a field on the links, with a ledger of charge kept in whole numbers. The
theorems it stands on are in `lean/CIRISHolon/LinkField.lean`, `LinkGauss.lean`, `WordCurrent.lean`, `LinkTurn.lean`
and `LinkLedger.lean`; `conformance/unify/LINK_FIELD_PAID.md` says what was checked and where. The tiers after this
one, and what each is held to, are in `study/forward/kernel.plasma/CERTIFY.md`. This file is edited in place as the
build learns.

## 1. What it does

- **It puts a field on the links.** S1's walk (`SPEC_S1.md`) moves the `+` part of a spinor one way and the `−` part
  the other. Here every link between two sites carries a whole number of quarter turns, and a part that crosses a
  link is turned by that number times its charge in thirds.
- **It keeps a ledger.** Each link also carries its own field, a whole number. A sub-step takes the charge that
  crossed a link off that link's field. The Gauss residual, the field's divergence minus the charge, reads 0 at every
  site after every call.
- **It carries several fields at once**, each with a word's charge in thirds, in one link field and one ledger.
- **Its demo.** Two opposite charges of one unit stand three half-cells apart with their string of field between
  them. The beat runs in a flux of a quarter turn a cell. The page draws both densities, the links' field and the
  residual beside it.
- **What it hands up.** The long run with rounded amplitudes on the same ledger; the links' own step, once B7b says
  what it is; the fold of like blocks; the GPU's twin, whose values are whole numbers throughout.
- **Not in it, each a question of its own.** A step of the links' own: no curl term and no change of a link's angle
  from its field, so no wave on the links and no force between two charges (B7b). A contact between two fields (A9b,
  A10). A filled sea (A11). Whether a word is a label on a field or a corner of one (campaign 90, issue #559). The
  source `B_w` and the continuity run (B17a). The Ward run (B11). The rate at which a hand gains or loses charge
  (B20). A run past the exact range of whole numbers (part 2).

**The set, the reader, the joint.**

| misfit | what holds here |
|---|---|
| M-LONE-READ-FOR-A-JOINT | the set is the fields, the links and the ledger together. One field with a charge and no partner cannot stand on the torus: its residual is not 0 and refusal 1 stops it. |
| M-READER-LEFT-OUT | no reader is in this tier. The kept reader of the beat, turned at every hop, is left out, and what is dropped with it is the read's mass and the third pattern. `LinkTurn.covariant_twiceTurn` says what a read's hops must carry when it enters: the link. |
| M-JOINT-NOT-MEASURED | the joint held is the residual, one number a site over all sixteen fields and all three axes of the ledger, and it is formed after every call. G4 holds the fields and the ledger together under one transformation. The joint of three reads with their order changed is measured by nobody. |

## 2. Basis and justification

**It is a build** by `BUILD_MODE.md` section 1. The tier's law is a set of identities with proofs, and its walk is S1's,
met by bits. Every open question above is left out of it. Two things are said of the basis: the theorems of the five
Lean files were checked on one machine and CI's Lean job has not run on them, and each row says which; the numbers
nobody has read are part 6's.

"Library" is a file built here with the library root. "Alone" is a file checked here by itself with no error; it is
not in the root's list of imports at the commit that carries this text.

| what the build stands on | number | where | standing |
|---|---|---|---|
| the sub-step, the frame, and that every amplitude is a whole number over `2^(4t)` in frame 0's order | exact in f64 to frame 13 | `SPEC_S1.md` 9 to 46 | run, met by bits |
| the three frames of the beat | halvings `4, 3, 3`, 10 a beat | `SPEC_S1P.md` 12 to 23; `StraightLine.frame` 156 | proved, on main |
| S1's whole-number walk on `32³`, four i32 a site | 7 frames; the norm reads `2^(8t)` | `SPEC_S1.md` 120 to 126, `S1_RESULTS.md` Y1; `pins3.json`, `exact3` | run, met by bits |
| the step in a link field is a bijection, and with the sites and the links transformed together it is the transformed step | exact, every link field | `LinkField.linkHopPerm` 192, `linkHop_gauge` 261, `linkRun_gauge` 276 | library, not CI |
| the sites transformed without the links pass a step only where the two ends' angles act alike | exact | `LinkField.links_needed` 307 | library, not CI |
| the charge that crosses a link is the same sum in every link field, and it is what turning that one link turns | exact | `LinkField.coupled_local_law` 720, `link_turns_what_current_counts` 903 | library, not CI |
| a step that takes its current off the links it crossed keeps the residual at every site; one that leaves it on moves the residual by the current's divergence | exact | `LinkField.gauss_kept` 1007, `gauss_without_deposit` 1025 | library, not CI |
| a quarter turn takes whole numbers to whole numbers and keeps the density | four values: `1, i, −1, −i` | `LinkLedger.quarter_values` 68, `invariant_quarter` 107 | alone, not CI |
| values doubled on the site, the ledger times 4 after its deposit: the residual is 4 times the residual before | `k = 4` | `LinkLedger.gauss_kept_scaled` 138 | alone, not CI |
| several words in one link field: the law and the ledger for `Σ q_w ρ_w` | exact | `WordCurrent.word_local_law` 164, `word_gauss_kept` 172 | library, not CI |
| the sixteen's charges are whole thirds | `−3 … 3` thirds | `WordCurrent.q6_table` 207, `charge_in_thirds` 217 | library, not CI |
| each hand's set is neutral by itself, the `+` hand's four states and the `−` hand's twelve | sums `0`, `0`; squares `72` and `120` in sixths squared | `WordCurrent.each_hand_neutral` 225, `each_hand_squares` 236 | library, not CI |
| a pair of opposite charges joined by its string of field solves Gauss's law; a bare charge does not | exact | `LinkGauss.dressed_pair` 288, `bare_charge_sector` 277 | library, not CI |
| a uniform link angle is a transformation of the torus of side `L` exactly when `L` times it is no turn | exact | `LinkField.ramp_period` 559, `twist_period` 650 | library, not CI |
| the charge in any block is the links' field through its faces, and the faces between two blocks cancel | exact | `LinkLedger.charge_of_region` 212, `flux_of_union` 219 | alone, not CI |
| link phases in a kernel already: two walkers at `L = 3`, independent site phases at a beat's start and end | `4.86e-17`; links dropped, `0.03968` | the amended kernel `26966504`: `conformance/unify/reader_tier/AMEND1_REPORT.md` 231 and 233. (`RCA_CONTACT_TIER_RESULTS.md` 26 and 31 read `4.74e-17` and `0.03932` on `a426bb25`, the binary before it) | run |
| a ledger in whole numbers that closes to the unit | five ledgers at 0 after 12,352,826 calls | `S5F_RESULTS.md` 23 and 24 | run, met |
| a tier that refuses a state its closure rule does not admit | 8 of 8 refused | `SPEC_S2.md` 44 to 58, `S2_RESULTS.md` 18 | run, met |

**One hole, with its fix.** The general theorems hold for every spin rule whose two projections are orthogonal. The one
rule on `C²` with an instance in Lean, `twoComp` (`WalkCurrent.lean` 429), takes the same projection on all three
axes, and S1's rule takes `(1 ± σ_a)/2`. The instance for S1's rule was written in a scratch file on 2026-12-29 and
checked there with no error on the standard axioms: `half s a` for `(1 + s σ_a)/2`, `pauli : Spin C2`, `orth_pauli`,
and `pauli_ledger`, which is `gauss_kept_scaled` at this rule with the site's scaling 2 and the ledger's 4. It goes
into `LinkLedger.lean`. The build does not wait on it: G2 and G3 form the same two identities in whole numbers.

**The arithmetic of the stores,** recomputed in whole numbers on 2026-12-29 in a scratch script.

- A sub-step along axis 1 or axis 2 halves (`P± = (1 ± σ)/2`). Carried without the halving, the values are whole
  numbers `X = 2^W ψ`, with `W` the count of such sub-steps.
- A field starts with norm 1, so its squares sum to `4^W` exactly. A component is at most `2^W` and a sum of two at
  most `√2 · 2^W`, so i32 holds `W ≤ 30`. A density is at most `4^W`.
- **The ledger has no bound of that form.** With `C = Σ_s |N3[s]|`, one sub-step lays at most `C · 4^W` on a link, `W`
  taken after it, and the amounts of several sub-steps add. Axis 3 raises no `W`, so a charge that goes round the
  torus along it lays on for ever. The bound is on the running value: `4^H · EMAX + c · C · 4^(W+H) ≤ 2^63 − 1`,
  with `EMAX` the largest `|E|` now, `H` the halvings of the call and `c` the most sub-steps it takes along one axis.
- At `W = 28` that is 127 units of `4^28`. The sixteen have `C = 24` and a frame takes `c = 2`, which uses 48 of
  them, so 79 are left for the field standing on the links. The scripts of part 4 that are not refused stand
  between 0 and 96.
- The tier refuses the call that would pass `W = 28` and the call that would pass the ledger's bound.

**Two facts that shape the scripts,** found with whole numbers in the scratch model of part 4 on 2026-12-29.

- **A uniform flux of a quarter turn a half-cell plaquette is not seen by one frame repeated.** The frame makes both
  its hops along axis 2 at one `x`, and `x` moves by two half-cells a frame. The plaquette such a walk goes round is
  a cell, two half-cells by two, and holds four quarter turns, which is one whole turn. The densities equal the free
  walk's at every site for frames 1 to 3 at side 16, for charges of one and three thirds and for each of the three
  frames repeated. So the flux is laid a cell, not a half-cell.
- **A neutral set can keep its ledger at 0 by symmetry.** In quarter-turn links a field's walk depends on its charge
  modulo 4. The sixteen's charges sum to 0 within each class modulo 4, so the sixteen laid at one site keep every
  link at 0 in every link field. A pair at one site with frame 0 repeated in a uniform flux reads 0 on every link
  too. A test of the deposit on those sets cannot fail. Each hand by itself does not cancel (`−3` and `3` thirds in
  classes 1 and 3), and neither does a pair on links laid at random. Those carry the test.

## 3. Choices made here

Each is the research lead's to overrule.

1. **The link's unit is a quarter turn for a third of a charge.** A field of `n` thirds crossing a link of `k` is
   turned by `i^(n k)`. Every word's charge is a whole number of thirds, so every phase is one of four and no value
   is rounded.
2. **The values are carried without the halving,** as S1's whole-number walk carries them, and the ledger is
   multiplied by 4 with them. The residual is then a whole number and 0 means 0.
3. **The deposit is formed from the field before the sub-step,** from the same two sums the sub-step moves, and laid
   on the link it crossed. The ledger is multiplied by 4 first and the deposit, formed at the new scale, taken off
   after. That is `gauss_kept_scaled`'s `4 (E − J)`.
4. **A state that does not solve Gauss's law is laid and then refused at the sub-step,** as S2 holds an open chain
   and refuses to close it. The laying calls check their arguments and not the law.
5. **The links stand still.** The script lays them before the first sub-step and no later call changes them. What
   moves them is B7b's.
6. **The side is 6 to 32,** every whole number between, by a true modulus and not a mask. 32 is S1's whole-number
   side. At side 6 and over the sites of one current are distinct and a two-step hop does not land on the site it
   passes from the other side; at side 4 it does.
7. **Sixteen fields at most,** one a state of the sixteen, each a start of one component equal to 1 at one site.
8. **The flux is laid a cell.** `q_flux` adds `phi · ⌊x_a / 2⌋` on the links along `b` that leave an even site of `b`,
   so each two-by-two plaquette of half-cells holds `phi` quarter turns.
9. **The ledger's largest value is held in a word** and the call that would pass i64 is refused before it moves
   anything. The draft's fixed bound of `2^60.6` held for the density and not for the ledger.
10. **A call of several sub-steps is refused whole or done whole.** `q_frame` and `q_beat` look ahead by the bound of
    part 2.
11. **The residual is formed after a laying call and on asking, not after every sub-step.** The theorem keeps it
    between, and the gate forms its own after every call.
12. **The module is a new one, tier Q1,** with S1's whole-number walk beside the new fragment, unchanged.

## 4. Build, precisely

Axes in calls are `0, 1, 2` for `SPEC_S1.md`'s axes `1, 2, 3`. All integers are little-endian and two's complement.
`& 3` is taken on the two's complement word, so it is the residue in `0..3` for a negative number too.

**Q1. The module and its memory.** `kernel_q1.wasm`, no import, memory `635 635` pages, i32 and i64 only: no float, no
v128, no bulk memory. `build_q1.sh` joins, in this order: `src_q1/00_memory.wat`; `src/01_splitmix.wat` and
`src/80_exact3.wat`, both unchanged; `src_q1/q1_charge.wat`. The memory fragment declares the globals
`80_exact3.wat` reads, at S1's values: `$XN3 = 32768`, `$XC3 = 0x1D00000`, `$XS3 = 0x1D80000`.

| base | size | name |
|---|---|---|
| 0x0001000 | 256 | the words, below |
| 0x1D00000 | 0x80000 | XC3, S1's |
| 0x1D80000 | 0x80000 | XS3, S1's |
| 0x1E00000 + s · 0x80000 | 16 × 0x80000 | `X[s]`, four i32 a site: `u_re, u_im, d_re, d_im` |
| 0x2600000 | 0x80000 | `XS`, the scratch field |
| 0x2680000 + a · 0x20000 | 3 × 0x20000 | `K[a]`, one i32 a site: the link from the site to its neighbour up axis `a` |
| 0x26E0000 + a · 0x40000 | 3 × 0x40000 | `E[a]`, one i64 a site: the same link's field |
| 0x27A0000 | | the end, page 634; one page is spare |

Site `(x, y, z)` has index `x + L (y + L z)`, and the arrays are packed at side `L`. `x ± n e_a` changes the one
coordinate `c_a` and wraps it modulo `L`: add or take `n`, then take or add `L` once. S1's header word 172 stays S1's.

| offset | type | word |
|---|---|---|
| 0x1000 | i32 | `L` |
| 0x1004 | i32 | `N = L³` |
| 0x1008 | i32 | `W`, the halving sub-steps taken |
| 0x100C | i32 | `RES`, the count of sites with a residual, as last formed |
| 0x1010 | i32 | `C = Σ_s abs(N3[s])` over the fields laid |
| 0x1014 | i32 | `SUBS`, the sub-steps taken |
| 0x1018 | i32 | `REF`, the calls refused |
| 0x101C | i32 | `LAST`, the last call's code |
| 0x1020 | i64 | `EMAX`, the largest `abs(E)` over all links |
| 0x1040 | 16 × i32 | `N3[s]`, the charge in thirds |
| 0x1080 | 16 × i32 | `ON[s]`, 1 when the field is laid |

**Q2. The sub-step `$q_step(a, n)`,** `a` in `0..2`, `n` in `1..2`, with its checks already made. In this order:

1. If `a < 2`: for `b` = 0, 1, 2 and each site in index order `E[b](y) ← 4 · E[b](y)`; then `W ← W + 1`. Once a
   sub-step.
2. For each `s` from 0 to 15 with `ON[s] = 1`: Q3's deposit, then for each site `x` in index order, with
   `m = x − n e_a` and `p = x + n e_a`:
   - `kf = Σ_{j<n} K[a](m + j e_a)`; `kb = Σ_{j<n} K[a](x + j e_a)`;
   - `ef = (N3[s] · kf) & 3`; `eb = (−N3[s] · kb) & 3`;
   - `A = i^ef · X[s](m)`, `B = i^eb · X[s](p)`, on `u` and on `d` alike. `i^e (re, im)` is `(re, im)`, `(−im, re)`,
     `(−re, −im)`, `(im, −re)` for `e` = 0, 1, 2, 3;
   - axis 0, on the `re` parts and on the `im` parts: `t1 = A.u + A.d`; `t2 = B.u − B.d`; `u' = t1 + t2`;
     `d' = t1 − t2`;
   - axis 1: `p_re = A.u_re + A.d_im`; `p_im = A.u_im − A.d_re`; `q_re = B.u_re − B.d_im`; `q_im = B.u_im + B.d_re`;
     `u'_re = p_re + q_re`; `u'_im = p_im + q_im`; `d'_re = q_im − p_im`; `d'_im = p_re − q_re`;
   - axis 2: `u' = A.u`; `d' = B.d`;
   - write `(u', d')` to `XS(x)`. After the last site copy `XS` to `X[s]`.
3. `EMAX ←` the largest `abs(E[b](y))` over the three `b` and all sites; `SUBS ← SUBS + 1`.

These are `SPEC_S1.md`'s lines without the factor 0.5, on the parts after the links have turned them. The signs are
`LinkField.linkHop` 170: the forward part takes the links it crossed with `+`, the back part with `−`.

**Q3. The deposit** of field `s`, from `X[s]` as it stood before the sub-step. For each site `y` in index order,

`J = Σ_{j<n} (F(y − j e_a) − R(y + (j+1) e_a))`, then `E[a](y) ← E[a](y) − N3[s] · J`,

each sum of two components formed in i32, then widened to i64, then squared:

| axis | `F`, what moves up | `R`, what moves down |
|---|---|---|
| 0 | `2 ((u_re + d_re)² + (u_im + d_im)²)` | `2 ((u_re − d_re)² + (u_im − d_im)²)` |
| 1 | `2 ((u_re + d_im)² + (u_im − d_re)²)` | `2 ((u_re − d_im)² + (u_im + d_re)²)` |
| 2 | `u_re² + u_im²` | `d_re² + d_im²` |

On axes 0 and 1 these are `|2 P± X|²`, which is `4 |P± X|²`, the deposit at the new scale. `J` is
`WalkCurrent.current` 76 and the sign is `gauss_kept`'s `E − stepCurrent`. A link's phase does not enter: it keeps
the density (`invariant_quarter`).

**Q4. The residual.** `G(y) = Σ_b (E[b](y) − E[b](y − e_b)) − Σ_s N3[s] · |X[s](y)|²`, in i64, wrapping. `RES ←` the count
of sites with `G ≠ 0`, over all sites with no early end. The kernel decides on it only after a laying call, where
every term is under `2^24`.

**Q5. The calls.** Every call but the reads returns an i32 code: 0 done, else Q6's. A done call sets `LAST ← 0`. Each
laying call ends by forming `EMAX` and then `RES`.

| call | what it does |
|---|---|
| `q_reset(L)` | zeroes the words and all of `X`, `XS`, `K`, `E`; sets `L`, `N` |
| `q_lay(s, n3, site, c)` | field `s` gets charge `n3` thirds and the value 1 in component `c` (0 to 3: `u_re, u_im, d_re, d_im`) at `site`; `ON[s] ← 1`; `C ← C + abs(n3)` |
| `q_string(a, site, len, k)` | for `j` from 0 to `len − 1`: `E[a](site + j e_a) ← E[a](site + j e_a) + k`. With charge `k` at `site` and `−k` at `site + len e_a` this is `LinkGauss.dressed_pair`; `len = L` is a closed loop |
| `q_link(a, site, k)` | `K[a](site) ← k` |
| `q_even(a, k)` | `K[a](x) ← k` at every site |
| `q_rand(seed)` | `K[b](x) ← sm64_at(seed, b · N + x) & 3` for `b` = 0, 1, 2; `seed` i64, `$sm64_at` of `01_splitmix.wat` |
| `q_flux(a, b, phi)` | at every site with `c_b` even, `K[b](x) ← (K[b](x) + phi · ⌊c_a / 2⌋) & 3` |
| `q_gauge(seed)` | with `g(x) = sm64_at(seed, x) & 3`: first every `K[b](x) ← (K[b](x) + g(x + e_b) − g(x)) & 3`; then for each laid field `X[s](x) ← i^((N3[s] · g(x)) & 3) · X[s](x)`. `E` is not touched (`gaugeLinks` 228, `gaugeField` 231) |
| `q_sub(a, n)` | one `$q_step(a, n)` |
| `q_frame(r)` | `r = 0`: steps `(0,1) (1,1) (2,2) (1,1) (0,1)`; `r = 1`: `(1,1) (2,1) (0,2) (2,1) (1,1)`; `r = 2`: `(2,1) (0,1) (1,2) (0,1) (2,1)` |
| `q_beat()` | the frames 0, 1, 2 |

The reads change no state but `RES`: `q_gauss()` forms `RES` and returns it; `q_norm(s)` i64, the sum of the four
squares over the sites; `q_w()`; `q_emax()` i64; `q_ref()`; `q_last()`; `q_dig_x(s)`, `q_dig_k()`, `q_dig_e()` i64,
FNV-1a 64 as `x3_digest` has it, over the first `16 N` bytes of `X[s]`, over the first `4 N` bytes of `K[0]`, `K[1]`,
`K[2]` in turn, and over the first `8 N` of `E[0]`, `E[1]`, `E[2]` in turn. S1's five `x3_` exports stand.

**Q6. The refusals.** A refused call sets `LAST` to its code, adds 1 to `REF` and changes nothing else. The first that
applies, in the order 3, 6, 4, 1, 2, 5, is the code.

| code | refused |
|---|---|
| 1 | `q_sub`, `q_frame`, `q_beat` with `RES ≠ 0` |
| 2 | the same three with `W + H > 28`; `H` is 1 for `q_sub` on axes 0 and 1 and 0 on axis 2; `4, 3, 3` for `q_frame(0, 1, 2)`; 10 for `q_beat` |
| 3 | an argument out of range: `L` not in `6..32`; `s` not in `0..15`; `n3` not in `−3..3`; `site` not in `0..N−1`; `c`, `k` of a link not in `0..3`; an axis not in `0..2`; `n` not in `1..2`; `r` not in `0..2`; `len` not in `1..L`; `k` of a string not in `−24..24`; `phi` not in `1..3`; `a = b` in `q_flux`; every call but `q_reset` and the reads while `L = 0` |
| 4 | `q_flux` on a torus that does not close it: `L` odd, or `(L/2) · phi` not a multiple of 4 |
| 5 | the ledger's bound. For the three stepping calls, with `c` = 1, 2, 5 and `V = W + H`, `M = 2^63 − 1`: refused if `c·C > (M >> 2V)`, or if `EMAX > ((M − c·C·2^(2V)) >> 2H)`. For `q_string`: `EMAX + abs(k) > 2^20` |
| 6 | a laying call out of its place: any of `q_lay` to `q_gauge` with `SUBS > 0`; `q_lay` on a field already laid |

**Q7. The referee.** `engine/crates/holon-kernel-ref/src/charge.rs`, on vectors of its own, with `i64` checked sums where
the kernel wraps, so a passed bound is a panic. `examples/pinq1.rs` writes `pinsq1.json`; `PINSQ1_SHAPE.md` says what
each field is; `pinsq1.sha256` holds the pins, the module and the four fragments. Its test file,
`tests/kernelq1_ref.rs`, checks it another way: the charge of blocks against the field through their faces; the
residual from a run after `q_gauge`; the walk with every link 0 against `exact3.rs`; and one frame against the step's
own entries, the 2 by 2 products of `P±` and the links' phases summed over the paths of a side-6 torus.

**Q8. The scripts.** A record is taken after every call: the return, `W`, `RES`, `EMAX`, the norms, and the digests of
the laid fields, the links and the ledger. Sites are written as coordinates.

| script | side | what is laid | what is run |
|---|---|---|---|
| `free` | 32 | field 0, charge 3, and field 1, charge −3, both at (16,16,16), `c = 0` | 7 × `q_frame(0)` |
| `beat` | 6 | 0: charge 3 at (5,5,5), `c = 0`; 1: charge −3 at (2,5,5), `c = 2`; `q_string(0, (5,5,5), 3, 3)`, across the seam; 2 and 3: charges 1 and −1 at (0,0,0), `c` = 0 and 2; `q_rand(41)` | the 25 sub-steps of frames 0, 1, 2, 0, 1 by `q_sub` |
| `gauge` | 6 | as `beat`, then `q_gauge(9)` | as `beat` |
| `twist` | 32, 30, 30, 32, 30 | charges 3 and −3 at `(L−1, 0, 0)`, `c = 0`; `q_even(0, k)` with `k` = 1, 2, 1, 0, 0 | 7 × `q_frame(0)` each |
| `plus`, `minus`, `sixteen` | 6 | the states 0, 7, 8, 15; the other twelve; all; each state its own field, at (0,0,0), `c = 0`, charge `q6/2`; `q_rand(41)` | 2 × `q_beat` |
| `flux` | 32 | as `free`, then `q_flux(0, 1, 1)` | 7 × `q_frame(0)` |
| `demo` | 32 | charge 3 at (15,16,16) and −3 at (18,16,16), `c = 0`; `q_string(0, (15,16,16), 3, 3)`; `q_flux(0, 2, 1)` | 2 × `q_beat` |
| `refuse` | 6, 30, 32 | one call for each clause of Q6, and the four sequences below | |

In `refuse`: one bare charge of 3 thirds, and the states 0, 1, 4, 5, 8, 9, 12, 13, which frame 0's hand counts `+` and
which sum to −4 thirds, each asked for `q_sub(0, 1)`: code 1. `beat` run on by `q_frame` of 2, 0 and 1 to `W = 27`, then `q_frame(1)`: code 2.
Sixteen fields of charge 3 for even `s` and −3 for odd, at (0,0,0), `c = 0`: frames 0, 0, 0, 1, 2 to `W = 18`, then `q_beat`: code 5, since
`5 · 48 = 240 > 127`; `q_frame(0)` after it is done. The pair 3 at (0,0,0), `c = 0`, and −3 at (2,0,0), `c = 2`, with its string and five
closed loops of 24 on axis 0 at (0,3,3), `q_rand(41)`: six frames 0 are done, the seventh is code 5 and
`q_sub(0, 1)` after it is done; with four loops all seven are done.

## 5. Done when

`node gateq1.mjs`, run twice with every line equal but the cost's. The last line reads `Q1 kernel gates: 10/10`.

| test | green iff |
|---|---|
| G1 bits | the module equals its pins at every record of every script, and the files are the bytes `pinsq1.sha256` lists |
| G2 the residual | the gate forms `G` from memory in its own whole numbers after every call of `beat`, `gauge`, `twist`, `plus`, `minus`, `sixteen`, `flux` and `demo`: 0 at every site; each norm is `4^W`; its own largest `abs(E)` is `q_emax`. It prints the count of links with `E ≠ 0` at the end: over 0 for `beat`, `gauge`, `plus`, `minus` and `demo`, and exactly 0 for `sixteen` |
| G3 the law | on `beat`, from memory before and after each sub-step, for each field: `|X'(y)|² − 4^h |X(y)|² + J(y) − J(y − e_a) = 0` at every site, `h` 1 on axes 0 and 1 and 0 on axis 2. It prints the count of sites where the density moved, over 0 |
| G4 the transformation | after every call `gauge`'s fields, with `g` taken off by the gate, are `beat`'s by bits, and its ledger is `beat`'s by bits; before `g` is taken off, some value differs |
| G5 no field | `free`'s two fields have the seven digests of `pins3.json`'s `exact3` and of `x3_step` in the same module; S1's pins, written again, keep their bytes |
| G6 the twist | after every frame, `k = 1` on side 32 and `k = 2` on side 30 are the `k = 0` run times `i^(N3 k (c_0 − (L−1)))` by bits; `k = 1` on side 30 is not, by at least one site |
| G7 the refusals | every call of `refuse` returns the code written for it; at a refused call no byte of `X`, `K`, `E` moves and no word but `REF` and `LAST` |
| G8 the blocks | at the end of `beat`, `plus` and `minus`: the charge in the block of coordinates 0 to 2, and in the one beside it along axis 0, is the ledger through its faces; the two fluxes add to their union's; at least one block's charge is not 0 |
| G9 the hands | `plus` and `minus` have `RES = 0` with no string laid and are run; the frame's hand's set is refused with code 1 |
| G10 the regime and the cost | no import, no float instruction, memory `635 635` before and after; the costs under part 6's bars. `--no-cost` leaves the cost out and the last line says so |

**Planted faults,** `node plantsq1.mjs`: each is one edit of `q1_charge.wat` that matches once. The first fifteen were run in
a scratch model of this part at side 6, and each turned red the test named here.

| the edit | caught by |
|---|---|
| `q_gauge` leaves the links as they are (`links_needed`) | G4 |
| the back part turned with the forward part's sign | G4 |
| `kb` summed from `m` | G4 |
| `kf` summed from `x` | G4 |
| the second link left out of `kf` when `n = 2` | G4 |
| the hop's phase taken with the charge in sixths | G4 |
| the deposit left off axis 2 (`gauss_without_deposit`) | G2 |
| the factor 4 left off the ledger | G2 |
| the factor 4 laid once a field | G2 |
| the deposit formed after the copy | G2 |
| the factor 2 left off the squares of axis 1 | G2 |
| the string laid with the other sign | G2 |
| the wrap left off the string's sites | G2 |
| axis 1's block of the sub-step written for `−σ_2`, the deposit left as it is | G2, G3, G5 |
| the wrap by the mask `L − 1` in place of the modulus | G2, G3, G4 |
| the residual's count ended at its first site | G1, on the frame's hand's set |
| each of the six refusals left out, six faults | G7 |
| `H` or `c` of `q_beat` taken as `q_frame`'s, two faults | G7 |
| `EMAX` not formed after a sub-step | G2 |
| `q_flux` laid a half-cell, `c_a` in place of `⌊c_a / 2⌋` | G1 |
| `q_dig_e` over one axis | G1 |

`LinkTurn.turn_off_the_link` is the third fault with a theorem. It is a read's, and enters with the read.

**The other misfits that apply,** and what stops each.

| misfit | stopped by |
|---|---|
| M-BARE-CHARGE | refusal 1; the bare charge in `refuse` |
| M-NONBIJECTIVE-STEP | `linkHopPerm`; each norm `4^W` after every call, G2 |
| M-VACUOUS-SUCCESS, M-CONTROL-CANNOT-FAIL | the counts G2, G3 and G8 print. The sixteen at one site read 0 on every link by symmetry, so they are a control for that 0 and never the deposit's test |
| M-FIRST-VIOLATION-ONLY | `RES` counts every site; its plant |
| M-GAUGE-LAUNDER | `flux` is a field no site phase takes off: a cell's plaquette holds a quarter turn. A flux laid a half-cell is laundered by the walk itself, and its plant is caught |
| M-ELECTRIC-BASIS | no term of the links' own is in the step |
| M-COND-PROBE | the links do not answer to the charge, and part 6 says so |
| M-BAR-FROM-THE-READ | part 6's bars stand before any run of the referee or the kernel |
| M-STALE-INSTRUMENT | the digest file; the contact row reads the amended binary |
| M-VALIDATED-NOT-WIRED | the CI block runs `gateq1.mjs` on the module the page loads, by digest |
| M-LEGS-SHARE-A-FOOT | the referee's test file forms the step from its entries; G2 and G3 form their own sums |
| M-REGIME | every number carries its side, its order of frames and its `W` |
| M-INSTRUMENT-NOT-THE-STATEMENT | the Lean is on `Z³` with S1's rule as a general spin rule; the module is on a torus. G2 and G3 read the torus itself |
| M-SPINE-UNREAD | part 2; `frame` is the spine's step 2 |
| M-REDISCOVERY-UNCREDITED | the credit in `LINK_FIELD_PAID.md` goes into the results |

## 6. First measurements

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FQ1 the time of `q_frame(0)` on side 32 with the demo's two fields laid | 9.5 ms. S1's frame read 12 ms at side 64 with full sweeps (`S1_RESULTS.md` 36), 1.5 ms for the eighth of its sites. Operations a site of an axis-0 sub-step: S1's 28; here 80 a field (28, the turns 12, the links 8, the deposit 32) and 18 once (the factor 4, `EMAX`). `(2 · 80 + 18) / 28 · 1.5` | 16.7 ms, one picture at 60 a second: the demo draws a frame a picture. Derived from the picture's rate; the rate is a choice | the deposit and the sub-step share their sums in one loop, then only the box the walk has reached is swept, as S1's first cut did |
| FQ2 the same with sixteen fields over one field | 13.2: `(16 · 80 + 18) / (80 + 18)` | under 16, which is what sixteen fields cost if nothing is shared. Derived from the count | the links' sums `kf`, `kb` are formed once a sub-step for all fields |
| FQ3 the second moment of `flux` over that of `free`, on each axis, frame 7, one frame repeated, formed by the gate from memory | from the walk's bands, the long run's ratio: 0.12 on axes 0 and 1, across the flux, and 2.9 on axis 2, along it. The bands' mean squared speed is `0.0189, 0.0189, 0.456` cells² a frame² against `0.15795` with no flux, on a grid of 8 by 32 by 32 momenta, moving in the third figure; the same script gives `0.157945` with no flux against S1's `0.157947` | equal by bits to the referee's; and under 1 on axes 0 and 1 and over 1 on axis 2. The sides are the bands'; that frame 7 is late enough to show them is underived | the tier ships on its bits. The ratio is drawn against the frame, the finding goes to the research lead, and the bands' value is read on the long run of tier 2 |

Each cost is the median of five processes, each alone on a quiet machine, with the machine named (`BUILD_MODE.md`
rule 7).

**A bar the record refuses.** The draft asked FQ3 to stand within 2 % of the band average at frame 7. The free walk
itself stands 1.8 %, 3.8 % and 8.2 % over its own band average at that frame (`pins3.json`, `straight3`), so that bar
would have graded the frame count. The band estimate above was formed before any run; the flux run's second moment
has been formed by nobody.

**For the research lead, underived:** that frame 7 is late enough for FQ3's sides, and the picture rate behind FQ1.

**What is not claimed.** That two charges pull on each other here: they do not, the links stand still. That a word's
charge is a corner of one field: here it is a label on a field, and campaign 90 owes which (issue #559). That the
sixteen's ledger at 0 is a finding about matter: it is a symmetry of quarter-turn links and one starting site. Any
number of a plasma: its frequency, its screening length and its damping are first measurements of a later tier.

## 7. Tasks

Task 1: the instance `pauli` of S1's spin rule in `LinkLedger.lean`, and CI's Lean job on the five files. 2: the
referee, its scripts and its test file. 3: the pins, their shape file and their digests. 4: the memory fragment, the
charge fragment and the build script. 5: the gate and the planted faults. 6: FQ1 to FQ3. 7: the demo. 8: the results,
the register's statement `kernel.charge`, `CAMPAIGNS.md` and the CI block.
