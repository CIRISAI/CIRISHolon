# TRACE-FRAME-1 stake: attention written as the walk's frame at a model's scale, on lane GW

DRAFT 2026-12-09, for one blind review. Not for freezing by its drafter: the trace contract is shared with RATCHET and with
the ladder, and the freeze, the edge of section 6 and the choices of section 15 are the research lead's. **Nothing in this
file has been written, built or run.** Branch `stake/trace-frame1`, from `origin/main` `b19a6cfd`. Log:
`conformance/omega/TRACE_FRAME1_LOG.md`.

## 0. The question, in one piece

The trace contract (`engine/kernel/SPEC_GOLDWORM.md`, frozen at `7e69974d`, section 1 and section 18 decision 10; the same
paragraph in the `SPEC_TRACE.md` draft) designates attention a travel, then a read: the walk's frame at a model's scale. Its
owed growth is a frame per tier. The research lead's theory (2026-12-09): two things carried through the kernel's frame and
meeting through the read's reversible contact (tier X2, `kernel/b2x`, `B2X_RESULTS.md`) "should allow a drastic improvement
in our classical computing goals in silicon", on the GoldWorm object.

This stake reads three things on GoldWorm's attention (RATCHET `d60123e7`, `experiments/trace_engine/src/lib.rs`, vendored
on `kernel/goldworm`):

1. **Does the frame reproduce the bound engine's attention?** In bits for the frame the contract designates; within a derived
   bound for the frame that reads each address's own state.
2. **What does each form store, and what does it cost?** Bytes of stored core, bytes of carried state, f32 operations and
   bytes read, per byte per layer, counted by the kernel, never timed.
3. **Is the difference drastic?** Against an edge taken from the record (section 6) before any count.

It leads with a derivation (section 4): which parts of attention are members of the read's class, which are compositions,
and which are neither. The derivation predicts every count line's branch (section 13), so the count lines are not blind;
the equality lines read the kernel.

## 1. The spine

witness: `CIRISHolon.Read.read`
witness: `CIRISHolon.Read.dot_read`
witness: `CIRISHolon.Read.read_symm`
witness: `CIRISHolon.Read.read_axis`
witness: `CIRISHolon.Read.read_mixture`
witness: `CIRISHolon.ReadAny.readMat_mulVec`
witness: `CIRISHolon.ReadAny.read_eq_readSpan`
witness: `CIRISHolon.ReadAny.readSpan_along`
witness: `CIRISHolon.ReadAny.readSpan_symm`
witness: `CIRISHolon.Antiparticle.readUnitary_unitary`
witness: `CIRISHolon.Antiparticle.readUnitary_add`
witness: `CIRISHolon.Antiparticle.dilatedRead_eq_kraus`
witness: `CIRISHolon.Antiparticle.dilatedRead_bloch`
witness: `CIRISHolon.StraightLine.step1_one_cell_per_frame`
witness: `CIRISHolon.StraightLine.cone_frames`
witness: `CIRISHolon.StraightLine.run_bijective`
witness: `CIRISHolon.StraightLine.reach_onsite`

**What the spine proves, and what this stake does not test.** `Read.lean` and `ReadAny.lean` prove, at width 3 and at every
width, that the read `R_n(e) x = e x + (1 - e) <n, x> n` (`readMat_mulVec`: the matrix `e I + (1 - e) n n^T`) keeps the part
along its axis exactly (`dot_read`; `readSpan_along`: `P_S (R(e) x) = P_S x`, for every keep `e`), is its own adjoint
(`read_symm`, `readSpan_symm`), fixes its axis (`read_axis`), and is the mixture of doing nothing and the half-turn with
weights `cos^2 theta`, `sin^2 theta` (`read_mixture`). `Antiparticle.lean` proves the read's reversible form
`U(n, theta) = cos theta 1 - i sin theta (n . s) (x) s_x` unitary (`readUnitary_unitary`), additive in its angle
(`readUnitary_add`), and equal to the Kraus form and to the read on Bloch vectors when a fresh bath is traced
(`dilatedRead_eq_kraus`, `dilatedRead_bloch`). `StraightLine.lean` proves the walk's travel reaches one cell per frame
(`step1_one_cell_per_frame`, `cone_frames`), is a bijection (`run_bijective`), and that a read at one site adds no reach
(`reach_onsite`). No gate or line here re-tests these. Section 4 uses them to classify attention's parts; the gates check
that the instruments carry the objects they name.

