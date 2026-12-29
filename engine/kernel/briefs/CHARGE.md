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
- **Its demo.** A pair of opposite charges is made at one site, walked apart in a uniform flux of a quarter turn a
  plaquette, and drawn with the links' field between them and the residual beside it.
- **What it hands up.** The long run with rounded amplitudes on the same ledger; the links' own step, once B7b says
  what it is; the fold of like blocks; the GPU's twin, whose values are whole numbers throughout.
- **Not in it.** A step of the links' own: no curl term and no change of a link's angle from its field, so no wave on
  the links and no force between two charges. A run past the exact range of whole numbers (part 2). A contact
  between two fields (A9b). A filled sea (A11).

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| the sub-step, the frame, and that every amplitude is a whole number over `2^(4t)` | exact in f64 to frame 13 | `SPEC_S1.md` 9 to 46 |
| S1's whole-number walk on `32³`, four i32 a site | 7 frames; the norm reads `2^(8t)` | `SPEC_S1.md` 70 to 77, `S1_RESULTS.md` |
| the step in a link field is a bijection, and with the sites and the links transformed together it is the transformed step | exact, every link field | `LinkField.linkHopPerm`, `linkHop_gauge`, `linkRun_gauge` |
| the sites transformed without the links pass a step only where the two ends' angles act alike | exact | `LinkField.links_needed` |
| the charge that crosses a link is the same sum in every link field, and it is what turning that one link turns | exact | `LinkField.coupled_local_law`, `link_turns_what_current_counts` |
| a step that takes its current off the links it crossed keeps the Gauss residual at every site; one that leaves it on moves the residual by the current's divergence | exact | `LinkField.gauss_kept`, `gauss_without_deposit` |
| a quarter turn takes whole numbers to whole numbers and keeps the density | four values: `1, i, −1, −i` | `LinkLedger.quarter_values`, `invariant_quarter` |
| values doubled on the site, the ledger times 4 after its deposit: the residual is 4 times the residual before | `k = 4` | `LinkLedger.gauss_kept_scaled` |
| several words in one link field: the law and the ledger for `Σ q_w ρ_w` | exact | `WordCurrent.word_local_law`, `word_gauss_kept` |
| the sixteen's charges are whole thirds | `−3 … 3` thirds | `WordCurrent.q6_table`, `charge_in_thirds` |
| each hand's set is neutral by itself, the `+` hand's four states and the `−` hand's twelve | sums `0`, `0`; squares `72` and `120` in sixths | `WordCurrent.each_hand_neutral`, `each_hand_squares` |
| a pair of opposite charges joined by its string of field solves Gauss's law; a bare charge does not | exact | `LinkGauss.dressed_pair`, `bare_charge_sector` |
| a uniform link angle is a transformation of the torus of side `L` exactly when `L` times it is no turn | exact | `LinkField.ramp_period`, `twist_period` |
| the charge in any block is the links' field through its faces, and the faces between two blocks cancel | exact | `LinkLedger.charge_of_region`, `flux_of_union` |
| link phases in a kernel already: two walkers, independent site phases at a beat's start and end | `4.74e-17`; links dropped, `0.03932` | `conformance/unify/RCA_CONTACT_TIER_RESULTS.md` 23 to 34 |
| a ledger in whole numbers that closes to the unit | five ledgers at 0 after 12,352,826 calls | `S5F_RESULTS.md` |
| a tier that refuses a state its closure rule does not admit | 8 of 8 refused | `SPEC_S2.md` 44 to 58, `S2_RESULTS.md` |

**The arithmetic.** A sub-step along the first or the second axis halves (`P± = (1 ± σ)/2`). Carried without the
halving, the values are whole numbers `X = 2^w ψ`, with `w` the count of such sub-steps: 4 a frame of frame 0, 10 a
beat. A component stays under `2^w`, so i32 holds `w ≤ 30`. The density `|X|²` stays under `2^(2w)` and the ledger
under `2^(2w)` times the sum of the fields' charges in thirds, 24 for the sixteen. At `w = 28`, seven frames of frame
0, that is `2^60.6`, inside i64. The tier refuses the sub-step that would pass `w = 28`.

