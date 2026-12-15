# WEAK-READ: the record's weak bit carried off the corners to the neutrino rule's rows

witness: `NuWeakRead.no_blind_read`, `NuWeakRead.weakRead_corner`, `NuWeakRead.weakRead_table`
(`lean/CIRISHolon/NuWeakRead.lean`: 48 theorems and 19 definitions, zero errors, no `sorry`, no `native_decide`, axioms `propext`,
`Classical.choice`, `Quot.sound` only; nine planted false statements refused, listed below). Spine: `Forced.forced_iff`,
`Forced.forced_iff_phase`, `Forced.odd` (the corners' weak bit), `StraightLine.frame`, `beat`, `wave`, `tmul`,
`wave_frame_zero`. Record read first: `EndToEnd` (`Owed.weak_light`, `weak_read_not_parity`, `rowCos`), `NuWords`,
`NuWeak`, `NuStep9`, `NuOrder`, `NuCount`, `NuPass`, `NuMember`, `NuLoop`, `NuFourth`, `CubeWalk`, `NU_ORBITS.md`,
`NU_MEMBER_NOTE.md`, `NU_LOOP_NOTE.md`, `CUBE_WALK.md`, `lorentz3c_runs/geometry/NODES.md`. Host: `weak_read/weak_read.mjs`,
output `weak_read/weak_read.out`, forms committed alone first (`weak_read/FORMS.md`, edb7e127). Campaign 118. A
derivation: no stake, no review.

## The finding

**The corners' weak bit, carried off the corners with nothing added, does not give the table: no.** The walk has a
half-turn about its first axis that is exact for every list of steps, and it takes each moving row with the read to
its partner against it. So every read of the walk that does not name the read's direction gives `thirdWith` and
`thirdAgainst` one bit (`no_blind_read`). The corners' own rule is such a read, and so is every reading of it through
the frame's or the beat's quasi-energy, period or turns.

**With the one thing the corners cannot see, the direction of the motion along the read, the beat's parity gives the
table exactly.** Read the parity from the beat's quasi-energy (odd when the beat's cosine is negative) and read it
against moving with the read. At every corner this is the record's weak bit (`weakRead_corner`). On the rows it takes
`fastAgainst`, `rest` and `thirdWith` and leaves `thirdAgainst` (`weakRead_table`). The other sign of the term loses the
lightest row (`against_loses_lightest`), so the lightest fixes the sign. That is NuMember's owed sign `s = 1`, with its
reason: the beat is even at the fast rows (cosine `cos 3pi/8 = 0.3827`) and odd at the period-3-or-6 rows (cosine
`-(1 + 2 sqrt 2)/4 = -0.9571`), so one direction term picks the member against the read in the first orbit and the
member with it in the third. Read as one object, it is the beat's own turn about the read's axis: the weak force reads a
moving row whose beat turns against the read (`beat_turn_form`).

## Smallest piece first

1. **The corners' rule.** At a corner every momentum is `0` or `pi`. The second weak bit is the beat bit read against
   the corner's parity, the parity being quasi-energy `pi`. Weak isospin is non-zero exactly when the parity is even
   (`forced_weak`, from `Forced.forced_iff`).
2. **Where the rows sit** (`EndToEnd.rowCos`, `NuWords`, `NuOrbits.Row`, `NuMember`):

   | row | momentum per cell | frame period | partner | motion along the read (frame) | frame cosine | beat cosine |
   |---|---|---|---|---|---|---|
   | `fastWith` (heavy, `g = 0`) | `(0, pi/8, 0)` | 16 | `fastAgainst` | `+sin pi/8` | `cos pi/8 = 0.9239` | `cos 3pi/8 = 0.3827` |
   | `fastAgainst` (lightest, `1`) | `(0, -pi/8, 0)` | 16 | `fastWith` | `-sin pi/8` | `0.9239` | `0.3827` |
   | `rest` (second, `4`) | `(pi/2, 0, pi/2)` | 4 | itself | `0` | `0` | `0` |
   | `thirdWith` (`12 + 6 sqrt 3`) | `(pi/4, pi/4, 0)` | 6 | `thirdAgainst` | `+sqrt 2 / 2` | `1/2` | `-(1 + 2 sqrt 2)/4` |
   | `thirdAgainst` (`12 - 6 sqrt 3`) | `(pi/4, -pi/4, 0)` | 6 | `thirdWith` | `-sqrt 2 / 2` | `1/2` | `-(1 + 2 sqrt 2)/4` |

   The read runs across the middle axis (`NuMember.rule_line_middle`). No row is a corner (`NuWords.rows_off_corners`)
   and none is one of the beat's 36 nodes (`weak_read.out`: the beat is not `+-1` at any row).