**Hypotheses, and which the stake constructs.** `dot_read` needs a unit axis; the kernel's read takes the axis unnormalised
and the identity used here, `a . f = a . R_(a/|a|)(e) f` for every `e`, constructs the unit axis `a / |a|` for every
`a != 0` (attention's score axis `q` and weight axis `w`; `w` is never zero, its largest entry is `exp_(0) = 1`).
`readUnitary_add` and `dilatedRead_bloch` need a unit axis and a fresh bath: gate TF5 constructs both on X2 (axis `e_3`, bath
`|0>`), as X2's XG3 and XG4 did. `step1_one_cell_per_frame` and `run_bijective` carry no hypothesis beyond the walk's own
sub-steps; section 4 states which of them attention's travel meets (neither).

misfits: M-SPINE-UNREAD, M-LABEL-WITHOUT-MECHANISM, M-TAG-AS-PROPERTY, M-SOLVED-THEN-PREDICTED, M-VACUOUS-SUCCESS,
M-NO-HEAD-TO-HEAD, M-REDISCOVERY-UNCREDITED, M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-BOUND-HYPOTHESIS-UNMET,
M-PROBE-EIGENSTATE, M-INSTRUMENT-NOT-THE-STATEMENT, M-WORD-NAMES-THE-WRONG-QUANTITY, M-LEGS-SHARE-A-FOOT, M-DEVICE-CLASS,
M-PROVENANCE-OVERREACH, M-LOOP-BLIND, M-HOMOG, M-NONBIJECTIVE-STEP, M-INEQUALITY-READ-AS-EQUALITY, M-SCREEN-SCOPE-UNSTATED

How each stands:
- **M-SPINE-UNREAD.** The spine's read, its along part, its reversible form and the walk's reach are named above; no line
  re-tests a theorem. The stake reads the composite object attention is, never a lone dot product as if it were the read.
- **M-LABEL-WITHOUT-MECHANISM, M-TAG-AS-PROPERTY.** Calling a dot product a read changes no arithmetic: `a . f` is the read's
  along sum about `a` at every keep (section 4, row 4). The frame FK is that label on A's arithmetic, plus a gather. The
  stake says so, gives the label no weight, and reads only what changes the mechanism: line L1 holds FK's bits to A's, and
  lines L3 to L6 count what each form stores and does. FS changes the mechanism (it reads each address's own state), and its
  equality is line L2.
- **M-SOLVED-THEN-PREDICTED.** Section 13 derives each count line's branch from the contract's shapes before any count; the
  run counts. The count lines are therefore not blind, and the record says so.
- **M-VACUOUS-SUCCESS.** The synthetic cores are themselves a hash of each entry's address (`SPEC_GOLDWORM` section 9): on
  them every map is "traced" for free. No storage line counts a synthetic core's generator as a saving; lines L3 and L4 count
  the bytes a form holds for a fitted core of the same shape, from the layout. Every gate and line states its work count, and
  a count short of it is RED (K-COUNT).
- **M-NO-HEAD-TO-HEAD.** Every count line compares two forms on the same core, the same bytes and the same layers, each form
  held first to A by its equality line; a form whose equality line fails is not counted.
- **M-REDISCOVERY-UNCREDITED.** FS is weight absorption, the key map folded into the query (DeepSeek-AI, 2024), with the
  latent the full normed state; the weighted sum as a mixture over addresses, and the recurrent forms of section 4.1, are
  credited in section 14. Nothing here is called new.
- **M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL.** Every plant names where it is planted, the gate or line it must turn,
  and where it is nonzero; for every plant whose landing depends on the cores, the referee prints its count of changed values
  (or its margin over the bound) and that count is committed before the gate that reads the plant first runs; a plant whose
  count is zero is replaced by a ruling before that gate runs.
- **M-BOUND-HYPOTHESIS-UNMET.** The bound of section 8 holds on finite values with no overflow, `(P + 193) u < 1`, and
  `delta <= 0.3`; the referee checks each per entry, and line L2 fires `L2-VOID` where any fails.
- **M-PROBE-EIGENSTATE.** TF5's clause (i) uses eigenstate controllers on purpose; its clause (ii) runs the controller `|+>`,
  off the generator's eigenstates, so a contact that does nothing cannot pass.
- **M-INSTRUMENT-NOT-THE-STATEMENT, M-WORD-NAMES-THE-WRONG-QUANTITY.** "Bytes read" names distinct bytes of stored core and
  carried state loaded in one step, not load instructions executed; "f32 operations" names executed `f32.add`, `sub`, `mul`,
  `div`, `sqrt` in attention, not instructions of any other kind. Each is counted by the kernel's counting build and held to
  the referee's count (TF3).
- **M-LEGS-SHARE-A-FOOT.** L1 compares the kernel's FK with RATCHET's `lib.rs` (R-N and the referee importing it); the
  kernel's text and `lib.rs` are separate texts. L2's bound is evaluated by the referee from magnitudes, never from either
  form's output.
- **M-DEVICE-CLASS, M-PROVENANCE-OVERREACH.** The device is held to the kernel's bits (TF4), never to a tolerance; every file
  is named by commit and digest (sha256), never by which build ran.
- **M-LOOP-BLIND.** "Loop" means program loops over indices; no holonomy is read.
- **M-HOMOG, M-NONBIJECTIVE-STEP.** Section 4.1 states that attention's travel is a gather of reach `p`, not the walk's travel
  of reach one, and a copy, not a bijection. No locality claim is staked.
- **M-INEQUALITY-READ-AS-EQUALITY.** L2 reads FS within a bound; it is never reported as equality.
- **M-SCREEN-SCOPE-UNSTATED.** `PRIOR_ART.md` holds no row on attention, softmax or fast weights (searched 2026-12-09 for
  attention, softmax, fast weight, Hopfield, transformer, DeltaNet); section 14 lists the works this stake cites, as
  proposals for `PRIOR_ART.md`.

## 2. The object, from the code

GoldWorm's attention at byte position `p` in block `l` (`lib.rs` at `d60123e7`, lines 129 to 151; `SPEC_GOLDWORM` section 4,
steps 2.1 to 2.5). Width `D = 192`, four heads of `HD = 48`, `P = p + 1` addresses read. Every value f32; every sum left to
right from `+0.0`; no fused multiply-add.

1. `h = LN(x_p)`: the read `R_u(0)` about the uniform axis (the mean and the centring), then the rescale and the stored affine
   (`SPEC_GOLDWORM` section 3, item 3).
2. `qkv[o] = sum_i W[o, i] h_i`, `o < 576`: one stored map `W` (`576 x 192`, the core's `l.qkv`). `q = qkv[0..192]`,
   `k_p = qkv[192..384]`, `v_p = qkv[384..576]`. `k_p` and `v_p` are appended to the cache (`KC`, `VC`).
3. Per head `hh`, for `t = 0 .. p`: `s_t = (sum_j q[48 hh + j] KC[t][48 hh + j]) * SC`, `SC = 1 / sqrt(48)` in f32.
4. `mx = max_t s_t` (first strict maximum in `t` order, from `-inf`); `E_t = exp_(s_t - mx)`; `z = sum_t E_t` in `t` order.
5. `o[48 hh + i] = sum_t (E_t / z) * VC[t][48 hh + i]`, the quotient formed first, in `t` order from `+0.0`.
6. `x_p = x_p + sum_i proj[j, i] o_i` for each `j`: the stored map `proj` (`192 x 192`), then the tier sum.

What the bound engine carries per sequence: `KC` and `VC`, `2 x 6 x 256 x 192` f32. What it stores in the core for attention:
`qkv` and `proj` per block, `147,456` floats a block (`SPEC_GOLDWORM` section 5: "attention 884,736" over six blocks).

## 3. The frames, written on the object

Two forms are read beside A (the bound engine's attention, section 2).

**FK, the frame the contract designates** (travel through the stored maps). Steps 1, 2 and 6 as A.
- **The travel:** the gather. Every earlier address's key and value rows, `KC[t]` and `VC[t]` for `t = 0 .. p`, are copied in
  `t` order into a stack at the reading address `p`. A copy: exact, no arithmetic.
- **The read, first:** per head, the controller's state sets the axis. The axis is `a = q_hh` (address `p`'s state through
  the stored map); the thing read is each gathered key `k_t,hh`. The read's along sum `a . k_t,hh` is taken, in A's order,
  and multiplied by `SC`.
- **The axis rule:** A's step 4 (`mx`, `exp_`, `z`) and the quotients `w_t = E_t / z`. It turns the first read's outcomes into
  the second read's axis.
- **The read, second:** the axis is `w = (w_0, ..., w_p)`, in address space; the things read are the gathered value channels
  `f_i = (v_0,i, ..., v_p,i)`. The along sum `w . f_i` is `o_i`, in A's order.

**FS, the frame that reads each address's own state.** Step 1 as A; the cache holds `h_t` (the normed state of address `t` in
block `l`, 192 floats) in place of `k_t` and `v_t`.
- **The axis:** per head, `q_hh = Wq_hh h_p` (48 sums of 192), then `ã_hh = Wk_hh^T q_hh` (192 sums of 48): address `p`'s
  state sets an axis in the state space of every other address.
- **The travel:** the gather of `h_t`, `t = 0 .. p`.
- **The read, first:** `s_t = (ã_hh . h_t) * SC`: the along sum about `ã_hh` on address `t`'s own state.
- **The axis rule:** as FK.
- **The read, second:** `y_hh = sum_t w_t h_t` (192 along sums in address space), then `o_hh = Wv_hh y_hh` (48 sums of 192).
- Step 6 as A.

In reals FS equals A: `q . (Wk h_t) = (Wk^T q) . h_t` and `sum_t w_t (Wv h_t) = Wv (sum_t w_t h_t)`. In f32 the sums are
associated differently, so FS is held to A within the bound of section 8 (line L2), never in bits.

**What the two-thing contact supplies that the one-thing read does not.** The one-thing read `R_n(e)` takes its axis and keep
from the frame, never from another thing. The contact `U_read(n, g) = cos g I - i sin g (n . s_A) (x) s_(1,B)` (X2's E-COUP)
makes what happens to `B` depend on `A`'s state: with `A` in an eigenstate of `n . s_A` with eigenvalue `lambda = +-1`,
`U_read |a>|b> = |a> (cos g - i lambda sin g s_1)|b>`, so `A`'s value decides which turn `B` takes, exactly, and `A` is
unchanged (B2X: `W(x)` is controlled on `A` and returns its input on `|00>` and `|01>`). That is the structure FK and FS use:
one address's state decides the axis with which the others are read. Two differences are stated, not absorbed: the contact's
control is two-valued (`lambda = +-1`) where attention's controller sets a continuous axis; and the contact's dial `g` (the
keep `e = cos 2g`) has no place in attention, whose reads take only the along part, where every keep gives the same value
(`readSpan_along`).

## 4. The derivation: which parts are reads

| # | part (section 2) | a member of `R_n(e)`, a composition of members, or neither | what it is |
|---|---|---|---|
| 1 | the norm's mean and centring | **member**, `R_u(0)` at width 192 (already in the contract) | the read about the uniform axis |
| 2 | the norm's rescale and affine | **neither** (not linear in the state; a stored diagonal affine) | core arithmetic and stored core (the contract's own row) |
| 3 | `qkv` and `proj` | **neither.** A member is symmetric with eigenvalues `1` and `e` (`readMat_mulVec`); `qkv` is `576 x 192`, not square, and `proj` is a general `192 x 192` map. A composition of `m` members is fixed by `193 m` numbers, so it reaches a general `192 x 192` map (`36,864` numbers) only with `m >= 192` members, and then stores no fewer numbers | stored maps, stored core |
| 4 | the score `q . k_t` | **the along sum of a member** about the unnormalised axis `q`: `q . k = q . R_(q/|q|)(e) k` for every `e` (`dot_read`, `read_symm`, `readSpan_along`) | in arithmetic, a dot product; in bits, the read's first sum `$osum_dot_f32(a, f)` of `$read_axis_f32` |
| 5 | the multiply by `SC` | **neither** (a scalar multiple `c x` with `c != 1` is not a member: a member fixes its axis) | a stored constant |
| 6 | `mx`, `exp_`, `z`, `E_t / z` | **neither.** A member is linear; `exp_` is not, and `w = E / z` is homogeneous of degree zero in `E`. `z = 1 . E` alone is the along sum about the uniform axis in address space, the norm's own axis | **the axis rule:** a Gibbs weighting (Bridle 1990) that maps the first read's outcomes to the second read's axis, on the simplex. As `SC -> 0` its axis tends to the uniform axis (the second read becomes the mean over addresses, the norm's read in address space); as `SC -> inf` it tends to a coordinate axis (one address is read) |
| 7 | the weighted sum `w . f_i` | **the along sum of a member** about the unnormalised axis `w` in address space, on each value channel; the keep does not enter (`readSpan_along`) | in bits, `$osum_dot_f32(w, 1, f, 192, P)`; with `w` on the simplex it is the mixture average of the values, the form of `read_mixture` with weights from the axis rule in place of `cos^2`, `sin^2` |
| 8 | the add into the stream | the contract's ordered sum over tiers | the tier sum |
| 9 | the gather of `k_t, v_t` (FK) or `h_t` (FS) | **neither, and not the walk's travel** (section 4.1) | a copy of reach `p`: exact, injective, not a bijection |