## 3. Choices made here

1. **The link's unit is a quarter turn for a third of a charge.** A field of `n` thirds crossing a link of `k` is
   turned by `i^(n k)`. Every word's charge is a whole number of thirds, so every phase is one of four and no value
   is rounded.
2. **The values are carried without the halving,** as S1's whole-number walk carries them, and the ledger is
   multiplied by 4 with them. The residual is then a whole number and 0 means 0.
3. **The deposit is formed from the field before the sub-step,** from the same two sums the sub-step moves, and laid
   on the link it crossed. Its order over the sites is free: each link's amount is one number.
4. **A state that does not solve Gauss's law is refused,** as S2 refuses an open chain. A charge enters only as a
   neutral set at one site or as a pair with its string.
5. **The links stand still.** The script lays them and no call changes them. What moves them is B7b's.
6. **The side is 32 or less,** S1's whole-number side. A side that 4 does not divide is allowed, for the twist's test.
7. **Sixteen fields at most,** one a state of the sixteen.

## 4. Build, precisely

- **Q1, the stores.** `X[s]`, a field: four i32 a site (`u_re, u_im, d_re, d_im`), site `x + L (y + L z)`. `N3[s]`,
  its charge in thirds, i32. `K[a]`, the links: one i32 a site, the link from the site to its neighbour up axis `a`.
  `E[a]`, the ledger: one i64 a site, the same link. `W`, the count of halving sub-steps, i32. One scratch field and
  one scratch array of i64.
- **Q2, the sub-step `(a, n)`,** for each field `s` in index order and each site `x` in index order, with
  `m = x − n e_a` and `p = x + n e_a`, wrapped:
  - `kf = Σ_{j<n} K[a](m + j e_a)`, `kb = Σ_{j<n} K[a](x + j e_a)`, `ef = (N3[s]·kf) mod 4`, `eb = (−N3[s]·kb) mod 4`,
    both in `0..3`;
  - `A = i^ef · X[s](m)`, `B = i^eb · X[s](p)`, by exchange and change of sign of the two parts, no product;
  - axis 1: `t1 = A.u + A.d`, `t2 = B.u − B.d`, `u' = t1 + t2`, `d' = t1 − t2`, on the real and the imaginary parts;
    axis 2: `SPEC_S1.md`'s lines for `σ_2` without the factor 0.5; axis 3: `u' = A.u`, `d' = B.d`;
  - the scratch field is copied back after the last site.
- **Q3, the deposit,** before Q2's copy, from the field as it stood: for each site `y`,
  `J(y) = Σ_{j<n} (|T⁺(y − j e_a)|² − |T⁻(y + (j+1) e_a)|²)`, with `T± = (1 ± σ_a) X[s]` on axes 1 and 2 and
  `T± = P± X[s]` on axis 3, each square an i64. On axes 1 and 2 every `E[b](y)` is first multiplied by 4, all three
  `b`, once a sub-step and not once a field, and `W` grows by 1. Then `E[a](y) −= N3[s]·J(y)` for each field.
- **Q4, the residual.** `G(y) = Σ_b (E[b](y) − E[b](y − e_b)) − Σ_s N3[s]·|X[s](y)|²`. `q_gauss` returns the count of
  sites with `G ≠ 0`.
- **Q5, the calls.** `q_reset(L)`; `q_field(s, n3)`; `q_set(s, site, n3 …)` for a neutral set at one site;
  `q_pair(s, s', site, axis, len)` for two fields of opposite charge with the string between them; `q_link(a, site,
  k)`; `q_flux(a, b, phi)` for a uniform flux; `q_gauge(seed)` for a site function laid on the fields and the links;
  `q_sub(a, n)`, `q_frame(r)`, `q_beat()`; the reads `q_gauss`, `q_norm(s)`, `q_w`, and two digests, of the fields
  and of the ledger.
