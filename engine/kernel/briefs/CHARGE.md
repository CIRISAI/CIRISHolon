# Brief 48: charge on the links of the walk

Build mode. The research lead ruled "build brief 48" on 2026-12-30, and it is built: the referee, the pins, the kernel
`engine/kernel/kernel_q1.wasm`, its gate and its planted faults, with the numbers in `engine/kernel/Q1_RESULTS.md`. It
names the carrier the plasma tiers of the kernel are built on: the walk in a field on the links, with a ledger of
charge kept in whole numbers. No response of many charges is held or read here. The theorems it stands on are in
`lean/CIRISHolon/LinkField.lean`, `LinkGauss.lean`, `WordCurrent.lean`, `LinkTurn.lean`, `LinkLedger.lean`,
`LinkTwist.lean`, `LinkKernel.lean` and `LinkJoin.lean`, all eight in the root's list of imports;
`conformance/unify/LINK_FIELD_PAID.md` says what was checked and where. `LinkKernel.lean` holds this module's own
spin rule, its whole numbers, its torus and its twist in quarter turns. A model of part 4 in whole numbers,
`study/forward/kernel.plasma/model/charge_model.mjs`, ran every script and all but three of the planted faults of
part 5; it is no referee and made no pin. The tiers after this one, and what each is held to, are in
`study/forward/kernel.plasma/CERTIFY.md`. This file is edited in place as the build learns.

## 1. What it does

- **It puts a field on the links.** S1's walk (`SPEC_S1.md`) moves the `+` part of a spinor one way and the `−` part
  the other. Here every link between two sites carries a whole number of quarter turns, and a part that crosses a
  link is turned by that number times its charge in thirds.
- **It keeps a ledger.** Each link also carries its own field, a whole number. A sub-step takes the charge that
  crossed a link off that link's field. The Gauss residual, the field's divergence minus the charge, reads 0 at every
  site after every sub-step taken. While a set is half laid it is not 0, and the module holds the count of open sites.
- **It carries several fields at once**, each with a word's charge in thirds, in one link field and one ledger.
- **Its demo.** Two opposite charges of one unit stand three half-cells apart with their string of field between
  them. The beat runs in a flux of a quarter turn a cell. The page draws both densities, the links' field and the
  residual beside it, one frame a picture. The demo is eight frames, `W = 27`; a ninth would pass the exact range and
  is refused. The page steps a frame on a key, or plays one every quarter of a second, which is a choice.
- **What it hands up.** The long run with rounded amplitudes on the same ledger; the links' own step, once B7b says
  what it is; the fold of like blocks; the GPU's twin, whose values are whole numbers throughout.
- **What it serves.** B7b, A7b and B11 need a carrier with links whose charge is accounted for by tests that can
  fail; through them it serves M4's common cone.
- **No published known answer is tested in this tier.** Rows A1 and A2 of `CERTIFY.md` part 4 are S1's pins, met again
  by G5. Row A3 enters only as the estimate of FQ3. Rows B and C are later tiers'.