**The verdict.** Attention is not a member of the read's class and not a composition of members: it is nonlinear in the state
(rows 2 and 6, and the products of row 4 are bilinear in two addresses' states). Its two mixing stages are each the along sum
of a member whose axis is set by the state: the first by the controller (the query at `p`), the second by the axis rule. The
keep `e` is unread in both. Between them sits the axis rule (row 6), which is neither and has no counterpart in the contract:
it is the one part the frame per tier must add as a new kind of part. Around them sit stored maps (row 3) that the frame does
not remove.

### 4.1 The travel

The walk's travel reaches one cell per frame (`step1_one_cell_per_frame`, `cone_frames`) and is a bijection
(`run_bijective`). Attention's travel reaches every earlier address in one tier and copies: reach `p`, injective, not
onto. So attention is the walk's frame at a model's scale only with a travel that is neither of the walk's two properties.

The walk's own travel at a model's scale, reach one address per tier, carries a state of fixed width `W` from address to
address: a recurrence (the class of linear-recurrent token mixers: Katharopoulos et al. 2020; Schlag, Irie and Schmidhuber
2021; Gated DeltaNet, Yang, Kautz and Hatamizadeh 2025, which Qwen3.5 uses in 18 of its 24 mixers, RATCHET `OBJECT_DESIGN.md`
section 0). **Derived: no fixed-width recurrence equals A's attention on every core.** For a fixed head, A's output at a later
address is `F(q) = sum_t e^(q . k_t) v_t / sum_t e^(q . k_t)` for whatever query `q` arrives. The functions `e^(q . k)` for
distinct `k` are linearly independent, so `F` determines the pairs `(k_t, v_t)` with distinct keys and nonzero values; a
carried state that serves every later query must determine them, `96 P` numbers per head, which exceeds `W` once
`P > W / 96`. A recurrence is therefore a different model: its question is quality, not equality, and it is not read here
(section 15).

### 4.2 The classical point, derived

**Statement C.** Let `n` things each be carried as its own state, and let every contact act with its controller in a definite
state: an eigenstate of the contact's generator on the controller (for `U_read(n, g)`, an eigenstate of `n . s_A`). Then

1. each contact leaves the controller unchanged and applies one fixed `2 x 2` unitary to the controlled thing, chosen by the
   controller's eigenvalue (section 3): one thing decides what happens to another, exactly;
2. a product state stays a product: after any sequence of such contacts the whole is carried in `2 n` amplitudes, and each
   contact costs one `2 x 2` update; the cost is linear in the number of things and the number of contacts;
3. without the condition, one contact on a controller off its eigenstates leaves the product states (for `A = |+>`, `B = |0>`:
   concurrence `sin 2g`, X2's `C_max`), and a faithful carry of `n` such things needs up to `2^n` amplitudes.

It rests on: BARRINGTON-2 and C44 (the contact is an entangler, `C_max = sin 2g`, dense in SU(4) with one thing's frames),
BARRINGTON-4 R2 (walk with the linear CPTP read: BQP) and R3 (the read is Born measurement: P(0) = `cos^2 g`, not
postselection), R5 (the rank-one read and the commuting single-thing case sit in `TC^0`), and B2X's `W(x)`, controlled on `A`.
Superposed controllers are what carry the walk to BQP; a definite controller gives a controlled step and nothing more.

**On the model.** GoldWorm's state is classical: each address carries a definite f32 vector, no amplitude is carried over
addresses, and the weights `w_t` are a probability over addresses whose output is an average (row 7). Condition C holds by
construction, so the frame per tier on silicon is classical computation, linear in the addresses read per step, and the walk's
BQP reach does not enter it. **Consequence for the theory:** any improvement the frame gives on silicon is a count (bytes,
operations), never a change of complexity class. Gate TF5 checks condition C's three clauses on X2, the certified two-thing
tier.

## 5. What was already seen

- **The derivation of sections 4 and 13** was worked by the drafter while drafting, after the edge of section 6 was taken from
  the record: FK's arithmetic is A's (every count line EVEN); FS holds the same four maps (L3 EVEN), carries `192` floats per
  address per block against A's `384` (L4 at exactly `2`), does `192` multiplies per address per head in each mixing stage
  against A's `48` (L5 below `1`), and reads distinct bytes between `1` and `2` times fewer (L6). For FS at `P = 256` on the
  GoldWorm shape the drafter worked by hand the per-step bytes of maps plus carried rows, `1.25` times fewer than A. No count
  was taken by any instrument.
- **The edge's sources** (section 6) were read before any of the above: `CLAUDE.md` (the word "drastically" beside the ratios
  of the fair table) and RATCHET's `OBJECT_DESIGN.md` section 2.
- **The bound's size.** The drafter guessed the order of section 8's bound on GoldWorm's synthetic scales (`SPEC_GOLDWORM`
  section 9) at `1e-2` to `1e-1` of the largest value magnitude; no core entry was read for it.
- **Scratch arithmetic, off every staked point:** `exp_`'s constants only (section 8, `epsilon_E`).
- **X2** (`B2X_RESULTS.md`, `934a9705` and `d0174d96`): XG0 to XG9 GREEN, LX1-THREEWAY-EXACT, LX2-CARRIED; XG4's keep and
  XG3's dilated read are certified. TF5's outcome follows from X2's contract and certified bits; it is a gate on the
  instrument, not a blind read.
- **Lane GW**: steps 0 to 2 committed on `kernel/goldworm` (`0c986002`: R-N, R-W, H-R equal on 16 of 16 `gw-logits` pins;
  RATCHET's `S32`/`T2` digest matched); the lanes kernel merged at `5f126445`; no WAT fragment, no letter. No frame code exists.

## 6. The edge for "drastic", from the record

R is the bound engine's count divided by the form's count (larger is better for the form).

- `CLAUDE.md` ("How to hold the line", the research lead's ruling of 2026-12-07): "The frame leads drastically: 14.5 rows of
  18, twice the smooth GUT's 7 and seven times the Standard Model's 2." The smallest ratio the record calls drastic is
  `14.5 / 7 = 2.07`, which it words as "twice".
- RATCHET's `OBJECT_DESIGN.md` at `d60123e7`, section 2 (computed): on the phone budget "generation can at most roughly double
  the weights a token uses per byte read"; section 3: the comparison any object must beat includes 2-bit computed codes, which
  take int4 Qwen from `423.2` MB to `211` MB, a factor of `2.0`.

**The edge: R >= 2 is drastic.** The cell edges of every count line are `R = 1` and `R = 2`. A stricter edge is on the record
too: the trace gave this lane's MLPs a factor of `8.0` (dense `1.77` M parameters, RATCHET `OBJECT_DESIGN.md` section 2,
against the traced `221,184` floats at `q = 32`, `SPEC_GOLDWORM` section 5); it is offered to the research lead in section 15,
not staked.

## 7. The kernel tier and the instrument

**The tier:** lane GW's kernel (`SPEC_GOLDWORM`, `kernel/goldworm`), certified with its letter, extended by one fragment
`src/g1_frame.wat` at the model's width: the gather (`$tf_gather_f32`: copy `P` rows of a given stride into a contiguous
stack), FK's attention (`$tf_attn_fk`) and FS's (`$tf_attn_fs`) on GW's primitives (`$osum_dot_f32`, `$exp_f32`) and the
same numerics, the FS cache region, and the exports `tf_step(byte, form)`, `tf_attn_out(l, hh)` (the 48 values of `o_hh` at
the last step) and `tf_counts()`, and the calibration export `tf_touch(n)`. A counting build `kernel_count.wasm` is made from the same text by inserting, after each
f32 arithmetic instruction of the attention functions, one `i64` increment of a counter global, and after each load from
`CORE` or a cache region, one mark in a touched-address bitmap; TF3 holds its logits to the plain build's. The device is GW's
`--gw` translation of the fragment (`SPEC_GOLDWORM` section 10), held to the kernel's bits. X2 (width 2, `kernel/b2x`) is the
certified pattern for the contact and the instrument of TF5 only.

**The tier's contract is owed before any fragment:** `SPEC_TF1.md`, committed alone, binding names, offsets, the FS
operation order and the region (the first `0x10000`-aligned region above the joined kernel's last, assigned by the research
lead as for X2). It moves no gate, bar, plant, line or branch of this stake.

**The referee:** `holon-kernel-ref/src/trace_frame.rs`, FK and FS in Rust on the vendored `lib.rs` leaves, operation for
operation with the fragment, plus the same two counters; and the f64 evaluator of section 8's bound.

**Scheduler** (every build and run): `~/.local/bin/grace-sched run --owner holon --kind "TRACE-FRAME-1 <step>" --peak <GB>
--priority low --wait 86400 -- env RUSTC_WRAPPER= CARGO_TARGET_DIR=/home/emoore/CIRISHolon/.claude/target-trace-frame
CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19 cargo ...`; device jobs inside `flock -w 86400
/home/emoore/CIRISHolon/.claude/gpu.lock` under the rules of the brief.

## 8. Derived tolerances

`u = 2^-24`; `gamma_n = n u / (1 - n u)` (Higham 2002, section 3.1); a sum of `n` products formed left to right without fused
multiply-add satisfies `|fl(x . y) - x . y| <= gamma_n sum |x_i y_i|`, plus `n 2^-149` for products below `2^-126`.

**`epsilon_E = 2^-19`, `exp_`'s relative error on `[XLO, 0]`.** With `k = floor(x LOG2E + 0.5)`, `|r| <= 0.3466`. `LN2HI` has
15 significant bits and `|k| <= 126`, so `k LN2HI` is exact and `x - k LN2HI` is exact (Sterbenz); `k LN2LO` rounds by at most
`1.1e-11`; `LN2HI + LN2LO - ln 2 = -5.5e-14`, times `|k| <= 126`. So `|r - (x - k ln 2)| <= u |r| + 2e-11`, relative `2.2e-8`
on `e^r`. The degree-7 Taylor remainder at `|r| <= 0.3466` is `1.03e-8` relative; the coefficients' rounding adds `3e-10`;
Horner's rounding in f32 is at most `gamma_14 sum |c_j r^j| / p(r) <= 2 gamma_14 = 1.669e-6`. The multiply by `2^k` is exact
for normal results. Total `1.70e-6 <= 2^-19 = 1.907e-6`. Below `2^-126`, and for arguments below `XLO` where `exp_` returns
`0`, the error is absolute, at most `tau = 2^-125` (`e^XLO = 1.22e-38`).

**The FS bound, per output entry.** For one block, head and address `p`, with `P = p + 1`, `q` the query (the same bits in A
and FS), `h_t` the normed states (the same bits: FS is fed A's states, line L2), `Wk`, `Wv` the head's rows, evaluated by the
referee in f64:
- `G_t = sum_(i, j) |q_j| |Wk_(j,i)| |h_(t,i)|`; `delta = gamma_241 SC max_t G_t`. Each form's score is within `delta` of the
  real-arithmetic score `sigma_t = SC q^T Wk h_t` (A: `gamma_48` on the 48-sum over keys rounded within `gamma_192`; FS:
  `gamma_192` over `ã` rounded within `gamma_48`; `(1 + gamma_a)(1 + gamma_b) <= 1 + gamma_(a+b)`; one rounding for `SC`).
- `Delta = 2 delta + 88 u` (the max and the subtraction `s_t - mx`, whose rounding is at most `u |s_t - mx|`, with
  `|s_t - mx| <= 88` wherever `exp_` is not `0`).
- `kappa = e^(2 Delta) ((1 + epsilon_E) / (1 - epsilon_E)) ((1 + u) / (1 - gamma_P)) - 1`, which bounds `|w_t / w*_t - 1|`
  for each form against the real softmax `w*` of `sigma` (the numerator `E_t` and the sum `z` each within `e^Delta (1 +
  epsilon_E)`, `z` within `gamma_(P-1)` more, one division), plus `2 tau` absolute (`z >= 1`: the maximum's term is
  `exp_(0) = 1`).
- `V_(t,i) = sum_j |Wv_(i,j)| |h_(t,j)|`, `M_i = max_t V_(t,i)`, `S_i = sum_t V_(t,i)`.
- Each form's `o_i` is within `[(1 + kappa)(1 + gamma_(P+192)) - 1] M_i + 2 tau (1 + gamma_(P+192)) S_i + (P + 193) 2^-149` of
  the real `o*_i = sum_t w*_t (Wv h_t)_i` (A: `gamma_192` on the values, `gamma_P` on the sum; FS: `gamma_P` on `y`,
  `gamma_192` on `Wv y`; `sum_t w*_t = 1`).
- **`B_i` = twice that**, then multiplied by `1 + 2^-40` for the f64 evaluation of sums of at most `10^5` nonnegative terms.

Hypotheses the referee checks per entry, and which line L2 constructs: finite inputs, no value above `2^127`, `P <= 256` (so
`(P + 193) u < 1`), and `delta <= 0.3` (so `e^(XLO + 2 Delta) <= tau`). Where any fails, L2 fires `L2-VOID`. The bound is a
worst-case forward bound: it convicts a structural fault (a wrong head, a wrong address, a dropped term), not a last-bit
difference.

**`tol_short = 1e-12`** for TF5: X2's own derived tolerance (`SPEC_B2X` section 9), for at most two complex products and a sum
per amplitude after one contact.

## 9. Gates, each with its plant

Every gate GREEN and every plant CONVICTED before any line is read; a red gate means no line is read. Every gate prints every
row and every red row, and its work count.

- **TF0 lane GW certified** (1 letter). `engine/kernel/GOLDWORM_RESULTS.md` on the branch the tier builds on carries letter (a)
  or (c), with GW0, GW2, GW-RD, GW-SM, GW1, GW3 (R-N, R-W, H-R, H-W, H-S), GW4 and GW5 GREEN, EXACT. *Plant (host):* TF0 run
  against a copy of the results file whose letter is (d); TF0 must turn RED, and the plant fails if TF0 stays GREEN. Nonzero
  in: the one letter field.
- **TF1 regime** (1 module). The joined kernel with `g1_frame.wat` imports nothing, uses only `SPEC_GOLDWORM` section 6's
  instruction list in the new functions, declares the memory line `SPEC_TF1` binds, and every earlier lane's pins (GW's
  included) regenerate byte-identical, EXACT. *Plant (fragment copy):* a `Math.exp` import; TF1 must turn RED (1 import), and
  the plant fails if TF1 stays GREEN. Nonzero in: the module's import section.
- **TF2 kernel against referee** (every pin of L1 and L2, both forms). FK's and FS's logits, states and `tf_attn_out` values
  from the kernel equal the referee's in bits, and the referee's FK equals the vendored `lib.rs` `Engine::step` on every
  `gw-logits` pin, EXACT. *Plant (referee copy):* FK's second read forms `(E_t * v) / z` in place of `(E_t / z) * v`; TF2 must
  report the pins DIFF; the referee prints the count of `S32`/`T1` step-0 logits the plant changes, committed before TF2 first
  runs, and the plant stands only if that count is nonzero. The plant fails if TF2 reports EXACT. Nonzero in: every
  weighted-sum entry whose product rounds differently in the two orders.
- **TF3 the counters** (every pin of L5 and L6, both forms, and 3 calibration calls). The counting build's logits equal the
  plain build's, EXACT; its two counts equal the referee's on every pin, EXACT; and on `gw_dot(n)` for `n` in `{1, 48, 192}` the
  f32 operation count reads `2 n`, and the touched-bytes map on the calibration call `tf_touch(n)` (a load of `n` consecutive
  f32 of `CORE`) reads `4 n`. *Plant (counting-build copy):* the increment after
  `f32.add` removed; `gw_dot(48)` then reads `48`, not `96`; TF3 must turn RED, and the plant fails if it stays GREEN. Nonzero
  in: every add.
- **TF4 the device** (every pin of L1 and L2, both forms). The device's values equal the kernel's at blocks of 32 and 256
  threads, twice, EXACT, with `SPEC_GOLDWORM` section 10's PTX gate. *Plant:* the device built with `-fmad=true`; TF4 must
  turn RED (the PTX gate and the `gw-dot` pins), and the plant fails if it stays GREEN. Nonzero in: every product followed by
  an add.
- **TF5 the classical point on X2** (8 widths x 3 probes = 24 runs). On X2 (`kernel/b2x` at `d0174d96`, or the join of the
  forks carrying X2's pins byte-identical), for each `h` of X2's `H = {3/4096, 3/512, 3/128, 3/16, 1/2, 1, 3/2, 2}`:
  `x2_init(0, 0, kind)`, then `x2_contact(h, 1)` (`U_read(e_3, g)`, generator `s_3 (x) s_1`); `M` is the `2 x 2` matrix of the
  four amplitudes (rows `A`, columns `B`, from `x2_amp`), `cg = 1 / sqrt(1 + h/2)`, `sg = sqrt(h/2) cg`.
  (i) kinds 0 and 2 (`A = |0>`, `|1>`; `B = |0>`): `|det M| <= tol_short`; the row of `A`'s state is `(cg, -i lambda sg)`
  with `lambda = +1` for kind 0 and `-1` for kind 2, and the other row is `0`, each within `tol_short`. (ii) kind 5
  (`A = |+>`, `B = |0>`): `|2 |det M| - 2 sg cg| <= tol_short`, and `2 sg cg > 1e-6`. EXACT on the count 24/24. *Plant
  (host):* clause (i) run on kind 5 in place of kind 2; `|det M| = sg cg >= 0.0191` at the smallest `h`, above `tol_short`;
  TF5 must turn RED, and the plant fails if TF5 stays GREEN. Nonzero in: the controller `|+>`, off the generator's
  eigenstates, at every `h` (`sg >= 0.0191`).
- **TF6 the bound covers rounding** (`S32` and `S64` on `T2`: 2 x 256 x 6 x 4 x 48 = 589,824 entries). A against A with the
  second read's sum taken in reverse `t` order (a pure reassociation, which section 8's analysis covers): every entry within
  `B_i`, EXACT on the count. *Plant (referee copy):* `B_i` multiplied by `2^-30`; TF6 must turn RED on at least one entry;
  the referee prints the count of entries the shrunk bound fails, committed before TF6 first runs, and the plant stands only
  if it is nonzero. The plant fails if TF6 stays GREEN. Nonzero in: every entry where the reversed sum differs from A's.

## 10. Lines and branches

Within each line the branches are tested top to bottom; exactly one fires. Every count line is read once per form, FK and
FS, and fires once per form.

**Line L1: FK reproduces A in bits** (the `gw-logits` pins: `S32`, `S16`, `S64`, `S32P` on `T1` to `T4`, 16 files, 991,232
logits; the `gw-state` pins: thirteen states on `S32` and `S64`, `T2`, 256 steps).

| branch | condition |
|---|---|
| **L1-BITS** | every logit and every state entry of FK equals A's, 0 differing bits, on the full work count |
| **L1-DIFF** | any differs, or the work count is short |

**Line L2: FS reproduces A within the derived bound** (`tf_attn_out` with FS fed A's states: `S32` and `S64` on `T1` and
`T2`, 4 x 256 x 6 x 4 x 48 = 1,179,648 entries).

| branch | condition |
|---|---|
| **L2-VOID** | a hypothesis of section 8 fails at any entry |
| **L2-BOUND** | every entry `|o_FS,i - o_A,i| <= B_i` on the full work count |
| **L2-OUT** | any entry exceeds `B_i`, or the work count is short |

**The count lines.** All on `S32` and `T1` (256 steps, 6 blocks; "per byte per layer" divides by `1,536`), counted by the
counting build and held to the referee (TF3). `R = count(A) / count(form)`. A form is counted only if its equality line
held (L1-BITS for FK, L2-BOUND for FS).

- **L3, stored core:** bytes of `CORE` the form's attention reads over the run (distinct addresses, times 4), on the layout
  of a fitted core of the `S32` shape.
- **L4, carried state:** bytes of per-sequence state the form's attention writes and keeps between steps at 256 bytes of
  context (`KC` and `VC` for A and FK; the FS cache). Per-step scratch is printed, not counted.
- **L5, f32 operations:** executed `f32.add`, `sub`, `mul`, `div`, `sqrt` in attention (from `h` to the write added into the
  stream), per byte per layer.
- **L6, bytes read:** distinct bytes of `CORE` and carried state loaded by attention in each step, summed over steps, per byte
  per layer.

Each of L3, L4, L5, L6, for each form:

| branch | condition |
|---|---|
| **NOT-READ** | the form's equality line did not hold |
| **DRASTIC** | `R >= 2` |
| **GAIN** | `1 < R < 2` |
| **EVEN** | `R = 1` (the counts equal as integers) |
| **WORSE** | `R < 1` |

**Line L7: the theory.**

| branch | condition |
|---|---|
| **L7-DRASTIC** | some form fires DRASTIC on at least one of L3 to L6 and WORSE on none of them |
| **L7-DRASTIC-TRADED** | not L7-DRASTIC, and some form fires DRASTIC on at least one of L3 to L6 |
| **L7-NOT-DRASTIC** | no form fires DRASTIC on any of L3 to L6 (including when neither equality line holds) |

L7-DRASTIC meets the research lead's theory on GoldWorm's attention; L7-DRASTIC-TRADED meets it on one resource at the price
of another, and the record names both; L7-NOT-DRASTIC fails it for the forms read here.

## 11. Line plants

- **PL1 (kernel copy):** FK's gather in reverse address order (`t = p .. 0`), which reorders the second read's sum. L1 must
  fire L1-DIFF; the referee prints the count of changed `S32`/`T1` logits, committed before L1 is read, and the plant stands
  only if it is nonzero. The plant fails if L1-BITS fires. Nonzero in: every step `p >= 1` whose sum rounds differently.
- **PL2 (kernel copy):** FS's first read takes head `(hh + 1) mod 4`'s axis. L2 must fire L2-OUT; the referee prints the
  count of entries outside `B_i`, committed before L2 is read, and the plant stands only if it is nonzero. The plant fails if
  L2-BOUND fires. Nonzero in: every step `p >= 1`, where the weights depend on the axis.
- **PL3 (counting-build copy):** FS's cache region counted twice in L4's touched-address map. L4's branch for FS must move
  down one cell or more (R halves); the plant fails if FS's L4 branch is unchanged. Nonzero in: every carried byte.
- **PL4 (kernel copy):** FK with the first read run twice per address (the score recomputed and discarded). FK's L5 must fire
  WORSE; the plant fails if it does not. Nonzero in: every address read, `48` multiplies and adds per head.

## 12. Kills

- **K-GATE:** any of TF0 to TF6 RED or any plant not CONVICTED: no line is read.
- **K-COUNT:** a gate or line whose work count falls short of the count it states is RED.
- **K-ORDER:** a line read before its gate, or a plant's printed count committed after the gate that reads it, voids that
  line.

## 13. Predictions, derived before any count

| line | FK | FS |
|---|---|---|
| L1 / L2 | L1-BITS (FK's arithmetic is A's; the gather is a copy) | L2-BOUND (the bound covers every rounding of the reassociation) |
| L3 stored core | EVEN (the same `qkv` and `proj`) | EVEN (FS reads `Wq`, `Wk`, `Wv`, `proj`: the same tensors) |
| L4 carried state | EVEN (the same `KC`, `VC`) | DRASTIC, `R = 2` exactly (`192` floats per address per block against `384`) |
| L5 f32 operations | EVEN (the same arithmetic) | WORSE (per address, per head, `192` multiply-adds in each mixing stage against `48`; the per-step maps cost the same `221,184` operations in both) |
| L6 bytes read | EVEN | GAIN (the maps are read whole in both; the carried rows read are half) |
| L7 | | **L7-DRASTIC-TRADED** |

The prediction for the theory as the lead stated it: the frame per tier, as a faithful rewriting of attention, stores the same
maps and costs at least the same arithmetic. The one drastic count is the carried state of FS, halved at four times the mixing
arithmetic, which is weight absorption (DeepSeek-AI, 2024). A drastic gain with no trade needs an object that is not a
rewriting of A: attention's maps traced from the hash and pools (the trace contract's term), or the walk's reach-one travel
(a recurrence). Each is a different model, whose question is quality (section 15).