3. **The half-turn.** Turning the second and third momenta over, `(h0, h1, h2) -> (h0, -h1, -h2)`, conjugates every step
   of the walk by the unit `i`, so the walk over any list of steps is turned by a half-turn about the first axis
   (`half_turn`, `half_is_conj`). The rows' third momentum is `0`, so this map is the walk's CPT mirror on them: it takes
   `thirdWith` to `thirdAgainst` and `fastWith` to `fastAgainst` (`pair_third`, `pair_fast`).
4. **What it means for a read.** A read that names no direction in space does not see a half-turn (`Blind`). Every
   function of the walk's cosines is such a read (`blind_of_re`, `parity_reads_blind`); the corners' rule reads the
   frame's cosine (`Forced.forced_iff_phase`, `walk_frame_re`). Such a read gives both members of an orbit one bit
   (`blind_pairs`), so none gives the table (`no_blind_read`). This contains `EndToEnd.weak_read_not_parity` (functions
   of the frame's cosine) and carries it to the beat, to every length of walk and to every quantity of the turns.
5. **The corners see no direction.** At every corner the frame and the beat are `+-1` with zero odd part
   (`corner_frame`, `corner_beat`): nothing moves, so with and against are not defined there. A direction term vanishes
   at every corner, and the corners fix only the part of the read blind to it.
6. **What a direction term needs.** Write the read as `f (B, sign)`, `B` a parity carried off the corners, `sign` the
   motion along the read, `f b 0 = b` so that it is `B` where nothing moves. If it gives the table, `B` differs between
   the two moving orbits and is even at rest (`needs_split`). The frame's cosine is positive at both moving orbits, and
   no threshold on it does that, at any threshold (`frame_cos_rows`, `frame_threshold_fails`).
7. **The beat does it.** The beat is the walk's cycle (step 2). At the fast rows it is a turn about the middle axis by
   `3pi/8`, cosine `c (4 c^2 - 3) > 0` with `c = cos pi/8` (`beat_fast`); at the period-3-or-6 rows it is
   `(-(1 + 2 sqrt 2)/4, 1/4, -+(2 - sqrt 2)/4, 0)` (`beat_third`); at rest `(0, 0, 0, -1)` (`beat_rest`). Read as the
   nearer of quasi-energy `0` and `pi` (odd when the cosine is negative), it agrees with the record's parity at all
   eight corners and at the beat's 36 nodes, and gives fast even, period 3 or 6 odd, rest even.
8. **The read.** `weakRead = (beat even) xor (moving with the read)`. Corners: `!odd`, the forced weak bit
   (`weakRead_corner`, `weakRead_forced`). Rows: `fastAgainst` true, `rest` true, `thirdWith` true, `thirdAgainst` false,
   `fastWith` false (`weakRead_table`, the exact form of `EndToEnd.Owed.weak_light`). With `against` in place of
   `with`, the lightest row reads false (`against_loses_lightest`).
9. **The same read as the beat's turn.** On the five rows `weakRead` is "the beat's odd part along the read's axis is
   negative, or zero with the beat's cosine not negative" (`beat_turn_form`). The beat turns the period-3-or-6 member
   that moves with the read the other way about the read's axis (`-(2 - sqrt 2)/4 = -0.1464`), and the fast member
   against the read the same way (`-cos pi/8 (4 c^2 - 1)`, the beat's `-sin 3pi/8 = -0.9239`): those two are read.

## Every candidate against the four rows and the corners

`T` read by the weak force, `F` not. Corners: whether the candidate restricted to the eight corners is `forced_iff`'s bit.

| candidate | corners | `fastAgainst` | `rest` | `thirdWith` | `thirdAgainst` | table | the theorem that settles it | changes from one beat to the next by a part that breaks the copies' turn |
|---|---|---|---|---|---|---|---|---|
| parity from the frame's cosine, `c = -1` / `c < 0` / `c <= 0` | yes | T | T / T / F | T | T | no | `EndToEnd.weak_read_not_parity`, `NuWeak.count_weak`, `no_blind_read` | no (`beat_increment`) |
| the period's parity (period 1 even, 2 odd at corners; paper 2: a function of the frame's cosine) | yes | F (16) | F (4) | F (6) | F (6) | no | `no_blind_read` (`blind_of_re`) | no (`beat_increment`) |
| step 9's share | not a parity | same share for both members | | | | no | `NuStep9.mirror_share` | no (`beat_increment`) |
| step 4's order | not a parity | the order picks no member | | | | no | `NuOrder.order_blind` | no (`beat_increment`) |
| (a) the beat's sign: parity from the beat's cosine, `c = -1` / `c < 0` / `c <= 0` | yes | T | T / T / F | T / F / F | T / F / F | no | `no_blind_read`, `beat_third` | no (`beat_increment`) |
| (c) eighths of a circle over the pattern's own period | frame: yes (period 1 odd count, 2 even) | function of the period, as row 2 | | | | no | `no_blind_read`; on the beat the period-3-or-6 rows never return (`2 s_b = -(1 + 2 sqrt 2)/2` is no algebraic integer, so no root of one); `CubeWalk.odd_eighths`: every history odd, a constant | no (`beat_increment`) |
| the looping's sign along the middle axis | zero at every corner | F | none | T | F | no | `NuLoop.table_not_a_sign` | no (`beat_increment`) |
| the looping's sign along colour's axis | zero at every corner | F | T | T | F | no | `NuLoop.table_not_a_sign` | no (`beat_increment`) |
| the nodes' handedness | not the parity | | | | | no | `NuLoop.corner_hand_vs_parity` | no (`beat_increment`) |
| (d) eighths counted about the read's point `+-e_1` | zero motion at corners | direction-odd: the half-turn sends `+e_1` to `-e_1` | | | | a read with the direction; the computed one is the next rows | `half_turn` | no (`beat_increment`) |
| (b) the frame's parity read against the direction | yes | T | T (or F at `c <= 0`) | F | T | no | `needs_split`, `frame_threshold_fails` | no (`beat_increment`) |
| (b) the beat's parity read against moving against the read | yes | F | T | F | T | no | `against_loses_lightest` | no (`beat_increment`) |
| **(b) the beat's parity read against moving with the read (`weakRead`)** | **yes** | **T** | **T** | **T** | **F** | **yes** | **`weakRead_corner`, `weakRead_table`** | no (`beat_increment`) |

**The column on the right: none.** The walk at a steady schedule adds the same turn every beat (`beat_increment`: the walk
over `n + 1` beats is the one beat's turn after the walk over `n`), and every candidate above is a read of that turn, of
the frame inside it, or of the read's fixed axis. So each candidate is one bit at every beat (`weakRead_every_beat`); the
difference from one beat to the next is zero, and zero commutes with the copies' turn. What tells a member from its
mirror here is the read's axis, a direction fixed for all beats, not a change of the read from beat to beat. This is the
mixing lane's finding met from the neutrino side (`MixingAxis.common_mass_states`, `TurnBreak.beat_bit_is_a_beat`): no
read on the record, these included, carries a beat-to-beat part that breaks the copies' turn; that part is the one owed
statement for `V_us` (campaign 135).

## The direction term in the read's own frame: tried, and where it fails

The corners' rule stated in the read's frame: during one pass the read sits on a pattern for the dwell `1 / (1 - v)`
frames (`NuPass.dwell`, NU-PASS-2: frames), and the rule reads the phase the walk turns in that time. At a corner nothing
moves, the dwell is one frame, and the rule is the record's bit exactly (`pass_corner`). On the rows, with the frame's
quasi-energy and the dwell in frames (`pass_rows`):

| row | quasi-energy a frame | dwell (frames) | phase in one pass | rule |
|---|---|---|---|---|
| `fastAgainst` | `pi/8` | `1/2` | `pi/16` | even, read |
| `rest` | `pi/2` | `1` | `pi/2`, cosine `0` | the edge |
| `thirdWith` | `pi/3` | `(3 + sqrt 3)/2` | `0.789 pi` | **odd, not read** |
| `thirdAgainst` | `pi/3` | `(3 - sqrt 3)/2` | `0.211 pi` | **even, read** |

**It gives the mirror of the table**: the third orbit's member against the read, `12 - 6 sqrt 3`, gap ratio `0.106`.
The same holds with the beat's quasi-energy over the dwell in beats (`weak_read.out` values: `2.850 x 0.789 = 2.248` rad,
odd; `2.850 x 0.211 = 0.602` rad, even). Taking off the read's own advance (the phase the read meets at its own place,
`+-omega - k_1` a frame) fails at the corners: at `(0, pi, 0)`, quasi-energy `pi`, it is `0` or `-2 pi` on either band,
even, against the record's odd bit (`doppler_fails_corner`). So the pass does not derive the term: the exact place is the
third orbit, where one pass's phase crosses `pi/2` for the member with the read and not for the member against it.