- **Not in it, each a question of its own.** A step of the links' own: no curl term and no change of a link's angle
  from its field, so no wave on the links and no force between two charges (B7b). A contact between two fields (A9b,
  A10). A filled sea (A11). Whether a word is a label on a field or a corner of one (campaign 90, issue #559). The
  source `B_w` and the continuity run (B17a). The Ward run (B11). The rate at which a hand gains or loses charge
  (B20). A run past the exact range of whole numbers (part 2).

**The set, the reader, the joint.**

| misfit | what holds here |
|---|---|
| M-LONE-READ-FOR-A-JOINT | the set is the fields, the links and the ledger together. One field with a charge and no partner cannot stand on the torus: the divergence of any field sums to 0 over a torus (`LinkLedger.torus_total_divL`), so the residual is not 0 somewhere (`torus_neutral`) and refusal 1 stops it. FQ2 therefore divides by a neutral pair and never by one field. |
| M-READER-LEFT-OUT | no reader is in this tier. The kept reader of the beat, turned at every hop, is left out, and what is dropped with it is the read's mass and the third pattern. `LinkTurn.covariant_twiceTurn` says what a read's hops must carry when it enters: the link, on hops twice the travel's on this grid of half-cells (`LinkTurn.lean`, "THE READ'S HOP"). |
| M-JOINT-NOT-MEASURED | the joint held is the residual, one number a site over all sixteen fields and all three axes of the ledger, and it is formed after every call. G4 holds the fields and the ledger together under one transformation. With the links still, each field walks alone and the ledger is the sum of the fields' own ledgers (0 links differ over a beat in the model): the set is needed for the neutral start and for nothing after it. The joint of three reads with their order changed is measured by nobody. |

## 2. Basis and justification

**It is a build** by `BUILD_MODE.md` section 1. The tier's law is a set of identities with proofs, and its walk is S1's,
met by bits. Every open question above is left out of it. Two things are said of the basis: the theorems of the eight
Lean files are proved, and CI's Lean job passed on them at `5b80800bc`; the numbers nobody has read are part 6's.

"Library" is a file the root imports, built here with the whole library and its audit.

| what the build stands on | number | where | standing |
|---|---|---|---|
| the sub-step, the frame, and that every amplitude is a whole number over `2^(4t)` in frame 0's order | exact in f64 to frame 13 | `SPEC_S1.md` 9 to 46 | run, met by bits |
| the three frames of the beat | halvings `4, 3, 3`, 10 a beat | `SPEC_S1P.md` 12 to 23; `StraightLine.frame` 156 | proved, on main |
| S1's whole-number walk on `32³`, four i32 a site | 7 frames; the norm reads `2^(8t)` | `SPEC_S1.md` 120 to 126, `S1_RESULTS.md` Y1; `pins3.json`, `exact3` | run, met by bits |
| the step in a link field is a bijection, and with the sites and the links transformed together it is the transformed step | exact, every link field | `LinkField.linkHopPerm` 291, `linkHop_gauge` 360, `linkRun_gauge` 375 | library |
| the sites transformed without the links pass a step only where the site angles at its two ends act alike on every value: one quarter turn a half-cell along the third axis does not pass the step of one half-cell along it alone, and four a half-cell along any axis pass every step along that axis | exact | `LinkField.links_needed` 409, `LinkJoin.links_needed_both` 2726, `sites_alone_fail` 2737, `sites_alone_pass_four` 2763 | library |
| the charge that crosses a link is the same sum in every link field, links of whole numbers included: the sum, over the parts that link's angle turns, of the turn times the part's density. With real angles, the phase for the charge, a spin rule whose two parts pass complex numbers and are orthogonal, and `θ` more on that one link, the imaginary part of the step's overlap with the step in the changed links, summed over the sites where those parts arrive, is `sin θ` times the current of the norm density through that link, and the derivative at zero is that current | exact | `LinkField.coupled_local_law` 970, `link_turns_what_current_counts` 1153; `LinkJoin.current_counts_turns` 2785, `current_is_response` 2904, `current_is_derivative` 2976 | library |
| a step that takes its current off the links it crossed keeps the residual at every site; one that leaves it on moves the residual by the current's divergence | exact | `LinkField.gauss_kept` 1257, `gauss_without_deposit` 1275 | library |
| S1's rule `(1 ± σ_a)/2` is a spin rule, its two parts orthogonal on every axis, and its doubled parts are the sums the sub-step writes | the lines of Q2 and Q3 | `LinkKernel.pauli` 170, `orth_pauli` 190, `two_half_x` 211, `two_half_y` 217, `half_z` 224, `deposit_x` 236, `deposit_y` 252, `deposit_z` 270 | library |
| a quarter turn takes whole numbers to whole numbers and keeps the density; whole numbers stay whole through every sub-step of S1's rule in quarter-turn links, carried without the halving along the first two axes | four values: `1, i, −1, −i` | `LinkLedger.quarter_values` 82, `invariant_quarter` 121; `LinkKernel.whole_step_xy` 361, `whole_step_z` 371 | library |
| values doubled on the site, the ledger times 4 after its deposit: the residual is 4 times the residual before, for several fields in one ledger, and a ledger of whole numbers stays one | `k = 4`; a doubled part carries a half, so its density times 4 is whole | `LinkLedger.gauss_kept_scaled` 152; `LinkKernel.kernel_gauss_doubled` 416, `kernel_gauss_plain` 428, `deposit_half` 516, `whole_ledger_xy` 548, `whole_ledger_z` 570 | library |
| several words in one link field: the law and the ledger for `Σ q_w ρ_w` | exact | `WordCurrent.word_local_law` 171, `word_gauss_kept` 179 | library |
| the sixteen's charges are whole thirds | `−3 … 3` thirds | `WordCurrent.q6_table` 214, `charge_in_thirds` 224 | library |
| each hand's set is neutral by itself, the `+` hand's four states and the `−` hand's twelve | sums `0`, `0`; squares `72` and `120` in sixths squared | `WordCurrent.each_hand_neutral` 232, `each_hand_squares` 243 | library |
| a pair of opposite charges joined by its string of field solves Gauss's law; a bare charge does not, and the bare pair does not | exact | `LinkGauss.dressed_pair` 311, `bare_charge_sector` 300, `LinkJoin.bare_pair_sector` 2824 | library |
| a field, links and a ledger of period `L` keep that period through the sub-step with its deposit, so each identity holds at the torus's own sites; a torus holds a neutral total, and the walk's sub-step keeps each field's total density over the torus | exact | `LinkKernel.onTorus_linkHop_links` 602, `ledger_onTorus` 625, `kernel_torus_neutral` 637, `torus_total_linkHop` 644, `torus_total_linkRun` 680; `LinkLedger.torus_neutral` 337 | library |
| a uniform link of `k` quarter turns is a transformation of the torus of side `L`, for fields of charges `n` thirds, exactly when 4 divides `n L k`; on side 6 with charge 3, `k = 2` is one and `k = 1` is not. At charge 1 the walk of one hop of the side returns exactly when 4 divides `6 k`: at `k = 0` and `k = 2` and not at `k = 1`, where it is minus the walk with no link and no read even in the value tells the two apart | exact | `LinkField.ramp_dress_period` 726, `uniform_removed_only` 778, `uniform_removed_only_act` 832; `LinkKernel.words_turn_nothing_iff` 950, `quarter_ramp_onTorus` 730, `quarter_ramp_only` 739, `twist_gate_side_six` 980, `twist_gate_differs_side_six` 1219, `side_six_returns_iff` 1695, `side_six_neg` 1128, `side_six_even_read` 1140 | library |
| three sub-steps of two half-cells along one axis are one step of six, on side 6 once round: the two fields of charges 3 and −3, with `k` quarter turns on every link along axis 0, come back at `k = 0` and `k = 2` and come back as minus themselves at `k = 1` and `k = 3`, at every site and from every start; stored without the halving, as the module stores them, they come back as 8, −8, 8 and −8 times the start | exact; 8, −8, 8 and −8 | `LinkField.linkHop_linkHop` 237; `LinkKernel.torusRun_three_twos` 1044, `gate_round_none` 1262, `gate_round_one` 1274, `gate_round_two` 1310, `gate_round_three` 1325, `gate_round_differs` 1348, `gate_stored_none` 1459, `gate_stored_one` 1465, `gate_stored_two` 1474, `gate_stored_three` 1480 | library |
| the links' quarter turns read a charge in thirds modulo four: a relabelling of two parts at one site passes the transformation exactly when it moves their total by a multiple of four thirds, in given angles and for the turn every site function reads off the constraint alike, and one that moves four thirds changes the residual at that site, so the ledger and not the transformation holds a contact to the whole number | exact | `LinkJoin.relabel_covariant_quarter_iff` 2089, `gaussTurn_congr` 1648, `relabel_passes_quarter_all_iff` 2437, `fourSwap_passes_quarter` 1909, `fourSwap_not_keepsTotal` 1886, `fourSwap_sector_ne` 1927 | library |
| the charge in any block is the links' field through its faces, and the faces between two blocks cancel | exact | `LinkLedger.charge_of_region` 226, `flux_of_union` 233 | library |
| link phases in a kernel already: two walkers at `L = 3`, independent site phases at a beat's start and end | `4.86e-17`; links dropped, `0.03968` | the amended kernel `26966504`: `conformance/unify/reader_tier/AMEND1_REPORT.md` 231 and 233. (`RCA_CONTACT_TIER_RESULTS.md` 26, 31 and 32 read `4.74e-17` and `0.03932` on `a426bb25`, the binary before it) | run |
| a ledger in whole numbers that closes to the unit | five ledgers at 0 after 12,352,826 calls | `S5F_RESULTS.md` 23 and 24 | run, met |
| a tier that refuses a state its closure rule does not admit | 8 of 8 refused | `SPEC_S2.md` 44 to 58, `S2_RESULTS.md` 18 | run, met |

**The module's own rule and its torus are in the Lean.** The general theorems hold for every spin rule whose two
projections are orthogonal. `LinkKernel.pauli` 170 is S1's rule `(1 ± σ_a)/2` as such a rule, so every theorem of
the table is a statement about the walk this module steps. The theorems are on `Z³` and the module is on a torus:
periodic links, a periodic field and a periodic ledger give a periodic sub-step with its deposit
(`LinkKernel.onTorus_linkHop_links`, `ledger_onTorus`), so each holds at the torus's own sites. The Lean says nothing
of the module's bytes: G2 and G3 form the same identities in whole numbers on the torus itself.

**The arithmetic of the stores,** recomputed in whole numbers on 2026-12-29.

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
- A field of more than 127 units standing on a link, and not taken down by a deposit, cannot reach `W = 28`. So the
  laying of a string is refused past 127.
- The tier refuses the call that would pass `W = 28` and the call that would pass the ledger's bound.

**Three facts that shape the scripts,** found with whole numbers on 2026-12-29.

- **A uniform flux of a quarter turn a half-cell plaquette is not seen by one frame repeated.** The frame makes both
  its hops along axis 2 at one `x`, and `x` moves by two half-cells a frame. The plaquette such a walk goes round is
  a cell, two half-cells by two, and holds four quarter turns, which is one whole turn. The densities equal the free
  walk's at every site for frames 1 to 3 at side 16, for charges of one and three thirds and for each of the three
  frames repeated. So the flux is laid a cell, not a half-cell.
- **A neutral set can keep its ledger at 0 by symmetry.** In quarter-turn links a field's walk depends on its charge
  modulo 4. The sixteen's charges sum to 0 within each class modulo 4, so the sixteen laid at one site keep every
  link at 0 in every link field. A pair at one site with frame 0 repeated in a uniform flux reads 0 on every link
  too, with or without a uniform twist. A test of the deposit on those sets cannot fail. Each hand by itself does not cancel (`−3` and `3` thirds in
  classes 1 and 3), and neither does a pair on links laid at random. Those carry the test.
- **A twist is seen only by a walk that goes round.** In seven frames the walk reaches 14 half-cells either way. On
  side 30 it does not close on itself, and a uniform link that is no period of the torus gives the free walk's density
  at every site. On side 6 it wraps: with charge 3 the density for `k = 1` differs from the density for `k = 0` at
  0, 8, 18, 18, 18, 18, 18 sites in frames 1 to 7, and for `k = 2`, a period, nowhere. Three sub-steps of two
  half-cells along one axis are one step of six (`LinkField.linkHop_linkHop`), which on side 6 is once round: the
  two fields come back as 8, −8, 8 and −8 times the start for `k` = 0, 1, 2 and 3: in the model, and in the Lean for
  the values as the module stores them (`LinkKernel.gate_stored_none`, `gate_stored_one`, `gate_stored_two`,
  `gate_stored_three`).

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
   side. From side 5 up the sites of one current are distinct and the two arrivals of a two-step hop, `x − 2` and
   `x + 2`, are two sites; at side 4 they are one. 6 is the smallest even side above that, and is a choice.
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
13. **A string is refused past 127 units on any link,** which is part 2's arithmetic, **and one call lays 24 at most,**
    which is the sixteen's own `C`. 24 is a choice.
14. **The links' sums are formed once a sub-step for all fields,** one byte a site on page 634. The first kernel formed
    them for each field and missed FQ2's bar; this is the remedy part 6 named, and the page was given to it on
    2026-12-30.
15. **The charge of a block against the flux through its faces is the referee's test and no gate.** It is the sum of
    G2's residuals over the block (`LinkLedger.charge_of_region`), so with G2 green it cannot be red for any fault of
    the module.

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
| 0x27A0000 | 0x8000 | `T`, one byte a site, on page 634: a sub-step's two sums of the links' turns, `(kf & 3) + 4 · (kb & 3)` (Q2). It is no state: every sub-step forms it anew, no reset clears it and no digest reads it. The page's other half is spare |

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
| 0x1018 | i32 | `REF`, the calls refused since the last `q_reset` that was done |
| 0x101C | i32 | `LAST`, the last call's code |
| 0x1020 | i64 | `EMAX`, the largest `abs(E)` over all links |
| 0x1040 | 16 × i32 | `N3[s]`, the charge in thirds |
| 0x1080 | 16 × i32 | `ON[s]`, 1 when the field is laid |

**Q2. The sub-step `$q_step(a, n)`,** `a` in `0..2`, `n` in `1..2`, with its checks already made. In this order:

1. If `a < 2`: for `b` = 0, 1, 2 and each site in index order `E[b](y) ← 4 · E[b](y)`; then `W ← W + 1`. Once a
   sub-step.
2. Once a sub-step, for all fields: for each site `x` in index order, with `m = x − n e_a`,
   `kf = Σ_{j<n} K[a](m + j e_a)` and `kb = Σ_{j<n} K[a](x + j e_a)`, and `T(x) ← (kf & 3) + 4 · (kb & 3)`. A turn is
   read modulo 4 and a charge is a whole number of thirds, so `N3[s] · kf` and `N3[s] · (kf & 3)` are one turn.
3. For each `s` from 0 to 15 with `ON[s] = 1`: Q3's deposit, then for each site `x` in index order, with
   `m = x − n e_a` and `p = x + n e_a`:
   - `kf` and `kb` from `T(x)`, the arrival site's byte for both parts;
   - `ef = (N3[s] · kf) & 3`; `eb = (−N3[s] · kb) & 3`;
   - `A = i^ef · X[s](m)`, `B = i^eb · X[s](p)`, on `u` and on `d` alike. `i^e (re, im)` is `(re, im)`, `(−im, re)`,
     `(−re, −im)`, `(im, −re)` for `e` = 0, 1, 2, 3;
   - axis 0, on the `re` parts and on the `im` parts: `t1 = A.u + A.d`; `t2 = B.u − B.d`; `u' = t1 + t2`;
     `d' = t1 − t2`;
   - axis 1: `p_re = A.u_re + A.d_im`; `p_im = A.u_im − A.d_re`; `q_re = B.u_re − B.d_im`; `q_im = B.u_im + B.d_re`;
     `u'_re = p_re + q_re`; `u'_im = p_im + q_im`; `d'_re = q_im − p_im`; `d'_im = p_re − q_re`;
   - axis 2: `u' = A.u`; `d' = B.d`;
   - write `(u', d')` to `XS(x)`. After the last site copy `XS` to `X[s]`.
4. `EMAX ←` the largest `abs(E[b](y))` over the three `b` and all sites; `SUBS ← SUBS + 1`.

A turn is the same on `u` and on `d`, so the kernel takes it once a part, on the sum the axis makes of them, with the
same bits.

These are `SPEC_S1.md`'s lines without the factor 0.5, on the parts after the links have turned them. The signs are
`LinkField.linkHop` 230: the forward part takes the links it crossed with `+`, the back part with `−`.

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
of sites with `G ≠ 0`, over all sites with no early end. The wrapped value is the whole-number value modulo `2^64`. The
kernel decides on it only after a laying call, where every term is under `2^24`.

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
| `q_gauge(seed)` | with `g(x) = sm64_at(seed, x) & 3`: first every `K[b](x) ← (K[b](x) + g(x + e_b) − g(x)) & 3`; then for each laid field `X[s](x) ← i^((N3[s] · g(x)) & 3) · X[s](x)`. `E` is not touched (`gaugeLinks` 327, `gaugeField` 330) |
| `q_sub(a, n)` | one `$q_step(a, n)` |
| `q_frame(r)` | `r = 0`: steps `(0,1) (1,1) (2,2) (1,1) (0,1)`; `r = 1`: `(1,1) (2,1) (0,2) (2,1) (1,1)`; `r = 2`: `(2,1) (0,1) (1,2) (0,1) (2,1)` |
| `q_beat()` | the frames 0, 1, 2 |

`q_reset` clears `REF` and `LAST` with the other words. The reads change no state but `RES`: `q_gauss()` forms `RES` and returns it; `q_norm(s)` i64, the sum of the four
squares over the sites; `q_w()`; `q_emax()` i64; `q_ref()`; `q_last()`; `q_dig_x(s)`, `q_dig_k()`, `q_dig_e()` i64,
FNV-1a 64 as `x3_digest` has it, over the first `16 N` bytes of `X[s]`, over the first `4 N` bytes of `K[0]`, `K[1]`,
`K[2]` in turn, and over the first `8 N` of `E[0]`, `E[1]`, `E[2]` in turn. `q_norm(s)` and `q_dig_x(s)` return 0 for
`s` outside `0..15` and for a field not laid. S1's five `x3_` exports stand.

**Q6. The refusals.** A refused call sets `LAST` to its code, adds 1 to `REF` and changes nothing else. The first that
applies, in the order 3, 6, 4, 1, 2, 5, is the code.

| code | refused |
|---|---|
| 1 | `q_sub`, `q_frame`, `q_beat` with `RES ≠ 0` |
| 2 | the same three with `W + H > 28`; `H` is 1 for `q_sub` on axes 0 and 1 and 0 on axis 2; `4, 3, 3` for `q_frame(0, 1, 2)`; 10 for `q_beat` |
| 3 | an argument out of range: `L` not in `6..32`; `s` not in `0..15`; `n3` not in `−3..3`; `site` not in `0..N−1`; `c`, `k` of a link not in `0..3`; an axis not in `0..2`; `n` not in `1..2`; `r` not in `0..2`; `len` not in `1..L`; `k` of a string not in `−24..24`; `phi` not in `1..3`; `a = b` in `q_flux`; every call but `q_reset` and the reads while `L = 0` |
| 4 | `q_flux` on a torus that does not close it: `L` odd, or `(L/2) · phi` not a multiple of 4 |
| 5 | the ledger's bound. For the three stepping calls, with `c` = 1, 2, 5 and `V = W + H`, `M = 2^63 − 1`: refused if `c·C > (M >> 2V)`, or if `EMAX > ((M − c·C·2^(2V)) >> 2H)`. For `q_string`: `EMAX + abs(k) > 127` |
| 6 | a laying call out of its place: any of `q_lay` to `q_gauge` with `SUBS > 0`; `q_lay` on a field already laid |

**Q7. The referee.** `engine/crates/holon-kernel-ref/src/charge.rs`, on vectors of its own: the values, the deposit and
the ledger in checked `i64`, so a passed bound is a panic, and the residual in `i128`, whose partial sums a state the
tier admits can carry past `i64`. `examples/pinq1.rs` writes `pinsq1.json`; `PINSQ1_SHAPE.md` says what
each field is; `pinsq1.sha256` holds the pins, the module and the four fragments. Its test file,
`tests/kernelq1_ref.rs`, checks it another way:

- at the end of `beat`, `plus` and `minus`, the charge in the block of coordinates 0 to 2 and in the one beside it along
  axis 0 is the ledger through its faces, no such block's charge being 0; with one face left out it is not;
- the residual from a run after `q_gauge`; the walk with every link 0 against `exact3.rs`;
- one frame against the step's own entries, the 2 by 2 products of `P±` and the links' phases summed over the paths of
  a side-6 torus;
- `beat` run back by the inverse sub-step (`linkHopPerm`): from last to first, `2 P+ X'` from `n` ahead and `2 P− X'`
  from `n` behind, the links undone, over 4 on axes 0 and 1. Every division is exact and the start comes back by bits.

**Q8. The scripts.** A record is taken after every call: the return, `W`, `RES`, `EMAX`, the norms, and the digests of
the laid fields, the links and the ledger, then the return of `q_gauss()`. Sites are written as coordinates. Every
script starts with its `q_reset`; the calls stand in the order written; "state `i`" is laid in field `i`, and fields
are laid in rising order.

| script | side | what is laid | what is run |
|---|---|---|---|
| `free` | 32 | field 0, charge 3, and field 1, charge −3, both at (16,16,16), `c = 0` | 7 × `q_frame(0)` |
| `beat` | 6 | 0: charge 3 at (5,5,5), `c = 0`; 1: charge −3 at (2,5,5), `c = 2`; `q_string(0, (5,5,5), 3, 3)`, across the seam; 2 and 3: charges 1 and −1 at (0,0,0), `c` = 0 and 2; `q_rand(41)` | the 25 sub-steps of frames 0, 1, 2, 0, 1 by `q_sub` |
| `gauge` | 6 | as `beat`, then `q_gauge(9)` | as `beat` |
| `odd` | 7 | 4: charge −2 at (3,5,6), `c = 1`; 9: charge 2 at (3,1,6), `c = 3`; `q_string(1, (3,5,6), 3, −2)`; 5: charge −1 at (0,0,5), `c = 3`; 12: charge 1 at (0,0,1), `c = 1`; `q_string(2, (0,0,5), 3, −1)`; `q_rand(7)`; `q_link(0, (2,5,6), 3)`; `q_link(1, (3,5,6), 1)`; `q_link(2, (0,0,5), 2)` | the 15 sub-steps of frames 0, 1, 2 by `q_sub` |
| `twist` | 6, 6, 6, 30, 30, 32, 32 | charges 3 and −3 in fields 0 and 1 at `(L−1, 0, 0)`, `c = 0`; `q_even(0, k)` with `k` = 0, 2, 1, 0, 2, 0, 1 | 7 × `q_frame(0)` each |
| `round` | 6, 6, 6, 6 | as `twist`, with `k` = 0, 1, 2, 3 | 3 × `q_sub(0, 2)` each: once round the side |
| `plus`, `sixteen` | 6 | the states 0, 7, 8, 15; all sixteen; at (0,0,0), `c = 0`, charge `q6/2`; `q_rand(41)` | 2 × `q_beat` |
| `minus` | 6 | the other twelve, the same way | the 15 sub-steps of frames 0, 1, 2 by `q_sub`, then `q_beat` |
| `flux` | 32 | as `free`, then `q_flux(0, 1, 1)` | 7 × `q_frame(0)` |
| `demo` | 32 | 0: charge 3 at (15,16,16) and 1: −3 at (18,16,16), `c = 0`; `q_string(0, (15,16,16), 3, 3)`; `q_flux(0, 2, 1)` | `q_frame` of 0, 1, 2, 0, 1, 2, 0, 1 |
| `refuse` | as below | the 176 calls below | |

`refuse`, in order, one record a call. `→` gives the code; a call with none is done and returns 0. Every site is its
index; `;` separates calls. In the model every one of the 176 returned the code written here.

| calls | what they are |
|---|---|
| 1 to 5 | no side set: `q_lay(0,3,0,0)` → 3; `q_sub(0,1)` → 3; `q_reset(5)` → 3; `q_reset(33)` → 3; `q_reset(6)` |
| 6 to 13 | `q_lay` of (−1,3,0,0); (16,3,0,0); (0,−4,0,0); (0,4,0,0); (0,3,−1,0); (0,3,216,0); (0,3,0,−1); (0,3,0,4): each → 3 |
| 14 to 21 | `q_string` of (−1,0,2,3); (3,0,2,3); (0,−1,2,3); (0,216,2,3); (0,0,0,3); (0,0,7,3); (0,0,2,−25); (0,0,2,25): each → 3 |
| 22 to 27 | `q_link` of (−1,0,1); (3,0,1); (0,−1,1); (0,216,1); (0,0,−1); (0,0,4): each → 3 |
| 28 to 31 | `q_even` of (−1,1); (3,1); (0,−1); (0,4): each → 3 |
| 32 to 38 | `q_flux` of (−1,1,1); (3,1,1); (0,−1,1); (0,3,1); (0,1,0); (0,1,4); (1,1,1): each → 3 |
| 39 to 44 | `q_sub` of (−1,1); (3,1); (0,0); (0,3), then `q_frame` of (−1); (3): each → 3 |
| 45 to 53 | `q_flux(0,1,1)` → 4; `q_flux(0,1,2)` → 4; `q_reset(9)`; `q_flux(0,1,1)` → 4, by the odd side alone, since `⌊9/2⌋ · 1 = 4`; `q_reset(30)`; `q_flux(0,1,1)` → 4; `q_reset(8)`; `q_flux(0,1,1)`; `q_flux(2,0,3)` |
| 54 to 61 | the bare charge: `q_reset(6)`; `q_lay(0,3,0,0)`; `q_sub(0,1)` → 1; `q_frame(0)` → 1; `q_beat()` → 1; `q_lay(0,3,0,0)` → 6; `q_lay(1,−3,0,0)`; `q_sub(2,1)` |
| 62 to 69 | after a sub-step: `q_lay(5,0,0,0)`; `q_string(0,0,2,3)`; `q_link(0,0,1)`; `q_even(0,1)`; `q_rand(1)`; `q_flux(0,1,1)`; `q_gauge(1)`: each → 6; `q_lay(16,0,0,0)` → 3 |
| 70 to 79 | the frame's hand: `q_reset(6)`; the states 0, 1, 4, 5, 8, 9, 12, 13 at site 0, `c = 0`, which frame 0's hand counts `+` and which sum to −4 thirds; `q_sub(0,1)` → 1 |
| 80 to 115 | `beat` whole, 32 calls; `q_frame` of 2, 0, 1, to `W = 27`; `q_frame(1)` → 2 |
| 116 to 139 | `q_reset(6)`; sixteen fields at site 0, `c = 0`, charge 3 for even `s` and −3 for odd; `q_frame` of 0, 0, 0, 1, 2, to `W = 18`; `q_beat()` → 5, since `5 · 48 = 240 > 127`; `q_frame(0)` |
| 140 to 158 | `q_reset(6)`; `q_lay(0,3,0,0)`; `q_lay(1,−3,2,2)`; `q_string(0,0,2,3)`; five times `q_string(0,126,6,24)`, closed loops through (0,3,3); a sixth → 5, since `120 + 24 > 127`; `q_rand(41)`; six times `q_frame(0)`; a seventh → 5; `q_sub(0,1)` |
| 159 to 176 | the same with four loops and no refused string; `q_rand(41)`; seven times `q_frame(0)`, to `W = 28`; `q_sub(0,1)` → 2; `q_sub(2,2)` |

## 5. Done when

`node gateq1.mjs`, run twice with every line equal but the cost's. The last line reads `Q1 kernel gates: 9/9`.

| test | green iff |
|---|---|
| G1 bits | the module equals its pins at every record of every script, and the files are the bytes `pinsq1.sha256` lists |
| G2 the residual | the gate forms `G` from memory in its own whole numbers after every call of every script but `refuse`. After a laying call its count of open sites is `RES`; after the last laying call and after every stepping call it is 0 at every site, and `q_gauss()` returns 0; each norm is `4^W`; its own largest `abs(E)` is `q_emax`. It prints the count of links with `E ≠ 0` at the end: over 0 for `beat`, `gauge`, `odd`, `plus`, `minus` and `demo` (648, 648, 1029, 486, 486 and 66,734 in the model), and exactly 0 for `sixteen`, `free`, `twist`, `round` and `flux`, whose sets keep the ledger at 0 by symmetry and test no deposit |
| G3 the law and the deposit | on `beat`, `odd` and the first beat of `minus`, from memory before and after each `q_sub(a, n)`, `h` 1 on axes 0 and 1 and 0 on axis 2, with `J_s` formed by the gate from the fields before the call. For each field, at every site: `|X'(y)|² − 4^h |X(y)|² + J(y) − J(y − e_a) = 0`. At every link: `E'[a](y) = 4^h E[a](y) − Σ_s N3[s] J_s(y)`, and `E'[b](y) = 4^h E[b](y)` on the other two axes. It prints the count of sites where a density moved, over 0. The second line is the only one that sees a deposit wrong by a closed loop: the residual does not |
| G4 the transformation | after every call `gauge`'s fields, with `g` taken off by the gate, are `beat`'s by bits, and its ledger is `beat`'s by bits; before `g` is taken off, some value differs |
| G5 no field | `free`'s two fields have the seven digests of `pins3.json`'s `exact3` and of `x3_step` in the same module; S1's pins, written again, keep their bytes |
| G6 the twist | on side 6, where the walk goes round: after every frame `k = 2` is the `k = 0` run times `i^(N3 k (c_0 − (L−1)))` by bits, and `k = 1` has a density unlike `k = 0`'s at one site or more by frame 2, which no site phase can make. On sides 30 (`k = 2`) and 32 (`k = 1`), where it does not go round, the same equality by bits: a pure-gauge check and no test of the period. On `round`, where every part goes once round: each stored number of both fields is 8 times its value before the three sub-steps at `k = 0` and `k = 2`, and −8 times at `k = 1` and `k = 3`, by bits (`LinkKernel.gate_stored_none`, `gate_stored_one`, `gate_stored_two`, `gate_stored_three`; 8 is the three doublings). The sign is the whole return's and no density shows it |
| G7 the refusals | every call of `refuse` returns the code written for it; at a refused call no byte of `X`, `K`, `E` moves and no word but `REF` and `LAST`; `q_norm` and `q_dig_x` return 0 at `s` = −1, 16 and at a field not laid |
| G8 the hands' charge lists | `plus` and `minus` have `RES = 0` with no string laid and are run; the frame's hand's list, calls 70 to 79 of `refuse`, is refused with code 1 |
| G9 the regime and the cost | no import, no float instruction, memory `635 635` before and after; the costs under part 6's bars. `--no-cost` leaves the cost out and the last line says so |

**Planted faults,** `node plantsq1.mjs`: each is one edit of `q1_charge.wat` or `00_memory.wat` that matches once. A plant
is caught when any test is red (`BUILD_MODE.md` rule 4); the table names a test that is not G1 wherever one turns red.
Each was run in the model, on the scripts of sides 6 to 9 and 30 of `refuse`, and turned red the test named, but for
the three marked `*`, which are of the module's text and have no form in a model, and the four marked `†`, which came with
the sums formed once and were laid on the built kernel alone. The built kernel has turned every row red as its row says:
41 faults of 41.

| the edit | caught by |
|---|---|
| `q_gauge` leaves the links as they are (`links_needed`) | G4 |
| the back part turned with the forward part's sign | G4 |
| `kb` summed from `m` | G4 |
| `kf` summed from `x` | G4 |
| the second link left out of `kf` when `n = 2` | G4; G6, on `round` |
| `†` the links' sums formed after the fields, so that a sub-step reads the last one's | G4 |
| `†` the links' sums formed at the first sub-step alone, whatever the axis and `n` after it | G4 |
| `†` the shared `kb` summed from `p`, the site its part comes from, in place of the arrival site | G4 |
| `†` the shared `kb` laid on `kf`'s two bits | G4 |
| the hop's phase taken with the charge in sixths | G4 |
| the deposit left off axis 2 (`gauss_without_deposit`) | G2 |
| the factor 4 left off the ledger | G2 |
| the factor 4 laid once a field | G2 |
| the deposit formed after the copy | G2 |
| the factor 2 left off the squares of axis 1 | G2 |
| the string laid with the other sign | G2 |
| the wrap left off the string's sites | G2 |
| axis 1's block of the sub-step written for `−σ_2`, the deposit left as it is | G2, G3 |
| the wrap by the mask `L − 1` in place of the modulus | G2, G3, G6 |
| the deposit takes 1 more off every link of its axis, a closed loop the residual does not see | G3. No site is open, so G2's sums stay green, and G2 is red by its count alone: `free` ends with field on 98,304 links, where it asks 0 |
| `q_even` leaves the links at `c_a = L − 1` as they are | G6, on `twist` and on `round` |
| `q_link` writes the next axis | G1, on `odd` |
| the string's stride along axis 2 taken as axis 1's | G2, on `odd` |
| a string laid with `abs(k)` | G2, on `odd` |
| `q_lay` takes `c & 2` for `c` | G1, on `odd` |
| the residual's count leaves its loop at the first open site | G2, on `beat` after its second laying call, where `RES` is 2 |
| the argument checks of `q_reset` left out | G7 |
| refusals 1, 2, 4 and 6 left out, four faults; refusal 1's is also G8's fault | G7; G8 |
| `L` odd alone left out of refusal 4 | G7, call 48 |
| refusal 5 left out of the stepping calls; left out of `q_string` | G7 |
| `H` or `c` of `q_beat` taken as `q_frame`'s, two faults | G7 |
| `EMAX` not formed after a sub-step | G2 |
| `q_flux` laid a half-cell, `c_a` in place of `⌊c_a / 2⌋` | G1, calls 52 and 53 |
| `*` `q_dig_e` over one axis | G1 |
| `*` one `f64` instruction in a branch nothing takes | G9 |
| `*` memory declared `635 636` | G9 |

`LinkTurn.turn_off_the_link` is the third fault with a theorem. It is a read's, and enters with the read.

**The other misfits that apply,** and what stops each.

| misfit | stopped by |
|---|---|
| M-BARE-CHARGE | refusal 1; the bare charge in `refuse` |
| M-NONBIJECTIVE-STEP | `linkHopPerm`; each norm `4^W` after every call, G2 |
| M-VACUOUS-SUCCESS, M-CONTROL-CANNOT-FAIL | the counts G2 and G3 print. `sixteen`, `free`, `twist`, `round` and `flux` read 0 on every link by symmetry, so they are a control for that 0 and never the deposit's test. G6's control is on side 6: on the density for `twist`, and on the sign of the stored numbers for `round` |
| M-FIRST-VIOLATION-ONLY | `RES` counts every site; its plant |
| M-GAUGE-LAUNDER | `flux` is a field no site phase takes off: a cell's plaquette holds a quarter turn. A flux laid a half-cell is laundered by the walk itself, and its plant is caught |
| M-ELECTRIC-BASIS | no term of the links' own is in the step |
| M-COND-PROBE | the links do not answer to the charge, and part 6 says so |
| M-BAR-FROM-THE-READ | part 6's bars stand before any run of the referee or the kernel |
| M-STALE-INSTRUMENT | the digest file; the contact row reads the amended binary |
| M-VALIDATED-NOT-WIRED | the CI block runs `gateq1.mjs` on the module the page loads, by digest |
| M-LEGS-SHARE-A-FOOT | the referee's test file forms the step from its entries and runs it back; G2 and G3 form their own sums, G3 link by link |
| M-REGIME | every number carries its side, its order of frames and its `W` |
| M-INSTRUMENT-NOT-THE-STATEMENT | the Lean holds S1's rule (`LinkKernel.pauli`) and the torus as the grid's fields of period `L` (`LinkKernel.onTorus_linkHop_links`); it says nothing of the module's bytes. G2 and G3 read the torus itself |
| M-SPINE-UNREAD | part 2; `frame` is the spine's step 2 |
| M-REDISCOVERY-UNCREDITED | the credit in `LINK_FIELD_PAID.md` goes into the results |

## 6. First measurements

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FQ1 the time of `q_frame(0)` and one `q_gauss()` on side 32 with the demo's set laid | 9.8 ms. S1's frame read 12 ms at side 64 with full sweeps (`S1_RESULTS.md` 36), 1.5 ms for the eighth of its sites. Operations a site of an axis-0 sub-step: S1's 28; here 80 a field (28, the turns 12, the links 8, the deposit 32) and 18 once (the factor 4, `EMAX`): `(2 · 80 + 18) / 28 · 1.5 = 9.5`. The residual is 24 a site once, against S1's 140 a frame: 0.26 | 16.7 ms, so a picture asked for is drawn at the next refresh of a 60 Hz screen. A budget the research lead chooses, with no derivation behind it | the deposit and the sub-step share their sums in one loop, then only the box the walk has reached is swept, as S1's first cut did |
| FQ2 the time of `q_frame(0)` with sixteen fields over the same with a neutral pair, side 32, both sets at (16,16,16), `c = 0`, on `q_rand(41)`: the sixteen states, and charges 3 and −3 | 7.3: `(16 · 80 + 18) / (2 · 80 + 18)` | under 8, which is what sixteen fields cost over two if nothing is shared. Derived from the count | the links' sums `kf`, `kb` are formed once a sub-step for all fields |
| FQ3 field 0's second moment in `flux` over field 0's in `free`, `Σ_x (c_a − 16)² |X[0](x)|²` on each axis `a`, frame 7, one frame repeated, formed by the gate from memory | from the walk's bands, the long run's ratio: 0.12 on axes 0 and 1, across the flux, and 2.9 on axis 2, along it. The bands' mean squared speed is `0.0189, 0.0189, 0.4557` cells² a frame² against `0.157947` with no flux, on a grid of 8 by 32 by 32 momenta, and `0.0190, 0.0190, 0.4542` on 12 by 48 by 48, the same for charge 3 and −3 (`study/forward/kernel.plasma/model/charge_bands.mjs`, a second program beside the scratch one that gave the same six figures) | equal by bits to the referee's; and under 1 on axes 0 and 1 and over 1 on axis 2. The sides are the bands'; that frame 7 is late enough to show them is underived | the tier ships on its bits. The ratio is drawn against the frame, the finding goes to the research lead, and the bands' value is read on the long run of tier 2 |

FQ3 is one walker's number: a field alone in a flux, and a control for the later tiers. Field 1 stands in the opposite
flux with the opposite charge. Its density equals field 0's at every site of frame 7 in the model, so its moment is
field 0's; the gate checks that equality by bits. No theorem here gives it.

**The clock.** One process: `q_reset`, the laying, then seven times the timed unit, which is all `W = 28` allows, and the
mean of the seven; the reset and the laying are outside the clock. Each cost is the median of five processes, each alone on a quiet machine, with the machine named (`BUILD_MODE.md`
rule 7). The referee's time for the same seven frames is printed beside the kernel's, and the kernel's is the smaller
(`CLAUDE.md`, "Kernel and referee").

**FQ2 was missed once, and the remedy is built.** The kernel as first built formed `kf` and `kb` for each field. On
2026-12-30, on a quiet machine (load 0.17 to 0.71), three runs of the gate read FQ2 = 8.052, 8.512 and 8.591 against the
bar of 8. The bar was missed. The third column's remedy was built: the links' sums formed once a sub-step for all
fields (Q2). The kernel now built reads 7.126, 6.903 and 7.840 with no other job running (load 0.93 to 1.44), then
7.710, 5.002 and 8.313 (load 0.19 to 0.80): five reads of six under 8. Over 25 processes a set it reads 7.071, and the
bar is met by this clock. Beside a Lean build it read 5.046 to 11.710 over four runs, which decide nothing. With the
first two frames of each process left out it reads 8.022: the reading under 8 is carried by the pair's first frame.
The bar stands as written, under 8. FQ1 was met by both kernels, and FQ3 is met. The readings are in
`engine/kernel/Q1_RESULTS.md`.

**A bar the record refuses.** The draft asked FQ3 to stand within 2 % of the band average at frame 7. The free walk
itself stands 1.8 %, 3.8 % and 8.2 % over its own band average at that frame (`pins3.json`, `straight3`), so that bar
would have graded the frame count. The band estimate above was formed before any run of the referee or the kernel. The
model had run `flux` to frame 7 and read its codes, its links and the equality of its two fields' densities; the
second moment had been formed by nobody until the referee's run of 2026-12-30.

**For the research lead, underived:** that frame 7 is late enough for FQ3's sides; the screen's rate behind FQ1; the
demo's quarter of a second; 24 units a string.

**What is not claimed.** That two charges pull on each other here: they do not, the links stand still. That a word's
charge is a corner of one field: here it is a label on a field, and campaign 90 owes which (issue #559). That the
sixteen's ledger at 0 is a finding about matter: it is a symmetry of quarter-turn links and one starting site. That a
hand is prepared or read: a field started on one site stands on all eight corners alike, and the hand enters G8 only
as a list of charges. That the module's test of a block's flux adds to G2: it does not. Any
number of a plasma: its frequency, its screening length and its damping are first measurements of a later tier.

## 7. Tasks

Done: 1, CI's Lean job on the eight files, which the root imports (`LinkField`, `LinkGauss`, `WordCurrent`,
`LinkTurn`, `LinkLedger`, `LinkTwist`, `LinkKernel`, `LinkJoin`); it passed at `5b80800bc`. 2: the referee, its scripts
and its test file. 3: the pins, their shape file and their digests. 4: the memory fragment, the charge fragment and
the build script. 5: the gate and the planted faults. 6: FQ1 to FQ3, and FQ2's remedy. 7: the demo, `docs/charge/`. 8:
the results, the register's statement `kernel.charge`, `CAMPAIGNS.md` and the CI blocks.

Left, the research lead's: the link to the page from the site.