## 14. Credits and prior art

Searched in `PRIOR_ART.md` (2026-12-09): no row on attention, softmax, fast weights or weight absorption. Cited here, each
"not read" (bibliographic record only), proposed as rows:
- Attention: Bahdanau, Cho and Bengio, arXiv:1409.0473 (2014); Vaswani et al., "Attention is all you need", arXiv:1706.03762
  (2017).
- The softmax as a normalised exponential weighting: Bridle, in *Neurocomputing* (1990).
- Attention as fast weights and as a recurrence: Schlag, Irie and Schmidhuber, arXiv:2102.11174 (2021); Katharopoulos, Vyas,
  Pappas and Fleuret, arXiv:2006.16236 (2020); Yang, Kautz and Hatamizadeh, Gated DeltaNet, arXiv:2412.06464 (2025).
- Softmax attention as the update of a modern Hopfield network: Ramsauer et al., arXiv:2008.02217 (2020).
- Weight absorption with a cached latent (FS's form): DeepSeek-AI, DeepSeek-V2, arXiv:2405.04434 (2024); fewer cached keys:
  Shazeer, arXiv:1911.02150 (2019); Ainslie et al., arXiv:2305.13245 (2023).
- Error bounds: Higham, *Accuracy and Stability of Numerical Algorithms*, 2nd ed. (2002), section 3.1; Sterbenz,
  *Floating-Point Computation* (1974).
- On the record already: C37 and C38 (the read's mixture and reversible forms), C44 to C46 (the contact, BQP, Born
  measurement), and RATCHET's `OBJECT_DESIGN.md` (static generation folds into the multiply: QTIP, SeedLM, HashedNets).

## 15. What is owed, and what is the research lead's

Owed, as runs and documents: `SPEC_TF1.md` (the tier's contract, committed alone, before any fragment); lane GW's letter
(TF0); then the tier, its referee, its counting build and the gates; then the lines.

The research lead's: the freeze of this stake; the edge of section 6 (the record gives `2`; the trace's own factor on this
lane's MLPs, `8`, is the stricter one); the region of `SPEC_TF1`; and whether the frame per tier, as the contract's growth, is
the gather of reach `p` read here or the walk's reach-one travel (section 4.1), which is a recurrence and a different model.
RATCHET's: whether a traced attention (the maps from the trace term, as the MLPs are) or a recurrent mixer is staked on
GoldWorm, and its quality, which is RATCHET's question as ABG-1's is.