**The cube walk's sense is not the same theorem.** `CubeWalk.front_eighth` fixes the sense of the front by the step order:
the beat turns one eighth one way, the reversed order the other, at every momentum and for every member alike. The
reversed order is the beat at `-k` inverted (`NODES.md`, finding 5), a full inversion, not the half-turn that pairs a
member with its partner (`half_turn`). `beat_turn_form` reads the sign of the beat's odd part along the read's axis at a
momentum; it differs between partners, the front's sense does not.

**The edge.** At beat cosine (or pass phase) exactly zero the rule "the nearer of `0` and `pi`" has no nearer: `pi/2` is
equally far from both. The record's literal rule (`Forced.forced_iff_phase`: odd exactly when the cosine is `-1`) puts it
even, but that literal rule read off the nodes makes every row even and gives no table. The rest row's place on the light
side is a convention: **ties at quasi-energy `pi/2` go to the even side.** That convention is the debt, named.

**The beat-to-beat column for `weakRead`: no.** `weakRead` is built from the beat's parity (its quasi-energy, not the beat
bit) and the frame's motion along a fixed axis; each beat adds the same turn (`beat_increment`), so it is one bit at
every beat (`weakRead_every_beat`) and carries no part that breaks the copies' turn.

## The read's strength: the kernel's window, the pass rule, and the record's strengths