- **Q6, the refusals.** 1: a sub-step asked with `q_gauss ≠ 0`. 2: a sub-step that would pass `W = 28`. 3: a side over
  32, or a field index over 15. 4: `q_flux` with a flux the torus does not close (`L·phi` not a whole number of
  turns). A refused call changes no store and counts once.
- **Q7, the module.** A fork of the certified walk's pages onto pages of its own: the fragment of the whole-number
  walk unchanged, one fragment more. No import, fixed memory, i32 and i64 only.
- **Q8, the referee.** Rust in `holon-kernel-ref`, on arrays of its own, with a test file that forms the residual and
  the law another way: from the transformed run, and from the block sums of `LinkLedger.charge_of_region`.

## 5. Done when

| test | green iff |
|---|---|
| G1 bits | the module equals its pins at every record of every script, and the files are the bytes the digest file lists |
| G2 the residual | the gate forms `G` from memory in its own whole numbers: 0 at every site after every call |
| G3 the law | from two reads of memory the gate forms `|X'|² − 4^h |X|² + J(y) − J(y − e_a)`: 0 at every site, `h` 1 on axes 1 and 2 and 0 on axis 3 |
| G4 the transformation | a script and the same script with `q_gauge` first read equal fields after the transformation is undone, and equal ledgers, by bits |
| G5 no field | with every link 0 the fields are S1's whole-number walk by bits, and S1's pins, written again, keep their bytes |
| G6 the twist | from a start beside the seam, so that the run crosses it: on side 32 a uniform link is the free run dressed by its ramp, by bits; on side 30 a uniform link of 2 is, and a uniform link of 1 is not, by at least one site |
| G7 the refusals | each of Q6's four is refused, with its code, and no store moves |
| G8 the blocks | for the scripts' blocks the charge inside is the ledger through the faces, and two blocks' fluxes add to their union's |
| G9 the hands | the `+` hand's four states and the `−` hand's twelve are each admitted at one site with no string; the frame's hand's set is refused |
| G10 the regime and the cost | no float, no import; the cost under part 6's bar |

**Planted faults,** one edit each: the links left untransformed in `q_gauge`; the back part turned with the forward
part's sign; `kb` summed from `m`; the deposit left off axis 3; the factor 4 left off the ledger; the factor 4 laid
once a field; the deposit formed after the copy; the charge in sixths where thirds are meant; the string laid the
other way; refusal 1 left out; the wrap left off the string's sum.

## 6. First measurements

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FQ1 the host's time a sub-step, one field, side 32, against S1's whole-number walk with no ledger | 2.5 times: the sub-step's eight sums a site, and beside them two squares, two i64 sums and the link's sum | 4 times | the deposit shares the sub-step's two sums and its loop |
| FQ2 the same with the sixteen's fields against one field | 16 times | 20 times | the links' sums are formed once a sub-step for all fields |
| FQ3 the second moment of a single-site start across a uniform flux of a quarter turn a plaquette, frames 1 to 7, over its value with no flux | the referee's value from the magnetic bands, formed before the kernel's run | equal by bits to the referee; within 2 % of the band average at frame 7 | the difference is drawn against the frame and the band average is read at the frames the tier reaches |

**What is not claimed.** That two charges pull on each other here: they do not, the links stand still. That a word's
charge is a corner of one field: here it is a label on a field, and campaign 90 owes which (issue #559). Any number
of a plasma: its frequency, its screening length and its damping are first measurements of a later tier.

## 7. Tasks

Task 1: the referee, its scripts and its test file. 2: the pins, their shape file and their digests. 3: the
fragment and its build. 4: the gate and the planted faults. 5: FQ1 to FQ3. 6: the results, the register's statement,
`CAMPAIGNS.md` and the CI block.