Read from `NU_DOSE1_RESULTS.md` and `NU_DOSE1_RESULTS_A4.md` (origin/main); nothing new run. Strength as
`lambda = 2 (1 - e^-h)` (`NU_DOSE1_AMEND4.md`, line 14). `Delta_3 = G_against - G_with`: negative is the member with the
read taken (the table, `33.361`), positive the member against (the mirror, `0.106`).

**The window.** The member with the read is taken for `lambda` in `(lower, upper)`:
- lower edge between `lambda = 0.0055166` (`h = 2.762136e-3`, `Delta_3 = +4.052e-12`) and `lambda = 0.0060152`
  (`h = 3.012131e-3`, `-6.982e-12`); linear interpolation `lambda = 0.0056998` (`h = 2.853946e-3`);
- upper edge between `lambda = 0.0077973` (`h = 2/512`, `-8.442e-11`) and `lambda* = 0.946455` (`h = 0.640986`,
  `+1.028e-5`). Not bracketed closely: no read lies between. The grid point that halves the gap on the record's doubling
  ladder is `h = 2 x 2/512 = 7.8125e-3` (`lambda = 0.015563`).

**The pass rule carries no strength.** `passPhase` is the frame's quasi-energy times the dwell `1 / (1 - v)`; neither
depends on `lambda`, so `pass_rows` gives the mirror (the member against) at every strength. Against the kernel's twelve
reads it agrees at eight (`h/4` and the five grid points from `lambda = 0.0039024` to `0.0055166`, `lambda*`, `ln 2`) and
fails at the four inside the window: `lambda = 0.0060152`, `0.0065587`, `0.0071513`, `0.0077973`, where the kernel takes
the member with the read, `Delta_3 = -6.98e-12`, `-2.38e-11`, `-4.86e-11`, `-8.44e-11`. The direction term is therefore
not derived as a function of strength by this rule: the window's sign is a term of higher order in the read's strength
(`NU_DOSE1_RESULTS.md`, line 21), and the rule has none.

**The record's strengths against the window.** Two strengths of the read are derived: `lambda = 1` (`h = ln 2`, one bit
written whole, `ReadWidth.one_bit_iff`; `NU_DOSE1_AMEND4.md`, line 16) and `lambda* = 0.946455` (HAND-6's one-price
strength; `end_to_end_hand/hand_diff.txt`, line 2). Both lie above the window's upper bracket, on the mirror's side. The
record's `h = 2/512` (`lambda = 0.0077973`) lies inside the window and is the model's setting, not a derivation
(`NU_DOSE1_RESULTS_A4.md`, line 10). No strength derived for the heavy state's read or for a read through the heavy state
was found (search of `conformance/unify`, `conformance/omega`, `lean/CIRISHolon` on origin/main). The hand's values
(`(3/16) d = 2.3957e-3`, under `1.21e-5` at the last move) are turns, not the read's strength. **Nothing derived lies in
the window, `lambda` from `0.0057` to at most `0.946`.**

**Proposed owed clause** (row "neutrino mass values"): owed, the strength of the read the third orbit sees: the walk takes
the third pattern with the read in a window of weak strength (`lambda` from `0.0057` to at least `0.0078`; NU-DOSE-1) and
against it at the derived strengths `1` and `0.946` (amendment 4), so the derivation owed is a strength in that window
(campaign 118).

## What is owed

- **The direction term from the walk (campaign 118).** `weakRead` is the corners' rule plus one term the corners cannot
  see; `no_blind_read` proves some such term is needed and the lightest fixes its sign. The derivation owed: that the weak
  read of a moving pattern takes the beat's turn about the read's axis (`beat_turn_form`).
- **The rest row sits on the reading's edge.** Its beat cosine is `0` exactly (a quarter turn about the last axis,
  perpendicular to the read). The reading `c < 0` puts it even, as `NuWeak`'s `c = -1` and `c < 0` do on the frame; `c <= 0`
  puts it odd. The read that fixes the edge is owed with the term above.

## The link `m1 = rho_Lambda^(1/4)`

**Where `1.929` comes from.** FRAME-JOIN-1's primary row (`conformance/omega/FRAME_JOIN1_RESULTS.md`): the first pass at
tan beta `50` puts the final horizon at `N_pred = 1.979e61` Planck lengths, `1.929` times the measured `1.026e61`. The
engine's lightest mass is `lightest_mass_mev(N) = M_Pl (3/8pi)^(1/4) / sqrt N` (`engine/crates/holon-closure/src/frame.rs`,
line 442), the dark-energy scale of the horizon `N`. At `1.929 N` it is the value at `N` divided by `sqrt 1.929`
(`link_scaling`): `2.2404 / 1.389 = 1.61` meV.

**What closes it on the record.** The closed loop (`conformance/unify/TABLE_ROWS2_RESULTS.md`, section (c)), the
lightest fed back until it stops moving and the measured horizon not an input, closes on the measured horizon at tan
beta `51.9`: there `r = 1` and the lightest is `2.24` meV, the identity value (`link_scaling`, `r = 1`). The `1.929` is the
first pass at tan beta `50`; the loop at tan beta `50` gives `1.455` and `1.858` meV.

**What is missing.** Two statements, each owed as a derivation. (1) The form itself: that the lightest light state's mass
to the fourth power is the vacuum energy of the count of frames, `m1^4 = 3 / (8 pi N^2)` in Planck units with coefficient
one (`DERIVE_N_NOTE.md`, the seesaw chain, lists it with `M* = T*` as the chain's two steps). (2) The tan beta at which the
loop closes, `51.9`, against the top's own `48.93`: one tan beta (campaign 136). The link is not closed by a derivation
on the record; `link_scaling` proves only that the `1.929^(1/2)` is the horizon's ratio carried through `N^(-1/2)`.

## Proposed text (for the research lead; root documents are not edited here)

**STEELMAN.md, row "neutrino mass values", cell for the frame** (stays partly):

> partly: the rule's form `1 / g^2` from the moving read and the seesaw, derived (`NuPass.lean`) and run (NU-PASS-2); the
> read's line derived, across the middle axis (`NuMember.rule_line_middle`); the lightest against the read and the heavy
> state with it forced; the weak read off the corners derived up to one term: the corners' bit carried by any read blind
> to the read's direction gives both members of the third orbit one bit (`NuWeakRead.no_blind_read`), and the beat's
> parity read against moving with the read is the corners' bit at every corner and reads exactly `2.24`, `8.96`,
> `50.17` meV's three rows, the lightest fixing the term's sign (`weakRead_corner`, `weakRead_table`,
> `against_loses_lightest`); owed: that term from the walk, the beat's turn about the read's axis, and the rest row's edge
> (campaign 118); the gap ratio `33.361` is frozen ahead of its measurement

**CAMPAIGNS.md, campaign 118, a line:**

> WEAK-READ (2026-12-15, `conformance/unify/WEAK_READ_NOTE.md`, `lean/CIRISHolon/NuWeakRead.lean`, 48 theorems, zero
> errors, nine plants refused): the walk's half-turn exchanges every orbit's members, so no read blind to the read's
> direction gives the table (`no_blind_read`); the beat's parity read against moving with the read reduces to the
> forced bit at every corner and gives exactly `fastAgainst`, `rest`, `thirdWith` (`weakRead_table`); the lightest fixes
> the sign (NuMember's `s = 1`): the beat is even at the fast rows and odd at the period-3-or-6 rows. Owed: the direction
> term from the walk; the rest row's edge; the link's form `m1^4 = 3/(8 pi N^2)`; tan beta (136). Branch `unify/weak-read`.

**EndToEnd.lean, `Owed`'s docstring for 118** (a proposal for whoever next edits that file): `weakRead` is met by
`NuWeakRead.weakRead` on `NuWeakRead.NuRow` (`weakRead_table`), which is the corners' bit at every corner
(`weakRead_corner`); what `Owed` carries is the direction term's derivation.

## Plants

Copies in the scratch directory, namespace renamed, one statement made false; Lean refuses each: `weakRead_table` with
`thirdAgainst` for `thirdWith` (unsolved goals); `beat_third` with the cosine `+(1 + 2 sqrt 2)/4` (ring failed);
`weakRead_corner` with `odd` for `!odd` (unsolved goals); `pair_third` with `fastWith` for `thirdWith` (unsolved goals);
`against_loses_lightest` with `true` (unsolved goals); `link_scaling` with `* sqrt r` for `/ sqrt r` (rewrite failed); `beat_increment` with the frame's turn for the beat's (unsolved goals); `pass_rows` with `thirdWith` even (apply failed); `pass_corner` with `odd` for `!odd` (unsolved goals).

## Prior art and convergent findings

Read: `PRIOR_ART.md` (532 lines), searched for doubler, corner, weak isospin, Nielsen, staggered, Brillouin,
quasi-energy, Floquet, half-turn. Two web searches on 2026-12-15 in generic terms; the tool returns summaries, so the
entries below marked "search summary only" were not opened.

| result here | match | how it relates |
|---|---|---|
| the walk's nodes at the zone's corners carry the word's bits | `PRIOR_ART.md` C22: Karsten and Smit, Nucl. Phys. B 183, 103 (1981); Nielsen and Ninomiya, Nucl. Phys. B 185, 20 (1981); line 308: Kogut and Susskind's staggered fermions, lattice copies as flavours | **Convergent finding, already credited (C22).** Search "lattice fermion doublers Brillouin zone corners assigned weak isospin": no work found that assigns weak isospin to corners and carries it off them; nearest, chiral gauge models where every doubler takes one charge, hep-lat/9901024, and a 2026 preprint that doublers carry the physical quantum numbers, arXiv:2604.13146 (search summary only) |
| quasi-energy `0` against `pi` as the parity; the beat's parity read as the nearer of the two | two invariants, one at quasi-energy `0` and one at `pi`, in split-step walks: arXiv:1511.04230 ("Relation between two-phase quantum walks and the topological invariant"); Kitagawa, Rudner, Berg and Demler (cited in `NU_LOOP_NOTE.md`); arXiv:1401.2673 (scattering theory of walk phases) (search summary only) | **Close relatives.** They split a walk's bands by quasi-energy `0` and `pi`; here the split is a weak bit, and the walk's beat carries it off its nodes |
| the half-turn: turning two momenta over conjugates every step by a unit quaternion | the walk's point-group symmetry (`NODES.md` finding 5: the even sign flips, conjugation by a Pauli matrix, part of the tetrahedron's 24) | the record's own; `half_turn` proves it in Lean for every list of steps |
| the lightest at the dark-energy scale | `PRIOR_ART.md` C19: Fardon, Nelson and Weiner (2004); Peccei; Hung; Addazi and Meluccio | **Convergent finding, already credited (C19).** No new row |

Proposed `PRIOR_ART.md` row (the file is a root document and is not edited here):

- **A weak bit read at the zone's corners from quasi-energy `0` or `pi`, carried off them by the beat's parity and the
  motion along the read** (`lean/CIRISHolon/NuWeakRead.lean`, `weakRead_corner`, `weakRead_table`). Close relatives: the
  `0` and `pi` invariants of split-step walks, arXiv:1511.04230, arXiv:1401.2673; doublers' quantum numbers,
  hep-lat/9901024, arXiv:2604.13146. No assignment of weak isospin off the corners found. Search summary only.
